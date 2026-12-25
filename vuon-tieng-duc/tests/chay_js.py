import os; os.chdir(os.path.dirname(os.path.abspath(__file__))+'/..')
import asyncio,sys
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path=os.environ.get('CHROME','/usr/bin/google-chrome'),args=['--no-sandbox','--autoplay-policy=no-user-gesture-required']); c=await b.new_context(viewport={'width':390,'height':844}); pg=await c.new_page()
        pg.on('pageerror',lambda e:print('ERR',e,(e.stack or '')[:500])); pg.on('console',lambda m:print('CON',m.text) if m.type in('error','warning') else None)
        async def ff(r): await r.fulfill(path='tests/fonts.css',content_type='text/css')
        async def nf(r): await r.fulfill(path='node_modules/@fontsource'+r.request.url.split('/nm')[1])
        await pg.route('**/css2*',ff); await pg.route('**/nm/**',nf)
        await pg.goto('http://localhost:8123/index.html'); await pg.wait_for_timeout(700)
        for s in sys.argv[2:]:
            if s.startswith('w'): await pg.wait_for_timeout(int(s[1:])); continue
            r=await pg.evaluate(s); print('>',s[:70],'=>',str(r)[:1500])
        await pg.screenshot(path=sys.argv[1]); await b.close()
asyncio.run(main())
