#!/usr/bin/env python3
"""psx.py '<powershell script>'  -> 通过 SSH 在 PC 上以 EncodedCommand 执行 PowerShell，返回 UTF-8 输出"""
import base64, subprocess, sys, os

PS = sys.argv[1]
enc = base64.b64encode(PS.encode('utf-16-le')).decode()
cmd = "powershell -NoProfile -ExecutionPolicy Bypass -EncodedCommand " + enc
env = dict(os.environ)
env['T'] = os.environ.get('T', '150')
r = subprocess.run(['bash', os.path.join(os.path.dirname(os.path.abspath(__file__)), 'run3.sh'), cmd],
                   capture_output=True, text=True, env=env)
out = r.stdout
# 去掉 ssh 噪声行
lines = [l for l in out.splitlines() if not l.startswith(('Authenticated', 'Transferred', 'debug1'))]
print('\n'.join(lines))
