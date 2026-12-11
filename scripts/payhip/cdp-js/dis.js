(()=>{const b=[...document.querySelectorAll('button,a,div')].find(e=>/OK, got it/i.test((e.innerText||''))&&e.getBoundingClientRect().width>30);if(!b)return 'NO';b.click();return 'ok'})()
