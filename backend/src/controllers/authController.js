const userService = require('../services/userService');
const { sendSuccess } = require('../utils/response');

async function register(req, res) {
  const result = await userService.register(req.body);
  return sendSuccess(res, { status: 201, message: 'Kayıt başarılı', data: result });
}

async function login(req, res) {
  const result = await userService.login(req.body);
  return sendSuccess(res, { message: 'Giriş başarılı', data: result });
}

async function me(req, res) {
  const user = await userService.getById(req.user.id);
  return sendSuccess(res, { data: user });
}

async function logout(req, res) {
  await userService.logout(req.user);
  return sendSuccess(res, { message: 'Çıkış yapıldı', data: null });
}

module.exports = { register, login, me, logout };
