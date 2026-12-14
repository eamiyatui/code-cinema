// No browser or render dependencies. Run with node tools/check-rig.mjs.
import assert from 'node:assert/strict';
import '../lib/rig.js';
const {Skeleton,humanoid,solve2Bone,sampleWalkCycle,sole,SpringChain}=globalThis.Rig;
const {abs,hypot,PI,sin,cos}=Math;
const near=(a,b,eps=1e-9)=>assert(abs(a-b)<eps,a+' != '+b);
const dist=(a,b)=>hypot(a.x-b.x,a.y-b.y);
const origin={x:0,y:0};
const s=new Skeleton().add('a',null,2,3,PI/2).add('b','a',4,0,-PI/2).add('c','b',0,3);
near(dist(s.world('c'),{x:2,y:10}),0);
s.set('a',{angle:0});
near(dist(s.world('c'),{x:9,y:3}),0);

let maxIK=0,maxSlip=0,maxGrip=0;
for(const bend of [-1,1])for(let i=0;i<180;i++){
 const angle=i*PI/90,d=2+16*(i%13)/12;
 const target={x:d*cos(angle),y:d*sin(angle)};
 const {joint,end,error}=solve2Bone(origin,target,10,8,bend);
 near(dist(origin,joint),10);near(dist(joint,end),8);
 near(dist(end,target),0);maxIK=Math.max(maxIK,error);
 assert(bend*(joint.x*target.y-joint.y*target.x)>=-1e-9)
}
for(const [a,b,d,miss] of [[5,5,0,0],[5,3,0,2],[3,5,1,1],[4,5,17,8]]){
 const {joint,end,error,reachable}=solve2Bone(origin,{x:d,y:0},a,b);
 near(dist(origin,joint),a);near(dist(joint,end),b);near(error,miss);assert.equal(reachable,!miss)
}
assert.throws(()=>solve2Bone(origin,origin,0,1),RangeError);

const contact=sampleWalkCycle(140/24,{cycle:20/24});
assert.equal(contact.pose,'Contact');assert(contact.left.support);
const body=humanoid(),target={x:83,y:-359},track=new Map(),poses=['Contact','Down','Passing','Up'];
let peaks=0;
for(let i=0;i<=480;i++){
 const t=i/480,w=sampleWalkCycle(t),p=w.pelvis;
 if(i%60===0)assert.equal(w.pose,poses[(i/60)%4]);
 if(p.y<sampleWalkCycle(t-1/480).pelvis.y&&p.y<sampleWalkCycle(t+1/480).pelvis.y)peaks++;
 assert(w.lean>0&&w.hipTwist*w.shoulderTwist<=0);
 body.set('Pelvis',p).set('Spine',{angle:w.lean});
 for(const [name,f,side] of [['L',w.left,1],['R',w.right,-1]]){
  body.set(name+'Hip',{x:side*32*sin(w.hipTwist)});
  const {ankle,phase:u}=f;
  assert(body.ik(name+'Ankle',ankle,1,ankle.angle).reachable);
  const ends=sole(body.world(name+'Ankle'));
  if(u===0)assert(ankle.angle<0);
  if(u===.25)near(ankle.angle,0);
  if(u===.5)assert(ankle.angle>0);
  if(u===.75)assert(abs(ankle.x-p.x)<3);
  if(f.support)near(Math.max(ends.heel.y,ends.toe.y),0);
  for(const key of ['heel','toe']){
   const a=ends[key],id=name+key;
   assert(a.y<1e-9);near(dist(a,f[key]),0);
   if(!f.support||abs(a.y)>1e-9){track.delete(id);continue}
   if(!track.has(id))track.set(id,a.x);
   maxSlip=Math.max(maxSlip,abs(a.x-track.get(id)))
  }
 }
 // A fixed world grip under a moving shoulder, independent of the walk path.
 body.set('Pelvis',{x:0}).set('RShoulder',{x:40*sin(w.shoulderTwist)});
 assert(body.ik('RHand',target,-1,-.17).reachable);
 maxGrip=Math.max(maxGrip,dist(body.world('RHand'),target));
 near(body.world('RHand').angle,-.17)
}
near(maxSlip,0);near(maxGrip,0);assert.equal(peaks,2);
for(const t of [-1,-.5,0,.1,.36,.5,.56,.78,1]){
 const a=sampleWalkCycle(t-1e-8),b=sampleWalkCycle(t+1e-8),c=sampleWalkCycle(t+1-1e-8);
 near(dist(a.pelvis,b.pelvis),0,1e-4);
 for(const side of ['left','right']){
  near(a[side].ankle.angle,b[side].ankle.angle,1e-5);
  for(const k of ['ankle','heel','toe']){
   const p=a[side][k],q=c[side][k];
   near(dist(p,b[side][k]),0,1e-4);
   near(q.x-p.x,312);near(q.y,p.y)
  }
 }
}

const anchor=t=>({x:4*sin(2*PI*t),y:0}),rest=[{x:0,y:22},{x:0,y:22},{x:0,y:22}];
const make=()=>new SpringChain(anchor,rest,{rigid:true,wind:(t,j)=>({x:-1700+300*cos(7*t+j),y:40})});
const chain=make(),seq=Array.from({length:73},(_,i)=>chain.seek(i/24));
assert(seq[0].at(-1).x<-1); // Wind already affects frame zero.
for(const i of [72,0,12,62,62,5,41,1,0,25]){
 assert.deepEqual(chain.seek(i/24),seq[i]);
 assert.deepEqual(make().seek(i/24),seq[i]);
 for(let k=1;k<=rest.length;k++)near(dist(seq[i][k-1],seq[i][k]),22)
}
assert.deepEqual(chain.seek(.331),make().seek(.331));
assert.throws(()=>chain.seek(Infinity),RangeError);
// Fundamental phase delay of a 1 Hz input, measured at 24 fps after settling.
const lagFrames=[];
for(const rigid of [true,false]){
 const test=new SpringChain(anchor,rest,{rigid});
 let a=0,b=0;
 for(let i=24;i<48;i++){
  const t=i/24,x=test.seek(t).at(-1).x;
  a+=x*sin(2*PI*t);b+=x*cos(2*PI*t)
 }
 const lag=-Math.atan2(b,a)*24/(2*PI);
 assert(lag>=2&&lag<=4);lagFrames.push(lag)
}
const hem=new SpringChain(t=>sampleWalkCycle(t).pelvis,rest);
let a=0,b=0;
for(let i=24;i<48;i++){
 const t=i/24,y=hem.seek(t).at(-1).y;
 a+=y*sin(4*PI*t);b+=y*cos(4*PI*t)
}
const verticalLag=-Math.atan2(b,a)*24/(4*PI);
assert(verticalLag>=2&&verticalLag<=4);
console.log('Rig OK',{maxIK,maxSlip,maxGrip,peaks,lagFrames,verticalLag});
