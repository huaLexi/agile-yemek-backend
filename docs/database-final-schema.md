# Veritabanı Son Şeması (Hafta 7, ekip şemasına göre güncellendi)

Backend, veri ekibinin şemasını kullanır (github.com/talhazengin29/Yemek-Tarif-Uygulamasi-Agile-Yazilim: `schema.sql`, `database/user_preferences.sql`, `database/meal_records.sql`). `database/` klasöründeki dosyalarda tablolar ve sütunlar ekiple birebir aynıdır. Tek farklar:
- `CREATE DATABASE` ve `USE` satırları kaldırıldı. Veritabanı adı `.env` içindeki `DB_NAME` ile seçilir.
- Karakter seti açıkça `utf8mb4_unicode_ci` olarak yazıldı.

Kurulum: `npm run db:setup`. Gerçek veri için: `npm run db:import -- <ekip-repo-klasörü>`.

```
users 1──0..1 user_preferences
  │1
  ├──* meal_records *──0..1 recipes 1──* recipe_ingredients *──1 ingredients 1──0..1 ingredient_nutrition
  └──* user_favorites *──1 recipes
view: v_daily_calorie_summary (meal_records + user_preferences)
```

| Tablo | Dosya | Not |
|---|---|---|
| users | create-users-table.sql | `username` ve `email` UNIQUE |
| recipes | create-recipes-table.sql | Kalori porsiyon başına (`calories_per_serving`) ve toplam olarak (`total_calories`) |
| ingredients | create-recipes-table.sql | `ingredient_name` UNIQUE (utf8mb4_unicode_ci: "erişte" = "eriste") |
| ingredient_nutrition | create-recipes-table.sql | 100 g başına değerler, 178 malzeme |
| recipe_ingredients | create-recipes-table.sql | `unit_amount` ("500 gr"), `estimated_grams`, `calories_kcal` |
| user_favorites | favorites.sql | UNIQUE (user_id, recipe_id) |
| user_preferences | user-preferences.sql | Alerjiler ve sevilmeyen malzemeler virgülle ayrılmış metin. `daily_calorie_goal` varsayılanı 2000 |
| meal_records | meal-records.sql | `portion_multiplier`, makrolar, `consumed_date` |
| v_daily_calorie_summary | meal-records.sql | Günlük toplamlar (ekip view'ı) |

## Backend'in eklediği alanlar — `backend-additions.sql`
| Tablo | Sütun / indeks | Neden |
|---|---|---|
| recipes | `diet_type` VARCHAR(20) | Ekip etiketi (`recipes-final.csv`): etli, vejetaryen, vegan, pesketaryen |
| recipes | `meal_type` VARCHAR(20) | kahvalti, ogle_aksam, ara_ogun |
| recipes | `allergens` VARCHAR(255) | Virgülle ayrılmış, boşluksuz kodlar (`gluten,sut`). Alerjen yoksa boş. `FIND_IN_SET` ile filtrelenir |
| recipes | idx diet_type, calories_per_serving, recipe_name | Liste ve öneri sorguları |
| recipe_ingredients | idx (recipe_id, ingredient_id) | Malzeme eşleştirme |
| user_preferences | `gender`, `activity_level` | BMR/TDEE hesabı |
| revoked_tokens (yeni tablo) | `jti` PK, `user_id` FK → users (CASCADE), `expires_at` (indeksli), `revoked_at` | Çıkış yapılan JWT'ler. Süresi dolan kayıtlar çıkışta silinir |

Bu ifadeler tekrar çalıştırılabilir: sütun zaten varsa atlanır. Veri ekibi bu sütunları kendi `schema.sql` dosyasına ve import betiğine eklerse backend değişmeden çalışır.

## Gerçek veri aktarımı (17.12.2026, yerel)
`npm run db:import`: 3.320 tarif, 29.816 tarif-malzeme satırı, 1.219 malzeme, 178 besin referansı. Etiketi bulunmayan tarif yok. Süre yaklaşık 2 saniye.
- Diyet dağılımı: vejetaryen 1935, etli 762, vegan 590, pesketaryen 33. Bu, ekip README'si ile aynı.
- Süt içeren tarif 2246, alerjensiz tarif 572.
- Malzeme sayısı ekipte 1.223, bizde 1.219. Fark, veritabanının aynı kabul ettiği 4 yazım çiftinden geliyor ("erişte" / "eriste" gibi). Ekibin Python import betiğinde de aynı birleşme olur.
- Tarif id'leri ekip CSV'sindeki `recipe_id` ile aynıdır. Yeniden aktarımda değişmez.
