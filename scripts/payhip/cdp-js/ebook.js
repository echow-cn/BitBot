(function(){
  var rows=document.querySelectorAll('.js-upload-digital-file-row');
  var out=['ROWS='+rows.length];
  for(var i=0;i<rows.length;i++){
    var r=rows[i];
    var fn=r.querySelector('.js-file-name-input');
    var fi=r.querySelector('input[type=file]');
    var txt=(r.innerText||'').replace(/\s+/g,' ').trim().slice(0,60);
    out.push('#'+i+' name="'+(fn?fn.value:'-')+'" fileInput='+(fi?fi.id||'yes':'no')+' txt="'+txt+'"');
  }
  out.push('UPBTN='+[].slice.call(document.querySelectorAll('a,button')).filter(function(x){return /Upload another product file/i.test(x.innerText||'')}).length);
  var box=document.getElementById('ebook_files');
  out.push('EBOOKBOX='+(box?box.className:'-'));
  var fis=box?box.querySelectorAll('input[type=file]'):[];
  out.push('BOXFILEINPUTS='+fis.length);
  for(var k=0;k<fis.length;k++){var e=fis[k];out.push(' fi#'+k+' id='+e.id+' multi='+e.multiple+' inRow='+(e.closest('.js-upload-digital-file-row')?1:0))}
  return out.join('\n');
})()
