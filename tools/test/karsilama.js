/* RITA otomatik kontrolü — yerel sunucuda (_site) çalışır, depoya hiçbir şey yazmaz */
const OUT=process.env.OUT||require('os').tmpdir(),BASE=process.env.BASE||'http://localhost:8765';
const{chromium}=require('playwright');(async()=>{const b=await chromium.launch();const SP=OUT;
const g=await b.newPage({viewport:{width:1100,height:520}});
const ad=[['YILMAZ','AHMET'],['KAYA','AYSE'],['DEMIR','MEHMET ALI'],['CELIK','FATMA'],['SAHIN','MUSTAFA'],['OZTURK','ZEYNEP'],['ARSLAN','EMRE'],['DOGAN','ELIF']];
await g.setContent('<style>body{font:13px Arial;margin:20px}table{border-collapse:collapse}td,th{border:1px solid #ccc;padding:4px 8px;text-align:left}th{background:#dde3ec}tr:nth-child(even){background:#f1f3f6}</style><b>Uçuş: TK2125 / 29NOV</b><table><tr><th>#</th><th>Pnr</th><th>GK</th><th>Klt</th><th>S</th><th>Soyad</th><th>Ad</th><th>C</th></tr>'+ad.map((a,i)=>'<tr><td>'+(i+1)+'</td><td>XK'+(41+i)+'Z</td><td>G1</td><td>'+(10+i)+'C</td><td>Y</td><td>'+a[0]+'</td><td>'+a[1]+'</td><td>GRUP</td></tr>').join('')+'</table>');
await g.screenshot({path:SP+'/krqc.png'});
await g.setViewportSize({width:900,height:300});await g.setContent('<body style="background:#000;color:#3f3;font:16px monospace;margin:20px;white-space:pre">TK2125 29NOV IST ESB  PAX BY GROUP\n 1.1YILMAZ/AHMET MR   12C\n 2.1KAYA/AYSE MRS     12D\n 3.1DEMIR/MEHMET ALI MR 13A\n 4.1CELIK/FATMA MS    13B</body>');await g.screenshot({path:SP+'/krtr.png'});
const p=await b.newPage({viewport:{width:1280,height:900}});const er=[];p.on('pageerror',e=>er.push(e.message));
await p.addInitScript(()=>{try{localStorage.setItem('rita-kur-x','1')}catch(e){}});await p.goto(BASE+'/');await p.waitForTimeout(900);await p.evaluate(()=>{enter('admin');D.KRS={ad:'',l:[]};tab='kars';render()});await p.waitForTimeout(300);
let dlg=0;p.on('dialog',d=>{dlg++;d.dismiss()});
const liste=()=>p.evaluate(()=>[...document.querySelectorAll('#kr-l .kt')].map(r=>r.querySelector('.kt-k').textContent+' '+r.querySelector('.kt-n>span:last-child').textContent).join(' | '));
for(const f of ['krtr.png','krqc.png']){await p.setInputFiles('#kr-ff',SP+'/'+f);await p.waitForFunction(()=>/okundu|okunamadı|Okunamadı/.test(document.getElementById('kr-fd').textContent),null,{timeout:120000});
 console.log(f,'|',await p.textContent('#kr-fd'));console.log('  liste:',await liste())}
/* çok satırlı yapıştırma doğrudan eklenir (koltuk ayrılır) */
const yap=t=>p.evaluate(t=>{const q=document.getElementById('kr-q'),dt=new DataTransfer();dt.setData('text/plain',t);q.dispatchEvent(new ClipboardEvent('paste',{clipboardData:dt,bubbles:true,cancelable:true}))},t);
await yap('Veli Can 3A\n24 F Hasan Er\nSeda Ak\n07B Nur Ay\nMehmet Kaya 30C');await p.waitForTimeout(300);console.log('liste (ekran sırası):',await liste());
/* soyadla aramada otomatik Geldi */
const durum=()=>p.evaluate(()=>Object.fromEntries(D.KRS.l.map(x=>[x.n,x.g?1:0])));const yaz=async t=>{await p.fill('#kr-q','');await p.click('#kr-q');await p.keyboard.type(t,{delay:30});await p.waitForTimeout(900)};
const T=[];const ok=(a,b)=>{T.push(b?'ok':'HATA');console.log((b?'ok   ':'HATA ')+a)};
ok('kutucuk var ve açık',await p.isChecked('#kr-oto'));
await yaz('can');let d=await durum();ok('tek soyad (Can) → Geldi',d['Veli Can']===1);ok('arama temizlendi',await p.inputValue('#kr-q')==='');
await yaz('kaya');d=await durum();ok('aynı soyad iki kişi (Kaya) → işaretlenmez',!Object.keys(d).some(n=>/Kaya/.test(n)&&d[n]));ok('liste daraldı',(await p.$$('#kr-l .kt')).length===2);
await p.keyboard.type(' mehmet',{delay:30});await p.waitForTimeout(900);d=await durum();ok('soyad + ad tam eşleşme → Geldi',d['Mehmet Kaya']===1);
await yaz('nu');d=await durum();ok('yarım yazım (nu) → işaretlenmez',d['Nur Ay']===0);
/* kısaltılmış soyad: blt → Bulut, adn → iki Aydın (işaretlenmez), adn s → Selin Aydın, ozt → Öztürk */
await yap('Selin Aydın 11D\nMehmet Aydın 12A\nKemal Bulut 5C');await p.waitForTimeout(300);
await yaz('blt');d=await durum();ok('kısaltma (blt) → Kemal Bulut Geldi',d['Kemal Bulut']===1);
await yaz('adn');d=await durum();ok('kısaltma (adn) iki Aydın → işaretlenmez',!d['Selin Aydın']&&!d['Mehmet Aydın']);ok('iki Aydın listede, yönlendirme yazısı',(await p.$$('#kr-l .kt')).length===2&&/baş harfini/.test(await p.textContent('#kr-hz')));
await p.keyboard.type(' s',{delay:30});await p.waitForTimeout(1100);d=await durum();ok('adn s → Selin Aydın Geldi',d['Selin Aydın']===1&&!d['Mehmet Aydın']);
await yaz('aydn');d=await durum();ok('aydn → kalan tek Aydın (Mehmet) Geldi',d['Mehmet Aydın']===1);
await yaz('ozt');d=await durum();ok('soyad başı (ozt) → Zeynep Ozturk Geldi',d['Zeynep Ozturk']===1);
await p.click('.kr-oto');ok('kutucuk kapandı',!(await p.isChecked('#kr-oto')));await yaz('er');d=await durum();ok('kutucuk kapalı → işaretlenmez',d['Hasan Er']===0);
await p.click('.kr-oto');await p.fill('#kr-q','');
ok('onay paneli yok',!(await p.$('#kr-onay'))&&!(await p.$('.kr-op'))&&!(await p.$('#kr-gz')));
await p.evaluate(()=>A.krTemizle());await p.waitForTimeout(200);ok('temizle onay sormadan',dlg===0&&(await p.evaluate(()=>D.KRS.l.length))===0);
console.log('oto',T.every(x=>x==='ok')?'tamam':'HATA');
await p.screenshot({path:SP+'/krf.png'});console.log('err',er);await b.close()})();
