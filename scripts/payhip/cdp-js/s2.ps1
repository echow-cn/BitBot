$dir='C:\Users\We\projects\weestore\scripts'
$all=Get-ChildItem $dir -File
"TOTAL=" + $all.Count
$all | Group-Object {$_.LastWriteTime.ToString('MM-dd')} | Sort-Object Name | ForEach-Object { "D=" + $_.Name + " N=" + $_.Count }
"NAMES_OLD=" + (($all | Where-Object {$_.LastWriteTime -lt '2026-12-11'} | Select-Object -ExpandProperty Name) -join ',')
