// A small, deterministic, semi-Lagrangian 2D solver. Velocity units are cells per tick.
// The callback can add body forces and moving sources before each step.
class Flow {
 constructor(w,h,hz,force){
 Object.assign(this,{w,h,hz,force});
 for(const k of ['u','v','d','U','V','D','curl','rhs','p','q'])this[k]=new Float32Array(w*h);
 this.i=0;this.buf=layer(w,h);this.im=this.buf.createImageData(w,h)
 }
 seek(t){
 let target=Math.round(t*this.hz);
 if(target<this.i){this.i=0;for(let k of ['u','v','d','U','V','D','curl','rhs','p','q'])this[k].fill(0)}
 while(this.i<target){let options=this.force(this,++this.i/this.hz);if(options)this.step(options)}
 return this
 }
 splat(x,y,r,u,v,d){
 let {w,h}=this;
 for(let j=max(1,floor(y-r));j<min(h-1,y+r);j++)for(let i=max(1,floor(x-r));i<min(w-1,x+r);i++){
 let k=j*w+i,b=max(0,1-(sq(i-x)+sq(j-y))/(r*r));b*=b;
 this.u[k]+=b*u;this.v[k]+=b*v;this.d[k]=min(2.7,this.d[k]+b*d)
 }
 }
 step({wx=0,wy=0,keep=.98,swirl=.16,buoy=.01}){
 let {w,h,u,v,d,U,V,D,curl,rhs,p,q}=this;
 function adv(src,k,l,a,b,mu){
 let r=mix(mix(src[l],src[l+1],a),mix(src[l+w],src[l+w+1],a),b);
 return r+mu*(src[k-1]+src[k+1]+src[k+w]+src[k-w]-4*src[k])
 }
 for(let y=1;y<h-1;y++)for(let x=1,k=y*w+1;x<w-1;x++,k++){
 let a=clamp(x-u[k]-wx,0,w-1.001),b=clamp(y-v[k]-wy,0,h-1.001),l=floor(a)+floor(b)*w;a-=floor(a);b-=floor(b);
 U[k]=.987*adv(u,k,l,a,b,.009);V[k]=.986*adv(v,k,l,a,b,.009)-buoy*d[k];D[k]=max(0,keep*adv(d,k,l,a,b,.012))
 }
 for(let y=1;y<h-1;y++)for(let x=1,k=y*w+1;x<w-1;x++,k++){
 curl[k]=.5*(V[k+1]-V[k-1]+U[k-w]-U[k+w]);
 }
 for(let y=1;y<h-1;y++)for(let x=1,k=y*w+1;x<w-1;x++,k++){
 let gx=abs(curl[k+1])-abs(curl[k-1]),gy=abs(curl[k+w])-abs(curl[k-w]);
 let f=swirl*curl[k]/sqrt(.00001+gx*gx+gy*gy);U[k]+=gy*f;V[k]-=gx*f
 }
 for(let y=1;y<h-1;y++)for(let x=1,k=y*w+1;x<w-1;x++,k++)
 rhs[k]=.5*(U[k+1]-U[k-1]+V[k+w]-V[k-w]);
 p.fill(0);q.fill(0);
 for(let j=0;j<10;j++){
 for(let y=1;y<h-1;y++)for(let x=1,k=y*w+1;x<w-1;x++,k++)
 q[k]=.25*(p[k+1]+p[k-1]+p[k+w]+p[k-w]-rhs[k]);
 [q,p]=[p,q]
 }
 for(let y=1;y<h-1;y++)for(let x=1,k=y*w+1;x<w-1;x++,k++){
 u[k]=clamp(U[k]-.5*(p[k+1]-p[k-1]),-5,5);v[k]=clamp(V[k]-.5*(p[k+w]-p[k-w]),-5,5)
 }
 this.D=d;this.d=D
 }
 color(fn){
 let {im,w,d}=this,a=im.data;
 for(let k=0;k<d.length;k++){
 if(d[k]<.003){a[k*4+3]=0;continue}
 fn(a,k*4,d[k],d[k-w]-d[k+w],k%w,floor(k/w))
 }
 this.buf.putImageData(im,0,0);return this.buf.canvas
 }
}
