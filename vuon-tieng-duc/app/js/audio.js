// Âm thanh: một thẻ <audio> dùng chung, phát từng đoạn trong file có sẵn; thiếu đoạn nào thì giọng máy đọc thay
const splitS=t=>{const p=String(t).replace(/\s+/g,' ').trim().match(/[^.!?…]+(?:[.!?…]+[“”")»]*(?=\s|$)|[.!?…]+(?=\S)|$)|[.!?…]+/g)||[],o=[];
  for(const x of p){const l=o[o.length-1];if(l!=null&&(/(?:^|[\s(„])(?:[A-Za-zäöüÄÖÜ]|Dr|Prof|bzw|ca|Nr|Str|St|usw|evtl|ggf|inkl|Mio|Mrd|etw|jdn|jdm|\d+)\.$/.test(l)||!/[.!?…][“”")»]*$/.test(l)))o[o.length-1]=l+x;else o.push(x)}
  return o.map(x=>x.trim()).filter(x=>/[A-Za-zäöüÄÖÜß0-9]/.test(x))};
const clipKey=t=>{const s=String(t).replace(/[„“”"»«]/g,'').replace(/\s+/g,' ').replace(/^[\s–-]+/,'').replace(/[\s.!?…:;,–-]+$/,'');let h=2166136261;for(const c of s)h=Math.imul(h^c.charCodeAt(0),16777619);return(h>>>0).toString(36)};
// bỏ ghi chú tiếng Việt trong đề trước khi đọc
const VN='đăơưạảấầẩẫậắằẳẵặẹẻẽếềểễệỉĩịọỏốồổỗộớờởỡợụủũứừửữựỳỵỷỹ';
const deOnly=t=>String(t).split('\n').map(l=>l.replace(new RegExp(`[(\\[][^)\\]]*[${VN}][^)\\]]*[)\\]]`,'gi'),'').replace(/^[\s–-]+/,'').trim()).filter(l=>l&&!new RegExp(`[${VN}]`,'i').test(l)).join('\n');
if(typeof module!=='undefined')module.exports={splitS,clipKey,deOnly};
if(typeof window!=='undefined'&&typeof document!=='undefined'){
  const GAP=.3,map=new Map();
  for(const f in window.CLIPS||{}){let at=.15;const a=CLIPS[f].split(',');for(let i=0;i<a.length;i+=2){const d=+a[i+1]/100;if(a[i]==='@'){at=d;continue}map.set(a[i],[f,at,d]);at+=d+GAP}}
  const au=new Audio();au.preload='auto';au.setAttribute?.('playsinline','');// đoạn lặng 0,1 giây để mở khoá thẻ audio
  const SIL=()=>{const n=800,b=new Uint8Array(44+n).fill(128),v=new DataView(b.buffer);for(const[o,t]of[[0,'RIFF'],[8,'WAVEfmt '],[36,'data']])[...t].forEach((c,i)=>b[o+i]=c.charCodeAt(0));v.setUint32(4,36+n,true);v.setUint32(16,16,true);v.setUint16(20,1,true);v.setUint16(22,1,true);v.setUint32(24,8000,true);v.setUint32(28,8000,true);v.setUint16(32,1,true);v.setUint16(34,8,true);v.setUint32(40,n,true);return URL.createObjectURL(new Blob([b],{type:'audio/wav'}))};
  // iOS chỉ cho phát sau một lần chạm: mở khoá thẻ audio ngay lần chạm đầu
  const unlock=()=>{if(!au.src){au.src=SIL();au.play().catch(()=>{})}for(const x of['pointerup','click','keydown'])removeEventListener(x,unlock,true)};
  for(const x of['pointerup','click','keydown'])addEventListener(x,unlock,true);
  const urls={};let run=0,cur='';
  const load=(f,on)=>urls[f]||(urls[f]=(async()=>{const r=await fetch('aud/'+f+'.mp3');if(!r.ok)throw{code:'http'};const n=+r.headers.get('content-length')||0;let b;
    if(on&&r.body?.getReader){const g=r.body.getReader(),p=[];let k=0;for(;;){const{done,value}=await g.read();if(done)break;p.push(value);k+=value.length;on(k,n)}b=new Blob(p,{type:'audio/mpeg'})}else b=new Blob([await r.blob()],{type:'audio/mpeg'});
    return URL.createObjectURL(b)})().catch(e=>{delete urls[f];throw e}));
  let srcN=0;async function src(f,on){const me=++srcN,u=await load(f,on);if(me!==srcN||(cur===f&&au.src))return;const put=x=>new Promise((ok,no)=>{const t=setTimeout(ok,4000);au.onloadedmetadata=()=>{clearTimeout(t);ok()};au.onerror=()=>{clearTimeout(t);no({code:'media'})};au.src=x;au.load()});
    cur='';try{await put(u)}catch(e){if(me===srcN)await put('aud/'+f+'.mp3')}if(me===srcN)cur=f}
  // phát [st, st+d] của file f; trả về true nếu nghe hết
  async function seg(f,st,d,{rate=1,tick,my=++run}={}){await src(f);if(my!==run)return false;au.pause();au.currentTime=Math.max(0,st);au.playbackRate=rate;au.preservesPitch=true;au.webkitPreservesPitch=true;
    try{await au.play()}catch(e){if(my!==run)return false;throw{code:'play'}}
    if(Math.abs(au.currentTime-Math.max(0,st))>.6)au.currentTime=Math.max(0,st); // vài máy bỏ qua lệnh tua trước khi phát
    const end=st+d;return new Promise(ok=>{let last=now(),pos=-1;const iv=setInterval(()=>{if(my!==run){clearInterval(iv);return ok(false)}const t=au.currentTime;tick?.(t);lastAct=now();if(t!==pos||SND.hold){pos=t;last=now()}
      if(t>=end-.02||au.ended||(!au.paused&&now()-last>6000)){clearInterval(iv);au.pause();ok(true)}else if(au.paused&&now()-last>700&&!SND.hold){clearInterval(iv);ok(false)}},40)})}
  window.SND={au,map,load,seg,src,hold:false,has:t=>{const c=SND.clips(t);return c.length>0&&c.every(Boolean)},
    stop(){run++;SND.hold=false;try{au.pause()}catch(e){}},take(){return++run},live:n=>n===run,
    clips:t=>map.has(clipKey(t))?[map.get(clipKey(t))]:String(t).split('\n').flatMap(l=>map.has(clipKey(l))?[map.get(clipKey(l))]:splitS(l).map(x=>map.get(clipKey(x)))),
    // đọc một đoạn văn: ghép các câu có sẵn
    async read(t,{rate=1,my}={}){my??=++run;for(const c of SND.clips(t)){if(!c)throw{code:'miss'};if(!await seg(c[0],c[1]-.05,c[2]+.12,{rate,my}))return false;await new Promise(r=>setTimeout(r,90))}return my===run},
    beep(f=880,ms=220){try{const c=SND.ac||(SND.ac=new(window.AudioContext||window.webkitAudioContext)()),o=c.createOscillator(),g=c.createGain();c.resume?.();o.frequency.value=f;g.gain.setValueAtTime(.0001,c.currentTime);g.gain.exponentialRampToValueAtTime(.25,c.currentTime+.02);g.gain.exponentialRampToValueAtTime(.0001,c.currentTime+ms/1000);o.connect(g).connect(c.destination);o.start();o.stop(c.currentTime+ms/1000+.05)}catch(e){}}};
}
