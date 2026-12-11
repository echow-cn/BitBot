$ErrorActionPreference='Continue'
$chrome='C:\Program Files\Google\Chrome\Application\chrome.exe'
$args=@('--headless=new','--disable-gpu','--no-sandbox','--no-first-run','--no-default-browser-check','--user-data-dir=C:\Users\We\cfprof','--proxy-server=http://127.0.0.1:7897','--virtual-time-budget=25000','--dump-dom','https://payhip.com/')
$out = & $chrome @args 2>$null
$txt = ($out -join "`n")
[IO.File]::WriteAllText('C:\Users\We\ph.html',$txt,(New-Object Text.UTF8Encoding($false)))
Write-Output ('LEN=' + $txt.Length)
if ($txt -match '<title>([^<]*)</title>') { Write-Output ('TITLE=' + $Matches[1]) }
if ($txt -match 'Just a moment') { Write-Output 'MARK=CHALLENGE' } elseif ($txt -match 'Attention Required') { Write-Output 'MARK=ATTENTION' } elseif ($txt -match 'payhip') { Write-Output 'MARK=PAYHIP' } else { Write-Output 'MARK=OTHER' }
