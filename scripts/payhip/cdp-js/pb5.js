(()=>{const d=window.payhipBuilder.currentPageData.pageData;const s=JSON.stringify(d);
 const m=s.match(/urlObject[^}]{0,240}/g)||[];
 return JSON.stringify({len:s.length,keys:Object.keys(d).slice(0,15),m:m.slice(0,4)})})()
