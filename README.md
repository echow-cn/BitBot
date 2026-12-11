# BitBot

微信 AI 机器人 + 电商运营自动化，一套代码、一份 compose、一个 Git 仓库统一管理。

由原先散落在 NAS 上的十多个临时容器收敛而来：现在**只保留 2 个常驻容器 + 1 个按需通道**，全部由本目录的 `docker-compose.yml` 统一定义。

---

## 1. 组成

| 服务 | 容器名 | 作用 | 端口 | 是否常驻 |
|---|---|---|---|---|
| panel | `woc-panel` | 微信实例管理面板（创建/启动/备份实例、看日志） | 36080 → 8080 | 是 |
| ledger | `project-ledger` | 项目台账大屏（Payhip 项目/商品/订单/营收/事件看板） | 18088 → 8000 | 是 |
| 微信实例 | `woc-wx-<hash>` | 微信 Linux 客户端（X11 + VNC），机器人代码注入其中 | 3000/3001（内网） | 是 |
| pc-channel | `bitbot-pc-channel` | SSH 隧道：把 Windows 的 Chrome CDP 9222 映射到 NAS 的 19222 | host 网络 | 按需 |

> 微信实例由 panel 通过 docker.sock 动态创建，不在 compose 里写死，避免与 panel 抢同名容器。
> 机器人代码用 `deploy/install.sh` **注入**到运行中的实例里，不重建容器，因此不会掉登录态。

数据流：

```
微信群消息 ──> 实例内解密消息库快照 ──> wx_auto_reply 轮询
                                   └─> ai_reply（DeepSeek / 火山方舟）
                                          └─> web_tools（必应搜索 / 天气）
                                   └─> fast_send / wx_send_api（X11 XTEST 注入发送）
```

## 2. 目录结构

```
BitBot/
├── docker-compose.yml       # 统一编排：panel + ledger + pc-channel
├── .env.example             # 环境变量样例（复制为 .env）
├── src/wxbot/               # 机器人主体（纯标准库，零第三方依赖）
├── services/ledger/         # 项目台账大屏（纯标准库 Python，含 Dockerfile）
├── scripts/payhip/          # Payhip 上架/素材构建脚本（build_*、gen_*）与 CDP 注入 JS
├── assets/
│   ├── products/            # 数字商品交付包（comfyui-pack、sdxl-lora、n8n-templates、video-assets）
│   ├── payhip/              # 商品详情 v2、上架物料 kit、交付包 zip
│   └── marketing/           # 博客封面、Pinterest 竖图、店铺截图、traffic-kit
├── config/
│   ├── config.json          # 真实配置（含 db_key，已被 .gitignore 排除）
│   ├── config.example.json  # 配置模板
│   └── watch_groups.json    # 监听群名单
├── deploy/
│   ├── bitbot.sh            # 统一入口（推荐只用这个）
│   ├── install.sh           # 注入到已有微信容器
│   ├── ctl.sh               # 宿主侧直接执行 wxbot 子命令
│   ├── wxbot-init.sh        # 容器启动钩子（自启守护）
│   └── appex_watch.sh       # 微信小程序弹窗守卫（防抢焦点/占资源）
├── tools/
│   ├── pc/                  # PC 通道工具（SSH 执行、文件推送、CDP 客户端）
│   └── frida/               # 微信内存 hook（提取 db_key 等）
├── docs/                    # 功能说明、使用说明、运维手册、变更记录
│   └── reports/             # 变现路线、Payhip 上架、台账部署等历史报告
└── var/                     # 运行态数据（不进 Git）
    ├── ledger/              # 台账 SQLite（ledger.db + 备份），由 compose 挂载到容器 /data
    └── live_fast/           # 机器人运行时快照
```

## 3. 快速开始

```sh
cd /vol2/@appshare/marvis-app/data/projects/BitBot
cp .env.example .env && vi .env          # 至少改 PANEL_ADMIN_PASSWORD

docker compose up -d panel               # 起面板
docker compose up -d --build ledger      # 起项目台账大屏（18088）
./deploy/install.sh                      # 注入机器人到运行中的微信实例
./deploy/bitbot.sh status                # 看状态
./deploy/bitbot.sh start                 # 上线（向监听群广播）
```

详细步骤见 [docs/使用说明.md](docs/使用说明.md)，功能清单见 [docs/功能说明.md](docs/功能说明.md)。

## 4. 常用命令

