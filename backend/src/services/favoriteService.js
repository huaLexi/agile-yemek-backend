const favoriteModel = require('../models/favoriteModel');
const recipeModel = require('../models/recipeModel');
const AppError = require('../utils/AppError');
const { parseId } = require('../utils/validators');

async function list(userId) {
  const ids = await favoriteModel.listRecipeIds(userId);
  const rows = await recipeModel.findByIds(ids);
  const byId = new Map(rows.map((r) => [r.recipe_id, r]));
  // Favoriye eklenme sırasını koru
  return ids.filter((id) => byId.has(id)).map((id) => recipeModel.toRecipe(byId.get(id)));
}

async function add(userId, recipeIdParam) {
  const recipeId = parseId(recipeIdParam, 'tarif id');
  if (!(await recipeModel.findById(recipeId))) throw AppError.notFound('Tarif bulunamadı');
  const created = await favoriteModel.add(userId, recipeId);
  return { recipeId, created };
}

async function remove(userId, recipeIdParam) {
  const recipeId = parseId(recipeIdParam, 'tarif id');
  const removed = await favoriteModel.remove(userId, recipeId);
  if (!removed) throw AppError.notFound('Bu tarif favorilerinizde değil');
}

module.exports = { list, add, remove };
