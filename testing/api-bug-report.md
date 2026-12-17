# API Hata Raporu (Hafta 6)

Test sırasında bulunan hatalar. Trello'ya kart olarak açılmak üzere her biri ayrı başlık halinde yazıldı (kart başlığı = hata başlığı).

| ID | Başlık | Önem | Durum |
|---|---|---|---|
| BUG-01 | Öğün ekleme ve listeleme 500 veriyor | Kritik | ✅ Düzeltildi |
| BUG-02 | `meal_records` tablosu oluşturulamıyor | Kritik | ✅ Düzeltildi |
| BUG-03 | Öneri cevabında bazı filtre alanları eksik geliyor | Düşük | ✅ Düzeltildi |
| BUG-04 | `npm test` klasör yolunu bulamıyor | Düşük | ✅ Düzeltildi |
| BUG-05 | Ekip verisi aktarımı "Duplicate entry 'eriste'" hatasıyla duruyor | Kritik | ✅ Düzeltildi |
| BUG-06 | Yeniden aktarımda tarif id'leri değişiyor | Yüksek | ✅ Düzeltildi |
| BUG-07 | Favori listesi her zaman boş dönüyor (şema geçişi sonrası) | Yüksek | ✅ Düzeltildi |

### BUG-02 — `meal_records` tablosu oluşturulamıyor
- **Adımlar:** `npm run db:reset`
- **Beklenen:** Tüm tablolar oluşur. **Gerçekleşen:** `You have an error in your SQL syntax ... near 'portion DECIMAL(4,2)'`
- **Neden:** `portion` MariaDB'de ayrılmış kelime.
- **Çözüm:** Sütun adı `portion_size` yapıldı. API alanı yine `portion`. (Ekip şemasına geçişte sütun ekibin `portion_multiplier` adını aldı.)

### BUG-01 — Öğün ekleme ve listeleme 500 veriyor
- **Adımlar:** Girişli kullanıcı `POST /api/meals {recipeId:2, mealType:"ogle"}`
- **Beklenen:** 201. **Gerçekleşen:** 500 `INTERNAL_ERROR` (5 test başarısız).
- **Neden:** SELECT sorgusunda `AS portion` takma adı aynı ayrılmış kelimeye çarpıyordu.
- **Çözüm:** Takma ad `portionSize` yapıldı, modelde `portion` alanına çevriliyor. 44/44 test geçti.

### BUG-03 — Öneri cevabında bazı filtre alanları eksik geliyor
- **Gerçekleşen:** Kullanılmayan filtreler (`dietType`, `minCalories`) `undefined` olduğu için JSON'da hiç görünmüyordu; frontend için şema değişkendi.
- **Çözüm:** Boş filtreler `null` olarak dönüyor.

### BUG-04 — `npm test` klasör yolunu bulamıyor
- **Gerçekleşen:** Node 22'de `node --test tests/` klasörü modül sanıyor.
- **Çözüm:** Glob kullanıldı: `node --test "tests/**/*.test.js"`.

### BUG-05 — Ekip verisi aktarımı "Duplicate entry 'eriste'" hatasıyla duruyor
- **Neden:** `utf8mb4_unicode_ci` karşılaştırmasında "erişte" = "eriste". Benzersiz `ingredient_name` ikincisini reddediyor.
- **Çözüm:** Ekip betiği gibi `INSERT IGNORE` kullanıldı ve var olan kayda bağlandı. Test: `tests/import.test.js`.

### BUG-06 — Yeniden aktarımda tarif id'leri değişiyor
- **Gerçekleşen:** `--replace` sonrası ilk tarif id'si 682 oldu. Postman'deki `/recipes/1` istekleri 404 döndü.
- **Çözüm:** Ekip CSV'sindeki `recipe_id` değeri açıkça yazılıyor. Id'ler sabit ve ekip dosyalarıyla aynı.

### BUG-07 — Favori listesi her zaman boş dönüyor
- **Neden:** Servis eski `id` alanına bakıyordu, yeni şemada alanın adı `recipe_id`.
- **Çözüm:** Düzeltildi. Otomatik test bu hatayı yakaladı.

## Trello
> ⏳ Kartların Trello'da açılması ekip panosuna erişim gerektirir; yukarıdaki tablo doğrudan kopyalanabilir.
