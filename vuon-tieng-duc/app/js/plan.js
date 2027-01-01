// Lịch học: kho đầu việc theo tài liệu, bộ xếp lịch, phép tính "có kịp không"
const D0=()=>{const d=new Date();d.setHours(0,0,0,0);return d},addD=(d,n)=>{const x=new Date(d);x.setDate(x.getDate()+n);return x},dk=dayKey;
const LAST=addD(EXAM,-5); // hết ngày này không học bài mới, chỉ ôn
const KEYD={exam:'2027-05-13',reg1:'2027-01-04',reg2:'2027-04-12',busy:'2027-01-31'};
// năm đề thử: sau Tết, rồi cách nhau ba tuần, hai đề cuối sát ngày thi
const MOCK=['2027-02-15','2027-03-08','2027-03-29','2027-04-19','2027-05-01'];
const PK={w:['Từ vựng','sun','seedling'],l:['Đọc','mint','open-book'],h:['Nghe','skyc','headphone'],s:['Viết','pink','writing-hand'],p:['Nói','coral','studio-microphone'],g:['Ngữ pháp','lilac','puzzle-piece'],x:['Thi thử','sun','stopwatch']};
const TIER=['','Cốt lõi','Nên làm','Dư thì làm'];
/* ---- kho đầu việc: m là phút ước lượng, gồm cả sửa bài ---- */
const UNITS=(()=>{const u=[],add=(id,sk,b,t,m,tier,o={})=>u.push({id,sk,b,t,m,tier,...o});
  // mỗi đầu việc là một bài nhỏ, làm trọn một lần. Từ vựng: 8 từ một bài, 4 bài đầu của mỗi mục là cốt lõi
  const pri=['1.1','1.2','1.3','4.1','3.2','4.8','2.1','4.3','2.3','4.4','4.2','3.4','5.1','4.6','2.5','4.7','3.1','3.3','2.4','4.5','3.5','2.2','5.2','4.9','5.3','4.10'],BT=Object.fromEntries(BOOK.map(b=>[b.id,b.t]));
  for(const tier of[1,2])for(let r=0;r<20;r++)for(const id of pri){const n=WORDS.filter(w=>w.s===id).length;if(r*8<n&&(r<4)===(tier===1))add(`w-${id}-${r}`,'w','Từ vựng',`8 từ mới: ${BT[id]}, bài ${r+1}`,10,tier,{sec:id,need:Math.min(n,(r+1)*8)})}
  // viết: chuỗi thẻ, mỗi đề tối đa bốn chặng; 12 đề hay gặp nhất đi trước
  const core=['2.1','3.1','1.1','5.1','2.10','4.1','6.1','2.6','1.2','4.5','3.2','5.3'],ord=[...core,...ESSAYS.map(e=>e.id).filter(x=>!core.includes(x))];
  for(const id of ord){let last=0;for(const c of[0,1,2,3])if(kHas(id,c)){const uid='s'+id+'abcd'[c];add(uid,'s','Viết theo chuỗi thẻ',`${ESSAYS.find(e=>e.id===id).t}: ${KN[c]}`,Math.max(5,Math.round(kCards(id,c).length*.36+VIET[id][c].length*.5+1)),core.includes(id)?1:2,{ket:[id,c],...(last?{dep:last}:{})});last=uid}}
  add('kh1','s','Khung viết','Lắp khung cho tới khi không sai',12,1,{go:'khung'});
  // nghe trong app: từng track, từng Hörtext
  HB.forEach(c=>UNI.u[c.n-1].tr.forEach(k=>{const t=UNI.t[k],r=c.n<9?1:2,o={uni:c.n,tr:k};t.k==='D'?add('k'+k,'h','Uni sicher 2',`Chép câu: ${c.t}`,10,r,{...o,dik:1}):t.n==='Đoạn trích'?add('q'+k,'h','Uni sicher 2',`Đoạn trích: ${c.t}`,8,3,o):add('q'+k,'h','Uni sicher 2',`Nghe hiểu: ${c.t}`,20,r,o)}));
  HOEREN.forEach(x=>add('g'+x.id,'h','Bài nghe ngắn',x.t,10,1,{kurz:x.id}));
  for(const n of[1,2,3])[14,16,20].forEach((m,k)=>add(`e${n}-${k+1}`,'h','Đề nghe trong app',`Đề nghe ${n}, Hörtext ${k+1}`,m,1,{ex:n,part:k,...(n===1?{first:1}:{})}));
  for(const n of[4,5,6])add('e'+n,'h','Đề nghe trong app',`Đề nghe ${n}, cả ba bài như thi`,50,1,{ex:n});
  // đọc
  // ba bài đầu (mỗi dạng một bài) và đề nghe 1 đi trước mọi thứ, để lịch sớm biết kĩ năng nào yếu
  const lc=['m1','u1-12','u1-13','u1-11','u1-17','u1-16','m2','u1-24','u1-22','u1-27'];
  [...lc.map(id=>LESEN1.find(x=>x.id===id)),...LESEN,...LESEN1.filter(x=>!lc.includes(x.id))].forEach(x=>add('l'+x.id,'l',x.s?'Uni sicher 1':'Bài đọc trong app',`${x.lv?x.lv+': ':''}${x.t}`,x.min||12,lc.includes(x.id)||LESEN.includes(x)?1:2,{les:x.id,...(lc.indexOf(x.id)<3&&lc.includes(x.id)?{first:1}:{})}));
  [11,29,46,62,77,92,108,125,140,156,171,187,203,220,237].forEach((p,i)=>[['a',1,15],['c',2,25],['b',3,25]].forEach(([k,t,m])=>add(`lv${i+1}${k}`,'l','Leseverstehen (sách)',`Đề ${i+1}: Lesetext ${t}`,m,i<3?1:2,{pg:p,test:t===1?10:20,...(k==='a'?{}:{dep:`lv${i+1}a`}),...(k==='b'?{score:30}:{})})));
  // nói: từng đề một
  const mi=[0,7,9,11,14,12,15,12];for(let r=0;r<34;r++)for(let a=1;a<=7;a++){const t=TALKS.filter(t=>t.a===a)[r];if(t)add('p'+t.id,'p','220 đề nói',`Aufgabe ${a}: ${t.t}`,mi[a],r<7?1:r<15?2:3,{ids:[t.id],a})}
  [1,2,3].forEach(r=>add('sp'+r,'p','Thi thử nói',`Bảy Aufgabe liền nhau, lần ${r}`,50,1,{sim:1}));
  // ngữ pháp: mỗi mẫu đổi câu một bài, đi trước luyện nhanh vì bài viết cần tới sớm
  const go6=[6,5,2,7,16,8,4,13,14,15,19,18];[...go6.map(n=>UMBAU.find(x=>x.n===n)),...UMBAU.filter(x=>!go6.includes(x.n))].forEach(x=>add('um'+x.n,'g','Ngữ pháp',x.t,9,x.tier,{um:x.n}));
  // luyện nhanh trong app
  for(let r=1;r<5;r++)for(const[k,sk,t,m]of[['falle','l','Bẫy đáp án',8],['satz','g','Nâng câu',9],['fehl','g','Bắt lỗi',8],['zahl','h','Nghe số',7],['verb','g','Họ động từ',8],['nvv','g','Cụm danh động từ',8],['reflex','p','Phản xạ nói',10]])add(`d-${k}-${r}`,sk,'Luyện nhanh',`${t}, lượt ${r}`,m,r<3?1:2,{dr:k});
  // tài liệu giấy: chỉ vào lịch khi phần trong app đã xếp hết
  const hv=[114,129,142,156,170,185,198,213,226,239];hv.forEach((p,k)=>add('hv'+(k+1),'h','Hörverstehen (sách)',`Modelltest ${k+1}`,60,2,{pg:p,test:30,score:25,na:1}));
  [['Bị động và cách thay thế',67],['Konjunktiv II',81],['Konjunktiv I, thuật lại ý kiến',90],['Nomen-Verb-Verbindungen',94],['Câu ghép: weil, deshalb, trotzdem …',193],['Mệnh đề quan hệ',225],['Giới từ đi với Genitiv',161],['Phân từ làm tính từ',140],['Trật tự trong câu',183],['Động từ đi với giới từ',60]].forEach(([t,p],i)=>add('gr'+i,'g','B Grammatik (sách)',t,30,3,{pg:p}));
  [1,41,81,122,162,201,243,283].forEach((p,i)=>{add('nl'+i,'l','Neue Übungen (sách)',`Einheit ${i+1}: phần đọc`,60,3,{pg:p,test:50,score:30});add('nh'+i,'h','Neue Übungen (sách)',`Einheit ${i+1}: phần nghe`,40,3,{pg:p,test:30,score:25,na:1})});
  MOCK.forEach((f,i)=>{add(`x${i+1}l`,'x','Musterprüfungen',`Đề ${i+1}: đọc`,90,1,{from:f,test:60,score:30});add(`x${i+1}h`,'x','Musterprüfungen',`Đề ${i+1}: nghe`,60,1,{from:f,test:40,score:25});add(`x${i+1}s`,'x','Musterprüfungen',`Đề ${i+1}: phần viết, 60 phút`,75,1,{from:f,test:60});add(`x${i+1}p`,'x','Musterprüfungen',`Đề ${i+1}: nói cả 7 Aufgabe`,55,1,{from:f,test:35})});
  return u.sort((a,b)=>(b.first||0)-(a.first||0))})();
