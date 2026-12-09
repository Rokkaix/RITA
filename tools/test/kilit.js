/* RITA otomatik kontrolü — yerel sunucuda (_site) çalışır, depoya hiçbir şey yazmaz */
const OUT=process.env.OUT||require('os').tmpdir(),BASE=process.env.BASE||'http://localhost:8765';
const{chromium}=require('playwright');(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:1366,height:1000}});const er=[];p.on('pageerror',e=>er.push(e.message));p.on('dialog',d=>d.accept());
await p.addInitScript(()=>{try{localStorage.setItem('rita-kur-x','1')}catch(e){}});await p.goto(BASE+'/');await p.waitForTimeout(900);await p.evaluate(()=>enter('admin'));await p.waitForTimeout(800);
const Y1=[{no:1,k:'CIFTCI|M|G1',soyad:'CIFTCI',adBas:'M',koltuk:'14A',ci:false,sinif:'Y',not:'!VIP! ICISLERI BAKANI'},{no:2,k:'KAYA|M|G1',soyad:'KAYA',adBas:'M',koltuk:'10C',ci:false,sinif:'Y',not:'!VIP! ICISLERI BAKANI KORUMA'},{no:3,k:'DEMIR|H|G3',soyad:'DEMIR',adBas:'H',koltuk:'20F',ci:false,sinif:'Y',not:'!VIP! PROTOKOL GOREVLISI'}];
const msg=(Y,n)=>({tur:'tam',surum:10,demo:1,ucus:{no:'TK9990',tarih:'28NOV'},yolcular:Y,koltuklar:{},beklenen:n});
const yer=()=>p.evaluate(()=>ppl().map(q=>q.n+':'+(q.seat||'-')+(q.pax>1?' pax'+q.pax:'')+(q.mai?' mai'+q.mai:'')).join(' | '));
await p.evaluate(m=>yerimiAl(m),msg(Y1,3));await p.waitForTimeout(1500);await p.evaluate(()=>{tab='ucus';render()});
console.log('1) ilk:',await yer());
await p.evaluate(()=>A.planKilit());await p.waitForTimeout(300);console.log('kilit:',await p.evaluate(()=>!!D.KLT[D.cur]),await p.isVisible('.tag.kl'));
// yeni, üst düzey olmayan bir rical ve koltuk değişikliği
const Y2=[Y1[0],Object.assign({},Y1[1],{koltuk:'12C'}),Y1[2],{no:4,k:'YILMAZ|E|G4',soyad:'YILMAZ',adBas:'E',koltuk:'22A',ci:false,sinif:'Y',not:'!VIP! MISAFIR'}];
await p.evaluate(m=>yerimiAl(m),msg(Y2,4));await p.waitForTimeout(1500);
console.log('2) kilitliyken güncelleme:',await yer());
// son dakika: eşi + çocuğu
await p.evaluate(()=>{tab='ucus';render()});await p.evaluate(()=>A.sdAc());await p.fill('#el-ad','Ayşe Çiftçi');await p.click('[data-a="sdTur"][data-k="es"]');await p.click('[data-a="sdKaydet"]');await p.waitForTimeout(300);
await p.evaluate(()=>A.sdAc());await p.fill('#el-ad','Kerem Çiftçi');await p.click('[data-a="sdTur"][data-k="cocuk"]');await p.click('[data-a="sdKaydet"]');await p.waitForTimeout(300);
console.log('3) elle sonrası:',await yer());
console.log('   satırlar:',await p.evaluate(()=>[...document.querySelectorAll('#pax .li.pr')].map(e=>e.querySelector('.nm').textContent+'['+[...e.querySelectorAll('.tag.el,.rz')].map(z=>z.textContent).join(',')+'] '+((e.querySelector('.comp')||{}).textContent||'')).join(' || ')));
// canlı güncelleme sonrası elle eklenenler duruyor mu
const Y3=Y2.map(y=>Object.assign({},y));Y3[2]=Object.assign({},Y3[2],{koltuk:'21F'});await p.evaluate(m=>yerimiAl(m),msg(Y3,4));await p.waitForTimeout(1500);
console.log('4) yeni canlı veri sonrası:',await yer());
await p.evaluate(()=>{tab='ucus';render()});await p.waitForTimeout(200);const sec=await p.$('#pax');if(sec)await (await sec.evaluateHandle(e=>e.closest('section'))).asElement().screenshot({path:OUT+'/f34_rical.png'});
// kilidi aç
await p.evaluate(()=>A.planKilit());await p.waitForTimeout(300);console.log('5) kilit açık:',await yer());
// elle sil
await p.click('[data-a="sdSil"] >> nth=0');await p.waitForTimeout(200);console.log('6) eşi silindi:',await yer());await p.click('#toast-b');await p.waitForTimeout(200);console.log('   geri:',await yer());
// karşılama
const krUc=async()=>{await p.click('[data-a="krMenu"]');await p.waitForTimeout(150);const f=await p.evaluate(()=>D.cur);await p.click('#sheet [data-a="krVip"][data-k="'+f+'"]');await p.waitForTimeout(300)};
await p.evaluate(()=>{tab='kars';render()});await p.waitForTimeout(300);await krUc();
console.log('7) karşılama:',await p.evaluate(()=>D.KRS.l.map(x=>x.n+' ('+x.e+')').join(' | ')),'ad:',await p.evaluate(()=>D.KRS.ad));
await krUc();console.log('   ikinci basış sayı:',await p.evaluate(()=>D.KRS.l.length));
await p.screenshot({path:OUT+'/f34_kars.png'});
// kayıt sızıntı kontrolü
const ls=await p.evaluate(()=>localStorage.getItem('priora'));const m=ls.match(/.{50}(kaya m|g1|yilmaz e|demir h).{30}/gi)||[];console.log('8) localStorage QC adı sayısı:',m.length,m.join(' || '),'EK kaydı:',/Ayşe Çiftçi/.test(ls));
console.log('err',er);await b.close()})();
