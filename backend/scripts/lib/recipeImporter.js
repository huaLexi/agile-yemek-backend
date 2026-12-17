// Ekip veri formatındaki (data/recipes_with_calories.json) tarifleri veritabanına yazar.
// Hem örnek veri (db-setup --seed) hem ekip verisi (import-team-data.js) bunu kullanır.

const ALLERGEN_CODES = ['gluten', 'sut', 'yumurta', 'kuruyemis', 'susam', 'deniz_urunu', 'soya', 'hardal'];

function normalizeAllergenList(value) {
  return String(value || '')
    .split(',')
    .map((s) => s.trim())
    .filter((s) => s && s !== 'yok')
    .join(',');
}

function instructionsText(steps) {
  if (Array.isArray(steps)) return steps.map((s, i) => `${i + 1}. ${s}`).join('\n');
  return steps ? String(steps) : null;
}

/**
 * @param conn         mysql2/promise bağlantısı
 * @param recipes      [{ tarif_adi, kategori, porsiyon, hazirlik_suresi_dk, pisirme_suresi_dk, zorluk, pisirme_yontemi,
 *                        malzemeler: [{isim, miktar, birim, tahmini_gram, kalori_kcal}], yapilis_adimlari,
 *                        toplam_kalori_kcal, porsiyon_basi_kalori_kcal, porsiyon_basi_protein_g, ..._karbonhidrat_g, ..._yag_g }]
 * @param tagsByName   Map(tarif adı -> { recipe_id?, diet_type, meal_type, allergens })
 * @param ingredientCategories Map(malzeme adı -> kategori)
 * @param nutritionRows [{ ingredient_name, kcal_per_100g, protein_g, carb_g, fat_g }]
 */
async function importRecipes(conn, recipes, { tagsByName = new Map(), ingredientCategories = new Map(), nutritionRows = [] } = {}) {
  const ingredientIds = new Map();
  const [existing] = await conn.query('SELECT ingredient_id, ingredient_name FROM ingredients');
  existing.forEach((r) => ingredientIds.set(r.ingredient_name, r.ingredient_id));

  async function ingredientId(name) {
    if (ingredientIds.has(name)) return ingredientIds.get(name);
    // utf8mb4_unicode_ci'de "erişte" = "eriste": ekip import betiği gibi INSERT IGNORE + aynı kayda bağla
    await conn.query('INSERT IGNORE INTO ingredients (ingredient_name, category) VALUES (?, ?)', [name, ingredientCategories.get(name) || 'Temel Gıda']);
    const [[row]] = await conn.query('SELECT ingredient_id FROM ingredients WHERE ingredient_name = ?', [name]);
    ingredientIds.set(name, row.ingredient_id);
    return row.ingredient_id;
  }

  let missingTags = 0;
  for (const r of recipes) {
    const tags = tagsByName.get(r.tarif_adi);
    if (!tags) missingTags += 1;
    const [res] = await conn.query(
      `INSERT INTO recipes (recipe_id, recipe_name, category, prep_time_minutes, cook_time_minutes, servings, difficulty, cooking_method,
        total_calories, calories_per_serving, protein_g, carbs_g, fat_g, instructions, diet_type, meal_type, allergens)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        // Ekip CSV'sindeki recipe_id korunur: yeniden aktarımda id'ler değişmez, ekip dosyalarıyla aynı kalır
        tags && tags.recipe_id ? Number(tags.recipe_id) : null,
        r.tarif_adi, r.kategori || null, Number(r.hazirlik_suresi_dk ?? 15), Number(r.pisirme_suresi_dk ?? 25),
        String(r.porsiyon || '4 Kişilik'), r.zorluk || 'orta', r.pisirme_yontemi || 'Genel',
        Math.round(Number(r.toplam_kalori_kcal || 0)), Math.round(Number(r.porsiyon_basi_kalori_kcal || 0)),
        Number(r.porsiyon_basi_protein_g || 0), Number(r.porsiyon_basi_karbonhidrat_g || 0), Number(r.porsiyon_basi_yag_g || 0),
        instructionsText(r.yapilis_adimlari),
        tags ? tags.diet_type || null : null, tags ? tags.meal_type || null : null, tags ? normalizeAllergenList(tags.allergens) : '',
      ],
    );
    const rows = [];
    for (const m of r.malzemeler || []) {
      const name = String((m && m.isim) || m || '').trim().toLocaleLowerCase('tr-TR');
      if (!name) continue;
      const unit = m && typeof m === 'object' ? `${m.miktar ?? ''} ${m.birim ?? ''}`.trim() : 'Yeteri kadar';
      rows.push([res.insertId, await ingredientId(name), unit || null, m.tahmini_gram ?? null, m.kalori_kcal ?? null]);
    }
    if (rows.length) {
      await conn.query('INSERT INTO recipe_ingredients (recipe_id, ingredient_id, unit_amount, estimated_grams, calories_kcal) VALUES ?', [rows]);
    }
  }

  let nutritionCount = 0;
  for (const n of nutritionRows) {
    const id = ingredientIds.get(String(n.ingredient_name).trim().toLocaleLowerCase('tr-TR'));
    if (!id) continue;
    await conn.query(
      `INSERT INTO ingredient_nutrition (ingredient_id, kcal_per_100g, protein_g, carb_g, fat_g) VALUES (?, ?, ?, ?, ?)
       ON DUPLICATE KEY UPDATE kcal_per_100g = VALUES(kcal_per_100g), protein_g = VALUES(protein_g), carb_g = VALUES(carb_g), fat_g = VALUES(fat_g)`,
      [id, Number(n.kcal_per_100g || 0), Number(n.protein_g || 0), Number(n.carb_g || 0), Number(n.fat_g || 0)],
    );
    nutritionCount += 1;
  }

  const [[{ ing }]] = await conn.query('SELECT COUNT(*) AS ing FROM ingredients');
  return { recipes: recipes.length, ingredients: Number(ing), nutrition: nutritionCount, missingTags };
}

module.exports = { importRecipes, normalizeAllergenList, ALLERGEN_CODES };
