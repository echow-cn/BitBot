cp -a /k/. /tmp/ssh/ && chmod 700 /tmp/ssh && chmod 600 /tmp/ssh/id_ed25519
S="ssh -i /tmp/ssh/id_ed25519 -o StrictHostKeyChecking=no -o UserKnownHostsFile=/dev/null -p 2233 we@192.168.1.49"
$S 'cmd /c "more > E:\Desktop\Login-Payhip.bat"' < /in/login.bat
$S 'cmd /c "dir E:\Desktop\Login-Payhip.bat & type E:\Desktop\Login-Payhip.bat"' 2>&1 | tail -6
