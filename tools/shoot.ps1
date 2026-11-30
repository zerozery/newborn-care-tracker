param(
  [string]$Out = "F:\gongju\newborn-care-tracker\tools\shots",
  [string]$Base = "http://127.0.0.1:4173",
  [string]$Profile = ""
)

$ErrorActionPreference = "Continue"
$chrome = "C:\Program Files\Google\Chrome\Application\chrome.exe"
if (-not (Test-Path $chrome)) { $chrome = "C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe" }
if (-not $Profile) { $Profile = Join-Path $env:TEMP ("nct-" + [guid]::NewGuid().ToString("N").Substring(0, 8)) }
New-Item -ItemType Directory -Force -Path $Out | Out-Null

function Shot([string]$name, [string]$url, [int]$h = 844, [string]$prof = "") {
  if (-not $prof) { $prof = $Profile }
  & $chrome --headless=new --disable-gpu --no-sandbox --disable-breakpad `
    --no-first-run --no-default-browser-check --hide-scrollbars `
    --user-data-dir="$prof" --force-device-scale-factor=2 `
    --window-size="500,$h" --virtual-time-budget=2500 `
    "--screenshot=$Out\raw-$name.png" $url 2>$null | Out-Null
  Write-Output ("shot: " + $name)
}

# 首次启动引导（全新 profile，未写入任何数据）
Shot "17-onboarding"  "$Base/index.html?dev=1&w=390#/home" 844

# 首次：写入演示数据
Shot "00-seed" "$Base/index.html?dev=1&w=390&seed=1#/home" 844
Start-Sleep -Milliseconds 300

Shot "01-home"         "$Base/index.html?dev=1&w=390&seed=1#/home" 1500
Shot "02-home-fold"    "$Base/index.html?dev=1&w=390&seed=1#/home" 844
Shot "03-diaper"       "$Base/index.html?dev=1&w=390&seed=1#/diaper" 1400
Shot "04-supp"         "$Base/index.html?dev=1&w=390&seed=1#/supp" 1200
Shot "05-calendar"     "$Base/index.html?dev=1&w=390&seed=1#/calendar" 1500
Shot "06-settings"     "$Base/index.html?dev=1&w=390&seed=1#/settings" 1200
Shot "07-sheet-diaper" "$Base/index.html?dev=1&w=390&seed=1#/diaper!diaper" 844
Shot "08-sheet-supp"   "$Base/index.html?dev=1&w=390&seed=1#/supp!supp" 844
Shot "09-sheet-time"   "$Base/index.html?dev=1&w=390&seed=1#/home!time" 844
Shot "10-baby"         "$Base/index.html?dev=1&w=390&seed=1#/home!baby" 844
Shot "12-sheet-stool"  "$Base/index.html?dev=1&w=390&seed=1#/diaper!stool" 1100
Shot "13-active"       "$Base/index.html?dev=1&w=390&seed=1#/home!active" 844
Shot "18-sheet-temp"   "$Base/index.html?dev=1&w=390&seed=1#/home!temp" 844
Shot "19-supp-history" "$Base/index.html?dev=1&w=390&seed=1&open=1#/supp" 1100

# 空状态（不写入任何记录）
$blankProf = Join-Path $env:TEMP ("nct-blank-" + [guid]::NewGuid().ToString("N").Substring(0, 8))
Shot "15-empty-home"   "$Base/index.html?dev=1&w=390&blank=1#/home" 844 $blankProf
Shot "16-empty-diaper" "$Base/index.html?dev=1&w=390&blank=1#/diaper" 844 $blankProf

$obProf = Join-Path $env:TEMP ("nct-ob-" + [guid]::NewGuid().ToString("N").Substring(0, 8))
Shot "17-onboarding"   "$Base/index.html?dev=1&w=390#/home" 844 $obProf

# 深色模式放最后，避免污染其它截图
Shot "14-dark-home"    "$Base/index.html?dev=1&w=390&seed=1&dark=1#/home" 1500

Write-Output "done: $Profile"



