# App-Sätze mit th von Kokoro: richtig, und mit deutschem Akzent an zufälligen Stellen (jede Stelle ist bekannt)
import json,re,sys,os,random,numpy as np,sherpa_onnx,soundfile as sf
sys.path.insert(0,os.path.join(os.path.dirname(os.path.abspath(__file__)),".."))
from common import base,lexicon
part,parts=int(sys.argv[1]),int(sys.argv[2]); LEX=lexicon("kws/en.phone"); LEX.update(a=["AH0"],the=["DH","AH0"],to=["T","AH0"])
V=dict(AA="ɑ",AE="æ",AH="ʌ",AO="ɔ",AW="W",AY="I",EH="ɛ",EY="A",IH="ɪ",IY="i",OW="O",OY="Y",UH="ʊ",UW="u"); C=dict(B="b",CH="ʧ",D="d",DH="ð",F="f",G="ɡ",HH="h",JH="ʤ",K="k",L="l",M="m",N="n",NG="ŋ",P="p",R="ɹ",S="s",SH="ʃ",T="t",TH="θ",V="v",W="w",Y="j",Z="z",ZH="ʒ")
def ipa(ph):
    o=[]
    for p in ph:
        b,s=base(p),p[len(base(p)):]
        if b=="ER": o+=["ˈ","ɜ","ɹ"] if s=="1" else ["ə","ɹ"]
        elif b in V: o+=(["ˈ"] if s=="1" else [])+["ə" if b=="AH" and s=="0" else V[b]]
        else: o.append(C[b])
    return " ".join(o)
def slips(w):  # Stelle → Ersatz
    r={}
    for i,p in enumerate(w):
        b,s=base(p),p[len(base(p)):]; last=i==len(w)-1; nx=base(w[i+1]) if not last else ""
        if b=="TH": r[i]=[["S"],["T"]]
        elif b=="DH": r[i]=[["D"],["Z"]]
        elif b=="W": r[i]=[["V"]]
        elif b=="V": r[i]=[["F"]] if last else [["W"],["F"]]
        elif b=="R" and i and base(w[i-1]) in V: r[i]=[[]]
        elif b=="ER": r[i]=[["AH0"]] if s=="0" else [["EH1"]]
        elif b=="IH" and s=="1": r[i]=[["IY1"]]
        elif b=="IY" and s=="1": r[i]=[["IH1"]]
        elif b=="AE": r[i]=[["EH"+s]]
        elif b=="JH": r[i]=[["CH"]]
        elif b in "DBGZ" and last and base(w[i-1]) in V: r[i]=[[dict(D="T",B="P",G="K",Z="S")[b]]]
        elif b=="S" and i==0 and nx in V: r[i]=[["Z"]]
        elif b=="S" and i==0 and nx in("T","P"): r[i]=[["SH"]]
        elif b=="Z" and i==0: r[i]=[["T","S"]]
        elif b=="NG" and last: r[i]=[["NG","K"]]
        elif b=="UH": r[i]=[["UW"+s]]
        elif b=="AH" and s=="1": r[i]=[["AA1"]]
    return r
R=random.Random(8); jobs=[]
TT=[]
for t in json.load(open("sent2.json")):
    ws=re.findall(r"[a-z']+",t.lower().replace("’","'"))
    if ws and len(ws)<9 and all(w in LEX for w in ws) and any("TH" in LEX[w] for w in ws): TT.append(t)
R.shuffle(TT); TT=TT[:150]; print(len(TT))
for n,t in enumerate(TT):
    ws=re.findall(r"[a-z']+",t.lower().replace("’","'"))
    if not ws or any(w not in LEX for w in ws) or re.search(r"\d",t): continue
    for v in R.sample([2,16,4,11,9,14],2):
        for mode in ("ok","de"):
            say=[];ph=[];lab=[]
            for wi,w in enumerate(ws):
                p=LEX[w]; sl=slips(p) if mode=="de" else {}; q=[]
                for i,x in enumerate(p):
                    hit=i in sl and R.random()<(.8 if x=="TH" else .3); q+=R.choice(sl[i]) if hit else [x]; ph.append(x); lab.append((wi,0 if hit else 2,"".join([])))
                say.append(ipa(q))
            jobs.append(dict(id=f"{n}_{mode}_{v}",text=t,words=ws,say=say,ph=ph,lab=[(a,b) for a,b,_ in lab],v=v))
json.dump(jobs,open("gtent.json","w"))
name=lambda i:"q"+"".join(chr(97+int(d)) for d in f"{i:05d}"); uniq={}
for j in jobs:
    for s in j["say"]: uniq.setdefault(s,name(len(uniq)))
os.makedirs("gt",exist_ok=True); open(f"gt/lex{part}.txt","w").write("".join(f"{v} {k}\n" for k,v in uniq.items()))
m="../tts/kokoro-multi-lang-v1_0"; k=sherpa_onnx.OfflineTtsKokoroModelConfig(model=f"{m}/model.onnx",voices=f"{m}/voices.bin",tokens=f"{m}/tokens.txt",data_dir=f"{m}/espeak-ng-data",dict_dir=f"{m}/dict",lexicon=f"gt/lex{part}.txt")
tts=sherpa_onnx.OfflineTts(sherpa_onnx.OfflineTtsConfig(model=sherpa_onnx.OfflineTtsModelConfig(kokoro=k,num_threads=1)))
for i,j in enumerate(jobs):
    f=f"gt/{j['id']}.wav"
    if i%parts!=part or os.path.exists(f): continue
    r=tts.generate(" ".join(uniq[s] for s in j["say"])+".",sid=j["v"],speed=.9); a=np.array(r.samples,np.float32); sf.write(f,a/np.abs(a).max()*.6,r.sample_rate)
print("fertig",part,len(jobs))
