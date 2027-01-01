// Phim từ vựng: mỗi bài là một tập chuyện (data/serie.js) diễn trên sân khấu của buehne/szene/regie.
// Chữ chạy theo tiếng, nhân vật diễn đúng lúc từ được đọc, người học chạm, kéo, chọn để chuyện đi tiếp.
/* ---- nhãn từ: mạo từ một ô màu, danh từ một ô, động từ một ô riêng ---- */
const partsOf=w=>{const d=w.de.replace(/ \((Pl\.|Institut)\)/,''),a=art(w.de);if(a)return[[a,'art '+a],[d.slice(4),'nn']];
  if(w.v&&d!==w.v&&d.includes(w.v)){const i=d.lastIndexOf(w.v),o=d.slice(0,i).trim(),r=d.slice(i+w.v.length).trim();return[...(o?[[o,'ob']]:[]),[w.v,'vb'],...(r?[[r,'pp']]:[])]}
  return[[d,w.v?'vb':'nn']]};
const labelH=w=>`<span class="lb" lang="de">${partsOf(w).map(([t,c])=>`<b class="${c}">${esc(t)}</b>`).join('')}</span>`;
const chipsOf=w=>w.v&&w.f?w.f.split(', ').map((x,i)=>[['heute','früher','schon'][i],(/^(hat|ist)/.test(x)?'':'er ')+x]):w.pl?[['số nhiều',w.pl]]:[];
const bareW=w=>w.de.replace(/ \((Pl\.|Institut)\)/,'');
/* ---- chữ chạy theo tiếng ---- */
// đo sức nặng từng chữ để biết lúc nào giọng đọc tới chữ đó
const kWeight=t=>{const l=t.replace(/[^A-Za-zÄÖÜäöüß]/g,'').length,n=(t.match(/\d/g)||[]).length;return l+n*4+2.2+(/[,;:–]$/.test(t)?3:0)};
const kTokens=t=>{const l=t.trim().split(/\s+/);let s=0;const w=l.map(x=>{const a=s;s+=kWeight(x);return a});return{l,at:w.map(x=>x/s)}};
let kOn=0;async function karaoke(...a){kOn++;try{return await kRun(...a)}finally{kOn--}}
// chạm vật nào thì nghe tên vật đó, trừ lúc đang đọc dở một câu
const nmLoad=()=>setTimeout(()=>CLIPS.nm&&SND.load('nm').catch(()=>{}),3500);
BU.onname=n=>{if(!kOn&&!SND.hold&&SND.au.paused&&!(route()==='luot'&&!L?.auto))say(n,{rate:.95})};
async function kRun(text,{rate=1,on,mute}={}){const c=SND.clips(text),T=c.length===1?[text]:splitS(text);let base=0;const my=++sayId;SND.stop();
  for(let i=0;i<T.length;i++){const k=kTokens(T[i]),pos=p=>{let j=0;while(j<k.l.length-1&&p>=k.at[j+1])j++;return j};
    let ok;if(c[i]&&!mute)try{const[f,at,d]=c[i];ok=await SND.seg(f,at-.05,d+.12,{rate,tick:t=>on?.(base+pos((t-at)/d))})}catch(e){if(my!==sayId)return false;ok=null}
    if(ok==null){// không có tiếng thì chữ vẫn chạy
      const d=Math.max(700,T[i].length*70/rate);let t=0,p=now();while(t<d){if(my!==sayId)return false;const n=now();if(!SND.hold){t+=n-p;on?.(base+pos(t/d))}p=n;await wait(50)}ok=true}
    if(!ok||my!==sayId)return false;base+=k.l.length}
  on?.(-1);return true}
const wait=ms=>new Promise(r=>setTimeout(r,ms));
/* ---- phụ đề ---- */
const capInto=(el,l,cur)=>{if(!el)return;if(el._t!==l.de){el._t=l.de;el.innerHTML=l.de.split(' ').map(x=>`<span>${esc(x)}</span>`).join(' ')}[...el.children].forEach((x,i)=>{x.className=(l.mk.has(i)?'m ':'')+(i===cur?'on':'')})};
/* ---- một câu: diễn và đọc ---- */
async function actLine(st,sh,l,{cap,rate=.95,hold,word,mute}){sh.onkey=o=>{if(o&&word)st.tag(o,labelH(word))};sh.begin();capInto(cap,l,-1);if(!await hold(st.sw?1150:420))return false;
  let m=-1;const r=await karaoke(l.de,{rate,mute,on:j=>{capInto(cap,l,j);if(j>m){m=j;sh.at(j)}}});if(!r)return false;sh.end();return hold(520)}
