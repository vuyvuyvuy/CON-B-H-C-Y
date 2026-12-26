// Lõi: tiện ích, lưu trữ, lịch ôn, giọng đọc, micro, hỏi Claude
const $=(s,r=document)=>r.querySelector(s), $$=(s,r=document)=>[...r.querySelectorAll(s)];
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const hash=s=>{let h=2166136261;for(const c of s)h=Math.imul(h^c.charCodeAt(0),16777619);return h>>>0};
const shuffle=a=>{a=[...a];for(let i=a.length-1;i>0;i--){const j=Math.random()*(i+1)|0;[a[i],a[j]]=[a[j],a[i]]}return a};
const DAY=864e5, now=()=>Date.now();
const dayKey=(d=new Date())=>`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;
window.onIcons=()=>$$('[data-ic]').forEach(g=>{const x=ICONS[g.dataset.ic];if(x){g.innerHTML=x;g.removeAttribute('data-ic')}});
const ico=n=>`<svg viewBox="0 0 32 32" aria-hidden="true">${ICONS[n]||ICONS['seedling']}</svg>`;
const EXAM=new Date(2027,4,13), GOAL={l:5,h:5,s:5,p:5};
const daysLeft=()=>Math.max(0,Math.round((EXAM-new Date().setHours(0,0,0,0))/DAY));
let toastT;function toast(t){const e=$('#toast');e.textContent=t;e.classList.add('on');clearTimeout(toastT);toastT=setTimeout(()=>e.classList.remove('on'),2600)}
function pop(h){const p=$('#pop');p.innerHTML=`<div class="paper stack" role="dialog" aria-modal="true">${h}<button class="btn ghost" data-a="close">Đóng</button></div>`;p.hidden=false;$('button',p)?.focus({preventScroll:true})}
function closePop(){$('#pop').hidden=true;$('#pop').innerHTML=''}

/* ---- lưu trữ: mỗi mục có dấu thời gian t, máy nào sửa sau thì thắng ---- */
const S={d:{},ready:false,remote:false,docs:null};
const LS='garten:';
const bucket=k=>S.d[k]||(S.d[k]={});
function mergeIn(name,obj){let ch=false;const b=bucket(name);for(const k in obj||{}){if(!b[k]||(obj[k].t||0)>(b[k].t||0)){b[k]=obj[k];ch=true}}return ch}
try{for(const k of Object.keys(localStorage))if(k.startsWith(LS))mergeIn(k.slice(LS.length),JSON.parse(localStorage[k]))}catch(e){}
const pend={},busy={};
function put(name,key,val){bucket(name)[key]={...val,t:now()};flush(name)}
function flush(name){clearTimeout(pend[name]);pend[name]=setTimeout(async()=>{
  const s=JSON.stringify(S.d[name]);try{localStorage[LS+name]=s}catch(e){}
  if(!S.docs||!S.remote)return;if(busy[name]){busy[name]=2;return}
  busy[name]=1;try{await S.docs.doc(name).set({j:s,t:now()})}catch(e){S.err=e?.code||'save'}
  const again=busy[name]===2;busy[name]=0;if(again)flush(name)},900)}
addEventListener('pagehide',()=>{for(const n in S.d)try{localStorage[LS+n]=JSON.stringify(S.d[n])}catch(e){}});
async function openStore(){if(!window.claude?.use)return;
  try{const [db,user]=await Promise.all([claude.use('db'),claude.use('user')]);if(!db||!user)return;const id=await user.id();if(!id)return;
    S.docs=db.collection('data/users/'+id);
    S.docs.onSnapshot(q=>{let ch=false;const seen={};q.docs.forEach(d=>{const v=d.data();seen[d.id]=1;try{ch=mergeIn(d.id,JSON.parse(v.j))||ch}catch(e){}});
      if(!q.metadata?.fromCache&&!S.remote){S.remote=true;for(const n in S.d)flush(n)}
      if(ch&&['garten','fortschritt','karten'].includes(route()))render()},e=>{S.err=e?.code})
  }catch(e){S.err=e?.code||'db'}}

/* ---- lịch ôn: 4 bậc rồi chuyển sang giãn cách kiểu Anki ---- */
const srsDoc=id=>'srs-'+(id[0]==='w'?'w'+(id.split(':')[1]||'x')[0]:id[0]==='z'?id.slice(0,2):id[0]);
const rec=id=>S.d[srsDoc(id)]?.[id];
const setRec=(id,r)=>put(srsDoc(id),id,r);
const eachRec=f=>{for(const n in S.d)if(n.startsWith('srs-'))for(const k in S.d[n])f(k,S.d[n][k])};
const isDue=r=>r&&r.d<=now();
const morning=n=>{const d=new Date();d.setHours(4,0,0,0);return +d+n*DAY};
// lên/xuống bậc trong trò học từ
function climb(id,ok){const r={s:0,iv:0,e:2.5,n:0,l:0,...rec(id)};r.n++;
  if(ok){if(r.s<4){r.s++;r.iv=[0,0,1,2,4][r.s];r.d=r.s<2?now():morning(r.iv)}else Object.assign(r,next(r,2))}
  else{r.l++;r.s=Math.max(1,r.s-1);r.iv=0;r.d=now()+6e4}
  setRec(id,r);log('n',1);return r}
// thẻ từ trong chặng Anki: giãn cách thật, từ 7 ngày trở lên thì coi là nhớ lâu (bậc 4)
function gradeW(id,g){const r={s:1,iv:0,e:2.5,n:0,l:0,...rec(id)};r.n++;Object.assign(r,next(r,g));if(!g){r.l++;r.s=Math.min(2,r.s)}else r.s=r.iv>=7?4:3;setRec(id,r);log('n',1)}
// 0 quên 1 khó 2 nhớ 3 dễ
function next(r,g){let e=r.e||2.5,iv=r.iv||0;if(g===0)return{e:Math.max(1.3,e-.2),iv:0,d:now()+6e5};
  if(g===1){e=Math.max(1.3,e-.15);iv=Math.max(1,iv*1.2)}else if(g===2)iv=iv<1?1:iv<2?3:iv*e;else{e+=.12;iv=iv<1?3:iv*e*1.3}
  iv=Math.min(120,Math.round(iv));return{e,iv,d:morning(iv)}}
function grade(id,g){const r={s:4,iv:0,e:2.5,n:0,l:0,...rec(id)};r.n++;if(!g)r.l++;Object.assign(r,next(r,g));setRec(id,r);log('n',1)}
const ivText=(r,g)=>{const x=next({...r},g).iv;return x?x<31?x+' ngày':Math.round(x/30)+' tháng':'10 phút'};

function log(k,v){const d=dayKey(),o={...(bucket('log')[d]||{})};o[k]=(o[k]||0)+v;put('log',d,o)}
function addErr(o){const id='e:'+hash(o.f+'|'+o.r).toString(36);put('err',id,o);if(!rec(id))setRec(id,{s:4,iv:0,e:2.5,d:now(),n:0,l:0})}

/* ---- từ vựng: có sẵn + tự thêm ---- */
const genWords=()=>Object.keys(S.d).filter(k=>k.startsWith('words-')).flatMap(k=>Object.values(S.d[k])).filter(w=>w.de&&!w.x);
let wc,wcN=-1;function allWords(){const g=genWords();if(g.length!==wcN){wcN=g.length;wc=[...WORDS,...g]}return wc}
const wordBy=id=>allWords().find(w=>w.id===id);
// chỉ tính là mạo từ khi cả cụm là danh từ, không phải „die Schule schwänzen“
const art=de=>/ [a-zäöüß]+(en|ern|eln|tun)$/.test(de)?undefined:/^(der|die|das) /.exec(de)?.[1];
const cloze=(w,fill)=>{const p=esc(w.ex).split(/\[|\]/);return p.map((x,i)=>i%2?fill(x):x).join('')};
const plain=w=>w.ex.replace(/[\[\]]/g,'');
const answers=w=>w.ex.match(/\[[^\]]+\]/g)?.map(x=>x.slice(1,-1))||[w.de];

/* ---- tranh minh hoạ ghép cảnh ---- */
const PAL=[['#ff8a7a','#ffd36b','#b83f52'],['#7fd3ff','#fff3b8','#2f7fb8'],['#ffd25e','#ff8f6b','#d9822b'],['#8fe3bb','#fffbe0','#2d8a68'],['#c7b2ff','#ffd9ec','#6d50c4'],['#ffa9d0','#fff0a6','#c64a86'],['#5fcfc5','#ffe6a1','#1d7d7c'],['#ffb27a','#fff2cf','#c9603a']];
function scene(w,cls=''){const h=hash(w.id||w.de),p=PAL[h%8],m=(h>>>4)%5,f=(h>>>7)%2,ic=w.ic?.length?w.ic:['seedling'];
  const bg=[`<circle cx="${70+h%180}" cy="62" r="42" fill="${p[1]}"/><path d="M0 142q80-44 160-12t160-18v88H0z" fill="${p[2]}" opacity=".55"/><path d="M0 166q90-26 180-6t140-12v52H0z" fill="${p[2]}"/>`,
   `<path d="M0 0h320v200z" fill="${p[1]}" opacity=".75"/><path d="M0 158h320v42H0z" fill="${p[2]}"/>`,
   [0,1,2,3,4,5,6,7].map(i=>`<path d="M160 168L${i*46-10} -10h23z" fill="${p[1]}" opacity=".6"/>`).join('')+`<ellipse cx="160" cy="194" rx="210" ry="42" fill="${p[2]}"/>`,
   `<path d="M54 200V96a106 90 0 0 1 212 0v104z" fill="${p[1]}"/><path d="M0 160h320v40H0z" fill="${p[2]}"/>`,
   `<circle cx="160" cy="112" r="118" fill="${p[1]}" opacity=".55"/><circle cx="160" cy="112" r="82" fill="${p[1]}"/><path d="M0 170q160-26 320 0v30H0z" fill="${p[2]}"/>`][m];
  const L=ic.length>2?[[92,52,118],[14,96,78],[214,82,88]]:ic.length>1?[[46,44,128],[186,78,98]]:[[96,34,136]];
  const o=L.map(([x,y,s],i)=>{if(f)x=320-x-s;return`<ellipse cx="${x+s/2}" cy="${y+s*.97}" rx="${s*.42}" ry="${s*.07}" fill="#10201f" opacity=".28"/><g class="o ${i?'f':''}" style="animation-delay:-${(h>>>i)%30/10}s"><svg x="${x}" y="${y}" width="${s}" height="${s}" viewBox="0 0 32 32">${ICONS[ic[i]]||`<g data-ic="${ic[i]}">${ICONS.seedling}</g>`}</svg></g>`});
  return`<svg class="scene ${cls}" viewBox="0 0 320 200" role="img" aria-label="Tranh cho ${esc(w.vi||w.de)}"><path fill="${p[0]}" d="M0 0h320v200H0z"/>${bg}${o[1]||''}${o[2]||''}${o[0]}</svg>`}
document.addEventListener('click',e=>{const o=e.target.closest('.scene .o');if(o){o.classList.remove('hop');void o.getBoundingClientRect();o.classList.add('hop');setTimeout(()=>o.classList.remove('hop'),650)}});

/* ---- giọng đọc ---- */
const cap={};async function use(n){if(!(n in cap))cap[n]=window.claude?.use?claude.use(n).catch(()=>null):Promise.resolve(null);return cap[n]}
let ttsReady=null,sayId=0;
function deVoice(i=0){const v=(window.speechSynthesis?.getVoices()||[]).filter(v=>/^de/i.test(v.lang));return v[i%Math.max(1,v.length)]}
function local(t,rate,i){return new Promise((ok,no)=>{if(!window.speechSynthesis)return no({code:'none'});const u=new SpeechSynthesisUtterance(t);u.lang='de-DE';u.rate=rate;const v=deVoice(i);if(v)u.voice=v;u.onend=ok;u.onerror=no;speechSynthesis.speak(u)})}
function hush(){sayId++;window.SND?.stop();try{speechSynthesis?.cancel()}catch(e){}ttsReady?.stop?.()}
// lines: chuỗi hoặc [[A|B, text],…]; on(i) báo dòng đang đọc
async function say(lines,{rate=1,on}={}){hush();const my=sayId;if(typeof lines==='string')lines=[['A',lines]];
  for(let i=0;i<lines.length;i++){if(my!==sayId)return false;on?.(i);const [sp,t]=lines[i];
    if(window.SND?.has(t))try{if(!await SND.read(t,{rate}))return false;continue}catch(e){if(my!==sayId)return false}
    try{if(ttsReady)await ttsReady.speak(t.slice(0,1900),{language:'de-DE',rate:Math.max(.7,rate),voice:sp==='B'?'rounded':'airy'});else await local(t,rate,sp==='B'?1:0)}
    catch(e){if(my!==sayId)return false;if(ttsReady&&['not_granted','unavailable','unsupported'].includes(e?.code)){ttsReady=null;i--;continue}
      if(e?.code==='rate_limited')toast('Giọng đọc đang bận, thử lại sau ít phút.');else if(e?.code!=='viewer_stopped')toast('Máy này chưa phát được giọng đọc.');return false}}
  return my===sayId}
const spk=t=>`<button class="btn sky sm" data-a="say" data-t="${esc(t)}">Nghe</button>`;

/* ---- hỏi Claude ---- */
const OFF='Phần này cần Claude. Hãy mở app khi đã đăng nhập claude.ai và cho phép dùng Claude.';
async function ask(prompt,opt={}){const s=await use('sample');if(!s)throw{message:OFF};
  try{return opt.text?(await s(prompt,opt.o||{})).text:await s.json(prompt,opt.o||{})}
  catch(e){throw{message:e?.code==='not_granted'?OFF:e?.code==='rate_limited'?'Đã chạm giới hạn dùng Claude, thử lại sau ít phút nhé.':'Claude chưa trả lời được, thử lại lần nữa nhé.'}}}
const LEARNER='Người học: sinh viên y người Việt, TestDaF hiện 4444, mục tiêu TDN 5 ở cả bốn kĩ năng. Giải thích bằng tiếng Việt, ngắn gọn, thẳng thắn, không khen xã giao. Trả về DUY NHẤT JSON hợp lệ. ';
async function busyBtn(b,f){const t=b.textContent;b.disabled=true;b.textContent='Đang xử lý …';try{await f()}catch(e){toast(e?.message||'Có lỗi, thử lại nhé.');console.warn(e)}finally{if(b.isConnected){b.disabled=false;b.textContent=t}}}

/* ---- so chữ ---- */
const norm=s=>s.toLowerCase().replace(/ae/g,'ä').replace(/oe/g,'ö').replace(/ue/g,'ü').replace(/ss/g,'ß').replace(/[„“”"'’.,;:!?…()–-]/g,' ').replace(/\s+/g,' ').trim();
const same=(a,b)=>norm(a)===norm(b);
function diff(a,b){const A=a.trim().split(/\s+/).filter(Boolean),B=b.trim().split(/\s+/),n=A.length,m=B.length,D=Array.from({length:n+1},()=>new Uint16Array(m+1));
  for(let i=n-1;i>=0;i--)for(let j=m-1;j>=0;j--)D[i][j]=norm(A[i])===norm(B[j])?D[i+1][j+1]+1:Math.max(D[i+1][j],D[i][j+1]);
  let i=0,j=0,h='',ok=0;while(i<n||j<m){if(i<n&&j<m&&norm(A[i])===norm(B[j])){h+=esc(B[j])+' ';i++;j++;ok++}else if(j<m&&(i>=n||D[i][j+1]>=D[i+1][j]))h+=`<ins>${esc(B[j++])}</ins> `;else h+=`<del>${esc(A[i++])}</del> `}
  return{h:`<div class="diff">${h}</div>`,p:Math.round(100*ok/Math.max(1,m))}}

/* ---- micro ---- */
const IOS=/iPad|iPhone/.test(navigator.userAgent)||(navigator.maxTouchPoints>1&&/Mac/.test(navigator.userAgent));
const SR=window.SpeechRecognition||window.webkitSpeechRecognition;
function listen(on){ // chép lời tiếng Đức; trả về hàm dừng
  let fin='',stop=false,r;if(!SR){return listenCap(on)}
  const go=()=>{r=new SR();r.lang='de-DE';r.continuous=true;r.interimResults=true;r.onresult=e=>{let p='';for(let i=e.resultIndex;i<e.results.length;i++){const x=e.results[i];if(x.isFinal)fin+=x[0].transcript.trim()+' ';else p+=x[0].transcript}on(fin+p)};
    r.onerror=e=>{if(e.error==='not-allowed'||e.error==='service-not-allowed'){stop=true;toast('Micro chưa dùng được ở đây. Mở app bằng Safari hoặc Chrome trên claude.ai, hoặc dùng micro trên bàn phím.')}};r.onend=()=>{if(!stop)try{go()}catch(e){}};r.start()};
  try{go()}catch(e){toast('Micro chưa dùng được ở đây.')}
  return()=>{stop=true;try{r.stop()}catch(e){}return fin}}
// Lần đầu cho phép micro thì trang tự tải lại, nên hỏi quyền trước khi đồng hồ chạy. 1 là dùng được, -1 là bị chặn
const primed={};async function primeMic(rec,txt){
  if(rec&&!primed.r)try{const s=await navigator.mediaDevices.getUserMedia({audio:true});s.getTracks().forEach(t=>t.stop());primed.r=1}catch(e){primed.r=-1}
  if(txt&&!primed.t)primed.t=!SR?(dict?1:-1):await new Promise(ok=>{const r=new SR();r.lang='de-DE';let d=0;const f=v=>{if(d)return;d=1;try{r.abort()}catch(e){}ok(v)};r.onstart=()=>setTimeout(()=>f(1),200);r.onerror=e=>f(/not-allowed|service|capture/.test(e.error)?-1:1);setTimeout(()=>f(1),5000);try{r.start()}catch(e){f(-1)}});
  const bad=(rec&&primed.r<0)||(txt&&primed.t<0);if(bad&&!primed.told){primed.told=1;micFail(rec&&primed.r<0);return false}return true}
const micFail=all=>pop(`<h2>${all?'Trang này chưa dùng được micro':'Chưa chép lời tự động được'}</h2><p>Trong app Claude trên điện thoại, trang không được dùng micro. Muốn ghi âm và chép lời, mở trang này bằng Safari hoặc Chrome tại claude.ai rồi bấm cho phép.</p><p>Còn ở đây: bạn vẫn thi theo đồng hồ. Lúc nói, chạm vào ô chữ, chọn bàn phím tiếng Đức và bấm micro của bàn phím, lời bạn nói sẽ hiện thành chữ để Claude chấm.</p>`);
// ô chép lời lúc đang nói: app tự điền, hoặc bạn đọc bằng micro bàn phím
const LIVE='<textarea id="slive" lang="de" class="liveb" aria-label="Lời bạn nói" placeholder="Lời bạn nói hiện ở đây. Nếu vẫn trống: chạm vào ô này, bấm micro trên bàn phím tiếng Đức rồi nói."></textarea>';
const liveSet=x=>{const e=$('#slive');if(e)e.value=x},liveGet=t=>{const v=$('#slive')?.value.trim()||'';return v.length>(t||'').trim().length?v:t||''};
let dict=null;function listenCap(on){if(!dict){toast('Trình duyệt này không chép lời được. Bạn gõ, hoặc dùng micro trên bàn phím nhé.');return()=>''}
  let fin='';const a=dict.onPartial(({text})=>on(fin+text)),b=dict.onFinal(({text})=>{fin+=text+' ';on(fin)});dict.start().catch(()=>toast('Micro chưa được cho phép.'));return()=>{dict.stop().catch(()=>{});setTimeout(()=>{a?.();b?.()},800);return fin}}

/* ---- tệp âm thanh giữ trong máy này ---- */
const idb=new Promise(ok=>{try{const r=indexedDB.open('garten',1);r.onupgradeneeded=()=>r.result.createObjectStore('a');r.onsuccess=()=>ok(r.result);r.onerror=()=>ok(null)}catch(e){ok(null)}});
async function blobPut(k,b){const d=await idb;if(!d)return false;return new Promise(ok=>{const t=d.transaction('a','readwrite');t.objectStore('a').put(b,k);t.oncomplete=()=>ok(true);t.onerror=()=>ok(false)})}
async function blobGet(k){const d=await idb;if(!d)return null;return new Promise(ok=>{const q=d.transaction('a').objectStore('a').get(k);q.onsuccess=()=>ok(q.result||null);q.onerror=()=>ok(null)})}

/* ---- khung trang ---- */
const V={},A={},route=()=>{const h=location.hash.slice(1);return V[h]?h:'garten'};
const go=r=>{if(location.hash.slice(1)===r)render();else location.hash=r};
let leave=null;function show(h){$('#view').innerHTML=h}
function head(t,sub,back='ueben'){return`<div><button class="back" data-a="go" data-r="${back}">‹ Quay lại</button><h1>${t}</h1>${sub?`<p class="mut" style="margin-top:8px;max-width:60ch">${sub}</p>`:''}</div>`}
const chips=(arr,cur,act)=>`<div class="chips" role="group">${arr.map(([k,t])=>`<button class="chip" data-a="${act}" data-k="${esc(k)}" aria-pressed="${k===cur}">${esc(t)}</button>`).join('')}</div>`;
const umlaut=id=>`<div class="row">${['ä','ö','ü','ß'].map(c=>`<button class="chip" data-a="ins" data-for="${id}" data-c="${c}">${c}</button>`).join('')}</div>`;
A.ins=b=>{const t=$('#'+b.dataset.for);t.setRangeText(b.dataset.c,t.selectionStart,t.selectionEnd,'end');t.focus()};
A.say=b=>say(b.dataset.t,{rate:.95});A.go=b=>go(b.dataset.r);A.close=closePop;
const micBtn=id=>`<button class="btn coral sm" data-a="mic" data-for="${id}">Nói</button>`;
let micStop=null;A.mic=b=>{const t=$('#'+b.dataset.for);if(micStop){micStop();micStop=null;b.textContent='Nói';return}const base=t.value?t.value.trim()+' ':'';b.textContent='Dừng';micStop=listen(x=>{t.value=base+x;t.dispatchEvent(new Event('input',{bubbles:true}))})};
