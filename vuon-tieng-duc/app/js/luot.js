// Lướt: mỗi thẻ là một phim ngắn diễn trên sân khấu, vuốt lên là sang phim kế. Từ mới, thẻ đến hạn và mẫu ngữ pháp
// của hôm nay nằm lẫn trong đó, trả lời xong là tính vào lịch ôn và tự tích ở trang Hôm nay.
let L=null,lIO=null;
const RN=matchMedia('(prefers-reduced-motion: reduce)').matches;
// nhịp thẻ: n từ mới, r thẻ đến hạn, x chuyện vui
const LSEQ=['n','x','r','n','x','r','n','x','r','r'],LFUN=['d','i','b','n','z','g','d','i','n','e'];
const LCAT={f:'Từ mới',c:'Nhớ lại từ vừa gặp',h:'Nghe rồi chọn',r:'Thẻ đến hạn',i:'Thành ngữ',d:'Chuyện nhỏ',n:'Cụm danh động từ',z:'Nghe số',b:'Biểu đồ',g:'Ngữ pháp',e:'Câu cho bài viết',x:'Hôm nay'};
/* ---- chọn thẻ kế tiếp ---- */
const lNew=()=>{const on=new Set(L.l.map(c=>c.k==='f'&&c.w.id)),T=(S.d.plan?.[dayKey()]?.tasks||[]).filter(t=>!t.k).map(t=>uBy[t.u]).filter(u=>u?.sk==='w');
  const U=T.length?T:L.more?UNITS.filter(u=>u.sk==='w'&&seededIn(u.sec)<u.need).slice(0,1):[];for(const u of U){const w=allWords().filter(w=>w.s===u.sec).slice(0,u.need).find(w=>!rec(w.id)?.s&&!on.has(w.id));if(w)return w}};
const lDue=()=>{const on=new Set(L.l.slice(-40).map(c=>c.id)),l=[];eachRec((id,r)=>{if(isDue(r)&&(id[0]!=='w'||r.s>0)&&!on.has(id)&&card(id))l.push([id,r.d])});return l.sort((a,b)=>a[1]-b[1])[0]?.[0]};
const lTake=(k,n)=>{const h=L.seen[k]||[];if(h.length>=n)h.length=0;let i;do i=Math.random()*n|0;while(h.includes(i));h.push(i);L.seen[k]=h;return i};
const other=(a,x,n,key=y=>y)=>{const o=[],s=new Set([key(x)]);for(const y of shuffle(a)){if(!s.has(key(y))){s.add(key(y));o.push(y)}if(o.length===n)break}return o};
const mixed=(x,o)=>{const l=shuffle([x,...o]);return{l,ok:l.indexOf(x)}};
function lFun(){const k=LFUN[L.fun++%LFUN.length];
  if(k==='d')return{k,i:lTake('d',DIALOG.length)};if(k==='i')return{k,i:lTake('i',IDIOM.length)};if(k==='z')return{k,i:lTake('z',ZAHLEN.length)};if(k==='n')return{k,i:lTake('n',NVV.length)};if(k==='b')return{k,i:lTake('b',REEL.b.length)};
  if(k==='g'){const t=(S.d.plan?.[dayKey()]?.tasks||[]).filter(t=>!t.k).map(t=>uBy[t.u]?.um).find(Boolean),u=UMBAU.find(u=>u.n===(t||0))||UMBAU.find(u=>u.k.some((c,i)=>!rec(ubId(u.n,i))))||UMBAU[lTake('gu',UMBAU.length)];const i=u.k.findIndex((c,i)=>!rec(ubId(u.n,i))&&!L.l.some(c=>c.id===ubId(u.n,i)));return{k,id:ubId(u.n,i<0?lTake('g'+u.n,u.k.length):i)}}
  const e=shuffle(ESSAYS)[0],s=shuffle(e.s.filter(s=>s[0]!=='Grafikbeschreibung').flatMap(s=>s[1]).filter(x=>x[0].length<150&&x[0].split(' ').length>6))[0]||e.s[0][1][0];return{k:'e',t:e.t,s}}
function lNext(){const n=L.l.length,w=L.wait.findIndex(x=>x.at<=n);if(w>=0)return L.wait.splice(w,1)[0].c;let p=LSEQ[L.seq++%LSEQ.length];
  if(p==='n'){const w=lNew();if(w)return{k:'f',w};p='r'}if(p==='r'){const id=lDue();if(id)return id[0]==='g'?{k:'g',id}:id[0]==='n'?{k:'n',i:+id.slice(2),id}:id[0]==='d'?{k:'i',i:+id.slice(2),id}:{k:'r',id,w:id[0]==='w'?wordBy(id):null}}return lFun()}
