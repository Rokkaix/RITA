/* RITA otomatik kontrolü — ilave VIP korumalar/maiyet ekonomide olabildiğince önde; aynı gruptaki koruma aile sayılmaz. Uydurma veri, depoya yazmaz. */
const BASE=process.env.BASE||'http://localhost:8765';
const{chromium}=require('playwright');(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:1366,height:1000}});const er=[];p.on('pageerror',e=>er.push(e.message));p.on('dialog',d=>d.accept());
await p.addInitScript(()=>{try{localStorage.setItem('rita-kur-x','1')}catch(e){}});await p.goto(BASE+'/');await p.waitForTimeout(900);await p.evaluate(()=>enter('admin'));await p.waitForTimeout(500);
const ok=(ad,v,x)=>console.log((v?'OK ':'HATA ')+ad+(x?' · '+x:''));
const R=(no,soy,ad,g,k,not)=>({no,k:soy+'|'+ad+'|'+g,soyad:soy,adBas:ad,koltuk:k,ci:true,sinif:'Y',not});
const Y=[R(1,'BOLAT','O','G1','1A','!VIP! TICARET BAKANI'),R(2,'DENEMEA','I','G7','9D','!VIP! TIC BK BAKAN KORUMA'),R(3,'DENEMEB','H','G7','10D','!VIP! HAZINE VE MALIYE BAKAN CIP GECER'),R(4,'DENEMEC','M','G8','11D','!VIP! TIC BK BAKAN KORUMA')];
/* ekonomi: 5-24 her sırada yalnız bir boş koltuk (A), 25. sıra tamamen boş */
const K={};for(let r=5;r<=30;r++)['A','B','C','D','E','F'].forEach(l=>{if(r===25||l==='A')return;K[r+l]='dolu'});['9D','10D','11D'].forEach(k=>K[k]='dolu');
await p.evaluate(m=>yerimiAl(m),{tur:'tam',surum:11,demo:1,ucus:{no:'TK9990',tarih:'29NOV'},yolcular:Y,koltuklar:K,beklenen:4});await p.waitForTimeout(1500);
await p.evaluate(()=>{D.cur=D.F.find(f=>flNo(f)==='TK9990');A.ricalDuzen()});await p.waitForTimeout(300);
const y=await p.evaluate(()=>Object.fromEntries(ppl().map(q=>[q.n,q.seat||'-'])));const bo=await p.evaluate(()=>{const q=ppl().find(x=>/Bolat/.test(x.n));return q?{ms:q.ms||[],b:(q.bagli||[]).map(x=>x.q.split('|')[0]+':'+x.rol)}:null});
const row=k=>parseInt(k,10);const ek=Object.entries(y).filter(([n])=>/Deneme/i.test(n)).map(([,k])=>row(k)).concat((bo&&bo.ms||[]).map(row));
ok('"TIC BK BAKAN KORUMA" Ticaret Bakanına bağlı',bo&&bo.b.includes('DENEMEA:koruma')&&bo.b.includes('DENEMEC:koruma'),JSON.stringify(bo));
ok('korumalar ve maiyet öndeki boşlarda (5-7. sıralar)',ek.length===3&&ek.every(r=>r<=7),JSON.stringify(y)+' '+JSON.stringify(bo));
console.log('err',er);await b.close()})();
