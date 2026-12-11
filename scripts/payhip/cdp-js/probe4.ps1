$ErrorActionPreference = 'Continue'
$base = 'http://127.0.0.1:9097'
$h = @{ Authorization = 'Bearer set-your-secret' }
$utor = [System.Text.UTF8Encoding]::new($false)

function Get-Json($url) {
  $r = Invoke-WebRequest -Uri $url -Headers $h -UseBasicParsing -TimeoutSec 12
  $bytes = $r.RawContentStream.ToArray()
  return ([Text.Encoding]::UTF8.GetString($bytes) | ConvertFrom-Json)
}
function Put-Node($group, $node) {
  $esc = $node -replace '\\','\\' -replace '"','\"'
  $body = '{"name":"' + $esc + '"}'
  $u = "$base/proxies/" + [uri]::EscapeDataString($group)
  $req = [Net.HttpWebRequest]::Create($u)
  $req.Method = 'PUT'
  $req.Headers.Add('Authorization','Bearer set-your-secret')
  $req.ContentType = 'application/json'
  $b = $utor.GetBytes($body)
  $req.ContentLength = $b.Length
  try {
    $s = $req.GetRequestStream(); $s.Write($b,0,$b.Length); $s.Close()
    $resp = $req.GetResponse(); $resp.Close(); return $true
  } catch { return $false }
}

$cfg = Get-Json "$base/configs"
Write-Output ('MODE=' + $cfg.mode)
$all = (Get-Json "$base/proxies").proxies
$props = $all.PSObject.Properties
$sel = $null
foreach ($p in $props) {
  $v = $p.Value
  if ($v.type -eq 'Selector' -and $p.Name -ne 'GLOBAL' -and $v.all -and $v.all.Count -ge 15) { $sel = $p.Name; break }
}
if (-not $sel) { Write-Output 'NOSEL'; exit 1 }
Write-Output ('SELB64=' + [Convert]::ToBase64String($utor.GetBytes($sel)) + ' count=' + $all.$sel.all.Count)

$targets = @()
foreach ($n in $all.$sel.all) {
  $pp = $all.PSObject.Properties[$n]
  if (-not $pp) { continue }
  if ($pp.Value.type -in @('Selector','URLTest','Fallback','LoadBalance','Compatible','Direct','Reject')) { continue }
  $targets += $n
}
Write-Output ('CANDIDATES=' + $targets.Count)

$results = @()
$i = 0
foreach ($n in $targets) {
  $i++
  $ok = Put-Node $sel $n
  Start-Sleep -Milliseconds 600
  $nowOk = $false
  try { $chk = Get-Json "$base/proxies/$([uri]::EscapeDataString($sel))"; $nowOk = ($chk.now -eq $n) } catch { }
  $ip = ''; $loc = ''
  try { $tr = (Invoke-WebRequest -Uri 'https://www.cloudflare.com/cdn-cgi/trace' -Proxy 'http://127.0.0.1:7897' -UseBasicParsing -TimeoutSec 10).Content
        if ($tr -match 'ip=([^\r\n]+)') { $ip = $Matches[1] }
        if ($tr -match 'loc=([^\r\n]+)') { $loc = $Matches[1] } } catch { }
  $status = -1; $marker = ''
  try {
    $r = Invoke-WebRequest -Uri 'https://payhip.com/' -Proxy 'http://127.0.0.1:7897' -UseBasicParsing -TimeoutSec 12 -Headers @{ 'User-Agent'='Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36' }
    $status = [int]$r.StatusCode
    $c = [string]$r.Content
    if ($c -match 'Just a moment|challenge-platform') { $marker='CF_CHALLENGE' } elseif ($c -match 'payhip') { $marker='PAYHIP_OK' } else { $marker='OTHER' }
  } catch {
    $resp = $_.Exception.Response
    if ($resp) { $status = [int]$resp.StatusCode; $marker='ERR' } else { $status=-2; $marker='NO_RESP' }
  }
  $results += [pscustomobject]@{ node=$n; put=$ok; switched=$nowOk; ip=$ip; loc=$loc; status=$status; marker=$marker }
  Write-Output ("N$i=" + $(if($ok){'P'}else{'p'}) + $(if($nowOk){'SW'}else{'NOSW'}) + " ip=" + $ip + " " + $loc + " " + $status + " " + $marker + " b64=" + [Convert]::ToBase64String($utor.GetBytes($n)))
}
[IO.File]::WriteAllText('C:\Users\We\payhip_probe.json', ($results | ConvertTo-Json -Depth 4), $utor)
Write-Output 'DONE'
