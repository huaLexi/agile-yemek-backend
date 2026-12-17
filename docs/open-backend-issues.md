# Açık Backend Konuları (Hafta 7, ekip şemasına geçişten sonra güncellendi)

| # | Konu | Önem | Sahip | Not |
|---|---|---|---|---|
| 1 | `diet_type`, `meal_type` ve `allergens` sütunları ekip `schema.sql` dosyasında ve `import_to_mysql.py` betiğinde yok | Yüksek | Veri ekibi | Şimdilik backend ekliyor (`backend-additions.sql`, `db:import --tags-only`). Ekip eklerse bu adım kalkar |
| 2 | Tüm malzemelerin kategorisi "Temel Gıda" | Düşük | Veri ekibi | Ekip README'si 8 kategoriden söz ediyor, ama `ingredients-final.csv` dosyasında tek kategori var |
| 3 | Pesketaryen kullanıcı sadece 33 pesketaryen tarif görüyor | Orta | Veri ekibi + Backend | Ekip kuralı bu. Pesketaryen kullanıcıya vegan ve vejetaryen tarifler de gösterilebilir. Karar gerekiyor |
| 4 | Öneride öğün başına kalori payı %40 varsayımı | Düşük | Veri ekibi | `MEAL_SHARE_OF_DAILY_GOAL` sabiti |
| 5 | Bazı "tarifler" aslında ipucu ("Taze Bamya Nasıl Ayıklanır", 8 kcal) | Düşük | Veri ekibi | Düşük kalorili aramalarda üstte çıkıyor. Ayrı bir kategori olabilir |
| 6 | Yenileme token'ı yok (çıkışta token iptali 17.12.2026'da eklendi) | Düşük | Backend 1 | security-checklist.md |
| 7 | Hız sınırı bellek içinde tutuluyor (tek sunucu için) | Düşük | DevOps | Çok sunuculu kurulumda Redis gerekir |
| 8 | Öğün güncelleme (PUT) uç noktası yok | Düşük | Backend 2 | Şimdilik silip yeniden eklenir |
| 9 | Canlı ortam testi ve canlı yedek | Yüksek | Backend 1 + DevOps | Canlı sunucu bilgisi bekleniyor |
| 10 | Testler MariaDB 10.11'de koştu, MySQL 8'de tekrar çalıştırılmalı | Orta | Backend 1 | `npm test` |
