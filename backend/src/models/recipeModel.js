const { pool } = require('../config/db');
const { fromCsv } = require('../utils/csvList');
const { DIET_ALLOWED_RECIPE_TYPES } = require('../config/domain');

const FIELDS = `r.recipe_id, r.recipe_name, r.category, r.prep_time_minutes, r.cook_time_minutes, r.servings, r.difficulty,
  r.cooking_method, r.total_calories, r.calories_per_serving, r.protein_g, r.carbs_g, r.fat_g, r.diet_type, r.meal_type, r.allergens`;

const num = (v) => (v === null || v === undefined ? null : Number(v));

function toRecipe(row, { full = false } = {}) {
  if (!row) return null;
  const recipe = {
    id: row.recipe_id,
    title: row.recipe_name,
    category: row.category,
    difficulty: row.difficulty,
    cookingMethod: row.cooking_method,
    prepTimeMinutes: row.prep_time_minutes,
    cookTimeMinutes: row.cook_time_minutes,
    servings: row.servings,
    calories: row.calories_per_serving,
    totalCalories: row.total_calories,
    dietType: row.diet_type,
    mealType: row.meal_type,
    allergens: fromCsv(row.allergens),
  };
  if (full) {
    recipe.instructions = row.instructions;
    recipe.nutrition = { calories: row.calories_per_serving, proteinG: num(row.protein_g), carbsG: num(row.carbs_g), fatG: num(row.fat_g) };
  }
  return recipe;
}

// Liste ve öneri için ortak WHERE oluşturucu. Tüm değerler parametre olarak gider.
function buildWhere(f = {}) {
  const where = [];
  const params = [];
  if (f.search) { where.push('r.recipe_name LIKE ?'); params.push(`%${f.search}%`); }
  if (f.minCalories !== undefined) { where.push('r.calories_per_serving >= ?'); params.push(f.minCalories); }
  if (f.maxCalories !== undefined) { where.push('r.calories_per_serving <= ?'); params.push(f.maxCalories); }
  if (f.category) { where.push('r.category = ?'); params.push(f.category); }
  if (f.difficulty) { where.push('r.difficulty = ?'); params.push(f.difficulty); }
  if (f.mealType) { where.push('r.meal_type = ?'); params.push(f.mealType); }
  if (f.cookingMethod) { where.push('r.cooking_method LIKE ?'); params.push(`%${f.cookingMethod}%`); }
  if (f.maxPrepTime !== undefined) { where.push('r.prep_time_minutes <= ?'); params.push(f.maxPrepTime); }
  if (f.maxCookTime !== undefined) { where.push('r.cook_time_minutes <= ?'); params.push(f.maxCookTime); }
  const allowedDiets = f.dietType && DIET_ALLOWED_RECIPE_TYPES[f.dietType];
  if (allowedDiets) { where.push('r.diet_type IN (?)'); params.push(allowedDiets); }
  if (f.excludeRecipeIds && f.excludeRecipeIds.length) { where.push('r.recipe_id NOT IN (?)'); params.push(f.excludeRecipeIds); }
  for (const a of f.allergies || []) { where.push('NOT FIND_IN_SET(?, r.allergens)'); params.push(a); }
  if (f.excludedIngredients && f.excludedIngredients.length) {
    // İstenmeyen malzeme: adında geçen her malzeme elenir ("biber" -> "sivri biber" de elenir)
    where.push(`NOT EXISTS (SELECT 1 FROM recipe_ingredients xri JOIN ingredients xi ON xi.ingredient_id = xri.ingredient_id
      WHERE xri.recipe_id = r.recipe_id AND (${f.excludedIngredients.map(() => 'xi.ingredient_name LIKE ?').join(' OR ')}))`);
    params.push(...f.excludedIngredients.map((x) => `%${x}%`));
  }
  return { sql: where.length ? `WHERE ${where.join(' AND ')}` : '', params };
}

async function findAll(filters, { limit, offset, orderBy = 'r.recipe_id ASC' }) {
  const { sql, params } = buildWhere(filters);
  const [[{ total }]] = await pool.query(`SELECT COUNT(*) AS total FROM recipes r ${sql}`, params);
  const [rows] = await pool.query(`SELECT ${FIELDS} FROM recipes r ${sql} ORDER BY ${orderBy} LIMIT ? OFFSET ?`, [...params, limit, offset]);
  return { total: Number(total), rows };
}

