/**
 * Configuration YouTube API - OAuth2
 *
 * Permet d'authentifier l'application pour uploader des vidéos
 * sur la chaîne YouTube de l'utilisateur configuré.
 */

const { google } = require('googleapis');

// Scopes nécessaires pour l'upload de vidéos, miniatures et sous-titres
const SCOPES = [
  'https://www.googleapis.com/auth/youtube.upload',
  'https://www.googleapis.com/auth/youtube',
  'https://www.googleapis.com/auth/youtube.force-ssl', // Nécessaire pour les captions (sous-titres)
];

/**
 * Crée un client OAuth2 configuré avec le refresh_token
 * Le refresh_token est obtenu une fois via le script get-youtube-token.js
 */
function getOAuth2Client() {
  const clientId = process.env.YOUTUBE_CLIENT_ID;
  const clientSecret = process.env.YOUTUBE_CLIENT_SECRET;
  const redirectUri = process.env.YOUTUBE_REDIRECT_URI || 'http://localhost:3001/callback';

  if (!clientId || !clientSecret) {
    throw new Error('YOUTUBE_CLIENT_ID et YOUTUBE_CLIENT_SECRET requis dans .env');
  }

  const oauth2Client = new google.auth.OAuth2(clientId, clientSecret, redirectUri);

  const refreshToken = process.env.YOUTUBE_REFRESH_TOKEN?.trim();
  if (refreshToken) {
    oauth2Client.setCredentials({ refresh_token: refreshToken });
  }

  return oauth2Client;
}

/**
 * Génère l'URL d'autorisation pour obtenir le refresh_token (première fois)
 */
function getAuthUrl() {
  const oauth2Client = getOAuth2Client();
  return oauth2Client.generateAuthUrl({
    access_type: 'offline',
    scope: SCOPES,
    prompt: 'consent', // Force l'obtention du refresh_token
  });
}

/**
 * Échange le code d'autorisation contre les tokens
 */
async function getTokensFromCode(code) {
  const oauth2Client = getOAuth2Client();
  const { tokens } = await oauth2Client.getToken(code);
  return tokens;
}

module.exports = {
  getOAuth2Client,
  getAuthUrl,
  getTokensFromCode,
  SCOPES,
};
