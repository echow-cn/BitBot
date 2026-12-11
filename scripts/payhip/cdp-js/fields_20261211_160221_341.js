(function(){
  var out=[];
  var f=document.querySelectorAll('input,textarea,select,button,[contenteditable]');
  for(var i=0;i<f.length;i++){
    var e=f[i],b=e.getBoundingClientRect();
    var tag=e.tagName.toLowerCase();
    var id=e.id||'', nm=e.getAttribute('name')||'';
    var ph=e.getAttribute('placeholder')||'';
    var cls=(e.className&&e.className.toString?e.className.toString():'').slice(0,60);
    var vis=b.height>2&&b.width>2;
    out.push((vis?'V ':'h ')+tag+' id='+id+' name='+nm+' ph='+ph+' cls='+cls+' xy='+Math.round(b.x)+','+Math.round(b.y)+' wh='+Math.round(b.width)+'x'+Math.round(b.height));
  }
  return 'URL='+location.href+'\nTITLE='+document.title+'\nN='+f.length+'\n'+out.join('\n');
})()
