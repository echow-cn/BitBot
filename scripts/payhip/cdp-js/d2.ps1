Add-Type -AssemblyName Microsoft.VisualBasic
$dir='C:\Users\We\projects\weestore\scripts'
$keep=@('addcp2.js','pub.js','vnav.js','navchk.js')
$targets = Get-ChildItem $dir -File | Where-Object { ($_.LastWriteTime -lt '2026-12-11') -or ($keep -notcontains $_.Name) }
$n=0
foreach($f in $targets){ [Microsoft.VisualBasic.FileIO.FileSystem]::DeleteFile($f.FullName,'OnlyErrorDialogs','SendToRecycleBin'); $n++ }
"RECYCLED2=$n"
"LEFT=" + ((Get-ChildItem $dir -File | Select-Object -ExpandProperty Name) -join ',')
