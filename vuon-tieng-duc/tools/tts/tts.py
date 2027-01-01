import json,os,re,time,unicodedata,numpy as np,soundfile as sf
G=os.path.dirname(os.path.abspath(__file__))+'/voices/'
from piper_tts import PiperVoice,SynthesisConfig
V={'D':'dii-high','M':'miro-high','X':'thorsten-medium'}
_c={}
_orig=PiperVoice.phonemize
# bảng phát âm của aussprache.py: từ có trong bảng được thay bằng chữ giữ chỗ, espeak đọc cả câu, rồi thay lại bằng âm đúng
_f=os.path.dirname(os.path.abspath(__file__))+'/../nguon/aussprache.json'
AUS={k:unicodedata.normalize('NFD',v) for k,v in json.load(open(_f)).items()} if os.path.exists(_f) else {}
P,PH='Mopafi','mˈoːpafˌiː'
def _ph(self,text):
    k=[]
    def r(m): k.append(AUS[m[0]]); return P
    o=_orig(self,re.sub(r"[A-Za-zÄÖÜäöüßéèàáçı]+",lambda m:r(m) if m[0] in AUS else m[0],text)); m=self.config.phoneme_id_map
    if k:
        o=[''.join(s) for s in o]; assert sum(s.count(PH) for s in o)==len(k),(text,o)
        i=iter(k); o=[list(re.sub(PH,lambda _:next(i),s)) for s in o]
    if '\u0327' in m: return o
    r=[]
    for s in o:
        q=[]
        for c in s:
            if c=='\u0327' and q: q[-1]='ç' if q[-1]=='c' else q[-1]
            else: q.append(c)
        r.append(q)
    return r
PiperVoice.phonemize=_ph
def voice(k):
    if k not in _c: _c[k]=PiperVoice.load(G+f'vits-piper-de_DE-{V[k]}/de_DE-{V[k]}.onnx',config_path=G+f'vits-piper-de_DE-{V[k]}/de_DE-{V[k]}.onnx.json')
    return _c[k]
def syn(k,t,speed=1.0,noise=None,gap=.18):
    v=voice(k); c=SynthesisConfig(length_scale=(v.config.length_scale or 1.0)/speed,noise_scale=noise)
    out=[];sr=22050
    for a in v.synthesize(t,c):
        sr=a.sample_rate
        if out: out.append(np.zeros(int(sr*gap),dtype='float32'))
        out.append(a.audio_float_array.astype('float32'))
    return np.concatenate(out),sr
if __name__=='__main__':
    T='Weil Sprache ein Hemmnis ist, das in keiner Rechnung auftaucht. Rund 37 % der Befragten gaben an, dass sie wöchentlich mehr als zwölf Stunden lernen.'
    for k in V:
        voice(k); t=time.time(); x,sr=syn(k,T); el=time.time()-t; sf.write(f'/tmp/v_{k}.wav',x,sr); print(k,V[k],sr,'dur',round(len(x)/sr,2),'rtf',round(el/(len(x)/sr),3),'peak',round(float(abs(x).max()),2),'wpm',round(24/(len(x)/sr)*60),'ls',voice(k).config.length_scale)
