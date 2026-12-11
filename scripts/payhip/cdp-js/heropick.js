(async()=>{const s=ms=>new Promise(r=>setTimeout(r,ms));
 const f=document.querySelector('iframe.js-preview-iframe, iframe.preview-iframe');
 if(!f)return 'NOIF';
 const d=f.contentDocument;
 const a=[...(d?d.querySelectorAll('a,button'):[])].find(e=>/Browse the packs/i.test(e.innerText||''));
 if(!a)return 'NOBTN '+(d?d.body.innerText.slice(0,120):'');
 const r=a.getBoundingClientRect();a.click();await s(3500);
 return JSON.stringify({href:a.getAttribute('href'),items:[...document.querySelectorAll('input,select,textarea')].filter(e=>{const q=e.getBoundingClientRect();return q.left>=0&&q.top>40&&q.width>30}).map(e=>[e.tagName,(e.value||'').slice(0,40),(e.placeholder||'').slice(0,24),(e.getBoundingClientRect().top|0)]).slice(0,10),txt:document.body.innerText.replace(/\n+/g,' | ').slice(0,200)});
})()
