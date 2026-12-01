/* Yer imi + RITA: çok sayfalı VIP listesinde kayma. Listenin BAŞINDAN bir VIP çıkarılınca Quick Check satır numaraları kayar;
   hiçbir yolcu kaybolmamalı, hiçbiri iki kez görünmemeli. Gerçek yer imi kodu, Quick Check benzeri bir deneme sayfasında çalıştırılır.
   Adlar uydurma (DENEME…). Depoya hiçbir şey yazmaz. */
const {chromium}=require('playwright');const fs=require('fs'),path=require('path');const SITE=path.join(__dirname,'../../_site');
const mime=f=>f.endsWith('.html')?'text/html':f.endsWith('.js')?'text/javascript':f.endsWith('.json')?'application/json':'application/octet-stream';
const KOD=(s=>{const i=s.indexOf('var KOD=');return JSON.parse(s.slice(i+8,s.indexOf('\n',i)).replace(/;$/,''))})(fs.readFileSync(SITE+'/yerimi/index.html','utf8'));
const ok=(a,v,x)=>console.log((v?'OK ':'HATA ')+a+(x!=null?' · '+x:''));
const harf=i=>String.fromCharCode(65+Math.floor(i/26))+String.fromCharCode(65+i%26);
/* 40 VIP: DENEMEAA … ; koltuk 6A…; ilk 10 check-in */
let L=[];for(let i=0;i<40;i++)L.push({soy:'DENEME'+harf(i),ad:'K',k:(6+Math.floor(i/6))+'ABCDEF'[i%6],ci:i<10,not:'!VIP! KORUMA'});
const SAYFA=`<!doctype html><meta charset="utf-8"><body><div>Uçuş : TK9990 / 01DEC</div><div id="top"></div><table id="t"></table><div id="pg"></div>
<script>window.goster=function(L,sf){var n=L.length,bas=(sf-1)*10;document.getElementById('top').textContent='Toplam '+n+' Y Yolcu';
var h='<tr><th>#</th><th>Klt</th><th>CI</th><th>S</th><th>Soyad</th><th>Ad</th><th>C</th></tr>';
L.slice(bas,bas+10).forEach(function(y,i){h+='<tr><td>'+(bas+i+1)+'</td><td>'+y.k+'</td><td>'+(y.ci?'<img src="check.png">':'')+'</td><td>Y</td><td>'+y.soy+'</td><td>'+y.ad+'</td><td>'+y.not+'</td></tr>'});
document.getElementById('t').innerHTML=h;var p='',T=Math.ceil(n/10);for(var j=1;j<=T;j++)p+=j===sf?'<span>'+j+'</span> ':'<a href="javascript:__doPostBack(\\'g\\',\\'Page$'+j+'\\')">'+j+'</a> ';document.getElementById('pg').innerHTML='<table><tr><td>'+p+'</td></tr></table>'};<\/script></body>`;
(async()=>{const b=await chromium.launch();const ctx=await b.newContext({viewport:{width:1300,height:900}});const er=[];
 await ctx.route('https://rokkaix.github.io/**',r=>{let u=new URL(r.request().url()).pathname.replace(/^\/RITA\/?/,'');if(u==='yerimi/deneme-kayma.html')return r.fulfill({status:200,contentType:'text/html',body:SAYFA});if(!u||u.endsWith('/'))u+='index.html';const f=path.join(SITE,u);if(!fs.existsSync(f))return r.fulfill({status:404,body:''});r.fulfill({status:200,contentType:mime(f),body:fs.readFileSync(f)})});
 await ctx.route('https://checkin.thy.com/**',r=>r.fulfill({status:404,body:''}));
 const qc=await ctx.newPage();qc.on('pageerror',e=>er.push('qc:'+e.message));qc.on('dialog',d=>{er.push('uyarı:'+d.message().slice(0,60));d.accept()});
 await qc.goto('https://rokkaix.github.io/RITA/yerimi/deneme-kayma.html');await qc.evaluate(L=>goster(L,1),L);
 const pop=ctx.waitForEvent('page');await qc.evaluate(k=>(0,eval)(k),KOD);const R=await pop;R.on('pageerror',e=>er.push('R:'+e.message));
 await R.waitForLoadState();await R.waitForTimeout(2500);await R.evaluate(()=>enter('admin'));await R.waitForTimeout(800);
 for(const sf of [2,3,4]){await qc.evaluate(([L,sf])=>goster(L,sf),[L,sf]);await qc.waitForTimeout(1600)}
 const say=()=>R.evaluate(()=>{const s=(QCK.sy||{}).TK9990,d=QCK.durum.TK9990;const ad=d?d.sira.map(k=>d.yolcular.get(k)).filter(Boolean).map(y=>y.soyad):[];return{n:s?s.r.size:0,ad,bek:s?s.bek:0}});
 let r=await say();ok('4 sayfa takip ile geldi (40/40)',r.n===40&&new Set(r.ad).size===40,r.n+' / '+new Set(r.ad).size);
 /* listenin başından 5. VIP çıkarıldı (offload sonrası listeden silindi), 11. kişi aynı anda check-in yaptı; kullanıcı 1. sayfaya döndü */
 const cik=L[4].soy,son=L[39].soy;const L2=L.filter((_,i)=>i!==4).map((y,i)=>i===9?Object.assign({},y,{ci:true}):y);
 await qc.evaluate(([L,sf])=>goster(L,sf),[L2,1]);await qc.waitForTimeout(2600);
 r=await say();ok('VIP çıkarılınca 39 kişi kaldı',new Set(r.ad).size===39&&r.ad.length===39,r.ad.length+' satır, '+new Set(r.ad).size+' kişi');
 ok('çıkarılan VIP listede yok',!r.ad.includes(cik));ok('listenin sonundaki VIP kaybolmadı ('+son+')',r.ad.includes(son));
 ok('kimse iki kez yok',r.ad.length===new Set(r.ad).size);
 const p=await R.evaluate(()=>{const f=D.F.find(x=>x.startsWith('TK9990'));const P=(D.P[f]||[]).filter(p=>p.canli);const q=[];P.forEach(p=>{p.qid&&q.push(p.qid);(p.bagli||[]).forEach(b=>q.push(b.q))});return{q:q.length,u:new Set(q).size}});
 ok('RITA yolcu listesinde 39 kayıt, yineleme yok',p.q===39&&p.u===39,JSON.stringify(p));
 /* kullanıcı diğer sayfaları gezince numaralar düzelir */
 for(const sf of [2,3,4]){await qc.evaluate(([L,sf])=>goster(L,sf),[L2,sf]);await qc.waitForTimeout(1600)}
 r=await say();ok('sayfalar gezilince yine 39, eksik yok',r.ad.length===39&&new Set(r.ad).size===39,r.ad.length);
 const ek=await R.evaluate(()=>qcEksik(QCK.sy.TK9990));ok('eksik satır uyarısı yok',!ek,ek);
 /* ORTADAKİ sayfadan VIP çıkarıldı, kullanıcı 1. sayfada: hangisinin çıktığı bilinemez → kimse silinmez, uyarı çıkar; sayfalar gezilince düzelir */
 const cik2=L2[14].soy,son2=L2[38].soy;const L3=L2.filter((_,i)=>i!==14);await qc.evaluate(([L,sf])=>goster(L,sf),[L3,1]);await qc.waitForTimeout(2600);
 r=await say();const dk=await R.evaluate(()=>{const f=D.F.find(x=>x.startsWith('TK9990'));const e=D.cur;D.cur=f;const u=ucusDikkat().map(x=>x[1]).join(' | ');D.cur=e;return u});
 ok('ortadan çıkarılınca gerçek VIP silinmedi ('+son2+')',r.ad.includes(son2),r.ad.length);ok('"liste değişti" uyarısı var',/listesi değişti/i.test(dk),dk+' · '+JSON.stringify(await R.evaluate(()=>{const s=QCK.sy.TK9990;return{n:s.r.size,bek:s.bek,fazla:s.fazla}})));
 for(const sf of [2,3,4]){await qc.evaluate(([L,sf])=>goster(L,sf),[L3,sf]);await qc.waitForTimeout(1600)}
 r=await say();const dk2=await R.evaluate(()=>{const f=D.F.find(x=>x.startsWith('TK9990'));const e=D.cur;D.cur=f;const u=ucusDikkat().map(x=>x[1]).join(' | ');D.cur=e;return u});
 ok('sayfalar gezilince 38 kişi, çıkarılan yok, uyarı kalktı',r.ad.length===38&&new Set(r.ad).size===38&&!r.ad.includes(cik2)&&!/liste değişti|eksik/i.test(dk2),r.ad.length+' · '+dk2);
 /* adaş: aynı soyad + baş harf + açıklama, iki farklı sayfada, ikisi de check-in yapmamış, farklı koltuk → iki ayrı kişi kalır */
 const ad2=await R.evaluate(()=>{const y=(no,k)=>({k:'DENEMEKA|M|',soyad:'DENEMEKA',adBas:'M',koltuk:k,ci:false,sinif:'Y',not:'!VIP! KORUMA',no});const m=(L,g)=>({kaynak:'yerimi',surum:12,tur:'tam',demo:1,ucus:{no:'TK9992',tarih:'01DEC'},yolcular:L,koltuklar:null,sayfa:0,toplam:0,beklenen:20,gor:g,zaman:Date.now()});
  yerimiAl(m([y(1,'12A')],[1]));yerimiAl(m([y(14,'20F')],[14]));return QCK.sy.TK9992.r.size});
 ok('adaş iki koruma (farklı sayfa, farklı koltuk) ikisi de kaldı',ad2===2,ad2);
 console.log('err',er.filter(x=>!/uyarı:RITA: .*okundu/.test(x)));await b.close()})();
