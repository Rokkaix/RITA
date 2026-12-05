/* RITA otomatik kontrolü — TROYA ekranından kopyalanan metin (CHECK-IN BY VIP): Karşılama'ya ve uçuş ekranına yapıştırma,
   satır numarası boşluğu bildirimi, bozuk satırın gevşek okunması, pano denetimi ayarı. Adlar uydurma. Depoya yazmaz. */
const BASE=process.env.BASE||'http://localhost:8765';
const{chromium}=require('playwright');(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:1366,height:1000}});const er=[];p.on('pageerror',e=>er.push(e.message));p.on('dialog',d=>d.accept());
await p.goto(BASE+'/');await p.waitForTimeout(900);await p.evaluate(()=>enter('admin'));await p.waitForTimeout(400);
const ok=(a,v,x)=>console.log((v?'OK ':'HATA ')+a+(x!=null?' · '+x:''));
const T=['TK9994 05DEC IST **/CHECK-IN BY VIP/**',
'1.DENEMEA    H IST C *      02D-F 1/17      HATICE   6N      S K',
'2.DENEMEB    T IST Y *      09A-M 0/0       TUNCER   6N      S K',
'3.DENEMEC    E IST Y *      16K-F 1/17      FIRDEVS  6N      S K',
'5.DENEMEE    M IST Y *      20B-M 0/0       MEHMET   6N      S K',
'6.DENEMEF    ### ~~ %%',
'7.DENEMEG    B IST C *      01A-M 0/0       BURAK    6N      S K'].join('\n');
const v=await p.evaluate(t=>{const v=krTroyaVip(t);return{L:v.slice(),eksik:v.eksik,no:v.nolar}},T);
ok('6 satır okundu (bozuk satır dahil)',v.L.length===6,v.L.join(' | '));
ok('eksik satır 4 bildirildi',JSON.stringify(v.eksik)==='[4]',JSON.stringify(v.eksik));
ok('bozuk satır soyadıyla alındı',v.L.some(x=>/^Denemef$/i.test(x)),v.L.find(x=>/denemef/i.test(x)));
const yap=(sel,t)=>p.evaluate(([sel,t])=>{const el=sel?document.querySelector(sel):document.body;if(el&&el.focus)el.focus();const dt=new DataTransfer();dt.setData('text/plain',t);(el||document.body).dispatchEvent(new ClipboardEvent('paste',{clipboardData:dt,bubbles:true,cancelable:true}));return $('toast-t').textContent},[sel,t]);
/* Karşılama */
await p.evaluate(()=>{D.KRS={ad:'',l:[]};tab='kars';render()});await p.waitForTimeout(300);
let ts=await yap('#kr-q',T);await p.waitForTimeout(300);
const K=await p.evaluate(()=>KR().l.map(x=>x.n+(x.k?' '+x.k:'')+(x.e?' ['+x.e+']':'')));
ok('Karşılama: TROYA metni 6 kişi',K.length===6,K.join(' | '));
ok('Karşılama: koltuk ve business etiketi',K.some(x=>/^Burak Denemeg 1A \[Business\]$/i.test(x)),K.find(x=>/denemeg/i.test(x)));
ok('Karşılama: eksik satır bildirimi',/Satır 4 okunamadı/.test(ts),ts);
/* düz isim listesi eskisi gibi */
ts=await yap('#kr-q','ali deneme\nveli deneme 12C');await p.waitForTimeout(200);
ok('Karşılama: düz isim listesi',await p.evaluate(()=>KR().l.some(x=>x.n==='Veli Deneme'&&x.k==='12C')),ts);
/* Uçuş ekranı */
await p.evaluate(()=>{const k='TK9994 IST-ESB 12:00';if(!D.F.includes(k))D.F.unshift(k);D.AC=D.AC||{};D.AC.TK9994={tip:'73H',ad:'Boeing 737-800',tarih:new Date().toISOString().slice(0,10),kaynak:'deneme'};D.cur=k;tab='ucus';save();render()});await p.waitForTimeout(400);
ts=await yap(null,T);await p.waitForTimeout(1800);
const s=await p.evaluate(()=>{const s=(QCK.sy||{}).TK9994,d=QCK.durum.TK9994;return{n:s?s.r.size:0,y:d?d.sira.map(k=>d.yolcular.get(k)).filter(Boolean).map(y=>y.soyad+' '+y.adBas+' '+y.koltuk+' '+y.sinif):[]}});
ok('Uçuş: 6 Quick Check kaydı',s.n===6,s.y.join(' | '));
ok('Uçuş: koltuk ve sınıf',s.y.includes('DENEMEG B 1A C')&&s.y.includes('DENEMEA H 2D C'),s.y.join(' | '));
ok('Uçuş: eksik satır bildirimi',/Satır 4 okunamadı/.test(ts),ts);
ts=await yap(null,T);await p.waitForTimeout(1500);
ok('Uçuş: aynı metin ikinci kez yineleme yapmaz',await p.evaluate(()=>(QCK.sy||{}).TK9994.r.size)===6);
ts=await yap(null,T.replace('TK9994','TK9995'));ok('Uçuş: başka uçuşun metni reddedilir',/seçili uçuş TK9994/.test(ts),ts);
/* Pano ayarı */
const st=await p.evaluate(()=>{localStorage.setItem('rita-pano-oto','0');const a=panoOtoAcik();localStorage.removeItem('rita-pano-oto');return[a,panoOtoAcik(),/Pano/.test(durumHtml2())]});
ok('Pano ayarı aç/kapat ve sistem durumunda',st[0]===false&&st[1]===true&&st[2],JSON.stringify(st));
console.log('err',er);await b.close()})();
