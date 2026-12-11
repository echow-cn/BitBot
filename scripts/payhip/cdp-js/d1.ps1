$dir = 'C:\Users\We\projects\weestore\scripts'
$names = @('pr.js','pr2.js','pr3.js','an2.js','an3.js','an4.js','an5.js','addnav.js','nav1.js','nav2.js','nav3.js','nav4.js','nav5.js','nav6.js','nav7.js','nav8.js','nav9.js','d1.js','explore.js','ex2.js','chk2.js','chkL.js','bld.js','sug1.js','sug2.js','sug3.js','cp1.js','ls1.js','addcp.js','dlg.js','chkn.js','bts.js','subm.js','sav.js','vchk.js','pgchk.js','navchk_20261211_101743_300.js','vnav_20261211_101214_456.js')
$del = 0; $miss = 0
foreach($n in $names){
  $p = Join-Path $dir $n
  if(Test-Path $p){
    Add-Type -AssemblyName Microsoft.VisualBasic
    [Microsoft.VisualBasic.FileIO.FileSystem]::DeleteFile($p,'OnlyErrorDialogs','SendToRecycleBin')
    $del++
  } else { $miss++ }
}
"RECYCLED=$del MISSING=$miss"
$left = Get-ChildItem $dir -File | Measure-Object
"LEFT_FILES=" + $left.Count
$sz = (Get-ChildItem 'C:\Users\We\payhip-ui' -ErrorAction SilentlyContinue | Measure-Object)
"OLD_PROFILE_EXISTS=" + (Test-Path 'C:\Users\We\payhip-ui')
"NEW_PROFILE_SIZE_MB=" + [math]::Round(((Get-ChildItem 'C:\Users\We\projects\weestore\payhip-ui' -Recurse -File -ErrorAction SilentlyContinue | Measure-Object Length -Sum).Sum/1MB),1)
