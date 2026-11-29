/* RITA otomatik kontrolü — saha kaydı ve sorun bildirimi (yolcu adı içermez). Uydurma veri, depoya yazmaz. */
const BASE=process.env.BASE||'http://localhost:8765';
const{chromium}=require('playwright');(async()=>{const b=await chromium.launch();const ctx=await b.newContext({permissions:['clipboard-read','clipboard-write']});const p=await ctx.newPage();const er=[];p.on('pageerror',e=>er.push(e.message));p.on('dialog',d=>d.accept());
await p.addInitScript(()=>{try{localStorage.setItem('rita-kur-x','1')}catch(e){}});await p.goto(BASE+'/');await p.waitForTimeout(900);await p.evaluate(()=>enter('admin'));await p.waitForTimeout(400);
const ok=(ad,v,x)=>console.log((v?'OK ':'HATA ')+ad+(x?' · '+x:''));
const R=(no,soy,ad,g,k,not,o)=>Object.assign({no,k:soy+'|'+ad+'|'+g,soyad:soy,adBas:ad,koltuk:k,ci:true,sinif:'Y',not},o||{});
const Y=[R(1,'BOLAT','O','G1','3F','!VIP! TICARET BAKANI'),R(2,'BOLAT','A','G1','3E','!VIP! TICARET BAKANI ESI'),R(3,'DENEMEX','M','G2','9D','!VIP! TIC BK BAKAN KORUMA'),R(4,'DENEMEY','K','G3','12C','!VIP! UCMAYACAK')];
await p.evaluate(m=>yerimiAl(m),{tur:'tam',surum:11,demo:1,ucus:{no:'TK9990',tarih:'29NOV'},yolcular:Y,koltuklar:{},beklenen:4});await p.waitForTimeout(1500);
await p.evaluate(()=>{D.cur=D.F.find(f=>flNo(f)==='TK9990');tab='ucus';render()});await p.waitForTimeout(200);
const sk=await p.evaluate(()=>Object.values(D.SAHA||{}).find(x=>x.no==='TK9990'));ok('saha kaydı satırı',sk&&sk.vip===3&&sk.rical===1&&sk.gz===1,JSON.stringify(sk));
await p.click('[data-a="sorunAc"]');await p.waitForTimeout(200);await p.fill('#sb-not','deneme notu');await p.click('[data-a="sorunKaydet"]');await p.waitForTimeout(300);
const sr=await p.evaluate(()=>(D.SRN||[]).slice(-1)[0]);ok('sorun kaydedildi',sr&&sr.not==='deneme notu'&&/R9 üst düzey/.test(sr.ozet)&&/eş\/refakat/.test(sr.ozet),sr&&sr.ozet.split('\n').slice(0,4).join(' | '));
ok('özette yolcu adı yok',sr&&!/bolat|denemex|denemey/i.test(sr.ozet));
const pano=await p.evaluate(()=>navigator.clipboard.readText().catch(()=>''));ok('panoya kopyalandı',/RITA SORUN BİLDİRİMİ/.test(pano));
await p.evaluate(()=>{tab='ayar';YS='saha';render()});await p.waitForTimeout(200);const sy=await p.evaluate(()=>document.querySelector('#view').textContent);
ok('Saha kaydı sayfası',/SAHA KAYDI/.test(sy)&&/1 sorun bildirildi/.test(sy)&&/TK9990/.test(sy));
await p.click('[data-a="sorunDurum"]');await p.waitForTimeout(200);ok('düzeltildi işareti',await p.evaluate(()=>D.SRN.slice(-1)[0].durum==='duzeltildi'));
const ls=await p.evaluate(()=>localStorage.getItem('priora')||'');ok('localStorage’da yolcu adı yok',!/bolat|denemex|denemey/i.test(ls));
console.log('err',er);await b.close()})();
