
require('dotenv').config({ path: require('path').join(__dirname, '../.env') });

// Redirect URI pour ce script (port 3001)
process.env.YOUTUBE_REDIRECT_URI = 'http://localhost:3001/callback';

const http = require('http');
const { getAuthUrl, getTokensFromCode } = require('../src/config/youtube');

const PORT = 3001;
const REDIRECT_PATH = '/callback';

const server = http.createServer(async (req, res) => {
  if (req.url.startsWith(`${REDIRECT_PATH}?`)) {
    const url = new URL(req.url, `http://localhost:${PORT}`);
    const code = url.searchParams.get('code');

    if (code) {
      try {
        const tokens = await getTokensFromCode(code);
        res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
        res.end(`
          <h1>Succès !</h1>
          <p>Ajoutez cette ligne à votre fichier .env :</p>
          <pre style="background:#f5f5f5;padding:1rem;overflow:auto;">YOUTUBE_REFRESH_TOKEN=${tokens.refresh_token}</pre>
          <p>Puis redémarrez l'API.</p>
        `);
        console.log('\n\n Refresh token obtenu ! Ajoutez-le à votre .env');
        console.log('YOUTUBE_REFRESH_TOKEN=' + tokens.refresh_token);
      } catch (err) {
        res.writeHead(500, { 'Content-Type': 'text/plain' });
        res.end('Erreur: ' + err.message);
      }
    } else {
      res.writeHead(400, { 'Content-Type': 'text/plain' });
      res.end('Code manquant');
    }
    server.close();
  }
});

server.listen(PORT, () => {
  const authUrl = getAuthUrl();
  console.log('\n Ouvrez ce lien dans votre navigateur et connectez-vous avec atif.zourgani@laplateforme.io :\n');
  console.log(authUrl);
  console.log('\n');
});
