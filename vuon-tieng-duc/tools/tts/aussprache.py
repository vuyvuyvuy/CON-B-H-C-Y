# Bảng phát âm: sửa trọng âm và âm mà espeak đọc sai (từ ghép, từ mượn), để giọng máy đọc đúng.
#   curl -o tools/tts/voices/de.txt https://raw.githubusercontent.com/open-dict-data/ipa-dict/master/data/de.txt   (phát âm Wiktionary)
#   pip install compound-split
#   python3 tools/tts/aussprache.py     so mọi từ đang dùng trong app với bảng, ghi tools/nguon/aussprache.json
# tts.py tự đọc file đó: từ nào có trong bảng thì thay âm của espeak bằng âm trong bảng.
import os; os.chdir(os.path.dirname(os.path.abspath(__file__))+'/../..')
import collections,difflib,glob,json,re,unicodedata
from functools import lru_cache
OUT='tools/nguon/aussprache.json'; WB='tools/tts/voices/de.txt'
VOK='aeiouyøœɔʊɪɛəʏɑɜ'; V2=VOK+'ɐ'
# sửa tay: tên riêng, từ tiếng Anh, chữ viết lại theo cách đọc trong de.py và unigen.py
HAND={'Toilette':'tvalˈɛtə','TestDaF':'tˈɛstdaf','Schokoladentorte':'ʃoːkoːlˈɑːdəntˌɔɾtə','Co':'kˈoː','Kaubonbon':'kˈaʊbɔŋbˌɔŋ','Emil':'ˈeːmiːl','Linh':'lˈɪn','Linhs':'lˈɪns','Yıldız':'jˈɪldɪs','Hilde':'hˈɪldə','Hildes':'hˈɪldəs','Jonas':'jˈoːnas','Krause':'krˈaʊzə','Krauses':'krˈaʊzəs','Kants':'kˈants','Taekwondo':'tɛkvˈɔndoː','NASA':'nˈɑːzɑː','WG':'veːɡˈeː','Jeans':'dʒˈiːns','Fairplay':'fˈɛːɾplɛɪ','gedopt':'ɡədˈoːpt','Ei':'ˈaɪ','gude':'ɡˈuːdə','Chili':'tʃˈiːliː','Mahlzeit':'mˈɑːltsaɪt','Yoga':'jˈoːɡɑː','Otto':'ˈɔtoː','Ottos':'ˈɔtoːs','Santiago':'zantjˈɑːɡoː','Fiction':'fˈɪkʃən','Action':'ˈɛkʃən','Second':'sˈɛkənt','Soft':'sˈɔft','Day':'dˈɛɪ','Development':'diːvˈɛləpmənt','Corporation':'kɔɾpəɹˈɛɪʃən','Burn':'bˈœɾn','Shirt':'ʃˈœɾt','frites':'frˈɪts','Point':'pˈɔønt','Nha':'nˈɑː','Hue':'hˈuːeː','Hey':'hˈɛɪ','Cousin':'kuːzˈɛŋ','Bitkom':'bˈɪtkɔm','Hohlkom':'hˈoːlkɔm','Bätschelerarbeit':'bˈɛtʃəlɜˌaɾbaɪt','Bätschelerstudium':'bˈɛtʃəlɜʃtˌuːdiːʊm','Endoprothese':'ˈɛndoːproːtˌeːzə','Einstufungstest':'ˈaɪnʃtuːfʊŋstˌɛst','Energiesparen':'eːnɛɾɡˈiːʃpˌɑːrən','Grienpies':'ɡrˈiːnpiːs','Heilpraktiker':'hˈaɪlpraktɪkɜ','Praktiker':'prˈaktɪkɜ','Herzstolpern':'hˈɛɾtsʃtˌɔlpɜn','Individualreise':'ɪndiːviːduːˈɑːlrˌaɪzə','Joghurt':'jˈoːɡʊɐt','Kilokalorien':'kˈiːloːkaloːrˌiːən','Lilienthal':'lˈiːljəntˌɑːl','Michail':'mɪxaˈiːl','Mänedschment':'mˈɛnɪtʃmənt','Näschenel':'nˈɛʃənəl','Ongaschemang':'ɑ̃ɡaʒəmˈɑ̃','Ongaschemangs':'ɑ̃ɡaʒəmˈɑ̃s','Propädeutikum':'proːpɛdˈɔøtiːkʊm','Quercetin':'kvɛɾtseːtˈiːn','Reschissör':'reːʒɪsˈøːɾ','Rücknahmeautomaten':'rˈʏknɑːməaʊtoːmˌɑːtən','SOS':'ɛsoːˈɛs','Schwefelhexafluorid':'ʃvˈeːfəlhɛksafluːoːrˌiːt','Sekundarbereich':'zeːkʊndˈɑːɾbərˌaɪç','Sekundarstufe':'zeːkʊndˈɑːɾʃtˌuːfə','Stehk':'stˈeːk','Stehks':'stˈeːks','Studienabgänger':'ʃtˈuːdjənˌapɡɛŋɜ','Sushi':'zˈuːʃiː','Vinci':'vˈɪntʃiː','Zubau':'tsˈuːbaʊ','Distickstoffoxid':'dˈiːʃtɪkʃtɔfɔksˌiːt','AStA':'ˈasta','Curling':'kˈœɾlɪŋ','Montagabend':'mˈoːntɑːkˌɑːbənt','Freitagabend':'frˈaɪtɑːkˌɑːbənt','Sonntagabend':'zˈɔntɑːkˌɑːbənt','Hanoi':'hanˈɔø','LED':'ɛleːdˈeː','HIV':'hɑːiːfˈaʊ','USB':'uːɛsbˈeː','unterwegs':'ʊntɜvˈeːks','Fremdsprachler':'frˈɛmtʃprˌɑːxlɜ','Karins':'kˈɑːriːns','Karin':'kˈɑːriːn','sonnengereiften':'zˈɔnənɡərˌaɪftən','Sonnengereift':'zˈɔnənɡərˌaɪft','Pyjama':'pyːdʒˈɑːmɑː','Spiedo':'spˈiːdoː','Studienkollegin':'ʃtˈuːdjənkɔlˌeːɡɪn','weggehen':'vˈɛkɡˌeːən','awkward':'ˈɔːkwɜːd','China':'çˈiːnɑː','Chirurgen':'çiːrˈʊɐɡən','Einsparung':'ˈaɪnʃpˌɑːrʊŋ','Folien':'fˈoːljən','Game':'ɡˈɛɪm','Informationstag':'ɪnfɔɾmatsjˈoːnstˌɑːk','Konstruktions':'kɔnstrʊktsjˈoːns','Produktions':'proːdʊktsjˈoːns','Orange':'oːrˈaŋʒə','Paris':'parˈiːs','Pension':'pɛnzjˈoːn','Server':'sˈœɾvɜ','Womit':'voːmˈɪt','womit':'voːmˈɪt','zurecht':'tsuːrˈɛçt','teilhalogenierten':'tˈaɪlhaloːɡeːnˌiːɾtən','bionische':'biːˈoːnɪʃə','bionischen':'biːˈoːnɪʃən','bionischer':'biːˈoːnɪʃɜ','Bioniker':'biːˈoːnɪkɜ','probiotisch':'proːbiːˈoːtɪʃ','Montage':'mɔntˈɑːʒə','fünfzehn':'fˈʏnftseːn','Fünfzehn':'fˈʏnftseːn','hingesteckt':'hˈɪnɡəʃtˌɛkt','Höhenbegrenzungen':'hˈøːənbəɡrˌɛntsʊŋən','steiler':'ʃtˈaɪlɜ','Puzzle':'pˈʊzəl','Dreiflüglern':'drˈaɪflˌyːɡlɜn'}
E1={'null':'nˈʊl','ein':'ˈaɪn','eins':'ˈaɪns','eine':'ˈaɪnə','zwei':'tsvˈaɪ','drei':'drˈaɪ','vier':'fˈiːɾ','fünf':'fˈʏnf','sechs':'zˈɛks','sieben':'zˈiːbən','acht':'ˈaxt','neun':'nˈɔøn','zehn':'tsˈeːn','elf':'ˈɛlf','zwölf':'tsvˈœlf','dreizehn':'drˈaɪtseːn','vierzehn':'fˈɪɾtseːn','fünfzehn':'fˈʏnftseːn','sechzehn':'zˈɛçtseːn','siebzehn':'zˈiːptseːn','achtzehn':'ˈaxtseːn','neunzehn':'nˈɔøntseːn','zwanzig':'tsvˈantsɪç','dreißig':'drˈaɪsɪç','vierzig':'fˈɪɾtsɪç','fünfzig':'fˈʏnftsɪç','sechzig':'zˈɛçtsɪç','siebzig':'zˈiːptsɪç','achtzig':'ˈaxtsɪç','neunzig':'nˈɔøntsɪç','hundert':'hˈʊndɜt','tausend':'tˈaʊzənt','und':'ʊnt','einhalb':'aɪnhˈalp'}
ZR=re.compile('|'.join(sorted(E1,key=len,reverse=True)))
END={'':'','er':'ɜ','ern':'ɜn','e':'ə','en':'ən','te':'tə','ten':'tən','ter':'tɜ','tes':'təs','ste':'stə','sten':'stən','ster':'stɜ','tel':'təl','stel':'stəl','mal':'mˌɑːl','fach':'fˌax','fache':'fˌaxə','jährige':'jˌɛːrɪɡə','jährigen':'jˌɛːrɪɡən','jähriger':'jˌɛːrɪɡɜ','jährig':'jˌɛːrɪç'}
def zahl(w):
    # số viết liền: espeak đọc „zweitausendvier“ thành „wier“ và nuốt h trong „achthundert“
    s=w.lower(); t=[]; i=0
    while i<len(s) and (m:=ZR.match(s,i)): t.append(m[0]); i=m.end()
    r=s[i:]
    if len([x for x in t if x!='und'])<2 or r not in END: return None
    h=max(k for k,x in enumerate(t) if x!='und')
    if t[h] in('hundert','tausend') and t[h-1]!='und': h-=1
    o=''.join(E1[x] if k==h else E1[x].replace('ˈ','ˌ') for k,x in enumerate(t))
    if t[-1]=='acht' and r[:1]=='t': r=r[1:]
    if o.endswith('ɪç') and r in('er','ern','e','en'): o=o[:-1]+'ɡ'
    return o+END.get(r,r)
