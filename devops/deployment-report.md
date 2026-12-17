# Canlıya Alma Raporu (Hafta 8)

> ⏳ **Durum: Hazır, henüz canlıya alınmadı.** Canlı sunucu ve alan adı bilgisi geldiğinde aşağıdaki tablo doldurulacak.

| Alan | Değer |
|---|---|
| Tarih | |
| Sunucu / barındırma | |
| API adresi | |
| Sürüm (git commit) | |
| Node / MySQL sürümü | |
| Yapan | |

## Adımlar
| # | Adım | Durum |
|---|---|---|
| 1 | Canlı DB yedeği (`backup-database.sh`) | ☐ |
| 2 | Kurulum ([technical-installation-guide.md](../docs/technical-installation-guide.md)) | ☐ |
| 3 | `npm run db:setup` | ☐ |
| 4 | `GET /api/health` → database: up | ☐ |
| 5 | [production-api-checklist.md](../docs/production-api-checklist.md) 14 madde | ☐ |
| 6 | İlk 1 saat log kontrolü (`pm2 logs`) | ☐ |

## Geri dönüş planı
Kritik hata durumunda (health 503, 5xx oranı yüksek, giriş çalışmıyor):
1. `pm2 stop yemek-api`
2. Önceki sürüme dön: `git checkout <önceki-commit> && npm ci --omit=dev`
3. Şema değiştiyse: `devops/restore-database.sh backups/<son-yedek>.sql.gz`
4. `pm2 start yemek-api` → `curl /api/health`
5. Ekibe bildir, hatayı api-bug-report.md'ye ekle

**Yerel doğrulama (17.12.2026):** Yedek alma ve ayrı veritabanına geri yükleme denendi, satır sayıları kaynakla aynı (bkz. database-backup-report.md).
