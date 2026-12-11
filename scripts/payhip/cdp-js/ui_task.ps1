$ErrorActionPreference='Stop'
$log='C:\Users\We\ui_task.log'
function L($m){ Add-Content -Path $log -Value ("["+(Get-Date -Format HH:mm:ss)+"] "+$m) -Encoding UTF8 }
Set-Content -Path $log -Value "begin" -Encoding UTF8
try {
  Get-Process chrome -ErrorAction SilentlyContinue | Stop-Process -Force
  Start-Sleep -Seconds 3
  $svc = New-Object -ComObject Schedule.Service
  $svc.Connect()
  $root = $svc.GetFolder('\')
  $td = $svc.NewTask(0)
  $td.RegistrationInfo.Description = 'Payhip UI'
  $td.Settings.ExecutionTimeLimit = 'PT2H'
  $td.Settings.AllowDemandStart = $true
  $td.Settings.DisallowStartIfOnBatteries = $false
  $td.Settings.StopIfGoingOnBatteries = $false
  $p = $td.Principal
  $p.UserId = 'HOME-PC\We'
  $p.LogonType = 3
  $p.RunLevel = 1
  $a = $td.Actions.Create(0)
  $a.Path = 'C:\Program Files\Google\Chrome\Application\chrome.exe'
  $a.Arguments = '--user-data-dir=C:\Users\We\payhip-ui --remote-debugging-port=9222 --remote-allow-origins=* --no-first-run --no-default-browser-check --window-size=1400,1000 "https://payhip.com/auth/login?redirect=https%3A%2F%2Fpayhip.com%2Fdashboard"'
  $tr = $td.Triggers.Create(1)
  $tr.StartBoundary = (Get-Date).AddYears(1).ToString('yyyy-MM-ddTHH:mm:ss')
  $root.RegisterTaskDefinition('PayhipUI', $td, 6, $null, $null, 3) | Out-Null
  L "registered"
  $t = $root.GetTask('PayhipUI')
  $t.Run($null) | Out-Null
  L "run ok"
} catch { L ("ERR " + $_.Exception.Message) }
Start-Sleep -Seconds 8
Get-Content $log
