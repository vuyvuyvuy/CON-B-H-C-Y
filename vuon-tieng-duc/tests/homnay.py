# Trang Hôm nay: chọn phút, danh sách vừa giờ, học một chuỗi thẻ viết tới cuối thì tự tích, bài kế tự mời
import os; os.chdir(os.path.dirname(os.path.abspath(__file__))+'/..')
import asyncio
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path=os.environ.get('CHROME','/usr/bin/google-chrome'),args=['--no-sandbox','--autoplay-policy=no-user-gesture-required'])
        for W,H in((390,844),(1180,820)):
            c=await b.new_context(viewport={'width':W,'height':H}); g=await c.new_page(); er=[]; J=g.evaluate
            g.on('pageerror',lambda e:er.append(str(e)+(e.stack or '')[:400])); g.on('console',lambda m:er.append(m.text) if m.type=='error' else None)
            async def ff(r): await r.fulfill(path='tests/fonts.css',content_type='text/css')
            async def nf(r): await r.fulfill(path='node_modules/@fontsource'+r.request.url.split('/nm')[1])
            await g.route('**/css2*',ff); await g.route('**/nm/**',nf)
            async def shot(n,full=False):
                await g.wait_for_timeout(300); await g.screenshot(path=f'tests/img/n{W}_{n}.png',full_page=full)
                if await J("document.documentElement.scrollWidth>innerWidth"): er.append('tràn ngang '+n)
            await g.goto('http://localhost:8123/index.html'); await g.wait_for_timeout(1200); await shot('0')
            for m in(10,15,20,30,45,60,90,120):
                await J("$('[data-a=tmin]')||A.tchg()"); await g.click(f'[data-a=tmin][data-k="{m}"]'); await g.wait_for_timeout(60)
                l=await J("S.d.plan[dayKey()].tasks.map(t=>uBy[t.u].sk+t.m+' '+uBy[t.u].t)"); s=await J("S.d.plan[dayKey()].tasks.reduce((a,t)=>a+t.m,0)+revMin(S.d.cap[dayKey()].v)")
                if W==390: print(m,'phút →',s,l)
                if not l or s>m*1.25+3 or s<m*.6: er.append(f'giờ lệch {m} {s}')
            await J("A.tchg()"); await g.click('[data-a=tmin][data-k="30"]'); await shot('1',True)
            await J("(()=>{const k=dayKey(),id='s2.1a';put('plan',k,{tasks:[{u:id,m:9},{u:'w-1.1-0',m:10}]});render()})()")
            await g.click('[data-a=tstart]'); await g.wait_for_timeout(300); await shot('k0'); seen=set()
            for i in range(80):
                t=await J("KE&&KE.q[KE.i]?.t")
                if not t: break
                if t=='k':
                    await g.click('.flip'); 
                    if 'k' not in seen: await shot('k1')
                    await J(f"$$('.grades button')[{0 if i==1 else 2}].click()")
                elif t=='s':
                    n=0
                    while await J("KE.q[KE.i].at<KE.q[KE.i].p.length") and n<20:
                        n+=1
                        if n==2 and 's' not in seen: await shot('s1')
                        await J("(()=>{const c=KE.q[KE.i];$$('.kbank button').find(b=>c.p[b.dataset.i]===c.p[c.at]).click()})()")
                    if 's' not in seen: await shot('s2')
                    await J("$('[data-a=kenext]').click()")
                else:
                    await J("$$('.kmask').slice(0,2).forEach(x=>x.click())"); await shot('g',True); await J("$('[data-a=kenext]').click()")
                seen.add(t); await g.wait_for_timeout(30)
            await shot('end'); print(W,seen,'tích',await J("S.d.plan[dayKey()].tasks.map(t=>!!t.k)"),await J("S.d.prog"),await J("$('[data-a=tnext]')?.textContent"))
            await g.click('[data-a=tnext]'); await g.wait_for_timeout(500); print('bài kế',await J("[route(),!!F]")); await J("A.fquit()"); await g.wait_for_timeout(200); await shot('2',True)
            await J("location.hash='ueben'"); await shot('kho',True); await J("location.hash='kette'"); await shot('kette',True); await J("A.ktop({dataset:{k:'2.1'}})"); await shot('kt'); await J("location.hash='lich'"); await g.wait_for_timeout(700); await shot('lich',True); print(await J("$('#ver').innerText.slice(0,600)"))
            print('ERR',er)
        await b.close()
asyncio.run(main())
