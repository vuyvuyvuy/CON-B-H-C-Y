// Ngữ pháp: đổi câu theo mẫu của Uni sicher 1. Mỗi mẫu một bài: quy tắc, 8 thẻ lật, ghép lại 3 câu
let UB=null;
const ubId=(n,i)=>`g:${n}-${i}`,ubDone=n=>!!S.d.prog?.['um'+n]?.ok,ubKnow=u=>u.k.filter((c,i)=>rec(ubId(u.n,i))).length;
const ubOf=id=>{const m=/^g:(\d+)-(\d+)$/.exec(id),u=m&&UMBAU.find(x=>x.n===+m[1]),c=u?.k[m[2]];return c&&{u,c}};
// tô những chữ mới xuất hiện ở câu sau, để thấy ngay chỗ đã đổi
const ubDiff=(a,b)=>{const w=t=>t.toLowerCase().replace(/[^a-zäöüß0-9]+/g,''),s=new Set(a.split(/\s+/).map(w));return b.split(/\s+/).map(x=>s.has(w(x))?esc(x):`<mark>${esc(x)}</mark>`).join(' ')};
const ubPos=u=>u.c==='sky'?'skyc':u.c;
V.umbau=()=>{if(UB)return ubDraw();const row=u=>{const k=ubKnow(u),d=ubDone(u.n);return`<button class="tb ${ubPos(u)}" style="width:100%" data-a="ubgo" data-k="${u.n}"><i class="ubn">${u.n}</i><span><b>${esc(u.t)}</b>${d?'đã học xong, thẻ nằm trong Ôn thẻ':k?`đã lật ${k} trên ${u.k.length} thẻ`:u.k.length+' thẻ, khoảng 9 phút'}</span>${d?'<em>✓</em>':''}</button>`};
  show(`<div class="wrap stack">${head('Ngữ pháp','Mỗi mẫu là một cách đổi câu. Xem quy tắc, lật 8 thẻ, ghép lại 3 câu. Câu lấy từ các bài đọc của Uni sicher 1.')}
  <h2>Cần cho TDN 5</h2><p class="mut">Dùng thẳng vào bài viết, và gặp hoài trong bài đọc.</p><div class="lst">${UMBAU.filter(u=>u.tier===1).map(row).join('')}</div>
  <h2>Củng cố nền</h2><p class="mut">Bạn đã biết phần lớn. Lật nhanh để chắc trật tự từ.</p><div class="lst">${UMBAU.filter(u=>u.tier!==1).map(row).join('')}</div></div>`)};
