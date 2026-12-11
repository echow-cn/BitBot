#!/bin/bash
# usage: node_run.sh <js> [args...]
cp -a /k/. /tmp/ssh/ 2>/dev/null; chmod 700 /tmp/ssh 2>/dev/null; chmod 600 /tmp/ssh/id_ed25519 2>/dev/null
S="ssh -i /tmp/ssh/id_ed25519 -o IdentitiesOnly=yes -o StrictHostKeyChecking=no -o UserKnownHostsFile=/dev/null -o ConnectTimeout=10 -p 2233 we@192.168.1.49"
CMD="\"D:\\Program Files\\nodejs\\node.exe\" $*"
$S "$CMD" 2>&1
