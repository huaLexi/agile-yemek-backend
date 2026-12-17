# Güvenlik Kontrol Listesi (Hafta 6)

| # | Kontrol | Durum | Nerede |
|---|---|---|---|
| 1 | Şifreler bcrypt (10 tur) ile hash'leniyor, düz metin saklanmıyor/dönmüyor | ✅ | userService |
| 2 | Giriş hatasında kullanıcı var/yok bilgisi sızmıyor (tek mesaj) | ✅ | userService.login |
| 3 | JWT imzalı, süreli (varsayılan 1 gün); canlıda anahtar ≥32 karakter zorunlu | ✅ | config/env, middlewares/auth |
| 4 | Korumalı uç noktalar `requireAuth` arkasında | ✅ | routes |
| 5 | Kullanıcı verisi sorguları `user_id` ile sınırlı; kimlik URL'den değil token'dan | ✅ | models (*ForUser), profil/öğün/favori |
| 6 | Başka kullanıcının kaydı için 404 (varlık sızmıyor) | ✅ | mealService |
| 7 | Tüm SQL parametreli (`?`), string birleştirme yok | ✅ | models; SQL enjeksiyonu testi |
| 8 | Giriş/kayıtta hız sınırı (15 dk / 20 istek / IP) | ✅ | authRoutes |
| 9 | Güvenlik başlıkları (helmet), `x-powered-by` kapalı | ✅ | app.js |
| 10 | CORS yalnızca tanımlı frontend adresleri (canlıda `*` kullanılmamalı) | ⚠️ ortam ayarı | .env `CORS_ORIGIN` |
| 11 | İstek gövdesi 100 KB ile sınırlı | ✅ | app.js |
| 12 | Tüm girdiler doğrulanıyor (tip, uzunluk, aralık, enum, liste boyutu) | ✅ | utils/validators |
| 13 | Beklenmeyen hatada iç ayrıntı (stack, SQL) kullanıcıya dönmüyor | ✅ | errorHandler |
| 14 | `.env` git'e eklenmiyor, `.env.example` var | ✅ | .gitignore |
| 15 | Profil güncellemede bilinmeyen alan reddediliyor (mass assignment yok) | ✅ | profileService |
| 16 | DB kullanıcısı yalnızca kendi veritabanına yetkili (root değil) | ⚠️ kurulumda | backend-setup.md |
| 17 | HTTPS | ⚠️ canlıda | Ters vekil (Nginx) / barındırma tarafından sağlanmalı |
| 18 | `npm audit` | ✅ 0 açık (17.12.2026) | |

## Bilinen sınırlar
- Çıkışta token iptal ediliyor (`POST /auth/logout`, `revoked_tokens` tablosu, her istekte kontrol). Yenileme token'ı yok; gerekirse kısa süreli token + yenileme token'ı eklenebilir.
- "Tüm cihazlardan çıkış" yok: çıkış sadece o anki token'ı iptal eder.
- Hız sınırı bellek içi; birden fazla sunucu çalışırsa ortak depo (Redis) gerekir.
