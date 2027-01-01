# Một phiên từ mới: phim chiếu tới hết, tự chạm, kéo, chọn bằng cảm ứng thật; rồi chọn hình, nghe rồi chọn, thẻ Anki từng từ, viết thêm
# phim.py [bài …]: chỉ chiếu phim của các bài này, ví dụ 1.1-0 4.1-5
import os; os.chdir(os.path.dirname(os.path.abspath(__file__))+'/..')
import asyncio,sys
from playwright.async_api import async_playwright
ASK="""()=>{const q=F?.st.q,B=document.querySelector('#kask .khint');if(!q||!B)return null;const r=F.st.host.getBoundingClientRect(),P=o=>{if(!o)return;const m=o.mid(),s=F.st.scr(m[0],m[1]);return[s[0]+r.left,s[1]+r.top]};
 return{v:q.v,n:q.n,wo:q.wo,hint:B.innerText,a:P(F.st.map[q.r]),b:P(F.st.map[q.to]),l:[...B.querySelectorAll('.kpick button')].map(b=>{const r=b.getBoundingClientRect();return[r.x+r.width/2,r.y+r.height/2]}),foot:document.querySelector('.kfoot').getBoundingClientRect().top}}"""
async def film(g,d,er,shot=None,end=90):
    """chiếu tới hết phim, trả lời mọi chỗ mời; trả về danh sách (câu, loại, lời mời)"""
    J=g.evaluate; log=[]; old=None
    T=lambda ty,x,y:d.send('Input.dispatchTouchEvent',{'type':ty,'touchPoints':[] if ty=='touchEnd' else [{'x':x,'y':y}]})
    for _ in range(int(end*16)):
        if not await J("!!F"): break
        q=await J(ASK)
        if not q or (q['hint'],await J("F.k"))==old: await g.wait_for_timeout(60); continue
        await g.wait_for_timeout(650 if q['v']!='pick' else 250); q=await J(ASK) or q; k=await J("F?.k"); old=(q['hint'],k)
        if shot and len(log)<8: await shot(f'hoi{len(log)}{q["v"]}')
        if q['a'] and q['a'][1]>q['foot']: er.append(f'vật nằm sau khung chữ, câu {k}: {q["hint"]}')
        if q['v']=='pick':
            if len(log)%3==2 and len(q['l'])>1: await g.touchscreen.tap(*q['l'][(q['n']+1)%len(q['l'])]); await g.wait_for_timeout(200)
            await g.touchscreen.tap(*q['l'][max(0,q['n'])])
        elif q['v']=='tap':
            for _ in range(q['n'] or 1): await g.touchscreen.tap(*q['a']); await g.wait_for_timeout(150)
        else:
            a,b=q['a'],q['b']; await T('touchStart',*a)
            for i in range(1,13): await T('touchMove',a[0]+(b[0]-a[0])*i/12,a[1]+(b[1]-a[1])*i/12); await g.wait_for_timeout(24)
            await T('touchEnd',0,0)
        for i in range(36):
            await g.wait_for_timeout(50)
            if not await J("!!F?.st.q"): break
        else: er.append(f'chạm không ăn, câu {k}: {q["hint"]}')
        log.append((k,q['v']+('?' if q['wo'] else ''),q['hint']))
    else: er.append('phim không chạy tới hết'); await J("A.fquit()")
    return log
async def open_(b,W,H,er,**kw):
    c=await b.new_context(viewport={'width':W,'height':H},has_touch=True,**kw); g=await c.new_page(); d=await c.new_cdp_session(g)
    g.on('pageerror',lambda e:er.append(str(e)+(e.stack or '')[:300])); g.on('console',lambda m:er.append(m.text[:200]) if m.type in('error','warning') and 'ERR_' not in m.text else None)
    async def ff(r): await r.fulfill(path='tests/fonts.css',content_type='text/css')
    async def nf(r): await r.fulfill(path='node_modules/@fontsource'+r.request.url.split('/nm')[1])
    await g.route('**/css2*',ff); await g.route('**/nm/**',nf); return c,g,d
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path=os.environ.get('CHROME','/usr/bin/google-chrome'),args=['--no-sandbox','--autoplay-policy=no-user-gesture-required'])
        for key in sys.argv[1:]:
            er=[]; c,g,d=await open_(b,390,844,er); await g.goto('http://localhost:8123/index.html#woerter'); await g.wait_for_timeout(900); s,r=key.split('-')
            await g.evaluate("([s,r])=>startWords(WORDS.filter(w=>w.s===s).slice(r*8,r*8+8))",[s,int(r)]); print(key,await film(g,d,er),'ERR',er); await c.close()
        if sys.argv[1:]: return await b.close()
        for W,H in((390,844),(1180,820)):
            er=[]; c,g,d=await open_(b,W,H,er); J=g.evaluate
            async def shot(n):
                await g.wait_for_timeout(200); await g.screenshot(path=f'tests/img/f{W}_{n}.png')
                if await J("document.documentElement.scrollWidth>innerWidth"): er.append('tràn ngang '+n)
            await g.goto('http://localhost:8123/index.html#woerter'); await g.wait_for_timeout(1200)
            await g.tap('[data-a=learn]'); await g.wait_for_timeout(3600); await shot('phim')
            # chữ tô phải chạy theo tiếng, tạm dừng thì im, chạm nhân vật thì hiện tên
            on=set()
            for _ in range(40): on.add(await J("[...document.querySelectorAll('#fcap .on')].map(x=>x.textContent).join()")); await g.wait_for_timeout(100)
            if len(on)<3: er.append('chữ không chạy '+str(on))
            await J("A.fpause()"); await g.wait_for_timeout(1200)
            if not await J("SND.au.paused"): er.append('tạm dừng mà vẫn kêu')
            await J("A.fpause()"); print(W,await film(g,d,er,shot)); await g.wait_for_timeout(500)
            steps=[]
            for i in range(90):
                m=await J("Q&&Q.q[Q.i]?Q.q[Q.i].m:null")
                if m is None: break
                if not steps or steps[-1]!=m: steps.append(m); await g.wait_for_timeout(500); await shot('b'+str(m))
                if m<3:
                    if await J("[...document.querySelectorAll('.pics .pic')].filter(e=>!e.classList.contains('in')).length") and i%5==0: await g.wait_for_timeout(400)
                    await J("(()=>{const c=Q.q[Q.i];const i=c.o.findIndex(x=>Q.i%7===3?x!==c.w:x===c.w);$$('.pics button')[i].click()})()"); await g.wait_for_timeout(60); await J("A.qnext()")
                elif m==5:
                    await g.tap('.flip'); await g.wait_for_timeout(60)
                    if i%5==0: await g.wait_for_timeout(1800); await shot('the')
                    await J(f"$$('.grades button')[{0 if i==20 else 2}].click()")
                await g.wait_for_timeout(40)
            await g.wait_for_timeout(500); await shot('xong'); st=await J("(()=>{const o={};eachRec((k,r)=>{if(k[0]==='w'){const n=r.s+'/'+r.iv;o[n]=(o[n]||0)+1}});return o})()")
            await J("A.wplus()"); await shot('them'); await J("A.qquit()"); await J("A.plant({dataset:{id:allWords()[3].id}})"); await g.wait_for_timeout(2500); await shot('tu'); await J("closePop()"); await g.wait_for_timeout(200)
            if await J("!SND.au.paused"): er.append('đóng ô từ mà vẫn đọc')
            print(W,steps,st,'ERR',er); await c.close()
        await b.close()
if __name__=='__main__': asyncio.run(main())
