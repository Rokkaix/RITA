#!/usr/bin/env python3
"""RITA günlük kontrolü — tek komut, kısa sonuç.

Siteyi kurar, deneme uçuşunu yalnız yerel kopyaya ekler, _site'ı yerelde sunar ve
tools/test/ altındaki kontrolleri sırayla çalıştırır. Uzun çıktıları burada süzer;
ekrana yalnız özet ve en fazla 5 sorun satırı yazar. Hiçbir şeyi depoya yazmaz.

Kullanım:  python3 tools/bakim_kontrol.py [--rg]
  --rg   Resmî Gazete fihristini son 2 gün için de dener (yalnız okuma, kayıt yazmaz).
Çıkış kodu: 0 sorun yok, 1 sorun var.
"""
import json, os, re, socket, subprocess, sys, tempfile, time, datetime as dt

KOK = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
TEST = os.path.join(KOK, 'tools', 'test')
OUT = tempfile.mkdtemp(prefix='rita-kontrol-')
TR = dt.timezone(dt.timedelta(hours=3))

# test adı → (dosya, süre sınırı sn, geçme koşulu)
TESTLER = [
    ('Uygulama taraması', 'tara.js', 300, lambda o: 'HATA YOK' in o),
    ('Telefon görünümü', 'telefon.js', 300, lambda o: 'sorun yok' in o),
    ('Yer imi takibi', 'ytakip.js', 200, lambda o: 'KALDI' not in o and 'hatalar: yok' in o),
    ('Quick Check defteri', 'defter.js', 150, lambda o: 'err []' in o and 'pax2' in o),
    ('Plan kilidi', 'kilit.js', 150, lambda o: 'err []' in o and 'QC adı sayısı: 0' in o),
    ('Rical ve koltuk', 'rical.js', 150, lambda o: 'err []' in o and 'HATA' not in o and o.count('OK ') >= 16),
    ('Eşler yan yana', 'es.js', 120, lambda o: 'err []' in o and 'HATA' not in o and o.count('OK ') >= 4),
    ('Business upgrade simülasyonu', 'upg.js', 150, lambda o: 'err []' in o and 'HATA' not in o and o.count('OK ') >= 11),
    ('Upgrade simülasyonu ESB', 'upgesb.js', 150, lambda o: 'err []' in o and 'HATA' not in o and o.count('OK ') >= 7),
    ('Korumalar önde', 'koruma.js', 90, lambda o: 'err []' in o and 'HATA' not in o and 'OK ' in o),
    ('Saha kaydı ve sorun bildir', 'saha.js', 90, lambda o: 'err []' in o and 'HATA' not in o and o.count('OK ') >= 7),
    ('Kural Paneli', 'kural.js', 150, lambda o: 'err []' in o and 'HATA' not in o and o.count('OK ') >= 13),
    ('Quick Check örnekleri', 'qcornek.js', 120, lambda o: 'err []' in o and 'HATA' not in o and o.count('OK ') >= 10),
    ('Quick Check örnekleri 2', 'qcornek2.js', 120, lambda o: 'err []' in o and 'HATA' not in o and o.count('OK ') >= 6),
    ('Makamdan rical', 'qcmakam.js', 120, lambda o: 'err []' in o and 'HATA' not in o and o.count('OK ') >= 10),
    ('Makam tablosu', 'makam.js', 90, lambda o: 'err []' in o and 'HATA' not in o and o.count('OK ') >= 2),
    ('Yer imi sayfa kayması', 'ysayfa.js', 150, lambda o: 'err []' in o and 'HATA' not in o and o.count('OK ') >= 12),
    ('Ekran görüntüsü sayfaları', 'ekran.js', 120, lambda o: 'err []' in o and 'HATA' not in o and o.count('OK ') >= 17),
    ('TROYA VIP listesi okuma', 'troyavip.js', 60, lambda o: 'err []' in o and 'HATA' not in o and o.count('OK ') >= 7),
    ('TROYA metni yapıştırma', 'troyametin.js', 60, lambda o: 'err []' in o and 'HATA' not in o and o.count('OK ') >= 13),
    ('TROYA açıklamalı liste', 'troyayorum.js', 90, lambda o: 'err []' in o and 'HATA' not in o and o.count('OK ') >= 20),
    ('TROYA ekranını izle', 'trizle.js', 240, lambda o: 'HATA' not in o and o.count('OK ') >= 15),
    ('TROYA komut defteri', 'trkomut.js', 240, lambda o: 'HATA' not in o and o.count('OK ') >= 18),
    ('Simülasyonda gerçek TROYA', 'simtroya.js', 240, lambda o: 'err []' in o and 'HATA' not in o and o.count('OK ') >= 23),
    ('Dış bağlantı yalnız girişle', 'disbag.js', 120, lambda o: 'HATA' not in o and o.count('OK ') >= 10),
    ('Ortak bilgisayar', 'ortak.js', 300, lambda o: 'HATA' not in o and o.count('OK ') >= 29),
    ('40 kişilik 4 sayfa', 'qc40.js', 180, lambda o: 'err []' in o and 'HATA' not in o and o.count('OK ') >= 4),
    ('Anlık değişiklik ve giriş doğrulama', 'anlik.js', 90, lambda o: 'err []' in o and 'HATA' not in o and o.count('OK ') >= 12),
    ('Uçak takip motoru', 'motor.js', 150, lambda o: 'err []' in o and 'HATA' not in o and o.count('OK ') >= 32),
    ('Uçak takip eşitleme', 'esitle.js', 90, lambda o: 'HATA' not in o and o.count('OK ') >= 7),
    ('Simülasyon', 'simulasyon.js', 180, lambda o: 'err []' in o and 'HATA' not in o and o.count('OK ') >= 12),
    ('Karşılama fotoğrafı', 'karsilama.js', 300, lambda o: 'err []' in o and o.count('isim okundu') >= 2 and '3A Veli Can' in o and 'oto tamam' in o),
]


