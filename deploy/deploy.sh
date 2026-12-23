#!/usr/bin/env bash
# Memasang atau memperbarui web dan CMS. Aman dijalankan berulang.
set -euo pipefail
cd "$(dirname "$0")"

step() { printf '\n== %s\n' "$*"; }
stop() { printf '\n%s\n' "$*" >&2; exit 1; }

if [ ! -f .env ]; then
  (umask 077; cp .env.example .env)
  while grep -q '=.*ACAK' .env; do
    sed -i "0,/\(=.*\)ACAK/s//\1$(openssl rand -hex 32)/" .env
  done
  stop "Berkas .env sudah dibuat. Isi domain, email, SMTP, dan Turnstile di dalamnya, lalu jalankan lagi: bash deploy.sh"
fi
set -a; . ./.env; set +a
[ -n "${ACME_EMAIL:-}" ] || stop "ACME_EMAIL di .env masih kosong."
[ -n "${TURNSTILE_SECRET:-}" ] || stop "TURNSTILE_SECRET di .env masih kosong. Tanpa itu semua formulir ditolak."
case "$WEB_URL" in https://*[!/]) ;; *) stop "WEB_URL harus diawali https:// dan tanpa garis miring di akhir." ;; esac

mkdir -p backups && chmod 700 backups

if [ -n "$(docker compose ps -q db)" ]; then
  step "Backup sebelum pembaruan"
  docker compose run --rm backup now
fi

step "Menyiapkan database dan CMS"
docker compose build cms
docker compose up -d --wait db
# Hanya database yang benar-benar baru yang diisi. Isi yang sudah ada tidak pernah disentuh.
filled=$(docker compose exec -T db psql -U cms -d cms -tAc "select to_regclass('public.articles') is not null")
if [ "$filled" = f ]; then
  step "Mengisi CMS untuk pertama kali"
  if ! docker compose run --rm cms node dist/scripts/seed.js; then
    # Database ini baru saja dibuat dan belum pernah dipakai, jadi aman dikosongkan untuk percobaan berikutnya.
    docker compose exec -T db psql -U cms -d postgres -c 'drop database cms with (force)' -c 'create database cms owner cms'
    stop "Pengisian awal gagal. Perbaiki penyebabnya di atas, lalu jalankan lagi: bash deploy.sh"
  fi
fi
docker compose up -d --wait cms
if [ -n "${COMPOSE_PROFILES:-}" ]; then
  docker compose up -d caddy
  # Memakai Caddyfile terbaru tanpa memutus pengunjung. Dicoba beberapa kali karena Caddy mungkin baru menyala.
  for try in 1 2 3 4 5; do
    docker compose exec -T caddy caddy reload --config /etc/caddy/Caddyfile && break
    [ "$try" -lt 5 ] || stop "Pengaturan Caddy ditolak. Periksa caddy/Caddyfile. Pengaturan lama masih dipakai."
    sleep 2
  done
fi

step "Menunggu https://$CMS_DOMAIN"
ready=
for _ in $(seq 60); do
  if curl -fsS -o /dev/null --max-time 5 "https://$CMS_DOMAIN/_health" 2>/dev/null; then ready=1; break; fi
  sleep 3
done
[ -n "$ready" ] || stop "https://$CMS_DOMAIN belum bisa dibuka. Cek DNS, port 80 dan 443, lalu: docker compose logs caddy"

step "Membuat web dari isi CMS terbaru"
BUILD_ID=$(date +%s) docker compose build web
docker compose up -d --wait web
docker compose up -d --force-recreate backup

step "Menyegarkan isi yang terbit selama proses ini"
bash refresh.sh

docker image prune -f --filter label=com.docker.compose.project=firstudio >/dev/null
step "Selesai: $WEB_URL dan https://$CMS_DOMAIN/admin"
docker compose ps
