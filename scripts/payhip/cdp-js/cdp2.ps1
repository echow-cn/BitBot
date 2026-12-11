$ErrorActionPreference='Continue'
$chrome='C:\Program Files\Google\Chrome\Application\chrome.exe'
$UA='Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36'
$argstr = '--headless=new --disable-gpu --no-sandbox --no-first-run --no-default-browser-check --disable-blink-features=AutomationControlled --user-data-dir=C:\Users\We\cfprof4 --proxy-server=http://127.0.0.1:7897 --window-size=1440,1200 --remote-debugging-port=9222 --remote-allow-origins=* --user-agent="' + $UA + '" about:blank'
Start-Process -FilePath $chrome -ArgumentList $argstr
Start-Sleep -Seconds 6
Write-Output ('PROCS=' + @(Get-Process chrome -ErrorAction SilentlyContinue).Count)
try { $v = Invoke-WebRequest -Uri 'http://127.0.0.1:9222/json/version' -UseBasicParsing -TimeoutSec 6; Write-Output ('VER=' + ($v.Content -replace '\s+',' ')) } catch { Write-Output ('VERERR=' + $_.Exception.Message) }
