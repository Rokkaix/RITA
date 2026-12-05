/* RITA otomatik kontrolü — TROYA "COMMENTED PAX" / "CHECK-IN BY VIP" okuyucusu (troyaParse): fotoğraf okumasındaki bozulmalar,
   açıklama satırları, satır sonu kodları, "VE ESI", eksik satır, iki okumanın birleşmesi, roller ve "olması gereken koltuk".
   Yolcu adları uydurma (DENEME…); rical eşleşmesi için rehberdeki bir kamu görevlisinin unvanı kullanılır. Depoya yazmaz. */
const BASE=process.env.BASE||'http://localhost:8765';
const{chromium}=require('playwright');(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:1366,height:1000}});const er=[];p.on('pageerror',e=>er.push(e.message));p.on('dialog',d=>d.accept());
await p.goto(BASE+'/');await p.waitForTimeout(900);await p.evaluate(()=>enter('admin'));await p.waitForTimeout(400);
const ok=(a,v,x)=>console.log((v?'OK ':'HATA ')+a+(x!=null?' · '+x:''));
/* ekran fotoğrafı okuması gibi: |VIP| ve IVIPI işaretleri, satır sonunda Q7 K / 6N @ S K ve el yazısı, 8 harfte kesilmiş soyad, alt satıra taşan açıklama */
const A=['TK9993 05DEC IST COMMENTED PAX      0  F 2  C 10 Y',
' 1.DENEMEAB|N NAV Y *  A3  01B-F 1/11                 Q7       K',
'   |UPGR| ANKARA VALISININ AILESI |VIP| ANKARA VALISININ',
' 2.DENEMEC    M NAV Y *       01F-M 0/0 |VIP| VALI MISAFIRI   AS K',
'   |VIP| ANKARA VALISININ MAHIYETINDE',
' 3.DENEMED    M NAV Y *       01A-M 0/0                  Q8      K',
'   IVIPI YARGITAY UYESI',
' 5.DENEMEF    Y NAV Y * 02  05A-M 2/44         6N @ S K(Ali)-IST',
'   IVIPI EMEKLI TUMGENERAL VE ESII',
' 6.DENEMEF    N NAV Y * 02  05B-F PLD          6N @ S K',
'   IVIPI EMEKLI TUMGENERAL VE ESII',
' 7.DENEMEG    A NAV C *       02C-M 1/14            6N  @ S K',
'   |UPGR| U/G ON APT BY ISTDZTK |VIP| DIB MISAFIRI',
'END NAMES','TROYA Live Production System L00           05/12/26'].join('\n');
const r=await p.evaluate(t=>{const o=troyaParse(t);return o&&{v:o.varis,e:o.eksik,R:o.map(x=>({no:x.no,soy:x.soy,ini:x.ini,s:x.sinif,k:x.koltuk,g:x.grup,y:x.yorum}))}},A);
ok('varış kodu ve 6 satır',r&&r.v==='NAV'&&r.R.length===6,r&&r.R.map(x=>x.no+'.'+x.soy+' '+x.ini+' '+x.k).join(' | '));
const R=n=>(r&&r.R.find(x=>x.no===n))||{};
ok('8 harfte kesilmiş soyad ve baş harf (DENEMEAB|N)',R(1).soy==='DENEMEAB'&&R(1).ini==='N'&&R(1).k==='1B',JSON.stringify(R(1)));
ok('açıklama alt satırdan, işaretler temiz',/^UPGR ANKARA VALISININ AILESI · ANKARA VALISININ$/.test(R(1).y||''),R(1).y);
ok('aynı satırdaki ve alttaki açıklama birleşir, AS K atılır',/VALI MISAFIRI · ANKARA VALISININ MAIYETINDE$/.test(R(2).y||''),R(2).y);
ok('IVIPI işareti, Q8 K atılır',R(3).y==='YARGITAY UYESI',R(3).y);
ok('el yazısı ve 6N @ S K atılır; VE ESI → asıl yolcu',R(5).y==='EMEKLI TUMGENERAL'&&R(5).g==='02',R(5).y);
ok('VE ESI → ikinci yolcu eşi',R(6).y==='EMEKLI TUMGENERAL ESI',R(6).y);
ok('business sınıfı (C) ve koltuk 2C',R(7).s==='C'&&R(7).k==='2C',JSON.stringify(R(7)));
ok('eksik satır 4 bildirildi',JSON.stringify(r&&r.e)==='[4]',JSON.stringify(r&&r.e));
/* aynı sayfanın ikinci, daha bozuk okuması: satırlar çoğalmaz, iyi okunan koltuk kalır */
const B=A.replace('01F-M 0/0','OLF-W 0/0').replace(' 3.DENEMED    M NAV Y *       01A-M','EB .DENEMED   7M NAV ¥  01A-M').replace('05B-F PLD','QSB IT FLD');
const r2=await p.evaluate(t=>{const o=troyaParse(t);return o&&o.map(x=>x.no+'.'+x.soy+' '+x.ini+' '+x.koltuk).join(' | ')},'#TROYA#\n'+B+'\n#TROYA#\n'+A);
ok('iki okuma birleşti (6 satır, koltuklar tam)',r2==='1.DENEMEAB N 1B | 2.DENEMEC M 1F | 3.DENEMED M 1A | 5.DENEMEF Y 5A | 6.DENEMEF N 5B | 7.DENEMEG A 2C',r2);
/* CHECK-IN BY VIP: ad sütunu, başı sıfırlı koltuk, OCR "O05D" */
const C=['TK9993 05DEC ESB **/CHECK-IN BY VIP/**     0 F2 C9 Y','1.DENEMEH    M IST Y ** G2 O05D-M 1/6      MUSTAFAH |6N     S K','2 .DENEMEJ    B IST C *»     O1A-F 1/21      BILGEZER|6N   @ S K','3.DENEMEK    N IST Y **     13B-F 0/0       NAZLICAN 6N      S K','END NAMES'].join('\n');
const r3=await p.evaluate(t=>{const o=troyaParse(t);return o&&o.map(x=>[x.no,x.soy,x.ini,x.sinif,x.koltuk,x.ad,x.grup].join(' ')).join(' | ')},C);
ok('CHECK-IN BY VIP: ad, sınıf, koltuk, grup',r3==='1 DENEMEH M Y 5D MUSTAFAH G2 | 2 DENEMEJ B C 1A BILGEZER t2 | 3 DENEMEK N Y 13B NAZLICAN t3',r3);
/* Quick Check satırları TROYA sayılmaz */
const q=await p.evaluate(()=>{const s=troyaAyir('1 X5ABCD 07A C DENEME ALI !VIP! MV');return [!!s.tro,s.diger.length>0,troyaParse('1 X5ABCD 07A C DENEME ALI !VIP! MV\n2 Y5ABCD 08A Y DENEMEB VELI !VIP! KORUMA')]});
ok('Quick Check metni TROYA okuyucusuna girmez',!q[0]&&q[1]&&!q[2],JSON.stringify(q));
/* fotoğraf penceresi: roller (yakını, maiyet, makamdan rical, emekli + eşi, rehberdeki bakan) */
const D2=A.replace(' 7.DENEMEG    A NAV C *       02C-M 1/14','8.OZDEMIRG|M NAV C *       01C-F 4/43').replace('DIB MISAFIRI','AILE VE SOSYAL HIZMETLER BAKANI').replace('|UPGR| U/G ON APT BY ISTDZTK ','')+'\n';
await p.evaluate(()=>{const k='TK9993 IST-NAV 12:00';if(!D.F.includes(k))D.F.unshift(k);D.AC=D.AC||{};D.AC.TK9993={tip:'320',ad:'Airbus A320',tarih:new Date().toISOString().slice(0,10),kaynak:'deneme'};D.cur=k;D.P[k]=[];tab='ucus';save();render();A.opxOpen()});await p.waitForTimeout(400);
const ro=await p.evaluate(t=>{$('opxt').value=t;opxRun(t);return OPX.map(o=>o.soy+' '+(o.ini||'')+':'+o.rol+(o.m?'='+Math.floor(o.m.x.r)+(o.m.mk?'mk':''):''))},D2);
const RO=s=>ro.find(x=>x.startsWith(s))||'';
ok('ailesi → rical değil (ilave/yakın)',/^DENEMEAB N:(maiyet|koruma)$/.test(RO('DENEMEAB')),RO('DENEMEAB'));
ok('mahiyetinde → maiyet',/^DENEMEC M:maiyet$/.test(RO('DENEMEC')),RO('DENEMEC'));
ok('Yargıtay üyesi → makamdan rical',/^DENEMED M:rical=61mk$/.test(RO('DENEMED')),RO('DENEMED'));
ok('emekli tümgeneral rical, eşi yanında',/^DENEMEF Y:rical=102mk$/.test(RO('DENEMEF Y'))&&/^DENEMEF N:es$/.test(RO('DENEMEF N')),RO('DENEMEF Y')+' / '+RO('DENEMEF N'));
ok('8 harfte kesik soyad rehberdeki bakanla eşleşir',/^OZDEMIRG M:rical=9$/.test(RO('OZDEMIRG')),RO('OZDEMIRG'));
/* uçuşa aktarım: olması gereken koltuklar ve adımlar */
await p.evaluate(()=>{const t=$('opxteyit');if(t)t.checked=true});await p.click('[data-a="opxApply"]');await p.waitForTimeout(1500);
const ol=await p.evaluate(()=>{const o=document.querySelector('.olm');return o?o.innerText.replace(/\s+/g,' '):''});
ok('Olması gerekenler: rical bakan business',/Mahinur Özdemir Göktaş.*Aile ve Sosyal Hizmetler Bakanı.*1A.*BUSINESS/i.test(ol),ol.slice(0,200));
ok('Olması gerekenler: diğer VIP’ler şu an → olması gereken',/DİĞER VIP’LER/.test(ol)&&/Şu an 1B → \d{1,2}[A-K]/.test(ol),(ol.match(/DİĞER VIP’LER.{0,160}/)||[''])[0]);
const ad=await p.evaluate(()=>{const a=document.querySelector('.adim');return a?a.innerText.replace(/\s+/g,' '):''});
ok('Quick Check’te yapılacaklar adımları',/YAPILACAKLAR/.test(ad)&&/1B.*→/.test(ad),ad.slice(0,160));
/* uçuş ekranına COMMENTED PAX metni yapıştırma: açıklamalar Quick Check akışına gider */
const ts=await p.evaluate(t=>{const ok=troyaUcus(t);const sy=(QCK.sy||{}).TK9993,v=sy?[...sy.r.values()]:[];return{ok,n:v.length,not:(v.find(y=>/DENEMED/.test(y.soyad))||{}).not||''}},A);
ok('yapıştırılan COMMENTED PAX açıklamasıyla alındı',ts.ok&&ts.n>=6&&/YARGITAY UYESI/.test(ts.not),JSON.stringify(ts));
console.log('err',JSON.stringify(er));await b.close()})();