def conv(p):
    # IPA của Wiktionary sang bộ âm espeak mà giọng Piper được học
    for a,b in (('͡',''),('ʔ',''),('(',''),(')',''),('‿',''),(' ',''),('|',''),('.',''),("'",'ˈ'),(',','ˌ'),('g','ɡ'),('ʰ',''),('ɔʏ̯','ɔø'),('ɔɪ̯','ɔø'),('ɔɪ','ɔø'),('ɔʏ','ɔø'),('aɪ̯','aɪ'),('aʊ̯','aʊ'),('aj','aɪ'),('ai̯','aɪ'),('au̯','aʊ')): p=p.replace(a,b)
    p=re.sub('([bpfv])m[̩̍]',r'\1n̩',p.replace('̍','̩').replace('ɫ','l')); p=re.sub('[̥̬̪̺̻]','',p)
    p=re.sub('([lnmŋ])̩',r'ə\1',p).replace('əŋ','ən').replace('r','ʁ').replace('ʀ','ʁ').replace('aʊɐ','aʊɜ').replace('aʊʁ','aʊQ')
    p=re.sub('ʁ(?=[ˈˌ]?ɐ)','r',p).replace('ʊʁ','ʊɐ̯').replace('ʊɐ̯','ʊR').replace('ɐ̯','ɾ')
    p=re.sub('[ʁQ](?=[ˈˌ]?['+V2+'])','r',p).replace('Q','ɾ').replace('ʁ','ɾ').replace('ʊR','ʊɐ')
    p=re.sub('ʊɐ(?=[ˈˌ]?['+V2+'])','ʊr',p); p=re.sub('(?<!ʊ)ɐ','ɜ',p)
    p=re.sub('(?<!ɔ)([ieoøuy])(?![ː̯̃])',r'\1ː',p).replace('ɔøː','ɔø').replace('aː','ɑː')
    for a,b in (('ɑ̃ː','ɑ̃'),('ɔ̃ː','ɔ̃'),('ɛ̃ː','ɛ̃'),('ãː','ɑ̃'),('õː','ɔ̃'),('oː̃','ɔ̃'),('ã','ɑ̃'),('i̯','j'),('u̯','v'),('o̯','v'),('y̯','j'),('̯',''),('̩','')): p=p.replace(a,b)
    # dấu trọng âm đứng ngay trước nguyên âm, như espeak
    return re.sub('([ˈˌ])([^'+VOK+'ˈˌ]*)(?=['+VOK+'])',r'\2\1',p)
