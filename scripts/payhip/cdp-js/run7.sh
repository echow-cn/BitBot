cp -a /k/. /tmp/ssh/ && chmod 700 /tmp/ssh && chmod 600 /tmp/ssh/id_ed25519
S="ssh -i /tmp/ssh/id_ed25519 -o StrictHostKeyChecking=no -o UserKnownHostsFile=/dev/null -p 2233 we@192.168.1.49"
$S 'cmd /c "more > C:\Users\We\tw.b64"' < /in/tw.b64
$S 'certutil -decode C:\Users\We\tw.b64 C:\Users\We\tw.ps1' >/dev/null
$S 'powershell -NoProfile -ExecutionPolicy Bypass -File C:\Users\We\tw.ps1'
$S 'type C:\Users\We\ph2.html' > /out/ph2.html
