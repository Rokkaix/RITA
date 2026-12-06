/* uçak takip eşitleme: iki cihaz (ayrı tarayıcı bağlamı), sunucu taklidi; sunucu yalnız şifreli veri görür. Veri uydurmadır. */
const{chromium}=require('playwright');(async()=>{const b=await chromium.launch();const BASE=process.env.BASE||'http://localhost:8765';
const ok=(a,v,x)=>console.log((v?'OK ':'HATA ')+a+(x!=null?' · '+x:''));const er=[];const KV={};let gor='';
const ac=async()=>{const c=await b.newContext({viewport:{width:1280,height:850}});await c.route('https://rita-bildirim.rita-8c559a.workers.dev/**',async r=>{const u=new URL(r.request().url());
  if(u.pathname!=='/kars')return r.fulfill({status:200,contentType:'application/json',body:'{}'});
  if(r.request().method()==='GET')return r.fulfill({status:200,contentType:'application/json',body:JSON.stringify({v:KV[u.searchParams.get('id')]||''})});
  const k=JSON.parse(r.request().postData());KV[k.id]=k.v;gor+=k.v;return r.fulfill({status:200,contentType:'application/json',body:'{"tamam":true}'})});
  const p=await c.newPage();p.on('pageerror',e=>er.push(e.message));await p.addInitScript(()=>{try{localStorage.setItem('rita-kur-x','1')}catch(e){}});await p.goto(BASE+'/');await p.waitForTimeout(800);
  await p.evaluate(async()=>{enter('admin');await ksTuret('deneme-sifre');tab='ops';render()});await p.waitForTimeout(400);return p};
const pc=await ac(),tel=await ac();
/* bilgisayarda kadro + elle değişiklik */
await pc.evaluate(async()=>{OSY.el=Date.now();D.PER=[{id:'x1',ad:'Deneme Bir'},{id:'x2',ad:'Deneme İki'}];save();await new Promise(r=>setTimeout(r,1800));while(OSY.gonder)await new Promise(r=>setTimeout(r,100))});
ok('sunucuya yalnız şifreli veri gitti',gor.length>0&&!/Deneme/.test(gor)&&!/Deneme/.test(Buffer.from(gor,'base64').toString('latin1')));
await tel.evaluate(()=>osCek());await tel.waitForTimeout(500);
const t1=await tel.evaluate(()=>PER().map(x=>x.ad).join(','));ok('telefon kadroyu aldı',t1==='Deneme Bir,Deneme İki',t1);
/* telefonda kendiliğinden (denetim) değişiklik sürüm almaz, bilgisayarın yeni düzenlemesini ezmez */
await tel.evaluate(()=>{OSY.oto=1;D.MOX={a:{n:2}};save();OSY.oto=0});
await pc.evaluate(async()=>{OSY.el=Date.now();PER().push({id:'x3',ad:'Deneme Üç'});save();await new Promise(r=>setTimeout(r,1800));while(OSY.gonder)await new Promise(r=>setTimeout(r,100))});
await tel.evaluate(()=>osCek());await tel.waitForTimeout(500);
const t2=await tel.evaluate(()=>PER().length);ok('kendiliğinden değişiklik yeni planı ezmedi',t2===3,t2);
/* telefonda elle değişiklik → bilgisayara */
await tel.evaluate(async()=>{OSY.el=Date.now();D.PER=PER().filter(x=>x.id!=='x1');save();await new Promise(r=>setTimeout(r,1800));while(OSY.gonder)await new Promise(r=>setTimeout(r,100))});
await pc.evaluate(()=>osCek());await pc.waitForTimeout(500);
const t3=await pc.evaluate(()=>PER().map(x=>x.id).join(','));ok('telefondaki çıkarma bilgisayara geçti',t3==='x2,x3',t3);
/* sunucu kaydı silinse (24 saat) eski sürüm yeniyi ezmez */
for(const k in KV)delete KV[k];
await tel.evaluate(async()=>{await osCek()});await pc.evaluate(async()=>{await osCek()});
const t4=await pc.evaluate(()=>PER().length),t5=await tel.evaluate(()=>PER().length);ok('sunucu boşalınca veri korunur',t4===2&&t5===2,t4+'/'+t5);
const es=await pc.evaluate(()=>{const e=document.querySelector('#mo-es');return e?e.textContent:''});ok('Atama ekranında eşitleme durumu',/eşitli/.test(es),es);
ok('sayfa hatası yok',!er.length,er.join(' | '));await b.close()})();
