const recipeService = require('../services/recipeService');
const { sendSuccess } = require('../utils/response');

async function list(req, res) {
  const { recipes, meta } = await recipeService.list(req.query);
  const message = recipes.length ? 'Tarifler listelendi' : 'Aramanıza uygun tarif bulunamadı';
  return sendSuccess(res, { data: recipes, meta, message });
}

async function detail(req, res) {
  const recipe = await recipeService.getDetail(req.params.id, req.user && req.user.id);
  return sendSuccess(res, { data: recipe });
}

async function categories(req, res) {
  return sendSuccess(res, { data: await recipeService.categories() });
}

module.exports = { list, detail, categories };
