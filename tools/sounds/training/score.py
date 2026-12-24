# Ein Lautmodell in Python, rechnet wie js/sounds/model.js
import numpy as np,onnxruntime as o,kaldi_native_fbank as k,soundfile as sf
opt=o.SessionOptions(); opt.intra_op_num_threads=1
class M:
    def __init__(s,chunk=16,q=".int8"):
        f=lambda n,q:o.InferenceSession(f"kws/{n}-epoch-13-avg-2-chunk-{chunk}-left-64{q}.onnx",opt)
        s.e,s.d,s.j=f("encoder",q),f("decoder",""),f("joiner",q); s.T=s.e.get_inputs()[0].shape[1]; s.S=int(s.e.get_modelmeta().custom_metadata_map["decode_chunk_len"])
        s.tok={l.rsplit(" ",1)[0]:int(l.rsplit(" ",1)[1]) for l in open("kws/tokens.txt",encoding="utf-8")}
    def feats(s,a,sr):
        if sr!=16000: import scipy.signal as g; a=g.resample_poly(a,16000,sr).astype(np.float32)
        c=k.FbankOptions(); c.frame_opts.dither=0; c.frame_opts.snip_edges=False; c.mel_opts.num_bins=80; c.mel_opts.high_freq=-400
        f=k.OnlineFbank(c); f.accept_waveform(16000,a.tolist()); f.input_finished(); return np.stack([f.get_frame(i) for i in range(f.num_frames_ready)])
    def enc(s,a,sr):
        a=np.concatenate([np.zeros(int(sr*.3),np.float32),a,np.zeros(int(sr*.8),np.float32)]); x=s.feats(a,sr); st={i.name:np.zeros([1 if d=='N' else d for d in i.shape],np.int64 if 'int64' in i.type else np.float32) for i in s.e.get_inputs()[1:]}
        outs=[]; names=[i.name for i in s.e.get_outputs()]
        for p in range(0,len(x)-s.T+1,s.S):
            r=dict(zip(names,s.e.run(None,{'x':x[None,p:p+s.T],**st}))); outs.append(r['encoder_out'][0]); st={n:r['new_'+n] for n in st}
        return np.concatenate(outs)
    def logp(s,enc,ids):  # log P(Laute | Ton), Vorwärts-Algorithmus des Transducers
        c=np.array([[0,0]]+[[([0,0]+ids)[i+1],([0,0]+ids)[i+2]] for i in range(len(ids))],np.int64); d=s.d.run(None,{'y':c})[0]
        T,U=len(enc),len(d); L=s.j.run(None,{'encoder_out':np.repeat(enc,U,0),'decoder_out':np.tile(d,(T,1))})[0]; L=L-np.logaddexp.reduce(L,1,keepdims=True); L=L.reshape(T,U,-1)
        a=np.full(U,-np.inf); a[0]=0
        for t in range(T):
            for u in range(1,U): a[u]=np.logaddexp(a[u],a[u-1]+L[t,u-1,ids[u-1]])
            a=a+L[t,:,0]
        return a[-1]
    def ids(s,ph): return [s.tok[p] for p in ph]
    def greedy(s,enc):
        inv={v:k for k,v in s.tok.items()}; h=[0,0]; out=[]
        for t in range(len(enc)):
            for _ in range(3):
                d=s.d.run(None,{'y':np.array([h[-2:]],np.int64)})[0]; y=int(s.j.run(None,{'encoder_out':enc[t:t+1],'decoder_out':d})[0].argmax())
                if y==0: break
                h.append(y); out.append(inv[y])
        return out
if __name__=="__main__":
    import time; m=M()
    for f in ["en_0","en_1"]:
        a,sr=sf.read(f"kws/test_wavs/{f}.wav",dtype="float32"); t=time.time(); e=m.enc(a,sr); print(f,len(a)/sr,round(time.time()-t,2),"s"," ".join(m.greedy(e))[:300])
