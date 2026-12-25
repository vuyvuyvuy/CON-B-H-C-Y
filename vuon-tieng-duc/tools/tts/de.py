import re
from num2words import num2words as N
VI=re.compile('[ăđơưạảấầẩẫậắằẳẵặẹẻẽếềểễệỉĩịọỏốồổỗộớờởỡợụủũứừửữựỳỵỷỹ]',re.I)
U='Bewerb|Mensch|Euro|Stud|Kilo|Meter|Jahr|Plätz|Personen|Kindern|Teiln|Bücher|Arbeits|Einwohn|Befrag|Schüler|Hochschul|Stunden|Prozent|Tage|Wört|Besuch|Männer|Frauen|Leute|Schafe'
card=lambda n:N(n,lang='de')
def year(n): return N(n,lang='de',to='year') if 1100<=n<2000 else card(n)
def ordi(n,e='ten'):
    s=N(n,lang='de',to='ordinal'); s=re.sub(r'(te|ste)$','',s) if s.endswith('te') else s; b=N(n,lang='de',to='ordinal'); return b+('n' if e=='ten' else '')
ACR={'IT':'I-Teh','EU':'E-Uh','USA':'U-Es-Ah','DAAD':'De-A-A-De','IQ':'I-Kuh','BAföG':'Bafög','HIS':'Ha-I-Es','DSW':'De-Es-We','AAA':'A-A-A','VA':'Vau-Ah','EC':'E-Zeh','US':'U-Es','DSH':'De-Es-Ha','FU':'Ef-Uh','PDF':'Pe-De-Ef','BMBF':'Be-Em-Be-Ef','IAB':'I-A-Be','BZgA':'Be-Zet-Ge-A','FDSV':'Ef-De-Es-Vau','ZEIT':'Zeit','KI':'Ka-I','CO₂':'Ze-Oh-zwei','CO2':'Ze-Oh-zwei','C4':'Ze-vier','DAX':'Dax','LKW':'El-Ka-We','PKW':'Pe-Ka-We','Lkw':'El-Ka-We','Pkw':'Pe-Ka-We','MINT':'Mint','ACTA':'Akta','UNEP':'Unep','GRID':'Grid','GPS':'Ge-Pe-Es','NRW':'En-Er-We','UNO':'Uno','OECD':'O-E-Ze-De','ARD':'A-Er-De','ZDF':'Zett-De-Ef','WLAN':'Weh-Lahn','HTML':'Ha-Te-Em-El'}
AB=[(r'\bz\. ?B\.','zum Beispiel'),(r'\bd\. ?h\.','das heißt'),(r'\bu\. ?a\.','unter anderem'),(r'\bDr\.','Doktor'),(r'\bProf\.','Professor'),(r'\bbzw\.','beziehungsweise'),(r'\betw\.','etwas'),(r'\bjdn\.','jemanden'),(r'\bjdm\.','jemandem'),(r'\bjds\.','jemandes'),(r'\bMio\.','Millionen'),(r'\bMrd\.','Milliarden'),(r'\bca\.','circa'),(r'\busw\.?','und so weiter'),(r'\bevtl\.','eventuell'),(r'\bggf\.','gegebenenfalls'),(r'\binkl\.','inklusive'),(r'\bStr\.','Straße'),(r'\bNr\.','Nummer'),(r'\bVy\b','Wih'),(r'\bMr\.','Mister')]
LW={'Teamfähigkeit':'Tiemfähigkeit','Teamgeist':'Tiemgeist','Smartphone':'Smartfohn','Fastfood':'Fahstfuhd','Fast Food':'Fahst Fuhd','Fast-Food':'Fahst-Fuhd','Food-':'Fuhd-','surfen':'sörfen','Surfen':'Sörfen','surft':'sörft','Gap Year':'Gäpp Jier','Interview':'Interwju','Feedback':'Fiedbäck','Fans':'Fänns','Image':'Immitsch','Bachelor':'Bätscheler','recycelt':'rissaikelt','recyceln':'rissaikeln','Recycling':'Rissaikling','Toaster':'Tohster','Clown':'Klaun','Homeoffice':'Hohmoffis','E-Mail':'Ih-Mail','Regisseur':'Reschissör','Engagement':'Ongaschemang','Milena':'Mileena','Leoni':'Leohnie','Phở':'Fö','„Tấ m Cám“':'Tam Kahm','Carsharing':'Karr-Schäring','Homeparty':'Hohmparty','Downloads':'Daunlohds','Download':'Daunlohd','Beamer':'Biemer','Lockdowns':'Lockdauns','Lockdown':'Lockdaun','Reality-Shows':'Rielitti-Schohs','Gameshows':'Gäimschohs','Greenpeace':'Grienpies','Online-Banking':'Online-Bänking','Single-Haushalten':'Singel-Haushalten','Jeanette':'Schanett','Livestream':'Laifstriem','Streaming':'Strieming','Creme':'Kreem','Zumba':'Sumba','PowerPoint':'Pauer-Point','YouTube':'Juhtjuhb','Couch':'Kautsch','Outdoor':'Autdor','Trainee':'Träinie','Workshop':'Wörkschopp','Coach':'Kohtsch','Wow':'Wau','joggen':'dschoggen','Joggen':'Dschoggen','Jogging':'Dschogging','Management':'Mänedschment','Judo':'Dschudo'}
def num(m):
    s=m[0]
    if ',' in s: a,b=s.split(','); return card(int(a.replace('.','')))+' Komma '+(' '.join(card(int(c)) for c in b) if len(b)>1 else card(int(b)))
    return card(int(s.replace('.','')))
