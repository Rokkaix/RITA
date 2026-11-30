/* RITA otomatik kontrolü — rical sırası, sayım, elle yer değişimi, eş, ayarla. Yerel sunucuda (_site), depoya yazmaz. Veri uydurmadır. */
const BASE=process.env.BASE||'http://localhost:8765';
const{chromium}=require('playwright');(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:1366,height:1000}});const er=[];p.on('pageerror',e=>er.push(e.message));p.on('dialog',d=>d.accept());
await p.addInitScript(()=>{try{localStorage.setItem('rita-kur-x','1')}catch(e){}});await p.goto(BASE+'/');await p.waitForTimeout(900);await p.evaluate(()=>enter('admin'));await p.waitForTimeout(500);
const R=(no,soy,ad,g,k,not,o)=>Object.assign({no,k:soy+'|'+ad+'|'+g,soyad:soy,adBas:ad,koltuk:k,ci:false,sinif:'Y',not},o||{});
const Y=[R(1,'CIFTCI','M','G1','14A','!VIP! ICISLERI BAKANI'),R(2,'CIFTCI','A','G1','14B','!VIP! ICISLERI BAKANI ESI'),R(3,'KURUM','M','G2','3A','!VIP! CEVRE SEHIRCILIK BAKANI',{ci:true,sinif:'C'}),R(4,'BOLAT','O','G3','20C','!VIP! TICARET BAKANI',{off:true}),R(5,'YILMAZ','A','G4','25A','!VIP! PROTOKOL GOREVLISI'),
 R(6,'YILMAZ','A','G4','25B','!VIP! PROTOKOL GOREVLISI'),R(7,'TEKIN','Y','G5','22D','!VIP! MILLI EGITIM BAKANI'),R(8,'DEMIR','H','G6','30F','!VIP! KORUMA UCMAYACAK'),R(9,'KAYA','M','G1','10C','!VIP! ICISLERI BAKANI KORUMA'),R(10,'GULER','Y','G7','2A','!VIP! MILLI SAVUNMA BAKANI',{ci:true})];
