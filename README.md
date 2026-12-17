# Yemek App — Backend (Backend Developer 1)

Node.js + Express + MySQL. Hızlı başlangıç:
```bash
cd backend
cp .env.example .env    # DB ve JWT ayarları
npm install
npm run db:seed         # ekip şeması + 8 örnek tarif
npm run db:import -- <ekip-veri-repo-klasörü> --replace   # gerçek veri: 3.320 tarif
npm run dev             # http://localhost:3000/api/health
npm test                # 49 test (yemek_app_test veritabanı gerekir)
```
Veritabanı, veri ekibinin şemasıdır (github.com/talhazengin29/Yemek-Tarif-Uygulamasi-Agile-Yazilim). Ayrıntı: [docs/database-final-schema.md](docs/database-final-schema.md).
- Kurulum: [docs/backend-setup.md](docs/backend-setup.md)
- Mimari: [docs/backend-architecture.md](docs/backend-architecture.md)
- API: [docs/api-documentation.md](docs/api-documentation.md)
- Final rapor: [docs/backend-final-report.md](docs/backend-final-report.md)
