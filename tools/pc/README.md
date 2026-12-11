# tools/pc —— PC 通道工具

用于从 NAS 操作 Windows 主机（192.168.1.49:2233）。

| 文件 | 用法 | 说明 |
|---|---|---|
| `psx.py` | `python3 psx.py '<PowerShell 脚本>'` | 自动 UTF-16LE + Base64，中文不乱码 |
| `run3.sh` | `bash run3.sh '<远端命令>'` | 底层：一次性容器挂私钥，执行完即销毁 |
| `pscp.sh` | `bash pscp.sh <本地文件> <Windows 路径>` | 大文件上传 |
| `pushrel.sh` | `bash pushrel.sh <本地文件> [scripts\|tools\|assets\|out]` | 小文件直推，落到 `C:\Users\We\projects\weestore\` |
| `cdp.js` | `node cdp.js` | Chrome DevTools Protocol 客户端（默认连 127.0.0.1:9222） |

约定：

1. PC 侧产物一律进 `C:\Users\We\projects\weestore\`，不散落用户目录。
2. 走隧道时（`bitbot.sh pc up`），把脚本里的 `127.0.0.1:9222` 换成 `127.0.0.1:19222`。
3. 用完关浏览器：`Get-Process chrome | Stop-Process -Force`。
4. 不在 NAS 上常驻任何执行容器；需要常量连接才用 `bitbot.sh pc up`。
