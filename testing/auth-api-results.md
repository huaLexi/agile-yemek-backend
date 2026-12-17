# Kimlik API Test Sonuçları (Hafta 3)

**Tarih:** 17.12.2026 · **Ortam:** Yerel, Node 22, MariaDB 10.11 (MySQL uyumlu) · **Araç:** curl + otomatik testler (`npm test`)
> Postman koleksiyonu (`backend/postman/`) bu senaryoların çoğunu içerir ve newman ile 0 hatayla çalıştı.

| # | Senaryo | İstek | Beklenen | Sonuç |
|---|---|---|---|---|
| 1 | Başarılı kayıt | POST /register `{username, email, password: "Sifre1234"}` | 201 + user + token | ✅ 201 |
| 2 | Aynı e-posta (büyük harfle) / aynı kullanıcı adı | POST /register | 409 CONFLICT | ✅ 409 |
| 3 | Tüm alanlar boş | POST /register `{"username":"  ","email":"","password":""}` | 400, 3 alan hatası | ✅ 400 |
| 4 | Gövde yok | POST /register | 400 | ✅ 400 |
| 5 | Geçersiz e-posta | `gecersiz@` | 400 `details.email` | ✅ 400 |
| 6 | Zayıf şifre | `sadeceharf` | 400 `details.password` | ✅ 400 |
| 7 | Tip hatası / geçersiz kullanıcı adı | `username: 123`, `"boşluklu ad"` | 400 | ✅ 400 |
| 8 | Bozuk JSON | `{"email":` | 400 INVALID_JSON | ✅ 400 |
| 9 | Başarılı giriş (e-posta büyük harfle) | POST /login | 200 + token | ✅ 200 |
| 10 | Yanlış şifre | POST /login | 401 "E-posta veya şifre hatalı" | ✅ 401 |
| 11 | Kayıtlı olmayan e-posta | POST /login | 401, **10 ile aynı mesaj** | ✅ 401 |
| 12 | Eksik şifre | POST /login `{email}` | 400 | ✅ 400 |
| 13 | /me geçerli token | GET /me | 200 kullanıcı | ✅ 200 |
| 14 | /me token yok / bozuk / farklı anahtarla imzalı | GET /me | 401 | ✅ 401 |
| 15 | Kaba kuvvet | 25 hatalı giriş art arda | 21. istekten itibaren 429 | ✅ 16 adet 401 + 9 adet 429 (önceki istekler sayaca dahil) |
| 16 | Şifre DB'de hash mi | `SELECT password_hash` | `$2b$...` bcrypt | ✅ |

Örnek cevaplar:
```
POST /api/auth/register  → 201
{"success":true,"message":"Kayıt başarılı","data":{"user":{"id":1,"username":"ayse.yilmaz","email":"ayse@ornek.com","createdAt":"2026-12-17 13:18:45"},"token":"<JWT>"}}

POST /api/auth/register (aynı e-posta) → 409
{"success":false,"error":{"code":"CONFLICT","message":"Bu e-posta adresiyle kayıtlı bir kullanıcı zaten var"}}

POST /api/auth/login (yanlış şifre) → 401
{"success":false,"error":{"code":"INVALID_CREDENTIALS","message":"E-posta veya şifre hatalı"}}
```
**Sonuç:** 16/16 senaryo başarılı.
