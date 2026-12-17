// Tarif öneri servisi — ekibin scripts/recommender.py (v2) kurallarının Node.js / MySQL karşılığı.
// Kurallar: docs/recommendation-api.md ve ekip reposundaki docs/recommendation-final-rules.md
const recipeModel = require('../models/recipeModel');
const profileModel = require('../models/profileModel');
const calorieService = require('./calorieService');
const AppError = require('../utils/AppError');
const { validate, isBlank } = require('../utils/validators');
const {
  DIET_TYPES, RECIPE_MEAL_TYPES, DIFFICULTIES, ALLERGEN_CODES, normalizeAllergen, normalizeIngredient,
} = require('../config/domain');

// Profilden otomatik üst sınır: bir öğün günlük hedefin en fazla %40'ı (varsayım)
const MEAL_SHARE_OF_DAILY_GOAL = 0.4;

const RULES = {
  dietType: { enum: DIET_TYPES },
  allergies: { type: 'array', maxItems: 20 },
  excludedIngredients: { type: 'array', maxItems: 30 },
  availableIngredients: { type: 'array', maxItems: 50 },
  minCalories: { type: 'integer', min: 0, max: 5000 },
  maxCalories: { type: 'integer', min: 0, max: 5000 },
  category: { type: 'string', maxLength: 100 },
  mealType: { enum: RECIPE_MEAL_TYPES },
  difficulty: { enum: DIFFICULTIES },
  cookingMethod: { type: 'string', maxLength: 100 },
  maxPrepTime: { type: 'integer', min: 0, max: 1440 },
  maxCookTime: { type: 'integer', min: 0, max: 1440 },
  minMatch: { type: 'integer', min: 1, max: 20 },
  limit: { type: 'integer', min: 1, max: 50 },
};

const unique = (list) => [...new Set(list.filter(Boolean))];

// Alerjenleri koda çevirir, bilinmeyen varsa alan hatası fırlatır
function toAllergenCodes(list, field = 'allergies') {
  const codes = unique((list || []).map(normalizeAllergen));
  const unknown = codes.filter((c) => !ALLERGEN_CODES.includes(c));
  if (unknown.length) {
    throw AppError.badRequest('Gönderilen bilgiler hatalı', { [field]: `Bilinmeyen alerjen: ${unknown.join(', ')}. Geçerli değerler: ${ALLERGEN_CODES.join(', ')}` });
  }
  return codes;
}

async function buildFilters(input, userId) {
  validate(input, RULES);
  if (input.excludeRecipeIds !== undefined
    && (!Array.isArray(input.excludeRecipeIds) || input.excludeRecipeIds.length > 200 || input.excludeRecipeIds.some((x) => !Number.isInteger(x) || x <= 0))) {
    throw AppError.badRequest('Gönderilen bilgiler hatalı', { excludeRecipeIds: 'Pozitif tam sayı listesi olmalıdır (en fazla 200)' });
  }
  const profile = userId ? await profileModel.findByUserId(userId) : null;

  const allergies = unique([...toAllergenCodes(input.allergies), ...((profile && profile.allergies) || [])]);
  const excludedIngredients = unique([...(input.excludedIngredients || []), ...((profile && profile.dislikedIngredients) || [])].map(normalizeIngredient));
  const availableIngredients = unique((input.availableIngredients || []).map(normalizeIngredient));
  let dietType = input.dietType || (profile && profile.dietType) || undefined;
  if (dietType === 'hepsi') dietType = undefined;

  let minCalories = isBlank(input.minCalories) ? undefined : Number(input.minCalories);
  let maxCalories = isBlank(input.maxCalories) ? undefined : Number(input.maxCalories);
  let calorieSource = minCalories !== undefined || maxCalories !== undefined ? 'istek' : null;
  if (calorieSource === null) {
    const { goal } = calorieService.goalFromProfile(profile);
    if (profile && goal) {
      maxCalories = Math.round(goal * MEAL_SHARE_OF_DAILY_GOAL);
      calorieSource = 'profil';
    }
  }
  if (minCalories !== undefined && maxCalories !== undefined && minCalories > maxCalories) {
    throw AppError.badRequest('Gönderilen bilgiler hatalı', { minCalories: 'minCalories, maxCalories değerinden büyük olamaz' });
  }

  return {
    dietType, allergies, excludedIngredients, availableIngredients, minCalories, maxCalories,
    category: input.category || undefined,
    mealType: input.mealType || undefined,
    difficulty: input.difficulty || undefined,
    cookingMethod: input.cookingMethod || undefined,
    maxPrepTime: isBlank(input.maxPrepTime) ? undefined : Number(input.maxPrepTime),
    maxCookTime: isBlank(input.maxCookTime) ? undefined : Number(input.maxCookTime),
    excludeRecipeIds: input.excludeRecipeIds || [],
    minMatch: Number(input.minMatch) || 1,
    calorieSource,
    usedProfile: Boolean(profile),
    limit: Number(input.limit) || 10,
  };
}

