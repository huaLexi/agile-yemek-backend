const { pool } = require('../config/db');
const { fromCsv, toCsv } = require('../utils/csvList');

const num = (v) => (v === null || v === undefined ? null : Number(v));

function toProfile(row) {
  if (!row) return null;
  return {
    dietType: row.diet_type,
    allergies: fromCsv(row.allergies),
    dislikedIngredients: fromCsv(row.disliked_ingredients),
    dailyCalorieGoal: row.daily_calorie_goal,
    heightCm: num(row.height_cm),
    weightKg: num(row.weight_kg),
    age: row.age,
    gender: row.gender,
    activityLevel: row.activity_level,
    updatedAt: row.updated_at,
  };
}

async function findByUserId(userId) {
  const [rows] = await pool.execute('SELECT * FROM user_preferences WHERE user_id = ?', [userId]);
  return toProfile(rows[0]);
}

async function upsert(userId, p) {
  await pool.execute(
    `INSERT INTO user_preferences
      (user_id, diet_type, allergies, disliked_ingredients, daily_calorie_goal, height_cm, weight_kg, age, gender, activity_level)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
     ON DUPLICATE KEY UPDATE
       diet_type = VALUES(diet_type), allergies = VALUES(allergies), disliked_ingredients = VALUES(disliked_ingredients),
       daily_calorie_goal = VALUES(daily_calorie_goal), height_cm = VALUES(height_cm), weight_kg = VALUES(weight_kg),
       age = VALUES(age), gender = VALUES(gender), activity_level = VALUES(activity_level)`,
    [
      userId, p.dietType || 'hepsi', toCsv(p.allergies), toCsv(p.dislikedIngredients), p.dailyCalorieGoal ?? null,
      p.heightCm ?? null, p.weightKg ?? null, p.age ?? null, p.gender ?? null, p.activityLevel ?? null,
    ],
  );
  return findByUserId(userId);
}

module.exports = { findByUserId, upsert };
