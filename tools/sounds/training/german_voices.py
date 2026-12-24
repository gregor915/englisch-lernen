# Viele deutsche Stimmen lesen App-Sätze mit deutschen Lauten
import json,re,numpy as np,soundfile as sf,onnxruntime as o,random,sys,os
sys.path.insert(0,os.path.join(os.path.dirname(os.path.abspath(__file__)),".."))
from common import base,lexicon
from featlib import m,feats
LEX=lexicon("kws/en.phone"); LEX.update(a=["AH0"],the=["DH","AH0"],to=["T","UW0"])
R=random.Random(77+int(sys.argv[1]))
V=dict(AA="aː",AE="ɛ",AH="a",AO="ɔ",AW="aʊ",AY="aɪ",EH="ɛ",EY="eː",IH="ɪ",IY="iː",OW="oː",OY="ɔø",UH="ʊ",UW="uː")
C=dict(B="b",CH="tʃ",D="d",DH="z",F="f",G="ɡ",HH="h",JH="tʃ",K="k",L="l",M="m",N="n",NG="ŋ",P="p",R="ʁ",S="s",SH="ʃ",T="t",TH="s",V="v",W="v",Y="j",Z="z",ZH="ʒ")
BAD={"TH","DH","W","JH","AE"}
def word(ph):
    s="";lab=[]; st=False
    for i,p in enumerate(ph):
        b,t=base(p),p[len(base(p)):]; last=i==len(ph)-1; nx=base(ph[i+1]) if not last else ""; prev=base(ph[i-1]) if i else ""; bad=b in BAD
        if b=="ER": x="œɐ" if t=="1" else "ɐ"; bad=True
        elif b=="R" and (last or nx not in V and nx!="ER") : x="ɐ"; bad=True
        elif b in V: x="ə" if b=="AH" and t=="0" else V[b]
        else:
            x=C[b]
            if b=="TH": x=R.choice("sst")
            if b=="DH": x=R.choice("zd")
            if b=="JH" and R.random()<.3: x="dʒ"; bad=False
            if last and b in("B","D","G","Z","V") and R.random()<.75: x=dict(B="p",D="t",G="k",Z="s",V="f")[b]; bad=True
            if b=="S" and i==0 and nx in("T","P"): x="ʃ"; bad=True
            if b=="S" and i==0 and nx in V: x="z"; bad=True
            if b=="Z" and i==0: x="ts"; bad=True
        if t=="1": x="ˈ"+x
        s+=x; lab.append(0 if bad else 1 if b in("AH","EY","OW","R","AO","L") else 2)
    return s,lab

import glob
from llr import margins
part,parts=int(sys.argv[1]),int(sys.argv[2]); opt=o.SessionOptions(); opt.intra_op_num_threads=1; VO=[]
for f in sorted(glob.glob("dev/*/*.onnx")+["de/de_DE-thorsten-medium.onnx"]):
    c=json.load(open(f+".json")); s=o.InferenceSession(f,opt); n=c["num_speakers"]; VO+=[(f.split("-")[-2],k,s,c,n>1) for k in range(n)]
print(len(VO)); T=json.load(open("sent2.json")); R2=random.Random(3); R2.shuffle(T); R2.shuffle(VO); X=[];M=[]; bg=[f"human/x/_silence_/{f}" for f in sorted(os.listdir("human/x/_silence_")) if f.endswith(".wav")]
singles=[v for v in VO if not v[4]]; order=[(singles[(n//4)%len(singles)] if n%4==0 else VO[n%len(VO)]) for n in range(len(T))]; tv=[v for v in singles if v[0] in ("karlsson","kerstin")]; order=[None if n%4==0 else tv[(n//3+n)%2] for n in range(len(T))]
for n,t in enumerate(T[:1600]):
    ws=re.findall(r"[a-z']+",t.lower().replace("’","'")); ph=[];lab=[];txt=[]
    if any(w not in LEX for w in ws) or re.search(r"\d",t): continue
    for wi,w in enumerate(ws): s,l=word(LEX[w]); txt.append(s); ph+=LEX[w]; lab+=[(wi,x,10) for x in l]
    if n%4==0 or (n//4)%parts!=part: continue
    vn,k,S,CF,multi=order[n]; ID=CF["phoneme_id_map"]; ids=ID["^"]+ID["_"]
    for c in " ".join(txt)+".":
        if c in ID: ids+=ID[c]+ID["_"]
    ids+=ID["$"]; inp={"input":np.array([ids],np.int64),"input_lengths":np.array([len(ids)],np.int64),"scales":np.array([.5,R.choice([1,1.1,1.25]),.7],np.float32)}
    if multi: inp["sid"]=np.array([k],np.int64)
    a=S.run(None,inp)[0].reshape(-1); SR=CF["audio"]["sample_rate"]; a=a/np.abs(a).max()*.5
    pass
    if R.random()<.5:
        q=sf.read(R.choice(bg),dtype="float32")[0]; q=np.interp(np.arange(len(a))*16000/SR%len(q),np.arange(len(q)),q); a=(a+q*np.sqrt((a**2).mean()/((q**2).mean()+1e-9))*10**(-R.uniform(12,28)/20)).astype(np.float32); a=a/np.abs(a).max()*.5
    e=m.enc(a,SR)
    if len(e)<=len(ph): continue
    x,at,s=feats(e,ph); X.append(x.astype(np.float16)); M.append(dict(u=t,v=f"{vn}{k}",ph=ph,row=lab,at=at.tolist(),s=s,T=len(e),llr=margins(e,ph,at,[l[0] for l in lab]).tolist()))
np.save(f"f_{sys.argv[3]}_{part}.npy",np.concatenate(X)); json.dump(M,open(f"f_{sys.argv[3]}_{part}.json","w")); print("fertig",part,len(M)," ".join(m.greedy(e)))