/* ---- tương tác trong cảnh: chạm, kéo thả, chọn ---- */
function askRun(st,sh,q,{box,hold,auto=8500}){return new Promise(async ok=>{let fin=0,n=0;const H=document.createElement('div');H.className='khand';H.innerHTML=ICONS['backhand-index-pointing-down']?`<svg viewBox="0 0 32 32">${ICONS['backhand-index-pointing-down']}</svg>`:'';
  const a=st.map[q.r],b=q.to?st.map[q.to]:null,end=async r=>{if(fin)return;fin=1;H.remove();st.onframe=st.ondrop=st.canDrag=st.want=st.q=null;st.raise(0);st.ontap=o=>st.react(o);box.innerHTML='';if(r===false)return ok(false);sh.res(q);ok(await hold(1500))};
  if(q.v!=='pick'&&!a||q.v==='drag'&&!b){console.warn('tương tác thiếu vật',q.r,q.to);return end(1)}
  box.innerHTML=`<div class="khint"><p>${esc(q.hint)}${q.wo?` <b lang="de">${esc(q.wo)}</b>`:''}</p>${q.v==='pick'?`<div class="kpick" lang="de">${q.l.map((t,i)=>`<button data-i="${i}">${ICONS[t]?`<svg viewBox="0 0 32 32">${ICONS[t]}</svg>`:esc(t)}</button>`).join('')}</div>`:q.n>1?`<span class="kdots">${'<i></i>'.repeat(q.n)}</span>`:''}</div>`;
  st.untag();st.look(null);{// nâng cảnh vừa đủ để vật không nằm sau khung chữ
    const f=(box.closest('.kfoot,.rft')||box).getBoundingClientRect().top-st.host.getBoundingClientRect().top,lo=Math.max(...[a,b].filter(Boolean).map(o=>st.scr(0,Math.max(o.y.x,o.y.to))[1]),0);st.raise(BU.clamp((lo-f)/st.k+16,q.v==='tap'&&q.n>1?50:34,150))}// vật cần chạm đưa lên trước mọi vật khác
  st.want=[a,b];st.q=q;if(a&&!q.wo&&!(a instanceof BU.Actor)&&!a.fol&&a.g.parentNode===st.w)st.w.append(a.g);let idle=0,t=0;const go=()=>{const p=a.x;b&&(a.x.to=b.x.to,a.y.to=b.y.to-(b.hh||b.H)*.35);setTimeout(()=>end(1),420)};
  if(q.v==='pick'){box.querySelectorAll('button').forEach(e=>e.onclick=()=>{if(fin)return;idle=0;if(+e.dataset.i===q.n||q.n<0){e.classList.add('ok');BU.fx('ding');setTimeout(()=>end(1),480)}else{e.classList.add('no');BU.fx('no');setTimeout(()=>e.classList.remove('no'),600)}});st.ontap=o=>st.react(o)}
  else{const hand=()=>{if(!H.isConnected){st.ov.append(H);st.focus(a)}},same=o=>o===a||q.wo&&BU.nameOf(o.name,o.key)===q.wo;if(q.wo)setTimeout(()=>fin||hand(),4200);else hand();
    if(q.v==='tap')st.ontap=o=>{idle=0;if(!same(o)){if(q.wo)setTimeout(()=>fin||hand(),900);return st.react(o)}if(q.wo){BU.fx('ding');st.react(o);return end(1)}n++;box.querySelectorAll('.kdots i')[n-1]?.classList.add('on');if(a.hopUp){a.hopUp(230);a.s.v+=3}else{a.s.v+=6;BU.fx('pop')}if(n>=q.n)end(1)};
    else{st.canDrag=o=>o===a;st.ontap=o=>{idle=0;o===a||o===b?go():st.react(o)};st.ondrop=()=>{const p=a.mid(),m=b.mid(),near=Math.abs(p[0]-m[0])<(b.w||80)*.5*b.s.x+54&&Math.abs(p[1]-m[1])<(b.hh||b.H)*.5*b.s.x+70;if(near)end(1);else BU.fx('boing');return near}}
    st.onframe=dt=>{t+=dt;const p=a.mid(),tp=a.top();let x=p[0],y=tp-4;if(b){const u=(t%2.2)/1.5,e=Math.min(1,Math.max(0,u));const m=b.mid();x=BU.lerp(p[0],m[0],e*e*(3-2*e));y=BU.lerp(p[1]-20,m[1]-20,e*e*(3-2*e))}else y-=10*Math.abs(Math.sin(t*4.4));const s=st.scr(x,y);H.style.transform=`translate(${BU.f1(s[0]-26)}px,${BU.f1(Math.max(4,s[1]-54))}px)`;H.style.opacity=a.held?0:1}}
  while(!fin){if(!await hold(100))return end(false);idle+=100;if(idle>auto){idle=0;if(q.v==='pick'){box.querySelectorAll('button')[Math.max(0,q.n)]?.classList.add('ok');await hold(700);end(1)}else if(q.v==='drag')go();else end(1)}}})}
