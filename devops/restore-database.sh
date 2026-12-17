#!/usr/bin/env bash
# Kullanım: ./restore-database.sh backups/yemek_app_20261217_120000.sql.gz
# DİKKAT: Hedef veritabanındaki tabloların üzerine yazar. Geri dönüş planında kullanılır.
set -euo pipefail
cd "$(dirname "$0")"
[ $# -eq 1 ] || { echo "Kullanım: $0 <yedek.sql.gz>"; exit 1; }
ENV_FILE="${ENV_FILE:-../backend/.env}"
set -a; source "$ENV_FILE"; set +a
read -r -p "$DB_NAME veritabanı '$1' ile geri yüklenecek. Emin misiniz? (evet/hayir) " ans
[ "$ans" = "evet" ] || { echo "İptal edildi"; exit 1; }
gunzip -c "$1" | MYSQL_PWD="$DB_PASSWORD" mysql -h "$DB_HOST" -P "${DB_PORT:-3306}" -u "$DB_USER" "$DB_NAME"
echo "Geri yükleme tamamlandı"
