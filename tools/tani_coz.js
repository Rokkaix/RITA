// kullanım: node tani_coz.js <dosya.json> <anahtar>  → çözülmüş JSON
const fs=require('fs');const d=JSON.parse(fs.readFileSync(process.argv[2]));const b=s=>Buffer.from(s.replace(/-/g,'+').replace(/_/g,'/'),'base64');
(async()=>{const k=await crypto.subtle.importKey('raw',b(process.argv[3]),'AES-GCM',false,['decrypt']);const p=await crypto.subtle.decrypt({name:'AES-GCM',iv:b(d.iv)},k,b(d.ct));process.stdout.write(Buffer.from(p).toString())})();
