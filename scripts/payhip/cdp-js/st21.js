const {get}=require('./cdp.js');
(async()=>{const l=JSON.parse(await get('http://127.0.0.1:9222/json/list'));console.log(JSON.stringify(l.filter(t=>t.type==='page').map(t=>({id:t.id.slice(0,6),t:t.title.slice(0,30),u:t.url.slice(0,80)}))));})();
