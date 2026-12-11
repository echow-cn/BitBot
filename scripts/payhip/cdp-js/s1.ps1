Start-ScheduledTask -TaskName 'ChromeCDP'
$ok = $false
for ($i=0; $i -lt 20; $i++) {
  Start-Sleep -Seconds 1
  try {
    $r = Invoke-WebRequest -Uri 'http://127.0.0.1:9222/json/version' -UseBasicParsing -TimeoutSec 3
    if ($r.StatusCode -eq 200) { $ok = $true; break }
  } catch {}
}
"CDP=" + $ok
if ($ok) {
  $list = Invoke-RestMethod -Uri 'http://127.0.0.1:9222/json/list' -TimeoutSec 5
  "TABS=" + ($list | Measure-Object).Count
  $list | Where-Object { $_.type -eq 'page' } | ForEach-Object { "T|" + $_.title + "|" + $_.url }
}
"PROF=" + (Get-CimInstance Win32_Process -Filter "Name='chrome.exe'" | Where-Object { $_.CommandLine -notmatch '--type=' } | ForEach-Object { $_.CommandLine })
