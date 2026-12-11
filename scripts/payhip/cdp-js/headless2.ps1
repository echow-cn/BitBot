$ErrorActionPreference='Continue'
$chrome='C:\Program Files\Google\Chrome\Application\chrome.exe'
$common='--headless=new --disable-gpu --no-sandbox --no-first-run --no-default-browser-check --user-data-dir=C:\Users\We\cfprof --proxy-server=http://127.0.0.1:7897 --virtual-time-budget=25000 --window-size=1440,1000'
cmd /c "`"$chrome`" $common --screenshot=C:\Users\We\ph.png https://payhip.com/ > C:\Users\We\shot.log 2>&1"
Write-Output ('SHOT=' + (Test-Path 'C:\Users\We\ph.png'))
if (Test-Path 'C:\Users\We\ph.png') { Write-Output ('SIZE=' + (Get-Item 'C:\Users\We\ph.png').Length) }
cmd /c "`"$chrome`" $common --dump-dom https://payhip.com/ > C:\Users\We\ph.html 2>NUL"
if (Test-Path 'C:\Users\We\ph.html') {
  $t = Get-Content 'C:\Users\We\ph.html' -Raw -Encoding UTF8
  Write-Output ('LEN=' + $t.Length)
  if ($t -match '<title>([^<]*)</title>') { Write-Output ('TITLE=' + $Matches[1]) }
  if ($t -match 'Just a moment') { Write-Output 'MARK=CHALLENGE' } elseif ($t -match 'Attention Required') { Write-Output 'MARK=ATTENTION' } elseif ($t -match 'payhip') { Write-Output 'MARK=PAYHIP' } else { Write-Output 'MARK=OTHER' }
}
