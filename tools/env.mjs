import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {spawnSync} from 'node:child_process';
export const root=fileURLToPath(new URL('..',import.meta.url));
process.chdir(root);
export const mk=path.resolve('vendor/motion-kit/render');
export function dir(p){fs.mkdirSync(p,{recursive:true});return p}
const tmp=dir(path.resolve('.cache/tmp'));
Object.assign(process.env,{TMP:tmp,TEMP:tmp,TMPDIR:tmp});
process.env.PATH=['ffmpeg','ffprobe'].map(x=>path.resolve('node_modules/@'+x+'-installer/win32-x64')).concat(process.env.PATH).join(path.delimiter);
export const chrome=[process.env.CHROME_PATH,path.resolve('tools/chrome-headless-shell-win64/chrome-headless-shell.exe'), 'C:/Program Files/Google/Chrome/Application/chrome.exe','C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe','/usr/bin/google-chrome','/usr/bin/chromium'].find(x=>x&&fs.existsSync(x));
if(!chrome)throw Error('缺少 Chrome，请设置 CHROME_PATH');
process.env.CHROME_PATH=chrome;
export function run(exe,args,pipe=false,opts={}){
 const r=spawnSync(exe,args.map(String),{stdio:pipe?['ignore','pipe','pipe']:'inherit',maxBuffer:160000000,windowsHide:true,...opts});
 if(r.error||r.status!==0)throw r.error||Error(exe+' '+args.join(' ')+' '+(r.stderr||r.status));
 return r.stdout
}
export const ff=(args,pipe=false)=>run('ffmpeg',['-nostdin','-hide_banner','-v','error','-y',...args],pipe);
export const probe=p=>JSON.parse(run('ffprobe',['-v','error','-show_format','-show_streams','-of','json',p],true));
export const save=(p,obj)=>fs.writeFileSync(p,JSON.stringify(obj,null,2)+'\n');
export async function browser(){
 const {chromium}=await import('../vendor/motion-kit/render/node_modules/playwright-core/index.mjs');
 return chromium.launch({executablePath:chrome,args:['--force-color-profile=srgb','--hide-scrollbars']})
}
export async function film(b,id){
 const {pageURL}=await import('../vendor/motion-kit/render/page-url.mjs');
 const p=await b.newPage();
 p.on('pageerror',e=>console.error('FILM',e));p.on('console',m=>{if(m.type()==='error')console.error(m.text())});
 await p.goto(pageURL('films/'+id+'/film.html'));
 await p.waitForFunction(()=>window.__ready===true,null,{timeout:20000});
 const meta=await p.evaluate(()=>window.__meta);
 await p.setViewportSize({width:meta.W,height:meta.H});
 return {p,meta};
}
