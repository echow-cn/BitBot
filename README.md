# BitBot

Payhip 数字商品运营自动化：项目台账大屏、商品与素材构建脚本、Windows 执行机（Chrome CDP）通道，一个仓库统一管理。

> 本仓库只包含本会话的电商运营与交付链路。微信 AI 机器人是另一个独立项目（`WeChatWxBot`），代码与文档均不在此仓库。

---

## 1. 组成

| 服务 | 容器名 | 作用 | 端口 | 是否常驻 |
|---|---|---|---|---|
| ledger | `project-ledger` | 项目台账大屏（项目/商品/订单/营收/事件看板） | 18088 → 8000 | 是 |
| pc-channel | `bitbot-pc-channel` | SSH 隧道：Windows 的 Chrome CDP 9222 → NAS 19222 | host | 按需 |

- 台账为纯标准库 Python（`http.server` + `sqlite3` + SSE），镜像基于 `python:3.12-slim`，无第三方依赖。
- PC 通道只负责打通隧道，浏览器自动化由仓库内 `tools/pc/` 通过 CDP 执行，任务结束即关闭 Chrome。

## 2. 目录结构

```
BitBot/
├── docker-compose.yml       # 编排：ledger + pc-channel
├── .env.example             # 环境变量样例（仅占位值）
├── services/ledger/         # 台账大屏源码（main.py、static/、Dockerfile）
├── scripts/payhip/
│   ├── build/               # 商品包构建（ComfyUI、LoRA、n8n、视频、提示词库、商品控制台）
│   ├── gen/                 # 封面、hero、Pinterest、favicon 等素材生成
│   └── cdp-js/              # 注入 Payhip 后台的 CDP 脚本（详情、FAQ、交叉销售等）
├── assets/
│   ├── products/            # 数字商品交付包（comfyui-pack、sdxl-lora、n8n-templates、video-assets）
│   ├── payhip/              # 商品详情 v2、上架 kit、交付包 zip
│   └── marketing/           # 博客封面、Pinterest 竖图、店铺截图、traffic-kit
├── tools/pc/                # PC 通道工具（SSH 执行、文件推送、CDP 客户端）
├── deploy/bitbot.sh         # 统一入口（ledger / pc / pssh）
├── docs/                    # 功能说明、使用说明、运维手册、变更记录、历史报告
└── var/ledger/              # 台账数据（SQLite，不进 Git）
```

## 3. 快速开始

```sh
cd /vol2/@appshare/marvis-app/data/projects/BitBot
cp .env.example .env && vi .env           # 填 PC_HOST/PC_SSH_USER，改台账令牌
./deploy/bitbot.sh ledger up              # 起台账（18088）
curl -s localhost:18088/healthz           # {"ok": true}
./deploy/bitbot.sh pc up                  # 需要操作 PC 时再开隧道
```

详细步骤见 [docs/使用说明.md](docs/使用说明.md)，功能清单见 [docs/功能说明.md](docs/功能说明.md)。

## 4. 常用命令

| 命令 | 说明 |
|---|---|
| `./deploy/bitbot.sh ledger up\|down\|restart\|logs\|health` | 台账启停、日志、健康检查 |
| `./deploy/bitbot.sh pc up\|down` | PC 隧道启停（不用就关，省资源） |
| `./deploy/bitbot.sh pssh "<命令>"` | 在 PC 上执行一次性命令（`docker run --rm`，退出即销毁） |
| `NAV_URL=<url> node tools/pc/eval.js < js` | 经隧道在已开标签执行 JS |
| `python3 scripts/payhip/build/build_*.py` | 重建商品交付包 |
| `python3 scripts/payhip/gen/gen_*.py` | 重新生成封面与营销图 |

## 5. 台账数据与鉴权

- 数据：`var/ledger/ledger.db`，备份直接复制该文件。
- 登录：`POST /api/login` 携带 `VIEW_TOKEN` 换 cookie；写接口用 `ADMIN_TOKEN`；两值都在 `.env`，不进 Git、不写进文档。
- Webhook：`POST /webhook/payhip`（`WEBHOOK_SECRET` 可选校验），订单实时入库。
- 外网：`https://app.echow.cn/` 反代到 18088。

## 6. 资源约定

1. **浏览器用完必须关闭**：PC 上 Chrome 长期占用内存，任务结束立即 `Stop-Process`，不留多标签。
2. **pc-channel 按需启停**：不操作 PC 时 `pc down`。
3. **禁止手搓临时容器**：一次 SSH 起一个容器会空转 100%+ CPU，统一用 `pssh`（`--rm`）。
4. 大体积素材（`video-assets/`、`kit/dist/`、`*.mp4`、`*.zip`）只在本机保留，不进 Git。

## 7. PC 执行机目录（Windows）

PC 只作为执行机，所有产出按项目归置在 `C:\Users\We\projects\weestore\`：

| 目录 | 内容 | 是否入库 |
|---|---|---|
| `scripts/` | 临时 PowerShell/JS 脚本 | 否，源码以本仓库 `scripts/` 为准 |
| `tools/` | `eval.js`、本地工具副本 | 否，仓库 `tools/pc/` 为准 |
| `assets/` | 图片素材 | 否，已归档到 `assets/marketing/` |
| `out/` | `dist/*.zip`、店铺预览图 | 否，已归档到 `assets/payhip/`、`assets/products/` |
| `pk-src/` | 商品源包（封面、zip、`products.json`、`addproduct.js`） | 否，与 `assets/products/` 重复 |
| `payhip-ui/`、`payhip-ui2/` | Chrome 用户数据（登录态/CDP） | 否，含 Cookie，严禁入库 |

## 8. Git 规范

- 远端：`git@github.com:echow-cn/BitBot.git`，分支 `main`
- 提交备注用中文，格式：

```
<模块>: <做了什么>

- 变更点 1
- 变更点 2
```

`.env`、`var/`、`__pycache__/`、大体积素材已在 `.gitignore` 排除。

## 9. 当前进度

- 仓库已推送至 `origin/main`，台账服务运行正常（`/healthz`、外网可访问）。
- Payhip 后台登录态失效，Cross-Sell 第三条复核与真实支付验证被阻塞，需重新登录后继续。
- 流量投放与复盘未开始。
