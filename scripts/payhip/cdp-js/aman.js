(function(){
  var ms=[].slice.call(document.querySelectorAll('.modal,.bootbox,.modal-dialog,.swal-modal,[role=dialog]')).filter(function(e){var b=e.getBoundingClientRect();return b.width>100&&b.height>40&&getComputedStyle(e).display!=='none'});
  var out=['MODALS='+ms.length];
  ms.slice(0,3).forEach(function(m,i){
    var t=(m.innerText||'').replace(/\s+/g,' ').trim().slice(0,200);
    var bs=[].slice.call(m.querySelectorAll('button,a.btn,input[type=submit]')).map(function(x){return ((x.innerText||x.value||'').trim().slice(0,20))}).filter(Boolean);
    out.push('#'+i+' cls='+(m.className||'')+' txt="'+t+'" btns='+bs.join('/'));
  });
  return out.join('\n');
})()
