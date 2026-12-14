// 潮声 · Silent rig study. Two strides in profile, then one stride in close-up.
// The camera cuts at 2 s. No simulation, prop or gait reset at the cut.
const spec={
 fps:24,heads:6,headSize:86,shoulderWidth:91,hipWidth:64,palm:24,eyeWidth:20,
 bones:{waist:37,back:110,head:60,shoulderDrop:24,arm:89,forearm:87,thigh:132,shin:130},
 walk:{cycle:1,stride:312,ground:0,bounce:6,lift:37,foot:{heel:16,toe:44,height:17}}
};
const {bones,walk}=spec;
walk.height=spec.headSize*(spec.heads-.5)-bones.waist-bones.back-bones.head;
const shots=[{id:'quay',start:0,end:2},{id:'grip',start:2,end:3}];
function trunk(t){
 const w=Rig.sampleWalkCycle(t,walk),b=Rig.humanoid(bones);
 b.set('Pelvis',w.pelvis).set('Spine',{angle:w.lean}).set('Neck',{angle:-w.lean*.76});
 for(const [s,k] of [['L',1],['R',-1]]){
  b.set(s+'Hip',{x:k*spec.hipWidth*.5*sin(w.hipTwist)});
  b.set(s+'Shoulder',{x:k*spec.shoulderWidth*.5*sin(w.shoulderTwist)})
 }
 return {w,b}
}
function pose(t){
 const {w,b}=trunk(t);
 for(const [s,f] of [['L',w.left],['R',w.right]])b.ik(s+'Ankle',f.ankle,1,f.ankle.angle);
 b.set('LShoulder',{angle:.42*cos(TAU*w.phase-.25)}).set('LElbow',{angle:-.32});
 const grip={x:w.pelvis.x+94,y:-370,angle:-.19};
 b.ik('RHand',grip,-1,grip.angle);
 return {w,b,grip}
}
function inspect(t){
 const {w,b,grip}=pose(t);
 const feet=['L','R'].map((s,i)=>({
  support:(i?w.right:w.left).support,...Rig.sole(b.world(s+'Ankle'),walk.foot)
 }));
 return {frame:Math.round(t*spec.fps),ground:walk.ground,pelvis:w.pelvis,feet,
  grips:[{hand:b.world('RHand'),target:grip}]}
}

// Integrate in a frame translating at constant walking speed. Pure anchors
// evaluate the same torso at every substep, including before the first frame.
function strand(bone,x,y,links,lag,wind){
 const anchor=t=>{
  const {w,b}=trunk(t),p=Rig.point(b.world(bone),x,y);
  return {x:p.x-w.pelvis.x,y:p.y}
 };
 return new Rig.SpringChain(anchor,links.map(([x,y])=>({x,y})),{
  fps:spec.fps,lag,rigid:false,wind:(t,j)=>({x:wind*(-1+.6*sin(7*t+j*.5)+.32*cos(11*t))})
 })
}
const chains={
 hair:strand('Head',-21,-8,[[-13,34],[-21,25],[-35,10]],3.5,4700),
 curl:strand('Head',-12,2,[[-14,33],[-20,24],[-19,17]],2.6,5800),
 fringe:strand('Head',5,-16,[[4,30],[-5,22]],2.2,1200),
 hem:strand('Pelvis',-31,-27,[[-17,63],[-26,64]],3.1,2450),
 tie:strand('Neck',-4,14,[[-39,6],[-34,17]],3.6,2000),
 bag:strand('RShoulder',-7,-3,[[-35,66],[-4,62]],2.4,480)
};
function fabric(t,x){
 const out={};
 for(const [name,chain] of Object.entries(chains))out[name]=chain.seek(t).map(p=>({x:p.x+x,y:p.y}));
 return out
}
