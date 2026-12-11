#!/bin/sh
# BitBot 统一入口
# 用法：./deploy/bitbot.sh <命令> [参数]
#   install [容器]      把机器人代码注入微信实例（不重建、不掉登录态）
#   start | stop        机器人上下线（会向监听群广播）
#   status              运行状态
#   logs                查看守护日志
#   panel up|down|ps    管理面板（docker compose）
#   pc up|down          PC 通道（SSH 隧道，9222 -> 19222）
#   pssh "<命令>"       在 PC 上执行一次性命令（容器用完即删，不留资源）
#   recover             自愈检查（缺进程就拉起）
set -u
ROOT=$(cd "$(dirname "$0")/.." && pwd)
cd "$ROOT" || exit 1
[ -f "$ROOT/.env" ] && . "$ROOT/.env"

# 自动探测微信实例容器
detect_ct() {
  if [ -n "${WX_CT:-}" ]; then echo "$WX_CT"; return; fi
  docker ps --filter "name=woc-wx-" --format '{{.Names}}' | grep -v -- '-old$' | head -1
}

CT=$(detect_ct)
LAST_BIN="${WX_LAST_BIN:-/config/wechat/opt/wechat/wechat}"

run_in_ct() {
  docker exec -u abc "$CT" sh -c "cd /config/wxbot && PYTHONPATH=/config/wxbot/src:/config/wxbot/vendor WX_MODE=local python3 -m wxbot $*"
}

pssh() {
  ssh_dir="${PC_SSH_DIR:-/home/weiie/.ssh}"
  b64=$(printf '%s' "$1" | base64 | tr -d '\n')
  docker run --rm --network host -v "$ssh_dir":/keys:ro --entrypoint /bin/sh \
    "${PC_CHANNEL_IMAGE:-whyour/qinglong:latest}" -c "
      mkdir -p /tmp/ssh && cp -a /keys/. /tmp/ssh/ && chmod 700 /tmp/ssh && chmod 600 /tmp/ssh/id_ed25519
      CMD=\$(echo '$b64' | base64 -d)
      exec ssh -i /tmp/ssh/id_ed25519 -o BatchMode=yes -o StrictHostKeyChecking=no \
        -o UserKnownHostsFile=/dev/null -o ConnectTimeout=10 \
        -p ${PC_SSH_PORT:-2233} ${PC_SSH_USER:-we}@${PC_HOST:-192.168.1.49} \"\$CMD\""
}

cmd=${1:-status}
shift 2>/dev/null || true

case "$cmd" in
  install)
    sh "$ROOT/deploy/install.sh" "${1:-$CT}"
    ;;
  start|stop|notify)
    [ -n "$CT" ] || { echo "未找到微信实例容器"; exit 1; }
    run_in_ct "$cmd $*"
    ;;
  status)
    [ -n "$CT" ] || { echo "未找到微信实例容器"; exit 1; }
    run_in_ct status
    ;;
  recover)
    [ -n "$CT" ] || { echo "未找到微信实例容器"; exit 1; }
    run_in_ct keeper
    ;;
  logs)
    docker exec "$CT" sh -c 'tail -n 80 /config/wxbot/var/supervisor.log 2>/dev/null; tail -n 40 /config/wxbot/var/auto_reply.log 2>/dev/null'
    ;;
  panel)
    case "${1:-up}" in
      up) docker compose up -d panel ;;
      down) docker compose stop panel ;;
      ps) docker compose ps ;;
      *) echo "panel up|down|ps" ;;
    esac
    ;;
  pc)
    case "${1:-up}" in
      up) docker compose up -d pc-channel ;;
      down) docker compose stop pc-channel ;;
      *) echo "pc up|down" ;;
    esac
    ;;
  pssh)
    [ $# -ge 1 ] || { echo "pssh \"<命令>\""; exit 1; }
    pssh "$*"
    ;;
  *)
    sed -n '2,15p' "$0"
    ;;
esac
