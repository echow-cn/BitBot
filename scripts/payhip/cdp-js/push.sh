#!/bin/bash
# usage: push.sh <local-file> <windows-path>
SRC="$1"; DST="$2"
DIR=$(dirname "$SRC"); BASE=$(basename "$SRC")
docker run --rm --entrypoint /bin/sh --network host \
  -v /home/weiie/.ssh:/k:ro -v "$DIR":/ps:ro whyour/qinglong:latest -c \
  "cp -a /k /tmp/ssh && chmod 700 /tmp/ssh && chmod 600 /tmp/ssh/id_ed25519 && scp -i /tmp/ssh/id_ed25519 -o IdentitiesOnly=yes -o StrictHostKeyChecking=no -o UserKnownHostsFile=/dev/null -P 2233 /ps/$BASE 'we@192.168.1.49:$DST'" 2>&1
