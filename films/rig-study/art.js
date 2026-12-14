// The tide line. All paths are constructed at draw time from the same pose.
const ink='#302537',hair='#33263a',skin='#ffceaa',gold='#ffcd76',cream='#ffebc6';
let pen,detail,closeUp;
function path(d,fill,edge=ink,width=pen){
 const shape=new Path2D(d);
 if(fill){c.fillStyle=fill;c.fill(shape)}
 if(edge){c.lineWidth=width;c.strokeStyle=edge;c.stroke(shape)}
}
function seam(d,k=ink){path(d,null,k,detail)}
function local(p,fn){at(p.x,p.y,p.angle||0,1,fn)}
const last=ps=>ps.at(-1),xy=p=>p.x+' '+p.y;

function harbor(t,x){
 const horizon=closeUp?610:402,sun=closeUp?975:897;
 box(0,0,W,H,grad(0,0,0,horizon,'#668695','#acd1c8','#fae1b5','#ffbd87'));
 light(sun,horizon-133,450,430,'#ffa361',.33);
 oval(sun,horizon-133,closeUp?125:66,closeUp?125:66,'#fff6d2');
 const rng=random(146);
 for(let i=0;i<75;i++){
  const y=horizon-40-rng()*460;
  oval(mod(rng()*1800-x*.06,1800)-250,y,30+rng()*165,1+rng()*5,'#fff7e124')
 }
 for(let i=0;i<3;i++){
  const bank=[[0,horizon]];
  for(let u=-8;u<W+10;u+=6){
   const v=(u+x*(.04+.027*i))*.003;
   bank.push([u,horizon+17-(130-35*i)*fb(v*3,40+i,5)*(1+.53*cos(v*2.15+i))])
  }
  poly([...bank,[W,horizon]],['#a4898950','#7679827a','#536779ac'][i])
 }
 if(closeUp){
  box(0,horizon,W,H-horizon,grad(0,horizon,0,H,'#88979a','#e5b192'));
  for(let i=0;i<56;i++)box(rng()*W+sin(t*4+i)*8,horizon+rng()*130,rng()*130,2+rng()*4,'#ffeaba55');
  return
 }
 const lx=1022-x*.12;
 at(lx,horizon,0,1,()=>{
  path('M-15 0L-8-85H8L15 0Z','#f8d8ac','#785e65');
  path('M-11-49H11L10-66H-10Z','#bd5348',null);
  box(-13,-91,26,7,'#543d4d');box(-8,-107,16,16,'#fff6cc');
  line([[-8,-91],[-8,-108],[8,-108],[8,-91]],'#583b44',2);
  poly([[-14,-107],[0,-120],[14,-107]],'#6a3b47');
  light(0,-98,50,50,'#ff9d35',.48)
 });
 box(0,horizon,W,235,grad(0,horizon,0,610,'#628691','#98b2ac','#465765'));
 for(let i=0;i<350;i++){
  const u=rng()*W,y=horizon+rng()*210,l=6+rng()*63;
  box(u-l*.5+4*sin(4*t+i),y,l,1+rng()*2,abs(u-sun)<rng()*154?'#ffdda1bf':'#d2e4d945')
 }
 // Wet paving joints scroll at exactly the same velocity as the feet.
 box(0,598,W,122,grad(0,598,0,H,'#394656','#728990','#3a4859'));
 for(let i=0;i<15;i++){
  let u=mod(i*112-x*.93,1680)-180;
  line([[u,598],[u-62,720]],'#303745',3);
  line([[u+3,598],[u-59,720]],'#b4c3b3',1)
 }
 for(let i=0;i<100;i++){
  const u=mod(rng()*1540-x*.93,1540)-100;
  box(u,599+rng()*120,4+rng()*83,1+rng()*2,'#d0dcce50')
 }
 for(let j=0;j<6;j++){
  let u=mod(j*356-x*.79,2136)-410;
  path('M'+u+' 510q178 88 356 0',null,'#25313f',4);
  box(u-6,482,12,116,'#293541');box(u-5,483,3,114,'#897971');
  oval(u,482,10,6,'#262d3a');oval(u-2,480,7,2,'#ffcb87')
 }
}
function rain(t,front){
 const r=random(front?87:15);
 for(let i=0;i<(front?55:300);i++){
  const speed=r()*360+(front?780:360),len=speed*.032;
  const x=mod(r()*1360-t*speed*.44,1360)-40,y=mod(r()*800+t*speed,800)-40;
  line([[x,y],[x-len*.27,y+len]],front?'#fff3d546':'#ffefd848',front?1.8:1)
 }
}
function umbrella(grip){
 local(grip,()=>{
  c.save();c.translate(0,-18);
  // Eyelets on the scalloped edge are also the endpoints of the ribs.
  path('M-4-254L-2-273H2L4-254Z','#633c36');
  oval(0,-255,10,4,gold);
  const top='M-219-156Q-172-240 0-256Q165-242 219-156';
  let edge='';
  for(let i=0;i<6;i++)edge+='q-36.5-17-73 0';
  path(top+edge+'Z',grad(0,-250,0,-147,'#e04c3b','#ff7650','#b52733'));
  path('M0-256Q-87-232-146-156Q-107-173-73-156Q-50-224 0-256M0-256Q66-227 73-156Q110-173 146-156Q79-241 0-256','#ffb46268',null);
  for(let j=-3;j<=3;j++){
   const x=j*73;
   seam('M0-256Q'+x*.72+' -233 '+x+' -156','#892937');
   oval(x,-156,2.6,2.6,gold)
  }
  path('M-212-165Q-113-215 0-216Q116-215 212-165',null,'#ffb569',detail);
  for(let i=-2;i<=2;i++){
   const u=i*56,y=-198+u*u*.00092;
   poly([[u,y-5],[u-2.5,y],[u,y+5],[u+2.5,y]],'#ffd278')
  }
  c.restore();
  path('M-2-179H2V8H-2Z','#c88753');
  line([[1,-178],[1,-15]],cream,detail);
  path('M0-12V25C0 45 26 44 26 25',null,ink,9);
  path('M0-12V25C0 45 26 44 26 25',null,'#9c4932',9-2*pen);
  seam('M2 17V26C2 41 23 41 24 25',gold);
  box(-3,-16,6,4,gold)
 })
}
function along(a,b,fn){
 const dx=b.x-a.x,dy=b.y-a.y;
 at(a.x,a.y,Math.atan2(dy,dx)-PI/2,1,()=>fn(hypot(dx,dy)))
}
function limb(a,b,r,q,k,shade){
 along(a,b,h=>{
  path(`M${-r} 0a${r} ${r} 0 0 1 ${2*r} 0L${q} ${h}a${q} ${q} 0 0 1 ${-2*q} 0Z`,k);
  path(`M${-r+1} 0L${-q+1} ${h}Q0 ${h*.63} ${-r+1} 0`,shade,null)
 })
}
function leg(b,s){
 const near=s==='R',a=b.world(s+'Hip'),k=b.world(s+'Knee'),p=b.world(s+'Ankle');
 const cloth=near?'#534051':'#372d44',shade=near?'#362a41':'#292337';
 limb(a,k,22,14,cloth,shade);limb(k,p,14,8,cloth,shade);
 oval(k.x,k.y,13.5,13.5,cloth);
 along(p,k,()=>{
  path('M-11 0L-14 42Q0 48 14 42L11 0Z',near?'#9a4730':'#603135');
  seam('M-13 36Q0 42 13 36',gold);oval(7,31,2,2,gold)
 });
 local(p,()=>{
  const {heel:l,toe:r,height:h}=walk.foot;
  path(`M${-l} ${h}L${-l} -4Q-13-12-10-17L11-15Q12-1 31 0Q${r} 0 ${r} 11V${h}Z`,near?'#a84931':'#663033',null);
  path(`M${-l} ${h}H${r}V11Q29 14 5 11H${-l}Z`,ink,null);
  seam('M-14 9Q16 14 42 9','#eda35d');
  path('M15-3Q33 0 35 3L19 3Z',near?'#f6965a':'#ad674a',null)
 })
}
function coat(b,f){
 const p=b.world('Pelvis'),neck=b.world('Neck'),tail=last(f.hem);
 const front=max(b.world('RKnee').x,b.world('LKnee').x)+6;
 local(p,()=>{
  const x=tail.x-p.x,y=tail.y-p.y,u=front-p.x;
  path(`M-31-30Q-44 56 ${x} ${y}Q-32 ${y+26} ${u} 86Q${u-15} 12 33-30Z`,grad(0,-24,0,120,'#1c595c','#218489','#184552'));
  path(`M-26-30Q-23 32 ${x+4} ${y}Q-47 ${y+12} -24 ${y+10}L-11 24Q-14 86 2 107L37 102L6-30Z`,'#16374693',null);
  seam(`M${x+5} ${y-7}Q-30 ${y+18} ${u-2} 79`,'#eabc71');
  path(`M-34-29Q-25-64 -29-103Q-34-127 ${neck.x-p.x} -143L29-126Q51-91 35-79L32-40L43-22Q5-14-34-29Z`,grad(-20,0,38,0,'#174958','#288787','#61a997'));
  path('M-27-105Q-17-67-33-38L18-30L-1-109Z','#163d50a1',null);
  path('M-33-48Q0-40 34-45L35-35Q-5-30-33-38Z','#713937');
  path('M17-45H30V-35H17Z',gold);
  for(let i=0;i<3;i++)oval(29,-64-14*i,2,2,gold)
 });
 local(neck,()=>{
  path('M-9-45L13-37L13-5L24 13L-7 24L-19 10L-10-6Z',skin);
  path('M-10-39L13-36L13-6L-12 6Z','#d77c65',null);
  if(closeUp)path('M-22 9L22 12L29 36L-8 28Z','#122c3c77',null);
  path('M-21-1Q7 12 18 2L28 25L7 16L-6 32L-27 13Z',cream);
  if(closeUp){
   path('M-21 0Q1 12 18 3L8 14L-6 28L-2 15Z','#dca381',null);
   seam('M-24 10L-7 26L6 15M11 12L22 19L18 10','#b66c55')
  }
 });
 const a=f.tie;
 path(`M${xy(a[0])} Q${xy(a[1])} ${xy(a[2])}l9 -8 -18 -4Q${xy(a[1])} ${a[0].x} ${a[0].y-11}Z`,'#d43933');
 local(neck,()=>{
  path('M-21-4Q8 8 18 1L19 13Q2 20-23 8Z','#eb5238');
  seam('M-19 3Q-4 11 13 7','#ffb256')
 })
}
function satchel(b,f){
 const a=f.bag,p=last(a),s=b.world('RShoulder');
 const strap=[[s.x,s.y-12],[a[1].x-4,a[1].y],[p.x-15,p.y-13]];
 line(strap,ink,10);line(strap,'#b36032',7);line(strap,'#ffc265',detail);
 at(p.x,p.y,.14+.004*(p.x-s.x+36),1,()=>{
  path('M-36-26H31Q38-23 36 25Q36 31 29 31H-27Q-36 30-36 25Z','#a9502d');
  path('M-34-25Q-29-35-19-35H25Q36-35 36-25V-3L14 6H-19L-35-2Z',grad(0,-31,0,7,'#ffa745','#d16b31'));
  seam('M-30-21L-29-6L-16 1H12L31-6V-25',gold);
  for(let i of [-20,20]){
   path('M'+i+' -22v36',null,'#743030',7);oval(i,5,4,5,gold);oval(i,5,2,2,ink)
  }
 })
}
function face(b,f,t){
 const h=b.world('Head'),a=f.hair,d=f.curl;
 // Distinct back mass and two tapered locks with independently driven tips.
 path(`M${h.x-24} ${h.y-20}C${xy(a[1])} ${xy(a[2])} ${xy(a[3])}Q${a[2].x} ${a[2].y+19} ${h.x+3} ${h.y+18}Z`,'#261e34');
 path(`M${xy(d[0])} Q${xy(d[1])} ${xy(d[3])}Q${d[2].x} ${d[2].y+21} ${h.x-5} ${h.y+27}Z`,'#493148');
 path(`M${h.x-22} ${h.y+5}Q${a[2].x} ${a[2].y+13} ${a[3].x-15} ${a[3].y-6}Q${xy(a[2])} ${h.x-22} ${h.y+5}`,'#402942',hair,detail);
 seam(`M${xy(a[1])} Q${xy(a[2])} ${a[3].x-7} ${a[3].y-5}`,'#985965');
 seam(`M${d[1].x+3} ${d[1].y+1} Q${d[2].x+6} ${d[2].y+4} ${d[3].x+7} ${d[3].y-3}`,'#865065');
 local(h,()=>{
  path('M-21-18Q-2-40 23-23Q32-16 33-4Q35-1 33 3L34 9L40 16Q41 18 35 19L34 23L36 25L34 27Q36 29 33 30Q32 40 28 42Q23 44 10 38Q-15 28-22 9Z',grad(-4,-10,30,37,'#e7957b',skin,'#ffe3bc'));
  path('M-15-17L30-13L33-1Q25-8 16-5L10 18L-6 28Z','#d7827170',null);
  if(closeUp){
   oval(22,16,10,5,'#ff84764c',-.09);
   for(let i=0;i<4;i++)seam('M'+(15+i*3)+' 16l1.4 -2','#e88c79');
   path('M31 23Q34 21 36 25Q33 27 29 24Z','#cd6263',null);
   seam('M33 19l-2-.4M32 30l-2 .2','#b7665e');
   seam('M35 12l2 3','#fff6d5')
  }
  seam('M35 25Q32 26 28 24','#8b4347');
  path('M14-5Q23-10 30-6Q24-7 16-3Z','#643040',null);
  const lid=1-.97*(ease(t,2.59,2.67)-ease(t,2.67,2.78));
  at(24,5,0,spec.eyeWidth*.5/10,()=>{
   if(closeUp)path('M-8-4Q-3-10 5-5L5-2L-6 2Z','#8b3e4840',null);
   if(lid>.14){
    c.save();c.scale(1,lid);
    path('M-6 0Q-3-6 4-4Q6 1 4 5Q-1 7-6 0Z','#fff1d6',null);
    oval(1.65,.6,3.54,5.2,closeUp?grad(0,-4,0,6,'#201d30','#60342c','#cb7035'):ink);
    if(closeUp){
     oval(1.95,.8,2.55,4.28,grad(0,-3,0,6,'#100f22','#261628','#e5903c'));
     oval(2,-.1,1.43,3.15,'#1f1929');
     path('M-6 0Q-3-6 4-4L5-1Q0-3-6 1Z','#28122e65',null);
     oval(3,3.3,.65,.6,cream)
    }
    oval(.2,-1.6,1.24,1.1,'#fffcea');c.restore()
   }
   path(`M-9 -3Q-6 0-4 ${-2*lid}Q-1 ${-6*lid-1} 5 ${-4*lid}Q0 ${-4*lid} -5 1Z`,ink,ink,detail);
   if(closeUp){seam('M-5-5Q0-9 5-5','#a95550');if(lid>.5)seam('M1 5Q3 6 5 4','#954439')}
  });
  path('M-15 40Q-47 24-38-11Q-31-45 2-43Q30-44 37-11Q36-3 30 0L24-16Q24-5 13 5L16-11Q9 14-7 20Z',grad(-20,-37,-8,35,'#56344b',hair,'#251f34'));
  path('M-10 8C-18-2-24 8-15 19Q-11 24-7 21L-4 17Z',skin);
  seam('M-16 12Q-16 6-11 13L-13 16L-10 18','#af524b');
  oval(-10,21,2.8,2.8,gold);
  path('M-33-15Q-13-38 12-31L8-28L21-25Q2-27-8-20L-5-25Q-16-23-33-15Z','#956070',null);
  seam('M-33 4Q-21-27 9-29M26-25Q36-14 33-6','#bf7771');
  if(closeUp){
   seam('M-35 12Q-28-16-4-26M-29 19Q-25-5-17-9M18-29Q26-23 29-12M24-19Q23-9 17-4','#905367');
   seam('M-5-39Q20-45 32-20','#ffb075')
  }
 });
 const v=f.fringe;
 path(`M${h.x+18} ${h.y-22}Q${xy(v[1])} ${xy(v[2])}Q${v[1].x-10} ${v[1].y} ${h.x+6} ${h.y-25}Z`,hair,hair,detail);
 seam(`M${h.x+10} ${h.y-17}Q${v[1].x-1} ${v[1].y-6} ${v[2].x} ${v[2].y-5}`,'#9c5f69');
 local(h,()=>{
  for(let j=0;j<5;j++)at(-18,-4,j*TAU/5,1,()=>oval(0,-4,2.7,4.4,'#ff6c43'));
  oval(-18,-4,2.9,2.9,gold);oval(-18.5,-5,1,1,cream)
 })
}
function sleeve(b,s){
 const a=b.world(s+'Shoulder'),e=b.world(s+'Elbow'),p=b.world(s+'Hand');
 const near=s==='R',k=near?'#288588':'#1b525d',shadow=near?'#1a535e':'#173d4f';
 limb(a,e,19,16,k,shadow);
 if(closeUp)along(a,e,h=>{
  path(`M-15 0Q-17-15 2-16Q-8-13-9 0L-10 ${h*.72}Z`,'#65b3a3',null);
  seam('M-14 4Q2-8 15 3M-14 7Q2-5 15 6','#1b5e6a');
  seam('M-14 3Q2-9 15 2','#8dc9aa')
 });
 along(e,p,h=>{
  const u=h-22;
  path(`M-16 0Q-16-16 1-16Q17-15 17 2L13 ${u+1}H-14Z`,k);
  path(`M-15-3L-13 ${u}H-6Q4 33-15-3`,shadow,null);
  oval(0,0,15,15,k);
  seam('M-7 1L7 12L-2 9M11 25L4 32',shadow);
  box(-8,u,17,18,skin);
  at(0,u,0,1,()=>{
   if(closeUp)path('M-9 2H10L8 13L-9 9Z','#ba695c',null);
   path('M-17-9H16L15 5Q0 10-16 5Z',cream);
   if(closeUp){
    path('M-16-8H-2L-7 5L-15 4Z','#dfa987',null);
    path('M-15 5Q0 11 15 5Q0 6-15 2Z','#bd7968',null);
    seam('M-16-5H15','#b58759')
   }
   oval(9,-1,2.6,2.6,'#b56a32');oval(9.6,-2,1.3,1.3,gold)
  })
 })
}
function hand(b){
 const p=b.world('RHand');
 local(p,()=>{
  // Palm tapers to the wrist. Hide shaft in the grip, overlap four joints.
  const w=spec.palm/2;
  path(`M-16 11L${-w} -4L-4-10L6-8L7 9L-5 14L-11 17Z`,skin);
  if(!closeUp){
   path('M-5-9Q12-16 9-7L8 8Q5 14-5 9L-7 2Z',skin);
   seam('M1-4L9-5M2 1H8M2 6H8','#b05d50');return
  }
  path('M-13 1Q-6-3-4 5L4 9Q-7 13-9 16Z','#e79574',null);
  for(let i=3;i>=0;i--){
   at(-3+i*.4,-9+i*5.1,.055*i,1,()=>{
    const len=13-i*.9;
    path(`M-2 0Q-1-3 3-3L${len-2}-3Q${len+2}-3 ${len} 1L${len-2} 4Q${len-3} 5 ${len-5} 2H0`,grad(0,-3,0,4,'#ffe0ba','#fcc69e','#d98268'),'#9c504c',detail);
    seam('M5-2L6 0L5 1','#d4806f')
   })
  }
  path('M-13 6Q-14 0-10-4L-4-11Q-1-15 3-13Q6-11 2-7L-3-2Q0 3-5 7',grad(-10,-7,-5,6,'#ffe2bc',skin,'#e7896c'),'#a2544a',detail);
  path('M-2-10Q1-14 3-11L0-8Z','#ffedde',null);
  seam('M-9 11Q-4 11-3 8M-7-4L-4-3','#c37263')
 })
}
function draw(t){
 closeUp=t>=shots[1].start;
 const {w,b,grip}=pose(t),p=w.pelvis,f=fabric(t,p.x);
 const zoom=closeUp?2.94:.93,base=closeUp?H/2+414*zoom:642;
 pen=(closeUp?2.8:1.65)/zoom;detail=pen*.55;
 harbor(t,p.x);rain(t,false);
 at((closeUp?W*.42:W*.455)-zoom*p.x,base,0,zoom,()=>{
  if(!closeUp){
   oval(p.x+6,1,144,8,'#26314277');
   for(const foot of [w.left,w.right])if(foot.support)oval(foot.ankle.x+12,1,42,3,'#1d2334bb')
  }
  umbrella(grip);
  sleeve(b,'L');local(b.world('LHand'),()=>{
   path('M-8-8Q2-11 7-8L12-1Q15 6 9 4L8 11Q5 16 2 13L-2 16L-6 13L-10 4Z','#e39875');
   seam('M9 4L6 0M2 13L1 8M-3 12L-6 6','#a75a50')
  });
  leg(b,'L');leg(b,'R');coat(b,f);satchel(b,f);face(b,f,t);
  sleeve(b,'R');hand(b)
 });
 rain(t,true)
}
publish({duration:3,fps:spec.fps,draw,shots,inspect});
