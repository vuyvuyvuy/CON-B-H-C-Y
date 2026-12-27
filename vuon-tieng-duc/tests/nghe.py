# Uni sicher 2: đủ 21 bài, bài nào cũng mở được mọi bước, phát được, mốc giờ khớp độ dài file, chọn file gốc thì giữ trên máy
import os; os.chdir(os.path.dirname(os.path.abspath(__file__))+'/..')
import asyncio,subprocess
from playwright.async_api import async_playwright
async def main():
    subprocess.run(['ffmpeg','-y','-v','error','-f','lavfi','-i','sine=f=440:d=4','/tmp/goc.mp3'],check=True)
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path=os.environ.get('CHROME','/usr/bin/google-chrome'),args=['--no-sandbox','--autoplay-policy=no-user-gesture-required'])
        for W,H in((390,844),(1180,820)):
            c=await b.new_context(viewport={'width':W,'height':H}); g=await c.new_page(); er=[]; J=g.evaluate
            g.on('pageerror',lambda e:er.append(str(e)+(e.stack or '')[:300])); g.on('console',lambda m:er.append(m.text) if m.type=='error' else None)
            async def ff(r): await r.fulfill(path='tests/fonts.css',content_type='text/css')
            async def nf(r): await r.fulfill(path='node_modules/@fontsource'+r.request.url.split('/nm')[1])
            await g.route('**/css2*',ff); await g.route('**/nm/**',nf)
            async def shot(n,full=True):
                await g.wait_for_timeout(250)
                if n: await g.screenshot(path=f'tests/img/u{W}_{n}.png',full_page=full)
                if await J("document.documentElement.scrollWidth>innerWidth"): er.append('tràn ngang '+str(n))
            await g.goto('http://localhost:8123/index.html#hoeren'); await g.wait_for_timeout(900); await J("A.htab({dataset:{k:'uni'}})"); await shot('uni')
            print('bài',await J("UNI.u.length"),'file nghe',await J("Object.keys(UNI.t).length"),'giọng máy',await J("Object.values(UNI.t).filter(t=>t.m).length"),'câu hỏi',await J("Object.values(UNI.t).reduce((a,t)=>a+(t.i||[]).length,0)"),'thẻ',await J("$$('.stone').length"))
            bad=await J("""(()=>{const o=[],all=new Set(UNI.u.flatMap(u=>u.tr));for(const k in UNI.t){const t=UNI.t[k];if(!all.has(k))o.push(k+' không nằm trong bài nào');t.s.forEach((s,i)=>{if(!(s[1]>0)||(i&&s[0]<t.s[i-1][0]))o.push(k+' mốc giờ câu '+i)});if(t.k==='T'&&(!t.g?.length||!t.i?.length))o.push(k+' thiếu câu hỏi');if(t.k==='D'&&!t.slow)o.push(k+' thiếu bản chậm');(t.i||[]).forEach(i=>i.e.forEach(e=>{if(!t.s[e])o.push(k+' câu chứng minh')}))}for(const u of UNI.u)for(const k of u.tr)if(!UNI.t[k])o.push('thiếu track '+k);return o})()""")
            if bad: er+=bad
            for n in range(1,22):
                await J(f"A.uopen({{dataset:{{n:{n}}}}})")
                for k in await J(f"UNI.u[{n-1}].tr"):
                    await J(f"A.utr({{dataset:{{k:'{k}'}}}})")
                    for st in range(await J("NST[nT().k].length")): await J(f"A.ust({{dataset:{{k:{st}}}}})"); await shot(f'{n}_{k}_{st}' if (n,st) in((2,0),(2,1),(9,4),(9,1),(13,4)) else None)
                    if W==390:
                        d=await J("SND.load(nF()).then(u=>new Promise(r=>{const a=new Audio(u);a.onloadedmetadata=()=>r(a.duration);a.onerror=()=>r(0)}))"); e=await J("(nT().slow?nT().slow[1]:(nT().s.at(-1)[0]+nT().s.at(-1)[1]))/100")
                        if not d or d+.3<e: er.append(f'track {k}: file dài {d:.1f}, mốc cuối {e:.1f}')
            await J("A.uopen({dataset:{n:9}});A.ust({dataset:{k:4}})"); await g.click('.pp'); await g.wait_for_timeout(2500); print('phát',await J("[SND.au.currentTime>1,$('.pp').textContent,$$('#script .on').length]")); await J("hush()")
            await J("A.uopen({dataset:{n:3}})"); await g.wait_for_timeout(300); await J("$('details.paper').open=true"); await g.set_input_files('#bfile','/tmp/goc.mp3'); await g.wait_for_timeout(500); await shot('goc'); await J("A.uback();A.uopen({dataset:{n:3}})"); await g.wait_for_timeout(500); print('file gốc',await J("[$('#bname').textContent,$('#bau').src.slice(0,5)]"))
            await J("A.uopen({dataset:{n:5}})"); await g.wait_for_timeout(300); print('bài khác không dính file',await J("$('#bau').getAttribute('src')"))
            print('lịch',await J("['q05','q32','k34','q03','q67'].map(i=>{const u=uBy[i];return[u.t,u.m,u.tier]})")); await J("A.unit({dataset:{u:'q67'}})"); await g.wait_for_timeout(300); print(await J("$('h1').textContent"),await J("[30,60,90].map(m=>{const s=simulate(()=>m,{lock:false});return[m,s.end[1],s.end[2],Math.round(100*s.done[1]/s.sum[1])].join(' ')})"))
            print('ERR',er)
        await b.close()
asyncio.run(main())