const uBy=Object.fromEntries(UNITS.map(u=>[u.id,u]));
/* ---- đã làm tới đâu ---- */
const pace=k=>S.d.set?.['pace-'+k]?.v||1;
const seededIn=s=>allWords().filter(w=>w.s===s&&rec(w.id)?.s).length;
function rest(u,sc){const p=S.d.prog?.[u.id];if(p?.ok||S.d.set?.['skip-'+u.b]?.v||(u.na&&!S.d.set?.['has-'+u.b]?.v))return 0;if(u.sk==='w'){const n=(sc[u.sec]??=seededIn(u.sec));if(n>=u.need)return 0}return Math.max(1,Math.round(u.m*pace(u.sk)))}
/* ---- số phút mỗi ngày ---- */
const cfg=()=>({a:S.d.set?.capA?.v??30,b:S.d.set?.capB?.v??90});
const pick=d=>S.d.cap?.[dk(d)]?.v;
let draft={};const near=()=>[0,1,2].map(i=>addD(D0(),i+(startsTomorrow()?1:0)));
const startsTomorrow=()=>new Date().getHours()>=22;
// thứ hai của tuần chứa ngày d; mỗi tuần có thể đặt số phút riêng
const mon=d=>addD(d,-((d.getDay()+6)%7)),wkv=d=>S.d.set?.['wk-'+dk(mon(d))]?.v;
const want=d=>draft[dk(d)]??pick(d)??wkv(d)??(dk(d)<=KEYD.busy?cfg().a:cfg().b);
/* ---- xếp lịch: mỗi ngày trừ giờ ôn thẻ, rồi chia đều các kĩ năng, thi thử được ưu tiên khi tới mốc ---- */
// phần giờ dành cho ôn thẻ: khoảng một phần năm, từ 3 tới 12 phút
const revFor=(k,c)=>k===dayKey()&&(!dueCount()||S.d.revd?.[k]?.v)?0:revMin(c);
const revMin=c=>c<=0?0:Math.min(12,Math.max(3,Math.round(c*.2)));
/* kĩ năng đang cách TDN 5 xa nhất theo các điểm đã đo, được cộng ưu tiên */
const tn=v=>v==='unter 3'?2:+v||0;
function gap(){const o={};for(const k of['l','h','s','p']){const l=Object.values(S.d.hist||{}).filter(h=>h.k===k&&(h.tdn||'sp'.includes(k))).sort((a,b)=>b.t-a.t).slice(0,3);if(k==='l'&&!l.length){const e=lEst();if(e!=null)o.l=5-Math.min(5,2+(e-10)/4.7);continue}if(l.length)o[k]=5-l.reduce((a,h)=>a+(h.mx?Math.min(5,h.mx===30?2+(h.n-10)/4.7:2+(h.n-9)/3.7):tn(h.v)),0)/l.length}return o}
function weakest(){const e=Object.entries(gap()).filter(x=>x[1]>.25).sort((a,b)=>b[1]-a[1]);return e.length>1||e[0]?.[1]>.5?e[0]?.[0]:null}
function simulate(capOf,{lock=true}={}){const wk=weakest(),sc={},q={},init={};for(const u of UNITS){const m=rest(u,sc);if(!m)continue;const k=u.tier+u.sk;(q[k]||=[]).push({u,m,full:m})}
  const sum={1:0,2:0,3:0},done={1:0,2:0,3:0},end={};for(const k in q){init[k]=q[k].reduce((a,x)=>a+x.m,0);sum[k[0]]+=init[k]}
  const left={...init},days={};let yest={},tot=0,long=0;const far=addD(D0(),3);const find=id=>{for(const k in q){const i=q[k].findIndex(x=>x.u.id===id);if(i>=0)return[k,i]}};
  const take=(k,i,m,list)=>{const x=q[k][i];m=Math.min(m,x.m);x.m-=m;left[k]-=m;done[k[0]]+=m;list.push({u:x.u.id,m});if(x.m<=0)q[k].splice(i,1)};
  for(let d=D0();d<=LAST;d=addD(d,1)){const key=dk(d),pl=lock&&S.d.plan?.[key],L=pl&&!pl.half&&pl.tasks,kept=pl?.half?pl.tasks:[],list=[];let cap=capOf(d);
    // đề dài (40 phút trở lên) dồn vào cuối tuần (ba tuần cuối thêm thứ tư): ngày đó được tính dài hơn nhịp chung
    if(!L&&cap>0&&d>=far&&((d.getDay()+6)%7>4||key>=MOCK[3]&&d.getDay()===3)){const l=q['1x']?.[0]?.u.from<=key?q['1x'][0]:['1h','1p'].flatMap(k=>q[k]||[]).find(x=>x.m>=40);if(l&&Math.floor(cap*.9-revMin(cap))*1.25<l.m){cap=Math.ceil((l.m/1.25+13)/.9/5)*5;long++}}
    tot+=Math.max(0,cap);
    if(L){for(const t of L){if(t.k)continue;const f=find(t.u);if(f)take(f[0],f[1],t.m,[])}days[key]={cap,rev:revFor(key,cap),tasks:L}}
    else{const net=Math.floor(cap*(lock===false?.9:1))-revFor(key,cap);let r=net-kept.reduce((a,t)=>a+t.m,0),used={},g=0;
      // bài nào cũng làm trọn: bài ngắn phải vừa giờ còn lại; bài từ 40 phút chỉ xếp đầu ngày, khi ngày đủ dài
      const wait=x=>x.u.dep&&Object.values(q).some(l=>l.some(y=>y.u.id===x.u.dep));const fits=x=>!wait(x)&&(x.m<40?x.m<=r+3:!list.length&&!kept.length&&x.m<=net*1.25);
      while(r>=4&&g++<20){let b=null;for(const tier of[1,2,3]){for(const k in q){if(+k[0]!==tier||!q[k].length)continue;const sk=k[1];if(sk==='x'&&q[k][0].u.from>key)continue;const i=q[k].slice(0,sk==='x'?1:10).findIndex(fits);if(i<0)continue;
            const s=(sk==='x'?9:0)+left[k]/init[k]-(yest[sk]?.12:0)-(used[sk]||0)*.45+({l:.06,h:.06,w:.12,s:.1,g:.16}[sk]||0)+(sk===wk?.14:0)+(q[k][i].u.first?.4:0);if(!b||s>b.s)b={s,k,i,sk}}if(b)break}
        if(!b)break;const m=q[b.k][b.i].m;take(b.k,b.i,m,list);r-=m;used[b.sk]=(used[b.sk]||0)+1}
      yest=used;days[key]={cap,rev:revFor(key,cap),tasks:[...kept,...list]}}
    for(const t of[1,2,3])if(!end[t]&&done[t]>=sum[t]-1&&(t===1||end[t-1]))end[t]=key}
  return{days,sum,done,end,tot,long}}
