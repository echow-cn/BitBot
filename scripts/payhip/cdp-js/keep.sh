#!/bin/bash
# usage: keep.sh '<cmd>' <outfile>  -- retries up to 8 times, writes first success to outfile
CMD="$1"; OUT="${2:-/tmp/keep.out}"
: > "$OUT"
for i in $(seq 1 8); do
  R=$(T=100 bash /vol2/@appshare/marvis-app/data/workspace/oAN1i2RrDtAiWt9WH_aS-wfOOp8E/conv_1a22b75bbc7_4435ddfac5ca/temp/ps/run2.sh "$CMD" 2>&1)
  echo "[try $i] $(echo "$R" | head -3 | tr '\n' ' ')" >> "$OUT"
  if echo "$R" | grep -q "Permission denied (publickey)\|reset by peer\|Broken pipe\|Connection closed\|timed out\|SSH_FAILED"; then
    sleep 15
    continue
  fi
  echo "$R" >> "$OUT"
  echo "MARK_SUCCESS" >> "$OUT"
  exit 0
done
echo "MARK_ALLFAIL" >> "$OUT"
exit 1
