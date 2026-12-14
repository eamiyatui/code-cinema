// Motion Kit page adapter. All artwork uses native pixel coordinates.
const {sin,cos,abs,exp,sqrt,min,max,pow,PI,floor,hypot}=Math, TAU=2*PI;
const clamp=(v,a=0,b=1)=>v<a?a:v>b?b:v,mix=(a,b,u)=>a+(b-a)*u,seg=(t,a,b)=>clamp((t-a)/(b-a)),sm=x=>x*x*(3-2*x),ease=(x,a,b)=>sm(seg(x,a,b)),sq=x=>x*x,mod=(x,d)=>((x%d)+d)%d;
function random(seed){let a=seed|0;return ()=>{a=(Math.imul(a,1664525)+1013904223)|0;return (a>>>0)/4294967296}}
const lut=Float32Array.from({length:65536},random(84361));
function noise(x,y){let i=floor(x),j=floor(y),u=sm(x-i),v=sm(y-j),a=(j*256)&65535,b=(a+256)&65535,i1=(i+1)&255;i&=255;return mix(mix(lut[a+i],lut[a+i1],u),mix(lut[b+i],lut[b+i1],u),v)}
function fb(x,y,n=5){let r=0,a=.53;while(n--){r+=noise(x,y)*a;let u=1.72*x+1.06*y+21;y=1.72*y-1.06*x+9;x=u;a*=.48}return r}
function layer(w,h){let s=document.createElement('canvas');s.width=w;s.height=h;return s.getContext('2d',{willReadFrequently:true})}
const cv=document.querySelector('canvas'),W=cv.width,H=cv.height,C=cv.getContext('2d',{alpha:false,willReadFrequently:true});
let c=C;
function drawIn(g,fn){let old=c;c=g;fn();c=old}
function poly(pts,fill,stroke,w=1,closed=true){
 if(!pts.length)return;
 c.beginPath();c.moveTo(...pts[0]);for(let i=1;i<pts.length;i++)c.lineTo(...pts[i]);if(closed)c.closePath();if(fill){c.fillStyle=fill;c.fill()}if(stroke){c.lineWidth=w;c.strokeStyle=stroke;c.stroke()}
}
const line=(p,k,w=1)=>poly(p,null,k,w,false);
function oval(x,y,rx,ry,k,a=0){c.fillStyle=k;c.beginPath();c.ellipse(x,y,max(.01,rx),max(.01,ry),a,0,TAU);c.fill()}
function box(x,y,w,h,k){c.fillStyle=k;c.fillRect(x,y,w,h)}
function grad(x,y,x2,y2,...colors){let g=c.createLinearGradient(x,y,x2,y2);colors.forEach((k,i)=>g.addColorStop(i/(colors.length-1),k));return g}
function at(x,y,rot,sc,fn){c.save();c.translate(x,y);c.rotate(rot);c.scale(sc,sc);fn();c.restore()}
function alpha(a,fn,mode){if(a<=0)return;c.save();c.globalAlpha*=min(1,a);if(mode)c.globalCompositeOperation=mode;fn();c.restore()}
const lamps=new Map();
function light(x,y,rx,ry,col,gain=1,mode='lighter'){
 if(rx<.1||ry<.1||gain<=0)return;
 if(!lamps.has(col)){
 let b=layer(256,256),g=b.createRadialGradient(128,128,0,128,128,128);
 for(let i=0;i<=20;i++)g.addColorStop(i/20,col+Math.round(255*pow(1-i/20,3)).toString(16).padStart(2,'0'));
 b.fillStyle=g;b.fillRect(0,0,256,256);lamps.set(col,b.canvas)}
 alpha(gain,()=>c.drawImage(lamps.get(col),x-rx,y-ry,rx*2,ry*2),mode)
}
function grain(seed=423){
 const r=random(seed),g=layer(512,512),im=g.createImageData(512,512);
 for(let i=0;i<im.data.length;i+=4){let v=r()<.5?0:255;im.data.set([v,v,v,r()*24],i)}g.putImageData(im,0,0);return C.createPattern(g.canvas,'repeat')
}
function publish({duration,fps=24,draw,score,shots,inspect}){
 window.__meta={W,H,FPS:fps,DURATION:duration};window.__shots=shots;
 const frame=t=>{c=C;c.save();c.lineCap=c.lineJoin='round';draw(Math.round(t*fps)/fps);c.restore()};
 window.__draw=frame;window.__inspect=inspect;
 if(score)window.__renderAudio=()=>score(duration);
 document.fonts.ready.then(()=>{
 window.__ready=true;if(new URLSearchParams(location.search).has('render'))return;
 Object.assign(cv.style,{width:'min(100vw, '+100*W/H+'vh)',height:'auto'});
 let time=0,play=true,prev=performance.now(),last=-1,player;
 function loop(now){if(play)time=(time+(now-prev)*.001)%duration;prev=now;
 let f=floor(time*fps);if(f!==last){frame(f/fps);last=f}
 requestAnimationFrame(loop)}
 requestAnimationFrame(loop);
 addEventListener('keydown',ev=>{
 if(ev.code==='Space'){play=!play;if(player)play?player.play():player.pause()}
 if(['ArrowLeft','ArrowRight'].includes(ev.code)){play=false;time=mod(last+(ev.code==='ArrowRight'?1:-1),duration*fps)/fps;player?.pause()}
 if(ev.code==='KeyR'){time=0;play=true}
 if(ev.code==='KeyM'&&score){if(!player){player=new Audio('data:audio/wav;base64,'+score(duration));player.loop=true}else player.muted=!player.muted}
 if(player){player.currentTime=time;if(play)player.play()}
 });
 });
}
// Stereo interleaved signed PCM. Event synthesis is local to each film.
function pcm(duration,synth,drive=1,peak=27600){
 const sr=48000,n=Math.round(sr*duration),buffer=new ArrayBuffer(44+n*4),v=new DataView(buffer);
 function str(i,s){for(let a=0;a<s.length;a++)v.setUint8(i+a,s.charCodeAt(a))}
 const w=(i,x)=>v.setUint32(i,x,true),h=(i,x)=>v.setUint16(i,x,true);
 str(0,'RIFF');w(4,36+n*4);str(8,'WAVEfmt ');w(16,16);h(20,1);h(22,2);w(24,sr);w(28,sr*4);h(32,4);h(34,16);str(36,'data');w(40,n*4);
 const a=new Int16Array(buffer,44),lr=[0,0];
 for(let i=0;i<n;i++){let t=i/sr;synth(t,lr,i);let k=peak*ease(t,0,.025)*(1-ease(t,duration-.125,duration));
 a[i*2]=k*Math.tanh(lr[0]*drive);a[i*2+1]=k*Math.tanh(lr[1]*drive)}
 let bytes=new Uint8Array(buffer),out='';for(let i=0;i<bytes.length;i+=24576)out+=String.fromCharCode(...bytes.subarray(i,i+24576));return btoa(out)
}
