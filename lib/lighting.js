// Opaque silhouette paint, directional edge and grounding. No cached drawing state.
globalThis.Lighting=(()=>{
 function blendHex(a,b,amount){
  if(![a,b].every(s=>/^#[0-9a-f]{6}$/i.test(s))||!Number.isFinite(amount))throw TypeError('Expected #rrggbb colors and a finite weight');
  const u=Math.max(0,Math.min(1,amount));
  return '#'+[1,3,5].map(i=>{
   const x=parseInt(a.slice(i,i+2),16),y=parseInt(b.slice(i,i+2),16);
   return Math.round(x+(y-x)*u).toString(16).padStart(2,'0')
  }).join('')
 }
 // light is a vector TOWARD the source in current drawing coordinates.
 // Intersect the silhouette with its displaced copy. This leaves a lit sliver
 // on the exposed side, even when a limb turns through vertical.
 function paint(ctx,path,fill,{ink='#161126',width=2,light,color='#ffd68c',strength=.85,rim=width*.72}={}){
  const d=light?Math.hypot(light.x,light.y):0;
  ctx.save();
  try{
   ctx.lineJoin='round';
   if(width>0&&ink){ctx.strokeStyle=ink;ctx.lineWidth=width*2;ctx.stroke(path)}
   if(!d||rim<=0||strength<=0){ctx.fillStyle=fill;ctx.fill(path);return}
   ctx.fillStyle=blendHex(ink||'#000000',color,strength);ctx.fill(path);
   ctx.clip(path);
   ctx.translate(-rim*light.x/d,-rim*light.y/d);
   ctx.fillStyle=fill;ctx.fill(path)
  }finally{ctx.restore()}
 }
 // A flat sole casts a longer contact patch. Anchor the shadow on the actual
 // supporting endpoint while rolling, never on the moving ankle.
 function patch({support,heel,toe},ground,eps=1e-6){
  if(!support)return null;
  const a=Math.abs(heel.y-ground)<=eps,b=Math.abs(toe.y-ground)<=eps;
  if(!a&&!b)return null;
  const x=a&&b?(heel.x+toe.x)/2:(a?heel.x:toe.x);
  return {x,y:ground,radius:Math.hypot(heel.x-toe.x,heel.y-toe.y)*(a&&b ? .76 : .39)}
 }
 function contactShadow(ctx,foot,ground,{color='#130e24',opacity=.8,depth=.12}={}){
  const p=patch(foot,ground);
  if(!p||p.radius<=0||depth<=0)return;
  ctx.save();
  try{
   ctx.translate(p.x,p.y);ctx.scale(p.radius,p.radius*depth);
   const g=ctx.createRadialGradient(0,0,.08,0,0,1);
   g.addColorStop(0,color);g.addColorStop(1,'transparent');
   ctx.globalAlpha*=opacity;ctx.fillStyle=g;ctx.fillRect(-1,-1,2,2)
  }finally{ctx.restore()}
 }
 return {blendHex,paint,patch,contactShadow}
})();
