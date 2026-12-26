import os; os.chdir(os.path.dirname(os.path.abspath(__file__))+'/..')
import asyncio,json,re,os,html,subprocess,shutil,time
from playwright.async_api import async_playwright
import genanki,numpy as np
shutil.rmtree('tools/out',ignore_errors=True); os.makedirs('tools/out'); P='tools/out/'
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path=os.environ.get('CHROME','/usr/bin/google-chrome'),args=['--no-sandbox']); pg=await b.new_page(viewport={'width':480,'height':300})
        await pg.route('**/css2*',lambda r:r.abort()); await pg.goto('http://localhost:8123/index.html'); await pg.wait_for_timeout(2500)
        d=await pg.evaluate("""({z:Object.entries(VIET).map(([id,v])=>[id,ESSAYS.find(e=>e.id===id).t,v.flat().flatMap(q=>[...q[2].map(c=>[...c,q[0]]),['s',kSent(id,q)[1],kSent(id,q)[0],'',q[0]]])]),w:WORDS.map(w=>({...w,svg:scene(w)})),f:FRAME,r:REDE,u:UMF,t:TALKS,sn:Object.fromEntries(BOOK.map(b=>[b.id,b.t])),n:NVV,v:PRAEF,st:STARK,fe:FEHL.map(p=>[...p,p[0].replace(/\\{.*?\\}/,p[1].split(' / ')[0]).replace(/\\s+([,.])/g,'$1').replace(/\\s+/g,' ')]),id:IDIOM.map(x=>({x,svg:scene({id:'d'+x[0],ic:x[4].slice(0,3),vi:x[2]})})),e:ESSAYS.map(e=>({id:e.id,t:e.t,k:TOPICS[e.k],a:ideas(e),m:(e.s.find(s=>s[0]==='Eigene Meinung')||[0,[]])[1],v:(e.s.find(s=>s[0]==='Heimatland')||[0,[]])[1]}))})""")
        keys=await pg.evaluate("(l)=>l.map(t=>SND.clips(t).map(c=>c||null))",sorted({t for t in texts(d)})); T=dict(zip(sorted({t for t in texts(d)}),keys))
        await pg.set_content('<style>*{animation:none!important}body{margin:0}.scene{width:480px;height:300px;border-radius:0!important;display:block}</style><div id=x></div>')
        for i,w in enumerate(d['w']):
            w['img']='vuon_'+re.sub('[^a-z0-9]','_',w['id'].lower())+f'_{i}.jpg'; await pg.evaluate("s=>document.getElementById('x').innerHTML=s",w['svg']); await pg.screenshot(path=P+w['img'],type='jpeg',quality=74)
        for i,w in enumerate(d['id']):
            w['img']=f'vuon_idiom_{i}.jpg'; await pg.evaluate("s=>document.getElementById('x').innerHTML=s",w['svg']); await pg.screenshot(path=P+w['img'],type='jpeg',quality=74)
        await b.close(); return d,T
nb=lambda t:re.sub(r'[\[\]]','',t)
zc=lambda t:re.sub(r'\s+([,.])',r'\1',re.sub(r' \+ [ADG]\b','',re.sub(r'\s*…\s*',' ',t))).strip()
def texts(d):
    for w in d['w']: yield w['de']; yield nb(w['ex'])
    for z in d['z']:
        for c in z[2]: yield zc(c[2])
    for f in d['f']:
        for l in f['l']: yield nb(l[0])
    for r in d['r']: yield re.sub(r'…|\+ D',' ',r[1])
    for u in d['u']: yield u[2]
    for x in d['n']: yield nb(x[3])
    for x in d['v']: yield nb(x[3])
    for x in d['st']: yield x[1]
    for x in d['fe']: yield x[3]
    for x in d['id']: yield x['x'][0]; yield x['x'][3]
d,T=asyncio.run(main()); E=html.escape; SR=22050; wav={}
def pcm(f):
    if f not in wav: wav[f]=np.frombuffer(subprocess.run(['ffmpeg','-loglevel','error','-i',f'app/aud/{f}.mp3','-f','s16le','-ar',str(SR),'-ac','1','-'],capture_output=True).stdout,'<i2')
    return wav[f]
snd={}
def S(t):
    c=T.get(t)
    if not c or None in c: print('ohne Ton',t[:60]); return ''
    if t in snd: return f'[sound:{snd[t]}]'
    n='vuon_'+c[0][0]+'_'+str(round(c[0][1]*100))+('' if len(c)==1 else '_'+str(len(c)))+'.mp3'; parts=[]
    for f,a,l in c: x=pcm(f); parts+= [x[max(0,int((a-.04)*SR)):int((a+l+.1)*SR)],np.zeros(int(.15*SR),'<i2')]
    subprocess.run(['ffmpeg','-y','-loglevel','error','-f','s16le','-ar',str(SR),'-ac','1','-i','-','-c:a','libmp3lame','-b:a','24k','-map_metadata','-1','-id3v2_version','0',P+n],input=np.concatenate(parts[:-1]).tobytes(),check=True); snd[t]=n; return f'[sound:{n}]'
