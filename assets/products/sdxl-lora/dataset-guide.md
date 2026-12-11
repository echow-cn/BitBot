# Dataset guide - 45 minutes, zero guesswork

## How many images
30 to 60. Fewer than 25 and the style bleeds into the product; more than 80 and you are
paying for GPU time you do not need at 32 dim.

## What to include
| Bucket | Count | What it teaches |
| --- | --- | --- |
| Your own product shots | 20-30 | identity, materials, label placement |
| Same lighting, other products | 10-15 | light shape, background language |
| Texture / detail macros | 5-10 | micro contrast, grain |
| One hero frame per angle | 4-6 | composition rules |

Exclude: screenshots, images with text overlays, anything with a visible competitor logo,
and anything you would not want generated 1000 times.

## Cropping
Square is not required. Use `enable_bucket = true` (already set) so 4:5, 3:2 and 1:1 all train.
Keep the long edge at 1024 or above, upscale with Lanczos if needed, never upscale 2x.

## Captioning rules
1. One `.txt` per image, same filename.
2. Start every caption with the trigger word: `pm_style, `.
3. Then subject, then material, then light, then background. That order matters because
   `keep_tokens = 1` locks the trigger and lets the rest shuffle.
4. No sentences. Comma separated tags only.
5. Never describe the brand or write a price into a caption.

Example caption:
`pm_style, matte ceramic bottle, sand glaze, single softbox left, charcoal seamless`

## Overfit checkpoints
Every 500 steps a sample image is written to `/output/product_mood`. Stop the run when
the sample starts reproducing the exact training photo instead of a new product - that is
usually step 1500-2200 at these settings.
