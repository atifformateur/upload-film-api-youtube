# Installation et Configuration

## 1. Installation du projet

```bash
cd back
npm install
```

**Dépendances installées :**
- `express` : framework web
- `cors` : autoriser les requêtes cross-origin
- `morgan` : logger HTTP
- `dotenv` : variables d'environnement
- `mysql2` : client MySQL
- `multer` : upload de fichiers
- `zod` : validation de données
- `googleapis` : client API Google/YouTube
- `nodemon` : redémarrage auto en dev

## 2. Configuration de la base de données

### Créer la base dans phpMyAdmin

1. Ouvrir phpMyAdmin
2. Créer une base `api_youtube`
3. Exécuter le fichier `back/database/schema.sql`


## 3. Variables d'environnement

Créer un fichier `.env` dans le dossier `back/` :

```env
# Serveur
PORT=3000

# Base de données MySQL
DB_HOST=localhost
DB_PORT=3306
DB_NAME=api_youtube
DB_USER=root
DB_PASSWORD=

# YouTube API (optionnel au début)
YOUTUBE_CLIENT_ID=
YOUTUBE_CLIENT_SECRET=
YOUTUBE_REDIRECT_URI=http://localhost:3001/callback
YOUTUBE_REFRESH_TOKEN=
```

**Important :** Les identifiants YouTube sont nécessaires uniquement pour la publication sur YouTube. Le projet fonctionne en mode local sans.

## 4. Démarrage

```bash
cd back
npm run dev
```

Le serveur démarre sur `http://localhost:3000`

## 5. Tester l'installation

1. Ouvrir `http://localhost:3000/health`
2. Si vous voyez `{"status":"ok","message":"API en ligne"}`, c'est bon !

## Prochaine étape

→ [Structure du projet](02-STRUCTURE-PROJET.md)
