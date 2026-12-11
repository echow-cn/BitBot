param([string]$Code,[string]$Img)
$ErrorActionPreference='SilentlyContinue'
$p = Start-Process node -ArgumentList 'C:\Users\We\uploadimg.js', $Code, $Img -PassThru -WindowStyle Hidden
Start-Sleep -Seconds 13
$chrome = Get-Process chrome | Where-Object { $_.MainWindowTitle -ne '' } | Select-Object -First 1
if($chrome){
  Add-Type -AssemblyName Microsoft.VisualBasic
  [Microsoft.VisualBasic.Interaction]::AppActivate($chrome.Id)
  Start-Sleep -Milliseconds 800
  Add-Type -AssemblyName System.Windows.Forms
  [System.Windows.Forms.SendKeys]::SendWait($Img)
  Start-Sleep -Milliseconds 700
  [System.Windows.Forms.SendKeys]::SendWait("{ENTER}")
  Write-Output "SENT to $($chrome.MainWindowTitle)"
} else { Write-Output "NOCHROME" }
Start-Sleep -Seconds 75
if(-not $p.HasExited){ Stop-Process -Id $p.Id -Force }
Write-Output "DONE"
