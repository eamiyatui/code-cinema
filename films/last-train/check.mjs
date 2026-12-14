// Browser checks for the sample. No rendered assets are needed for this test.
import assert from 'node:assert/strict';
import {browser,film,dir,save} from '../../tools/env.mjs';
const b=await browser();
try{
 const {p}=await film(b,'last-train');
 const report=await p.evaluate(()=>{
  const frames=Array.from({length:duration*FPS},(_,i)=>inspect(i/FPS));
  const wide=frames.filter(g=>g.framing).map(g=>g.framing);
  const contacts=steps.map(e=>{
   const i=Math.round(e.t*FPS),side=e.side==='L'?0:1;
   const {heel,support}=frames[i].feet[side];
   return {frame:i,sample:Math.round(e.t*48000),side:e.side,
    landed:support&&(!i||!frames[i-1].feet[side].support),
    error:hypot(heel.x-e.x,heel.y-e.y)}
  });
  const lag={};
  for(const [name,chain] of Object.entries(silks)){
   // These are linear, extensible springs. Subtract a fixed-anchor run at
   // identical wind so a gust cannot masquerade as gait follow-through.
   const still=new Rig.SpringChain(()=>({x:0,y:0}),chain.rest,{
    hz:chain.hz,warmup:-chain.start/chain.hz,wind:chain.wind,
    lag:1.6*chain.rest.length*FPS/sqrt(chain.k),fps:FPS
   });
   let a=0,b=0,u=0,v=0;
   for(let i=0;i<cue.stop*FPS;i++){
    const t=i/FPS,w=t*TAU*2/gait.cycle;
    const y=chain.seek(t).at(-1).y-still.seek(t).at(-1).y;
    const root=chain.anchor(t).y;
    a+=root*sin(w);b+=root*cos(w);u+=y*sin(w);v+=y*cos(w)
   }
   lag[name]=mod(Math.atan2(b,a)-Math.atan2(v,u),TAU)/TAU*FPS*gait.cycle/2
  }
  const g=layer(64,64),square=new Path2D();
  square.rect(12,12,40,40);
  function rim(sign){
   g.clearRect(0,0,64,64);
   Lighting.paint(g,square,'#141414',{light:{x:sign,y:0},color:'#ffffff',strength:1,rim:4});
   return [13,32,50].map(x=>g.getImageData(x,32,1,1).data[0])
  }
  const edges=[rim(1),rim(-1)];
  const path=Silhouette.limbIK({x:7,y:26},{joint:{x:29,y:26},end:{x:29,y:50}},[5,5,4]);
  const joint=g.isPointInPath(path,29,26);
  const ribbon=Ribbon.path([{x:8,y:18},{x:35,y:18},{x:52,y:18}],12,0);
  const tapered=g.isPointInPath(ribbon,10,22)&&!g.isPointInPath(ribbon,50,22);
  return {frameCount:frames.length,maxWideFraction:max(...wide.map(v=>v.fraction)),fits:wide.every(v=>v.fits),
   contacts,lag,edges,joint,tapered}
 });
 save(dir('out/last-train/checks')+'/craft.json',report);
 assert.equal(report.frameCount,192);
 assert(report.fits&&report.maxWideFraction<=.22);
 assert.deepEqual(report.contacts.map(v=>v.frame),Array.from({length:12},(_,i)=>i*12));
 assert(report.contacts.every(e=>e.landed&&e.error<1e-6&&e.sample===2000*e.frame));
 assert(Object.values(report.lag).every(lag=>lag>=2&&lag<=4));
 assert.deepEqual(report.edges,[[20,20,255],[255,20,20]]);
 assert(report.joint&&report.tapered);
 console.log('Last Train OK',report)
}finally{await b.close()}
