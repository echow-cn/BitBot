(function(){
  var t=document.body.innerText.replace(/\s+/g,' ');
  var keys=["160 prompts, filed by the job","What it does for you","take the sampler first","Instant download after checkout"];
  var r=keys.map(function(k){return (t.indexOf(k)>=0?'OK ':'MISS ')+k});
  var h1=document.querySelector('h1');
  return 'URL='+location.href+'\nTITLE='+document.title+'\nH1='+(h1?h1.innerText.trim().slice(0,80):'-')+'\nTEXTLEN='+t.length+'\n'+r.join('\n');
})()
