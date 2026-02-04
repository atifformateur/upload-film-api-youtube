# Structure du Projet

## Arborescence Backend

```
back/
├── src/
│   ├── config/           # Configuration (BDD, Multer, YouTube)
│   │   ├── database.js   # Connexion MySQL
│   │   ├── multer.js     # Upload fichiers
│   │   └── youtube.js    # OAuth YouTube
│   │
│   ├── controllers/      # Logique métier
│   │   └── videoController.js
│   │
│   ├── routes/           # Définition des routes
│   │   ├── index.js      # Centralisation
│   │   └── videos.js     # Routes vidéos
│   │
│   ├── services/         # Services externes
│   │   └── youtubeService.js
│   │
│   ├── validators/       # Validation Zod
│   │   └── videoValidator.js
│   │
│   ├── app.js           # Configuration Express
│   └── index.js         # Point d'entrée
│
├── database/            # Scripts SQL
│   ├── schema.sql       # Schéma de base
│   └── migrations/      # Modifications BDD
│
├── uploads/             # Fichiers uploadés (gitignored)
│   ├── videos/
│   ├── images/
│   └── srt/
│
├── .env                 # Variables d'environnement
└── package.json
```

## Flux de traitement d'une requête

```
1. Client (Postman/Frontend)
   ↓
2. Route (routes/videos.js)
   ↓
3. Middleware Multer (sauvegarde fichiers)
   ↓
4. Controller (videoController.js)
   ↓ validation
5. Validator (Zod)
   ↓ sauvegarde BDD
6. Database (MySQL)
   ↓ upload YouTube
7. Service YouTube
   ↓
8. Réponse au client (JSON)
```

## Principes d'organisation

### 1. Séparation des responsabilités

Chaque dossier a un rôle précis :
- `config/` : paramètres de configuration
- `routes/` : définition des endpoints
- `controllers/` : logique métier
- `validators/` : règles de validation
- `services/` : interactions avec APIs externes

### 2. Point d'entrée centralisé

`index.js` → `app.js` → `routes/index.js` → `routes/videos.js`

### 3. Configuration vs Code

Les éléments configurables sont dans `.env`, pas en dur dans le code.

## Prochaine étape

→ [Base de données](03-BASE-DE-DONNEES.md)
