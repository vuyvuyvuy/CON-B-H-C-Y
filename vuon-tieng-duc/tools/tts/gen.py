# Đọc giọng cho những câu mới hoặc đã đổi, rồi cập nhật app/data/clips.js.
# So với clips.js đang có: file nào đủ đúng câu thì giữ nguyên, nên không cần tải mp3 cũ về app/aud.
import os; os.chdir(os.path.dirname(os.path.abspath(__file__))+'/../..')
import json,subprocess,sys,tempfile,time,numpy as np,tts,de
OUT='app/aud/'; SR=22050
def rs(x,sr):
    if sr==SR: return x
    n=int(len(x)*SR/sr); return np.interp(np.linspace(0,len(x)-1,n),np.arange(len(x)),x).astype('float32')
def trim(x,th=.012,pad=.03):
    a=np.abs(x); w=220; e=np.convolve(a,np.ones(w)/w,'same'); i=np.where(e>th*max(.3,a.max()))[0]
    if not len(i): return x
    p=int(pad*SR); return x[max(0,i[0]-p):min(len(x),i[-1]+p*2)]
def lvl(x,t=.075):
    a=np.abs(x); s=x[a>.02]; r=np.sqrt((s**2).mean()) if len(s) else .05; y=x*min(4,t/max(r,1e-3)); m=np.abs(y).max(); return y*(.95/m) if m>.95 else y
def enc(x,f,kb):
    os.makedirs(os.path.dirname(f) or '.',exist_ok=True)
    p=subprocess.run(['ffmpeg','-y','-loglevel','error','-f','f32le','-ar',str(SR),'-ac','1','-i','-','-ar',str(SR),'-ac','1','-c:a','libmp3lame','-b:a',f'{kb}k','-map_metadata','-1','-write_xing','0','-id3v2_version','0',f],input=x.astype('<f4').tobytes()); assert p.returncode==0
# giọng nam (X, M) đọc chậm hơn một nấc cho rõ chữ
def one(t,v,sp):
    if v in 'XM': sp*=.88
    n=de.norm(t); x,sr=tts.syn(v,n,sp); return lvl(trim(rs(x,sr)))
RATE={'n':.92,'s':.95,'w':.92,'v':.95,'t':1.0,'e':.98,'k':.98,'x':1.0,'g':1.0,'a':.98,'y':.98}
KB={'n':24,'s':24,'w':24,'v':24,'t':24,'e':24,'k':24,'x':24,'g':24,'a':32,'y':32}
def frames(b):
    i=n=0
    while i+4<=len(b):
        assert b[i]==0xff and b[i+1]&0xe0==0xe0,(i,b[i:i+4]); br=[0,8,16,24,32,40,48,56,64,80,96,112,128,144,160][b[i+2]>>4]*1000; sr=[22050,24000,16000][(b[i+2]>>2)&3]; i+=72*br//sr+((b[i+2]>>1)&1); n+=1
    return n
def nhom(L,f,c):
    # một nhóm câu thành một mp3; trả về mục lục "mã,độ dài,…" (phần trăm giây)
    out=[np.zeros(int(.15*SR),dtype='float32')]; idx=[]
    for k,s,v in L:
        x=one(s,v,RATE[c]); d=round(len(x)/SR*100); n=int(d/100*SR); x=np.pad(x,(0,max(0,n-len(x))))[:n]; out+=[x,np.zeros(int(.3*SR),dtype='float32')]; idx+=[k,str(d)]
    enc(np.concatenate(out),f,KB[c]); return ','.join(idx)
def js(v,*f): return json.loads(subprocess.run(['node','-e','global.window=global;'+''.join(f"require('./app/data/{x}.js');" for x in f)+f'process.stdout.write(JSON.stringify({v}))'],capture_output=True,text=True,check=True).stdout)
if __name__=='__main__':
    G={g:[x for x in L if not de.skip(x[1])] for g,L in json.load(open('tools/texts.json')).items()}; C=js('CLIPS','clips'); U={g:[g] for g in sorted(G) if g[0]!='t' and G[g]}
    # đề nói: ba đề một file, đúng ba đề của một đầu việc trong lịch; @ là mốc bắt đầu của từng đề
    ids=js('TALKS.map(t=>[t.a,t.id])','talks')
    for a in range(1,8):
        l=['t'+i.replace('-','_') for x,i in ids if x==a]
        for r in range(0,len(l),3): U[f't{a}_{r//3}']=l[r:r+3]
    # đổi giọng hay tốc độ thì mã câu không đổi, nên phải bảo đọc lại: gen.py --lai w,k (chữ đầu của nhóm)
    lai=tuple(sys.argv[sys.argv.index('--lai')+1].split(',')) if '--lai' in sys.argv else ()
    o={}; moi=[]; t0=time.time()
    for f,gs in U.items():
        muon=[x for g in gs for x in (['@'] if f[0]=='t' else [])+[k for k,_,_ in G[g]]]
        if C.get(f,'').split(',')[::2]==muon and not (lai and f.startswith(lai)): o[f]=C[f]; continue
        if f[0]!='t': o[f]=nhom(G[f],OUT+f+'.mp3',f[0])
        else:
            b=b''; ix=[]; at=0
            for g in gs:
                with tempfile.TemporaryDirectory() as T: x=nhom(G[g],T+'/x.mp3','t'); m=open(T+'/x.mp3','rb').read()
                ix+=['@',str(round(at*100+15)),x]; b+=m; at+=frames(m)*576/SR
            open(OUT+f+'.mp3','wb').write(b); o[f]=','.join(ix)
        moi.append(f); print(f,o[f].count(',')//2+1,'câu',round(time.time()-t0),'s',flush=True)
    open('app/data/clips.js','w').write('// Mục lục giọng đọc: tên file, rồi từng cặp mã câu và độ dài (phần trăm giây); @ là mốc thời gian\nwindow.CLIPS={\n'+',\n'.join(json.dumps(k)+':'+json.dumps(v) for k,v in o.items())+'};\n')
    bo=[f for f in C if f not in o]
    print(len(o),'file; gửi lên artifact:',', '.join([f'aud/{f}.mp3' for f in moi]+['data/clips.js']) if moi or bo else 'không có gì mới',('; không dùng nữa: '+', '.join(bo)) if bo else '')
