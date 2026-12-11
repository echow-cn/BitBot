const {connect,sleep}=require('./lib.js');
(async()=>{
 const p=await connect();console.log('conn ok');
 console.log('items',await p.ev(`document.querySelectorAll('.js-group-item').length`));
 console.log('expanded',await p.ev(`document.querySelectorAll('.js-group-item .js-panel-collapse.in').length`));
 console.log('click',await p.ev(`(()=>{const g=document.querySelectorAll('.js-group-item')[0];const col=g.querySelector('.js-panel-collapse');if(col&&col.className.includes('in'))return 'already';g.querySelector('.js-panel-heading').click();return 'clicked'})()`));
 await sleep(1500);
 console.log('btn',await p.ev(`(()=>{const g=document.querySelectorAll('.js-group-item')[0];const bs=[...g.querySelectorAll('button,a')].map(e=>(e.innerText||'').trim()).filter(Boolean);return JSON.stringify(bs)})()`));
 process.exit(0);
})();
