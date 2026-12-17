# Veritabanı Yedekleme Raporu (Hafta 7)

## Araçlar
- `devops/backup-database.sh` — `mysqldump --single-transaction` ile tutarlı yedek, gzip, `gzip -t` ile bütünlük kontrolü, 14 günden eski yedekleri siler. Şifre `MYSQL_PWD` ile verilir (süreç listesinde görünmez).
- `devops/restore-database.sh` — onay sorarak geri yükler (geri dönüş planında kullanılır).

## Yerel deneme — 17.12.2026
| Adım | Sonuç |
|---|---|
| `./backup-database.sh` | ✅ `yemek_app_20261217_131849.sql.gz` (4 KB) |
| Yedekteki `CREATE TABLE` sayısı | ✅ 5 / 5 |
| Ayrı bir veritabanına geri yükleme | ✅ recipes: 8 satır, users: 1 satır (kaynakla aynı) |

## Canlı ortam için
- [ ] Canlı `.env` ile `./backup-database.sh` çalıştır, dosyayı sunucu dışına kopyala
- [ ] Günlük zamanlama: `0 3 * * * /opt/yemek-app/devops/backup-database.sh >> /var/log/yemek-backup.log 2>&1`
- [ ] Ayda bir geri yükleme denemesi
> ⏳ Canlı sunucu henüz yok; canlı yedek alındığında bu bölüm doldurulacak.
