/* uçak takip ve görev dağıtım motoru: kadro, pencere, 2 personel kuralı, çakışma, yük dengesi, rötar, izin. Veri uydurmadır, yerel kopyada. */
const{chromium}=require('playwright');(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:1366,height:900}});const er=[];p.on('pageerror',e=>er.push(e.message));p.on('dialog',d=>d.accept());
await p.goto((process.env.BASE||'http://localhost:8765')+'/');await p.waitForTimeout(900);await p.evaluate(()=>enter('admin'));await p.waitForTimeout(500);
const ok=(a,v,x)=>console.log((v?'OK ':'HATA ')+a+(x!=null?' · '+x:''));
/* yarının günü: hiçbir görev başlamamış sayılır */
const r=await p.evaluate(()=>{const d=new Date(Date.now()+864e5),g=d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');opsGun=g;D.PER=[];D.GOR=[];D.PGN={};D.OPU={};D.MOX={};D.MOA=true;
  A.moKadroOlus();PER().forEach((x,i)=>{x.ank=i<5?3:i<8?2:0;if(i<4)x.kd=1});A.moSabitAta();
  const K=moKadro(g),R={K};
  /* 30 uçuş: 06:00-21:40, her üçte biri Ankara, bazıları bakanlı/yoğun */
  const T=[];LIVE=LIVE||{};LIVE.ucuslar=LIVE.ucuslar||{};
  for(let i=0;i<30;i++){const dk=360+i*32,s=String(Math.floor(dk/60)).padStart(2,'0')+':'+String(dk%60).padStart(2,'0'),ge=i%4===1,h=i%3===0?(ge?'ESB-IST':'IST-ESB'):(ge?'ADB-IST':'IST-ADB'),no='TK'+(7000+i);
    T.push(no+' '+(ge?h.slice(0,3):h.slice(4))+' '+s+' '+(i%5===0?'14':i%7===0?'4 2vip':'3')+(i%6===0||i===5?' bakan':'')+(ge?' gelis':''));LIVE.ucuslar['x'+i]={no,hat:h,kalkis:s,zaman:new Date().toISOString()}}
  delete LIVE._k;
  const o=moUcusOku(T.join('\n'),g);R.oku=o.out.length+'/'+o.hata.length;OPU()[g]=o.out.map(u=>u.f);o.out.forEach(u=>{const m={};if(u.pax!=null)m.pax=u.pax;if(u.vip!=null)m.vip=u.vip;if(u.bakan!=null)m.bakan=u.bakan;MOX()[u.f]=m});
  R.d=moPlanla(g);const C=moCtx(g);
  R.eksik=C.J.filter(j=>moAt(C,j.f).length<j.b.n).length;
  R.cak=GOR().filter(a=>a.gun===g&&moCak(C,a.per,C.by[a.f])).length;
  R.sabit=GOR().filter(a=>a.gun===g&&moRol(a.per,g)!=='havuz').length;
  const Y=PER().filter(x=>moRol(x.id,g)==='havuz').map(x=>moYuk(C,x.id).n);R.yuk=Math.min(...Y)+'-'+Math.max(...Y);
  R.iki=C.J.filter(j=>j.b.n===2).length;R.ikiK=C.J.filter(j=>j.b.n===2).filter(j=>moAt(C,j.f).some(a=>moKidem(PER().find(x=>x.id===a.per)))).length;
  const j0=C.J.find(j=>j.b.pax>=12&&!j.ge),jg=C.J.find(j=>j.ge&&j.b.bakan),j1=C.J.find(j=>!j.ge&&!j.b.kritik);
  R.pen=[j0.t-j0.s,j1.t-j1.s,jg?jg.e-jg.s:0].join(',');
  const ak=C.J.filter(j=>j.b.ank&&j.b.kritik);R.ankTec=ak.filter(j=>moAt(C,j.f).some(a=>(+PER().find(x=>x.id===a.per).ank||0)>=2)).length+'/'+ak.length;
  return R});
ok('20 kişilik kadro: 2 filling, 2 masa, 16 uçak takip',r.K.havuz===16&&r.K.filling===2&&r.K.masa===2,JSON.stringify(r.K));
ok('toplu uçuş girişi okundu',r.oku==='30/0',r.oku);
ok('her uçuşa gereken sayıda personel',r.eksik===0,'eksik '+r.eksik);
ok('hiçbir personelde saat çakışması yok',r.cak===0,r.cak);
ok('filling ve masa personeline uçuş verilmedi',r.sabit===0);
ok('iş yükü dengeli (en az / en çok uçuş farkı ≤ 2)',(([a,b])=>b-a<=2)(r.yuk.split('-').map(Number)),r.yuk);
ok('2 personelli uçuşlarda kıdemli var',r.iki>0&&r.ikiK===r.iki,r.ikiK+'/'+r.iki);
ok('pencere: gidiş 12+ yolcu 80 dk, standart 70 dk, bakanlı geliş 60 dk',r.pen==='80,70,60',r.pen);
ok('Ankara kritik uçuşlarında tecrübeli personel',(([a,b])=>a===+b)(r.ankTec.split('/').map(Number)),r.ankTec);
/* rötar: atanmış bir uçuş 2 saat gecikir; personelin diğer uçuşu korunur, rötarlı uçuş başkasına geçer */
const t=await p.evaluate(()=>{const g=opsGun,C=moCtx(g);const a=GOR().find(a=>a.gun===g&&moYuk(C,a.per).n>=2&&!C.by[a.f].ge);const per=a.per,dig=GOR().filter(z=>z.gun===g&&z.per===per&&z!==a).map(z=>z.f);
  const j=C.by[a.f],u=Object.values(LIVE.ucuslar).find(u=>u.no+' '+u.hat+' '+u.kalkis===a.f);const yeni=j.t+(C.by[dig[0]].t>j.t?C.by[dig[0]].t-j.t+20:-(j.t-C.by[dig[0]].t)+20);
  u.tahmini=String(Math.floor(yeni/60)).padStart(2,'0')+':'+String(yeni%60).padStart(2,'0');delete LIVE._k;LIVE.guncel=Date.now();
  moDenetle(g,1);const C2=moCtx(g);const yeniA=GOR().filter(z=>z.gun===g&&z.f===a.f);
  return{korundu:dig.every(f=>GOR().some(z=>z.gun===g&&z.per===per&&z.f===f)),alindi:!yeniA.some(z=>z.per===per),dolu:yeniA.length>=C2.by[a.f].b.n,cak:GOR().filter(z=>z.gun===g&&moCak(C2,z.per,C2.by[z.f])).length,log:(MOL()[g]||[])[0].m}});
