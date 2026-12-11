const http=require('http');
http.get('http://127.0.0.1:9222/json/version',r=>{let d='';r.on('data',c=>d+=c);r.on('end',()=>console.log('HTTP='+d.slice(0,100)))}).on('error',e=>console.log('E1='+e.message));
setTimeout(()=>{
 http.get('http://localhost:9222/json/list',r=>{let d='';r.on('data',c=>d+=c);r.on('end',()=>console.log('LEN='+d.length+' '+d.slice(0,120)))}).on('error',e=>console.log('E2='+e.message));
},1500);
setTimeout(()=>process.exit(0),6000);
