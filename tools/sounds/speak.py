"""Lässt Kokoro jede Wortgruppe richtig und mit typischen Fehlern sprechen.  python speak.py KOKORO en.phone ZIEL TEIL TEILE"""
import sys,os,numpy as np,sherpa_onnx,soundfile as sf
from common import base,lexicon,load,spoken
model,phones,out,part,parts=sys.argv[1],sys.argv[2],sys.argv[3],int(sys.argv[4]),int(sys.argv[5]); os.makedirs(out,exist_ok=True)
V=dict(AA="ɑ",AE="æ",AH="ʌ",AO="ɔ",AW="W",AY="I",EH="ɛ",EY="A",IH="ɪ",IY="i",OW="O",OY="Y",UH="ʊ",UW="u")
C=dict(B="b",CH="ʧ",D="d",DH="ð",F="f",G="ɡ",HH="h",JH="ʤ",K="k",L="l",M="m",N="n",NG="ŋ",P="p",R="ɹ",S="s",SH="ʃ",T="t",TH="θ",V="v",W="w",Y="j",Z="z",ZH="ʒ")
def ipa(ph):
    o=[]
    for p in ph:
        b,s=base(p),p[len(base(p)):]
        if b=="ER": o+=["ˈ","ɜ","ɹ"] if s=="1" else ["ə","ɹ"]
        elif b in V: o+=(["ˈ"] if s=="1" else [])+["ə" if b=="AH" and s=="0" else V[b]]
        else: o.append(C[b])
    return " ".join(o)
S=list(spoken(load(lexicon(phones)))); name=lambda i:"q"+"".join(chr(97+int(d)) for d in f"{i:04d}")
open(f"{out}/lex{part}.txt","w",encoding="utf-8").write("".join(f"{name(i)} {ipa(s[2])}\n" for i,s in enumerate(S)))
k=sherpa_onnx.OfflineTtsKokoroModelConfig(model=f"{model}/model.onnx",voices=f"{model}/voices.bin",tokens=f"{model}/tokens.txt",data_dir=f"{model}/espeak-ng-data",dict_dir=f"{model}/dict",lexicon=f"{out}/lex{part}.txt")
tts=sherpa_onnx.OfflineTts(sherpa_onnx.OfflineTtsConfig(model=sherpa_onnx.OfflineTtsModelConfig(kokoro=k,num_threads=1)))
for x,(i,v) in enumerate((i,v) for v in (2,16,4,11,9,14,1,18) for i in range(len(S))):
    n,lab,_=S[i]; f=f"{out}/{n}_{lab.replace(':','-')}_{v}.wav"
    if x%parts!=part or os.path.exists(f): continue
    r=tts.generate(name(i)+".",sid=v,speed=.88); a=np.array(r.samples,np.float32); sf.write(f,a/np.abs(a).max()*.7,r.sample_rate)
print("fertig",part)
