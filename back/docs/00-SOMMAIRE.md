# Documentation - API Upload Vidéo YouTube

Documentation pédagogique pour comprendre et refaire le projet backend.

## Qu'est-ce que ce projet ?

Une API REST Node.js qui permet d'uploader des vidéos avec leurs métadonnées (titre, description, sous-titres, images). L'API stocke les fichiers localement dans MySQL ET les publie automatiquement sur YouTube via l'API YouTube Data v3.

## Technologies utilisées

- Node.js + Express (serveur API)
- MySQL (base de données)
- Multer (upload de fichiers)
- Zod (validation)
- YouTube Data API v3 (publication vidéos)

## Parcours d'apprentissage

Lisez les fichiers dans l'ordre suivant :

### 1. [Installation et configuration](01-INSTALLATION.md)
Installer le projet, créer la base de données, configurer les variables d'environnement.

### 2. [Structure du projet](02-STRUCTURE-PROJET.md)
Comprendre l'organisation des dossiers et fichiers.

### 3. [Base de données](03-BASE-DE-DONNEES.md)
Schéma MySQL, connexion avec `mysql2`, requêtes préparées.

### 4. [Upload de fichiers avec Multer](04-UPLOAD-FICHIERS.md)
Comment gérer l'upload de fichiers (vidéo, images, SRT).

### 5. [Validation avec Zod](05-VALIDATION-ZOD.md)
Valider les données côté backend de manière sécurisée.

### 6. [Routes et Controllers](06-ROUTES-CONTROLLERS.md)
Architecture des routes Express et logique métier.

### 7. [API YouTube](07-API-YOUTUBE.md)
Intégration avec YouTube : OAuth2, upload vidéo, miniatures, sous-titres.

### 8. [Bonnes pratiques](08-BONNES-PRATIQUES.md)
Récapitulatif des bonnes pratiques appliquées dans ce projet.

## Prérequis

Avant de commencer :
- Connaissances de base en JavaScript
- Notions de Node.js et Express
- Bases de MySQL

## Comment utiliser cette documentation ?

1. Lisez les fichiers **dans l'ordre**
2. Testez le code au fur et à mesure avec **Postman**
3. Modifiez et expérimentez pour mieux comprendre
4. Refaites le projet de zéro pour valider vos acquis

## Tester l'API

Utilisez **Postman** pour tester les endpoints :

```
POST http://localhost:3000/videos
Content-Type: multipart/form-data

Body (form-data):
- title: "Mon titre"
- description: "Ma description"
- video: [fichier .mp4]
- poster: [fichier .jpg]
- srt: [fichier .srt] (optionnel)
- illustration_1: [image] (optionnel)
- illustration_2: [image] (optionnel)
- illustration_3: [image] (optionnel)
```
