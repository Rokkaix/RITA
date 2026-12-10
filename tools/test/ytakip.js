/* RITA otomatik kontrolü — yerel sunucuda (_site) çalışır, depoya hiçbir şey yazmaz */
const OUT=process.env.OUT||require('os').tmpdir(),BASE=process.env.BASE||'http://localhost:8765';
const {chromium}=require('playwright');const fs=require('fs'),path=require('path');const SITE=require('path').join(__dirname,'../../_site');
const mime=f=>f.endsWith('.html')?'text/html':f.endsWith('.js')?'text/javascript':f.endsWith('.json')?'application/json':'application/octet-stream';
const sonuc=[];const ok=(ad,k)=>{sonuc.push((k?'GEÇTİ ':'KALDI ')+ad);};
(async()=>{const b=await chromium.launch();
const ortam=async()=>{const ctx=await b.newContext({viewport:{width:1366,height:900}});
 await ctx.route('https://rokkaix.github.io/**',r=>{let u=new URL(r.request().url()).pathname.replace(/^\/RITA\/?/,'');if(!u||u.endsWith('/'))u+='index.html';const f=path.join(SITE,u);if(!fs.existsSync(f))return r.fulfill({status:404,body:''});r.fulfill({status:200,contentType:mime(f),body:fs.readFileSync(f)})});
 await ctx.route('https://checkin.thy.com/**',r=>r.fulfill({status:404,body:''}));
 return ctx};
const KOD=(s=>{const i=s.indexOf('var KOD=');return JSON.parse(s.slice(i+8,s.indexOf('\n',i)).replace(/;$/,''))})(fs.readFileSync(SITE+'/yerimi/index.html','utf8'));
const er=[];
const say=async P=>P.evaluate(()=>{const s=(QCK.sy||{}).TK2190;const f=D.F.find(x=>x.startsWith('TK2190'));return{n:s?s.r.size:0,bek:s?s.bek:0,pax:f?(D.P[f]||[]).filter(p=>p.canli).length:0,adlar:s?[...s.r.values()].map(y=>y.no):[]}});
/* --- Senaryo 4: deneme sayfası (sayfa içi geçiş) + takip: RITA'da başka ekrandayken çekilmemeli --- */
{const ctx=await ortam();const qc=await ctx.newPage();qc.on('pageerror',e=>er.push('dq:'+e.message));qc.on('dialog',d=>{er.push('uyarı:'+d.message());d.accept()});
 await qc.goto('https://rokkaix.github.io/RITA/yerimi/deneme.html');await qc.waitForTimeout(400);
 const pop=ctx.waitForEvent('page');await qc.click('#calistir');const R=await pop;R.on('pageerror',e=>er.push('R:'+e.message));await R.waitForLoadState();await R.waitForTimeout(2500);await R.evaluate(()=>enter('admin'));await R.waitForTimeout(800);
 /* giriş yokken gelen veri alınmaz: girişten sonra yer imine yeniden dokunulur */
 await qc.bringToFront();await qc.click('#calistir');await R.waitForTimeout(2500);
 const no=await R.evaluate(()=>Object.keys(QCK.sy||{})[0]);
 await R.evaluate(()=>{tab='rical';render()});
 await qc.bringToFront();await qc.click('a[data-p="2"]');await qc.waitForTimeout(2600);await qc.click('a[data-p="3"]');await qc.waitForTimeout(2600);
 const st=await R.evaluate(n=>{const s=QCK.sy[n];return{tab,n:s.r.size,bek:s.bek}},no);
 ok('takip: sayfa 2 ve 3 kendiliğinden geldi ('+st.n+'/7)',st.n===7);
 ok('takip sırasında RITA ekranı değişmedi (Rehber’de kaldı: '+st.tab+')',st.tab==='rical');
 await ctx.close()}
/* --- Senaryo 5: Quick Check’te liste sıralaması değişirse aynı yolcu iki kez görünmez --- */
{const ctx=await ortam();const R=await ctx.newPage();R.on('pageerror',e=>er.push('S:'+e.message));await R.goto('https://rokkaix.github.io/RITA/#qc');await R.waitForTimeout(2000);await R.evaluate(()=>enter('admin'));
 const n=await R.evaluate(()=>{const y=(no,s,k)=>({k:s+'|A|',soyad:s,adBas:'A',koltuk:k,ci:false,sinif:'Y',not:'!VIP! TEST',no});const m=x=>({kaynak:'yerimi',surum:4,tur:'tam',ucus:{no:'TK9999',tarih:'24NOV'},yolcular:x,koltuklar:null,sayfa:0,toplam:0,ilkNo:1,beklenen:0,zaman:Date.now()});
  yerimiAl(m([y(1,'AAA','5A'),y(2,'BBB','5B')]));yerimiAl(m([y(1,'BBB','5B'),y(2,'AAA','5A')]));const s=QCK.sy.TK9999;return [...s.r.values()].map(v=>v.soyad).sort().join(',')});
 ok('sıralama değişince yinelenme yok ('+n+')',n==='AAA,BBB');await ctx.close()}
console.log(sonuc.join('\n'));console.log('hatalar:',er.filter(x=>!/uyarı:RITA: .*okundu ve kopyalandı/.test(x)).join(' | ')||'yok');await b.close()})()
