# Upload de Fichiers avec Multer

## Qu'est-ce que Multer ?

Multer est un middleware Express qui gère les requêtes `multipart/form-data`, utilisées pour l'upload de fichiers.

## Configuration

**Fichier :** `src/config/multer.js`

### 1. Organisation des dossiers

```javascript
const SUBDIRS = {
  video: 'videos',
  srt: 'srt',
  poster: 'images',
  illustration_1: 'images',
  illustration_2: 'images',
  illustration_3: 'images',
};
```

Les fichiers sont rangés automatiquement dans des sous-dossiers selon leur type :
- `uploads/videos/` → fichiers vidéo
- `uploads/images/` → posters et illustrations
- `uploads/srt/` → sous-titres

### 2. Génération de noms uniques

```javascript
const getUniqueFilename = (originalName) => {
  const ext = path.extname(originalName) || '';
  const base = Date.now() + '-' + Math.random().toString(36).slice(2, 8);
  return base + ext;
};
```

**Exemple :** `1701234567890-a3f5k2.mp4`

Pourquoi ? Évite les conflits si deux utilisateurs uploadent `video.mp4`.

### 3. Storage (stockage)

```javascript
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    const subdir = SUBDIRS[file.fieldname];
    const dest = path.join(UPLOAD_DIR, subdir);
    cb(null, dest);
  },
  filename: (req, file, cb) => {
    cb(null, getUniqueFilename(file.originalname));
  },
});
```

- `destination` : où sauvegarder le fichier
- `filename` : sous quel nom

### 4. Configuration de l'upload vidéo

```javascript
const uploadVideo = multer({
  storage,
  limits: { fileSize: 100 * 1024 * 1024 }, // 100 Mo max
}).fields([
  { name: 'video', maxCount: 1 },
  { name: 'srt', maxCount: 1 },
  { name: 'poster', maxCount: 1 },
  { name: 'illustration_1', maxCount: 1 },
  { name: 'illustration_2', maxCount: 1 },
  { name: 'illustration_3', maxCount: 1 },
]);
```

`fields()` permet de gérer **plusieurs fichiers** avec des noms différents.

## Utilisation dans une route

**Fichier :** `src/routes/videos.js`

```javascript
router.post('/', uploadVideo, createVideo);
```

**Ordre d'exécution :**
1. La requête arrive
2. Multer traite les fichiers → les sauvegarde dans `uploads/`
3. Les fichiers sont disponibles dans `req.files`
4. Le controller `createVideo` est appelé

## Accès aux fichiers uploadés

Dans le controller :

```javascript
const files = req.files || {};

// Fichier unique
const videoFile = files.video?.[0]; // { filename: '...', path: '...', ... }

// Fichier optionnel
const srtFile = files.srt?.[0] || null;
```

**Structure de `req.files` :**
```javascript
{
  video: [{ filename: '1701234567890-a3f5k2.mp4', path: '...', ... }],
  poster: [{ filename: '1701234567891-b2c8d4.jpg', ... }],
  illustration_1: [{ ... }],
  // ...
}
```

## Chemin relatif pour la BDD

```javascript
function getRelativePath(fieldname, filename) {
  const subdir = SUBDIRS[fieldname];
  return `${subdir}/${filename}`;
}

// Exemple
getRelativePath('video', '1701234567890-a3f5k2.mp4');
// → 'videos/1701234567890-a3f5k2.mp4'
```

Pourquoi relatif ? Pour que la BDD fonctionne même si on déplace le dossier `uploads/`.

## Gestion des erreurs Multer

**Fichier :** `src/app.js`

```javascript
app.use((err, req, res, next) => {
  if (err.name === 'MulterError') {
    const messages = {
      LIMIT_FILE_SIZE: 'Fichier trop volumineux (100 Mo max).',
      LIMIT_UNEXPECTED_FILE: 'Champ de fichier non autorisé.',
      LIMIT_FILE_COUNT: 'Trop de fichiers envoyés.',
    };
    return res.status(400).json({ 
      errors: [messages[err.code] || `Erreur upload: ${err.message}`] 
    });
  }
  next(err);
});
```

## Points clés

1. **Multer est un middleware** : il s'exécute avant le controller
2. **Noms uniques** : évite les conflits
3. **Organisation** : fichiers triés par type
4. **Limites de taille** : protège le serveur
5. **Chemins relatifs** en BDD

## Prochaine étape

→ [Validation avec Zod](05-VALIDATION-ZOD.md)
