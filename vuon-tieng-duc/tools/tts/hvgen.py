import os; os.chdir(os.path.dirname(os.path.abspath(__file__))+'/../..')
import json,sys,re,numpy as np,tts,de,time
from gen import SR,rs,trim,lvl,enc,OUT
H=json.load(open('tools/hv.json')); only=sys.argv[1:]
PIT={'Student':1.045,'Studentin':1.06,'Lena':1.06,'Felix':1.04,'Tobias':1.04,'Tim':1.05,'Amir':1.0,'Clara':1.05,'Oskar':1.05,'Leon':1.05,'Yasmin':1.09,'Elif':1.06,'Sarah':1.07,'Minh Anh':1.08,'Prof':.965,'Dr.':.97,'Frau':.985,'Herr':.97,'Moderatorin':1.0,'Moderator':1.0,'Reporterin':1.03,'Reporter':1.02,'Bibliothekar':.98}
def pit(name):
    for k in ('Yasmin','Minh Anh','Lena','Sarah','Elif','Clara','Studentin','Felix','Tobias','Tim','Amir','Oskar','Leon','Student','Prof','Dr.','Reporterin','Reporter','Moderatorin','Moderator','Bibliothekar','Frau','Herr'):
        if k in name: return PIT[k]
    return 1.0
def speak(v,t,p,sp):
    x,sr=tts.syn(v,de.norm(t),sp/p); x=rs(x,sr)
    if p!=1: n=int(len(x)/p); x=np.interp(np.linspace(0,len(x)-1,n),np.arange(len(x)),x).astype('float32')
    return lvl(trim(x),.08)
rng=np.random.default_rng(7); out=[]
try: old={(s['n'],q['k']):q for s in json.loads(open('app/data/hvsets.js').read().split('=',1)[1].rstrip(';\n')) for q in s['p']}
except Exception: old={}
for s in H:
    ps=[]
    for p in s['p']:
        f=f"hv{s['n']}{p['k']}"
        if only and f not in only:
            if (s['n'],p['k']) in old: ps.append(old[(s['n'],p['k'])])
            continue
        t0=time.time(); a=[np.zeros(int(.3*SR),dtype='float32')]; pos=len(a[0]); L=[]; ev={}
        base={1:.86,2:.85,3:.8}[p['k']]
        for li,(sp,txt,sen) in enumerate(p['l']):
            v,name=p['sp'][sp]; v='D' if v=='E' else v; S=[]
            for si,q in enumerate(sen):
                for m in re.findall(r'\{(\d+)\}',q): ev.setdefault(int(m),[]).append([li,si])
                q=re.sub(r'\{\d+\}','',q).strip(); x=speak(v,q,pit(name),base); S.append([round(pos/SR*100),round(len(x)/SR*100),q]); a.append(x); pos+=len(x)
                g=int(SR*(rng.uniform(.32,.5) if si<len(sen)-1 else (rng.uniform(1.0,1.3) if p['k']==3 and len(p['sp'])==1 else rng.uniform(.45,.75)))); a.append(np.zeros(g,dtype='float32')); pos+=g
            L.append([sp,S])
        x=np.concatenate(a); enc(x,OUT+f+'.mp3',40)
        I=[]
        for i in p['i']:
            o={k:v for k,v in i.items() if k in('n','q','a','r','w') and v not in('',None)}; e=ev.get(i['n'],[]); 
            if e: o['e']=e
            I.append(o)
        ps.append(dict(k=p['k'],t=p['t'],sit=p['sit'],ic=p['ic'],f=f,d=round(pos/SR),sp={k:v[1] for k,v in p['sp'].items()},l=L,i=I)); w=sum(len(l[1].split()) for l in p['l'])
        print(f,round(pos/SR),'s',round(w/(pos/SR)*60),'wpm',round(time.time()-t0),'s; ohne Beleg:',[i['n'] for i in I if 'e' not in i],flush=True)
    out.append(dict(n=s['n'],p=ps))
if not only or old: open('app/data/hvsets.js','w').write('window.HVS='+json.dumps(out,ensure_ascii=False,separators=(',',':'))+';\n')
