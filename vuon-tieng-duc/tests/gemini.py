# Nói với Gemini: prompt đủ cho mọi đề, đồng hồ, đọc nhận xét dán về, ra điểm kể cả khi Claude bận, nhớ lượt đang dở khi trang bị tải lại
import os; os.chdir(os.path.dirname(os.path.abspath(__file__))+'/..')
import asyncio,re,sys
from playwright.async_api import async_playwright
VN='đăơưạảấầẩẫậắằẳẵặẹẻẽếềểễệỉĩịọỏốồổỗộớờởỡợụủũứừửữựỳỵỷỹ'
# câu trả lời giả của Gemini, ba kiểu trình bày hay gặp
G=['''TRANSKRIPT: Guten Tag, mein Name ist Vy und ich rufe an, weil ich interessiere mich für den Kurs. Können Sie mir sagen, wann beginnt er?
GESAMTEINDRUCK: TDN 5 | Nói trôi, dễ theo.
AUFGABE: TDN 4 | Chưa hỏi giá.
SPRACHE: TDN 5 | Câu đa dạng.
AUSSPRACHE: nicht beurteilbar
FEHLER:
1. weil ich interessiere mich → weil ich mich interessiere | động từ đứng cuối mệnh đề weil
2. wann beginnt er → wann er beginnt | câu hỏi gián tiếp
NÄCHSTER SCHRITT: Hỏi đủ mọi điểm đề yêu cầu.''',
'''**TRANSKRIPT:**
Also bei uns in Vietnam ist das so.
Sprache ist wichtig.

**GESAMTEINDRUCK:** **TDN 4** | Ổn.

**AUFGABE:** TDN unter 3 | Thiếu hai ý.

**SPRACHE:** unter TDN 3 | Nhiều lỗi.

**AUSSPRACHE:** Âm "ch" chưa rõ.

**FEHLER:**
* „in Vietnam es gibt“ → „in Vietnam gibt es“ (động từ ở vị trí hai)
* wegen dem Regen -> wegen des Regens – wegen + Genitiv

**NÄCHSTER SCHRITT:** Nói thêm lí do.''',
'''## Transkript:
Die Grafik zeigt …
### Gesamteindruck: TDN 4 – gut
### Aufgabe: TDN 4 – ok
### Sprache: TDN 3 – einfach
Fehler:
- keine
Nächster Schritt: Thêm số liệu.''',
'''TRANSKRIPT:
Hallo Lisa, ich denke, du sollst nach Berlin gehen.

| GESAMTEINDRUCK | TDN 4 | Rõ ràng. |
| AUFGABE | TDN: 5 | Đủ ý. |
| SPRACHE | TDN 4 | Lặp mẫu câu. |
AUSSPRACHE: tốt
FEHLER: du sollst → du solltest | lời khuyên dùng Konjunktiv II
NÄCHSTER SCHRITT: Dùng Konjunktiv II.''',
'''TRANSKRIPT: Also, ich finde das gut.
GESAMTEINDRUCK
Mức: TDN 3 – còn ngập ngừng
AUFGABE
Mức: TDN unter 3 – thiếu lí do
SPRACHE
(TDN 3) câu ngắn
AUSSPRACHE: nicht beurteilbar
FEHLER:
NÄCHSTER SCHRITT: Nói đủ lí do.''']
G7='A1: TDN 4 | Thiếu câu chào.\nA2: TDN 5 | Tốt.\nA3: TDN 4 | Đọc quá nhiều số.\nA4: TDN 4 | Thiếu nhược điểm.\nA5: TDN 5 | Rõ.\nA6: TDN unter 3 | Không có dự đoán.\nA7: TDN 4 | Ngắn.\n'+G[0]
SAM=r"""window.__p=[];window.__fail=0;const js=async p=>{__p.push(p);if(__fail)throw{code:'rate_limited'};return{punkte:[{k:'Gesamteindruck',tdn:'5',w:'trôi'},{k:'Aufgabe erfüllt',tdn:'4',w:'thiếu giá'},{k:'Sprache',tdn:'4',w:'vài lỗi'}],text:'Guten Tag, mein Name ist Vy.',fehler:[{f:'wann beginnt er',c:'Stellung',h:'Động từ đứng đâu?',r:'wann er beginnt',w:'câu hỏi gián tiếp'}],gut:'Có chào hỏi',hoch:[{f:'Das ist gut.',r:'Das kommt mir sehr entgegen.',w:'cụm cố định'}],naechst:'Hỏi đủ ý',besser:'Guten Tag, …',auf:[1,2,3,4,5,6,7].map(n=>({n,tdn:'4',w:'ổn'}))}};
const S0=async()=>({text:'ok'});S0.json=js;window.claude={use:async n=>{if(n==='sample')return S0;throw{code:'unsupported'}}};"""
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path=os.environ.get('CHROME','/usr/bin/google-chrome'),args=['--no-sandbox','--autoplay-policy=no-user-gesture-required'])
        for W,H in((390,844),(1180,820)):
            c=await b.new_context(viewport={'width':W,'height':H},permissions=['clipboard-read','clipboard-write']); await c.add_init_script(SAM); g=await c.new_page(); er=[]; J=g.evaluate
            g.on('pageerror',lambda e:er.append(str(e)+(e.stack or '')[:400])); g.on('console',lambda m:er.append(m.text) if m.type=='error' else None)
            async def ff(r): await r.fulfill(path='tests/fonts.css',content_type='text/css')
            async def nf(r): await r.fulfill(path='node_modules/@fontsource'+r.request.url.split('/nm')[1])
            await g.route('**/css2*',ff); await g.route('**/nm/**',nf)
            async def shot(n,full=True):
                await g.wait_for_timeout(300); await g.screenshot(path=f'tests/img/g{W}_{n}.png',full_page=full)
                if await J("document.documentElement.scrollWidth>innerWidth"): er.append('tràn ngang '+n)
            await g.goto('http://localhost:8123/index.html'); await g.wait_for_timeout(900)
            if W==390:
                L=await J("TALKS.map(t=>[t.id,gPrompt(SPRECHEN[t.a-1],t.id)])"); bad=[]
                for i,t in L:
                    u=t.split('KRITERIEN')[0]
                    if re.search('undefined|null|\\[object',t) or re.search(f'[{VN}]',u,re.I): bad.append((i,re.findall(f'\\S*[{VN}]\\S*',u,re.I)[:4]))
                    if (i[0] in '36')!=('DATEN DER GRAFIK' in t) and i in await J("Object.keys(GRAFIK)"): bad.append((i,'thiếu số liệu'))
                print(len(L),'prompt, dài',min(len(t) for _,t in L),'tới',max(len(t) for _,t in L),'; có vấn đề:',bad)
                if bad: er.append('prompt')
                open('tests/img/prompt.txt','w').write('\n\n==========\n\n'.join(t for i,t in L if i in('1-1','3-9','5-1','6-25','7-1'))+'\n\n==========\n\n'+await J("G7B(['1-1','6-2'])")+'\n\n==========\n\n'+await J("G7B([])"))
                for i,x in enumerate(G):
                    r=await J("x=>gParse(x)",x); print(i,{k:(r[k]['tdn'] if isinstance(r[k],dict) else r[k]) for k in r})
                    if not r['ok']: er.append(f'không đọc được mẫu {i}')
                g7b=await J("x=>gParse(x).auf.length",G7.replace('A1:','**Aufgabe 1 (Telefon):**').replace('A2:','- A2 –')); print('7 đề, trình bày khác:',g7b); er+=[] if g7b==7 else ['đọc 7 đề']
                print('7 đề',[(x['n'],x['tdn']) for x in (await J("x=>gParse(x)",G7))['auf']])
                print('tổng',await J("[['5','5','4'],['5','4','4'],['4','4','3'],['unter 3','3','3'],['5','5','5']].map(total)"))
            await J("(()=>{T={n:3,id:'3-9',ph:'info',show:{}};location.hash='sprechen'})()"); await g.wait_for_timeout(400); await shot('info')
            await g.click('[data-a=gcopy]'); await g.wait_for_timeout(200); cl=await J("navigator.clipboard.readText()"); print('đã chép',len(cl),cl[:60])
            if not cl.startswith('Du prüfst'): er.append('chép prompt')
            await g.click('[data-a=gprep]'); await shot('prep',False); await g.fill('#snote','1985 67.000, 2007 165.000')
            # tải lại trang giữa chừng: phải quay lại đúng lượt nói
            await g.reload(); await g.wait_for_timeout(900); print('sau khi tải lại',await J("[route(),T.id,T.ph,$('#sclk')?.textContent]"))
            # đồng hồ nổi: đúng giây, nhảy sang phần nói khi bấm Nói luôn
            await g.wait_for_timeout(800); await g.click('[data-a=gpip]'); await g.wait_for_timeout(1500); print('đồng hồ nổi',await J("[!!document.pictureInPictureElement,uv.readyState,uv.duration,+(uv.currentTime-uSec()).toFixed(1)]"))
            await g.click('[data-a=gtalk]'); await g.wait_for_timeout(1200); print('sang phần nói',await J("[!!document.pictureInPictureElement,+uv.currentTime.toFixed(1),+(uv.currentTime-uSec()).toFixed(1)]")); await shot('talk',False); await J("T.t0-=T.s*1000-6500"); await J("clock(T.s,()=>A.gpaste(),T.t0)"); await g.wait_for_timeout(7000); print('hết giờ →',await J("[T.ph,T.used,uv,!!document.pictureInPictureElement]"))
            await g.fill('#gin',G[0]); await shot('paste'); await g.click('[data-a=ggrade]'); await g.wait_for_timeout(500); await shot('res')
            print('điểm',await J("[T.r.tdn,T.r.gem,talks().length,talks()[0].k,Object.values(S.d.hist).map(h=>h.v),Object.values(S.d.err).map(e=>e.k),!!rec('p:3-9'),localStorage['gt-noi']||'']"))
            await J("__fail=1"); await g.fill('#gin',G[1]); await g.click('[data-a=ggrade]'); await g.wait_for_timeout(500); print('Claude bận',await J("[T.r.tdn,T.r.own,T.r.fehler.map(f=>f.r)]")); await shot('own')
            await g.fill('#gin','Das war schon ganz gut, mach weiter so und übe jeden Tag ein bisschen mehr, dann wird es was.'); await g.click('[data-a=ggrade]'); await g.wait_for_timeout(300); print('không có mức →',await J("$('#toast').textContent")); await J("__fail=0")
            await J("(()=>{for(let i=0;i<40;i++)saveTalk({id:'z'+i,k:'2-1',n:2,d:'x',r:{tdn:'4',punkte:[],fehler:[{f:'a',r:'b'}]},x:'text'})})()"); print('lượt giữ đủ',await J("Object.values(S.d.talk2).filter(x=>x.r.fehler).length"),'trên',await J("Object.values(S.d.talk2).length"))
            # đề tự dán
            await J("(()=>{T={n:5,own:'Ihr Freund fragt Sie um Rat. (đề của tôi)',ph:'info'};render()})()"); await shot('own_task'); print('đề riêng',await J("gNow().includes('Ihr Freund fragt Sie um Rat.')&&!gNow().includes('đề của tôi')"))
            # thi trọn bộ
            await J("(()=>{M={ph:null};location.hash='simp'})()"); await g.wait_for_timeout(300); await shot('sim0'); await g.click('[data-a=m7a]')
            await J("say=async()=>true;eWait=async(s,l,C)=>{C.lab=l;return true}") if False else None
            await J("(()=>{window.__sp=SPRECHEN.map(a=>[a.p,a.s]);SPRECHEN.forEach(a=>{a.p=1;a.s=1});const S=SND.read;SND.has=()=>true;SND.read=async()=>true})()")
            await g.click('[data-a=mgo][data-k=kurz]'); await g.wait_for_timeout(1500); await shot('sim1',False)
            for _ in range(40):
                if await J("M.ph")=='done': break
                await g.wait_for_timeout(300)
            await shot('sim2'); await g.click('[data-a=m7b]'); cl=await J("navigator.clipboard.readText()"); print('prompt chấm cả bài',len(cl),cl.count('AUFGABE '))
            await J("SPRECHEN.forEach((a,i)=>{[a.p,a.s]=__sp[i]})")
            await g.click('[data-a=mquit]'); await J("location.hash='simp'"); await g.wait_for_timeout(300); await shot('sim3'); await g.click('[data-a=mres]'); await g.wait_for_timeout(200)
            await g.fill('#gin',G7); await g.click('[data-a=mggrade]'); await g.wait_for_timeout(500); await shot('sim4'); print('thi',await J("[M.res.tdn,M.res.auf.length,Object.values(S.d.sim).map(x=>[x.g,x.tdn])]"))
            await J("(()=>{location.hash='lich'})()"); await g.wait_for_timeout(500); await J("A.unit({dataset:{u:'x1p'}})"); await g.wait_for_timeout(200); await shot('mp',False); await g.click('#pop [data-a=xsp]'); await g.wait_for_timeout(300); await shot('mp2')
            await J("location.hash='sprechen'"); await g.wait_for_timeout(200); await J("(()=>{T={n:null,ph:'info'};render()})()"); await shot('list')
            print('ERR',er)
        await b.close()
asyncio.run(main())