const lWait=(c,d)=>L.wait.push({at:L.l.length+d,c});
/* ---- lời thoại và câu của một từ ---- */
const lineIn=(de,vi,st)=>({ls:[BU.mkline(de,vi||'',st||'set zimmer')],i:0});
const mates=(w,n)=>{const a=art(w.de)?'n':w.v?'v':'a',k=x=>art(x.de)?'n':x.v?'v':'a';return other(allWords().filter(x=>x.s===w.s&&k(x)===a),w,n,x=>x.vi)};
/* ---- một thẻ đang mở ---- */
function lOpen(i){const c=L?.l[i],el=$(`.rl[data-i="${i}"]`);if(!c||!el||c.R)return;const low=c.k==='b'||c.k==='g'||c.k==='r'&&!c.w,st=new BU.Stage($('.rst',el),{top:66,foot:low?.73:.56,footW:low?.8:.69,cap:.66}),R=c.R={c,i,el,st,on:0,run:0,de:$('.kln',el),vx:$('.rvi',el),qx:$('.rq',el),ox:$('.rov',el)};
  R.hold=async ms=>{const me=R.run;let t=0;while(t<ms){if(!R.on||R.run!==me)return false;if(!SND.hold)t+=50;await wait(50)}return R.on&&R.run===me};
  R.say=async t=>{if(!L.auto)return R.hold(700);const me=R.run;try{await say(t,{rate:L.slow?.78:.95})}catch(e){}return R.on&&R.run===me};
  R.act=(sh,l,w)=>actLine(st,sh,l,{cap:R.de,rate:L.slow?.78:.95,hold:R.hold,word:w,mute:!L.auto});
  R.vi=t=>{R.vx.textContent=t||''};R.html=h=>{R.de._t=null;R.de.innerHTML=h};
  R.low=low;R.ask=(t,o,ok,{cls='',raw}={})=>new Promise(res=>{const me=R.run;R.qx.innerHTML=`${t?`<p>${t}</p>`:''}<div class="ro ${cls}">${o.map((x,j)=>`<button data-j="${j}">${raw?x:esc(x)}</button>`).join('')}</div>`;el.classList.add('as');st.raise(Math.max(0,Math.min(84,(el.querySelector('.rft').offsetHeight/st.k-st.Y1*.86)*.8)));R.qx.querySelectorAll('button').forEach(b=>b.onclick=()=>{if(R.run!==me||R.qx.dataset.d)return;const j=+b.dataset.j;if(ok!=null){R.qx.dataset.d=1;R.qx.querySelectorAll('button').forEach((x,q)=>x.classList.add(q===ok?'ok':q===j?'no':'off'));rFeel(R,j===ok)}setTimeout(()=>{delete R.qx.dataset.d;el.classList.remove('as');R.qx.innerHTML='';st.raise(0);res(j)},ok!=null?j===ok?620:1500:60)})});
  R.end=()=>{c.dn=1;el.classList.add('dn');lTicks();if(!S.d.set?.lhint?.v){put('set','lhint',{v:1});toast('Vuốt lên để sang phim kế.')}};
  const K=RK[c.k],s0=BU.sound;BU.sound=false;st.ontap=o=>st.react(o);try{K.prep(c,R)}catch(e){console.warn('thẻ lướt',c.k,e)}for(let f=0;f<14;f++)st.frame(.05);BU.sound=s0;
  // tải sẵn tiếng của thẻ này, vuốt tới là nói ngay
  if(L.auto)for(const t of[c.w&&bareW(c.w),R.l?.de,...(R.ls||[]).map(l=>l.de)])if(t)for(const x of SND.clips(t))if(x)SND.load(x[0]).catch(()=>{})}
