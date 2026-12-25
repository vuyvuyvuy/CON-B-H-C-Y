import os; os.chdir(os.path.dirname(os.path.abspath(__file__))+'/..')
import json,re
J=lambda o:json.dumps(o,ensure_ascii=False,separators=(',',':'))
words=[]
for l in open('tools/nguon/words.txt'):
    s,de,pl,vi,syn,ex,exvi,ic=l.rstrip('\n').split('|')
    words.append(dict(id='w:'+s+':'+re.sub(r'[^a-zäöüß]','',de.lower()),s=s,de=de,pl=pl,vi=vi,syn=syn,ex=ex,exvi=exvi,ic=ic.split()))
assert len({w['id'] for w in words})==len(words)
open('app/data/words.js','w').write('window.WORDS='+J(words).replace('},{','},\n{')+';\n')
I=json.load(open('node_modules/@iconify-json/fluent-emoji-flat/icons.json')); al=I.get('aliases',{})
body=lambda x:(I['icons'].get(x) or I['icons'][al[x]['parent']])['body']
src=open('app/js/core.js').read()
pool=open('tools/icons.txt').read().split()
js=''.join(open('app/js/'+f).read() for f in __import__('os').listdir('app/js'))+''.join(open('app/data/'+f).read() for f in('content.js','drill.js','hvsets.js') if __import__('os').path.exists('app/data/'+f))
ui={x for x in re.findall(r"['\"]([a-z0-9]+(?:-[a-z0-9]+)*)['\"]",js) if x in I['icons']}|{x for q in re.findall(r'(?:"ic":|ic:)\[(.*?)\]',js) for x in re.findall(r"[a-z0-9-]+",q) if x in I['icons']}
a=[x for x in dict.fromkeys(pool+sorted(ui)) if x in I['icons']]
b=[x for x in sorted({x for w in words for x in w['ic']}) if x not in a]
w=lambda l:J({x:body(x) for x in l}).replace('",','",\n')
open('app/data/icons.js','w').write('// Hình minh hoạ: Fluent Emoji (Microsoft), giấy phép MIT.\nwindow.ICONS='+w(a)+';\n')
open('app/data/icons2.js','w').write('Object.assign(window.ICONS,'+w(b)+');window.onIcons&&onIcons();\n')
import os; print(len(words),'icons',len(a),len(b),os.path.getsize('app/data/icons.js'),os.path.getsize('app/data/icons2.js'),os.path.getsize('app/data/words.js'))
