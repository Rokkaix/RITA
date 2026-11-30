// Mesaj kanalı: node tools/msj.js coz <anahtar> < yorumlar.json  |  node tools/msj.js yaz <anahtar> "metin"
const b=s=>Buffer.from(s.replace(/-/g,'+').replace(/_/g,'/'),'base64'),u=x=>Buffer.from(x).toString('base64').replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'');
(async()=>{const[, ,mod,key,txt]=process.argv;const k=await crypto.subtle.importKey('raw',b(key),'AES-GCM',false,['encrypt','decrypt']);
 if(mod==='yaz'){const iv=crypto.getRandomValues(new Uint8Array(12));const ct=await crypto.subtle.encrypt({name:'AES-GCM',iv},k,new TextEncoder().encode(JSON.stringify({m:txt})));
  process.stdout.write('RITA-C '+Buffer.from(JSON.stringify({v:1,iv:u(iv),ct:u(new Uint8Array(ct))})).toString('base64'));return}
 const J=JSON.parse(require('fs').readFileSync(0));for(const c of J){const m=/^RITA-(M|C) (\S+)/.exec(c.body||'');if(!m)continue;
  try{const d=JSON.parse(Buffer.from(m[2],'base64'));const o=JSON.parse(Buffer.from(await crypto.subtle.decrypt({name:'AES-GCM',iv:b(d.iv)},k,b(d.ct))).toString());console.log(c.id,c.created_at,m[1],o.kod||'',JSON.stringify(o.m))}catch(e){console.log(c.id,m[1],'(açılamadı)')}}})();