const lShut=i=>{const c=L?.l[i];if(!c?.R)return;c.R.on=0;c.R.run++;c.R.st.destroy();c.R=null;const e=$(`.rl[data-i="${i}"]`);if(e){e.classList.remove('as');for(const q of['.kln','.rvi','.rq','.rov'])$(q,e).innerHTML='';$('.kln',e)._t=null}};
// đúng thì cả cảnh vui, sai thì ngại một chút
function rFeel(R,ok){const a=R.st.objs.find(o=>o instanceof BU.Actor&&!o.crowd&&!o.gone);BU.fx(ok?'ding':'no');if(ok)R.st.rain('stars',a||undefined);if(a&&!a.sat&&!a.lie){const m=a.moodN;a.mood(ok?'laugh':'shy');if(ok)a.hopUp(260);setTimeout(()=>{if(!a.gone)a.mood(m)},1300)}}
const rStart=(R,s)=>{R.src=s;BU.skipTo(R.st,s.ls,s.i);R.l=s.ls[s.i];R.sh=new BU.Show(R.st,R.l);R.sh.begin()};
// trò nhỏ của cảnh: chạm hay chọn cho vui, không bắt buộc, không tự giải
const rToy=R=>{const q=R.sh?.asks.find(q=>q.v!=='drag');if(!q)return;askRun(R.st,R.sh,q,{box:R.qx,hold:R.hold,auto:1e9})};
const wordH=w=>`<div class="kword">${labelH(w).replace('class="lb"','class="lb big"')}${chipsOf(w).length?`<div class="kforms">${chipsOf(w).map(([a,b])=>`<span><i>${a}</i>${esc(b)}</span>`).join('')}</div>`:''}</div>`;
// hiện từ: nhãn, dạng chia, nghĩa, đọc to
async function rWord(R,w){R.html(wordH(w));R.vi(w.vi);if(!await R.hold(260))return false;if(!await R.say(bareW(w)))return false;return R.hold(420)}
/* ---- từng loại thẻ: sk tính phút vào kĩ năng nào, prep dựng cảnh trước, run chạy khi thẻ hiện ---- */
const RK={
  // từ mới: xem cảnh, xem từ, rồi chọn nghĩa
  f:{sk:'w',prep(c,R){rStart(R,lineOf(c.w))},async run(c,R){const w=c.w;if(!await R.act(R.sh,R.l,w))return;R.vi(R.l.vi);if(!await R.hold(1500))return;
    if(!c.dn){const o=mixed(w,mates(w,2));const p=R.ask(`<b lang="de">${esc(bareW(w))}</b> nghĩa là gì?`,o.l.map(x=>x.vi),o.ok);const j=await p;if(!R.on)return;const ok=j===o.ok;if(!rec(w.id)?.s)climb(w.id,ok);lWait({k:ok&&Math.random()<.5?'h':'c',w},ok?4:2)}
    if(!await rWord(R,w))return;R.end();rToy(R)}},
  // nhớ lại: câu khuyết từ, chọn từ rồi mới diễn
  c:{sk:'w',prep(c,R){rStart(R,lineOf(c.w));R.html(gapH(R.l));R.vi(R.l.vi)},async run(c,R){const w=c.w;if(!await R.hold(500))return;if(!c.dn){const o=mixed(w,mates(w,2));const j=await R.ask('',o.l.map(bareW),o.ok,{cls:'de'});if(!R.on)return;climb(w.id,j===o.ok);if(j!==o.ok)lWait({k:'c',w},4)}
    if(!await R.act(R.sh,R.l,w))return;R.vi(R.l.vi);if(!await R.hold(1100))return;if(!await rWord(R,w))return;R.end();rToy(R)}},
  // nghe từ, chọn nghĩa, rồi xem cảnh
  h:{sk:'h',prep(c,R){const s=lineIn('',' ','set zimmer; L@-.3 calm; headphone@-.3,380 pop; radio@.35,0 rise; notes radio');s.ls[0].de='';rStart(R,s);R.html('<span class="hw">Nghe từ này</span>')},async run(c,R){const w=c.w;if(!await R.hold(300))return;if(!await R.say(bareW(w)))return;
    if(!c.dn){const o=mixed(w,mates(w,2));const j=await R.ask('',o.l.map(x=>x.vi),o.ok);if(!R.on)return;climb(w.id,j===o.ok);if(j!==o.ok)lWait({k:'c',w},3)}
    R.st.wipe();rStart(R,lineOf(w));if(!await R.act(R.sh,R.l,w))return;R.vi(R.l.vi);if(!await R.hold(1100))return;if(!await rWord(R,w))return;R.end()}},
  // thẻ đến hạn: tự nhớ, lật, tự chấm
  r:{sk:'k',prep(c,R){if(c.w){rStart(R,lineOf(c.w));R.html(gapH(R.l));R.vi(c.w.vi)}else{rStart(R,lineIn('','','set nacht; cat=Kant@-.5,0 slide; Kant sway'));R.ox.innerHTML=`<div class="rcd">${card(c.id).f}</div>`}},
    async run(c,R){const w=c.w;if(c.dn){if(w)await R.act(R.sh,R.l,w);return}await R.ask(w?'Nhớ từ này không?':'Nhớ câu này không?',['Lật thẻ'],null,{cls:'one'});if(!R.on)return;
      if(w){if(!await R.act(R.sh,R.l,w))return;if(!await rWord(R,w))return}else{const k=card(c.id);R.ox.innerHTML=`<div class="rcd">${k.b}</div>`;if(!await R.say(k.s))return}
      const j=await R.ask('',['Chưa nhớ','Nhớ rồi'],null,{cls:'two'});if(!R.on)return;w?gradeW(c.id,j?2:0):grade(c.id,j?2:0);BU.fx(j?'ding':'pop');if(j)R.st.rain('stars');else lWait({k:'r',id:c.id,w},6);R.end()}},
  // thành ngữ: diễn nghĩa đen, đoán nghĩa thật, rồi ví dụ
  i:{sk:'w',prep(c,R){const p=IDIOM[c.i];rStart(R,lineIn(p[0],p[1],REEL.i[c.i][0]))},async run(c,R){const p=IDIOM[c.i];if(!await R.act(R.sh,R.l))return;R.vi('Nghĩa đen: '+p[1]);if(!await R.hold(1300))return;
    if(!c.dn){const o=mixed(p[2],other(IDIOM.map(x=>x[2]),p[2],2));const j=await R.ask('Nghĩa thật là gì?',o.l,o.ok);if(!R.on)return;if(c.id)grade(c.id,j===o.ok?2:0);else log('n',1)}
    R.vi(p[2]);if(!await R.hold(900))return;R.st.wipe();rStart(R,lineIn(p[3],'',REEL.i[c.i][1]));if(!await R.act(R.sh,R.l))return;R.vi(p[0]+' = '+p[2]);R.end()}},
  // chuyện nhỏ: hai người nói qua lại, đoán câu chốt
  d:{sk:'h',prep(c,R){const d=DIALOG[c.i],s=REEL.d[c.i];R.d=d;R.who=x=>x==='A'?s.A:s.B;R.ls=d.l.map((x,j)=>BU.mkline(x[1],x[2],s.s[j]));const first=BU.parse(s.s[0]);R.sh=new BU.Show(R.st,R.ls[0]);R.sh.begin();R.html(esc(d.t))},
    async run(c,R){const{d,ls,st}=R;if(!await R.hold(700))return;for(let j=0;j<ls.length;j++){const l=ls[j];if(j===ls.length-1&&!c.dn){const o=mixed(l.de,other(DIALOG.flatMap((x,q)=>q===c.i?[]:[x.l.at(-1)[1]]).filter(x=>x.length<l.de.length*2+14),l.de,1));const k=await R.ask('Câu chốt là câu nào?',o.l,o.ok,{cls:'col de'});if(!R.on)return;log('n',1)}
      const sh=j?new BU.Show(st,l):R.sh,a=st.map[R.who(d.l[j][0])];sh.begin();if(a){st.bubble(a,esc(l.de));a.talk(l.de.length*70)}capInto(R.de,l,-1);R.vi(l.vi);let m=-1;if(!await karaoke(l.de,{rate:L.slow?.8:1,mute:!L.auto,on:q=>{capInto(R.de,l,q);if(q>m){m=q;sh.at(q)}}}))return;sh.end();if(!await R.hold(650))return}
      R.end()}},
  // cụm danh động từ: chọn động từ
  n:{sk:'w',prep(c,R){const p=NVV[c.i],v=nvp(p);c.v=v;rStart(R,lineIn(p[3],'',REEL.n[c.i]));R.html(`${esc(v.a)} <u class="hole"></u>${esc(v.b)}`);R.vi(p[2])},async run(c,R){const p=NVV[c.i],v=c.v.v;if(!await R.hold(500))return;
    if(!c.dn){const o=mixed(v,other(NVV.map(x=>nvp(x).v),v,2));const j=await R.ask('Động từ nào đi với cụm này?',o.l,o.ok,{cls:'de'});if(!R.on)return;grade('n:'+c.i,j===o.ok?2:0)}
    if(!await R.act(R.sh,R.l))return;if(!await R.hold(500))return;R.html(`${esc(c.v.a)} <b class="m">${esc(v)}</b>${esc(c.v.b)}`);R.vi(p[2]);R.end()}},
  // nghe số
  z:{sk:'h',prep(c,R){const t=ZAHLEN[c.i];c.n??=[...t.matchAll(/\[(.+?)\]/g)].map(m=>m[1]);rStart(R,lineIn(nb(t),'','set studio; Reporter@-.45 happy hold:studio-microphone; leinwand:?@.3,0 back'));R.html(gapped(t,()=>'<u class="hole s"></u>'))},
    async run(c,R){const t=ZAHLEN[c.i],l=R.l;if(!await R.hold(400))return;const a=R.st.map.Reporter,h=R.html;a?.talk(4000);R.sh.begin();if(!await R.say(l.de))return;
      if(!c.dn){const z=c.n.join(' … '),o=mixed(z,zVar(c.n));const j=await R.ask('Bạn nghe số nào?',o.l,o.ok,{cls:'de'});if(!R.on)return;log('n',1)}
      R.st.map['leinwand:?']?.become('leinwand:'+c.n[0].replace(/\s/g,'').slice(0,9));R.html(gapped(t,x=>`<b class="m">${x}</b>`));if(!await R.say(l.de))return;R.end()}},
  // biểu đồ tự vẽ, điền chữ tả xu hướng
  b:{sk:'s',prep(c,R){const b=REEL.b[c.i];const q=R.st.VW>800?1.2:.55;rStart(R,lineIn(b.s,b.v,`set nacht; L@-${q} ${q>1?'':'small '}happy; cat=Kant@${q} slide`));R.ox.innerHTML=chartH(b);R.html(gapH(R.l));R.vi(b.v)},async run(c,R){const b=REEL.b[c.i];$('.rch',R.ox)?.classList.add('go');R.st.map.L?.pose('up');if(!await R.hold(1500))return;
    if(!c.dn){const o=mixed(b.o[0],b.o.slice(1));const j=await R.ask('',o.l,o.ok,{cls:'de'});if(!R.on)return;log('n',1)}
    if(!await R.act(R.sh,R.l))return;R.vi(b.v);R.end()}},
  // ngữ pháp: câu cũ biến thành câu mới trước mắt
  g:{sk:'s',prep(c,R){const x=ubOf(c.id);c.x=x;const q=R.st.VW>800?1.1:.5;rStart(R,lineIn('','',`set nacht; Lehrerin@-${q} happy; cat=Kant@${q} slide`));R.ox.innerHTML=`<div class="rmo" lang="de"><small>${esc(x.c[0])}</small><div class="mo">${moTok(x.c[1])}</div></div>`;R.html('');R.vi(x.u.t)},
    async run(c,R){const x=c.x.c;if(!await R.hold(300))return;if(!c.dn){await R.ask('Tự nói câu mới trong đầu trước đã.',['Đổi câu'],null,{cls:'one'});if(!R.on)return}
      R.st.map.Lehrerin?.pose('point');morph($('.mo',R.ox),x[1],x[2]);BU.fx('whoosh');if(!await R.hold(900))return;if(!await R.say(x[2]))return;R.vi(x[3]||c.x.u.t);
      if(!c.dn){const j=await R.ask('',['Chưa nhớ','Nhớ rồi'],null,{cls:'two'});if(!R.on)return;grade(c.id,j?2:0);if(j)R.st.rain('stars');else lWait({k:'g',id:c.id},6);const u=c.x.u;if(u.k.every((_,i)=>rec(ubId(u.n,i)))&&!S.d.prog?.['um'+u.n]?.ok){doneU('um'+u.n)}}R.end()}},
  // một câu hay trong bài viết mẫu
  e:{sk:'s',prep(c,R){rStart(R,lineIn(c.s[0],c.s[1],'set bibliothek; L@-.35 happy; pult@-.3,0 front; L write; books@.5,0; cat=Kant@.1 slide'));R.html(esc(c.s[1]));R.vi('Đề '+c.t)},async run(c,R){if(!await R.hold(500))return;if(!c.dn){await R.ask('Câu này tiếng Đức nói sao?',['Xem câu'],null,{cls:'one'});if(!R.on)return;log('n',.5)}
    if(!await R.act(R.sh,R.l))return;R.vi(c.s[1]);R.end()}},
  // xong việc của hôm nay
  x:{sk:'w',prep(c,R){rStart(R,lineIn('','','set park; L@0 happy; J@-.5 happy; O@.5 happy; confetti'));R.html(esc(c.t));R.vi(c.s)},async run(c,R){for(const a of['L','J','O'])R.st.map[a]?.pose('dance');R.st.rain('confetti');BU.fx('tada');await R.ask('',['Về Hôm nay','Lướt tiếp'],null,{cls:'two'}).then(j=>{if(!R.on)return;R.end();j?lGo(1):go('garten')})}}};
