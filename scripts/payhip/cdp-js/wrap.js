(function(){
  var im=null, ims=document.querySelectorAll('img');
  for(var i=0;i<ims.length;i++){var b=ims[i].getBoundingClientRect();if(b.width>=140&&b.width<=160&&/amazonaws|payhip/.test(ims[i].src)){im=ims[i];break}}
  if(!im)return 'NOIMG';
  var p=im, chain=[];
  for(var k=0;k<4&&p;k++){chain.push(p.tagName+'.'+(p.className&&p.className.toString?p.className.toString():'')+'#'+(p.id||''));p=p.parentElement}
  var box=im.closest('div');
  var wrap=im.parentElement.parentElement;
  return 'CHAIN='+chain.join(' > ')+'\nWRAP_HTML='+wrap.outerHTML.replace(/\s+/g,' ').slice(0,1200);
})()