def skip(t): return len([w for w in t.split() if VI.search(w)])>2
def norm(t):
    t=t.replace('\u2011','-').replace('–',' – ').replace('„','').replace('“','').replace('”','').replace('»','').replace('«','').replace('"','')
    t=re.sub(r'\((\d)\)\s*','',t); t=re.sub(r'^\s*[–•-]\s*','',t)
    t=t.replace('*i','i').replace('*','')
    for a,b in AB: t=re.sub(a,b,t)
    t=t.replace('0 61 31 · 72 48 90','null, sechs, eins, drei, eins, – zweiundsiebzig, achtundvierzig, neunzig')
    t=re.sub(r'\([DAGN]\)|\+ ?[DAG]\b|\bAkk\b','',t)
    t=re.sub(r'\bUSamerikan','US-amerikan',t)
    for k,v in ACR.items(): t=re.sub(r'(?<![A-Za-zÄÖÜäöü])'+re.escape(k)+r'(?![A-Za-zäöü0-9])',v,t)
    for k,v in LW.items(): t=t.replace(k,v)
    t=re.sub(r'(\d{1,2})[:.](\d\d)(?= ?(?:Uhr|bis|und|–))',lambda m:card(int(m[1])).replace('eins','ein')+' Uhr'+(' '+card(int(m[2])) if int(m[2]) else ''),t); t=re.sub(r'(Uhr(?: [a-zäöüß]+)?) Uhr',r'\1',t)
    t=re.sub(r'\b(1[89]\d\d|20\d\d)/(\d\d)\b',lambda m:year(int(m[1]))+' '+card(int(m[2])),t)
    t=re.sub(r'\b(\d+)er[- ](Jahre)',lambda m:card(int(m[1]))+'er '+m[2],t)
    t=re.sub(r'\b(\d+)-[Jj]ährig',lambda m:card(int(m[1])).capitalize()+'jährig',t); t=re.sub(r'\b(\d+)- (bis|oder|und)',lambda m:card(int(m[1]))+' '+m[2],t)
    t=re.sub(r'\b(\d{1,2})\. (?=(?:bis|Januar|Februar|März|April|Mai|Juni|Juli|August|September|Oktober|November|Dezember|Jahrhundert|Stock|Semester|Studium|Klasse|Lebensjahr|Student|Platz|Mal|Monat))',lambda m:ordi(int(m[1]),'te' if re.search(r'[Jj]eder $',t[:m.start()]) else 'ten')+' ',t)
    t=re.sub(r'\b(1[1-9]\d\d)\b(?![.,]\d)(?! (?:'+U+'))',lambda m:year(int(m[1])),t)
    t=re.sub(r'\d+(?:\.\d{3})+(?:,\d+)?|\d+,\d+|\d+',num,t)
    t=t.replace('%',' Prozent').replace('€',' Euro').replace('&',' und ').replace('°C',' Grad Celsius').replace('°',' Grad')
    t=re.sub(r'(?<=[A-Za-zäöüß])/(?=[A-Za-zÄÖÜ])',', ',t).replace('/',', ').replace('…',', ').replace('·',', ').replace('_',' ')
    t=re.sub(r'\s+([,.!?;:])',r'\1',t); t=re.sub(r'([,;:])(?:\s*[,;:])+',r'\1',t); t=re.sub(r'\s+',' ',t).strip(' ,;')
    if t and t[-1] not in '.!?': t+='.'
    return t
if __name__=='__main__':
    import json
    G=json.load(open('tools/texts.json')); seen=set(); rest=[]
    for g in G:
        for k,s,v in G[g]:
            if skip(s): rest.append(s); continue
            n=norm(s)
            if re.search(r'\d',s) or re.search(r'[A-ZÄÖÜ]{2,}|\w\.\w|[/_+=→·]',s): seen.add((s,n))
    seen=sorted(seen,key=lambda x:x[0]); print(len(seen),'mit Ziffern/Kürzeln;',len(rest),'mit Vietnamesisch'); 
    import random; random.seed(3)
    for a,b in random.sample(seen,45): print('-',a[:150],'\n   =>',b[:230])
    print([ (a,b) for a,b in seen if re.search(r'\d|[/+=→]',b)][:10]); print(rest[:12])