// số gần giống để nghe cho kĩ: đảo hàng chục và đơn vị, đổi một chữ số
function zVar(n){const sw=x=>{const d=[...x],ix=d.map((c,i)=>/\d/.test(c)?i:-1).filter(i=>i>=0);for(let t=0;t<12;t++){const o=[...d],i=ix.length-1-(t%Math.max(1,ix.length-1)),a=ix[i],b=ix[Math.max(0,i-1)];if(t<ix.length&&a!==b&&o[a]!==o[b]&&!(Math.min(a,b)===0&&o[Math.max(a,b)]==='0'))[o[a],o[b]]=[o[b],o[a]];else o[a]=String((+o[a]+1+(t%8))%10);const r=o.join('');if(r!==x)return[r,t]}return[x+'0',0]},bump=x=>x.replace(/\d(?=\D*$)/,d=>(+d+3)%10);const k=n.length-1,a=[...n],b=[...n];a[0]=sw(n[0])[0];b[k]=bump(n[k]);const A=a.join(' … '),B=b.join(' … ');return A===B?[A,n.map(x=>x.replace(/\d/,d=>(+d+1)%10||1)).join(' … ')]:[A,B]}
/* ---- biểu đồ tự vẽ ---- */
const nice=m=>{const p=10**Math.floor(Math.log10(m)),s=[.5,1,2,2.5,5,10].map(x=>x*p/2).find(x=>m/x<=4.4)||p*5,t=[];for(let v=0;v<m+s*.35;v+=s)t.push(Math.round(v*100)/100);return[Math.max(m*1.1,t.at(-1)),t]};
function chartH(b){const W=560,H=300,l=54,r=18,t=18,bo=34,S=b.d,Y=S.flatMap(s=>s[1].map(p=>p[0])),V=S.flatMap(s=>s[1].map(p=>p[1])),x0=Math.min(...Y),x1=Math.max(...Y),[mx,tk]=nice(Math.max(...V)),X=y=>l+(W-l-r)*(y-x0)/(x1-x0),yy=v=>t+(H-t-bo)*(1-v/mx),C=['#ff6b5e','#2f6fed'],yrs=[...new Set(Y)].sort(),fm=v=>String(v).replace('.',',');
  return`<figure class="rch"><figcaption lang="de"><b>${esc(b.t)}</b>${b.u?` <span>${esc(b.u)}</span>`:''}</figcaption><svg viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(b.t)}">${tk.map(v=>`<path d="M${l} ${yy(v)}H${W-r}" stroke="#d9e2da" stroke-width="2"/><text x="${l-8}" y="${yy(v)+6}" text-anchor="end">${fm(v)}</text>`).join('')}${yrs.map((y,i)=>i===yrs.length-1||X(yrs.at(-1))-X(y)>70&&(!i||X(y)-X(yrs[i-1])>46)?`<text x="${X(y)+(i===yrs.length-1?14:0)}" y="${H-8}" text-anchor="${i===yrs.length-1?'end':'middle'}">${y}</text>`:'').join('')}
  ${S.map(([n,p],k)=>`<path class="ln" pathLength="100" d="M${p.map(q=>X(q[0]).toFixed(1)+' '+yy(q[1]).toFixed(1)).join('L')}" stroke="${C[k]}"/>${p.map((q,j)=>`<g class="pt" style="animation-delay:${(.25+j*1.1/p.length).toFixed(2)}s"><circle cx="${X(q[0])}" cy="${yy(q[1])}" r="8" fill="${C[k]}"/>${j===0||j===p.length-1||S.length<2?`<text class="v" x="${X(q[0])+(j===0?4:j===p.length-1?-4:0)}" y="${yy(q[1])+(k?26:-15)}" text-anchor="${j===0?'start':j===p.length-1?'end':'middle'}" fill="${C[k]}">${fm(q[1])}</text>`:''}</g>`).join('')}`).join('')}</svg>${S.length>1?`<p lang="de">${S.map(([n],k)=>`<i style="background:${C[k]}"></i>${esc(n)}`).join(' ')}</p>`:''}</figure>`}
