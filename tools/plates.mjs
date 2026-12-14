// Make labelled contact sheets from already-rendered PNGs.
import {browser,dir,ff,probe} from './env.mjs';
import fs from 'node:fs';
const b=await browser();
const frame=(folder,f)=>'out/'+folder+'/'+String(f).padStart(3,'0')+'.png';
async function plate(name,title,desc,frames,cols,w){
 const p=await b.newPage();
 const cards=frames.map(([folder,f,label])=>({f,label,src:'data:image/png;base64,'+fs.readFileSync(frame(folder,f)).toString('base64')}));
 const res=await p.evaluate(async({title,desc,cards,cols,w})=>{
 const el=document.createElement('canvas'),c=el.getContext('2d');
 let h=Math.round(w*9/16),pad=42,space=12;
 el.width=2*pad+cols*w+(cols-1)*space;el.height=139+Math.ceil(cards.length/cols)*(h+68)+17;
 c.fillStyle='#12111a';c.fillRect(0,0,el.width,el.height);
 function text(x,y,s,size,col,align='left',weight=500){
 c.textAlign=align;c.fillStyle=col;c.font=weight+' '+size+'px "Microsoft YaHei",sans-serif';c.fillText(s,x,y)
 }
 c.fillStyle='#ff6139';c.fillRect(pad,36,8,55);
 text(pad+27,80,title,44,'#fff7e3','left',700);
 text(el.width-pad,79,desc,22,'#e5caa9','right');
 c.strokeStyle='#685253';c.beginPath();c.moveTo(pad,113);c.lineTo(el.width-pad,113);c.stroke();
 c.imageSmoothingQuality='high';
 for(let i=0;i<cards.length;i++){
 let item=cards[i],img=new Image();img.src=item.src;await img.decode();
 let x=pad+i%cols*(w+space),y=139+Math.floor(i/cols)*(h+68);
 c.drawImage(img,x,y,w,h);
 text(x,y+h+36,item.label,22,'#f4eddf','left',600);
 text(x+w-4,y+h+36,'F'+String(item.f).padStart(3,'0')+'    '+(item.f/24).toFixed(3)+' s',18,'#ffac76','right');
 }
 return el.toDataURL('image/jpeg',.956).split(',')[1]
 },{cards,cols,w,title,desc});
 fs.writeFileSync(name,Buffer.from(res,'base64'));await p.close()
}
try{
 dir('out/review');
 await plate('out/storyboard.jpg','失速    /    六个瞬间','鹭 07      ·      1920 × 1080      /      24 FPS      /      12 s',[
 [23,'01   轨道掠行'],[71,'02   再入热障'],[96,'03   右翼分离'],[134,'04   峡谷俯冲'],[204,'05   机首触地'],[270,'06   余烟未散']].map(([f,l])=>['boards',f,l]),3,704);
 await plate('out/review/impact-compare.jpg','失速    /    撞击同帧对照','左列初版 A      /      中列修订 B      /      右列成片',[
 [204,'第一次触地'],[213,'弹起与扬尘'],[227,'二次接触后'],[237,'沿沟滑行'],[251,'尘浪与残骸']].flatMap(([f,l])=>[['landing-A','A'],['landing-B','B'],['boards','成片']].map(([d,v])=>[d,f,v+'   ·   '+l])),3,576);
}finally{await b.close()}
const dirAB='out/review/impact-';
const filt="[0:v]pad=960:588:0:48:color=0x12111a,drawtext=fontfile='C\\:/Windows/Fonts/arialbd.ttf':text='A     /     07.50 - 10.50 s':fontcolor=white:x=20:y=13:fontsize=22[a];[1:v]pad=960:588:0:48:color=0x12111a,drawtext=fontfile='C\\:/Windows/Fonts/arialbd.ttf':text='B     /     07.50 - 10.50 s':fontcolor=0xffac76:x=20:y=13:fontsize=22[b];[a][b]hstack=inputs=2[v]";
ff(['-i',dirAB+'A.mp4','-i',dirAB+'B.mp4','-filter_complex',filt,'-map','[v]','-map','1:a','-c:v','libx264','-crf',15,'-preset','fast','-pix_fmt','yuv420p','-c:a','aac','-af','atrim=duration=3,volume=0.8','-b:a','192k','-movflags','+faststart',dirAB+'AB.mp4']);
ff(['-xerror','-i',dirAB+'AB.mp4','-map','0','-f','null','-']);
console.log(probe(dirAB+'AB.mp4').streams.map(s=>[s.codec_name,s.nb_frames,s.duration]));
