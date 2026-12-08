# =========================================================================
# LingoFox - Git Auto Add, Commit & Push (One-Shot + Continuous Watcher)
# =========================================================================
# Kullanim:
#   Tek seferlik push:     .\autopush.ps1
#   Ozel mesajla push:     .\autopush.ps1 "Yeni ozellik eklendi"
#   Surekli otomatik izle: .\autopush.ps1 -Watch
# =========================================================================

param(
    [Parameter(Position = 0)]
    [string]$Message = "",
    [switch]$Watch,
    [int]$IntervalSeconds = 3,
    [int]$DebounceSeconds = 5
)

# PowerShell 5.1'de git stderr progress ciktilarinin scripti durdurmasini onle
$ErrorActionPreference = "Continue"

$RepoRoot = Split-Path -Parent $MyInvocation.MyCommand.Path
Set-Location $RepoRoot

$LogFile = Join-Path $RepoRoot ".git\autopush.log"

function Write-AutoLog {
    param([string]$Text, [string]$Color = "Gray")
    $ts = Get-Date -Format "yyyy-MM-dd HH:mm:ss"
    $line = "[$ts] $Text"
    Write-Host $line -ForegroundColor $Color
    try {
        Add-Content -Path $LogFile -Value $line -Encoding UTF8 -ErrorAction SilentlyContinue
    } catch {}
}

if (-not (Test-Path (Join-Path $RepoRoot ".git"))) {
    Write-AutoLog "[LingoFox] HATA: Bu dizinde bir Git deposu bulunamadi!" "Red"
    exit 1
}

function Invoke-GitSync {
    param([string]$CustomMessage = "")

    # Baska bir git islemi suruyorsa bekle
    $lockFile = Join-Path $RepoRoot ".git\index.lock"
    if (Test-Path $lockFile) {
        Write-AutoLog "[LingoFox] Git index.lock aktif, bir sonraki dongude tekrar denenecek." "DarkYellow"
        return $false
    }

    $statusLines = @(git status --porcelain 2>$null)
    if ($statusLines.Count -eq 0) {
        return $true
    }

    Write-AutoLog "[LingoFox] $($statusLines.Count) dosyada degisiklik tespit edildi, hazirlaniyor..." "Yellow"

    git add -A 2>&1 | Out-Null
    if ($LASTEXITCODE -ne 0) {
        Write-AutoLog "[LingoFox] HATA: git add -A basarisiz oldu (kod: $LASTEXITCODE)." "Red"
        return $false
    }

    # Sahnelenen degisiklik kontrolu
    $staged = @(git diff --cached --name-only 2>$null)
    if ($staged.Count -eq 0) {
        return $true
    }

    $timestamp = Get-Date -Format "yyyy-MM-dd HH:mm:ss"
    if (-not [string]::IsNullOrWhiteSpace($CustomMessage)) {
        $commitMsg = "$CustomMessage ($timestamp)"
    } else {
        $preview = ($staged | Select-Object -First 3) -join ", "
        if ($staged.Count -gt 3) {
            $commitMsg = "Auto-push: $preview (+$($staged.Count - 3) dosya) [$timestamp]"
        } else {
            $commitMsg = "Auto-push: $preview [$timestamp]"
        }
    }

    Write-AutoLog "[LingoFox] Commit: $commitMsg" "Cyan"
    $env:LINGOFOX_AUTOPUSH = "1"
    $commitOut = git commit -m "$commitMsg" 2>&1
    $commitCode = $LASTEXITCODE
    Remove-Item Env:LINGOFOX_AUTOPUSH -ErrorAction SilentlyContinue
    if ($commitCode -ne 0) {
        Write-AutoLog "[LingoFox] Commit basarisiz: $($commitOut -join ' ')" "Red"
        return $false
    }

    $branch = (git rev-parse --abbrev-ref HEAD 2>$null).Trim()
    if ([string]::IsNullOrWhiteSpace($branch) -or $branch -eq "HEAD") {
        $branch = "main"
    }

    Write-AutoLog "[LingoFox] Push yapiliyor -> origin/$branch" "Cyan"
    $pushOut = git push origin $branch 2>&1
    if ($LASTEXITCODE -eq 0) {
        Write-AutoLog "[LingoFox] Basarili! Degisiklikler GitHub'a gonderildi (origin/$branch)." "Green"
        return $true
    }

    # Uzak repo ondeyse rebase ile cekip tekrar push dene
    Write-AutoLog "[LingoFox] Push reddedildi, pull --rebase ile esitlenip tekrar deneniyor..." "Yellow"
    git pull --rebase --autostash origin $branch 2>&1 | Out-Null
    if ($LASTEXITCODE -eq 0) {
        $retryOut = git push origin $branch 2>&1
        if ($LASTEXITCODE -eq 0) {
            Write-AutoLog "[LingoFox] Rebase sonrasi push basarili (origin/$branch)!" "Green"
            return $true
        }
        Write-AutoLog "[LingoFox] Push tekrar basarisiz: $($retryOut -join ' ')" "Red"
    } else {
        Write-AutoLog "[LingoFox] Rebase basarisiz, manuel kontrol gerekebilir: $($pushOut -join ' ')" "Red"
    }
    return $false
}

if (-not $Watch) {
    Write-AutoLog "[LingoFox] Git durumu kontrol ediliyor (tek seferlik)..." "Cyan"
    $statusCheck = @(git status --porcelain 2>$null)
    if ($statusCheck.Count -eq 0) {
        Write-AutoLog "[LingoFox] Depoda commit edilecek degisiklik yok. Calisma alani temiz." "Green"
        exit 0
    }
    $ok = Invoke-GitSync -CustomMessage $Message
    if ($ok) { exit 0 } else { exit 1 }
}

# --- SUREKLI IZLEME MODU (-Watch) ---
Write-AutoLog "[LingoFox] Otomatik push izleyicisi baslatildi (aralik: ${IntervalSeconds}s, bekleme: ${DebounceSeconds}s)." "Green"

# Baslangicta bekleyen degisiklik varsa hemen gonder
Invoke-GitSync | Out-Null

$lastSignature = ""
$lastChangeTime = $null

while ($true) {
    Start-Sleep -Seconds $IntervalSeconds

    $statusLines = @(git status --porcelain 2>$null)
    if ($statusLines.Count -eq 0) {
        $lastSignature = ""
        $lastChangeTime = $null
        continue
    }

    # Dosya icerikleri + zaman damgalarindan imza uret (degisiklik duruldugunda push et)
    $sigParts = New-Object System.Collections.Generic.List[string]
    foreach ($line in $statusLines) {
        $relPath = $line.Substring(3).Trim().Trim('"')
        $fullPath = Join-Path $RepoRoot $relPath
        if (Test-Path $fullPath -PathType Leaf) {
            $fi = Get-Item $fullPath -ErrorAction SilentlyContinue
            $sigParts.Add("$line|$($fi.Length)|$($fi.LastWriteTimeUtc.Ticks)")
        } else {
            $sigParts.Add($line)
        }
    }
    $currentSignature = $sigParts -join "`n"

    if ($currentSignature -ne $lastSignature) {
        $lastSignature = $currentSignature
        $lastChangeTime = Get-Date
        continue
    }

    if ($null -ne $lastChangeTime) {
        $elapsed = ((Get-Date) - $lastChangeTime).TotalSeconds
        if ($elapsed -ge $DebounceSeconds) {
            Invoke-GitSync | Out-Null
            $lastSignature = ""
            $lastChangeTime = $null
        }
    }
}
