global.window=global;const fs=require('fs');for(const f of ['words','essays','content','talks','drill'])require('../app/data/'+f+'.js');
const {splitS,clipKey,deOnly}=require('../app/js/audio.js');
const G={},seen={};
const add=(g,t,v)=>{for(const s of splitS(t)){const k=clipKey(s);if(!k||seen[k])continue;seen[k]=s;(G[g]||=[]).push([k,s,v])}};
const whole=(g,t,v)=>{const k=clipKey(t);if(seen[k])return;seen[k]=t;(G[g]||=[]).push([k,t,v])};
const plain=w=>w.ex.replace(/[\[\]]/g,''),nb=t=>t.replace(/[\[\]]/g,'');
WORDS.forEach((w,i)=>{const g='w'+w.s.replace('.','');whole(g,w.de,'D');add(g,plain(w),'D')});
ESSAYS.forEach((e,i)=>{for(const [n,l] of e.s)for(const x of l)add('e'+e.id.replace('.','_'),x[0],'D')});
// cụm trong chuỗi thẻ viết
require('../app/data/viet.js');for(const id in VIET)VIET[id].flat().forEach(q=>q[2].forEach(x=>whole('v'+id[0],x[2].replace(/\s*…\s*/g,' ').replace(/ \+ [ADG]\b/g,'').replace(/\s+([,.])/g,'$1').trim(),'D')));
FRAME.forEach(f=>f.l.forEach(l=>add('k1',nb(l[0]),'D')));REDE.forEach(r=>add('k1',r[1].replace(/…|\+ [ADG]\b/g,' '),'D'));
UMF.forEach((u,i)=>{add('k2',u[2],'D')});
TALKS.forEach(t=>{deOnly(t.q.join('\n')).split('\n').forEach(q=>add('t'+t.id.replace('-','_'),q,'X'));t.s.forEach(s=>s[1].forEach(x=>add('t'+t.id.replace('-','_'),x.replace('[Name]','Vy'),'D')))});
HOEREN.forEach(h=>h.l.forEach(([sp,x])=>add('g'+h.id,x,sp==='B'?'X':'D')));
PARA.forEach((p,i)=>{add('x1',p[0],'D');add('x1',p[1],'D')});
STARK.forEach((p,i)=>add('x2',p[1],'D'));FEHL.forEach((p,i)=>add('x2',p[0].replace(/\{.*?\}/,p[1]),'D'));
PRAEF.forEach((p,i)=>add('x3',nb(p[3]),'D'));NVV.forEach((p,i)=>{add('x4',nb(p[3]),'D')});
IDIOM.forEach((p,i)=>{whole('x5',p[0],'D');add('x5',p[3],'D')});DIALOG.forEach(d=>d.l.forEach(([s,t])=>add('x6',t,s==='A'?'D':'X')));
ZAHLEN.forEach((z,i)=>whole('x7',nb(z),'DXM'[i%3]));THEMEN.forEach((t,i)=>add('x8',t[0],'D'));RAD.forEach((r,i)=>{add('x8',r[3].replace(/…/g,'').trim(),'D');add('x8',r[4].replace(/…/g,'').trim(),'X')});
// câu đã đổi trong phần Ngữ pháp. Bài đọc của Uni sicher 1 không đọc bằng giọng máy
require('../app/data/uni1.js');UMBAU.forEach(u=>u.k.forEach(c=>add(u.n<11?'k4':'k5',c[2],'D')));
LESEN.forEach(x=>x.p.forEach((p,i)=>add('y'+x.id,p,'D')));TAGEBUCH.forEach((t,i)=>add('x9',t,'D'));['Ich persönlich finde,','Da muss ich kurz überlegen. Also,','Das kommt darauf an, ob','Bei uns in Vietnam ist es so, dass','An deiner Stelle würde ich','Einerseits , andererseits'].forEach(t=>whole('x9',t,'D'));
// phim bộ „Die WG“: mỗi mục một file
require('../app/data/serie.js');for(const id of Object.keys(SERIE))for(const l of SERIE[id].l||[])whole('s'+id.split('-')[0].replace('.',''),l[0].replace(/^\+\s*/,'').replace(/[\[\]]/g,''),'D');
REEL.b.forEach(x=>whole('sg',x.s.replace(/[\[\]]/g,''),'D'));
// tên tiếng Đức của mọi vật trên sân khấu, đọc khi chạm vào
for(const x of /`([\s\S]*?)`/.exec(fs.readFileSync(__dirname+'/../app/js/namen.js','utf8'))[1].split(/[|\n]/))if(x.includes(':'))whole('nm',x.slice(x.indexOf(':')+1).trim(),'D');
// Ansagen der Prüfung
const AN={ma0:'Mündlicher Ausdruck. Sie haben sieben Aufgaben. Sprechen Sie laut und deutlich.',jetzt:'Bitte sprechen Sie jetzt.',ende:'Das war die letzte Aufgabe. Ende der Prüfung.',
h1:'Sie hören dieses Gespräch einmal. Lesen Sie jetzt die Aufgaben eins bis acht.',h1b:'Hören Sie nun den Text. Schreiben Sie beim Hören die Antworten auf die Fragen eins bis acht. Notieren Sie Stichwörter.',h1c:'Ergänzen Sie jetzt Ihre Stichwörter.',
h2:'Sie hören dieses Interview einmal. Lesen Sie jetzt die Aufgaben neun bis achtzehn.',h2b:'Hören Sie nun den Text. Entscheiden Sie beim Hören, welche Aussagen richtig oder falsch sind.',
h3:'Sie hören diesen Text zweimal. Lesen Sie jetzt die Aufgaben neunzehn bis fünfundzwanzig.',h3b:'Hören Sie nun den Text ein erstes Mal. Beantworten Sie beim Hören die Fragen neunzehn bis fünfundzwanzig in Stichworten.',h3c:'Ergänzen Sie jetzt Ihre Stichwörter. Sie hören jetzt den Text ein zweites Mal.',h4:'Sie haben nun zehn Minuten Zeit, um Ihre Lösungen auf das Antwortblatt zu übertragen.'};
[[1,'30 Sekunden','30 Sekunden'],[2,'eine Minute','eine Minute'],[3,'eine Minute','eine Minute dreißig'],[4,'drei Minuten','zwei Minuten'],[5,'zwei Minuten','eine Minute dreißig'],[6,'drei Minuten','zwei Minuten'],[7,'eine Minute dreißig','eine Minute dreißig']].forEach(([n,p,s])=>{AN['a'+n]=`Aufgabe ${['','eins','zwei','drei','vier','fünf','sechs','sieben'][n]}. Vorbereitungszeit: ${p}. Sprechzeit: ${s}.`});
const ST={s1:'Guten Tag, was kann ich für Sie tun?',s2:'Sag mal, wie ist das eigentlich bei euch?',s3:'Bitte beschreiben Sie uns die Grafik.',s4:'Sie haben das Wort. Wie stehen Sie zu diesem Vorschlag?',s5:'Und, was meinst du? Wozu würdest du mir raten?',s6:'Bitte, tragen Sie uns Ihre Überlegungen vor.',s7:'Was hältst du davon? Was würdest du an meiner Stelle tun?'};
for(const k in AN)whole('an',AN[k],'X');for(const k in ST)whole('an',ST[k],{s2:'M',s5:'D',s6:'M',s7:'D'}[k]||'D');
fs.writeFileSync(__dirname+'/../app/data/ansagen.js','// Lời dẫn trong phòng thi và câu mở lời của người đối thoại\nwindow.AN='+JSON.stringify(AN)+';\nwindow.ST='+JSON.stringify(ST)+';\n');
require('../app/data/uni.js');for(const k in UNI.t)(UNI.t[k].g||[]).forEach((g,i)=>whole('k3',g[0],'D'));HOEREN.forEach(h=>h.g.forEach((g,i)=>whole('k3',g[0],'D')));
fs.writeFileSync(__dirname+'/texts.json',JSON.stringify(G));
let n=0,w=0;for(const g in G){n+=G[g].length;w+=G[g].reduce((a,x)=>a+x[1].split(' ').length,0)}console.log(Object.keys(G).length,'Gruppen',n,'Clips',w,'Wörter');
const by={};for(const g in G){const k=g[0];by[k]=(by[k]||0)+G[g].reduce((a,x)=>a+x[1].split(' ').length,0)}console.log(by);
const odd={};for(const g in G)for(const x of G[g])for(const t of x[1].split(' '))if(/[0-9%€$/+&=@°₂]|\.[A-Za-z]|^[A-ZÄÖÜ]{2,}|[a-zäöü]\.$/.test(t)&&!/^[A-ZÄÖÜa-zäöüß„“,-]{4,}\.[“]?$/.test(t))odd[t]=(odd[t]||0)+1;console.log(Object.keys(odd).length,Object.entries(odd).sort((a,b)=>b[1]-a[1]).map(x=>x[0]).join('  '));
