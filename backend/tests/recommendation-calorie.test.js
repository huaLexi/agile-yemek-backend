const test = require('node:test');
const assert = require('node:assert/strict');
const { app, request, pool, registerUser } = require('./setup');
const calorieService = require('../src/services/calorieService');

test.after(() => pool.end());

const titles = (res) => res.body.data.recipes.map((r) => r.title);

test('öneri: filtresiz istek tüm tarifleri kaloriye göre sıralı döner', async () => {
  const res = await request(app).post('/api/recommendations').send({ limit: 50 });
  assert.equal(res.status, 200);
  assert.equal(res.body.data.total, 8);
  const cals = res.body.data.recipes.map((r) => r.calories);
  assert.deepEqual(cals, [...cals].sort((a, b) => a - b));
});

test('öneri: alerji filtresi (Türkçe ad ve kod kabul edilir)', async () => {
  const res = await request(app).post('/api/recommendations').send({ allergies: ['Süt', 'gluten'], limit: 50 });
  assert.deepEqual(res.body.data.filtersApplied.allergies, ['sut', 'gluten']);
  const t = titles(res);
  assert.ok(!t.includes('Fırında Makarna'));
  assert.ok(!t.includes('Fıstıklı Yulaf Kasesi'));
  assert.ok(t.includes('Menemen'));
  const egg = await request(app).post('/api/recommendations').send({ allergies: ['yumurta'], limit: 50 });
  assert.ok(!titles(egg).includes('Menemen'));
  const fish = await request(app).post('/api/recommendations').send({ allergies: ['balık'], limit: 50 });
  assert.ok(!titles(fish).includes('Izgara Somon'));
});

test('öneri: istenmeyen malzeme ve beslenme türü', async () => {
  const res = await request(app).post('/api/recommendations').send({ excludedIngredients: ['domates'], limit: 50 });
  assert.ok(titles(res).every((t) => !['Menemen', 'Tavuk Sote', 'Nohutlu Kinoa Salatası', 'Zeytinyağlı Taze Fasulye'].includes(t)));
  const biber = await request(app).post('/api/recommendations').send({ excludedIngredients: ['biber'], limit: 50 });
  assert.ok(!titles(biber).includes('Menemen')); // "sivri biber" de elenir
  const vegan = await request(app).post('/api/recommendations').send({ dietType: 'vegan', limit: 50 });
  assert.deepEqual(titles(vegan).sort(), ['Mercimek Çorbası', 'Nohutlu Kinoa Salatası', 'Zeytinyağlı Taze Fasulye'].sort());
  const vej = await request(app).post('/api/recommendations').send({ dietType: 'vejetaryen', limit: 50 });
  assert.equal(vej.body.data.total, 6);
  const pesk = await request(app).post('/api/recommendations').send({ dietType: 'pesketaryen', limit: 50 });
  assert.deepEqual(titles(pesk), ['Izgara Somon']);
  const hepsi = await request(app).post('/api/recommendations').send({ dietType: 'hepsi', limit: 50 });
  assert.equal(hepsi.body.data.total, 8);
});

test('öneri: kalori aralığı', async () => {
  const res = await request(app).post('/api/recommendations').send({ minCalories: 200, maxCalories: 320, limit: 50 });
  assert.ok(res.body.data.recipes.length > 0);
  assert.ok(res.body.data.recipes.every((r) => r.calories >= 200 && r.calories <= 320));
});

test('öneri: mevcut malzemeye göre eşleşme oranı ve eksik malzemeler', async () => {
  const res = await request(app).post('/api/recommendations').send({ availableIngredients: ['Yumurta', 'domates', 'sivri biber', 'tere yağı', 'zeytinyağı'] });
  const first = res.body.data.recipes[0];
  assert.equal(first.title, 'Menemen');
  assert.equal(first.matchedCount, 4);
  assert.equal(first.matchPercent, 80);
  assert.deepEqual(first.missingIngredients, ['tuz']);
  assert.ok(res.body.data.recipes.every((r) => r.matchedIngredients.length > 0));
  const counts = res.body.data.recipes.map((r) => r.matchedCount);
  assert.deepEqual(counts, [...counts].sort((a, b) => b - a));
  // eş anlamlı sözlüğü: "kuru soğan" -> "soğan"
  const syn = await request(app).post('/api/recommendations').send({ availableIngredients: ['kuru soğan'] });
  assert.deepEqual(syn.body.data.filtersApplied.availableIngredients, ['soğan']);
  assert.ok(syn.body.data.recipes.every((r) => r.matchedIngredients.includes('soğan')));
  // daha önce gösterilen tarifler hariç tutulabilir
  const ex = await request(app).post('/api/recommendations').send({ availableIngredients: ['domates'], excludeRecipeIds: [1] });
  assert.ok(!titles(ex).includes('Menemen'));
});

