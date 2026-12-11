#!/bin/sh
# 宿主侧控制脚本：在微信容器内执行 wxbot 子命令
# 用法：./deploy/ctl.sh start|stop|running|status|notify start|notify stop
set -u
CT=${WX_CT:-$(docker ps --filter "name=woc-wx-" --format '{{.Names}}' | grep -v -- '-old$' | head -1)}
CMD=${*:-running}
docker exec -u abc "$CT" sh -c "cd /config/wxbot && PYTHONPATH=/config/wxbot/src:/config/wxbot/vendor WX_MODE=local python3 -m wxbot $CMD"
