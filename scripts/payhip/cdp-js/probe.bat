@echo off
if not exist C:\t mkdir C:\t
wmic process where "name='chrome.exe'" get ProcessId,CommandLine /format:list > C:\t\cmdline.txt 2>&1
netstat -an > C:\t\net.txt 2>&1
tasklist > C:\t\tl.txt 2>&1
echo DONE
