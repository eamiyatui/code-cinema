import {browser,film,dir} from './env.mjs';
import fs from 'node:fs';
const b=await browser();
try{
 let lists=process.argv.slice(2).map(s=>s.split(',').map(Number));
 const output=[];
 for(let [j,frames] of lists.entries()){
 let {p}=await film(b,'stall');
 const data=await p.evaluate(list=>{
 for(let f of list)__draw(f/24);
 return document.querySelector('canvas').toDataURL().split(',')[1]
 },frames);
 const file=dir('out/debug')+'/'+j+'.png';
 fs.writeFileSync(file,Buffer.from(data,'base64'));
 await p.close();
 output.push(file);
 }
 const {ff}=await import('./env.mjs');
 const raws=output.map(f=>ff(['-i',f,'-f','rawvideo','-pix_fmt','rgb24','-'],true));
 let a=raws[0];
 for(let j=1;j<raws.length;j++){
 let b=raws[j],lo=1920,hi=0,bt=0,top=1080,num=0,max=0,sum=0;
 let pix=Buffer.alloc(a.length);
 for(let i=0;i<b.length;i++){
 let d=Math.abs(a[i]-b[i]);if(!d)continue;
 let x=Math.floor(i/3)%1920,y=Math.floor(i/5760);num++;max=Math.max(d,max);sum+=d;lo=Math.min(x,lo);hi=Math.max(x,hi);bt=Math.max(y,bt);top=Math.min(y,top);
 pix[i]=Math.min(d*30,255)
 }
 console.log(lists[j],{num,max,sum,lo,hi,bt,top});
 fs.writeFileSync('out/debug/diff'+j+'.raw',pix)
 ff(['-f','rawvideo','-s','1920x1080','-pix_fmt','rgb24','-i','out/debug/diff'+j+'.raw','-vf','scale=960:540','-frames:v',1,'out/debug/diff'+j+'.png'])
 }
}finally{await b.close()}
