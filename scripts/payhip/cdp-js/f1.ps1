$t=(Get-ScheduledTask -TaskName 'ChromeCDP').Actions[0].Arguments
"TASK=" + $t
$main=Get-CimInstance Win32_Process -Filter "Name='chrome.exe'" | Where-Object {$_.CommandLine -like '*remote-debugging-port*'}
"CHROME_MAIN=" + ([string]$main.CommandLine).Replace(' ','␣').Substring(0,[Math]::Min(240,([string]$main.CommandLine).Length))
"TOOLS=" + ((Get-ChildItem 'C:\Users\We\projects\weestore\tools' -File -ErrorAction SilentlyContinue | Select-Object -ExpandProperty Name) -join ',')
"ROOT=" + ((Get-ChildItem 'C:\Users\We' -Force -Directory -ErrorAction SilentlyContinue | Select-Object -ExpandProperty Name) -join ',')
"ROOTFILES=" + ((Get-ChildItem 'C:\Users\We' -Force -File -ErrorAction SilentlyContinue | Select-Object -ExpandProperty Name) -join ',')
"CDP=" + (try { (Invoke-WebRequest -UseBasicParsing 'http://127.0.0.1:9222/json/version' -TimeoutSec 5).StatusCode } catch { 'ERR' })