def nrm(p):
    p=unicodedata.normalize('NFC',p).replace('ɪʲ','j').replace('ʲ','j').replace('ɐ','ɾ').replace('r','ɾ'); p=re.sub('iː([aəʊɛoɔ])',r'j\1',p); p=re.sub('ɑ(?!ː)','a',p).replace('nk','ŋk').replace('fɜ','fɛɾ')
    return re.sub(r'([bdfhklmnprstvxzçŋɡɾʃ])\1',r'\1',re.sub('[ˈˌ]','',p))
def ton(p):
    # (âm tiết mang trọng âm chính, số âm tiết)
    q=p.replace('ː','').replace('aɪ','A').replace('aʊ','A').replace('ɔø','A').replace('ʊɐ','A'); k=0; r=None; st=False
    for c in q:
        if c=='ˈ': st=True
        elif c in VOK+'A':
            if st and r is None: r=k
            st=False; k+=1
    return r,k
class Wort:
    def __init__(s,esp):
        s.D={}; s.esp=esp
        for l in open(WB): w,p=l.rstrip('\n').split('\t'); s.D[w]=[x.strip('/ ') for x in p.split(', ')]
    @lru_cache(None)
    def dik(s,w):
        # chữ hoa đầu câu có thể là từ thường („Manche“), nên xét cả hai mục
        c=list(s.D.get(w) or [])+(s.D.get(w.lower()) or [] if w[0].isupper() else [])
        if not c and w[0].islower(): c=s.D.get(w.capitalize()) or []
        c=[x for x in c if x and not re.search(r'^[-…]|[-…]$|\d',x) and re.search('['+V2+']',x)]
        if not c: return None
        k=[]
        for x in c:
            p=conv(x)
            if 'ig' in w and 'ik' not in w and 'ick' not in w: p=re.sub('ɪkk','ɪçk',p); p=re.sub('(?<!a)ɪk(?=$|t|st|s$|f|kˈ|kˌ)','ɪç',p)
            if 'ˈ' not in p: p=re.sub('(?=['+VOK+'])','ˈ',p,count=1)
            if w.endswith('ern') and re.search('[^ˈˌ]ɛɾn$',p): p=p[:-3]+'ɜn'
            p=p.replace('kreːdˈɪt','kreːdˈiːt').replace('kreːdˌɪt','kreːdˌiːt')
            if p.count('ˈ')>1: k_=p.rindex('ˈ'); p=p[:k_].replace('ˈ','ˌ')+p[k_:]
            k.append(p)
        e=s.esp(w); te=ton(e); g=[x for x in k if ton(x)==te]
        # nhiều cách đọc: giữ trọng âm mà espeak chọn (umgehen, Montage), rồi lấy cách đứng đầu; hẳn khác âm thì lấy cách gần nhất
        k=g or k; r=lambda x:difflib.SequenceMatcher(None,nrm(x),nrm(e)).ratio()
        return k[0] if r(k[0])>.8 or max(map(r,k))<.9 else max(k,key=r)
    def teil(s,p):
        if p in('Fort','fort'): return 'fˈɔɾt'
        if s.dik(p): return s.dik(p)
        for a,b in (('es','əs'),('s','s'),('en','ən'),('n','n'),('e','ə'),('er','ɜ')):
            if p.endswith(a) and len(p)-len(a)>=3 and s.dik(p[:-len(a)]): return s.dik(p[:-len(a)])+b
        for a,b in (('e','ə$'),('en','ən$')):
            if s.dik(p+a): return re.sub(b,'',s.dik(p+a))
    @lru_cache(None)
    def komp(s,w,d=0):
        from compound_split import char_split as cs
        for g,a,b in cs.split_compound(w)[:6]:
            if d>3 or len(a)<3 or len(b)<4 or g<-1 or b in('Ions','Ionen','Nische','Nischen','Biotisch'): continue
            if w[0].islower(): a=a.lower(); b=b.lower()
            x=s.teil(a) or (s.komp(a,d+1) if len(a)>7 else None); y=x and (s.dik(b) or (s.komp(b,d+1) if len(b)>7 else None))
            if y: return x+y.replace('ˌ','').replace('ˈ','ˌ')
