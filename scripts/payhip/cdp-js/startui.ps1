$log='C:\Users\We\ui_start.log'
Get-Process chrome -ErrorAction SilentlyContinue | Stop-Process -Force
Start-Sleep -Seconds 3
$cmd='"C:\Program Files\Google\Chrome\Application\chrome.exe" --user-data-dir=C:\Users\We\payhip-ui --remote-debugging-port=9222 --remote-allow-origins=* --no-first-run --no-default-browser-check --window-size=1400,1000 "https://payhip.com/auth/login?redirect=https%3A%2F%2Fpayhip.com%2Fdashboard"'
$r=Invoke-CimMethod -ClassName Win32_Process -MethodName Create -Arguments @{CommandLine=$cmd}
Set-Content -Path $log -Value ("rc="+$r.ReturnValue+" pid="+$r.ProcessId) -Encoding UTF8
Start-Sleep -Seconds 8
Get-Content $log
curl.exe -s -m 5 http://127.0.0.1:9222/json/version | Select-Object -First 1
