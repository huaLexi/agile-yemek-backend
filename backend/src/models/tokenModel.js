const { pool } = require('../config/db');

// Çıkış yapılan token'ı iptal listesine ekler (aynı token iki kez gelirse hata vermez)
async function revoke({ jti, userId, exp }) {
  await pool.execute('INSERT IGNORE INTO revoked_tokens (jti, user_id, expires_at) VALUES (?, ?, FROM_UNIXTIME(?))', [jti, userId, exp]);
}

async function isRevoked(jti) {
  const [rows] = await pool.execute('SELECT 1 FROM revoked_tokens WHERE jti = ? LIMIT 1', [jti]);
  return rows.length > 0;
}

// Süresi dolmuş token'lar zaten geçersizdir; listede tutmaya gerek yok
async function deleteExpired() {
  const [result] = await pool.execute('DELETE FROM revoked_tokens WHERE expires_at < NOW()');
  return result.affectedRows;
}

module.exports = { revoke, isRevoked, deleteExpired };
