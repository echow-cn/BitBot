$ErrorActionPreference='Continue'
$root='C:\Users\We'
$base=Join-Path $root 'projects\weestore'
foreach($d in 'scripts','tools','assets','out'){ New-Item -ItemType Directory -Force -Path (Join-Path $base $d) | Out-Null }
$skip=@('organize.ps1')
function MoveExt($exts,$dest){
  foreach($e in $exts){
    Get-ChildItem -Path $root -File -Filter "*.$e" -ErrorAction SilentlyContinue | ForEach-Object {
      if($skip -contains $_.Name){ return }
      $t=Join-Path $dest $_.Name
      if(Test-Path $t){ $t=Join-Path $dest ($_.BaseName+'_dup'+$_.Extension) }
      try { Move-Item $_.FullName $t -Force -ErrorAction Stop } catch { }
    }
  }
}
MoveExt @('js') (Join-Path $base 'scripts')
MoveExt @('b64','bat','ps1','cmd') (Join-Path $base 'tools')
MoveExt @('png','jpg','jpeg','json','txt','log','html') (Join-Path $base 'assets')
'SCRIPTS=' + (Get-ChildItem (Join-Path $base 'scripts') -File -ErrorAction SilentlyContinue).Count
'TOOLS=' + (Get-ChildItem (Join-Path $base 'tools') -File -ErrorAction SilentlyContinue).Count
'ASSETS=' + (Get-ChildItem (Join-Path $base 'assets') -File -ErrorAction SilentlyContinue).Count
'ROOTLEFT=' + (Get-ChildItem -Path $root -File | Where-Object { $_.Name -notlike '.*' } | Select-Object -First 30 | ForEach-Object { $_.Name }) -join ','
