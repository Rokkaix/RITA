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
const ek=async()=>(await p.textContent('#ekran'))+'\n'+(await p.textContent('#ipu')),k=async c=>{await p.fill('#kmt',c);await p.press('#kmt','Enter');await p.waitForTimeout(60);return ek()};
ok('açılışta CHECK-IN BY VIP ekranı',/CHECK-IN BY VIP/.test(await ek())&&/\)\s*$/m.test(await ek()));
ok('@d/r sonraki sayfa (aşağı)',/END NAMES/.test(await k('@d/r'))&&/END OF DISPLAY/.test(await k('@d/r')));await k('VIP');ok('MD sonraki sayfa',/END NAMES/.test(await k('MD')));
const t1=await k('VIP'),t2=await k('MD');
const tp=await rita.evaluate(t=>{const o=troyaParse(t);return[o.length,o.toplam,o.son,(o.eksik||[]).length]},t1+'\n'+t2);
ok('TROYA ekranı RITA okuyucusuyla eksiksiz',tp[0]===27&&tp[1]===27&&tp[2]&&tp[3]===0,JSON.stringify(tp));
const c2=await k('CPAX');ok('COMMENTED PAX ekranı',/COMMENTED PAX/.test(c2)&&/\|VIP\|/.test(c2));
const B=await p.evaluate(()=>bosKoltuk(false));const sc=await k('SC SIMSEK '+B[0]);await p.selectOption('#boy','0');const qc=await p.evaluate(()=>[...document.querySelectorAll('#liste tr')].map(t=>t.textContent).join('|'));
ok('TROYA koltuk değişikliği Quick Check listesine yansır',/OK/.test(sc)&&qc.replace(/\s/g,'').includes(B[0].padStart(3,'0')+''),sc.split('\n').slice(0,3).join(' / '));
ok('dolu koltuğa izin yok',/SEAT OCCUPIED/.test(await k('SC SIMSEK 3A')));
ok('bloke koltuk uyarısı',/SEAT BLOCKED/.test(await k('SC SIMSEK 31A')));
await p.evaluate(()=>skAc('harita'));await p.click('#harita td[data-k="'+B[0]+'"]');await p.click('#harita td[data-k="'+B[1]+'"]');await p.waitForTimeout(100);
ok('Quick Check haritasında taşıma TROYA geçmişine düşer',new RegExp('Quick Check · @C/'+B[0]+'\\*'+B[1]).test(await p.textContent('#gec')));
await k('ALIAS PV=VIP');ok('kendi komut adı (ALIAS)',/CHECK-IN BY VIP/.test(await k('PV')));await k('ALIAS SIL PV');
ok('tanımsız komut',/INVALID FORMAT/.test(await k('XYZ')));
/* gerçek TROYA check-in komutları: @c/eski*yeni, @z + @y, @q/b + @y + @q/koltuk */
await k('UC');{const bk=await p.evaluate(()=>{const T=koltuklar(S.tip),D=koltukDolu();return T.find(k=>!D[k]&&!S.dig[k]&&!S.blk[k])});
ok('br/ bloke eder, brx/ açar',/BLOCKED/.test(await k('br/'+bk.toLowerCase()))&&await p.evaluate(b=>!!S.blk[b],bk)&&/NOT BLOCKED/.test(await k('brx/'+bk.toLowerCase()+'x'))===false&&/UNBLOCKED/.test(await k('brx/'+bk.toLowerCase()))&&await p.evaluate(b=>!S.blk[b],bk));
ok('brx/ bloke olmayan koltukta hata',/NOT BLOCKED/.test(await k('brx/'+bk.toLowerCase())));}
ok('yanlış modda komut çalışmaz (UC’de @c)',/INVALID ENTRY[\s\S]*UA modunda/.test(await k('@c/9d*2e'))&&await p.evaluate(()=>px('SIMSEK').koltuk!=='2E'));
await k('UA');ok('mod adı yazılınca mod değişir',await p.evaluate(()=>S.mod==='UA'&&document.getElementById('mdp').textContent==='UA>'));
await k('UR');ok('UR modunda br/ çalışmaz',/UC modunda/.test(await k('br/30a')));await k('UA');
{const v0=await k('.vip');ok('.vip listesi (UA)',/\.VIP/.test(v0)&&/SALONA GELEN 0 \//.test(v0));
ok('1/y yolcu bilgisi açılmadan reddedilir',/NO PAX DISPLAYED/.test(await k('1/y')));
const pb=await k('|simsek');const g1=await k('1/y');await k('.vip');const v1=await p.evaluate(()=>EKR.sat.join('\n'));
ok('|soyad + 1/y: VIP salona geldi, .vip listesinde saatiyle',/SELECTED PAX/.test(pb)&&/VIP SALONA GELDI \d\d:\d\d/.test(g1)&&/SIMSEK\/MEHMET.*SALON \d\d:\d\d/.test(v1)&&/SALONA GELEN 1 \//.test(v1));}
{const pk=await p.evaluate(()=>px('SIMSEK').koltuk.toLowerCase());ok('| + koltuk yolcu bilgisini açar',/SELECTED PAX[\s\S]*SIMSEK/.test(await k('|'+pk)));ok('I tek başına yine ignore',/TRANSACTION IGNORED|NO TRANSACTION/.test(await k('I')));}
ok('@c yıldızsız reddedilir',/YILDIZ \(\*\) EKSIK/.test(await k('@c/9d 2e'))&&/YILDIZ/.test(await k('@c/9d-2e')));
const bz=await p.evaluate(()=>bosKoltuk(true)[0].toLowerCase());const c1=await k('@c/'+(await p.evaluate(()=>px('SIMSEK').koltuk.toLowerCase()))+'*'+bz);
ok('@c/eski*yeni koltuk değiştirir',/OK/.test(c1)&&await p.evaluate(b=>px('SIMSEK').koltuk.toLowerCase()===b,bz),c1.split('\n').slice(0,3).join(' / '));
ok('@c dolu koltuk: OCCUPIED',/OCCUPIED/.test(await k('@c/'+bz+'*3a')));
ok('@z onay ister',/ONAY ICIN @Y/.test(await k('@z/20c'))&&await p.evaluate(()=>!S.pax.find(x=>x.soy==='AGRALI'&&x.sinif==='Y').off));
await k('@z/20c');await k('@y');ok('@z + @y offload',await p.evaluate(()=>S.pax.find(x=>x.soy==='AGRALI'&&x.sinif==='Y').off));
await k('@z/12c');await k('VIP');ok('başka komut onayı iptal eder',/NOTHING TO CONFIRM/.test(await k('@y')));
ok('@q boarding başlamadan reddedilir',/BOARDING NOT STARTED/.test(await k('@q/3a')));
await k('@q/b');await k('@y');const q1=await k('@q/3a/12c');ok('@q/b + @y + @q/koltuk boarding',/BOARDED/.test(q1)&&await p.evaluate(()=>px('KURTULMUS','NUMAN').brd&&px('AKGUL').brd),q1.split('\n').slice(2,4).join(' / '));
ok('check-in yoksa boarding yok',/NOT CHECKED IN/.test(await k('@q/1f')));
/* TROYA check-in ek komutları (kullanıcının listesi) */
await p.evaluate(()=>baslat('ankara','B738'));
{const sk=await p.evaluate(()=>px('SIMSEK').koltuk.toLowerCase()),sim=await p.evaluate(()=>noS(S.no));
ok('!koltuk yolcuyu açar',/SELECTED PAX[\s\S]*SIMSEK/.test(await k('!'+sk)));
await k('1/c/g/salon kapisi');await k('1/c/a/ozel ilgi');ok('1/c/g gate comment .gate listesinde',/SIMSEK[\s\S]*SALON KAPISI/.test(await k('.gate')));
ok('APIS eksikken 1/app reddedilir',/APIS INCOMPLETE/.test(await k('1/app')));
for(const c of['1/dob/27jul90','1/gen/m','1/nat/tur','1/ppt/u526486','1/doc/p','1/exp/22nov30'])await k(c);ok('APIS tamamlanınca 1/app onaylar',/APIS APPROVED/.test(await k('1/app')));
ok('1/k ardışık bagaj etiketi',/2 TAG[\s\S]*TK123457/.test(await k('1/k/tk123456-7/esb')));
ok('@c/u upgrade sınıfı C yapar, .x listesinde',/UPGRADED C/.test(await k('@c/u/'+sk+'*1a'))&&await p.evaluate(()=>px('SIMSEK').sinif==='C')&&/UPG/.test(await k('.x')));
ok('@c/d business dışına reddedilir',/NOT Y CABIN/.test(await k('@c/d/1a*2a')));
await k('@z/s/1a');await k('@y');ok('@z/s standby’a alır, @a listeler',await p.evaluate(()=>!px('SIMSEK').koltuk&&!px('SIMSEK').off)&&/STANDBY[\s\S]*SIMSEK/.test(await k('@a')));
ok('@o/c/1 standby yolcuyu business’a alır',/SBY -> 0\d[A-F] C/.test(await k('@o/c/1')));
ok('UC dışında *uçuş/tarih çalışmaz',/INVALID ENTRY/.test(await k('*'+sim+'/18JAN')));await k('UC');ok('UC’de *uçuş CHECK IN INFORMATION ekranını açar',/CHECK IN INFORMATION[\s\S]*BOOKED/.test(await k('*'+sim)));await k('UA');
const bb=await p.evaluate(()=>S.pax.filter(p=>p.ci&&p.koltuk&&!p.off).slice(0,2).map(p=>p.koltuk.toLowerCase()));await k('@q/b');await k('@y');ok('@q bitişik koltuklarla boarding',/BOARDED[\s\S]*BOARDED/.test(await k('@q/'+bb.join(''))));
ok('@q/z tümünü deboard',/2 PAX DEBOARDED/.test(await k('@q/z')));ok('@q/x boarding modunu kapatır',/CANCELLED/.test(await k('@q/x'))&&await p.evaluate(()=>!S.brdAcik));
ok('no-rec check-in',/GULLE\/MRS[\s\S]*SEC/.test(await k('GULLE1F1/15ESB@')));ok('yazıcı çıktısı',/SENT TO PRINTER QIM74/.test(await k('t-qim74/pp/vac')));
ok('UR modunda check-in komutu reddedilir',(await k('UR'),/INVALID ENTRY[\s\S]*UA/.test(await k('1/g'))));await k('UA');
await p.evaluate(()=>{const Y=(n,s,k,c,ci)=>({no:n,soyad:s,adBas:'A',koltuk:k,sinif:c,ci:!!ci,not:'!VIP! ADALET BAKANI',k:s+'|A|G7'});window._cy=Y;canliAl({kaynak:'yerimi',tur:'tam',ucus:{no:'TK2140'},beklenen:1,yolcular:[Y(1,'DENEMEKAYA','02A','J')],koltuklar:Object.fromEntries(koltuklar('B738').map(k=>[k,'bos']))});canliKur('TK2140')});
{const y1=await k('|denemekaya');ok('canlı kopyada SELECTED PAX gerçek veriden (rezervasyon sınıfı, grup, bilet yok)',/SELECTED PAX[\s\S]*J C[\s\S]*GRP G7[\s\S]*QUICK CHECK VERISINDE YOK/.test(y1));
await k('1/c/salon');await p.evaluate(()=>{const Y=window._cy;canliAl({kaynak:'yerimi',tur:'tam',ucus:{no:'TK2140'},beklenen:1,yolcular:[Y(1,'DENEMEKAYA','01A','J',1)]});canliKur('TK2140',1)});
const y2=await k('|denemekaya');ok('Quick Check güncellemesi geçmişe yazılır, simülasyon yorumu korunur',/SEAT CHG 02A -> 01A - QUICK CHECK[\s\S]*CHECKED IN 01A - QUICK CHECK/.test(y2)&&/ SALON/.test(y2));
ok('canlı kopyada bilet ekranı uydurma bilet/ücret göstermez',(t=>/BOOKING CLASS\s*:J/.test(t)&&!/BASE FARE/.test(t)&&/C - CHECKED IN/.test(t))(await k('@4/-denemekaya')))}
await p.evaluate(()=>baslat('ankara','B738'));await k('|akgul');ok('@4/1 açık yolcunun biletini açar',/ELECTRONIC TICKET DISPLAY[\s\S]*AKGUL/.test(await k('@4/1')));
{const t=await p.evaluate(()=>etkNo(px('AKGUL')));await k('UR');ok('UR *ET-/bilet no',/AKGUL/.test(await k('*et-/'+t)));ok('UR *ET-//bilet no',/AKGUL/.test(await k('*et-//'+t)));ok('EX//PASS*sicil',/SICIL NO : 123456/.test(await k('ex//pass*123456')));await k('UA')}
await p.evaluate(()=>baslat('ankara','B738'))}
await p.evaluate(()=>{const q=px('DENEMEDOKUZ');q.koltuk='';q.ci=true;q.sec=++S.secNo;ciz()});const sq=await p.evaluate(()=>secYaz(px('DENEMEDOKUZ')));await k('@z/'+sq);await k('@y');ok('standby: güvenlik no ile offload',await p.evaluate(()=>px('DENEMEDOKUZ').off),sq);
await k('RESET');
/* TROYA rezervasyon biçimi: PNR çağırma, Ap Fax, 4G koltuk, received/E, yeni PNR, listeler */
const T=await p.evaluate(()=>TARIH),U='TK9980/'+T;
await k('YARDIM');const y0=await p.evaluate(()=>EKR.sat.join('\n'));ok('YARDIM modlara göre',/UR · REZERVASYON/.test(y0)&&/UA · CHECK-IN/.test(y0)&&/UC · UCUS KONTROL/.test(y0)&&/brx\/12a/.test(y0)&&/\.vip/.test(y0)&&/EK DENEME KOMUTLARI/.test(y0)&&/@c\/12f\*8a/.test(y0)&&/4G4E/.test(y0));
await k('UR');const pn=await k('*'+U+'IST-SIMSEK');ok('PNR soyadla çağrılır, VIP Ap Fax görünür',/1\.1SIMSEK\/MEHMETMR/.test(pn)&&/SSR OTHS TK VIP HAZINE VE MALIYE BAKANI/.test(pn));
ok('4G dolu koltuk: 04 OCCUPIED',/04 SEAT 12C OCCUPIED/.test(await k('4G12C')));
ok('4G başka kabin: 05 NOT AVAILABLE',/05 SEAT 1A NOT AVAILABLE/.test(await k('4G1A')));
{const sa=await k('4GW');const ix=(sa.match(/CANCEL (4\d+@)/)||[])[1];ok('koltuğu olan yolcuda 4G: önce koltuk satırı silinir',/SEAT ALREADY ASSIGNED/.test(sa)&&!!ix,sa.split('\n').slice(0,3).join(' / '));if(ix)await k(ix)}
await k('4GW');ok('received yoksa kaydedilmez',/NEED RCVD\/RLOC/.test(await k('E')));
await k('6PSGR');const er1=await k('ER');const ys=await p.evaluate(()=>S.pax.find(x=>x.soy==='SIMSEK').koltuk);
ok('ER ile kaydedilir, koltuk Quick Check’e yansır',/^[0-9]+[AF]$/.test(ys)&&ys!=='9D'&&er1.includes('SEAT '+ys.padStart(3,'0')),ys);
ok('*H geçmişte A4 satırı',/A4 SEAT/.test(await k('*H')));
await k('4FWCHRHK1');ok('başka PNR için önce E ya da I',/FIN OR IGN/.test(await k('*'+U+'-FIDAN')));ok('I işlemi bırakır',/TRANSACTION IGNORED/.test(await k('I')));
ok('bekleyen giriş I ile kaydedilmez',await p.evaluate(()=>!(S.pax.find(x=>x.soy==='SIMSEK').ssr||[]).length));
ok('check-in yapan yolcuda 4G: 01',/01 ADVANCE SEATING LIMIT REACHED/.test((await k('*'+U+'-AKGUL'),await k('4G12A'))));await k('I');
await k('-DENEMEYENI/ALIMR');const sr=[];for(const c of ['E','0TK9980Y'+T+'ISTESBNN1','E','9T*0212 000 00 00','E','7O*TOD','E']){const r=await k(c);if(c==='E')sr.push((r.match(/NEED [A-Z\/ ]+/)||[''])[0].trim())}
await k('4F VIP ANKARA VALISI');await k('6PSGR');const yp=await k('E');const yn=await p.evaluate(()=>{const x=S.pax.find(q=>q.soy==='DENEMEYENI');return x&&[x.sinif,x.not]});
ok('yeni PNR: eksik saha mesajları sırayla',sr.join('|')==='NEED INDEXABLE SEG|NEED PHONE/RLOC|NEED TKT OR T/L ITEM|NEED RCVD/RLOC',sr.join('|'));
ok('yeni PNR kaydedilir, Quick Check listesine VIP olarak düşer',/^OK [A-Z2-9]{6}$/.test(yp.trim().split('\n').filter(l=>!l.startsWith('>'))[0])&&yn&&yn[0]==='Y'&&yn[1]==='!VIP! ANKARA VALISI',JSON.stringify(yn));
ok('LV listesi yeni yolcuyu gösterir',/DENEMEYENI\/ALIMR/.test(await k('LV')+await k('MD')));
ok('LC başka uçuş: NO FLIGHT',/NO ACCESS/.test(await k('LCTK9981/'+T)));
ok('*S1/ALL koltuk planı (bloke X)',/\*S1\/ALL/.test(await k('*S1/ALL'))&&/ 04 .*X X/.test(await k('*S1/ALL')));
ok('kod çözme (kitap biçimi)',/ESB ESENBOGA/.test(await k('SP*ESB'))&&/P ESB ESENBOGA\s+\*ANK/.test(await k('SP*/ESENBOGA'))&&/TK\/THY TURKISH AIRLINES\.TR/.test(await k('SA*TK'))&&/NO CITY FACTS/.test(await k('SF*ATH')));
/* rezervasyon motoru: availability → satış → PNR → E*R, married, divide, CSS, koltuk satırı, queue */
{const T7=await p.evaluate(()=>tf(ileri(7))),T1=await p.evaluate(()=>tf(ileri(1)));
const av=await k('A'+T7+'ISTESB');ok('availability satırları ve sınıflar',/ 1 IST ESB /.test(av)&&/TK2120/.test(av)&&/ Y\d/.test(av),av.split('\n').slice(1,4).join(' | '));
ok('N1Y1 segment HS',/ HS1 /.test(await k('N1Y1')));await k('-1DENEME/ALIMR');ok('hatalı isim @',/@$/m.test(await k('-1DENEME/ALI')));
await k('9T*0212 000 00 00');ok('opsiyon dakikası 55',/DAKIKA 55/.test(await k('8C/2000/'+T1)));await k('8C/2055/'+T1);await k('6PSGR');const er=await k('E*R');
const kod=(er.match(/ (\w{6})\s*$/m)||[])[1];ok('E*R kaydeder, segment HK',/ HK1 /.test(er)&&!!kod&&await p.evaluate(c=>!!RZ.kayit[c],kod),kod);
ok('koltuk alındı, ikinci 4G reddedilir',(await k('4G'+'W'),/SEAT ALREADY ASSIGNED/.test(await k('4GA'))));
await k('I');ok('*PNR çağırma ve *H geçmiş',/DENEME\/ALIMR/.test(await k('*'+kod))&&/AS TK/.test(await k('*H')));
ok('ST tarife (rezervasyon modunda)',/ISTESB/.test(await k('ST'+T7+'ISTESB'))&&/TK2120/.test(await ek()));
ok('LC eğitim uçuşu listesi',/DENEME\/ALIMR/.test(await k('LCTK'+(await p.evaluate(c=>RZ.kayit[c].seg[0].no,kod))+'/'+T7)));
ok('başka uçuşta liste yine NO ACCESS',/NO ACCESS/.test(await k('LCTK1993/'+T7)));
await p.evaluate(()=>{const d=ileri(9),f1=rzDirekt('ESB','IST',d)[0],f2=rzDirekt('IST','FRA',d)[0];window._mp=rzOrnek({isim:[{soy:'DENEMEM',ad:[{ad:'CAN',unv:'MR'}],tip:''}],seg:[{f:f1,m:{g:1,i:1},x:'X'},{f:f2,m:{g:1,i:2}}]})});
await k('*'+await p.evaluate(()=>window._mp));ok('married grupta tek segment iptal edilmez',/PARTIAL CANCELLATION IS NOT ALLOWED FOR THIS MARRY GROUP/.test(await k('X1')));await k('I');
ok('oturum yoksa rezervasyon komutu reddedilir',(await k('BSO'),/NOT SIGNED IN/.test(await k('*R')))&&(await k('BSIA1234AP/SU'),/A-IN/.test(await k('BM'))));
}
ok('PMB sayım',/TTL\s+\d+/.test(await k('PMB'+U+'-B')));
ok('arama: PNR kartı',(await (async()=>{await p.route('https://rita-bildirim.rita-8c559a.workers.dev/**',r=>r.fulfill({status:200,contentType:'application/json',headers:{'access-control-allow-origin':'*'},body:JSON.stringify({kod:'S',yon:'gidis',tescil:'TC-LSA',kalkis:{apt:'IST',plan:'10:00',tahmini:'10:25',tur:'Estimated',kapi:'G2B'},inis:{apt:'ESB',plan:'11:10',tahmini:'11:32',tur:'Estimated'},kapi:'G2B'})}));
await k('*1993');await p.waitForTimeout(700);{const c=await ek();ok('*1993 canlı uçuş kartı',/UCUS KODU\s+TK1993/.test(c)&&/IST - ESB/.test(c)&&/10:00 \/ 11:10/.test(c)&&/GECIKMELI \+25 DK/.test(c)&&/G2B/.test(c)&&/TC-LSA/.test(c),c.split('\n').slice(1,8).join(' | '))}
await p.unroute('https://rita-bildirim.rita-8c559a.workers.dev/**');await p.route('https://rita-bildirim.rita-8c559a.workers.dev/**',r=>r.abort());
await k('*9979');await p.waitForTimeout(700);{const c=await ek();ok('canlı veri yoksa saat yazılmaz',/ALINAMADI/.test(c)&&!/STD \/ STA/.test(c))}
await p.unroute('https://rita-bildirim.rita-8c559a.workers.dev/**');
ok('gerçek uçuşta PNR/liste reddedilir',/NO ACCESS[\s\S]*yolcu ekranlarına erişemem/.test(await k('*TK1993/06DECIST-YILMAZ'))&&/NO ACCESS/.test(await k('LCTK1993/06DEC')));
ok('? komut: kılavuz açıklaması',/KOLTUK DEGISTIR/.test(await k('? @c')));
ok('? tanımsız komut',/NOT FOUND/.test(await k('? XYZQ')));
await p.evaluate(()=>cekAc('ara'));await p.fill('#ara','pnr nasıl çağrılır');await p.waitForTimeout(300);return p.evaluate(()=>[...document.querySelectorAll('#sonuc .pk h4')].map(h=>h.textContent)[0])})())==='PNR çağırma ve görüntüleme');
await p.evaluate(()=>cekAc('ara'));await p.fill('#ara','');await k('RESET');
/* Eğitim dersleri: önerilen komutlarla her ders baştan sona tamamlanır */
const dersler=await p.evaluate(()=>DERS.map(d=>d.id).filter(x=>x!=='rita'));const dsn=[];
for(const id of dersler){await p.evaluate(i=>dersBas(i),id);for(let n=0;n<25;n++){if(!await p.evaluate(()=>DS&&DS.i<DS.d.ad.length))break;const c=await p.$('#ders-i li.su .kr2 button');if(!c)break;await c.click();await p.press('#kmt','Enter');await p.waitForTimeout(40)}if(!await p.evaluate(()=>DS&&DS.i>=DS.d.ad.length&&!!document.querySelector('#ders-i .tamam')))dsn.push(id)}
ok('eğitim: '+dersler.length+' ders önerilen komutlarla tamamlanır',dsn.length===0,dsn.join(','));
await p.evaluate(()=>dersBas('dolu'));await k('@c/14c*1e');ok('eğitim: hatalı deneme uyarıyla sonraki adıma geçer',await p.evaluate(()=>DS.i===1&&/^@c\/1e\*/.test(document.querySelector('#ders-i li.su code').textContent)));
await k('SC FIDAN 2A');ok('eğitim: yanlış komut adımı geçirmez',await p.evaluate(()=>DS.i===1));
await p.evaluate(()=>dersBas('salon',1));await p.waitForFunction(()=>DS&&DS.demo!==1,null,{timeout:40000}).catch(()=>{});
ok('gösterim: ders kendiliğinden oynar, sonunda “Şimdi ben yapayım”',await p.evaluate(()=>DS.demo===2&&DS.i===DS.d.ad.length&&!!px('SIMSEK').salon&&/Şimdi ben yapayım/.test(document.getElementById('ders-i').textContent)));
await p.evaluate(()=>dersBas('bloke',1));await p.waitForFunction(()=>DS&&DS.demo!==1,null,{timeout:60000}).catch(()=>{});
ok('gösterim mod geçişini de yazar (UC → UA)',await p.evaluate(()=>DS.demo===2&&px('CANBOLAT').koltuk==='5A'&&S.mod==='UA'));
await p.evaluate(()=>{[...document.querySelectorAll('#ders-i .iz button')].find(b=>/Şimdi ben/.test(b.textContent)).click()});ok('“Şimdi ben yapayım” dersi baştan açar',await p.evaluate(()=>DS.demo===0&&DS.i===0));
await p.evaluate(()=>cekAc('ara'));await p.fill('#ara','iki ricalin yerini nasıl değiştiririm');await p.waitForTimeout(300);ok('arama dersi getirir',(await p.evaluate(()=>[...document.querySelectorAll('#sonuc .pk h4')].map(h=>h.textContent)[0]))==='Ders: İki ricalin yerini değiştirme');
await p.click('#sonuc .pk.drs .dene button');ok('aramadan ders başlar',await p.evaluate(()=>DS&&DS.d.id==='takas'));
await p.evaluate(()=>cekAc('ara'));await p.fill('#ara','');await p.evaluate(()=>baslat('ankara'));
await p.evaluate(()=>cekKapat());await p.click('#ritaya');await p.waitForTimeout(4000);
const r=await rita.evaluate(()=>{const f=D.F.find(x=>/TK9980/.test(x));if(!f)return null;const P=D.P[f]||[];return{n:P.length,fidan:(P.find(q=>/Fidan/.test(q.n))||{}).mai||0,kurt:(P.find(q=>/Kurtulmuş/.test(q.n))||{}).seat||''}});
ok('RITA’ya gönder: uçuş ve VIP’ler RITA’da',r&&r.n>=18,JSON.stringify(r));
ok('bakan korumasi bakana bağlanır (bakan yardımcısına değil)',r&&r.fidan>=1,JSON.stringify(r));
await p.waitForFunction(()=>!!PLAN,null,{timeout:20000}).catch(()=>{});const pl=await p.evaluate(()=>PLAN&&{n:PLAN.rical.length,a:PLAN.adim.length,ilk:(PLAN.rical[0]||{}).sira,btn:(document.querySelector('#plan .adm button')||{}).textContent||''});
ok('RITA planı simülasyona döner (rical sırası + adımlar)',pl&&pl.n>=15&&pl.ilk===2&&pl.a>0&&/^(UA · @c\/\d+[a-f]\*\d+[a-f]|UC · brx\/\d+[a-f])$/.test(pl.btn),JSON.stringify(pl));
{const md=pl.btn.slice(0,2);if(md!=='UA')await k(md)}await p.fill('#kmt',pl.btn.slice(5));await p.press('#kmt','Enter');await p.waitForFunction(a=>PLAN&&PLAN.adim.length<a,pl.a,{timeout:12000}).catch(()=>{});
const pl2=await p.evaluate(()=>PLAN&&PLAN.adim.length);ok('adım uygulanınca plan kendiliğinden güncellenir',pl2!=null&&pl2<pl.a,pl.a+' → '+pl2);
const ara=async q=>{await p.evaluate(()=>cekAc('ara'));await p.fill('#ara',q);await p.waitForTimeout(300);return p.evaluate(()=>[...document.querySelectorAll('#sonuc .pk h4')].map(h=>h.textContent))};
ok('arama: Boardlama nasıl yapılır',(await ara('Boardlama nasıl yapılır'))[0]==='Boarding (biniş) işlemi');
{const b1=(await ara('BEBEK NASIL GİRİLİR'))[0],b2=(await ara('bebek nasil girilir'))[0];ok('arama: Türkçe/İngilizce harf ve büyük harf farkı yok',b1===b2&&/^(Bebek \(INF\) ekleme|Ders: Bebek girme)/.test(b1),b1)}
ok('arama: kısaltma ve eksik yazım',(await ara('ublk'))[0]==='Bloke koltuğu açma ve bloke koyma'&&(await ara('koltk degstr'))[0]==='Koltuk değiştirme'&&(await ara('chekin'))[0]==='Check-in yapma');
ok('arama: anlamsal (offload = uçuştan çıkarma)',(await ara('yolcuyu uçuştan düşürme'))[0]==='Offload (yolcuyu uçuştan çıkarma)');
await p.evaluate(()=>cekAc('ara'));await p.click('#ara');ok('sayfada parola kutusu yok (yer imi çalışır)',await p.evaluate(()=>!document.querySelector('input[type=password]')));
/* GOM notlarını açma: uydurma içerikli, deneme parolalı paket (gerçek Soren paketi ve parolası kullanılmaz) */
const{webcrypto:wc}=require('crypto');const sahte='<script>var D=[\n{c:"salon",t:"Deneme CIP salonu",b:[],k:"cip salon giris",s:"Deneme salon metni.",d:[["Giriş","Kart ve biniş kartı gösterilir."]]}\n];\nvar KN='+JSON.stringify([{t:'Deneme boarding notu',k:'boarding binis',g:'Deneme',a:['Adımlar: A → B → C'],d:[]},{t:'Deneme bebek notu',k:'bebek inf',g:'Deneme',a:['Deneme'],d:[]}])+';\nekle("troya",["Deneme boarding notu"]);</'+'script>';
const salt=wc.getRandomValues(new Uint8Array(16)),iv=wc.getRandomValues(new Uint8Array(12)),bk=await wc.subtle.importKey('raw',new TextEncoder().encode('deneme-parola'),'PBKDF2',false,['deriveKey']),key=await wc.subtle.deriveKey({name:'PBKDF2',salt,iterations:1000,hash:'SHA-256'},bk,{name:'AES-GCM',length:256},false,['encrypt']),ct=new Uint8Array(await wc.subtle.encrypt({name:'AES-GCM',iv},key,new TextEncoder().encode(sahte))),B64=x=>Buffer.from(x).toString('base64');
await p.route(/saha\/veri\.json/,r=>r.fulfill({contentType:'application/json',body:JSON.stringify({v:1,it:1000,s:B64(salt),i:B64(iv),c:B64(ct)})}));
await p.evaluate(()=>cekAc('ara'));await p.click('#gka');await p.fill('.pp input','yanlis');await p.click('.pp button[type=submit]');await p.waitForTimeout(800);
ok('yanlış parolada notlar açılmaz',await p.evaluate(()=>NOT.length===0&&!!document.querySelector('.pp')));
await p.fill('.pp input','deneme-parola');await p.click('.pp button[type=submit]');await p.waitForTimeout(1200);
const n=await p.evaluate(()=>[NOT.length,!document.querySelector('.pp'),!document.querySelector('input[type=password]')]);ok('doğru parolayla notlar açılır, parola kutusu kapanır',n[0]===3&&n[1]&&n[2],JSON.stringify(n));
const s1=await ara('Boardlama nasıl yapılır');ok('arama GOM/TROYA notunu da getirir',s1.includes('Deneme boarding notu')&&s1.includes('Boarding (biniş) işlemi'),s1.join(' | '));
ok('arama: CIP giriş → salon notu',(await ara('CIP giriş nasıl yapılır')).includes('Deneme CIP salonu'));
/* Canlı rical ve operasyon: rical sırası, TROYA düzeni, elle sıra, satır içi düzenleme, operasyon notları, dışa aktarma */
{const q=await ctx.newPage();q.on('dialog',d=>d.accept());await q.goto('https://rokkaix.github.io/RITA/simulasyon/');await q.waitForTimeout(600);
const kq=async c=>{await q.fill('#kmt',c);await q.press('#kmt','Enter');await q.waitForTimeout(60);return q.textContent('#ekran')};
const rs=await q.evaluate(()=>ricalSira().map(e=>e.p.soy+':'+e.rol+':'+(e.rank||'')+':'+(e.bas?e.bas.p.soy:'')));
ok('rical sırası: TBMM Başkanı önce, eşi ve korumaları ardından',rs[0]==='KURTULMUS:rical:2:'&&rs[1]==='KURTULMUS:es::KURTULMUS'&&rs[2]==='DENEMEBIR:bagli::KURTULMUS'&&rs[3]==='DENEMEIKI:bagli::KURTULMUS',rs.slice(0,4).join(' '));
ok('bakanlar madde 9, bakan yardımcısı 36, korgeneral 44',rs.some(x=>x==='FIDAN:rical:9:')&&rs.some(x=>x==='EKINCI:rical:36:')&&rs.some(x=>x==='KILINC:rical:44:')&&rs.indexOf('EKINCI:rical:36:')>rs.indexOf('AKGUL:rical:21:'));
ok('danışman makamla bakana bağlanır, özel kalem ilave',rs.includes('DENEMEBES:bagli::FIDAN')&&rs.includes('DENEMEDORT:ilave::'));
ok('mükerrer (Y) ve uçmayacak en sonda, alınmaz',/AGRALI:gelmez/.test(rs[rs.length-2])&&/DENEMESEKIZ:gelmez/.test(rs[rs.length-1]));
await q.click('.sek button[data-sk=plan]');await q.click('#trd');await q.waitForTimeout(150);
const e1=await q.textContent('#ekran'),l1=await q.$eval('#liste tr',r=>r.cells[8].textContent);
ok('TROYA düzenini uygula: TROYA ve Quick Check listesi rical sırasıyla',/ 1\.KURTULMU\|N/.test(e1)&&/ 2\.KURTULMU\|D/.test(e1)&&l1==='KURTULMUS',e1.split('\n')[2]);
await q.click('#rsl tbody tr:nth-child(1) button[aria-label^="Aşağı"]');await q.waitForTimeout(100);
const r2=await q.$$eval('#rsl tbody tr td.ad',t=>t.slice(0,2).map(x=>x.textContent));
ok('▼ ile elle sıra, TROYA numarası da değişir',r2[0]==='KURTULMUS DENEME'&&r2[1]==='KURTULMUS NUMAN'&&/ 1\.KURTULMU\|D/.test(await q.textContent('#ekran'))&&/rical sırası 1 → 2/.test(await q.textContent('#gec')),r2.join(','));
const s6=await q.$eval('#rsl tbody tr:nth-child(6) td.ad',x=>x.textContent);await q.dragAndDrop('#rsl tbody tr:nth-child(6)','#rsl tbody tr:nth-child(1)');await q.waitForTimeout(150);
ok('sürükle bırak ile sıra',(await q.$eval('#rsl tbody tr td.ad',x=>x.textContent))===s6,s6);
await kq('SIRA A');ok('SIRA A alfabetik TROYA',/ 1\.AGRALI/.test(await q.textContent('#ekran')));
await q.click('#rsl button:has-text("Elle sırayı sıfırla")');await kq('SIRA R');
const bos=await q.evaluate(()=>bosKoltuk(false)[2]);await q.click('.sek button[data-sk=liste]');await q.click('#liste tr:nth-child(1) td:nth-child(9)');await q.click('#liste tr:nth-child(1) td:nth-child(4)');await q.fill('#liste .hd-in',bos);await q.press('#liste .hd-in','Enter');await q.waitForTimeout(150);
ok('Quick Check satırında koltuk düzenleme TROYA komutuyla işlenir',await q.evaluate(b=>S.pax[0].koltuk===b,bos)&&new RegExp('Quick Check · @C/3A\\*'+bos).test(await q.textContent('#gec')));
await q.click('#liste tr:nth-child(1) td:nth-child(11)');await q.fill('#liste .hd-in','2/25');await q.press('#liste .hd-in','Enter');await q.waitForTimeout(100);
ok('bagaj düzenleme TROYA satırına yansır',/ 1\.KURTULMU\|N.*2\/25/.test(await kq('VIP')));
await kq('OPS 1 APRN/REFK');const cp=await kq('CPAX');ok('OPS kodu TROYA COMMENTED PAX’ta',/OPS\/APRN\/REFK/.test(cp));
ok('geçersiz OPS kodu',/INVALID CODE/.test(await kq('OPS 1 ABCD')));
await q.click('#ekran');await q.keyboard.press('Alt+4');await q.waitForTimeout(150);const vis=await q.evaluate(()=>!document.getElementById('sk-not').hidden);
await q.selectOption('#notu .kart select',{value:'KT'});await q.waitForTimeout(100);
ok('Alt+4 notlar; karşılama durumu kartta seçilir, TROYA’ya KRS kodu düşer',vis&&/KRS\/KT/.test(await kq('CPAX'))&&/Karşılandı/.test(await q.textContent('#rsl')));
const oz=await q.evaluate(()=>ozetMetin());ok('özet metni rical sırasıyla',/1\. \[R2 ÜST DÜZEY\] KURTULMUS NUMAN/.test(oz)&&/Makam aracı aprona girecek/.test(oz)&&/Alınmaz: /.test(oz),oz.split('\n')[2]);
await q.evaluate(()=>yazdir('kart'));ok('karşılama kartı çıktısı hazırlanır',(await q.$$('#yzd .kart')).length>=17);
await q.close()}
/* Canlı Quick Check kopyası: RITA'daki yer imi verisi simülasyonda TROYA ekranı olarak açılır; değişiklikler RITA'ya gitmez */
{const K={};for(let r=1;r<=30;r++)(r<=4?'ABEF':'ABCDEF').split('').forEach(h=>{K[r+h]='bos'});['5B','7C','9D','12A'].forEach(k=>K[k]='dolu');K['2A']='bloke';K['6A']='soft';K['6F']='bos-son';K['1A']='dolu';K['8C']='dolu';delete K['8A'];
const Y=[{no:1,soyad:'DENEMEKAN',adBas:'A',koltuk:'1A',ci:true,sinif:'C',not:'!VIP! ICISLERI BAKANI',k:'DENEMEKAN|A|G1'},{no:2,soyad:'DENEMEKAN',adBas:'B',koltuk:'8C',ci:false,sinif:'Y',not:'!VIP! ICISLERI BAKANI ESI',k:'DENEMEKAN|B|G1'},{no:3,soyad:'DENEMEMV',adBas:'C',koltuk:'14D',ci:false,sinif:'Y',not:'!VIP! SIVAS MV',k:'DENEMEMV|C|'}];
await rita.evaluate(([Y,K])=>yerimiAl({kaynak:'yerimi',tur:'tam',surum:3,ucus:{no:'TK2122',tarih:'06DEC',kapi:'A5'},yolcular:Y,koltuklar:K,beklenen:3,zaman:Date.now()}),[Y,K]);await rita.waitForTimeout(1200);
const q=await ctx.newPage();q.on('dialog',d=>d.accept());await q.goto('https://rokkaix.github.io/RITA/simulasyon/');await q.waitForTimeout(1500);
const op=await q.$$eval('#senaryo optgroup[data-canli] option',o=>o.map(x=>x.value));ok('açık RITA’daki Quick Check verisi simülasyonda seçilebilir',op.includes('canli:TK2122'),op.join(','));
await q.selectOption('#senaryo','canli:TK2122');await q.waitForTimeout(300);
const e=await q.textContent('#ekran');ok('canlı kopya TROYA ekranında (.VIP ve .Q/VIP kendiliğinden)',/TK2122/.test(e)&&/\.Q\/!VIP/.test(e)&&/DENEMEKAN\/A/.test(e)&&/01A/.test(e)&&/Otomatik · \.Q\/VIP[\s\S]*Otomatik · \.VIP/.test(await q.textContent('#gec')),e.split('\n').slice(1,4).join(' / '));
const st=await q.evaluate(()=>[TIP.CANLI.biz.join('-'),TIP.CANLI.eko.join('-'),TIP.CANLI.yok.join(','),!!S.dig['5B'],S.blk['2A'],S.blk['6A'],S.blk['6F'],S.pax.length,document.getElementById('ritaya').disabled,!document.getElementById('cnb').hidden]);
ok('kabin düzeni ve koltuk durumları Quick Check haritasından',st[0]==='1-4'&&st[1]==='5-30'&&st[2]==='8A'&&st[3]&&st[4]==='blk'&&st[5]==='soft'&&st[6]==='son'&&st[7]===3,JSON.stringify(st));
ok('canlı kopyada RITA’ya gönder kapalı, CANLI KOPYA şeridi açık',st[8]&&st[9]);
const r=await q.evaluate(()=>ricalSira().map(x=>x.p.soy+':'+x.rol));ok('canlı kopyada rical sırası',r[0]==='DENEMEKAN:rical'&&r[1]==='DENEMEKAN:es',r.join(' '));
const bos=await q.evaluate(()=>bosKoltuk(true)[0]);const sc=await (async()=>{await q.fill('#kmt','@c/14d*'+bos.toLowerCase());await q.press('#kmt','Enter');await q.waitForTimeout(100);return q.textContent('#ekran')})();
ok('komut canlı kopyada çalışır',/OK/.test(sc)&&await q.evaluate(b=>S.pax[2].koltuk===b,bos));
const rq=await rita.evaluate(()=>{const s=QCK.sy&&QCK.sy.TK2122;return s?[...s.r.values()].map(y=>y.koltuk).join(','):'yok'});ok('simülasyondaki değişiklik RITA’ya gitmez',rq==='1A,8C,14D',rq);
await rita.evaluate(([Y,K])=>{Y[2].koltuk='15D';yerimiAl({kaynak:'yerimi',tur:'tam',surum:3,ucus:{no:'TK2122',tarih:'06DEC'},yolcular:Y,koltuklar:K,beklenen:3,zaman:Date.now()})},[Y,K]);await q.waitForTimeout(1500);
ok('değişiklik yapılmışsa yeni veri üzerine yazmaz, Güncelle önerir',await q.evaluate(b=>S.pax[2].koltuk===b,bos)&&/Güncelle/.test(await q.textContent('#cnb')));
await q.click('#cnb button');await q.waitForTimeout(200);ok('Güncelle Quick Check’in son hâlini açar',await q.evaluate(()=>S.pax[2].koltuk==='15D'));
/* her yeni Quick Check uçuşunda simülasyon o uçuşa geçer (simülasyonda değişiklik yapılmış olsa da) ve .Q/VIP ekranı açılır; yeni sayfa gelince ekran yenilenir */
await q.evaluate(()=>{S.deg=1});
const Y2=n=>({no:n,soyad:'DENEMEYENI'+'ABCDE'[n-1],adBas:'D',koltuk:(n+10)+'C',ci:false,sinif:'Y',not:'!VIP! DENEME KURUMU',k:'DENEMEYENI'+'ABCDE'[n-1]+'|D|'});
await rita.evaluate(([y1,y2])=>yerimiAl({kaynak:'yerimi',tur:'tam',surum:12,ucus:{no:'TK2141',tarih:'06DEC'},yolcular:[y1,y2],koltuklar:null,beklenen:3,zaman:Date.now()}),[Y2(1),Y2(2)]);await q.waitForTimeout(1500);
const e2=await q.evaluate(()=>({c:S.canli,t:document.getElementById('ekran').textContent}));
ok('yeni Quick Check uçuşu: simülasyon kendiliğinden geçer, .Q/VIP açılır',e2.c==='TK2141'&&/TK2141/.test(e2.t)&&/\.Q\/!VIP\s+2 PAX/.test(e2.t)&&/DENEMEYENIB/.test(e2.t),JSON.stringify(e2).slice(0,200));
await rita.evaluate(([y3])=>yerimiAl({kaynak:'yerimi',tur:'tam',surum:12,ucus:{no:'TK2141',tarih:'06DEC'},yolcular:[y3],koltuklar:null,beklenen:3,zaman:Date.now()}),[Y2(3)]);await q.waitForTimeout(1500);
ok('ikinci sayfa gelince TROYA ekranı kendiliğinden yenilenir',/\.Q\/!VIP\s+3 PAX/.test(await q.textContent('#ekran'))&&/DENEMEYENIC/.test(await q.textContent('#ekran')));
const kq2=async c=>{await q.fill('#kmt',c);await q.press('#kmt','Enter');await q.waitForTimeout(100);return q.textContent('#ekran')};
ok('.q/vip (ünlemsiz, küçük harf) çalışır',/\.Q\/!VIP\s+3 PAX/.test(await kq2('.q/vip')));
await kq2('.vip');await rita.evaluate(([y4])=>yerimiAl({kaynak:'yerimi',tur:'tam',surum:12,ucus:{no:'TK2141',tarih:'06DEC'},yolcular:[y4],koltuklar:null,beklenen:4,zaman:Date.now()}),[Y2(4)]);await q.waitForTimeout(1500);
ok('kullanıcı komut yazdıysa yeni sayfa ekranını değiştirmez',/\.VIP\s+SALONA GELEN/.test(await q.textContent('#ekran'))&&await q.evaluate(()=>S.pax.length===4));
const rj=await rita.evaluate(()=>yerimiAl({kaynak:'yerimi',tur:'tam',demo:1,surum:3,ucus:{no:'TK2122',tarih:'06DEC'},yolcular:[{no:1,soyad:'SAHTE',adBas:'X',koltuk:'1A',not:'!VIP!',k:'SAHTE|X|'}],beklenen:1,zaman:Date.now()}));
ok('RITA, simülasyon/deneme sayfasından gerçek uçuş numarasıyla gelen veriyi reddeder',rj===false);
/* Rical eğitimi: yapıştırılan Quick Check / TROYA verisi, VIP süzme, rical sırası, kartlar, canlı sayfa birikimi */
const eg=await q.evaluate(()=>{baslat('ankara','B738');const H=['#','Pnr','GK','Klt','CT','Güv','CI','S','Yolcu Soyadı','Ad','Bgj','C'],L=[H.join('\t')];S.pax.forEach((x,i)=>L.push([i+1,'AB'+(100+i)+'C','',x.koltuk?k3(x.koltuk):'','','',x.ci?'✔':'',x.sinif,x.soy,x.ad,'2/46',x.not+(i===0?' PRIO WCHR':'')].join('\t')));L.push(['99','ZZ999X','','29C','','','','Y','NORMAL','YOLCU','1/20','CAM KENARI'].join('\t'));
 const tsv='TK2122 Yolcu Listesi\n'+L.join('\n'),tr=EKR.baslik+'\n'+cPax().join('\n'),o=qcAyristir(tsv);egKur(o,0);skAc('egitim');const r={v:o.satir.filter(x=>x.vip).length,top:o.satir.length,dig:!!S.dig['29C'],ssr:S.pax[0].ssr.join(','),etk:S.pax[0].etk.length,kart:document.querySelectorAll('.egk').length,harita:document.querySelectorAll('.egs').length,ilk:EGA[0].p.soy+':'+EGA[0].rol+':'+EGA[0].rank};r.trs=S.trSira;r.ekr=$('ekran').textContent;calistir('|'+S.pax.filter(x=>x.soy===EGA[0].p.soy&&x===EGA[0].p)[0].koltuk);r.di=$('ekran').textContent;calistir('RCL');r.rcl=$('ekran').textContent;r.btn=!$('qcy-k').hidden&&!!document.querySelector('section .qcy #eg-ac');
 const t=qcAyristir(tr);r.tr=t.satir.length+':'+t.satir[0].soy+':'+t.satir[0].koltuk+':'+/MV/.test(t.satir[0].not);
 const ilk=EGA[2].p.id;egOynat(ilk,-1);r.tasi=EGA[1].p.id===ilk;return r});
ok('rical eğitimi: Quick Check tablosundan yalnız VIP alınır',eg.v===eg.top-1&&eg.dig,JSON.stringify(eg));
ok('rical eğitimi: SSR ve bagaj etiketi okunur',eg.ssr.indexOf('WCHR')>=0&&eg.etk===1,eg.ssr);
ok('rical eğitimi: kart ve kuşbakışı harita rical sırasıyla',eg.kart===eg.v&&eg.harita>=eg.v-2&&eg.ilk==='KURTULMUS:rical:2',eg.ilk);
ok('rical eğitimi: TROYA COMMENTED PAX ayrıştırılır',/^\d+:AGRALI:1F:true$/.test(eg.tr),eg.tr);
ok('rical eğitimi: elle sıra değişir',eg.tasi);
ok('rical eğitimi: Quick Check verisi TROYA ekranında rical sırasıyla',eg.trs==='rical'&&/CHECK-IN BY VIP[\s\S]*\n  1\.KURTULMU/.test(eg.ekr)&&eg.btn,eg.ekr.slice(0,200));
ok('rical eğitimi: TROYA yolcu bilgisinde rical, koltuk, bağlılar',/RICAL     : 1\. SIRA · MADDE 2/.test(eg.di)&&/KOLTUK    : .*BUSINESS/.test(eg.di)&&/BAGLILAR/.test(eg.di),eg.di);
ok('rical eğitimi: RCL ekranı rical sırası ve koltuk konumu',/RICAL SIRASI[\s\S]*1\.KURTULMUS\/[\s\S]*R2 UST/.test(eg.rcl),eg.rcl.slice(0,300));
const egc=await q.evaluate(()=>{const Y=(n,s,k,nt,c,ci)=>({no:n,soyad:s,adBas:'A',koltuk:k,sinif:c||'Y',ci:!!ci,not:nt,k:s+'|A|'});canliAl({kaynak:'yerimi',tur:'tam',ucus:{no:'TK2140'},beklenen:4,yolcular:[Y(1,'KAYA','02A','!VIP! ADALET BAKANI','C'),Y(2,'KAYA','02B','!VIP! ADALET BAKANI ESI','C')],koltuklar:Object.fromEntries(koltuklar('B738').map(k=>[k,'bos']))});canliKur('TK2140');skAc('egitim');
 egOynat(EGA[1].p.id,-1);const a=EGA.map(e=>e.p.soy+':'+e.rol).join(' ');canliAl({kaynak:'yerimi',tur:'tam',ucus:{no:'TK2140'},beklenen:4,yolcular:[Y(3,'DEMIR','07C','!VIP! ADALET BAKANI KORUMASI','Y',1),Y(4,'SAHIN','08D','!VIP! SIVAS MV')]});
 return{a:a,b:EGA.map(e=>e.p.soy+':'+e.rol).join(' '),kay:document.getElementById('eg-kay').textContent}});
ok('rical eğitimi: canlı Quick Check 2. sayfa gelince kendiliğinden eklenir, elle sıra korunur',/^KAYA:es /.test(egc.b)&&/DEMIR:bagli/.test(egc.b)&&/SAHIN:rical/.test(egc.b)&&egc.b.split(' ').length===4&&/4 \/ 4 satır/.test(egc.kay),egc.a+' → '+egc.b);
await q.close()}
console.log('err',er);await b.close()})();
