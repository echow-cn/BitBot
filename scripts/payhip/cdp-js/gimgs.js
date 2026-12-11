(function(){
  var imgs=[].slice.call(document.images).filter(function(im){
    var s=im.src||''; return /s3\.amazonaws|payhip\.com\/cdn-cgi/.test(s) && im.naturalWidth>80;
  }).map(function(im){return im.src.split('/').pop().slice(0,26)+'('+im.naturalWidth+'x'+im.naturalHeight+')'});
  var uniq=imgs.filter(function(v,i){return imgs.indexOf(v)===i});
  return 'N='+uniq.length+' :: '+uniq.join(' | ');
})()
