/* uçak takip ve görev dağıtım motoru: kadro, pencere, 2 personel kuralı, çakışma, yük dengesi, rötar, ekle/çıkar, otomatik tamamlama. Veri uydurmadır, yerel kopyada. */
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
  {const C0=moCtx(g);R.kural=C0.J.filter(j=>j.b.n!==1).length+'/'+C0.J.filter(j=>j.b.oner2).length+'/'+C0.J.filter(j=>j.b.pax>=12).length+'/'+C0.J.filter(j=>(j.b.bakan||j.b.vip>1)&&j.b.n===1).length;C0.J.filter(j=>j.b.oner2).slice(0,3).forEach(j=>{MOX()[j.f].n=2})}
  R.d=moPlanla(g);const C=moCtx(g);
  R.eksik=C.J.filter(j=>moAt(C,j.f).length<j.b.n).length;
  R.cak=GOR().filter(a=>a.gun===g&&moCak(C,a.per,C.by[a.f])).length;
  R.sabit=GOR().filter(a=>a.gun===g&&moRol(a.per,g)!=='havuz').length;
  const Y=PER().filter(x=>moRol(x.id,g)==='havuz').map(x=>moYuk(C,x.id).n);R.yuk=Math.min(...Y)+'-'+Math.max(...Y);
  R.iki=C.J.filter(j=>j.b.n===2).length;R.ikiK=C.J.filter(j=>j.b.n===2).filter(j=>moAt(C,j.f).some(a=>moKidem(PER().find(x=>x.id===a.per)))).length;
  const j0=C.J.find(j=>j.b.pax>=12&&!j.ge&&!j.b.bakan),jg=C.J.find(j=>j.ge&&j.b.bakan),j1=C.J.find(j=>!j.ge&&!j.b.kritik);
  R.pen=[j0.t-j0.s,j1.t-j1.s,j1.e-j1.t,jg.t-jg.s,jg.e-jg.t].join(',');
  /* kapı yerleşimi etkilemez */
  D.ELLE=D.ELLE||{};D.ELLE[j1.f]={kapi:'305'};const w0=C.by[j1.f].s+'|'+C.by[j1.f].e,C3=moCtx(g);R.kapi=(C3.by[j1.f].s+'|'+C3.by[j1.f].e)===w0;delete D.ELLE[j1.f];
  const DK=PER().filter(x=>moRol(x.id,g)==='havuz').map(x=>moYuk(C,x.id).dk);R.dk=Math.min(...DK)+'-'+Math.max(...DK);
  const ak=C.J.filter(j=>j.b.ank&&j.b.kritik);R.ankTec=ak.filter(j=>moAt(C,j.f).some(a=>(+PER().find(x=>x.id===a.per).ank||0)>=2)).length+'/'+ak.length;
  return R});
ok('20 kişilik kadro: 2 filling, 2 masa, 16 uçak takip',r.K.havuz===16&&r.K.filling===2&&r.K.masa===2,JSON.stringify(r.K));
ok('toplu uçuş girişi okundu',r.oku==='30/0',r.oku);
ok('her uçuşa gereken sayıda personel',r.eksik===0,'eksik '+r.eksik);
ok('hiçbir personelde saat çakışması yok',r.cak===0,r.cak);
ok('filling ve masa personeline uçuş verilmedi',r.sabit===0);
ok('iş yükü dengeli (en az / en çok uçuş farkı ≤ 2)',(([a,b])=>b-a<=2)(r.yuk.split('-').map(Number)),r.yuk);
ok('2 personel yalnız onayla: onaysız hepsi 1, 12+ yolcuda öneri, bakan/2 VIP tek kişi',/^0\/(\d+)\/\1\/[1-9]/.test(r.kural),r.kural);
ok('onaylı 2 personelli uçuşlarda kıdemli var',r.iki===3&&r.ikiK===r.iki,r.ikiK+'/'+r.iki);
ok('pencere: gidiş kalkıştan 40 dk önce başlar, kalkışta biter; geliş inişte başlar, 20 dk sonra salonda biter',r.pen==='40,40,0,0,20',r.pen);
ok('kapı girilse de görev penceresi değişmez',r.kapi===true);
ok('görev dakikası dengeli (en az / en çok fark ≤ 60 dk)',(([a,b])=>b-a<=60)(r.dk.split('-').map(Number)),r.dk);
ok('Ankara kritik uçuşlarında tecrübeli personel',(([a,b])=>a===+b)(r.ankTec.split('/').map(Number)),r.ankTec);
/* rötar: atanmış bir uçuş 2 saat gecikir; personelin diğer uçuşu korunur, rötarlı uçuş başkasına geçer */
const t=await p.evaluate(()=>{const g=opsGun,C=moCtx(g);const a=GOR().find(a=>a.gun===g&&moYuk(C,a.per).n>=2&&!C.by[a.f].ge);const per=a.per,dig=GOR().filter(z=>z.gun===g&&z.per===per&&z!==a).map(z=>z.f);
  const j=C.by[a.f],u=Object.values(LIVE.ucuslar).find(u=>u.no+' '+u.hat+' '+u.kalkis===a.f);const yeni=j.t+(C.by[dig[0]].t>j.t?C.by[dig[0]].t-j.t+20:-(j.t-C.by[dig[0]].t)+20);
  u.tahmini=String(Math.floor(yeni/60)).padStart(2,'0')+':'+String(yeni%60).padStart(2,'0');delete LIVE._k;LIVE.guncel=Date.now();
  moDenetle(g,1);const C2=moCtx(g);const yeniA=GOR().filter(z=>z.gun===g&&z.f===a.f);
  return{korundu:dig.every(f=>GOR().some(z=>z.gun===g&&z.per===per&&z.f===f)),alindi:!yeniA.some(z=>z.per===per),dolu:yeniA.length>=C2.by[a.f].b.n,cak:GOR().filter(z=>z.gun===g&&moCak(C2,z.per,C2.by[z.f])).length,log:(MOL()[g]||[])[0].m}});