test('öneri: sonuç yoksa 200 + boş liste + yönlendirici mesaj', async () => {
  const res = await request(app).post('/api/recommendations').send({ maxCalories: 10 });
  assert.equal(res.status, 200);
  assert.deepEqual(res.body.data.recipes, []);
  assert.match(res.body.message, /bulunamadı/);
});

test('öneri: hatalı veri 400', async () => {
  let res = await request(app).post('/api/recommendations').send({ dietType: 'karnivor' });
  assert.equal(res.status, 400);
  res = await request(app).post('/api/recommendations').send({ allergies: 'süt' });
  assert.equal(res.status, 400);
  res = await request(app).post('/api/recommendations').send({ minCalories: 500, maxCalories: 100 });
  assert.equal(res.status, 400);
  res = await request(app).post('/api/recommendations').send({ allergies: ['kiwi'] });
  assert.equal(res.status, 400);
  assert.match(res.body.error.details.allergies, /Bilinmeyen alerjen/);
});

test('öneri: girişli kullanıcının profil tercihleri otomatik uygulanır', async () => {
  const u = await registerUser();
  await request(app).put('/api/profile').set(u.auth).send({ allergies: ['yumurta'], dislikedIngredients: ['somon'], dailyCalorieGoal: 1000 });
  const res = await request(app).post('/api/recommendations').set(u.auth).send({ limit: 50 });
  const f = res.body.data.filtersApplied;
  assert.equal(f.usedProfile, true);
  assert.equal(f.maxCalories, 400); // 1000 * 0.4
  assert.equal(f.calorieSource, 'profil');
  const t = titles(res);
  assert.ok(!t.includes('Menemen'));
  assert.ok(!t.includes('Izgara Somon'));
});

test('kalori: Mifflin-St Jeor hesap doğruluğu', () => {
  // 70kg, 175cm, 30 yaş erkek: 10*70 + 6.25*175 - 5*30 + 5 = 1648.75
  assert.equal(calorieService.calculateBmr({ weightKg: 70, heightCm: 175, age: 30, gender: 'erkek' }), 1649);
  // 60kg, 165cm, 25 yaş kadın: 600 + 1031.25 - 125 - 161 = 1345.25
  assert.equal(calorieService.calculateBmr({ weightKg: 60, heightCm: 165, age: 25, gender: 'kadin' }), 1345);
  const n = calorieService.calculateNeeds({ weightKg: 60, heightCm: 165, age: 25, gender: 'kadin', activityLevel: 'sedanter', goal: 'kilo_ver' });
  assert.equal(n.tdee, 1614);
  assert.equal(n.dailyTarget, 1200); // 1114 güvenli alt sınıra (1200) yükseltilir
});

test('kalori API: hesaplama ve hatalı veri', async () => {
  const ok = await request(app).post('/api/calories/calculate').send({ weightKg: 70, heightCm: 175, age: 30, gender: 'erkek', activityLevel: 'orta' });
  assert.equal(ok.status, 200);
  assert.equal(ok.body.data.bmr, 1649);
  assert.equal(ok.body.data.tdee, Math.round(1649 * 1.55));
  const bad = await request(app).post('/api/calories/calculate').send({ weightKg: -5, heightCm: 'uzun', gender: 'x' });
  assert.equal(bad.status, 400);
  assert.deepEqual(Object.keys(bad.body.error.details).sort(), ['age', 'gender', 'heightCm', 'weightKg']);
});

test('kalori API: tarif porsiyon hesabı', async () => {
  const res = await request(app).get('/api/calories/recipes/1?portion=1.5');
  assert.equal(res.status, 200);
  assert.equal(res.body.data.totalCalories, 390);
  assert.equal(res.body.data.proteinG, 21);
  assert.equal((await request(app).get('/api/calories/recipes/1?portion=0')).status, 400);
  assert.equal((await request(app).get('/api/calories/recipes/999')).status, 404);
});
