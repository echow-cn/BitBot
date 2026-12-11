(()=>JSON.stringify({txt:document.body.innerText.replace(/\s+/g,' ').slice(0,200),url:location.href.slice(0,80),secs:[...document.querySelectorAll('.js-section')].length}))()