ok('rötar: personelin sonraki uçuşu korunur',t.korundu);ok('rötar: çakışan uçuş başka personele geçer, eksik yok, çakışma yok',t.alindi&&t.dolu&&t.cak===0,t.log);
/* personel çıkar: görevleri diğerlerine dağıtılır; personel ekle: yeni kişiye iş düşer, denge korunur */
const k=await p.evaluate(()=>{const g=opsGun,C=moCtx(g),x=PER().filter(x=>moRol(x.id,g)==='havuz').sort((a,b)=>moYuk(C,b.id).n-moYuk(C,a.id).n)[0];
  A.moPerCikarYap({k:x.id});const on1=window._moO?window._moO.R.length:0,bos1=moCtx(g).J.filter(j=>!j.bas&&moAt(moCtx(g),j.f).length<j.b.n).length;A.moOnerUygula();const C2=moCtx(g);const R={kalan:GOR().filter(a=>a.gun===g&&a.per===x.id).length,eksik:C2.J.filter(j=>moAt(C2,j.f).length<j.b.n).length,cak:GOR().filter(z=>z.gun===g&&moCak(C2,z.per,C2.by[z.f])).length,havuz:moKadro(g).havuz};
  A.moPerEkle();$('pe-a').value='Yeni Görevli';$('pe-ank').value='3';$('pe-kd').checked=true;A.moPerEkleKaydet();const on2=window._moO?window._moO.R.filter(r=>r.per===PER().find(z=>z.ad==='Yeni Görevli').id).length:0,yk0=moYuk(moCtx(g),PER().find(z=>z.ad==='Yeni Görevli').id).n;A.moOnerUygula();const y=PER().find(z=>z.ad==='Yeni Görevli'),C3=moCtx(g),Y=PER().filter(z=>moRol(z.id,g)==='havuz').map(z=>moYuk(C3,z.id).n);
  R.yeni=y?moYuk(C3,y.id).n:-1;R.on1=on1;R.bos1=bos1;R.on2=on2;R.yk0=yk0;R.fark=Math.max(...Y)-Math.min(...Y);R.havuz2=moKadro(g).havuz;A.moPerGeri({k:x.id});A.moOnerKapat();R.havuz3=moKadro(g).havuz;return R});
ok('personel çıkarınca boşta kalan her uçuş için öneri sunuldu, onaydan sonra eksik ve çakışma yok',k.bos1>0&&k.on1===k.bos1&&k.kalan===0&&k.eksik===0&&k.cak===0&&k.havuz===15,JSON.stringify(k));
ok('personel ekleyince yeni kişiye uçuş önerildi (onaysız değişmez), onayla denge korundu, geri alma çalışıyor',k.yk0===0&&k.on2>0&&k.yeni>0&&k.fark<=2&&k.havuz2===16&&k.havuz3===17,JSON.stringify(k));
/* yeniden planla: elle atama korunur */
const pl=await p.evaluate(()=>{const g=opsGun,C=moCtx(g),j=C.J.find(j=>!j.bas&&!j.ip),x=moRadar(C,j).find(o=>o.s>0);A.moAta({k:j.f,p:x.x.id});const id=GOR().find(a=>a.f===j.f&&a.per===x.x.id).id;moPlanla(g);return GOR().some(a=>a.id===id)});
ok('yeniden planlamada elle atama korunur',pl);
/* gönderim yok */
ok('gönderim kodu yok (WhatsApp, bildirim, görev kartı)',await p.evaluate(()=>typeof opsWa==='undefined'&&!A.opsWa&&typeof bildirimGonder==='undefined'&&typeof gorevPaket==='undefined'&&typeof pkAc==='undefined'&&!/wa\.me|Görevlerim/.test(document.documentElement.innerHTML)));
/* ekran */
await p.evaluate(()=>{tab='ops';moAdim='plan';window._moGt=0;render()});await p.waitForTimeout(300);
const ek=await p.evaluate(()=>{const r={adim:document.querySelectorAll('.mo-st button').length,kart:document.querySelectorAll('.mo-kc').length,sat:document.querySelectorAll('.mo-kc .mo-u').length,oz:!!document.querySelector('.mo-oz')};
  A.moGt();r.bl=document.querySelectorAll('.mg-b').length;r.gr=document.querySelectorAll('.mg-r').length;A.moGt();A.moAdim({k:'ucus'});r.tr=document.querySelectorAll('.mo-tl .mo-tr').length;A.moAdim({k:'per'});r.per=document.querySelectorAll('#per-l .mo-pl').length;A.moAdim({k:'ucus'});return r});
