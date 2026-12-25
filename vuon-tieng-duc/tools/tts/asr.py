# Nhận giọng một file nghe, lấy mốc giờ từng chữ: python3 tools/tts/asr.py bai09.wav → bai09.json (wav 16 kHz, một kênh)
import sherpa_onnx,soundfile as sf,numpy as np,sys,json,time,os
G=os.path.dirname(os.path.abspath(__file__))+'/voices/'
M=G+'sherpa-onnx-nemo-parakeet-tdt-0.6b-v3-int8/'
def rec(threads=2):
    return sherpa_onnx.OfflineRecognizer.from_transducer(encoder=M+'encoder.int8.onnx',decoder=M+'decoder.int8.onnx',joiner=M+'joiner.int8.onnx',tokens=M+'tokens.txt',num_threads=threads,model_type='nemo_transducer')
def vad():
    c=sherpa_onnx.VadModelConfig(); c.silero_vad.model=G+'silero_vad.onnx'; c.silero_vad.threshold=.45; c.silero_vad.min_silence_duration=.35; c.silero_vad.min_speech_duration=.2; c.silero_vad.max_speech_duration=22; c.sample_rate=16000
    return sherpa_onnx.VoiceActivityDetector(c,buffer_size_in_seconds=3000)
def words(r,x,off=0.):
    s=r.create_stream(); s.accept_waveform(16000,x); r.decode_stream(s); t=s.result; out=[]
    for k,ts in zip(t.tokens,t.timestamps):
        if k.startswith((' ','▁')) or not out: out.append([k.strip(' ▁'),round(off+ts,2)])
        else: out[-1][0]+=k
    return [w for w in out if w[0]]
def file(r,f):
    x,sr=sf.read(f,dtype='float32'); v=vad(); segs=[]; w=512
    for i in range(0,len(x)-w,w): v.accept_waveform(x[i:i+w]); 
    v.flush()
    while not v.empty(): s=v.front; segs.append((s.start/16000,np.array(s.samples))); v.pop()
    out=[]
    for st,sm in segs: out.append(dict(s=round(st,2),e=round(st+len(sm)/16000,2),w=words(r,sm,st)))
    return out
if __name__=='__main__':
    r=rec()
    for f in sys.argv[1:]:
        t=time.time(); o=file(r,f); json.dump(o,open(f.replace('.wav','.json'),'w'),ensure_ascii=False); print(f,len(o),round(time.time()-t,1),' '.join(w[0] for s in o[:4] for w in s['w'])[:300],flush=True)
