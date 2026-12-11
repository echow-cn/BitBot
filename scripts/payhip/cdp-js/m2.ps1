$old = '--user-data-dir=C:\Users\We\payhip-ui'
$new = '--user-data-dir=C:\Users\We\projects\weestore\payhip-ui'
$t = Get-ScheduledTask -TaskName 'ChromeCDP'
$arg = $t.Actions[0].Arguments
if ($arg -notlike "*$new*") { $arg = $arg.Replace($old, $new) }
"TRYARG=" + $arg
try {
  $act = New-ScheduledTaskAction -Execute $t.Actions[0].Execute -Argument $arg
  Set-ScheduledTask -TaskName 'ChromeCDP' -Action $act -ErrorAction Stop | Out-Null
  "SET=OK"
} catch {
  "SET=FAIL " + $_.Exception.Message
}
"NOW=" + (Get-ScheduledTask -TaskName 'ChromeCDP').Actions[0].Arguments