ok('3 adımlı ekran: durum, görev listesi kartları, zaman çizelgesi, uçuş tablosu, personel',ek.adim===3&&ek.oz&&ek.kart>=16&&ek.sat>=33&&ek.bl>=33&&ek.gr>=22&&ek.tr===30&&ek.per>=20,JSON.stringify(ek));
if(process.env.SHOT)await p.screenshot({path:process.env.SHOT+'/mo1.png',fullPage:false});
await p.click('.mo-tl .mo-ta >> nth=0');await p.waitForTimeout(300);
const rd=await p.evaluate(()=>({n:document.querySelectorAll('#ops-sec .mo-ri').length,sk:[...document.querySelectorAll('#ops-sec .mo-sk b')].map(b=>parseInt(b.textContent))}));
ok('uçuşa dokununca müsaitlik radarı puan sırasıyla',rd.n>0&&rd.sk.every((v,i,a)=>!i||a[i-1]>=v),JSON.stringify(rd.sk.slice(0,5)));
if(process.env.SHOT){const e=await p.$('#ops-sec');await e.screenshot({path:process.env.SHOT+'/mo2.png'})}
await p.evaluate(()=>{const f=opsF;$('mo-n').value='3';A.moBilgiKaydet({k:f})});await p.waitForTimeout(200);
ok('personel sayısı elle 3 yapılınca üçüncü kişi atanır',await p.evaluate(()=>{const C=moCtx(opsGun);return moAt(C,opsF).length===3}));
/* otomatik tamamlama: uçuş kodunu yaz, Enter ile takibe al */
await p.evaluate(()=>{LIVE.ucuslar.y1={no:'TK7999',hat:'IST-ESB',kalkis:'23:10',kapi:'305',zaman:new Date().toISOString()};delete LIVE._k;opsF='';moAdim='ucus';render()});
await p.fill('#ops-q','7999');await p.waitForTimeout(250);const ac=await p.evaluate(()=>document.querySelectorAll('#ops-fl .mo-op').length);await p.press('#ops-q','Enter');await p.waitForTimeout(300);
ok('otomatik tamamlama ile uçuş eklenir, personel hemen yerleşir, arama kutusunda kalınır',ac===1&&await p.evaluate(()=>{const C=moCtx(opsGun),j=C.by['TK7999 IST-ESB 23:10'];return!!j&&moAt(C,j.f).length>=1&&document.activeElement&&document.activeElement.id==='ops-q'}),ac);
const elle=await p.evaluate(()=>{opsQ='tk22';const n=(()=>{const d=document.createElement('div');d.innerHTML=opsFlHtml();return d})();const r={tk22:[...n.querySelectorAll('.mo-op')].every(b=>/^TK22/.test(flNo(b.dataset.k)))};
  opsQ='TK8123 ESB 23:45 gelis';const d2=document.createElement('div');d2.innerHTML=opsFlHtml();const b=d2.querySelector('.mo-op[data-el]');r.el=!!b;if(b)A.moTakip(b.dataset);const C=moCtx(opsGun),j=C.by['TK8123 ESB-IST 23:45'];r.ekli=!!j&&!!j.ge;r.per=j?moAt(C,j.f).length:0;
  opsQ='TK8124';const d3=document.createElement('div');d3.innerHTML=opsFlHtml();r.ipucu=/şehir ve saati/.test(d3.textContent);return r});
ok('aramada listede olmayan uçuş elle eklenir (geliş dahil), eksik bilgide yönerge',elle.tk22&&elle.el&&elle.ekli&&elle.per>=1&&elle.ipucu,JSON.stringify(elle));
const tp=await p.evaluate(()=>{const n0=PER().length;A.moPerToplu();$('pt-l').value='1. Deneme Kişi Bir\nDeneme Kişi İki tecrübeli ankara tam\nDeneme Üç masa 12345\nTek\nDeneme Kişi Bir';A.moPerTopluKaydet();A.moOnerKapat();
  const x2=PER().find(x=>x.ad==='Deneme Kişi İki'),x3=PER().find(x=>x.ad==='Deneme Üç');return{n:PER().length-n0,kd:!!(x2&&x2.kd&&x2.ank===3),masa:!!(x3&&moRol(x3.id,opsGun)==='masa'&&x3.sic==='12345')}});
