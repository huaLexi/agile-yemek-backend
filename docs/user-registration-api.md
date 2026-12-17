# Kullanıcı Kayıt API'si (Hafta 2)

`POST /api/auth/register`

## İstek
```json
{ "username": "ayse.yilmaz", "email": "ayse@ornek.com", "password": "Sifre1234" }
```
| Alan | Kural |
|---|---|
| username | Zorunlu, 3-30 karakter, sadece harf, rakam, `.` ve `_`. Benzersiz |
| email | Zorunlu, geçerli e-posta. Küçük harfe çevrilip saklanır. Benzersiz |
| password | Zorunlu, 8-72 karakter, en az bir harf ve bir rakam |

> Ekip şemasındaki `users` tablosu `username` kullandığı için ad-soyad alanı yoktur.

## Başarılı cevap — 201
```json
{
  "success": true,
  "message": "Kayıt başarılı",
  "data": {
    "user": { "id": 1, "username": "ayse.yilmaz", "email": "ayse@ornek.com", "createdAt": "2026-12-17 13:18:45" },
    "token": "<JWT>"
  }
}
```
Kayıttan sonra kullanıcı giriş yapmış sayılır. Token `Authorization: Bearer <token>` ile gönderilir.

## Hatalı cevaplar
| Durum | Kod | Örnek |
|---|---|---|
| Boş veya hatalı alanlar | 400 `VALIDATION_ERROR` | `details: { "username": "Bu alan zorunludur", "password": "En az 8 karakter olmalıdır" }` |
| Aynı e-posta | 409 `CONFLICT` | "Bu e-posta adresiyle kayıtlı bir kullanıcı zaten var" |
| Aynı kullanıcı adı | 409 `CONFLICT` | "Bu kullanıcı adı alınmış, başka bir tane deneyin" |
| Bozuk JSON | 400 `INVALID_JSON` | |
| Çok fazla deneme | 429 `TOO_MANY_REQUESTS` | 15 dakikada 20 istek (giriş + kayıt) |

Tüm alan hataları tek cevapta döner. Frontend `details` anahtarlarını form alanlarının altında gösterebilir.

## Veritabanı
`users` tablosu (`database/create-users-table.sql`, ekip şemasıyla aynı). Şifre bcrypt (10 tur) ile hash'lenir. Düz metin hiçbir yerde saklanmaz ve hiçbir cevapta dönmez.
