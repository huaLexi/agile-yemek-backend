const crypto = require('node:crypto');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const userModel = require('../models/userModel');
const tokenModel = require('../models/tokenModel');
const AppError = require('../utils/AppError');
const { validate } = require('../utils/validators');
const { jwt: jwtConfig } = require('../config/env');

const SALT_ROUNDS = 10;
const USERNAME_RE = /^[A-Za-z0-9_.]+$/;

function signToken(user) {
  return jwt.sign({ sub: String(user.id), email: user.email }, jwtConfig.secret, { expiresIn: jwtConfig.expiresIn, jwtid: crypto.randomUUID() });
}

async function register(input) {
  validate(input, {
    username: { required: true, type: 'string', minLength: 3, maxLength: 30 },
    email: { required: true, type: 'email' },
    password: { required: true, type: 'string', minLength: 8, maxLength: 72 },
  });
  const { password } = input;
  if (!/[A-Za-zÇĞİÖŞÜçğıöşü]/.test(password) || !/\d/.test(password)) {
    throw AppError.badRequest('Gönderilen bilgiler hatalı', { password: 'Şifre en az bir harf ve bir rakam içermelidir' });
  }

  const username = input.username.trim();
  if (!USERNAME_RE.test(username)) {
    throw AppError.badRequest('Gönderilen bilgiler hatalı', { username: 'Kullanıcı adı yalnızca harf, rakam, nokta ve alt çizgi içerebilir' });
  }
  const email = input.email.trim().toLowerCase();

  if (await userModel.findByEmail(email)) {
    throw AppError.conflict('Bu e-posta adresiyle kayıtlı bir kullanıcı zaten var');
  }
  if (await userModel.findByUsername(username)) {
    throw AppError.conflict('Bu kullanıcı adı alınmış, başka bir tane deneyin');
  }

  const passwordHash = await bcrypt.hash(password, SALT_ROUNDS);
  const user = await userModel.create({ username, email, passwordHash });
  return { user, token: signToken(user) };
}

async function login(input) {
  validate(input, {
    email: { required: true, type: 'email' },
    password: { required: true, type: 'string' },
  });
  const email = input.email.trim().toLowerCase();
  const record = await userModel.findByEmail(email);
  // Kullanıcı yoksa da aynı mesaj: hangi e-postaların kayıtlı olduğu dışarı sızmaz
  const ok = record && (await bcrypt.compare(input.password, record.passwordHash));
  if (!ok) {
    throw new AppError(401, 'INVALID_CREDENTIALS', 'E-posta veya şifre hatalı');
  }
  const user = { id: record.id, username: record.username, email: record.email };
  return { user, token: signToken(user) };
}

async function getById(id) {
  const user = await userModel.findById(id);
  if (!user) throw AppError.notFound('Kullanıcı bulunamadı');
  return user;
}

// Çıkış: kullanılan token iptal listesine eklenir, süresi dolanlar temizlenir.
// (Bu sürümden önce verilmiş, jti içermeyen token'lar iptal edilemez; süreleri dolunca geçersiz olur.)
async function logout(user) {
  if (user.token && user.token.jti) {
    await tokenModel.revoke({ jti: user.token.jti, userId: user.id, exp: user.token.exp });
  }
  await tokenModel.deleteExpired();
}

module.exports = { register, login, getById, logout };
