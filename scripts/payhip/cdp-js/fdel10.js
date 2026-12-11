(function(){
  var rows=[].slice.call(document.querySelectorAll('.js-upload-digital-file-row'));
  var t=rows.filter(function(r){var f=r.querySelector('.js-file-name-input');return f&&f.value.indexOf('v1.0')>=0})[0];
  if(!t)return 'NOROW';
  var b=t.querySelector('.js-uploaddelete')||t.querySelector('a');
  if(!b)return 'NOBTN';
  var r=b.getBoundingClientRect();
  if(r.width<2||r.height<2){t.scrollIntoView({block:'center'});r=b.getBoundingClientRect();}
  return Math.round(r.left+r.width/2)+','+Math.round(r.top+r.height/2)+'|tag='+b.tagName+'|cls='+b.className;
})()
