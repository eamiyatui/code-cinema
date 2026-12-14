import fs from 'node:fs';
import {ff,probe,save,run} from './env.mjs';
import assert from 'node:assert/strict';
function avg(x){return x.reduce((a,b)=>a+b,0)/x.length}
const round=x=>Math.round(x*1000)/1000;
function mp4Atoms(file){
 const data=fs.readFileSync(file);let pos=0,atoms=[];
 while(pos+8<=data.length){
 let size=data.readUInt32BE(pos),kind=data.subarray(pos+4,pos+8).toString();
 if(size===1)size=Number(data.readBigUInt64BE(pos+8));
 atoms.push(kind);if(size<8)break;pos+=size;
 }
 return atoms
}
// At 192x108 estimate block motion in a +/-8 pixel neighbourhood. Ignore
// low contrast blocks. A large MAD is an additional cut / flash cue.
function motion(a,b){
 let samples=[];
 for(let y=10;y<98;y+=9)for(let x=10;x<182;x+=11){
 let i=x+y*192;
 let texture=Math.abs(b[i+3]-b[i-3])+Math.abs(b[i+576]-b[i-576]);
 if(texture<18)continue;
 let best=1e9,bx=0,by=0;
 for(let v=-7;v<=7;v++)for(let u=-7;u<=7;u++){
 let cost=.38*(u*u+v*v),j=i+v*192+u;
 for(let dy=-576;dy<=576&&cost<best;dy+=384)for(let dx=-3;dx<=3;dx+=2)cost+=Math.abs(b[i+dy+dx]-a[j+dy+dx]);
 if(cost<best){best=cost;bx=u;by=v}
 }
 samples.push(Math.hypot(bx,by))
 }
 return samples.length?avg(samples):0
}
export function audit(file,base,{W,H,FPS,start,stop,id,audio,shots}){
 const meta=probe(file),atoms=mp4Atoms(file),n=stop-start;
 const v=meta.streams.find(s=>s.codec_type==='video'),a=meta.streams.find(s=>s.codec_type==='audio');
 const [num,den]=v.avg_frame_rate.split('/').map(Number);
 const faststart=atoms.includes('moov')&&atoms.indexOf('moov')<atoms.indexOf('mdat');
 assert(faststart&&v.codec_name==='h264'&&v.width===W&&v.height===H&&v.pix_fmt==='yuv420p'&&+v.nb_frames===n);
 assert(Math.abs(num/den-FPS)<.002&&Math.abs(+v.duration-n/FPS)<.002&&Math.abs(+meta.format.duration-n/FPS)<.032);
 if(audio)assert(a?.codec_name==='aac'&&a.channels===2&&+a.sample_rate===48000&&Math.abs(+a.duration-n/FPS)<.032);
 ff(['-xerror','-i',file,'-map','0','-f','null','-']);
 const md5=ff(['-i',file,'-map','0:v','-vsync','0','-f','framemd5','-'],true).toString().trim().split(/\r?\n/).filter(x=>!x.startsWith('#')).map(x=>x.split(',').at(-1).trim());
 assert.equal(md5.length,n);
 const gray=ff(['-i',file,'-an','-vsync','0','-vf','scale=192:108:flags=area,format=gray','-f','rawvideo','-'],true);
 const count=192*108;assert.equal(gray.length,n*count);
 const markers='films/'+id+'/checks.json',notes=fs.existsSync(markers)?JSON.parse(fs.readFileSync(markers)).markers:{};
 const events={};for(let s of shots)events[Math.round(s.start*FPS)]=s.id;
 Object.assign(events,notes);
 let frames=[],dupes=[],black=[],suspect=[],prev;
 for(let i=0;i<n;i++){
 const b=gray.subarray(i*count,(i+1)*count),frame=start+i;
 let sum=0,diff=0,blackPx=0;
 for(let k=0;k<count;k++){sum+=b[k];if(b[k]<12)blackPx++;if(prev)diff+=Math.abs(b[k]-prev[k])}
 const luma=round(sum/count),mad=round(diff/count),dl=i?round(luma-frames[i-1].luma):0;
 const flow=i?round(motion(prev,b)):0,df=i>1?round(flow-frames[i-1].flow):0;
 const reason=[];
 if(blackPx/count>.98){black.push(frame);reason.push('black')}
 if(md5.indexOf(md5[i])!==i){dupes.push([start+md5.indexOf(md5[i]),frame]);reason.push('exact repeat')}
 if(Math.abs(dl)>11)reason.push('luma');
 if(i>1&&(mad>27||mad>Math.max(7,frames[i-1].mad*2.45)||Math.abs(df)>1.6))reason.push('motion');
 const event=Object.entries(events).filter(([f])=>Math.abs(+f-frame)<=2).map(([f,m])=>f+' '+m).join(' / ');
 const row={frame,time:round(frame/FPS),luma,dl,mad,flow,df,reason,event,md5:md5[i]};
 frames.push(row);if(reason.length)suspect.push(row);
 prev=b;
 }
 let levels=null;
 if(audio){
 const snd=ff(['-i',file,'-map','0:a','-f','f32le','-'],true),data=new Float32Array(snd.buffer,snd.byteOffset,snd.byteLength/4);
 let peak=0,left=0,right=0,stereo=0;
 for(let i=0;i<data.length;i+=2){
 peak=Math.max(peak,Math.abs(data[i]),Math.abs(data[i+1]));left+=data[i]**2;right+=data[i+1]**2;stereo+=(data[i]-data[i+1])**2
 }
 const rms=v=>round(10*Math.log10(v*2/data.length));
 levels={peak:round(peak),rmsDb:[rms(left),rms(right)],sideDb:rms(stereo)};
 assert(peak>0&&peak<1&&left>0&&right>0)
 }
 save(base+'.qa.json',{size:[W,H],fps:num/den,count:n,start,stop,seconds:+meta.format.duration,video:v.codec_name,pix:v.pix_fmt,audio:a?.codec_name,channels:a?.channels,levels,atoms,faststart,fullDecode:true,dupes,black,suspect,frames});
 console.log({count:n,seconds:+meta.format.duration,faststart,dupes,black,levels,flagged:suspect.map(x=>x.frame)});
 const samples=Math.min(n,Math.ceil(n/FPS*2));
 let step=Math.max(1,Math.round(FPS/2)),columns=Math.min(4,samples),rows=Math.ceil(Math.ceil(n/step)/columns);
 ff(['-i',file,'-vf','select=not(mod(n\\,'+step+')),scale=416:-2:flags=lanczos,tile='+columns+'x'+rows+':padding=2','-frames:v',1,'-q:v',2,base+'.sheet.jpg']);
 // Extract the flagged frames and neighbours from the encoded output.
 const indices=new Set();
 for(let m of [...suspect.map(x=>x.frame),...Object.keys(events).map(Number)])if(m>=start&&m<stop){
 for(let d=-1;d<=1;d++)if(m+d>=start&&m+d<stop)indices.add(m+d-start)
 }
 if(indices.size){
 const list=[...indices].sort((a,b)=>a-b);
 save(base+'.review.json',list.map(x=>x+start));
 ff(['-i',file,'-vf','select='+list.map(x=>'eq(n\\,'+x+')').join('+')+',scale=320:-2:flags=lanczos,tile=5x'+Math.ceil(list.length/5)+':padding=2','-frames:v',1,'-q:v',2,base+'.review.jpg'])
 }
}
