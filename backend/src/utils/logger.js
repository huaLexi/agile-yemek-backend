// Basit JSON satır logları: canlıda stdout/stderr'den toplanır (pm2, docker logs vb.)
const silent = process.env.NODE_ENV === 'test';

function write(level, message, meta) {
  if (silent) return;
  const line = JSON.stringify({ time: new Date().toISOString(), level, message, ...meta });
  if (level === 'error') console.error(line);
  else console.log(line);
}

module.exports = {
  info: (m, meta) => write('info', m, meta),
  warn: (m, meta) => write('warn', m, meta),
  error: (m, meta) => write('error', m, meta),
};
