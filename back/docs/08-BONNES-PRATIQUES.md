# Bonnes Pratiques - Récapitulatif

Ce document récapitule les bonnes pratiques appliquées dans ce projet.

## 1. Sécurité

### ✅ Requêtes préparées (SQL Injection)

**Mauvais :**
```javascript
const title = req.body.title;
query(`SELECT * FROM video WHERE title = '${title}'`);
```

**Bon :**
```javascript
const title = req.body.title;
query('SELECT * FROM video WHERE title = ?', [title]);
```

### ✅ Validation des données

**Toujours valider côté backend**, même si le frontend valide.

```javascript
const validation = validateVideoUpload(data);
if (!validation.success) {
  return res.status(400).json({ errors: validation.errors });
}
```

### ✅ Variables d'environnement

**Jamais de secrets en dur dans le code :**

```javascript
// ❌ Mauvais
const password = 'monMotDePasse123';

// ✅ Bon
const password = process.env.DB_PASSWORD;
```

### ✅ Gitignore

Fichiers sensibles à ignorer :
- `.env`
- `node_modules/`
- `uploads/`

## 2. Architecture

### ✅ Séparation des responsabilités

Chaque fichier a un rôle précis :
- `config/` : configuration
- `routes/` : définition des endpoints
- `controllers/` : logique métier
- `services/` : interactions avec APIs externes
- `validators/` : règles de validation

### ✅ DRY (Don't Repeat Yourself)

**Mauvais :**
```javascript
// Dans 5 fichiers différents
const pool = mysql.createPool({ ... });
```

**Bon :**
```javascript
// Une seule fois dans config/database.js
const pool = mysql.createPool({ ... });
module.exports = { query };
```

### ✅ Centralisation

Routes centralisées dans `routes/index.js` :

```javascript
router.use('/videos', videosRouter);
router.use('/users', usersRouter);
// Facile d'ajouter de nouvelles routes
```

## 3. Base de données

### ✅ Pool de connexions

**Plus performant** qu'une nouvelle connexion à chaque requête.

```javascript
const pool = mysql.createPool({
  connectionLimit: 10,
  // ...
});
```

### ✅ Foreign Keys

Garantit l'intégrité des données :

```sql
FOREIGN KEY (video_id) REFERENCES video(id) ON DELETE CASCADE
```

Si on supprime une vidéo, ses illustrations sont automatiquement supprimées.

### ✅ Chemins relatifs en BDD

```javascript
// ✅ Bon
'videos/abc123.mp4'

// ❌ Mauvais
'C:/Users/Hp/Desktop/api_youtube/back/uploads/videos/abc123.mp4'
```

Permet de déplacer le dossier `uploads/` sans casser la BDD.

## 4. Upload de fichiers

### ✅ Noms uniques

Évite les conflits si deux utilisateurs uploadent `video.mp4`.

```javascript
const filename = Date.now() + '-' + Math.random().toString(36).slice(2, 8) + ext;
// → 1701234567890-a3f5k2.mp4
```

### ✅ Limite de taille

Protège le serveur contre les abus.

```javascript
limits: { fileSize: 100 * 1024 * 1024 } // 100 Mo max
```

### ✅ Organisation par type

```
uploads/
├── videos/
├── images/
└── srt/
```

Plus facile à gérer qu'un seul dossier avec tous les fichiers mélangés.

## 5. Gestion des erreurs

### ✅ Try/catch

```javascript
try {
  // Code qui peut échouer
} catch (err) {
  console.error('Erreur:', err);
  res.status(500).json({ errors: ['Erreur serveur.'] });
}
```

### ✅ Codes HTTP appropriés

- `200` : OK
- `201` : Créé
- `400` : Erreur client (validation)
- `404` : Non trouvé
- `500` : Erreur serveur

### ✅ Messages d'erreur clairs

**Mauvais :**
```javascript
res.status(400).json({ error: 'Error' });
```

**Bon :**
```javascript
res.status(400).json({ 
  errors: ['Le titre doit faire au moins 2 caractères.'] 
});
```

### ✅ Erreurs non bloquantes

Si YouTube échoue, la vidéo est quand même sauvegardée localement :

```javascript
try {
  await uploadToYouTube(...);
} catch (youtubeErr) {
  console.error('Erreur YouTube:', youtubeErr.message);
  // On continue, la vidéo est en local
}
```

