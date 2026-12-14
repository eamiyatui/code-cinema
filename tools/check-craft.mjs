// Portable math and API checks. Pixel tests live with the sample.
import assert from 'node:assert/strict';
import '../lib/rig.js';
import '../lib/silhouette.js';
import '../lib/ribbon.js';
import '../lib/lighting.js';
import '../lib/motion-detail.js';
const {hypot,abs,sin}=Math;
const near=(a,b)=>assert(abs(a-b)<1e-8,a+' != '+b);
const distance=(a,b)=>hypot(a.x-b.x,a.y-b.y);
let maxError=0,samples=0;
for(const style of ['silhouette','storybook','distant'])for(const unit of [14,86,137]){
 const m=Silhouette.metrics(unit,style),b=Rig.humanoid(m.bones);
 near(m.heads*unit,m.height);
 near(unit/2-b.world('Head').y+m.walk.height,m.height);
 for(let i=0;i<240;i++){
  const w=Rig.sampleWalkCycle(i/240,m.walk);
  b.set('Pelvis',w.pelvis);
  for(const [s,f,k] of [['L',w.left,1],['R',w.right,-1]]){
   b.set(s+'Hip',{x:k*m.hipWidth*.5*sin(w.hipTwist)});
   const {ankle}=f,result=b.ik(s+'Ankle',ankle,1,ankle.angle);
   const actual=Rig.sole(b.world(s+'Ankle'),m.walk.foot);
   const patch=Lighting.patch({...actual,support:f.support},m.walk.ground);
   assert.equal(!!patch,f.support);
   if(patch)near(patch.x,ankle.angle<0?f.heel.x:ankle.angle>0?f.toe.x:(f.heel.x+f.toe.x)/2);
   maxError=Math.max(maxError,result.error,distance(actual.toe,f.toe),distance(actual.heel,f.heel));samples++
  }
 }
}
near(maxError,0);
assert(Silhouette.framing(50,150,400).fits);
assert(!Silhouette.framing(50,151,400).fits);
assert.throws(()=>Silhouette.metrics(0),RangeError);
assert.throws(()=>Silhouette.metrics(80,'unknown'),RangeError);

const q=[{x:0,y:0},{x:0,y:2},{x:0,y:2},{x:0,y:10}];
const {left,right}=Ribbon.edges(q,12,2);
assert.deepEqual(left.map((p,i)=>distance(p,right[i])),[12,10,2]);
const turn=Ribbon.edges([q[0],q[1],q[0]],u=>10*u);
near(distance(turn.left[1],turn.right[1]),5);
assert.deepEqual(Ribbon.edges([q[0],q[0]],2),{left:[],right:[]});
const point=t=>({x:10*t,y:t*t});
assert.deepEqual(Ribbon.trail(point,.5,1,2),[point(.5),point(0),point(-.5)]);
assert.equal(Lighting.blendHex('#000000','#ffffff',.5),'#808080');
assert.equal(Lighting.blendHex('#001020','#ffffff',-1),'#001020');
assert.throws(()=>Lighting.blendHex('rgb','#123456',.5),TypeError);

const {landings,microLife,stepImpact}=MotionDetail;
const events=landings(.25,2.25,1,(t,s)=>Rig.sampleWalkCycle(t-.25)[s==='L'?'left':'right']);
assert.deepEqual(events.map(e=>e.side),['L','R','L','R']);
assert.deepEqual(events.map(e=>e.t),[.25,.75,1.25,1.75]);
for(let i=1;i<events.length;i++)near(events[i].x-events[i-1].x,156);
assert.throws(()=>landings(0,1,0),RangeError);
assert.deepEqual([-.1,0,.075,.26,.9].map(t=>stepImpact(t)),[0,0,1,0,0]);
const series=Array.from({length:240},(_,i)=>microLife(i/24,45));
for(let i=239;i>=0;i--){
 const m=microLife(i/24,45);assert.deepEqual(m,series[i]);
 assert(Object.values(m).every(x=>abs(x)<=1))
}
assert.notDeepEqual(microLife(1,1),microLife(1,2));
console.log('Character craft OK',{samples,maxError,landings:events.length});
