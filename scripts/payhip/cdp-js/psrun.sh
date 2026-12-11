#!/bin/bash
# usage: psrun.sh <ps-script-file-or-'-'>   (reads file, runs via powershell -EncodedCommand)
SRC="$1"
if [ "$SRC" = "-" ]; then PS=$(cat); else PS=$(cat "$SRC"); fi
B=$(python3 -c "
import sys,base64
print(base64.b64encode(sys.stdin.read().encode('utf-16-le')).decode())
" <<< "$PS")
T=${T:-120} bash /vol2/@appshare/marvis-app/data/workspace/oAN1i2RrDtAiWt9WH_aS-wfOOp8E/conv_1a22b75bbc7_4435ddfac5ca/temp/ps/run3.sh "powershell -NoProfile -ExecutionPolicy Bypass -EncodedCommand $B" 2>&1 | grep -v "Authenticated\|Warning: Permanently\|Transferred\|Bytes per"
