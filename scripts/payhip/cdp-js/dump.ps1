$ErrorActionPreference='Continue'
$h = @{ Authorization = 'Bearer set-your-secret' }
$r = Invoke-WebRequest -Uri 'http://127.0.0.1:9097/proxies' -Headers $h -TimeoutSec 15 -UseBasicParsing
if ($r.Content -is [byte[]]) { $txt = [Text.Encoding]::UTF8.GetString($r.Content) } else { $txt = [string]$r.Content }
[IO.File]::WriteAllText('C:\Users\We\proxies.json', $txt, (New-Object Text.UTF8Encoding($false)))
Write-Output ('WROTE=' + $txt.Length)
