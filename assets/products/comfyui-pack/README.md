# ComfyUI E-commerce Image Workflow Pack

Three drag-and-drop workflows for product visuals. Every graph is a plain ComfyUI JSON: no custom nodes required.

## Import
1. Open ComfyUI in the browser.
2. Drag a JSON file onto the canvas, or Menu > Load.
3. Install the models listed below, then hit Queue.

## Workflows
| File | Use case | Models needed |
| --- | --- | --- |
| 01-sdxl-product-hero.json | Text to product hero shot, 1024px | SDXL base 1.0 |
| 02-controlnet-background-swap.json | Keep the product, regenerate the scene around it | SDXL base + control_v11f1p_sd15_depth |
| 03-lora-style-variant.json | Same product, your style LoRA at 0.85 weight | SDXL base + your LoRA |

## Where the models go
```
ComfyUI/models/checkpoints/sd_xl_base_1.0.safetensors
ComfyUI/models/controlnet/control_v11f1p_sd15_depth.pth
ComfyUI/models/loras/product_mood_sdxl.safetensors
```

## How the graphs are wired
- 01: checkpoint feeds both the sampler and the VAE; prompt and negative are separate encoders so you can A/B copy without touching the sampler.
- 02: ControlNetApplyAdvanced sits between the text encoders and the sampler, strength 0.8, end percent 1.0. Lower strength keeps more of your original photo, raise it to re-imagine the scene.
- 03: LoraLoader sits directly after the checkpoint so the LoRA also reshapes the text encoder, which is what keeps the trigger word working at low weight.

## prompt-library.csv
24 tested scene recipes with resolution, steps, CFG and sampler. Paste the prompt into the positive encoder; the csv is the only place you need to edit for a new SKU.

## Speed notes
- 1024x1024, 30 steps, dpmpp_2m + karras is the sweet spot on a 12 GB card (about 9 s per image on a 4060 Ti).
- Set sampler seed control to `randomize` for exploration, `fixed` when you are iterating on one shot.

License: single-seat commercial use, unlimited generated images. Do not resell the workflow files.
