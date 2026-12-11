$ErrorActionPreference='Continue'
$chrome='C:\Program Files\Google\Chrome\Application\chrome.exe'
$UA='Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36'
$argstr = '--headless=new --disable-gpu --no-sandbox --no-first-run --no-default-browser-check --disable-blink-features=AutomationControlled --user-data-dir=C:\Users\We\cfprof4 --proxy-server=http://127.0.0.1:7897 --window-size=1440,1200 --remote-debugging-port=9222 --remote-allow-origins=* --user-agent="' + $UA + '" about:blank'
$p = Start-Process -FilePath $chrome -ArgumentList $argstr -PassThru
Start-Sleep -Seconds 6
$env:PH_EMAIL='210733723@qq.com'
$env:PH_PASS='yy930814'
& 'D:\Program Files\nodejs\node.exe' 'C:\Users\We\login.js' 2>&1 | ForEach-Object { Write-Output ('NODE: ' + $_) }
if (Test-Path 'C:\Users\We\cf_login.json') { Get-Content 'C:\Users\We\cf_login.json' -Raw -Encoding UTF8 | Write-Output }
Get-Process chrome -ErrorAction SilentlyContinue | Stop-Process -Force -ErrorAction SilentlyContinue
