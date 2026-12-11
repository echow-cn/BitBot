---
AIGC:
    Label: "1"
    ContentProducer: 001191440300708461136T1XGW3
    ProduceID: 7167bbef6086701abaa577b3ff6a4c11_e96017a2ed7411f1b0c5525400cd780f
    ReservedCode1: 8r62azke46znRrM0gLkcFxzwFlX2+8v3/yfFZ7t+M84CUN17yLPFE1p+mY5t/ocovtHhZJhy78gKUmgC/PCPgyvt+XThZZAiz0Pwsgai/QjmGJhEc9UYN5Xy+Wk2lMff21Wp9TFsBQM6GYgTE4G2iZUURp72WkYVGItHCA+mYYC7DN3oC2TxXj8UPvg=
    ContentPropagator: 001191440300708461136T1XGW3
    PropagateID: 7167bbef6086701abaa577b3ff6a4c11_e96017a2ed7411f1b0c5525400cd780f
    ReservedCode2: 8r62azke46znRrM0gLkcFxzwFlX2+8v3/yfFZ7t+M84CUN17yLPFE1p+mY5t/ocovtHhZJhy78gKUmgC/PCPgyvt+XThZZAiz0Pwsgai/QjmGJhEc9UYN5Xy+Wk2lMff21Wp9TFsBQM6GYgTE4G2iZUURp72WkYVGItHCA+mYYC7DN3oC2TxXj8UPvg=
---

# Payhip 上架标准流程（SOP v1.0）

> 建立日期：2026-12-01
> 适用：本账号全部数字商品（5 个 SKU，后续新品沿用同一流程）
> 配套：`上架操作台.html`（逐字段一键复制 + 勾选进度）

---

## 一、自动化边界（先说清不可绕的部分）

| 环节 | 能否自动 | 依据 |
|---|---|---|
| 创建/编辑商品 | ❌ 不能 | Payhip 公开 API 只有 Coupon 与 License Key 两组资源，无商品创建端点 |
| 上传交付文件、封面、定价 | ❌ 不能 | 仅后台 dashboard 支持 |
| 创建优惠码 | ✅ 能 | API `POST /api/v2/coupons` |
| 生成/校验 License Key | ✅ 能 | API License 组 |
| 收款 | ✅ 自动 | PayPal 直连 |
| 交付（发下载链接） | ✅ 自动 | Payhip 内置，付款后即时 |
| 订单记账 | ✅ 自动 | Webhook → `https://app.echow.cn/webhook/payhip` |
| 数据看板 | ✅ 自动 | `https://app.echow.cn/`（token `yy930814`） |

**另一条硬阻塞**：云端主机出口 IP（223.88.36.243）已被 Payhip 的 Cloudflare WAF 列入黑名单，任何云端浏览器访问都返回 "You have been blocked"（Ray ID a6316db3ec6a0ffd）。因此"从服务器直接代点"这条路走不通。

**结论**：商品创建这一次点击，必须发生在「非黑名单网络 + 已登录态」的环境里。可选三种落地方式，见第三节。

---

## 二、标准上架流程（人工 8 步，单商品约 3 分钟）

1. 后台入口：`https://payhip.com/` → 右上 Log in → Dashboard → **Products → Add new product → Digital product**
2. 依次粘贴（全部取自 `上架操作台.html` 的复制按钮）：
   - Product title（英文，含关键词 ComfyUI / LoRA / n8n / Prompt）
   - Subtitle
   - Description
   - Price（USD）
   - Tags（逗号分隔）
3. 上传 **Product image**：`covers/<slug>_cover.png`（1200×630）
4. 上传 **Product file**：`dist/<slug>_v1.0.zip`；单文件 >5 GB 时改用外链交付（Video Assets 属此类）
5. 交付设置：勾选 **Instant delivery**；预售品填写 delivery note（"first batch within 5 business days"）
6. 发布：Status 设 **Public**（预售品可先 Private + Coupon 定向发放）
7. 绑定项目归属：标题必须含项目关键词，看板按「项目名 → SKU 名 → 关键词」三级匹配归单
8. 上架后验证：
   - `https://app.echow.cn/` 商品出现在对应项目下
   - `GET https://app.echow.cn/api/hooks/last`（带登录 Cookie）确认无异常回调
   - 用 100% Coupon 自测一单，确认订单流、金额、项目归属正确，再作废该单

