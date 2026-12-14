// World coordinates in canvas units (+y down), seconds, radians. Standalone classic script.
globalThis.Rig=(()=>{
 const {sin,cos,atan2,hypot,sqrt,abs,min,max,floor,round,PI}=Math;
 const clamp=(x,a,b)=>min(b,max(a,x));
 function smooth(x){x=clamp(x,0,1);return x*x*(3-2*x)}
 function positive(...values){
  if(values.some(x=>!Number.isFinite(x)||x<=0))throw RangeError('Expected positive finite dimensions or rates')
 }
 function point(p,x,y){
  const a=cos(p.angle),b=sin(p.angle);
  return {x:p.x+x*a-y*b,y:p.y+x*b+y*a}
 }

 // +1 places a knee to the right of a downward limb. Project unreachable
 // requests to the annulus, preserving both link lengths even at the origin.
 function solve2Bone(root,target,l1,l2,bend=1){
  positive(l1,l2);
  const x=target.x-root.x,y=target.y-root.y,r=hypot(x,y);
  const dx=r?x/r:0,dy=r?y/r:1,d=clamp(r,abs(l1-l2),l1+l2);
  const along=d?clamp((d*d+(l1-l2)*(l1+l2))/(2*d),-l1,l1):0;
  const side=(bend<0?-1:1)*sqrt(max(0,(l1-along)*(l1+along)));
  const joint={x:root.x+dx*along+dy*side,y:root.y+dy*along-dx*side};
  const end={x:root.x+dx*d,y:root.y+dy*d};
  return {joint,end,error:hypot(end.x-target.x,end.y-target.y),reachable:r===d}
 }

 class Skeleton {
  constructor(){this.bones=new Map()}
  bone(name){
   const b=this.bones.get(name);
   if(!b)throw Error('Unknown bone '+name);
   return b
  }
  add(name,parent=null,x=0,y=0,angle=0){
   if(this.bones.has(name))throw Error('Duplicate bone '+name);
   if(parent!==null)this.bone(parent);
   this.bones.set(name,{parent,x,y,angle});
   return this
  }
  set(name,pose){
   const b=this.bone(name);
   for(const k of ['x','y','angle'])if(pose[k]!==undefined)b[k]=pose[k];
   return this
  }
  world(name){
   const {x,y,angle,parent}=this.bone(name);
   if(parent===null)return {x,y,angle};
   const p=this.world(parent);
   return {...point(p,x,y),angle:p.angle+angle}
  }
  // Solve the last two links up to 'tip'. Keep bind offsets, rotate parents.
  ik(tip,target,bend=1,angle){
   const c=this.bone(tip),b=this.bone(c.parent),a=this.bone(b.parent);
   const p=this.world(b.parent),base=a.parent===null?0:this.world(a.parent).angle;
   const result=solve2Bone(p,target,hypot(b.x,b.y),hypot(c.x,c.y),bend);
   const {joint:q,end:r}=result;
   const upper=atan2(q.y-p.y,q.x-p.x)-atan2(b.y,b.x);
   const lower=atan2(r.y-q.y,r.x-q.x)-atan2(c.y,c.x);
   a.angle=upper-base;b.angle=lower-upper;
   if(angle!==undefined)c.angle=angle-lower;
   return result
  }
 }

 // Shoulder and hip x offsets are projected from the twist in the shot.
 function humanoid({waist=37,back=110,head=60,shoulderDrop=24,arm=89,forearm=87,thigh=132,shin=130}={}){
  positive(waist,back,head,arm,forearm,thigh,shin);
  const body=new Skeleton().add('Pelvis').add('Spine','Pelvis',0,-waist)
   .add('Neck','Spine',0,-back).add('Head','Neck',0,-head);
  for(const s of ['L','R']){
   body.add(s+'Shoulder','Spine',0,shoulderDrop-back).add(s+'Elbow',s+'Shoulder',0,arm)
    .add(s+'Hand',s+'Elbow',0,forearm);
   body.add(s+'Hip','Pelvis').add(s+'Knee',s+'Hip',0,thigh).add(s+'Ankle',s+'Knee',0,shin)
  }
  return body
 }

 // Reconstruct both sole endpoints from the actual FK ankle, also for QA.
 function sole(ankle,{heel=16,toe=44,height=17}={}){
  return {heel:point(ankle,-heel,height),toe:point(ankle,toe,height)}
 }
 const poses=['Contact','Down','Passing','Up'];
 function sampleWalkCycle(t,{cycle=1,stride=312,x=0,ground=0,height=266,bounce=6,lift=37,foot={}}={}){
  const {heel=16,toe=44,height:h=17}=foot;
  positive(cycle,height,heel,toe,h);
  // Snap representational noise at key poses (e.g. durations of 20/24 s).
  const raw=t/cycle,key=round(raw*8)/8,time=abs(raw-key)<1e-12?key:raw;
  const phase=time-floor(time),step=phase*2%1,i=floor(step*4);
  // Two weight transfers per full stride. Ease between the four poses.
  const v=step*4-i,keys=[0,1,0,-1,0];
  const bob=keys[i]+(keys[i+1]-keys[i])*(i%2?v*v:v*(2-v));
  const twist=cos(2*PI*phase);
  function leg(offset){
   const n=floor(time-offset),u=time-offset-n,swing=(u-.56)/.44;
   const support=u<.56;
   // From touchdown to toe-off the footprint is independent of the body.
   // Swing between footprints. Roll around a planted heel, then a planted toe.
   // Bias swing forward so the free ankle passes under the hip at Passing.
   const q=swing+.26*swing*(1-swing),px=x+stride*(n+offset+.25+smooth(q));
   const py=ground-(support?0:lift*sin(PI*q)**2);
   const angle=support?-.2*(1-smooth(u/.1))+.48*smooth((u-.36)/.20)
    :.48*(1-smooth(swing/.5))-.2*smooth((swing-.5)/.5);
   const pivot=angle<0?-heel:toe;
   const ankle={x:px+pivot*(1-cos(angle))+h*sin(angle),y:py-pivot*sin(angle)-h*cos(angle),angle};
   return {phase:u,support,ankle,...sole(ankle,foot)}
  }
  return {phase,pose:poses[i],pelvis:{x:x+stride*time,y:ground-height+bounce*bob},
   lean:.067+.012*bob,hipTwist:.19*twist,shoulderTwist:-.24*twist,left:leg(0),right:leg(.5)}
 }

 // Damped springs in series. 'rest' holds per-link rest vectors, not endpoints.
 // Only the integer tick advances state. All callbacks must be pure, including
 // at negative times during warm-up. Snapshots never alias the live solver.
 class SpringChain {
  constructor(anchor,rest,{hz=120,warmup=.75,fps=24,lag=3,damping=.8,wind,rigid=false}={}){
   positive(hz,fps,lag,damping);
   if(!rest.length||!Number.isSafeInteger(round(warmup*hz))||warmup<0)throw RangeError('Invalid chain or warm-up');
   this.rest=rest.map(({x,y})=>{const length=hypot(x,y);positive(length);return {x,y,length}});
   // At low frequency, one driven spring lags by about 2*zeta/omega seconds.
   const omega=2*damping*rest.length*fps/lag;
   Object.assign(this,{anchor,hz,wind,rigid,dt:1/hz,k:omega*omega,drag:2*damping*omega,start:-round(warmup*hz)});
   this.reset()
  }
  reset(){
   this.i=this.start;
   const {x,y}=this.anchor(this.i/this.hz);
   this.nodes=[{x,y}];
   for(const r of this.rest){
    const p=this.nodes.at(-1);
    this.nodes.push({x:p.x+r.x,y:p.y+r.y,vx:0,vy:0})
   }
  }
  step(){
   const {nodes,dt,k,drag}=this,t=++this.i/this.hz,root=this.anchor(t);
   nodes[0]={x:root.x,y:root.y};
   const denom=1+dt*drag+dt*dt*k;
   for(let j=0;j<this.rest.length;j++){
    const a=nodes[j],b=nodes[j+1],r=this.rest[j],force=this.wind?.(t,j);
    // Implicit Euler for the spring and damper, plus external acceleration.
    let dx=dt*(b.vx+dt*(k*(a.x+r.x-b.x)+(force?.x??0)))/denom;
    let dy=dt*(b.vy+dt*(k*(a.y+r.y-b.y)+(force?.y??0)))/denom;
    if(this.rigid){
     const x=b.x+dx-a.x,y=b.y+dy-a.y,d=hypot(x,y);
     dx=a.x-b.x+(d?r.length*x/d:r.x);
     dy=a.y-b.y+(d?r.length*y/d:r.y)
    }
    b.x+=dx;b.y+=dy;b.vx=dx/dt;b.vy=dy/dt
   }
  }
  seek(t){
   const target=round(t*this.hz);
   if(!Number.isSafeInteger(target)||target<0)throw RangeError('Expected a non-negative timeline time');
   if(target<this.i)this.reset();
   while(this.i<target)this.step();
   return this.nodes.map(({x,y})=>({x,y}))
  }
 }
 return {Skeleton,humanoid,point,solve2Bone,sole,sampleWalkCycle,SpringChain}
})();
