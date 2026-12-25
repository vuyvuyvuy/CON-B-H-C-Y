import os; os.chdir(os.path.dirname(os.path.abspath(__file__))+'/..')
import asyncio,sys,functools
print=functools.partial(print,flush=True)
from playwright.async_api import async_playwright
STUB=r"""
window.__p=[];const FBK={tdn:"4",punkte:[{k:"Gesamteindruck",v:70,w:"ổn"},{k:"Aufgabe erfüllt",v:80,w:"đủ"},{k:"Sprache",v:62,w:"lặp"}],fehler:[{f:"wegen dem Regen",c:"Kasus",h:"wegen đi với gì?",r:"wegen des Regens",w:"wegen + Genitiv"},{f:"weil ich habe",c:"Stellung",h:"động từ?",r:"weil ich habe",w:"cuối câu"}],gut:"Bố cục rõ",naechst:"Thêm ví dụ",besser:"Ich finde, dass …",text:"Bài đọc từ ảnh"};
const js=async(p)=>{const t=typeof p==='string'?p:JSON.stringify(p);__p.push(t.length+': '+t.slice(0,160));
 if(/Chấm các câu trả lời ngắn/.test(t)){const l=JSON.parse(/Các câu: (\[.*?\])\. JSON/s.exec(t)[1]);return{r:l.map((x,i)=>({n:x.n,ok:i%3!==2,w:i%3===2?'thiếu ý thứ hai':''}))}}
 if(/Viết một bài đọc/.test(t))return{t:"Test",vi:"thử",p:["Erster Satz ist hier. Zweiter Satz folgt sofort.","Dritter Satz steht allein."],q:/A B C/.test(t)?[["Der Text …",["a eins","b zwei","c drei"],1,"weil","Zweiter Satz folgt sofort."]]:[["Aussage eins.","j","weil","Dritter Satz steht allein."],["Aussage zwei.","x","nichts",""]],ic:["key"]};
 if(/Viết một bài nghe/.test(t))return{t:"Hör",vi:"x",g:[["a","b"]],l:[["A","Hallo."],["B","Guten Tag."]],q:[["Was?",["a","b","c"],0]],ic:["key"]};
 if(/luyện tìm ý/.test(t))return{l:[{v:"x",d:"Ein Satz.",p:"pro",w:"rõ"},{v:"y",d:"Noch ein Satz.",p:"contra",w:"rõ"}],fehlt:"chi phí",stark:"Heute …"};
 if(/một lượt thi nói/.test(t))return{...FBK,tdn:"5",auf:[{n:2,tdn:"4",w:"thiếu lí do"},{n:4,tdn:"5",w:"tốt"}]};
 return FBK};
const S0=async(p)=>({text:'ok'});S0.json=js;window.claude={use:async n=>{if(n==='sample')return S0;throw{code:'unsupported'}}};
"""
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path=os.environ.get('CHROME','/usr/bin/google-chrome'),args=['--no-sandbox','--autoplay-policy=no-user-gesture-required'])
        c=await b.new_context(viewport={'width':390,'height':844}); await c.add_init_script(STUB); pg=await c.new_page(); errs=[]
        pg.on('pageerror',lambda e:errs.append(str(e)+' '+(e.stack or '')[:400])); pg.on('console',lambda m:errs.append('C '+m.text+str(m.location.get('url'))) if m.type in('error','warning') else None)
        async def ff(r): await r.fulfill(path='tests/fonts.css',content_type='text/css')
        async def nf(r): await r.fulfill(path='node_modules/@fontsource'+r.request.url.split('/nm')[1])
        await pg.route('**/css2*',ff); await pg.route('**/nm/**',nf); J=pg.evaluate; X=lambda t: J('(()=>{'+t+'})()')
        async def nav(h): await J(f"location.hash='{h}'"); await pg.wait_for_timeout(300)
        async def shot(n,full=True): await pg.wait_for_timeout(300); await pg.screenshot(path=f'tests/img/v_{n}.png',full_page=full)
        await pg.goto('http://localhost:8123/index.html'); await pg.wait_for_timeout(900)
        # chốt lịch có các đầu việc để xem tự tích
        await X("const k=dayKey();put('plan',k,{tasks:['u1','e1','x1h','wr3.1','rw3.1','x1s','rf1','dr1','id3.1','p2-0'].map(u=>({u,m:uBy[u].m}))})")
        await nav('hoeren'); await X("A.uopen({dataset:{n:1}});A.ust({dataset:{k:1}});N.q['u02'].a={1:'Zölle',2:'Daten',3:'Statistik',7:'f',8:'30'};render();A.uqc($('[data-a=uqc]'))"); await pg.wait_for_timeout(500); print('uni',await J("[score('h','u02'),N.q.u02.ok,S.d.prog.u1]")); await shot('u')
        await X("$('[data-a=qwhy][data-k=nghe]').click()"); await pg.wait_for_timeout(100); print('why',await J("JSON.stringify(S.d.why)"))
        await X("A.uback();A.efull({dataset:{n:1}});E.ph='run';E.run=1;E.q.a={1:'x',2:'zwei Semester',3:'Baby',9:'f',10:'r',11:'f',12:'r',19:'Hormon',20:'b'};A.esub()"); await pg.wait_for_timeout(700); print('hv',await J("[score('h','hv1'),Object.values(S.d.part).length,Object.values(S.d.hist).at(-1)]")); await X("$$('[data-a=qself2][data-k=\"1\"]').slice(3,6).forEach(b=>0);$$('[data-a=qself2][data-k=\"1\"]')[4].click()"); await pg.wait_for_timeout(200); print('hv2',await J("[score('h','hv1').n,Object.values(S.d.hist).filter(h=>h.k==='h').map(h=>h.n)]")); await shot('hv'); await X("A.equit()")
        await nav('phieu'); await X("A.popen({dataset:{k:'mph',n:'1'}})"); await X("QB.items.forEach(i=>{QB.q.a[i.n]=i.r?i.r:(i.n%2?i.a:'quatsch')});A.phcheck($('[data-a=phcheck]'))"); await pg.wait_for_timeout(600); print('mph',await J("[S.d.sheet.mph1.sc,S.d.sheet.mph1.h,S.d.prog.x1h]")); await X("$$('[data-a=qself2][data-k=\"0\"]')[0].click()"); await pg.wait_for_timeout(200); print('mph2',await J("[S.d.sheet.mph1.sc,S.d.hist[S.d.sheet.mph1.h].n]")); await shot('mph'); await X("A.pback()")
        await X("W2.top='3.1';W2.tab='text'"); await nav('schreiben'); await X("$$('.wr')[1].value=Array(230).fill('wort').join(' ');A.wgrade($('[data-a=wgrade]'))"); await pg.wait_for_timeout(500); print('wr',await J("[JSON.stringify(S.d.writing['3.1'].v),S.d.prog['wr3.1'],JSON.stringify(topErr())]")); await X("$$('.wr')[1].value=Array(230).fill('wort').join(' ');A.wgrade($('[data-a=wgrade]'))"); await pg.wait_for_timeout(500); print('rw',await J("[S.d.writing['3.1'].v.length,S.d.prog['rw3.1']]")); print('prompt',await J("__p.at(-1).slice(0,60)")); await X("render(1)"); await shot('wr')
        await X("A.xwr({dataset:{u:'x1s'}})"); await pg.wait_for_timeout(300); await X("$('#ownw2').value='Thema: Handy';$('#ownw2').dispatchEvent(new Event('input',{bubbles:true}));$$('.wr')[1].value=Array(230).fill('wort').join(' ');A.wgrade($('[data-a=wgrade]'))"); await pg.wait_for_timeout(500); print('own',await J("[S.d.prog.x1s,!!S.d.writing.own]")); await shot('own')
        await X("DR=null"); await nav('band'); await X("A.dgo({dataset:{k:'idee'}});DR.ph='go';DR.t0=Date.now();render();$('#dide').value='eins zwei drei vier fünf sechs sieben acht neun';A.dideok($('[data-a=dideok]'))"); await pg.wait_for_timeout(400); print('idee',await J("S.d.prog.rf1")); await shot('idee'); await X("A.dquit()")
        await nav('lesen'); await X("A.lgen($('[data-a=lgen][data-k=abc]'))"); await pg.wait_for_timeout(500); print('lgen',await J("[lx().t,JSON.stringify(lx().q)]")); await X("A.lback()"); await X("A.lgen($('[data-a=lgen][data-k=jnx]'))"); await pg.wait_for_timeout(500); print('lgen2',await J("JSON.stringify(lx().q)")); await X("R.ans={0:'j',1:'x'};A.lcheck()"); await shot('lg'); await X("A.lback()")
        await nav('hoeren'); await X("H.tab='kurz';render();A.hgen($('[data-a=hgen]'))"); await pg.wait_for_timeout(500); print('hgen',await J("hx()?.t")); await X("A.hback()")
        await nav('simp'); await X("M={ph:'done',ids:['2-1','4-1'],id:'t1',r:[{id:'2-1',n:2,text:'eins zwei drei vier fünf sechs sieben acht neun zehn',used:60,m:{wpm:110,first:.8,pau:2,max:1.4}},{id:'4-1',n:4,text:'eins zwei drei vier fünf sechs sieben acht neun',used:90,m:{wpm:90}}]};put('sim','t1',{ns:[2,4],d:'x'});render();A.mgrade($('[data-a=mgrade]'))"); await pg.wait_for_timeout(500); print('sim',await J("[S.d.sim.t1.tdn,Object.values(S.d.hist).at(-1)]")); await shot('sim')
        await X("M={ph:null}"); await nav('sprechen'); await X("A.sopen({dataset:{k:2}});A.spick({dataset:{k:'2-1'}});T.ph='done';T.text='Bei uns in Vietnam '+Array(20).fill('wort').join(' ');T.used=60;render();A.sgrade($('[data-a=sgrade]'))"); await pg.wait_for_timeout(500); await X("['2-2','2-3'].forEach(k=>{T.id=k;A.scard()})"); print('p2-0',await J("JSON.stringify([UNITS.find(u=>u.id==='p2-0').ids,S.d.prog['p2-0']])")); 
        await nav('lich'); print('plan',await J("S.d.plan[dayKey()].tasks.map(t=>t.u+(t.k?'✓':'')).join(' ')")); await nav('fortschritt'); await shot('fort'); await nav('fehler'); await shot('fehler')
        print('ERR',len(errs)); [print('  ',e[:500]) for e in errs[:12]]; await b.close()
asyncio.run(main())