/* ---- lời phim cho một danh sách từ ---- */
let lsC,lsN=-1;const lessonOf=w=>{const a=allWords();if(lsN!==a.length){lsN=a.length;lsC=new Map();const n={};for(const x of a){const i=n[x.s]=(n[x.s]??-1)+1;lsC.set(x.id,x.s+'-'+(i>>3))}}return lsC.get(w.id)||null};
// tập có chuyện (e.l: câu viết riêng) hoặc bài chỉ có lời diễn cho câu ví dụ (e.s)
const episode=key=>{const e=window.SERIE?.[key];if(!e)return null;if(e.p)return e.p;const[s,r]=key.split('-'),ws=allWords().filter(w=>w.s===s).slice(r*8,r*8+8);let i=-1;
  if(e.s)return e.p={t:BOOK.find(b=>b.id===s)?.t||'',v:'',n:+r+1,key,ls:ws.map((w,j)=>{const l=BU.mkline(w.ex,w.exvi,e.s[j]||'');l.w=w;return l})};
  return e.p={t:e.t,v:e.v,key,ls:e.l.map(x=>{const pl=x[0][0]==='+',l=BU.mkline(pl?x[0].slice(1).trim():x[0],x[1],x[2]);if(l.mk.size){if(!pl)i++;l.w=ws[i];l.plus=pl}return l})}};
// câu của một từ trong phim, và câu đó để trống chỗ từ cần nhớ
const lineOf=w=>{const k=lessonOf(w),e=k&&episode(k);if(e){const i=e.ls.findIndex(l=>l.w?.id===w.id);if(i>=0)return{ls:e.ls,i}}return{ls:BU.compose([w]),i:0}};
const gapH=l=>{let h='',on=0;l.de.split(' ').forEach((t,i)=>{if(l.mk.has(i)){const p=/[.,;:!?“”]+$/.exec(t),z=p&&!l.mk.has(i+1)?esc(p[0]):'';if(!on)h+=`<span class="nw"><u class="hole"></u>${z}</span> `;else if(z)h=h.replace(/<\/span> $/,z+'</span> ');on=1}else{h+=esc(t)+' ';on=0}});return h};
/* ---- hỏi nhanh giữa phim: tìm một vật theo tên tiếng Đức, hoặc nhớ lại một từ vừa gặp; cách hai câu mới hỏi một lần ---- */
function quickAsk(f,k){const st=f.st,l=f.ls[k],nx=f.ls[k+1];if(Math.abs(k-(f.la??-1))<2||nx?.seg.some(s=>s.k==='ask'))return;f.old??=new Set();const ft=$('.kfoot')?.getBoundingClientRect().top||st.PH;
  const wo=()=>{const nm=(o,key)=>BU.nameOf(o.name,key),O=Object.entries(st.map).filter(([key,o])=>{if(o instanceof BU.Actor||o.gone||o.fol||!/^(der|die|das) /.test(nm(o,key))||/ (Zahl|Wort|Frage|Glanz|Knall|Wirbel|Stille|Unendlichkeit|Empfang|Kreislauf|Gedanke|Luft|Kälte|Wärme|Gefahr|Verbot|Ausrufezeichen|Spalt)$/.test(nm(o,key)))return;const[x,y]=st.scr(...o.mid());return o.w*o.s.to*st.k>36&&x>24&&x<st.PW-24&&y>64&&y<ft-60}),N=[...new Set(O.map(([key,o])=>nm(o,key)))].filter(n=>!f.old.has(n));if(!N.length||O.length<2)return;const n=shuffle(N)[0],key=O.find(([key,o])=>nm(o,key)===n)[0];f.old.add(n);return{v:'tap',r:key,n:1,hint:'Chạm vào',wo:n,then:[]}};
  const nho=()=>{const W=f.ls.filter(x=>x.ep===l.ep&&x.w&&!x.plus).map(x=>x.w),c=W.indexOf(l.w),i=c-1;if(i<0||W.length<4)return;const w=W[i];if(f.old.has(w.id))return;f.old.add(w.id);const o=mixed(bareW(w),shuffle(W.filter(x=>x!==w&&x!==l.w&&x.vi!==w.vi)).slice(0,2).map(bareW));return{v:'pick',l:o.l,n:o.ok,hint:`Từ nào là „${w.vi}“?`,then:[]}};
  const q=(f.qn=(f.qn||0)+1)%2?wo()||nho():nho()||wo();if(q)f.la=k;return q}
