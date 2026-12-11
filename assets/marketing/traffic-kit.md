---
AIGC:
    Label: "1"
    ContentProducer: 001191440300708461136T1XGW3
    ProduceID: 7167bbef6086701abaa577b3ff6a4c11_9a6b1e02f56c11f191b5525400cd780f
    ReservedCode1: w4mh3w74fdc3oafEzDL63ycfzxYHyg0LFZEIqtmq0jQrMNlak9P3ersF5VW9kNcX1icG6GO0XQ8MT7DVdS7w3eU/6AwBl9ZUxVJbg82k3qpr3tGaRPO8NT0lMBF7ee+P6+AcTKTxjMbpva4zXPgsE57tffbGXyxDGtVCkfNxCLzZfF6d4R75CdzeLCk=
    ContentPropagator: 001191440300708461136T1XGW3
    PropagateID: 7167bbef6086701abaa577b3ff6a4c11_9a6b1e02f56c11f191b5525400cd780f
    ReservedCode2: w4mh3w74fdc3oafEzDL63ycfzxYHyg0LFZEIqtmq0jQrMNlak9P3ersF5VW9kNcX1icG6GO0XQ8MT7DVdS7w3eU/6AwBl9ZUxVJbg82k3qpr3tGaRPO8NT0lMBF7ee+P6+AcTKTxjMbpva4zXPgsE57tffbGXyxDGtVCkfNxCLzZfF6d4R75CdzeLCk=
---

# WeeStore 引流素材包（12/11 版）

内容页已全部上线，本文件是直接可发的站外分发文案。所有链接均为线上真实地址，帖子按平台规则写成"先给价值、链接放评论/文末"，避免被判定为纯广告。

---

## 0. 已上线的内容资产（分发目标）

| # | 标题 | 链接 | 关联商品 |
|---|---|---|---|
| 1 | SDXL LoRA Training on a 16GB GPU in 2026 | https://payhip.com/WeeStore/blog/news/sdxl-lora-training-on-a-16gb-gpu-in-2026-the-settings-that-actually-work | ay7KG / joFw8 |
| 2 | ComfyUI vs Automatic1111 in 2026 | https://payhip.com/WeeStore/blog/news/comfyui-vs-automatic1111-in-2026-which-one-should-you-actually-use-for-sdxl | joFw8 |
| 3 | 5 n8n Workflows That Pay for Themselves | https://payhip.com/WeeStore/blog/news/5-n8n-workflows-that-pay-for-themselves-with-the-nodes-you-need | AXECD |
| 4 | Royalty-Free 4K Motion Backgrounds | https://payhip.com/WeeStore/blog/news/royalty-free-4k-motion-backgrounds-where-to-get-them-and-how-to-use-them-without-killing-your-timeline | oMmHk |
| 5 | 160 AI Prompts: The Structure That Makes Them Work | https://payhip.com/WeeStore/blog/news/160-ai-prompts-for-social-media-the-structure-that-makes-them-work | UxyYv / JzTcD |

博客首页：https://payhip.com/WeeStore/blog/news

---

## 1. Reddit（3 帖，价值优先）

**发帖节奏**：第 1 天 r/comfyui，第 3 天 r/n8n，第 6 天 r/StableDiffusion。三帖不要同一天发，账号 karma 太低时先去评论区答题养号。

### 帖 1 · r/comfyui

标题：`What actually breaks when you train an SDXL LoRA on 16GB VRAM (and the settings that stop it)`

正文：
> Spent the last few weeks retraining the same character LoRA on a 4060 Ti to figure out where 16GB actually fails. Three things that mattered more than the learning rate:
>
> 1. **Gradient accumulation over batch size.** Batch 1 + accum 4 is not a compromise, it's the same effective batch without the VRAM spike that kills epoch 2.
> 2. **Save every 200 steps.** You cannot predict which checkpoint is the good one. Overtraining looks identical to undertraining in the loss curve at this dataset size.
> 3. **Captions that only describe what changes.** If the trigger word needs half your caption to work, the LoRA memorised text, not the subject.
>
> Full parameter table (rank, alpha, optimizer, bucketing) here if useful: [link in comments]
>
> Curious what step counts people land on for 12–20 image datasets — I keep ending up around 900.

