# API YouTube - Upload de Vidéos

## Vue d'ensemble

L'API YouTube Data v3 permet de publier des vidéos programmatiquement. On utilise OAuth 2.0 pour l'authentification.

## Configuration Google Cloud

### 1. Créer un projet

1. Aller sur [Google Cloud Console](https://console.cloud.google.com/)
2. Créer un nouveau projet
3. Activer l'API "YouTube Data API v3"

### 2. Créer des identifiants OAuth 2.0

1. Menu APIs & Services → Credentials
2. Create Credentials → OAuth client ID
3. Type : Web application
4. URI de redirection autorisé : `http://localhost:3001/callback`
5. Télécharger les identifiants (client_id, client_secret)

### 3. Configurer le consentement OAuth

1. OAuth consent screen
2. User Type : External
3. Ajouter votre email dans les "Test users"

**Guide détaillé :** voir `CONFIGURATION_YOUTUBE.md`

## Variables d'environnement

```env
YOUTUBE_CLIENT_ID=737193644832-xxxx.apps.googleusercontent.com
YOUTUBE_CLIENT_SECRET=GOCSPX-xxxxx
YOUTUBE_REDIRECT_URI=http://localhost:3001/callback
YOUTUBE_REFRESH_TOKEN=1//03xxxxx
```

## Obtenir le Refresh Token

**Une seule fois :** exécuter le script

```bash
npm run youtube-token
```

1. Une URL s'affiche dans le terminal
2. Ouvrir l'URL dans le navigateur (**en navigation privée**)
3. Se connecter avec le compte YouTube cible
4. Autoriser l'application
5. Le token s'affiche dans le terminal
6. Copier le token dans `.env`

**Pourquoi navigation privée ?** Pour éviter les conflits de sessions Google.

## Architecture OAuth 2.0

### Scopes (permissions)

**Fichier :** `src/config/youtube.js`

```javascript
const SCOPES = [
  'https://www.googleapis.com/auth/youtube.upload',     // Upload vidéos
  'https://www.googleapis.com/auth/youtube',            // Gestion vidéos
  'https://www.googleapis.com/auth/youtube.force-ssl',  // Sous-titres
];
```

### Client OAuth

```javascript
function getOAuth2Client() {
  const clientId = process.env.YOUTUBE_CLIENT_ID;
  const clientSecret = process.env.YOUTUBE_CLIENT_SECRET;
  const redirectUri = process.env.YOUTUBE_REDIRECT_URI;

  const oauth2Client = new google.auth.OAuth2(
    clientId, 
    clientSecret, 
    redirectUri
  );

  const refreshToken = process.env.YOUTUBE_REFRESH_TOKEN?.trim();
  if (refreshToken) {
    oauth2Client.setCredentials({ refresh_token: refreshToken });
  }

  return oauth2Client;
}
```

### Refresh Token vs Access Token

- **Refresh Token** : valide longtemps, permet d'obtenir des access tokens
- **Access Token** : valide 1h, utilisé pour les requêtes API

Le refresh token est obtenu **une seule fois**. L'access token est régénéré automatiquement.

## Service YouTube

**Fichier :** `src/services/youtubeService.js`

### Upload de la vidéo

```javascript
async function uploadToYouTube(videoPath, title, description, posterPath, srtPath) {
  const oauth2Client = getOAuth2Client();

  // 1. Obtenir un access token
  await oauth2Client.getAccessToken();

  // 2. Créer le client YouTube
  const youtube = google.youtube({ version: 'v3', auth: oauth2Client });

  // 3. Upload de la vidéo
  const res = await youtube.videos.insert({
    part: 'snippet,status',
    requestBody: {
      snippet: {
        title,
        description,
        categoryId: '22', // Personnes et blogs
      },
      status: {
        privacyStatus: 'private', // Brouillon
      },
    },
    media: {
      body: fs.createReadStream(path.join(UPLOAD_DIR, videoPath)),
    },
  });

  const videoId = res.data.id;

  // 4. Upload de la miniature
  if (posterPath) {
    await uploadThumbnail(youtube, videoId, posterPath);
  }

  // 5. Upload des sous-titres
  if (srtPath) {
    await uploadCaption(youtube, videoId, srtPath);
  }

  return { id: videoId };
}
```

### Upload de la miniature

```javascript
async function uploadThumbnail(youtube, videoId, posterPath) {
  await youtube.thumbnails.set({
    videoId,
    media: {
      body: fs.createReadStream(path.join(UPLOAD_DIR, posterPath)),
    },
  });
}
```

**Prérequis :** Le compte YouTube doit être **vérifié par téléphone**.

### Upload des sous-titres

```javascript
async function uploadCaption(youtube, videoId, srtPath) {
  await youtube.captions.insert({
    part: 'snippet',
    requestBody: {
      snippet: {
        videoId,
        language: 'fr',
        name: 'Français',
      },
    },
    media: {
      body: fs.createReadStream(path.join(UPLOAD_DIR, srtPath)),
    },
  });
}
```

## Gestion des erreurs

### Invalid Grant

**Cause :** Refresh token invalide/expiré.

**Solution :** Relancer `npm run youtube-token`.

### Unauthorized

**Causes :**
- Mauvais compte Google
- Pas de chaîne YouTube
- Scopes manquants

**Solution :** Vérifier le compte, créer une chaîne, régénérer le token.

### Insufficient Permission (miniatures/sous-titres)

**Cause :** Compte YouTube non vérifié.

**Solution :** Vérifier le compte via numéro de téléphone dans les paramètres YouTube.

## Quotas YouTube API

- **10 000 unités/jour** par défaut
- Upload vidéo = **1600 unités**
- Upload miniature = **50 unités**
- Upload sous-titres = **450 unités**

**Environ 4-5 uploads complets par jour** avec le quota gratuit.

Pour augmenter : demander une extension de quota à Google.

## Points clés

1. **OAuth 2.0** : authentification sécurisée
2. **Refresh token** : obtenu une fois, valide longtemps
3. **3 requêtes séparées** : vidéo, miniature, sous-titres
4. **Quotas limités** : surveiller l'utilisation
5. **Compte vérifié** : nécessaire pour miniatures custom
6. **Vidéos en privé** : pour modération avant publication

## Prochaine étape

→ [Bonnes pratiques](08-BONNES-PRATIQUES.md)
