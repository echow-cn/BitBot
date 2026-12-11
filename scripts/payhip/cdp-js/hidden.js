(function(){
  var res=[];
  var els=document.querySelectorAll('input[type=hidden],textarea');
  for(var i=0;i<els.length;i++){
    var v=(els[i].value||'');
    if(v.length>200){
      res.push((els[i].tagName)+' name='+(els[i].getAttribute('name')||'-')+' id='+(els[i].id||'-')+' len='+v.length+' head='+v.slice(0,60).replace(/\n/g,' '));
    }
  }
  var ed=document.querySelector('.ql-editor');
  var q=(window.Quill&&ed)?'hasQuill':'noQuill';
  return 'Q='+q+' htmlLen='+(ed?ed.innerHTML.length:0)+'\nBIGFIELDS='+res.length+'\n'+res.join('\n');
})()
