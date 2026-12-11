(()=>{const all=[...document.querySelectorAll('[class*="url-picker"],[class*="link-picker"],[class*="urlPicker"]')];
 return JSON.stringify(all.map(e=>{const r=e.getBoundingClientRect();return (e.className+'').slice(0,60)+'|'+Math.round(r.width)+'x'+Math.round(r.height)+'|'+Math.round(r.left)+','+Math.round(r.top)}).slice(0,25))})()
