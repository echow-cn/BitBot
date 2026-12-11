$ErrorActionPreference = 'Continue'
$base = 'http://127.0.0.1:9097'
$h = @{ Authorization = 'Bearer set-your-secret' }
$all = (Invoke-RestMethod -Uri "$base/proxies" -Headers $h -TimeoutSec 10).proxies
$groups = $all.Keys | Where-Object { $all[$_].type -in @('Selector','URLTest','Fallback','LoadBalance') }
$sel = $null
foreach ($g in $groups) {
  if ($all[$g].type -eq 'Selector' -and $all[$g].all.Count -ge 15) { $sel = $g; break }
}
if (-not $sel) { Write-Output 'NOSEL'; exit 1 }
Write-Output ('SEL=' + $sel)

$targets = @()
foreach ($n in $all[$sel].all) {
  $t = $all[$n].type
  if ($t -in @('Selector','URLTest','Fallback','LoadBalance','Compatible','Direct','Reject')) { continue }
  $targets += $n
}
Write-Output ('CANDIDATES=' + $targets.Count)

$utor = [System.Text.UTF8Encoding]::new($false)
$results = @()
foreach ($n in $targets) {
  $sw = [Diagnostics.Stopwatch]::StartNew()
  $body = '{"name":"' + ($n -replace '\\','\\' -replace '"','\"') + '"}'
  try {
    Invoke-RestMethod -Uri "$base/proxies/$([uri]::EscapeDataString($sel))" -Method Put -Headers $h -ContentType 'application/json; charset=utf-8' -Body $utor.GetBytes($body) -TimeoutSec 10 | Out-Null
  } catch { }
  Start-Sleep -Milliseconds 800
  $status = -1; $marker = ''; $len = 0
  try {
    $r = Invoke-WebRequest -Uri 'https://payhip.com/' -Proxy 'http://127.0.0.1:7897' -UseBasicParsing -TimeoutSec 12 -Headers @{ 'User-Agent'='Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/131.0 Safari/537.36' }
    $status = [int]$r.StatusCode; $len = $r.RawContentLength
    $c = [string]$r.Content
    if ($c -match 'Just a moment|challenge-platform|cf-browser') { $marker = 'CF_CHALLENGE' }
    elseif ($c -match 'payhip') { $marker = 'PAYHIP_OK' }
    else { $marker = 'OTHER' }
  } catch {
    $resp = $_.Exception.Response
    if ($resp) { $status = [int]$resp.StatusCode }
    else { $status = -2 }
    try { $sr = New-Object IO.StreamReader($resp.GetResponseStream()); $c = $sr.ReadToEnd(); if ($c -match 'Just a moment|challenge-platform') { $marker='CF_CHALLENGE' }; if ($c -match 'unable to access|Access denied') { $marker = ($marker + '|DENIED') } } catch { }
  }
  $sw.Stop()
  $results += [pscustomobject]@{ node=$n; status=$status; marker=$marker; len=$len; ms=$sw.ElapsedMilliseconds }
  Write-Output ("N" + $results.Count + "=" + $status + " " + $marker + " " + $sw.ElapsedMilliseconds + "ms")
}
[IO.File]::WriteAllText('C:\Users\We\payhip_probe.json', ($results | ConvertTo-Json -Depth 4), $utor)
Write-Output 'DONE'
