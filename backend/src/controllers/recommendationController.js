const recommendationService = require('../services/recommendationService');
const calorieService = require('../services/calorieService');
const { sendSuccess } = require('../utils/response');

async function recommend(req, res) {
  const result = await recommendationService.recommend(req.body, req.user && req.user.id);
  const message = result.recipes.length ? 'Size uygun tarifler bulundu' : 'Tercihlerinize uygun tarif bulunamadı, filtreleri gevşetmeyi deneyin';
  return sendSuccess(res, { data: result, message });
}

async function calculateCalories(req, res) {
  return sendSuccess(res, { data: calorieService.calculateFromInput(req.body), message: 'Günlük kalori ihtiyacı hesaplandı' });
}

async function recipeCalories(req, res) {
  return sendSuccess(res, { data: await calorieService.recipeCalories(req.params.id, req.query.portion) });
}

async function dailySummary(req, res) {
  return sendSuccess(res, { data: await calorieService.dailySummary(req.user.id, req.query.date) });
}

module.exports = { recommend, calculateCalories, recipeCalories, dailySummary };
