#!/bin/bash
# usage: run3.sh '<windows cmd>'  -- mirrors the working probe config
CMD="$1"
timeout "${T:-120}" docker run --rm --network host --entrypoint /bin/sh \
  -v /home/weiie/.ssh:/k:ro -v /vol2/@appshare/marvis-app/data/workspace/oAN1i2RrDtAiWt9WH_aS-wfOOp8E/conv_1a22b75bbc7_4435ddfac5ca/temp/ps:/w:ro \
  whyour/qinglong:latest -c \
  "cp -a /k /tmp/ssh && chmod 700 /tmp/ssh && chmod 600 /tmp/ssh/id_ed25519 && exec ssh -v -o IdentitiesOnly=yes -o BatchMode=yes -o StrictHostKeyChecking=no -o UserKnownHostsFile=/dev/null -i /tmp/ssh/id_ed25519 -p 2233 we@192.168.1.49 \"$CMD\"" 2>&1 | grep -v "^debug1:"
