const test = require('node:test');
const assert = require('node:assert/strict');
const { app, request, pool, registerUser } = require('./setup');

test.after(() => pool.end());

test('kayıt: başarılı kayıt 201, şifre hash olarak saklanır', async () => {
  const res = await request(app).post('/api/auth/register').send({ username: ' ali.veli ', email: 'ALI@Test.com', password: 'guclu1234' });
  assert.equal(res.status, 201);
  assert.equal(res.body.data.user.email, 'ali@test.com');
  assert.equal(res.body.data.user.username, 'ali.veli');
  assert.ok(res.body.data.token);
  assert.equal(res.body.data.user.passwordHash, undefined);
  const [rows] = await pool.query('SELECT password_hash FROM users WHERE email = ?', ['ali@test.com']);
  assert.equal(rows.length, 1);
  assert.notEqual(rows[0].password_hash, 'guclu1234');
  assert.match(rows[0].password_hash, /^\$2[aby]\$/);
});

test('kayıt: aynı e-posta (büyük/küçük harf farkıyla) 409 döner', async () => {
  const res = await request(app).post('/api/auth/register').send({ username: 'baskaad', email: 'ali@TEST.com', password: 'guclu1234' });
  assert.equal(res.status, 409);
  assert.equal(res.body.error.code, 'CONFLICT');
  const sameName = await request(app).post('/api/auth/register').send({ username: 'ali.veli', email: 'yeni@test.com', password: 'guclu1234' });
  assert.equal(sameName.status, 409);
  assert.match(sameName.body.error.message, /kullanıcı adı/);
});

test('kayıt: boş alanlar alan bazında raporlanır', async () => {
  const res = await request(app).post('/api/auth/register').send({ username: '   ', email: '', password: '' });
  assert.equal(res.status, 400);
  assert.deepEqual(Object.keys(res.body.error.details).sort(), ['email', 'password', 'username']);
});

test('kayıt: gövde hiç yoksa 400', async () => {
  const res = await request(app).post('/api/auth/register');
  assert.equal(res.status, 400);
});

test('kayıt: geçersiz e-posta ve zayıf şifre reddedilir', async () => {
  let res = await request(app).post('/api/auth/register').send({ username: 'xy_1', email: 'gecersiz@', password: 'guclu1234' });
  assert.equal(res.status, 400);
  assert.ok(res.body.error.details.email);
  res = await request(app).post('/api/auth/register').send({ username: 'xy_1', email: 'x@y.com', password: 'sadeceharf' });
  assert.equal(res.status, 400);
  assert.ok(res.body.error.details.password);
  res = await request(app).post('/api/auth/register').send({ username: 'boşluklu ad', email: 'x@y.com', password: 'guclu1234' });
  assert.equal(res.status, 400);
  assert.ok(res.body.error.details.username);
  res = await request(app).post('/api/auth/register').send({ username: 'xy_1', email: 'x@y.com', password: 'sadeceharf' });
  assert.equal(res.status, 400);
  assert.ok(res.body.error.details.password);
});

test('kayıt: tip hataları (sayı gönderilen metin alanı) reddedilir', async () => {
  const res = await request(app).post('/api/auth/register').send({ username: 123, email: 'tip@y.com', password: 'guclu1234' });
  assert.equal(res.status, 400);
  assert.ok(res.body.error.details.username);
});

test('giriş: doğru bilgilerle token döner, /me çalışır', async () => {
  const u = await registerUser();
  const res = await request(app).post('/api/auth/login').send({ email: u.user.email.toUpperCase(), password: u.password });
  assert.equal(res.status, 200);
  const me = await request(app).get('/api/auth/me').set('Authorization', `Bearer ${res.body.data.token}`);
  assert.equal(me.status, 200);
  assert.equal(me.body.data.email, u.user.email);
});

test('giriş: yanlış şifre ve olmayan kullanıcı aynı mesajı alır', async () => {
  const u = await registerUser();
  const wrong = await request(app).post('/api/auth/login').send({ email: u.user.email, password: 'yanlis1234' });
  const none = await request(app).post('/api/auth/login').send({ email: 'yok@yok.com', password: 'yanlis1234' });
  assert.equal(wrong.status, 401);
  assert.equal(none.status, 401);
  assert.equal(wrong.body.error.message, none.body.error.message);
  assert.equal(wrong.body.error.code, 'INVALID_CREDENTIALS');
});

test('giriş: eksik alan 400', async () => {
  const res = await request(app).post('/api/auth/login').send({ email: 'a@b.com' });
  assert.equal(res.status, 400);
  assert.ok(res.body.error.details.password);
});

test('token: eksik, bozuk veya sahte token 401', async () => {
  assert.equal((await request(app).get('/api/auth/me')).status, 401);
  assert.equal((await request(app).get('/api/auth/me').set('Authorization', 'Bearer abc.def.ghi')).status, 401);
  const jwt = require('jsonwebtoken');
  const forged = jwt.sign({ sub: '1' }, 'baska-bir-anahtar');
  assert.equal((await request(app).get('/api/auth/me').set('Authorization', `Bearer ${forged}`)).status, 401);
});

test('çıkış: logout sonrası aynı token 401 alır, yeni giriş token\'ı çalışır', async () => {
  const u = await registerUser();
  let res = await request(app).get('/api/auth/me').set(u.auth);
  assert.equal(res.status, 200);

  res = await request(app).post('/api/auth/logout').set(u.auth);
  assert.equal(res.status, 200);
  assert.equal(res.body.success, true);
  const [rows] = await pool.query('SELECT COUNT(*) AS n FROM revoked_tokens WHERE user_id = ?', [u.user.id]);
  assert.equal(rows[0].n, 1);

  res = await request(app).get('/api/auth/me').set(u.auth);
  assert.equal(res.status, 401);
  res = await request(app).get('/api/profile').set(u.auth);
  assert.equal(res.status, 401);
  res = await request(app).post('/api/auth/logout').set(u.auth);
  assert.equal(res.status, 401);

  const login = await request(app).post('/api/auth/login').send({ email: u.user.email, password: u.password });
  assert.equal(login.status, 200);
  assert.notEqual(login.body.data.token, u.token);
  res = await request(app).get('/api/auth/me').set({ Authorization: `Bearer ${login.body.data.token}` });
  assert.equal(res.status, 200);
});

test('çıkış: token olmadan 401, süresi dolan iptal kayıtları temizlenir', async () => {
  let res = await request(app).post('/api/auth/logout');
  assert.equal(res.status, 401);
  const u = await registerUser();
  await pool.query("INSERT INTO revoked_tokens (jti, user_id, expires_at) VALUES ('00000000-0000-0000-0000-000000000000', ?, NOW() - INTERVAL 1 DAY)", [u.user.id]);
  res = await request(app).post('/api/auth/logout').set(u.auth);
  assert.equal(res.status, 200);
  const [rows] = await pool.query("SELECT COUNT(*) AS n FROM revoked_tokens WHERE jti = '00000000-0000-0000-0000-000000000000'");
  assert.equal(rows[0].n, 0);
});