function needMin(){let lo=10,hi=300;const ok=m=>simulate(()=>m,{lock:false}).end[1];if(!ok(hi))return null;while(hi-lo>5){const c=(lo+hi)/2;ok(c)?hi=c:lo=c}return Math.ceil(hi/5)*5}
const hm=m=>m<60?m+' phút':(m/60|0)+' giờ'+(m%60?' '+m%60:''),dm=k=>{const[,m,d]=k.split('-');return+d+'/'+ +m};
const DN=['Chủ nhật','Thứ hai','Thứ ba','Thứ tư','Thứ năm','Thứ sáu','Thứ bảy'];
function verdict(s,name){const p1=s.sum[1]?Math.min(100,Math.round(100*s.done[1]/s.sum[1])):100,p2=s.sum[2]?Math.min(100,Math.round(100*s.done[2]/s.sum[2])):100;
  const st=s.end[2]?['Kịp hết','mint',`Xong cả phần nên làm ngày ${dm(s.end[2])}.`]:s.end[1]?['Kịp phần cốt lõi','sun',`Cốt lõi xong ngày ${dm(s.end[1])}, phần nên làm được ${p2}%.`]:p1>=85?['Sát nút','sun',`Mới xong ${p1}% phần cốt lõi khi hết giờ.`]:['Chưa kịp','coral',`Chỉ xong ${p1}% phần cốt lõi.`];
  return`<div class="frame ${st[1]}"><b>${name}</b><h2 style="margin:6px 0">${st[0]}</h2><p>${st[2]}</p><p class="small">Tổng ${Math.round(s.tot/60)} giờ tới ngày thi.</p></div>`}
