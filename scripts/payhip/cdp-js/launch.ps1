$p = Start-Process -FilePath "C:\Program Files\Google\Chrome\Application\chrome.exe" -ArgumentList '--remote-debugging-port=9222','--user-data-dir=C:\Users\We\payhip-ui','--no-first-run','--no-default-browser-check','--restore-last-session','https://payhip.com/builder/public' -PassThru
Start-Sleep -Seconds 10
try { (Invoke-WebRequest -UseBasicParsing -TimeoutSec 6 http://127.0.0.1:9222/json/version).Content } catch { "ERR: $_" }
