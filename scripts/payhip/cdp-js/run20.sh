cp -a /k/. /tmp/ssh/ && chmod 700 /tmp/ssh && chmod 600 /tmp/ssh/id_ed25519
S="ssh -i /tmp/ssh/id_ed25519 -o StrictHostKeyChecking=no -o UserKnownHostsFile=/dev/null -p 2233 we@192.168.1.49"
$S 'cmd /c "more > C:\Users\We\r.b64"' < /in/r.b64
$S 'certutil -decode C:\Users\We\r.b64 C:\Users\We\recon.js' >/dev/null
$S '"D:\Program Files\nodejs\node.exe" C:\Users\We\recon.js 2>&1'
$S 'cmd /c "type C:\Users\We\cf_recon.json"' 2>&1
