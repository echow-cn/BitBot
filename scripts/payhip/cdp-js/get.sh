#!/bin/bash
# usage: get.sh <win-path> <local-dest>
docker run --rm --entrypoint /bin/sh --network host \
  -v /home/weiie/.ssh:/k:ro -v /tmp/pull:/out whyour/qinglong:latest -c \
  "cp -a /k /tmp/ssh && chmod 700 /tmp/ssh && chmod 600 /tmp/ssh/id_ed25519 && scp -i /tmp/ssh/id_ed25519 -o IdentitiesOnly=yes -o StrictHostKeyChecking=no -o UserKnownHostsFile=/dev/null -P 2233 'we@192.168.1.49:$1' /out/$2" 2>&1
