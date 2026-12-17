// Ekip şeması listeleri virgülle ayrılmış metin olarak saklıyor (allergies, disliked_ingredients, recipes.allergens)
function fromCsv(value) {
  if (!value) return [];
  return String(value).split(',').map((s) => s.trim()).filter((s) => s && s !== 'yok');
}
function toCsv(list) {
  return list && list.length ? list.join(',') : null;
}
module.exports = { fromCsv, toCsv };
