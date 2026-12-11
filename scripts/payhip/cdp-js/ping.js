(async()=>{
 try{const r=await fetch('http://127.0.0.1:9222/json/version');console.log('V='+(await r.text()).slice(0,120))}catch(e){console.log('ERR='+e.message)}
 try{const l=await (await fetch('http://127.0.0.1:9222/json/list')).json();console.log('N='+l.length+' '+l.map(z=>z.type+':'+z.url.slice(0,40)).join(' || '))}catch(e){console.log('ERR2='+e.message)}
})();
