const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const SPEC={
AXECD:{name:"n8n Automation Templates — Content Publishing, Order Logging & Lead Follow-Up",
desc:`Three n8n workflows I run in production, exported as clean JSON with credentials stripped.

Inside
- 01 Content publishing — RSS in, LLM rewrite, out to X and LinkedIn
- 02 Order to sheet — Payhip webhook, order normalisation, Google Sheets row, Telegram alert, 200 response so Payhip does not retry
- 03 Lead follow-up — free-download webhook, email cleanup, sheet append, one-day wait, follow-up email
- README with env vars, credential mapping and node-by-node notes
- Dedupe and retry logic already wired into both webhook paths

Requirements: n8n 1.x self-hosted or cloud, core nodes only, no paid nodes. Import by dragging the JSON onto the canvas.
Licence: single user, unlimited own-instance use, resale prohibited.`},
joFw8:{name:"ComfyUI E-commerce Image Workflow Pack — 3 Ready-to-Use Graphs",
desc:`Three drag-and-drop ComfyUI graphs plus a 24-recipe scene library.

What you get
- 01-sdxl-product-hero.json — SDXL hero shot, 1024 px, 30 steps, dpmpp_2m
- 02-controlnet-background-swap.json — keep the product, regenerate the scene around it (depth ControlNet, strength 0.8)
- 03-lora-style-variant.json — plug your own style LoRA in at 0.85
- prompt-library.csv — 24 tested scene recipes with resolution, steps, CFG and sampler
- shot-list.md — the 7 images every SKU needs
- README with model paths and wiring notes

No custom nodes required. Requirements: ComfyUI, SDXL base 1.0; control_v11f1p_sd15_depth only for workflow 02. 12 GB VRAM recommended.
Instant download, single-user commercial licence.`},
ay7KG:{name:"SDXL Product & Mood LoRA Recipe Pack — Config, 4 Triggers, 40 Test Prompts",
desc:`The exact training recipe behind four commercial product styles: config, dataset rules, trigger sheet and test suite. Everything except the weights, because a LoRA trained on someone else's catalogue rarely fits your products.

Inside
- sdxl_product_mood.toml — ready kohya_ss config: dim 32, alpha 16, bf16, 2000 steps
- dataset-guide.md — curate 30-60 images and caption them in 45 minutes
- trigger-words.csv — 4 triggers (pm_style, pm_soft, pm_editorial, pm_seasonal) with recommended weights and prompt templates
- test-prompts.csv — 40 prompts: 4 styles x 10 product categories
- eval-checklist.md — ship or retrain in 10 minutes
- sample_prompts.txt — sampling prompts the trainer renders every 500 steps

Runs on 12 GB VRAM; about 2.5 hours for 2000 steps on a 4060 Ti 16 GB.
Instant download, single-user commercial licence.`},
oMmHk:{name:"4K Short-Video Loops — 4 Seamless Backgrounds for Product Video",
desc:`Four native 4K loops for product video: drop one under your clip, add a headline, export.

Inside
- 01-mesh-teal — deep teal gradient mesh (skincare, supplements, tea)
- 02-mesh-amber — warm amber mesh (coffee, leather, candles)
- 03-mesh-graphite — neutral graphite mesh (tech, apparel, watches)
- 04-light-sweep — anamorphic light sweep for reveals and logo stings
- 4 still previews for thumbnails and listings
- README with Premiere / Resolve / CapCut steps and 9:16 reframing notes

Specs: 3840x2160, 30 fps, H.264 High, yuv420p. Each clip is a 16 s palindrome loop — first and last frame identical, no visible cut on repeat.
Licence: royalty-free commercial use in your own ads and client work; resale of the raw files not allowed.`}};
(async()=>{
 const code=process.argv[2]; const spec=SPEC[code];
 const nt=await (await fetch('http://127.0.0.1:9222/json/new?'+encodeURIComponent('https://payhip.com/product/edit/'+code),{method:'PUT'})).json();
 await sleep(8500);
 const ws=new WebSocket(nt.webSocketDebuggerUrl);let id=0;const pend={};
 ws.onmessage=e=>{const d=JSON.parse(e.data);if(d.id&&pend[d.id]){pend[d.id](d);delete pend[d.id]}};
 await new Promise(r=>ws.onopen=r);
 const send=(m,p={})=>new Promise(r=>{const i=++id;pend[i]=r;ws.send(JSON.stringify({id:i,method:m,params:p}))});
 const ev=async x=>{const r=await send('Runtime.evaluate',{expression:x,returnByValue:true,awaitPromise:true});return r.result&&r.result.result&&r.result.result.value};
 console.log('OLD', await ev(`document.querySelector('[name=p_price]').value+' | '+document.querySelector('[name=p_name]').value`));
 await ev(`(()=>{const el=document.querySelector('[name=p_name]');const s=Object.getOwnPropertyDescriptor(HTMLInputElement.prototype,'value').set;s.call(el,${JSON.stringify(spec.name)});el.dispatchEvent(new Event('input',{bubbles:true}));el.dispatchEvent(new Event('change',{bubbles:true}));return el.value})()`);
 // description via quill
 const r=JSON.parse(await ev(`(()=>{const ed=document.querySelector('.ql-editor');if(!ed)return 'null';ed.scrollIntoView({block:'center'});const b=ed.getBoundingClientRect();return JSON.stringify({x:b.left+40,y:b.top+30})})()`));
 await send('Input.dispatchMouseEvent',{type:'mousePressed',x:Math.round(r.x),y:Math.round(r.y),button:'left',clickCount:1});
 await send('Input.dispatchMouseEvent',{type:'mouseReleased',x:Math.round(r.x),y:Math.round(r.y),button:'left',clickCount:1});
 await sleep(500);
 await send('Input.dispatchKeyEvent',{type:'keyDown',key:'a',code:'KeyA',modifiers:2,windowsVirtualKeyCode:65});
 await send('Input.dispatchKeyEvent',{type:'keyUp',key:'a',code:'KeyA',modifiers:2,windowsVirtualKeyCode:65});
 await sleep(400);
 await send('Input.dispatchKeyEvent',{type:'rawKeyDown',key:'Backspace',code:'Backspace',windowsVirtualKeyCode:8});
 await send('Input.dispatchKeyEvent',{type:'keyUp',key:'Backspace',code:'Backspace',windowsVirtualKeyCode:8});
 await sleep(600);
 await send('Input.insertText',{text:spec.desc});
 await sleep(3000);
 console.log('DESCLEN', await ev(`document.querySelector('.ql-editor').innerText.length`));
 const s=await ev(`(()=>{const b=document.querySelector('input[type=submit][name=edit]');if(!b)return 'NOBTN';b.scrollIntoView({block:'center'});b.click();return 'clicked'})()`);
 console.log('SAVE', s);
 await sleep(12000);
 await ev(`location.reload()`); await sleep(9000);
 console.log('NEW', await ev(`document.querySelector('[name=p_name]').value`));
 console.log('NEWDESC', await ev(`(document.querySelector('.ql-editor').innerText||'').slice(0,120).replace(/\\n/g,' | ')`));
 await fetch('http://127.0.0.1:9222/json/close/'+nt.id); ws.close();})();