ok('toplu personel ekleme: 3 kişi, tecrübe/Ankara/masa/sicil okundu, tekrar ve tek kelime atlandı',tp.n===3&&tp.kd&&tp.masa,JSON.stringify(tp));
/* rötar yazımı: TK… 15:00 (15:50) → çakışan atama için öneri, onaysız değişmez */
const rt=await p.evaluate(()=>{const g=opsGun,C=moCtx(g);let a=null,b=null;for(const x of PER()){const L=GOR().filter(z=>z.gun===g&&z.per===x.id&&C.by[z.f]&&!C.by[z.f].bas).map(z=>[z,C.by[z.f]]).sort((p,q)=>p[1].s-q[1].s);for(let i=0;i+1<L.length;i++){if((!MOX()[L[i][1].f]||!MOX()[L[i][1].f].saat)&&(!a||L[i+1][1].s-L[i][1].e<b[1].s-a[1].e)){a=L[i];b=L[i+1]}}}
  const j=a[1],yeni=moHm(j.t+(b[1].s-j.e)+20),sat=flNo(j.f)+' '+hatOf(j.f)+' '+j.f.split(' ').pop()+' ('+yeni+')',per=a[0].per;
  A.moUcusEkle();$('mo-ul').value=sat;A.moUcusKaydet();const O=window._moO,r={sat,acik:!!O,satir:O?O.R.some(x=>x.id===a[0].id&&x.eski===per):false,degismedi:a[0].per===per,saat:(MOX()[j.f]||{}).saat===yeni};
  A.moOnerUygula();const C2=moCtx(g);r.cozuldu=!moCak(C2,a[0].per,C2.by[j.f])&&a[0].per!==per;r.cak=GOR().filter(z=>z.gun===g&&C2.by[z.f]&&moCak(C2,z.per,C2.by[z.f])).length;return r});
ok('rötar yazımı (parantezli saat): çakışan atama için öneri sunulur, onaysız değişmez, onayla çakışma kalkar',rt.acik&&rt.satir&&rt.degismedi&&rt.saat&&rt.cozuldu&&rt.cak===0,JSON.stringify(rt));
/* elle müdahale ve toplu temizleme */
const em=await p.evaluate(()=>{const g=opsGun,C=moCtx(g),j=C.J.find(j=>!j.bas&&!j.ip&&j.b.n===1&&moAt(C,j.f).length===1),a=moAt(C,j.f)[0],p0=a.per,r={};
  A.opsSil({k:a.id});const C1=moCtx(g),A1=moAt(C1,j.f);r.yerine=A1.length===1&&A1[0].per!==p0;
  A.moPlanlaBas();r.geriGelmedi=!moAt(moCtx(g),j.f).some(z=>z.per===p0);
  const x=PER().find(y=>moRol(y.id,g)==='havuz'&&y.id!==A1[0].per&&!moCak(moCtx(g),y.id,j));A.moAta({k:j.f,p:x.id});const A2=moAt(moCtx(g),j.f);r.elle=A2.length===1&&A2[0].per===x.id&&!A2[0].oto;
  A.moPlanlaBas();r.elleKaldi=moAt(moCtx(g),j.f).some(z=>z.per===x.id);
  const n0=moCtx(g).J.length;A.moTemizleYap({k:'hep'});const C2=moCtx(g);r.bos=C2.J.length===0&&!GOR().some(z=>z.gun===g);
  undoFn();const C3=moCtx(g);r.geriAl=C3.J.length===n0&&moAt(C3,j.f).some(z=>z.per===x.id);
  A.moTemizleYap({k:'ata'});r.ataYok=!GOR().some(z=>z.gun===g)&&moCtx(g).J.length===n0&&D.MOA===false;undoFn();r.moa=D.MOA!==false;closeSheet();return r});
