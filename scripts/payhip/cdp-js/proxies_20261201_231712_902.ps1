$ErrorActionPreference = 'Continue'
$h = @{ Authorization = 'Bearer set-your-secret' }
try {
  $v = Invoke-RestMethod -Uri 'http://127.0.0.1:9097/version' -Headers $h -TimeoutSec 6
  Write-Output ("VER=" + ($v | ConvertTo-Json -Compress))
} catch { Write-Output ("VERERR=" + $_.Exception.Message) }
try {
  $r = Invoke-WebRequest -Uri 'http://127.0.0.1:9097/proxies' -Headers $h -TimeoutSec 10 -UseBasicParsing
  $body = $r.Content
  Write-Output ("LEN=" + $body.Length)
  Write-Output ("B64=" + [Convert]::ToBase64String([Text.Encoding]::UTF8.GetBytes($body)))
} catch { Write-Output ("PROXERR=" + $_.Exception.Message) }
