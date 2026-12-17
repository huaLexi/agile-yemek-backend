# Öğün Takibi API'si (Hafta 5)

Tüm uç noktalar giriş gerektirir. Her sorgu token'daki kullanıcıyla sınırlıdır.

## Öğün ekleme — `POST /api/meals`
Tariften:
```json
{ "recipeId": 2, "mealType": "ogle", "portion": 1.5, "mealDate": "2026-12-17" }
```
Tarif dışı yiyecek:
```json
{ "customName": "Elma", "calories": 95, "proteinG": 0.5, "carbsG": 25, "fatG": 0.3, "mealType": "ara_ogun" }
```
| Alan | Kural |
|---|---|
| mealType | Zorunlu: `kahvalti, ogle, aksam, ara_ogun` (ekip ENUM'u) |
| recipeId | Tarif varsa kalori ve makrolar = tarifin porsiyon değeri × porsiyon |
| customName + calories | recipeId yoksa ikisi de zorunlu (porsiyon başı). proteinG, carbsG, fatG isteğe bağlı |
| portion | 0,1-10, varsayılan 1 |
| mealDate | YYYY-AA-GG, varsayılan bugün; yarından ileri tarih kabul edilmez |

Cevap 201:
```json
{ "data": { "id": 7, "recipeId": 2, "name": "Mercimek Çorbası", "mealType": "ogle", "portion": 1.5, "calories": 315, "proteinG": 16.5, "carbsG": 45, "fatG": 7.5, "mealDate": "2026-12-17", "createdAt": "..." } }
```
Kalori ve makrolar kayıt anında hesaplanıp saklanır. Tarif sonradan değişse de geçmiş kayıt değişmez.

## Öğün silme — `DELETE /api/meals/:id`
200 `"Öğün silindi"`. Kayıt yoksa **veya başka kullanıcıya aitse** 404.

## Geçmiş öğünler — `GET /api/meals?from=2026-12-01&to=2026-12-17&page=1&limit=50`
Varsayılan: son 30 gün. En fazla 366 günlük aralık, `limit` en fazla 100. Sıralama: önce tarih (yeniden eskiye), sonra öğün sırası (kahvaltı, öğle, ara öğün, akşam).
```json
{ "data": [ ... ], "meta": { "from": "2026-11-18", "to": "2026-12-17", "page": 1, "limit": 50, "total": 3, "totalPages": 1 } }
```

## Günlük toplam
`GET /api/calories/daily` — bkz. [calorie-api.md](calorie-api.md).

## Veritabanı
`meal_records` tablosu ekip şemasıyla aynıdır (`database/meal-records.sql`). API alanlarının sütun karşılıkları: `portion` → `portion_multiplier`, `calories` → `calories_kcal`, `mealDate` → `consumed_date`, `customName` → `custom_meal_name`. Tarif silinirse kayıt kalır ve `recipe_id` NULL olur. Kullanıcı silinirse kayıtları da silinir.
