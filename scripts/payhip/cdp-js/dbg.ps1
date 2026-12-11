$ErrorActionPreference = 'Continue'
$h = @{ Authorization = 'Bearer set-your-secret' }
$d = Invoke-RestMethod -Uri 'http://127.0.0.1:9097/proxies' -Headers $h -TimeoutSec 10
$all = $d.proxies
Write-Output ('TYPE=' + $all.GetType().FullName + ' COUNT=' + $all.Count)
foreach ($k in $all.Keys) {
  $v = $all[$k]
  $n = 'n/a'
  if ($v.all) { $n = $v.all.Count }
  Write-Output ('K=' + [Convert]::ToBase64String([Text.Encoding]::UTF8.GetBytes($k)) + ' t=' + $v.type + ' all=' + $n + ' now=' + $v.now)
}
