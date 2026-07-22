import { google } from 'googleapis';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const TOKENS_PATH = path.join(__dirname, '.tokens.json');

const CLIENT_ID = process.env.GOOGLE_OAUTH_CLIENT_ID;
const CLIENT_SECRET = process.env.GOOGLE_OAUTH_CLIENT_SECRET;
const REDIRECT_URI = process.env.GOOGLE_OAUTH_REDIRECT_URI || `http://localhost:${process.env.PORT || 8787}/api/auth/google/callback`;

const SCOPES = ['https://www.googleapis.com/auth/calendar.events'];

export const oauth2Client = new google.auth.OAuth2(CLIENT_ID, CLIENT_SECRET, REDIRECT_URI);

function readTokensFile() {
  if (!fs.existsSync(TOKENS_PATH)) return null;
  try {
    return JSON.parse(fs.readFileSync(TOKENS_PATH, 'utf-8'));
  } catch {
    return null;
  }
}

function saveTokens(tokens) {
  // getAccessToken / o evento "tokens" às vezes retorna só o access_token novo,
  // sem o refresh_token (que só vem na primeira autorização) - por isso fazemos merge.
  const existing = readTokensFile() || {};
  const merged = { ...existing, ...tokens };
  fs.writeFileSync(TOKENS_PATH, JSON.stringify(merged, null, 2), 'utf-8');
  oauth2Client.setCredentials(merged);
}

const initialTokens = readTokensFile();
if (initialTokens) {
  oauth2Client.setCredentials(initialTokens);
}

// Mantém o arquivo de tokens atualizado sempre que a lib renovar o access_token
oauth2Client.on('tokens', (tokens) => {
  saveTokens(tokens);
});

export function isConfigured() {
  return Boolean(CLIENT_ID && CLIENT_SECRET);
}

export function isConnected() {
  const creds = oauth2Client.credentials;
  return Boolean(creds && (creds.refresh_token || creds.access_token));
}

export function getAuthUrl() {
  return oauth2Client.generateAuthUrl({
    access_type: 'offline',
    prompt: 'consent',
    scope: SCOPES
  });
}

export async function handleOAuthCallback(code) {
  const { tokens } = await oauth2Client.getToken(code);
  saveTokens(tokens);
}

export function disconnect() {
  if (fs.existsSync(TOKENS_PATH)) fs.unlinkSync(TOKENS_PATH);
  oauth2Client.setCredentials({});
}

export function getCalendarClient() {
  return google.calendar({ version: 'v3', auth: oauth2Client });
}
