const {connect,openBuilder,sleep}=require('./lib.js');
(async()=>{
 const p=await connect();await openBuilder(p);await sleep(2000);
 await p.ev(`(()=>{const s=[...document.querySelectorAll('.js-section')].find(e=>/Art director|About/i.test(e.innerText));s.click();return 1})()`);
 await sleep(4000);
 await p.ev(`(()=>{const b=[...document.querySelectorAll('button,a,div,span')].filter(e=>/^Replace$/.test((e.innerText||'').trim())&&e.getBoundingClientRect().width>0);b[0].click();return 1})()`);
 await sleep(3000);
 const lib=await p.ev(`(()=>{const imgs=[...document.querySelectorAll('.media-panel-library img')].filter(i=>/s3\\.amazonaws/.test(i.src));return JSON.stringify(imgs.map(i=>i.src.slice(60,130)))})()`);
 console.log(lib);
 await p.ev(`(()=>{const imgs=[...document.querySelectorAll('.media-panel-library img')].filter(i=>/s3\\.amazonaws/.test(i.src));imgs[imgs.length-1].click();return 1})()`);
 await sleep(3000);
 const info=await p.ev(`(()=>{const r=e=>{const b=e.getBoundingClientRect();return [Math.round(b.x),Math.round(b.y),Math.round(b.width)]};
 return JSON.stringify({btns:[...document.querySelectorAll('button,a')].filter(e=>e.getBoundingClientRect().width>0).map(e=>({t:(e.innerText||'').replace(/\\s+/g,' ').trim().slice(0,22),r:r(e)})).slice(0,25), libPicks:[...document.querySelectorAll('.media-panel-library .is-selected,.media-panel-library .selected')].length})})()`);
 console.log(info.slice(0,1600));
 p.shot('avp');process.exit(0);
})();
