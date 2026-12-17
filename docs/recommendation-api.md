# Tarif Öneri API'si (Hafta 4)

`POST /api/recommendations`. Giriş isteğe bağlıdır.

Bu servis, ekibin Python öneri motorunun (`scripts/recommender.py` v2) kurallarını Node.js ve MySQL ile uygular. Ekibin 8 test senaryosunun 7'sinde sonuç listesi **birebir aynı sırada** çıktı. Tek fark bilerek yapıldı (aşağıda 6. kural). Ayrıntı: `testing/backend-test-results.md`.

## İstek (tüm alanlar isteğe bağlı)
```json
{
  "availableIngredients": ["yumurta", "domates", "kuru soğan", "tere yağı", "tuz"],
  "dietType": "vejetaryen",
  "allergies": ["süt", "gluten"],
  "excludedIngredients": ["mantar"],
  "minCalories": 150, "maxCalories": 500,
  "category": "kahvaltı", "mealType": "kahvalti", "difficulty": "kolay",
  "cookingMethod": "tava", "maxPrepTime": 20, "maxCookTime": 30,
  "minMatch": 1, "excludeRecipeIds": [12, 40], "limit": 10
}
```
| Alan | Ekip motorundaki karşılığı | Kural |
|---|---|---|
| availableIngredients | user_ingredients | En fazla 50. Eş anlamlılar düzeltilir ("kuru soğan" → "soğan") |
| dietType | diet_type | `hepsi, etli, vejetaryen, vegan, pesketaryen` |
| allergies | excluded_allergens | Kod veya Türkçe ad: "süt" → `sut`, "balık" → `deniz_urunu`, "fıstık" → `kuruyemis`. Bilinmeyen değer 400 döner |
| excludedIngredients | disliked_ingredients | Adında geçen malzeme elenir ("biber" yazınca "sivri biber" de elenir) |
| minCalories / maxCalories | min/max_calories | Porsiyon başı |
| category, mealType, difficulty, cookingMethod, maxPrepTime, maxCookTime | aynı adlar | |
| minMatch | min_match | En az kaç malzeme eşleşmeli (varsayılan 1) |
| excludeRecipeIds | exclude_recipe_names | Daha önce gösterilen tarifleri hariç tutmak için |
| limit | top_k | 1-50, varsayılan 10 |

## Kurallar
1. **Profil:** Kullanıcı giriş yapmışsa profildeki alerjiler ve sevilmeyen malzemeler istekle **birleştirilir**. `dietType` istekte yoksa profilden alınır.
2. **Beslenme türü (ekip kuralı):** `vegan` seçilirse sadece vegan tarifler gelir. `vejetaryen` seçilirse vegan ve vejetaryen tarifler gelir. `pesketaryen` ve `etli` sadece kendi sınıflarını getirir. `hepsi` filtre uygulamaz.
3. **Alerjen:** `recipes.allergens` sütununda bulunan alerjen varsa tarif elenir. Bu sütun ekip etiketlerinden gelir.
4. **Kalori:** İstekte kalori aralığı yoksa ve kullanıcı giriş yapmışsa, üst sınır günlük hedefin %40'ı olur. *(Varsayım: bir öğün günlük hedefin en fazla %40'ı olmalı.)*
5. **Sıralama (ekip kuralı):** Önce eşleşen malzeme sayısı, sonra eşleşme yüzdesi, sonra nadir malzeme puanı (`idfScore`) yüksek olan gelir.
6. **Malzeme verilmezse:** Ekip motoru boş liste döndürür. Bizim API ise filtrelere uyan tarifleri düşük kaloriden yükseğe sıralayıp döndürür. Böylece "bana vegan kahvaltı öner" gibi malzemesiz istekler de çalışır.

## Cevap — 200
```json
{
  "success": true,
  "message": "Size uygun tarifler bulundu",
  "data": {
    "filtersApplied": { "dietType": null, "allergies": [], "availableIngredients": ["yumurta","domates","soğan","tereyağı","tuz"], "maxCalories": null, "calorieSource": null, "usedProfile": false, "...": "..." },
    "total": 2933,
    "recipes": [
      { "id": 1845, "title": "Yumurtalı Börülce Kavurması", "category": "ana yemek", "difficulty": "orta", "calories": 254,
        "prepTimeMinutes": 15, "cookTimeMinutes": 25, "dietType": "vejetaryen", "mealType": "ogle_aksam", "allergens": ["sut","yumurta"],
        "matchedCount": 5, "totalIngredients": 7, "matchPercent": 71.4, "idfScore": 11.22,
        "matchedIngredients": ["domates","soğan","tereyağı","tuz","yumurta"], "missingIngredients": ["taze börülce","zeytinyağı"] }
    ]
  }
}
```
Eşleşme alanları (`matchedCount` vb.) sadece `availableIngredients` gönderildiğinde gelir. Sonuç yoksa 200, `recipes: []` ve "filtreleri gevşetmeyi deneyin" mesajı döner.

## Frontend için notlar
- Giriş yapmış kullanıcı için boş `{}` göndermek yeterlidir, profil otomatik uygulanır.
- `missingIngredients` "alışveriş listesi" olarak gösterilebilir.
- "Başka öner" butonu için gösterilen id'leri `excludeRecipeIds` ile geri gönderin.
