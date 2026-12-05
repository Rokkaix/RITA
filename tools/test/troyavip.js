/* RITA otomatik kontrolü — Karşılama: TROYA "CHECK-IN BY VIP" ekranı okuması, satırın tamamı alınır. Veri uydurmadır. Depoya yazmaz. */
const BASE=process.env.BASE||'http://localhost:8765';
const{chromium}=require('playwright');(async()=>{const b=await chromium.launch();const p=await b.newPage();const er=[];p.on('pageerror',e=>er.push(e.message));
await p.goto(BASE+'/');await p.waitForTimeout(900);await p.evaluate(()=>enter('admin'));await p.waitForTimeout(300);
/* OCR çıktısındaki tipik bozulmalar: satır başı izleri, bozuk "IST C", bitişik "|", O/l karışık koltuk */
const T=['TK9990 O4DEC ESB **/CHECK-IN BY VIP/**     0 F6 C16 Y',
'1.DENEMEA    H IST C *      02D-F 1/17      HATICE   6N      S K',
'2 .DENEMEB T IST VY *      09A-M 0/0       TUNCER   6N      Ss K',
'3 .DENEMEC     ER ESTE VAR      16K-F 1/17      FIRDEVS 6N    @AS K',
'5 . DENEMED    H IST Y * BF2 O09B-M 0/0       HASAN    6N      S K',
'8 .DENEMEEZ|B IST Y *      20B-M 1/22      BINABDUL |6N    @ S K',
'|     9 . DENEMEF   D IST Y *      20J-M 0/0       DUHAN    6N       K',
'10.DENEMEG E IST Y =      21J-M 0/0      ERHAN    6N     S K',
'\\    11 .DENEMEH  TESTE CGC *     O01K-M 0/0      ISMAIL|6N     S K',
'|    12 .DENEMEI     F IST Y * CB2  O9E-M 0/0      FAZIL    6N    AS K',
'16 .DENEMEJ      M IST C *      O1lE-M 0/0      MEHMET   60     S K',
'18 .DENEMEK     M IST C *      0O1F-M 0/0      MUSTAFA 6N     S K',
'RE LA Live Production System too SSCS a'].join('\n');
const L=await p.evaluate(t=>krTroyaVip(t),T);const ok=(a,v,x)=>console.log((v?'OK ':'HATA ')+a+(x!=null?' · '+x:''));
ok('tüm satırlar okundu',L.length===11,L.length+' / 11');
const s=n=>L.find(x=>new RegExp(n,'i').test(x.replace(/ç/g,'c')))||'';
ok('satır başı izi ve bitişik |',/^Binabdul Denemeez 20B$/i.test(s('denemeez')),s('denemeez'));
ok('bozuk IST C satırı alınır',/16K$/.test(s('denemec')),s('denemec'));
ok('koltuk O09B → 9B, O01K → 1K, O9E → 9E',/ 9B$/.test(s('denemed'))&&/ 1K$/.test(s('denemeh'))&&/ 9E$/.test(s('denemei')));
ok('business O1lE → 1E, 0O1F → 1F',/ 1E$/.test(s('denemej'))&&/ 1F$/.test(s('denemek')),s('denemej')+' / '+s('denemek'));
ok('ad koltuktan sonra',/^Mehmet /.test(s('denemej'))&&/^Fazil /i.test(s('denemei')));
ok('alt bilgi satırı alınmaz',!L.some(x=>/live|production/i.test(x)));
console.log('err',er);await b.close()})();
