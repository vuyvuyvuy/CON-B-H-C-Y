# Một phiên từ mới: phim, chọn hình, nghe rồi chọn, thẻ Anki từng từ; rồi viết thêm
import os; os.chdir(os.path.dirname(os.path.abspath(__file__))+'/..')
import asyncio,sys
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path=os.environ.get('CHROME','/usr/bin/google-chrome'),args=['--no-sandbox','--autoplay-policy=no-user-gesture-required'])
        for W,H in((390,844),(1180,820)):
            c=await b.new_context(viewport={'width':W,'height':H}); g=await c.new_page(); er=[]
            g.on('pageerror',lambda e:er.append(str(e)+(e.stack or '')[:300])); g.on('console',lambda m:er.append(m.text) if m.type=='error' else None)
            async def ff(r): await r.fulfill(path='tests/fonts.css',content_type='text/css')
            async def nf(r): await r.fulfill(path='node_modules/@fontsource'+r.request.url.split('/nm')[1])
            await g.route('**/css2*',ff); await g.route('**/nm/**',nf); J=g.evaluate
            async def shot(n):
                await g.wait_for_timeout(350); await g.screenshot(path=f'tests/img/f{W}_{n}.png')
                if await J("document.documentElement.scrollWidth>innerWidth"): er.append('tràn ngang '+n)
            await g.goto('http://localhost:8123/index.html#woerter'); await g.wait_for_timeout(1200)
            await g.click('[data-a=learn]'); await g.wait_for_timeout(5000); seen=await J("[F.all,F.k,$('#fcap').textContent]"); await shot('phim')
            # nghe thật: chữ tô phải chạy
            on=set()
            for _ in range(40): on.add(await J("[...document.querySelectorAll('#fcap .on')].map(x=>x.textContent).join()")); await g.wait_for_timeout(120)
            if len(on)<3: er.append('chữ không chạy '+str(on))
            await J("A.fpause($('#fpp'))"); k=await J("F.k"); await g.wait_for_timeout(1500)
            if not await J("SND.au.paused"): er.append('tạm dừng mà vẫn kêu')
            await J("A.fpause($('#fpp'))"); await J("void A.fskip()"); await g.wait_for_timeout(700)
            steps=[]
            for i in range(90):
                m=await J("Q&&Q.q[Q.i]?Q.q[Q.i].m:null")
                if m is None: break
                if not steps or steps[-1]!=m: steps.append(m); await shot('b'+str(m))
                if m<3: await J("(()=>{const c=Q.q[Q.i];const i=c.o.findIndex(x=>Q.i%7===3?x!==c.w:x===c.w);$$('.pics button')[i].click()})()"); await g.wait_for_timeout(60); await J("A.qnext()")
                elif m==5:
                    await g.click('.flip'); await g.wait_for_timeout(60)
                    if i%5==0: await shot('the')
                    await J(f"$$('.grades button')[{0 if i==20 else 2}].click()")
                await g.wait_for_timeout(40)
            await shot('xong'); st=await J("(()=>{const o={};eachRec((k,r)=>{if(k[0]==='w'){const n=r.s+'/'+r.iv;o[n]=(o[n]||0)+1}});return o})()")
            await J("A.wplus()"); await shot('them'); await J("A.qquit()"); print(W,seen,steps,st,'ERR',er)
        await b.close()
asyncio.run(main())
