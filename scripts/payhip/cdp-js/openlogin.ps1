$ErrorActionPreference='Continue'
$chrome='C:\Program Files\Google\Chrome\Application\chrome.exe'
Start-Process -FilePath $chrome -ArgumentList '--profile-directory=Default','--user-data-dir=C:\Users\We\cfprof3','--proxy-server=http://127.0.0.1:7897','--no-first-run','--no-default-browser-check','--new-window','https://payhip.com/login'
Start-Sleep -Seconds 3
Write-Output ('LAUNCHED=' + ((Get-Process chrome -ErrorAction SilentlyContinue | Where-Object { $_.MainWindowTitle } | Measure-Object).Count))
