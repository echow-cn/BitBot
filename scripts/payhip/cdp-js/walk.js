(()=>{const root=window.payhipBuilder.currentPageData.pageData;const out=[];
 const walk=(o,path,d)=>{if(!o||typeof o!=='object'||d>8)return;if(Array.isArray(o)){o.forEach((v,i)=>walk(v,path+'['+i+']',d+1));return;}
  for(const k of Object.keys(o)){if(k==='urlObject'){out.push(path+'.urlObject='+JSON.stringify(o[k]).slice(0,120));continue}
   const v=o[k];if(v&&typeof v==='object')walk(v,path+'.'+k,d+1);}};
 walk(root,'root',0);return JSON.stringify({n:out.length,o:out.slice(0,6)})})()
