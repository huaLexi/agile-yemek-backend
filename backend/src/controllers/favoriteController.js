const favoriteService = require('../services/favoriteService');
const { sendSuccess } = require('../utils/response');

async function list(req, res) {
  const recipes = await favoriteService.list(req.user.id);
  return sendSuccess(res, { data: recipes, message: recipes.length ? 'Favoriler listelendi' : 'Henüz favori tarifiniz yok' });
}

async function add(req, res) {
  const { recipeId, created } = await favoriteService.add(req.user.id, req.params.recipeId);
  return sendSuccess(res, {
    status: created ? 201 : 200,
    data: { recipeId },
    message: created ? 'Tarif favorilere eklendi' : 'Tarif zaten favorilerinizde',
  });
}

async function remove(req, res) {
  await favoriteService.remove(req.user.id, req.params.recipeId);
  return sendSuccess(res, { message: 'Tarif favorilerden çıkarıldı' });
}

module.exports = { list, add, remove };
