# Hata Yönetimi (Hafta 6)

## Standart cevap formatı
Başarılı:
```json
{ "success": true, "message": "İşlem başarılı", "data": { }, "meta": { } }
```
Hatalı:
```json
{ "success": false, "error": { "code": "VALIDATION_ERROR", "message": "Gönderilen bilgiler hatalı", "details": { "email": "Geçerli bir e-posta adresi giriniz" } } }
```
- `meta` yalnızca listelerde (sayfalama) bulunur.
- `details` yalnızca alan hatalarında bulunur; anahtarlar istek alan adlarıyla aynıdır.
- Frontend `success` alanına göre dallanmalı, kullanıcıya `error.message` gösterilebilir (Türkçe ve kullanıcı dostu).

## Hata kodları
| HTTP | code | Ne zaman |
|---|---|---|
| 400 | VALIDATION_ERROR | Eksik/hatalı alan, geçersiz id, geçersiz sorgu parametresi |
| 400 | INVALID_JSON | Gövde JSON olarak çözülemedi |
| 401 | UNAUTHORIZED | Token yok, bozuk, süresi dolmuş |
| 401 | INVALID_CREDENTIALS | E-posta veya şifre hatalı |
| 403 | FORBIDDEN | (Ayrılmış; şu an başka kullanıcının kaydı için 404 tercih ediliyor) |
| 404 | NOT_FOUND | Kayıt yok veya kullanıcıya ait değil |
| 404 | ROUTE_NOT_FOUND | Adres yok |
| 409 | CONFLICT | Aynı e-posta, tekrar eden benzersiz kayıt |
| 413 | PAYLOAD_TOO_LARGE | Gövde 100 KB üstü |
| 429 | TOO_MANY_REQUESTS | Giriş/kayıt deneme sınırı aşıldı |
| 500 | INTERNAL_ERROR | Beklenmeyen hata (ayrıntı loga yazılır, kullanıcıya gösterilmez) |
| 503 | DATABASE_UNAVAILABLE | Sağlık kontrolünde veritabanı erişilemez |

## Akış
1. Servis beklenen bir hata için `throw AppError.badRequest(...)` / `notFound()` / `conflict()` fırlatır.
2. `asyncHandler` (ve Express 5) hatayı `errorHandler`'a iletir.
3. `errorHandler` (`src/middlewares/errorHandler.js`) AppError'ı standart cevaba çevirir; bilinmeyen hatayı `level: "error"` ile loglar ve 500 döner.

## Yeni bir hata eklerken
- Yeni HTTP durumu gerekirse `AppError`'a statik yardımcı ekleyin, bu tabloyu güncelleyin.
- Kullanıcıya gösterilecek mesajı Türkçe ve eylem odaklı yazın ("... lütfen tekrar deneyin").
- Veritabanı hata metnini asla kullanıcıya döndürmeyin.
