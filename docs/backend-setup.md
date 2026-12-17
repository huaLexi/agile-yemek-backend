# Backend Kurulum ve Çalıştırma (Hafta 1)

## Gereksinimler
- Node.js 18 veya üzeri (geliştirmede 22 kullanıldı)
- MySQL 8.x (veya MariaDB 10.6+). Testler MariaDB 10.11 üzerinde çalıştırıldı.

## 1. Veritabanı ve kullanıcı
MySQL Workbench veya terminalde:
```sql
CREATE DATABASE yemek_app CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
CREATE USER 'yemek'@'localhost' IDENTIFIED BY 'guclu-bir-sifre';
GRANT ALL ON yemek_app.* TO 'yemek'@'localhost';
-- Testler için (isteğe bağlı)
CREATE DATABASE yemek_app_test CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
GRANT ALL ON yemek_app_test.* TO 'yemek'@'localhost';
```

## 2. Ortam ayarları
```bash
cd backend
cp .env.example .env     # değerleri düzenleyin (DB_PASSWORD, JWT_SECRET)
npm install
```
| Değişken | Açıklama | Varsayılan |
|---|---|---|
| PORT | API portu | 3000 |
| DB_HOST / DB_PORT / DB_USER / DB_PASSWORD / DB_NAME | MySQL bağlantısı | - |
| DB_CONNECTION_LIMIT | Bağlantı havuzu boyutu | 10 |
| JWT_SECRET | Token imza anahtarı (canlıda en az 32 karakter zorunlu) | - |
| JWT_EXPIRES_IN | Token süresi | 1d |
| CORS_ORIGIN | İzin verilen frontend adres(ler)i, virgülle | * |
| APP_TIMEZONE | "Bugün" hesabı için saat dilimi | Europe/Istanbul |
| AUTH_RATE_LIMIT | 15 dakikada giriş/kayıt deneme sınırı | 20 |

Zorunlu bir değişken eksikse uygulama açılışta anlaşılır bir hata verip durur.

## 3. Tabloları oluşturma ve veri
```bash
npm run db:setup    # ekip şeması + backend-additions.sql (var olan tablolara dokunmaz)
npm run db:seed     # tablolar + 8 örnek tarif (demo ve testler için)
npm run db:reset    # SADECE geliştirmede: tabloları silip yeniden kurar + örnek veri

# Gerçek veri (3.320 tarif): ekip veri reposunu indirip yolunu verin
git clone https://github.com/talhazengin29/Yemek-Tarif-Uygulamasi-Agile-Yazilim ../ekip-veri
npm run db:setup
npm run db:import -- ../ekip-veri               # recipes boşsa
npm run db:import -- ../ekip-veri --replace     # tarifleri yeniden yükle (id'ler korunur)
```
> Ekibin `scripts/import_to_mysql.py` betiği `diet_type`, `meal_type` ve `allergens` alanlarını yazmaz. Backend filtreleri için `db:import` kullanın.
> **Ekibin kendi betikleriyle kurulmuş bir `recipe_app_db` varsa:** `.env` içinde `DB_NAME=recipe_app_db` yapın. Sonra şunları çalıştırın:
> ```bash
> npm run db:setup                               # eksik sütunları ekler, veriye dokunmaz
> npm run db:import -- ../ekip-veri --tags-only  # sadece diyet, öğün ve alerjen etiketlerini doldurur
> ```
> Bu yol 17.12.2026'da denendi: ekip `schema.sql` + `import_to_mysql.py` ile kuruldu, ardından bu iki komut çalıştırıldı. Postman 29/29 geçti.

## 4. Çalıştırma
```bash
npm run dev    # dosya değişince yeniden başlar
npm start      # normal
```
Kontrol: `curl http://localhost:3000/api/health` →
```json
{ "success": true, "message": "Servis çalışıyor", "data": { "status": "ok", "database": "up", ... } }
```

## 5. Testler
```bash
npm test
```
Testler `yemek_app_test` veritabanını her dosya başında sıfırlar. Geliştirme verinize dokunmaz.

## 6. Postman
`backend/postman/yemek-app.postman_collection.json` dosyasını içe aktarın. Giriş isteği token'ı otomatik olarak `{{token}}` değişkenine kaydeder.
