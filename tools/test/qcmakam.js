/* Quick Check örnekleri 3 (TK2122 örüntüleri; yolcu adları uydurma, bakanlar kamu görevlisi): rehberde adı olmayan VIP'in makamdan rical maddesi alması,
   maiyet/korumanın makamdan ricale bağlanması, yabancı heyet ve business biletli maiyetin bağlanmaması, "Quick Check'te olması gerekenler" kutusu, adımların tutarlılığı. */
const BASE=process.env.BASE||'http://localhost:8765';
const{chromium}=require('playwright');(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:1366,height:1000}});const er=[];p.on('pageerror',e=>er.push(e.message));p.on('dialog',d=>d.accept());
await p.goto(BASE+'/');await p.waitForTimeout(900);await p.evaluate(()=>enter('admin'));await p.waitForTimeout(500);
const R=(no,soy,ad,k,s,not)=>({no,k:soy+'|'+ad+'|',soyad:soy,adBas:ad,koltuk:k,ci:true,sinif:s,not,off:false,sim:'check.png'});
const Y=[R(1,'KACIR','M','1B','C','!UPGR! SANAYI VE TEKN BAKANI !VIP! SANAYI VE TEKN BAKANI'),R(2,'TEKIN','Y','1A','C','!VIP! MILLI EGITIM BAKANI'),
 R(3,'DENEMEA','A','1F','C','**MBL BP** !VIP! ASELSAN GENEL MUDURU SN 1.SIRADA'),R(4,'DENEMEB','O','23E','Y','!VIP! MEB DESTEK HIZMETLERI GENEL MUDURU'),
 R(5,'DENEMEC','M','2A','C','!UPGR! TC DISISLERI PHNOM PENH BUYUKELCISI SN DENEMEC !VIP! TC'),R(6,'DENEMED','B','7A','Y','!VIP! TSK GUCLENDIRME VAKFI GENEL MUDURU'),
 R(7,'DENEMEE','I','6C','Y','!VIP! SANAYI BAKANI KORUMASI'),R(8,'DENEMEF','E','6F','Y','!VIP! SANAYI VE TEKN BAKAN PROTOKOL MD'),R(9,'DENEMEJ','E','7B','Y','!VIP! MEB BAKAN KORUMA AMIRI'),
 R(10,'DENEMEG','N','2B','C','!VIP! SURIYE ARAP CUMHURIYETI DISISLERI BAKANLIGI DIASPORA V'),R(11,'DENEMEH','B','2F','C','*MCI* !VIP! ASELSAN GENEL MUDURU SN DENEMEA MAI'),
 R(12,'DENEMEI','E','4E','C','*MCI* !VIP! ASELSAN GENEL MUDURU SN DE'),R(13,'DENEMEK','Y','7C','Y','!VIP! ASELSAN GENEL MD SN AHMET DENEMEANIN MAIYETIDIR')];
await p.evaluate(m=>yerimiAl(m),{tur:'tam',surum:11,demo:1,sayfa:1,toplam:1,ucus:{no:'TK9990',tarih:'01DEC'},yolcular:Y,koltuklar:{},beklenen:13});await p.waitForTimeout(1500);
const P=await p.evaluate(()=>ordered().map(q=>({n:q.n,ek:!!q.ek,r:q.rank,mk:!!q.mk,seat:q.seat,qid:q.qid,b:(q.bagli||[]).map(x=>x.q.split('|')[0]+':'+x.rol)})));const ok=(a,v,x)=>console.log((v?'OK ':'HATA ')+a+(x!=null?' · '+x:''));
const g=s=>P.find(q=>(q.qid||'').startsWith(s+'|'))||{};
ok('makamdan rical: ASELSAN GM 226, Bakanlık GM 92, Büyükelçi 71, TSKGV GM 225',g('DENEMEA').r===226&&g('DENEMEB').r===92&&g('DENEMEC').r===71&&g('DENEMED').r===225&&g('DENEMEA').mk,JSON.stringify(P.map(q=>q.qid+':'+q.r)));
const kac=P.find(q=>/Kacır/.test(q.n))||{},tek=P.find(q=>/Tekin/.test(q.n))||{};
ok('bakanın koruma ve protokolü bakana bağlı',kac.b&&kac.b.includes('DENEMEE:koruma')&&kac.b.includes('DENEMEF:maiyet'),JSON.stringify(kac.b));
ok('MEB koruma amiri Millî Eğitim Bakanına bağlı',tek.b&&tek.b.includes('DENEMEJ:koruma'),JSON.stringify(tek.b));
ok('ASELSAN GM maiyeti (ekonomi) ricale bağlı',(g('DENEMEA').b||[]).includes('DENEMEK:maiyet'),JSON.stringify(g('DENEMEA').b));
ok('yabancı heyet ilave VIP (bağlanmaz, rical değil)',g('DENEMEG').ek&&!P.some(q=>(q.b||[]).some(x=>x.startsWith('DENEMEG'))));
ok('business biletli maiyet ilave VIP olarak kendi koltuğunda',g('DENEMEH').ek&&g('DENEMEH').seat==='2F',JSON.stringify(g('DENEMEH')));
ok('"SN DE" (başkası) makam sahibi sayılmaz',g('DENEMEI').ek);
const rk=P.filter(q=>!q.ek).map(q=>Math.floor(q.r));ok('liste rical sırasıyla',rk.every((v,i)=>!i||v>=rk[i-1]),rk.join(','));
await p.evaluate(()=>{tab='ucus';window._ut='plan';render()});await p.waitForTimeout(300);
const ol=await p.evaluate(()=>[...document.querySelectorAll('.olm .oll li .ol-r')].map(x=>x.textContent).join(','));ok('"Quick Check’te olması gerekenler" kutusu rical sırasıyla',ol==='9,9,71,92,225,226',ol);
const A=await p.evaluate(()=>adimlar());ok('adımlar tutarlı (geçici adımın dönüşü var, tekrar yok)',A.every((x,i)=>!x.gec||A.some((z,j)=>j>i&&z.n===x.n&&z.son))&&new Set(A.map(x=>x.n+x.a+x.b)).size===A.length&&!A.some(x=>x.not),JSON.stringify(A));
console.log('err',er);await b.close()})();