function sunCard(d,i){const m=want(d),y=112-Math.min(82,m*.42);return`<div class="sunday"><svg viewBox="0 0 200 130" aria-hidden="true"><path fill="${m?'#82d4ff':'#2c4f63'}" d="M0 0h200v130H0z"/><circle class="su" cx="100" cy="${y}" r="${14+m*.07}" fill="${m?'#ffc53d':'#f3efe0'}"/><path fill="#24806a" d="M0 104q50-24 104-6t96-10v42H0z"/><path fill="#124a42" d="M0 118q60-16 110-2t90-6v20H0z"/></svg><b>${i===0&&!startsTomorrow()?'Hôm nay':DN[d.getDay()]} ${dm(dk(d))}</b><span class="val">${m?hm(m):'Nghỉ'}</span><input type="range" min="0" max="240" step="15" value="${m}" data-i="${i}" class="cap" aria-label="Số phút học ${dm(dk(d))}"></div>`}
function calc(){const plan=want,n=near(),avg=n.reduce((a,d)=>a+want(d),0)/3;const A1=simulate(d=>{const i=n.findIndex(x=>+x===+d);return i>=0?want(d):avg},{lock:false}),B1=simulate(plan,{lock:false}),nm=needMin();
  $('#ver').innerHTML=`<div class="grid2">${verdict(A1,`Nếu giữ nhịp ${hm(Math.round(avg/5)*5)} mỗi ngày tới lúc thi`)}${verdict(B1,'Theo cả kế hoạch bên dưới')}</div>${nm?`<p style="margin-top:12px">Để xong phần cốt lõi cho mục tiêu 5555, bạn cần trung bình <b>${hm(nm)} mỗi ngày</b> từ hôm nay.</p>`:''}${(w=>w?`<p>Lịch đang ưu tiên <b>${PK[w][0].toLowerCase()}</b>, vì các điểm gần đây ở đó còn xa TDN 5 nhất.</p>`:'')(weakest())}${road(B1)}<p class="mut small">Đã trừ sẵn 10% cho những ngày lỡ.${B1.long?` ${B1.long} ngày, chủ yếu cuối tuần, được tính dài hơn, khoảng 1 giờ tới 1 giờ rưỡi, để làm trọn đề thử.`:''} Số phút mỗi bài là ước lượng của tôi. Kịp tiến độ nghĩa là làm hết bài, chưa phải là chắc chắn đạt TDN 5: điểm đề thi thử mới cho biết điều đó.</p>`;return B1}
function road(s){const t0=+D0(),T=+EXAM-t0,x=k=>{const[y,m,d]=k.split('-').map(Number);return Math.max(0,Math.min(100,100*(new Date(y,m-1,d)-t0)/T))};const ev=[[KEYD.reg1,'Mở đăng ký'],[KEYD.reg2,'Hạn đăng ký'],...MOCK.map((k,i)=>[k,'Đề thử '+(i+1)]),...(s.end[1]?[[s.end[1],'Xong cốt lõi']]:[]),[KEYD.exam,'Thi']].filter(e=>e[0]>=dk()).sort((a,b)=>a[0]<b[0]?-1:1);
  return`<div class="road" aria-hidden="true">${ev.map(([k,t])=>`<i style="left:${x(k)}%" class="${/Xong/.test(t)?'f':/Thi$/.test(t)?'e':/đăng/.test(t)?'r':''}"></i>`).join('')}</div><div class="chips" style="padding-bottom:4px">${ev.map(([k,t])=>`<span class="tag" style="flex:none;background:${/Xong/.test(t)?'var(--mint)':/đăng/.test(t)?'var(--pink)':/Thi$/.test(t)?'var(--coral)':'var(--sun)'}">${dm(k)} ${t}</span>`).join('')}</div>`}
