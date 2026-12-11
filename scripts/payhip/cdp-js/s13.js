(()=>{const btns=[...document.querySelectorAll('button,a.btn')].filter(b=>{const r=b.getBoundingClientRect();return r.width>60&&r.left>0&&r.top>0});
 const ap=btns.find(b=>/Apply Changes/i.test(b.innerText));const sv=btns.find(b=>/Save Changes/i.test(b.innerText));const pb=btns.find(b=>/Publish/i.test(b.innerText));
 if(ap)ap.click();if(sv)sv.click();if(pb)pb.click();
 return JSON.stringify({ap:!!ap,sv:!!sv,pb:!!pb,btn:[...document.querySelectorAll('input[type=text]')].map(e=>e.value).filter(v=>/free pack|Browse/.test(v))})})()
