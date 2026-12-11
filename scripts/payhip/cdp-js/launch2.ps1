$cmd = '"C:\Program Files\Google\Chrome\Application\chrome.exe" --remote-debugging-port=9222 --user-data-dir=C:\Users\We\payhip-ui --no-first-run --no-default-browser-check --restore-last-session https://payhip.com/builder/public'
$r = ([wmiclass]"Win32_Process").Create($cmd)
Start-Sleep -Seconds 12
try { (Invoke-WebRequest -UseBasicParsing -TimeoutSec 6 http://127.0.0.1:9222/json/version).StatusCode } catch { "ERR" }
