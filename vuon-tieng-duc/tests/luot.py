# Lướt: vuốt thật bằng cảm ứng qua nhiều thẻ, trả lời lúc đúng lúc sai. Từ mới, thẻ đến hạn và số phút phải tự tính vào Hôm nay.
import os; os.chdir(os.path.dirname(os.path.abspath(__file__))+'/..')
import asyncio,sys
from playwright.async_api import async_playwright
# đồng hồ chạy nhanh gấp 6 để khỏi chờ giọng đọc
FAST="(()=>{const t0=Date.now(),D=Date.now.bind(Date),T=window.setTimeout.bind(window),K=6;Date.now=()=>t0+(D()-t0)*K;window.setTimeout=(f,ms,...a)=>T(f,(ms||0)/K,...a)})()"
async def main():
    N=int(sys.argv[1]) if len(sys.argv)>1 else 46
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path=os.environ.get('CHROME','/usr/bin/google-chrome'),args=['--no-sandbox','--autoplay-policy=no-user-gesture-required'])
        for W,H,rm in((390,844,0),(820,1180,0),(390,700,1)):
            c=await b.new_context(viewport={'width':W,'height':H},has_touch=True,reduced_motion='reduce' if rm else 'no-preference'); g=await c.new_page(); er=[]; J=g.evaluate; await c.add_init_script(FAST); d=await c.new_cdp_session(g)
            g.on('pageerror',lambda e:er.append(str(e)+(e.stack or '')[:400])); g.on('console',lambda m:er.append(m.text[:200]) if m.type in('error','warning') and 'ERR_' not in m.text else None)
            async def ff(r): await r.fulfill(path='tests/fonts.css',content_type='text/css')
            async def nf(r): await r.fulfill(path='node_modules/@fontsource'+r.request.url.split('/nm')[1])
            await g.route('**/css2*',ff); await g.route('**/nm/**',nf)
            await g.goto('http://localhost:8123/index.html'); await g.wait_for_timeout(1000)
            # bài hôm nay: 8 từ mới và một mẫu ngữ pháp; 6 thẻ đang đến hạn
            await J("(()=>{const k=dayKey();put('cap',k,{v:30});put('plan',k,{tasks:[{u:'w-1.1-0',m:10},{u:'um2',m:9}]});for(const w of allWords().filter(w=>w.s==='1.2').slice(0,4))setRec(w.id,{s:3,iv:1,e:2.5,d:now()-9e5,n:1,l:0});for(const i of['n:3','d:5'])setRec(i,{s:4,iv:1,e:2.5,d:now()-8e5,n:1,l:0});put('set','lauto',{v:0});render()})()")
            await g.wait_for_timeout(200); await g.screenshot(path=f'tests/img/l{W}_0.png')
            await g.tap('.tb.reel'); await g.wait_for_timeout(500); kinds={}; stuck=0; at=0; dom=0; n=N if not rm else 14
            T=lambda ty,x,y:d.send('Input.dispatchTouchEvent',{'type':ty,'touchPoints':[] if ty=='touchEnd' else [{'x':x,'y':y}]})
            for i in range(n):
                k=await J("L.l[L.at].k"); kinds[k]=kinds.get(k,0)+1; done=0
                for t in range(90):
                    s=await J("""()=>{const c=L.l[L.at],b=[...document.querySelectorAll(`.rl[data-i="${L.at}"] .ro button`)].filter(x=>!x.className);return{dn:!!c.dn,b:b.map(x=>{const r=x.getBoundingClientRect();return[r.x+r.width/2,r.y+r.height/2]}),tab:document.querySelector('#tabs').getBoundingClientRect().top}}""")
                    if s['b'] and k=='x': break
                    if s['b'] and not (s['dn']):
                        o=s['b'][(i*7+t)%len(s['b'])]
                        if o[1]>s['tab']: er.append(f'nút nằm dưới thanh tab {k}')
                        await g.touchscreen.tap(*o); await g.wait_for_timeout(140); continue
                    if s['dn']: done=1; break
                    await g.wait_for_timeout(70)
                if not done and k!='x': stuck+=1; er.append(f'thẻ {i} loại {k} không xong')
                if i<14: await g.screenshot(path=f'tests/img/l{W}_{rm}{i:02d}{k}.png')
                dom=max(dom,await J("document.querySelectorAll('.feed *').length")); live=await J("document.querySelectorAll('.feed .bfg').length")
                if live>3: er.append(f'{live} sân khấu mở cùng lúc')
                # vuốt lên một cái
                y=H*.74; await T('touchStart',W/2,y)
                for q in range(1,7): await T('touchMove',W/2,y-q*H*.1); await g.wait_for_timeout(10)
                await T('touchEnd',0,0)
                for q in range(40):
                    await g.wait_for_timeout(50); a=await J("[L.at,Math.round($('#feed').scrollTop/$('#feed').clientHeight*100)/100]")
                    if a[0]!=at and a[1]==round(a[1]): break
                base=await J("L.l.length")
                if a[0]==at: er.append(f'vuốt không sang thẻ kế ở {i}')
                at=a[0]
            st=await J("(()=>{const k=dayKey(),w=allWords().filter(w=>w.s==='1.1').slice(0,8);return{tu:w.filter(w=>rec(w.id)?.s).length,viec:S.d.plan[k].tasks.map(t=>t.u+(t.k?' xong':'')),con:dueCount(),on:!!S.d.revd?.[k]?.v,um:UMBAU.find(u=>u.n===2).k.filter((x,i)=>rec(ubId(2,i))).length}})()")
            if not rm:
                if st['tu']<8 or 'xong' not in st['viec'][0]: er.append('từ mới của hôm nay chưa được tích '+str(st))
                if not st['on']: er.append('thẻ đến hạn chưa được tính '+str(st))
            await J("(()=>{log('w',4);log('lu',4)})()"); await J("go('garten')"); await g.wait_for_timeout(400); await g.screenshot(path=f'tests/img/l{W}_{rm}z.png')
            if await J("document.querySelectorAll('.bfg').length"): er.append('sân khấu còn sót sau khi rời Lướt')
            if 'Đã lướt' not in await J("$('#view').innerText"): er.append('Hôm nay chưa ghi phút lướt')
            print(W,H,'giảm chuyển động' if rm else '',kinds,st,'phần tử nhiều nhất',dom,'ERR',er); await c.close()
        await b.close()
asyncio.run(main())
