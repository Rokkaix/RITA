/* Quick Check örnekleri 2 (TK2122 örüntüleri; adlar rehberdeki kamu görevlileri): aynı kişinin iki rezervasyonu (mükerrer), aynı rical maddesindeki iki bakan arasında boşuna yer değişimi olmaması, MV adaşı büyükelçinin MV sayılmaması. */
const BASE=process.env.BASE||'http://localhost:8765';
const{chromium}=require('playwright');(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:1366,height:1000}});const er=[];p.on('pageerror',e=>er.push(e.message));p.on('dialog',d=>d.accept());
await p.goto(BASE+'/');await p.waitForTimeout(900);await p.evaluate(()=>enter('admin'));await p.waitForTimeout(500);
const R=(no,soy,ad,k,s,not,o)=>Object.assign({no,k:soy+'|'+ad+'|',soyad:soy,adBas:ad,koltuk:k,ci:true,sinif:s,not,off:false,sim:'check.png'},o||{});
const Y=[R(1,'URALOGLU','A','6B','Y','!VIP! ULASTIRMA VE ALTYAPI BAKANI'),Object.assign(R(2,'URALOGLU','A','1B','C','!UPGR! !VIP! ULASTIRMA VE ALTYAPI BAKANI'),{k:'URALOGLU|A|#2'}),
 R(3,'BAYRAKTA','A','1A','C','!VIP! ENERJI VE TABII KAYNAKLAR BAKANI'),R(4,'DOGRU','A','2A','C','!UPGR! TC DISISLERI PHNOM PENH BUYUKELCISI SN DOGRU !VIP! TC'),
 {k:'CI||',soyad:'CI',adBas:'',koltuk:'',ci:false,sinif:'G',not:''}];
await p.evaluate(m=>yerimiAl(m),{tur:'tam',surum:11,demo:1,sayfa:1,toplam:1,ucus:{no:'TK9990',tarih:'01DEC'},yolcular:Y,koltuklar:{},beklenen:4});await p.waitForTimeout(1500);
const P=await p.evaluate(()=>ppl().map(q=>({n:q.n,ek:!!q.ek,r:q.rank,seat:q.seat,qid:q.qid,ms:q.ms||[]})));const ok=(a,v,x)=>console.log((v?'OK ':'HATA ')+a+(x!=null?' · '+x:''));
const u=P.filter(q=>/Uraloğlu/.test(q.n));ok('mükerrer rezervasyon tek kişi (C sınıfı satır)',u.length===1&&u[0].qid==='URALOGLU|A|#2'&&!u[0].ms.length,JSON.stringify(u));
ok('aynı maddedeki bakanlar boşuna yer değiştirmez',u[0]&&u[0].seat==='1B'&&(P.find(q=>/Bayraktar/.test(q.n))||{}).seat==='1A',JSON.stringify(P.filter(q=>!q.ek).map(q=>q.n+':'+q.seat)));
ok('MV adaşı büyükelçi MV sayılmaz, makamından Büyükelçi (71)',P.some(q=>q.qid==='DOGRU|A|'&&!q.ek&&q.r===71),JSON.stringify(P.filter(q=>q.qid==='DOGRU|A|')));
ok('sahte satır alınmadı',!P.some(q=>q.qid==='CI||'));
const d=await p.evaluate(()=>ucusDikkat().map(x=>x[1]).join(' | '));ok('makamdan eşleşen büyükelçi için "rical olabilir" uyarısı yok',!/Rical olabilir/.test(d),d);
ok('Quick Check adımı yalnız büyükelçi öne (2A → 1E), bakanlar yerinde',await p.evaluate(()=>{const A=adimlar();return A.length===1&&A[0].a==='2A'&&A[0].b==='1E'}),await p.evaluate(()=>JSON.stringify(adimlar())));
console.log('err',er);await b.close()})();
