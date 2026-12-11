#!/bin/bash
# scpdown.sh <remoteWinPath> <localDir>
docker run --rm --entrypoint /bin/sh --network host -v /home/weiie/.ssh:/k:ro -v "$2":/dst whyour/qinglong:latest -c "
cp -r /k /root/.ssh 2>/dev/null; chmod 700 /root/.ssh; chmod 600 /root/.ssh/id_ed25519
scp -o StrictHostKeyChecking=no -o ConnectTimeout=10 -P 2233 -i /root/.ssh/id_ed25519 'we@192.168.1.49:$1' /dst/" 2>&1