ok('elle çıkarılan personel geri atanmaz, yerine başkası; elle atama dengelemede kalır',em.yerine&&em.geriGelmedi&&em.elle&&em.elleKaldi,JSON.stringify(em));
ok('toplu temizleme: uçuşlar+atamalar ya da yalnız atamalar, geri alma çalışır',em.bos&&em.geriAl&&em.ataYok&&em.moa,JSON.stringify(em));
/* yoğun gün: 12 uçak takip, 14:30–23:10 arası 53 uçuş → herkes 5–7 görev, çakışma yok */
const yg=await p.evaluate(()=>{const g0=opsGun,d=new Date(Date.now()+2*864e5),g=d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');opsGun=g;
  const P=PGN()[g]={};PER().forEach((x,i)=>{if(i>=16)P[x.id]='izin';else if(i<2)P[x.id]='filling';else if(i<4)P[x.id]='masa'});
  const H=['ESB','ESB','ESB','ADB','AYT','TZX','DIY','GZT','KYA'],T=[];for(let i=0,t=870;t<=1390;t+=10,i++){const ge=i%2,h=H[i%H.length],no='TK'+(5000+i),hm=moHm(t),ek=i%5===0?' 2 2vip':i%9===0?' 5 bakan':' 3';
    T.push(ge?no+' '+h+'-IST '+hm+ek:no+' '+hm+' '+h+ek);LIVE.ucuslar['yg'+i]={no,hat:ge?h+'-IST':'IST-'+h,kalkis:hm,inis:hm,yon:ge?'gelis':'gidis',zaman:new Date().toISOString()}}delete LIVE._k;
  const o=moUcusOku(T.join('\n'),g);OPU()[g]=o.out.map(u=>u.f);o.out.forEach(u=>{const m={};if(u.pax!=null)m.pax=u.pax;if(u.vip!=null)m.vip=u.vip;if(u.bakan!=null)m.bakan=u.bakan;MOX()[u.f]=m});
  moPlanla(g);const C=moCtx(g),N=PER().filter(x=>moRol(x.id,g)==='havuz').map(x=>moYuk(C,x.id).n);
  const r={u:o.out.length,k:N.length,n:Math.min(...N)+'-'+Math.max(...N),eks:C.J.filter(j=>moAt(C,j.f).length<j.b.n).length,cak:GOR().filter(a=>a.gun===g&&moCak(C,a.per,C.by[a.f])).length};
  delete PGN()[g];delete OPU()[g];D.GOR=GOR().filter(a=>a.gun!==g);opsGun=g0;return r});
ok('yoğun gün: 12 kişiye 53 uçuş, dengeli (fark en çok 1, en çok 7 görev), eksik ve çakışma yok',yg.k===12&&yg.u===53&&(([a,b])=>b-a<=1&&b<=7)(yg.n.split('-').map(Number))&&yg.eks===0&&yg.cak===0,JSON.stringify(yg));
const fl=await p.evaluate(()=>{moAdim='ucus';tab='ops';render();const n=k=>{A.moFl({k});return document.querySelectorAll('.mo-tl .mo-tr').length};const r={hep:n('hep'),gi:n('gi'),ge:n('ge'),ank:n('ank'),sa:document.querySelectorAll('.mo-sa').length};A.moFl({k:'hep'});r.top=r.gi+r.ge===r.hep;return r});
ok('uçuş listesi süzgeci (gidiş/geliş/Ankara) ve saat başlıkları',fl.top&&fl.ank>0&&fl.ank<fl.hep&&fl.sa>3,JSON.stringify(fl));
const pt=await p.evaluate(()=>{const n0=PER().length,g0=GOR().length;A.moPerTemizle();A.moPerTemizleYap();const r={bos:PER().length===0&&GOR().length===0,toplu:!!$('pt-l')};undoFn();r.geri=PER().length===n0&&GOR().length===g0;closeSheet();return r});
ok('personel listesi toplu temizlenir, yeni liste penceresi açılır, geri alınır',pt.bos&&pt.toplu&&pt.geri,JSON.stringify(pt));
const gc=await p.evaluate(()=>{const d=new Date(Date.now()-864e5),g=d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0'),g0=opsGun;opsGun=g;OPU()[g]=['TK8001 IST-ESB 09:00','TK8002 IST-ADB 10:00','TK8003 ESB-IST 11:00'];
  const r={bas:moCtx(g).J.every(j=>j.bas)};tab='ops';A.moAdim({k:'ucus'});render();r.x=document.querySelectorAll('.mo-tl .mo-tx').length;
  A.moSil({k:'TK8001 IST-ESB 09:00'});r.sil=moCtx(g).J.length===2;undoFn();r.geri=moCtx(g).J.length===3;
  A.moTemizleYap({k:'hep'});r.hep=moCtx(g).J.length===0;closeSheet();delete OPU()[g];delete OPH()[g];opsGun=g0;save();return r});
