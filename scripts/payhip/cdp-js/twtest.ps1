$ErrorActionPreference='Continue'
$base='http://127.0.0.1:9097'
$h=@{Authorization='Bearer set-your-secret'}
$utor=[System.Text.UTF8Encoding]::new($false)
function Get-Json($url){ $r=Invoke-WebRequest -Uri $url -Headers $h -UseBasicParsing -TimeoutSec 12; return ([Text.Encoding]::UTF8.GetString($r.RawContentStream.ToArray()) | ConvertFrom-Json) }
function Put-Node($group,$node){
  $esc=$node -replace '\\','\\' -replace '"','\"'
  $b=$utor.GetBytes('{"name":"'+$esc+'"}')
  $req=[Net.HttpWebRequest]::Create("$base/proxies/"+[uri]::EscapeDataString($group)); $req.Method='PUT'
  $req.Headers.Add('Authorization','Bearer set-your-secret'); $req.ContentType='application/json'; $req.ContentLength=$b.Length
  try{ $s=$req.GetRequestStream(); $s.Write($b,0,$b.Length); $s.Close(); $r=$req.GetResponse(); $r.Close(); return $true }catch{ return $false }
}
$sel=[Text.Encoding]::UTF8.GetString([Convert]::FromBase64String('8J+agCDkvJjkuqvoioLngrk='))
$all=(Get-Json "$base/proxies").proxies
$real=@()
foreach($n in @($all.$sel.all)){
  $p=$all.PSObject.Properties[$n]
  if($p -and $p.Value.type -notin @('Selector','URLTest','Fallback','LoadBalance','Compatible','Direct','Reject')){ $real+=$n }
}
foreach($idx in @(6,13,5)){
  if($idx -ge $real.Count){ continue }
  $n=$real[$idx]
  Put-Node $sel $n | Out-Null
  Start-Sleep -Milliseconds 700
  $ip=(& curl.exe -s -m 8 -x http://127.0.0.1:7897 https://api.ipify.org 2>$null)
  Write-Output ("TRY idx=$idx ip=$ip switched=" + ((Get-Json "$base/proxies/$([uri]::EscapeDataString($sel))").now -eq $n))
  if($ip -notmatch '^(125\.230\.|61\.224\.|111\.252\.)'){ continue }
  $chrome='C:\Program Files\Google\Chrome\Application\chrome.exe'
  $common="--headless=new --disable-gpu --no-sandbox --no-first-run --disable-blink-features=AutomationControlled --user-data-dir=C:\Users\We\cfprof2 --proxy-server=http://127.0.0.1:7897 --virtual-time-budget=25000 --window-size=1440,1000"
  cmd /c "`"$chrome`" $common --screenshot=C:\Users\We\ph2.png --dump-dom https://payhip.com/ > C:\Users\We\ph2.html 2>NUL"
  $t = Get-Content 'C:\Users\We\ph2.html' -Raw -Encoding UTF8
  if($t -match '<title>([^<]*)</title>'){ Write-Output ('TITLE=' + $Matches[1]) }
  Write-Output ('LEN=' + $t.Length)
  break
}
Write-Output 'DONE'
