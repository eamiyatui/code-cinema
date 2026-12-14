// The valley is painted once per frame above the waterline. Mirror strips
// below it therefore include the current train, its lights and the moving sky.
const waterline=606,sun={x:1344,y:326,r:167};
const ridge=layer(W,waterline),skyTexture=layer(1060,305);
function clouds(){
 const im=skyTexture.createImageData(1060,305),d=im.data;
 for(let y=0,k=0;y<305;y++)for(let x=0;x<1060;x++,k+=4){
  const X=x*.009,Y=y*.034;
  const curl=fb(X+7,Y*.54,4);
  const v=fb(X+curl,Y+curl*1.6,6)+.18*fb(X*4,Y*6,3);
  const mask=.59+.08*cos(Y*1.9)+.21*exp(-sq((x-670)/164))-.1*sq((x-530)/530);
  const u=ease(v-mask,-.02,.086)*(1-ease(y,183,262));
  const light=ease(y,8,214)*.52+.55*(1-ease(v-mask,.01,.18));
  d[k]=88+177*light;d[k+1]=53+92*light;d[k+2]=110+10*light;
  d[k+3]=u*(200-64*ease(x,80,620))
 }
 skyTexture.putImageData(im,0,0)
}
clouds();
function range(t,i){
 const u=t*(3+i*3),bank=[[0,waterline]],r=random(462+i);
 const k=['#ea7b70','#be5269','#7f3c60','#46294c'][i];
 for(let x=-4;x<=W+4;x+=3){
  const s=(x+u)/W;
  const away=1-exp(-sq((s-.71)*4));
  const hill=65+away*(177-i*31)+49*sin(10*s+.6+i)+70*sin(18*s-i*1.6);
  const n=fb(s*13,17+i*1.9,6);
  const y=426+i*54+30*sin(8*s+i)-(n*.62+.38)*hill+52*(1-away);
  bank.push([x,y]);
  if(i>=2&&r()<.58){
   const h=4+r()**3*(i===3?21:7);
   bank.push([x+.5,y-h],[x+2.4,y])
  }
 }
 poly([...bank,[W,waterline]],k);
 box(0,250,W,356,grad(0,272,0,591,'#ff957100','#ff985229'))
}
function village(t){
 const r=random(76);
 for(let i=0;i<150;i++){
  const x=mod(r()*(W+240)-t*13,W+240)-120;
  const y=544-28*noise(x*.005,38),w=12+r()*36,h=4+r()**4*54;
  const k=r()<.6?'#5f354d':'#744058';
  box(x,y-h,w,waterline-y+h,k);box(x-2,y-h-2,w+4,3,k);
  for(let xx=x+4;xx<x+w-3;xx+=6)for(let yy=y-h+4;yy<y;yy+=7)
   if(r()<.3)box(xx,yy,2.5,3,'#ffb777')
 }
}
function crossing(t){
 const deck=477,u=-mod(t*15,205),stone='#452441';
 for(let x=u-205;x<W;x+=205){
  c.fillStyle=stone;
  c.fill(new Path2D(`M${x} 605V${deck}h205V605h-15V581a87.5 79 0 0 0-175 0V605Z`));
  box(x+13,556,3,49,'#934452');box(x-19,549,38,4,stone);
  for(let i=0;i<4;i++)box(x+15,564+i*12,5,2,'#c55848')
 }
 box(0,deck-5,W,12,'#321936');box(0,deck+10,W,3,'#9f4748');
 for(let x=u-205;x<W;x+=205){
  box(x,deck-105,3,105,stone);
  box(x-4,deck-98,33,2,stone);box(x-6,deck-108,17,4,stone);
  line([[x,deck-79],[x+25,deck-97]],stone,2);
  stroke(`M${x} ${deck-98}q102 30 205 0`,stone,1.3)
 }
 // Six cars leading left. The headlight and trailing lamps reflect in the lake.
 const front=1840-252*t;
 for(let i=0;i<6;i++){
  const x=front+i*182;
  if(x>W+10||x<-190)continue;
  at(x,deck-9,0,1,()=>{
   c.fillStyle='#421d35';c.fill(new Path2D('M0 0V-29Q4-49 16-49H165Q177-48 178-36V0Z'));
   box(11,-51,155,3,'#a34844');box(23,-55,45,5,'#492541');box(118,-55,31,5,'#492541');
   box(2,-40,174,26,'#712c40');box(0,-11,178,3,'#e65534');
   box(0,-3,183,6,'#271a30');
   for(let j=0;j<9;j++){
    const a=6+j*19;
    box(a,-37,15,16,grad(0,-37,0,-21,'#ff973f','#ffe19b'));
    box(a+7,-37,1,17,'#9c443a');
    if((j+i*3)%4<2){oval(a+6,-24,3,4,'#82403b');box(a+2,-21,10,2,'#6b3238')}
   }
   for(let j of [17,37,142,162])oval(j,1,5,5,'#29152b');
   if(i===0){
    oval(2,-16,5,3,'#fff0b9');light(2,-16,72,44,'#ff681b',.88);
    poly([[1,-18],[-132,2],[-115,7],[1,-14]],'#ffad373a')
   }
   if(i===2||i===4)line([[78,-49],[98,-64],[81,-76],[112,-76]],stone,2.4);
   if(i===5)light(176,-11,24,15,'#ff4000',.88)
  })
 }
 box(0,deck-15,W,2,'#2a1830');
 for(let j=0;j<125;j++)box(u+j*18,deck-15,1.7,12,'#2d1836')
}
function horizon(t){
 const {x,y,r}=sun;
 box(0,0,W,waterline,grad(0,0,0,waterline,'#273065','#964a80','#ed6c61','#ffb14c','#ffde85','#f39261'));
 const sky=c.createRadialGradient(x,y,110,x,y,720);
 sky.addColorStop(0,'#fff9a8');sky.addColorStop(.24,'#ffb044b0');sky.addColorStop(1,'#ff6a4b00');
 box(0,0,W,waterline,sky);
 const rng=random(739);
 for(let i=0;i<116;i++){
  const a=rng()*W,b=rng()*207;
  oval(a,b,.5+1.1*rng(),1.2,'#ffe4b575')
 }
 oval(x,y,r,r,grad(0,y-r,0,y+r,'#ffffdc','#fff8be','#ffb95a'));
 c.drawImage(skyTexture.canvas,-6*t,0,2120,610);
 for(let i=0;i<47;i++){
  const u=mod(rng()*(W+500)-t*9,W+500)-250;
  oval(u,144+268*rng(),37+207*rng(),.7+rng()*2,'#ffda7c4a')
 }
 // Break the sunlit haze with narrow, slanting shafts through the clouds.
 for(let i=0;i<18;i++){
  const dx=1550*rng()-970,w=22+93*rng();
  poly([[x,y-54],[x+dx,y+311],[x+dx+w,y+311]],'#fffad00b')
 }
 for(let i=0;i<4;i++)range(t,i);
 village(t);crossing(t);
 light(x,y+133,654,493,'#ff8126',.52);
 for(let i=0;i<11;i++){
  const u=320+78*i+71*t,v=175-64*sin(i*.63)+34*cos(i*4.15+t*.77);
  const wing=sin(7*t+i)*6;
  at(u,v,-.2+.24*cos(i*2+t),.65+.22*cos(i),()=>{
   c.fillStyle='#3d253e';
   c.fill(new Path2D(`M-17 ${wing}Q-5 ${-9+wing} 0 -1Q6 ${wing-6} 15 ${wing-4}Q5 ${wing-2} 0 4Q-9 ${wing-3} -17 ${wing}`))
  })
 }
 box(0,waterline-10,W,10,'#512642')
}

