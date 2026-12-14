// Motion Kit remains the only encoder of picture. This launcher retains complete,
 // content-addressed segments and muxes a single continuous soundtrack.
import {root,mk,chrome,dir,run,ff,probe,save,browser,film} from './tools/env.mjs';
import {audit} from './tools/audit.mjs';
import fs from 'node:fs';
import path from 'node:path';
import {createHash} from 'node:crypto';
const argv=process.argv.slice(2);
function opt(k,d){const i=argv.indexOf(k);if(i<0)return d;if(!argv[i+1])throw Error('Missing '+k);return argv.splice(i,2)[1]}
const begin=Number(opt('--from',0)),end=opt('--to',null),output=opt('--out','out/final');
if(argv.length>1||argv[0]?.startsWith('-'))throw Error('node studio.mjs [id] [--from seconds] [--to seconds] [--out dir]');
const ids=argv.length?argv:['stall','rain'];
const slash=s=>s.split(path.sep).join('/');
function sign(id,metadata){
 const h=createHash('sha256').update(JSON.stringify(metadata));
 function walk(x){
 if(fs.statSync(x).isFile()){h.update(slash(x)).update(fs.readFileSync(x));return}
 for(let f of fs.readdirSync(x).sort())if(!['node_modules','.git'].includes(f))walk(path.join(x,f))
 }
 for(let x of ['lib','films/'+id,'studio.mjs','tools/env.mjs','vendor/motion-kit/render/render.mjs','vendor/motion-kit/render/raw-capture.mjs','vendor/motion-kit/render/page-url.mjs','vendor/motion-kit/render/package-lock.json','package-lock.json'])walk(x);
 return h.digest('hex')
}
const sha=file=>createHash('sha256').update(fs.readFileSync(file)).digest('hex');
function move(a,b){fs.renameSync(a,b)}
function isComplete(f,n,fps){
 try{
 const v=probe(f).streams[0];
 return +v.nb_frames===n&&Math.abs(+v.duration-n/fps)<.002&&v.codec_name==='h264'&&v.pix_fmt==='yuv420p'&&fs.readFileSync(f+'.sha256','utf8').trim()===sha(f)
 }catch{return false}
}
for(const id of ids){
 if(!/^[a-zA-Z0-9_-]+$/.test(id)||!fs.existsSync('films/'+id+'/film.html'))throw Error('Missing film '+id);
 const target=path.resolve(dir(output),id),b=await browser();
 let meta,sound,shots,version=b.version();
 try{
 let view=await film(b,id);meta=view.meta;
 const {p}=view;
 if(!await p.evaluate(()=>typeof __draw==='function'&&__ready===true&&!!document.querySelector('canvas')))throw Error('Missing Motion Kit hooks');
 shots=await p.evaluate(()=>window.__shots||[]);
 sound=await p.evaluate(async()=>window.__renderAudio?await window.__renderAudio():null);
 }finally{await b.close()}
 const {W,H,FPS,DURATION}=meta;
 if(!(W>0&&H>0&&W%2===0&&H%2===0&&FPS>0&&DURATION>0))throw Error('Invalid page metadata');
 const start=Math.round(begin*FPS),stop=Math.round((end===null?DURATION:Number(end))*FPS);
 if(!(start>=0&&stop>start&&stop<=Math.round(DURATION*FPS)))throw Error('Invalid range');
 const signature=sign(id,{meta,version,node:process.version,ffmpeg:run('ffmpeg',['-version'],true).toString()});
 const cache=dir(path.resolve(output,'.segments',id,signature.slice(0,20)));
 const wav=path.join(cache,'master.wav');
 if(sound)fs.writeFileSync(wav,Buffer.from(sound,'base64'));
 const parts=[],span=Math.round(3*FPS);
 for(let a=start;a<stop;a+=span){
 const last=Math.min(stop,a+span),file=path.join(cache,a+'-'+last+'.mp4');
 if(!isComplete(file,last-a,FPS)){
 const tmp=file+'.pending.mp4';
 run(process.execPath,[path.join(mk,'render.mjs'),path.resolve('films',id,'film.html'),tmp,'--from',a/FPS,'--to',last/FPS,'--fps',FPS,'--workers',1,'--preset','fast','--crf','16','--no-audio']);
 ff(['-xerror','-i',tmp,'-f','null','-']);
 if(+probe(tmp).streams[0].nb_frames!==last-a)throw Error('Short render '+file);
 move(tmp,file);fs.writeFileSync(file+'.sha256',sha(file));
 }else console.log('reuse',id,a,last);
 parts.push(path.basename(file))
 }
 const listing=path.join(cache,'concat-'+start+'-'+stop+'.txt');
 fs.writeFileSync(listing,parts.map(x=>"file '"+x+"'").join('\n')+'\n');
 const out=target+'.mp4',tmp=target+'.pending.mp4';
 let args=['-f','concat','-safe','0','-i',slash(listing)];
 if(sound)args.push('-ss',start/FPS,'-t',(stop-start)/FPS,'-i',wav);
 args.push('-map','0:v:0','-c:v','copy');
 if(sound)args.push('-map','1:a:0','-ar',48000,'-ac',2,'-c:a','aac','-b:a','224k');
 ff([...args,'-movflags','+faststart',tmp]);
 audit(tmp,target,{...meta,start,stop,audio:!!sound,id,shots});
 move(tmp,out);
 save(target+'.build.json',{id,meta,signature,start,stop,parts,version,sha256:sha(out)});
 console.log('OK',out,signature.slice(0,20))
}
