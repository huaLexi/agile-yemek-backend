const { pool } = require('../config/db');

const PUBLIC_FIELDS = 'user_id AS id, username, email, created_at AS createdAt';

async function findByEmail(email) {
  const [rows] = await pool.execute('SELECT user_id AS id, username, email, password_hash AS passwordHash FROM users WHERE email = ?', [email]);
  return rows[0] || null;
}

async function findByUsername(username) {
  const [rows] = await pool.execute(`SELECT ${PUBLIC_FIELDS} FROM users WHERE username = ?`, [username]);
  return rows[0] || null;
}

async function findById(id) {
  const [rows] = await pool.execute(`SELECT ${PUBLIC_FIELDS} FROM users WHERE user_id = ?`, [id]);
  return rows[0] || null;
}

async function create({ username, email, passwordHash }) {
  const [result] = await pool.execute('INSERT INTO users (username, email, password_hash) VALUES (?, ?, ?)', [username, email, passwordHash]);
  return findById(result.insertId);
}

module.exports = { findByEmail, findByUsername, findById, create };
