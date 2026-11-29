/* RITA otomatik kontrolü — iç hat (IST-ESB) business upgrade simülasyonu: business dolu bekleme sırası ve biletli ilave VIP. Uydurma veri, depoya yazmaz. */
const BASE=process.env.BASE||'http://localhost:8765';
const{chromium}=require('playwright');(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:1366,height:1000}});const er=[];p.on('pageerror',e=>er.push(e.message));p.on('dialog',d=>d.accept());
await p.addInitScript(()=>{try{localStorage.setItem('rita-kur-x','1')}catch(e){}});await p.goto(BASE+'/');await p.waitForTimeout(900);await p.evaluate(()=>enter('admin'));await p.waitForTimeout(500);
const ok=(ad,v,x)=>console.log((v?'OK ':'HATA ')+ad+(x?' · '+x:''));
const gonder=async(Y)=>{await p.evaluate(m=>yerimiAl(m),{tur:'tam',surum:11,demo:1,ucus:{no:'TK9990',tarih:'29NOV'},yolcular:Y,koltuklar:{},beklenen:Y.length});await p.waitForTimeout(1600);await p.evaluate(()=>{D.cur=D.F.find(f=>flNo(f)==='TK9990');tab='ucus';render()});await p.waitForTimeout(200)};
// 1) 18 milletvekili, business 16 koltuk
const MV=await p.evaluate(()=>{const S=new Set();return people().filter(x=>x.tb&&x.act&&!x.o&&x.r>=20).filter(x=>{const s=x.n.split(' ').pop();if(S.has(s))return false;S.add(s);return true}).slice(0,18).map((x,i)=>{const w=x.n.split(' ');return{no:i+1,k:sadeTr(w[w.length-1])+'|'+sadeTr(w[0])[0]+'|M'+i,soyad:sadeTr(w[w.length-1]),adBas:sadeTr(w[0])[0],koltuk:(10+i)+'C',ci:true,sinif:'Y',not:'!VIP! '+sadeTr(x.t.split(' · ')[0])}})});
await gonder(MV);
const r1=await p.evaluate(()=>({biz:ppl().filter(q=>q.cab==='B').length,eko:ppl().filter(q=>q.up&&q.cab==='E').map(q=>q.upSira),n:ppl().length,pan:(document.querySelector('.swapbar.ups')||{}).textContent||''}));
ok('ESB: simülasyon kutusu görünüyor',/Business upgrade simülasyonu/.test(r1.pan)&&/bekleyen 2/.test(r1.pan),r1.pan.slice(0,140));
ok('business dolu: 16 business, 2 bekleyen sıralı',r1.n===18&&r1.biz===16&&JSON.stringify(r1.eko)==='[1,2]',JSON.stringify(r1));
ok('bekleme sırası satırda',await p.evaluate(()=>/boşalırsa 1\. sırada/.test(document.querySelector('#pax').textContent)));
// 2) biletli (C) ilave VIP'ler business'ı tutuyor, 3 milletvekili upgrade bekliyor
await p.evaluate(()=>{QCK.durum={};QCK.sy={};QCK.imza={};D.P[D.cur]=[];save()});
const IL=Array.from({length:14},(_,i)=>({no:i+1,k:'DENEME'+String.fromCharCode(65+i)+'|A|C'+i,soyad:'DENEME'+String.fromCharCode(65+i),adBas:'A',koltuk:'',ci:false,sinif:'C',not:'!VIP! PROTOKOL GOREVLISI'}));
await gonder(IL.concat(MV.slice(0,3).map((y,i)=>Object.assign({},y,{no:15+i}))));
const r2=await p.evaluate(()=>({up:ppl().filter(q=>q.up&&!q.ek&&q.up!==BBILET).map(q=>q.cab+(q.upHedef?':'+q.upHedef:'')),pan:(document.querySelector('.swapbar.ups')||{}).textContent||''}));
ok('biletli ilave VIP: en az bir milletvekili bekliyor, hedef koltuk var',r2.up.some(x=>/^E:\d/.test(x)),JSON.stringify(r2.up));
ok('Business upgrade yap düğmesi',await p.isVisible('[data-a="upgYap"]'));
await p.click('[data-a="upgYap"]');await p.waitForTimeout(400);
const r3=await p.evaluate(()=>ppl().filter(q=>q.up&&!q.ek&&q.up!==BBILET).map(q=>q.cab));ok('upgrade yapıldı: milletvekilleri business’ta',r3.every(c=>c==='B'),JSON.stringify(r3));
await p.click('[data-a="upgYap"]');await p.waitForTimeout(400);ok('geri al',await p.evaluate(()=>!upgAcik()));
console.log('err',er);await b.close()})();
