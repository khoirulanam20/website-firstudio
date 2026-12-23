#!/usr/bin/env bash
# Meminta web membuat ulang semua halaman dari isi CMS terbaru.
set -euo pipefail
cd "$(dirname "$0")"
docker compose exec -T web node -e "
fetch('http://127.0.0.1:3000/api/revalidate', {
  method: 'POST',
  headers: { Authorization: 'Bearer ' + process.env.REVALIDATE_SECRET },
  body: JSON.stringify({ event: 'media.update' }),
}).then((r) => { if (!r.ok) throw new Error('status ' + r.status); console.log('Web disegarkan.'); })
  .catch((e) => { console.error('Gagal menyegarkan web:', e.message); process.exit(1); });"
