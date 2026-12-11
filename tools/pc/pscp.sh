#!/bin/bash
# pscp.sh <local_file> <remote_win_path>  —— 大文件传输：docker cp 进容器后 scp 到 PC
L="$1"; R="$2"
D=xenodochial_rhodes
docker cp "$L" $D:/tmp/upl.bin >/dev/null 2>&1 || exit 1
timeout 120 docker exec $D sh -c "
cp -a /k /tmp/s 2>/dev/null; chmod 700 /tmp/s; chmod 600 /tmp/s/id_ed25519 2>/dev/null
timeout 90 scp -P 2233 -i /tmp/s/id_ed25519 -o BatchMode=yes -o StrictHostKeyChecking=no -o UserKnownHostsFile=/dev/null /tmp/upl.bin 'we@192.168.1.49:$R' && echo SCPOK && rm -f /tmp/upl.bin" 2>&1 | tail -3
