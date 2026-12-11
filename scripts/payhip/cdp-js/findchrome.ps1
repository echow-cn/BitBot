$ErrorActionPreference='Continue'
$paths=@("$env:ProgramFiles\Google\Chrome\Application\chrome.exe","${env:ProgramFiles(x86)}\Google\Chrome\Application\chrome.exe","$env:LOCALAPPDATA\Google\Chrome\Application\chrome.exe","$env:ProgramFiles\Microsoft\Edge\Application\msedge.exe")
foreach($p in $paths){ if(Test-Path $p){ Write-Output ("FOUND="+$p) } }
