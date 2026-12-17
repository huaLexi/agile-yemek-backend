const test = require('node:test');
const assert = require('node:assert/strict');
const { app, request, pool, registerUser } = require('./setup');
const { today, addDays } = require('../src/utils/date');

test.after(() => pool.end());

test('profil: yeni kullanıcıda boş tercihler döner', async () => {
  const u = await registerUser();
  const res = await request(app).get('/api/profile').set(u.auth);
  assert.equal(res.status, 200);
  assert.deepEqual(res.body.data.preferences.allergies, []);
  assert.equal(res.body.data.preferences.dietType, 'hepsi');
  assert.equal(res.body.data.preferences.calculatedNeeds, null);
});

test('profil: güncelleme, kısmi güncelleme ve hesaplanan ihtiyaç', async () => {
  const u = await registerUser();
  let res = await request(app).put('/api/profile').set(u.auth).send({
    dietType: 'vejetaryen', allergies: ['süt', 'süt', ' gluten '], heightCm: 175, weightKg: 70, age: 30, gender: 'erkek', activityLevel: 'orta',
  });
  assert.equal(res.status, 200);
  assert.deepEqual(res.body.data.preferences.allergies, ['sut', 'gluten']);
  assert.equal(res.body.data.preferences.calculatedNeeds.bmr, 1649);
  res = await request(app).patch('/api/profile').set(u.auth).send({ weightKg: 72.5 });
  assert.equal(res.body.data.preferences.weightKg, 72.5);
  assert.equal(res.body.data.preferences.dietType, 'vejetaryen');
  res = await request(app).get('/api/profile').set(u.auth);
  assert.equal(res.body.data.preferences.weightKg, 72.5);
});

test('profil: hatalı ve bilinmeyen alanlar reddedilir', async () => {
  const u = await registerUser();
  assert.equal((await request(app).put('/api/profile').set(u.auth).send({ age: 5 })).status, 400);
  assert.equal((await request(app).put('/api/profile').set(u.auth).send({ gender: 'diger' })).status, 400);
  assert.equal((await request(app).put('/api/profile').set(u.auth).send({ email: 'x@y.com' })).status, 400);
  assert.equal((await request(app).put('/api/profile').set(u.auth).send({})).status, 400);
  assert.equal((await request(app).put('/api/profile').set(u.auth).send({ allergies: ['kiwi'] })).status, 400);
  assert.equal((await request(app).put('/api/profile').set(u.auth).send({ dislikedIngredients: ['a,b'] })).status, 400);
  assert.equal((await request(app).put('/api/profile').set(u.auth).send({ dietType: 'glutensiz' })).status, 400);
});

test('profil/öğün/favori: girişsiz erişim 401', async () => {
  for (const [m, url] of [['get', '/api/profile'], ['put', '/api/profile'], ['get', '/api/meals'], ['post', '/api/meals'], ['delete', '/api/meals/1'], ['get', '/api/favorites'], ['post', '/api/favorites/1'], ['get', '/api/calories/daily']]) {
    const res = await request(app)[m](url);
    assert.equal(res.status, 401, `${m} ${url}`);
  }
});

test('öğün: tariften ekleme porsiyona göre kalori hesaplar', async () => {
  const u = await registerUser();
  const res = await request(app).post('/api/meals').set(u.auth).send({ recipeId: 2, mealType: 'ogle', portion: 2 });
  assert.equal(res.status, 201);
  assert.equal(res.body.data.calories, 420);
  assert.equal(res.body.data.proteinG, 22);
  assert.equal(res.body.data.portion, 2);
  assert.equal(res.body.data.name, 'Mercimek Çorbası');
  assert.equal(res.body.data.mealDate, today());
});

test('öğün: tarif dışı yiyecek ekleme ve doğrulamalar', async () => {
  const u = await registerUser();
  let res = await request(app).post('/api/meals').set(u.auth).send({ customName: 'Elma', calories: 95, mealType: 'ara_ogun' });
  assert.equal(res.status, 201);
  assert.equal(res.body.data.name, 'Elma');
  res = await request(app).post('/api/meals').set(u.auth).send({ mealType: 'ara_ogun' });
  assert.equal(res.status, 400);
  assert.ok(res.body.error.details.customName && res.body.error.details.calories);
  res = await request(app).post('/api/meals').set(u.auth).send({ recipeId: 1, mealType: 'gece' });
  assert.equal(res.status, 400);
  res = await request(app).post('/api/meals').set(u.auth).send({ recipeId: 9999, mealType: 'ogle' });
  assert.equal(res.status, 404);
  res = await request(app).post('/api/meals').set(u.auth).send({ recipeId: 1, mealType: 'ogle', mealDate: addDays(today(), 10) });
  assert.equal(res.status, 400);
});

