$p = Get-CimInstance Win32_Process -Filter "Name='chrome.exe'"
"CNT=" + ($p | Measure-Object).Count
$t = Get-ScheduledTask -TaskName 'ChromeCDP' -ErrorAction SilentlyContinue
if ($t) { "TASK=" + ($t.Actions | ForEach-Object { $_.Execute + ' ' + $_.Arguments }) } else { "TASK=NONE" }
"SRC=" + (Test-Path 'C:\Users\We\payhip-ui')
"DST=" + (Test-Path 'C:\Users\We\projects\weestore\payhip-ui')
if ($p) { "PIDS=" + (($p | Select-Object -First 5 | ForEach-Object { $_.ProcessId }) -join ',') }
