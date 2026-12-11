(function(){
  var out=[];
  var els=document.querySelectorAll('a,button');
  for(var i=0;i<els.length;i++){
    var e=els[i],b=e.getBoundingClientRect();
    if(b.width<2||b.height<2)continue;
    var t=(e.innerText||'').replace(/\s+/g,' ').trim().slice(0,40);
    if(!t)continue;
    out.push(e.tagName+':'+t+' |href='+(e.getAttribute('href')||'-')+'|xy='+Math.round(b.x+b.width/2)+','+Math.round(b.y+b.height/2));
  }
  return 'URL='+location.href+'\n'+out.slice(0,120).join('\n');
})()