function taskRow(key,t,i){const u=uBy[t.u];if(!u)return'';const p=PK[u.sk];return`<div class="todo ${t.k?'k':''}"><button class="tb ${p[1]}" data-a="tunit" data-u="${esc(u.id)}">${ico(p[2])}<span><b>${esc(u.t)}</b>${esc(u.b)}${u.pg?`, trang ${u.pg}`:''}</span><em>${t.m}′</em></button><button class="tick" data-a="tdone" data-d="${key}" data-i="${i}" aria-pressed="${!!t.k}" aria-label="Đánh dấu xong"></button></div>`}
A.tunit=b=>{TD.on=1;A.unit(b)};
let LV={open:null};
// Lịch và Tiến độ chung một mục, đổi qua lại bằng hai nút ở đầu trang
const segH=c=>`<div class="row sp"><h1>${c==='lich'?'Lịch học':'Tiến độ'}</h1><div class="seg">${[['lich','Lịch'],['fortschritt','Tiến độ']].map(([k,t])=>`<a href="#${k}" ${k===c?'aria-current="page"':''}>${t}</a>`).join('')}</div></div>`;
V.lich=()=>{const n=near(),c=cfg(),locked=n.every(d=>S.d.plan?.[dk(d)]);
  show(`<div class="wrap stack">${segH('lich')}<div class="paper stack"><h2>Ba ngày tới bạn học được bao lâu?</h2><div class="suns">${n.map(sunCard).join('')}</div>
  <details ${LV.open?'open':''}><summary>Những ngày sau đó</summary><div class="grid2"><label>Tới 31/1, mùa thi ở trường<br><b id="vA">${hm(c.a)} mỗi ngày</b><input type="range" min="0" max="180" step="15" value="${c.a}" class="capx" data-k="A"></label><label>Từ 1/2 tới ngày thi<br><b id="vB">${hm(c.b)} mỗi ngày</b><input type="range" min="0" max="240" step="15" value="${c.b}" class="capx" data-k="B"></label></div></details>
  <div id="ver"></div><button class="btn" data-a="lockp">${locked?'Xếp lại ba ngày này':'Chốt lịch ba ngày'}</button></div><div id="pl" class="stack"></div>${matV()}</div>`);drawPlan(calc())};
function drawPlan(){const s=simulate(want),n=near(),t=dk();const keys=[...new Set([t,...n.map(dk)])];
  $('#pl').innerHTML=keys.map((k,j)=>{const x=s.days[k];if(!x)return'';const[y,m,d]=k.split('-').map(Number),dt=new Date(y,m-1,d),lock=S.d.plan?.[k],dn=x.tasks.filter(t=>t.k).length;if(k===t&&startsTomorrow()&&!lock)return'';
    return`<section class="paper"><div class="row sp"><h2>${k===t?'Hôm nay':DN[dt.getDay()]}, ${dm(k)}</h2><span class="mut">${lock?(dn?`xong ${dn} trên ${x.tasks.length}`:'đã chốt'):'dự kiến'}</span></div>${x.cap||x.tasks.length?`${x.rev?'':'<!--'}<a class="todo" href="#karten"><span class="tb lilac">${ico('card-file-box')}<span><b>Ôn thẻ đến hạn</b>Làm trước bài mới, lúc đầu còn tỉnh</span><em>${x.rev}′</em></span><span class="tick" style="visibility:hidden"></span></a>${x.rev?'':'-->'}${lock?x.tasks.map((t,i)=>taskRow(k,t,i)).join(''):x.tasks.map(t=>{const u=uBy[t.u],p=PK[u.sk];return`<div class="todo"><button class="tb ${p[1]}" data-a="unit" data-u="${esc(u.id)}">${ico(p[2])}<span><b>${esc(u.t)}</b>${esc(u.b)}${u.pg?`, trang ${u.pg}`:''}</span><em>${t.m}′</em></button><span class="tick" style="opacity:.35"></span></div>`}).join('')}`:'<p class="mut" style="margin-top:8px">Ngày nghỉ. Ba câu nhật ký là đủ giữ lửa.</p>'}</section>`}).join('')+weeks(s)}
const TET='2027-02-01'; // tuần có mùng một Tết 6/2/2027
function weeks(s){const w=[];for(const k of Object.keys(s.days)){const[y,m,d]=k.split('-').map(Number),mk=dk(mon(new Date(y,m-1,d)));let x=w.at(-1);if(x?.mk!==mk)w.push(x={mk,k,m:{},x:[],c:0,n:0});x.c+=s.days[k].cap;x.n++;for(const t of s.days[k].tasks){const u=uBy[t.u];if(!u)continue;x.m[u.sk]=(x.m[u.sk]||0)+t.m;if(u.sk==='x'&&!x.x.includes(u.t.split(':')[0]))x.x.push(u.t.split(':')[0])}}const mx=Math.max(1,...w.map(x=>Object.values(x.m).reduce((a,b)=>a+b,0)));
  const col={w:'var(--sun)',l:'var(--mint)',h:'var(--sky)',s:'var(--pink)',p:'var(--coral)',g:'var(--lilac)',x:'var(--ink)'};
  return`<section class="paper stack"><h2>Từng tuần tới ngày thi</h2><p class="mut">Chạm một tuần để đổi số phút riêng cho tuần đó, ví dụ tuần thi ở trường hay đi chơi.</p><div>${w.map(x=>`<button class="wk" data-a="wkset" data-k="${x.mk}" data-v="${Math.round(x.c/x.n/5)*5}"><span>${dm(x.k)}</span><div>${Object.keys(col).map(k=>x.m[k]?`<i style="width:${100*x.m[k]/mx}%;background:${col[k]}"></i>`:'').join('')}</div><span>${(x.mk===TET?'Tết, ':'')+(x.x.length?x.x.join(', '):hm(Math.round(x.c/x.n/5)*5))}${S.d.set?.['wk-'+x.mk]?.v!=null?' *':''}</span></button>`).join('')}</div><div class="row small">${Object.keys(col).map(k=>`<span class="tag" style="background:${col[k]};${k==='x'?'color:#fff':''}">${PK[k][0]}</span>`).join('')}</div><p class="mut">Con số là phút trung bình mỗi ngày. Bốn ngày cuối chỉ ôn thẻ và ngủ đủ.</p></section>`}
