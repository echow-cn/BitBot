$log='C:\Users\We\wmi_start.log'
$ua='Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36'
$cmd='"C:\Program Files\Google\Chrome\Application\chrome.exe" --headless=new --disable-gpu --no-sandbox --disable-blink-features=AutomationControlled --user-data-dir=C:\Users\We\cfprof9 --proxy-server=http://127.0.0.1:7897 --window-size=1440,1200 --remote-debugging-port=9222 --remote-allow-origins=* --user-agent="'+$ua+'" about:blank'
$r=Invoke-CimMethod -ClassName Win32_Process -MethodName Create -Arguments @{CommandLine=$cmd}
Set-Content -Path $log -Value ("rc="+$r.ReturnValue+" pid="+$r.ProcessId) -Encoding UTF8
Start-Sleep -Seconds 6
(Get-Content $log) -join "`n"
curl.exe -s -m 5 http://127.0.0.1:9222/json/version | Select-Object -First 1
