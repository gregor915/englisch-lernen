# Laden, Eingaben zusammenstellen, Kennzahlen
import json,re,sys,glob,numpy as np,os,time
from scipy.stats import rankdata,pearsonr
from sklearn.neural_network import MLPRegressor
from featlib import B,base
def auc(s,y): y=np.array(y,bool); r=rankdata(s); return (r[y].sum()-y.sum()*(y.sum()+1)/2)/(y.sum()*(~y).sum())
def load(split,parts=range(4)):
    X=[];Y=[];W=[];U=[];P=[]; nu=0
    for p in parts:
        if not os.path.exists(f"f_{split}_{p}.json"): continue
        x=np.load(f"f_{split}_{p}.npy").astype(np.float32); m=json.load(open(f"f_{split}_{p}.json")); X.append(x)
        for u in m:
            b=[B.index(base(q)) for q in u["ph"]]
            for i,(w,a,wa) in enumerate(u["row"]): Y.append(a);W.append((nu,w,wa));P.append((b[i],b[i-1] if i else -1,b[i+1] if i+1<len(b) else -1))
            U.append(u); nu+=1
    return np.concatenate(X),np.array(Y,np.float32),W,np.array(P),U
def build(X,P,mode):
    n=len(B); one=np.zeros((len(X),3*n),np.float32)
    for k in range(3): r=np.where(P[:,k]>=0)[0]; one[r,k*n+P[r,k]]=1
    r=np.arange(len(X)); own=X[r,P[:,0]]; m=X[:,:n].copy(); m[r,P[:,0]]=-99; own2=X[r,n+P[:,0]]; m2=X[:,n:2*n].copy(); m2[r,P[:,0]]=-99
    g=np.stack([own-m.max(1),own,own2-m2.max(1),own2],1); c=X[:,2*n:2*n+4]/[4,4,8,8]
    F=[g/4,c,one,X[:,:2*n]/4]
    if mode>1: F.append(X[:,2*n+4:]*SC)
    return np.concatenate(F,1).astype(np.float32)
SC=1.0
if __name__=="__main__":
    X,Y,W,P,U=load("train",(0,1,2)); Xt,Yt,Wt,Pt,Ut=load("train",(3,)); print(X.shape,Xt.shape,"std enc",X[:,82:].std()); SC=1/X[:,82:].std()
    SA=json.load(open("so/x/resource/scores.json"))
    def report(name,s,Yt,Wt,Ut):
        ws={}
        for v,(u,w,a) in zip(s,Wt): ws.setdefault((u,w),[a,[]])[1].append(v)
        wv=np.array([min(x[1])*.5+np.mean(x[1])*.5 for x in ws.values()]); wa=np.array([x[0] for x in ws.values()]); us={}
        for v,(u,_,_) in zip(s,Wt): us.setdefault(u,[]).append(v)
        ua=[SA[Ut[u]["u"]]["accuracy"] for u in us]
        print(f"{name:12} Laut AUC falsch {auc(-s,Yt<.5):.3f} <1.5 {auc(-s,Yt<1.5):.3f} PCC {pearsonr(s,Yt)[0]:.3f} | Wort PCC {pearsonr(wv,wa)[0]:.3f} AUC {auc(-wv,wa<=6):.3f} | Satz PCC {pearsonr([np.mean(v) for v in us.values()],ua)[0]:.3f}")
    F=build(Xt,Pt,1); report("GOP",np.clip(F[:,0]*4,-6,4),Yt,Wt,Ut)
    for mode,hid in ((1,(32,)),(2,(64,))):
        t=time.time(); f=build(X,P,mode); ft=build(Xt,Pt,mode); w=np.where(Y<1.5,4,1); idx=np.concatenate([np.arange(len(Y)),np.repeat(np.where(Y<1.5)[0],3)])
        m=MLPRegressor(hidden_layer_sizes=hid,alpha=3e-1 if mode>1 else 1e-2,learning_rate_init=1e-3,batch_size=512,max_iter=12,random_state=0).fit(f[idx],Y[idx]); report(f"Netz {mode}",m.predict(ft),Yt,Wt,Ut); print(round(time.time()-t),"s")
