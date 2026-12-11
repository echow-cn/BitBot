# SDXL LoRA 模型包

感谢购买。本包为数字商品，付款后由 Payhip 自动发送下载链接，无需等待人工发货。

## 包含内容
- loras/product_photography_v1.safetensors   产品摄影质感
- loras/film_grain_v1.safetensors            胶片颗粒
- loras/cyber_neon_v1.safetensors            赛博霓虹
- loras/minimal_white_v1.safetensors         极简留白
- docs/触发词与推荐参数.md                   每个 LoRA 的 trigger word / weight 区间
- docs/训练信息.md                           base model、数据集规模、步数
- samples/                                  每模型 4 张示例（含参数）

## 环境要求
SDXL 1.0 base / Illustrious 系列；8GB VRAM 可跑，12GB 更稳

## 快速开始
1. 解压到独立目录（不要覆盖已有工作流）。
2. 按 `docs/` 内文档安装缺失的自定义节点并重启 ComfyUI。
3. 打开对应 JSON 工作流，加载模型后直接 Queue Prompt。
4. 出图异常时先看 `docs/常见报错.md`。

## 支持
- 邮件：support@echow.cn（48 小时内回复）
- 版本更新：同一邮箱终身免费获取后续小版本
- 不含一对一调参服务，如需定制请走定制报价

## 授权
见 `LICENSE.txt`：单用户商用授权，可用于自己的商业项目与客户交付，禁止转售、二次分发、上传至公开模型站或打包进同类产品。
