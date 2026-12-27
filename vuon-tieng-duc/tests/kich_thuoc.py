import os; os.chdir(os.path.dirname(os.path.abspath(__file__))+'/..')
import asyncio,sys,functools
print=functools.partial(print,flush=True)
from playwright.async_api import async_playwright
W,H,P=int(sys.argv[1]),int(sys.argv[2]),sys.argv[3]
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path=os.environ.get('CHROME','/usr/bin/google-chrome'),args=['--no-sandbox','--autoplay-policy=no-user-gesture-required','--use-fake-device-for-media-stream','--use-fake-ui-for-media-stream'])
        c=await b.new_context(viewport={'width':W,'height':H},permissions=['microphone']); pg=await c.new_page(); errs=[]
        pg.on('pageerror',lambda e:errs.append(str(e)+' '+(e.stack or '')[:300])); pg.on('console',lambda m:errs.append(m.text+' '+str(m.location.get('url'))) if m.type=='error' else None)
        async def ff(r): await r.fulfill(path='tests/fonts.css',content_type='text/css')
        async def nf(r): await r.fulfill(path='node_modules/@fontsource'+r.request.url.split('/nm')[1])
        await pg.route('**/css2*',ff); await pg.route('**/nm/**',nf); J=pg.evaluate; X=lambda t: J('(()=>{'+t+'})()')
        async def shot(n,full=False,ms=350):
            await pg.wait_for_timeout(ms); await pg.screenshot(path=f'tests/img/{P}_{n}.png',full_page=full); o=await J("document.documentElement.scrollWidth-innerWidth")
            if o>0: print('OVERFLOW',n,o)
        async def nav(h): await J(f"location.hash='{h}'"); await pg.wait_for_timeout(300)
        await pg.goto('http://localhost:8123/index.html'); await pg.wait_for_timeout(900)
        await nav('lesen'); await shot('L0',True); await X("A.lopen({dataset:{k:'l3'}})"); await shot('L1',True)
        await pg.click('#lq0 .opt >> nth=0'); await pg.click('#lq0 [data-a=lpk]'); await shot('L2',False,900); await pg.click('.snt[data-p="0"][data-s="4"] w >> nth=2'); await pg.wait_for_timeout(300); print('ev',await J("JSON.stringify(R.ev)"))
        await X("lx().q.forEach((q,i)=>R.ans[i]=String(i%3===0?q[2]:0));drawL(lx());A.lcheck()"); await shot('L3',True); await pg.click('#lq2 [data-a=lev]'); await shot('L4',False,900); await pg.click('[data-a=lqb]'); await pg.wait_for_timeout(600)
        await X("A.lhear($('[data-a=lhear]'))"); await pg.wait_for_timeout(2500); print('hear',await J("[$$('.snt.on').length,SND.au.currentTime,SND.au.paused]")); await X("A.lhear($('[data-a=lhear]'));A.lback();A.lopen({dataset:{k:'l4'}})"); await shot('L5',True)
        await pg.click('.snt w >> nth=5'); await shot('L6'); await X("closePop();A.lback()")
        await nav('sprechen'); await shot('S0',True); await X("A.sopen({dataset:{k:'3'}});A.spick({dataset:{k:'3-1'}})"); await shot('S1',True); await X("A.shear($('[data-a=shear][data-k]'))"); await pg.wait_for_timeout(3000); await shot('S2'); print('shear',await J("[SND.au.currentTime,T.hear>0,$$('.sec p.on').length]")); await X("A.shear($('[data-a=shear][data-k]'))")
        await nav('schreiben'); await X("W2.tab='ideen';A.topen({dataset:{k:'2.1'}});A.tmode({dataset:{k:'mau'}})"); await X("A.tread($('[data-a=tread]'))"); await pg.wait_for_timeout(2500); await shot('T1'); await X("A.tread($('[data-a=tread]'))"); await X("A.tback();A.stab({dataset:{k:'rede'}})"); await shot('T2',True); await X("A.stab({dataset:{k:'umf'}})"); await shot('T3')
        await nav('woerter'); await shot('W0',True); await X("A.learn()"); await shot('W1'); await X("A.qnext();A.qnext();A.qnext();A.qnext();A.qnext();A.qnext()"); await shot('W2'); print('word',await J("[Q.q[Q.i].m,SND.has(Q.q[Q.i].w.de)]")); await X("Q=null")
        # thi nói rút gọn: ép giờ ngắn
        await nav('simp'); await X("A.mgem({dataset:{k:''}});SPRECHEN.forEach(a=>{a.p0=a.p;a.p=2;a.s0=a.s;a.s=4});A.mgo($('[data-k=kurz]'))"); await pg.wait_for_timeout(5600); print('prime',await J("[primed.r,primed.t,!$('#pop').hidden,M.ph]")); await shot('Mpop'); 
        if await J("!$('#pop').hidden"): await X("closePop();A.mgo($('[data-k=kurz]'))"); await pg.wait_for_timeout(900)
        await shot('M0',True)
        for i in range(90):
            if (await J("M.ph"))=='talk': break
            await pg.wait_for_timeout(500)
        await pg.wait_for_timeout(1200); await shot('M1',True); await X("$('#slive').value='Ich möchte zuerst die Grafik beschreiben und dann über die Gründe sprechen, weil das Thema wichtig ist.'")
        for i in range(260):
            if (await J("M.ph"))=='done': break
            if (await J("M.ph"))=='prep' and (await J("M.lab"))=='Đọc đề' and i%3==0: await X("hush()")
            await pg.wait_for_timeout(500)
        await shot('M2',True); print('sim',await J("[M.ph,M.r?.length,M.r?.map(r=>[r.n,r.used?.toFixed(1),!!r.blob,JSON.stringify(r.m)])]"))
        print('ERR',len(errs)); [print('  ',e[:400]) for e in errs[:12]]; await b.close()
asyncio.run(main())
