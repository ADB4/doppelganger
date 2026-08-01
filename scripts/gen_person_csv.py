#!/usr/bin/env python3
"""gen_person_csv.py - Deterministic generator for person_32768.csv"""
import csv, hashlib, random, re, unicodedata
from collections import Counter

SEED=32768; N=32768; OUT="person_32768.csv"
HDR=["first_name","middle_name","last_name","email","country","date_of_birth","phone","bio"]
DOMS=["example.com","example.org","example.net","test.com"]
rng=random.Random(SEED)

def strip_acc(s):
    return ''.join(c for c in unicodedata.normalize('NFD',s) if unicodedata.category(c)!='Mn')
def has_accent(s): return s!=strip_acc(s)
def has_accent_name(row):
    for f in ("first_name","middle_name","last_name"):
        v=row.get(f,"")
        if v and has_accent(v): return True
    return False
def phone_digits(p): return re.sub(r'\D','',p)
def is_leap(y): return (y%4==0 and y%100!=0) or y%400==0

CANON=[
 dict(first_name="John",middle_name="Michael",last_name="Smith",email="john.smith@example.com",country="US",date_of_birth="1985-03-12",phone="(512) 555-0143",bio="Backend engineer who loves trail running and running database benchmarks."),
 dict(first_name="Jane",middle_name="",last_name="Smithson",email="janes@example.com",country="UK",date_of_birth="1990-07-24",phone="+44 7700 900123",bio="Data analyst who runs marathons and wrote a book on statistics."),
 dict(first_name="Jon",middle_name="",last_name="Smythe",email="jon.smythe@test.com",country="UK",date_of_birth="1978-11-02",phone="+44 20 7946 0958",bio="Retired blacksmith who now teaches metalworking classes."),
 dict(first_name="Sarah",middle_name="Anne",last_name="Johnson",email="sarah.j@example.com",country="US",date_of_birth="1992-01-30",phone="512.555.0143",bio="Pediatric nurse who volunteers at an animal shelter."),
 dict(first_name="Jonatan",middle_name="José",last_name="Schmidt",email="jschmidt@test.com",country="DE",date_of_birth="1988-05-17",phone="",bio="Studied engineering in München and enjoys café culture and chess."),
]

PL=dict(Smith=512,Smyth=64,Smythe=32,Smithson=48,Smitt=8,Smid=16,Schmidt=96,Schmitt=24,Johnson=384,Johansson=40,Jonsson=24,Jansen=32)
PF=dict(John=256,Jon=48,Jhon=8,Johan=24,Johann=16,Jonathan=96,Jonatan=12,Juan=80,Katherine=64,Catherine=56,Kathryn=32,Katharina=12)
_cl=Counter(r["last_name"] for r in CANON)
_cf=Counter(r["first_name"] for r in CANON)

