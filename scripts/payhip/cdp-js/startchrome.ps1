$ErrorActionPreference='SilentlyContinue'
$chrome='C:\Program Files\Google\Chrome\Application\chrome.exe'
$ua='Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36'
Get-Process chrome -ErrorAction SilentlyContinue | Stop-Process -Force
Start-Sleep -Seconds 2
$args=@(
 '--headless=new','--disable-gpu','--no-sandbox','--disable-blink-features=AutomationControlled',
 '--user-data-dir=C:\Users\We\cfprof5','--proxy-server=http://127.0.0.1:7897',
 '--window-size=1440,1200','--remote-debugging-port=9222','--remote-allow-origins=*',
 "--user-agent=$ua",'about:blank'
)
Start-Process -FilePath $chrome -ArgumentList $args -WindowStyle Hidden
Start-Sleep -Seconds 6
try { $v = (curl.exe -s -m 5 http://127.0.0.1:9222/json/version) ; Write-Output "CDP=$v" } catch { Write-Output "CDP_FAIL" }
