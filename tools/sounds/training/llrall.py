# Vorsprung vor dem typischen Fehler (llr.py) für alle Aufnahmen nachrechnen
import json,sys,os,numpy as np,soundfile as sf,glob
from llr import margins; from featlib import m
part,parts=int(sys.argv[1]),int(sys.argv[2]); wav={**{l.split()[0]:"so/x/"+l.split()[1] for s in("train","test") for l in open(f"so/x/{s}/wav.scp")}}
for what in (sys.argv[3:] or ("fin","gs","train","test")):
    for f in sorted(glob.glob(f"f_{what}_?.json")):
        r={}
        for n,u in enumerate(json.load(open(f))):
            if n%parts!=part: continue
            p=wav.get(u["u"]) or f"{what}/{u['u']}.wav"; a,sr=sf.read(p,dtype="float32"); a=a/max(1e-3,np.abs(a).max())*.5; e=m.enc(a,sr); r[n]=margins(e,u["ph"],np.minimum(u["at"],len(e)-1),[x[0] for x in u["row"]]).round(2).tolist()
        json.dump(r,open(f"L_{f[2:-5]}_{part}.json","w"))
    print(what,part,flush=True)
