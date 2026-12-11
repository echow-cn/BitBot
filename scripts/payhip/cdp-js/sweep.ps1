$ErrorActionPreference='Continue'
$base='http://127.0.0.1:9097'
$h=@{Authorization='Bearer set-your-secret'}
$utor=[System.Text.UTF8Encoding]::new($false)
function Get-Json($url){
  $r=Invoke-WebRequest -Uri $url -Headers $h -UseBasicParsing -TimeoutSec 12
  return ([Text.Encoding]::UTF8.GetString($r.RawContentStream.ToArray()) | ConvertFrom-Json)
}
function Put-Node($group,$node){
  $esc=$node -replace '\\','\\' -replace '"','\"'
  $body='{"name":"'+$esc+'"}'
  $u="$base/proxies/"+[uri]::EscapeDataString($group)
  $req=[Net.HttpWebRequest]::Create($u); $req.Method='PUT'
  $req.Headers.Add('Authorization','Bearer set-your-secret'); $req.ContentType='application/json'
  $b=$utor.GetBytes($body); $req.ContentLength=$b.Length
  try{ $s=$req.GetRequestStream(); $s.Write($b,0,$b.Length); $s.Close(); $r=$req.GetResponse(); $r.Close(); return $true }catch{ return $false }
}
$sel=[Text.Encoding]::UTF8.GetString([Convert]::FromBase64String('8J+agCDkvJjkuqvoioLngrk='))
$all=(Get-Json "$base/proxies").proxies
$names=@($all.$sel.all)
$results=@()
$i=0
foreach($n in $names){
  $p=$all.PSObject.Properties[$n]
  if(-not $p){ continue }
  if($p.Value.type -in @('Selector','URLTest','Fallback','LoadBalance','Compatible','Direct','Reject')){ continue }
  $i++
  Put-Node $sel $n | Out-Null
  Start-Sleep -Milliseconds 500
  $ip=(& curl.exe -s -m 8 -x http://127.0.0.1:7897 https://api.ipify.org 2>$null)
  $code=(& curl.exe -s -o NUL -w "%{http_code}" -m 12 -x http://127.0.0.1:7897 -A "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36" https://payhip.com/ 2>$null)
  $results += [pscustomobject]@{ idx=$i; node=$n; ip=$ip; code=$code }
  Write-Output ("N$i ip=$ip code=$code b64="+[Convert]::ToBase64String($utor.GetBytes($n)))
}
[IO.File]::WriteAllText('C:\Users\We\payhip_probe2.json',($results|ConvertTo-Json -Depth 4),$utor)
Write-Output 'DONE'
