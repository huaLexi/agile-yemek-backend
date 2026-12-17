const test = require('node:test');
const assert = require('node:assert/strict');
const { app, request, pool, registerUser } = require('./setup');

test.after(() => pool.end());

test('tarif listesi: sayfalama ve standart cevap', async () => {
  const res = await request(app).get('/api/recipes?limit=3&page=1');
  assert.equal(res.status, 200);
  assert.equal(res.body.data.length, 3);
  assert.equal(res.body.meta.total, 8);
  assert.equal(res.body.meta.totalPages, 3);
  assert.ok(Array.isArray(res.body.data[0].allergens));
  assert.ok(res.body.data[0].dietType);
});

test('tarif listesi: arama ve kalori aralığı', async () => {
  const res = await request(app).get('/api/recipes').query({ search: 'çorba' });
  assert.equal(res.body.data.length, 1);
  assert.equal(res.body.data[0].title, 'Mercimek Çorbası');
  const cal = await request(app).get('/api/recipes').query({ minCalories: 300, maxCalories: 350 });
  assert.ok(cal.body.data.every((r) => r.calories >= 300 && r.calories <= 350));
});

test('tarif listesi: beslenme türü, öğün türü ve kategori filtreleri', async () => {
  const vegan = await request(app).get('/api/recipes').query({ dietType: 'vegan' });
  assert.ok(vegan.body.data.every((r) => r.dietType === 'vegan'));
  assert.equal(vegan.body.meta.total, 3);
  const vej = await request(app).get('/api/recipes').query({ dietType: 'vejetaryen' });
  assert.equal(vej.body.meta.total, 6); // vejetaryen + vegan (ekip kuralı)
  const kahvalti = await request(app).get('/api/recipes').query({ mealType: 'kahvalti' });
  assert.equal(kahvalti.body.meta.total, 2);
  const corba = await request(app).get('/api/recipes').query({ category: 'çorba' });
  assert.equal(corba.body.data[0].title, 'Mercimek Çorbası');
  assert.equal((await request(app).get('/api/recipes').query({ dietType: 'karnivor' })).status, 400);
});

test('tarif kategorileri listelenir', async () => {
  const res = await request(app).get('/api/recipes/categories');
  assert.equal(res.status, 200);
  assert.deepEqual(res.body.data[0], { category: 'ana yemek', count: 4 });
});

test('tarif listesi: boş sonuç 200 + boş dizi + bilgi mesajı', async () => {
  const res = await request(app).get('/api/recipes').query({ search: 'olmayan-tarif-xyz' });
  assert.equal(res.status, 200);
  assert.deepEqual(res.body.data, []);
  assert.match(res.body.message, /bulunamadı/);
});

test('tarif listesi: hatalı parametreler 400', async () => {
  assert.equal((await request(app).get('/api/recipes?limit=500')).status, 400);
  assert.equal((await request(app).get('/api/recipes?page=abc')).status, 400);
  assert.equal((await request(app).get('/api/recipes?minCalories=500&maxCalories=100')).status, 400);
});

test('tarif listesi: SQL enjeksiyonu denemesi zararsız', async () => {
  const res = await request(app).get('/api/recipes').query({ search: "' OR 1=1 --" });
  assert.equal(res.status, 200);
  assert.equal(res.body.data.length, 0);
});

test('tarif detay: malzemeler ve besin değerleri', async () => {
  const res = await request(app).get('/api/recipes/1');
  assert.equal(res.status, 200);
  assert.equal(res.body.data.title, 'Menemen');
  assert.ok(res.body.data.ingredients.length > 0);
  assert.equal(res.body.data.nutrition.calories, 260);
  assert.deepEqual(res.body.data.ingredients[0], { name: 'yumurta', category: 'Temel Gıda', amount: '3 adet', estimatedGrams: 150, calories: 233 });
  assert.deepEqual(res.body.data.allergens, ['yumurta']);
  assert.match(res.body.data.instructions, /^1\. /);
  assert.equal(res.body.data.isFavorite, undefined);
});

test('tarif detay: girişli kullanıcıya isFavorite döner', async () => {
  const u = await registerUser();
  await request(app).post('/api/favorites/2').set(u.auth);
  const res = await request(app).get('/api/recipes/2').set(u.auth);
  assert.equal(res.body.data.isFavorite, true);
});

test('tarif detay: olmayan 404, geçersiz id 400', async () => {
  assert.equal((await request(app).get('/api/recipes/9999')).status, 404);
  assert.equal((await request(app).get('/api/recipes/abc')).status, 400);
  assert.equal((await request(app).get('/api/recipes/-1')).status, 400);
});
