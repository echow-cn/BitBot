Get-Process chrome | Where-Object { $_.MainWindowHandle -ne 0 } | Select-Object Id,MainWindowTitle | Format-Table -AutoSize | Out-String -Width 200
