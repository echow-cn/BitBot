(()=>JSON.stringify({t:document.title,d:document.body.innerText.replace(/\s+/g,' ').slice(0,150),url:location.href.slice(0,60),ifr:document.querySelectorAll('iframe').length}))()
