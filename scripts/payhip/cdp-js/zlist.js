(function(){
  var z=document.querySelectorAll('.js-preview-images-zone .preview-image');
  var out=[];
  for(var i=0;i<z.length;i++){
    var im=z[i].querySelector('.image-zone img');
    var tick=z[i].querySelector('.image-tick');
    out.push('#'+i+' no='+z[i].className.replace(/.*preview-show-/,'')+' tick='+(tick&&tick.style.display!=='none'?'Y':'N')+' src='+(im?im.src.slice(-55):'-'));
  }
  return 'N='+z.length+'\n'+out.join('\n');
})()
