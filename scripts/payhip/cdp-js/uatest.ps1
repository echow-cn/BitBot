$ErrorActionPreference='Continue'
$UA='Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36'
$chrome='C:\Program Files\Google\Chrome\Application\chrome.exe'
$common="--headless=new --disable-gpu --no-sandbox --no-first-run --disable-blink-features=AutomationControlled --user-data-dir=C:\Users\We\cfprof3 --proxy-server=http://127.0.0.1:7897 --virtual-time-budget=30000 --window-size=1440,1000"
cmd /c "`"$chrome`" $common --user-agent=`"$UA`" --dump-dom https://payhip.com/ > C:\Users\We\ph3.html 2>NUL"
$t = Get-Content 'C:\Users\We\ph3.html' -Raw -Encoding UTF8
if($t -match '<title>([^<]*)</title>'){ Write-Output ('TITLE=' + $Matches[1]) }
Write-Output ('LEN=' + $t.Length)
if($t -match 'Sorry, you have been blocked'){ Write-Output 'MARK=BLOCKED' } elseif($t -match 'Just a moment'){ Write-Output 'MARK=CHALLENGE' } elseif($t -match 'payhip'){ Write-Output 'MARK=PAYHIP' } else { Write-Output 'MARK=OTHER' }
if($t -match 'HeadlessChrome'){ Write-Output 'UA_HEADLESS_IN_DOM' }
