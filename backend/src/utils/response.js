// Standart API cevap formatı:
// Başarılı: { success: true, message, data, meta? }
// Hatalı:   { success: false, error: { code, message, details? } }
function sendSuccess(res, { data = null, message = 'İşlem başarılı', meta, status = 200 } = {}) {
  const body = { success: true, message, data };
  if (meta) body.meta = meta;
  return res.status(status).json(body);
}

function sendError(res, { status = 500, code = 'INTERNAL_ERROR', message = 'Beklenmeyen bir hata oluştu', details } = {}) {
  const error = { code, message };
  if (details) error.details = details;
  return res.status(status).json({ success: false, error });
}

module.exports = { sendSuccess, sendError };