function filmOf(ws){const g=new Map();for(const w of ws){const k=lessonOf(w)||w.s+'-x';g.has(k)?g.get(k).push(w):g.set(k,[w])}const P=[];for(const[k,l]of g){const e=episode(k);P.push(e||{t:BOOK.find(b=>b.id===l[0].s)?.t||'',v:'',ls:BU.compose(l)})}return P}
/* ---- máy chiếu ---- */
let F=null;
const kIco={prev:'<path d="M15 5l-7 7 7 7"/>',next:'<path d="M9 5l7 7-7 7"/>',pause:'<path d="M9 6v12M15 6v12"/>',play:'<path fill="currentColor" d="M8 5l11 7-11 7z"/>',x:'<path d="M6 6l12 12M18 6L6 18"/>'},kSvg=n=>`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${kIco[n]}</svg>`;
function filmPlay(ws,done){hush();BU.sound=true;document.body.classList.add('kino');const P=filmOf(ws),ls=P.flatMap(p=>p.ls.map((l,i)=>({...l,ep:p,i,first:!i})));F={P,ls,k:0,run:0,done,slow:S.d.set?.phcham?.v,vi:S.d.set?.phnghia?.v!==0};for(const x of new Set(ws.flatMap(w=>['s'+w.s.replace('.',''),'w'+w.s.replace('.','')])))if(CLIPS[x])SND.load(x).catch(()=>{});
  show(`<div class="kn"><div class="kst" id="kst"></div><div class="kbar"><button class="kb" data-a="fquit" aria-label="Dừng phim">${kSvg('x')}</button><div class="kseg" id="kseg">${ls.map(()=>'<i></i>').join('')}</div></div>
  <div class="kfoot"><div id="kask"></div><div class="kcap"><div id="fcap" class="kln" lang="de"></div><div id="fvi"></div></div><div class="kctl"><button class="kt" data-a="fvi" aria-pressed="${F.vi}">Việt</button><button class="kb" data-a="fback" aria-label="Câu trước">${kSvg('prev')}</button><button class="kb big" data-a="fpause" id="fpp" aria-label="Tạm dừng">${kSvg('pause')}</button><button class="kb" data-a="fnext" aria-label="Câu sau">${kSvg('next')}</button><button class="kt" data-a="fslow" aria-pressed="${!!F.slow}">Chậm</button></div></div></div>`);
  F.st=new BU.Stage($('#kst'),{top:58});F.st.ontap=o=>F.st.react(o);F.st.start();const f=F;icoWait().then(()=>{if(F===f)filmRun(0)});nmLoad()}
