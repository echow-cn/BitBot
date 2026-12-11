(function(){
  var rows=[].slice.call(document.querySelectorAll('.js-upload-digital-file-row'));
  var t=rows.filter(function(r){var f=r.querySelector('.js-file-name-input');return f&&f.value.indexOf('v1.0')>=0})[0];
  var b=t.querySelector('.js-uploaddelete');
  var r=b.getBoundingClientRect();
  var cx=Math.round(r.left+r.width/2), cy=Math.round(r.top+r.height/2);
  var top=document.elementFromPoint(cx,cy);
  var evs='-';
  try{
    var jq=(window.jQuery||window.$);
    if(jq){var e=jq._data?jq._data(b,'events'):null; evs=e?Object.keys(e).map(function(k){return k+':'+e[k].length}).join(','):'none';}
  }catch(x){evs='err '+x.message}
  return 'xy='+cx+','+cy+' top='+(top?top.tagName+'.'+top.className:'-')
    +' sameOrChild='+(top&&(top===b||b.contains(top))?1:0)
    +' rect='+JSON.stringify([Math.round(r.left),Math.round(r.top),Math.round(r.width),Math.round(r.height)])
    +' events='+evs
    +' vw='+innerWidth+'x'+innerHeight
    +' scroll='+scrollX+','+scrollY;
})()