A.wkset=b=>{const k=b.dataset.k,v=+b.dataset.v,own=S.d.set?.['wk-'+k]?.v!=null;pop(`<h2>Tuần từ ${dm(k)}${k===TET?', có Tết':''}</h2><p>Mỗi ngày trong tuần này học <b id="wkv">${v?hm(v):'0 phút'}</b></p><input type="range" min="0" max="240" step="15" value="${v}" id="wkr" aria-label="Số phút mỗi ngày trong tuần"><div class="row"><button class="btn" data-a="wkok" data-k="${k}">Lưu tuần này</button>${own?`<button class="btn ghost" data-a="wkok" data-k="${k}" data-x="1">Về nhịp chung</button>`:''}</div>`);$('#wkr').oninput=e=>$('#wkv').textContent=+e.target.value?hm(+e.target.value):'0 phút'};
A.wkok=b=>{put('set','wk-'+b.dataset.k,{v:b.dataset.x?null:+$('#wkr').value});closePop();reLich()};
function matV(){const bs=[...new Set(UNITS.map(u=>u.b))],sc={};return`<details class="paper" id="mat"><summary>Kho tài liệu: bỏ những gì bạn đã làm</summary><p class="mut">Chạm một bài để đánh dấu đã làm. Tắt cả quyển nếu không dùng. Lịch tính lại ngay.</p>${bs.map(b=>{const l=UNITS.filter(u=>u.b===b),off=S.d.set?.['skip-'+b]?.v,left=l.reduce((a,u)=>a+rest(u,sc),0),dn=l.filter(u=>S.d.prog?.[u.id]?.ok||(u.sk==='w'&&!rest(u,sc))).length;return`<div class="mb"><div class="row sp"><b>${esc(b)}</b><span class="mut">${off?'đang tắt':`còn ${hm(Math.round(left/5)*5)}, xong ${dn} trên ${l.length}`}</span></div><div class="row"><button class="chip" data-a="skipb" data-b="${esc(b)}" aria-pressed="${!off}">${off?'Bật lại':'Đang dùng'}</button>${l[0].sk==='w'?'<span class="small mut">tự tính theo số từ đã gieo</span>':`<button class="chip" data-a="openb" data-b="${esc(b)}">Đánh dấu từng bài</button>`}${l.some(u=>u.na)?`<button class="chip" data-a="hasb" data-b="${esc(b)}" aria-pressed="${!!S.d.set?.['has-'+b]?.v}">Tôi có file nghe</button>`:''}</div>${l.some(u=>u.na)&&!S.d.set?.['has-'+b]?.v?`<p class="small mut">${l.filter(u=>u.na).length} bài chưa có file nghe nên lịch đang bỏ qua.</p>`:''}${LV.book===b?`<div class="chips w" style="margin-top:8px">${l.map(u=>`<button class="chip" data-a="uok" data-u="${esc(u.id)}" aria-pressed="${!!S.d.prog?.[u.id]?.ok}">${esc(u.t)}</button>`).join('')}</div>`:''}</div>`}).join('')}</details>`}
function reLich(){const y=scrollY,o=$('#mat')?.open;V.lich();if(o)$('#mat').open=true;scrollTo(0,y)}
A.hasb=b=>{put('set','has-'+b.dataset.b,{v:!S.d.set?.['has-'+b.dataset.b]?.v});reLich()};A.skipb=b=>{put('set','skip-'+b.dataset.b,{v:!S.d.set?.['skip-'+b.dataset.b]?.v});reLich()};A.openb=b=>{LV.book=LV.book===b.dataset.b?null:b.dataset.b;reLich()};A.uok=b=>{const id=b.dataset.u,p=S.d.prog?.[id]||{};put('prog',id,{...p,ok:!p.ok});reLich()};
A.lockp=()=>{const n=near();n.forEach(d=>{put('cap',dk(d),{v:want(d)});const k=dk(d),old=S.d.plan?.[k]?.tasks?.filter(t=>t.k)||[];if(old.length)S.d.plan[k]={tasks:old,t:now(),half:1};else if(S.d.plan)delete S.d.plan[k]});draft={};
  const s=simulate(want);n.forEach(d=>{const k=dk(d);put('plan',k,{tasks:s.days[k].tasks})});toast('Đã chốt lịch ba ngày.');reLich()};
document.addEventListener('input',e=>{const c=e.target.classList;if(c?.contains('cap')){const i=+e.target.dataset.i,d=near()[i],m=+e.target.value;draft[dk(d)]=m;const box=e.target.closest('.sunday');$('.val',box).textContent=m?hm(m):'Nghỉ';const su=$('.su',box);su.setAttribute('cy',112-Math.min(82,m*.42));su.setAttribute('r',14+m*.07);su.setAttribute('fill',m?'#ffc53d':'#f3efe0');$('path',box).setAttribute('fill',m?'#82d4ff':'#2c4f63');soon()}
  if(c?.contains('capx')){const k=e.target.dataset.k;put('set','cap'+k,{v:+e.target.value});$('#v'+k).textContent=hm(+e.target.value)+' mỗi ngày';LV.open=1;soon()}});
