$ErrorActionPreference='Continue'
$cmd='"C:\Program Files\Google\Chrome\Application\chrome.exe" --user-data-dir=C:\Users\We\cfprof3 --proxy-server=http://127.0.0.1:7897 --no-first-run --no-default-browser-check --new-window https://payhip.com/login'
schtasks /create /tn "MarvisPayhipLogin" /tr $cmd /sc once /st 23:59 /it /f | Out-Null
schtasks /run /tn "MarvisPayhipLogin" | Out-Null
Start-Sleep -Seconds 5
$q = schtasks /query /tn "MarvisPayhipLogin" /v /fo LIST
($q | Select-String -Pattern 'Status|状态|Last Result|上次结果') -join ' ; '
Write-Output ('VISIBLE=' + ((Get-Process chrome -ErrorAction SilentlyContinue | Where-Object { $_.MainWindowTitle -ne '' } | Measure-Object).Count))
