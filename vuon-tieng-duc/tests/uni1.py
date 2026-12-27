# Bài đọc Uni sicher 1, ghép mẩu tin, Ngữ pháp, trang Từ vựng theo bài 8 từ, Kho bài: mở hết, làm hết, chấm đúng, không tràn ngang
import os; os.chdir(os.path.dirname(os.path.abspath(__file__))+'/..')
import asyncio
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path=os.environ.get('CHROME','/usr/bin/google-chrome'),args=['--no-sandbox','--autoplay-policy=no-user-gesture-required'])
        for W,H in((390,844),(820,1180),(1180,820)):
            c=await b.new_context(viewport={'width':W,'height':H}); g=await c.new_page(); er=[]; J=g.evaluate
            g.on('pageerror',lambda e:er.append(str(e)+(e.stack or '')[:300]))
            async def ff(r): await r.fulfill(path='tests/fonts.css',content_type='text/css')
            async def nf(r): await r.fulfill(path='node_modules/@fontsource'+r.request.url.split('/nm')[1])
            await g.route('**/css2*',ff); await g.route('**/nm/**',nf)
            async def ok(n):
                await g.wait_for_timeout(60)
                if await J("document.documentElement.scrollWidth>innerWidth"): er.append('tràn ngang '+n)
            await g.goto('http://localhost:8123/index.html'); await g.wait_for_timeout(900)
            er+=await J("""(()=>{const o=[];for(const x of LESEN1){if(!x.p.length||x.q.length<8)o.push(x.id+' thiếu câu');x.ic.forEach(i=>ICONS[i]||o.push(x.id+' icon '+i));x.q.forEach((q,i)=>{const c=qc(q);if(!c.o.some(y=>y[0]===c.k))o.push(x.id+' đáp án câu '+(i+1));if(c.e&&!splitS(x.p[c.e[0]])[c.e[1]])o.push(x.id+' câu chứng minh '+(i+1));if(c.j&&c.k!=='x'&&!c.e)o.push(x.id+' thiếu chứng minh '+(i+1))})}
              for(const u of UMBAU){if(u.k.length!==8)o.push('mẫu '+u.n);u.k.forEach((c,i)=>{if(!SND.has(c[2]))o.push('thiếu giọng g:'+u.n+'-'+i);if(!card(ubId(u.n,i)))o.push('thẻ g:'+u.n+'-'+i)})}
              const ids=UNITS.map(u=>u.id);if(new Set(ids).size!==ids.length)o.push('trùng id trong lịch');return o})()""")
            for r in('ueben','lesen','woerter','umbau','karten','lich','garten','fortschritt'): await J(f"location.hash='{r}'"); await g.wait_for_timeout(250); await ok(r)
            await J("location.hash='lesen'"); await g.wait_for_timeout(200)
            for x in await J("LESEN1.map(x=>x.id)"):
                await J(f"A.lopen({{dataset:{{k:'{x}'}}}})"); await ok(x)
                n=await J("lx().q.length")
                for i in range(n): await g.click(f'#lq{i} [data-a=lans][data-k="{await J(f"qc(lx().q[{i}]).k")}"]')
                await g.click('[data-a=lcheck]'); await ok(x+' chấm')
                if await J("R.ok")!=n: er.append(f'{x}: chấm {await J("R.ok")} trên {n}')
                if not await J(f"S.d.prog?.['l{x}']?.ok"): er.append(x+' không tích vào lịch')
            print(W,'đọc xong',await J("LESEN1.length"),'ước lượng',await J("lEst()"),'chênh',await J("JSON.stringify(gap())"))
            await J("closePop();location.hash='umbau'"); await g.wait_for_timeout(200)
            for n in await J("UMBAU.map(u=>u.n)"):
                await J(f"closePop();ubStart({n})"); await ok(f'mẫu {n}'); await g.click('[data-a=ubnext]')
                for i in range(8):
                    await g.click('.btn[data-a=ubflip]'); await ok(f'mẫu {n} thẻ {i}'); await g.click('.grades [data-g="2"]')
                for i in range(3):
                    while await J("!!$('[data-a=ubpick]')"): await J("$$('[data-a=ubpick]').find(b=>+b.dataset.i===UB.q[UB.i].at).click()")
                    await ok(f'mẫu {n} ghép {i}'); await g.click('[data-a=ubnext]')
                if not await J(f"ubDone({n})"): er.append(f'mẫu {n} không tích vào lịch')
            print(W,'thẻ ngữ pháp',await J("learned('g').length"))
            await J("closePop();location.hash='woerter'"); await g.wait_for_timeout(200)
            await g.click('[data-a=wles][data-k="2"]'); await ok('bài 3'); await g.click('[data-a=wlgo][data-k="2"]'); await ok('học bài 3')
            print(W,'học bài 3:',await J("!!Q"),'ERR',er[:8]); await c.close()
        await b.close()
asyncio.run(main())
