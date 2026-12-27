# Uni sicher 2: đọc bằng giọng máy những bài chưa có file gốc.
#   python3 tools/tts/unigen.py            mọi file trong tools/nguon/uni2
#   python3 tools/tts/unigen.py 05 13      chỉ vài track
# Nguồn: "X| câu" người hỏi (giọng nam đã đọc chậm), "D| câu" người trả lời (giọng nữ), "S| câu" bài chính tả: đọc thường rồi đọc chậm từng cụm
# Ra: app/aud/u<track>.mp3 và mốc giờ từng câu trong tools/nguon/uni2.json; xong chạy python3 tools/mkuni.py
import os; os.chdir(os.path.dirname(os.path.abspath(__file__))+'/../..')
import json,re,sys,time,glob,numpy as np,tts,de
from gen import SR,rs,trim,lvl,enc,OUT
N='tools/nguon/uni2.json'
# chữ máy hay đọc sai, viết lại theo cách đọc
SAY=[(r'\b1 ?%','ein Prozent'),(r'\b1 Milliarde\b','eine Milliarde'),(r'\bkg\b','Kilogramm'),(r'\bppm\b','Pe-Pe-Em'),(r'Annex[- ]I\b','Annex-eins'),(r'Generation IV','Generation vier'),(r'\bG10-','Ge-zehn-'),(r'0800 1000 4800','null, acht, null, null, – eins, null, null, null, – vier, acht, null, null'),(r'\b(\d\d)\. Zyklus',lambda m:de.ordi(int(m[1]))+' Zyklus'),(r'\bB(\d)\b',lambda m:'Be '+de.card(int(m[1]))),
 (r'\bVDI\b','Vau-De-I'),(r'\bEKG\b','E-Ka-Ge'),(r'\bEEG\b','E-E-Ge'),(r'\bLSD\b','El-Es-De'),(r'\bNAS\b','En-Ah-Es'),(r'\bUN-','U-En-'),(r'\bCo\.','Ko'),
 ('National Academy of Sciences','Näschenel Äckädemi of Seienses'),('parts per million','parts pör million'),('„bionics“','Baionicks'),('Speedo','Spiedo'),('Bio-Boom','Bio-Buhm'),('Granny Smith','Gränni Smiss'),('Pink Lady','Pink Läidi'),('Anti-Aging','Änti-Äitsching'),('Blackout','Bläckaut'),('Steak','Stehk'),('Burger','Börger'),('Baguette','Bagett'),('Cytowic','Saitowick'),('Handy','Händi'),('Sydney','Sidni'),('Quebec','Kebeck'),('Matthew Baker','Mäthju Bäiker'),('Baker-','Bäiker-'),('Raoul Francé','Raul Franseh'),('Hezarfen Ahmed Celebi','Hesarfen Achmed Tschelebi'),('Cancún','Kankuhn'),('Rio de Janeiro','Rio de Schaneiro'),('Šik','Schick'),('Coxsackieviren','Kocksacki-Viren'),('Idared','Eidared'),('Georges de Mestral','Schorsch de Mestral'),('Snack','Snäck'),('Power','Pauer'),('Volvo','Wolwo')]
def say(t):
    for a,b in SAY: t=re.sub(a,b,t)
    return de.norm(t)
def one(v,t,sp):
    x,sr=tts.syn(v,say(t),sp*(.88 if v in 'XM' else 1)); return lvl(trim(rs(x,sr)),.08)
def teile(s):
    # chính tả: cắt ở dấu câu, rồi trước từ nối và giới từ, mỗi cụm 4 tới 9 từ
    o=[]
    for p in re.split(r'(?<=[,;:–])\s+',s):
        w=p.split(); c=[]
        for i,x in enumerate(w):
            if len(c)>=4 and len(w)-i>=3 and (re.match(r'(und|oder|sowie|wie|als|für|mit|von|vom|zu|zur|zum|bei|beim|in|im|an|am|auf|aus|nach|durch|zwischen|bis|gegen|über|um|den|dem|der|die|das|des|eine?[rsnm]?)$',x) and not re.match(r'(und|oder|sowie|für|mit|von|vom|zur?|zum|beim?|in|im|an|am|auf|aus|nach|durch|zwischen|gegen|über)$',w[i-1]) or len(c)>=8): o.append(' '.join(c)); c=[]
            c.append(x)
        if c: o.append(' '.join(c)) if len(c)>1 or not o else o.__setitem__(-1,o[-1]+' '+c[0])
    return o
if __name__=='__main__':
    U=json.load(open(N)) if os.path.exists(N) else {}; rng=np.random.default_rng(5); sil=lambda s:np.zeros(int(s*SR),dtype='float32')
    for f in ([f'tools/nguon/uni2/{t}.txt' for t in sys.argv[1:]] or sorted(glob.glob('tools/nguon/uni2/*.txt'))):
        t=os.path.basename(f)[:-4]; L=[l.rstrip('\n').split('| ',1) for l in open(f) if '| ' in l]; t0=time.time(); a=[sil(.4)]; pos=len(a[0]); S=[]; X=[]
        def put(x):
            global pos
            a.append(x); pos+=len(x)
        dik=L[0][0]=='S'
        for i,(v,q) in enumerate(L):
            x=one('X' if v=='X' else 'D',q,.8 if dik else .86); S.append([round(pos/SR,2),round((pos+len(x))/SR,2),q]); X+=[i] if v=='X' else []; put(x)
            put(sil(rng.uniform(.75,.95) if i+1<len(L) and L[i+1][0]!=v else rng.uniform(.38,.55)))
        r=dict(k='D' if dik else 'T',s=S,m=1)
        if dik:
            put(sil(1.2)); b=pos/SR
            for _,q in L:
                for c in teile(q): x=one('D',c,.68); put(x); put(sil(len(x)/SR*1.1+1.6))
                put(sil(1.2))
            r['slow']=[round(b,2),round(pos/SR,2)]
        else: r['x']=X
        enc(np.concatenate(a),OUT+f'u{t}.mp3',40); U[t]=r; w=sum(len(q.split()) for _,q in L)
        json.dump({k:U[k] for k in sorted(U)},open(N,'w'),ensure_ascii=False,separators=(',',':'))
        print(t,round(S[-1][1]),'s',round(w/S[-1][1]*60),'từ/phút',f"{os.path.getsize(OUT+f'u{t}.mp3')/1e6:.1f} MB",round(time.time()-t0),'s chạy',flush=True)
