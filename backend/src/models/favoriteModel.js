const { pool } = require('../config/db');

async function add(userId, recipeId) {
  // unique_user_recipe + INSERT IGNORE: aynı tarif iki kez eklenmez, hata da vermez
  const [result] = await pool.execute('INSERT IGNORE INTO user_favorites (user_id, recipe_id) VALUES (?, ?)', [userId, recipeId]);
  return result.affectedRows > 0;
}

async function remove(userId, recipeId) {
  const [result] = await pool.execute('DELETE FROM user_favorites WHERE user_id = ? AND recipe_id = ?', [userId, recipeId]);
  return result.affectedRows > 0;
}

async function listRecipeIds(userId) {
  const [rows] = await pool.execute('SELECT recipe_id FROM user_favorites WHERE user_id = ? ORDER BY created_at DESC, favorite_id DESC', [userId]);
  return rows.map((r) => r.recipe_id);
}

async function exists(userId, recipeId) {
  const [rows] = await pool.execute('SELECT 1 FROM user_favorites WHERE user_id = ? AND recipe_id = ?', [userId, recipeId]);
  return rows.length > 0;
}

module.exports = { add, remove, listRecipeIds, exists };
