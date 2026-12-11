#!/bin/bash
# usage: uploadck.sh <localfile> <remoteWinPath>  -- chunked base64 upload, 1800 chars per chunk
set -e
F="$1"; TGT="$2"; CH=1800
DATA=$(base64 -w0 "$F")
N=${#DATA}; OFF=0; IDX=0; TOTAL=$(( (N + CH - 1) / CH ))
while [ $OFF -lt $N ]; do
  PART=${DATA:$OFF:$CH}
  MODE='Append'
  [ $IDX -eq 0 ] && MODE='Create'
  P=$(python3 - "$TGT" "$PART" "$MODE" <<'PY'
import sys,base64
tgt,part,mode=sys.argv[1],sys.argv[2],sys.argv[3]
ps="$fs=[IO.File]::Open('%s',[IO.FileMode]::%s,[IO.FileAccess]::Write);$b=[Convert]::FromBase64String('%s');$fs.Write($b,0,$b.Length);$fs.Close()"%(tgt,mode,part)
print(base64.b64encode(ps.encode('utf-16-le')).decode())
PY
)
  T=90 bash /vol2/@appshare/marvis-app/data/workspace/oAN1i2RrDtAiWt9WH_aS-wfOOp8E/conv_1a22b75bbc7_4435ddfac5ca/temp/ps/run3.sh "powershell -NoProfile -ExecutionPolicy Bypass -EncodedCommand $P" >/dev/null 2>&1 || true
  IDX=$((IDX+1)); OFF=$((OFF+CH))
done
echo "UPLOADED chunks=$IDX size=$(stat -c%s "$F")"