ok('geçmiş uçuşlar da temizlenir; tek uçuş satırdan çıkarılır ve geri alınır',gc.bas&&gc.x===3&&gc.sil&&gc.geri&&gc.hep,JSON.stringify(gc));
/* akşam girilen gün: saati geçmiş uçuşlar da dağıtılır, kimse boşta kalmaz, yük eşit (kullanıcının 24 uçuşluk örneği, saat 21:08) */
const ak=await p.evaluate(()=>{const g=gunYerel(),eskiS=moSimdi,yed={per:D.PER,gor:D.GOR,pgn:D.PGN,opu:D.OPU,mox:D.MOX,moa:D.MOA,oph:D.OPH};moSimdi=()=>1268;opsGun=g;
  D.PER=[];D.GOR=[];D.PGN={};D.OPU={};D.MOX={};D.OPH={};D.MOA=false;A.moKadroOlus();A.moSabitAta();
  const T='TK2154 ESB 14:30 3\nTK2155 ESB 14:45 4 gelis\nTK2318 ADB 15:00 2\nTK2158 ESB 15:30 14 bakan\nTK2410 AYT 15:40 3 gelis\nTK2159 ESB 16:15 9 bakan gelis\nTK2162 ESB 17:00 5 2vip\nTK2325 ADB 17:20 2 gelis\nTK2170 ESB 18:00 (18:40) 4\nTK2014 TZB 18:10 3\nTK2165 ESB 18:30 12 gelis\nTK2174 ESB 19:00 12\nTK2232 GZT 19:20 2\nTK2181 ESB 19:45 3 gelis\nTK2412 AYT 20:00 4\nTK2178 ESB 20:15 6 bakan\nTK2329 ADB 20:30 2 gelis\nTK2185 ESB 20:50 3 gelis\nTK2182 ESB 21:00 4\nTK2054 VAN 21:20 2\nTK2189 ESB 21:45 15 gelis\nTK2186 ESB 22:00 3\nTK2192 ESB 22:40 (23:05) 5 gelis\nTK2190 ESB 23:10 4';
  tab='ops';A.moUcusEkle();$('mo-ul').value=T;A.moUcusKaydet();closeSheet();window._moOner=0;
  const C=moCtx(g),H=PER().filter(x=>moRol(x.id,g)==='havuz'),N=H.map(x=>moYuk(C,x.id).n);
  const r={u:C.J.length,eks:C.J.filter(j=>!j.ip&&moAt(C,j.f).length<j.b.n).length,cak:GOR().filter(a=>a.gun===g&&moCak(C,a.per,C.by[a.f])).length,bos:N.filter(n=>!n).length,n:Math.min(...N)+'-'+Math.max(...N),moa:D.MOA,gecmis:C.J.filter(j=>j.bas).length};
  /* Yeniden dağıt geçmiş uçuşları da dengeler; önceden atanmış başlamış görev yerinde kalır */
  const j0=C.J.find(j=>j.bas&&!j.bit),a0=moAt(C,j0.f)[0];a0.k0=0;const p0=a0.per;A.moPlanlaBas();r.kilit=moAt(moCtx(g),j0.f).some(a=>a.per===p0);
  const C2=moCtx(g);r.eks2=C2.J.filter(j=>!j.ip&&moAt(C2,j.f).length<j.b.n).length;
  moSimdi=eskiS;Object.assign(D,{PER:yed.per,GOR:yed.gor,PGN:yed.pgn,OPU:yed.opu,MOX:yed.mox,MOA:yed.moa,OPH:yed.oph});save();return r});
ok('akşam girilen 24 uçuş: geçmişler dahil hepsi atandı, çakışma yok, kimse boşta değil, yük eşit',ak.u===24&&ak.eks===0&&ak.cak===0&&ak.bos===0&&ak.moa===true&&ak.gecmis>=15&&ak.kilit&&ak.eks2===0&&/^(1|2)-2$/.test(ak.n),JSON.stringify(ak));
/* güncel uçuşlardan toplu ekleme: yalnız henüz kalkmamış/inmemiş, yakın olan önce, sayı ve iç/dış hat süzgeci */
const gu=await p.evaluate(()=>{const g=gunYerel(),eskiS=moSimdi,yed={gor:D.GOR,opu:D.OPU,mox:D.MOX,moa:D.MOA,oph:D.OPH,lv:LIVE.ucuslar};moSimdi=()=>720;opsGun=g;D.GOR=GOR().filter(a=>a.gun!==g);D.OPU={};D.OPH={};
  const L={},H=['ESB','ADB','LHR','CDG','AYT','FRA'];for(let i=0,t=360;t<1380;t+=6,i++){const ge=i%2,h=H[i%H.length],no='TK'+(7000+i),hm=moHm(t);L['gu'+i]={no,hat:ge?h+'-IST':'IST-'+h,kalkis:hm,inis:hm,yon:ge?'gelis':'gidis',zaman:g+'T'+hm+'+03:00',durum_kod:'S'}}
  L.ipt={no:'TK7999',hat:'IST-ESB',kalkis:'12:01',yon:'gidis',zaman:g+'T12:01+03:00',durum_kod:'C'};L.ucu={no:'TK7998',hat:'IST-ADB',kalkis:'12:02',tahmini:'11:50',yon:'gidis',zaman:g+'T12:02+03:00',durum_kod:'S'};
  LIVE.ucuslar=L;delete LIVE._k;tab='ops';A.moGuncelAc();const r={pen:!!$('mo-gn')};A.moGuncelTur({k:'ic'});A.moGuncelEkle({k:'50'});
  let F=OPU()[g]||[];r.n=F.length;r.ic=F.every(f=>trApt(hatOf(f).replace(/-?IST-?/,'')));r.gecmis=F.filter(f=>dkOf(f)<720).length;r.ipt=F.some(f=>/TK7999/.test(f));r.rot=F.some(f=>/TK7998/.test(f));
  r.ilk=F.map(dkOf).sort((a,b)=>a-b)[0];
  A.moGuncelAc();A.moGuncelTur({k:'dis'});$('mo-gn').value='20';A.moGuncelEkle({});F=OPU()[g];r.n2=F.length;r.dis=F.slice(50).every(f=>!trApt(hatOf(f).replace(/-?IST-?/,'')));
  A.moGuncelAc();A.moGuncelTur({k:'hepsi'});A.moGuncelEkle({k:'90'});r.n3=OPU()[g].length;r.tekrar=new Set(OPU()[g]).size===OPU()[g].length;closeSheet();
  moSimdi=eskiS;LIVE.ucuslar=yed.lv;delete LIVE._k;Object.assign(D,{GOR:yed.gor,OPU:yed.opu,MOX:yed.mox,MOA:yed.moa,OPH:yed.oph});save();return r});
