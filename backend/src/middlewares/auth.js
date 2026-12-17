const jwt = require('jsonwebtoken');
const { jwt: jwtConfig } = require('../config/env');
const AppError = require('../utils/AppError');
const tokenModel = require('../models/tokenModel');

function readToken(req) {
  const header = req.headers.authorization || '';
  const [scheme, token] = header.split(' ');
  return scheme === 'Bearer' && token ? token : null;
}

const invalid = () => AppError.unauthorized('Oturum geçersiz veya süresi dolmuş, lütfen tekrar giriş yapın');

// İmzayı ve süreyi kontrol eder, sonra token çıkışla iptal edilmiş mi diye bakar
async function verify(token) {
  let payload;
  try {
    payload = jwt.verify(token, jwtConfig.secret);
  } catch (err) {
    throw invalid();
  }
  if (payload.jti && await tokenModel.isRevoked(payload.jti)) throw invalid();
  return { id: Number(payload.sub), email: payload.email, token: { jti: payload.jti || null, exp: payload.exp } };
}

// Zorunlu giriş: token yoksa 401
async function requireAuth(req, res, next) {
  const token = readToken(req);
  if (!token) return next(AppError.unauthorized());
  try {
    req.user = await verify(token);
    return next();
  } catch (err) {
    return next(err);
  }
}

// İsteğe bağlı giriş: token varsa kullanıcıyı ekler, yoksa devam eder
async function optionalAuth(req, res, next) {
  const token = readToken(req);
  if (!token) return next();
  try {
    req.user = await verify(token);
    return next();
  } catch (err) {
    return next(err);
  }
}

module.exports = { requireAuth, optionalAuth };