# từ chức năng: espeak để không nhấn, giữ nguyên
FUNK=set('am im an in zum zur vom beim ins ans der die das den dem des ein eine einer eines einen einem und oder aber als wie wenn weil dass ob so nur auch noch schon sehr mehr ist sind war waren wird werden wurde wurden sich nicht mit von vor bei aus auf um zu für bis nach über unter durch gegen ohne seit er sie es ich du wir ihr man mir mich dir dich ihm ihn ihnen uns euch mein dein sein kein meine deine seine keine ihre unsere da wo was wer wen wem dies diese dieser dieses diesen diesem jede jeder jedes jeden jedem hat habe haben hatte hatten bin bist seid kann können könnte soll sollte will muss müssen darf mag nun mal ja nein doch denn also dann hier dort je ab es weg damit dafür dabei davon dazu daran darauf daraus darum dadurch darin dahin daher danach davor wenn während wegen trotz zwischen neben hinter welche welcher welches welchen welchem etwa tun'.split())
def texte():
    import de,unigen as u
    for f in sorted(glob.glob('tools/nguon/uni2/*.txt')):
        for l in open(f):
            if '| ' in l: yield 'u'+os.path.basename(f)[:2],u.say(l.rstrip('\n').split('| ',1)[1])
    for g,L in json.load(open('tools/texts.json')).items():
        for k,t,v in L:
            if not de.skip(t): yield g,de.norm(t)
    for s in json.load(open('tools/hv.json')):
        for p in s['p']:
            for sp,txt,sen in p['l']:
                for q in sen: yield f"hv{s['n']}{p['k']}",de.norm(re.sub(r'\{\d+\}','',q))
