const profileService = require('../services/profileService');
const { sendSuccess } = require('../utils/response');

async function get(req, res) {
  return sendSuccess(res, { data: await profileService.getProfile(req.user.id) });
}

async function update(req, res) {
  return sendSuccess(res, { data: await profileService.updateProfile(req.user.id, req.body), message: 'Profil güncellendi' });
}

module.exports = { get, update };
