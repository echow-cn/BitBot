# ComfyUI 电商图工作流包

感谢购买。本包为数字商品，付款后由 Payhip 自动发送下载链接，无需等待人工发货。

## 包含内容
- workflows/01_product_main_image.json   电商主图工作流
- workflows/02_scene_composite.json      场景合成工作流
- workflows/03_white_bg_batch.json       白底图批量处理
- workflows/04_model_swap.json           模特换装工作流（单独 $24）
- workflows/05_detail_page_long.json     详情页长图工作流（单独 $24）
- docs/安装与依赖.md                     ComfyUI 版本、必需自定义节点清单
- docs/参数说明.md                       采样器/步数/CFG/尺寸建议
- docs/常见报错.md                       OOM、节点缺失、模型路径
- samples/                               3 张效果对比图（前后）

## 环境要求
ComfyUI v0.3+ / Python 3.10+ / 8GB VRAM 起（SDXL 建议 12GB）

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
