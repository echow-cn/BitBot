$ErrorActionPreference = 'Continue'
$base = 'http://127.0.0.1:9097'
$h = @{ Authorization = 'Bearer set-your-secret' }
$cfg = Invoke-RestMethod -Uri "$base/configs" -Headers $h -TimeoutSec 10
Write-Output ('MODE=' + $cfg.mode)
$all = (Invoke-RestMethod -Uri "$base/proxies" -Headers $h -TimeoutSec 10).proxies
$props = $all.PSObject.Properties

$sel = $null
foreach ($p in $props) {
  $v = $p.Value
  if ($v.type -eq 'Selector' -and $p.Name -ne 'GLOBAL' -and $v.all -and $v.all.Count -ge 15) { $sel = $p.Name; break }
}
if (-not $sel) { Write-Output 'NOSEL'; exit 1 }
Write-Output ('SELB64=' + [Convert]::ToBase64String([Text.Encoding]::UTF8.GetBytes($sel)))
$selEnc = [uri]::EscapeDataString($sel)

$targets = @()
foreach ($n in $all.$sel.all) {
  $pp = $all.PSObject.Properties[$n]
  if (-not $pp) { continue }
  if ($pp.Value.type -in @('Selector','URLTest','Fallback','LoadBalance','Compatible','Direct','Reject')) { continue }
  $targets += $n
}
Write-Output ('CANDIDATES=' + $targets.Count)

$utor = [System.Text.UTF8Encoding]::new($false)
$results = @()
$i = 0
foreach ($n in $targets) {
  $i++
  $esc = $n -replace '\\','\\' -replace '"','\"'
  $body = '{"name":"' + $esc + '"}'
  try { Invoke-RestMethod -Uri "$base/proxies/$selEnc" -Method Put -Headers $h -ContentType 'application/json' -Body $utor.GetBytes($body) -TimeoutSec 10 | Out-Null } catch { }
  Start-Sleep -Milliseconds 700
  $nowOk = $false
  try { $chk = (Invoke-RestMethod -Uri "$base/proxies/$selEnc" -Headers $h -TimeoutSec 8); $nowOk = ($chk.now -eq $n) } catch { }

  $ip = ''; $loc = ''
  try { $tr = (Invoke-WebRequest -Uri 'https://www.cloudflare.com/cdn-cgi/trace' -Proxy 'http://127.0.0.1:7897' -UseBasicParsing -TimeoutSec 10).Content
        if ($tr -match 'ip=([^\r\n]+)') { $ip = $Matches[1] }
        if ($tr -match 'loc=([^\r\n]+)') { $loc = $Matches[1] } } catch { }

  $status = -1; $marker = ''
  try {
    $r = Invoke-WebRequest -Uri 'https://payhip.com/' -Proxy 'http://127.0.0.1:7897' -UseBasicParsing -TimeoutSec 12 -Headers @{ 'User-Agent'='Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36'; 'Accept'='text/html,application/xhtml+xml' }
    $status = [int]$r.StatusCode
    $c = [string]$r.Content
    if ($c -match 'Just a moment|challenge-platform') { $marker='CF_CHALLENGE' } elseif ($c -match 'payhip') { $marker='PAYHIP_OK' } else { $marker='OTHER' }
  } catch {
    $resp = $_.Exception.Response
    if ($resp) { $status = [int]$resp.StatusCode; $marker='ERR' } else { $status=-2; $marker='NO_RESP' }
  }
  $results += [pscustomobject]@{ node=$n; switched=$nowOk; ip=$ip; loc=$loc; status=$status; marker=$marker }
  Write-Output ("N$i=" + $(if($nowOk){'SW'}else{'NOSW'}) + " ip=" + $ip + " loc=" + $loc + " " + $status + " " + $marker)
}
[IO.File]::WriteAllText('C:\Users\We\payhip_probe.json', ($results | ConvertTo-Json -Depth 4), $utor)
Write-Output 'DONE'
