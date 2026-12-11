#!/bin/bash
# usage: pc.sh '<cmd for windows cmd>'
docker run --rm --entrypoint /bin/sh --network host -v /home/weiie/.ssh:/k:ro whyour/qinglong:latest -c \
"cp -a /k /tmp/ssh && chmod 700 /tmp/ssh && chmod 600 /tmp/ssh/id_ed25519 && ssh -i /tmp/ssh/id_ed25519 -o IdentitiesOnly=yes -o BatchMode=yes -o StrictHostKeyChecking=no -o UserKnownHostsFile=/dev/null -o ConnectTimeout=8 -p 2233 we@192.168.1.49 $1" 2>&1
