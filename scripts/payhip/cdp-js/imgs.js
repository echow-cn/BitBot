(function(){
  var out=[];
  var fis=document.querySelectorAll('input[type=file]');
  for(var i=0;i<fis.length;i++){
    out.push('FILE id='+(fis[i].id||'-')+' cls='+(fis[i].className||'-')+' accept='+(fis[i].getAttribute('accept')||'-')+' multiple='+fis[i].multiple+' hidden='+(fis[i].getBoundingClientRect().width<2));
  }
  out.push('---IMGS');
  var ims=document.querySelectorAll('img');
  for(var j=0;j<ims.length;j++){
    var s=ims[j].src||'', b=ims[j].getBoundingClientRect();
    if(/payhip|cloudfront|amazonaws|imagekit/i.test(s)&&b.width>40){
      out.push('IMG wh='+Math.round(b.width)+'x'+Math.round(b.height)+' cls='+(ims[j].className||'-')+' src='+s.slice(-70));
    }
  }
  out.push('---SECTIONS');
  var hs=document.querySelectorAll('h1,h2,h3,h4,label');
  for(var k=0;k<hs.length;k++){
    var t=(hs[k].innerText||'').replace(/\s+/g,' ').trim();
    var bb=hs[k].getBoundingClientRect();
    if(t&&bb.height>2)out.push('SEC "'+t.slice(0,40)+'" y='+Math.round(bb.y+window.scrollY));
  }
  return 'URL='+location.href+'\n'+out.join('\n');
})()
