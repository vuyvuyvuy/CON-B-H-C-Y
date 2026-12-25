import os; os.chdir(os.path.dirname(os.path.abspath(__file__))+'/..')
import asyncio
from playwright.async_api import async_playwright
E=[]; H={1:'lich',3:'ueben',5:'fortschritt'}
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path=os.environ.get('CHROME','/usr/bin/google-chrome'),args=['--no-sandbox'])
        for vp,touch in (((1200,800),False),((430,900),False),((390,844),True)):
            c=await b.new_context(viewport={'width':vp[0],'height':vp[1]},has_touch=touch); pg=await c.new_page(); pg.on('pageerror',lambda e:E.append(str(e)))
            await pg.route('**/css2*',lambda r:r.abort()); await pg.goto('http://localhost:8123/index.html'); await pg.wait_for_timeout(700)
            for i in (3,1,5):
                l=pg.locator('#tabs a').nth(i); await (l.tap() if touch else l.click()); await pg.wait_for_timeout(500); h=await pg.evaluate('location.hash.slice(1)'); h==H[i] or E.append((vp,i,h))
        print('ERR',E); await b.close()
asyncio.run(main())