function surface(t,cam){
 const d=cam.detail,y0=d?0:waterline;
 if(!d)c.drawImage(ridge.canvas,0,0);
 box(0,y0,W,H-y0,grad(0,y0,0,H,'#ad4c64','#733855','#392749','#1b1833'));
 const specX=d?1188:sun.x;
 if(!d){
  for(let y=y0;y<H;){
   const z=(y-y0)/(H-y0),h=1+floor(z*5),v=17*t;
   const a=(sin(y*.21+v*.32)+1.3*(noise(y*.53,v*.46)-.5))*(6+z*43);
   const src=clamp(waterline-1-floor((y-y0)*.96+5*sin(y*.1+t*3)),0,waterline-1);
   c.drawImage(ridge.canvas,0,src,W,1,-60+a,y,W+120,h);
   y+=h
  }
  box(0,y0,W,H-y0,grad(0,y0,0,H,'#7344655e','#3f274c96','#1e193ad9'))
 }
 const g=c.createLinearGradient(specX-630,0,specX+630,0);
 for(const [q,k] of [[0,'#fc432000'],[.28,'#ff641332'],[.5,'#ffb538a1'],[.72,'#ff641332'],[1,'#fc432000']])g.addColorStop(q,k);
 box(0,y0,W,H-y0,g);
 const rng=random(2351);
 for(let i=0;i<1450;i++){
  const y=y0+(H-y0)*rng(),z=(y-y0)/(H-y0),w=d?4:1;
  const x=mod(rng()*(W+310)-cam.root*cam.scale*(.08+.32*z),W+310)-155+12*sin(3*t+i);
  const gold=abs(x-specX)<(80+z*240)*rng();
  const gain=.55+.45*sin(5*t+i*7);
  const len=w*(7+z*73)*(.2+.8*rng());
  oval(x,y,len*.6*gain,w*(.3+rng()),gold?(gain>.77?'#fff6b9d8':'#ff9b47b4'):(i%3?'#23153250':'#ffbc7a50'))
 }
}