def port_acik(p):
    with socket.socket() as s:
        return s.connect_ex(('127.0.0.1', p)) == 0


def kur():
    subprocess.run([sys.executable, os.path.join(KOK, 'tools', 'build_site.py')], cwd=KOK,
                   check=True, stdout=subprocess.DEVNULL)
    site = os.path.join(KOK, '_site', 'index.html')
    s = open(site, encoding='utf-8').read()
    f = open(os.path.join(TEST, 'deneme_ucus.js'), encoding='utf-8').read()
    i = s.rfind('</body>')
    s = (s[:i] if i > 0 else s) + '<script>' + f + '</script>' + (s[i:] if i > 0 else '')
    open(site, 'w', encoding='utf-8').write(s)


def sun():
    if port_acik(8765):
        return None
    p = subprocess.Popen([sys.executable, '-m', 'http.server', '8765', '--directory', os.path.join(KOK, '_site')],
                         stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
    for _ in range(40):
        if port_acik(8765):
            break
        time.sleep(0.25)
    return p


def yas(yol, alan):
    try:
        j = json.load(open(os.path.join(KOK, yol), encoding='utf-8'))
        v = j.get(alan)
        if not v:
            return None
        t = dt.datetime.fromisoformat(str(v)[:16])
        if t.tzinfo is None:
            t = t.replace(tzinfo=TR)
        return (dt.datetime.now(TR) - t).total_seconds() / 3600
    except Exception:
        return None


def veri():
    S = []
    u = yas('data/ucuslar.json', 'guncelleme')
    if u is None or u > 1:
        S.append('Uçuş verisi eski: ' + ('okunamadı' if u is None else f'{u:.1f} saat'))
    t = yas('data/tbmm.json', 'alindi')
    if t is None or t > 48:
        S.append('TBMM listesi eski: ' + ('okunamadı' if t is None else f'{t/24:.1f} gün'))
    try:
        r = subprocess.run(['git', 'log', '-1', '--format=%ct', '--', 'data/fotolar.json'], cwd=KOK,
                           capture_output=True, text=True).stdout.strip()
        g = (time.time() - int(r)) / 86400 if r else None
        if g is None or g > 2:
            S.append('Fotoğraf verisi eski: ' + ('bilinmiyor' if g is None else f'{g:.1f} gün'))
    except Exception:
        pass
    return S


def rg():
    gun = ' '.join((dt.datetime.now(TR) - dt.timedelta(days=i)).strftime('%Y%m%d') for i in (1, 0))
    env = dict(os.environ, RG_GUNLER=gun, RG_KURU=gun)
    try:
        o = subprocess.run([sys.executable, os.path.join(KOK, 'tools', 'resmi_gazete.py')], cwd=KOK, env=env,
                           capture_output=True, text=True, timeout=300).stdout
    except subprocess.TimeoutExpired:
        return ['Resmî Gazete: zaman aşımı']
    var = [l.strip() for l in o.splitlines() if 'ATAMA geçiyor: True' in l]
    return ['Resmî Gazete atama bölümü var: ' + ', '.join(v.split(':')[0] for v in var)] if var else []


def main():
    t0 = time.time()
    sorun, gecen = [], 0
    kur()
    srv = sun()
    try:
        for ad, dosya, sure, kosul in TESTLER:
            try:
                r = subprocess.run(['node', os.path.join(TEST, dosya)], cwd=OUT, env=dict(os.environ, OUT=OUT),
                                   capture_output=True, text=True, timeout=sure)
                o = (r.stdout or '') + (r.stderr or '')
                if r.returncode == 0 and kosul(o):
                    gecen += 1
                else:
                    son = [l for l in o.strip().splitlines() if l.strip()][-1:] or ['çıktı yok']
                    sorun.append(f'{ad}: {son[0][:160]}')
            except subprocess.TimeoutExpired:
                sorun.append(f'{ad}: zaman aşımı ({sure} sn)')
        bilgi = veri()
        if '--rg' in sys.argv:
            bilgi += rg()
    finally:
        if srv:
            srv.terminate()
        subprocess.run([sys.executable, os.path.join(KOK, 'tools', 'build_site.py')], cwd=KOK,
                       stdout=subprocess.DEVNULL)  # deneme uçuşu yerel kopyadan da kalksın
    print(f'RITA kontrol: {gecen}/{len(TESTLER)} test geçti · {len(sorun)} sorun · {len(bilgi)} veri notu · {time.time()-t0:.0f} sn')
    for s in (sorun + bilgi)[:5]:
        print(' - ' + s)
    if len(sorun + bilgi) > 5:
        print(f' - (+{len(sorun + bilgi) - 5} satır daha)')
    sys.exit(1 if sorun else 0)


if __name__ == '__main__':
    main()
