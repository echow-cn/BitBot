$ErrorActionPreference = 'Stop'
$src = 'C:\Users\We\payhip-ui'
$dstParent = 'C:\Users\We\projects\weestore'
$dst = Join-Path $dstParent 'payhip-ui'

Stop-ScheduledTask -TaskName 'ChromeCDP' -ErrorAction SilentlyContinue
Get-Process chrome -ErrorAction SilentlyContinue | Stop-Process -Force -ErrorAction SilentlyContinue
for ($i=0; $i -lt 20; $i++) {
  Start-Sleep -Milliseconds 500
  if (-not (Get-Process chrome -ErrorAction SilentlyContinue)) { break }
}
$left = (Get-Process chrome -ErrorAction SilentlyContinue | Measure-Object).Count
"LEFT=" + $left
if ($left -gt 0) { taskkill /F /IM chrome.exe 2>&1 | Out-String | Write-Output; Start-Sleep -Seconds 2 }

if (-not (Test-Path $src)) { "ERR=SRC_MISSING"; exit }
if (-not (Test-Path $dstParent)) { New-Item -ItemType Directory -Path $dstParent -Force | Out-Null }

try {
  Move-Item -LiteralPath $src -Destination $dst -Force
} catch {
  "MOVE_ERR=" + $_.Exception.Message
  robocopy $src $dst /E /MOVE /NFL /NDL /NJH /NJS /R:1 /W:1 | Out-Null
}

"AFTER_SRC=" + (Test-Path $src)
"AFTER_DST=" + (Test-Path $dst)

$t = Get-ScheduledTask -TaskName 'ChromeCDP'
$args0 = $t.Actions[0].Arguments
$newArgs = $args0 -replace [regex]::Escape('--user-data-dir=C:\Users\We\payhip-ui'), '--user-data-dir=C:\Users\We\projects\weestore\payhip-ui'
$act = New-ScheduledTaskAction -Execute $t.Actions[0].Execute -Argument $newArgs -WorkingDirectory $t.Actions[0].WorkingDirectory
Set-ScheduledTask -TaskName 'ChromeCDP' -Action $act | Out-Null
"NEWARGS=" + (Get-ScheduledTask -TaskName 'ChromeCDP').Actions[0].Arguments
