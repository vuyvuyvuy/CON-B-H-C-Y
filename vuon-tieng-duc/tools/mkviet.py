# Bài viết mẫu và chuỗi thẻ học viết.
# nguon/viet/bai.txt (bài mẫu) → ESSAYS trong app/data/essays.js; doi.json (đổi cụm ở mở bài và hai ý kiến) + [1-6]*.txt (cụm Việt–Đức) → app/data/viet.js
import os; os.chdir(os.path.dirname(os.path.abspath(__file__))+'/..')
import json,re,glob
N='tools/nguon/viet/'; J=lambda o:json.dumps(o,ensure_ascii=False,separators=(',',':'))
E=[];e=None
for l in open(N+'bai.txt'):
    l=l.rstrip('\n')
    if not l: continue
    if l.startswith('# '):
        p=[x.strip() for x in l[2:].split('|')]; e=dict(id=p[0],t=p[1],k=p[2],q={},img=len(p)>3 and p[3]=='img',s=[]); E.append(e)
    elif l.startswith('? '): a,b=l[2:].split(': ',1); e['q'][a]=b
    elif l.startswith('## '): e['s'].append([l[3:],[]])
    elif l.startswith('= '): e['s'][-1][1][-1][1]=l[2:]
    else:
        m=re.match(r'\[([fpc])\] ',l); t=l[m.end():] if m else l; e['s'][-1][1].append([t,'']+([m[1]] if m else []))
for e in E:
    if not e['img']: del e['img']
src=open('app/data/essays.js').read(); a=src.index('window.ESSAYS='); b=src.index(';\nwindow.',a) if ';\nwindow.' in src[a:] else src.index('window.',a+10)
open('app/data/essays.js','w').write(src[:a]+'window.ESSAYS='+J(E)+src[b:])
CODE={'e':'Einleitung','g':'Grafikbeschreibung','u':('Überleitung','Meinungen'),'a':'Argumentation','m':'Eigene Meinung','h':'Heimatland'}
B={x['id']:{} for x in E}
def at(id,sec,i):
    s=next((s for s in next(x for x in E if x['id']==id)['s'] if s[0] in (sec if isinstance(sec,tuple) else (sec,))),None)
    assert s and i<len(s[1]),(id,sec,i); return s[0],i
for d in json.load(open(N+'doi.json')):
    x=next(x for x in E if x['id']==d['id'])
    for it in d['it']:
        w=[(s[0],i) for s in x['s'] for i,q in enumerate(s[1]) if q[0]==it['m']]; assert len(w)==1,(d['id'],it['m'][:60],w)
        B[d['id']].setdefault(w[0],[]).extend(['d',*r] if not r[0].startswith('VI:') else ['v',r[0][3:],r[1],''] for r in it['rows'])
        B[d['id']][w[0]+('g',)]=it['g']
for f in sorted(glob.glob(N+'[1-6]*.txt')):
    for l in open(f):
        l=l.strip()
        if not l: continue
        if l.startswith('# '): id=l[2:].split()[0]; continue
        m=re.match(r'([eguamh])(\d+) (.+?) = (.+)$',l); assert m,l
        B[id].setdefault(at(id,CODE[m[1]],int(m[2])),[]).append(['v',m[3],m[4],''])
# bốn chặng của một đề: mở bài | biểu đồ và câu chuyển, hai ý kiến | ưu nhược | ý kiến và Việt Nam. Mỗi câu: [mục, số câu, thẻ, câu gốc của đề]
CH=[['Einleitung'],['Grafikbeschreibung','Überleitung','Meinungen'],['Argumentation'],['Eigene Meinung','Heimatland']]
V={}
for x in E:
    V[x['id']]=[[[s[0],i,B[x['id']].get((s[0],i),[])]+([B[x['id']][(s[0],i,'g')]] if (s[0],i,'g') in B[x['id']] else []) for s in x['s'] if s[0] in c for i in range(len(s[1]))] for c in CH]
open('app/data/viet.js','w').write('// Chuỗi thẻ học viết: đề → bốn chặng → từng câu [mục, số câu, thẻ [d đổi cụm | v Việt sang Đức, mặt trước, mặt sau, ghi chú], câu của đề]\nwindow.VIET='+J(V)+';\n')
print(len(E),'bài',sum(len(s[1]) for x in E for s in x['s']),'câu;',sum(len(q[2]) for v in V.values() for c in v for q in c),'thẻ',os.path.getsize('app/data/viet.js'))
print('câu không có thẻ',sum(not q[2] for v in V.values() for c in v for q in c))
print({i:[len(c)and(len(c),sum(len(q[2]) for q in c)) for c in v] for i,v in V.items()})
