(function(){
  var bs=[].slice.call(document.querySelectorAll('button,a,input[type=button],input[type=submit],span,div')).filter(function(x){
    var t=(x.innerText||x.value||'').trim();
    if(t!=='Yes, delete it'&&t!=='Yes, delete it.')return false;
    var r=x.getBoundingClientRect();
    return r.width>10&&r.height>8&&getComputedStyle(x).visibility!=='hidden';
  });
  if(!bs.length)return 'NOBTN';
  var b=bs[bs.length-1],r=b.getBoundingClientRect();
  return Math.round(r.left+r.width/2)+','+Math.round(r.top+r.height/2)+'|'+b.tagName+'.'+b.className+'|txt='+b.innerText.trim();
})()