/* ---- câu biến hình ---- */
const moW=t=>t.toLowerCase().replace(/[^a-zäöüß0-9]+/g,''),moTok=(t,n)=>t.split(/\s+/).map((x,i)=>`<span class="${n?.has(i)?'neu':''}">${esc(x)}</span>`).join(' ');
function morph(box,a,b){const A=[...box.children].map(e=>({e,w:moW(e.textContent),r:e.getBoundingClientRect()})),bt=b.split(/\s+/),used=new Set(),from=bt.map(t=>{const i=A.findIndex((x,i)=>!used.has(i)&&x.w===moW(t));if(i>=0)used.add(i);return i}),neu=new Set(from.map((f,i)=>f<0?i:-1).filter(i=>i>=0)),P=box.getBoundingClientRect(),gh=A.filter((x,i)=>!used.has(i));
  box.innerHTML=moTok(b,neu);[...box.children].forEach((e,i)=>{const f=from[i],r=e.getBoundingClientRect();if(f>=0){const s=A[f].r;e.style.transform=`translate(${s.left-r.left}px,${s.top-r.top}px)`}else e.style.transform='scale(0)'});
  for(const g of gh){const e=document.createElement('span');e.className='gh';e.textContent=g.e.textContent;e.style.cssText=`left:${g.r.left-P.left}px;top:${g.r.top-P.top}px`;box.append(e);requestAnimationFrame(()=>requestAnimationFrame(()=>e.classList.add('by')))}
  void box.offsetWidth;[...box.children].forEach((e,i)=>{if(e.classList.contains('gh'))return;e.style.transition=RN?'none':`transform .7s cubic-bezier(.3,1.3,.5,1) ${neu.has(i)?.45:0}s`;e.style.transform=''})}
