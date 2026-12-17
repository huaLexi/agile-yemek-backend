const test = require('node:test');
const assert = require('node:assert/strict');
const { app, request, pool } = require('./setup');

test.after(() => pool.end());

test('GET /api/health veritabanı açıkken 200 döner', async () => {
  const res = await request(app).get('/api/health');
  assert.equal(res.status, 200);
  assert.equal(res.body.success, true);
  assert.equal(res.body.data.database, 'up');
});

test('bilinmeyen adres standart 404 döner', async () => {
  const res = await request(app).get('/api/yok-boyle-bir-yer');
  assert.equal(res.status, 404);
  assert.deepEqual(Object.keys(res.body), ['success', 'error']);
  assert.equal(res.body.error.code, 'ROUTE_NOT_FOUND');
});

test('bozuk JSON 400 INVALID_JSON döner', async () => {
  const res = await request(app).post('/api/auth/login').set('Content-Type', 'application/json').send('{"email":');
  assert.equal(res.status, 400);
  assert.equal(res.body.error.code, 'INVALID_JSON');
});

test('güvenlik başlıkları eklenir, x-powered-by gizlenir', async () => {
  const res = await request(app).get('/api/health');
  assert.equal(res.headers['x-powered-by'], undefined);
  assert.ok(res.headers['x-content-type-options']);
});