let K={'1A':'dolu','1B':'dolu','1E':'dolu','1F':'bloke','2B':'soft','2E':'dolu','2F':'dolu','3B':'dolu','3E':'bos','3F':'dolu'};
const msg=(L,sf,o)=>Object.assign({tur:'tam',surum:10,demo:1,sayfa:sf,toplam:2,ucus:{no:'TK9990',tarih:'29NOV'},yolcular:L,koltuklar:K,beklenen:10},o||{});
const ok=(ad,v,x)=>console.log((v?'OK ':'HATA ')+ad+(x!=null?' · '+x:''));
const yer=()=>p.evaluate(()=>Object.fromEntries(ppl().map(q=>[q.n,(q.seat||'-')+(q.comp&&q.comp.length?'+'+q.comp:'')])));
const id=n=>p.evaluate(n=>ppl().find(q=>q.n.includes(n)).id,n);
const al=async(m)=>{await p.evaluate(m=>yerimiAl(m),m);await p.waitForTimeout(1300);await p.evaluate(()=>{tab='ucus';render()})};
await al(msg(Y.slice(0,5),1));/* yer imi gibi: sayfa 2'de birikmiş satırlar da gelir */await al(msg(Y.slice(0,5).concat(Y.slice(5)),2,{takip:1}));
const qs=await p.evaluate(()=>{const o=qcSay(D.cur);return o.top+'/'+o.gz+'/'+o.ak+'/'+JSON.stringify(o.rol)});
ok('sayım (toplam/gelmeyecek/aktif)',qs.startsWith('10/2/8/')&&/"Rical":4/.test(qs)&&/"Eşi":1/.test(qs)&&/"Koruma":1/.test(qs)&&/"İlave VIP":2/.test(qs),qs);
ok('aynı adlı iki yolcu ayrı sayfada',await p.evaluate(()=>ppl().filter(q=>/Yilmaz A/i.test(q.n)).length)===2);
let y=await yer();const bz=k=>/^[1-4][A-F]/.test(k||'');ok('check-in sabitlemez: bakanlar rical sırasıyla business’ta',['Mustafa Çiftçi','Murat Kurum','Yusuf Tekin','Yaşar Güler'].every(n=>bz(y[n])),JSON.stringify(y));
ok('Quick Check’te yapılacaklar listesi',await p.evaluate(()=>{window._ut='qc';render();const n=document.querySelectorAll('.adim .adl li').length;window._ut='plan';render();return n})>0);
const es=s=>{const m=s.match(/^(\d+)([A-K])\+(\d+)([A-K])$/);return m&&m[1]===m[3]};
ok('eşi yanında',es(y['Mustafa Çiftçi']),y['Mustafa Çiftçi']);
await p.evaluate(async([a,c])=>{A.swapSel({id:a});A.swapSel({id:c})},[await id('Çiftçi'),await id('Tekin')]);const y2=await yer();
await al(msg(Y.slice(5).map(y=>y.no===9?Object.assign({},y,{koltuk:'11C'}):y),2,{takip:1}));const y3=await yer();
ok('elle yer değişimi canlı güncellemeden sonra korunur',y2['Yusuf Tekin']===y3['Yusuf Tekin']&&y3['Yusuf Tekin']===y['Mustafa Çiftçi'].split('+')[0],y2['Yusuf Tekin']+' / '+y3['Yusuf Tekin']);
ok('eş ayrıldıysa uyarı',es(y3['Mustafa Çiftçi'])||await p.evaluate(()=>!!ppl().find(q=>q.n==='Mustafa Çiftçi').esAyri),y3['Mustafa Çiftçi']);
await p.click('[data-a="ricalDuzen"]');await p.waitForTimeout(400);const L1=await p.evaluate(()=>window._rdSon.L.length),y4=await yer();
await p.click('[data-a="ricalDuzen"]');await p.waitForTimeout(400);const L2=await p.evaluate(()=>window._rdSon.L.length);
ok('ayarla: değişiklik listesi, ikinci basışta değişiklik yok',L1>0&&L2===0&&JSON.stringify(y4)===JSON.stringify(y),L1+' / '+L2);
ok('çelişkili öneri yok',await p.evaluate(()=>!ppl().some(q=>q.rs&&ppl().some(o=>o!==q&&(o.seat===q.rs||(o.comp||[]).includes(q.rs))&&sortKey(o)<=sortKey(q)))));
// business tamamen dolu: upgrade hakkı olan ekonomide, alternatif notu
K=Object.fromEntries(['1A','1B','1E','1F','2B','2E','2F','3B','3E','3F','4A','4B','4E','4F','3A'].map(k=>[k,'dolu']));await al(msg(Y.slice(5).map(y=>y.no===9?Object.assign({},y,{koltuk:'12C'}):y),2,{takip:1}));
const up=await p.evaluate(()=>[...document.querySelectorAll('#pax .pwu')].map(e=>e.textContent).join(' | '));ok('iç hat: business dolu olsa da ricaller business’ta, yolcu taşınmalı',/yolcu var · Quick Check’te taşınmalı/.test(up)&&await p.evaluate(()=>ppl().filter(q=>!q.ek).every(q=>q.cab==='B')),up);
await p.evaluate(()=>A.bhDuzen());await p.waitForTimeout(400);ok('business hakkına göre ayarla',await p.evaluate(()=>!!D.BH[D.cur]&&!!window._rdSon));
const n0=await p.evaluate(()=>ordered()[0].n),ix=await p.evaluate(()=>ordered()[1].id);await p.evaluate(id=>A.mvUp({id}),ix);await p.waitForTimeout(200);const n1=await p.evaluate(()=>ordered()[0].n);ok('sıra elle değişti',n1!==n0,n0+' → '+n1);await al(msg(Y.slice(5),2,{takip:1}));ok('sıra elle değişimi canlı güncellemede korunur',await p.evaluate(()=>ordered()[0].n)===n1,n1);
await p.click('[data-a="paxF"][data-k="up"]');await p.waitForTimeout(200);ok('süzgeç: upgrade bekleyen',await p.evaluate(()=>document.querySelectorAll('#pax .li.pr').length)>0);
await p.evaluate(()=>{delete D.BH[D.cur];A.ricalDuzen()});await p.waitForTimeout(300);await p.click('[data-a="planKilit"]');await p.waitForTimeout(200);const kl0=await yer();await al(msg(Y.slice(5).map(y=>y.no===10?Object.assign({},y,{koltuk:'9F'}):y),2,{takip:1}));const kl1=await yer();ok('plan kilidi check-in yapmış VIP’i de tutar',JSON.stringify(kl0)===JSON.stringify(kl1),JSON.stringify(kl1));await p.click('[data-a="planKilit"]');
await p.evaluate(()=>{tab='ops';render()});await p.waitForTimeout(300);
const ls=await p.evaluate(()=>localStorage.getItem('priora')||'');ok('localStorage’da canlı yolcu yok',!/yilmaz|kaya m|g1\|/i.test(ls));
console.log('err',er);await b.close()})();
