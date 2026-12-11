(function(){
  return (function(){
    var rows=[].slice.call(document.querySelectorAll('.js-upload-digital-file-row'));
    var target=rows.filter(function(r){var f=r.querySelector('.js-file-name-input');return f&&f.value.indexOf('v1.0')>=0})[0];
    if(!target)return 'NOROW';
    var b=target.querySelector('.js-uploaddelete');
    if(!b)return 'NOBTN';
    b.click();
    return 'CLICKED';
  })();
})()
