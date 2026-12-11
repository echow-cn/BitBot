(function(){
  var out=[];
  var fis=document.querySelectorAll('input[type=file]');
  for(var i=0;i<fis.length;i++){
    var e=fis[i],p=e,chain=[];
    for(var k=0;k<4&&p;k++){
      var cls=(p.className&&p.className.toString?p.className.toString():'').replace(/\s+/g,'.');
      chain.push(p.tagName+'#'+(p.id||'-')+(cls?'.'+cls:''));
      p=p.parentElement;
    }
    // find trigger label/button sibling
    var lab=e.closest('label');
    out.push('#'+i+' '+(e.getAttribute('accept')||'noaccept')+' multi='+e.multiple+'\n   '+chain.join(' < ')+'\n   LABEL='+(lab?lab.innerText.replace(/\s+/g,' ').slice(0,40):'-'));
  }
  var cands=[];
  var all=document.querySelectorAll('[class*=upload],[id*=upload]');
  for(var j=0;j<all.length;j++){
    var b=all[j].getBoundingClientRect();
    var t=(all[j].innerText||'').replace(/\s+/g,' ').trim().slice(0,30);
    if(t)cands.push(all[j].tagName+'.'+(all[j].className||'')+'#'+(all[j].id||'-')+' "'+t+'" xy='+Math.round(b.x+b.width/2)+','+Math.round(b.y+b.height/2));
  }
  return 'FILES='+fis.length+'\n'+out.join('\n')+'\n---UPLOADERS\n'+cands.slice(0,15).join('\n');
})()
