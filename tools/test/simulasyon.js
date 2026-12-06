/* RITA otomatik kontrolü — Simülasyon sayfası: TROYA deneme komutları, Quick Check görünümüyle eşzamanlılık,
   TROYA ekranının RITA okuyucusuyla eksiksiz okunması, "RITA'ya gönder" (gerçek yer imi kodu) ile uçuşun RITA'ya gelmesi.
   Deneme verisidir. Depoya yazmaz. */
const BASE=process.env.BASE||'http://localhost:8765';
const{chromium}=require('playwright');(async()=>{const b=await chromium.launch();const ctx=await b.newContext({viewport:{width:1400,height:1000}});
await ctx.route(/https:\/\/rokkaix\.github\.io\/RITA\/.*/,async r=>{const u=new URL(r.request().url());try{const res=await r.fetch({url:BASE+u.pathname.replace(/^\/RITA/,'')+u.search});await r.fulfill({response:res})}catch(e){await r.fulfill({status:404,body:''})}});
const er=[];ctx.on('page',pg=>pg.on('pageerror',e=>er.push(e.message)));
const ok=(a,v,x)=>console.log((v?'OK ':'HATA ')+a+(x!=null?' · '+x:''));
const rita=await ctx.newPage();await rita.goto('https://rokkaix.github.io/RITA/');await rita.waitForTimeout(1200);await rita.evaluate(()=>{enter('admin');window.name='rita_qc'});await rita.waitForTimeout(300);
const p=await ctx.newPage();p.on('dialog',d=>d.accept());await p.goto('https://rokkaix.github.io/RITA/simulasyon/');await p.waitForTimeout(600);
const ek=()=>p.textContent('#ekran'),k=async c=>{await p.fill('#kmt',c);await p.press('#kmt','Enter');await p.waitForTimeout(60);return ek()};
ok('açılışta CHECK-IN BY VIP ekranı',/CHECK-IN BY VIP/.test(await ek())&&/\)\s*$/m.test(await ek()));
ok('MD sonraki sayfa',/END NAMES/.test(await k('MD')));
const t1=await k('VIP'),t2=await k('MD');
const tp=await rita.evaluate(t=>{const o=troyaParse(t);return[o.length,o.toplam,o.son,(o.eksik||[]).length]},t1+'\n'+t2);
ok('TROYA ekranı RITA okuyucusuyla eksiksiz',tp[0]===27&&tp[1]===27&&tp[2]&&tp[3]===0,JSON.stringify(tp));
const c2=await k('CPAX');ok('COMMENTED PAX ekranı',/COMMENTED PAX/.test(c2)&&/\|VIP\|/.test(c2));
const B=await p.evaluate(()=>bosKoltuk(false));const sc=await k('SC SIMSEK '+B[0]);await p.selectOption('#boy','0');const qc=await p.evaluate(()=>[...document.querySelectorAll('#liste tr')].map(t=>t.textContent).join('|'));
ok('TROYA koltuk değişikliği Quick Check listesine yansır',/OK/.test(sc)&&qc.replace(/\s/g,'').includes(B[0].padStart(3,'0')+''),sc.split('\n').slice(0,3).join(' / '));
ok('dolu koltuğa izin yok',/KOLTUK DOLU/.test(await k('SC SIMSEK 3A')));
ok('bloke koltuk uyarısı',/BLOKE KOLTUK/.test(await k('SC SIMSEK 31A')));
await p.click('#harita td[data-k="'+B[0]+'"]');await p.click('#harita td[data-k="'+B[1]+'"]');await p.waitForTimeout(100);
ok('Quick Check haritasında taşıma TROYA geçmişine düşer',new RegExp('Quick Check · SC \\d+ '+B[1]).test(await p.textContent('#gec')));
await k('ALIAS PV=VIP');ok('kendi komut adı (ALIAS)',/CHECK-IN BY VIP/.test(await k('PV')));await k('ALIAS SIL PV');
ok('tanımsız komut',/TANIMSIZ/.test(await k('XYZ')));
await p.click('#ritaya');await p.waitForTimeout(4000);
const r=await rita.evaluate(()=>{const f=D.F.find(x=>/TK9980/.test(x));if(!f)return null;const P=D.P[f]||[];return{n:P.length,fidan:(P.find(q=>/Fidan/.test(q.n))||{}).mai||0,kurt:(P.find(q=>/Kurtulmuş/.test(q.n))||{}).seat||''}});
ok('RITA’ya gönder: uçuş ve VIP’ler RITA’da',r&&r.n>=18,JSON.stringify(r));
ok('bakan korumasi bakana bağlanır (bakan yardımcısına değil)',r&&r.fidan>=1,JSON.stringify(r));
console.log('err',er);await b.close()})();
