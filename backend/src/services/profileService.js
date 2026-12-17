const profileModel = require('../models/profileModel');
const userModel = require('../models/userModel');
const calorieService = require('./calorieService');
const AppError = require('../utils/AppError');
const { validate } = require('../utils/validators');
const { toAllergenCodes } = require('./recommendationService');
const { DIET_TYPES, normalizeIngredient } = require('../config/domain');

const EMPTY = {
  dietType: 'hepsi', allergies: [], dislikedIngredients: [], dailyCalorieGoal: null,
  heightCm: null, weightKg: null, age: null, gender: null, activityLevel: null,
};

const RULES = {
  dietType: { enum: DIET_TYPES },
  allergies: { type: 'array', maxItems: 20 },
  dislikedIngredients: { type: 'array', maxItems: 30 },
  dailyCalorieGoal: { type: 'integer', min: 800, max: 6000 },
  heightCm: { type: 'number', min: 100, max: 250 },
  weightKg: { type: 'number', min: 25, max: 350 },
  age: { type: 'integer', min: 13, max: 120 },
  gender: { enum: ['kadin', 'erkek'] },
  activityLevel: { enum: Object.keys(calorieService.ACTIVITY_MULTIPLIERS) },
};
const FIELDS = Object.keys(RULES);
const NUMERIC = ['dailyCalorieGoal', 'heightCm', 'weightKg', 'age'];

function withCalculations(preferences) {
  const { weightKg, heightCm, age, gender, activityLevel } = preferences;
  const calculated = weightKg && heightCm && age && gender
    ? calorieService.calculateNeeds({ weightKg, heightCm, age, gender, activityLevel: activityLevel || 'sedanter' })
    : null;
  return { ...preferences, calculatedNeeds: calculated };
}

async function getProfile(userId) {
  const user = await userModel.findById(userId);
  if (!user) throw AppError.notFound('Kullanıcı bulunamadı');
  const prefs = (await profileModel.findByUserId(userId)) || { ...EMPTY };
  return { user, preferences: withCalculations(prefs) };
}

// Kısmi güncelleme: gönderilmeyen alanlar korunur, null gönderilen alan temizlenir
async function updateProfile(userId, input) {
  const body = input || {};
  const unknown = Object.keys(body).filter((k) => !FIELDS.includes(k));
  if (unknown.length) {
    throw AppError.badRequest('Gönderilen bilgiler hatalı', Object.fromEntries(unknown.map((k) => [k, 'Bilinmeyen alan'])));
  }
  if (!Object.keys(body).length) throw AppError.badRequest('Güncellenecek en az bir alan gönderilmelidir');
  validate(body, RULES);
  for (const key of ['allergies', 'dislikedIngredients']) {
    if (Array.isArray(body[key]) && body[key].some((x) => x.includes(','))) {
      throw AppError.badRequest('Gönderilen bilgiler hatalı', { [key]: 'Her öğe ayrı gönderilmeli, öğe içinde virgül olamaz' });
    }
  }
  const joined = (body.dislikedIngredients || []).join(',');
  if (joined.length > 2000) throw AppError.badRequest('Gönderilen bilgiler hatalı', { dislikedIngredients: 'Liste çok uzun' });

  const current = (await profileModel.findByUserId(userId)) || { ...EMPTY };
  const next = { ...current };
  for (const key of Object.keys(body)) {
    let v = body[key];
    if (v === '' ) v = null;
    if (v !== null && NUMERIC.includes(key)) v = Number(v);
    if (key === 'allergies') v = v === null ? [] : toAllergenCodes(v);
    if (key === 'dislikedIngredients') v = v === null ? [] : [...new Set(v.map(normalizeIngredient).filter(Boolean))];
    if (key === 'dietType' && v === null) v = 'hepsi';
    next[key] = v;
  }
  const saved = await profileModel.upsert(userId, next);
  const user = await userModel.findById(userId);
  return { user, preferences: withCalculations(saved) };
}

module.exports = { getProfile, updateProfile };
