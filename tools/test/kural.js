/* RITA otomatik kontrolü — Kural Paneli: her kural yerleşimi değiştirir, önizleme gösterir, varsayılana döner; "Neden?" gerekçesi. Uydurma veri, depoya yazmaz. */
const BASE=process.env.BASE||'http://localhost:8765';
const{chromium}=require('playwright');(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:1366,height:1000}});const er=[];p.on('pageerror',e=>er.push(e.message));p.on('dialog',d=>d.accept());
await p.addInitScript(()=>{try{localStorage.setItem('rita-kur-x','1')}catch(e){}});await p.goto(BASE+'/');await p.waitForTimeout(900);await p.evaluate(()=>enter('admin'));await p.waitForTimeout(400);
const ok=(ad,v,x)=>console.log((v?'OK ':'HATA ')+ad+(x?' · '+x:''));
await p.evaluate(()=>{const k='TK9991 IST-LHR 23:30';if(!D.F.includes(k))D.F.push(k);D.AC=D.AC||{};D.AC.TK9991={tip:'73H',ad:'Boeing 737-800',tarih:new Date().toISOString().slice(0,10),kaynak:'deneme'};save()});
const R=(no,soy,ad,g,k,not,o)=>Object.assign({no,k:soy+'|'+ad+'|'+g,soyad:soy,adBas:ad,koltuk:k,ci:true,sinif:'Y',not},o||{});
const Y=[R(1,'FIDAN','H','G1','9A','!VIP! DISISLERI BAKANI'),R(2,'GULER','A','G5','7E','!VIP! AK PARTI GRUP BASKANI SIVAS MV'),R(3,'GULER','F','G5','7F','!VIP! SIVAS MV ESI')];
const K={};['1A','1B','1E','1F','2A','2B','2E','2F','3A','3B','3E','3F','4A','4B','4E'].forEach(k=>K[k]='dolu');['9A','7E','7F'].forEach(k=>K[k]='dolu');
await p.evaluate(m=>yerimiAl(m),{tur:'tam',surum:11,demo:1,ucus:{no:'TK9991',tarih:'29NOV'},yolcular:Y,koltuklar:K,beklenen:3});await p.waitForTimeout(1500);
await p.evaluate(()=>{D.cur=D.F.find(f=>flNo(f)==='TK9991');A.ricalDuzen()});await p.waitForTimeout(300);
const yer=()=>p.evaluate(()=>Object.fromEntries(ppl().map(q=>[q.n,(q.seat||'-')+((q.comp||[]).length?'+'+q.comp:'')])));
const y0=await yer();ok('varsayılan: dış hatta business’taki yolcu taşınmaz (bakan 4F, MV ekonomide)',y0['Hakan Fidan']==='4F'&&!/^[1-4]/.test(y0['Abdullah Güler']),JSON.stringify(y0));
// dış hat serbest: önizleme + uygula
await p.evaluate(()=>{tab='ayar';YS='kural';render()});await p.waitForTimeout(200);
await p.click('input[data-a="kuralDegis"][data-k="disSerbest"]');await p.waitForTimeout(400);
const on=await p.evaluate(()=>(document.querySelector('#sheet')||{}).textContent||'');ok('önizleme: kimin koltuğu değişir',/yolcunun koltuğu değişir/.test(on)&&/Güler/.test(on),on.slice(0,120));
ok('önizleme uygulamadan değiştirmez',JSON.stringify(await yer())===JSON.stringify(y0)&&await p.evaluate(()=>!kur().disSerbest));
await p.click('[data-a="kuralUygula"]');await p.waitForTimeout(400);const y1=await yer();
ok('dış hat serbest: MV ve eşi business’ta, bakan 1A',y1['Hakan Fidan']==='1A'&&/^[1-4][A-F]\+[1-4][A-F]$/.test(y1['Abdullah Güler']),JSON.stringify(y1));
ok('yolcu taşınmalı uyarısı',await p.evaluate(()=>ppl().some(q=>(q.ytas||[]).length)));
// eş kuralı kapalı: business'ta çift yer yoksa MV business'ta, eşi ayrı
await p.evaluate(()=>{D.KUR={esEko:false};A.ricalDuzen()});await p.waitForTimeout(300);
await p.evaluate(()=>{const S=seats();['1A','1B','1E','2A','2B','2E','2F','3A','3B','3E','3F','4A','4B','4E'].forEach(k=>S[k]=1);delete S['1F'];D.S[D.cur]=S;assign()});const y2=await yer();
ok('eş kuralı kapalı: MV business’ta, eşi ayrı',/^[1-4]/.test(y2['Abdullah Güler'])&&await p.evaluate(()=>!!ppl().find(q=>/Güler/.test(q.n)).esAyri),JSON.stringify(y2));
await p.evaluate(()=>{D.KUR={};assign()});const y3=await yer();ok('eş kuralı açık: MV eşiyle ekonomide yan yana',/^\d+[A-F]\+\d+[A-F]$/.test(y3['Abdullah Güler'])&&!/^[1-4][A-F]\+/.test(y3['Abdullah Güler']),JSON.stringify(y3));
// check-in sabit
await p.evaluate(()=>{D.KUR={ciSabit:true};assign()});const y4=await yer();ok('check-in sabit: VIP Quick Check koltuğunda',y4['Hakan Fidan']==='9A',JSON.stringify(y4));
await p.evaluate(()=>{D.KUR={};assign()});
// Neden?
await p.evaluate(()=>{tab='ucus';window._ut='plan';render()});await p.waitForTimeout(200);await p.click('.pxop >> nth=0');await p.waitForTimeout(200);await p.click('[data-a="neden"] >> nth=0');await p.waitForTimeout(200);
const nd=await p.evaluate(()=>(document.querySelector('#sheet')||{}).textContent||'');ok('Neden? gerekçesi',/Madde 9/.test(nd)&&/Kurallar/.test(nd)&&/dış hat/.test(nd),nd.slice(0,140));
await p.evaluate(()=>closeSheet());
// varsayılana dön
await p.evaluate(()=>{D.KUR={disSerbest:true};tab='ayar';YS='kural';render()});await p.click('[data-a="kuralVars"]');await p.waitForTimeout(300);ok('varsayılana dön',await p.evaluate(()=>!Object.keys(D.KUR).length));
// önizleme iz bırakmaz: atanmamış uçuşa koltuk verilmez, atanmış uçuş birebir aynı kalır
await p.evaluate(()=>{const k='TK9992 IST-ESB 23:59';if(!D.F.includes(k))D.F.push(k);D.P[k]=[{key:'deneme kisi',id:'pz1',n:'Deneme Kişi',sub:'',rank:21,up:'TBMM Üyeleri ve Eşleri',o:'',pax:1,t:1}];save()});
const once=await p.evaluate(()=>JSON.stringify(D.P[D.F.find(f=>flNo(f)==='TK9991')].map(q=>[q.n,q.seat,q.comp])));
await p.evaluate(()=>{tab='ayar';YS='kural';render()});await p.click('input[data-a="kuralDegis"][data-k="ciSabit"]');await p.waitForTimeout(300);await p.evaluate(()=>closeSheet());
ok('önizleme atanmamış uçuşa koltuk vermez',await p.evaluate(()=>!D.P['TK9992 IST-ESB 23:59'][0].seat));
ok('önizleme sonrası plan birebir aynı',once===await p.evaluate(()=>JSON.stringify(D.P[D.F.find(f=>flNo(f)==='TK9991')].map(q=>[q.n,q.seat,q.comp]))));
// kalıcılık: sayfa yenilenince kurallar, saha kaydı, sorunlar ve düzen seçimi durur
await p.evaluate(()=>{D.KUR={disSerbest:true};D.SAHA={'x':{g:'2026-11-29',f:'TK9991',no:'TK9991',vip:1,rical:1,t:1}};D.SRN=[{id:'s1',t:1,k:'x',f:'TK9991',no:'TK9991',not:'n',ozet:'o',durum:'acik'}];D.duz='eski';save()});
await p.reload();await p.waitForTimeout(900);await p.evaluate(()=>enter('admin'));await p.waitForTimeout(300);
ok('sayfa yenilenince kayıtlar duruyor',await p.evaluate(()=>!!(D.KUR&&D.KUR.disSerbest&&D.SAHA&&D.SAHA.x&&D.SRN&&D.SRN.length&&D.duz==='eski')));
await p.evaluate(()=>{D.KUR={};D.duz='yeni';D.SAHA={};D.SRN=[];save()});
console.log('err',er);await b.close()})();
