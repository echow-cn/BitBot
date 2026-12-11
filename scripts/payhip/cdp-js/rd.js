const {execSync}=require('child_process');
try{
 const out=execSync('type "C:\\Users\\We\\AppData\\Roaming\\io.github.clash-verge-rev.clash-verge-rev\\clash-verge.yaml"',{encoding:'utf8'});
 console.log(out.split('\n').filter(l=>/secret|external|port|mode|mixed/i.test(l)).slice(0,15).join('\n'));
}catch(e){console.log('ERR',e.message)}
