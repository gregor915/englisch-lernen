# Gewichte in das Format von js/sounds/grade.js packen: python savenet.py net.jl ../../../lautmodell/noten.bin
import sys,json,joblib,numpy as np
ms=joblib.load(sys.argv[1]); out=sys.argv[2]; w=b"".join(a.astype("<f4").tobytes() for m in ms for a in (m.coefs_[0],m.intercepts_[0],m.coefs_[1].reshape(-1),m.intercepts_[1]))
head=json.dumps(dict(scale=1/0.5819181,nets=[list(m.coefs_[0].shape) for m in ms]))
head+=" "*(-(len(head)+1)%4); open(out,"wb").write(head.encode()+b"\n"+w); print(len(head)+1+len(w))