function summary(row) {
  const r = recipeModel.toRecipe(row);
  return {
    id: r.id, title: r.title, category: r.category, difficulty: r.difficulty, calories: r.calories,
    prepTimeMinutes: r.prepTimeMinutes, cookTimeMinutes: r.cookTimeMinutes, dietType: r.dietType, mealType: r.mealType, allergens: r.allergens,
  };
}

async function recommend(input, userId) {
  const filters = await buildFilters(input || {}, userId);
  let recipes;
  let total;

  if (filters.availableIngredients.length) {
    // Ekip sıralaması: eşleşen malzeme sayısı ↓, eşleşme yüzdesi ↓, nadir malzeme puanı (IDF) ↓
    const [rows, dfInfo] = await Promise.all([
      recipeModel.findMatchingIngredients(filters, filters.availableIngredients, filters.minMatch),
      recipeModel.ingredientDocumentFrequency(),
    ]);
    const idf = (name) => Math.log((dfInfo.total + 1) / ((dfInfo.df.get(name) || 0) + 1)) + 1;
    const scored = rows
      .map((row) => {
        const matched = row.matched_names ? row.matched_names.split('|').sort((a, b) => a.localeCompare(b, 'tr')) : [];
        const matchedCount = Number(row.matched_count);
        const totalIngredients = Number(row.total_ingredients);
        return {
          row, matched, matchedCount, totalIngredients,
          matchPercent: Math.round((matchedCount * 1000) / totalIngredients) / 10,
          idfScore: Math.round(matched.reduce((s, n) => s + idf(n), 0) * 100) / 100,
        };
      })
      .sort((a, b) => b.matchedCount - a.matchedCount || b.matchPercent - a.matchPercent || b.idfScore - a.idfScore || a.row.recipe_id - b.row.recipe_id);
    total = scored.length;
    const top = scored.slice(0, filters.limit);
    const names = await recipeModel.findIngredientNames(top.map((s) => s.row.recipe_id));
    recipes = top.map((s) => ({
      ...summary(s.row),
      matchedCount: s.matchedCount,
      totalIngredients: s.totalIngredients,
      matchPercent: s.matchPercent,
      idfScore: s.idfScore,
      matchedIngredients: s.matched,
      missingIngredients: names.get(s.row.recipe_id).filter((n) => !s.matched.includes(n)).sort((a, b) => a.localeCompare(b, 'tr')),
    }));
  } else {
    // Malzeme verilmediyse: filtrelere uyan tarifler, düşük kaloriden yükseğe
    const result = await recipeModel.findAll(filters, { limit: filters.limit, offset: 0, orderBy: 'r.calories_per_serving ASC, r.recipe_id ASC' });
    recipes = result.rows.map(summary);
    total = result.total;
  }

  const { limit, ...applied } = filters;
  const filtersApplied = Object.fromEntries(Object.entries(applied).map(([k, v]) => [k, v === undefined ? null : v]));
  return { filtersApplied, total, recipes };
}

module.exports = { recommend, toAllergenCodes, MEAL_SHARE_OF_DAILY_GOAL };
