// node slt-build.js <data.json> <dir> <lesson...> → <dir>/out_<lesson>.json; báo thẻ kiến thức chưa phủ
const fs=require("fs");const [dataF,dir,...ls]=process.argv.slice(2);
const D=JSON.parse(fs.readFileSync(dataF));const p=D.packs.find(x=>x.code==="SPK0052");
const h=s=>{let x=2166136261;for(const c of s)x=Math.imul(x^c.charCodeAt(0),16777619)>>>0;return x;};
const skip=t=>/^Dịch( sang tiếng Việt)?:|slide nói gì|^Lưu ý thi|^Dịch “|^Dịch "/.test(t);
for(const L of ls){
  const cs=p.cards.filter(c=>c.kind==="anki"&&c.lesson===L);
  const lines=fs.readFileSync(`${dir}/q_${L}.txt`,"utf8").split("\n").filter(l=>l.trim()&&!l.startsWith("#"));
  const cov=new Set(),out=[];let k=0;
  for(const l of lines){
    const m=l.match(/^([\d,\- ]+)\|\s*(.*)$/);if(!m){console.log("PARSE",l.slice(0,60));continue;}
    const parts=m[2].split(" || ").map(s=>s.trim());
    if(parts.length!==6){console.log("PARTS",parts.length,l.slice(0,70));continue;}
    const [stem,ok,...rest]=parts;const wr=rest.slice(0,3),why=rest[3];
    const ns=[];for(const r of m[1].split(",")){const [a,b]=r.split("-").map(Number);for(let i=a;i<=(b||a);i++){cov.add(i);ns.push(i);}}
    const mx=Math.max(...wr.map(w=>w.length));if(ok.length>1.35*mx+6)console.log("DÀI",L,k+1,(ok.length/mx).toFixed(1),stem.slice(0,50));
    if(new Set([ok,...wr]).size<4)console.log("TRÙNG LỰA CHỌN",L,k+1);
    k++;const id=`lt_san_${L}_c${k}`;const pos=h(id)%4;const opts=[...wr];opts.splice(pos,0,ok);const K="ABCD";
    out.push({id,lesson:L,stem,options:opts.map((t,i)=>({k:K[i],t})),answer:K[pos],explanation:why,source:"Trắc nghiệm LT · tự soạn",year:20261212,n:k,cards:[...new Set(ns)].map(n=>cs[n-1]?.id).filter(Boolean)});
  }
  const miss=cs.map((c,i)=>[i+1,c]).filter(([n,c])=>!cov.has(n)&&!skip(String(c.stem).replace(/<[^>]+>/g,"")));
  console.log(L,"câu",out.length,"· chưa phủ:",miss.map(([n])=>n).join(","));
  fs.writeFileSync(`${dir}/out_${L}.json`,JSON.stringify(out));
}
