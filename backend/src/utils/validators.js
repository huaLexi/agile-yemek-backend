const AppError = require('./AppError');

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

function isBlank(v) {
  return v === undefined || v === null || (typeof v === 'string' && v.trim() === '');
}

// rules: { alan: { required, type: 'string'|'number'|'integer'|'array'|'email'|'date', min, max, enum, maxLength } }
// Hataları toplayıp tek seferde 400 fırlatır.
function validate(input, rules) {
  const errors = {};
  const body = input || {};
  for (const [field, rule] of Object.entries(rules)) {
    const value = body[field];
    if (isBlank(value)) {
      if (rule.required) errors[field] = 'Bu alan zorunludur';
      continue;
    }
    switch (rule.type) {
      case 'string':
        if (typeof value !== 'string') errors[field] = 'Metin olmalıdır';
        else if (rule.minLength && value.trim().length < rule.minLength) errors[field] = `En az ${rule.minLength} karakter olmalıdır`;
        else if (rule.maxLength && value.length > rule.maxLength) errors[field] = `En fazla ${rule.maxLength} karakter olabilir`;
        break;
      case 'email':
        if (typeof value !== 'string' || !EMAIL_RE.test(value.trim())) errors[field] = 'Geçerli bir e-posta adresi giriniz';
        break;
      case 'number':
      case 'integer': {
        const n = Number(value);
        if (typeof value === 'boolean' || Number.isNaN(n) || !Number.isFinite(n)) errors[field] = 'Sayı olmalıdır';
        else if (rule.type === 'integer' && !Number.isInteger(n)) errors[field] = 'Tam sayı olmalıdır';
        else if (rule.min !== undefined && n < rule.min) errors[field] = `En az ${rule.min} olmalıdır`;
        else if (rule.max !== undefined && n > rule.max) errors[field] = `En fazla ${rule.max} olabilir`;
        break;
      }
      case 'array':
        if (!Array.isArray(value) || value.some((x) => typeof x !== 'string')) errors[field] = 'Metin listesi olmalıdır';
        else if (rule.maxItems && value.length > rule.maxItems) errors[field] = `En fazla ${rule.maxItems} öğe olabilir`;
        break;
      case 'date':
        if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value) || Number.isNaN(Date.parse(value))) {
          errors[field] = 'Tarih YYYY-AA-GG biçiminde olmalıdır';
        }
        break;
      default:
        break;
    }
    if (!errors[field] && rule.enum && !rule.enum.includes(value)) {
      errors[field] = `Geçerli değerler: ${rule.enum.join(', ')}`;
    }
  }
  if (Object.keys(errors).length) throw AppError.badRequest('Gönderilen bilgiler hatalı', errors);
}

// Türkçe karakter ve büyük/küçük harf farkını yok sayarak karşılaştırma için
function normalize(text) {
  return String(text).trim().toLocaleLowerCase('tr-TR');
}

function parseId(value, name = 'id') {
  const n = Number(value);
  if (!Number.isInteger(n) || n <= 0) throw AppError.badRequest(`Geçersiz ${name}`);
  return n;
}

module.exports = { validate, isBlank, normalize, parseId, EMAIL_RE };
