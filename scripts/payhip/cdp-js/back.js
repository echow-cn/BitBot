(()=>{const b=[...document.querySelectorAll('button,a')].find(x=>x.getBoundingClientRect().width>40&&/^Back$/i.test((x.innerText||'').trim()));if(!b)return 'NOBACK';b.click();return 'ok'})()