RSUR="Williams Brown Jones Davis Wilson Moore Taylor Anderson Thomas Jackson White Harris Martin Thompson Garcia Martinez Robinson Clark Rodriguez Lewis Lee Walker Hall Allen Young Hernandez King Wright Lopez Hill Scott Green Adams Baker Gonzalez Nelson Carter Mitchell Perez Roberts Turner Phillips Campbell Parker Evans Edwards Collins Stewart Sanchez Morris Rogers Reed Cook Morgan Bell Murphy Bailey Rivera Cooper Richardson Cox Howard Ward Torres Peterson Gray Ramirez James Watson Brooks Kelly Sanders Price Bennett Wood Barnes Ross Henderson Coleman Jenkins Perry Powell Long Patterson Hughes Flores Washington Butler Simmons Foster Gonzales Bryant Alexander Russell Griffin Diaz Hayes Myers Ford Hamilton Graham Sullivan Wallace Woods Cole West Jordan Owens Reynolds Fisher Ellis Harrison Gibson McDonald Cruz Marshall Ortiz Gomez Murray Freeman Wells Webb Simpson Stevens Tucker Porter Hunter Hicks Crawford Henry Boyd Mason Morales Kennedy Warren Dixon Ramos Reyes Burns Gordon Shaw Holmes Rice Robertson Hunt Black Daniels Palmer Mills Nichols Grant Knight Ferguson Rose Stone Hawkins Dunn Perkins Hudson Spencer Gardner Stephens Payne Pierce Berry Matthews Arnold Wagner Willis Ray Watkins Olson Carroll Duncan Snyder Hart Cunningham Bradley Lane Andrews Ruiz Harper Fox Riley Armstrong Carpenter Weaver Greene Lawrence Elliott Chavez Sims Austin Peters Kelley Franklin Lawson Fields Gutierrez Ryan Schmitz Carr Vasquez Castillo Wheeler Chapman Oliver Montgomery Richards Williamson Johnston Banks Meyer Bishop McCoy Howell Alvarez Morrison Hansen Fernandez Garza Harvey Little Burton Stanley Nguyen George Jacobs Reid Kim Fuller Lynch Dean Gilbert Garrett Romero Welch Larson Frazier Burke Hanson Day Mendoza Moreno Bowman Medina Fowler Brewer Hoffman Carlson Silva Pearson Holland Douglas Fleming Jensen Vargas Byrd Davidson Hopkins May Terry Herrera Wade Soto Walters Curtis Neal Caldwell Lowe Jennings Barnett Graves Jimenez Horton Shelton Barrett Obrien Castro Sutton Gregory McKinney Lucas Miles Craig Chambers Holt Lambert Fletcher Watts Bates Hale Rhodes Pena Beck Newman Haynes McDaniel Mendez Bush Vaughn Parks Dawson Santiago Norris Hardy Love Steele Curry Powers Schultz Barker Guzman Page Munoz Ball Keller Chandler Weber Leonard Walsh".split()
RSUR=[s for s in RSUR if s not in PL]
assert len(RSUR)>=300, f"surnames {len(RSUR)}"

RFIRST="James Robert Michael William David Richard Joseph Thomas Christopher Charles Daniel Matthew Anthony Mark Steven Paul Andrew Joshua Kenneth Kevin Brian George Timothy Ronald Edward Jason Jeffrey Ryan Jacob Gary Nicholas Eric Stephen Larry Justin Scott Brandon Benjamin Samuel Raymond Gregory Frank Alexander Patrick Jack Dennis Jerry Tyler Aaron Nathan Henry Peter Douglas Zachary Kyle Noah Ethan Dylan Logan Caleb Lucas Mason Oliver Elijah Aiden Liam Owen Sebastian Leo Adrian Miles Marcus Felix Hugo Oscar Arthur Victor Max Carl Ivan Albert Alfred Francis Eugene Harold Warren Lawrence Russell Vincent Philip Bobby Gerald Ralph Bruce Roy Louis Alan Wayne Keith Terry Fredrick Clifford Neil Walter Mary Patricia Jennifer Linda Barbara Elizabeth Susan Jessica Margaret Dorothy Lisa Nancy Karen Betty Helen Sandra Donna Carol Ruth Sharon Michelle Laura Kimberly Deborah Stephanie Cynthia Amy Angela Melissa Brenda Anna Pamela Emma Nicole Samantha Rachel Christine Carolyn Janet Olivia Grace Victoria Natalie Sophia Isabella Mia Charlotte Amelia Harper Evelyn Abigail Emily Ella Madison Scarlett Aria Chloe Penelope Layla Riley Zoey Nora Lily Eleanor Hannah Lillian Addison Aubrey Ellie Stella Natasha Diana Valerie Teresa Gloria Irene Jean Cheryl Mildred Heather Theresa Alice Julia Rose Doris Marilyn Andrea Katrina Sara Judith Virginia Wanda Bonnie Tammy Tina Ingrid Bianca".split()
RFIRST=list(dict.fromkeys(n for n in RFIRST if n not in PF))
assert len(RFIRST)>=200, f"firsts {len(RFIRST)}"