async function filmRun(k,jump){const me=++F.run,f=F,live=()=>F===f&&f.run===me,hold=async ms=>{let t=0;while(t<ms){if(!live())return false;if(!SND.hold)t+=50;await wait(50)}return live()};fHold(false);hush();const st=f.st;st.onframe=null;st.ondrop=st.canDrag=null;st.ontap=o=>st.react(o);$('#kask').innerHTML='';
  if(k>=f.ls.length){const d=f.done;filmStop();return d()}f.k=k;const l=f.ls[k];[...$('#kseg').children].forEach((x,i)=>x.className=i<k?'on':i===k?'now':'');$('#fvi').textContent='';const cap=$('#fcap');cap._t=null;cap.innerHTML='';
  if(l.first||jump){st.wipe();if(!l.first)BU.skipTo(st,l.ep.ls,l.i,1)}
  if(l.first&&l.ep.ls.length>3&&l.ep.key&&!jump){const s=l.seg.find(s=>s.k==='set');if(s)st.scene(s.v);const t=document.createElement('div');t.className='ktit';document.querySelector('.kn').classList.add('tit');t.innerHTML=`<h1 lang="de">${esc(l.ep.t)}</h1><p>${esc(l.ep.v||`Bài ${l.ep.n}, ${l.ep.ls.length} từ`)}</p>`;st.host.append(t);BU.fx('chime');const r=await hold(2100);t.classList.add('bye');document.querySelector('.kn')?.classList.remove('tit');setTimeout(()=>t.remove(),400);if(!r)return}
  const sh=f.sh=new BU.Show(st,l),w=l.w,rate=f.slow?.78:.95;if(!await actLine(st,sh,l,{cap,rate,hold,word:w}))return;if(f.vi)$('#fvi').textContent=l.vi;if(!await hold(l.vi&&f.vi?900:200))return;
  for(const q of sh.asks){f.la=k;if(!await askRun(st,sh,q,{box:$('#kask'),hold}))return}
  if(w&&!l.plus){cap._t=null;cap.innerHTML=`<div class="kword">${labelH(w).replace('class="lb"','class="lb big"')}${chipsOf(w).length?`<div class="kforms">${chipsOf(w).map(([a,b])=>`<span><i>${a}</i>${esc(b)}</span>`).join('')}</div>`:''}</div>`;$('#fvi').textContent=w.vi;BU.fx('ding');const o=sh.an&&!sh.an.gone?sh.an:null;if(o&&!st.tg)st.tag(o,labelH(w));if(!await hold(300))return;if(!await karaoke(bareW(w),{rate}))return;if(!await hold(chipsOf(w).length?1500:1000))return}
  else if(!await hold(500))return;
  const qq=quickAsk(f,k);if(qq&&!await askRun(st,sh,qq,{box:$('#kask'),hold}))return;
  filmRun(k+1)}
const fHold=v=>{SND.hold=v;if(F?.st)F.st.hold=v;const b=$('#fpp');if(b){b.innerHTML=kSvg(v?'play':'pause');b.setAttribute('aria-label',v?'Xem tiếp':'Tạm dừng')}document.querySelector('.kn')?.classList.toggle('hold',v)};
A.fpause=()=>{if(!F)return;const v=!SND.hold;fHold(v);if(v)SND.au.pause();else if(SND.au.src&&SND.au.currentTime>.05)SND.au.play().catch(()=>{})};
A.fnext=()=>{if(!F)return;const l=F.ls[F.k],n=F.ls[F.k+1];if(n&&!n.first&&F.sh?.l===l){F.sh.end();F.sh.asks.forEach(q=>F.sh.res(q));filmRun(F.k+1)}else filmRun(F.k+1,1)};
A.fback=()=>F&&filmRun(Math.max(0,F.k-1),1);A.fskip=()=>F&&filmRun(F.ls.length);
A.fslow=b=>{F.slow=!F.slow;put('set','phcham',{v:F.slow?1:0});b.setAttribute('aria-pressed',F.slow);toast(F.slow?'Từ câu sau đọc chậm hơn.':'Từ câu sau đọc nhịp thường.')};A.fvi=b=>{F.vi=!F.vi;put('set','phnghia',{v:F.vi?1:0});b.setAttribute('aria-pressed',F.vi);$('#fvi').textContent=F.vi?F.ls[F.k].vi:''};
A.fquit=()=>{filmStop();Q=null;TD.on?go('garten'):render()};function filmStop(){document.body.classList.remove('kino');if(F){F.run++;F.st?.destroy();F=null}SND.hold=false;hush()}
