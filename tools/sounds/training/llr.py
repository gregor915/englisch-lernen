# Zusatzmerkmal: Passt der typische deutsche Fehler an dieser Stelle besser? (kleines Fenster, Viterbi)
import numpy as np
from featlib import m,base
V=set("AA AE AH AO AW AY EH ER EY IH IY OW OY UH UW".split())
def alts(ph,i,first,last):
    p=ph[i]; b,s=base(p),p[len(base(p)):]; prev=base(ph[i-1]) if i else ""; nx=base(ph[i+1]) if i+1<len(ph) else ""
    r={"TH":[["S"],["T"]],"DH":[["D"],["Z"]],"W":[["V"]],"V":[["F"],["W"]],"AE":[["EH"+s]],"JH":[["CH"]],"UH":[["UW"+s]],"ER":[["AH0"],["EH1"]] if s=="0" else [["EH1"],["AO1"]]}.get(b,[])
    if b=="R" and not first and prev in V: r=[[],["AH0"]]
    if b=="IH" and s=="1": r=[["IY1"]]
    if b=="IY" and s=="1": r=[["IH1"]]
    if b=="AH" and s=="1": r=[["AA1"]]
    if last and b in "BDGZ" and prev in V: r=[[dict(B="P",D="T",G="K",Z="S")[b]]]
    if b=="S" and first: r=[["Z"]] if nx in V else [["SH"]] if nx in("T","P") else []
    if b=="Z" and first: r=[["S"],["T","S"]]
    if b=="NG" and last: r=[["NG","K"],["NG","G"]]
    return r
def vit(e,left,ids):
    y=list(left)+ids; c=np.array([[y[i],y[i+1]] for i in range(len(ids)+1)],np.int64); d=m.d.run(None,{'y':c})[0]; T,U=len(e),len(d)
    L=m.j.run(None,{'encoder_out':np.repeat(e,U,0),'decoder_out':np.tile(d,(T,1))})[0]; L=(L-np.logaddexp.reduce(L,1,keepdims=True)).reshape(T,U,-1); q=np.arange(U-1); ida=np.array(ids,int); cur=np.full(U,-1e9); cur[0]=0
    for t in range(T): go=np.full(U,-1e9); go[1:]=cur[:-1]+L[t,q,ida]; cur=np.logaddexp(cur+L[t,:,0],go)
    return cur[-1]
def margins(e,ph,at,wids):
    ids=m.ids(ph); n=len(ids); out=np.full(n,9.0)
    for i in range(n):
        A=alts(ph,i,i==0 or wids[i-1]!=wids[i],i==n-1 or wids[i+1]!=wids[i])
        if not A: continue
        a,b=max(0,i-2),min(n,i+3); lo=0 if a==0 else at[a-1]+1; hi=len(e) if b==n else at[b]
        if hi-lo<b-a: lo=max(0,lo-1); hi=min(len(e),hi+2)
        left=([0,0]+ids)[a:a+2]; w=e[lo:hi]; ok=vit(w,left,ids[a:b]); out[i]=min(ok-vit(w,left,ids[a:i]+m.ids(x)+ids[i+1:b]) for x in A)
    return np.clip(out,-9,9)
