// Tranh của từ: chính cảnh của từ đó trong phim, dựng tĩnh ở mọi chỗ cần hình. Trên thẻ đã lật và trong ô xem từ thì cảnh diễn thật, chạm để xem lại.
const PO={top:4,vh:540,footW:.84};
const picH=(w,{mask,live}={})=>`<div class="pic" data-w="${esc(w.id)}"${mask?' data-mask="1"':''}${live?' data-live="1"':''} role="img" aria-label="Cảnh cho ${esc(w.vi)}"></div>`;
// biển chữ trong cảnh có ghi sẵn từ đang hỏi thì che lại
function picMask(st,w){const k=w.de.replace(/^(der|die|das|sich|etw\.|jdn?\.|jdm\.) /,'').toLowerCase().match(/[a-zäöüß]{4,}/g)?.map(x=>x.slice(0,6))||[];for(const o of st.objs){const T=[...o.g.querySelectorAll('text')],s=T.map(t=>t.textContent).join('').toLowerCase().replace(/[^a-zäöüß]/g,'');if(T.length&&k.some(x=>s.includes(x)))T.forEach((t,i)=>t.textContent=i?'':'…')}}
function picStill(el){const w=wordBy(el.dataset.w);if(!w)return;const s=lineOf(w),st=new BU.Stage(el,PO),q=BU.sound;BU.sound=false;try{BU.skipTo(st,s.ls,s.i);const sh=new BU.Show(st,s.ls[s.i]);sh.noCam=1;sh.begin();sh.end();for(let f=0;f<44;f++)st.frame(.05);st.clearBubbles();st.untag();st.look(null);if(st.dk)st.dk.style.opacity=Math.min(.24,st.dk.style.opacity);if(el.dataset.mask)picMask(st,w);st.frame(.05)}catch(e){console.warn('tranh',w.de,e)}BU.sound=q;st.ro.disconnect();st.map={};el.classList.add('in')}
// cảnh diễn lại câu của từ; word: đọc từ trước rồi mới tới câu
async function picPlay(el,{word=1}={}){const w=wordBy(el.dataset.w);if(!w)return;const me=el._r=(el._r||0)+1,live=()=>el.isConnected&&el._r===me,hold=async ms=>{for(let t=0;t<ms;t+=50){if(!live())return false;await wait(50)}return live()},s=lineOf(w),l=s.ls[s.i];hush();
  let st=el._st;if(!st){el.innerHTML='';st=el._st=new BU.Stage(el,PO);st.ontap=()=>picPlay(el,{word:0})}el.classList.add('in');st.wipe();BU.skipTo(st,s.ls,s.i);const sh=new BU.Show(st,l);BU.sound=false;sh.begin();st.start();
  if(word&&(!await say(bareW(w),{rate:.95})||!live()))return;if(!await hold(word?250:0))return;await actLine(st,sh,l,{cap:el.parentNode.querySelector('.pln'),hold})}
let pIO,pRun=0;const pQ=[];
// dựng dần những tranh sắp hiện, mỗi khung hình vài tranh để cuộn không giật
function picIn(root){const l=root.querySelectorAll('.pic:not([data-on])');if(!l.length)return;pIO??=new IntersectionObserver(es=>{for(const e of es)if(e.isIntersecting){pIO.unobserve(e.target);pQ.push(e.target)}if(!pRun&&pQ.length){pRun=1;icoWait().then(function f(){const t=now();while(pQ.length&&now()-t<12){const e=pQ.shift();if(e.isConnected&&!e._st)picStill(e)}if(pQ.length)requestAnimationFrame(f);else pRun=0})}},{rootMargin:'260px'});l.forEach(e=>{e.dataset.on=1;if(!e.dataset.live)pIO.observe(e)})}
// câu của từ: câu trong phim, chữ cần học in đậm
const exH=w=>{const s=lineOf(w),l=s.ls[s.i];return`<span lang="de" class="pln kln">${l.de.split(' ').map((x,i)=>`<span class="${l.mk.has(i)?'m':''}">${esc(x)}</span>`).join(' ')}</span>`},exV=w=>{const s=lineOf(w);return s.ls[s.i].vi};
const formH=w=>chipsOf(w).length?`<span class="kforms">${chipsOf(w).map(([a,b])=>`<span lang="de"><i>${a}</i>${esc(b)}</span>`).join('')}</span>`:'';