ACC_FN="François Renée André Léa Émile Noël Hélène Gérard Céline Élodie Stéphane Raphaël Benoît Thérèse José María Jesús Ramón Andrés Inés Tomás João Antônio Luís Jürgen Günther Björn Käthe Rüdiger Zoë Søren Ülker Renê Pål Ágnes Ísabel Ángel Desiré Håkan Lörinc".split()
ACC_LN="Müller Böhm Schröder Krämer Köhler Bühler Jäger Lefèvre Pérez Côté Hébert Gagné García López González Martínez Hernández Sánchez Rodríguez Gómez Díaz Álvarez Fernández Gonçalves Guzmán Núñez Jiménez Flörke Weiß Größe".split()
ACC_MN="José María François André René Ángel Inés Ramón Émile Noël Søren Björn Jürgen Luís Thérèse Raphaël".split()
MID_POOL="Michael Anne Marie Lee James Lynn Grace Ray Elizabeth Rose William Jean May Louise David Thomas Nicole Paige Scott Paul Beth Hope Claire Faith Brook Jade Sage Quinn Blake Drew Lane Reed Cole Dean Hugh Kent Dale Earl Gene Neil Todd Wade Brent Clark".split()

CD=dict(US=13056,UK=3917,DE=2611,FR=2294,BR=1958,IN=1958,JP=1632,MX=1632,ES=1306,CA=980,AU=980)
MINOR="NZ ZA SG KR NL SE NO DK FI CH AT BE PT PL IE IL AR CL CO PH".split()
_rem=N-128-sum(CD.values())
for i,c in enumerate(MINOR): CD[c]=_rem//len(MINOR)+(1 if i<_rem%len(MINOR) else 0)
assert sum(CD.values())==N-128
ACNT={"FR","DE","BR","ES","MX"}

US_AC="212 213 312 415 512 617 702 713 718 214 303 404 503 602 619 650 720 805 818 858 914 917 925 949 972".split()
UK_PFX=[("7700","900"),("20","7946 0"),("113","496 0"),("114","496 0"),("115","496 0"),("116","496 0"),("117","496 0"),("118","496 0"),("121","496 0"),("131","496 0"),("141","496 0"),("161","496 0")]
CC_MAP={"BR":"55","IN":"91","JP":"81","MX":"52","ES":"34","CA":"1","AU":"61","NZ":"64","ZA":"27","SG":"65","KR":"82","NL":"31","SE":"46","NO":"47","DK":"45","FI":"358","CH":"41","AT":"43","BE":"32","PT":"351","PL":"48","IE":"353","IL":"972","AR":"54","CL":"56","CO":"57","PH":"63"}

def fmt_us(ac,ln,f):
    return [f"({ac}) 555-{ln}",f"{ac}-555-{ln}",f"{ac}.555.{ln}",f"+1 {ac} 555 {ln}",f"{ac}555{ln}"][f]

def mk_phone(r,cty,used):
    for _ in range(500):
        if cty in ("US","CA"):
            ac=r.choice(US_AC);ln=f"{r.randint(0,9999):04d}";p=fmt_us(ac,ln,r.randint(0,4))
        elif cty=="UK":
            cc,px=r.choice(UK_PFX);sf=f"{r.randint(0,999):03d}";p=f"+44 {cc} {px}{sf}"
        elif cty=="DE":
            p=f"+49 30 555{r.randint(0,99999):05d}"
        elif cty=="FR":
            p=f"+33 1 55 {r.randint(10,99)} {r.randint(10,99)} {r.randint(10,99)}"
        else:
            c=CC_MAP.get(cty,"99");p=f"+{c} 555 {r.randint(100,999)} {r.randint(1000,9999)}"
        d=phone_digits(p)
        if d not in used: return p
    return p

def mk_email_name(r,fn,ln,used,uscore=False):
    d=r.choice(DOMS)
    fl=re.sub(r'[^a-z]','',strip_acc(fn).lower()) or "user"
    ll=re.sub(r'[^a-z]','',strip_acc(ln).lower()) or "person"
    sep='_' if uscore else '.'
    pats=[f"{fl}{sep}{ll}",f"{fl[0]}{sep}{ll}",f"{fl}{sep}{ll[0]}",f"{fl}{sep}{r.randint(10,99)}"]
    loc=r.choice(pats);e=f"{loc}@{d}";a=0
    while e in used: a+=1;e=f"{loc}{a}@{d}"
    return e

