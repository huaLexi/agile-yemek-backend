const TZ = process.env.APP_TIMEZONE || 'Europe/Istanbul';

// YYYY-MM-DD, uygulama saat diliminde
function today() {
  return new Date().toLocaleDateString('sv-SE', { timeZone: TZ });
}

function addDays(dateStr, days) {
  const d = new Date(`${dateStr}T00:00:00Z`);
  d.setUTCDate(d.getUTCDate() + days);
  return d.toISOString().slice(0, 10);
}

module.exports = { today, addDays };
