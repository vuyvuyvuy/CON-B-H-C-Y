// Uni sicher 1: tools/nguon/uni1/{lesen1,lesen2,zuordnen,umbau}.txt thành app/data/uni1.js
// Bài đọc: "# id | tựa | mô tả | phút | dạng | icon | trang sách", đoạn văn P, câu hỏi J/N/X (ja, nein, nichts dazu), A (đáp án đúng đứng đầu, script tự xáo), M (ghép mẩu tin A–H, I là không có).
// Câu chứng minh ghi bằng vài chữ đầu hay giữa câu, script tự tìm [đoạn, câu] và báo lỗi nếu không thấy.
const fs=require('fs'),path=require('path');process.chdir(path.join(__dirname,'..'));
const{splitS}=require('../app/js/audio.js'),D='tools/nguon/uni1/',S=x=>x.split('||').map(y=>y.trim()),err=[];
const seed=t=>{let h=2166136261;for(const c of t)h=Math.imul(h^c.charCodeAt(0),16777619);return h>>>0};
const read=f=>fs.readFileSync(D+f,'utf8').split('\n').map(l=>l.trim()).filter(Boolean);
global.window=global;eval(fs.readFileSync('app/data/icons.js','utf8').replace(/^const /m,'var '));
const L=[];let x;
for(const f of['lesen1.txt','lesen2.txt','zuordnen.txt'])for(const l of read(f)){
  if(l[0]==='#'){const[id,t,vi,min,lv,ic,s]=l.slice(1).split('|').map(y=>y.trim());x={id,t,vi,min:+min,lv,ic:ic.split(','),p:[],q:[],...(+s?{s:+s}:{}),...(lv==='Lesetext 1'?{m:1}:{})};L.push(x);continue}
  const k=l[0],c=S(l.slice(2));if(k==='P'){x.p.push(l.slice(2).replace(/^[A-H] /,m=>x.m?'':m));continue}
  if(k==='M'){const i='ABCDEFGHI'.indexOf(c[1]);if(i<0)err.push(l);x.q.push(['Eine Person '+c[0],i,c[2]]);continue}
  const ev=(s,n)=>{if(!s)return 0;const h=[];x.p.forEach((p,i)=>splitS(p).forEach((y,j)=>y.includes(s)&&h.push([i,j])));if(h.length!==1)err.push(`${x.id} câu ${n}: "${s}" thấy ${h.length} chỗ`);return h[0]||0};
  const n=x.q.length+1;
  if('JNX'.includes(k))x.q.push([c[0],k.toLowerCase(),c[1],ev(c[2],n)]);
  else if(k==='A'){const o=c[1].split('|').map(y=>y.trim());if(o.length!==3)err.push(x.id+' câu '+n+': không đủ 3 lựa chọn');const r=[...o].map((y,i)=>[seed(x.id+n+y),i]).sort((a,b)=>a[0]-b[0]).map(y=>y[1]);x.q.push([c[0],r.map(i=>o[i]),r.indexOf(0),c[2],ev(c[3],n)])}
  else err.push('không hiểu: '+l)}
// đáp án A, B, C chia đều: xoay lựa chọn của câu nào làm lệch
for(const x of L){const n=[0,0,0];x.q.forEach((q,i)=>{if(!Array.isArray(q[1]))return;const w=[0,1,2].sort((a,b)=>n[a]-n[b]||seed(x.id+i+a)-seed(x.id+i+b))[0];const r=q[1][q[2]];[q[1][w],q[1][q[2]]]=[r,q[1][w]];q[2]=w;n[w]++});
  let l=[-1,-1];x.q.forEach((q,i)=>{const e=q.at(-1);if(Array.isArray(e)){if(e[0]*100+e[1]<l[0]*100+l[1])console.log('nhắc:',x.id,'câu',i+1,'đi ngược thứ tự bài');l=e}})
  x.ic.forEach(i=>ICONS[i]||err.push(x.id+' thiếu icon '+i))}
const U=[];for(const l of read('umbau.txt')){if(l[0]==='#'){const[n,t,c,tier,r,v]=l.slice(1).split('|').map(y=>y.trim());U.push({n:+n,t,c,tier:+tier,r:r.split(' ; '),v:v,k:[]});continue}const c=S(l.slice(2));if(c.length<3)err.push(l);U.at(-1).k.push(c)}
if(err.length){console.error('LỖI\n'+err.join('\n'));process.exit(1)}
fs.writeFileSync('app/data/uni1.js','// Uni sicher 1: bài đọc dạng đề thi, ba bài ghép mẩu tin tự soạn, thẻ đổi câu theo mẫu. Tạo bằng tools/mkuni1.js\nwindow.LESEN1='+JSON.stringify(L)+';\nwindow.UMBAU='+JSON.stringify(U)+';\n');
console.log(L.map(x=>`${x.id} ${x.p.join(' ').split(/\s+/).length} chữ, ${x.q.length} câu, đúng: ${x.q.map(q=>Array.isArray(q[1])?'ABC'[q[2]]:typeof q[1]==='number'?'ABCDEFGHI'[q[1]]:q[1]).join('')}`).join('\n'));console.log(U.length,'mẫu câu,',U.reduce((a,u)=>a+u.k.length,0),'thẻ')