WORT=re.compile(r"[A-Za-zÄÖÜäöüßéèàáçı]+")
if __name__=='__main__':
    import tts
    v=tts.voice('D'); esp=lru_cache(None)(lambda w:''.join(''.join(x) for x in tts._orig(v,w)))
    C=collections.Counter(w for g,t in texte() for w in WORT.findall(t)); W=Wort(esp); A={}; offen=[]
    for w in sorted(C):
        if w in HAND: A[w]=HAND[w]; continue
        if len(w)<2 or w.lower() in FUNK: continue
        n=zahl(w) or W.dik(w) or (W.komp(w) if len(w)>6 else None)
        if not n: offen.append(w); continue
        e=esp(w)
        # St-/Sp- trong từ mượn: giữ ʃt, ʃp như giọng chuẩn (Struktur, Standard, strikt)
        if e[0]=='ʃ' and n[0]=='s': n='ʃ'+n[1:]
        for a in('trʊkt','trateːɡ','tandaɾt'): n=re.sub('(?<!ʃ)s(?=[ˈˌ]?'+a+')','ʃ',n)
        n=re.sub('s(?=tˌandaɾt)','ʃ',n)
        if ton(e)[0] is None and nrm(e)==nrm(n): continue
        if nrm(e)!=nrm(n) or ton(e)!=ton(n) and ton(n)[0] is not None: A[w]=n
    json.dump(A,open(OUT,'w'),ensure_ascii=False,separators=(',',':'),sort_keys=True)
    print(len(C),'từ;',len(A),'từ sửa cách đọc;',len(offen),'từ không có trong bảng, giữ espeak'); json.dump(offen,open('/tmp/offen.json','w'),ensure_ascii=False)
