# Menjalankan web dan CMS dengan Docker di komputer sendiri. Aman dijalankan berulang.
#   powershell -ExecutionPolicy Bypass -File deploy\lokal.ps1          menyalakan, atau memperbarui setelah kode berubah
#   powershell -ExecutionPolicy Bypass -File deploy\lokal.ps1 stop     mematikan, isinya tetap tersimpan
param([string]$Aksi = 'start')
$ErrorActionPreference = 'Stop'
Set-Location $PSScriptRoot
$env:Path += ';C:\Program Files\Docker\Docker\resources\bin'

function Invoke-Compose {
  docker compose --env-file .env.lokal -f docker-compose.yml -f docker-compose.local.yml @args
  if ($LASTEXITCODE -ne 0) { throw "Gagal: docker compose $args" }
}

if (-not (Test-Path .env.lokal)) {
  $rng = [Security.Cryptography.RandomNumberGenerator]::Create()
  $acak = [regex]::new('ACAK')
  $baris = Get-Content .env.example -Encoding utf8 | Where-Object { $_ -match '^\w+=' } | ForEach-Object {
    $acak.Replace($_, { $b = New-Object byte[] 32; $rng.GetBytes($b); -join ($b | ForEach-Object { $_.ToString('x2') }) })
  }
  $baris = $baris -replace '^WEB_URL=.*', 'WEB_URL=http://localhost:3000' -replace '^CMS_DOMAIN=.*', 'CMS_DOMAIN=localhost' `
    -replace '^WEB_DOMAINS=.*', 'WEB_DOMAINS=localhost' -replace '^ACME_EMAIL=.*', 'ACME_EMAIL=lokal' -replace '^COMPOSE_PROFILES=.*', 'COMPOSE_PROFILES='
  [IO.File]::WriteAllLines("$PSScriptRoot\.env.lokal", $baris)
}

# Tanpa secret, web tetap jalan tetapi semua kiriman formulir ditolak.
$tanpaTurnstile = -not (Select-String -Path .env.lokal -Pattern '^TURNSTILE_SECRET=.*\w' -Quiet)
if ($tanpaTurnstile) { $env:TURNSTILE_SECRET = 'belum-diisi' }

if ($Aksi -eq 'stop') { Invoke-Compose stop; return }

$punyaKita = docker ps --filter 'name=firstudio-lokal-cms' --format '{{.Names}}'
if (-not $punyaKita) {
  $dipakai = Get-NetTCPConnection -State Listen -ErrorAction SilentlyContinue | Where-Object { $_.LocalPort -in 3000, 1337 }
  if ($dipakai) { throw "Port $(($dipakai.LocalPort | Select-Object -Unique) -join ' dan ') sedang dipakai. Matikan dulu npm run dev atau npm run develop." }
}

New-Item -ItemType Directory -Force backups-lokal | Out-Null
Write-Host '== CMS dan database'
Invoke-Compose build cms
Invoke-Compose up -d --wait db mail
$terisi = Invoke-Compose exec -T db psql -U cms -d cms -tAc "select to_regclass('public.articles') is not null"
if ($terisi -eq 'f') {
  Write-Host '== Mengisi CMS untuk pertama kali'
  Invoke-Compose run --rm cms node dist/scripts/seed.js
}
Invoke-Compose up -d --wait cms

Write-Host '== Web'
$env:BUILD_ID = Get-Date -Format yyyyMMddHHmmss
Invoke-Compose build web
Invoke-Compose up -d --wait web
Invoke-Compose up -d --force-recreate backup

Write-Host ''
Write-Host 'Web    http://localhost:3000' -ForegroundColor Green
Write-Host 'CMS    http://localhost:1337/admin' -ForegroundColor Green
Write-Host 'Email  http://localhost:8025' -ForegroundColor Green
if ($tanpaTurnstile) { Write-Warning 'TURNSTILE_SECRET di deploy\.env.lokal belum diisi, jadi semua kiriman formulir ditolak.' }
