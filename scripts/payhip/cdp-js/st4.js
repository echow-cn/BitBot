const {get,tab,evalJs}=require('./cdp.js');
(async()=>{
 const l=JSON.parse(await get('http://127.0.0.1:9222/json/list'));
 const e=l.filter(t=>t.type==='page'&&/builder/.test(t.url));
 console.log(JSON.stringify(e.map(t=>({id:t.id.slice(0,8),t:t.title,u:t.url}))));
 if(e.length){const c=await tab(/builder\/public/);
  console.log(await evalJs(c,`JSON.stringify({t:document.title,ifr:document.querySelectorAll('iframe').length,b:document.body.innerText.replace(/\\s+/g,' ').slice(0,80)})`));c.close();}
})();
