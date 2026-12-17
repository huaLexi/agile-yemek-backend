# Yayın Öncesi Backend Kontrol Listesi (Hafta 7)

| # | Madde | Durum | Not |
|---|---|---|---|
| 1 | Tarif detay API'si son hali (`nutrition`, `isFavorite`, 404/400) | ✅ | recipe-api.md |
| 2 | Favori API'si (ekle/çıkar/listele, tekrar eklemeye dayanıklı) | ✅ | api-documentation.md |
| 3 | Öneri sonuçları gerçek veriyle test edildi | ✅ | 3.320 ekip tarifiyle ekip Python motoruyla karşılaştırıldı: 8 senaryonun 7'si birebir aynı (8. bilinçli fark). Profil birleştirme testi otomatik testlerde var |
| 4 | Veritabanı sorguları kontrol edildi | ✅ | Tüm sorgular parametreli. `meal_records(user_id, consumed_date)`, `recipes(diet_type, calories_per_serving, recipe_name)` ve `recipe_ingredients(recipe_id, ingredient_id)` indeksli. Gerçek veride en ağır öneri sorgusu yaklaşık 0,13 sn sürüyor. N+1 sorgu yok |
| 5 | Gereksiz veya tekrarlanan veri temizliği | ✅ | `users.email`/`username` UNIQUE, `user_favorites` UNIQUE (user_id, recipe_id), profil listelerindeki tekrarlar temizleniyor. Kontrol sorguları aşağıda |
| 6 | Canlı ortam bağlantı testi | ⏳ | Canlı sunucu bilgisi gelince `GET /api/health` ile yapılacak |
| 7 | Veritabanı yedeği | ✅ yerel | devops/database-backup-report.md |
| 8 | Yayın öncesi hata listesi kapatıldı | ✅ | api-bug-report.md: 7/7 kapalı. Açık maddeler: open-backend-issues.md |
| 9 | `npm test` 49/49, Postman 31/31, `npm audit` 0 açık | ✅ | |
| 10 | `.env` canlı değerleri (JWT_SECRET ≥32, CORS_ORIGIN = frontend adresi) | ⏳ | Canlı ortamda |

## Tekrarlanan veri kontrol sorguları
```sql
-- Aynı başlıklı tarifler
SELECT recipe_name, COUNT(*) c FROM recipes GROUP BY recipe_name HAVING c > 1;
-- Silinmiş tarife bağlı, adı da olmayan öğün kayıtları
SELECT record_id FROM meal_records WHERE recipe_id IS NULL AND custom_meal_name IS NULL;
-- Hiç malzemesi olmayan tarifler
SELECT r.recipe_id FROM recipes r LEFT JOIN recipe_ingredients ri ON ri.recipe_id = r.recipe_id WHERE ri.id IS NULL;
-- Etiketsiz tarifler (db:import --tags-only çalıştırılmamış)
SELECT COUNT(*) FROM recipes WHERE diet_type IS NULL;
```
Gerçek ekip verisinde (3.320 tarif) dört sorgu da boş veya 0 döndü.
