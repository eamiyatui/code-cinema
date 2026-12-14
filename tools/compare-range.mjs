import {browser,film,dir,ff,save} from './env.mjs';
import {openRawCapture} from '../vendor/motion-kit/render/raw-capture.mjs';
import {createHash} from 'node:crypto';
import fs from 'node:fs';
const [id,folder,after,...starts]=process.argv.slice(2);
const dest=dir(folder),end=Number(after);
const b=await browser();
let baseline;
const report=[];
try{
 for(let origin of starts.map(Number)){
 const {p,meta}=await film(b,id);
 const raw=await openRawCapture(p,meta.W,meta.H);
 let px;
 try{
 for(let i=origin;i<=end;i++){
 if(i===end||[71,145,180,204,231].includes(i))px=(await raw.capture(i/meta.FPS,i)).data;
 else await p.evaluate(t=>window.__draw(t),i/meta.FPS)
 }
 const hash=createHash('sha256').update(px).digest('hex');
 const path=dest+'/'+origin+'-'+end;
 fs.writeFileSync(path+'.rgba',px);
 if(!baseline)baseline=Buffer.from(px);
 let num=0,peak=0,lo=meta.W,hi=0,y0=meta.H,y1=0,first=[];
 const diff=Buffer.alloc(px.length);
 for(let i=0;i<px.length;i++){
 let d=Math.abs(baseline[i]-px[i]);if(i%4===3){diff[i]=255;continue}
 if(d>0){
 let x=(i>>2)%meta.W,y=Math.floor((i>>2)/meta.W);
 lo=Math.min(lo,x);hi=Math.max(hi,x);y0=Math.min(y0,y);y1=Math.max(y1,y);num++;peak=Math.max(d,peak);
 if(first.length<5)first.push([x,y,baseline[i],px[i]]);
 diff[i]=Math.min(255,d*90)
 }}
 if(num>0){
 fs.writeFileSync(path+'-diff.rgba',diff);
 ff(['-f','rawvideo','-pixel_format','rgba','-video_size',meta.W+'x'+meta.H,'-i',path+'-diff.rgba','-frames:v',1,path+'-diff.png'])
 }
 let result={origin,end,hash,num,peak,lo,hi,y0,y1,first};
 console.log(result);report.push(result);save(dest+'/trace.json',report)
 }finally{raw.close();await p.close()}
 }
}finally{await b.close()}
