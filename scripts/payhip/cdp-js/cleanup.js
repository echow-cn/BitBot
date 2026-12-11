const BASE='http://127.0.0.1:9222';
(async()=>{
 const list=(await (await fetch(BASE+'/json/list')).json()).filter(z=>z.type==='page');
 let closed=0;
 for(let i=0;i<list.length-1;i++){try{await fetch(BASE+'/json/close/'+list[i].id);closed++}catch(e){}}
 console.log('CLOSED='+closed+' LEFT='+(list.length-closed));
 await new Promise(r=>setTimeout(r,3000));
 const l2=(await (await fetch(BASE+'/json/list')).json()).filter(z=>z.type==='page');
 console.log('NOW='+l2.map(z=>z.url.slice(0,50)).join(' || '));
})();
