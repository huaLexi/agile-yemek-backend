const recipeModel = require('../models/recipeModel');
const mealModel = require('../models/mealModel');
const profileModel = require('../models/profileModel');
const AppError = require('../utils/AppError');
const { validate, parseId } = require('../utils/validators');
const { today } = require('../utils/date');

const ACTIVITY_MULTIPLIERS = { sedanter: 1.2, hafif: 1.375, orta: 1.55, yuksek: 1.725, cok_yuksek: 1.9 };
const GOAL_ADJUSTMENTS = { kilo_ver: -500, koru: 0, kilo_al: 300 };
const MIN_SAFE_CALORIES = { kadin: 1200, erkek: 1500 };

// Mifflin-St Jeor formülü
function calculateBmr({ weightKg, heightCm, age, gender }) {
  const base = 10 * weightKg + 6.25 * heightCm - 5 * age;
  return Math.round(gender === 'erkek' ? base + 5 : base - 161);
}

function calculateNeeds({ weightKg, heightCm, age, gender, activityLevel = 'sedanter', goal = 'koru' }) {
  const bmr = calculateBmr({ weightKg, heightCm, age, gender });
  const tdee = Math.round(bmr * ACTIVITY_MULTIPLIERS[activityLevel]);
  const target = Math.max(tdee + GOAL_ADJUSTMENTS[goal], MIN_SAFE_CALORIES[gender]);
  return { bmr, tdee, dailyTarget: target, activityLevel, goal };
}

function validateBodyInput(input) {
  validate(input, {
    weightKg: { required: true, type: 'number', min: 25, max: 350 },
    heightCm: { required: true, type: 'number', min: 100, max: 250 },
    age: { required: true, type: 'integer', min: 13, max: 120 },
    gender: { required: true, enum: ['kadin', 'erkek'] },
    activityLevel: { enum: Object.keys(ACTIVITY_MULTIPLIERS) },
    goal: { enum: Object.keys(GOAL_ADJUSTMENTS) },
  });
}

function calculateFromInput(input) {
  validateBodyInput(input);
  return calculateNeeds({
    weightKg: Number(input.weightKg),
    heightCm: Number(input.heightCm),
    age: Number(input.age),
    gender: input.gender,
    activityLevel: input.activityLevel || 'sedanter',
    goal: input.goal || 'koru',
  });
}

function caloriesForPortion(caloriesPerServing, portion) {
  return Math.round(caloriesPerServing * portion);
}

async function recipeCalories(idParam, portionParam) {
  const id = parseId(idParam, 'tarif id');
  validate({ portion: portionParam }, { portion: { type: 'number', min: 0.1, max: 10 } });
  const portion = portionParam !== undefined && portionParam !== '' ? Number(portionParam) : 1;
  const row = await recipeModel.findById(id);
  if (!row) throw AppError.notFound('Tarif bulunamadı');
  const macros = forPortion(row, portion);
  return {
    recipeId: row.recipe_id,
    title: row.recipe_name,
    portion,
    caloriesPerServing: row.calories_per_serving,
    totalCalories: macros.calories,
    proteinG: macros.proteinG,
    carbsG: macros.carbsG,
    fatG: macros.fatG,
  };
}

// recipes satırından porsiyona göre kalori ve makrolar (öğün kaydında da kullanılır)
function forPortion(row, portion) {
  const r1 = (v) => Math.round(Number(v || 0) * portion * 10) / 10;
  return {
    calories: caloriesForPortion(row.calories_per_serving, portion),
    proteinG: r1(row.protein_g),
    carbsG: r1(row.carbs_g),
    fatG: r1(row.fat_g),
  };
}

// Günlük hedef önceliği: profildeki hedef > vücut bilgilerinden hesap > ekip varsayılanı (2000, v_daily_calorie_summary ile aynı)
const DEFAULT_DAILY_GOAL = 2000;
function goalFromProfile(profile) {
  if (profile && profile.dailyCalorieGoal) return { goal: profile.dailyCalorieGoal, source: 'profil' };
  if (profile) {
    const { weightKg, heightCm, age, gender } = profile;
    if (weightKg && heightCm && age && gender) {
      return { goal: calculateNeeds({ weightKg, heightCm, age, gender, activityLevel: profile.activityLevel || 'sedanter' }).dailyTarget, source: 'hesaplanan' };
    }
  }
  return { goal: DEFAULT_DAILY_GOAL, source: 'varsayilan' };
}

async function dailySummary(userId, dateParam) {
  validate({ date: dateParam }, { date: { type: 'date' } });
  const date = dateParam || today();
  const [meals, profile] = await Promise.all([mealModel.listByDate(userId, date), profileModel.findByUserId(userId)]);
  const sum = (key) => Math.round(meals.reduce((s, m) => s + Number(m[key] || 0), 0) * 10) / 10;
  const totalCalories = meals.reduce((s, m) => s + m.calories, 0);
  const byMealType = { kahvalti: 0, ogle: 0, aksam: 0, ara_ogun: 0 };
  meals.forEach((m) => { byMealType[m.mealType] += m.calories; });
  const { goal, source } = goalFromProfile(profile);
  return {
    date,
    totalCalories,
    totalProteinG: sum('proteinG'),
    totalCarbsG: sum('carbsG'),
    totalFatG: sum('fatG'),
    byMealType,
    dailyGoal: goal,
    goalSource: source,
    remainingCalories: goal - totalCalories,
    meals,
  };
}

module.exports = {
  ACTIVITY_MULTIPLIERS,
  GOAL_ADJUSTMENTS,
  calculateBmr,
  calculateNeeds,
  calculateFromInput,
  caloriesForPortion,
  forPortion,
  DEFAULT_DAILY_GOAL,
  recipeCalories,
  goalFromProfile,
  dailySummary,
};
