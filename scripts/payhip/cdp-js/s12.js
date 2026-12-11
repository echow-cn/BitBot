(()=>{const ins=[...document.querySelectorAll('input[type=text]')].filter(e=>e.getBoundingClientRect().width>40&&/^Browse the packs$/.test(e.value));
 if(!ins.length)return 'NOIN';const el=ins[0];
 const set=Object.getOwnPropertyDescriptor(HTMLInputElement.prototype,'value').set;
 set.call(el,'Try the free pack');
 el.dispatchEvent(new Event('input',{bubbles:true}));el.dispatchEvent(new Event('change',{bubbles:true}));
 return 'set:'+el.value})()
