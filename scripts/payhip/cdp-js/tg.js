const BASE='http://127.0.0.1:9222';
(async()=>{
 const list=await (await fetch(BASE+'/json/list')).json();
 const out=list.filter(z=>z.type==='page').map(z=>z.url.slice(0,60)).join(' || ');
 console.log('PAGES='+list.filter(z=>z.type==='page').length);
 console.log(out);
})();
