# Merkmale je Laut aus dem eigenen Lautmodell, für speechocean762 (train/test)
import json,sys,re,os,numpy as np,soundfile as sf
from score import M
part=parts=0;split=""
m=M(); S=json.load(open("so/x/resource/scores.json")); base=lambda p:re.sub(r"\d","",p)
CM={}
for l in open("kws/en.phone"):
    w,*p=l.split(); CM.setdefault(w,p)
B=sorted({base(p) for p in m.tok if re.fullmatch(r"[A-Z]+\d?",p)}); fam={b:[m.tok[t] for t in m.tok if re.fullmatch(r"[A-Z]+\d?",t) and base(t)==b] for b in B}
def feats(e,ph):
    ids=m.ids(ph); y=[0,0]+ids; c=np.array([[y[i],y[i+1]] for i in range(len(ids)+1)],np.int64); d=m.d.run(None,{'y':c})[0]; T,U=len(e),len(d)
    L=m.j.run(None,{'encoder_out':np.repeat(e,U,0),'decoder_out':np.tile(d,(T,1))})[0]; L=L-np.logaddexp.reduce(L,1,keepdims=True); L=L.reshape(T,U,-1)
    cur=np.full(U,-1e9); cur[0]=0; bk=np.zeros((T,U),bool); idx=np.arange(U-1); ida=np.array(ids)
    for t in range(T):
        stay=cur+L[t,:,0]; go=np.full(U,-1e9); go[1:]=cur[:-1]+L[t,idx,ida]; bk[t]=go>stay; cur=np.maximum(stay,go)
    q=U-1; at=np.zeros(len(ids),int)
    for t in range(T-1,-1,-1):
        if bk[t][q]: q-=1; at[q]=t
        if q==0: break
    sil=m.j.run(None,{'encoder_out':e,'decoder_out':np.repeat(d[:1],T,0)})[0]; sil=sil-np.logaddexp.reduce(sil,1,keepdims=True)
    X=[]
    for i in range(len(ids)):
        lo,hi=max(0,at[i]-2),min(T,at[i]+3); pr=np.exp(L[lo:hi,i]); pf=np.stack([pr[:,fam[b]].sum(1) for b in B],1)
        pn=np.exp(sil[lo:hi]); nf=np.stack([pn[:,fam[b]].sum(1) for b in B],1)
        X.append(np.concatenate([np.log(pf.max(0)+1e-4),np.log(nf.max(0)+1e-4),[L[at[i],i,ids[i]],np.log(pr[:,0].min()+1e-4),at[i]-(at[i-1] if i else at[i]-3),(at[i+1] if i+1<len(ids) else at[i]+3)-at[i]],e[at[i]],e[max(0,at[i]-1)],e[min(T-1,at[i]+1)]]))
    return np.array(X,np.float32),at,float(cur[-1])
