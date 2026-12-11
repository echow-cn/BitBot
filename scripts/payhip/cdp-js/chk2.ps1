$ErrorActionPreference='Continue'
Write-Output ('PROCS=' + @(Get-Process chrome -ErrorAction SilentlyContinue).Count)
Write-Output ('NET=' + (((netstat -ano | Select-String ':9222') | ForEach-Object { $_.ToString().Trim() }) -join ' || '))
& cmd /c '"D:\Program Files\nodejs\node.exe" -e "fetch(\"http://127.0.0.1:9222/json/version\").then(r=>r.text()).then(t=>console.log(\"OK\",t.slice(0,120))).catch(e=>console.log(\"ERR\",e.message))" 2>&1'
