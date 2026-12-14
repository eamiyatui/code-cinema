import {browser,film,dir,save} from './env.mjs';
import {openRawCapture} from '../vendor/motion-kit/render/raw-capture.mjs';
import {createHash} from 'node:crypto';
const [id='stall',folder='out/repeat',...args]=process.argv.slice(2);
dir(folder);
const indices=args.map(Number);
if(!indices.length)throw Error('node tools/repeat.mjs id dir frame1 frame2 ...');
const result={id,method:'SHA256 of uncompressed VideoFrame RGBA before encoding',tests:[]};
const hash=x=>createHash('sha256').update(x).digest('hex');
async function session(first,last,select){
 const b=await browser();let raw;
 try{
 const {p,meta}=await film(b,id);raw=await openRawCapture(p,meta.W,meta.H);
 const set={};
 for(let i=first;i<=last;i++){
 if(!select.includes(i)){
 await p.evaluate(t=>window.__draw(t),i/meta.FPS);continue
 }
 const {data}=await raw.capture(i/meta.FPS,i);set[i]=hash(data);
 console.log(first+'..'+last+' frame '+i+' '+set[i])
 }
 return set;
 } finally {raw?.close();await b.close()}
}
const seq=await session(0,Math.max(...indices),indices);
for(let i of indices){
 const seek=await session(i,i,[i]);result.tests.push({frame:i,sequence:seq[i],randomAccess:seek[i],identical:seq[i]===seek[i]});
 save(folder+'/rgba.json',result)
}
if(result.tests.some(t=>!t.identical))throw Error('RAW MISMATCH');