### 首发顺序（按可交付性）
| 顺序 | SKU | 价格 | 状态 | 说明 |
|---|---|---|---|---|
| 1 | prompt-lib | 9 USD | 可立即上架 | 成品 zip 已就绪，作引流品 |
| 2 | comfyui-pack | 19 USD | 待补货 | workflows/*.json 为空，需 PC 端 ComfyUI 产出 |
| 3 | sdxl-lora | 12 / 35 USD | 待补货 | .safetensors 待训练或采购 |
| 4 | video-assets | 15 USD | 预售 | 首批 5 工作日内交付 |
| 5 | n8n-templates | 25 USD | 预售 | JSON + 安装 PDF 待打包 |

### 优惠码（上架同步创建）
- `EARLY40`：video-assets，40% off，限首 50 单
- `EARLY25`：n8n-templates，25% off
- 创建方式：后台 Coupons 或 API（`POST /api/v2/coupons`，Key 在 `temp/.secrets/payhip.env`，权限 600）

---

## 三、让这条流程以后真的自动化：三条路径

| 路径 | 谁执行点击 | 首次成本 | 后续成本 | 可行性 |
|---|---|---|---|---|
| A. 操作台 + 人工点 | 你，自有电脑/手机 | 3 分钟/SKU | 3 分钟/SKU | 立即可用 |
| B. 本机 Playwright（headful + 持久化 profile） | 你的 Windows PC，我远程部署脚本 | 装 Python+Playwright（约 150 MB）+ 你手动登录一次 Payhip | 0 点击，脚本读字段表自动填表上传 | 高（家宽 IP 未被封时） |
| C. 代理出口 + 云端浏览器 | 云端 | 你提供可用 HTTP/住宅代理 | 0 点击 | 中（Cloudflare 可能仍按指纹拦） |

**推荐 B**：脚本放在你 PC 上跑，走家宽 IP，避开云主机黑名单；登录态用持久化 user-data-dir 保存，你只需在第一次运行时在弹出的浏览器窗口里登录一次，之后每次新品我只要更新字段 JSON，脚本自动完成建品、上传图、上传文件、发布。

B 的固定资产（我可一次写好）：
- `payhip_list.py`：读 `skus.json` → 登录态检查 → 循环建品 → 上传 cover/file → 发布 → 截图存证
- `skus.json`：字段表（由 `上架操作台.html` 同源数据导出）
- 失败重试与截图：每步落 `logs/<slug>_<step>.png`，失败即停，便于定位

---

## 四、每次上新品的固定动作（复用到任何新品）

1. 我在 `output/payhip-kit/` 生成：字段表条目 + 封面 1200×630 + 交付 zip
2. 重新生成 `上架操作台.html`（自动带上新 SKU 与勾选状态）
3. 执行上架（路径 A 人工 / 路径 B 脚本）
4. 看板核对：商品归属项目、价格、状态
5. 建对应 Coupon（如需），记录到 `output/payhip-kit/coupons.md`
6. 首单验证：自测单 → 核对 `/api/hooks/last` 与订单流 → 作废测试单

---

## 五、已知坑

- Payhip 后台偶发 Cloudflare 人机验证：headful 浏览器手动过一次即可，脚本不要 headless。
- 描述粘贴后若出现 `**` 或反引号，说明复制了 Markdown 原文；操作台的复制按钮已做纯文本化。
- 商品 URL slug 与标题不同步：上架后手动确认 slug 含关键词，影响 SEO。
- Webhook 严格校验：商品名、金额>0、交易号必填；测试时别发空 body（返回 400 属正常）。
- 交易号幂等：重复回调不会重复计单，验证时不必担心刷单。
*（内容由AI生成，仅供参考）*
