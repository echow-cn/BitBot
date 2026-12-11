#!/bin/sh
# 电商运营自动化 统一入口
# 用法：./deploy/bitbot.sh <命令> [参数]
#   ledger up|down|restart|ps|logs|health   项目台账大屏
#   pc up|down                              PC 通道（SSH 隧道，PC 9222 -> NAS 19222）
#   pssh "<命令>"                           在 PC 上执行一次性命令（容器用完即删）
set -u
ROOT=$(cd "$(dirname "$0")/.." && pwd)
cd "$ROOT" || exit 1
[ -f "$ROOT/.env" ] && . "$ROOT/.env"

pssh() {
  ssh_dir="${PC_SSH_DIR:-$HOME/.ssh}"
  [ -n "${PC_HOST:-}" ] && [ -n "${PC_SSH_USER:-}" ] || { echo "请先在 .env 设置 PC_HOST / PC_SSH_USER"; return 1; }
  b64=$(printf '%s' "$1" | base64 | tr -d '\n')
  docker run --rm --network host -v "$ssh_dir":/keys:ro --entrypoint /bin/sh \
    "${PC_CHANNEL_IMAGE:-whyour/qinglong:latest}" -c "
      mkdir -p /tmp/ssh && cp -a /keys/. /tmp/ssh/ && chmod 700 /tmp/ssh && chmod 600 /tmp/ssh/id_ed25519
      CMD=\$(echo '$b64' | base64 -d)
      exec ssh -i /tmp/ssh/id_ed25519 -o BatchMode=yes -o StrictHostKeyChecking=no \
        -o UserKnownHostsFile=/dev/null -o ConnectTimeout=10 \
        -p ${PC_SSH_PORT:-22} ${PC_SSH_USER}@${PC_HOST} \"\$CMD\""
}

cmd=${1:-ps}
shift 2>/dev/null || true

case "$cmd" in
  ledger)
    case "${1:-ps}" in
      up) docker compose up -d --build ledger ;;
      down) docker compose stop ledger ;;
      restart) docker compose restart ledger ;;
      ps) docker compose ps ;;
      logs) docker compose logs -f --tail=100 ledger ;;
      health) curl -s "localhost:${LEDGER_PORT:-18088}/healthz" ;;
      *) echo "ledger up|down|restart|ps|logs|health" ;;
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
    [ $# -ge 1 ] || { echo 'pssh "<命令>"'; exit 1; }
    pssh "$*"
    ;;
  *)
    sed -n '2,7p' "$0"
    ;;
esac
