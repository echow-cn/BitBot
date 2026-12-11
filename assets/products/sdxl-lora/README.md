# SDXL Product & Mood LoRA Pack - recipe, triggers, test suite

This pack is the exact training recipe behind the four store styles. It ships the config,
the dataset rules, the trigger sheet and a 40-prompt test suite - everything except the
weights, because weights trained on one catalogue rarely fit another brand's products.

## What you get
| File | Purpose |
| --- | --- |
| sdxl_product_mood.toml | Ready kohya_ss config, 2000 steps, dim 32, bf16 |
| dataset-guide.md | How to curate 30-60 images and caption them in 45 minutes |
| trigger-words.csv | 4 triggers, recommended weights, prompt templates |
| test-prompts.csv | 40 prompts: 4 styles x 10 product categories |
| eval-checklist.md | Ship / retrain decision in 10 minutes |
| sample_prompts.txt | Sample prompts the trainer renders every 500 steps |

## Run it
```bash
git clone https://github.com/kohya-ss/sd-training
cd sd-training
accelerate config          # bf16, single GPU, no deepspeed
accelerate launch sdxl_train_network.py --config_file sdxl_product_mood.toml
```
VRAM: 12 GB is enough with `train_batch_size = 2`, `gradient_checkpointing = true`,
`cache_latents = true`. On a 4060 Ti 16 GB the full 2000 steps take about 2.5 hours.

## Why the settings look like this
- dim 32 / alpha 16: enough style capacity without swallowing the product.
- `min_snr_gamma = 5`: keeps highlights clean, which matters for glossy packaging.
- `keep_tokens = 1`: locks the trigger word so `shuffle_caption` cannot dilute it.
- `noise_offset = 0.02`: stops the dark-background collapse on charcoal sets.

## How to use the result
1. Copy `product_mood_sdxl.safetensors` to `ComfyUI/models/loras/`.
2. Load workflow `03-lora-style-variant.json` from the ComfyUI pack (or your own graph).
3. Start at weight 0.8, then move ±0.1 per the trigger sheet.

License: single-seat commercial use. You may ship the images you generate, not the recipe files.
