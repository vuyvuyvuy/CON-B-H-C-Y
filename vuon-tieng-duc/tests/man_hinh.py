import os; os.chdir(os.path.dirname(os.path.abspath(__file__))+'/..')
import asyncio
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path=os.environ.get('CHROME','/usr/bin/google-chrome'),args=['--no-sandbox'])
        c=await b.new_context(viewport={'width':390,'height':844}); pg=await c.new_page(); errs=[]
        pg.on('pageerror',lambda e:errs.append(str(e))); pg.on('console',lambda m:errs.append(m.text) if m.type=='error' else None)
        async def ff(r): await r.fulfill(path='tests/fonts.css',content_type='text/css')
        async def nf(r): await r.fulfill(path='node_modules/@fontsource'+r.request.url.split('/nm')[1])
        await pg.route('**/css2*',ff); await pg.route('**/nm/**',nf)
        J=pg.evaluate
        async def shot(n,full=False):
            await pg.wait_for_timeout(350); await pg.screenshot(path=f'tests/img/n_{n}.png',full_page=full)
            o=await J("document.documentElement.scrollWidth-innerWidth"); 
            if o>0: print('OVERFLOW',n,o)
        await pg.goto('http://localhost:8123/index.html'); await shot('home0')
        await J("location.hash='lich'"); await shot('lich',True)
        print(await J("(()=>{const t=performance.now();const r=[20,30,45,60,75,90,120].map(m=>{const s=simulate(()=>m*.9,{lock:false});return [m,s.end[1],s.end[2],s.end[3],Math.round(100*s.done[1]/s.sum[1])].join(' ')});const s=simulate(()=>60);return {r,sum:s.sum,need:needMin(),ms:performance.now()-t,n:UNITS.length,dup:UNITS.length-new Set(UNITS.map(u=>u.id)).size}})()"))
        print(await J("(()=>{const s=simulate(d=>want(d)*1);return Object.keys(s.days).filter((k,i)=>i<5||(i>36&&i<44)||i>130).map(k=>k+' '+s.days[k].cap+' '+s.days[k].tasks.map(t=>uBy[t.u].sk+':'+uBy[t.u].t+'('+t.m+')').join(' | '))})()"))
        await J("(()=>{const r=$$('.cap')[1];r.value=0;r.dispatchEvent(new Event('input',{bubbles:true}));const q=$$('.cap')[2];q.value=150;q.dispatchEvent(new Event('input',{bubbles:true}))})()"); await shot('lich2')
        await pg.click('[data-a=lockp]'); await shot('locked',True)
        await J("$$('.tick[data-a=tdone]')[0].click()"); await shot('donepop'); await J("$('[data-a=pace]').click()"); 
        await pg.click('[data-a=lockp]'); await pg.wait_for_timeout(200); print('relock',await J("JSON.stringify(S.d.plan)")); print(await J("JSON.stringify([S.d.prog,S.d.set])"))
        await J("location.hash='garten'"); await shot('home1',True)
        await J("A.unit({dataset:{u:'x1l'}})"); await shot('unitx');  await J("closePop()")
        await J("A.unit({dataset:{u:'p6-0'}})"); await shot('plist'); await J("A.spick({dataset:{k:'6-1'}})"); await shot('talk',True); await J("A.ssec($('.sec'))"); await J("A.scard()")
        await J("A.sprep()"); await shot('prep'); await J("T.rec=false;T.txt=false;A.sgo()"); await shot('say'); await J("A.sstop()"); await shot('sdone'); await J("A.sback()"); await J("A.sback()"); await shot('sprechen')
        await J("A.sopen({dataset:{k:2}});A.srand()"); await shot('t2')
        await J("setRec('p:3-1',{s:4,iv:0,e:2.5,d:0,n:0,l:0});location.hash='karten'"); await pg.wait_for_timeout(200); await J("A.kgo({dataset:{k:'p'}});A.kflip()"); await shot('kp'); await J("K=null")
        await J("W2.top='1.1';W2.tab='text';location.hash='schreiben'"); await pg.wait_for_timeout(300); await J("$('#wc').scrollIntoView({block:'center'})"); await shot('wr')
        for u in ['w-1.2-0','u3','id2.1','wr3.1','kh2','gr0','um0','lv1b']: await J(f"A.unit({{dataset:{{u:'{u}'}}}})"); await pg.wait_for_timeout(80); print(u,await J("location.hash+' '+($('h1')||$('h2')).textContent"));await J("closePop()")
        await J("location.hash='lich'"); await pg.wait_for_timeout(200); await J("$('#mat').open=true;A.openb({dataset:{b:'Leseverstehen'}});A.uok({dataset:{u:'lv1a'}});$('#mat').scrollIntoView()"); await shot('mat')
        await J("location.hash='fortschritt'"); await shot('fort')
        await pg.set_viewport_size({'width':1024,'height':768}); await J("location.hash='lich'"); await shot('Wlich',True)
        print('ERR',errs[:10]); await b.close()
asyncio.run(main())
