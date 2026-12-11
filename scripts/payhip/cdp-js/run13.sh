cp -a /k/. /tmp/ssh/ && chmod 700 /tmp/ssh && chmod 600 /tmp/ssh/id_ed25519
S="ssh -i /tmp/ssh/id_ed25519 -o StrictHostKeyChecking=no -o UserKnownHostsFile=/dev/null -p 2233 we@192.168.1.49"
$S 'schtasks /delete /tn MarvisPayhipLogin /f' 2>&1
$S 'powershell -NoProfile -Command "$p=(Get-ItemProperty \"HKCU:\Software\Microsoft\Windows\CurrentVersion\Explorer\User Shell Folders\").Desktop; Write-Output (\"DESKTOP=\"+$p)"'
