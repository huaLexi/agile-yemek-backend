#!/usr/bin/env bash
# Kullanım: ./backup-database.sh   (backend/.env değerlerini okur)
# Çıktı: backups/yemek_app_YYYYMMDD_HHMMSS.sql.gz ; 14 günden eski yedekler silinir.
set -euo pipefail
cd "$(dirname "$0")"
ENV_FILE="${ENV_FILE:-../backend/.env}"
set -a; source "$ENV_FILE"; set +a

BACKUP_DIR="${BACKUP_DIR:-./backups}"
mkdir -p "$BACKUP_DIR"
FILE="$BACKUP_DIR/${DB_NAME}_$(date +%Y%m%d_%H%M%S).sql.gz"

# Şifre komut satırında görünmesin diye MYSQL_PWD
MYSQL_PWD="$DB_PASSWORD" mysqldump -h "$DB_HOST" -P "${DB_PORT:-3306}" -u "$DB_USER" \
  --single-transaction --routines --triggers --default-character-set=utf8mb4 "$DB_NAME" | gzip > "$FILE"

gzip -t "$FILE"
echo "Yedek alındı: $FILE ($(du -h "$FILE" | cut -f1))"
find "$BACKUP_DIR" -name "${DB_NAME}_*.sql.gz" -mtime +14 -delete
