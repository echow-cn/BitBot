(function(){
  var z=document.querySelector('.js-preview-images-zone');
  if(!z)return 'NOZONE';
  var p=z.parentElement;
  var h=p.outerHTML.replace(/\s+/g,' ');
  var inputs=p.querySelectorAll('input,button,label');
  var ls=[];
  for(var i=0;i<inputs.length;i++){var e=inputs[i];var b=e.getBoundingClientRect();
    ls.push(e.tagName+'['+(e.type||'')+'] cls='+(e.className&&e.className.toString?e.className.toString():'')+' txt='+((e.innerText||e.value||'').replace(/\s+/g,' ').trim().slice(0,25))+' wh='+Math.round(b.width)+'x'+Math.round(b.height));}
  return 'PARENT_CLS='+(p.className||'')+'\nCTRLS='+ls.length+'\n'+ls.join('\n')+'\nHTML_TAIL='+h.slice(-900);
})()
