#!/bin/bash
# usage: push3.sh localfile  -> uploads to C:/Users/We/<basename>
F="$1"; B=$(basename "$F")
timeout 120 docker run --rm --network host --entrypoint /bin/sh \
  -v /home/weiie/.ssh:/k:ro -v /vol2/@appshare/marvis-app/data/workspace/oAN1i2RrDtAiWt9WH_aS-wfOOp8E/conv_1a22b75bbc7_4435ddfac5ca/temp/ps:/w:ro \
  whyour/qinglong:latest -c \
  "cp -a /k /tmp/ssh && chmod 700 /tmp/ssh && chmod 600 /tmp/ssh/id_ed25519 && exec scp -o IdentitiesOnly=yes -o BatchMode=yes -o StrictHostKeyChecking=no -o UserKnownHostsFile=/dev/null -P 2233 /w/$B we@192.168.1.49:C:/Users/We/$B" 2>&1
