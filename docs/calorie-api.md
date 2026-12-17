# Kalori API'si (Hafta 4-5)

## 1. Günlük ihtiyaç hesaplama — `POST /api/calories/calculate`
```json
{ "weightKg": 70, "heightCm": 175, "age": 30, "gender": "erkek", "activityLevel": "orta", "goal": "koru" }
```
| Alan | Kural |
|---|---|
| weightKg | Zorunlu, 25-350 |
| heightCm | Zorunlu, 100-250 |
| age | Zorunlu, tam sayı 13-120 |
| gender | Zorunlu, `kadin` / `erkek` |
| activityLevel | `sedanter` 1.2, `hafif` 1.375, `orta` 1.55, `yuksek` 1.725, `cok_yuksek` 1.9 (varsayılan sedanter) |
| goal | `kilo_ver` −500, `koru` 0, `kilo_al` +300 (varsayılan koru) |

Formül: **Mifflin-St Jeor** BMR → × aktivite katsayısı = TDEE → + hedef ayarı. Güvenlik alt sınırı: kadın 1200, erkek 1500 kcal.
```json
{ "success": true, "data": { "bmr": 1649, "tdee": 2556, "dailyTarget": 2556, "activityLevel": "orta", "goal": "koru" } }
```

## 2. Tarif porsiyon kalorisi — `GET /api/calories/recipes/:id?portion=1.5`
`portion` 0,1-10, varsayılan 1. Değerler `recipes.calories_per_serving` ve makro sütunlarından hesaplanır.
```json
{ "data": { "recipeId": 1, "title": "Sodalı Köfte", "portion": 1.5, "caloriesPerServing": 352, "totalCalories": 528, "proteinG": 33.9, "carbsG": 12, "fatG": 38.4 } }
```

## 3. Günlük toplam — `GET /api/calories/daily?date=2026-12-17` (giriş gerekli)
`date` verilmezse bugün (Europe/Istanbul) kullanılır.
```json
{
  "data": {
    "date": "2026-12-17", "totalCalories": 600, "totalProteinG": 52, "totalCarbsG": 19, "totalFatG": 33,
    "byMealType": { "kahvalti": 260, "ogle": 0, "aksam": 340, "ara_ogun": 0 },
    "dailyGoal": 2000, "goalSource": "profil", "remainingCalories": 1400,
    "meals": [ { "id": 1, "recipeId": 1, "name": "Menemen", "mealType": "kahvalti", "portion": 1, "calories": 260, "proteinG": 14, "carbsG": 9, "fatG": 18, "mealDate": "2026-12-17" } ]
  }
}
```
`dailyGoal` şu sırayla belirlenir:
1. Profildeki `dailyCalorieGoal` (`goalSource: "profil"`)
2. Yoksa profildeki boy, kilo, yaş ve cinsiyetten hesaplanır (`"hesaplanan"`)
3. O da yoksa 2000 kullanılır (`"varsayilan"`). Bu değer ekibin `v_daily_calorie_summary` view'ı ile aynıdır.

Not: Ekip şemasında `daily_calorie_goal` sütununun varsayılanı 2000'dir. Profil satırı olan bir kullanıcıda hedefi kendisi silmedikçe 1. kural geçerli olur.

> Not: Bu değerler genel bilgilendirme amaçlıdır, tıbbi öneri değildir. Arayüzde bu uyarının gösterilmesi önerilir.
