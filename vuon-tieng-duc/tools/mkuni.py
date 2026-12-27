import os; os.chdir(os.path.dirname(os.path.abspath(__file__))+'/..')
import json,re
# uni.json: giọng gốc, mốc giờ dò từ file thật; uni2.json: giọng máy (tools/tts/unigen.py)
u={**json.load(open('tools/nguon/uni2.json')),**json.load(open('tools/nguon/uni.json'))}
H=json.load(open('tools/nguon/uni-hoi.json')); Q=H['Q']; D=H['D']; U=H['U']
T={}; M=lambda k:{a:u[k][a] for a in('m','x') if u[k].get(a)}
for k in Q:
    n,g,q=Q[k]; s=[[round(a*100),round((b-a)*100),t] for a,b,t in u[k]['s']]; I=[]
    for i,(f,a,e) in enumerate(q,1):
        e=[int(x) for x in e.split()]; assert all(x<len(s) for x in e)
        if f.startswith('R/F: '): r,_,w=a.partition('|'); I.append(dict(n=i,q=f[5:],r=r,e=e,**({'w':w} if w else {})))
        else: I.append(dict(n=i,q=f,a=a,e=e))
    T[k]=dict(n=n,k='T',**M(k),g=[x.split('|') for x in g],i=I,s=s)
for k in D: T[k]=dict(n=D[k],k='D',**M(k),slow=[round(x*100) for x in u[k]['slow']],s=[[round(a*100),round((b-a)*100),t] for a,b,t in u[k]['s']])
L=lambda i:f'https://drive.google.com/file/d/{i}/view'
o=dict(u=[dict(tr=x['tr'],**({'x':[[a,L(b)] for a,b in x['x']]} if x['x'] else {})) for x in U],smp=H['S'],mp=[[L(a) for a in m] for m in H['MP']],dir=H['dir'])
open('app/data/uni.js','w').write('// Uni sicher 2: mốc thời gian từng câu trong file nghe (phần trăm giây), từ khoá và câu hỏi tự soạn\nwindow.UNI='+json.dumps(o,ensure_ascii=False)+';\nUNI.t={\n'+',\n'.join(json.dumps(k)+':'+json.dumps(v,ensure_ascii=False,separators=(',',':')) for k,v in T.items())+'};\n')
print({k:(len(v['s']),len(v.get('i',[]))) for k,v in T.items()})