css='''.card{font-family:"Be Vietnam Pro",system-ui,sans-serif;font-size:20px;line-height:1.5;text-align:center;color:#14302f;background:#fffdf8;padding:12px}.nightMode.card{background:#0e3134;color:#f4fbf4}img{max-width:100%;border-radius:20px}.w{font-size:32px;font-weight:800}.der{color:#2f6fed}.die{color:#d8325a}.das{color:#148a55}.nightMode .der{color:#8fb8ff}.nightMode .die{color:#ff93ad}.nightMode .das{color:#7fe0b0}.t{display:inline-block;background:#ffc53d;color:#2b1d00;border-radius:99px;padding:2px 14px;font-size:15px;font-weight:700}.s{font-size:16px;opacity:.75}b{font-weight:800}'''
mw=genanki.Model(1782301101,'Vuon tieng Duc - Tu vung',fields=[{'name':x} for x in ('Bild','Vietnamesisch','Luecke','Wort','Plural','Beispiel','Uebersetzung','Verwandt')],templates=[
 {'name':'Viet sang Duc','qfmt':'{{Bild}}<br><b>{{Vietnamesisch}}</b><br>{{Luecke}}','afmt':'{{Bild}}<br>{{Wort}}<br>{{Plural}}<br>{{Beispiel}}<br><span class="s">{{Uebersetzung}}<br>{{Verwandt}}</span>'},
 {'name':'Duc sang Viet','qfmt':'{{Wort}}','afmt':'{{Wort}}<hr id="answer">{{Bild}}<br><b>{{Vietnamesisch}}</b><br>{{Beispiel}}'}],css=css)
mb=genanki.Model(1782301102,'Vuon tieng Duc - Lat the',fields=[{'name':x} for x in ('Nhan','Truoc','Sau','Phu')],templates=[{'name':'The','qfmt':'<span class="t">{{Nhan}}</span><br><br>{{Truoc}}','afmt':'{{FrontSide}}<hr id="answer"><b>{{Sau}}</b><br><span class="s">{{Phu}}</span>'}],css=css)
D={}
def deck(n):
    # 4.10 thêm sau, mã riêng để mã của các bộ khác không xê dịch
    if n not in D: D[n]=genanki.Deck(1782302999 if '::4.10 ' in n else 1782302000+sum('::4.10 ' not in k for k in D),'Vườn tiếng Đức::'+n)
    return D[n]
wd=lambda s:'1 Từ vựng::'+s+' '+d['sn'][s]
# thứ tự tạo quyết định mã bộ thẻ: giữ đúng thứ tự của lần trước để thẻ đã học không bị tách bộ
for s in ('1.1','1.2','1.3'): deck(wd(s))
deck('2 Schreiben::1 Khung'); deck('3 Redemittel')
for e in d['e']:
    if e['a'] or e['m'] or e['v']: deck('2 Schreiben::2 Ý theo đề::'+e['k'])
deck('2 Schreiben::3 Umformulierung')
for t in d['t']: deck(f"4 Sprechen::Aufgabe {t['a']}")
for w in d['w']:
    a=None if w.get('v') else re.match('(der|die|das) ',w['de']); a=a.group(1) if a else ''
    deck(wd(w['s'])).add_note(genanki.Note(mw,[f'<img src="{w["img"]}">',E(w['vi']),re.sub(r'\[.*?\]','_____',E(w['ex'])),f'<span class="w {a}">{E(w["de"])}</span>'+S(w['de']),E(w['pl'] or w.get('f','')),re.sub(r'\[(.*?)\]',r'<b>\1</b>',E(w['ex']))+S(nb(w['ex'])),E(w['exvi']),''],guid=genanki.guid_for(w['id'])))
def add(n,t,f,b,x,g,s='',raw=0): deck(n).add_note(genanki.Note(mb,[E(t),f if raw else E(f),(b if raw else E(b))+s,E(x)],guid=genanki.guid_for(g)))
for i,f in enumerate(d['f']):
    for j,(de,vi) in enumerate(f['l']): add('2 Schreiben::1 Khung',f['s'],vi,nb(de),'',f'f{i}-{j}',S(nb(de)))
