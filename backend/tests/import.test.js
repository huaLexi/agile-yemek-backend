// Ekip veri aktarım betiğinin küçük bir örnek repo ile testi
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { execFileSync } = require('node:child_process');
const { pool } = require('./setup');

test.after(() => pool.end());

function makeFixture() {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'ekip-veri-'));
  fs.mkdirSync(path.join(dir, 'data', 'final-dataset'), { recursive: true });
  const recipes = [
    { tarif_adi: 'Erişteli Çorba', kategori: 'çorba', porsiyon: '4 Kişilik', hazirlik_suresi_dk: 5, pisirme_suresi_dk: 20, zorluk: 'kolay', pisirme_yontemi: 'tencere',
      malzemeler: [{ isim: 'erişte', miktar: 1, birim: 'su bardağı', tahmini_gram: 80, kalori_kcal: 300 }, { isim: 'tereyağı', miktar: 1, birim: 'yemek kaşığı', tahmini_gram: 15, kalori_kcal: 108 }],
      yapilis_adimlari: ['Kaynatın.', 'Erişteyi ekleyin.'], toplam_kalori_kcal: 408, porsiyon_basi_kalori_kcal: 102, porsiyon_basi_protein_g: 3.1, porsiyon_basi_karbonhidrat_g: 15.2, porsiyon_basi_yag_g: 3.5 },
    { tarif_adi: 'Eriste Salatası, Limonlu', kategori: 'salata', porsiyon: '2 Kişilik', hazirlik_suresi_dk: 10, pisirme_suresi_dk: 10, zorluk: 'kolay', pisirme_yontemi: 'haşlama',
      malzemeler: [{ isim: 'eriste', miktar: 100, birim: 'gr', tahmini_gram: 100, kalori_kcal: 370 }, { isim: 'limon', miktar: 1, birim: 'adet', tahmini_gram: 60, kalori_kcal: 17 }],
      yapilis_adimlari: ['Haşlayın.'], toplam_kalori_kcal: 387, porsiyon_basi_kalori_kcal: 194, porsiyon_basi_protein_g: 6, porsiyon_basi_karbonhidrat_g: 38, porsiyon_basi_yag_g: 1 },
  ];
  fs.writeFileSync(path.join(dir, 'data', 'recipes_with_calories.json'), JSON.stringify(recipes));
  // BOM + tırnaklı alan + içinde virgül olan tarif adı (ekip CSV biçimi)
  fs.writeFileSync(path.join(dir, 'data', 'final-dataset', 'recipes-final.csv'),
    '\uFEFF"recipe_id","recipe_name","diet_type","meal_type","allergens"\r\n"1","Erişteli Çorba","vejetaryen","ogle_aksam","gluten, sut"\r\n"2","Eriste Salatası, Limonlu","vegan","ara_ogun","yok"\r\n');
  fs.writeFileSync(path.join(dir, 'data', 'final-dataset', 'ingredients-final.csv'), '"ingredient_name","category"\n"erişte","Tahıl"\n"limon","Meyve"\n');
  fs.writeFileSync(path.join(dir, 'data', 'nutrition_reference.csv'), 'ingredient_name,kcal_per_100g,protein_g,carb_g,fat_g\nlimon,29,1.1,9.3,0.3\n');
  return dir;
}

test('ekip verisi aktarımı: etiketler, malzemeler, besin referansı', async () => {
  const dir = makeFixture();
  const script = path.join(__dirname, '..', 'scripts', 'import-team-data.js');
  // Tablo doluyken --replace olmadan reddeder
  assert.throws(() => execFileSync(process.execPath, [script, dir], { env: process.env, stdio: 'pipe' }));
  const out = execFileSync(process.execPath, [script, dir, '--replace'], { env: process.env, stdio: 'pipe' }).toString();
  assert.match(out, /Tarif: 2 .*Etiketi bulunamayan tarif: 0/);

  const [recipes] = await pool.query('SELECT recipe_id, recipe_name, diet_type, meal_type, allergens, calories_per_serving, instructions FROM recipes ORDER BY recipe_id');
  assert.equal(recipes.length, 2);
  assert.deepEqual(recipes.map((r) => r.recipe_id), [1, 2]); // ekip CSV id'leri korunur
  assert.deepEqual(recipes.map((r) => [r.diet_type, r.meal_type, r.allergens]), [['vejetaryen', 'ogle_aksam', 'gluten,sut'], ['vegan', 'ara_ogun', '']]);
  assert.equal(recipes[0].instructions, '1. Kaynatın.\n2. Erişteyi ekleyin.');
  // "erişte" ve "eriste" veritabanı karşılaştırmasında aynı: tek malzeme kaydı
  const [[{ n }]] = await pool.query("SELECT COUNT(*) AS n FROM ingredients WHERE ingredient_name = 'erişte'");
  assert.equal(n, 1);
  const [[cat]] = await pool.query("SELECT category FROM ingredients WHERE ingredient_name = 'limon'");
  assert.equal(cat.category, 'Meyve');
  const [[{ nut }]] = await pool.query('SELECT COUNT(*) AS nut FROM ingredient_nutrition');
  assert.equal(nut, 1);
  fs.rmSync(dir, { recursive: true, force: true });
});