| 命令 | 说明 |
|---|---|
| `./deploy/bitbot.sh install` | 注入/更新机器人代码（不掉登录态） |
| `./deploy/bitbot.sh start` / `stop` | 上下线，自动向监听群广播 |
| `./deploy/bitbot.sh status` | 配置、进程、API、在线通知状态汇总 |
| `./deploy/bitbot.sh logs` | 查看守护日志 |
| `./deploy/bitbot.sh recover` | 自愈：缺进程就拉起 |
| `./deploy/bitbot.sh panel up\|down` | 管理面板启停 |
| `./deploy/bitbot.sh pc up\|down` | PC SSH 隧道启停 |
| `./deploy/bitbot.sh pssh "<命令>"` | 在 PC 上执行一次性命令（容器用完即删） |

## 5. 配置说明（config/config.json）

| 字段 | 说明 |
|---|---|
| `mode` | `local`（代码跑在实例内）或 `docker`（宿主侧经 docker exec 操作） |
| `container` | 微信实例容器名 |
| `data_dir` | 实例内微信数据库目录 |
| `db_key` | 微信数据库密钥（64 位 hex），**严禁外传、严禁进 Git** |
| `bot_name` | 机器人在群里的昵称，用于识别 @ |
| `reply_rooms` | 允许自动回复的群（群名 → chatroom id），未登记的群一律不回复 |
| `notify_rooms` | 上下线广播目标群 |
| `deny_rooms` | 禁发群 |
| `ai.provider` | `deepseek` / `ark` / `marvis`，失败可走 `fallback` |
| `poll_seconds` | 消息轮询间隔（默认 2 秒） |

## 6. 资源占用约定（重要）

1. **浏览器用完必须关闭**：PC 与实例内的 Chrome 都会长期占用内存，任务结束立即关闭；不要留多个标签页挂着。
2. **pc-channel 按需启停**：不操作 PC 时 `./deploy/bitbot.sh pc down`，需要时再 `up`。
3. **禁止再手搓临时容器**：以前每个 SSH 动作起一个 qinglong 容器，单个空转 120%+ CPU。统一用 `bitbot.sh pssh`（`docker run --rm`，退出即销毁）。
4. **实例内存上限**：panel 对单实例软限 1500MB、硬限 2500MB，超限自愈。

## 7. Git 规范

- 远端：`git@github.com:echow-cn/BitBot.git`
- 分支：`main`
- 每次提交必须写**中文**备注，格式：

```
<模块>: <做了什么>

- 变更点 1
- 变更点 2
```

示例：

```
wxbot: 修复 fast_send 群名匹配误判

- 群名改为全等匹配，避免"研发的[發]"命中"研发的[發]2"
- 发送失败时补充 message 库回查日志
```

`config/config.json`、`var/`、`vendor/`、`__pycache__/`、截图类 png 均已在 `.gitignore` 中排除。

## 8. 故障排查

| 现象 | 处理 |
|---|---|
| 群里 @ 无回复 | `bitbot.sh status` 看进程与 API；`logs` 看报错；`recover` 拉起 |
| 机器人重复回复 | 检查是否起了多个 supervisor：`docker exec <实例> pgrep -af wxbot` |
| 发送成功但没收到 | 查禁发名单与实例网络；用 `pssh` 检查微信窗口是否被弹窗遮挡 |
| 面板打不开 | `docker compose ps`；确认 36080 未被占用 |
| PC 连不上 | `bitbot.sh pc up`；确认 PC 的 SSH(2233) 与 Chrome CDP(9222) 已开 |

## 9. PC 执行机目录（Windows）

PC 侧不作为仓库主体，仅作为执行机，所有产出按项目归置在 `C:\Users\We\projects\weestore\`：

| 目录 | 内容 | 是否入库 |
|---|---|---|
| `scripts/` | 临时 PowerShell/JS 脚本、`probe.js` 等 | 否，源码以本仓库 `scripts/` 为准 |
| `tools/` | `eval.js`（CDP 执行）、本地工具副本 | 否，仓库 `tools/pc/` 为准 |
| `assets/` | `legacy-root`、`previews2` 图片素材 | 否，已归档到 `assets/marketing/` |
| `out/` | `dist/*.zip` 商品交付包、店铺预览图 | 否，已归档到 `assets/payhip/`、`assets/products/` |
| `pk-src/` | 商品源包（封面 png、preorder/正式 zip、`products.json`、`addproduct.js`） | 否，与 `assets/products/` 重复，仅本机保留 |
| `payhip-ui/`、`payhip-ui2/` | Chrome 用户数据目录（登录态/CDP 用） | 否，含 Cookie，严禁入库 |

规则：PC 只做执行与浏览器自动化，任何需要长期保存的产出都在本仓库对应目录落一份。