ok('güncel uçuşlardan ekle: 50 iç hat, 20 dış hat, 90 karışık (kalan kadar); geçmiş, iptal ve kalkmış yok, tekrar yok',gu.pen&&gu.n===50&&gu.ic&&gu.gecmis===0&&!gu.ipt&&!gu.rot&&gu.ilk>=720&&gu.ilk<=730&&gu.n2===70&&gu.dis&&gu.n3===110&&gu.tekrar,JSON.stringify(gu));
/* kadro yetmezse: atanabilen en çok uçuş atanır, çakışma yok, durum kartı nedenini ve gereken kişiyi yazar */
const ky=await p.evaluate(()=>{const g=gunYerel(),eskiS=moSimdi,yed={per:D.PER,gor:D.GOR,pgn:D.PGN,opu:D.OPU,mox:D.MOX,moa:D.MOA,oph:D.OPH,lv:LIVE.ucuslar};moSimdi=()=>600;opsGun=g;
  D.PER=[];D.GOR=[];D.PGN={};D.OPU={};D.MOX={};D.OPH={};D.MOA=true;D.MOP=false;A.moKadroOlus();A.moSabitAta();
  const L={};for(let i=0;i<24;i++){const hm=moHm(1260+(i%6)*5),no='TK'+(6000+i);L['k'+i]={no,hat:'IST-LHR',kalkis:hm,yon:'gidis',zaman:g+'T'+hm+'+03:00',durum_kod:'S'}}
  LIVE.ucuslar=L;delete LIVE._k;A.moGuncelEkle({k:'24'});const n1=OPU()[g].length;OPU()[g]=Object.values(L).map(u=>u.no+' '+u.hat+' '+u.kalkis);moPlanla(g);const C=moCtx(g);tab='ops';moAdim='plan';render();const oz=(document.querySelector('.mo-oz')||{}).textContent||'';
  const r={n1,eks:C.J.filter(j=>moAt(C,j.f).length<j.b.n).length,cak:GOR().filter(a=>a.gun===g&&moCak(C,a.per,C.by[a.f])).length,oz:oz.slice(0,140)};
  /* ortak atama açık: kimse boşta kalmaz, 24 uçuşun hepsi atanır; ortak görevler en az yüklüye, çakışma sayılmaz */
  delete D.MOP;moPlanla(g);const C2=moCtx(g),H2=PER().filter(x=>moRol(x.id,g)==='havuz'),N2=H2.map(x=>moYuk(C2,x.id).n);r.pEks=C2.J.filter(j=>moAt(C2,j.f).length<j.b.n).length;r.pOrt=GOR().filter(a=>a.gun===g&&a.ort).length;r.pYuk=Math.min(...N2)+'-'+Math.max(...N2);
  render();r.pOz=((document.querySelector('.mo-oz')||{}).textContent||'').slice(0,90);r.pEt=document.querySelectorAll('.mo-u .og').length+(/ortak/i.test(document.querySelector('#view').textContent)?1:0);
  const ac=document.getElementById('mo-pay');ac.checked=false;ac.dispatchEvent(new Event('change',{bubbles:true}));r.kapat=GOR().filter(a=>a.gun===g&&a.ort).length===0&&D.MOP===false;delete D.MOP;
  moSimdi=eskiS;LIVE.ucuslar=yed.lv;delete LIVE._k;Object.assign(D,{PER:yed.per,GOR:yed.gor,PGN:yed.pgn,OPU:yed.opu,MOX:yed.mox,MOA:yed.moa,OPH:yed.oph});save();return r});
