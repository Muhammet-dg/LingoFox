# =========================================================================
# LingoFox - Git Auto Add, Commit & Push Script
# =========================================================================

$ErrorActionPreference = "Stop"

Write-Host "[LingoFox] Git durumu kontrol ediliyor..." -ForegroundColor Cyan

# Depo kontrolü
if (-not (Test-Path ".git")) {
    Write-Error "Bu dizinde bir Git deposu bulunamadi!"
    exit 1
}

# Değişiklik kontrolü
$status = git status --porcelain
if ([string]::IsNullOrWhiteSpace($status)) {
    Write-Host "[LingoFox] Depoda commit edilecek degisiklik yok. Calisma alani temiz." -ForegroundColor Green
    exit 0
}

Write-Host "[LingoFox] Degisiklikler bulundu:" -ForegroundColor Yellow
git status -s

# Tüm değişiklikleri sahnele
Write-Host "[LingoFox] Degisiklikler ekleniyor (git add -A)..." -ForegroundColor Cyan
git add -A

# Commit mesajı belirle
$timestamp = Get-Date -Format "yyyy-MM-dd HH:mm:ss"
$commitMsg = "Auto-update: $timestamp"

if ($args.Count -gt 0 -and -not [string]::IsNullOrWhiteSpace($args[0])) {
    $commitMsg = "$($args[0]) ($timestamp)"
}

Write-Host "[LingoFox] Commit olusturuluyor: $commitMsg" -ForegroundColor Cyan
git commit -m "$commitMsg"

# Aktif branch tespiti
$branch = (git rev-parse --abbrev-ref HEAD).Trim()
if ([string]::IsNullOrWhiteSpace($branch)) {
    $branch = "main"
}

Write-Host "[LingoFox] GitHub reposuna push yapiliyor: origin $branch" -ForegroundColor Cyan
git push origin $branch

if ($LASTEXITCODE -eq 0) {
    Write-Host "[LingoFox] Tebrikler! Tum degisiklikler basariyla GitHub'a gonderildi." -ForegroundColor Green
} else {
    Write-Error "[LingoFox] Push islemi sirasinda hata olustu!"
    exit $LASTEXITCODE
}
