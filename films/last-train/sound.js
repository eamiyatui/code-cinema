// Stereo synthesis, no samples. Both the dry transient and spray use steps[].
function score(){
 const r=random(9473);
 let low=0,bass=0,prev=0;
 const chord=[[0,146.83],[.31,220],[1.21,369.99],[2.36,293.66],[3.41,440],
  [4.13,196],[4.46,246.94],[5.97,329.63],[6.79,293.66],[7.12,440]];
 return pcm(duration,(t,lr)=>{
  const noise=2*r()-1;
  low+=.065*(noise-low);bass+=.006*(noise-bass);
  const hiss=noise-prev;prev=noise;
  let left=0,right=0;
  for(const [start,hz] of chord){
   const a=t-start;
   if(a<0)continue;
   const amp=.073*(1-exp(-a*27))*exp(-a*.88);
   const w=TAU*a*hz;
   left+=amp*(sin(w)+.27*sin(2.006*w)+.12*sin(3*w));
   right+=amp*(sin(w*1.002)+.26*sin(w*1.995)+.11*sin(3.01*w))
  }
  const wind=.45+.14*air(t),tracks=sin(PI*t/duration)**2;
  const wheel=exp(-mod(t,.33)*24)+.6*exp(-mod(t+.08,.33)*22);
  const train=tracks*(.045*sin(TAU*t*42)+.11*low+.18*wheel*(low+.64*sin(TAU*t*88)));
  let env=wind*(bass*1.24+low*.19);
  for(const e of steps){
   const a=t-e.t;
   if(a<0||a>.46)continue;
   const impact=exp(-a*29)*(1-exp(-a*940));
   const thud=.19*sin(TAU*(115*a-100*a*a))+.49*low;
   const splash=.077*hiss*exp(-a*10.3)*ease(a,0,.025);
   env+=(impact*thud+splash)*(e.t>=cue.water&&e.t<cue.return?1.05:.66)
  }
  const a=t-cue.whistle;
  if(a>=0){
   const z=TAU*(a*388+sin(a*6)*.19);
   env+=.097*(sin(z)+.37*sin(z*1.258)+.22*sin(z*2))*ease(a,0,.22)*exp(-a*1.39)
  }
  lr[0]=left+env+train*(.38+t*.078);
  lr[1]=right+env+train*(1-t*.079)
 },1.53)
}
