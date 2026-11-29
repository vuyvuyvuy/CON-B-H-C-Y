# Ảnh chụp bài AMBOSS (PDF screencapture) → khối HTML cho app M2. Bảng (khung viền xám) giữ thành ảnh webp.
# 1) pdfimages -j bai.pdf P ; cắt cột chữ rộng 910px: x 540–1450 (690–1600 nếu thanh mục lục trái đang mở)
#    → P-00N-col.png ; 2) OMP_THREAD_LIMIT=1 tesseract P-00N-col.png P-00N-col -l deu --psm 4 tsv
# 3) python3 -I ocr-amboss.py P "<tên chương>" out.json → ghi txt/<id>-0 {ch,k,blocks} + kap {nb,words,nchunk}
import csv, sys, glob, json, re, html, statistics, io, base64
from PIL import Image
E = html.escape
def spans(png):
    im = Image.open(png).convert('RGB'); W, H = im.size; px = im.load(); out = []; cur = None
    for y in range(H):
        g = False
        for x in range(0, 16):
            r, gg, b = px[x, y]
            if 150 < r < 238 and max(r, gg, b) - min(r, gg, b) < 26 and b >= r: g = True; break
        if g and cur is None: cur = y
        if not g and cur is not None:
            if out and cur - out[-1][1] <= 8: cur = out.pop()[0]
            if y - cur > 55: out.append((cur, y))
            cur = None
    if cur is not None and H - cur > 55: out.append((cur, H))
    return [(a, b, 'tbl' if b - a > 150 or b == H or a == 0 else 'gal') for a, b in out]
def crop(png, y0, y1):
    im = Image.open(png).convert('RGB').crop((0, max(0, y0 - 46), 910, y1 + 4))
    for q in (70, 55, 45):
        b = io.BytesIO(); im.save(b, 'WEBP', quality=q)
        if b.tell() < 140e3: break
    return 'data:image/webp;base64,' + base64.b64encode(b.getvalue()).decode()
