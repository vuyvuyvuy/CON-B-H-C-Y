import os; os.chdir(os.path.dirname(os.path.abspath(__file__))+'/..')
import asyncio,sys,functools
print=functools.partial(print,flush=True)
from playwright.async_api import async_playwright
SEC=sys.argv[4] if len(sys.argv)>4 else 'abcd'
W,H=(int(sys.argv[1]),int(sys.argv[2])) if len(sys.argv)>2 else (390,844); P=sys.argv[3] if len(sys.argv)>3 else 'p'
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path=os.environ.get('CHROME','/usr/bin/google-chrome'),args=['--no-sandbox','--autoplay-policy=no-user-gesture-required'])
        c=await b.new_context(viewport={'width':W,'height':H},has_touch=True); pg=await c.new_page(); errs=[]
        pg.on('pageerror',lambda e:errs.append(str(e)+' '+(e.stack or '')[:300])); pg.on('console',lambda m:errs.append(m.text+' '+str(m.location.get('url'))) if m.type=='error' else None)
        async def ff(r): await r.fulfill(path='tests/fonts.css',content_type='text/css')
        async def nf(r): await r.fulfill(path='node_modules/@fontsource'+r.request.url.split('/nm')[1])
        await pg.route('**/css2*',ff); await pg.route('**/nm/**',nf)
        J=pg.evaluate
        X=lambda t: J('(()=>{'+t+'})()')
        async def shot(n,full=False,ms=350):
            await pg.wait_for_timeout(ms); await pg.screenshot(path=f'tests/img/{P}_{n}.png',full_page=full)
            o=await J("document.documentElement.scrollWidth-innerWidth"); 
            if o>0: print('OVERFLOW',n,o)
        async def nav(h): await J(f"location.hash='{h}'"); await pg.wait_for_timeout(250)
        await pg.goto('http://localhost:8123/index.html'); await pg.wait_for_timeout(900)
        # dữ liệu giả để màn hình có nội dung
        await J("""(()=>{const w=WORDS.slice(0,40);w.forEach((x,i)=>setRec(x.id,{s:1+i%4,iv:i%5,e:2.5,n:3,l:i%3,d:Date.now()+(i%2?-1:1)*864e5*(i%4)}));
         [[21,30,'l'],[23,30,'l'],[26,30,'l']].forEach(([n,m,k],i)=>put('hist','a'+i+k,{k,n,mx:m,v:Math.round(100*n/m),tdn:tdnL(n)}));[[16,'h'],[18,'h']].forEach(([n,k],i)=>put('hist','b'+i+k,{k,n,mx:25,v:4*n,tdn:tdnH(n)}));put('hist','c1s',{k:'s',v:'4',w:380});put('hist','c1p',{k:'p',v:'4',sim:1});
         [1,2,3].forEach(p=>{put('part','l'+p,{k:'l',p,n:9-p,mx:10});put('part','h'+p,{k:'h',p,n:6,mx:[8,10,7][p-1]})});put('why','h',{nghe:5,ghi:3});put('why','l',{sot:4});put('why','trap',{S:4,U:2});addErr({f:'wegen dem Wetter',r:'wegen des Wetters',w:'wegen + Genitiv',k:'Viết',c:'Kasus'});addErr({f:'weil ich bin müde',r:'weil ich müde bin',w:'động từ cuối câu',k:'Viết',c:'Stellung'})})()""")
        if 'a' in SEC:
            await nav('garten'); await shot('home',True)
            await nav('ueben'); await shot('ueben',True)
            await nav('hoeren'); await shot('h1',True); await X("A.htab({dataset:{k:'uni'}})"); await shot('h2',True); await X("A.htab({dataset:{k:'kurz'}})"); await shot('h3',True)
            await X("A.uopen({dataset:{n:'1'}})"); await shot('u_kw'); await X("A.ust({dataset:{k:'1'}})"); await shot('u_q',True)
            await X("A.pp($('.pp'))"); await pg.wait_for_timeout(2500); print('uni play',await J("[SND.au.currentTime,SND.au.paused,SND.au.duration,$('.pp').textContent,$('#pt').textContent]")); await X("hush()"); await shot('u_play')
            await J("N.q['u02'].a={1:'Zölle und Transport',7:'r',8:'30 Prozent'};render()"); await X("A.uqc($('[data-a=uqc]'))"); await pg.wait_for_timeout(500); await shot('u_done',True)
            await X("A.qev($('[data-a=qev]'))"); await pg.wait_for_timeout(1200); print('ev',await J("[SND.au.currentTime,SND.au.paused]")); await X("hush()")
            await X("A.ust({dataset:{k:'2'}})"); await shot('u_dik'); await X("A.uline()"); await pg.wait_for_timeout(700); await X("$('#hin').value='Jetzt rückt eine weitere Barriere ins Bild die Sprache';A.udiff()"); await shot('u_dik2',True); await X("hush();A.ust({dataset:{k:'4'}})"); await X("A.useg($$('#script .line')[3])"); await pg.wait_for_timeout(1500); await shot('u_text'); await X("hush();A.uback();A.uopen({dataset:{n:3}})"); await shot('u_d',True); await X("A.uback()")
        if 'b' in SEC:
            await nav('hoeren'); await X("A.efull({dataset:{n:'1'}})"); await shot('e_intro'); await X("A.erun($('[data-a=erun]'))"); await pg.wait_for_timeout(2500); await shot('e_run0'); 
            for i in range(12):
                if (await J("E.lab"))=='Đọc câu hỏi': break
                await X("hush()") if i>8 else await pg.wait_for_timeout(1000)
            await shot('e_read',True); await J("$$('.qa')[0].value='Bescheinigung fehlte';$$('.qa')[0].dispatchEvent(new Event('input',{bubbles:true}));A.eskip()"); 
            for i in range(16):
                if 'Đang phát' in (await J("E.lab")): break
                await pg.wait_for_timeout(1000)
            await pg.wait_for_timeout(1500); print('exam',await J("[E.lab,$('#eclk').textContent,SND.au.currentTime,E.q.a]")); await shot('e_play')
            await X("SND.au.currentTime=HVS[0].p[0].d-1"); await pg.wait_for_timeout(3500); print('nach HT1',await J("[E.lab,E.pi]"))
            await X("E.q.a={1:'Bescheinigung fehlte',9:'f',10:'r',19:'x'};A.esub()"); await pg.wait_for_timeout(700); await shot('e_done',True); await X("A.equit()")
        if 'c' in SEC:
            await nav('phieu'); await shot('ph',True); await X("A.popen({dataset:{k:'lv',n:'1'}})"); await shot('ph1'); await X("[...KEYS.lv[1]].forEach((c,i)=>{const s=S.d.sheet?.lv1?.a||{};pSave({a:{...s,[i]:i%4?c:'B'}})});A.ptgo()"); await shot('ph2',True); await X("A.pcheck()"); await shot('ph3',True); print('hist',await J("Object.keys(S.d.hist).length+' '+JSON.stringify(S.d.prog)")); await X("A.pback();A.popen({dataset:{k:'mph',n:'1'}})"); await shot('ph4'); await X("A.pback()")
            await nav('simp'); await shot('sim0'); await nav('luat'); await shot('luat',True)
            await nav('band'); await shot('band',True)
            for k in ['falle','satz','fehl','verb','nvv','zahl']:
                await X(f"A.dgo({{dataset:{{k:'{k}'}}}})"); await shot('d_'+k)
                await X({'falle':"$('[data-a=dfa]').click()",'satz':"const c=DR.l[0];c.ch.forEach((x,i)=>A.dsp({dataset:{g:i}}))",'fehl':"$('[data-x]').click();$('#dfi').value='xx';A.dfc()",'verb':"$('[data-a=dve]').click()",'nvv':"$('[data-a=dnv]').click()",'zahl':"$('#dz').value='12 13';A.dzc()"}[k]); await shot('d_'+k+'2',True); await X("A.dquit()")
            await X("A.dgo({dataset:{k:'idee'}})"); await shot('idee1'); await X("A.dspin($('[data-a=dspin]'))"); await pg.wait_for_timeout(1700); await shot('idee2',True); await X("A.dquit();A.dgo({dataset:{k:'reflex'}})"); await shot('ref1'); await X("A.refs()"); await shot('ref2',False,700); await X("A.dquit()")
            await X("A.dgo({dataset:{k:'mix'}})"); await shot('mix'); await X("DR.i=7;DR.ok=5;drawDR()"); await shot('mix2'); await X("A.dquit()")
        if 'd' in SEC:
            await nav('luot'); 
            for i in range(8):
                await shot(f'l{i}',False,700); await J("$('#feed').scrollBy(0,innerHeight)")
            print('feed',await J("[L.l.length,L.at]"))
            await X("A.lopen2({dataset:{i:0}});$$('.fc')[0].scrollIntoView()"); await shot('lo'); 
            await nav('fortschritt'); await shot('fort',True); await nav('lich'); await shot('lich',True)
            await X("A.wkset($$('.wk')[2])"); await shot('wk'); await X("$('#wkr').value=30;A.wkok($('[data-a=wkok]'))")
            print(await J("(()=>{const t=performance.now();const r=[30,45,60,75,90,105].map(m=>{const s=simulate(()=>m,{lock:false});return [m,s.end[1],s.end[2],Math.round(100*s.done[1]/s.sum[1])].join(' ')});const s=simulate(()=>60);return {r,sum:s.sum,need:needMin(),wk:weakest(),gap:gap(),ms:performance.now()-t,n:UNITS.length,dup:UNITS.length-new Set(UNITS.map(u=>u.id)).size,def:(x=>[x.end[1],x.end[2],x.done,x.sum])(simulate(d=>want(d),{lock:false}))}})()"))
            for u in [x for x in await J("(()=>{const s={};return UNITS.filter(u=>{const k=u.sk+u.id.replace(/[0-9.]+/g,'#');return s[k]?0:s[k]=1}).map(u=>u.id)})()")]:
                await J(f"A.unit({{dataset:{{u:'{u}'}}}})"); await pg.wait_for_timeout(120); print(u,await J("location.hash+' '+(($('#pop h2')||$('h1')||$('h2')||{}).textContent||'?')")); await J("closePop();filmStop();Q=null;K=null;KE=null")
            await J("W2.top='2.1';W2.tab='text';W2.clock=Date.now()-6e5;location.hash='garten'"); await nav('schreiben'); await shot('wr',True,1300)
            await nav('karten'); await shot('kart',True)
            for k in 'nvsbd': await J(f"setRec('{k}:3',{{s:4,iv:0,e:2.5,d:0,n:0,l:0}})"); r=await J(f"JSON.stringify(card('{k}:3').t)"); print(r[:200])
        print('ERR',len(errs)); [print('  ',e[:400]) for e in errs[:14]]; await b.close()
asyncio.run(main())
