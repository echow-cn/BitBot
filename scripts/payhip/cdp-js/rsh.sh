#!/bin/bash
# rsh.sh <remote command>  —— 通过 alpine docker 用 NAS 上的私钥 SSH 到 PC
B64=$(printf '%s' "$1" | base64 -w0)
docker run --rm --entrypoint /bin/sh --network host -v /home/weiie/.ssh:/k:ro whyour/qinglong:latest -c "
cp -r /k /root/.ssh 2>/dev/null; chmod 700 /root/.ssh; chmod 600 /root/.ssh/id_ed25519
CMD=\$(echo '$B64' | base64 -d)
ssh -o StrictHostKeyChecking=no -o ConnectTimeout=10 -p 2233 we@192.168.1.49 \"\$CMD\"" 2>&1
