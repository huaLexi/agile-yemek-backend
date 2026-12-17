# Backend Test Sonuçları (Hafta 6, ekip şemasına geçişten sonra yeniden çalıştırıldı)

**Tarih:** 17.12.2026 · **Komut:** `cd backend && npm test`
**Ortam:** Node.js 22, MariaDB 10.11 (MySQL uyumlu). Testler gerçek veritabanına (`yemek_app_test`) istek atar, mock kullanılmaz. Şema ekip şemasıdır, `backend-additions.sql` uygulanmış haldedir.

**Sonuç: 49 test, 49 başarılı, 0 başarısız.** (17.12.2026: çıkış/logout için 2 test eklendi)

| Dosya | Kapsam | Test |
|---|---|---|
| tests/auth.test.js | Kayıt (username), giriş, token, çıkış (logout) | 12 |
| tests/health.test.js | Sağlık, 404, bozuk JSON, güvenlik başlıkları | 4 |
| tests/import.test.js | Ekip verisi aktarımı (CSV/BOM, etiketler, id'ler, yazım çiftleri) | 1 |
| tests/recipes.test.js | Liste, filtreler, kategoriler, boş sonuç, detay, SQL enjeksiyonu | 10 |
| tests/recommendation-calorie.test.js | Öneri filtreleri, ekip diyet kuralı, eş anlamlılar, profil birleştirme, kalori formülü | 11 |
| tests/profile-meals-favorites.test.js | Profil, öğün ve makrolar, günlük toplam, favori, yetki | 11 |

## Gerçek ekip verisiyle (3.320 tarif) testler
1. **Ekip Python öneri motoruyla karşılaştırma.** Ekibin `data/recommender_test_cases.json` dosyasındaki 8 senaryo hem ekibin `recommender.py` motorunda hem bizim API'de çalıştırıldı. Araç: `testing/tools/compare-with-team-recommender.py`.

| Senaryo | Sonuç |
|---|---|
| TS-01, 02, 03, 04, 05, 07, 08 | **Aynı:** ilk 10 tarif aynı ve aynı sırada |
| TS-06 (malzeme listesi boş) | **Bilinçli fark:** ekip motoru boş liste döndürüyor. API filtreye uyan tarifleri kaloriye göre sıralayıp döndürüyor (recommendation-api.md, kural 6) |

2. **Postman koleksiyonu:** `newman run backend/postman/yemek-app.postman_collection.json` ile çalıştırıldı. **31 istek, 32 doğrulama, 0 hata.** (son iki istek: çıkış ve çıkıştan sonra aynı token'la 401) Sunucu logunda `level:"error"` satırı yok.
3. **Ekibin kendi kurduğu veritabanıyla uyum:** Veritabanı ekibin `schema.sql`, `user_preferences.sql`, `meal_records.sql` ve `import_to_mysql.py` dosyalarıyla kuruldu. Ardından `npm run db:setup` ve `db:import --tags-only` çalıştırıldı. Karşılaştırma 7/8 aynı (TS-06 yukarıdaki bilinçli fark), Postman 29/29 geçti.
4. **Performans (yerel):** En ağır öneri isteği (5 malzeme, 3.320 tarif) yaklaşık 0,13 sn, filtreli öneri yaklaşık 0,01 sn sürdü.

## Eksik ve hatalı veri testleri
- Her POST/PUT uç noktası şu durumlarla denendi: boş gövde, eksik zorunlu alan, yanlış tip, aralık dışı sayı, geçersiz enum, bilinmeyen alerjen. Hepsi 400 ve alan bazında `details` döndü.
- Geçersiz id (`abc`, `-1`) 400 döndü. Olmayan kayıt 404 döndü.

## Yetkisiz erişim testleri
- Profil, öğün, favori ve günlük kalori uç noktaları token olmadan 401 döndü (8 uç nokta).
- Sahte imzalı token 401 döndü.
- A kullanıcısının öğününü B silmeye çalıştı: 404 döndü ve kayıt silinmedi. B'nin listesi ve günlük toplamı A'nın verisini içermiyor.
- A'nın profil alerjileri ve favorileri B'de görünmüyor.

## Test listesi
```
ok 1 - kayıt: başarılı kayıt 201, şifre hash olarak saklanır
ok 2 - kayıt: aynı e-posta (büyük/küçük harf farkıyla) 409 döner
ok 3 - kayıt: boş alanlar alan bazında raporlanır
ok 4 - kayıt: gövde hiç yoksa 400
ok 5 - kayıt: geçersiz e-posta ve zayıf şifre reddedilir
ok 6 - kayıt: tip hataları (sayı gönderilen metin alanı) reddedilir
ok 7 - giriş: doğru bilgilerle token döner, /me çalışır
ok 8 - giriş: yanlış şifre ve olmayan kullanıcı aynı mesajı alır
ok 9 - giriş: eksik alan 400
ok 10 - token: eksik, bozuk veya sahte token 401
ok 11 - GET /api/health veritabanı açıkken 200 döner
ok 12 - bilinmeyen adres standart 404 döner
ok 13 - bozuk JSON 400 INVALID_JSON döner
ok 14 - güvenlik başlıkları eklenir, x-powered-by gizlenir
ok 15 - ekip verisi aktarımı: etiketler, malzemeler, besin referansı
ok 16 - profil: yeni kullanıcıda boş tercihler döner
ok 17 - profil: güncelleme, kısmi güncelleme ve hesaplanan ihtiyaç
ok 18 - profil: hatalı ve bilinmeyen alanlar reddedilir
ok 19 - profil/öğün/favori: girişsiz erişim 401
ok 20 - öğün: tariften ekleme porsiyona göre kalori hesaplar
ok 21 - öğün: tarif dışı yiyecek ekleme ve doğrulamalar
ok 22 - öğün: günlük toplam kalori ve kalan hedef
ok 23 - öğün: geçmiş listeleme tarih aralığı ve sayfalama
ok 24 - güvenlik: kullanıcı başkasının öğününü göremez ve silemez
ok 25 - güvenlik: profil yalnızca token sahibine aittir
ok 26 - favori: ekleme, tekrar ekleme, listeleme, çıkarma
ok 27 - tarif listesi: sayfalama ve standart cevap
ok 28 - tarif listesi: arama ve kalori aralığı
ok 29 - tarif listesi: beslenme türü, öğün türü ve kategori filtreleri
ok 30 - tarif kategorileri listelenir
ok 31 - tarif listesi: boş sonuç 200 + boş dizi + bilgi mesajı
ok 32 - tarif listesi: hatalı parametreler 400
ok 33 - tarif listesi: SQL enjeksiyonu denemesi zararsız
ok 34 - tarif detay: malzemeler ve besin değerleri
ok 35 - tarif detay: girişli kullanıcıya isFavorite döner
ok 36 - tarif detay: olmayan 404, geçersiz id 400
ok 37 - öneri: filtresiz istek tüm tarifleri kaloriye göre sıralı döner
ok 38 - öneri: alerji filtresi (Türkçe ad ve kod kabul edilir)
ok 39 - öneri: istenmeyen malzeme ve beslenme türü
ok 40 - öneri: kalori aralığı
ok 41 - öneri: mevcut malzemeye göre eşleşme oranı ve eksik malzemeler
ok 42 - öneri: sonuç yoksa 200 + boş liste + yönlendirici mesaj
ok 43 - öneri: hatalı veri 400
ok 44 - öneri: girişli kullanıcının profil tercihleri otomatik uygulanır
ok 45 - kalori: Mifflin-St Jeor hesap doğruluğu
ok 46 - kalori API: hesaplama ve hatalı veri
ok 47 - kalori API: tarif porsiyon hesabı
```
