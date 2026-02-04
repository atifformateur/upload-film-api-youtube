# Base de Données MySQL

## Schéma

### Table `video`

Stocke les informations principales d'une vidéo.

```sql
CREATE TABLE video (
  id INT PRIMARY KEY AUTO_INCREMENT,
  title VARCHAR(255) NOT NULL,
  description TEXT DEFAULT NULL,
  video_path VARCHAR(500) NOT NULL,
  srt_path VARCHAR(500) DEFAULT NULL,
  poster_path VARCHAR(500) NOT NULL,
  youtube_video_id VARCHAR(50) DEFAULT NULL,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);
```

**Colonnes importantes :**
- `video_path` : chemin relatif du fichier vidéo (ex: `videos/abc123.mp4`)
- `srt_path` : sous-titres optionnels
- `youtube_video_id` : ID retourné par YouTube après upload (ex: `dQw4w9WgXcQ`)

### Table `video_illustration`

Les 3 images d'illustration, liées à une vidéo.

```sql
CREATE TABLE video_illustration (
  id INT PRIMARY KEY AUTO_INCREMENT,
  video_id INT NOT NULL,
  image_path VARCHAR(500) NOT NULL,
  position TINYINT NOT NULL,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (video_id) REFERENCES video(id) ON DELETE CASCADE,
  UNIQUE KEY unique_video_position (video_id, position)
);
```

**Points clés :**
- `FOREIGN KEY` : une illustration appartient à **une** vidéo
- `ON DELETE CASCADE` : si on supprime une vidéo, ses illustrations sont supprimées automatiquement
- `UNIQUE (video_id, position)` : une vidéo ne peut avoir qu'une image par position (1, 2, ou 3)

## Connexion MySQL avec Node.js

**Fichier :** `src/config/database.js`

```javascript
const mysql = require('mysql2/promise');

// Pool de connexions (réutilise les connexions)
const pool = mysql.createPool({
  host: process.env.DB_HOST || 'localhost',
  port: process.env.DB_PORT || 3306,
  database: process.env.DB_NAME || 'api_youtube',
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || '',
  waitForConnections: true,
  connectionLimit: 10,
});
```

### Pourquoi un pool ?

Au lieu de créer une nouvelle connexion à chaque requête, on réutilise un ensemble (pool) de connexions. Plus performant !

## Requêtes préparées (sécurisées)

```javascript
async function query(text, params = []) {
  const [rows] = await pool.execute(text, params);
  const rowCount = Array.isArray(rows) ? rows.length : rows?.affectedRows ?? 0;
  return { rows, rowCount };
}
```

### Exemple d'utilisation

** DANGER (injection SQL) :**
```javascript
const title = req.body.title;
query(`SELECT * FROM video WHERE title = '${title}'`);
// Si title = "'; DROP TABLE video; --", la BDD est détruite !
```

** SÉCURISÉ (requête préparée) :**
```javascript
const title = req.body.title;
query('SELECT * FROM video WHERE title = ?', [title]);
// Les ? sont remplacés de manière sécurisée
```

## Exemples de requêtes

### INSERT
```javascript
const result = await query(
  'INSERT INTO video (title, description, video_path) VALUES (?, ?, ?)',
  ['Mon titre', 'Ma description', 'videos/abc.mp4']
);
const newId = result.rows.insertId;
```

### SELECT
```javascript
const result = await query('SELECT * FROM video WHERE id = ?', [5]);
const video = result.rows[0];
```

### UPDATEs
```javascript
await query(
  'UPDATE video SET youtube_video_id = ? WHERE id = ?',
  ['dQw4w9WgXcQ', 5]
);
```

## Points clés

1. **Toujours utiliser des requêtes préparées** (jamais de concaténation de strings)
2. **Pool de connexions** pour les performances
3. **Foreign keys** pour l'intégrité des données
4. **Chemins relatifs** dans la BDD (pas de chemins absolus)

## Prochaine étape

→ [Upload de fichiers avec Multer](04-UPLOAD-FICHIERS.md)
