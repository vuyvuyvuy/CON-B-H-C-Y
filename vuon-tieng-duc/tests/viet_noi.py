import os; os.chdir(os.path.dirname(os.path.abspath(__file__))+'/..')
import asyncio,sys,functools
print=functools.partial(print,flush=True)
from playwright.async_api import async_playwright
STUB=r"""
window.__p=[];const FBK={tdn:"4",punkte:[{k:"Gesamteindruck",v:70,w:"ổn"},{k:"Aufgabe erfüllt",v:80,w:"đủ"},{k:"Sprache",v:62,w:"lặp"}],fehler:[{f:"wegen dem Regen",c:"Kasus",h:"wegen đi với gì?",r:"wegen des Regens",w:"wegen + Genitiv"},{f:"weil ich habe",c:"Stellung",h:"động từ?",r:"weil ich habe",w:"cuối câu"}],gut:"Bố cục rõ",naechst:"Thêm ví dụ",hoch:[{f:"Das ist wichtig.",r:"Dem kommt eine zentrale Bedeutung zu.",w:"cụm danh động từ"},{f:"Viele Leute arbeiten.",r:"Ein Großteil der Bevölkerung ist erwerbstätig.",w:"từ chính xác"}],besser:"Ich finde, dass …",text:"Bài đọc từ ảnh"};
const js=async(p)=>{const t=typeof p==='string'?p:JSON.stringify(p);__p.push(t.length+': '+t.slice(0,160));
 if(/Chấm các câu trả lời ngắn/.test(t)){const l=JSON.parse(/Các câu: (\[.*?\])\. JSON/s.exec(t)[1]);return{r:l.map((x,i)=>({n:x.n,ok:i%3!==2,w:i%3===2?'thiếu ý thứ hai':''}))}}
 if(/Viết một bài đọc/.test(t))return{t:"Test",vi:"thử",p:["Erster Satz ist hier. Zweiter Satz folgt sofort.","Dritter Satz steht allein."],q:/A B C/.test(t)?[["Der Text …",["a eins","b zwei","c drei"],1,"weil","Zweiter Satz folgt sofort."]]:[["Aussage eins.","j","weil","Dritter Satz steht allein."],["Aussage zwei.","x","nichts",""]],ic:["key"]};
 if(/Viết một bài nghe/.test(t))return{t:"Hör",vi:"x",g:[["a","b"]],l:[["A","Hallo."],["B","Guten Tag."]],q:[["Was?",["a","b","c"],0]],ic:["key"]};
 if(/Ảnh là một biểu đồ/.test(t))return{tdn:"4",zahlen:[{f:"stieg auf 50 Prozent",r:"thật ra là 45%"}],fehlt:"điểm giao nhau",besser:"Die Grafik zeigt …",fehler:[{f:"stieg an 5",c:"Praep",r:"stieg um 5",w:"um + chênh lệch"}]};
 if(/14 ngày: học/.test(t))return{gut:"Đều hơn tuần trước.",schwach:"Hörtext 2 còn 60%.",viec:[{t:"Làm đề nghe 2",r:"hoeren",m:50},{t:"Hai lượt bẫy đáp án",r:"band",m:10},{t:"Viết lại đề 3.1",r:"schreiben",m:45}]};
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
        await X("WORDS.slice(0,9).forEach(w=>setRec(w.id,{s:2,iv:1,e:2.5,n:1,l:0,d:Date.now()+9e7}))")
        await X("W2.top='3.1';W2.tab='text'"); await nav('schreiben'); print('use',await J("useW().map(w=>w.de+' ~ '+stems(w))")); await X("$$('.wr')[1].value=useW().slice(0,2).map(w=>plain(w)).join(' ')+' '+Array(230).fill('wort').join(' ');A.wgrade($('[data-a=wgrade]'))"); await pg.wait_for_timeout(500); print('hit',await J("[useW().map(w=>rec(w.id).s),Object.values(S.d.err).map(e=>e.k)]")); await shot('w1')
        await nav('band'); await X("A.dgo({dataset:{k:'grafik'}})"); await pg.wait_for_timeout(500); await shot('g1'); await X("$('[data-a=gins]').click();$('#gtx').value='Die Grafik zeigt '+Array(25).fill('wort').join(' ');A.gok($('[data-a=gok]'))"); await pg.wait_for_timeout(700); await shot('g2'); await X("A.dquit()")
        await X("[0,1,2,3].forEach(i=>{const d=new Date();d.setDate(d.getDate()-i);put('log',dayKey(d),{h:20,l:15,n:9})});put('hist','q1',{k:'h',n:17,mx:25,v:68,tdn:'4'});put('hist','q2',{k:'l',n:22,mx:30,v:73,tdn:'4'})"); await nav('fortschritt'); await X("A.week($('[data-a=week]'))"); await pg.wait_for_timeout(500); await shot('week'); print('week prompt',await J("__p.at(-1).length>100"))
        await nav('dai'); await shot('dai0'); await pg.click('[data-a=dplay]'); await pg.wait_for_timeout(3500); print('dai',await J("[DJ.on,SND.au.currentTime,SND.au.paused,$('#dl').textContent.slice(0,160),DJ.L.length]")); await shot('dai1',False); await pg.click('[data-a=dplay]'); await pg.wait_for_timeout(200); await pg.click('[data-a=dplay]'); await pg.wait_for_timeout(900); print('weiter',await J("[SND.au.currentTime,SND.au.paused]"))
        await X("SND.au.currentTime=SND.au.duration-.6"); await pg.wait_for_timeout(2600); print('nächste',await J("[DJ.i,DJ.on,SND.au.paused,$('#dl').textContent.slice(0,80)]"))
        for s_ in ['chuyen','noi','viet','nghe','uni']: await X(f"A.dst({{dataset:{{k:'{s_}'}}}})"); await pg.click('[data-a=dplay]'); await pg.wait_for_timeout(1500); print(s_,await J("[dList().length,DJ.L.length,DJ.L.filter(x=>!x[2]).length,$('#dl').textContent.slice(0,70),SND.au.paused]"))
        await shot('dai2')
        print('ERR',len(errs)); [print('  ',e[:500]) for e in errs[:12]]; await b.close()
asyncio.run(main())
