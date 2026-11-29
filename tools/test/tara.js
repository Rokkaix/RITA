/* RITA otomatik kontrolü — yerel sunucuda (_site) çalışır, depoya hiçbir şey yazmaz */
const OUT=process.env.OUT||require('os').tmpdir(),BASE=process.env.BASE||'http://localhost:8765';
const {chromium,devices}=require('playwright');(async()=>{const b=await chromium.launch();const rol=process.argv[3]||'admin';const c=await b.newContext({...devices['iPhone 13'],deviceScaleFactor:1});const p=await c.newPage();const er=[];let ctx='';p.on('pageerror',e=>er.push(ctx+' :: '+e.message));p.on('dialog',d=>d.dismiss());
await p.addInitScript(()=>{try{localStorage.setItem('rita-kur-x','1')}catch(e){}});await p.goto(BASE+'/');await p.waitForTimeout(1000);await p.evaluate(r=>enter(r),rol);await p.waitForTimeout(2000);
const tabs=await p.evaluate(()=>['ucus','kars','rical','kurum','c90','not'].concat(isAdmin()?['ops']:[]).concat(['ayar','gunluk']));
for(const t of tabs.concat(['gunluk'])){await p.evaluate(t=>{closeSheet&&closeSheet();tab=t;render()},t);await p.waitForTimeout(150);
  const acts=await p.evaluate(()=>[...document.querySelectorAll('#view [data-a]')].map((e,i)=>({i,a:e.dataset.a,vis:!!(e.offsetWidth||e.offsetHeight)})));const seen=new Set();
  for(const x of acts){if(seen.has(x.a)||/^(reset|restore|lock|logout|tab|sahaAc|krTemizle|krSil|ghDel|perSil|opsSil|flightDel|paxDel|clearAll|backup|opsKartSil|opsHepsiniTemizle|ornekSil|fotoSil|riDel)$/.test(x.a)||!x.vis)continue;seen.add(x.a);
    await p.evaluate(t=>{closeSheet&&closeSheet();tab=t;render()},t);await p.waitForTimeout(60);ctx=t+'>'+x.a;
    try{await p.evaluate(i=>{const e=document.querySelectorAll('#view [data-a]')[i];e&&e.click()},x.i);await p.waitForTimeout(80)}catch(e){er.push(ctx+' pw '+e.message.split('\n')[0])}}}
console.log('rol',rol,[...new Set(er)].join('\n')||'HATA YOK');await b.close()})()
