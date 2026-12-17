const { checkConnection } = require('../config/db');
const { sendSuccess, sendError } = require('../utils/response');

async function health(req, res) {
  let database = 'up';
  try { await checkConnection(); } catch { database = 'down'; }
  const data = { status: database === 'up' ? 'ok' : 'degraded', database, uptimeSeconds: Math.round(process.uptime()), timestamp: new Date().toISOString() };
  if (database === 'down') return sendError(res, { status: 503, code: 'DATABASE_UNAVAILABLE', message: 'Veritabanına bağlanılamıyor', details: data });
  return sendSuccess(res, { data, message: 'Servis çalışıyor' });
}

module.exports = { health };
