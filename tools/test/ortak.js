/* RITA otomatik kontrolü — ortak bilgisayar: yalnız resmî adreste çalışır, her cihaz varsayılan ortak ("Bu cihaz bana ait" işaretlenmezse),
   oturum anahtarı yalnız bellekte (hiçbir depoya, diske yazılmaz; sekme kopyası, kapatıp geri açma ve yenileme şifre ister), veriler şifreli, giriş yokken veri okunmaz,
   girişsiz sekmeye gelen yer imi verisi yalnız giriş yapılmış sekmeye iletilir, hatalı giriş bekletmesi, kilitte tüm sekmeler,
   simülasyon ve RITA Canlı kapanır, komut defteri şifreli veride, "bana ait" yapılınca veri geri gelir.
   Deneme şifresi yalnız bu testte (D.cred), uydurma adlar. Depoya yazmaz. */
const BASE=process.env.BASE||'http://localhost:8765';
const{chromium}=require('playwright');(async()=>{const b=await chromium.launch();const ok=(a,v,x)=>console.log((v?'OK ':'HATA ')+a+(x!=null?' · '+x:''));
const ctx=await b.newContext({viewport:{width:1280,height:860}});const er=[];
await ctx.route(/https:\/\/kopya-adres\.test\/.*/,async r=>{const u=new URL(r.request().url());try{const res=await r.fetch({url:BASE+u.pathname.replace(/^\/RITA/,'')+u.search});await r.fulfill({response:res})}catch(e){await r.fulfill({status:404,body:''})}});
const sayfa=async(u,ad)=>{const p=await ctx.newPage();p.on('pageerror',e=>er.push((ad||'')+e.message));p.on('dialog',d=>d.accept());await p.goto(u);await p.waitForTimeout(1000);return p};
const yeni=()=>sayfa(BASE+'/');
const SIF='Deneme-Sifre-81';
const gir=async(p,s,ort)=>{await p.fill('#lg-u','yakup.kayabas');await p.fill('#lg-p',s);if(ort)await p.uncheck('#lg-bana');await p.click('#lgform button[type=submit]');await p.waitForTimeout(1800)};
const ls=p=>p.evaluate(()=>JSON.stringify(Object.assign({},localStorage)));
const ss=p=>p.evaluate(()=>JSON.stringify(Object.assign({},sessionStorage)));
/* başka adreste açılmaz */
const K=await sayfa('https://kopya-adres.test/RITA/','KOPYA: ');
ok('RITA başka adreste açılmaz',await K.evaluate(()=>!document.getElementById('login')&&!document.getElementById('app')&&(!document.body||document.body.innerText.trim()==='')&&document.querySelectorAll('input,button').length===0));
await K.close();er.length=0;
let A=await yeni();
await A.evaluate(async s=>{D.cred=await sha('ubay|'+ADMIN_USER+'|'+s);D.KRS={ad:'',l:[{n:'Gizliad Yolcuoglu',k:'3A',i:'x1'}]};D.PER=[{id:'p1',ad:'Gizliper Sonad'}];localStorage.setItem('rita-gh','ghp_DENEMEANAHTAR');save()},SIF);
await A.reload();await A.waitForTimeout(1200);
ok('giriş ekranında "Bu cihaz bana ait" (deneme sunucusunda işaretli)',await A.evaluate(()=>!$('login').hidden&&!!$('lg-bana')&&$('lg-bana').checked&&$('lg-p').type==='password'));
await A.uncheck('#lg-bana');
const f0=await A.evaluate(()=>({t:$('lg-p').type,gz:$('lg-p').classList.contains('gz'),ac:$('lg-p').getAttribute('autocomplete'),fa:$('lgform').getAttribute('autocomplete'),ua:$('lg-u').getAttribute('autocomplete')}));
ok('ortak cihazda şifre alanı tarayıcıya kaydedilmez (maskeli düz alan, otomatik doldurma kapalı)',f0.t==='text'&&f0.gz&&f0.ac==='off'&&f0.fa==='off'&&f0.ua==='off',JSON.stringify(f0));
await A.check('#lg-bana');
await gir(A,SIF,1);
await A.waitForTimeout(800);
const a1=await A.evaluate(()=>({r:role,o:localStorage.getItem('rita-ortak'),sf:(JSON.parse(localStorage.getItem(KEY)||'{}')||{})._sf,vk:!!VK&&VK.extractable===false,gh:ghTok(),kr:KR().l.map(x=>x.n).join(','),u:$('lg-u').value}));
ok('giriş (ortak): veriler şifreli, anahtar bellekte, kullanıcı adı alanı temizlendi',a1.r==='admin'&&a1.o==='1'&&a1.sf===1&&a1.vk&&a1.gh==='ghp_DENEMEANAHTAR'&&/Gizliad/.test(a1.kr)&&a1.u==='',JSON.stringify(a1));
const s1=await ss(A);
ok('sekme deposunda anahtar yok (oturum anahtarı yalnız bellekte, eşitleme girişte açılmaz)',!/rita-vk|rita-kes/.test(s1)&&await A.evaluate(()=>!localStorage.getItem('rita-kes')&&!KESM),s1.slice(0,160));
let L=await ls(A);ok('kalıcı kayıtta ad ve anahtar yok',!/Gizliad|Gizliper|ghp_DENEME|rita-oturum"/.test(L)&&!/"rita-gh"|"rita-tani"/.test(L),L.slice(0,200));
await A.evaluate(()=>{KR().l.push({n:'Ikinciad Gizlisoy',k:'4B',i:'x2'});save()});await A.waitForTimeout(600);L=await ls(A);
ok('yeni kayıt da şifreli',!/Ikinciad/.test(L)&&/_sf/.test(L));
/* ortakta yenileme de şifre ister; sekme deposunda hiçbir şey kalmaz */
await A.reload();await A.waitForTimeout(2500);
ok('ortakta yenileme şifre ister, sekme deposu boş',await A.evaluate(()=>role===null&&!$('login').hidden&&!JSON.stringify(D).includes('Gizliad')&&!/rita-/.test(JSON.stringify(Object.assign({},sessionStorage)))),await ss(A));
await gir(A,SIF);
const sw=await A.evaluate(async()=>navigator.serviceWorker?(await navigator.serviceWorker.getRegistrations()).length:0);
ok('ortak cihazda servis çalışanı ve önbellek yok',sw===0&&await A.evaluate(async()=>!window.caches||(await caches.keys()).length===0),sw);
/* sekme kopyası (window.open, oturum deposu kopyalanır): giriş ister */
const [P2]=await Promise.all([ctx.waitForEvent('page'),A.evaluate(()=>{window.open(location.href,'_blank')})]);P2.on('pageerror',e=>er.push('KOPYA2: '+e.message));await P2.waitForTimeout(2500);
ok('kopyalanan sekme giriş ister',await P2.evaluate(()=>role===null&&!$('login').hidden&&!JSON.stringify(D).includes('Gizliad')));await P2.close();
/* sekmeden ayrılırken (pagehide) hiçbir anahtar yazılmaz */
const A2=await yeni();await gir(A2,SIF);
await A2.evaluate(()=>window.dispatchEvent(new PageTransitionEvent('pagehide',{persisted:false})));
ok('sekmeden ayrılırken anahtar yazılmaz',await A2.evaluate(()=>role==='admin'&&!/rita-vk|rita-kes|rita-oturum/.test(JSON.stringify(Object.assign({},sessionStorage)))),await ss(A2));await A2.close();
/* başka sekme: giriş yok, bellekte veri yok; yer imi verisi yalnız giriş yapılmış sekmeye iletilir */
const B=await yeni();await B.waitForTimeout(1500);
const b1=await B.evaluate(()=>({r:role,lg:!$('login').hidden,d:JSON.stringify(D).includes('Gizliad'),c:!$('lg-bana').checked,t:$('lg-p').type}));
ok('başka sekmede giriş istenir, veri bellekte yok, şifre alanı korumalı',b1.r===null&&b1.lg&&!b1.d&&b1.c&&b1.t==='text',JSON.stringify(b1));
await B.evaluate(()=>window.postMessage({kaynak:'yerimi',tur:'tam',demo:1,surum:3,ucus:{no:'TK9990',tarih:'10DEC'},yolcular:[{no:1,soyad:'SAHTEAD',adBas:'X',koltuk:'1A',ci:false,sinif:'C',not:'!VIP!',k:'SAHTEAD|X|'}],beklenen:1,zaman:Date.now()},location.origin));await B.waitForTimeout(1500);
ok('girişsiz sekme yer imi verisini işlemez, giriş yapılmış sekmeye iletir',await B.evaluate(()=>!(QCK.sy||{}).TK9990&&/iletildi/i.test($('lgerr').textContent))&&await A.evaluate(()=>!!(QCK.sy||{}).TK9990),await B.evaluate(()=>$('lgerr').textContent));
const pn=await B.evaluate(()=>new Promise(r=>{const bc=new BroadcastChannel('rita-qc');let n=0;bc.onmessage=e=>{if(e.data&&e.data.kaynak==='rita')n++};bc.postMessage({tur:'ping'});setTimeout(()=>{bc.close();r(n)},900)}));
ok('giriş yokken RITA kanala cevap vermez (yalnız giriş yapılmış sekme)',pn===1,pn+' cevap');
/* hatalı giriş bekletmesi */
for(let i=0;i<5;i++)await gir(B,'yanlis'+i);
await gir(B,SIF);const b2=await B.evaluate(()=>({r:role,e:$('lgerr').textContent}));
ok('5 hatalı denemeden sonra doğru şifre de bekletilir',b2.r===null&&/Çok fazla hatalı deneme/.test(b2.e),b2.e);
await B.evaluate(()=>localStorage.removeItem('rita-gy'));await gir(B,SIF);
ok('bekleme bitince doğru şifreyle şifreli veri açılır',await B.evaluate(()=>role==='admin'&&KR().l.length===2&&!localStorage.getItem('rita-gy')));
/* simülasyon: giriş varken açılır; komut defteri RITA'nın şifreli verisinde (eski tarayıcı kaydı taşınıp silinir) */
await B.evaluate(()=>localStorage.setItem('rita-sim-ogren',JSON.stringify({'G1*':{k:'G1*',n:2,t:Date.now()}})));
const S=await sayfa(BASE+'/simulasyon/','SIM: ');await S.waitForTimeout(800);
ok('simülasyon giriş varken açılır',await S.evaluate(()=>$('kapi').hidden&&!$('kmt').disabled));
await B.evaluate(()=>trKomutKaydet('@c/12a*1a','SELECTED PAX'));await S.waitForTimeout(800);
const og=await S.evaluate(()=>Object.keys(CT.og||{}).join(','));
ok('komut defteri RITA’dan gelir, eski tarayıcı kaydı RITA’ya taşınıp silindi',/(^|,)G1\*(,|$)/.test(og)&&/@C\/12A\*1A/i.test(og)&&await S.evaluate(()=>!localStorage.getItem('rita-sim-ogren'))&&await B.evaluate(()=>D.TKD['G1*']&&D.TKD['G1*'].n===2),og);
L=await ls(B);ok('komut defteri kalıcı kayıtta düz yazı değil',!/G1\*|12A\*1A/i.test(L));
await B.evaluate(()=>RBC.postMessage({kaynak:'rita',tur:'troya-ekran',metin:'TK9994/05DEC NAV SELECTED PAX\n\nGIZLIEKRAN AHMET MR',maske:'',baslik:'SELECTED PAX',no:'TK9994',zaman:Date.now()}));await S.waitForTimeout(400);
const se=await S.evaluate(()=>CT.e.length);
const C0=await sayfa(BASE+'/canli/','CANLI: ');await C0.waitForTimeout(800);
ok('RITA Canlı giriş varken açılır',await C0.evaluate(()=>document.getElementById('kapi').hidden));
/* kilit: süre doldu → çıkış; aynı cihazdaki diğer RITA sekmeleri, simülasyon ve RITA Canlı da kapanır */
await B.evaluate(()=>{_sonHar-=3*3600000;document.dispatchEvent(new Event('visibilitychange'))});await B.waitForTimeout(3000);
const b3=await B.evaluate(()=>({r:role,lg:!$('login').hidden,d:JSON.stringify(D).includes('Gizliad')}));
ok('hareketsizlikte kilit: giriş ekranı, bellek silindi',b3.r===null&&b3.lg&&!b3.d,JSON.stringify(b3));
ok('kilit diğer RITA sekmesini de kapatır',await A.evaluate(()=>role===null&&!$('login').hidden&&!JSON.stringify(D).includes('Gizliad')));
ok('kilitlenince simülasyon kapanır, canlı ekran ve komut defteri silinir',se===1&&await S.evaluate(()=>!$('kapi').hidden&&$('kmt').disabled&&CT.e.length===0&&!Object.keys(CT.og).length),se);
ok('kilitlenince RITA Canlı kapanır',await C0.evaluate(()=>!document.getElementById('kapi').hidden));
/* şifre değişince yeni şifreyle açılır, eskisiyle açılmaz */
await gir(A,SIF);
await A.evaluate(async()=>{document.body.insertAdjacentHTML('beforeend','<input id="np" value="Yeni-Sifre-92"><input id="lk" value="10">');await A.secSave();document.getElementById('np').remove();document.getElementById('lk').remove()});await A.waitForTimeout(800);
await A.evaluate(()=>logout());await A.waitForTimeout(2500);
await gir(A,SIF);const e1=await A.evaluate(()=>role);await A.evaluate(()=>localStorage.removeItem('rita-gy'));await gir(A,'Yeni-Sifre-92');
ok('şifre değişince eski şifre açmaz, yenisi açar',e1===null&&await A.evaluate(()=>role==='admin'&&KR().l.length===2),e1);
/* Ayarlar: "Bana ait" → veri düz kayda döner, oturum hatırlanır */
await A.evaluate(()=>A.ortakKapatA());await A.waitForTimeout(600);
L=await ls(A);
ok('"Bana ait": veri ve anahtar bu cihazda düz, işaret 0',/Gizliad/.test(L)&&/ghp_DENEMEANAHTAR/.test(L)&&/"rita-ortak":"0"/.test(L)&&!/"_sf"/.test(L));
const C=await yeni();await C.waitForTimeout(1500);
ok('bana ait cihazda oturum hatırlanır (yeni sekme)',await C.evaluate(()=>role==='admin'&&KR().l.length===2));
{const fs=require('fs'),os=require('os'),path=require('path'),dir=fs.mkdtempSync(path.join(os.tmpdir(),'rita-profil-'));
 const pc=await chromium.launchPersistentContext(dir,{viewport:{width:1100,height:800}});const P=pc.pages()[0]||await pc.newPage();P.on('pageerror',e=>er.push('PROFIL: '+e.message));
 await P.goto(BASE+'/');await P.waitForTimeout(1000);await P.evaluate(async s=>{D.cred=await sha('ubay|'+ADMIN_USER+'|'+s);D.KRS={ad:'',l:[{n:'Profilad Gizli',k:'2A',i:'p1'}]};save()},SIF);await P.reload();await P.waitForTimeout(1000);
 await gir(P,SIF,1);await P.waitForTimeout(800);
 /* anahtarın ham hâli testte ayrıca türetilir (uygulamadaki anahtar dışa aktarılamaz) */
 const raw=await P.evaluate(async s=>{const te=new TextEncoder(),b=await crypto.subtle.importKey('raw',te.encode('ubay|'+ADMIN_USER+'|'+s),'PBKDF2',false,['deriveKey']);const k=await crypto.subtle.deriveKey({name:'PBKDF2',salt:te.encode('rita-yerel|'+SFB.s),iterations:200000,hash:'SHA-256'},b,{name:'AES-GCM',length:256},true,['encrypt']);return sfB64(await crypto.subtle.exportKey('raw',k))},SIF);
 const giris=await P.evaluate(()=>role==='admin'&&!!(JSON.parse(localStorage.getItem(KEY)||'{}')||{})._sf);
 await P.close();await pc.close();
 const tum=d=>fs.readdirSync(d,{withFileTypes:true}).flatMap(e=>e.isDirectory()?tum(path.join(d,e.name)):[path.join(d,e.name)]);
 const ara=[Buffer.from(raw,'utf8'),Buffer.from(raw,'utf16le')],bul=tum(dir).filter(f=>{try{const x=fs.readFileSync(f);return ara.some(a=>x.includes(a))}catch(e){return false}});
 const ad=tum(dir).filter(f=>{try{const x=fs.readFileSync(f);return x.includes(Buffer.from('Profilad','utf8'))||x.includes(Buffer.from('Profilad','utf16le'))}catch(e){return false}});
 ok('gerçek profil: Çıkış yapmadan sekme kapatılınca anahtar ve ad diskte yok',giris&&raw.length===44&&!bul.length&&!ad.length,(bul.concat(ad).map(f=>path.relative(dir,f)).join(', '))||'temiz');
 fs.rmSync(dir,{recursive:true,force:true})}
ok('sayfa hatası yok',!er.length,er.join(' | ').slice(0,300));
await b.close()})();
