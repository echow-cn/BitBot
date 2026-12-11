$ErrorActionPreference='Continue'
$p = @(Get-Process chrome -ErrorAction SilentlyContinue)
Write-Output ('CHROME_PROCS=' + $p.Count)
$net = netstat -ano | Select-String ':9222'
Write-Output ('NET9222=' + (($net | ForEach-Object { $_.ToString().Trim() }) -join ' || '))
try { $v = Invoke-WebRequest -Uri 'http://127.0.0.1:9222/json/version' -UseBasicParsing -TimeoutSec 5; Write-Output ('VER=' + $v.Content) } catch { Write-Output ('VERERR=' + $_.Exception.Message) }
$log = 'C:\Users\We\cfprof4\chrome_debug.log'
if (Test-Path $log) { Write-Output ('LOGTAIL=' + ((Get-Content $log -Tail 12) -join ' | ')) } else { Write-Output 'NOLOG' }
