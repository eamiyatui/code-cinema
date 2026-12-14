import {browser,film,dir,save} from './env.mjs';
import fs from 'node:fs';
const [id='stall',out='out/checks']=process.argv.slice(2);
const b=await browser();
try{
 const {p,meta}=await film(b,id);dir(out);
 const frames=await p.evaluate(()=>Array.from({length:Math.round(window.__meta.DURATION*window.__meta.FPS)},(_,i)=>__inspect(i/window.__meta.FPS)));
 save(out+'/geometry.json',frames);
 const events=JSON.parse(fs.readFileSync('films/'+id+'/checks.json','utf8'));
 const {hit,slam}=events;
 if(frames.slice(0,hit).some(x=>!(x.gap>0))||frames[hit].gap!==0||frames[hit].screenGap!==0||frames[hit].lowest[0]<7||frames.slice(hit+1,slam).some(x=>x.gap<=0)||frames[slam].gap!==0)throw Error('Unexpected contact');
 console.table(frames.filter(f=>f.frame>=hit-4&&f.frame<=hit+1||f.frame>=slam-1&&f.frame<=slam+3).map(({frame,t,gap,screenGap,lowest})=>({frame,t,gap,screenGap,lowest})));
}finally{await b.close()}
