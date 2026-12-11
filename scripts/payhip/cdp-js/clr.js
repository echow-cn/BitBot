const BASE='http://127.0.0.1:9222';
(async()=>{const l=await (await fetch(BASE+'/json/list')).json();
 for(const t of l){if(t.type==='page'&&/payhip\.com/.test(t.url)){await fetch(BASE+'/json/close/'+t.id);}}
 const l2=await (await fetch(BASE+'/json/list')).json();
 console.log('LEFT='+l2.filter(t=>t.type==='page').map(t=>t.url.slice(0,40)).join(' ; '));
 process.exit(0)})();
