(()=>JSON.stringify([...document.querySelectorAll('select')].filter(s=>s.getBoundingClientRect().width>30).map((s,i)=>({i,v:s.value,o:[...s.options].map(o=>o.value)}))))()
