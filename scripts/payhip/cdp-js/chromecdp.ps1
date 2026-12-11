$ErrorActionPreference='Continue'
Get-Process chrome -ErrorAction SilentlyContinue | Where-Object { $_.Path -eq 'C:\Program Files\Google\Chrome\Application\chrome.exe' } | Stop-Process -Force -ErrorAction SilentlyContinue
Start-Sleep -Seconds 1
$UA='Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36'
$chrome='C:\Program Files\Google\Chrome\Application\chrome.exe'
$a=@('--headless=new','--disable-gpu','--no-sandbox','--no-first-run','--no-default-browser-check','--disable-blink-features=AutomationControlled',
 '--user-data-dir=C:\Users\We\cfprof4','--proxy-server=http://127.0.0.1:7897','--window-size=1440,1000',
 '--remote-debugging-port=9222','--remote-debugging-address=0.0.0.0','--remote-allow-origins=*',
 "--user-agent=$UA",'about:blank')
Start-Process -FilePath $chrome -ArgumentList $a
Start-Sleep -Seconds 4
$v = & curl.exe -s -m 5 http://127.0.0.1:9222/json/version
Write-Output ('VERSION=' + $v)
