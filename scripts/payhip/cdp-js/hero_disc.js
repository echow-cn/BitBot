const {connect,sleep}=require('./lib2b.js');
(async()=>{
 const p=await connect();
 await p.ev(`(()=>{const s=[...document.querySelectorAll('.js-section')].find(e=>/Prompt packs that ship/i.test(e.innerText));if(s){s.click();return 1}return 0})()`);
 await sleep(4500);
 console.log('TABS '+await p.ev(`JSON.stringify([...document.querySelectorAll('a.js-horizontal-tab-link')].filter(e=>e.getBoundingClientRect().width>0).map(e=>(e.innerText||'').trim()))`));
 console.log('LINKS '+await p.ev(`JSON.stringify([...document.querySelectorAll('a,input')].filter(e=>{const q=e.getBoundingClientRect();return q.width>20&&q.left>=0&&q.left<400&&q.top>40&&(/link|url/i.test((e.innerText||'')+(e.placeholder||'')+(e.name||'')+(e.className||'')))}).map(e=>[e.tagName,(e.innerText||'').trim().slice(0,20),(e.placeholder||'').slice(0,20),(e.value||'').slice(0,50)]).slice(0,12))`));
 console.log('TXT '+await p.ev(`document.body.innerText.replace(/\\n+/g,' | ').slice(0,300)`));
 process.exit(0);
})();
