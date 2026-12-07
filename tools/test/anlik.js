/* yeni denetimler: canlı uyarılar, sefer doğrulama, elle yolcu, yerel gün, çakışma */
const{chromium}=require('playwright');(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:1366,height:900}});const er=[];p.on('pageerror',e=>er.push(e.message));p.on('dialog',d=>d.accept());
await p.goto((process.env.BASE||'http://localhost:8765')+'/');await p.waitForTimeout(900);await p.evaluate(()=>enter('admin'));await p.waitForTimeout(500);
await p.addScriptTag({content:require('fs').readFileSync(require('path').join(__dirname,'deneme_ucus.js'),'utf8')});await p.evaluate(()=>{A.demo();tab='ucus';render()});await p.waitForTimeout(500);
const ok=(a,v,x)=>console.log((v?'OK ':'HATA ')+a+(x!=null?' · '+x:''));
const r=await p.evaluate(()=>{const R={};
 R.v1=JSON.stringify(sefDogrula('tk 0056','ist esb','1800'));R.v2=sefDogrula('2190','','9.5').saat;R.v3=sefDogrula('TKX','IST-ESB','18:00').hata;R.v4=sefDogrula('TK1','ISTIST','18:00').hata;R.v5=sefDogrula('TK1','IST-ESB','25:00').hata;
 const f=D.cur,h=f.split(' ').pop(),now=new Date(),t=new Date(now.getTime()+40*6e4),hh=String(t.getHours()).padStart(2,'0')+':'+String(t.getMinutes()).padStart(2,'0');
 /* sahte canlı kayıt: rötar + kapı */LIVE=LIVE||{ucuslar:{}};LIVE.ucuslar=LIVE.ucuslar||{};const no=flNo(f),hat=hatOf(f);LIVE.ucuslar.x={no,hat,kalkis:h,durum:'Planlandı',durum_kod:'S',gecikme:35,tahmini:hh,kapi:'F5A'};LIVE._k=null;
 R.d1=ucusDikkat().map(x=>x[1]).join(' | ');LIVE.ucuslar.x.kapi='F7';LIVE._k=null;R.d2=ucusDikkat().map(x=>x[1]).join(' | ');
 LIVE.ucuslar.x.durum_kod='C';LIVE._k=null;R.d3=ucusDikkat().map(x=>x[1]).join(' | ');R.gun=gunYerel();return R});
ok('sefer no/hat/saat düzeltilir',r.v1==='{"no":"TK56","hat":"IST-ESB","saat":"18:00"}',r.v1);ok('9.5 → 09:05',r.v2==='09:05',r.v2);ok('hatalı no reddedilir',!!r.v3);ok('aynı kalkış-varış reddedilir',!!r.v4);ok('25:00 reddedilir',!!r.v5);
ok('rötar uyarısı',/Rötar \+35/.test(r.d1),r.d1);ok('personel uyarısı',/Personel atanmadı/.test(r.d1));ok('kapı değişti',/Kapı değişti: F5A → F7/.test(r.d2),r.d2);ok('iptal',/iptal/.test(r.d3)&&!/Personel atanmadı/.test(r.d3),r.d3);
/* elle yolcu: rehberdeki ad unvansız yazılınca rehber kaydı */
const mv=await p.evaluate(()=>{const x=people().find(x=>/Milletvekili/.test(x.t||'')&&!x.o&&x.r<300&&!ppl().some(p=>nk(p.n)===nk(x.n))&&addResults(x.n).filter(y=>nk(y.n)===nk(x.n)).length===1);A.manual();$('f-n').value=x.n.toLocaleLowerCase('tr');A.manualSave();const p=ppl().find(p=>nk(p.n)===nk(x.n));return{n:x.n,r:p&&p.rank,sub:p&&p.sub}});
ok('elle yazılan rehber kişisi rical sırası alır',mv.r&&mv.r<300,JSON.stringify(mv));
const tek=await p.evaluate(()=>{A.manual();$('f-n').value='Ahmet';const n=ppl().length;A.manualSave();return ppl().length===n});ok('tek kelimelik ad reddedilir',tek);
/* sefer ekleme: tekrar aynı uçuş */const fl=await p.evaluate(()=>{A.flightAdd();$('f-fn').value='tk 9876';$('f-rt').value='ist esb';$('f-tm').value='2310';A.flightSave();const a=D.F.filter(f=>/^TK9876 IST-ESB 23:10$/.test(f)).length;A.flightAdd();$('f-fn').value='9876';$('f-rt').value='IST-ESB';$('f-tm').value='23.10';A.flightSave();return[a,D.F.filter(f=>/^TK9876 /.test(f)).length,D.cur]});
ok('elle sefer biçimlenir ve iki kez eklenmez',fl[0]===1&&fl[1]===1&&fl[2]==='TK9876 IST-ESB 23:10',fl.join(' / '));
console.log('err',er);await b.close()})();
