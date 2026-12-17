# Profil API'si (Hafta 5)

Tüm uç noktalar `Authorization: Bearer <token>` gerektirir. Kullanıcı yalnızca **kendi** profilini görür ve değiştirir; URL'de kullanıcı id'si yoktur, kimlik token'dan alınır.

## Görüntüleme — `GET /api/profile`
```json
{
  "data": {
    "user": { "id": 1, "username": "ayse.yilmaz", "email": "ayse@ornek.com", "createdAt": "..." },
    "preferences": {
      "dietType": "vejetaryen", "allergies": ["sut"], "dislikedIngredients": ["patlıcan"],
      "dailyCalorieGoal": null, "heightCm": 165, "weightKg": 60, "age": 25, "gender": "kadin", "activityLevel": "hafif",
      "updatedAt": "...",
      "calculatedNeeds": { "bmr": 1345, "tdee": 1849, "dailyTarget": 1849, "activityLevel": "hafif", "goal": "koru" }
    }
  }
}
```
Hiç profil kaydedilmemişse `dietType: "hepsi"` döner. Diğer alanlar `null` veya `[]` olur ve `calculatedNeeds: null` döner (404 değil).

## Güncelleme — `PUT /api/profile` veya `PATCH /api/profile`
İkisi de **kısmi** günceller: gönderilmeyen alanlar korunur, `null` gönderilen alan temizlenir.

| Alan | Kural |
|---|---|
| dietType | `hepsi, etli, vejetaryen, vegan, pesketaryen` (null → hepsi). Glutensiz beslenme için `allergies: ["gluten"]` kullanılır |
| allergies | En fazla 20. Alerjen koduna çevrilip saklanır: "süt" → `sut`, "fıstık" → `kuruyemis`. Bilinmeyen değer 400 döner. Kodlar: `gluten, sut, yumurta, kuruyemis, susam, deniz_urunu, soya, hardal` |
| dislikedIngredients | En fazla 30. Küçük harfe ve ekip malzeme adına çevrilir ("kuru soğan" → "soğan"). Öğe içinde virgül olamaz |
| dailyCalorieGoal | 800-6000 |
| heightCm | 100-250 (ondalık olabilir) |
| weightKg | 25-350 |
| age | 13-120 |
| gender | `kadin`, `erkek` |
| activityLevel | `sedanter, hafif, orta, yuksek, cok_yuksek` |

Bilinmeyen alan (ör. `email`) veya boş gövde → 400. Cevap, güncel profil (GET ile aynı biçim).

## Veritabanı
`user_preferences` tablosu ekip şemasıyla aynıdır (`database/user-preferences.sql`). Alerjiler ve sevilmeyen malzemeler ekip biçiminde, virgülle ayrılmış metin olarak saklanır. Kalori ihtiyacı hesabı için gereken `gender` ve `activity_level` sütunlarını backend ekler (`database/backend-additions.sql`).