def mk_email_unrel(r,used,uscore=False):
    d=r.choice(DOMS);n=r.randint(10000,99999)
    if uscore: loc=f"id_{n}"
    else: loc=f"id{n}"
    e=f"{loc}@{d}";a=0
    while e in used:
        a+=1
        if uscore: e=f"id_{n+a}@{d}"
        else: e=f"id{n+a}@{d}"
    return e

B_BS=["Retired blacksmith who now teaches metalworking classes.","Works as a blacksmith creating custom ironwork for local businesses.","Trained as a blacksmith in the traditional style and sells handmade tools.","Passionate blacksmith who demonstrates forging techniques at county fairs.","A skilled blacksmith known for ornamental gate designs.","Apprenticed as a blacksmith before switching to software development."]
B_LS=["Licensed locksmith who also repairs vintage safes.","Runs a mobile locksmith service and enjoys woodworking on weekends.","Worked as a locksmith for ten years before opening a hardware store.","Trained locksmith specializing in antique lock restoration."]
B_AS=["Volunteers at an animal shelter every Saturday morning.","Founded a local animal shelter that has rescued over 500 pets.","Donates regularly to the community animal shelter.","Works part-time at an animal shelter while finishing a nursing degree.","Walks dogs at the nearby animal shelter on weekends.","Helped build a new wing for the city animal shelter last year."]
B_R2=["Enjoys trail running and running local charity races on weekends.","Loves running marathons and also running workshops on fitness.","Spends mornings running intervals and evenings running errands around town.","Took up running after college and now coaches a running club.","Known for running ultramarathons and running community fundraising events.","Passionate about running technology demos and running half-marathons."]
B_R1=["An avid runner who competes in local 10K races.","Runs a small consulting business from a home office.","Completed a marathon last year and now runs coaching sessions.","Enjoys weekend runs along the river trail.","Runs the IT department at a mid-sized manufacturing firm.","A dedicated runner training for an upcoming triathlon.","Runs a popular food blog and reviews local restaurants.","Morning runner who also volunteers at community events."]
B_AW=["Enjoys visiting the café down the street every morning.","Updated their résumé after completing an advanced certification.","Studied abroad in München for a semester.","Traveled to Zürich for a technology conference last year.","Lived in São Paulo for three years working in finance.","Spent a summer working in a café in Paris.","Dreams of retiring to a quiet café in the countryside.","Earned a diplôme from a prestigious French university.","Regularly visits art galleries in Düsseldorf.","Collects café memorabilia from around the world."]
B_GEN=["Software engineer specializing in cloud architecture and distributed systems.","Teacher who loves reading mystery novels and tending a vegetable garden.","Graphic designer with a passion for typography and hand-lettering.","Marketing analyst who plays guitar in a weekend cover band.","Retired accountant who now paints landscapes in watercolor.","Freelance writer covering technology trends and startup culture.","Civil engineer who coaches youth soccer in the local league.","Nurse practitioner studying for a public health graduate degree.","Chef who trained in classical French cooking and specializes in pastry.","Mechanical engineer who builds model trains as a hobby.","High school history teacher and amateur genealogist.","Data scientist who volunteers teaching coding to teenagers.","Architect known for sustainable building designs.","Pharmacist who enjoys hiking and landscape photography.","Veterinarian specializing in exotic animal care.","Financial planner who writes a personal finance blog.","Librarian organizing community literacy programs.","Music teacher who performs in a local jazz ensemble.","Physical therapist and weekend rock climbing enthusiast.","Project manager with a love of board games and strategy puzzles.","Environmental scientist studying urban wildlife habitats.","Dentist who collects vintage comic books.","Journalist covering local politics and community events.","Real estate agent who restores classic cars in spare time.","Social worker dedicated to youth mentoring programs.","Electrician who builds custom furniture in a home workshop.","Biologist researching marine ecosystems and coral reef preservation.","Psychologist authoring a book on workplace stress management.","Police officer who volunteers as a youth basketball coach.","Pilot who flies small aircraft and teaches ground school."]

