import {chrome,run,browser,dir,save} from './env.mjs';
const b=await browser();
try{
const p=await b.newPage();
const gfx=await p.evaluate(()=>{
 const canvas=()=>document.createElement('canvas');
 const gl=canvas().getContext('webgl2'), ext=gl?.getExtension('WEBGL_debug_renderer_info');
 return {canvas:!!canvas().getContext('2d'),videoFrame:!!window.VideoFrame,offscreen:!!window.OffscreenCanvas,webgl2:!!gl,renderer:ext?gl.getParameter(ext.UNMASKED_RENDERER_WEBGL):null,float:!!gl?.getExtension('EXT_color_buffer_float')};
});
const info={node:process.version,chrome,version:b.version(),...gfx};
for(let cmd of ['ffmpeg','ffprobe'])info[cmd]=run(cmd,['-version'],true).toString().split('\n')[0].trim();
const enc=run('ffmpeg',['-hide_banner','-encoders'],true).toString();
for(let name of ['libx264','aac'])info[name]=enc.includes(name);
console.log(info);save(dir('out/checks')+'/system.json',info);
if(!info.canvas||!info.aac||!info.libx264||parseInt(process.versions.node)<20)throw Error('工具链未就绪');
}finally{await b.close()}
