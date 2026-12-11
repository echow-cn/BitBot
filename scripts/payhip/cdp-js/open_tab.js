(async()=>{
 const r=await fetch('http://127.0.0.1:9222/json/new?'+encodeURIComponent('https://payhip.com/builder/public'),{method:'PUT'});
 const t=await r.json();console.log('opened',t.id,t.url);
})();
