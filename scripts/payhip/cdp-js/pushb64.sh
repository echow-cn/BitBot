#!/bin/bash
# usage: pushb64.sh <localfile> [remotename]
F="$1"; B="${2:-$(basename "$1")}"
B64=$(base64 -w0 "$F")
PS="powershell -NoProfile -Command \"[IO.File]::WriteAllBytes('C:\\Users\\We\\$B',[Convert]::FromBase64String('$B64'))\""
T=90 bash /vol2/@appshare/marvis-app/data/workspace/oAN1i2RrDtAiWt9WH_aS-wfOOp8E/conv_1a22b75bbc7_4435ddfac5ca/temp/ps/run3.sh "$PS" 2>&1 | grep -v "Authenticated\|Warning\|Transferred\|Bytes per"
