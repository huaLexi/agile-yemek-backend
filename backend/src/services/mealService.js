const mealModel = require('../models/mealModel');
const recipeModel = require('../models/recipeModel');
const calorieService = require('./calorieService');
const AppError = require('../utils/AppError');
const { validate, parseId, isBlank } = require('../utils/validators');
const { today, addDays } = require('../utils/date');

const { MEAL_RECORD_TYPES: MEAL_TYPES } = require('../config/domain');
const MAX_HISTORY_DAYS = 366;

async function addMeal(userId, input) {
  validate(input, {
    mealType: { required: true, enum: MEAL_TYPES },
    recipeId: { type: 'integer', min: 1 },
    customName: { type: 'string', maxLength: 255 },
    calories: { type: 'integer', min: 0, max: 10000 },
    proteinG: { type: 'number', min: 0, max: 1000 },
    carbsG: { type: 'number', min: 0, max: 1000 },
    fatG: { type: 'number', min: 0, max: 1000 },
    portion: { type: 'number', min: 0.1, max: 10 },
    mealDate: { type: 'date' },
  });
  const body = input;
  const portion = isBlank(body.portion) ? 1 : Number(body.portion);
  const mealDate = body.mealDate || today();
  if (mealDate > addDays(today(), 1)) {
    throw AppError.badRequest('Gönderilen bilgiler hatalı', { mealDate: 'Gelecek tarihli öğün eklenemez' });
  }

  if (!isBlank(body.recipeId)) {
    const recipe = await recipeModel.findById(Number(body.recipeId));
    if (!recipe) throw AppError.notFound('Tarif bulunamadı');
    return mealModel.create({
      userId, recipeId: recipe.recipe_id, mealType: body.mealType, portion, mealDate,
      ...calorieService.forPortion(recipe, portion),
    });
  }

  // Tarif dışı yiyecek: ad ve kalori zorunlu
  const errors = {};
  if (isBlank(body.customName)) errors.customName = 'Tarif seçilmediyse yiyecek adı zorunludur';
  if (isBlank(body.calories)) errors.calories = 'Tarif seçilmediyse kalori zorunludur';
  if (Object.keys(errors).length) throw AppError.badRequest('Gönderilen bilgiler hatalı', errors);

  const r1 = (v) => (isBlank(v) ? 0 : Math.round(Number(v) * portion * 10) / 10);
  return mealModel.create({
    userId, customName: body.customName.trim(), mealType: body.mealType, portion, mealDate,
    calories: calorieService.caloriesForPortion(Number(body.calories), portion),
    proteinG: r1(body.proteinG), carbsG: r1(body.carbsG), fatG: r1(body.fatG),
  });
}

async function deleteMeal(userId, idParam) {
  const id = parseId(idParam, 'öğün id');
  const deleted = await mealModel.deleteForUser(id, userId);
  // Başka kullanıcıya ait kayıt için de 404: kaydın varlığı sızdırılmaz
  if (!deleted) throw AppError.notFound('Öğün kaydı bulunamadı');
}

async function listHistory(userId, query) {
  validate(query, {
    from: { type: 'date' },
    to: { type: 'date' },
    page: { type: 'integer', min: 1 },
    limit: { type: 'integer', min: 1, max: 100 },
  });
  const to = query.to || today();
  const from = query.from || addDays(to, -29);
  if (from > to) throw AppError.badRequest('Gönderilen bilgiler hatalı', { from: 'Başlangıç tarihi bitişten sonra olamaz' });
  if (addDays(from, MAX_HISTORY_DAYS) < to) {
    throw AppError.badRequest('Gönderilen bilgiler hatalı', { from: `En fazla ${MAX_HISTORY_DAYS} günlük aralık sorgulanabilir` });
  }
  const page = Number(query.page) || 1;
  const limit = Number(query.limit) || 50;
  const { rows, total } = await mealModel.listForUser(userId, { from, to, limit, offset: (page - 1) * limit });
  return { meals: rows, meta: { from, to, page, limit, total, totalPages: Math.ceil(total / limit) } };
}

module.exports = { addMeal, deleteMeal, listHistory, MEAL_TYPES };
