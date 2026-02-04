/**
 * Configuration de la connexion à la base de données MySQL
 */

const mysql = require('mysql2/promise');

// Création d'un pool de connexions (réutilise les connexions)
const pool = mysql.createPool({
  host: process.env.DB_HOST || 'localhost',
  port: process.env.DB_PORT || 3306,
  database: process.env.DB_NAME || 'api_youtube',
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || '',
  waitForConnections: true,
  connectionLimit: 10,
});

/**
 * Exécute une requête préparée
 * @param {string} text - Requête SQL avec ? (ex: 'SELECT * FROM users WHERE id = ?')
 * @param {Array} params - Valeurs à injecter
 */
async function query(text, params = []) {
  const [rows] = await pool.execute(text, params);
  const rowCount = Array.isArray(rows) ? rows.length : rows?.affectedRows ?? 0;
  return { rows, rowCount };
}

module.exports = { query };
