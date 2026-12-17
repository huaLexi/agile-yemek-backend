// Tüm beklenen hatalar bu sınıfla fırlatılır; errorHandler standart cevaba çevirir.
class AppError extends Error {
  constructor(statusCode, code, message, details) {
    super(message);
    this.statusCode = statusCode;
    this.code = code;
    this.details = details;
  }

  static badRequest(message, details) { return new AppError(400, 'VALIDATION_ERROR', message, details); }
  static unauthorized(message = 'Bu işlem için giriş yapmalısınız') { return new AppError(401, 'UNAUTHORIZED', message); }
  static forbidden(message = 'Bu kayda erişim yetkiniz yok') { return new AppError(403, 'FORBIDDEN', message); }
  static notFound(message = 'Kayıt bulunamadı') { return new AppError(404, 'NOT_FOUND', message); }
  static conflict(message) { return new AppError(409, 'CONFLICT', message); }
}

module.exports = AppError;
