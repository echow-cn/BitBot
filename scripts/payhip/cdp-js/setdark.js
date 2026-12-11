const {connect,openBuilder,clickByText,sleep}=require('./lib.js');
(async()=>{
 const p=await connect();await openBuilder(p);
 await clickByText(p,'Change store style');await sleep(2000);
 await clickByText(p,'Colors');await sleep(2000);
 await clickByText(p,'Switch default color scheme');await sleep(2500);
 const r=await p.ev(`(()=>{
   const els=[...document.querySelectorAll('a,button,div,span,label')].filter(e=>(e.innerText||'').trim()==='Aa Dark');
   if(!els.length) return 'notfound';
   const el=els[els.length-1]; el.click();
   return 'clicked '+els.length;
 })()`);
 console.log('dark:',r);await sleep(2000);
 p.shot('darkpick');
 const s=await p.ev(`(()=>{const b=[...document.querySelectorAll('button,a')].filter(e=>/^Save Changes$/.test((e.innerText||'').trim()));if(!b.length)return 'nosave';b[b.length-1].click();return 'saved'})()`);
 console.log('save:',s);await sleep(5000);
 await p.send('Page.navigate',{url:'https://payhip.com/WeeStore'});await sleep(8000);
 p.shot('store_dark');
 p.save('store_dark_txt',await p.ev('document.body.innerText.slice(0,800)'));
 console.log('done');process.exit(0);
})();
