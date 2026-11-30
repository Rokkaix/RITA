/* Quick Check gerçek ekran örüntüleri (adlar rehberdeki kamu görevlileri, yolcu verisi değil): aynı adlı iki satır + eşi, 8 harfte kesilmiş soyad, "<soyad> MAI" maiyet, numarasız sahte satır, offload. Yerel sunucuda (_site), depoya yazmaz. */
const BASE=process.env.BASE||'http://localhost:8765';
const{chromium}=require('playwright');(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:1366,height:1000}});const er=[];p.on('pageerror',e=>er.push(e.message));p.on('dialog',d=>d.accept());
await p.goto(BASE+'/');await p.waitForTimeout(900);await p.evaluate(()=>enter('admin'));await p.waitForTimeout(500);
const R=(no,soy,ad,k,s,not,o)=>Object.assign({no,k:soy+'|'+ad+'|',soyad:soy,adBas:ad,koltuk:k,ci:true,sinif:s,not,off:false,sim:'check.png'},o||{});
const Y=[R(1,'DOGRU','A','1E','C','!UPGR! OTO !VIP! 28 DNM MV'),R(2,'DOGRU','S','1F','C','!UPGR! OTO !VIP! 28 DNM MV ESI'),Object.assign(R(3,'DOGRU','A','5F','Y','!UPGR! TO C/CL !VIP! 28 DNM MV SN'),{k:'DOGRU|A|#2'}),
 R(4,'YURDUNUS','I','2A','C','!UPGR! OTO !VIP! 28 DNM MV'),R(5,'ZENBILCI','A','1A','C','!UPGR! OTO !VIP! 28 DNM MV'),R(6,'ZENBILCI','M','5A','Y','!VIP! SN.ZENBILCI MAI BLGK'),
 R(8,'DENEMEA','K','5C','Y','!VIP! KORUMA'),R(9,'DENEMEB','K','5D','Y','!VIP! KORUMA'),R(10,'DENEMEC','K','2F','C','!VIP! GNL MDR'),R(7,'KAYA','E','','C','_UCMAYACAK_ !VIP',{ci:false,off:true,sim:'offload.png'}),{k:'C||GK',soyad:'C',adBas:'',koltuk:'',ci:false,sinif:'A',not:''}];
await p.evaluate(m=>yerimiAl(m),{tur:'tam',surum:11,demo:1,sayfa:1,toplam:1,ucus:{no:'TK9990',tarih:'01DEC'},yolcular:Y,koltuklar:{},beklenen:10});await p.waitForTimeout(1500);
const P=await p.evaluate(()=>ppl().map(q=>({n:q.n,ek:!!q.ek,seat:q.seat,comp:q.comp||[],qid:q.qid,bag:(q.bagli||[]).map(b=>b.rol+':'+b.q)})));
const ok=(a,v,x)=>console.log((v?'OK ':'HATA ')+a+(x!=null?' · '+x:''));const f=n=>P.find(q=>q.n.includes(n))||{};
ok('aynı adlı iki satır: rical C sınıfı satırda',f('Doğru').qid==='DOGRU|A|',f('Doğru').qid);
ok('eşi yanında',f('Doğru').comp.length===1&&parseInt(f('Doğru').comp[0])===parseInt(f('Doğru').seat),f('Doğru').seat+'+'+f('Doğru').comp);
ok('aynı kişinin ekonomi + business iki rezervasyonu tek kişi (mükerrer)',!P.some(q=>q.qid==='DOGRU|A|#2')&&!f('Doğru').bag.some(x=>/DOGRU\|A\|#2/.test(x)),JSON.stringify(f('Doğru').bag));
ok('8 harfte kesilmiş soyad ricale eşleşti',P.some(q=>/Yurdunuseven/.test(q.n)&&!q.ek));
ok('"<soyad> MAI" maiyet ricale bağlı',f('Zenbilci').bag.some(x=>x==='maiyet:ZENBILCI|M|'));
ok('sahte satır alınmadı',!P.some(q=>q.qid==='C||GK'));
ok('offload alınmadı',!P.some(q=>/Kaya/i.test(q.n)));
ok('Quick Check kaydı eksiksiz',!(await p.evaluate(()=>ucusDikkat())).some(x=>/listesinde yok/.test(x[1])));
ok('ilave VIP’ler kendi koltuklarında (gereksiz yer değişimi yok)',['DENEMEA|K|','DENEMEB|K|','DENEMEC|K|'].every(k=>{const q=P.find(x=>x.qid===k);return q&&q.seat===({"DENEMEA|K|":'5C',"DENEMEB|K|":'5D',"DENEMEC|K|":'2F'})[k]}),JSON.stringify(P.filter(x=>x.ek).map(x=>x.qid+':'+x.seat)));
const ad=await p.evaluate(()=>{const A=adimlar(),occ=new Map();ppl().forEach(q=>{if(q.qck)occ.set(q.qck,q.n)});let hata='';A.forEach(x=>{const o=occ.get(x.b);if(o&&o!==x.n.replace(/ \(.*$/,''))hata+=x.b+' dolu('+o+') ';[...occ].forEach(([k,v])=>{if(v===x.n.replace(/ \(.*$/,'')&&k===x.a)occ.delete(k)});occ.set(x.b,x.n.replace(/ \(.*$/,''))});return{n:A.length,hata}});
ok('Quick Check adımları uygulanabilir sırada (hedef koltuk boşalmadan kimse oraya gönderilmez)',!ad.hata,ad.n+' adım '+ad.hata);
console.log('err',er);await b.close()})();
