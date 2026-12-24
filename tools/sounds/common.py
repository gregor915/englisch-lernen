# Liest phrases.txt und macht daraus Lautfolgen: richtig und mit typisch deutschem Fehler.
import os,re
HERE=os.path.dirname(os.path.abspath(__file__))
base=lambda p:re.sub(r"\d","",p)
FAMILY={"th":("TH","DH"),"w":("W",),"v":("V",),"r":("R","ER"),"er":("ER",),"ih":("IH",),"iy":("IY",),"uh":("UH",),"s":("S",),"sch":("S",),"z":("Z",),"ae":("AE",),"jh":("JH",),"ng":("NG",)}
def wrongs(kind,p):  # [(Fehler, Laute stattdessen)]
    b,s=base(p),p[len(base(p)):]
    return {"th":[("th-s",["S"]),("th-t",["T"])] if b=="TH" else [("th-d",["D"]),("th-z",["Z"])],"w":[("w-v",["V"])],"v":[("v-f",["F"]),("v-w",["W"])],
      "r":[("r-weg",[] if b=="R" else ["AH"+s])],"er":[("r-weg",["EH1"])],"ih":[("i-lang",["IY"+s])],"iy":[("i-kurz",["IH"+s])],"uh":[("u-lang",["UW"+s])],"s":[("s-z",["Z"])],"sch":[("s-sch",["SH"])],"z":[("z-s",["S"]),("z-ts",["T","S"])],
      "ae":[("a-e",["EH"+s])],"jh":[("j-tsch",["CH"])],"ng":[("ng-k",["NG","K"]),("ng-g",["NG","G"])],"hart":[("ende-hart",[{"D":"T","B":"P","G":"K","Z":"S"}.get(b,b)])]}[kind]
def lexicon(path):
    lex={"live":["L","IH1","V"]}  # wohnen, nicht „live“
    for l in open(path,encoding="utf-8"):
        w,*p=l.split(); lex.setdefault(re.sub(r"\(\d+\)$","",w).lower(),p)
    return lex
def load(lex):
    out=[]
    for line in open(f"{HERE}/phrases.txt",encoding="utf-8"):
        if line[0]=="#" or not line.strip(): continue
        unit,marked,de=(x.strip() for x in line.split("|")); phones=[];checks=[];text="";n=0
        for wi,word in enumerate(marked.split()):
            plain=re.sub(r"\[(\w+):\w+\]",r"\1",word); ph=lex[plain.lower()]; at=len(text)+(1 if wi else 0); text+=(" " if wi else "")+plain; pos=0;done=0
            for m in re.finditer(r"\[(\w+):(\w+)\]|(\w|')",word):
                if not m[2]: pos+=1; continue
                k=m[2]; i=len(ph)-1 if k=="hart" else (max if k=="r" else min)(i for i,p in enumerate(ph) if base(p) in FAMILY[k])
                checks.append(dict(at=at+pos,len=len(m[1]),phone=len(phones)+i,alts=wrongs(k,ph[i]))); pos+=len(m[1])
            phones=phones+ph
        out.append(dict(unit=unit,en=text,de=de,phones=phones,checks=checks))
    return out
def spoken(items):  # alles, was die Teststimmen sagen: (Nummer, Fehler oder ok, Laute)
    for n,x in enumerate(items):
        yield n,"ok",x["phones"]
        for c,ch in enumerate(x["checks"]):
            for name,new in ch["alts"]: yield n,f"{c}:{name}",x["phones"][:ch["phone"]]+new+x["phones"][ch["phone"]+1:]
