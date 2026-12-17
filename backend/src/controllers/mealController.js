const mealService = require('../services/mealService');
const { sendSuccess } = require('../utils/response');

async function add(req, res) {
  const meal = await mealService.addMeal(req.user.id, req.body);
  return sendSuccess(res, { status: 201, data: meal, message: 'Öğün eklendi' });
}

async function remove(req, res) {
  await mealService.deleteMeal(req.user.id, req.params.id);
  return sendSuccess(res, { message: 'Öğün silindi' });
}

async function history(req, res) {
  const { meals, meta } = await mealService.listHistory(req.user.id, req.query);
  return sendSuccess(res, { data: meals, meta, message: meals.length ? 'Öğünler listelendi' : 'Bu tarih aralığında öğün kaydı yok' });
}

module.exports = { add, remove, history };
