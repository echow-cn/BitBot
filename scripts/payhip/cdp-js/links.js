(function(){
  var out=[];
  var as=document.querySelectorAll('a');
  for(var i=0;i<as.length;i++){
    var t=(as[i].innerText||'').replace(/\s+/g,' ').trim().slice(0,40);
    var h=as[i].getAttribute('href')||'';
    if(/edit|product|dashboard|admin/i.test(h)||/edit|manage/i.test(t)){
      out.push(t+' => '+h);
    }
  }
  return 'URL='+location.href+'\nLEN='+as.length+'\n'+out.slice(0,60).join('\n');
})()
