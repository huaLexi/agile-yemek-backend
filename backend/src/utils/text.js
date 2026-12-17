// Karşılaştırma için: küçük harf + Türkçe karakterleri sadeleştir ("Süt" -> "sut", "Kuruyemiş" -> "kuruyemis")
const MAP = { ç: 'c', ğ: 'g', ı: 'i', ö: 'o', ş: 's', ü: 'u', â: 'a', î: 'i', û: 'u' };

function slug(text) {
  return String(text)
    .trim()
    .toLocaleLowerCase('tr-TR')
    .replace(/[çğıöşüâîû]/g, (c) => MAP[c])
    .replace(/\s+/g, ' ');
}

function uniqueSlugs(list) {
  return [...new Set((list || []).map(slug).filter(Boolean))];
}

module.exports = { slug, uniqueSlugs };
