# Số liệu biểu đồ của đề nói Aufgabe 3 và 6 (để Gemini và Claude kiểm được con số): tools/nguon/grafik.txt, mỗi dòng "id|số liệu" → app/data/grafik.js
import os,json; os.chdir(os.path.dirname(os.path.abspath(__file__))+'/..')
d=dict(l.rstrip('\n').split('|',1) for l in open('tools/nguon/grafik.txt') if '|' in l)
open('app/data/grafik.js','w').write('// Số liệu đọc từ biểu đồ của Aufgabe 3 và 6, gửi kèm prompt\nwindow.GRAFIK={\n'+',\n'.join(json.dumps(k)+':'+json.dumps(v,ensure_ascii=False) for k,v in d.items())+'};\n'); print(len(d),'biểu đồ')
