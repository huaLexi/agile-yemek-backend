const { pool } = require('../config/db');

const FIELDS = `m.record_id AS id, m.recipe_id AS recipeId, COALESCE(r.recipe_name, m.custom_meal_name) AS name, m.meal_type AS mealType,
  m.portion_multiplier AS portionMultiplier, m.calories_kcal AS calories, m.protein_g AS proteinG, m.carbs_g AS carbsG, m.fat_g AS fatG,
  m.consumed_date AS mealDate, m.created_at AS createdAt`;
const ORDER_IN_DAY = "FIELD(m.meal_type,'kahvalti','ogle','ara_ogun','aksam'), m.record_id";

function toMeal(row) {
  if (!row) return null;
  const { portionMultiplier, proteinG, carbsG, fatG, ...rest } = row;
  return { ...rest, portion: Number(portionMultiplier), proteinG: Number(proteinG), carbsG: Number(carbsG), fatG: Number(fatG) };
}

async function create(m) {
  const [result] = await pool.execute(
    `INSERT INTO meal_records (user_id, recipe_id, custom_meal_name, meal_type, portion_multiplier, calories_kcal, protein_g, carbs_g, fat_g, consumed_date)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [m.userId, m.recipeId ?? null, m.customName ?? null, m.mealType, m.portion, m.calories, m.proteinG, m.carbsG, m.fatG, m.mealDate],
  );
  return findByIdForUser(result.insertId, m.userId);
}

// Her sorgu user_id ile sınırlıdır: başka kullanıcının kaydı asla dönmez
async function findByIdForUser(id, userId) {
  const [rows] = await pool.execute(
    `SELECT ${FIELDS} FROM meal_records m LEFT JOIN recipes r ON r.recipe_id = m.recipe_id WHERE m.record_id = ? AND m.user_id = ?`,
    [id, userId],
  );
  return toMeal(rows[0]);
}

async function deleteForUser(id, userId) {
  const [result] = await pool.execute('DELETE FROM meal_records WHERE record_id = ? AND user_id = ?', [id, userId]);
  return result.affectedRows > 0;
}

async function listForUser(userId, { from, to, limit, offset }) {
  const [rows] = await pool.query(
    `SELECT ${FIELDS} FROM meal_records m LEFT JOIN recipes r ON r.recipe_id = m.recipe_id
     WHERE m.user_id = ? AND m.consumed_date BETWEEN ? AND ?
     ORDER BY m.consumed_date DESC, ${ORDER_IN_DAY} LIMIT ? OFFSET ?`,
    [userId, from, to, limit, offset],
  );
  const [[{ total }]] = await pool.query(
    'SELECT COUNT(*) AS total FROM meal_records WHERE user_id = ? AND consumed_date BETWEEN ? AND ?',
    [userId, from, to],
  );
  return { rows: rows.map(toMeal), total: Number(total) };
}

async function listByDate(userId, date) {
  const [rows] = await pool.query(
    `SELECT ${FIELDS} FROM meal_records m LEFT JOIN recipes r ON r.recipe_id = m.recipe_id
     WHERE m.user_id = ? AND m.consumed_date = ? ORDER BY ${ORDER_IN_DAY}`,
    [userId, date],
  );
  return rows.map(toMeal);
}

module.exports = { create, findByIdForUser, deleteForUser, listForUser, listByDate };
