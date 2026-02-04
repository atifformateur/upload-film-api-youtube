# Routes et Controllers

## Architecture Express

Express fonctionne avec un système de **routes** et **middlewares**.

```
Requête → Route → Middleware(s) → Controller → Réponse
```

## Organisation des routes

### Centralisation dans `routes/index.js`

**Pourquoi ?** Pour garder `app.js` propre et faciliter l'ajout de nouvelles routes.

```javascript
const express = require('express');
const router = express.Router();
const videosRouter = require('./videos');

router.use('/videos', videosRouter);

module.exports = router;
```

**Principe :** On monte les routes métier sur un router central.

### Fichier `app.js`

```javascript
const routes = require('./routes');
app.use(routes);
```

Simple et clair !

### Routes vidéos `routes/videos.js`

```javascript
const express = require('express');
const router = express.Router();
const { uploadVideo } = require('../config/multer');
const { createVideo } = require('../controllers/videoController');

router.post('/', uploadVideo, createVideo);

module.exports = router;
```

**Endpoint créé :** `POST /videos`

**Ordre d'exécution :**
1. `uploadVideo` (middleware Multer) → sauvegarde les fichiers
2. `createVideo` (controller) → logique métier

## Le Controller

**Fichier :** `src/controllers/videoController.js`

### Rôle

Le controller orchestre la logique métier :
1. Récupère les données (body, files)
2. Valide
3. Traite (BDD, appels API)
4. Retourne une réponse

### Structure de `createVideo`

```javascript
async function createVideo(req, res) {
  try {
    // 1. Récupération des données
    const files = req.files || {};
    const { title, description } = req.body;

    // 2. Validation
    const validation = validateVideoUpload(data);
    if (!validation.success) {
      return res.status(400).json({ errors: validation.errors });
    }

    // 3. Chemins relatifs
    const videoPath = getRelativePath('video', files.video[0].filename);

    // 4. Insertion BDD
    const result = await query('INSERT INTO video ...', [title, ...]);
    const videoId = result.rows.insertId;

    // 5. Upload YouTube
    try {
      const youtubeRes = await uploadToYouTube(...);
      await query('UPDATE video SET youtube_video_id = ?', [youtubeRes.id]);
    } catch (youtubeErr) {
      console.error('Erreur YouTube:', youtubeErr.message);
      // La vidéo reste en local
    }

    // 6. Illustrations
    const illustrations = [...].filter(Boolean);
    for (let i = 0; i < illustrations.length; i++) {
      await query('INSERT INTO video_illustration ...', [...]);
    }

    // 7. Réponse
    res.status(201).json({ 
      message: 'Vidéo créée avec succès',
      id: videoId 
    });

  } catch (err) {
    console.error('Erreur:', err);
    res.status(500).json({ errors: ['Erreur serveur.'] });
  }
}
```

## Gestion des erreurs

### Try/catch imbriqués

```javascript
try {
  // Logique principale
  try {
    // Upload YouTube (optionnel)
  } catch (youtubeErr) {
    // YouTube a échoué, mais on continue
  }
} catch (err) {
  // Erreur fatale
  res.status(500).json({ errors: ['Erreur serveur.'] });
}
```

**Principe :** Si YouTube échoue, la vidéo est quand même sauvegardée en local.

### Middleware 404

**Fichier :** `src/app.js`

```javascript
app.use((req, res) => {
  res.status(404).json({ error: 'Route non trouvée', path: req.path });
});
```

Si aucune route ne correspond, on retourne une 404.

## Codes HTTP utilisés

- `200` : OK (GET réussi)
- `201` : Created (POST réussi)
- `400` : Bad Request (validation échouée)
- `404` : Not Found (route inexistante)
- `500` : Internal Server Error (erreur serveur)

## Points clés

1. **Séparation routes/controllers** :
   - Routes = définition des endpoints
   - Controllers = logique métier

2. **Middleware Multer avant le controller** :
   - Les fichiers sont déjà sauvegardés quand le controller s'exécute

3. **Gestion des erreurs en plusieurs niveaux** :
   - Validation → 400
   - Erreur serveur → 500
   - Route inexistante → 404

4. **Upload YouTube non bloquant** :
   - Si ça échoue, la vidéo reste en local

## Prochaine étape

→ [API YouTube](07-API-YOUTUBE.md)
