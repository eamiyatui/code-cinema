// Reflection and all screen effects are reconstructed on every draw.
const person=layer(W,H),paper=grain(715);
function reflect(t,cam){
 const m=cam.detail?4:1;
 c.save();c.globalAlpha=.64;
 for(let dy=0;dy<H-cam.y;){
  const h=1+floor((dy/240+1)*m*.87);
  let k=(noise(33+t*6,dy*.43/m)-.5)*1.8+.57*sin(.21*dy/m+5*t);
  for(const e of steps){
   const a=t-e.t;
   if(a>=0&&a<1)k+=sin(.34*dy/m-21*a)*exp(-sq((dy/m-a*29)/11))*(1-a)
  }
  const dx=k*min(21*m,dy*.18);
  c.drawImage(person.canvas,0,cam.y-dy-h,W,h,dx,cam.y+dy,W,h);dy+=h
 }
 c.restore()
}
// Fixed world marks in shallow water make sliding visible during tracking.
function shoal(cam){
 const rng=random(278);
 for(let i=0;i<94;i++){
  const x=cam.x+(rng()*5300-1660-cam.root)*cam.scale;
  const y=cam.y+(rng()-.5)*86*cam.scale,w=(2+8*rng())*cam.scale;
  if(x<0||x>W||abs(y-cam.y)<cam.scale*13)continue;
  oval(x,y,w*2,w*.37,'#170e3166');oval(x,y-w*.23,w,w*.48,'#21162e');
  oval(x+w*.4,y-w*.5,w*.45,w*.13,'#cc7062')
 }
}
function waterHits(t,cam,front){
 for(const e of steps){
  const a=t-e.t;
  if(a<=0||a>1.3)continue;
  const x=cam.x+(e.x-cam.root)*cam.scale;
  const fade=1-ease(a,.11,1.3),r=random(872+e.id);
  const pop=MotionDetail.stepImpact(a);
  at(x,cam.y,0,cam.scale,()=>{
   if(!front){
    for(let n=0;n<4;n++){
     const u=a-n*.082;
     if(u<=0)continue;
     const radius=10+142*(1-exp(-u*2.53));
     alpha(fade*.85,()=>{
      c.beginPath();c.ellipse(0,0,radius,radius*.136,0,0,TAU);
      c.strokeStyle='#1b122f';c.lineWidth=2.3;c.stroke();
      c.strokeStyle=n%2?'#fb8a3a':'#ffe086';c.lineWidth=1.12;c.stroke();
      for(let i=0;i<6;i++){
       const theta=.44+i*.98+u*.51;
       c.beginPath();c.ellipse(0,0,radius+2,radius*.136+1,0,theta,theta+.25);
       c.strokeStyle='#fff8c1';c.lineWidth=.85;c.stroke()
      }
     })
    }
   }
   if(a>.52)return;
   if(!front&&cam.detail)light(0,-7,60,44,'#ff8a27',pop*.36);
   const n=cam.detail?106:43;
   for(let j=0;j<n;j++){
    const vx=552*(r()-.5),vy=52+r()**2*312,vz=(r()-.5)*57,age=a-r()*.075;
    const life=2*vy/1510,size=(.28+r()**3*1.88);
    if(age<=0||age>=life||front!==(vz>0))continue;
    const u=vx*age,v=age*(755*age-vy+vz),k=1-age/life;
    const l=size*(1.1+k*1.8);
    oval(u,v,size*k+.15,l,'#6d4250',vx/236);
    oval(u+.24,v-.44,size*k,l*.86,j%3?'#ffba51':'#fffad2',vx/236);
    if(cam.detail&&size>1.3)oval(u+.42,v-1,size*k*.54,l*.4,'#fff8dd',vx/236)
   }
   if(front&&pop>.01)for(let i=0;i<24;i++){
    const theta=i*2.4;
    oval(cos(theta)*(11+a*116),sin(theta)*(1+a*14),pop*3,pop*.84,'#ffeda8')
   }
  })
 }
}
function rushes(t,cam){
 const rng=random(867);
 for(let bank=0;bank<2;bank++){
  for(let i=0;i<242;i++){
   const x=mod(2520*rng()-cam.root*(.53+.56*bank),2520)-300;
   const y=H+52-125*rng()+bank*74;
   const edge=pow(min(1,abs(x/W-.5)*2),3),h=(62+264*edge)*(.3+.83*rng())*(1+bank*.34);
   const dx=h*(.32*cos(i*9)-.27-.11*air(t)-.08*sin(4*t+i+x*.003));
   const tip={x:x+dx,y:y-h};
   const stem=[{x,y},{x:x+dx*.26,y:y-h*.46},tip];
   const k=bank?'#100f23':i%3?'#25172d':'#452038';
   c.fillStyle=k;c.fill(Ribbon.path(stem,bank?7:3,.9));
   if(i%3){
    const angle=Math.atan2(dx*1.3,h);
    oval(tip.x,tip.y,bank?4:2.5,h*.098,k,angle);
    if(!bank)oval(tip.x+2,tip.y,1,h*.09,'#fa9451',angle);
    if(h>158&&i%4===1)at(tip.x,tip.y,angle,1,()=>{
     for(let j=-10;j<=10;j++){
      const l=h*.013*j;
      line([[0,l],[j%2?-7:7,l-11+3*cos(j)]],bank?'#20122a':'#934352',1.6)
     }
    })
   }
   const p=stem[1];
   c.fillStyle=k;c.fill(Ribbon.path([p,{x:p.x+dx*.77-9,y:p.y-.28*h},{x:p.x+dx-32,y:p.y-h*.37}],5+3*bank,0))
  }
 }
}
function sparks(t){
 const rng=random(991);
 for(let i=0;i<82;i++){
  const x=rng()*(W+320)-160,y=H*(.59+.44*rng()),s=.56+1.6*rng();
  const atTime=v=>({x:x+42*sin(v*.91+i*22)-v*18,y:y+26*cos(v*1.88+i*.8)});
  const q=Ribbon.trail(atTime,t,.16,4),p=q[0],gain=.48+.46*cos(i*7+t*4);
  c.fillStyle='#ff7d313d';c.fill(Ribbon.path(q,s*1.4,0));
  light(p.x,p.y,s*16,s*12,'#ff740f',gain*.66);
  oval(p.x,p.y,s,s,'#ffdb77')
 }
}
function draw(t){
 const p=pose(t),cam=camera(t,p),f=clothAt(t,p.w.pelvis.x);
 if(!cam.detail)drawIn(ridge,()=>horizon(t));
 surface(t,cam);
 const world=fn=>at(cam.x-cam.root*cam.scale,cam.y,0,cam.scale,fn);
 person.clearRect(0,0,W,H);
 drawIn(person,()=>{
  c.lineJoin=c.lineCap='round';
  world(()=>traveler(p,f,t,cam))
 });
 reflect(t,cam);shoal(cam);waterHits(t,cam,false);
 world(()=>{for(const foot of feet(p))Lighting.contactShadow(c,foot,gait.ground,{depth:.18})});
 c.drawImage(person.canvas,0,0);
 waterHits(t,cam,true);
 if(!cam.detail){rushes(t,cam);sparks(t)}
 const edge=c.createRadialGradient(945,504,419,945,504,1170);
 edge.addColorStop(0,'#1d0c2900');edge.addColorStop(1,'#10092187');
 box(0,0,W,H,edge);
 alpha(.48,()=>box(0,0,W,H,paper),'overlay')
}
publish({fps:FPS,duration,shots,draw,inspect,score});
