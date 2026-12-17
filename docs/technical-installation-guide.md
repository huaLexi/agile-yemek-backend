# Teknik Kurulum Kılavuzu (Hafta 8)

Geliştirme kurulumu için: [backend-setup.md](backend-setup.md). Bu belge **canlı sunucu** kurulumunu anlatır (Ubuntu 22.04/24.04 varsayıldı).

## 1. Sunucu paketleri
```bash
sudo apt update && sudo apt install -y mysql-server nginx
curl -fsSL https://deb.nodesource.com/setup_22.x | sudo -E bash - && sudo apt install -y nodejs
sudo npm i -g pm2
```

## 2. Veritabanı
```sql
CREATE DATABASE yemek_app CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
CREATE USER 'yemek'@'localhost' IDENTIFIED BY '<güçlü-şifre>';
GRANT SELECT, INSERT, UPDATE, DELETE, CREATE, ALTER, INDEX, REFERENCES, CREATE VIEW, SHOW VIEW ON yemek_app.* TO 'yemek'@'localhost';
```

## 3. Uygulama
```bash
sudo mkdir -p /opt/yemek-app && sudo chown $USER /opt/yemek-app
git clone <repo-adresi> /opt/yemek-app && cd /opt/yemek-app/backend
npm ci --omit=dev
cp .env.example .env && nano .env
#   NODE_ENV=production
#   JWT_SECRET=$(openssl rand -hex 32) çıktısı
#   CORS_ORIGIN=https://<frontend-alan-adı>
npm run db:setup
git clone https://github.com/talhazengin29/Yemek-Tarif-Uygulamasi-Agile-Yazilim /opt/ekip-veri
npm run db:import -- /opt/ekip-veri    # ilk kurulumda gerçek tarifler (3.320)
pm2 start app.js --name yemek-api && pm2 save && pm2 startup
```
> `npm run db:reset` canlıda çalışmaz (koruma var).

## 4. Nginx + HTTPS
```nginx
server {
  server_name api.<alan-adı>;
  location / {
    proxy_pass http://127.0.0.1:3000;
    proxy_set_header Host $host;
    proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
    proxy_set_header X-Forwarded-Proto $scheme;
  }
}
```
```bash
sudo certbot --nginx -d api.<alan-adı>
```
Uygulama `trust proxy` açık çalışır; hız sınırı gerçek istemci IP'sini görür.

## 5. Kontrol
```bash
curl https://api.<alan-adı>/api/health
pm2 logs yemek-api --lines 50
```

## 6. Güncelleme
```bash
cd /opt/yemek-app && ../devops/backup-database.sh   # önce yedek
git pull && cd backend && npm ci --omit=dev && npm run db:setup && pm2 reload yemek-api
```