let soonT;const soon=()=>{clearTimeout(soonT);soonT=setTimeout(()=>{if(route()==='lich'){calc();drawPlan()}},140)};
/* xong việc: ghi tiến độ, chỉnh tốc độ */
A.tdone=b=>{const k=b.dataset.d,p=S.d.plan[k],tasks=p.tasks.map(t=>({...t})),t=tasks[b.dataset.i],u=uBy[t.u],o=S.d.prog?.[u.id]||{},on=!t.k;t.k=on?1:0;put('plan',k,{tasks});if(u.sk!=='w')put('prog',u.id,{...o,ok:!!on});
  if(on&&(u.pg||u.sk==='x'))log({g:'s',x:'l'}[u.sk]||u.sk,t.m);route()==='lich'?reLich():render()};
/* mức điểm: bảng trong sách Leseverstehen (30 câu) và Hörverstehen (25 câu), lấy ngưỡng của đề khó tính nhất cho phần nghe */
const tdnL=n=>n>=24?'5':n>=19?'4':n>=13?'3':'unter 3',tdnH=n=>n>=21?'5':n>=17?'4':n>=12?'3':'unter 3';
// ngưỡng chính thức dao động theo từng đề, nên điểm nằm trong khoảng đó được gọi là sát ngưỡng
const TDR={l:[[24,26,5],[20,22,4],[14,16,3]],h:[[19,21,5],[15,17,4],[10,12,3]]};
const tdnT=(k,n)=>{for(const[a,b,t]of TDR[k]){if(n>=b)return`Mức TDN ${t}.`;if(n>=a)return`Sát ngưỡng TDN ${t}: có đề đủ, có đề thiếu.`}return'Mức dưới TDN 3.'};
/* mở một đầu việc */
const HOW={Leseverstehen:'Làm trên giấy, bấm giờ thật: Lesetext 1 mười phút, Lesetext 2 và 3 mỗi bài hai mươi phút. Chữa bài thì gạch chân câu chứng minh cho từng đáp án, nhất là „Text sagt dazu nichts“.',Hörverstehen:'Nghe đúng số lần như thi: Hörtext 1 và 2 một lần, Hörtext 3 hai lần. Sau đó mới mở lời thoại và nghe lại câu bị trượt.','Neue Übungen':'Làm theo giờ thi, rồi chép 5 từ mới đắt nhất vào mục Từ để làm thẻ.','B Grammatik':'Đọc bảng quy tắc, làm bài tập viết, rồi tự đặt 3 câu về đề viết đang học.',Wortschatz:'Lấy 6 tới 8 động từ hay gặp nhất, dán vào mục Từ để Claude làm thẻ có tranh. Đừng cố học hết trang.',Musterprüfungen:'Tắt điện thoại, viết tay trên giấy, không dừng giữa chừng. Từ đề 4, gom cả bốn phần vào một buổi sáng để quen sức.'};
A.unit=b=>{const u=uBy[b.dataset.u];closePop();const to=r=>route()===r?(render(),scrollTo(0,0)):go(r);
  if(u.sk==='w'){W.sec=u.sec;Q=null;const l=allWords().filter(w=>w.s===u.sec&&!rec(w.id)?.s).slice(0,8);return l.length?startWords(l):to('woerter')}
  if(u.ket)return keStart(...u.ket);
  if(u.ex){E={n:u.ex,pi:u.part??0,one:u.part??null,ph:'intro',q:{a:{},ok:{}}};return to('hoeren')}
  if(u.kurz){E={ph:null};N.tr=null;H.tab='kurz';Object.assign(H,{id:u.kurz,step:0,ans:{},li:0,res:{},done:0});return to('hoeren')}
  if(u.um)return ubStart(u.um);
  if(u.les){R={id:u.les,ans:{},ev:{},why:{},t0:now()};return to('lesen')}
  if(u.uni){H.tab='uni';H.id=null;E={ph:null};N={n:u.uni,tr:u.tr,st:0,i:0,at:null};return to('hoeren')}
  if(u.sim)return go('simp');if(u.dr){DR=null;return A.dgo({dataset:{k:u.dr}})}
  if(u.go||u.top){W2.tab=u.go||(u.write?'text':'ideen');W2.lv=u.lv??1;W2.top=u.top||null;W2.mode='hoc';W2.i=0;W2.open=0;return go('schreiben')}
  if(u.ids){T={n:u.a,set:null,id:u.ids[0],ph:'info',rec:T.rec,txt:T.txt,show:{},own:null};return to('sprechen')}
  pop(`<div class="row sp"><h2>${esc(u.t)}</h2><span class="tag" style="background:var(--${PK[u.sk][1]==='skyc'?'sky':PK[u.sk][1]})">${TIER[u.tier]}</span></div><p><b>${esc(u.b)}</b>${u.pg?`, trang ${u.pg}`:''}. Khoảng ${u.m} phút, gồm cả chữa bài.</p><p>${HOW[u.b]||''}</p>${u.test?`<div class="row"><span class="clock" id="uclk">${u.test}:00</span><button class="btn coral" data-a="ustart" data-m="${u.test}">Bấm giờ</button></div>`:''}${sheetBtn(u)}${/^x\ds$/.test(u.id)?'<button class="btn pinkb" data-a="xwr" data-u="'+u.id+'">Viết xong, chụp cho Claude chấm</button>':''}${/^x\dp$/.test(u.id)?`<p>Nói với Gemini: dán lời mở đầu, nói đủ bảy đề, rồi dán prompt chấm và lấy điểm về app.</p><div class="row"><button class="btn sky sm" data-a="m7a">Chép lời mở đầu</button><button class="btn sm" data-a="xsp" data-k="${u.id[1]}">Nói xong, lấy điểm</button></div>`:''}${/^x\d/.test(u.id)&&UNI.mp[u.id[1]-1]?`<div class="row"><a class="btn ghost sm" href="${UNI.mp[u.id[1]-1][2]}" target="_blank" rel="noopener">Mở đề PDF</a>${/[hp]$/.test(u.id)?`<a class="btn sky sm" href="${UNI.mp[u.id[1]-1][u.id.endsWith('h')?0:1]}" target="_blank" rel="noopener">Mở file ${u.id.endsWith('h')?'nghe':'đề nói'}</a>`:''}</div>`:''}`)};
