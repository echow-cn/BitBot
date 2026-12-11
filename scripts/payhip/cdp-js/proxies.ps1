$ErrorActionPreference = 'Continue'
$name = 'verge-mihomo-sidecar-release-8fcef5e77d5a6b3d44f69ae2acf71b0a47bd7483e0d3da3f93e49adc356f1095'
try {
  $p = New-Object System.IO.Pipes.NamedPipeClientStream('.', $name, [System.IO.Pipes.PipeDirection]::InOut)
  $p.Connect(3000)
  $req = "GET /proxies HTTP/1.1`r`nHost: localhost`r`nAuthorization: Bearer set-your-secret`r`nConnection: close`r`n`r`n"
  $b = [Text.Encoding]::ASCII.GetBytes($req)
  $p.Write($b, 0, $b.Length); $p.Flush()
  $ms = New-Object System.IO.MemoryStream
  $buf = New-Object byte[] 65536
  while (($n = $p.Read($buf, 0, $buf.Length)) -gt 0) { $ms.Write($buf, 0, $n) }
  $p.Dispose()
  $all = [Text.Encoding]::UTF8.GetString($ms.ToArray())
  $idx = $all.IndexOf("`r`n`r`n")
  $body = $all.Substring($idx + 4)
  $enc = [Convert]::ToBase64String([Text.Encoding]::UTF8.GetBytes($body))
  Write-Output ("LEN=" + $body.Length)
  Write-Output ("B64=" + $enc)
} catch {
  Write-Output ("ERR=" + $_.Exception.Message)
}
