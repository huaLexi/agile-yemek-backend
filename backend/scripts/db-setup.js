// Kullanım: node scripts/db-setup.js [--seed] [--reset]
//   (bayraksız) tabloları oluşturur + backend-additions.sql'i uygular. Var olan tablolara dokunmaz.
//   --seed  recipes tablosu boşsa 8 örnek tarif ekler (gerçek veri için: npm run db:import -- <ekip-repo-yolu>)
//   --reset SADECE geliştirme: tüm tabloları silip baştan kurar
const fs = require('fs');
const path = require('path');
const mysql = require('mysql2/promise');
const { db } = require('../src/config/env');
const { importRecipes } = require('./lib/recipeImporter');
const sample = require('./lib/sampleData');

const DB_DIR = path.join(__dirname, '..', '..', 'database');
const SCHEMA_FILES = ['create-users-table.sql', 'create-recipes-table.sql', 'favorites.sql', 'user-preferences.sql', 'meal-records.sql'];
const IGNORABLE = new Set(['ER_DUP_FIELDNAME', 'ER_DUP_KEYNAME']); // sütun / indeks zaten var

function statements(sql) {
  return sql.split('\n').filter((l) => !l.trim().startsWith('--')).join('\n').split(';').map((s) => s.trim()).filter(Boolean);
}

async function main() {
  const args = process.argv.slice(2);
  const conn = await mysql.createConnection({ ...db, multipleStatements: true, charset: 'utf8mb4' });
  try {
    if (args.includes('--reset')) {
      if (process.env.NODE_ENV === 'production') throw new Error('--reset canlı ortamda kullanılamaz');
      await conn.query(`SET FOREIGN_KEY_CHECKS=0;
        DROP VIEW IF EXISTS v_daily_calorie_summary;
        DROP TABLE IF EXISTS revoked_tokens, user_favorites, favorites, meal_records, user_preferences, recipe_ingredients, ingredient_nutrition, ingredients, recipes, users;
        SET FOREIGN_KEY_CHECKS=1;`);
      console.log('Tablolar silindi');
    }
    for (const file of SCHEMA_FILES) {
      await conn.query(fs.readFileSync(path.join(DB_DIR, file), 'utf8'));
      console.log(`✓ ${file}`);
    }
    let skipped = 0;
    for (const stmt of statements(fs.readFileSync(path.join(DB_DIR, 'backend-additions.sql'), 'utf8'))) {
      try { await conn.query(stmt); } catch (err) { if (IGNORABLE.has(err.code)) skipped += 1; else throw err; }
    }
    console.log(`✓ backend-additions.sql${skipped ? ` (${skipped} ifade zaten uygulanmıştı)` : ''}`);

    if (args.includes('--seed')) {
      const [[{ n }]] = await conn.query('SELECT COUNT(*) AS n FROM recipes');
      if (n > 0) console.log('recipes tablosu dolu, örnek veri atlandı');
      else {
        await conn.beginTransaction();
        const r = await importRecipes(conn, sample.recipes, { tagsByName: sample.tags });
        await conn.commit();
        console.log(`✓ örnek veri: ${r.recipes} tarif, ${r.ingredients} malzeme`);
      }
    }
  } finally {
    await conn.end();
  }
}

main().catch((err) => { console.error('Veritabanı kurulumu başarısız:', err.message); process.exit(1); });
