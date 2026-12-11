Add-Type -AssemblyName Microsoft.VisualBasic
$dir='C:\Users\We\projects\weestore\tools'
$keepPs=@('organize.ps1','launch.ps1','launch2.ps1','cdp.ps1')
$t = Get-ChildItem $dir -File | Where-Object { ($_.Extension -eq '.b64') -or ($_.Extension -eq '.ps1' -and $keepPs -notcontains $_.Name) }
$n=0
foreach($f in $t){ [Microsoft.VisualBasic.FileIO.FileSystem]::DeleteFile($f.FullName,'OnlyErrorDialogs','SendToRecycleBin'); $n++ }
"RECYCLED3=$n"
"TOOLS_LEFT=" + ((Get-ChildItem $dir -File | Select-Object -ExpandProperty Name) -join ',')
