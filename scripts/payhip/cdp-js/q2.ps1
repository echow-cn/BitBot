$p = Get-CimInstance Win32_Process -Filter "Name='chrome.exe'"
$main = $p | Where-Object { $_.CommandLine -notmatch '--type=' }
"MAINS=" + ($main | Measure-Object).Count
$main | ForEach-Object { "M|" + $_.ProcessId + "|" + ($_.CommandLine -replace '\s+',' ').Substring(0,[Math]::Min(160,$_.CommandLine.Length)) }
