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
for(const f of ['krtr.png','krqc.png']){await p.evaluate(()=>A.krGzKapat());await p.setInputFiles('#kr-ff',SP+'/'+f);await p.waitForFunction(()=>/okundu|okunamadı|Okunamadı/.test(document.getElementById('kr-fd').textContent),null,{timeout:120000});
 console.log(f,'|',await p.textContent('#kr-fd'));console.log('  kutu:',JSON.stringify(await p.evaluate(()=>[...document.querySelectorAll('#kr-gzl input')].map(i=>i.value).join('\n'))))}
await p.click('[data-a="krEkle"]');await p.waitForTimeout(300);await p.evaluate(()=>krGzDoldur(['Veli Can 3A','24 F Hasan Er','Seda Ak','07B Nur Ay','Yılmaz TK1234 14:30']));await p.click('[data-a="krEkle"]');await p.waitForTimeout(300);console.log('liste (ekran sırası):',await p.evaluate(()=>[...document.querySelectorAll('#kr-l .kt')].map(r=>r.querySelector('.kt-k').textContent+' '+r.querySelector('.kt-ad').textContent+(r.querySelector('.kt-u em.d')?' [devam]':'')).join(' | ')));
await p.screenshot({path:SP+'/krf.png'});console.log('err',er);await b.close()})();
