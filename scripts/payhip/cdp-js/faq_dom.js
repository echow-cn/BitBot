const {connect,sleep}=require('./lib.js');
(async()=>{
 const p=await connect();await sleep(1200);
 const info=await p.ev(`(()=>{const rows=[...document.querySelectorAll('*')].filter(e=>(e.innerText||'').trim()==='Item'&&e.getBoundingClientRect().width>0);const row=rows[0];let cur=row;let up=[];for(let i=0;i<4;i++){cur=cur.parentElement;if(!cur)break;up.push(cur.className.toString().slice(0,60))}
 return JSON.stringify({up, sib:row.parentElement?row.parentElement.outerHTML.slice(0,600):'', near:row.parentElement.parentElement?row.parentElement.parentElement.outerHTML.slice(0,900):''})})()`);
 console.log(info.slice(0,2500));process.exit(0);
})();
