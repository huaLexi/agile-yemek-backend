# Backend Mimarisi (Hafta 1)

## Teknoloji
Node.js + Express 5, MySQL (mysql2/promise bağlantı havuzu), JWT (jsonwebtoken), bcryptjs, helmet, cors, express-rate-limit. Test: `node:test` + supertest.

## Katmanlar
```
istek → routes → (middleware: auth) → controllers → services → models → MySQL
                                            ↓ hata
                                     errorHandler → standart hata cevabı
```
| Katman | Sorumluluk | Kural |
|---|---|---|
| routes | URL ve HTTP metodu, hangi middleware | İş mantığı yok |
| controllers | İsteği okur, servisi çağırır, `sendSuccess` ile cevaplar | SQL yok |
| services | İş kuralları, doğrulama, hesaplamalar | `req/res` görmez |
| models | Parametreli SQL sorguları, satır → nesne dönüşümü | İş kuralı yok |
| config | Ortam değişkenleri, DB havuzu | |
| middlewares | Kimlik doğrulama, loglama, hata yakalama | |
| utils | Cevap formatı, AppError, doğrulama, tarih/metin yardımcıları | |

## Klasör yapısı
```
backend/
├── app.js                 # Express uygulaması + sunucu başlatma
├── src/
│   ├── config/            # env.js, db.js
│   ├── routes/            # index.js + her modül için *Routes.js
│   ├── controllers/
│   ├── services/
│   ├── models/
│   ├── middlewares/       # auth, errorHandler, requestLogger
│   └── utils/
├── scripts/
│   ├── db-setup.js          # şema + ek sütunlar + örnek veri
│   └── import-team-data.js  # ekip verisini (3.320 tarif) aktarır
├── tests/                 # entegrasyon testleri (gerçek MySQL)
└── postman/
database/                  # SQL şemaları ve örnek veri
docs/  testing/  devops/
```

## Modüller ve uç noktalar
| Modül | Önek | Giriş gerekli mi |
|---|---|---|
| Sağlık | `/api/health` | Hayır |
| Kimlik | `/api/auth` | `/me` için evet |
| Tarif | `/api/recipes` | Hayır (girişliyse `isFavorite` eklenir) |
| Öneri | `/api/recommendations` | İsteğe bağlı (girişliyse profil uygulanır) |
| Kalori | `/api/calories` | `/daily` için evet |
| Profil | `/api/profile` | Evet |
| Öğün | `/api/meals` | Evet |
| Favori | `/api/favorites` | Evet |

Ayrıntılar: [api-documentation.md](api-documentation.md).

## Tasarım kararları
- **Veritabanı ekip şemasıdır.** Veri ekibinin tabloları birebir kullanılır. Backend sadece eksik sütunları ekler (`database/backend-additions.sql`). Ayrıntı: [database-final-schema.md](database-final-schema.md).
- **Öneri motoru Node.js'tedir.** Ekibin Python `recommender.py` kuralları SQL ve JS ile uygulanır, ayrı bir Python servisi gerekmez. Ortak değer listeleri ve eş anlamlı sözlüğü `src/config/domain.js` ve `ingredientSynonyms.json` dosyalarındadır.
- **Kullanıcıya ait her sorgu `user_id` ile sınırlıdır** (modeller `...ForUser` fonksiyonları). Başka kullanıcının kaydı için 403 yerine 404 döneriz, kaydın varlığı sızmaz.
- **Hatalar tek yerde cevaba dönüşür.** Servisler `AppError` fırlatır, `errorHandler` standart biçime çevirir. Beklenmeyen hatalarda iç ayrıntı kullanıcıya gösterilmez, loga yazılır.
- **Loglar JSON satırları** olarak stdout/stderr'e yazılır (pm2, docker, systemd ile toplanabilir).
