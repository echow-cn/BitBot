#!/bin/bash
# usage: pcps.sh <local.ps1>
B64=$(iconv -f UTF-8 -t UTF-16LE "$1" | base64 -w0)
exec "$(dirname "$0")/pc.sh" "'powershell -NoProfile -ExecutionPolicy Bypass -EncodedCommand $B64'"