/* ---- khung trang ---- */
const rSec=(c,i)=>`<section class="rl k-${c.k}" data-i="${i}"><div class="rst"></div><div class="rov"></div><div class="rft"><div class="rcap"><div class="kln" lang="de"></div><div class="rvi"></div></div><div class="rq"></div><div class="rbt"><span>${LCAT[c.k]}</span><button data-a="lagain" data-i="${i}" aria-label="Xem lại">${rSvg('again')}</button><button class="tx" data-a="lslow" aria-pressed="${!!L.slow}">Chậm</button><button data-a="lkeep" data-i="${i}" aria-label="Giữ vào thẻ ôn" ${lKey(c)?'':'hidden'} aria-pressed="${lKept(c)}">${rSvg('keep')}</button></div></div></section>`;
const rIco={again:'<path d="M4.5 12a7.5 7.5 0 1 0 2.6-5.7M4.5 4.5v4h4"/>',keep:'<path d="M12 20s-7.5-4.6-7.5-10A4.2 4.2 0 0 1 12 7.6 4.2 4.2 0 0 1 19.5 10c0 5.4-7.5 10-7.5 10z"/>',son:'<path d="M4 9.5v5h3.5L12 18.5v-13L7.5 9.5zM15.5 9a4 4 0 0 1 0 6M18 6.5a7.5 7.5 0 0 1 0 11"/>',soff:'<path d="M4 9.5v5h3.5L12 18.5v-13L7.5 9.5zM16 9.5l5 5M21 9.5l-5 5"/>'},rSvg=n=>`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${rIco[n]}</svg>`;
const lKey=c=>c.k==='i'?'d:'+c.i:'',lKept=c=>{const k=lKey(c);return!!(k&&rec(k))};
const lMin=()=>{const o=S.d.log?.[dayKey()]||{};return['w','h','l','s','p','k'].reduce((a,k)=>a+(o[k]||0),0)};
// thanh trên: phút hôm nay so với mục tiêu
function lHead(){const h=$('#rhd');if(!h)return;const m=Math.round(lMin()),cap=S.d.cap?.[dayKey()]?.v,p=Math.min(1,m/(cap||20));h.innerHTML=`<button class="rpl" data-a="go" data-r="garten" aria-label="Về trang Hôm nay"><svg viewBox="0 0 36 36" aria-hidden="true"><circle cx="18" cy="18" r="14" fill="none" stroke="#ffffff40" stroke-width="5"/><circle cx="18" cy="18" r="14" fill="none" stroke="#ffc53d" stroke-width="5" stroke-linecap="round" pathLength="100" stroke-dasharray="${(p*100).toFixed(1)} 100" transform="rotate(-90 18 18)"/></svg>${cap?`${m} trên ${cap} phút`:`${m} phút hôm nay`}</button><button class="rsn" data-a="lauto" aria-pressed="${L.auto}" aria-label="${L.auto?'Tắt tiếng':'Bật tiếng'}">${rSvg(L.auto?'son':'soff')}</button>`}
V.luot=()=>{hush();if(!L||L.day!==dayKey()){L={l:[],seen:{},wait:[],seq:0,fun:Math.random()*4|0,at:0,day:dayKey(),auto:S.d.set?.lauto?.v??true,slow:S.d.set?.phcham?.v,more:S.d.plan?.[dayKey()]?0:1}}
  if(L.l.length>40){const n=Math.max(0,L.at-6);L.l.splice(0,n);L.at-=n;L.wait.forEach(w=>w.at-=n)}L.l.forEach(c=>c.R=null);while(L.l.length<L.at+3)L.l.push(lNext());
  show(`<div class="feed" id="feed" tabindex="0" aria-label="Phim ngắn, vuốt lên để sang phim kế">${L.l.map(rSec).join('')}</div><div class="rhd" id="rhd"></div>`);lHead();BU.sound=L.auto;const f=$('#feed');f.scrollTop=L.at*f.clientHeight;
  lIO=new IntersectionObserver(es=>{for(const e of es)if(e.isIntersecting&&e.intersectionRatio>.6)lEnter(+e.target.dataset.i)},{root:f,threshold:[.61]});$$('.rl',f).forEach(x=>lIO.observe(x));icoWait().then(()=>route()==='luot'&&f.isConnected&&lEnter(L.at,1));nmLoad()};