for i,(c,de,vi) in enumerate(d['r']): add('3 Redemittel',c,vi,de,'',f'r{i}',S(re.sub(r'…|\+ D',' ',de)))
for e in d['e']:
    for i,a in enumerate(e['a']): add('2 Schreiben::2 Ý theo đề::'+e['k'],e['t']+(', phản đối' if a[2:]==['c'] else ', ủng hộ'),a[1],a[0],'',f'i{e["id"]}a{i}')
    for i,a in enumerate(e['m']): add('2 Schreiben::2 Ý theo đề::'+e['k'],e['t']+', ý kiến của mình',a[1],a[0],'',f'i{e["id"]}m{i}')
    for i,a in enumerate(e['v']): add('2 Schreiben::2 Ý theo đề::'+e['k'],e['t']+', Việt Nam',a[1],a[0],'',f'i{e["id"]}v{i}')
for i,u in enumerate(d['u']): add('2 Schreiben::3 Umformulierung','Viết lại câu này',u[1],u[2],u[3],f'u{i}',S(u[2]))
mp=genanki.Model(1782301103,'Vuon tieng Duc - De noi',fields=[{'name':x} for x in ('Nhan','De','Bild','Dan','Notizen')],templates=[{'name':'De noi','qfmt':'<span class="t">{{Nhan}}</span><div style="text-align:left;font-size:18px">{{De}}</div>{{Bild}}<p class="s">Nhẩm lại: {{Dan}}</p>','afmt':'{{FrontSide}}<hr id="answer"><div style="text-align:left">{{Notizen}}</div>'}],css=css)
for t in d['t']:
    deck(f"4 Sprechen::Aufgabe {t['a']}").add_note(genanki.Note(mp,[E(f"Aufgabe {t['a']}: {t['t']}"),'<br>'.join(E(x) for x in t['q']),''.join(f'<img src="vuon_s{x}">' for x in t.get('im',[])),E(', '.join(x[0] for x in t['s'])),''.join(f"<p><b>{E(k)}</b><br>{E(' '.join(l))}</p>" for k,l in t['s'])],guid=genanki.guid_for('talk'+t['id'])))
bb=lambda t:re.sub(r'\[(.*?)\]',r'<b>\1</b>',E(t)); gap=lambda t:re.sub(r'\[.*?\]','_____',E(t)); N5='5 Nâng band::'
for i,x in enumerate(d['n']): add(N5+'1 Cụm danh động từ','Nói sang hơn: '+x[1],E(x[2])+'<br>'+gap(x[3]),E(x[0])+'<br>'+bb(x[3]),'',f'n{i}',S(nb(x[3])),1)
for i,x in enumerate(d['v']): add(N5+'2 Họ động từ',x[0],E(x[2])+'<br>'+gap(x[3]),E(x[1])+'<br>'+bb(x[3]),'',f'v{i}',S(nb(x[3])),1)
for i,x in enumerate(d['st']): add(N5+'3 Nâng câu',x[2],x[0],x[1],x[3],f's{i}',S(x[1]))
for i,x in enumerate(d['fe']): add(N5+'4 Bắt lỗi','Tìm và sửa lỗi',re.sub('[{}]','',x[0]),x[3],x[2],f'b{i}',S(x[3]))
for i,y in enumerate(d['id']): x=y['x']; add(N5+'5 Thành ngữ','Thành ngữ',f'<img src="{y["img"]}"><br>{E(x[2])}<br><span class="s">Nghĩa đen: {E(x[1])}</span>',E(x[0])+'<br>'+E(x[3]),'',f'd{i}',S(x[0])+S(x[3]),1)
# từng cụm rồi cả câu, đúng thứ tự bài; để cuối cùng cho mã các bộ cũ không xê dịch
for k,(id,t,l) in enumerate(d['z']):
    for c in l:
        g={'d':'Đổi cụm này của đề','v':'Nói bằng tiếng Đức','s':'Ghép lại cả câu'}[c[0]]
        if c[1]: add(f'2 Schreiben::4 Từng cụm theo đề::{k+1:02d} {t}'.replace('"',''),g+' · '+c[4],c[1],c[2],c[3] or '','z'+id+c[0]+c[1]+c[2],S(zc(c[2])))
for t in d['t']:
    for x in t.get('im',[]): shutil.copy('app/img/s/'+x,P+'vuon_s'+x)
pk=genanki.Package(list(D.values())); pk.media_files=[P+f for f in sorted(os.listdir(P))]; pk.write_to_file('Vuon tieng Duc.apkg')
print({k:len(v.notes) for k,v in D.items()},sum(len(v.notes) for v in D.values()),len(snd),'Tondateien',os.path.getsize('Vuon tieng Duc.apkg')//1024,'KB')
