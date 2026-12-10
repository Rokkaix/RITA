/* RITA otomatik kontrolü — dış bağlantı: şifreyle giriş yapılmadan RITA, simülasyon, RITA Canlı ve Soren giriş sayfası başka adrese
   hiçbir istek göndermez (yazı tipi, fotoğraf, uçuş sunucusu, GitHub dahil); girişten sonra da program hatası ve eklenti tanısı
   kendiliğinden dışarı gönderilmez. Dış istekler yakalanır, gerçek ağa çıkmaz. Deneme şifresi yalnız bu testte. Depoya yazmaz. */
const BASE=process.env.BASE||'http://localhost:8765';
const{chromium}=require('playwright');(async()=>{const b=await chromium.launch();const ok=(a,v,x)=>console.log((v?'OK ':'HATA ')+a+(x!=null?' · '+x:''));
const ctx=await b.newContext({viewport:{width:1280,height:860}});const DIS=[];const er=[];
const yerel=new URL(BASE).origin;
await ctx.route(u=>!/^(data|blob):/.test(String(u))&&new URL(String(u)).origin!==yerel,async r=>{DIS.push(r.request().method()+' '+r.request().url().slice(0,90));await r.fulfill({status:204,body:''})});
const sayfa=async(u)=>{const p=await ctx.newPage();p.on('pageerror',e=>er.push(e.message));p.on('dialog',d=>d.accept());await p.goto(u);await p.waitForTimeout(1500);return p};
const SIF='Deneme-Sifre-81';
let A=await sayfa(BASE+'/');
await A.evaluate(async s=>{D.cred=await sha('ubay|'+ADMIN_USER+'|'+s);localStorage.setItem('rita-gh','ghp_DENEMEANAHTAR');save()},SIF);
await A.reload();await A.waitForTimeout(1500);
const S=await sayfa(BASE+'/simulasyon/');const C=await sayfa(BASE+'/canli/');const Z=await sayfa(BASE+'/saha/');
await A.waitForTimeout(5000);
ok('girişten önce dışarıya hiçbir istek yok (RITA, simülasyon, RITA Canlı, Soren)',DIS.length===0,DIS.slice(0,4).join(' | '));
const r0=await A.evaluate(()=>fetch('https://ornek-dis.test/x').then(()=>'gitti',e=>String(e.message)));
ok('girişten önce dış istek engellenir',/Giriş yapılmadan/.test(r0),r0);
const r1=await A.evaluate(()=>fetch('data/rita-veri.json').then(r=>r.ok?'ok':'yok',()=>'hata'));
ok('kendi sitesindeki veri okunur',r1==='ok',r1);
await S.evaluate(()=>{try{canliSorgu('TK2122')}catch(e){}});await S.waitForTimeout(1500);
ok('simülasyonda RITA girişi yokken uçuş sunucusuna gidilmez',!DIS.some(x=>/workers\.dev/.test(x)),DIS.join(' | '));
ok('Google yazı tipi yüklenmez',await A.evaluate(()=>!document.querySelector('link[href*="fonts.googleapis"]')));
ok('girişten önce fotoğraf adresi verilmez',await A.evaluate(()=>{return people().every(p=>fotoOf(p.n,p.t)===null)}));
/* giriş */
await A.fill('#lg-u','yakup.kayabas');await A.fill('#lg-p',SIF);await A.click('#lgform button[type=submit]');await A.waitForTimeout(2500);
ok('şifreyle giriş yapıldı',await A.evaluate(()=>role==='admin'));
const r2=await A.evaluate(()=>fetch('https://ornek-dis.test/x').then(()=>'gitti',e=>String(e.message)));
ok('girişten sonra dış bağlantı açılabilir',r2==='gitti',r2);
DIS.length=0;
await A.evaluate(()=>{hataEkle('deneme hatası');canliTani({bilgi:{uyari:'vip-satir yok',surum:'1'},ucus:{no:'TK9990'}})});
await A.waitForTimeout(4500);
ok('girişten sonra da kendiliğinden dışarı istek yok (hata raporu, eklenti tanısı, eşitleme)',DIS.length===0,DIS.join(' | '));
ok('sayfa hatası yok',er.length===0,er.slice(0,3).join(' | '));
await b.close()})().catch(e=>{console.log('HATA test: '+e.message);process.exit(1)});