function lEnter(i,force){if(!L||!icoOK||route()!=='luot'||!force&&i===L.at&&L.l[i]?.R?.on)return;const p=L.l[L.at];if(p?.R&&L.at!==i){p.R.on=0;p.R.run++;p.R.st.stop();hush()}L.at=i;const f=$('#feed');while(L.l.length<i+3){const c=lNext();L.l.push(c);f.insertAdjacentHTML('beforeend',rSec(c,L.l.length-1));lIO.observe(f.lastElementChild)}
  L.l.forEach((c,j)=>{if(c.R&&Math.abs(j-i)>1)lShut(j)});lOpen(i);lRun(i);setTimeout(()=>{if(L?.at===i&&route()==='luot'){lOpen(i+1);if(i)lOpen(i-1)}},500);lastAct=now();L.sk=RK[L.l[i].k].sk;lHead()}
async function lRun(i){const c=L.l[i],R=c?.R;if(!R)return;R.on=1;R.run++;R.st.start();try{await RK[c.k].run(c,R)}catch(e){console.warn('thẻ lướt',c.k,e)}}
const lGo=d=>{const f=$('#feed');f?.scrollTo({top:(L.at+d)*f.clientHeight,behavior:RN?'auto':'smooth'})};
function lStop(){lIO?.disconnect();lIO=null;BU.sound=true;if(L)L.l.forEach((c,i)=>{if(c.R){c.R.on=0;c.R.run++;c.R.st.destroy();c.R=null}})}
// sau mỗi thẻ: việc trong Hôm nay đã đủ thì tự tích
function lTicks(){const k=dayKey(),T=S.d.plan?.[k]?.tasks||[];let hit='';for(const t of T){const u=uBy[t.u];if(!t.k&&u?.sk==='w'&&seededIn(u.sec)>=u.need){doneW(u.sec);hit='Đủ 8 từ mới, việc này đã tích ở trang Hôm nay.'}}
  if(!dueCount()&&!S.d.revd?.[k]?.v&&L.l.some(c=>'rgni'.includes(c.k)&&c.id&&c.dn)){put('revd',k,{v:1});hit=hit||'Hết thẻ đến hạn hôm nay.'}
  if(hit){const P=S.d.plan?.[k]?.tasks||[],left=P.filter(t=>!t.k).length;L.more=1;lWait({k:'x',t:'Geschafft!',s:hit+(P.length?left?` Còn ${left} việc nữa.`:' Xong mục tiêu hôm nay.':'')},0)}lHead()}
