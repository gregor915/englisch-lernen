# Falsche und ausgelassene Wörter: der Text enthält ein Wort, das nicht gesprochen wurde
import sys,json,glob,random,numpy as np,soundfile as sf
from featlib import m,feats,base; from llr import margins
part,parts=int(sys.argv[1]),int(sys.argv[2]); R=random.Random(50+part); wav={l.split()[0]:"so/x/"+l.split()[1] for l in open("so/x/train/wav.scp")}
J=[(u,wav[u["u"]]) for f in sorted(glob.glob("f_train_?.json")) for u in json.load(open(f))]; random.Random(1).shuffle(J); J=J[:1300]
G=[(u,f"gs/{u['u']}.wav") for f in sorted(glob.glob("f_gs_?.json")) for u in json.load(open(f)) if str(u["v"]) not in("1","18") and "_ok_" in u["u"]]; J+=G
W=[]
for u,_ in J:
    d={}
    for p,(w,_,_) in zip(u["ph"],u["row"]): d.setdefault(w,[]).append(p)
    W.append(list(d.values()))
pool=[w for x in W for w in x]; X=[];M=[]
for n,(u,f) in enumerate(J):
    if n%parts!=part or len(W[n])<2: continue
    ws=list(W[n]); k=R.randrange(len(ws)); new=R.choice(pool)
    while new==ws[k]: new=R.choice(pool)
    mode=R.random()
    if mode<.5: old=ws[k]; ws[k]=new
    else: old=[]; k=R.randrange(len(ws)+1); ws.insert(k,new)
    ph=[p for w in ws for p in w]; near=set(base(p) for w in [old]+ws[max(0,k-1):k]+ws[k+1:k+2] for p in w)
    row=[(i,(1 if i!=k else (0 if base(p) not in near else 1)),10) for i,w in enumerate(ws) for p in w]
    a,sr=sf.read(f,dtype="float32"); a=a/max(1e-3,np.abs(a).max())*.5; e=m.enc(a,sr)
    if len(e)<=len(ph): continue
    # nur die Umgebung des falschen Wortes ist lehrreich, die Nachbarwörter bleiben als richtig nur, wo sie weit weg sind
    x,at,s=feats(e,ph); X.append(x.astype(np.float16)); M.append(dict(u=u["u"],v="s",ph=ph,row=row,at=at.tolist(),s=s,T=len(e),llr=margins(e,ph,at,[r[0] for r in row]).tolist()))
np.save(f"f_sw_{part}.npy",np.concatenate(X)); json.dump(M,open(f"f_sw_{part}.json","w")); print("fertig",part,len(M),sum(l==0 for u in M for _,l,_ in u["row"]))
