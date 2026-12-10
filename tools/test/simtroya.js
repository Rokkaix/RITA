/* RITA otomatik kontrolü — Simülasyonda gerçek TROYA: simülasyon sayfası TROYA penceresini (burada sahte ekran akışı) paylaşır,
   kareler giriş yapılmış RITA sekmesinde okunur, okunan ekran soldaki TROYA ekranında canlı görünür, VIP listesi canlı kopyaya gelir.
   Komut yazınca simülasyona geçer; Bağlantıyı kes / RITA'da Durdur / RITA çıkışı bağlantıyı kapatır. Adlar uydurma (DN…). Depoya yazmaz. */
const BASE=process.env.BASE||'http://localhost:8765';
const{chromium}=require('playwright');(async()=>{const b=await chromium.launch();const ok=(a,v,x)=>console.log((v?'OK ':'HATA ')+a+(x!=null?' · '+x:''));
const SN=['DNALP','DNBOR','DNCAN','DNDAL','DNERK','DNFIR','DNGUL','DNHAS','DNILK','DNKOR','DNLAL','DNMOR','DNNAR','DNOKS','DNPEK'];
const sat=i=>{const kt=String(10+Math.floor((i-1)/6)).padStart(2,'0')+'ABCDEF'[(i-1)%6];return[(' '+i).slice(-2)+'.'+SN[i-1].padEnd(8)+' '+'ABCDEFGHKMNST'[i%13]+' NAV Y **'+(i%4?'BE5':'   ')+'  '+kt+'-M 0/0','   IVIPI DENEME KURUMU GOREVLISI '+['BIR','IKI','UC','DORT','BES'][i%5]]};
const ekran=(a,z,bas,son)=>(bas?['TK8994/05DEC NAV COMMENTED PAX      0 F 3 C 12 Y','']:[]).concat(...Array.from({length:z-a+1},(_,j)=>sat(a+j))).concat(son?['END NAMES']:[]);
const ep=await b.newPage({viewport:{width:820,height:620}});
const goruntu=async L=>{await ep.setContent('<body style="margin:0;background:#000"><pre style="margin:0;padding:10px 12px;color:#3f3;font:16px/1.3 \'DejaVu Sans Mono\',monospace">'+L.map(x=>x.replace(/&/g,'&amp;').replace(/</g,'&lt;')).join('\n')+'\n\n\n<span style="color:#ccc">==> </span></pre></body>');return(await ep.screenshot()).toString('base64')};
const G1=await goruntu(ekran(1,10,1)),G2=await goruntu(ekran(11,15,0,1)),G0=await goruntu(['TROYA LIVE PRODUCTION SYSTEM','','  ENTER COMMAND','']);await ep.close();
const ctx=await b.newContext({viewport:{width:1400,height:950}});const er=[];ctx.on('page',pg=>{pg.on('pageerror',e=>er.push(e.message));pg.on('dialog',d=>d.accept())});
const rita=await ctx.newPage();await rita.goto(BASE+'/');await rita.waitForTimeout(900);
await rita.evaluate(()=>{enter('admin');const k='TK8994 IST-NAV 13:00';if(!D.F.includes(k))D.F.unshift(k);D.AC=D.AC||{};D.AC.TK8994={tip:'320',ad:'Airbus A320',tarih:new Date().toISOString().slice(0,10),kaynak:'deneme'};D.P[k]=[];D.cur=null;tab='ucus';save();render()});
/* ikinci giriş yapılmış RITA sekmesi: kareler yalnız bir sekmede okunmalı */
const rita2=await ctx.newPage();await rita2.goto(BASE+'/');await rita2.waitForTimeout(900);await rita2.evaluate(()=>enter('admin'));
const sim=await ctx.newPage();await sim.goto(BASE+'/simulasyon/');
const bekle=async(pg,fn,ms)=>{const t=Date.now();while(Date.now()-t<ms){if(await pg.evaluate(fn))return true;await pg.waitForTimeout(300)}return false};
ok('simülasyon açıldı (RITA girişli)',await bekle(sim,()=>document.getElementById('kapi').hidden,8000));
ok('bağlantı düğmesi görünür',await sim.evaluate(()=>{const b=document.getElementById('gtr-b');return!b.hidden&&/Gerçek TROYA’yı bağla/.test(b.textContent)&&/bağlı değil/.test(document.getElementById('gtr-d').textContent)}));
/* sahte ekran paylaşımı: tuval akışı, görüntü değiştirilebilir, yanıp sönen imleç */
await sim.evaluate(()=>{const c=document.createElement('canvas');c.width=820;c.height=620;const x=c.getContext('2d');let im=null,on=0;
  window._trGor=u=>new Promise(r=>{const i=new Image();i.onload=()=>{im=i;r()};i.src='data:image/png;base64,'+u});
  setInterval(()=>{x.fillStyle='#000';x.fillRect(0,0,c.width,c.height);if(im)x.drawImage(im,0,0);on^=1;if(on){x.fillStyle='#3f3';x.fillRect(60,560,9,16)}},400);
  navigator.mediaDevices.getDisplayMedia=async()=>c.captureStream(5)});
await sim.evaluate(u=>window._trGor(u),G0);
await sim.click('#gtr-b');
const izl=await bekle(rita,()=>TZ.on===1&&TZ.sim===1,8000)||await bekle(rita2,()=>TZ.on===1&&TZ.sim===1,3000);
const iki=await Promise.all([rita,rita2].map(pg=>pg.evaluate(()=>TZ.on===1)));
ok('kareler giriş yapılmış RITA’da okunuyor (tek sekmede)',izl&&iki.filter(Boolean).length===1,JSON.stringify(iki));
const R=iki[0]?rita:rita2;
ok('simülasyon: “Gerçek TROYA bağlı”',await bekle(sim,()=>/Gerçek TROYA bağlı/.test(document.getElementById('gtr-d').textContent)&&/Bağlantıyı kes/.test(document.getElementById('gtr-b').textContent),5000));
ok('soldaki TROYA ekranı gerçek ekranı gösteriyor',await bekle(sim,()=>/LIVE PRODUCTION/.test(document.getElementById('ekran').textContent)&&document.querySelector('.trm').classList.contains('ayna'),40000),await sim.evaluate(()=>document.getElementById('ekran').textContent.slice(0,80)));
ok('alt satırda GERCEK',await sim.evaluate(()=>document.getElementById('oia-m').textContent==='GERCEK'));
/* 1. sayfa: VIP listesi okunur, RITA'da uçuşa ve simülasyona canlı kopya olarak gelir; sol ekran gerçek listeyi gösterir */
await sim.evaluate(u=>window._trGor(u),G1);
const s1=await bekle(R,()=>{const s=(QCK.sy||{}).TK8994;return s&&s.r.size>=10},60000);
ok('RITA: 1. sayfa 10 VIP',s1,await R.evaluate(()=>TZ.d));
ok('sol ekranda gerçek VIP listesi',await bekle(sim,()=>/COMMENTED/.test(document.getElementById('ekran').textContent)&&/DNALP/.test(document.getElementById('ekran').textContent),20000));
ok('simülasyon canlı kopyası gerçek veriyle açıldı',await bekle(sim,()=>S&&S.canli==='TK8994'&&S.pax.length>=10,15000),await sim.evaluate(()=>S&&S.canli+' '+S.pax.length));
ok('canlı kopya açılınca sol ekran yine gerçek ekran',await sim.evaluate(()=>AYNA.mod==='gercek'&&/COMMENTED/.test(document.getElementById('ekran').textContent)));
ok('durum satırında RITA okuma durumu',await bekle(sim,()=>/10 \/ 15 VIP/.test(document.getElementById('gtr-d').textContent),10000),await sim.evaluate(()=>document.getElementById('gtr-d').textContent));
/* komut yazınca simülasyona geçer, canlı veri üzerinde çalışır */
await sim.fill('#kmt','VIP');await sim.press('#kmt','Enter');await sim.waitForTimeout(300);
const ek=await sim.evaluate(()=>({m:AYNA.mod,t:document.getElementById('ekran').textContent,a:document.getElementById('gtr-a').textContent,o:document.getElementById('oia-m').textContent}));
ok('komut yazınca simülasyon ekranı (canlı veri)',ek.m===''&&/DNALP/.test(ek.t)&&!/COMMENTED/.test(ek.t)&&/Gerçek ekranı göster/.test(ek.a)&&ek.o!=='GERCEK',JSON.stringify(ek).slice(0,200));
/* 2. sayfa: komut yeni yazıldığı için ekran zorla değişmez, sayaç artar; düğmeyle gerçek ekran */
await sim.evaluate(u=>window._trGor(u),G2);
const s2=await bekle(R,()=>{const s=(QCK.sy||{}).TK8994;return s&&s.r.size>=15},60000);
ok('RITA: 2. sayfa, 15 / 15',s2,await R.evaluate(()=>TZ.d));
ok('yeni gerçek ekran sayacı, ekran zorla değişmedi',await bekle(sim,()=>/Gerçek ekranı göster \(\d\)/.test(document.getElementById('gtr-a').textContent)&&AYNA.mod==='',10000),await sim.evaluate(()=>document.getElementById('gtr-a').textContent));
await sim.click('#gtr-a');await sim.waitForTimeout(200);
ok('“Gerçek ekranı göster”: son gerçek ekran (END NAMES)',await sim.evaluate(()=>AYNA.mod==='gercek'&&/END NAMES/.test(document.getElementById('ekran').textContent)&&/DNPEK/.test(document.getElementById('ekran').textContent)));
ok('canlı kopya 15 VIP',await bekle(sim,()=>S&&S.canli==='TK8994'&&S.pax.length===15,10000),await sim.evaluate(()=>S&&S.pax.length));
ok('“Simülasyona geç” düğmesi',await sim.evaluate(()=>{document.getElementById('gtr-a').click();return AYNA.mod===''&&AYNA.elle===1&&!document.querySelector('.trm').classList.contains('ayna')}));
/* kayıt yok */
const kayit=await Promise.all([rita,rita2,sim].map(pg=>pg.evaluate(()=>{try{save&&save()}catch(e){}return/DNALP|DNPEK/i.test(JSON.stringify(localStorage)+JSON.stringify(sessionStorage))})));
ok('yolcu adı hiçbir depoda yok',kayit.every(x=>!x),JSON.stringify(kayit));
/* gerçek TROYA'da yazılan komut simülasyonda görünür */
await R.evaluate(()=>trKomutKaydet('.VIP','CHECK-IN BY VIP'));await sim.waitForTimeout(400);
const kmt=await sim.evaluate(()=>{skAc('troya');return{d:document.getElementById('gtr-d').textContent,t:document.getElementById('ct-sl').textContent}});
ok('gerçek TROYA’da yazılan komut: durum satırında ve SON KOMUTLAR listesinde',/son komut \.VIP/.test(kmt.d)&&/\.VIP[\s\S]*Var/.test(kmt.t),JSON.stringify(kmt).slice(0,200));
await sim.evaluate(()=>skAc('liste'));
/* Bağlantıyı kes → RITA'da izleme durur */
await sim.click('#gtr-b');
ok('Bağlantıyı kes: RITA izlemesi durdu',await bekle(R,()=>!TZ.on,5000)&&await sim.evaluate(()=>!GT.on&&/Gerçek TROYA’yı bağla/.test(document.getElementById('gtr-b').textContent)));
/* yeniden bağla, RITA'da Durdur → simülasyon paylaşımı da kapanır */
await sim.click('#gtr-b');await bekle(R,()=>TZ.on===1&&TZ.sim===1,8000);
await R.click('#triz [data-a="trIzDur"]');
ok('RITA’da Durdur: simülasyon paylaşımı kapandı',await bekle(sim,()=>!GT.on,5000));
/* yeniden bağla, RITA çıkışı → kapı kapanır, paylaşım ve gerçek ekran silinir */
/* ikinci RITA sekmesi kapanır: okuma kalan sekmeye geçer */
await rita2.close();await sim.click('#gtr-b');
ok('sekme kapanınca okuma kalan RITA sekmesinde',await bekle(rita,()=>TZ.on===1&&TZ.sim===1,12000));await sim.evaluate(()=>aynaAc());
await rita.evaluate(()=>logout());await sim.waitForTimeout(1500);
{const c=await sim.evaluate(()=>({k:KAPI,g:GT.on,e:CT.e.length,m:AYNA.mod,t:document.getElementById('ekran').textContent.slice(0,60)}));
ok('RITA çıkışı: kapı kapandı, paylaşım durdu, gerçek ekran silindi',c.k===1&&!c.g&&!c.e&&c.m===''&&!/COMMENTED|END NAMES|LIVE PRODUCTION/.test(c.t),JSON.stringify(c))}
console.log('err',JSON.stringify(er));await b.close()})().catch(e=>{console.log('HATA',e.message);process.exit(1)});
