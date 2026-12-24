# Merkmale für die Kokoro-Sätze (gs/) und die Wortgruppen (fin/), dazu Störgeräusche für die Hälfte
import json,sys,os,numpy as np,soundfile as sf
from featlib import m,feats,base
part,parts,what=int(sys.argv[1]),int(sys.argv[2]),sys.argv[3]; rng=np.random.default_rng(part)
bg=[f"human/x/_silence_/{f}" for f in sorted(os.listdir("human/x/_silence_")) if f.endswith(".wav")]
def noisy(a,sr):
    if rng.random()<.5: return a
    n=sf.read(bg[rng.integers(len(bg))],dtype="float32")[0]; n=np.interp(np.arange(len(a))*16000/sr%len(n),np.arange(len(n)),n); return (a+n*np.sqrt((a**2).mean()/((n**2).mean()+1e-9))*10**(-rng.uniform(10,25)/20)).astype(np.float32)
jobs=[]
if what in ("gs","gt"):
    for j in json.load(open(what+"ent.json")): jobs.append((f"{what}/{j['id']}.wav",j["ph"],j["lab"],j["v"],j["id"]))
else:
    I=json.load(open("items.json"))
    for i,x in enumerate(I):
        for v in (2,16,4,11,9,14,1,18):
            for said in ["ok"]+[f"{k}-{a['kind']}" for k,c in enumerate(x["checks"]) for a in c["alts"]]:
                bad=None if said=="ok" else x["checks"][int(said.split("-")[0])]["phone"]; jobs.append((f"fin/{i}_{said}_{v}.wav",x["phones"],[(0,0 if p==bad else 2) for p in range(len(x["phones"]))],v,f"{i}_{said}_{v}"))
X=[];M=[]
for n,(f,ph,lab,v,id) in enumerate(jobs):
    if n%parts!=part or not os.path.exists(f): continue
    a,sr=sf.read(f,dtype="float32"); a=noisy(a,sr); a=a/np.abs(a).max()*.5; e=m.enc(a,sr)
    if len(e)<=len(ph): continue
    x,at,s=feats(e,ph); X.append(x.astype(np.float16)); M.append(dict(u=id,v=v,ph=ph,row=[(w,l,10) for w,l in lab],at=at.tolist(),s=s,T=len(e)))
np.save(f"f_{what}_{part}.npy",np.concatenate(X)); json.dump(M,open(f"f_{what}_{part}.json","w")); print(what,part,len(M))
