import {browser,film,dir,ff} from './env.mjs';
import fs from 'node:fs';
import path from 'node:path';
const [id,out,...list]=process.argv.slice(2);
if(!list.length)throw Error('node tools/frames.mjs filmId directory frameIndex ...');
dir(out);const b=await browser();
try {
 const {p,meta}=await film(b,id);
 const files=[];
 for(const f of list.map(Number)){
 const name=path.resolve(out,String(f).padStart(3,'0')+'.png');
 const data=await p.evaluate(async f=>{await window.__draw(f/window.__meta.FPS);return document.querySelector('canvas').toDataURL().split(',')[1]},f);
 fs.writeFileSync(name,Buffer.from(data,'base64'));files.push(name);
 }
 const cols=files.length===8?4:Math.min(3,files.length), rows=Math.ceil(files.length/cols);
 const lst=path.join(out,'stills.txt');
 fs.writeFileSync(lst,files.map(x=>"file '"+path.basename(x)+"'").join('\n'));
 ff(['-f','concat','-safe','0','-i',path.resolve(lst).split(path.sep).join('/'),'-vf','scale=600:-2:flags=lanczos,tile='+cols+'x'+rows+':padding=3:color=0x16151e','-frames:v',1,path.join(out,'sheet.png')]);
 console.log(meta,out,list);
}finally{await b.close()}