def lines(prefix):
    out = []
    for f in sorted(glob.glob(prefix + '-00?-col.tsv')):
        L = {}
        for r in csv.DictReader(open(f), delimiter='\t', quoting=csv.QUOTE_NONE):
            if r['level'] != '5' or not r['text'].strip(): continue
            k = (r['block_num'], r['par_num'], r['line_num'])
            d = L.setdefault(k, {'w': [], 'h': [], 'c': [], 'top': int(r['top']), 'left': int(r['left'])})
            d['w'].append(r['text']); d['h'].append(int(r['height'])); d['c'].append(float(r['conf']))
        sp = spans(f.replace('.tsv', '.png')) if IMG else []
        done = set()
        for d in sorted(L.values(), key=lambda d: d['top']):
            hit = next((z for z in sp if z[0] - 50 <= d['top'] <= z[1] + (70 if z[2] == 'gal' else 0)), None)
            if hit:
                if hit[2] == 'tbl' and hit not in done: done.add(hit); out.append({'img': crop(f.replace('.tsv', '.png'), *hit[:2]), 't': '', 'h': 0, 'top': hit[0], 'left': 0, 'conf': 100, 'pg': f})
                continue
            hs = sorted(d['h']); out.append({'t': ' '.join(d['w']), 'h': hs[len(hs)//2], 'top': d['top'], 'left': d['left'], 'conf': sum(d['c'])/len(d['c']), 'pg': f})
    return out
IMG = True
UI = re.compile(r'(EINKLAPPEN|NOTIZEN|FEEDBACK|Zuletzt bearbeitet|Redaktionsprinzipien|MediCoach|Fragen \|.*Anki|Praxisinhalte|Examenswissen|^Quiz$|Wenn nicht anders angegeben, beziehen)', re.I)
BUL = re.compile(r'^(\*_|[«»•*+·.©°®=>o◦▪■□\-–]|[«»•*+·©°®]{2})\s+(?=\S)')
TAIL = re.compile(r'(\s+([©@®&|\])}\[]+\S{0,2}|\[\w{0,3}|[A-Z]{2}|jr|a|re|r|ne|\(?\d?\)?[©@®]))+\s*$')
STOP = re.compile(r'^(Quellen|Tipps|Interessante Fälle|Repetitorium|Meditricks)')
JUNK = {'DAR','RAN','Dan','n','DA','b','nA','RA','DA','Dr','jr','Ran','AA','RD','en','re','r','a','an','ne','A','R','Rn','nn','rn','Cam','DE'}
SEC = ['Zusammenfassung','Definition','Epidemiologie','Ätiologie','Klassifikation','Pathophysiologie','Symptomatik','Symptome/Klinik','Diagnostik','Differenzialdiagnosen','Therapie','Komplikationen','Prognose','Prävention','Grundlagen','Indikation','Befundung','Ableitungen']
def head(t):
    import difflib
    h = re.sub(r'^[a-z]\s+', '', head0(t))
    if h in SEC or ' ' in h or '-' in h: return h
    lo = {x.lower(): x for x in SEC}; m = [lo[x] for x in difflib.get_close_matches(h.lower(), list(lo), 1, 0.5)]
    garbage = re.search(r'\d|[A-Z].*[A-Z]{2}', h[1:]) or h in ('Tharania',)
    return m[0] if m and garbage else h
def head0(t):
    t = re.sub(r'^[^\wÄÖÜ(]+', '', t)
    t = re.split(r'\s+[ı:>=»\[|©@®&%]', t)[0]
    w = t.split()
    while len(w) > 1 and (w[-1] in JUNK or not re.search(r'\w', w[-1])): w.pop()
    return ' '.join(w)
FIX = [(r'\b(III|111|Ill|lll|1II|I11|11I|IIl|Il1)\s?°', 'III°'), (r'\b(II|11|Il|ll|1l|I1|l1)\s?°', 'II°'),
       (r'\b(Klasse|Grad|Typ|Stadium) (Ill|lll|111)\b', r'\1 III'), (r'\b(Klasse|Grad|Typ|Stadium) (Il|ll|11)\b', r'\1 II'),
       (r'\s*[©®@]+\)?(?=[\s<,.;:]|$)', ''), (r'\bInder\b', 'In der'), (r'\bBeieinem\b', 'Bei einem'), (r'(^|>)[‚,]\s?(?=\w)', r'\1'),
       (r'\s{2,}', ' '), (r'\s+([,.;:!?])', r'\1')]
def fix(b):
    for a, c in FIX: b = re.sub(a, c, b)
    return b
def tail(t, head=False):
    t = re.sub(r'\s+[©@®&|\]\[)]+\)?\s*$', '', t)
    if head: t = TAIL.sub('', t)
    return t.strip()
def build(prefix, title):
    raw_ls = lines(prefix); ls = []; nh = False
    for l in raw_ls:
        if l.get('img'): ls.append(l); continue
        if re.search(r'EINKLAPPEN|MediCoach', l['t']): nh = True; continue
        if nh and re.search(r'\w{3}', l['t']): l['sec'] = True; nh = False; ls.append(l); continue
        nh = False if re.search(r'\w{3}', l['t']) else nh
        if UI.search(l['t']) or l['h'] < 9 or '...' in l['t'] or '…' in l['t']: continue
        if l['conf'] < 30 or (l['conf'] < 45 and len(l['t']) >= 40): continue
        ls.append(l)
    ls = [l for l in ls if not (l['t'].strip().startswith(title) and l['h'] >= 20)]
    med = statistics.median(l['h'] for l in ls if not l.get('img'))
    out, para, lst, box = [], [], [], None
    def fpara():
        nonlocal para
        if para: out.append('<p>' + E(' '.join(para)) + '</p>'); para = []
    def flist():
        nonlocal lst
        if not lst: return
        # lst: [(level, text)] → <ul> lồng nhau, mỗi mục cấp 1 một khối
        def render(items):
            s, i = '', 0
            while i < len(items):
                lv, t = items[i]; j = i + 1
                while j < len(items) and items[j][0] > lv: j += 1
                kids = items[i+1:j]
                s += '<li>' + E(t) + ('<ul>' + render([(a, b) for a, b in kids]) + '</ul>' if kids else '') + '</li>'; i = j
            return s
        # nâng cấp thấp nhất thành 1
        m = min(a for a, _ in lst); items = [(a - m + 1, b) for a, b in lst]
        cur = []
        for it in items:
            cur.append(it)
        if cur: out.append('<ul>' + render(cur) + '</ul>')
        lst = []
    def fbox():
        nonlocal box
        if box and box[1]: out.append('<p><b>' + box[0] + ':</b> ' + E(' '.join(box[1])) + '</p>')
        box = None
    def flush(): fpara(); flist(); fbox()
    def add(arr, t):
        if arr and arr[-1].endswith('-') and t[:1].islower(): arr[-1] = arr[-1][:-1] + t
        else: arr.append(t)
    prev = None
    for l in ls:
        if l.get('img'): flush(); out.append('<figure><img src="' + l['img'] + '" alt="Bảng AMBOSS"></figure>'); prev = None; continue
        raw = l['t'].strip(); t = tail(raw)
        if not re.search(r'\w{2}', t): prev = l; continue
        gap = prev and prev['pg'] == l['pg'] and l['top'] - prev['top'] > 2.2 * med
        mb = re.match(r'^\W{0,2}\s*(Merke|Cave|Tipp|Praxistipp|Hinweis)\s*\W{0,3}$', t)
        if mb: flush(); box = [mb.group(1), []]; prev = l; continue
        if l.get('sec'):
            flush(); h = head(raw)
            if STOP.match(h): break
            out.append('<h2>' + E(h) + '</h2>'); prev = l; continue
        if l['h'] >= 19 and len(t) < 80 and not BUL.match(t) and l['left'] < 15 and l['conf'] >= 70:
            flush(); h = head(raw)
            if STOP.match(h): break
            out.append('<h3>' + E(h) + '</h3>'); prev = l; continue
        if box is not None:
            if l['left'] >= 15 and not BUL.match(t) and (not gap or not box[1]): add(box[1], t); prev = l; continue
            fbox()
        m = BUL.match(t)
        if m:
            fpara(); lv = 1 if l['left'] < 15 else 2 if l['left'] < 35 else 3
            lst.append([lv, t[m.end():]]); prev = l; continue
        if l['left'] >= 15 and lst and not gap:
            last = lst[-1]
            if t[:1].islower() or re.search(r'[,(\-]$', last[1]) or l['left'] - (18 * (last[0])) < 10: 
                if last[1].endswith('-') and t[:1].islower(): last[1] = last[1][:-1] + t
                else: last[1] += ' ' + t
            else: lst.append([1 if l['left'] < 15 else 2 if l['left'] < 35 else 3, t])
            prev = l; continue
        flist()
        if gap: fpara()
        add(para, t); prev = l
    flush()
    out = [fix(b) if '<img' not in b else b for b in out]
    i = next((k for k, b in enumerate(out) if b.startswith('<h2>')), 0)
    return [b for b in out[:i] if b.startswith('<p>(')] + out[i:]
if __name__ == '__main__':
    b = build(sys.argv[1], sys.argv[2]); json.dump(b, open(sys.argv[3], 'w'), ensure_ascii=False)
    print(len(b), 'blocks', sum(len(re.sub('<[^>]+>', ' ', x).split()) for x in b), 'words')
