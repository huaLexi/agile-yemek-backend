const jwt = require('jsonwebtoken');
const { jwt: jwtConfig } = require('../config/env');
const AppError = require('../utils/AppError');

function readToken(req) {
  const header = req.headers.authorization || '';
  const [scheme, token] = header.split(' ');
  return scheme === 'Bearer' && token ? token : null;
}

function verify(token) {
  try {
    const payload = jwt.verify(token, jwtConfig.secret);
    return { id: Number(payload.sub), email: payload.email };
  } catch (err) {
    throw AppError.unauthorized('Oturum geçersiz veya süresi dolmuş, lütfen tekrar giriş yapın');
  }
}

// Zorunlu giriş: token yoksa 401
function requireAuth(req, res, next) {
  const token = readToken(req);
  if (!token) return next(AppError.unauthorized());
  try {
    req.user = verify(token);
    return next();
  } catch (err) {
    return next(err);
  }
}

// İsteğe bağlı giriş: token varsa kullanıcıyı ekler, yoksa devam eder
function optionalAuth(req, res, next) {
  const token = readToken(req);
  if (!token) return next();
  try {
    req.user = verify(token);
    return next();
  } catch (err) {
    return next(err);
  }
}

module.exports = { requireAuth, optionalAuth };
