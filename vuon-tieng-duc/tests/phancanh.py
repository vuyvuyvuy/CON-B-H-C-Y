# phancanh.py OUT <bài,bài> [WxH] [cột] (Z=bề ngang mỗi ô) : mỗi câu của một tập thành một ô, chụp lúc câu vừa đọc xong
import asyncio,sys,json,os
from PIL import Image
os.chdir(os.path.dirname(os.path.abspath(__file__))+'/..')
from playwright.async_api import async_playwright
JS="""([id,cols,cw,ch])=>{BU.sound=false;document.body.innerHTML='<div id="bueG" style="display:grid;grid-template-columns:repeat('+cols+','+cw+'px);gap:6px;padding:6px;background:#111"></div>';document.body.style.paddingBottom=0;
 const ls=episode(id).ls;ls.forEach((l,k)=>{const d=document.createElement('div');d.style.cssText='position:relative;width:'+cw+'px;height:'+ch+'px';const h=document.createElement('div');h.style.cssText='position:absolute;inset:0';d.append(h);document.getElementById('bueG').append(d);const s=new BU.Stage(h,{});
 try{BU.skipTo(s,ls,k);const S=new BU.Show(s,l);const go=n=>{for(let i=0;i<n*60;i++)s.frame(1/60)};S.onkey=o=>{const w=[...l.mk].map(i=>l.de.split(' ')[i]).join(' ');o&&s.tag(o,'<b style="background:#fffdf8;border:2px solid #14302f;border-radius:8px;padding:3px 11px;color:#14302f;font:800 24px Baloo 2">'+w.replace(/[,.„“]/g,'')+'</b>')};S.begin();go(.9);l.de.split(' ').forEach((_,j)=>{S.at(j);go(.3)});S.end();go(.9)}catch(e){console.error(id,k+1,e.stack)}
 const c=document.createElement('div');c.textContent=(k+1)+' '+l.de;c.style.cssText='position:absolute;left:4px;right:4px;bottom:4px;background:#fffdf8;color:#14302f;font:600 19px/1.3 sans-serif;padding:8px 12px;border-radius:12px;z-index:9';d.append(c)})}"""
async def main():
    out,ids=sys.argv[1],sys.argv[2].split(','); cell=sys.argv[3] if len(sys.argv)>3 else '390x720'; cols=int(sys.argv[4]) if len(sys.argv)>4 else 9; cw,ch=map(int,cell.split('x')); parts=[]; Z0=int(os.environ.get('Z',230 if len(ids)==1 else 158))
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox']); c=await b.new_context(viewport={'width':cols*(cw+6)+6,'height':200}); pg=await c.new_page(); errs=[]
        pg.on('pageerror',lambda e:errs.append(str(e)+(e.stack or '')[:600])); pg.on('console',lambda m:m.type in('warning','error') and 'ERR_' not in m.text and errs.append(m.text))
        async def ff(r): await r.fulfill(path='tests/fonts.css',content_type='text/css')
        async def nf(r): await r.fulfill(path='node_modules/@fontsource'+r.request.url.split('/nm')[1])
        await pg.route('**/css2*',ff); await pg.route('**/nm/**',nf)
        await pg.goto('http://localhost:8123/index.html'); await pg.wait_for_timeout(600)
        if await pg.evaluate("typeof SERIE")=='undefined': await pg.add_script_tag(content=open('app/data/serie.js').read())
        for i,id in enumerate(ids):
            await pg.evaluate(JS,[id,cols,cw,ch]); await pg.wait_for_timeout(200); o=out.replace('.png',f'_{i}.png'); await pg.screenshot(path=o,full_page=True); Z=Image.open(o).convert('RGB'); k=Z0/cw; Z.resize((int(Z.width*k),int(Z.height*k)),Image.LANCZOS).save(o); parts.append(o)
        I=[Image.open(x) for x in parts]; O=Image.new('RGB',(max(i.width for i in I),sum(i.height for i in I)),'#111'); y=0
        for i in I: O.paste(i,(0,y)); y+=i.height
        O.save(out); [os.remove(x) for x in parts]
        print('LỖI',len(errs)); [print('-',e[:300]) for e in errs[:14]]; await b.close()
asyncio.run(main())
