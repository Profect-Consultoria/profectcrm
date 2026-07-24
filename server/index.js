import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import session from 'express-session';
import connectPgSimple from 'connect-pg-simple';
import pg from 'pg';
import {
  isConfigured as isGoogleConfigured,
  isConnected as isGoogleConnected,
  getAuthUrl,
  handleOAuthCallback,
  disconnect as disconnectGoogle,
  getCalendarClient
} from './googleAuth.js';
import { authRouter } from './authRoutes.js';
import { workspaceRouter, inviteRouter } from './workspaceRoutes.js';

const app = express();
const PORT = process.env.PORT || 8787;
const API_KEY = process.env.GOOGLE_PLACES_API_KEY;
const FRONTEND_URL = process.env.FRONTEND_URL || 'http://localhost:5173';
const DATABASE_URL = process.env.DATABASE_URL;

const MAX_CITIES = 5;
const MAX_RESULTS_PER_CITY = 10;

const PLACE_DETAIL_FIELDS = [
  'name',
  'formatted_address',
  'formatted_phone_number',
  'international_phone_number',
  'website',
  'url',
  'rating',
  'user_ratings_total'
].join(',');

// Necessário no Render (e em qualquer PaaS atrás de proxy reverso) para o Express
// reconhecer corretamente que a conexão chegou via HTTPS e liberar cookies "secure".
app.set('trust proxy', 1);

app.use(cors({ origin: FRONTEND_URL, credentials: true }));
app.use(express.json());

// --- Sessão de login / workspaces (exige DATABASE_URL configurado) ---
if (DATABASE_URL) {
  const PgSession = connectPgSimple(session);
  const pgPool = new pg.Pool({ connectionString: DATABASE_URL });

  app.use(session({
    store: new PgSession({ pool: pgPool, createTableIfMissing: true }),
    secret: process.env.SESSION_SECRET || 'dev-secret-troque-em-producao',
    resave: false,
    saveUninitialized: false,
    cookie: {
      httpOnly: true,
      // Em produção (Render/HTTPS) o cookie exige "secure". Em dev local (http) precisa ficar false.
      secure: process.env.NODE_ENV === 'production',
      maxAge: 1000 * 60 * 60 * 24 * 30 // 30 dias
    }
  }));

  app.use('/api/auth', authRouter);
  app.use('/api/workspace', workspaceRouter);
  app.use('/api/invites', inviteRouter);
} else {
  const dbNotConfigured = (req, res) => res.status(500).json({
    error: 'DATABASE_URL não configurada no servidor. Veja o arquivo .env.example para conectar o banco de dados.'
  });
  app.use('/api/auth', dbNotConfigured);
  app.use('/api/workspace', dbNotConfigured);
  app.use('/api/invites', dbNotConfigured);
}

// Monta um link clicável do WhatsApp (wa.me) a partir de um telefone brasileiro.
// Observação: o Google Places não informa se o número é WhatsApp - é apenas uma
// inferência a partir do telefone comercial cadastrado no Google.
function buildWhatsAppLink(rawPhone) {
  if (!rawPhone) return null;
  const digits = rawPhone.replace(/\D/g, '');
  if (digits.length < 10) return null;

  let withCountryCode = digits;
  if (!withCountryCode.startsWith('55')) {
    withCountryCode = `55${withCountryCode.replace(/^0+/, '')}`;
  }
  return `https://wa.me/${withCountryCode}`;
}

async function fetchTextSearch(query) {
  const url = new URL('https://maps.googleapis.com/maps/api/place/textsearch/json');
  url.searchParams.set('query', query);
  url.searchParams.set('language', 'pt-BR');
  url.searchParams.set('region', 'br');
  url.searchParams.set('key', API_KEY);

  const res = await fetch(url);
  const data = await res.json();
  if (data.status !== 'OK' && data.status !== 'ZERO_RESULTS') {
    throw new Error(`Google Places (textsearch) retornou "${data.status}": ${data.error_message || 'sem detalhes'}`);
  }
  return data.results || [];
}

async function fetchPlaceDetails(placeId) {
  const url = new URL('https://maps.googleapis.com/maps/api/place/details/json');
  url.searchParams.set('place_id', placeId);
  url.searchParams.set('fields', PLACE_DETAIL_FIELDS);
  url.searchParams.set('language', 'pt-BR');
  url.searchParams.set('key', API_KEY);

  const res = await fetch(url);
  const data = await res.json();
  if (data.status !== 'OK') {
    return null;
  }
  return data.result;
}