评论：`Full writeup with the parameter sheet: https://payhip.com/WeeStore/blog/news/sdxl-lora-training-on-a-16gb-gpu-in-2026-the-settings-that-actually-work`

### 帖 2 · r/n8n

标题：`Five n8n workflows I've been paid to build, with the node order`

正文：
> Not "10 automations to save time" — these are the five that clients actually paid for, in the order I wire them:
>
> - **Lead capture → CRM**: Webhook → Set → HTTP (enrich) → IF → Airtable → Slack. The IF is where 80% of the work is: dedupe on normalised email, not raw.
> - **Invoice parsing**: IMAP → Extract from File → Code (regex totals) → Sheets → Drive by year/vendor.
> - **Content repurposing**: RSS → AI → Split In Batches → Notion.
> - **Support triage**: classify intent + urgency, route, draft reply for approval. Value is "nothing sits unassigned", not the auto-reply.
> - **Price monitor**: Schedule → HTTP → HTML Extract → Postgres diff → Slack.
>
> The dragging takes 15 minutes. The retries, pagination and expiring credentials take two hours. That's the real cost.

评论：`Wrote up the node-by-node version with the error handling: https://payhip.com/WeeStore/blog/news/5-n8n-workflows-that-pay-for-themselves-with-the-nodes-you-need`

### 帖 3 · r/StableDiffusion

标题：`Unpopular opinion: the UI choice matters less than whether you have a saved starting graph`

正文：
> Every ComfyUI vs A1111 thread argues about the wrong axis. After migrating twice: A1111 is better for exploring prompts, ComfyUI is better for reproducing a pipeline. The actual time sink isn't the UI, it's rebuilding the same SDXL base + refiner + VAE + upscale stack every session, or importing a workflow that needs six custom nodes you don't have.
>
> What fixed it for me: one saved base graph, a node manifest, and never editing the base — duplicate it instead. Renders went from "why is this different from yesterday" to reproducible.
>
> Longer comparison here: [link in comments]

评论：`https://payhip.com/WeeStore/blog/news/comfyui-vs-automatic1111-in-2026-which-one-should-you-actually-use-for-sdxl`

---

## 2. X / Twitter 线程（8 条）

1. Most SDXL LoRA guides are written on 24GB cards. On 16GB the same settings OOM at epoch 2. Here's what actually holds. 🧵
2. Batch 1 + gradient accumulation 4. Same effective batch, no VRAM spike. This single change is why most 16GB runs die.
3. Rank 16, alpha 8, AdamW8bit, gradient checkpointing on. Rank 32 only if the concept is genuinely complex — otherwise you're just overfitting faster.
4. Save every 200 steps. Loss curves at 15 images tell you nothing about which checkpoint looks good. Pick by eye, not by number.
5. Test with 3 unseen prompts, fixed seed. If the trigger word needs half the caption, you trained the caption.
6. The real output is a package: weights + parameter sheet + two workflows (txt2img, upscale). Bare .safetensors files generate refund requests.
7. Full parameter table and failure modes: https://payhip.com/WeeStore/blog/news/sdxl-lora-training-on-a-16gb-gpu-in-2026-the-settings-that-actually-work
8. If you'd rather skip training: ready LoRAs + matching ComfyUI graphs are here — https://payhip.com/WeeStore (free sampler included)

---

## 3. Pinterest（5 张 pin，图已生成）

