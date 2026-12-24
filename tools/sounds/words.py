"""Packt das Aussprachewörterbuch: python words.py en.phone → lautmodell/woerter.gz.bin (Wort Laute …, ein Wort je Zeile)"""
import gzip,re,sys
extra="""live L IH1 V
a AH0
the DH AH0
playdough P L EY1 D OW0
hoodie HH UH1 D IY0
stomachache S T AH1 M AH0 K EY2 K
sleepyhead S L IY1 P IY0 HH EH2 D
sandcastle S AE1 N D K AE2 S AH0 L
petoskey P AH0 T AO1 S K IY0
minibar M IH1 N IY0 B AA2 R
toothache T UW1 TH EY2 K"""
seen={}
for l in extra.split("\n")+open(sys.argv[1],encoding="utf-8").read().split("\n"):
    w,*p=l.split() or [""]; w=w.lower()
    if re.fullmatch(r"'?[a-z][a-z']*",w): seen.setdefault(w,p)
data="\n".join(f"{w} {' '.join(p)}" for w,p in seen.items()).encode()
import os; open(os.path.join(os.path.dirname(os.path.abspath(__file__)),"../../lautmodell/woerter.gz.bin"),"wb").write(gzip.compress(data,9,mtime=0)); print(len(seen),"Wörter")
