import { google } from 'googleapis';

// Cliente OAuth separado do usado para o Google Calendar (server/googleAuth.js).
// Este é só para "Entrar com o Google" (identidade: nome, e-mail, foto) - não pede
// nenhuma permissão de agenda. Reaproveita o mesmo Client ID/Secret do Google Cloud,
// só que com um redirect URI e escopos diferentes.
const CLIENT_ID = process.env.GOOGLE_OAUTH_CLIENT_ID;
const CLIENT_SECRET = process.env.GOOGLE_OAUTH_CLIENT_SECRET;
const REDIRECT_URI = process.env.GOOGLE_LOGIN_REDIRECT_URI || `http://localhost:${process.env.PORT || 8787}/api/auth/login/google/callback`;

const SCOPES = ['openid', 'email', 'profile'];

const loginClient = new google.auth.OAuth2(CLIENT_ID, CLIENT_SECRET, REDIRECT_URI);

export function isGoogleLoginConfigured() {
  return Boolean(CLIENT_ID && CLIENT_SECRET);
}

export function getGoogleLoginUrl() {
  return loginClient.generateAuthUrl({
    access_type: 'online',
    scope: SCOPES,
    prompt: 'select_account'
  });
}

export async function getGoogleProfileFromCode(code) {
  const { tokens } = await loginClient.getToken(code);
  const client = new google.auth.OAuth2(CLIENT_ID, CLIENT_SECRET, REDIRECT_URI);
  client.setCredentials(tokens);
  const oauth2 = google.oauth2({ version: 'v2', auth: client });
  const { data } = await oauth2.userinfo.get();
  return data; // { id, email, name, picture, verified_email, ... }
}
