#!/bin/bash
# usage: sshrun.sh '<windows cmd>'  -- retries on connection reset
CMD="$1"
for i in 1 2 3 4 5; do
  OUT=$(docker run --rm --entrypoint /bin/sh --network host -v /home/weiie/.ssh:/k:ro whyour/qinglong:latest -c "cp -a /k /tmp/s && chmod 600 /tmp/s/id_ed25519 && ssh -o IdentitiesOnly=yes -o BatchMode=yes -o StrictHostKeyChecking=no -o UserKnownHostsFile=/dev/null -o LogLevel=ERROR -o ConnectTimeout=8 -p 2233 we@192.168.1.49 '$CMD'" 2>&1)
  if echo "$OUT" | grep -q "Connection reset by peer\|Broken pipe\|Connection closed\|kex_exchange\|Permission denied (publickey)"; then
    sleep $((i*15))
    continue
  fi
  echo "$OUT"
  exit 0
done
echo "SSH_FAILED"
exit 1
