const recipeModel = require('../models/recipeModel');
const favoriteModel = require('../models/favoriteModel');
const AppError = require('../utils/AppError');
const { validate, parseId, isBlank } = require('../utils/validators');
const { DIET_TYPES, RECIPE_MEAL_TYPES, DIFFICULTIES } = require('../config/domain');

const MAX_LIMIT = 50;
const optNum = (v) => (isBlank(v) ? undefined : Number(v));

async function list(query) {
  validate(query, {
    search: { type: 'string', maxLength: 100 },
    category: { type: 'string', maxLength: 100 },
    dietType: { enum: DIET_TYPES },
    mealType: { enum: RECIPE_MEAL_TYPES },
    difficulty: { enum: DIFFICULTIES },
    minCalories: { type: 'integer', min: 0 },
    maxCalories: { type: 'integer', min: 0 },
    page: { type: 'integer', min: 1 },
    limit: { type: 'integer', min: 1, max: MAX_LIMIT },
  });
  const page = Number(query.page) || 1;
  const limit = Number(query.limit) || 20;
  const filters = {
    search: query.search ? query.search.trim() : undefined,
    category: query.category || undefined,
    dietType: query.dietType || undefined,
    mealType: query.mealType || undefined,
    difficulty: query.difficulty || undefined,
    minCalories: optNum(query.minCalories),
    maxCalories: optNum(query.maxCalories),
  };
  if (filters.minCalories !== undefined && filters.maxCalories !== undefined && filters.minCalories > filters.maxCalories) {
    throw AppError.badRequest('Gönderilen bilgiler hatalı', { minCalories: 'minCalories, maxCalories değerinden büyük olamaz' });
  }

  const { total, rows } = await recipeModel.findAll(filters, { limit, offset: (page - 1) * limit });
  return {
    recipes: rows.map((r) => recipeModel.toRecipe(r)),
    meta: { page, limit, total, totalPages: Math.ceil(total / limit) },
  };
}

async function getDetail(idParam, userId) {
  const id = parseId(idParam, 'tarif id');
  const row = await recipeModel.findById(id);
  if (!row) throw AppError.notFound('Tarif bulunamadı');
  const recipe = recipeModel.toRecipe(row, { full: true });
  recipe.ingredients = await recipeModel.findIngredients(id);
  if (userId) recipe.isFavorite = await favoriteModel.exists(userId, id);
  return recipe;
}

function categories() {
  return recipeModel.listCategories();
}

module.exports = { list, getDetail, categories };
