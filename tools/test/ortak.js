/* RITA otomatik kontrolü — ortak bilgisayar: oturum yalnız sekmede, veriler şifreli, giriş yokken veri okunmaz/alınmaz,
   hatalı giriş bekletmesi, kısa kilit, çıkışta simülasyondaki canlı veri silinir, mod kapatılınca veri geri gelir.
   Deneme şifresi yalnız bu testte (D.cred), uydurma adlar. Depoya yazmaz. */
const BASE=process.env.BASE||'http://localhost:8765';
const{chromium}=require('playwright');(async()=>{const b=await chromium.launch();const ok=(a,v,x)=>console.log((v?'OK ':'HATA ')+a+(x!=null?' · '+x:''));
const ctx=await b.newContext({viewport:{width:1280,height:860}});const er=[];
const yeni=async()=>{const p=await ctx.newPage();p.on('pageerror',e=>er.push(e.message));p.on('dialog',d=>d.accept());await p.goto(BASE+'/');await p.waitForTimeout(1000);return p};
const SIF='Deneme-Sifre-81';
const gir=async(p,s,ort)=>{await p.fill('#lg-u','yakup.kayabas');await p.fill('#lg-p',s);if(ort)await p.check('#lg-ortak');await p.click('#lgform button[type=submit]');await p.waitForTimeout(1800)};
const ls=p=>p.evaluate(()=>JSON.stringify(Object.assign({},localStorage)));
let A=await yeni();
await A.evaluate(async s=>{D.cred=await sha('ubay|'+ADMIN_USER+'|'+s);D.KRS={ad:'',l:[{n:'Gizliad Yolcuoglu',k:'3A',i:'x1'}]};D.PER=[{id:'p1',ad:'Gizliper Sonad'}];localStorage.setItem('rita-gh','ghp_DENEMEANAHTAR');save()},SIF);
await A.reload();await A.waitForTimeout(1200);
ok('giriş ekranında Ortak bilgisayar seçeneği',await A.evaluate(()=>!$('login').hidden&&!!$('lg-ortak')&&!$('lg-ortak').checked));
await gir(A,SIF,1);
const a1=await A.evaluate(()=>({r:role,o:localStorage.getItem('rita-ortak'),sf:(JSON.parse(localStorage.getItem(KEY)||'{}')||{})._sf,vk:!!sessionStorage.getItem('rita-vk'),gh:ghTok(),kr:KR().l.map(x=>x.n).join(','),kes:!!sessionStorage.getItem('rita-kes')&&!localStorage.getItem('rita-kes')}));
ok('giriş + ortak mod: veriler şifreli, oturum anahtarı sekmede',a1.r==='admin'&&a1.o==='1'&&a1.sf===1&&a1.vk&&a1.gh==='ghp_DENEMEANAHTAR'&&/Gizliad/.test(a1.kr),JSON.stringify(a1));
ok('eşitleme anahtarı yalnız sekmede',a1.kes||await A.evaluate(()=>!!sessionStorage.getItem('rita-kes')&&!localStorage.getItem('rita-kes')),JSON.stringify(await A.evaluate(()=>[!!sessionStorage.getItem('rita-kes'),!!localStorage.getItem('rita-kes')])));
let L=await ls(A);ok('kalıcı kayıtta ad ve anahtar yok',!/Gizliad|Gizliper|ghp_DENEME|rita-oturum"/.test(L)&&!/"rita-gh"|"rita-tani"/.test(L),L.slice(0,200));
/* yeni veri de şifreli yazılır */
await A.evaluate(()=>{KR().l.push({n:'Ikinciad Gizlisoy',k:'4B',i:'x2'});save()});await A.waitForTimeout(600);L=await ls(A);
ok('yeni kayıt da şifreli',!/Ikinciad/.test(L)&&/_sf/.test(L));
/* aynı sekme yenilenince giriş sormaz */
await A.reload();await A.waitForTimeout(2500);
ok('aynı sekme yenilenince oturum sürer, veri açılır',await A.evaluate(()=>role==='admin'&&KR().l.length===2));
/* başka sekme: giriş yok, bellekte veri yok, yer imi verisi alınmaz */
const B=await yeni();await B.waitForTimeout(2500);
const b1=await B.evaluate(()=>({r:role,lg:!$('login').hidden,d:JSON.stringify(D).includes('Gizliad'),c:$('lg-ortak').checked&&$('lg-ortak').disabled}));
ok('başka sekmede giriş istenir, veri bellekte yok',b1.r===null&&b1.lg&&!b1.d&&b1.c,JSON.stringify(b1));
await B.evaluate(()=>window.postMessage({kaynak:'yerimi',tur:'tam',demo:1,surum:3,ucus:{no:'TK9990'},yolcular:[{no:1,soyad:'SAHTEAD',adBas:'X',koltuk:'1A',not:'!VIP!',k:'SAHTEAD|X|'}],beklenen:1,zaman:Date.now()},location.origin));await B.waitForTimeout(800);
ok('giriş yokken yer imi verisi alınmaz',await B.evaluate(()=>!(QCK.sy||{}).TK9990&&/giriş yapıp/i.test($('lgerr').textContent)),await B.evaluate(()=>$('lgerr').textContent));
const pn=await B.evaluate(()=>new Promise(r=>{const bc=new BroadcastChannel('rita-qc');let n=0;bc.onmessage=e=>{if(e.data&&e.data.kaynak==='rita')n++};bc.postMessage({tur:'ping'});setTimeout(()=>{bc.close();r(n)},900)}));
ok('giriş yokken RITA simülasyona cevap vermez (yalnız giriş yapılmış sekme)',pn===1,pn+' cevap');
/* hatalı giriş bekletmesi */
for(let i=0;i<5;i++)await gir(B,'yanlis'+i);
await gir(B,SIF);const b2=await B.evaluate(()=>({r:role,e:$('lgerr').textContent}));
ok('5 hatalı denemeden sonra doğru şifre de bekletilir',b2.r===null&&/Çok fazla hatalı deneme/.test(b2.e),b2.e);
await B.evaluate(()=>localStorage.removeItem('rita-gy'));await gir(B,SIF);
ok('bekleme bitince doğru şifreyle şifreli veri açılır',await B.evaluate(()=>role==='admin'&&KR().l.length===2&&!localStorage.getItem('rita-gy')));
/* simülasyon: canlı veri RITA kilitlenince silinir */
const S=await ctx.newPage();S.on('pageerror',e=>er.push('SIM: '+e.message));await S.goto(BASE+'/simulasyon/');await S.waitForTimeout(1500);
await B.evaluate(()=>RBC.postMessage({kaynak:'rita',tur:'troya-ekran',metin:'TK9994/05DEC NAV SELECTED PAX\n\nGIZLIEKRAN AHMET MR',maske:'',baslik:'SELECTED PAX',no:'TK9994',zaman:Date.now()}));await S.waitForTimeout(400);
const s1=await S.evaluate(()=>CT.e.length);
/* kilit: süre doldu (hareketsizlik) → çıkış, sayfa yenilenir */
await B.evaluate(()=>{_sonHar-=3*3600000;document.dispatchEvent(new Event('visibilitychange'))});await B.waitForTimeout(2500);
const b3=await B.evaluate(()=>({r:role,lg:!$('login').hidden,vk:!!sessionStorage.getItem('rita-vk'),d:JSON.stringify(D).includes('Gizliad')}));
ok('hareketsizlikte kilit: giriş ekranı, anahtar ve bellek silindi',b3.r===null&&b3.lg&&!b3.vk&&!b3.d,JSON.stringify(b3));
ok('kilitlenince simülasyondaki canlı TROYA ekranı silindi',s1===1&&await S.evaluate(()=>CT.e.length===0),s1);
/* Çıkış düğmesi de aynı */
await A.evaluate(()=>logout());await A.waitForTimeout(2500);
ok('Çıkış: giriş ekranı, oturum anahtarı silindi',await A.evaluate(()=>role===null&&!sessionStorage.getItem('rita-vk')&&!sessionStorage.getItem('rita-oturum')));
/* şifre değişince yeni şifreyle açılır, eskisiyle açılmaz */
await gir(A,SIF);
await A.evaluate(async()=>{document.body.insertAdjacentHTML('beforeend','<input id="np" value="Yeni-Sifre-92"><input id="lk" value="10">');await A.secSave();document.getElementById('np').remove();document.getElementById('lk').remove()});await A.waitForTimeout(800);
await A.evaluate(()=>logout());await A.waitForTimeout(2500);
await gir(A,SIF);const e1=await A.evaluate(()=>role);await A.evaluate(()=>localStorage.removeItem('rita-gy'));await gir(A,'Yeni-Sifre-92');
ok('şifre değişince eski şifre açmaz, yenisi açar',e1===null&&await A.evaluate(()=>role==='admin'&&KR().l.length===2),e1);
/* Ayarlar: ortak mod kapatılınca veri düz kayda döner, oturum yine hatırlanır */
await A.evaluate(()=>A.ortakKapatA());await A.waitForTimeout(600);
L=await ls(A);
ok('ortak mod kapatıldı: veri ve anahtar bu cihazda düz',/Gizliad/.test(L)&&/ghp_DENEMEANAHTAR/.test(L)&&!/"rita-ortak"/.test(L)&&!/"_sf"/.test(L));
const C=await yeni();await C.waitForTimeout(1500);
ok('mod kapalıyken oturum hatırlanır (yeni sekme)',await C.evaluate(()=>role==='admin'&&KR().l.length===2));
ok('sayfa hatası yok',!er.length,er.join(' | ').slice(0,300));
await b.close()})();
