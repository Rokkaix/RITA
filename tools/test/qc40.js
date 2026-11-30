/* 4 sayfalık (40 kişilik) Quick Check VIP listesi: sayfa sayfa birikerek gelir; hepsi alınmalı, yinelenmemeli, işlem hızlı olmalı. Adlar rehberdeki milletvekilleri ve uydurma adlar. */
const BASE=process.env.BASE||'http://localhost:8765';
const{chromium}=require('playwright');(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:1366,height:1000}});const er=[];p.on('pageerror',e=>er.push(e.message));p.on('dialog',d=>d.accept());
await p.goto(BASE+'/');await p.waitForTimeout(900);await p.evaluate(()=>enter('admin'));await p.waitForTimeout(500);
const MV=await p.evaluate(()=>people().filter(x=>/Milletvekili/.test(x.t||'')&&!x.o&&x.r<300).slice(0,14).map(x=>x.n));
const tr=s=>s.toLocaleUpperCase('tr').replace(/Ç/g,'C').replace(/Ğ/g,'G').replace(/İ/g,'I').replace(/Ö/g,'O').replace(/Ş/g,'S').replace(/Ü/g,'U').replace(/[^A-Z]/g,'');
const sira='ABEF',ek='ABCDEF';let Y=[];
for(let i=0;i<40;i++){let soy,ad,not,s,k;if(i<14){const w=MV[i].split(' ');soy=tr(w[w.length-1]).slice(0,8);ad=tr(w[0])[0];not='!UPGR! OTO !VIP! 28 DNM MV';s=i<12?'C':'Y';k=i<12?(1+(i>>2))+sira[i%4]:(6+i)+'C'}
 else{soy='DENEME'+String.fromCharCode(65+(i%26))+(i>25?'X':'');ad='K';not=i%5?'!VIP! KORUMA':'!VIP! IL MUDURU';s='Y';k=(8+(i>>1))+ek[i%6]}
 Y.push({no:i+1,k:soy+'|'+ad+'|',soyad:soy,adBas:ad,koltuk:k,ci:i%3===0,sinif:s,not,off:i===39,sim:i===39?'offload.png':'check.png'})}
const cdp=await p.context().newCDPSession(p);await cdp.send('Emulation.setCPUThrottlingRate',{rate:4});
const msg=(L,sf,o)=>Object.assign({tur:'tam',surum:11,demo:1,sayfa:sf,toplam:4,ucus:{no:'TK9990',tarih:'01DEC'},yolcular:L,koltuklar:{},beklenen:40},o||{});
const T=async(fn)=>{const t=Date.now();await fn();return Date.now()-t};const ms=[];for(let sf=1;sf<=4;sf++){const t=Date.now();await p.evaluate(m=>yerimiAl(m),msg(Y.slice(0,sf*10),sf,sf>1?{takip:1}:{}));ms.push(Date.now()-t);await p.waitForTimeout(1200)}
/* sırası karışık tekrar gönderim (sayfa 2 yeniden) */await p.evaluate(m=>yerimiAl(m),msg(Y.slice(10,20).concat(Y.slice(0,10),Y.slice(20)),2,{takip:1}));await p.waitForTimeout(1500);
const r=await p.evaluate(()=>{const P=ppl(),q=new Set();P.forEach(p=>{p.qid&&q.add(p.qid);(p.bagli||[]).forEach(b=>q.add(b.q))});return{n:q.size,ids:P.map(p=>p.qid).filter(Boolean),dik:ucusDikkat().map(x=>x[1])}});
const ok=(a,v,x)=>console.log((v?'OK ':'HATA ')+a+(x!=null?' · '+x:''));
ok('39 aktif kaydın hepsi RITA’da',r.n===39,r.n);ok('yinelenen kayıt yok',new Set(r.ids).size===r.ids.length);
ok('eksik uyarısı yok',!r.dik.some(x=>/listesinde yok|eksik/.test(x)),r.dik.join(' | '));
const tu=await T(()=>p.evaluate(()=>canliUygula('TK9990')));ok('her sayfa 4× yavaş işlemcide 1 sn altında',ms.every(x=>x<1000)&&tu<1500,ms.join('/')+' ms · işleme '+tu+' ms');
console.log('err',er);await b.close()})();
