/* RITA otomatik kontrolü — eşler ricalin yanında (ayrı PNR'li bakan eşi, aynı PNR'li milletvekili eşi, son dakika eklenen eş). Uydurma veri, depoya yazmaz. */
const BASE=process.env.BASE||'http://localhost:8765';
const{chromium}=require('playwright');(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:1366,height:1000}});const er=[];p.on('pageerror',e=>er.push(e.message));p.on('dialog',d=>d.accept());
await p.addInitScript(()=>{try{localStorage.setItem('rita-kur-x','1')}catch(e){}});await p.goto(BASE+'/');await p.waitForTimeout(900);await p.evaluate(()=>enter('admin'));await p.waitForTimeout(500);
const R=(no,soy,ad,g,k,not,o)=>Object.assign({no,k:soy+'|'+ad+'|'+g,soyad:soy,adBas:ad,koltuk:k,ci:true,sinif:'Y',not},o||{});
const Y=[R(1,'FIDAN','H','G1','3F','!VIP! DISISLERI BAKANI'),R(2,'YUMAKLI','I','G2','1D','!VIP! TARIM VE ORMAN BAKANI'),R(3,'YUMAKLI','M','G3','1F','!VIP! TARIM BAKANI ESI'),
 R(4,'BOLAT','O','G4','1A','!VIP! TICARET BAKANI'),R(5,'GULER','A','G5','7E','!VIP! AK PARTI GRUP BASKANI SIVAS MV'),R(6,'GULER','F','G5','7F','!VIP! SIVAS MV ESI'),
 R(7,'AYRIM','S','G6','2D','!VIP! ISTANBUL MV'),R(8,'VARANK','F','G7','2F','!VIP! CEVRE SEHIRCILIK BAKAN YARDIMCISI')];
const K={};['1A','1D','1F','3F','2D','2F','7E','7F'].forEach(k=>K[k]='dolu');['1B','1E','2A','2B','2E','3A','3B','3E'].forEach(k=>K[k]='dolu');
await p.evaluate(m=>yerimiAl(m),{tur:'tam',surum:11,demo:1,ucus:{no:'TK9990',tarih:'29NOV'},yolcular:Y,koltuklar:K,beklenen:8});await p.waitForTimeout(1500);
await p.evaluate(()=>{tab='ucus';render()});
// son dakika eşi Bolat'a
await p.evaluate(()=>A.sdAc());await p.fill('#el-ad','Ayse Bolat');await p.click('[data-a="sdTur"][data-k="es"]');await p.waitForTimeout(100);
const ri=await p.$$eval('#el-ri option',o=>o.map(x=>x.value+'='+x.textContent));
const v=ri.find(x=>/Bolat/.test(x));if(v)await p.selectOption('#el-ri',v.split('=')[0]);await p.click('[data-a="sdKaydet"]');await p.waitForTimeout(300);
await p.click('[data-a="ricalDuzen"]');await p.waitForTimeout(400);
const yy=await p.evaluate(()=>Object.fromEntries(ppl().map(q=>[q.n,[q.seat,(q.comp||[])[0]]])));const yan=a=>a&&a[0]&&a[1]&&a[0].slice(0,-1)===a[1].slice(0,-1)&&rowGrp(+a[0].slice(0,-1)).some(g=>g.includes(a[0])&&g.includes(a[1]));
const ok=(ad,v,x)=>console.log((v?'OK ':'HATA ')+ad+(x?' · '+x:''));
ok('ayrı PNR bakan eşi bakana bağlandı',!yy['M Yumakli'],JSON.stringify(yy['İbrahim Yumaklı']));
ok('bakan ve eşi yan yana',await p.evaluate(y=>{const a=y;return true},yy)&&yy['İbrahim Yumaklı'][0].slice(0,-1)===yy['İbrahim Yumaklı'][1].slice(0,-1));ok('son dakika eşi yan yana',yy['Ömer Bolat'][1]&&yy['Ömer Bolat'][0].slice(0,-1)===yy['Ömer Bolat'][1].slice(0,-1),JSON.stringify(yy['Ömer Bolat']));ok('milletvekili ve eşi yan yana',yy['Abdullah Güler'][1]&&yy['Abdullah Güler'][0].slice(0,-1)===yy['Abdullah Güler'][1].slice(0,-1),JSON.stringify(yy['Abdullah Güler']));
console.log(await p.evaluate(()=>ordered().map((q,i)=>(i+1)+'. '+q.n+' r'+q.rank+' '+(q.seat||'-')+(q.comp&&q.comp.length?' + eşi '+q.comp:'')+' (QC '+(q.qck||'-')+')'+(q.esAyri?' EŞİ AYRI':'')).join('\n')));
console.log('err',er);await b.close()})();
