/* The twelve strokes · original exposure sheets. Times are seconds within a chapter.
   Source rectangles come from each row's gutters, not a nominal 8 x 8 crop. */
window.Cels89=(()=>{
'use strict';
const {sheets,cuts}=window.CelBook89;
const tiles=new Map(),queue=new Map(),miss=new Set(),seen=new Set();
const path='ink/acting89/',cap=window.exportFilm891?12:matchMedia('(pointer:coarse)').matches?5:8;
const names=['金克丝','凯特琳','亚索','艾瑞莉娅','德莱厄斯','斯维因','阿狸','艾希','卡特琳娜','拉克丝','蔚','艾克','劫','阿卡丽','盖伦','李青','锐雯','烬','乐芙兰','娜美'];
const roster=[1055,1021,1161,1048,1026,1130,1002,1011,1062,1078,1151,1030,1168,1003,1039,1071,1112,1054,1070,1089];
const idFor=i=>+Object.keys(sheets).find(k=>sheets[k][0]===names[i]);
const count=Object.values(sheets).reduce((t,d)=>t+d[2].length,0);
const clamp=(x,a=0,b=1)=>Math.min(b,Math.max(a,x));
const isLocal=location.protocol==='file:';
const loaded=new Map();
function receive(id,bytes){
 const f=loaded.get(id);if(!f)return;
 loaded.delete(id);f('data:image/webp;base64,'+bytes)
}
function source(id){
 // Local launchers can't read pixels in a sibling file without CORS. The portable
 // package supplies the identical WebP on demand as a self-contained script.
 if(!isLocal||!window.PackedCels89)return Promise.resolve(path+id+'.webp');
 return new Promise(resolve=>{
  const script=document.createElement('script');
  loaded.set(id,resolve);
  script.src=path+'local/'+id+'.js';
  script.onload=script.onerror=()=>{script.remove();if(loaded.delete(id))resolve(path+id+'.webp')};
  document.head.append(script)
 })
}
function prepare(img,action=false){
 const canvas=document.createElement('canvas'),w=canvas.width=img.naturalWidth,h=canvas.height=img.naturalHeight;
 const ctx=canvas.getContext('2d',{willReadFrequently:true});ctx.drawImage(img,0,0);
 // Key only the outside ink wash. Flood from the gutters so dark eyes, armour
 // and cloth inside the outlines retain their blacks.
 let pixels;
 try{pixels=ctx.getImageData(0,0,w,h)}catch{return {image:img,flat:true}}
 const d=pixels.data,l=w*h,q=new Int32Array(l),mark=new Uint8Array(l);
 const hist=new Uint32Array(32*32*32);
 let top=0;
 for(let a=0;a<d.length;a+=16){
  const k=(d[a]>>3)*1024+(d[a+1]>>3)*32+(d[a+2]>>3);
  hist[k]++;if(hist[k]>hist[top])top=k
 }
 const r=(top>>10)*8+4,g=((top>>5)&31)*8+4,b=(top&31)*8+4;
 let next=0,limit=0;
 function add(i){
  if(mark[i])return;
  mark[i]=1;
  const a=i*4,delta=Math.max(Math.abs(d[a]-r),Math.abs(d[a+1]-g),Math.abs(d[a+2]-b));
  if(delta<11){q[limit++]=i;d[a+3]=0}
  else if(delta<19)d[a+3]=(delta-11)*31
 }
 for(let x=0;x<w;x++){add(x);add(l-w+x)}
 for(let y=0;y<h;y++){add(y*w);add(y*w+w-1)}
 while(next<limit){
  const i=q[next++];if(i>=w)add(i-w);if(i<l-w)add(i+w);
  if(i%w)add(i-1);if((i+1)%w)add(i+1)
 }
 // Recover ink contrast once on decode, avoiding halos along transparent gutters.
 const src=d.slice(),stride=w*4;
 for(let a=stride+4;a<d.length-stride-4;a+=4){
  if(d[a+3]!==255||d[a-1]!==255||d[a+7]!==255||d[a+3-stride]!==255||d[a+3+stride]!==255)continue;
  for(let k=a;k<a+3;k++){
   const detail=src[k]-(src[k-4]+src[k+4]+src[k-stride]+src[k+stride])*.25;
   d[k]=src[k]+clamp(detail*.53,-19,19)
  }
 }
 ctx.putImageData(pixels,0,0);
 return {image:canvas,flat:false,pixels:action?null:d}
}
async function loadAction(id){
 const img=new Image();img.src=await source(id);await img.decode();
 return prepare(img,true)
}
function get(id){
 const key=+id,s=tiles.get(key);if(!s)return;
 tiles.delete(key);tiles.set(key,s);return s
}
async function load(id){
 id=+id;if(!sheets[id]||miss.has(id))return;
 const s=get(id);if(s)return s;
 if(queue.has(id))return queue.get(id);
 const p=(async ()=>{
  const img=new Image();img.src=await source(id);await img.decode();
  const v=prepare(img);tiles.set(id,v);
  while(tiles.size>cap)tiles.delete(tiles.keys().next().value);
  return v
 })().catch(()=>{miss.add(id)}).finally(()=>queue.delete(id));
 queue.set(id,p);return p
}
// Three samples per source pixel. Follow the lower-contrast diagonal along
// inked contours rather than interpolating across both sides of a stroke.
function inkFrame(tile,rect,index){
 if(tile.last?.index===index)return tile.last.canvas;
 const [sx,sy,w,h]=rect,src=tile.pixels,stride=tile.image.width*4;
 const canvas=tile.last?.canvas||document.createElement('canvas');
 const W=w*3,H=h*3;
 if(canvas.width!==W)canvas.width=W;
 if(canvas.height!==H)canvas.height=H;
 const g=canvas.getContext('2d'),buf=g.createImageData(W,H),out=buf.data;
 for(let y=0;y<h;y++)for(let x=0;x<w;x++){
  const a=(y+sy)*stride+(sx+x)*4,b=x<w-1?a+4:a;
  const c=y<h-1?a+stride:a,d=c+(b-a);
  if(!(src[a+3]|src[b+3]|src[c+3]|src[d+3]))continue;
  const cross=Math.abs(src[a]-src[d])+Math.abs(src[a+1]-src[d+1])+Math.abs(src[a+2]-src[d+2]);
  const back=Math.abs(src[b]-src[c])+Math.abs(src[b+1]-src[c+1])+Math.abs(src[b+2]-src[c+2]);
  const bias=(back-cross)/(32+back+cross);
  for(let j=0;j<3;j++)for(let k=0;k<3;k++){
   const u=k/3,v=j/3,diagonal=bias>0?bias*(Math.min(u,v)-u*v):bias*Math.min(u*v,(1-u)*(1-v));
   const w3=u*v+diagonal,w1=u-w3,w2=v-w3,w0=1-u-v+w3;
   const z=4*((y*3+j)*W+x*3+k);
   for(let i=0;i<4;i++)out[z+i]=src[a+i]*w0+src[b+i]*w1+src[c+i]*w2+src[d+i]*w3
  }
 }
 // Tighten the line locally while preserving the transparent matte.
 const old=out.slice(),step=W*4;
 for(let i=step+4;i<out.length-step-4;i+=4){
  if(old[i+3]<254||!old[i-1]||!old[i+7]||!old[i+step+3]||!old[i-step+3])continue;
  for(let k=i;k<i+3;k++){
   const detail=old[k]-(old[k-4]+old[k+4]+old[k-step]+old[k+step])*.25;
   out[k]=old[k]+clamp(1.25*detail,-14,14)
  }
 }
 g.putImageData(buf,0,0);tile.last={index,canvas};return canvas
}
function paint(ctx,id,index,x,base,h,flip=false){
 const a=get(id);if(!a){load(id);return false}
 const fs=sheets[id][2],i=clamp(index|0,0,fs.length-1);
 const [sx,sy,sw,sh]=fs[i],w=h*sw/sh;
 ctx.save();ctx.translate(x,base);if(flip)ctx.scale(-1,1);
 if(a.flat)ctx.globalCompositeOperation='screen';
 ctx.imageSmoothingEnabled=true;ctx.imageSmoothingQuality='high';
 if(a.pixels&&h>sh*1.9&&!window.__WSS_PERF_ECO){
  ctx.drawImage(inkFrame(a,fs[i],i),-w/2,-h,w,h)
 }else ctx.drawImage(a.image,sx,sy,sw,sh,-w/2,-h,w,h);
 ctx.restore();return true
}
let lastSlot=-1;
function preload(chapter,at=0,all=false){
 const now=chapter*12+at,ids=new Set();
 for(let j=chapter;j<Math.min(cuts.length,chapter+2);j++)for(const [id,a,b] of cuts[j]){
  if(sheets[id]&&(all&&j===chapter||j*12+b>=now&&j*12+a<now+5.6))ids.add(id)
 }
 return Promise.all([window.Blocking892?.preload(chapter),window.FilmStage892?.preload(chapter),...[...ids].map(load)])
}
const sets=new Image();sets.src='ink/horizon89.webp';
function anticipate(chapter,sec){
 const slot=Math.floor((chapter*12+sec)*2);
 if(slot!==lastSlot){lastSlot=slot;preload(chapter,sec)}
}
function cinema(ctx,w,h,chapter,sec,hd=false){
 const actors=cuts[chapter].filter(([id,a,b])=>a<=sec&&sec<b&&sheets[id]&&get(id));
 if(!actors.length||(!hd&&!sets.naturalWidth))return false;
 const place=actors[0][3];
 ctx.save();
 if(!hd){
  const bw=sets.naturalWidth*.5-12,bh=sets.naturalHeight/3-12;
  const sc=Math.max(w/bw,h/bh);
  ctx.drawImage(sets,place%2*(bw+12)+6,Math.floor(place/2)*(bh+12)+6,bw,bh,(w-bw*sc)/2,(h-bh*sc)*.45,bw*sc,bh*sc)
 }
 const shade=ctx.createLinearGradient(0,0,0,h);
 shade.addColorStop(0,'#0612228c');shade.addColorStop(.51,'#02071726');shade.addColorStop(1,'#02071ace');
 ctx.fillStyle=shade;ctx.fillRect(0,0,w,h);
 const narrow=w<h*1.34;
 for(let j=actors.length-1;j>=0;j--){
  const [n,a,b,scene,ox]=actors[j],length=sheets[n][2].length;
  const progress=clamp((sec-a)/(b-a)),i=Math.min(length-1,Math.floor(progress*length));
  let xx=narrow?.5+(ox-.5)*.51:ox;
  const move=progress*progress*(3-2*progress);
  const tracking=[1,3,4,28,47,58].includes(n);
  if(hd)xx+=(tracking?.29:.078)*(move-.5)*(n%2?1:-1);
  let size=Math.min(w*.98,h*(hd?.662+.09*(n%3===0?1-move:move):.843));
  if(actors.length>1){
   const left=actors[j][4]<(actors[1-j][4]);
   xx=left?.26+.048*move:.74-.048*move;size=Math.min(w*.59,h*(j?.667:.745));
  }
  const x=xx*w,y=Math.min(h*.93,h*.525+size*.5);
  const light=ctx.createRadialGradient(x,y-size*.65,.02*size,x,y-size*.59,size*.695);
  light.addColorStop(0,j?'#7cdfff65':'#ffd48989');light.addColorStop(.7,'#28354e21');light.addColorStop(1,'#01041600');
  ctx.fillStyle=light;ctx.fillRect(0,0,w,h);
  paint(ctx,n,i,x,y,size,n===50);
  seen.add(n+':'+i)
 }
 const fg=ctx.createLinearGradient(0,h*.76,0,h*.93);fg.addColorStop(0,'#0a162400');fg.addColorStop(1,'#060d1b');
 ctx.fillStyle=fg;ctx.fillRect(0,h*.76,w,h*.24);ctx.restore();return true
}
function reset(){lastSlot=-1;miss.clear()}
window.addEventListener('online',reset);
return {load,loadAction,get,preload,anticipate,cinema,paint,receive,reset,roster,idFor,sheets,cuts,count,seen,miss,sets}
})();