"""Schreibt die Wortgruppen für measure.mjs.  python export.py en.phone items.json"""
import json,sys; from common import lexicon,load
I=load(lexicon(sys.argv[1]))
for x in I:
    for c in x["checks"]: c["alts"]=[dict(kind=k,say=s) for k,s in c["alts"]]
json.dump(I,open(sys.argv[2],"w"),ensure_ascii=False)
