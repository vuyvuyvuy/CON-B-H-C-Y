import os; os.chdir(os.path.dirname(os.path.abspath(__file__))+'/..')
import re,json,sys,glob
out=[]
for n in range(1,1+len(glob.glob('tools/nguon/hv/s*.txt'))):
    t=open(f'tools/nguon/hv/s{n}.txt').read(); parts=[]
    for blk in re.split(r'(?m)^=(?=\d\|)',t)[1:]:
        L=blk.strip().split('\n'); k,ti,sit,sp,ic=L[0].split('|'); 
        S={}
        for x in sp.split(';'):
            a,b=x.split('=',1); v,name=b.split(' ',1); S[a]=[v,name]
        lines=[];ev={};items=[]
        for l in L[1:]:
            m=re.match(r'^([A-Z]): (.*)$',l)
            if m:
                tx=m[2]
                # Belegstelle: Satz nach der Marke
                pos=[(int(x[1]),x.start()) for x in re.finditer(r'\{(\d+)\}',tx)]
                clean=re.sub(r'\{\d+\}','',tx)
                for num,_ in pos:
                    ev.setdefault(num,[]).append(len(lines))
                # Satzweise mit Marke
                sents=[]; 
                for s in re.split(r'(?<=[.!?“])\s+(?=[A-ZÄÖÜ„{])',tx): sents.append(s)
                lines.append([m[1],clean,sents]); continue
            m=re.match(r'^([?!])(\d+)\|(.*)$',l)
            if m:
                p=m[3].split('|'); num=int(m[2])
                if m[1]=='?': assert len(p)==2,l; items.append(dict(n=num,q=p[0],a=p[1],e=ev.get(num,[None])[-1]))
                else: assert p[1] in('r','f'),l; items.append(dict(n=num,q=p[0],r=p[1],w=p[2] if len(p)>2 else '',e=ev.get(num,[None])[0]))
            elif l.strip(): print('??',l[:60])
        parts.append(dict(k=int(k),t=ti,sit=sit,sp=S,ic=ic.split(),l=lines,i=items))
        words=sum(len(x[1].split()) for x in lines); nums=[i['n'] for i in items]
        exp={1:list(range(0,9)),2:[0]+list(range(9,19)),3:[0]+list(range(19,26))}[int(k)]
        print(n,k,ti,'Wörter',words,'Zeilen',len(lines),'ok' if nums==exp and all(i['e'] is not None for i in items if i['n']) else ('ITEMS?',nums,[i['n'] for i in items if i['e'] is None]), 'R/F',''.join(i.get('r','') for i in items))
    out.append(dict(n=n,p=parts))
json.dump(out,open('tools/hv.json','w'),ensure_ascii=False)
