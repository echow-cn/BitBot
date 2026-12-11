$h=@{Authorization='Bearer set-your-secret'}
$r=Invoke-WebRequest -Uri 'http://127.0.0.1:9097/rules' -Headers $h -UseBasicParsing -TimeoutSec 15
[IO.File]::WriteAllText('C:\Users\We\rules.json',[Text.Encoding]::UTF8.GetString($r.RawContentStream.ToArray()),(New-Object Text.UTF8Encoding($false)))
Write-Output 'RULES_DONE'
