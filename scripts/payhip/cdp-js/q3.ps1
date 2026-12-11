$t = Get-ScheduledTask -TaskName 'ChromeCDP'
"ARGS=" + $t.Actions[0].Arguments
"EXEC=" + $t.Actions[0].Execute
"STATE=" + $t.State
"SIZE=" + [math]::Round((Get-ChildItem 'C:\Users\We\projects\weestore\payhip-ui' -Recurse -File -ErrorAction SilentlyContinue | Measure-Object Length -Sum).Sum/1MB,1) + 'MB'
