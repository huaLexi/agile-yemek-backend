# Tarif API'si (Hafta 3, Hafta 7'de son hali)

Veri ekip veritabanından gelir (`recipes`, `recipe_ingredients`, `ingredients`). Gerçek veride 3.320 tarif vardır. Tarif `id` değerleri ekibin `recipes-final.csv` dosyasındaki `recipe_id` ile aynıdır.

## Tarif listeleme — `GET /api/recipes`
| Parametre | Açıklama |
|---|---|
| search | Tarif adında arama (en fazla 100 karakter) |
| category | `ana yemek, tatlı, salata, çorba, kahvaltı, atıştırmalık, içecek, turşu` (liste: `/api/recipes/categories`) |
| dietType | `hepsi, etli, vejetaryen, vegan, pesketaryen`. `vejetaryen` seçilince vegan tarifler de gelir |
| mealType | `kahvalti, ogle_aksam, ara_ogun` |
| difficulty | `kolay, orta, zor` |
| minCalories, maxCalories | Porsiyon başı kalori aralığı |
| page / limit | Varsayılan 1 / 20, limit en fazla 50 |

```json
{
  "success": true,
  "message": "Tarifler listelendi",
  "data": [
    { "id": 1, "title": "Sodalı Köfte", "category": "ana yemek", "difficulty": "kolay", "cookingMethod": "fırın",
      "prepTimeMinutes": 15, "cookTimeMinutes": 20, "servings": "4 Kişilik", "calories": 352, "totalCalories": 1409,
      "dietType": "etli", "mealType": "ogle_aksam", "allergens": ["gluten"] }
  ],
  "meta": { "page": 1, "limit": 20, "total": 3320, "totalPages": 166 }
}
```
`calories` porsiyon başıdır, `totalCalories` tarifin tamamıdır.

**Boş sonuç:** 200 döner, `data: []` ve `message: "Aramanıza uygun tarif bulunamadı"`. Bu bir hata değildir. Frontend boş durum ekranını `data.length === 0` ile göstermelidir.

## Kategoriler — `GET /api/recipes/categories`
`[{ "category": "ana yemek", "count": 1256 }, ...]`

## Tarif detay — `GET /api/recipes/:id`
Giriş yapılmışsa cevaba `isFavorite` eklenir.
```json
{
  "data": {
    "id": 1, "title": "Sodalı Köfte", "category": "ana yemek", "difficulty": "kolay", "cookingMethod": "fırın",
    "prepTimeMinutes": 15, "cookTimeMinutes": 20, "servings": "4 Kişilik", "calories": 352, "totalCalories": 1409,
    "dietType": "etli", "mealType": "ogle_aksam", "allergens": ["gluten"],
    "instructions": "1. Derin bir kap içine 1 adet büyük boy ...\n2. ...",
    "nutrition": { "calories": 352, "proteinG": 22.6, "carbsG": 8, "fatG": 25.6 },
    "ingredients": [ { "name": "kıyma", "category": "Temel Gıda", "amount": "500 gr", "estimatedGrams": 500, "calories": 1250 } ],
    "isFavorite": false
  }
}
```
| Durum | Kod |
|---|---|
| id sayı değil veya negatif | 400 `VALIDATION_ERROR` |
| Tarif yok | 404 `NOT_FOUND` |

## Alerjen kodları
Ekibin `allergen-list.csv` dosyasıyla aynı: `gluten, sut, yumurta, kuruyemis, susam, deniz_urunu, soya, hardal`.
