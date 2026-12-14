const FPS=24,duration=8,cue={water:60/FPS,return:96/FPS,stop:120/FPS,whistle:126/FPS};
const shots=[{id:'bank',start:0,end:cue.water},{id:'reflections',start:cue.water,end:cue.return},
 {id:'whistle',start:cue.return,end:duration}];
const model=Silhouette.metrics(86),gait=model.walk;
const air=t=>MotionDetail.microLife(t,17).breeze+.85*exp(-sq((t-5.82)/.47));

function posture(t){
 const dt=t-cue.stop,hold=ease(dt,0,.65),look=ease(t,cue.whistle,6.19);
 const m=MotionDetail.microLife(t,3),w=Rig.sampleWalkCycle(min(t,cue.stop+.65),gait);
 if(dt>0){
  // The left sole stays planted. Shorten the right step only while airborne.
  w.left=Rig.sampleWalkCycle(cue.stop+min(.25,dt),gait).left;
  w.right.ankle.x-=100*ease(dt,.06,.50);
  Object.assign(w.right,Rig.sole(w.right.ankle,gait.foot));
  const u=seg(dt,0,.65);
  w.pelvis.x=cue.stop*gait.stride+106*u*(2-u)+hold*3*m.weight;
  w.pelvis.y=mix(w.pelvis.y,-273+1.15*m.breath,hold);
  w.lean=mix(w.lean,.016+.012*m.weight,hold);
  w.hipTwist*=1-hold;w.shoulderTwist*=1-hold
 }
 const b=Rig.humanoid(model.bones);
 b.set('Pelvis',w.pelvis).set('Spine',{angle:w.lean})
  .set('Neck',{angle:-w.lean*.75-.04*look})
  .set('Head',{angle:.08+.022*m.nod-.23*look});
 for(const [s,k] of [['L',1],['R',-1]]){
  b.set(s+'Hip',{x:k*model.hipWidth*.5*sin(w.hipTwist)});
  b.set(s+'Shoulder',{x:k*model.shoulderWidth*.5*sin(w.shoulderTwist)-k*hold*5,
   y:model.bones.shoulderDrop-model.bones.back-hold*1.6*m.breath})
 }
 return {b,w,hold,m}
}
function pose(t){
 const p=posture(t),{b,w,hold,m}=p,root=w.pelvis;
 const swing=(1-hold)*cos(w.phase*TAU-.22),theta=.115*swing+.093*m.sway+.052*air(t);
 const hook={x:root.x+107+14*swing+8*hold*m.weight,y:root.y-47+6*swing-4*hold*m.breath};
 const lantern={...Rig.point({...hook,angle:theta},0,90),angle:theta};
 const grip=Rig.point(lantern,0,-90);
 b.ik('RHand',grip,-1,theta);
 b.set('LShoulder',{angle:.26+.42*swing+hold*.06*m.sway}).set('LElbow',{angle:-.32});
 for(const [s,f] of [['L',w.left],['R',w.right]])b.ik(s+'Ankle',f.ankle,1,f.ankle.angle);
 return {...p,lantern,grip}
}
function footAt(t,side){
 return Rig.sole(pose(t).b.world(side+'Ankle'),gait.foot)
}
const steps=MotionDetail.landings(0,cue.stop+.6,gait.cycle,footAt);
const pressure=t=>steps.reduce((a,e)=>a+MotionDetail.stepImpact(t-e.t),0);

// Drive the cloth in a frame translating with the character. Camera cuts
// never change the wind, the substep clock or the attachment coordinates.
function cloth(bone,x,y,vectors,lag,deflect){
 const anchor=t=>{
  const {b,w}=posture(t),q=Rig.point(b.world(bone),x,y);
  return {x:q.x-w.pelvis.x,y:q.y}
 };
 const k=sq(1.6*FPS*vectors.length/lag);
 return new Rig.SpringChain(anchor,vectors.map(([x,y])=>({x,y})),{
  fps:FPS,lag,hz:144,warmup:1,wind(t,j){
   const [x,y]=deflect(t,j,air(t));return {x:k*x,y:k*y}
  }
 })
}
const silks={
 scarf:cloth('Neck',-19,5,[[-33,2],[-42,7],[-42,0],[-42,5],[-43,8],[-40,9]],3.4,
  (t,j,v)=>[-3*v,14*sin(5*t-j*1.18)-7*v+6*cos(2.9*t-j*.62)]),
 fold:cloth('Neck',-18,8,[[-34,15],[-35,7],[-35,7],[-33,15]],2.7,
  (t,j,v)=>[-4*v,11*sin(5.9*t-j*1.42-.4)-6*v]),
 hair:cloth('Head',-19,5,[[-17,24],[-20,13],[-20,9]],2.45,
  (t,j,v)=>[-3*v,4*sin(7*t-j)-3*v]),
 hem:cloth('Pelvis',-34,-22,[[-14,48],[-17,46],[-27,35]],3.1,
  (t,j,v)=>[-3*v+3*cos(6*t-j),4*sin(7*t-j)-5*v+2*pressure(t)])
};
function clothAt(t,x){
 return Object.fromEntries(Object.entries(silks).map(([key,chain])=>
  [key,chain.seek(t).map(p=>({x:p.x+x,y:p.y}))]))
}
function camera(t,p){
 const detail=t>=cue.water&&t<cue.return,wide=t<cue.water;
 const scale=wide ? .404+.008*t : detail ? 3.95 : 1.228+.098*ease(t,4,8);
 const x=wide?510+84*t:detail?884:610+77*min(t-4,1.5);
 const y=wide?840:detail?637:920;
 return {detail,wide,scale,x,y,root:p.w.pelvis.x}
}
function feet(p){
 return ['L','R'].map((s,i)=>({support:(i?p.w.right:p.w.left).support,
  ...Rig.sole(p.b.world(s+'Ankle'),gait.foot)}))
}
function inspect(t){
 const p=pose(t),cam=camera(t,p),head=p.b.world('Head');
 const crown=Rig.point(head,0,-model.headSize/2);
 return {frame:Math.round(t*FPS),ground:gait.ground,feet:feet(p),pelvis:p.w.pelvis,
  grips:[{hand:p.b.world('RHand'),target:p.grip}],
  framing:cam.wide?Silhouette.framing(cam.y+crown.y*cam.scale,cam.y,H,.22):null}
}
