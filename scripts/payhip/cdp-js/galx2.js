(()=>JSON.stringify([...document.querySelectorAll('select')].filter(s=>s.getBoundingClientRect().width>40).map(s=>({n:s.name||'',v:s.value,o:[...s.options].map(o=>o.value).slice(0,8)}))))()
