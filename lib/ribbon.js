// Geometry for SpringChain shots, foliage and time-sampled trails. World {x,y} points.
globalThis.Ribbon=(()=>{
 // Offsets are perpendicular to the local tangent, not screen vertical.
 // Width interpolation uses arc length so tightly spaced knots don't pinch.
 function edges(points,width,tip=0){
  const q=[],s=[0],left=[],right=[];
  for(const p of points){
   const prev=q.at(-1);
   if(prev){
    const step=Math.hypot(p.x-prev.x,p.y-prev.y);
    if(step<1e-7)continue;
    s.push(s.at(-1)+step)
   }
   q.push(p)
  }
  if(q.length<2)return {left,right};
  for(let i=0;i<q.length;i++){
   const a=q[Math.max(i-1,0)],b=q[Math.min(i+1,q.length-1)],p=q[i],u=s[i]/s.at(-1);
   let x=b.x-a.x,y=b.y-a.y,d=Math.hypot(x,y);
   if(d<1e-7){x=p.x-a.x;y=p.y-a.y;d=Math.hypot(x,y)}
   const w=typeof width==='function'?width(u):width+(tip-width)*u;
   if(!Number.isFinite(w)||w<0)throw RangeError('Invalid ribbon width');
   const dx=-y*w/(2*d),dy=x*w/(2*d);
   left.push({x:p.x+dx,y:p.y+dy});right.push({x:p.x-dx,y:p.y-dy})
  }
  return {left,right}
 }
 // Interpolate the two contours separately, with a straight cut at each end.
 function curve(q,p=new Path2D(),join=false){
  if(!q.length)return p;
  if(join)p.lineTo(q[0].x,q[0].y);else p.moveTo(q[0].x,q[0].y);
  for(let i=1;i<q.length;i++){
   const a=q[i-2]||q[0],b=q[i-1],d=q[i],e=q[i+1]||d;
   p.bezierCurveTo(b.x+(d.x-a.x)/6,b.y+(d.y-a.y)/6,d.x-(e.x-b.x)/6,d.y-(e.y-b.y)/6,d.x,d.y)
  }
  return p
 }
 function path(points,width,tip=0){
  const {left,right}=edges(points,width,tip);
  const p=curve(left);
  if(right.length){curve(right.reverse(),p,true);p.closePath()}
  return p
 }
 // A cheap streak for distant particles. Physical cloth stays on Rig.SpringChain.
 function trail(sample,t,span=.16,segments=5){
  if(!Number.isInteger(segments)||segments<1||!Number.isFinite(span)||span<0)throw RangeError('Invalid trail');
  return Array.from({length:segments+1},(_,i)=>sample(t-span*i/segments))
 }
 return {edges,curve,path,trail}
})();
