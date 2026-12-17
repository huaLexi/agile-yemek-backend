const AppError = require('../utils/AppError');
const { sendError } = require('../utils/response');
const logger = require('../utils/logger');

function notFoundHandler(req, res) {
  return sendError(res, { status: 404, code: 'ROUTE_NOT_FOUND', message: `${req.method} ${req.originalUrl} adresi bulunamadı` });
}

// eslint-disable-next-line no-unused-vars
function errorHandler(err, req, res, next) {
  if (err instanceof AppError) {
    return sendError(res, { status: err.statusCode, code: err.code, message: err.message, details: err.details });
  }
  // express.json() bozuk JSON
  if (err.type === 'entity.parse.failed') {
    return sendError(res, { status: 400, code: 'INVALID_JSON', message: 'İstek gövdesi geçerli bir JSON değil' });
  }
  if (err.type === 'entity.too.large') {
    return sendError(res, { status: 413, code: 'PAYLOAD_TOO_LARGE', message: 'İstek gövdesi çok büyük' });
  }
  // Yarış durumunda unique ihlali
  if (err.code === 'ER_DUP_ENTRY') {
    return sendError(res, { status: 409, code: 'CONFLICT', message: 'Bu kayıt zaten mevcut' });
  }
  logger.error('Beklenmeyen hata', { method: req.method, url: req.originalUrl, error: err.message, stack: err.stack });
  // Canlıda iç hata ayrıntısı kullanıcıya gösterilmez
  return sendError(res, { status: 500, code: 'INTERNAL_ERROR', message: 'Beklenmeyen bir hata oluştu, lütfen daha sonra tekrar deneyin' });
}

module.exports = { notFoundHandler, errorHandler };
