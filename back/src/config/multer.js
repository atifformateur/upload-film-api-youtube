/**
 * Configuration Multer pour l'upload de fichiers
 *
 * Multer gère les requêtes multipart/form-data.
 * Les fichiers sont triés par type dans des sous-dossiers de uploads/.
 */

const path = require('path');
const fs = require('fs');
const multer = require('multer');

// Dossier de base pour les uploads
const UPLOAD_DIR = path.join(__dirname, '../../uploads');

// Sous-dossiers par type de fichier
const SUBDIRS = {
  video: 'videos',
  srt: 'srt',
  poster: 'images',
  illustration_1: 'images',
  illustration_2: 'images',
  illustration_3: 'images',
};

// Crée les dossiers nécessaires au démarrage
function ensureUploadDirs() {
  if (!fs.existsSync(UPLOAD_DIR)) fs.mkdirSync(UPLOAD_DIR, { recursive: true });
  const dirs = [...new Set(Object.values(SUBDIRS))];
  dirs.forEach((subdir) => {
    const dir = path.join(UPLOAD_DIR, subdir);
    if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
  });
}
ensureUploadDirs();

// Génère un nom unique : timestamp + random + extension
const getUniqueFilename = (originalName) => {
  const ext = path.extname(originalName) || '';
  const base = Date.now() + '-' + Math.random().toString(36).slice(2, 8);
  return base + ext;
};

// Stockage sur disque : destination selon le champ, nom unique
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

// Configuration pour la route vidéo : champs multiples
const uploadVideo = multer({
  storage,
  limits: { fileSize: 100 * 1024 * 1024 }, // 100 Mo max par fichier
}).fields([
  { name: 'video', maxCount: 1 },
  { name: 'srt', maxCount: 1 },
  { name: 'poster', maxCount: 1 },
  { name: 'illustration_1', maxCount: 1 },
  { name: 'illustration_2', maxCount: 1 },
  { name: 'illustration_3', maxCount: 1 },
]);

/**
 * Retourne le chemin relatif pour la BDD (ex: "videos/abc123.mp4")
 */
function getRelativePath(fieldname, filename) {
  const subdir = SUBDIRS[fieldname];
  return `${subdir}/${filename}`;
}

module.exports = { uploadVideo, UPLOAD_DIR, getRelativePath };