| 图 | Pin 标题 | 描述（含链接） |
|---|---|---|
| pinterest-pin-1.png | 16GB GPU? Train SDXL LoRAs without OOM | Exact ranks, steps and optimizer settings for 12–20 image datasets. Full guide: https://payhip.com/WeeStore/blog/news/sdxl-lora-training-on-a-16gb-gpu-in-2026-the-settings-that-actually-work |
| pinterest-pin-2.png | ComfyUI or Automatic1111 in 2026? | An honest comparison for SDXL work, plus why a saved starting graph matters more than the UI. https://payhip.com/WeeStore/blog/news/comfyui-vs-automatic1111-in-2026-which-one-should-you-actually-use-for-sdxl |
| pinterest-pin-3.png | 5 n8n workflows that pay for themselves | Lead capture, invoice parsing, content repurposing, support triage, price monitoring — node order included. https://payhip.com/WeeStore/blog/news/5-n8n-workflows-that-pay-for-themselves-with-the-nodes-you-need |
| pinterest-pin-4.png | Seamless 4K motion backgrounds | How to use 4K loops without destroying render times, and what "seamless" actually means. https://payhip.com/WeeStore/blog/news/royalty-free-4k-motion-backgrounds-where-to-get-them-and-how-to-use-them-without-killing-your-timeline |
| pinterest-pin-5.png | Why most AI prompt packs fail | The 5-part prompt structure: role, input slot, output contract, quality bar, revision rule. https://payhip.com/WeeStore/blog/news/160-ai-prompts-for-social-media-the-structure-that-makes-them-work |

建议画板：`AI Workflows`、`ComfyUI Tips`、`Automation`、`Video Editing Assets`、`AI Marketing`。每张 pin 间隔 1–2 天发，同一画板不要一天连发 3 张。

---

## 4. YouTube Shorts / TikTok 脚本（3 条，30 秒）

**脚本 A · SDXL LoRA**
> (0-3s) "This LoRA trained on a 16GB card. Here's the setting that made it possible."
> (3-10s) 屏幕录制参数表："Batch size 1. Gradient accumulation 4. Same effective batch, no VRAM spike."
> (10-20s) "Rank 16. Alpha 8. Save every 200 steps — you can't guess the good checkpoint."
> (20-30s) "Full parameter sheet in the description. Free sampler if you want the format first."

**脚本 B · n8n**
> (0-3s) "Five automations people actually pay for."
> (3-12s) 逐个闪节点图 + 一句话场景。
> (12-22s) "The dragging is 15 minutes. The retries and expiring credentials are two hours."
> (22-30s) "Node-by-node writeup linked below."

**脚本 C · 4K loops**
> (0-3s) "4K motion backgrounds are cheap polish — and a fast way to ruin render times."
> (3-15s) 三个判断点：真 4K、无缝循环、低对比慢运动。
> (15-25s) "Blur it, scale to 50%, add 5% grain so the gradient doesn't band after compression."
> (25-30s) "Guide linked."

---

## 5. 文字平台复用（Medium / dev.to / Indie Hackers）

- **Medium**：直接复用博客 1 与 3，改标题为提问式，文末放店铺链接。Medium 对重复内容不友好，建议加 200 字个人实测开头。
- **dev.to**：发 n8n 那篇，标签 `n8n`、`automation`、`productivity`。
- **Indie Hackers**：发"我如何把数字商品店铺做到 0 单再到第一单"的过程帖，链接放 profile，不发正文链接。

---

## 6. 14 天分发节奏

| 天 | 动作 |
|---|---|
| D1 | r/comfyui 帖 1 + Pinterest pin 1 |
| D2 | X 线程 + Pinterest pin 2 |
| D3 | r/n8n 帖 2 + Pinterest pin 3 |
| D4 | Shorts 脚本 A 拍摄发布 |
| D5 | Pinterest pin 4 + dev.to 发 n8n 文 |
| D6 | r/StableDiffusion 帖 3 |
| D7 | 复盘：记录各渠道点击与 Payhip views 变化 |
| D8 | Pinterest pin 5 + Shorts 脚本 B |
| D9 | Medium 发 LoRA 文 |
| D10 | 回复所有 Reddit 评论（提升帖子权重） |
| D11 | Shorts 脚本 C |
| D12 | Indie Hackers 过程帖 |
| D13 | 二次分发：把表现最好的帖子改写发到第二个子版 |
| D14 | 复盘：保留 Top2 渠道，砍掉 0 点击渠道 |

---

## 7. 合规与风控

- Reddit：链接放评论，正文不给链接；同一账号一周不超过 1 次自链。
- Pinterest：pin 描述里的链接用博客页而非商品页，转化路径更自然。
- 所有平台：不要批量同文案跨版发布，会被判定 spam。
- 博客内容与商品页已有内部链接，站外流量进博客即可完成到商品的导流。
*（内容由AI生成，仅供参考）*