ok('personel yetmezse de ata: 16 kişiye 24 eşzamanlı uçuş, eksik yok, 8 ikinci görev, yük 1-2, "Ortak" yazısı yok; kapatınca kalkar',ky.pEks===0&&ky.pOrt===8&&ky.pYuk==='1-2'&&/hepsine personel atandı/.test(ky.pOz)&&ky.pEt===0&&ky.kapat,JSON.stringify(ky));
ok('güncel eklemede personel yetmeyen uçuş eklenmez (16/24); elle eklenirse 8 bekler, neden yazılır',ky.n1===16&&ky.eks===8&&ky.cak===0&&/personel yetmiyor/.test(ky.oz)&&/24 kişi gerekiyor/.test(ky.oz)&&/16 kişi var/.test(ky.oz),JSON.stringify(ky));
await p.evaluate(()=>{localStorage.setItem('x','1')});await p.reload();await p.waitForTimeout(900);
ok('kalıcı: kadro görevleri ve uçuş bilgileri yenilemede kalır',await p.evaluate(()=>Object.keys(D.PGN||{}).length===1&&Object.keys(D.OPU||{}).length===1&&Object.keys(D.MOX||{}).length>=30&&PER().some(x=>x.ad==='Deneme Üç')));
const o2=await p.evaluate(()=>{const g=opsGun;D.MOA=true;const T='TK7701 ESB 15:00 14\nTK7702 ADB 15:10 3 2vip bakan';const o=moUcusOku(T,g);(OPU()[g]=OPU()[g]||[]).push(...o.out.map(u=>u.f));o.out.forEach(u=>{MOX()[u.f]={pax:u.pax,vip:u.vip,bakan:u.bakan}});moPlanla(g);const f=o.out[0].f,f2=o.out[1].f;let C=moCtx(g);const r={a1:moAt(C,f).length,b1:moAt(C,f2).length,on:C.by[f].b.oner2};
  tab='ops';opsF=f;render();const bt=document.querySelector('[data-a=mo2Onay]');r.btn=!!bt;if(bt)bt.click();C=moCtx(g);r.n=C.by[f].b.n;r.a2=moAt(C,f).length;r.ok=!!document.querySelector('.mo-2.ok');
  const gb=document.querySelector('[data-a=mo2Geri]');if(gb)gb.click();C=moCtx(g);r.a3=moAt(C,f).length;r.n3=C.by[f].b.n;return r});
ok('12+ yolcu: önce 1 personel + onay düğmesi; onaylayınca 2, geri alınca 1; bakan+2 VIP uçuşu 1 personel',o2.a1===1&&o2.b1===1&&o2.on&&o2.btn&&o2.n===2&&o2.a2===2&&o2.ok&&o2.a3===1&&o2.n3===1,JSON.stringify(o2));
const zn=await p.evaluate(()=>{const g=opsGun,C0=moCtx(g);const T='TK7801 ESB 19:40 3 gelis\nTK7802 ADB 21:00 3\nTK7803 AYT 20:40 3';const o=moUcusOku(T,g);(OPU()[g]=OPU()[g]||[]).push(...o.out.map(u=>u.f));o.out.forEach(u=>{MOX()[u.f]={pax:u.pax}});let C=moCtx(g);const [a,b,c]=o.out.map(u=>C.by[u.f]),r={a:moHm(a.s)+'-'+moHm(a.e),b:moHm(b.s)+'-'+moHm(b.e),c:moHm(c.s)+'-'+moHm(c.e)};
  const x=PER().find(y=>moRol(y.id,g)==='havuz');D.GOR=GOR().filter(z=>!(z.gun===g&&z.per===x.id));moEkle(C,a,{x});C=moCtx(g);r.ab=!moCak(C,x.id,b);r.ac=!moCak(C,x.id,c);
  D.MOT=10;C=moCtx(g);r.tampon=!!moCak(C,x.id,c)&&!moCak(C,x.id,b);delete D.MOT;
  MOX()[a.f].sure=45;C=moCtx(g);r.sure=moHm(C.by[a.f].e);r.ab45=!!moCak(C,x.id,C.by[b.f]);delete MOX()[a.f].sure;
  D.GOR=GOR().filter(z=>!o.out.some(u=>u.f===z.f));return r});
ok('zincirleme görev: 19:40 geliş 19:40–20:00, 21:00 gidiş 20:20–21:00 aynı kişiye; bitiş = başlangıç olabilir; tampon 10 dk çakışma yapar; salona varış 45 dk ayarlanır',zn.a==='19:40-20:00'&&zn.b==='20:20-21:00'&&zn.c==='20:00-20:40'&&zn.ab&&zn.ac&&zn.tampon&&zn.sure==='20:25'&&zn.ab45,JSON.stringify(zn));
console.log('err',JSON.stringify(er));await b.close()})();
