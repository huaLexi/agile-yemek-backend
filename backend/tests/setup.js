// Testler ayrı bir veritabanında çalışır (varsayılan yemek_app_test). Her dosya başında tablolar sıfırlanır.
const { execFileSync } = require('node:child_process');
const path = require('node:path');

process.env.NODE_ENV = 'test';
require('dotenv').config({ quiet: true });
process.env.DB_NAME = process.env.TEST_DB_NAME || 'yemek_app_test';
process.env.AUTH_RATE_LIMIT = '1000';

function resetDatabase() {
  execFileSync(process.execPath, [path.join(__dirname, '..', 'scripts', 'db-setup.js'), '--reset', '--seed'], { env: process.env, stdio: 'pipe' });
}

resetDatabase();
const request = require('supertest');
const app = require('../app');
const { pool } = require('../src/config/db');

let counter = 0;
async function registerUser(overrides = {}) {
  counter += 1;
  const body = { username: `kullanici${counter}_${Date.now()}`, email: `kullanici${counter}_${Date.now()}@test.com`, password: 'Sifre1234', ...overrides };
  const res = await request(app).post('/api/auth/register').send(body);
  if (res.status !== 201) throw new Error(`Kayıt başarısız: ${JSON.stringify(res.body)}`);
  return { ...res.body.data, password: body.password, auth: { Authorization: `Bearer ${res.body.data.token}` } };
}

module.exports = { app, request, pool, registerUser };
