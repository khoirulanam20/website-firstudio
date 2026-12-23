#!/usr/bin/env bash
# Memulihkan CMS dari backup.
#   bash restore.sh backups/2026-01-31_020000 --coba   memeriksa backup di database percobaan, tanpa mengubah apa pun
#   bash restore.sh backups/2026-01-31_020000          mengganti isi CMS yang sekarang
set -euo pipefail
cd "$(dirname "$0")"

from=${1:-}
[ -f "$from/db.dump" ] && [ -f "$from/uploads.tar.gz" ] || {
  echo "Pakai: bash restore.sh backups/<tanggal> [--coba]" >&2
  ls backups >&2
  exit 1
}
sql() { docker compose exec -T db psql -U cms -v ON_ERROR_STOP=1 -tA "$@"; }
load() {
  sql -d postgres -c "drop database if exists \"$1\" with (force)" -c "create database \"$1\" owner cms" >/dev/null
  docker compose exec -T db pg_restore -U cms -d "$1" --no-owner --exit-on-error <"$from/db.dump"
}
count() {
  sql -d "$1" -c "select 'artikel ' || count(distinct document_id) from articles
    union all select 'proyek ' || count(distinct document_id) from projects
    union all select 'pesan masuk ' || count(*) from contact_messages
    union all select 'gambar ' || count(*) from files"
}

if [ "${2:-}" = --coba ]; then
  load percobaan
  echo "Isi backup:"; count percobaan
  echo "Isi CMS sekarang:"; count cms
  echo "Berkas gambar di backup: $(tar -tzf "$from/uploads.tar.gz" | grep -vc '/$')"
  sql -d postgres -c 'drop database percobaan with (force)' >/dev/null
  echo "Backup bisa dipulihkan."
  exit
fi

echo "Isi CMS sekarang akan DIGANTI dengan backup $from."
read -r -p 'Ketik "pulihkan" untuk melanjutkan: ' answer
[ "$answer" = pulihkan ] || { echo "Dibatalkan."; exit 1; }

echo "Menyimpan isi sekarang lebih dulu..."
docker compose run --rm backup now
docker compose stop cms
load cms
docker compose run --rm -T --no-deps --user root --entrypoint sh cms -c \
  'find public/uploads -mindepth 1 -delete && tar -xzf - -C public/uploads && chown -R node:node public/uploads' \
  <"$from/uploads.tar.gz"
docker compose up -d --wait cms
bash refresh.sh
echo "Selesai. Isi CMS sudah dipulihkan:"; count cms