A.ubgo=b=>ubStart(+b.dataset.k);
function ubStart(n){const u=UMBAU.find(x=>x.n===n),g=shuffle(u.k.map((c,i)=>i).filter(i=>u.k[i][2].split(' ').length>3)).slice(0,3);UB={u,i:0,ok:0,n:0,q:[{t:'r'},...u.k.map((c,i)=>({t:'k',i})),...g.map(i=>({t:'s',i}))]};if(route()==='umbau')render();else go('umbau');scrollTo(0,0)}
const ubSay=t=>say(t,{rate:.95});
function ubDraw(){const{u,q,i}=UB,c=q[i];if(!c)return ubEnd();const col=u.c,k=u.k[c.i];let h='';
  if(c.t==='r'){const e=u.k[0];h=`<div class="paper stack"><div class="rule" style="background:var(--${col})">${u.r.map(x=>`<p>${esc(x)}</p>`).join('')}</div>
    <div class="ubx" lang="de"><p>${esc(e[1])}</p><i>↓</i><p>${ubDiff(e[1],e[2])}</p></div>${u.v?`<p class="mut">${u.v.startsWith('Đây')?'':'Cùng họ: '}<span lang="de">${esc(u.v)}</span></p>`:''}<button class="btn" data-a="ubnext">Lật thẻ thôi</button></div>`}
  if(c.t==='k')h=`<button class="flip" data-a="ubflip"><div><span class="tag" style="background:var(--${col})" lang="de">${esc(k[0])}</span><b lang="de" style="font-size:21px;line-height:1.45">${esc(k[1])}</b>${c.o?`<hr style="width:100%;border:0;border-top:2px dashed #b9c9bf;margin:2px 0"><b lang="de" style="font-size:22px;line-height:1.5">${ubDiff(k[1],k[2])}</b>${k[3]?`<span style="font-size:15px">${esc(k[3])}</span>`:''}`:''}</div></button>${c.o?`<div class="row">${spk(k[2])}</div>${gradeBar('ubgrade',ubId(u.n,c.i))}`:'<p class="mut" style="text-align:center">Tự nói câu mới thành tiếng, rồi hãy lật.</p><button class="btn" data-a="ubflip">Lật thẻ</button>'}`;
  if(c.t==='s'){const w=k[2].split(' ');c.p??=w.length<=9?w:kCut(k[2]);c.b??=shuffle(c.p.map((x,j)=>j));c.at??=0;const fin=c.at>=c.p.length;
    h=`<div class="paper stack"><span class="tag" style="background:var(--${col})" lang="de">${esc(k[0])}</span><p class="big2" lang="de">${esc(k[1])}</p><p class="ksent" lang="de">${c.p.slice(0,c.at).map(x=>`<span>${esc(x)}</span>`).join(' ')}${fin?'':' <span class="gap">…</span>'}</p>${fin?`<div class="row">${spk(k[2])}<button class="btn" data-a="ubnext">Tiếp</button></div>`:`<div class="kbank" lang="de">${c.b.map(j=>j<c.at?'':`<button class="opt" data-a="ubpick" data-i="${j}">${esc(c.p[j])}</button>`).join('')}</div><button class="back" style="color:var(--soft)" data-a="uball">Hiện cả câu</button>`}</div>`}
  show(`<div class="wrap stack kt" style="max-width:720px"><div class="row sp"><button class="back" data-a="ubquit">‹ Dừng</button><b>${c.t==='r'?'Quy tắc':c.t==='k'?'Lật thẻ':'Ghép câu'}, ${i+1} trên ${q.length}</b></div><div class="bar"><i style="width:${100*i/q.length}%"></i></div><h2>${esc(u.t)}</h2>${h}</div>`)}
A.ubflip=()=>{const c=UB.q[UB.i];c.o=!c.o;ubDraw();if(c.o)ubSay(UB.u.k[c.i][2])};
A.ubgrade=b=>{const g=+b.dataset.g,c=UB.q[UB.i];grade(b.dataset.id,g);UB.n++;if(g)UB.ok++;else{const s=UB.q.findIndex(x=>x.t==='s');UB.q.splice(s<0?UB.q.length:s,0,{t:'k',i:c.i})}hush();UB.i++;ubDraw();scrollTo(0,0)};
A.ubnext=()=>{hush();UB.i++;ubDraw();scrollTo(0,0)};
A.ubpick=b=>{const c=UB.q[UB.i],i=+b.dataset.i;if(c.p[i]!==c.p[c.at]){b.classList.add('no');setTimeout(()=>b.classList.remove('no'),420);return}if(i!==c.at){const k=c.b.indexOf(i),m=c.b.indexOf(c.at);c.b[m]=i;c.b[k]=c.at}c.at++;log('n',.2);keepY(ubDraw);if(c.at>=c.p.length)ubSay(UB.u.k[c.i][2])};
A.uball=()=>{const c=UB.q[UB.i];c.at=c.p.length;ubDraw();ubSay(UB.u.k[c.i][2])};
A.ubquit=()=>{UB=null;hush();if(TD.on)return go('garten');render()};
function ubEnd(){const{u,ok,n}=UB;UB=null;doneU('um'+u.n,1);const nx=UMBAU.find(x=>x.tier===u.tier&&!ubDone(x.n));show(`<div class="wrap"><div class="paper stack" style="text-align:center"><h1>Xong mẫu này</h1><p>Nhớ ${ok} trên ${n} lượt lật. ${u.k.length} thẻ sẽ quay lại trong Ôn thẻ.</p><div class="row" style="justify-content:center">${nextBtn()}${nx?`<button class="btn ghost" data-a="ubgo" data-k="${nx.n}">Mẫu sau: ${esc(nx.t)}</button>`:''}</div></div></div>`)}
