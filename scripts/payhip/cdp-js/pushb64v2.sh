#!/bin/bash
# usage: pushb64.sh <localfile> [remotename]  -- writes via powershell -EncodedCommand
F="$1"; B="${2:-$(basename "$1")}"
PSB64=$(python3 - "$F" "$B" <<'PY'
import sys,base64
f,b=sys.argv[1],sys.argv[2]
data=base64.b64encode(open(f,'rb').read()).decode()
ps="[IO.File]::WriteAllBytes('C:\\Users\\We\\%s',[Convert]::FromBase64String('%s'))"%(b,data)
print(base64.b64encode(ps.encode('utf-16-le')).decode())
PY
)
T=120 bash /vol2/@appshare/marvis-app/data/workspace/oAN1i2RrDtAiWt9WH_aS-wfOOp8E/conv_1a22b75bbc7_4435ddfac5ca/temp/ps/run3.sh "powershell -NoProfile -EncodedCommand $PSB64" 2>&1 | grep -v "Authenticated\|Warning: Permanently\|Transferred\|Bytes per"
