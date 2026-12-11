const http=require('http');
const put=(p,b)=>new Promise((res,rej)=>{const r=http.request({host:'127.0.0.1',port:9097,path:p,method:'PUT',headers:{Authorization:'Bearer set-your-secret','Content-Type':'application/json','Content-Length':Buffer.byteLength(b)}},s=>res(s.statusCode));r.on('error',rej);r.write(b);r.end()});
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const UA='Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/158.0.0.0 Safari/537.36';
const cands=["🇭🇰 香港 02","🇭🇰 香港 03","🇹🇼 台湾 · 大村鄉 01","🇹🇼 台湾 · 彰化 01","🇳🇱 荷兰 · 科尔克拉德 01","🇸🇬 新加坡 01","🇩🇪 德国 · 美茵河畔法蘭克福 01","🇺🇸 美国 · 布法罗 02","🇷🇺 俄罗斯联邦 · 莫斯科 01","⚡ 海外·快线"];
(async()=>{
 for(const n of cands){
  const st=await put('/proxies/'+encodeURIComponent('🚀 优享节点'),JSON.stringify({name:n}));
  if(st!==204){console.log(n,'SET'+st);continue}
  await sleep(2000);
  try{
   const c=new AbortController();const to=setTimeout(()=>c.abort(),9000);
   const r=await fetch('https://payhip.com/WeeStore',{headers:{'user-agent':UA,'accept':'text/html'},signal:c.signal});clearTimeout(to);
   const b=await r.text();
   console.log(n, st, r.status, b.length, ((b.match(/<title>([^<]*)/)||[])[1]||'').slice(0,40));
   if(r.status===200) break;
  }catch(e){console.log(n,st,'ERR',e.message)}
 }
})();
