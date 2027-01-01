// Khu vườn: mỗi từ đã gieo là một cây, cao dần theo 4 bậc
const FL=['#ff6b5e','#ffc53d','#ff9ccb','#c3adff','#82d4ff','#fff3d6'];
function plantSvg(id,r,x,y,k){const h=hash(id),s=r.s||1,c=FL[h%6],c2=FL[(h>>>3)%6],t=(h>>>6)%4,w=r.d<now()-DAY,H=[0,26,50,78,104][s],st=w?'#8a8a4e':'#58c48a',lf=w?'#a39a56':'#7fe0b0';
  let g=`<path d="M0 0C${h%2?8:-8} ${-H*.4} ${h%2?-6:6} ${-H*.7} 0 ${-H}" fill="none" stroke="${st}" stroke-width="5" stroke-linecap="round"/>`;
  const leaf=(yy,d,z)=>`<path d="M0 ${yy}q${d*z*.5} ${-z*.75} ${d*z} ${-z*.3}q${-d*z*.35} ${z*.55} ${-d*z} ${z*.3}z" fill="${lf}"/>`;
  g+=leaf(-H*.35,1,24)+(s>1?leaf(-H*.55,-1,28):leaf(-H*.6,-1,18))+(s>2?leaf(-H*.72,1,22):'');
  if(s===3)g+=`<path d="M-10 ${-H}q-2-22 10-28q12 6 10 28q-10 9-20 0z" fill="${c}"/><path d="M-10 ${-H}q10 9 20 0l-10-13z" fill="${st}"/>`;
  if(s>=4){const n=[6,8,5,12][t],R=[17,13,20,11][t];for(let i=0;i<n;i++){const a=i*2*Math.PI/n;g+=`<ellipse cx="${Math.cos(a)*R}" cy="${-H-12+Math.sin(a)*R}" rx="${[12,8,14,5][t]}" ry="${[8,6,10,4][t]}" transform="rotate(${a*57.3} ${Math.cos(a)*R} ${-H-12+Math.sin(a)*R})" fill="${i%2&&t===1?c2:c}"/>`}g+=`<circle cy="${-H-12}" r="${[9,8,8,10][t]}" fill="${c===FL[1]?'#7a3b12':'#ffc53d'}"/>`}
  return`<g class="plant" data-a="plant" data-id="${esc(id)}" transform="translate(${x} ${y}) scale(${k})${w?' rotate(9)':''}"><rect x="-26" y="${-H-40}" width="52" height="${H+44}" fill="transparent"/><g class="sw" style="animation-delay:-${h%50/10}s">${g}</g></g>`}
