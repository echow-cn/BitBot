(()=>JSON.stringify({t:document.title,ifr:document.querySelectorAll('iframe').length,body:document.body.innerText.replace(/\s+/g,' ').slice(0,120)}))()