def generate():
    rows=[None]*N
    for i,c in enumerate(CANON): rows[i]=dict(c)
    # countries
    pool_c=[]
    for cty,cnt in sorted(CD.items()): pool_c.extend([cty]*cnt)
    for cc in [r["country"] for r in CANON]: pool_c.remove(cc)
    pool_c.extend([""]*128); assert len(pool_c)==N-5
    rng.shuffle(pool_c)
    for i in range(5,N): rows[i]={"country":pool_c[i-5]}
    # last names
    nc=list(range(5,N));rng.shuffle(nc);p=0
    for ln,tot in sorted(PL.items()):
        need=tot-_cl.get(ln,0)
        for _ in range(need): rows[nc[p]]["last_name"]=ln;p+=1
    for i in range(p,len(nc)): rows[nc[i]]["last_name"]=rng.choice(RSUR)
    # first names
    nc2=list(range(5,N));rng.shuffle(nc2);p2=0
    for fn,tot in sorted(PF.items()):
        need=tot-_cf.get(fn,0)
        for _ in range(need): rows[nc2[p2]]["first_name"]=fn;p2+=1
    for i in range(p2,len(nc2)):
        if "first_name" not in rows[nc2[i]]: rows[nc2[i]]["first_name"]=rng.choice(RFIRST)
    for i in range(5,N):
        if "first_name" not in rows[i]: rows[i]["first_name"]=rng.choice(RFIRST)
    # accented names
    canon_acc=sum(1 for i in range(5) if has_accent_name(rows[i]))
    need_acc=2048-canon_acc
    acc_cands=[i for i in range(5,N) if rows[i]["country"] in ACNT]
    rng.shuffle(acc_cands); acc_set=set(acc_cands[:need_acc])
    for i in acc_set: rows[i]["_wa"]=True
    # middle names
    canon_null_m=sum(1 for r in CANON if r["middle_name"]=="")
    need_null_m=20480-canon_null_m
    nc3=list(range(5,N));rng.shuffle(nc3);null_m=set(nc3[:need_null_m])
    for i in range(5,N):
        if i in null_m: rows[i]["middle_name"]=""
        elif rows[i].get("_wa"): rows[i]["middle_name"]=rng.choice(ACC_MN)
        else: rows[i]["middle_name"]=rng.choice(MID_POOL)
    for i in range(5,N):
        if rows[i].pop("_wa",False):
            if not has_accent_name(rows[i]):
                if rows[i]["first_name"] not in PF: rows[i]["first_name"]=rng.choice(ACC_FN)
                elif rows[i]["last_name"] not in PL: rows[i]["last_name"]=rng.choice(ACC_LN)
    def _fix_acc():
        cur=sum(1 for i in range(N) if has_accent_name(rows[i]))
        for _ in range(20000):
            if cur==2048: break
            if cur<2048:
                cands=[i for i in range(5,N) if not has_accent_name(rows[i]) and rows[i]["first_name"] not in PF and rows[i]["last_name"] not in PL]
                if not cands: break
                pick=rng.choice(cands)
                if rows[pick]["middle_name"]=="": rows[pick]["first_name"]=rng.choice(ACC_FN)
                else: rows[pick]["middle_name"]=rng.choice(ACC_MN)
            else:
                accs=[i for i in range(5,N) if has_accent_name(rows[i]) and rows[i]["first_name"] not in PF and rows[i]["last_name"] not in PL]
                if not accs: break
                pick=rng.choice(accs)
                if has_accent(rows[pick].get("first_name","")): rows[pick]["first_name"]=rng.choice(RFIRST)
                if has_accent(rows[pick].get("middle_name","")): rows[pick]["middle_name"]=rng.choice(MID_POOL) if rows[pick]["middle_name"] else ""
                if has_accent(rows[pick].get("last_name","")): rows[pick]["last_name"]=rng.choice(RSUR)
            cur=sum(1 for i in range(N) if has_accent_name(rows[i]))
    def _fix_planted():
        for nm,tgt in PL.items():
            cur=sum(1 for r in rows if r["last_name"]==nm)
            if cur<tgt:
                cands=[i for i in range(5,N) if rows[i]["last_name"] not in PL and rows[i]["last_name"] not in ACC_LN];rng.shuffle(cands)
                for i in cands[:tgt-cur]: rows[i]["last_name"]=nm
            elif cur>tgt:
                extras=[i for i in range(5,N) if rows[i]["last_name"]==nm];rng.shuffle(extras)
                for i in extras[:cur-tgt]: rows[i]["last_name"]=rng.choice(RSUR)
        for nm,tgt in PF.items():
            cur=sum(1 for r in rows if r["first_name"]==nm)
            if cur<tgt:
                cands=[i for i in range(5,N) if rows[i]["first_name"] not in PF and rows[i]["first_name"] not in ACC_FN];rng.shuffle(cands)
                for i in cands[:tgt-cur]: rows[i]["first_name"]=nm
            elif cur>tgt:
                extras=[i for i in range(5,N) if rows[i]["first_name"]==nm];rng.shuffle(extras)
                for i in extras[:cur-tgt]: rows[i]["first_name"]=rng.choice(RFIRST)
    _fix_acc();_fix_planted();_fix_acc();_fix_planted();_fix_acc()
    # dates
    ALL_Y=list(range(1940,2009));LEAPS=[y for y in ALL_Y if is_leap(y)]
    canon_yrs={int(r["date_of_birth"].split("-")[0]) for r in CANON if r["date_of_birth"]}
    nc4=list(range(5,N));rng.shuffle(nc4);null_d=set(nc4[:256]);dated=nc4[256:];dp=0
    for y in ALL_Y:
        if y not in canon_yrs:
            while True:
                m=rng.randint(1,12);dm=[31,28+(1 if is_leap(y) else 0),31,30,31,30,31,31,30,31,30,31];d=rng.randint(1,dm[m-1])
                if not (m==2 and d==29): break
            rows[dated[dp]]["date_of_birth"]=f"{y}-{m:02d}-{d:02d}";dp+=1
    for _ in range(32):
        ly=rng.choice(LEAPS);rows[dated[dp]]["date_of_birth"]=f"{ly}-02-29";dp+=1
    for i in range(dp,len(dated)):
        while True:
            y=int(rng.gauss(1986,12))
            if 1940<=y<=2008: break
        while True:
            m=rng.randint(1,12);dm=[31,28+(1 if is_leap(y) else 0),31,30,31,30,31,31,30,31,30,31];d=rng.randint(1,dm[m-1])
            if not (m==2 and d==29): break
        rows[dated[i]]["date_of_birth"]=f"{y}-{m:02d}-{d:02d}"
    for i in null_d: rows[i]["date_of_birth"]=""
    # phones
    canon_null_p=sum(1 for r in CANON if r["phone"]=="")
    need_null_p=1024-canon_null_p
    nc5=list(range(5,N));rng.shuffle(nc5);null_p=set(nc5[:need_null_p])
    phone_pool=[i for i in nc5 if i not in null_p]
    used_pd=set()
    for r in CANON:
        if r["phone"]: used_pd.add(phone_digits(r["phone"]))
    canon_pd=phone_digits(CANON[0]["phone"])
    pair_idx=phone_pool[:126];rest_idx=phone_pool[126:]
    pair_seqs=set();pair_seqs.add(canon_pd)
    PAIR_FMTS=[0,1,2,4]
    for p in range(63):
        ia,ib=pair_idx[p*2],pair_idx[p*2+1]
        while True:
            ac=rng.choice(US_AC);ln=f"{rng.randint(0,9999):04d}";ds=f"{ac}555{ln}"
            if ds not in pair_seqs and ds not in used_pd:
                pair_seqs.add(ds);used_pd.add(ds);used_pd.add(f"1{ds}");break
        fa,fb=rng.sample(PAIR_FMTS,2)
        rows[ia]["phone"]=fmt_us(ac,ln,fa);rows[ib]["phone"]=fmt_us(ac,ln,fb)
    for i in rest_idx:
        cty=rows[i]["country"] or "US";ph=mk_phone(rng,cty,used_pd);rows[i]["phone"]=ph;used_pd.add(phone_digits(ph))
    for i in null_p: rows[i]["phone"]=""
    for i in range(5,N):
        if "phone" not in rows[i]:
            cty=rows[i]["country"] or "US";ph=mk_phone(rng,cty,used_pd);rows[i]["phone"]=ph;used_pd.add(phone_digits(ph))
    # emails
    used_e={r["email"] for r in CANON}
    nc6=list(range(5,N));rng.shuffle(nc6)
    both_i=nc6[:248];unrel_i=nc6[248:1016];uscore_i=nc6[1016:2816];dup_i=nc6[2816:2832];reg_i=nc6[2832:]
    for p in range(8):
        ia,ib=dup_i[p*2],dup_i[p*2+1]
        e=mk_email_name(rng,rows[ia]["first_name"],rows[ia]["last_name"],used_e)
        rows[ia]["email"]=e;rows[ib]["email"]=e;used_e.add(e)
    for i in both_i:
        if "email" not in rows[i]: e=mk_email_unrel(rng,used_e,uscore=True);rows[i]["email"]=e;used_e.add(e)
    for i in unrel_i:
        if "email" not in rows[i]: e=mk_email_unrel(rng,used_e,uscore=False);rows[i]["email"]=e;used_e.add(e)
    for i in uscore_i:
        if "email" not in rows[i]: e=mk_email_name(rng,rows[i]["first_name"],rows[i]["last_name"],used_e,uscore=True);rows[i]["email"]=e;used_e.add(e)
    for i in reg_i:
        if "email" not in rows[i]: e=mk_email_name(rng,rows[i]["first_name"],rows[i]["last_name"],used_e);rows[i]["email"]=e;used_e.add(e)
    for i in range(5,N):
        if "email" not in rows[i]: e=mk_email_name(rng,rows[i]["first_name"],rows[i]["last_name"],used_e);rows[i]["email"]=e;used_e.add(e)
    # bios
    nc7=list(range(5,N));rng.shuffle(nc7);null_b=set(nc7[:512]);bio_pool=nc7[512:];bp=0
    for _ in range(95):  rows[bio_pool[bp]]["bio"]=rng.choice(B_BS);bp+=1
    for _ in range(32):  rows[bio_pool[bp]]["bio"]=rng.choice(B_LS);bp+=1
    for _ in range(127): rows[bio_pool[bp]]["bio"]=rng.choice(B_AS);bp+=1
    for _ in range(63):  rows[bio_pool[bp]]["bio"]=rng.choice(B_R2);bp+=1
    for _ in range(1936):rows[bio_pool[bp]]["bio"]=rng.choice(B_R1);bp+=1
    for _ in range(3225):rows[bio_pool[bp]]["bio"]=rng.choice(B_AW);bp+=1
    for i in range(bp,len(bio_pool)): rows[bio_pool[i]]["bio"]=rng.choice(B_GEN)
    for i in null_b: rows[i]["bio"]=""
    for i in range(5,N):
        if "bio" not in rows[i]: rows[i]["bio"]=rng.choice(B_GEN)
    # write
    with open(OUT,"w",newline="",encoding="utf-8") as f:
        w=csv.DictWriter(f,fieldnames=HDR,extrasaction="ignore",quoting=csv.QUOTE_MINIMAL)
        w.writeheader()
        for r in rows: w.writerow(r)
    # ASSERTIONS
    print("Running assertions...")
    with open(OUT,"r",newline="",encoding="utf-8") as f: rr=list(csv.DictReader(f))
    assert len(rr)==N,f"rows {len(rr)}"
    for i,c in enumerate(CANON):
        for fld in HDR: assert rr[i][fld]==c[fld],f"canon {i} {fld}"
    print("  ok canonical")
    lc=Counter(r["last_name"] for r in rr)
    for nm,tgt in PL.items(): assert lc.get(nm,0)==tgt,f"last '{nm}': {lc.get(nm,0)}!={tgt}"
    print("  ok surnames")
    fc=Counter(r["first_name"] for r in rr)
    for nm,tgt in PF.items(): assert fc.get(nm,0)==tgt,f"first '{nm}': {fc.get(nm,0)}!={tgt}"
    print("  ok first names")
    assert sum(1 for r in rr if r["middle_name"]=="")==20480,"mid"
    assert sum(1 for r in rr if r["phone"]=="")==1024,"phone"
    assert sum(1 for r in rr if r["bio"]=="")==512,"bio"
    assert sum(1 for r in rr if r["date_of_birth"]=="")==256,"dob"
    assert sum(1 for r in rr if r["country"]=="")==128,"country"
    print("  ok NULLs")
    pdm={}
    for i,r in enumerate(rr):
        if r["phone"]: d=phone_digits(r["phone"]);pdm.setdefault(d,[]).append(i)
    pairs=sum(1 for v in pdm.values() if len(v)==2)
    assert sum(1 for v in pdm.values() if len(v)>2)==0,"triples"
    assert pairs==64,f"phone pairs {pairs}"
    assert phone_digits(rr[0]["phone"])==phone_digits(rr[3]["phone"]),"canon pair"
    print("  ok phones")
    uc=sum(1 for r in rr if "_" in r["email"].split("@")[0])
    assert uc==2048,f"underscore {uc}"
    unr=0
    for r in rr:
        loc=r["email"].split("@")[0].lower()
        fn=re.sub(r'[^a-z]','',strip_acc(r["first_name"]).lower())
        ln=re.sub(r'[^a-z]','',strip_acc(r["last_name"]).lower())
        if fn and ln and fn[:3] not in loc and ln[:3] not in loc: unr+=1
    assert unr==1024,f"unrelated {unr}"
    ec=Counter(r["email"] for r in rr)
    dp_e=sum(1 for v in ec.values() if v==2)
    assert dp_e==8,f"dup pairs {dp_e}"
    assert all(v<=2 for v in ec.values()),"email >2"
    print("  ok emails")
    anc=sum(1 for r in rr if has_accent_name(r))
    assert anc==2048,f"accent names {anc}"
    print("  ok accents")
    nnb=[r["bio"] for r in rr if r["bio"]]
    assert sum(1 for b in nnb if "blacksmith" in b.lower())==96,"bs"
    assert sum(1 for b in nnb if "locksmith" in b.lower())==32,"ls"
    assert sum(1 for b in nnb if "animal shelter" in b.lower())==128,"as"
    r2c=sum(1 for b in nnb if len(re.findall(r'\brunning\b',b,re.I))>=2)
    assert r2c==64,f"running2 {r2c}"
    rfc=sum(1 for b in nnb if re.search(r'\brun\b|\bruns\b|\brunning\b|\brunner\b',b,re.I))
    print(f"  run-family: {rfc}")
    assert rfc>=1800,f"rf {rfc}"
    abc_a=sum(1 for b in nnb if any(has_accent(w) for w in b.split()))
    pct=abc_a/len(nnb)*100
    print(f"  accent bios: {abc_a} ({pct:.1f}%)")
    assert 8<=pct<=12,f"abp {pct}"
    print("  ok bios")
    dr=[r for r in rr if r["date_of_birth"]]
    yrs=[int(r["date_of_birth"].split("-")[0]) for r in dr]
    yc=Counter(yrs)
    for y in range(1940,2009): assert yc.get(y,0)>=1,f"yr {y}"
    f29=sum(1 for r in dr if r["date_of_birth"].endswith("-02-29"))
    assert f29==32,f"feb29 {f29}"
    print("  ok dates")
    cc2=Counter(r["country"] for r in rr)
    for c in ["US","UK","DE","FR","BR","IN","JP","MX","ES","CA","AU"]: print(f"  {c}: {cc2.get(c,0)}")
    print(f"  NULL: {cc2.get('',0)}")
    for r in rr:
        assert r["first_name"],"fn"
        assert r["last_name"],"ln"
        assert r["email"],"em"
    print("  ok NOT NULL")
    with open(OUT,"rb") as f: h=hashlib.sha256(f.read()).hexdigest()
    print(f"  SHA-256: {h}")
    print("ALL PASSED")
    return rfc,abc_a,cc2,h

if __name__=="__main__": generate()
