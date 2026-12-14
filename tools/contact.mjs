import {browser,film,dir,save} from './env.mjs';
import fs from 'node:fs';
// World coordinates, +Y down. Keep a fixed foot order across frames.
function checkCharacter(frames){
 const eps=1e-6,anchors=[];
 const point=p=>Number.isFinite(p?.x)&&Number.isFinite(p?.y);
 let supports=0,gripsChecked=0,maxSlip=0,maxGripError=0;
 for(const [i,{frame,ground,feet,grips=[]}] of frames.entries()){
 const fail=why=>{throw Error('Frame '+i+': '+why)};
 if(frame!==i||!Number.isFinite(ground)||!Array.isArray(feet)||feet.length!==frames[0].feet.length||!Array.isArray(grips))fail('invalid character geometry');
 if(!feet.some(f=>f.support))fail('no support during walk');
 for(const [j,foot] of feet.entries()){
 const prev=anchors[j],next={};
 if(typeof foot.support!=='boolean')fail('missing support flag on foot '+j);
 let shared=false;
 for(const end of ['heel','toe']){
 const p=foot[end];
 if(!point(p)||p.y>ground+eps)fail('invalid or penetrating foot '+j+' '+end);
 if(!foot.support||p.y<ground-eps)continue;
 // Compare with the first planted position, so slow drift cannot accumulate.
 next[end]=prev?.[end]??p.x;
 if(prev?.[end]!==undefined){
 shared=true;
 const slip=Math.abs(next[end]-p.x);
 if(slip>eps)fail('foot '+j+' '+end+' slipped by '+slip);
 maxSlip=Math.max(maxSlip,slip)
 }
 }
 if(foot.support){
 if(!Object.keys(next).length)fail('floating support foot '+j);
 if(prev&&!shared)fail('foot '+j+' changed pivot without a flat contact');
 supports++
 }
 anchors[j]=foot.support?next:null
 }
 for(const [j,{hand,target}] of grips.entries()){
 if(!point(hand)||!point(target))fail('invalid grip '+j);
 const error=Math.hypot(hand.x-target.x,hand.y-target.y);
 if(error>eps)fail('grip '+j+' missed by '+error);
 maxGripError=Math.max(maxGripError,error);gripsChecked++
 }
 }
 console.log({frames:frames.length,supports,gripsChecked,maxSlip,maxGripError})
}
const [id='stall',out='out/checks']=process.argv.slice(2);
const b=await browser();
try{
 const {p,meta}=await film(b,id);dir(out);
 const frames=await p.evaluate(()=>Array.from({length:Math.round(window.__meta.DURATION*window.__meta.FPS)},(_,i)=>__inspect(i/window.__meta.FPS)));
 save(out+'/geometry.json',frames);
 const events=JSON.parse(fs.readFileSync('films/'+id+'/checks.json','utf8'));
 if(events.character===true)checkCharacter(frames);
 else{
 const {hit,slam}=events;
 if(frames.slice(0,hit).some(x=>!(x.gap>0))||frames[hit].gap!==0||frames[hit].screenGap!==0||frames[hit].lowest[0]<7||frames.slice(hit+1,slam).some(x=>x.gap<=0)||frames[slam].gap!==0)throw Error('Unexpected contact');
 console.table(frames.filter(f=>f.frame>=hit-4&&f.frame<=hit+1||f.frame>=slam-1&&f.frame<=slam+3).map(({frame,t,gap,screenGap,lowest})=>({frame,t,gap,screenGap,lowest})));
 }
}finally{await b.close()}
