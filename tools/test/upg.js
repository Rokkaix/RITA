/* RITA otomatik kontrolü — dış hatta business upgrade simülasyonu ve "Business upgrade yap". Uydurma veri, depoya yazmaz. */
const BASE=process.env.BASE||'http://localhost:8765';
const{chromium}=require('playwright');(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:1366,height:1000}});const er=[];p.on('pageerror',e=>er.push(e.message));p.on('dialog',d=>d.accept());
await p.addInitScript(()=>{try{localStorage.setItem('rita-kur-x','1')}catch(e){}});await p.goto(BASE+'/');await p.waitForTimeout(900);await p.evaluate(()=>enter('admin'));await p.waitForTimeout(500);
const ok=(ad,v,x)=>console.log((v?'OK ':'HATA ')+ad+(x?' · '+x:''));
await p.evaluate(()=>{const k='TK9991 IST-LHR 23:30';if(!D.F.includes(k))D.F.push(k);D.AC=D.AC||{};D.AC.TK9991={tip:'73H',ad:'Boeing 737-800',tarih:new Date().toISOString().slice(0,10),kaynak:'deneme'};save()});
const R=(no,soy,ad,g,k,not,o)=>Object.assign({no,k:soy+'|'+ad+'|'+g,soyad:soy,adBas:ad,koltuk:k,ci:true,sinif:'Y',not},o||{});
const Y=[R(1,'FIDAN','H','G1','1A','!VIP! DISISLERI BAKANI'),R(2,'BOLAT','O','G2','1B','!VIP! TICARET BAKANI'),R(3,'GULER','A','G3','7E','!VIP! AK PARTI GRUP BASKANI SIVAS MV'),R(4,'AYRIM','S','G4','8D','!VIP! ISTANBUL MV')];
const K={};['1E','1F','2A','2B','2E','2F','3A','3B','3E','3F','4A','4B','4E','4F'].forEach(k=>K[k]='dolu');['1A','1B','7E','8D'].forEach(k=>K[k]='dolu');
await p.evaluate(m=>yerimiAl(m),{tur:'tam',surum:11,demo:1,ucus:{no:'TK9991',tarih:'29NOV'},yolcular:Y,koltuklar:K,beklenen:4});await p.waitForTimeout(1500);
await p.evaluate(()=>{D.cur=D.F.find(f=>flNo(f)==='TK9991');tab='ucus';render()});await p.waitForTimeout(200);
const yer=()=>p.evaluate(()=>Object.fromEntries(ppl().map(q=>[q.n,(q.seat||'-')+'/'+q.cab+(q.upHedef?' hedef '+q.upHedef:'')])));
const y0=await yer();ok('dış hat: VIP olmayanın business koltuğu alınmaz',/E$/.test(y0['Abdullah Güler'].split(' ')[0])&&/E$/.test(y0['Şamil Ayrım'].split(' ')[0]),JSON.stringify(y0));
ok('boşalırsa geçmesi gereken koltuk',/hedef [1-4][A-F]/.test(y0['Abdullah Güler'])&&/hedef [1-4][A-F]/.test(y0['Şamil Ayrım']));
const sim=await p.evaluate(()=>(document.querySelector('.swapbar.ups')||{}).textContent||'');ok('simülasyon paneli',/Business upgrade simülasyonu/.test(sim)&&/taşınacak yolcu/.test(sim),sim.slice(0,160));
ok('simülasyon gerçek planı bozmaz',JSON.stringify(await yer())===JSON.stringify(y0));
const ls0=await p.evaluate(()=>localStorage.getItem('priora')||'');
await p.click('[data-a="upgYap"]');await p.waitForTimeout(400);const y1=await yer();
ok('Business upgrade yap: hakkı olanlar business’ta',/\/B$/.test(y1['Abdullah Güler'])&&/\/B$/.test(y1['Şamil Ayrım']),JSON.stringify(y1));
ok('hedef koltuklar uygulanan planla aynı',y1['Abdullah Güler'].startsWith(y0['Abdullah Güler'].split('hedef ')[1])&&y1['Şamil Ayrım'].startsWith(y0['Şamil Ayrım'].split('hedef ')[1]));
const uy=await p.evaluate(()=>[...document.querySelectorAll('#pax .pwu')].map(e=>e.textContent).join(' | '));ok('yolcu taşınmalı uyarısı',/Quick Check’te taşınmalı/.test(uy),uy);
const yap=await p.evaluate(()=>{window._ut='qc';render();const t=(document.querySelector('.yap')||{}).textContent||'';window._ut='plan';render();return t});ok('Quick Check’te yapılacaklar',/yolcu taşınmalı/.test(yap));
await al2();async function al2(){await p.evaluate(m=>yerimiAl(m),{tur:'tam',surum:11,demo:1,takip:1,ucus:{no:'TK9991',tarih:'29NOV'},yolcular:Y,koltuklar:K,beklenen:4});await p.waitForTimeout(1500)}
ok('canlı güncellemede upgrade korunur',JSON.stringify(await yer())===JSON.stringify(y1));
await p.click('[data-a="upgYap"]');await p.waitForTimeout(400);ok('geri al: eski plan',JSON.stringify(await yer())===JSON.stringify(y0));
// plan kilitliyken simülasyon gerçek plana sızmaz: business ve ekonomi doluyken koltuksuz yeni bakan dolu koltuğa sabitlenmez
await p.click('[data-a="planKilit"]');await p.waitForTimeout(200);const KD=Object.assign({},K);for(let r=5;r<=30;r++)['A','B','C','D','E','F'].forEach(l=>{if(!KD[r+l])KD[r+l]='dolu'});
await p.evaluate(m=>yerimiAl(m),{tur:'tam',surum:11,demo:1,takip:1,ucus:{no:'TK9991',tarih:'29NOV'},yolcular:Y.concat([R(5,'KURUM','M','G9','','!VIP! CEVRE SEHIRCILIK BAKANI')]),koltuklar:KD,beklenen:5});await p.waitForTimeout(1500);
const ku=await p.evaluate(()=>{const q=ppl().find(x=>/Kurum/.test(x.n));return q?(q.seat||'-')+(q.fix?' fix '+q.fix:''):'yok'});ok('kilitliyken simülasyon gerçek plana sızmaz',!/fix/.test(ku)&&!/^[1-4][A-F]/.test(ku),ku);
await p.click('[data-a="planKilit"]');await p.waitForTimeout(200);
console.log('err',er);await b.close()})();
