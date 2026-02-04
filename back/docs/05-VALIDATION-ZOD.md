# Validation avec Zod

## Pourquoi valider ?

**Jamais faire confiance aux données utilisateur !**

Même si le frontend valide, un utilisateur malveillant peut :
- Modifier le code JavaScript
- Envoyer des requêtes directement avec Postman/curl
- Injecter du code malveillant

**La validation backend est obligatoire.**

## Qu'est-ce que Zod ?

Zod est une bibliothèque de validation TypeScript-first, utilisable en JavaScript. Elle permet de :
- Définir des schémas de données
- Valider automatiquement
- Obtenir des messages d'erreur clairs

## Définition du schéma

**Fichier :** `src/validators/videoValidator.js`

```javascript
const { z } = require('zod');

const videoUploadSchema = z.object({
  title: z.string()
    .min(2, 'Le titre doit faire au moins 2 caractères')
    .max(255),
  description: z.string()
    .max(5000) // Limite YouTube
    .optional()
    .nullable(),
  video: z.any().optional(), // Fichier Multer
  poster: z.any().optional(),
  srt: z.any().optional().nullable(),
});
```

### Types de validation

- `.string()` : doit être une chaîne de caractères
- `.min(2)` : longueur minimale
- `.max(255)` : longueur maximale
- `.optional()` : peut être absent
- `.nullable()` : peut être `null`
- `.any()` : n'importe quel type (fichiers Multer)

## Fonction de validation

```javascript
function validateVideoUpload(data) {
  const result = videoUploadSchema.safeParse(data);

  if (!result.success) {
    const errors = result.error.flatten().fieldErrors;
    const messages = Object.values(errors).flat();
    return { success: false, errors: messages };
  }

  // Vérifications supplémentaires
  if (!data.video) {
    return { success: false, errors: ['Le fichier vidéo est obligatoire.'] };
  }
  if (!data.poster) {
    return { success: false, errors: ['L\'image poster est obligatoire.'] };
  }

  return { success: true, data: result.data };
}
```

### `.safeParse()` vs `.parse()`

- `.parse()` → lance une exception si invalide
- `.safeParse()` → retourne `{ success: true/false }` (plus safe)

## Utilisation dans le controller

**Fichier :** `src/controllers/videoController.js`

```javascript
async function createVideo(req, res) {
  const files = req.files || {};
  const { title, description } = req.body;

  // Préparer les données
  const dataToValidate = {
    title: title?.trim(),
    description: description?.trim() || null,
    video: files.video?.[0],
    poster: files.poster?.[0],
    srt: files.srt?.[0] || null,
  };

  // Validation
  const validation = validateVideoUpload(dataToValidate);
  if (!validation.success) {
    return res.status(400).json({ errors: validation.errors });
  }

  // Suite du traitement...
}
```

## Exemple de réponse d'erreur

Si le titre est trop court :

```json
{
  "errors": [
    "Le titre doit faire au moins 2 caractères"
  ]
}
```

Si plusieurs erreurs :

```json
{
  "errors": [
    "Le titre doit faire au moins 2 caractères",
    "Le fichier vidéo est obligatoire."
  ]
}
```

## Validation côté serveur obligatoire

### Backend (Zod)
```javascript
const validation = validateVideoUpload(data);
```

**Avantages :**
- Sécurité (imparable)
- Validation centralisée
- Protection même si le client contourne le frontend

**Note :** Le frontend peut aussi valider pour améliorer l'expérience utilisateur, mais la validation backend est **obligatoire** pour la sécurité.

## Tester la validation avec Postman

Pour tester l'API sans frontend :

```
POST http://localhost:3000/videos
Body: form-data
  - title: "" (vide)
```

Réponse attendue :
```json
{
  "errors": ["Le titre doit faire au moins 2 caractères"]
}
```

## Points clés

1. **Toujours valider côté backend** (le client peut être contourné)
2. **Messages clairs** : facilite le débogage
3. **Validation en deux temps** :
   - Zod pour les types/formats
   - Logique custom pour les règles métier (fichier obligatoire, etc.)
4. **Status HTTP 400** pour les erreurs de validation

## Prochaine étape

→ [Routes et Controllers](06-ROUTES-CONTROLLERS.md)
