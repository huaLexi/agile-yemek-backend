# Canlı Ortam API Kontrol Listesi (Hafta 8)

Canlıya alındıktan hemen sonra sırayla çalıştırılır. `API=https://api.<alan-adı>/api`

| # | Kontrol | Komut / İstek | Beklenen | Sonuç |
|---|---|---|---|---|
| 1 | Sağlık + MySQL | `curl $API/health` | 200, `database: "up"` | ☐ |
| 2 | HTTPS zorunlu | `curl -I http://api.<alan-adı>` | 301 → https | ☐ |
| 3 | Tarif listesi | `GET $API/recipes?limit=5` | 200, `data` dolu | ☐ |
| 4 | Tarif detay | `GET $API/recipes/1` | 200 | ☐ |
| 5 | Kayıt (test hesabı) | `POST $API/auth/register` | 201 | ☐ |
| 6 | Giriş | `POST $API/auth/login` | 200 + token | ☐ |
| 7 | Token'sız profil | `GET $API/profile` | 401 | ☐ |
| 8 | Profil güncelle | `PUT $API/profile` | 200 | ☐ |
| 9 | Öneri | `POST $API/recommendations` | 200 | ☐ |
| 10 | Öğün ekle / günlük toplam / sil | `POST /meals`, `GET /calories/daily`, `DELETE /meals/:id` | 201 / 200 / 200 | ☐ |
| 11 | Favori ekle/çıkar | `POST/DELETE /favorites/1` | 201 / 200 | ☐ |
| 12 | CORS | Frontend alan adından istek | Başarılı; başka alan adından engelli | ☐ |
| 13 | Loglar | `pm2 logs yemek-api` | `level:"error"` satırı yok | ☐ |
| 14 | Test hesabını sil | `DELETE FROM users WHERE email='...'` | | ☐ |

Postman: koleksiyondaki `baseUrl` değişkenini canlı adrese çevirip "Run collection" ile 3-11 arası tek seferde çalıştırılabilir.
