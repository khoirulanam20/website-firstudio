#!/usr/bin/env bash
# Berjalan di layanan "backup". Tanpa argumen: setiap hari jam 02.00. Dengan "now": sekali, lalu selesai.
set -euo pipefail
shopt -s nullglob

run() {
  name=$(date +%Y-%m-%d_%H%M%S)
  work=/backups/.proses-$name
  mkdir -p "$work"
  trap 'rm -rf "$work"' EXIT
  pg_dump --format=custom --file="$work/db.dump"
  pg_restore --list "$work/db.dump" >/dev/null
  tar -czf "$work/uploads.tar.gz" -C /uploads .
  # Folder baru muncul hanya kalau semuanya berhasil.
  mv "$work" "/backups/$name"
  echo "Backup selesai: $name ($(du -sh "/backups/$name" | cut -f1))"
  # Backup lama dihapus setelah yang baru jadi, dan hanya yang namanya berupa tanggal.
  find /backups -mindepth 1 -maxdepth 1 -type d -name '20??-??-??_??????' -mtime +13 -exec rm -rf {} +
}

# Dijalankan sebagai proses sendiri: bash mengabaikan "set -e" untuk fungsi yang dipanggil dengan ||,
# sehingga backup yang rusak bisa dianggap berhasil.
attempt() {
  bash /backup.sh now || echo "BACKUP GAGAL $(date)" >&2
}

if [ "${1:-}" = now ]; then
  run
  exit
fi

# Dibuat langsung kalau belum ada backup dalam sehari terakhir.
if [ -z "$(find /backups -mindepth 1 -maxdepth 1 -name '20*' -mmin -1440)" ]; then
  attempt
fi
while true; do
  next=$(date -d 'today 02:00' +%s)
  [ "$next" -gt "$(date +%s)" ] || next=$(date -d 'tomorrow 02:00' +%s)
  sleep $((next - $(date +%s)))
  attempt
done
