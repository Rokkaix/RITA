/* RITA otomatik kontrolü — "TROYA ekranını izle": paylaşılan pencere (burada sahte ekran akışı) değiştikçe okunur,
   sayfalar birleşir, aynı ekran ve yanıp sönen imleç yeniden okunmaz, Karşılama'da adlar eklenir, Durdur. Adlar uydurma (DN…). Depoya yazmaz. */
const BASE=process.env.BASE||'http://localhost:8765';
const{chromium}=require('playwright');(async()=>{const b=await chromium.launch();const ok=(a,v,x)=>console.log((v?'OK ':'HATA ')+a+(x!=null?' · '+x:''));
/* 3270 benzeri ekran (siyah zemin, yeşil eş aralıklı yazı) görüntüleri */
const SN=['DNALP','DNBOR','DNCAN','DNDAL','DNERK','DNFIR','DNGUL','DNHAS','DNILK','DNKOR','DNLAL','DNMOR','DNNAR','DNOKS','DNPEK'];
const sat=i=>{const kt=String(10+Math.floor((i-1)/6)).padStart(2,'0')+'ABCDEF'[(i-1)%6];return[(' '+i).slice(-2)+'.'+SN[i-1].padEnd(8)+' '+'ABCDEFGHKMNST'[i%13]+' NAV Y **'+(i%4?'BE5':'   ')+'  '+kt+'-M 0/0','   IVIPI DENEME KURUMU GOREVLISI '+['BIR','IKI','UC','DORT','BES'][i%5]]};
const ekran=(a,b,bas,son)=>(bas?['TK9994/05DEC NAV COMMENTED PAX      0 F 3 C 12 Y','']:[]).concat(...Array.from({length:b-a+1},(_,j)=>sat(a+j))).concat(son?['END NAMES']:[]);
const ep=await b.newPage({viewport:{width:820,height:620}});
const goruntu=async L=>{await ep.setContent('<body style="margin:0;background:#000"><pre style="margin:0;padding:10px 12px;color:#3f3;font:16px/1.3 \'DejaVu Sans Mono\',monospace">'+L.map(x=>x.replace(/&/g,'&amp;').replace(/</g,'&lt;')).join('\n')+'\n\n\n<span style="color:#ccc">==> </span></pre></body>');return(await ep.screenshot()).toString('base64')};
const G1=await goruntu(ekran(1,10,1)),G2=await goruntu(ekran(11,15,0,1)),G0=await goruntu(['TROYA LIVE PRODUCTION SYSTEM','','  ENTER COMMAND','']);
const p=await b.newPage({viewport:{width:1366,height:900}});const er=[];p.on('pageerror',e=>er.push(e.message));p.on('dialog',d=>d.accept());
await p.goto(BASE+'/');await p.waitForTimeout(900);await p.evaluate(()=>enter('admin'));await p.waitForTimeout(400);
/* sahte ekran paylaşımı: tuval akışı; görüntü değiştirilebilir, sağ altta yanıp sönen imleç */
await p.evaluate(()=>{const c=document.createElement('canvas');c.width=820;c.height=620;const x=c.getContext('2d');let im=null,on=0;window._trSay=0;
  window._trGor=u=>new Promise(r=>{const i=new Image();i.onload=()=>{im=i;r()};i.src='data:image/png;base64,'+u});
  setInterval(()=>{x.fillStyle='#000';x.fillRect(0,0,c.width,c.height);if(im)x.drawImage(im,0,0);on^=1;if(on){x.fillStyle='#3f3';x.fillRect(60,560,9,16)}},400);
  navigator.mediaDevices.getDisplayMedia=async()=>c.captureStream(5);
  const o=troyaOku;window.troyaOku=troyaOku=async(...a)=>{window._trSay++;return o(...a)};
  const k='TK9994 IST-NAV 13:00';if(!D.F.includes(k))D.F.unshift(k);D.AC=D.AC||{};D.AC.TK9994={tip:'320',ad:'Airbus A320',tarih:new Date().toISOString().slice(0,10),kaynak:'deneme'};D.P[k]=[];D.cur=null;tab='ucus';save();render()});
const bekle=async(fn,ms)=>{const t=Date.now();while(Date.now()-t<ms){if(await p.evaluate(fn))return true;await p.waitForTimeout(300)}return false};
await p.evaluate(u=>window._trGor(u),G0);
await p.evaluate(()=>A.trIzBasla());await p.waitForTimeout(300);
ok('izleme başladı, sağ altta durum',await p.evaluate(()=>TZ.on===1&&!!document.querySelector('#triz [data-a="trIzDur"]')));
await bekle(()=>/açık değil/.test(TZ.d),30000);
ok('TROYA listesi olmayan ekran: işlem yok',await p.evaluate(()=>/VIP listesi açık değil/.test(TZ.d)&&!(QCK.sy||{}).TK9994),await p.evaluate(()=>TZ.d));
/* 1. sayfa: uçuş başlıktan bulunur, RITA o uçuşa geçer */
const t1=Date.now();await p.evaluate(u=>window._trGor(u),G1);
const s1=await bekle(()=>{const s=(QCK.sy||{}).TK9994;return s&&s.r.size>=10},60000);const sn1=Math.round((Date.now()-t1)/1000);
const r1=await p.evaluate(()=>{const s=QCK.sy.TK9994;return{n:s.r.size,bek:s.bek,cur:D.cur,d:TZ.d,k:[...s.r.values()].map(y=>y.soyad+' '+y.koltuk).join(',')}});
ok('1. sayfa okundu: 10 VIP, toplam 15, uçuş açıldı ('+sn1+' sn)',s1&&r1.n===10&&r1.bek===15&&/^TK9994 /.test(r1.cur||''),JSON.stringify(r1).slice(0,300));
ok('durum: eksik satır gösterilir',/10 \/ 15 VIP · eksik/.test(r1.d),r1.d);
/* aynı ekran (imleç yanıp sönüyor) yeniden okunmaz */
const c0=await p.evaluate(()=>window._trSay);await p.waitForTimeout(5000);const c1=await p.evaluate(()=>window._trSay);
ok('aynı ekran ve yanıp sönen imleç yeniden okunmaz',c1-c0<=1,(c1-c0)+' ek okuma');
/* 2. sayfa (başlıksız): aynı uçuşa eklenir, liste tam */
await p.evaluate(u=>window._trGor(u),G2);
const s2=await bekle(()=>{const s=(QCK.sy||{}).TK9994;return s&&s.r.size>=15},60000);
const r2=await p.evaluate(()=>{const s=QCK.sy.TK9994;return{n:s.r.size,d:TZ.d,g:QCK.gunluk.filter(g=>g.f==='TK9994').map(g=>g.m)[0]||''}});
ok('2. sayfa eklendi: 15 / 15, liste tam',s2&&r2.n===15&&/liste tam/.test(r2.d),JSON.stringify(r2));
ok('günlükte TROYA ekranı',/^TROYA ekranı: 15 \/ 15 VIP · tüm liste alındı/.test(r2.g),r2.g);
/* 1. sayfaya geri dönülür: çoğalma yok */
await p.evaluate(u=>window._trGor(u),G1);await p.waitForTimeout(6000);
ok('1. sayfaya dönünce çoğalma yok',await p.evaluate(()=>QCK.sy.TK9994.r.size===15),await p.evaluate(()=>QCK.sy.TK9994.r.size));
/* uçuş ekranı: Quick Check sekmesinde liste, VIP'ler yerleşti */
const u=await p.evaluate(()=>{window._ut='qc';render();return{qc:(document.querySelector('.qct')||{}).innerText||'',p:ppl().length,btn:!!document.querySelector('[data-a="trIzDur"]')}});
ok('VIP’ler uçuşa işlendi ve Quick Check listesi',u.p>=15&&/DNALP/.test(u.qc),'yolcu '+u.p);
/* kayıt: uçuşa gelen canlı TROYA verisi localStorage'a yazılmaz */
ok('kaydedilen veride TROYA yolcusu yok',await p.evaluate(()=>{save();return !/DNALP|DNBOR|DNKOR/i.test(JSON.stringify(localStorage))}));
/* Karşılama'ya geçilince ekrandaki sayfa (ekran değişmese de) Karşılama listesine işlenir; sonraki sayfa eklenir */
await p.evaluate(()=>{D.KRS={ad:'',l:[]};tab='kars';save();render()});
await bekle(()=>KR().l.length>=10,60000);const k1=await p.evaluate(()=>KR().l.length);
ok('Karşılama’ya geçince açık TROYA sayfası işlendi (10 kişi)',k1===10,k1);
await p.evaluate(u=>window._trGor(u),G2);await bekle(()=>KR().l.length>=15,60000);
const k=await p.evaluate(()=>({n:KR().l.length,a:KR().l.map(x=>x.n+(x.k?' '+x.k:'')).join(', '),d:TZ.d}));
ok('Karşılama: 2. sayfa eklendi, 15 kişi, liste tam',k.n===15&&/Dnpek/i.test(k.a)&&/liste tam/.test(k.d),JSON.stringify(k).slice(0,260));
/* Karşılama menüsünde düğme; Durdur */
await p.evaluate(()=>A.krMenu());await p.waitForTimeout(200);
ok('Karşılama menüsünde TROYA ekranını izle',await p.evaluate(()=>/TROYA ekranını izle/.test(document.querySelector('#sheet').innerText)));
await p.evaluate(()=>closeSheet());await p.click('#triz [data-a="trIzDur"]');await p.waitForTimeout(300);
ok('Durdur: izleme kapandı, durum kutusu kalktı',await p.evaluate(()=>TZ.on===0&&!document.getElementById('triz')));
ok('sayfa hatası yok',!er.length,er.join(' | ').slice(0,300));
await b.close()})();
