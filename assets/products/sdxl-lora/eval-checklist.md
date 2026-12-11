# Evaluation checklist - decide in 10 minutes, not 10 hours

Score each row 0-2. Ship the checkpoint if you reach 16/20.

| Check | 0 | 1 | 2 |
| --- | --- | --- | --- |
| Trigger fires on an unseen product | style missing | partial bleed | full style, new product |
| Label / text stays clean | garbled text | slightly soft | clean geometry |
| Light direction holds across 10 seeds | random | mostly | consistent |
| Close-up texture survives | plastic | acceptable | real grain |
| Prompt weight 0.6 still reads | dead | faint | recognisable |

## When it fails
- Style leaks onto the product surface: drop weight by 0.15, or lower `network_dim` to 16 and retrain.
- Everything looks like the training photo: overfit. Use the checkpoint at step 1500, not 2000.
- Background is great, product is mush: your dataset lacks clean product-only frames. Add 10.
