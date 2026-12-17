// Ekip veri reposundaki nihai veriyi (3.320 tarif) MySQL'e aktarır.
// Kullanım: node scripts/import-team-data.js <ekip-repo-klasörü> [--replace]
//   Okunan dosyalar:
//     data/recipes_with_calories.json        tarifler, malzemeler, kalori/makrolar
//     data/final-dataset/recipes-final.csv   diet_type, meal_type, allergens etiketleri
//     data/final-dataset/ingredients-final.csv  malzeme kategorileri
//     data/nutrition_reference.csv           100 g besin değerleri
//   --replace    tarif tablolarını boşaltıp yeniden yükler (favoriler silinir, öğünlerin tarif bağlantısı kopar!)
//   --tags-only  tariflere dokunmadan sadece diet_type / meal_type / allergens doldurur
//                (ekibin import_to_mysql.py ile yüklenmiş veritabanı için)
const fs = require('fs');
const path = require('path');
const mysql = require('mysql2/promise');
const { db } = require('../src/config/env');
const { importRecipes, normalizeAllergenList } = require('./lib/recipeImporter');

// Tırnaklı alanları destekleyen basit CSV okuyucu
function parseCsv(text) {
  const rows = [];
  let row = [];
  let field = '';
  let quoted = false;
  const src = text.replace(/^\uFEFF/, '');
  for (let i = 0; i < src.length; i += 1) {
    const c = src[i];
    if (quoted) {
      if (c === '"' && src[i + 1] === '"') { field += '"'; i += 1; } else if (c === '"') quoted = false; else field += c;
    } else if (c === '"') quoted = true;
    else if (c === ',') { row.push(field); field = ''; } else if (c === '\n' || c === '\r') {
      if (c === '\r' && src[i + 1] === '\n') i += 1;
      row.push(field); field = '';
      if (row.length > 1 || row[0] !== '') rows.push(row);
      row = [];
    } else field += c;
  }
  if (field !== '' || row.length) { row.push(field); rows.push(row); }
  const [header, ...data] = rows;
  return data.map((r) => Object.fromEntries(header.map((h, i) => [h.trim(), r[i]])));
}

async function main() {
  const repo = process.argv[2];
  if (!repo) { console.error('Kullanım: node scripts/import-team-data.js <ekip-repo-klasörü> [--replace]'); process.exit(1); }
  const p = (...parts) => path.join(repo, ...parts);
  const recipes = JSON.parse(fs.readFileSync(p('data', 'recipes_with_calories.json'), 'utf8'));
  const tagRows = parseCsv(fs.readFileSync(p('data', 'final-dataset', 'recipes-final.csv'), 'utf8'));
  const ingRows = parseCsv(fs.readFileSync(p('data', 'final-dataset', 'ingredients-final.csv'), 'utf8'));
  const nutritionRows = parseCsv(fs.readFileSync(p('data', 'nutrition_reference.csv'), 'utf8'));

  const tagsByName = new Map(tagRows.map((r) => [r.recipe_name, { recipe_id: r.recipe_id, diet_type: r.diet_type, meal_type: r.meal_type, allergens: r.allergens }]));
  const ingredientCategories = new Map(ingRows.map((r) => [r.ingredient_name, r.category]));

  const conn = await mysql.createConnection({ ...db, charset: 'utf8mb4' });
  if (process.argv.includes('--tags-only')) {
    try {
      await conn.beginTransaction();
      let updated = 0;
      for (const [name, t] of tagsByName) {
        const [res] = await conn.query('UPDATE recipes SET diet_type = ?, meal_type = ?, allergens = ? WHERE recipe_name = ?',
          [t.diet_type || null, t.meal_type || null, normalizeAllergenList(t.allergens), name]);
        updated += res.affectedRows;
      }
      await conn.commit();
      const [[{ missing }]] = await conn.query('SELECT COUNT(*) AS missing FROM recipes WHERE diet_type IS NULL');
      console.log(`Etiketi güncellenen tarif: ${updated} | Etiketsiz kalan: ${missing}`);
    } finally {
      await conn.end();
    }
    return;
  }
  try {
    const [[{ n }]] = await conn.query('SELECT COUNT(*) AS n FROM recipes');
    if (n > 0 && !process.argv.includes('--replace')) {
      throw new Error(`recipes tablosunda zaten ${n} tarif var. Üzerine yazmak için --replace ekleyin.`);
    }
    await conn.beginTransaction();
    if (n > 0) {
      await conn.query('DELETE FROM recipe_ingredients');
      await conn.query('DELETE FROM ingredient_nutrition');
      await conn.query('DELETE FROM ingredients');
      await conn.query('DELETE FROM recipes');
    }
    const started = Date.now();
    const result = await importRecipes(conn, recipes, { tagsByName, ingredientCategories, nutritionRows });
    await conn.commit();
    console.log('=== AKTARIM TAMAMLANDI ===');
    console.log(`Tarif: ${result.recipes} | Malzeme: ${result.ingredients} | Besin referansı: ${result.nutrition} | Etiketi bulunamayan tarif: ${result.missingTags} | ${((Date.now() - started) / 1000).toFixed(1)} sn`);
  } catch (err) {
    await conn.rollback().catch(() => {});
    throw err;
  } finally {
    await conn.end();
  }
}

main().catch((err) => { console.error('Aktarım başarısız:', err.message); process.exit(1); });
