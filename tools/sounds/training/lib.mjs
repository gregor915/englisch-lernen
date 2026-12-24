// Modell der App in Node, Aufnahmen lesen
import * as ort from "../../../lautmodell/ort.wasm.min.mjs";
import { readFileSync, readdirSync } from "node:fs"; import { gunzipSync } from "node:zlib"; import { execFileSync } from "node:child_process";
import { createModel } from "../../../js/sounds/model.js";
const R=new URL("../../../lautmodell/",import.meta.url).pathname; export const PD=process.cwd()+"/";
ort.env.wasm.numThreads=1; ort.env.wasm.wasmBinary=gunzipSync(readFileSync(R+"ort-wasm.gz.bin"));
const f=(n)=>new Uint8Array(readFileSync(`${R}${n}.onnx`));
export const model=await createModel(ort,{encoder:f("encoder"),decoder:f("decoder"),joiner:f("joiner")});
export const wav=(p,...af)=>{const b=execFileSync("ffmpeg",["-v","error","-i",p,...(af.length?["-af",af.join(",")]:[]),"-ar","16000","-ac","1","-f","f32le","-"],{maxBuffer:1e8});return new Float32Array(b.buffer.slice(b.byteOffset,b.byteOffset+b.length));};
let seed=7; export const rnd=()=>(seed=(seed*16807)%2147483647)/2147483647;
const rms=(x)=>{const e=[];for(let i=0;i+320<=x.length;i+=320){let s=0;for(let k=0;k<320;k++)s+=x[i+k]**2;e.push(s/320);}e.sort((a,b)=>b-a);const n=Math.ceil(e.length*.4);return Math.sqrt(e.slice(0,n).reduce((a,b)=>a+b,0)/n);};
const bg=readdirSync(PD+"human/x/_silence_").filter((n)=>n.includes(".wav"));
export function noise(n){ const out=new Float32Array(n); const x=wav(PD+"human/x/_silence_/"+bg[Math.floor(rnd()*bg.length)]); for(let i=0;i<n;i++){const k=i%(2*x.length);out[i]=k<x.length?x[k]:x[2*x.length-1-k];} return out; }
// ganzer Mikrofonstrom: Vorlauf, Sprache, Nachlauf, mit Rauschen snr dB, Pegel
export function stream(x,{snr=40,level=.1,pre=.8,post=1.6}={}){ const n=noise(Math.floor((pre+post)*16000)+x.length), g=level/rms(x); let p=0; for(const v of n)p+=v*v; const ng=level*10**(-snr/20)/(Math.sqrt(p/n.length)||1); const o=n.map((v)=>v*ng); const at=Math.floor(pre*16000); for(let i=0;i<x.length;i++)o[at+i]+=x[i]*g; return o; }
export function reverb(x,k=.5){const y=new Float32Array(x.length+4000),taps=Array.from({length:80},()=>{const d=Math.floor(80+rnd()*4000);return[d,(rnd()-.5)*k*Math.exp(-d/1600)]});for(let i=0;i<y.length;i++){let v=x[i]??0;for(const[d,g]of taps)if(i>=d&&i-d<x.length)v+=g*x[i-d];y[i]=v;}return y;}