async function findById(id) {
  const [rows] = await pool.execute(`SELECT ${FIELDS}, r.instructions FROM recipes r WHERE r.recipe_id = ?`, [id]);
  return rows[0] || null;
}

async function findByIds(ids) {
  if (!ids.length) return [];
  const [rows] = await pool.query(`SELECT ${FIELDS} FROM recipes r WHERE r.recipe_id IN (?)`, [ids]);
  return rows;
}

async function findIngredients(recipeId) {
  const [rows] = await pool.execute(
    `SELECT i.ingredient_name, i.category, ri.unit_amount, ri.estimated_grams, ri.calories_kcal
     FROM recipe_ingredients ri JOIN ingredients i ON i.ingredient_id = ri.ingredient_id WHERE ri.recipe_id = ? ORDER BY ri.id`,
    [recipeId],
  );
  return rows.map((r) => ({
    name: r.ingredient_name, category: r.category, amount: r.unit_amount, estimatedGrams: num(r.estimated_grams), calories: num(r.calories_kcal),
  }));
}

// recipe_id -> [malzeme adları]
async function findIngredientNames(recipeIds) {
  const map = new Map(recipeIds.map((id) => [id, []]));
  if (!recipeIds.length) return map;
  const [rows] = await pool.query(
    `SELECT DISTINCT ri.recipe_id, i.ingredient_name FROM recipe_ingredients ri JOIN ingredients i ON i.ingredient_id = ri.ingredient_id
     WHERE ri.recipe_id IN (?)`,
    [recipeIds],
  );
  rows.forEach((r) => map.get(r.recipe_id).push(r.ingredient_name));
  return map;
}

// Mevcut malzemelerle eşleşen tarifler: eşleşen/toplam malzeme sayısı ve eşleşen adlarla
async function findMatchingIngredients(filters, available, minMatch = 1) {
  const { sql, params } = buildWhere(filters);
  const [rows] = await pool.query(
    `SELECT ${FIELDS},
       COUNT(DISTINCT ri.ingredient_id) AS total_ingredients,
       COUNT(DISTINCT CASE WHEN i.ingredient_name IN (?) THEN i.ingredient_id END) AS matched_count,
       GROUP_CONCAT(DISTINCT CASE WHEN i.ingredient_name IN (?) THEN i.ingredient_name END SEPARATOR '|') AS matched_names
     FROM recipes r
     JOIN recipe_ingredients ri ON ri.recipe_id = r.recipe_id
     JOIN ingredients i ON i.ingredient_id = ri.ingredient_id
     ${sql}
     GROUP BY r.recipe_id
     HAVING matched_count >= ?`,
    [available, available, ...params, minMatch],
  );
  return rows;
}

// Malzeme -> kaç tarifte geçtiği (IDF puanı için). Veri nadiren değiştiği için 10 dk önbellek.
let dfCache = null;
async function ingredientDocumentFrequency() {
  if (dfCache && dfCache.expires > Date.now()) return dfCache;
  const [[{ n }]] = await pool.query('SELECT COUNT(*) AS n FROM recipes');
  const [rows] = await pool.query(
    `SELECT i.ingredient_name, COUNT(DISTINCT ri.recipe_id) AS df FROM ingredients i
     JOIN recipe_ingredients ri ON ri.ingredient_id = i.ingredient_id GROUP BY i.ingredient_id`,
  );
  dfCache = { total: Number(n), df: new Map(rows.map((r) => [r.ingredient_name, Number(r.df)])), expires: Date.now() + 10 * 60 * 1000 };
  return dfCache;
}
function clearCache() { dfCache = null; }

async function listCategories() {
  const [rows] = await pool.query('SELECT category, COUNT(*) AS count FROM recipes WHERE category IS NOT NULL GROUP BY category ORDER BY count DESC');
  return rows.map((r) => ({ category: r.category, count: Number(r.count) }));
}

module.exports = {
  toRecipe, buildWhere, findAll, findById, findByIds, findIngredients, findIngredientNames, findMatchingIngredients,
  ingredientDocumentFrequency, clearCache, listCategories,
};
