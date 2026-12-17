# Yemek App Backend — API Dokümantasyonu

**Temel adres:** `http://localhost:3000/api` (canlıda: `https://<alan-adı>/api`)
**Kimlik doğrulama:** `Authorization: Bearer <token>` (token: kayıt veya giriş cevabında)
**Cevap formatı:** bkz. [error-handling.md](error-handling.md)

| Metot | Yol | Giriş | Açıklama | Ayrıntı |
|---|---|---|---|---|
| GET | /health | – | Servis ve DB durumu | backend-setup.md |
| POST | /auth/register | – | Kayıt | user-registration-api.md |
| POST | /auth/login | – | Giriş `{email, password}` → `{user, token}` | aşağıda |
| POST | /auth/logout | ✔ | Çıkış: token'ı sunucuda geçersiz kılar | aşağıda |
| GET | /auth/me | ✔ | Oturumdaki kullanıcı | |
| GET | /recipes | – | Tarif listesi (search, category, dietType, mealType, difficulty, minCalories, maxCalories, page, limit) | recipe-api.md |
| GET | /recipes/categories | – | Kategoriler ve tarif sayıları | recipe-api.md |
| GET | /recipes/:id | opsiyonel | Tarif detayı (+ isFavorite) | recipe-api.md |
| POST | /recommendations | opsiyonel | Tercihlere göre öneri | recommendation-api.md |
| POST | /calories/calculate | – | Günlük kalori ihtiyacı | calorie-api.md |
| GET | /calories/recipes/:id?portion= | – | Porsiyon kalorisi ve makrolar | calorie-api.md |
| GET | /calories/daily?date= | ✔ | Günlük toplam ve kalan hedef | calorie-api.md |
| GET | /profile | ✔ | Profil ve tercihler | profile-api.md |
| PUT/PATCH | /profile | ✔ | Profil güncelleme (kısmi) | profile-api.md |
| GET | /meals?from=&to=&page=&limit= | ✔ | Geçmiş öğünler | meal-tracking-api.md |
| POST | /meals | ✔ | Öğün ekle | meal-tracking-api.md |
| DELETE | /meals/:id | ✔ | Öğün sil | meal-tracking-api.md |
| GET | /favorites | ✔ | Favori tarifler | aşağıda |
| POST | /favorites/:recipeId | ✔ | Favoriye ekle | aşağıda |
| DELETE | /favorites/:recipeId | ✔ | Favoriden çıkar | aşağıda |

## Giriş — `POST /auth/login`
```json
{ "email": "ayse@ornek.com", "password": "Sifre1234" }
```
200 → `{ "data": { "user": { "id", "username", "email" }, "token": "<JWT>" } }`
400 eksik alan · 401 `INVALID_CREDENTIALS` "E-posta veya şifre hatalı" · 429 çok fazla deneme.

## Çıkış — `POST /auth/logout`
Gövde gerekmez, sadece `Authorization: Bearer <token>` başlığı.
200 → `{ "success": true, "message": "Çıkış yapıldı", "data": null }`
Çıkıştan sonra aynı token'la yapılan her istek 401 `UNAUTHORIZED` alır (tekrar çıkış dahil). Kullanıcı yeniden giriş yaparak yeni token alır; diğer cihazlardaki token'lar etkilenmez.
Nasıl çalışır: her token'da benzersiz bir `jti` var. Çıkışta bu `jti`, token'ın bitiş zamanıyla `revoked_tokens` tablosuna yazılır ve auth middleware her istekte bu tabloya bakar. Süresi dolmuş kayıtlar her çıkışta silinir.

## Favoriler (Hafta 7)
- `POST /favorites/:recipeId` → 201 "Tarif favorilere eklendi"; zaten favorideyse 200 "Tarif zaten favorilerinizde" (tekrar kayıt oluşmaz). Tarif yoksa 404.
- `DELETE /favorites/:recipeId` → 200; favoride değilse 404.
- `GET /favorites` → tarif listesi (liste görünümü biçiminde), en son eklenen önce. Boşsa 200 + `[]`.

## Frontend için kısa rehber
1. Kayıt/giriş cevabındaki `data.token`'ı saklayın, korumalı isteklere başlık olarak ekleyin.
2. 401 alındığında kullanıcıyı giriş ekranına yönlendirin (token süresi dolmuş veya çıkış yapılmış olabilir).
   Çıkış butonunda önce `POST /auth/logout` çağırın, sonra saklanan token'ı silin.
3. Form hatalarında `error.details[alanAdı]` mesajını ilgili alanın altında gösterin.
4. Listelerde boş sonuç hata değildir: `data.length === 0` → boş durum ekranı.
5. Postman koleksiyonu: `backend/postman/yemek-app.postman_collection.json`.

## Değişiklik geçmişi
| Tarih | Değişiklik |
|---|---|
| Hafta 3 | Auth, tarif liste/detay |
| Hafta 4 | Öneri, kalori hesaplama |
| Hafta 5 | Profil, öğün, günlük toplam |
| Hafta 6 | Standart hata kodları, 429, 413, INVALID_JSON |
| Hafta 7 | Favoriler, tarif detayında `isFavorite` ve `nutrition` |
| 17.12.2026 | **Ekip veritabanına geçiş:** kayıtta `fullName` yerine `username`. Tarifte `description`, `imageUrl` ve `dietTags` kaldırıldı. `category`, `difficulty`, `cookingMethod`, `cookTimeMinutes`, `totalCalories`, `dietType` ve `mealType` eklendi. Beslenme türleri `hepsi/etli/vejetaryen/vegan/pesketaryen` oldu. Alerjen kodları ekiple aynı (`deniz_urunu`, `hardal`). Ara öğün `ara_ogun` oldu. Öneride `matchRatio` yerine `matchCount`, `matchPercent` ve `idfScore` geldi. Yeni öneri filtreleri eklendi: `category`, `mealType`, `difficulty`, `cookingMethod`, `maxPrepTime`, `maxCookTime`, `minMatch`, `excludeRecipeIds`. Öğünlere makrolar eklendi. |
| 17.12.2026 | `POST /auth/logout` eklendi: token sunucu tarafında iptal ediliyor (`revoked_tokens` tablosu). |
