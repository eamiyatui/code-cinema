// Work in the rig's world coordinates. All light vectors point toward the sunset.
const outline='#130f26',violet='#241c3b',sunEdge='#ffd783';
let sunAngle;
function paint(p,fill,rim=1.8,strength=.87,angle=0){
 const dir=sunAngle-angle;
 Lighting.paint(c,p,fill,{light:{x:cos(dir),y:sin(dir)},ink:outline,color:sunEdge,
  strength,width:rim*.58,rim})
}
function shape(d,fill,rim,strength,angle){paint(new Path2D(d),fill,rim,strength,angle)}
function stroke(p,k,w){c.strokeStyle=k;c.lineWidth=w;c.stroke(typeof p==='string'?new Path2D(p):p)}
function joint(p,fn){at(p.x,p.y,p.angle,1,fn)}
function limb(b,keys,radii,fill,amount){
 const [a,j,z]=keys.map(k=>b.world(k));
 const p=Silhouette.limbIK(a,{joint:j,end:z},radii,{upper:{bulge:6},lower:{bulge:4}});
 paint(p,fill,2.6,amount)
}
function boots(b,s){
 const near=s==='R',tone=near?'#201932':'#141229';
 limb(b,[s+'Hip',s+'Knee',s+'Ankle'],[23,15,10],tone,near?.72:.27);
 const ankle=b.world(s+'Ankle'),knee=b.world(s+'Knee');
 const angle=Math.atan2(knee.x-ankle.x,ankle.y-knee.y);
 at(ankle.x,ankle.y,angle,1,()=>{
  shape('M-12 1L-14-19L-16-24L-13-28L-17-72Q-1-78 16-71L13-32L16-25L12-21L12 2Z',
   near?'#372136':'#22162c',2,near?.8:.4,angle);
  shape('M-18-74Q1-78 17-73L17-64Q1-68-18-65Z','#4b283b',1.5,.75,angle);
  shape('M-8-62L3-64L-1-32L9-27L-5-31L-3-24L-10-27Z','#21172e',0);
  stroke('M-12-60L-9-34L-2-26L-10-24M-11-19Q0-12 13-19','#170f22',2.2);
  box(-11,-22,21,4,'#754037');box(4,-22,5,4,'#e17d46');box(5,-21,3,2,'#673843');
  stroke('M-13-67Q0-71 12-67M11-59L9-38','#aa5042',.75)
 });
 joint(ankle,()=>{
  const {heel,toe,height}=gait.foot;
  const shoe=new Path2D(`M${-heel} 12L-14-11Q-2-6 12-13Q19-3 26-3Q${toe} -3 ${toe} 10L${toe} 14L${-heel} 14Z`);
  paint(shoe,near?'#332036':'#20162e',1.7,near?.91:.5,ankle.angle);
  c.fillStyle='#100e20';
  c.fill(new Path2D(`M${-heel} 9Q4 12 ${toe} 9V${height}H12Q6 12 1 ${height}H${-heel}Z`));
  stroke('M-14 8Q11 12 43 8',near?'#cf7046':'#7b3c41',1.15);
  stroke('M17-2L25 1M14 1L21 4','#925142',1);
  stroke('M-13-8L-11 5M28-1Q26 1 27 7','#794150',.74)
 })
}
function coat(p,f){
 const {b,w}=p,hip=w.pelvis,neck=b.world('Neck');
 const front=max(b.world('LKnee').x,b.world('RKnee').x)-hip.x;
 const tail=f.hem.map(a=>({x:a.x-hip.x,y:a.y-hip.y}));
 at(hip.x,hip.y,0,1,()=>{
  const u=tail.at(-1),a=front+13;
  const panel=Ribbon.curve(tail);
  panel.quadraticCurveTo(-10,145,a,85);
  panel.quadraticCurveTo(a-21,46,35,-37);
  panel.lineTo(38,-78);panel.quadraticCurveTo(53,-94,26,-138);
  panel.lineTo(neck.x-hip.x,-149);
  panel.quadraticCurveTo(-46,-132,-32,-95);
  panel.lineTo(-27,-61);panel.closePath();
  paint(panel,grad(-39,0,51,0,'#362348','#19172f','#241b36','#593042'),3.6,.87);
  shape(`M-20 -41Q-16 22 ${u.x+8} ${u.y-2}Q-4 98 6 8L13-44Z`,'#19152c',0);
  shape(`M15 -36Q${a-30} 17 ${a-12} 85L${a-39} 59Z`,'#39213c',0);
  stroke(`M${u.x+11} ${u.y-7}Q-6 135 ${a-4} 78`,'#9c5047',2);
  shape('M-33-54Q0-47 35-52L36-42Q0-37-34-44Z','#130f22',1.2,.6);
  shape('M-37-121Q-30-139 1-147L29-137L43-90Q3-66-51-81Z','#30203a',2.8,.64);
  stroke('M-46-86Q2-75 34-94','#7f4144',1.4);
  for(let j=0;j<3;j++)oval(28,-99+16*j,2.4,2.4,'#ce7d43')
 })
}
function cloakTail(q,t,upper){
 // Both edges follow the normal, including on steep bends.
 const w=u=>(upper?26:18)*(1-.57*u)*(1+.15*sin(t*4-u*13));
 const p=Ribbon.path(q,w);
 paint(p,upper?grad(q[0].x,0,q.at(-1).x,0,'#7b102a','#ef342c','#bc1531','#fb5933'):'#861631',1.7,.8);
 if(!upper)return;
 const {left,right}=Ribbon.edges(q,w);
 stroke(Ribbon.curve(left),'#ff9b46',1.35);
 for(let i=0;i<6;i++){
  const u=i/5,a=left.at(-1),b=right.at(-1);
  const x=mix(a.x,b.x,u),y=mix(a.y,b.y,u);
  stroke(`M${x} ${y} q-7 ${6*sin(t*6+i*.18)} ${-13-6*cos(i*9)} ${8*sin(t*5+i*.49)}`,i%2?'#f1442e':'#a31c27',1.4)
 }
}
function profile(p,f){
 const {b}=p,n=b.world('Neck'),h=b.world('Head');
 paint(Ribbon.path(f.hair,48,2),violet,1.5,.5);
 paint(Ribbon.path(f.hair.map((q,i)=>({x:q.x-8,y:q.y-8+i*3})),16,0),outline,1.35,.69);
 paint(Silhouette.limb(n,h,13,15),'#1c1328',1.7);
 joint(h,()=>{
  // A single dark profile, no eyes, mouth or facial detail.
  shape('M-36 24C-54-1-41-45-3-43Q31-44 35-7L34 4L40 17L34 19Q33 40 23 42Q11 45-17 26L-32 34Z',
   '#25152b',2.6,.94,h.angle);
  shape('M-46 38Q-42 20-47 3Q-55-33-18-42Q22-52 36-22L41-1L25-10L28 7L16-4L6 26L0 17L-5 42L-22 34L-23 42Z',
   '#171329',1.6,.76,h.angle);
  stroke('M-43-9Q-33-46 4-40M-36-18Q-42 6-28 18','#553051',2);
  stroke('M-25-39Q0-48 24-32','#ef8652',1.5);
  shape('M-41-6Q-6-19 36-14L36-6Q4-10-42 3Z','#a32031',1.1,.44,h.angle)
 });
 joint(n,()=>{
  shape('M-31-16Q-4-10 23-24L31-6L28 12Q5 22-31 9L-39-6Z','#ba1c2d',2.5,.91,n.angle);
  stroke('M-27-9Q0 2 24-16M-22 6Q5 12 27-4','#fa6131',2)
 })
}
function sleeve(b,s){
 const near=s==='R';
 limb(b,[s+'Shoulder',s+'Elbow',s+'Hand'],[21,16,10],near?'#2b1a33':'#171127',near?.83:.24);
 const e=b.world(s+'Elbow'),h=b.world(s+'Hand');
 if(near){
  const a=b.world(s+'Shoulder');
  at(e.x,e.y,Math.atan2(a.x-e.x,e.y-a.y),1,()=>{
   shape('M-16-62L-8-30L5-21L-12-26L-8-14L-16-9Z','#171327',0);
   stroke('M-17-63Q-2-73 17-63','#633344',1.4)
  })
 }
 const p={x:mix(e.x,h.x,.72),y:mix(e.y,h.y,.72)};
 paint(Silhouette.limb(p,h,15,9),'#4b2839',1.4,.54);
 if(near){
  const theta=Math.atan2(h.y-e.y,h.x-e.x);
  at(p.x,p.y,theta,1,()=>{
   stroke('M-7-11Q-4 1-7 12M-3-11Q0 1-3 12','#c16846',1.25);
   oval(4,3,2,2,'#e59d48')
  })
 }
 oval(h.x,h.y,10,11,outline)
}
function lantern(p,t){
 const a=p.lantern,hand=p.b.world('RHand'),pulse=1+.045*sin(t*17)+.019*sin(t*35);
 light(a.x,a.y,126,147,'#fc5911',.43*pulse);
 joint(a,()=>{
  stroke('M-18-25Q-25-91 0-90Q25-91 18-25',outline,3.8);
  stroke('M4-89Q19-87 19-40','#ffac53',1);
  shape('M-25-23Q-20-32-7-34L-6-43H6L8-34Q20-32 25-23Z',outline,2.1,.84,a.angle);
  shape('M-18-23Q-23 0-17 24H17Q22 0 17-23Z',grad(-20,0,20,0,'#e85916','#ffc839','#fffde3','#ffbb39','#e85916'),.7);
  for(let x of [-19,-11,11,19])box(x-1.5,-23,3,49,outline);
  box(-25,-24,50,4,outline);box(-22,22,44,8,outline);
  light(0,0,64,72,'#fe9c23',1.02*pulse);
  oval(0,2,5,13,'#fffbd6')
 });
 oval(hand.x,hand.y,11,10,outline,.28);
 stroke(`M${hand.x+1} ${hand.y+10}q9 0 10-8`,'#ef9152',2)
}
function traveler(p,f,t,cam){
 // Keep the sunset above the horizon in the water insert, where it is offscreen.
 sunAngle=cam.detail?-.44:Math.atan2(sun.y-(cam.y+p.w.pelvis.y*cam.scale),sun.x-cam.x);
 boots(p.b,'L');boots(p.b,'R');sleeve(p.b,'L');
 coat(p,f);sleeve(p.b,'R');
 cloakTail(f.fold,t,false);cloakTail(f.scarf,t,true);profile(p,f);
 lantern(p,t)
}
