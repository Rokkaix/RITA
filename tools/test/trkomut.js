/* RITA otomatik kontrolü — TROYA komut defteri: "TROYA ekranını izle" açıkken TROYA'da yazılan komut okunur, maskelenir (ad X),
   ekranla birlikte simülasyona gider; simülasyon "Canlı TROYA" sekmesinde ekranı gösterir, komutu öğrenir, karşılığı olmayanı "Yeni" sayar.
   Ekranlar sahte (uydurma DN… adlar). Depoya yazmaz. */
const BASE=process.env.BASE||'http://localhost:8765';
const{chromium}=require('playwright');(async()=>{const b=await chromium.launch();const ok=(a,v,x)=>console.log((v?'OK ':'HATA ')+a+(x!=null?' · '+x:''));
const ctx=await b.newContext({viewport:{width:1366,height:900}});
const SN=['DNALP','DNBOR','DNCAN','DNDAL','DNERK','DNFIR'];
const liste=['TK9994/05DEC NAV COMMENTED PAX      0 F 1 C 5 Y',''].concat(...SN.map((s,i)=>[(' '+(i+1)).slice(-2)+'.'+s.padEnd(8)+' A NAV Y **BE5  1'+i+'C-M 0/0','   IVIPI DENEME KURUMU GOREVLISI']),['END NAMES']);
const sec=['TK9994/05DEC NAV SELECTED PAX','','DNALP AHMET MR','NAV Y Y **12F-M 0/0                 PNR ABCD12','CHECKED IN','COMMENTS IVIPI DENEME KURUMU'];
const sec2=sec.slice(0,3).concat(['NAV Y Y **08A-M 0/0                 PNR ABCD12','CHECKED IN','SEAT CHG 12F -> 08A']);
const onl=['TK9994/05DEC NAV ONLOAD','','  1  DNBOR  0/0  SBY','  2  DNCAN  0/0  SBY'];
const ep=await b.newPage({viewport:{width:820,height:620}});
const goruntu=async(L,yaz)=>{await ep.setContent('<body style="margin:0;background:#000"><pre style="margin:0;padding:10px 12px;color:#3f3;font:16px/1.3 \'DejaVu Sans Mono\',monospace">'+L.concat(['',')'+(yaz!=null?yaz:'')]).map(x=>x.replace(/&/g,'&amp;').replace(/</g,'&lt;')).join('\n')+'</pre></body>');return(await ep.screenshot()).toString('base64')};
const p=await ctx.newPage();const er=[];p.on('pageerror',e=>er.push('RITA: '+e.message));p.on('dialog',d=>d.accept());
const q=await ctx.newPage();q.on('pageerror',e=>er.push('SIM: '+e.message));
await p.goto(BASE+'/');await p.waitForTimeout(900);await p.evaluate(()=>enter('admin'));await p.waitForTimeout(400);
await q.goto(BASE+'/simulasyon/');await q.waitForTimeout(1200);await q.evaluate(()=>{try{localStorage.removeItem('rita-sim-ogren')}catch(e){}});
await p.evaluate(()=>{const c=document.createElement('canvas');c.width=820;c.height=620;const x=c.getContext('2d');let im=null;
  window._trGor=u=>new Promise(r=>{const i=new Image();i.onload=()=>{im=i;r()};i.src='data:image/png;base64,'+u});
  setInterval(()=>{x.fillStyle='#000';x.fillRect(0,0,c.width,c.height);if(im)x.drawImage(im,0,0)},200);
  navigator.mediaDevices.getDisplayMedia=async()=>c.captureStream(8);
  const k='TK9994 IST-NAV 13:00';if(!D.F.includes(k))D.F.unshift(k);D.AC=D.AC||{};D.AC.TK9994={tip:'320',ad:'Airbus A320',tarih:new Date().toISOString().slice(0,10),kaynak:'deneme'};D.P[k]=[];D.cur=null;tab='ucus';save();render()});
const bekle=async(fn,ms,pg)=>{const t=Date.now();while(Date.now()-t<ms){if(await (pg||p).evaluate(fn))return true;await (pg||p).waitForTimeout(300)}return false};
const nKd=()=>p.evaluate(()=>(TZ.kd||[]).length);
/* komut harf harf yazılır, Enter'dan sonra ekran değişir */
const yaz=async(L,kmt,sonra)=>{for(let i=1;i<=kmt.length;i++){await p.evaluate(u=>window._trGor(u),await goruntu(L,kmt.slice(0,i)));await p.waitForTimeout(260)}await p.waitForTimeout(500);
  const n0=await nKd();await p.evaluate(u=>window._trGor(u),await goruntu(sonra));return bekle(`(TZ.kd||[]).length>${n0}&&!TZ.is`,60000)};
const ana=['TROYA LIVE PRODUCTION SYSTEM','','  ENTER COMMAND'];
await p.evaluate(async u=>{await window._trGor(u)},await goruntu(ana));
await p.evaluate(()=>A.trIzBasla());await bekle(()=>/açık değil/.test(TZ.d||''),30000);
/* 1) .VIP → liste */
const s1=await yaz(ana,'.VIP',liste);
await bekle(()=>{const s=(QCK.sy||{}).TK9994;return s&&s.r.size>=6},30000);
let kd=await p.evaluate(()=>TZ.kd.map(x=>x.k+' | '+x.tur+' | '+x.ekran));
ok('.VIP komutu okundu, sonraki ekran COMMENTED PAX',s1&&/^\.VIP \| \.VIP \| COMMENTED PAX$/.test(kd[0]),kd[0]);
ok('liste uçuşa işlendi (6 VIP)',await p.evaluate(()=>QCK.sy.TK9994.r.size===6));
/* 2) |DNALP → yolcu bilgisi (ad maskelenir) */
const s2=await yaz(liste,'|DNALP',sec);kd=await p.evaluate(()=>TZ.kd.map(x=>x.k+' | '+x.tur+' | '+x.ekran));
ok('|soyad okundu, ad maskelendi, ekran SELECTED PAX',s2&&/^\|XXXXX \| \| \| SELECTED PAX$/.test(kd[0]),kd[0]);
/* 3) koltuk değiştirme */
const s3=await yaz(sec,'@C/12F*8A',sec2);kd=await p.evaluate(()=>TZ.kd.map(x=>x.k+' | '+x.ekran));
ok('@C/12F*8A okundu',s3&&/^@C\/12F\*8A \| SELECTED PAX$/.test(kd[0]),kd[0]);
/* 4) aynı ekrana dönen komut */
const n4=await nKd();for(const c of ['@','@Q','@Q/','@Q/F']){await p.evaluate(u=>window._trGor(u),await goruntu(sec2,c));await p.waitForTimeout(260)}await p.waitForTimeout(500);
await p.evaluate(u=>window._trGor(u),await goruntu(sec2));const s4=await bekle(`(TZ.kd||[]).length>${n4}&&!TZ.is`,30000);kd=await p.evaluate(()=>TZ.kd.map(x=>x.k));
ok('aynı ekrana dönen komut da okundu (@Q/F)',s4&&kd[0]==='@Q/F',kd[0]);
/* 5) simülasyonda olmayan komut */
const s5=await yaz(sec2,'G1*',onl);kd=await p.evaluate(()=>TZ.kd.map(x=>x.k+' | '+x.ekran));
ok('G1* okundu',s5&&/^G1\* \| /.test(kd[0]),kd[0]);
ok('RITA komut listesi: 5 komut, sırası doğru',await p.evaluate(()=>TZ.kd.map(x=>x.k).join(' ')==='G1* @Q/F @C/12F*8A |XXXXX .VIP'),await p.evaluate(()=>TZ.kd.map(x=>x.k).join(' ')));
ok('RITA durum kutusunda son komut',await p.evaluate(()=>/son komut G1\*/.test(document.getElementById('triz').innerText)));
/* simülasyon: Canlı TROYA */
const b1=await q.evaluate(()=>{const e=document.getElementById('sk-tr-b');return e&&!e.hidden?e.textContent:''});
ok('simülasyon: sekmede yeni ekran sayısı',+b1>=3,b1);
await q.click('.sek button[data-sk="troya"]');await q.waitForTimeout(200);
const sv=await q.evaluate(()=>({d:document.getElementById('ct-d').innerText,e:document.getElementById('ct-ekr').innerText,i:document.getElementById('ct-i').innerText,b:document.getElementById('sk-tr-b').hidden,
  r:[...document.querySelectorAll('#ct-kl tr')].map(t=>[...t.cells].map(c=>c.innerText).join(' | '))}));
ok('Canlı TROYA: durum ve son ekran',/Canlı · .*son komut G1\*/.test(sv.d)&&/ONLOAD/.test(sv.e)&&sv.b,sv.d+' · '+sv.i);
ok('Canlı TROYA: önceki ekranlar ‹',await q.evaluate(()=>{document.getElementById('ct-o').click();return /SELECTED PAX/.test(document.getElementById('ct-ekr').innerText)}));
const rr=sv.r.join('\n');
ok('komut defteri: 5 komut, sonraki ekranlarıyla',sv.r.length===5&&/^\.VIP \| 1 \| COMMENTED PAX \| Var/m.test(rr)&&/^\|XXXXX \| 1 \| SELECTED PAX \| Var/m.test(rr)&&/^@C\/12F\*8A \| 1 \| SELECTED PAX \| Var/m.test(rr),rr.replace(/\n/g,' ; '));
ok('komut defteri: G1* simülasyonda yok → Yeni',/^G1\* \| 1 \| .* \| Yeni$/m.test(rr));
const ls=await p.evaluate(()=>{const o=JSON.parse(localStorage.getItem(KEY)||'{}');return JSON.stringify(o.TKD||{})+'\n'+localStorage.getItem(KEY)});
ok('komut defteri RITA verisinde (yalnız maskeli komut, ad yok); simülasyonda kayıt yok',/@C\/12F\*8A/.test(ls)&&!/DNALP|DNBOR|DNCAN/.test(ls)&&!/ABCD12/.test(ls)&&await q.evaluate(()=>!localStorage.getItem('rita-sim-ogren')),ls.slice(0,160));
/* simülasyonda öğrenilen komut: örnek ekran */
const sk=await q.evaluate(()=>{const i=document.getElementById('kmt');i.value='G1*';i.dispatchEvent(new KeyboardEvent('keydown',{key:'Enter',bubbles:true}));return{e:document.getElementById('ekran').innerText,ip:document.getElementById('ipu').innerText}});
ok('simülasyonda G1*: gerçek TROYA örnek ekranı (adlar X)',/GERCEK TROYA ORNEK EKRAN/.test(sk.e)&&/NAV ONLOAD\s+1 XXXXX 0\/0 SBY/.test(sk.e)&&!/DNBOR/.test(sk.e)&&!/^\)$/m.test(sk.e)&&/1 kez/.test(sk.ip),sk.e.slice(0,140).replace(/\n/g,' / ')+' · '+sk.ip);
/* defterden komuta dokun → komut kutusuna */
await q.evaluate(()=>{const t=[...document.querySelectorAll('#ct-kl td[data-k]')].find(x=>x.dataset.k==='|XXXXX');t.click()});
ok('deftere dokununca komut kutusuna gelir',await q.evaluate(()=>document.getElementById('kmt').value==='|XXXXX'));
/* Temizle + Geri al */
await q.click('#ct-kt');await q.waitForTimeout(400);const t1=await q.evaluate(()=>document.querySelectorAll('#ct-kl td[data-k]').length),r1=await p.evaluate(()=>Object.keys(D.TKD||{}).length);await q.click('#ct-kt');await q.waitForTimeout(400);const t2=await q.evaluate(()=>document.querySelectorAll('#ct-kl td[data-k]').length),r2=await p.evaluate(()=>Object.keys(D.TKD||{}).length);
ok('Temizle ve Geri al (RITA verisinde de)',t1===0&&t2===5&&r1===0&&r2===5,t1+' / '+t2+' · RITA '+r1+' / '+r2);
await p.evaluate(()=>A.trIzDur());
ok('sayfa hatası yok',!er.length,er.join(' | ').slice(0,300));
await b.close()})();