A.lauto=()=>{L.auto=!L.auto;put('set','lauto',{v:L.auto});BU.sound=L.auto;if(!L.auto)hush();lHead();A.lagain({dataset:{i:L.at}})};
A.lslow=()=>{L.slow=!L.slow;put('set','phcham',{v:L.slow?1:0});$$('[data-a=lslow]').forEach(b=>b.setAttribute('aria-pressed',L.slow));toast(L.slow?'Giọng đọc chậm lại.':'Giọng đọc nhịp thường.')};
A.lagain=b=>{const i=+b.dataset.i;if(i!==L.at)return;hush();lShut(i);lOpen(i);lRun(i)};
A.lkeep=b=>{const c=L.l[b.dataset.i],k=lKey(c);if(rec(k))return toast('Câu này đã ở trong thẻ ôn.');setRec(k,{s:4,iv:1,e:2.5,d:morning(1),n:0,l:0});b.setAttribute('aria-pressed',true);BU.fx('heart');toast('Ngày mai câu này quay lại.')};
document.addEventListener('keydown',e=>{if(route()!=='luot'||!L)return;if(e.key==='ArrowDown'||e.key==='PageDown'){e.preventDefault();lGo(1)}else if(e.key==='ArrowUp'||e.key==='PageUp'){e.preventDefault();lGo(-1)}else if(/^[1-4]$/.test(e.key))$$(`.rl[data-i="${L.at}"] .ro button`)[e.key-1]?.click()});
