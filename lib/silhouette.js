// Actor dimensions and filled contours. Keep the rig independent of Canvas.
globalThis.Silhouette=(()=>{
 const presets={
  silhouette:{heads:6,legShare:266/516,shoulders:91/86},
  storybook:{heads:4,legShare:.46,shoulders:.94},
  distant:{heads:5.5,legShare:.50,shoulders:1.12}
 };
 // 'height' is the design height, before leaning or weight transfer. Scale
 // stride, feet, pelvis and leg bones together to preserve IK reach.
 function metrics(headSize,style='silhouette'){
  if(!Object.hasOwn(presets,style)||!Number.isFinite(headSize)||headSize<=0)throw RangeError('Invalid actor size or style');
  const {heads,legShare,shoulders}=presets[style],height=headSize*heads;
  const hip=height*legShare,s=hip/266,head=headSize*(60/86);
  const spine=height-headSize/2-head-hip,waist=spine*(37/147);
  const bones={head,waist,back:spine-waist,shoulderDrop:spine*(24/147),
   arm:spine*(89/147),forearm:spine*(87/147),thigh:132*s,shin:130*s};
  const foot={heel:16*s,toe:44*s,height:17*s};
  const walk={cycle:1,stride:312*s,ground:0,height:hip,bounce:6*s,lift:37*s,foot};
  return {style,heads,headSize,height,shoulderWidth:headSize*shoulders,hipWidth:64*s,bones,walk}
 }
 // Measure actual projected crown and sole, including a hat when present.
 function framing(crownY,soleY,frameHeight,limit=.25){
  if(![crownY,soleY,frameHeight,limit].every(Number.isFinite)||frameHeight<=0||limit<=0||limit>1)throw RangeError('Invalid framing');
  const fraction=Math.abs(soleY-crownY)/frameHeight;
  return {fraction,fits:fraction<=limit}
 }
 // Both segments wind the same way so nonzero fill joins the elbow/knee
 // before lighting. Radii and bulge are in the same space as the joints.
 function limb(a,b,r0,r1,{bulge=0,at=.4}={}){
  const dx=b.x-a.x,dy=b.y-a.y,d=Math.hypot(dx,dy),p=new Path2D();
  if(!(r0>0&&r1>0&&at>=0&&at<=1))throw RangeError('Invalid limb profile');
  if(d<1e-8){p.arc(a.x,a.y,Math.max(r0,r1),0,Math.PI*2);p.closePath();return p}
  const nx=-dy/d,ny=dx/d,angle=Math.atan2(dy,dx),half=Math.PI/2;
  const x=a.x+at*dx,y=a.y+at*dy,r=r0+(r1-r0)*at+bulge;
  p.moveTo(a.x-nx*r0,a.y-ny*r0);
  p.quadraticCurveTo(x-nx*r,y-ny*r,b.x-nx*r1,b.y-ny*r1);
  p.arc(b.x,b.y,r1,angle-half,angle+half);
  p.quadraticCurveTo(x+nx*r,y+ny*r,a.x+nx*r0,a.y+ny*r0);
  p.arc(a.x,a.y,r0,angle+half,angle+3*half);
  p.closePath();return p
 }
 function limbIK(root,{joint,end},[r0,r1,r2],{upper,lower}={}){
  const p=limb(root,joint,r0,r1,upper);
  p.addPath(limb(joint,end,r1,r2,lower));
  return p
 }
 return {metrics,framing,limb,limbIK}
})();
