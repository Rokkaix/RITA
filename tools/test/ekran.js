/* Ekran görüntüsü (Windows + Shift + S → Ctrl + V) ile çok sayfalı Quick Check / TROYA listesi: sayfalar birikir, aynı yolcu iki kez yazılmaz,
   koltuğu değişen yolcu güncellenir, Quick Check görünümü ve "Quick Check'te yapılacaklar" adımları çıkar. OCR yerine okunmuş metin verilir.
   Adlar uydurma (DENEME…), bakanlar kamu görevlisi. Depoya hiçbir şey yazmaz. */
const BASE=process.env.BASE||'http://localhost:8765';
const{chromium}=require('playwright');(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:1366,height:1000}});const er=[];p.on('pageerror',e=>er.push(e.message));p.on('dialog',d=>d.accept());
await p.goto(BASE+'/');await p.waitForTimeout(900);await p.evaluate(()=>enter('admin'));await p.waitForTimeout(500);
const ok=(a,v,x)=>console.log((v?'OK ':'HATA ')+a+(x!=null?' · '+x:''));
const ucus=(k,tip)=>p.evaluate(([k,tip])=>{if(!D.F.includes(k))D.F.unshift(k);D.AC=D.AC||{};D.AC[k.split(' ')[0]]={tip,ad:'Boeing 737-800',tarih:new Date().toISOString().slice(0,10),kaynak:'deneme'};D.cur=k;save()},[k,tip]);
const yapistir=(metin,bek)=>p.evaluate(([t,bek])=>{A.opxOpen();if(bek)window._opxBek=bek;$('opxt').value=t;opxRun(t);const c=$('opxteyit');if(c)c.checked=true;A.opxApply()},[metin,bek||0]);
const sy=no=>p.evaluate(no=>{const s=(QCK.sy||{})[no],d=QCK.durum[no];return{n:s?s.r.size:0,bek:s?s.bek:0,ad:d?d.sira.map(k=>d.yolcular.get(k)).filter(Boolean).map(y=>y.soyad+' '+y.adBas+' '+y.koltuk):[]}},no);
const satir=(i,k,s,soy,ad,not)=>i+' PNR '+k+' L '+s+' '+soy+' '+ad+' '+not;
/* 25 VIP, 3 sayfa (10 + 10 + 5) */
const L=[['1B','C','KACIR','M','!VIP! SANAYI VE TEKN BAKANI'],['1A','C','TEKIN','Y','!VIP! MILLI EGITIM BAKANI']];
for(let i=0;i<23;i++)L.push([(6+Math.floor(i/6))+'ABCDEF'[i%6],'Y','DENEME'+'ABCDEFGHIJKLMNOPRSTUVYZ'[i],'K','!VIP! KORUMA']);
L[10]=[L[10][0],'Y','DENEMEK','M','!VIP! KORUMA'];L[11]=[L[11][0],'Y','DENEMEK','M','!VIP! KORUMA'];/* sayfa 2'de adaş: aynı soyad + baş harf + not, farklı koltuk */
const sayfa=(L,a,b)=>L.slice(a,b).map((r,j)=>satir(a+j+1,...r)).join('\n');
await ucus('TK9993 IST-ESB 12:00','73H');
await yapistir(sayfa(L,0,10),25);await p.waitForTimeout(1500);let r=await sy('TK9993');
ok('1. sayfa: 10 kayıt, beklenen 25',r.n===10&&r.bek===25,r.n+' / '+r.bek);
let dk=await p.evaluate(()=>ucusDikkat().map(x=>x[1]).join(' | '));ok('eksik sayfa uyarısı',/10 \/ 25 kaydı alındı/.test(dk),dk);
await yapistir(sayfa(L,10,20));await p.waitForTimeout(1200);await yapistir(sayfa(L,20,25));await p.waitForTimeout(1500);r=await sy('TK9993');
ok('3 sayfa birikti: 25 kayıt',r.n===25&&r.ad.length===25,r.n);ok('adaş iki koruma ikisi de var',r.ad.filter(x=>/^DENEMEK M/.test(x)).length===2,r.ad.filter(x=>/^DENEMEK/.test(x)).join(','));
dk=await p.evaluate(()=>ucusDikkat().map(x=>x[1]).join(' | '));ok('eksik uyarısı kalktı',!/kaydı alındı/.test(dk),dk);
await yapistir(sayfa(L,10,20));await p.waitForTimeout(1200);r=await sy('TK9993');ok('aynı sayfa yeniden yapıştırılınca yineleme yok',r.n===25,r.n);
/* OCR 1 harf farkı, aynı koltuk */
const L2=L.map(x=>x.slice());L2[12][2]=L[12][2].slice(0,-1)+'X';
await yapistir(sayfa(L2,10,20));await p.waitForTimeout(1200);r=await sy('TK9993');ok('okuma farkı (1 harf, aynı koltuk) yineleme yapmadı',r.n===25,r.n);
/* Quick Check'te koltuk değişti, 1. sayfa yeniden alındı */
const L3=L.map(x=>x.slice());L3[2][0]='3C';
await yapistir(sayfa(L3,0,10));await p.waitForTimeout(1500);r=await sy('TK9993');ok('koltuğu değişen yolcu güncellendi',r.n===25&&r.ad.includes('DENEMEA K 3C')&&!r.ad.includes('DENEMEA K 6A'),r.ad.filter(x=>/^DENEMEA /.test(x)).join(','));
const v=await p.evaluate(()=>{window._ut='qc';render();const P=ppl();return{canli:P.filter(x=>x.canli).length,ric:P.filter(x=>!x.ek&&x.canli).map(x=>x.n+' '+x.seat),qc:!!document.querySelector('.qct, table.qct, .qcl'),adim:typeof adimlar==='function'?adimlar().length:-1,yer:P.filter(x=>x.seat).length}});
ok('ricaller canlı yolcu olarak yerleşti',v.ric.length===2&&v.ric.every(x=>/ [12][A-F]$/.test(x)),v.ric.join(', '));
ok('Quick Check görünümü çizildi',v.qc);ok('yapılacak adımlar hesaplandı',v.adim>=1,v.adim);
/* TROYA PAX BY GROUP, iki sayfa */
await ucus('TK9994 IST-ADB 13:00','73H');
await yapistir('1.KACIR/MEHMET FATIH MR ESB C @AB1 02A\n2.DENEMEA/ALI MR ESB Y @AB1 08C VIP');await p.waitForTimeout(1200);
await yapistir('3.DENEMEB/VELI MR ESB Y @CD2 09D VIP\n4.DENEMEC/AYSE MRS ESB Y @CD2 09E VIP');await p.waitForTimeout(1500);r=await sy('TK9994');
ok('TROYA iki sayfa birikti (4)',r.n===4,r.ad.join(', '));
const g=await p.evaluate(()=>ppl().filter(x=>x.canli&&!x.ek).map(x=>x.n));ok('TROYA: rical eşleşti',g.some(n=>/Kacır/i.test(n)),g.join(','));
/* farklı sayfada adaş koruma (aynı açıklama, farklı koltuk) ayrı kalır */
await ucus('TK9995 IST-ESB 12:30','73H');
await yapistir(satir(1,'6E','Y','DENEMEK','M','!VIP! TIC BK BAKAN KORUMA')+'\n'+satir(2,'6F','Y','DENEMEZ','A','!VIP! KORUMA'));await p.waitForTimeout(1200);
await yapistir(satir(3,'8B','Y','DENEMEK','M','!VIP! TIC BK BAKAN KORUMA')+'\n'+satir(4,'8C','Y','DENEMEY','A','!VIP! KORUMA'));await p.waitForTimeout(1500);r=await sy('TK9995');
ok('farklı sayfadaki adaş koruma ikisi de var',r.n===4&&r.ad.filter(x=>/^DENEMEK M/.test(x)).length===2,r.ad.join(', '));
/* aynı kişinin C ve Y rezervasyonu iki sayfada: birleşmez, mükerrer kuralı C satırını esas alır */
await ucus('TK9996 IST-ESB 13:30','73H');
await yapistir(satir(1,'2A','C','DENEMEL','K','!VIP! 28 DNM MV'));await p.waitForTimeout(1200);await yapistir(satir(2,'15C','Y','DENEMEL','K','!VIP! 28 DNM MV'));await p.waitForTimeout(1500);
const cy=await p.evaluate(()=>{const d=QCK.durum.TK9996;return d.sira.map(k=>d.yolcular.get(k)).map(y=>y.koltuk+' '+y.sinif+' '+(gelmez(y,'TK9996')||'-'))});
ok('C/Y mükerrer: C satırı kalır, Y mükerrer sayılır',cy.length===2&&cy.includes('2A C -')&&cy.some(x=>/^15C Y Mükerrer/.test(x)),cy.join(' | '));
/* yer imi sonradan gelince ekrandan eklenen satırlar yinelenmez */
await p.evaluate(()=>{const R=(no,soy,ad,k,not)=>({no,k:soy+'|'+ad+'|',soyad:soy,adBas:ad,koltuk:k,ci:false,sinif:'Y',not});yerimiAl({kaynak:'yerimi',tur:'tam',surum:12,ucus:{no:'TK9995',tarih:'02DEC'},yolcular:[R(1,'DENEMEK','M','6A','!VIP! TIC BK BAKAN KORUMA'),R(2,'DENEMEZ','A','6F','!VIP! KORUMA'),R(3,'DENEMEK','M','8B','!VIP! TIC BK BAKAN KORUMA'),R(4,'DENEMEY','A','8C','!VIP! KORUMA')],koltuklar:null,beklenen:4,gor:[1,2,3,4],zaman:Date.now()})});
await p.waitForTimeout(1500);r=await sy('TK9995');ok('yer imi gelince ekran satırları yerine geçti (4, yineleme yok)',r.n===4&&r.ad.length===4,r.ad.join(', '));
/* kaldırınca birikim sıfırlanır */
await p.evaluate(()=>{D.cur=D.F.find(x=>x.startsWith('TK9994'));A.canliKaldir()});r=await sy('TK9994');ok('canlı veri kaldırılınca birikim de silinir',r.n===0,r.n);
console.log('err',er);await b.close()})();