// mở phiếu trả lời đúng đề giấy của đầu việc này
const shOf=u=>{let m;return(m=/^lv(\d+)[abc]$/.exec(u.id))?['lv',+m[1]]:(m=/^hv(\d+)$/.exec(u.id))?['hv',+m[1]]:(m=/^x(\d)l$/.exec(u.id))?['mpl',+m[1]]:(m=/^x(\d)h$/.exec(u.id))?['mph',+m[1]]:(m=/^nl(\d)$/.exec(u.id))?['nul',+m[1]+1]:(m=/^nh(\d)$/.exec(u.id))?['nuh',+m[1]+1]:null};
const sheetBtn=u=>{const x=shOf(u);return x?`<button class="btn mint" data-a="psheet" data-k="${x[0]}" data-n="${x[1]}">Tô đáp án, app chấm</button>`:''};
A.psheet=b=>{closePop();PH={b:b.dataset.k,n:+b.dataset.n};go('phieu')};A.xwr=b=>{W2.mp=b.dataset.u;closePop();W2.tab='text';W2.top='own';go('schreiben')};
let uT;A.ustart=b=>{clearInterval(uT);const e=now()+b.dataset.m*6e4;b.textContent='Bấm lại từ đầu';uT=setInterval(()=>{const c=$('#uclk');if(!c)return clearInterval(uT);const s=Math.round((e-now())/1000);c.textContent=(s<0?'+':'')+mmss(Math.abs(s));lastAct=now();if(s===0)toast('Hết giờ.')},500)};
/* làm xong trong app thì lịch tự đánh dấu; đang học theo trang Hôm nay thì mời luôn bài kế */
const TD={on:0};
function tickP(f){const k=dayKey(),p=S.d.plan?.[k],i=p?p.tasks.findIndex(t=>!t.k&&f(uBy[t.u])):-1;if(i>=0)put('plan',k,{tasks:p.tasks.map((t,j)=>j===i?{...t,k:1}:t)});return i>=0}
function doneU(id,quiet){const u=uBy[id];if(!u)return;const o=S.d.prog?.[id]||{};if(!o.ok&&u.sk!=='w')put('prog',id,{...o,ok:true});const hit=tickP(x=>x?.id===id);if(hit&&!quiet){const r=route();setTimeout(()=>{if(route()!==r)return;TD.on?nextPop(u):toast('Hôm nay: đã tích „'+u.t+'“')},1600)}}
// tám từ mới của một mục đã học xong
const doneW=sec=>tickP(u=>u?.sk==='w'&&u.sec===sec)||tickP(u=>u?.sk==='w');
const tdLeft=()=>{const p=S.d.plan?.[dayKey()]?.tasks||[],l=p.filter(t=>!t.k&&uBy[t.u]).map(t=>({u:uBy[t.u],m:t.m}));if(!revOk())l.unshift({rev:1});return l};
const revOk=()=>!!S.d.revd?.[dayKey()]?.v||!dueCount();
const nextBtn=()=>{if(!TD.on)return'<button class="btn" data-a="go" data-r="garten">Về Hôm nay</button>';const n=tdLeft()[0];return n?`<button class="btn" data-a="tnext">Bài tiếp: ${esc(n.rev?'Ôn thẻ đến hạn':n.u.t)}</button><button class="btn ghost" data-a="tstop">Nghỉ</button>`:'<button class="btn mint" data-a="tstop">Xong mục tiêu hôm nay</button>'};
function nextPop(u){pop(`<h2>Đã tích: ${esc(u.t)}</h2><p>${tdLeft().length?'Xem lại kết quả thoải mái, hoặc sang bài kế luôn.':'Đó là bài cuối. Xong mục tiêu hôm nay.'}</p><div class="row">${nextBtn()}</div>`)}
A.tnext=()=>{closePop();hush();const n=tdLeft()[0];if(!n)return A.tstop();TD.on=1;if(n.rev){K=null;A.kgo({dataset:{k:'*'}});return route()==='karten'?0:go('karten')}A.unit({dataset:{u:n.u.id}})};
A.tstart=A.tnext;A.tstop=()=>{TD.on=0;closePop();go('garten')};
// chọn số phút hôm nay: giữ việc đã xong, xếp lại phần còn lại
A.tmin=b=>{TD.chg=0;const v=+b.dataset.k,k=dayKey(),old=S.d.plan?.[k]?.tasks?.filter(t=>t.k)||[];put('cap',k,{v});if(!S.d.plan)S.d.plan={};S.d.plan[k]={tasks:old,t:now(),half:1};delete draft[k];const d=simulate(want).days[k];put('plan',k,{tasks:d?.tasks||old});const y=scrollY;render();scrollTo(0,y)};
// việc cùng loại, chưa xong, ưu tiên việc nằm trong lịch hôm nay
const doneOne=f=>{const l=UNITS.filter(u=>f(u)&&!S.d.prog?.[u.id]?.ok),t=(S.d.plan?.[dayKey()]?.tasks||[]).filter(t=>!t.k).map(t=>t.u);const u=l.find(u=>t.includes(u.id))||l[0];if(u)doneU(u.id)};