## 6. Code propre

### ✅ Commentaires utiles

**Mauvais :**
```javascript
// Boucle for
for (let i = 0; i < 10; i++) { ... }
```

**Bon :**
```javascript
// Insertion des illustrations (max 3)
for (let i = 0; i < illustrations.length; i++) { ... }
```

### ✅ Noms de variables explicites

**Mauvais :**
```javascript
const x = req.body.title;
const y = files.video[0];
```

**Bon :**
```javascript
const title = req.body.title;
const videoFile = files.video[0];
```

### ✅ Fonctions courtes

Une fonction = une responsabilité.

**Mauvais :**
```javascript
function createVideo() {
  // 300 lignes de code qui font tout
}
```

**Bon :**
```javascript
function createVideo() {
  validate();
  saveToDatabase();
  uploadToYouTube();
}
```

## 7. Validation côté serveur

### ✅ Ne jamais faire confiance au client

Même si le frontend valide, un utilisateur peut :
- Envoyer des requêtes directement avec Postman
- Modifier le JavaScript du frontend
- Injecter du code malveillant

**La validation backend est obligatoire.**

### ✅ Validation en deux temps

```javascript
// 1. Zod pour les types/formats
const validation = validateVideoUpload(data);

// 2. Logique custom pour les règles métier
if (!data.video) {
  return { success: false, errors: ['Le fichier vidéo est obligatoire.'] };
}
```

## 8. API externes (YouTube)

### ✅ Gestion des tokens

```javascript
// Refresh token en .env (secret)
const refreshToken = process.env.YOUTUBE_REFRESH_TOKEN?.trim();

// Access token obtenu dynamiquement
await oauth2Client.getAccessToken();
```

### ✅ Gestion des quotas

- Surveiller l'utilisation
- Mettre en cache si possible
- Informer l'utilisateur des limites

### ✅ Erreurs explicites

```javascript
if (err.code === 401) {
  throw new Error('Token invalide. Relancez "npm run youtube-token".');
}
```

## 9. Git

### ✅ .gitignore complet

```
node_modules/
.env
uploads/
```

### ✅ Commits clairs

**Mauvais :**
```
git commit -m "fix"
```

**Bon :**
```
git commit -m "Ajouter validation Zod pour l'upload vidéo"
```

## 10. Documentation

### ✅ README

Explique rapidement :
- Ce que fait le projet
- Comment l'installer
- Comment l'utiliser

### ✅ Commentaires dans le code

Pour les parties complexes uniquement.

### ✅ Documentation externe

Pour les explications pédagogiques détaillées (comme ce dossier `docs/`).

## 11. Environnement de développement

### ✅ Nodemon

Redémarre automatiquement le serveur quand le code change.

```json
"scripts": {
  "dev": "nodemon src/index.js"
}
```

### ✅ Morgan

Logger HTTP pour voir les requêtes en développement.

```javascript
app.use(morgan('dev'));
```

### ✅ Variables d'environnement

Permet d'avoir des configs différentes en dev/prod.

```javascript
const PORT = process.env.PORT || 3000;
```

## 12. Tests manuels

### ✅ Tester avec Postman

Pour tester l'API sans frontend :

```
POST http://localhost:3000/videos
Body: form-data
  - title: "Mon titre"
  - description: "Ma description"
  - video: [fichier]
  - poster: [fichier]
  - illustration_1: [fichier]
```

### ✅ Logs utiles

```javascript
console.log('Réponse YouTube API:', JSON.stringify(res.data, null, 2));
```

Affiche la réponse complète pour déboguer.

## Récapitulatif

1. **Sécurité** : requêtes préparées, validation, .env
2. **Architecture** : séparation, DRY, centralisation
3. **BDD** : pool, foreign keys, chemins relatifs
4. **Upload** : noms uniques, limites, organisation
5. **Erreurs** : try/catch, codes HTTP, messages clairs
6. **Code** : commentaires utiles, noms explicites, fonctions courtes
7. **Validation** : toujours côté serveur, en deux temps
8. **API externes** : gestion tokens, quotas, erreurs
9. **Git** : .gitignore, commits clairs
10. **Doc** : README, commentaires, docs externes
11. **Dev** : nodemon, morgan, .env
12. **Tests** : Postman, logs

→ Retour au [Sommaire](00-SOMMAIRE.md)
