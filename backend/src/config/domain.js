// Ekip veri reposuyla ortak değer listeleri (data/allergen-list.csv, user_preferences / meal_records ENUM'ları)
const synonyms = require('./ingredientSynonyms.json'); // scripts/clean_data.py INGREDIENT_SYNONYMS kopyası
const { slug } = require('../utils/text');

const ALLERGEN_CODES = ['gluten', 'sut', 'yumurta', 'kuruyemis', 'susam', 'deniz_urunu', 'soya', 'hardal'];

// Kullanıcının yazabileceği farklı adlar -> alerjen kodu
const ALLERGEN_ALIASES = {
  laktoz: 'sut', 'sut / laktoz': 'sut',
  kabuklu_yemis: 'kuruyemis', 'kabuklu yemis': 'kuruyemis', fistik: 'kuruyemis', ceviz: 'kuruyemis', findik: 'kuruyemis', badem: 'kuruyemis',
  tahin: 'susam',
  balik: 'deniz_urunu', 'deniz urunu': 'deniz_urunu', kabuklu_deniz: 'deniz_urunu', 'balik / deniz urunu': 'deniz_urunu',
};

// Profil (user_preferences.diet_type) değerleri
const DIET_TYPES = ['hepsi', 'etli', 'vejetaryen', 'vegan', 'pesketaryen'];
// Ekip kuralı (recommendation-final-rules.md): vegan -> sadece vegan; vejetaryen -> vegan + vejetaryen; pesketaryen/etli -> kendi sınıfı
const DIET_ALLOWED_RECIPE_TYPES = {
  vegan: ['vegan'],
  vejetaryen: ['vegan', 'vejetaryen'],
  pesketaryen: ['pesketaryen'],
  etli: ['etli'],
};

const RECIPE_MEAL_TYPES = ['kahvalti', 'ogle_aksam', 'ara_ogun']; // recipes.meal_type
const MEAL_RECORD_TYPES = ['kahvalti', 'ogle', 'aksam', 'ara_ogun']; // meal_records.meal_type
const DIFFICULTIES = ['kolay', 'orta', 'zor'];

function normalizeAllergen(value) {
  const s = slug(value);
  if (ALLERGEN_ALIASES[s]) return ALLERGEN_ALIASES[s];
  const code = s.replace(/\s+/g, '_');
  return ALLERGEN_ALIASES[code] || code;
}

// Ekip normalize_ingredient() ile aynı: küçük harf + eş anlamlı sözlüğü
function normalizeIngredient(name) {
  const cleaned = String(name || '').trim().replace(/\s+/g, ' ').toLocaleLowerCase('tr-TR');
  return synonyms[cleaned] || cleaned;
}

module.exports = {
  ALLERGEN_CODES, DIET_TYPES, DIET_ALLOWED_RECIPE_TYPES, RECIPE_MEAL_TYPES, MEAL_RECORD_TYPES, DIFFICULTIES,
  normalizeAllergen, normalizeIngredient,
};