function gardenSvg(){const W=innerWidth<620?620:1200,Hh=620,ps=[];eachRec((id,r)=>{if(id[0]==='w'&&r.s>0)ps.push([id,r])});
  ps.sort((a,b)=>b[1].t-a[1].t);const max=W<700?22:46,vis=ps.slice(0,max),rows=3,per=Math.ceil(max/rows);
  const fern=(x,y,k,c)=>`<g transform="translate(${x} ${y}) scale(${k})" fill="${c}">${[-70,-48,-24,0,24,48,70].map(a=>`<path transform="rotate(${a})" d="M0 0C-16-40-13-90 0-132C13-90 16-40 0 0z"/>`).join('')}</g>`;
  const slots=[];for(let r=0;r<rows;r++)for(let i=0;i<per;i++)slots.push([(i+.5+(r%2?.35:0))*W/(per+.4)+(hash('x'+r+i)%22-11),[410,488,576][r]+hash('y'+r+i)%16,[.68,.9,1.15][r],r]);
  const order=shuffleSeed(slots),pl=vis.map(([id,r],i)=>[...order[i],id,r]).sort((a,b)=>a[3]-b[3]);
  const seeds=ps.length?'':Array.from({length:6},(_,i)=>`<g transform="translate(${W/2+(i-2.5)*78} ${512+(i%2)*26})"><ellipse rx="24" ry="8" fill="#0a2426"/><path d="M-9-2q9-26 18 0q-9 8-18 0z" fill="${FL[i]}"/></g>`).join('');
  return`<svg viewBox="0 0 ${W} ${Hh}" preserveAspectRatio="xMidYMax slice" role="img" aria-label="Khu vườn đêm với ${ps.length} cây từ vựng"><path fill="#174b52" d="M0 0h${W}v${Hh}H0z"/><path fill="#1d5a5c" d="M0 190q${W/4}-70 ${W/2}-10t${W/2}-40v480H0z"/>
  ${Array.from({length:34},(_,i)=>`<circle cx="${hash('s'+i)%W}" cy="${hash('t'+i)%230}" r="${1+i%3*.7}" fill="#fff3d6" opacity="${.4+i%4*.15}"/>`).join('')}
  <path fill="#1f6a5f" d="M0 330q${W*.2}-96 ${W*.44}-26t${W*.56}-46v360H0z"/>${fern(W*.06,392,1.25,'#17504a')}${fern(W*.3,372,.9,'#17504a')}${fern(W*.72,366,1.1,'#17504a')}${fern(W*.95,392,1.5,'#17504a')}
  <path fill="#24806a" d="M0 392q${W*.3}-46 ${W*.6}-8t${W*.4}-14v250H0z"/><path fill="#1a6555" d="M0 470q${W*.24}-34 ${W*.5}-6t${W*.5}-10v170H0z"/>${pl.filter(p=>p[3]<2).map(p=>plantSvg(p[4],p[5],p[0],p[1],p[2])).join('')}
  <path fill="#124a42" d="M0 560q${W*.25}-26 ${W*.5}-4t${W*.5}-8v80H0z"/>${pl.filter(p=>p[3]===2).map(p=>plantSvg(p[4],p[5],p[0],p[1],p[2])).join('')}${seeds}
  ${fern(-6,650,1.5,'#0a2f2e')}${fern(W+4,650,1.7,'#0a2f2e')}</svg>`}
