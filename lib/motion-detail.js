// All signals depend on absolute time. No last-frame edge detection or random state.
globalThis.MotionDetail=(()=>{
 const {sin,cos,PI}=Math,tau=2*PI;
 function microLife(t,seed=0){
  const breath=sin(tau*t/3.8+.19*sin(1.1*t+seed)+seed);
  const weight=.72*sin(1.42*t+seed)+.28*cos(.83*t+seed*2);
  const nod=.62*sin(1.67*t+seed-.28)+.38*sin(2.73*t-seed);
  const sway=.67*sin(2.83*t+seed)+.33*cos(4.67*t+seed*.7);
  const breeze=.5*sin(3.4*t+seed)+.32*cos(5.56*t+seed)+.18*sin(8.6*t-seed);
  return {breath,weight,nod,sway,breeze}
 }
 // [start,end), start = first heel contact. Derive a shared event list once.
 // soleAt must evaluate the solved world-space pose, before any camera transform.
 function landings(start,end,cycle,soleAt,first='L'){
  if(![start,end,cycle].every(Number.isFinite)||cycle<=0||end<start||!['L','R'].includes(first))throw RangeError('Invalid walk interval');
  const events=[],count=(end-start)/cycle*2;
  if(!Number.isSafeInteger(Math.ceil(count)))throw RangeError('Walk interval too large');
  for(let i=0;i<count;i++){
   const t=start+i*cycle/2;
   if(t>=end)break;
   const side=i%2?(first==='L'?'R':'L'):first;
   const {x,y}=soleAt(t,side).heel;
   if(!Number.isFinite(x)||!Number.isFinite(y))throw Error('Invalid heel at '+t);
   events.push({id:i,t,side,x,y})
  }
  return events
 }
 // A continuous response to one contact. Trigger particles/sound once at the
 // event time, and use this envelope for compression and secondary response.
 function stepImpact(age,peak=.075,duration=.26){
  if(!(peak>0&&duration>peak))throw RangeError('Expected 0 < peak < duration');
  if(age<=0||age>=duration)return 0;
  const u=age<peak?age/peak:(duration-age)/(duration-peak);
  return u*u*(3-2*u)
 }
 return {microLife,landings,stepImpact}
})();
