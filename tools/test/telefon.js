/* RITA otomatik kontrolü — yerel sunucuda (_site) çalışır, depoya hiçbir şey yazmaz */
const OUT=process.env.OUT||require('os').tmpdir(),BASE=process.env.BASE||'http://localhost:8765';
const {chromium,devices}=require('playwright');(async()=>{const b=await chromium.launch();const out=[];
for(const dv of ['iPhone SE','iPhone 13','Pixel 5']){const c=await b.newContext({...devices[dv],deviceScaleFactor:1});const p=await c.newPage();const E=[];p.on('pageerror',e=>E.push(e.message));
await p.addInitScript(()=>{try{localStorage.setItem('rita-kur-x','1')}catch(e){}});await p.goto(BASE+'/');await p.waitForTimeout(800);
for(const rol of ['admin','staff']){await p.evaluate(r=>{enter(r);A.demo()},rol);await p.waitForTimeout(400);
for(const t of ['ucus','rical','kurum','c90','not','ops','ayar','gunluk']){if(rol==='staff'&&t==='ops')continue;await p.evaluate(t=>{tab=t;render()},t);await p.waitForTimeout(150);
 const r=await p.evaluate(()=>{const W=innerWidth,bad=[...document.querySelectorAll('#view *')].filter(e=>{const q=e.getBoundingClientRect();return q.width&&q.right>W+1&&!e.closest('.strip,.ws,.cabin-scroll,.mg,.mt,.qcg,[style*="overflow-x"],.chips,.sg,.tbl,table,.rn')}).slice(0,3).map(e=>e.className||e.tagName);
  const inp=[...document.querySelectorAll('#view input:not([type=checkbox]):not([type=radio]):not([type=file]),#view select')].filter(e=>e.offsetParent&&parseFloat(getComputedStyle(e).fontSize)<16).map(e=>e.id||e.placeholder);return{bad,inp,sw:document.querySelector('main').scrollWidth>W+1}});
 if(r.bad.length||r.inp.length||r.sw)out.push(dv+' '+rol+' '+t+' '+JSON.stringify(r))}
 await p.evaluate(()=>logout&&showLogin())}
if(E.length)out.push(dv+' HATA '+E.join('|'));await c.close()}
console.log(out.join('\n')||'telefon: sorun yok');await b.close()})()
