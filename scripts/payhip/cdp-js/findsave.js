(function(){
  var out=[];
  var els=document.querySelectorAll('a,button,input[type=submit],div[role=button],span.btn');
  for(var i=0;i<els.length;i++){
    var e=els[i],b=e.getBoundingClientRect();
    var t=(e.innerText||e.value||'').replace(/\s+/g,' ').trim();
    if(!/^(Save|Update|Publish|Delete|Preview)/i.test(t))continue;
    out.push(e.tagName+'['+(e.type||'')+'] "'+t.slice(0,30)+'" cls='+(e.className||'')+' xy='+Math.round(b.x+b.width/2)+','+Math.round(b.y+b.height/2)+' vis='+(b.height>2));
  }
  return 'URL='+location.href+'\n'+out.join('\n');
})()
