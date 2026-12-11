#!/bin/bash
# push2.sh <local_file> <remote_win_path>  —— 通过 SSH base64 写入 PC
L="$1"; R="$2"
B64=$(base64 -w0 "$L")
CMD="powershell -NoProfile -Command \"[IO.File]::WriteAllBytes('$R',[Convert]::FromBase64String('$B64')); (Get-Item '$R').Length\""
B2=$(printf '%s' "$CMD" | base64 -w0)
timeout 120 docker exec xenodochial_rhodes sh -c "
cp -a /k /tmp/s 2>/dev/null; chmod 700 /tmp/s; chmod 600 /tmp/s/id_ed25519 2>/dev/null
C=\$(echo '$B2' | base64 -d)
timeout 90 ssh -i /tmp/s/id_ed25519 -o BatchMode=yes -o StrictHostKeyChecking=no -o UserKnownHostsFile=/dev/null -o ConnectTimeout=10 -p 2233 we@192.168.1.49 \"\$C\"" 2>&1
