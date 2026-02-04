const express = require('express');
const cors = require('cors');
const morgan = require('morgan');
const routes = require('./routes');

const app = express();

// Middlewares
app.use(cors());

app.use(express.json());
app.use(morgan('dev'));

// Routes
app.get('/health', (req, res) => {
  res.json({ status: 'ok', message: 'API en ligne' });
});

app.use(routes);

// Gestion des erreurs

// 404 - Route non trouvée
app.use((req, res) => {
  res.status(404).json({ error: 'Route non trouvée', path: req.path });
});

// Erreurs Multer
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

module.exports = app;
