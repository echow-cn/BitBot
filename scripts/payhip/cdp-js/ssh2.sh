#!/bin/bash
# usage: sshrun.sh 'windows command'   -- single attempt with 3 retries on transient failure
CMD="$1"
for i in 1 2 3 4; do
  OUT=$(docker run --rm --network host -v /home/weiie/.ssh:/k:ro whyour/qinglong:latest /bin/sh -c "cp -a /k /tmp/ssh && chmod 700 /tmp/ssh && chmod 600 /tmp/ssh/id_ed25519 && exec ssh -o IdentitiesOnly=yes -o BatchMode=yes -o StrictHostKeyChecking=no -o UserKnownHostsFile=/dev/null -o LogLevel=ERROR -o ConnectTimeout=10 -p 2233 we@192.168.1.49 \"$CMD\"" 2>&1)
  if echo "$OUT" | grep -q "reset by peer\|Broken pipe\|Connection closed\|kex_exchange\|Permission denied (publickey)\|Connection timed out"; then
    sleep 30
    continue
  fi
  echo "$OUT"
  exit 0
done
echo "SSH_FAILED"
exit 1
