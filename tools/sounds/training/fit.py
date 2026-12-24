# Notennetz mit allen Quellen: python fit.py 1.5 64 14 2 (Gewicht der erzeugten Sätze, Mitte, Runden, Gewicht der falschen Wörter) → net.jl
import sys,json,glob,re,time,joblib,numpy as np
from train import *; import train as T
T.SC=1/0.5819181; SENT=json.load(open("so/x/resource/scores.json"))
def src(what):
    X=[];Y=[];P=[];W=[];V=[];K=[];U=[];nu=0
    for f in sorted(glob.glob(f"f_{what}_?.json")):
        M=json.load(open(f)); X.append(np.load(f[:-4]+"npy").astype(np.float32)); L={}
        for g in glob.glob(f"L_{f[2:-5]}_?.json"): L.update(json.load(open(g)))
        for n,u in enumerate(M):
            if what in ("gd","ge","gh") and (str(u["v"]).startswith(("mls","pav")) or u["s"]/len(u["ph"])<-3): u["row"]=[(w,1,wa) for w,a,wa in u["row"]]  # misslungene oder nicht frei nutzbare Stimme: nicht verwenden
            l=u.get("llr") or L[str(n)]; b=[B.index(base(q)) for q in u["ph"]]
            for i,(w,a,wa) in enumerate(u["row"]): Y.append(a);W.append((nu,w,wa));V.append(str(u.get("v","")));K.append(l[i]);P.append((b[i],b[i-1] if i else -1,b[i+1] if i+1<len(b) else -1))
            U.append(u); nu+=1
    K=np.array(K,np.float32); has=K<9; F=np.concatenate([build(np.concatenate(X),np.array(P),2),np.stack([has,np.where(has,K,0)/4],1)],1).astype(np.float32)
    return dict(F=F,Y=np.array(Y,np.float32),W=W,V=np.array(V),U=U,has=has,P=np.array(P))
def held(what,V):
    if what in ("ge","gh","gt"): return np.zeros(len(V),bool)
    if what=="sw": return np.arange(len(V))%10==0
    if what=="gd": return np.array([bool(re.match(r"ramona|eva|thorsten",v)) for v in V])
    return np.isin(V,("1","18"))
if __name__=="__main__":
    w,h,it=float(sys.argv[1]),int(sys.argv[2]),int(sys.argv[3]); tr=src("train"); te=src("test"); S={k:src(k) for k in ("fin","gs","gd","ge","gh","gt","sw")}; H={k:held(k,s["V"]) for k,s in S.items()}
    A=[tr["F"]];y=[tr["Y"]]; low=np.where(tr["Y"]<1.5)[0]; idx=[np.arange(len(tr["Y"])),np.repeat(low,3)]; o=len(tr["Y"]); rng=np.random.default_rng(0)
    for k,s in S.items():
        i=np.where(~H[k]&(np.abs(s["Y"]-1)>.6))[0]; bad=i[s["Y"][i]<.5]; ww=w*(2 if k in("gd","ge","gh","gt") else 1); ww=float(sys.argv[4]) if k=="sw" else ww; A.append(s["F"]); y.append(s["Y"]); idx+=[rng.choice(i,int(len(i)*ww))+o,rng.choice(bad,int(len(bad)*ww*2))+o]; o+=len(s["Y"])
    A=np.concatenate(A); y=np.concatenate(y); idx=np.concatenate(idx); print(len(idx),{k:int((s["Y"]<.5).sum()) for k,s in S.items()},flush=True)
    ms=[MLPRegressor(hidden_layer_sizes=(h,),alpha=.3,learning_rate_init=1e-3,batch_size=512,max_iter=it,random_state=r).fit(A[idx],y[idx]) for r in range(2)]; pr=lambda F:np.mean([m.predict(F) for m in ms],0)
    v=pr(te["F"]); us={};ws={}
    for a,(u,ww,wa) in zip(v,te["W"]): us.setdefault(u,[]).append(a); ws.setdefault((u,ww),[wa,[]])[1].append(a)
    wv=np.array([min(x[1])*.5+np.mean(x[1])*.5 for x in ws.values()]); wa=np.array([x[0] for x in ws.values()])
    print(f"[{sys.argv[1:4]}] Lernende Laut AUC {auc(-v,te['Y']<.5):.3f}/{auc(-v,te['Y']<1.5):.3f} Wort {auc(-wv,wa<=6):.3f} PCC {pearsonr(wv,wa)[0]:.3f} Satz {pearsonr([np.mean(x) for x in us.values()],[SENT[te['U'][u]['u']]['accuracy'] for u in us])[0]:.3f}")
    for k,s in S.items():
        if k in ("ge","gh","gt"): continue
        if k=="sw": z=pr(s["F"][H[k]]); Y=s["Y"][H[k]]; gv=v[te["Y"]>=1.8]; print(f"   falsches Wort je Laut: {(z[Y<.5]<np.quantile(gv,.03)).mean():.2f}"); continue
        z=pr(s["F"][H[k]]); Y=s["Y"][H[k]]; good=z[Y>1.5]; bad=z[Y<.5]; print(f"   {k:4} fremde Stimmen: {len(bad)} Fehler, AUC {auc(-np.concatenate([good,bad]),np.r_[np.zeros(len(good)),np.ones(len(bad))]):.3f} @1% {(bad<np.quantile(good,.01)).mean():.2f} @3% {(bad<np.quantile(good,.03)).mean():.2f}")
    joblib.dump(ms,"net.jl")
