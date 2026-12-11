const {connect,sleep}=require('./lib.js');
const D=[
["160 prompts that turn a blank canvas into a paid product shot.",""],
["Built from real e-commerce work: every prompt here has shipped for a DTC brand, a client deck or a paid ad. No filler, no cinematic-masterpiece fluff.",""],
["WHAT IS INSIDE",""],
["• 60 e-commerce prompts — hero shots, flat lays, lifestyle scenes, macro detail",""],
["• 50 portrait lighting prompts — Rembrandt, split, butterfly, high-key, hard sun",""],
["• 50 architectural prompts — interior, exterior, dusk, brutalist, minimal",""],
["• Universal negative prompt pack that kills plastic skin, warped hands and fake bokeh",""],
["• Notion database plus PDF index, searchable by commercial use case",""],
["• Copy-paste blocks formatted for Midjourney, SDXL, Flux and ComfyUI",""],
["WHO IT IS FOR",""],
["Art directors, shop owners and freelancers who need campaign-ready visuals today, not a folder of random prompts.",""],
["HOW YOU USE IT",""],
["1. Pick a use case: hero, flat lay, portrait or interior.",""],
["2. Paste the prompt and swap in your product or subject.",""],
["3. Tune the look with the negative pack and the lighting modifiers.",""],
["LICENSE AND DELIVERY",""],
["Commercial license included: sell the images, use them in ads, product pages and client work. Instant download after checkout, lifetime updates through the same link.",""],
["Still unsure? The store FAQ covers licensing, GPU requirements and refunds. You also get 7-day support if something does not run on your machine.",""],
["If this pack saves you one studio day, it has already paid for itself about forty times over.",""]
];
(async()=>{
 const p=await connect();
 await p.send('Page.navigate',{url:'https://payhip.com/product/edit/UxyYv'});await sleep(10000);
 await p.ev(`(()=>{const ed=document.querySelector('.ql-editor');ed.focus();document.execCommand('selectAll');document.execCommand('delete');return 1})()`);
 await sleep(500);
 let i=0;
 for(const [line] of D){
   if(line==='') { await p.send('Input.dispatchKeyEvent',{type:'keyDown',key:'Enter',code:'Enter',windowsVirtualKeyCode:13,text:'\r'}); await p.send('Input.dispatchKeyEvent',{type:'keyUp',key:'Enter',code:'Enter',windowsVirtualKeyCode:13}); }
   else { await p.send('Input.insertText',{text:line}); await p.send('Input.dispatchKeyEvent',{type:'keyDown',key:'Enter',code:'Enter',windowsVirtualKeyCode:13,text:'\r'}); await p.send('Input.dispatchKeyEvent',{type:'keyUp',key:'Enter',code:'Enter',windowsVirtualKeyCode:13}); }
   i++; await sleep(120);
 }
 await sleep(1500);
 console.log('desc len',await p.ev(`document.querySelector('.ql-editor').innerText.length`));
 console.log(await p.ev(`document.querySelector('.ql-editor').innerText.slice(0,120)`));
 const save=await p.ev(`(()=>{const b=[...document.querySelectorAll('input[type=submit],button')].find(e=>/Save Changes/i.test(e.value||e.innerText||''));if(!b)return 'no';b.click();return 'clicked'})()`);
 console.log(save);await sleep(10000);
 await p.send('Page.navigate',{url:'https://payhip.com/b/UxyYv?c='+Date.now()});await sleep(9000);
 const t=await p.ev(`document.body.innerText`);
 console.log(t.replace(/\n+/g,' | ').slice(0,800));
 process.exit(0);
})();
