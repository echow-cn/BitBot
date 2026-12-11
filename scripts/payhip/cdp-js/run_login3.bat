@echo off
cd /d C:\Users\We
taskkill /f /im chrome.exe > nul 2>&1
timeout /t 2 > nul
set PH_EMAIL=210733723@qq.com
set PH_PASS=yy930814
set PH_CODE=707053
start "" "C:\Program Files\Google\Chrome\Application\chrome.exe" --headless=new --disable-gpu --no-sandbox --disable-blink-features=AutomationControlled --user-data-dir=C:\Users\We\cfprof7 --proxy-server=http://127.0.0.1:7897 --window-size=1440,1200 --remote-debugging-port=9222 --remote-allow-origins=* --user-agent="Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36" about:blank
timeout /t 8 > nul
node login3.js > C:\Users\We\login3.log 2>&1
type C:\Users\We\login3.log
