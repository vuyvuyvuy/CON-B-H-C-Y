import os; os.chdir(os.path.dirname(os.path.abspath(__file__))+'/..')
# shots.py PREFIX WxH route... : chụp nhanh vài trang
import asyncio,sys
from playwright.async_api import async_playwright
async def main():
    P=sys.argv[1]; W,H=map(int,sys.argv[2].split('x'))
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path=os.environ.get('CHROME','/usr/bin/google-chrome'),args=['--no-sandbox','--autoplay-policy=no-user-gesture-required']); c=await b.new_context(viewport={'width':W,'height':H}); pg=await c.new_page(); errs=[]
        pg.on('pageerror',lambda e:errs.append(str(e)+(e.stack or '')[:300]))
        async def ff(r): await r.fulfill(path='tests/fonts.css',content_type='text/css')
        async def nf(r): await r.fulfill(path='node_modules/@fontsource'+r.request.url.split('/nm')[1])
        await pg.route('**/css2*',ff); await pg.route('**/nm/**',nf); await pg.goto('http://localhost:8123/index.html'); await pg.wait_for_timeout(900)
        for i,r in enumerate(sys.argv[3:]):
            h,_,js=r.partition('!'); await pg.evaluate(f"location.hash='{h}'"); await pg.wait_for_timeout(300)
            if js: await pg.evaluate('(()=>{'+js+'})()')
            await pg.wait_for_timeout(450); await pg.screenshot(path=f'tests/img/{P}_{i}.png',full_page=h!='luot')
            o=await pg.evaluate("document.documentElement.scrollWidth-innerWidth"); o>0 and print('OVERFLOW',r,o)
        print('ERR',errs[:5]); await b.close()
asyncio.run(main())