function shuffleSeed(a){return a.map((x,i)=>[hash('o'+i),x]).sort((p,q)=>p[0]-q[0]).map(p=>p[1])}
const SK={w:['Từ vựng','woerter','sun','seedling'],h:['Nghe','hoeren','skyc','headphone'],l:['Đọc','lesen','mint','open-book'],s:['Viết','schreiben','pink','writing-hand'],p:['Nói','sprechen','coral','studio-microphone'],k:['Ôn thẻ','karten','lilac','card-file-box']};
const dueCount=()=>{let n=0;eachRec((id,r)=>{if(isDue(r))n++});return n};
function streak(){let n=0,d=new Date();const L=S.d.log||{};const act=k=>{const o=L[k];return o&&(o.n>=5||['w','h','l','s','p','k'].some(x=>o[x]>=2))};if(!act(dayKey(d)))d.setDate(d.getDate()-1);while(act(dayKey(d))){n++;d.setDate(d.getDate()-1)}return n}
const MINS=[10,15,20,30,45,60,90,120];
// trang Hôm nay: chọn số phút, app xếp đúng số bài, bấm học hoặc lướt, học xong thì tự tích
const ringH=(p,t)=>`<svg class="ring" viewBox="0 0 100 100" aria-hidden="true"><circle cx="50" cy="50" r="42" fill="none" stroke="#e1eae1" stroke-width="12"/>${p>0?`<circle cx="50" cy="50" r="42" fill="none" stroke="var(--coral)" stroke-width="12" stroke-linecap="round" pathLength="100" stroke-dasharray="${Math.max(1,p*100).toFixed(1)} 200" transform="rotate(-90 50 50)"/>`:''}<text x="50" y="61" text-anchor="middle">${t}</text></svg>`;
V.garten=()=>{TD.on=0;const k=dayKey(),p=S.d.plan?.[k],cap=S.d.cap?.[k]?.v,st=streak(),due=dueCount(),ro=revOk(),revd=S.d.revd?.[k]?.v,m=Math.round(lMin()),lu=Math.round(S.d.log?.[k]?.lu||0);
  const T=(p?.tasks||[]).map((t,i)=>({t,i,u:uBy[t.u]})).filter(x=>x.u),rm=cap?revMin(cap):0,left=T.filter(x=>!x.t.k),mins=left.reduce((a,x)=>a+x.t.m,0)+(ro?0:rm),all=p&&!left.length&&ro,nx=!ro?'Ôn thẻ đến hạn':left[0]?.u.t,n=left.length+(ro?0:1),pick=!p||TD.chg;
  const nw=left.filter(x=>x.u.sk==='w').reduce((a,x)=>a+Math.max(0,Math.min(8,x.u.need-seededIn(x.u.sec))),0),has=[nw?nw+' từ mới':'',due?due+' thẻ đến hạn':''].filter(Boolean).join(' và ');
  const reel=`<button class="tb reel" data-a="go" data-r="luot">${ico('clapper-board')}<span><b>Lướt phim ngắn</b>${has?`Có ${has} của hôm nay, lướt là tính`:'Chuyện nhỏ, thành ngữ, biểu đồ. Lướt là tính giờ học'}</span></button>`;
  show(`<section class="garden sm">${gardenSvg()}<div class="sky"><h1>Hôm nay</h1><p>${st>1?`Ngày thứ ${st} liên tiếp, còn`:'Còn'} ${daysLeft()} ngày tới kỳ thi.</p></div></section>
  <section class="td"><div class="paper">${pick?`<h2>Hôm nay bạn học bao lâu?</h2><div class="mins" role="group" aria-label="Số phút học hôm nay">${MINS.map(x=>`<button data-a="tmin" data-k="${x}" aria-pressed="${cap===x&&!!p}">${x}<small>phút</small></button>`).join('')}</div>${p?'':`<p class="mut">Chọn xong, bài của hôm nay hiện ngay ở đây.</p>`}`
  :`<div class="tdh">${ringH(Math.min(1,m/(cap||1)),m)}<div><h2>${all?'Xong mục tiêu hôm nay':`${m} trên ${cap} phút`}</h2><p class="mut">${all?'Bạn có thể nghỉ, hoặc lướt thêm cho vui.':`Còn ${n} việc, khoảng ${mins} phút.`}${lu?` Đã lướt ${lu} phút.`:''} <button class="lnk" data-a="tchg">Đổi giờ</button></p></div></div>
  ${all?'':`<button class="btn big" data-a="tstart">${T.some(x=>x.t.k)||revd?'Học tiếp':'Bắt đầu'}: ${esc(nx)}</button>`}`}
  ${reel}
  ${p&&!TD.chg||T.length?`<div class="tds">${due||revd?`<div class="todo ${ro?'k':''}"><button class="tb lilac" data-a="trev" ${due?'':'disabled'}>${ico('card-file-box')}<span><b>Ôn thẻ đến hạn</b>${due?due+' thẻ đang chờ':'Hôm nay không còn thẻ nào chờ'}</span>${due?`<em>${rm}′</em>`:''}</button><span class="tick" ${ro?'aria-pressed="true"':''}></span></div>`:''}${T.map(x=>taskRow(k,x.t,x.i)).join('')}</div>`:''}</div></section>`)};
A.tchg=()=>{TD.chg=!TD.chg;render()};
A.trev=()=>{TD.on=1;K=null;A.kgo({dataset:{k:'*'}});if(route()!=='karten')go('karten')};
A.plant=b=>{const w=wordBy(b.dataset.id);if(w){wordPop(w);picPlay($('#pop .pic'))}};
A.pagain=()=>{const e=$('#pop .pic')||$('.pic[data-live]');if(e)picPlay(e)};
function wordPop(w){const r=rec(w.id)||{s:0};pop(`${picH(w,{live:1})}<div class="wcd">${bigL(w)}${formH(w)}<b>${esc(w.vi)}</b>${exH(w)}<span class="mut">${esc(exV(w))}</span></div><div class="ladder" aria-label="Bậc ${r.s} trên 4">${[1,2,3,4].map(i=>`<i class="${r.s>=i?'on':''}"></i>`).join('')}</div><p class="small mut">${LVL[r.s]}${r.l?`, đã quên ${r.l} lần`:''}</p><div class="row"><button class="btn sky sm" data-a="pagain">Xem lại</button>${r.s?'':`<button class="btn sm" data-a="sow1" data-id="${esc(w.id)}">Gieo từ này</button>`}</div>`)}
A.sow1=b=>{startWords([wordBy(b.dataset.id)]);closePop()};
