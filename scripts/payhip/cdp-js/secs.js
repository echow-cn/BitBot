(()=>JSON.stringify([...document.querySelectorAll('.js-section')].map(e=>(e.innerText||'').replace(/\s+/g,' ').slice(0,26))))()
