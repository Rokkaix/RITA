/* RITA otomatik kontrolü — yerel sunucuda (_site) çalışır, depoya hiçbir şey yazmaz */
const OUT=process.env.OUT||require('os').tmpdir(),BASE=process.env.BASE||'http://localhost:8765';
const{chromium}=require('playwright');(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:1366,height:1000}});const er=[];p.on('pageerror',e=>er.push(e.message));
await p.addInitScript(()=>{try{localStorage.setItem('rita-kur-x','1')}catch(e){}});await p.goto(BASE+'/');await p.waitForTimeout(900);await p.evaluate(()=>enter('admin'));await p.waitForTimeout(800);
const r=await p.evaluate(()=>{const x=people().find(q=>/İçişleri Bakanı/.test(q.t)&&!/Eski|Yardımcı/.test(q.t));return x&&[x.n,x.t]});console.log('rical:',r);
const soy=r[0].split(' ').pop().toLocaleUpperCase('tr').replace(/İ/g,'I').replace(/Ç/g,'C').replace(/Ş/g,'S').replace(/Ğ/g,'G').replace(/Ü/g,'U').replace(/Ö/g,'O');const ab=r[0][0];
const Y1=[{no:1,k:soy+'|'+ab+'|G1',soyad:soy,adBas:ab,koltuk:'1A',ci:false,sinif:'C',not:'!VIP! ICISLERI BAKANI'},{no:2,k:'KAYA|M|G1',soyad:'KAYA',adBas:'M',koltuk:'10C',ci:false,sinif:'Y',not:'!VIP! ICISLERI BAKANI KORUMA'},{no:3,k:soy+'|Z|G2',soyad:soy,adBas:'Z',koltuk:'14A',ci:false,sinif:'Y',not:'!VIP! MISAFIR'},{no:4,k:'DEMIR|H|G3',soyad:'DEMIR',adBas:'H',koltuk:'20F',ci:false,sinif:'Y',not:'!VIP! PROTOKOL GOREVLISI'}];
const msg=(Y,n)=>({tur:'tam',surum:10,demo:1,ucus:{no:'TK9990',tarih:'28NOV'},yolcular:Y,koltuklar:{},beklenen:n});
await p.evaluate(m=>yerimiAl(m),msg(Y1,4));await p.waitForTimeout(1500);
console.log('1. alım pax:',await p.evaluate(()=>ppl().map(q=>q.n+':'+(q.seat||'-')+(q.ek?'(ilave)':'')+' bagli='+(q.bagli||[]).map(b=>b.rol+':'+b.ad).join('/')).join(' | ')));
console.log('olay sayısı:',await p.evaluate(()=>((QCK.olay||{})[D.cur]||[]).length),' öneri:',await p.evaluate(()=>bagOneri(D.cur).map(o=>o.p.n+'~'+o.r.n+'('+o.ned+')').join(';')));
const Y2=[Object.assign({},Y1[0],{ci:true,koltuk:'1B'}),Object.assign({},Y1[1],{koltuk:'12C'}),Y1[2],{no:4,k:'YILMAZ|E|G4',soyad:'YILMAZ',adBas:'E',koltuk:'22A',ci:false,sinif:'Y',not:'!VIP! VALI YARDIMCISI'}];
await p.evaluate(m=>yerimiAl(m),msg(Y2,4));await p.waitForTimeout(1500);
console.log('olaylar:',await p.evaluate(()=>((QCK.olay||{})[D.cur]||[]).map(e=>e.tip+' '+e.ad+' '+e.det+(e.gor?' (görüldü)':'')).join(' | ')));
await p.evaluate(()=>{tab='ucus';render()});await p.waitForTimeout(400);
await p.screenshot({path:OUT+'/fark1.png',fullPage:false});
await p.evaluate(()=>{window._ut='qc';render()});await p.waitForTimeout(200);const el=await p.$('.panel.olay');if(el)await el.screenshot({path:OUT+'/fark_olay.png'});const g=await p.$('.panel.rgp');if(g)await g.screenshot({path:OUT+'/fark_grp.png'});
console.log('liste rozetleri:',await p.evaluate(()=>[...document.querySelectorAll('#pax .li.pr')].map(e=>e.querySelector('.nm').textContent+'['+[...e.querySelectorAll('.rz')].map(z=>z.textContent).join(',')+']').join(' ')));
// onayla: Eşi
await p.click('[data-a="bagOnay"][data-t="es"]');await p.waitForTimeout(800);
console.log('onay sonrası:',await p.evaluate(()=>ppl().map(q=>q.n+':'+(q.seat||'-')+' pax'+q.pax+(q.ek?'(ilave)':'')+' comp='+(q.comp||[]).join(',')+' bagli='+(q.bagli||[]).map(b=>b.rol+':'+b.ad+(b.on?'*':'')).join('/')).join(' | ')));
console.log('öneri kaldı mı:',await p.evaluate(()=>bagOneri(D.cur).length));
await p.click('[data-a="olayGor"][data-k="hep"]');await p.waitForTimeout(300);console.log('görülmemiş:',await p.evaluate(()=>((QCK.olay||{})[D.cur]||[]).filter(e=>!e.gor).length));
// ayır
await p.click('[data-a="bagAyir"]');await p.waitForTimeout(800);console.log('ayır sonrası:',await p.evaluate(()=>ppl().map(q=>q.n+' pax'+q.pax+(q.ek?'(ilave)':'')).join(' | ')),'öneri:',await p.evaluate(()=>bagOneri(D.cur).length));
await p.click('#toast-b');await p.waitForTimeout(800);console.log('geri al sonrası:',await p.evaluate(()=>ppl().map(q=>q.n+' pax'+q.pax+(q.ek?'(ilave)':'')).join(' | ')));
console.log('err',er);await b.close()})();
