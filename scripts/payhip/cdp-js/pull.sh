#!/bin/bash
SRC="$1"; DST="$2"
docker run --rm --entrypoint /bin/sh --network host -v /home/weiie/.ssh:/k:ro -v "$(dirname "$2")":/out whyour/qinglong:latest -c \
"cp -a /k /tmp/ssh && chmod 700 /tmp/ssh && chmod 600 /tmp/ssh/id_ed25519 && scp -i /tmp/ssh/id_ed25519 -o IdentitiesOnly=yes -o StrictHostKeyChecking=no -o UserKnownHostsFile=/dev/null -P 2233 'we@192.168.1.49:$SRC' /out/$(basename "$2")" 2>&1
