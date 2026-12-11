$ErrorActionPreference='Continue'
foreach($c in @('python','python3','node','py')){ $r = & cmd /c "where $c 2>NUL"; if($r){ Write-Output ("HAS_$c=" + ($r -join ';')) } else { Write-Output ("NO_$c") } }
& cmd /c "python --version 2>&1" | ForEach-Object { Write-Output ("PYVER=" + $_) }
& cmd /c "node -v 2>&1" | ForEach-Object { Write-Output ("NODEVER=" + $_) }
