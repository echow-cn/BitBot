(()=>{const a=[...document.querySelectorAll('a')].find(x=>/free pack|Browse the packs/i.test(x.innerText));return a?JSON.stringify({t:a.innerText.trim(),h:a.href}):'NOBTN'})()