test('öğün: günlük toplam kalori ve kalan hedef', async () => {
  const u = await registerUser();
  await request(app).put('/api/profile').set(u.auth).send({ dailyCalorieGoal: 2000 });
  await request(app).post('/api/meals').set(u.auth).send({ recipeId: 1, mealType: 'kahvalti' }); // 260
  await request(app).post('/api/meals').set(u.auth).send({ recipeId: 3, mealType: 'aksam' }); // 340
  await request(app).post('/api/meals').set(u.auth).send({ recipeId: 3, mealType: 'aksam', mealDate: addDays(today(), -1) });
  const res = await request(app).get('/api/calories/daily').set(u.auth);
  assert.equal(res.status, 200);
  assert.equal(res.body.data.totalCalories, 600);
  assert.equal(res.body.data.byMealType.kahvalti, 260);
  assert.equal(res.body.data.remainingCalories, 1400);
  assert.equal(res.body.data.goalSource, 'profil');
  assert.equal(res.body.data.totalProteinG, 52);
  assert.equal(res.body.data.meals.length, 2);
});

test('öğün: geçmiş listeleme tarih aralığı ve sayfalama', async () => {
  const u = await registerUser();
  for (let i = 0; i < 3; i += 1) {
    await request(app).post('/api/meals').set(u.auth).send({ recipeId: 2, mealType: 'ogle', mealDate: addDays(today(), -i) });
  }
  let res = await request(app).get('/api/meals').set(u.auth);
  assert.equal(res.body.meta.total, 3);
  assert.equal(res.body.data[0].mealDate, today());
  res = await request(app).get('/api/meals').set(u.auth).query({ from: addDays(today(), -1), to: addDays(today(), -1) });
  assert.equal(res.body.meta.total, 1);
  res = await request(app).get('/api/meals').set(u.auth).query({ from: today(), to: addDays(today(), -5) });
  assert.equal(res.status, 400);
});

test('güvenlik: kullanıcı başkasının öğününü göremez ve silemez', async () => {
  const a = await registerUser();
  const b = await registerUser();
  const meal = await request(app).post('/api/meals').set(a.auth).send({ recipeId: 1, mealType: 'kahvalti' });
  const id = meal.body.data.id;
  const del = await request(app).delete(`/api/meals/${id}`).set(b.auth);
  assert.equal(del.status, 404);
  const listB = await request(app).get('/api/meals').set(b.auth);
  assert.equal(listB.body.meta.total, 0);
  const dailyB = await request(app).get('/api/calories/daily').set(b.auth);
  assert.equal(dailyB.body.data.totalCalories, 0);
  assert.equal(dailyB.body.data.dailyGoal, 2000);
  assert.equal(dailyB.body.data.goalSource, 'varsayilan');
  const own = await request(app).delete(`/api/meals/${id}`).set(a.auth);
  assert.equal(own.status, 200);
  assert.equal((await request(app).delete(`/api/meals/${id}`).set(a.auth)).status, 404);
});

test('güvenlik: profil yalnızca token sahibine aittir', async () => {
  const a = await registerUser();
  const b = await registerUser();
  await request(app).put('/api/profile').set(a.auth).send({ allergies: ['fıstık'] });
  assert.deepEqual((await request(app).get('/api/profile').set(a.auth)).body.data.preferences.allergies, ['kuruyemis']);
  const resB = await request(app).get('/api/profile').set(b.auth);
  assert.deepEqual(resB.body.data.preferences.allergies, []);
  assert.equal(resB.body.data.user.email, b.user.email);
});

test('favori: ekleme, tekrar ekleme, listeleme, çıkarma', async () => {
  const u = await registerUser();
  assert.equal((await request(app).post('/api/favorites/3').set(u.auth)).status, 201);
  const again = await request(app).post('/api/favorites/3').set(u.auth);
  assert.equal(again.status, 200);
  assert.match(again.body.message, /zaten/);
  await request(app).post('/api/favorites/5').set(u.auth);
  let list = await request(app).get('/api/favorites').set(u.auth);
  assert.deepEqual(list.body.data.map((r) => r.id).sort(), [3, 5]);
  assert.equal((await request(app).delete('/api/favorites/3').set(u.auth)).status, 200);
  assert.equal((await request(app).delete('/api/favorites/3').set(u.auth)).status, 404);
  list = await request(app).get('/api/favorites').set(u.auth);
  assert.deepEqual(list.body.data.map((r) => r.id), [5]);
  assert.equal((await request(app).post('/api/favorites/9999').set(u.auth)).status, 404);
  const other = await registerUser();
  assert.deepEqual((await request(app).get('/api/favorites').set(other.auth)).body.data, []);
});