ok('rötar: personelin sonraki uçuşu korunur',t.korundu);ok('rötar: çakışan uçuş başka personele geçer, eksik yok, çakışma yok',t.alindi&&t.dolu&&t.cak===0,t.log);
/* kadro: bir personel rapor alır; görevleri diğerlerine dağıtılır */
const k=await p.evaluate(()=>{const g=opsGun,C=moCtx(g),x=PER().filter(x=>moRol(x.id,g)==='havuz').sort((a,b)=>moYuk(C,b.id).n-moYuk(C,a.id).n)[0];
  const s=document.createElement('select');s.dataset.rol=x.id;s.innerHTML='<option value="izin">i</option>';s.value='izin';document.body.appendChild(s);s.dispatchEvent(new Event('change',{bubbles:true}));s.remove();
  const C2=moCtx(g);return{kalan:GOR().filter(a=>a.gun===g&&a.per===x.id).length,eksik:C2.J.filter(j=>moAt(C2,j.f).length<j.b.n).length,cak:GOR().filter(z=>z.gun===g&&moCak(C2,z.per,C2.by[z.f])).length,havuz:moKadro(g).havuz}});
ok('rapor alan personelin görevleri dağıtıldı, eksik ve çakışma yok',k.kalan===0&&k.eksik===0&&k.cak===0&&k.havuz===15,JSON.stringify(k));
/* yeniden planla: elle atama korunur */
const pl=await p.evaluate(()=>{const g=opsGun,C=moCtx(g),j=C.J.find(j=>!j.bas&&!j.ip),x=moRadar(C,j).find(o=>o.s>0);A.moAta({k:j.f,p:x.x.id});const id=GOR().find(a=>a.f===j.f&&a.per===x.x.id).id;moPlanla(g);return GOR().some(a=>a.id===id)});
ok('yeniden planlamada elle atama korunur',pl);
/* gönderim yok */
ok('gönderim kodu yok (WhatsApp, bildirim, görev kartı)',await p.evaluate(()=>typeof opsWa==='undefined'&&!A.opsWa&&typeof bildirimGonder==='undefined'&&typeof gorevPaket==='undefined'&&typeof pkAc==='undefined'&&!/wa\.me|Görevlerim/.test(document.documentElement.innerHTML)));
/* ekran */
await p.evaluate(()=>{tab='ops';render()});await p.waitForTimeout(300);
const ek=await p.evaluate(()=>({bl:document.querySelectorAll('.mg-b').length,sat:document.querySelectorAll('.mg-r').length,tr:document.querySelectorAll('.mt tbody tr').length,ou:document.querySelectorAll('.mo-u div').length}));
ok('zaman çizelgesi ve uçuş tablosu çizildi',ek.bl>=40&&ek.sat>=21&&ek.tr===30,JSON.stringify(ek));
if(process.env.SHOT)await p.screenshot({path:process.env.SHOT+'/mo1.png',fullPage:false});
await p.click('.mt tbody tr:nth-child(1)');await p.waitForTimeout(300);
const rd=await p.evaluate(()=>({n:document.querySelectorAll('#ops-sec .mo-ri').length,sk:[...document.querySelectorAll('#ops-sec .mo-sk b')].map(b=>+b.textContent)}));
ok('uçuşa dokununca müsaitlik radarı puan sırasıyla',rd.n>0&&rd.sk.every((v,i,a)=>!i||a[i-1]>=v),JSON.stringify(rd.sk.slice(0,5)));
if(process.env.SHOT){const e=await p.$('#ops-sec');await e.screenshot({path:process.env.SHOT+'/mo2.png'})}
await p.evaluate(()=>{const f=opsF;$('mo-n').value='3';A.moBilgiKaydet({k:f})});await p.waitForTimeout(200);
ok('personel sayısı elle 3 yapılınca üçüncü kişi atanır',await p.evaluate(()=>{const C=moCtx(opsGun);return moAt(C,opsF).length===3}));
await p.evaluate(()=>{localStorage.setItem('x','1')});await p.reload();await p.waitForTimeout(900);
ok('kalıcı: kadro görevleri ve uçuş bilgileri yenilemede kalır',await p.evaluate(()=>Object.keys(D.PGN||{}).length===1&&Object.keys(D.OPU||{}).length===1&&Object.keys(D.MOX||{}).length>=30));
console.log('err',JSON.stringify(er));await b.close()})();