app.post('/api/leads/search', async (req, res) => {
  if (!API_KEY) {
    return res.status(500).json({
      error: 'GOOGLE_PLACES_API_KEY não configurada no servidor. Crie um arquivo .env na raiz do projeto com sua chave da Google Places API.'
    });
  }

  const { segment, cities, contactFilters } = req.body || {};

  if (!segment || typeof segment !== 'string' || !segment.trim()) {
    return res.status(400).json({ error: 'Informe um segmento de empresa para buscar.' });
  }
  if (!Array.isArray(cities) || cities.length === 0) {
    return res.status(400).json({ error: 'Informe ao menos uma cidade para buscar.' });
  }

  const targetCities = cities.slice(0, MAX_CITIES);
  const foundByPlaceId = new Map();

  try {
    for (const city of targetCities) {
      const textResults = await fetchTextSearch(`${segment} em ${city}`);
      const topResults = textResults.slice(0, MAX_RESULTS_PER_CITY);

      const details = await Promise.all(
        topResults.map((place) => fetchPlaceDetails(place.place_id))
      );

      topResults.forEach((place, index) => {
        if (foundByPlaceId.has(place.place_id)) return;

        const detail = details[index];
        const phone = detail?.formatted_phone_number || detail?.international_phone_number || null;

        foundByPlaceId.set(place.place_id, {
          placeId: place.place_id,
          name: detail?.name || place.name,
          address: detail?.formatted_address || place.formatted_address || '',
          city,
          segment: segment.trim(),
          phone,
          whatsapp: buildWhatsAppLink(phone),
          website: detail?.website || null,
          googleMapsUrl: detail?.url || null,
          rating: detail?.rating ?? null,
          userRatingsTotal: detail?.user_ratings_total ?? null
        });
      });
    }

    // Filtro de presença/ausência de contato (telefone/whatsapp/site). Cada campo marcado
    // exige que a empresa TENHA aquela informação; cada campo desmarcado exige que ela
    // NÃO tenha - usado para achar leads com dados faltando (ex: tem telefone, não tem site).
    let results = Array.from(foundByPlaceId.values());
    if (contactFilters && typeof contactFilters === 'object') {
      const checks = [
        ['phone', (r) => !!r.phone],
        ['whatsapp', (r) => !!r.whatsapp],
        ['website', (r) => !!r.website]
      ];
      results = results.filter((r) =>
        checks.every(([key, hasValue]) => {
          const mustHave = !!contactFilters[key];
          return mustHave === hasValue(r);
        })
      );
    }

    res.json({
      results,
      meta: { segment: segment.trim(), cities: targetCities }
    });
  } catch (err) {
    console.error(err);
    res.status(502).json({ error: `Falha ao consultar a Google Places API: ${err.message}` });
  }
});

// --- Google OAuth (login/callback) para permitir criação de eventos no Google Agenda ---

app.get('/api/auth/google/status', (req, res) => {
  res.json({ configured: isGoogleConfigured(), connected: isGoogleConnected() });
});

app.get('/api/auth/google/login', (req, res) => {
  if (!isGoogleConfigured()) {
    return res.status(500).send(
      'GOOGLE_OAUTH_CLIENT_ID / GOOGLE_OAUTH_CLIENT_SECRET não configurados no servidor. Veja o arquivo .env.example.'
    );
  }
  res.redirect(getAuthUrl());
});

app.get('/api/auth/google/callback', async (req, res) => {
  const { code, error } = req.query;
  if (error || !code) {
    return res.redirect(`${FRONTEND_URL}/?googleAuth=error`);
  }
  try {
    await handleOAuthCallback(code);
    res.redirect(`${FRONTEND_URL}/?googleAuth=success`);
  } catch (err) {
    console.error(err);
    res.redirect(`${FRONTEND_URL}/?googleAuth=error`);
  }
});

app.post('/api/auth/google/disconnect', (req, res) => {
  disconnectGoogle();
  res.json({ ok: true });
});

// --- Google Calendar: cria o evento da reunião com Google Meet anexado ---

app.post('/api/calendar/events', async (req, res) => {
  if (!isGoogleConfigured()) {
    return res.status(500).json({ error: 'Integração com o Google Agenda não configurada no servidor. Veja o arquivo .env.example.' });
  }
  if (!isGoogleConnected()) {
    return res.status(401).json({ error: 'Conecte sua conta Google antes de agendar a reunião.' });
  }

  const { title, startTime, endTime, attendeeEmail, notes } = req.body || {};
  if (!title || !startTime || !endTime) {
    return res.status(400).json({ error: 'Título, horário de início e horário de término são obrigatórios.' });
  }

  try {
    const calendar = getCalendarClient();
    const requestId = `salessage-${Date.now()}`;

    const result = await calendar.events.insert({
      calendarId: 'primary',
      conferenceDataVersion: 1,
      sendUpdates: attendeeEmail ? 'all' : 'none',
      requestBody: {
        summary: title,
        description: notes || undefined,
        start: { dateTime: startTime },
        end: { dateTime: endTime },
        attendees: attendeeEmail ? [{ email: attendeeEmail }] : undefined,
        conferenceData: {
          createRequest: {
            requestId,
            conferenceSolutionKey: { type: 'hangoutsMeet' }
          }
        }
      }
    });

    const meetLink =
      result.data.hangoutLink ||
      result.data.conferenceData?.entryPoints?.find((entry) => entry.entryPointType === 'video')?.uri ||
      null;

    res.json({
      eventId: result.data.id,
      htmlLink: result.data.htmlLink,
      meetLink
    });
  } catch (err) {
    console.error(err);
    res.status(502).json({ error: `Falha ao criar evento no Google Agenda: ${err.message}` });
  }
});

app.listen(PORT, () => {
  console.log(`[salessage-api] backend rodando em http://localhost:${PORT}`);
  if (!API_KEY) {
    console.warn('[salessage-api] AVISO: GOOGLE_PLACES_API_KEY não definida. Crie um arquivo .env (veja .env.example).');
  }
  if (!isGoogleConfigured()) {
    console.warn('[salessage-api] AVISO: credenciais OAuth do Google não definidas. O agendamento de reuniões não vai funcionar até configurar GOOGLE_OAUTH_CLIENT_ID/SECRET (veja .env.example).');
  }
  if (!DATABASE_URL) {
    console.warn('[salessage-api] AVISO: DATABASE_URL não definida. Login, workspaces e convites não vão funcionar até configurar o banco de dados (veja .env.example).');
  }
  if (!process.env.RESEND_API_KEY) {
    console.warn('[salessage-api] AVISO: RESEND_API_KEY não definida. O envio de e-mails de convite não vai funcionar até configurar (veja .env.example).');
  }
});
