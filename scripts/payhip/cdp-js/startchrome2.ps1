$log='C:\Users\We\chrome_start.log'
function L($m){ Add-Content -Path $log -Value ("["+(Get-Date -Format HH:mm:ss)+"] "+$m) -Encoding UTF8 }
Set-Content -Path $log -Value "start" -Encoding UTF8
$paths=@('C:\Program Files\Google\Chrome\Application\chrome.exe','C:\Program Files (x86)\Google\Chrome\Application\chrome.exe',"$env:LOCALAPPDATA\Google\Chrome\Application\chrome.exe")
$chrome=$paths | Where-Object { Test-Path $_ } | Select-Object -First 1
L ("chrome="+$chrome)
if(-not $chrome){ L "NO_CHROME"; exit }
$ua='Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36'
$argline='--headless=new --disable-gpu --no-sandbox --disable-blink-features=AutomationControlled --user-data-dir=C:\Users\We\cfprof6 --proxy-server=http://127.0.0.1:7897 --window-size=1440,1200 --remote-debugging-port=9222 --remote-allow-origins=* --user-agent="'+$ua+'" about:blank'
L ("args="+$argline)
$p=Start-Process -FilePath $chrome -ArgumentList $argline -WindowStyle Hidden -PassThru -ErrorAction SilentlyContinue
L ("pid="+$(if($p){$p.Id}else{'none'}))
Start-Sleep -Seconds 7
$ps=Get-Process chrome -ErrorAction SilentlyContinue | Measure-Object
L ("chrome_procs="+$ps.Count)
L ("cdp="+(curl.exe -s -m 5 http://127.0.0.1:9222/json/version))
