#!/bin/bash
# rsh2.sh "<remote cmd>"  —— 通过已在运行的 qinglong 容器 SSH 到 PC(192.168.1.49:2233)
B64=$(printf '%s' "$1" | base64 -w0)
timeout 180 docker exec xenodochial_rhodes sh -c "
cp -a /k /tmp/s 2>/dev/null; chmod 700 /tmp/s; chmod 600 /tmp/s/id_ed25519 2>/dev/null
CMD=\$(echo '$B64' | base64 -d)
timeout 150 ssh -i /tmp/s/id_ed25519 -o BatchMode=yes -o StrictHostKeyChecking=no -o UserKnownHostsFile=/dev/null -o ConnectTimeout=10 -p 2233 we@192.168.1.49 \"\$CMD\"" 2>&1
