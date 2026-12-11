(()=>{const b=window.payhipBuilder;if(!b)return 'NO';const k=Object.keys(b);return JSON.stringify({keys:k.slice(0,40),types:k.slice(0,40).map(x=>typeof b[x])})})()
