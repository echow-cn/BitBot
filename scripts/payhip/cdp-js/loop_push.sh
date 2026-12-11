#!/bin/bash
for i in $(seq 1 25); do
  O=$(bash push3.sh pmenu.js 2>&1)
  if ! echo "$O" | grep -q "denied\|reset by peer\|Connection closed"; then echo "PUSH_OK try=$i" > /tmp/push.log; exit 0; fi
  echo "try $i fail" >> /tmp/push.log
  sleep 12
done
echo "PUSH_FAIL" >> /tmp/push.log
