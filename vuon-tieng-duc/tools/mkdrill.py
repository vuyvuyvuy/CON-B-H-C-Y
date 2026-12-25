import os; os.chdir(os.path.dirname(os.path.abspath(__file__))+'/..')
import re,json
J=lambda o:json.dumps(o,ensure_ascii=False,separators=(',',':'))
R=lambda f:[l.rstrip('\n').split('|') for l in open('tools/nguon/drill/'+f) if l.strip()]
D={}
D['PARA']=R('para.txt')
D['STARK']=R('stark.txt')
D['FEHL']=R('fehler.txt')
D['PRAEF']=[[a,b,c,d] for a,b,c,d in R('praef.txt')]
D['NVV']=R('nvv.txt')
D['RAD']=R('rad.txt')
D['THEMEN']=R('themen.txt')
D['IDIOM']=[[a,b,c,d,e.split()] for a,b,c,d,e in R('idiom.txt')]
dl=[]
for b in open('tools/nguon/drill/dialog.txt').read().strip().split('\n# '):
    l=b.lstrip('# ').split('\n'); t,ic=l[0].split('|'); dl.append(dict(t=t,ic=ic.split(),l=[[x[0]]+x[3:].split('|') for x in l[1:]]))
D['DIALOG']=dl
D['ZAHLEN']=[re.sub(r'\n','',l) for l in open('tools/nguon/drill/zahlen.txt') if l.strip()]
I=json.load(open('node_modules/@iconify-json/fluent-emoji-flat/icons.json')); ok=set(I['icons'])|set(I.get('aliases',{}))
for x in [i for d in dl for i in d['ic']]+[i for d in D['IDIOM'] for i in d[4]]+[r[2] for r in D['RAD']]:
    if x not in ok: print('ICON',x)
open('app/data/drill.js','w').write('// Bài luyện nâng band, tự soạn cho app này.\n'+''.join(f'window.{k}={J(v)};\n'.replace('],[','],\n[') for k,v in D.items()))
print({k:len(v) for k,v in D.items()})
