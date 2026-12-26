/* Native cel plates and the 60 Hz extended choreography. */
window.Reel93=(()=>{
'use strict';
const M=window.Motion93,F=window.FilmStage892;
const riverId=id=>'river94/'+id;
const TAU=Math.PI*2;
const sheets=new Map(),scripts=new Map();
function script(file){
 if(!scripts.has(file))scripts.set(file,new Promise((resolve,reject)=>{
  const e=document.createElement('script');e.src=file;
  e.onload=()=>{e.remove();resolve()};e.onerror=()=>{e.remove();scripts.delete(file);reject(Error(file))};
  document.head.append(e)
 }));
 return scripts.get(file)
}
// Every row in a contour is (y,x1,x2). It describes the exterior, never a
// luminance-dependent opacity. The original WebP remains immutable.
async function load(id){
 const key=String(id);
 if(!sheets.has(key)){
  const item={};sheets.set(key,item);
  item.ready=(async()=>{
   const im=new Image();im.decoding='async';
   const river=key.startsWith('river94/');
   im.src=(river?'ink/':typeof id==='number'?'ink/acting89/':'ink/reel93/')+key+'.webp';
   await Promise.all([im.decode(),script(river?'waterlines94.js':'contours93.js')]);
   const [frames,runs]=(river?window.Waterlines94:window.FilmContours93)[key];
   const bin=atob(runs);
   const value=i=>bin.charCodeAt(i)|(bin.charCodeAt(i+1)<<8);
   const image=document.createElement('canvas');image.width=im.naturalWidth;image.height=im.naturalHeight;
   const c=image.getContext('2d');
   c.fillStyle='#000';
   for(let i=0;i<bin.length;i+=6)c.fillRect(value(i+2),value(i),value(i+4)-value(i+2),1);
   c.globalCompositeOperation='source-in';c.drawImage(im,0,0);c.globalCompositeOperation='source-over';
   return item.tile={image,frames}
  })().catch(e=>{if(sheets.get(key)===item)sheets.delete(key);throw e})
 }
 const item=sheets.get(key);sheets.delete(key);sheets.set(key,item);
 while(sheets.size>12)sheets.delete(sheets.keys().next().value);
 return item.ready
}
// The bridge sequence uses its own full-scene exposures, but retains portraits for the gallery.
const shotCast=[
 [0],[1,0],[0,1],[2,0,5],[3,2],[4,5],[5,4],[1,0],[1],[0],
 [9,8,0,10],[11],[0,1],[1,0],[0,1],[1,11],[12,1,13,14],[15,16,17,6],[6,0],[6,7,0],[18,19,20,21,1],[22,23,1],[0,1],[0,6,1]
];
const starts=[[0],[0,2.78],[0,5.4],[0,2.65,4.68,7.6],[0,10.19],[0,5],[0,4.6],[0,2.93,6.27],[0],[0],
 [0,2.85,8.92],[0],[0,9.13],[0,8.78],[0,7.66],[0,6.65],[0,3.14,5.29,7.74,10.32],[0,3.7,5.72,10.43],[0,1.84,4.28,6.83,9.29],[0,2.64,5.05,6.38,8.58,10.51],[0,2.52,5.22,7.68,10.22],[0,5.98,9.29],[0,2.29],[0,2.59,5.4,7.46]];
const env=[0,1,3,4,5,6,18,19,10,10,10,11,16,16,16,17,17,17,20,20,20,20,21,21];
const clamp=x=>Math.max(0,Math.min(1,x));
function preload(ch,extended=false){
 const chars=extended?[ch]:(ch>=8&&ch<=10?[]:shotCast[ch]);
 return Promise.all([F.preload(extended?env[ch]:ch),
  ...chars.map(id=>load(M.actors[id])),
  extended?script('timing93.js'):window.Blocking892.preload(ch),
  extended?null:window.River94.preload(ch,k=>load(riverId(k)))
 ])
}
function clear(){window.River94.clear();sheets.clear();F.clear();window.Blocking892.clear()}
function plate(c,id,no,x,y,h,flip=false){
 const tile=sheets.get(typeof id==='string'?riverId(id):M.actors[id])?.tile;
 if(!tile)return;
 const [sx,sy,sw,sh]=tile.frames[no];
 const w=h*sw/sh;
 c.save();c.globalAlpha=1;c.globalCompositeOperation='source-over';
 c.translate(x,y);if(flip)c.scale(-1,1);
 c.imageSmoothingEnabled=true;c.imageSmoothingQuality='high';
 c.drawImage(tile.image,sx+1,sy+1,sw-2,sh-2,-w/2,-h,w,h);c.restore()
}
function shape(c,pts,fill,edge,width){
 c.beginPath();for(const p of pts)c.lineTo(...p);
 if(fill){c.closePath();c.fillStyle=fill;c.fill()}
 if(edge){c.lineWidth=width;c.strokeStyle=edge;c.stroke()}
}
function halo(c,x,y,r,col){
 c.save();const g=c.createRadialGradient(x,y,0,x,y,r);
 g.addColorStop(0,col);g.addColorStop(1,'#04112300');c.fillStyle=g;c.fillRect(x-r,y-r,r*2,r*2);c.restore()
}
function battle(c,w,h,frame,flip,full,side=.5){
 const p=M.pose(frame),[,,,col]=M.palettes[p.id];
 const z=Math.min(w/1200,h/900)*(full?1.25:1.16);
 const t=p.clock;
 const foot=h*.828,dir=flip?-1:1;
 const X=w*side+dir*z*(52*Math.sin(t*1.8)+28*p.recoil);
 const px=j=>[X+dir*z*j[0],foot+z*j[1]];
 c.save();
 c.fillStyle='#050b1fc7';c.beginPath();c.ellipse(X,foot+2,z*(104-p.leap*.21),11*z,0,0,TAU);c.fill();
 halo(c,X,foot-254*z,340*z,col+'73');
 // Follow the actual moving wrist and weapon. Trails are clipped to one take.
 const old=[],pts=[];
 for(let f=frame;f>=Math.max(M.begin(p.slot),frame-11);f-=2){
  const q=M.pose(f);
  old.push(px(q.joints[16]));pts.unshift(px(q.joints[9]))
 }
 shape(c,[...old,...pts],col+'6a');shape(c,old,null,col,3*z);
 const A=px(p.joints[16]),B=px(p.joints[9]);
 if([9,12,15,16,17,22,23].includes(p.id)){
  for(let i=0;i<6;i++){
   const a=t*2.19+i*TAU/6,b=z*(191+71*p.roll);
   const x=X+b*Math.cos(a),y=foot-262*z+b*.74*Math.sin(a);
   c.save();c.translate(x,y);c.rotate(a+1.24);
   shape(c,[[-36*z,0],[0,-7*z],[31*z,0],[0,7*z]],col,'#f5faff',z);c.restore()
  }
 }
 M.figure(c,p,X,foot,z,flip);
 const release=clamp((p.t-.41)*3.5);
 if(release>0&&release<1){
  const projectile=['card','gun','rifle','bow','star','orb','wand','shard','chain'].includes(p.style);
  const x=A[0]+dir*(projectile?release*w*.68:0),y=A[1]-Math.sin(release*Math.PI)*z*37;
  if(projectile)shape(c,[[x-dir*z*128,y+9],[x,y],[x-dir*z*71,y-7]],col+'cd');
  halo(c,x,y,z*(48+71*Math.sin(release*Math.PI)),col+'df');
  for(let i=0;i<18;i++){
   const r=(36+i*7)*z*release,a=i*2.4+t;
   shape(c,[[x+Math.cos(a)*r,y+Math.sin(a)*r],[x+Math.cos(a)*r*1.52,y+Math.sin(a)*r*1.52]],null,i%3?col:'#fff9dd',3*z*(1-release))
  }
 }
 if(p.style==='chain'){
  for(let j=0;j<17;j++){
   const a=j/17;
   c.beginPath();c.ellipse(B[0]+dir*a*z*324,B[1]+Math.sin(t*6+5*a)*a*z*100,13*z,(j%2?9:4)*z,.35,0,TAU);c.strokeStyle='#ffdc94';c.lineWidth=3*z;c.stroke()
  }
 }
 c.restore();return p
}
function extended(c,w,h,f){
 const id=Math.max(0,Math.min(23,Math.floor(M.indexAt(f)/100))),ch=env[id];
 const sec=(f-M.chapter(id))/60,local=sec%12;
 F.behind(c,w,h,ch,local);
 const wide=w>h*1.2,right=Math.floor(sec/12)%2===0,sg=right?1:-1;
 const x=wide?(right?.245:.755):.5;
 const shade=c.createLinearGradient(0,0,0,h);
 shade.addColorStop(0,'#06152d33');shade.addColorStop(.65,'#12123066');shade.addColorStop(1,'#010615dc');
 c.fillStyle=shade;c.fillRect(0,0,w,h);
 const p=battle(c,w,h,f,!right,true,wide?x+sg*.39:.5);
 if(wide){
  const z=Math.min(h*.548,w*.347),b=h*.805;
  halo(c,w*x,b-z*.55,z*.75,'#070918ed');
  plate(c,id,Math.min(3,Math.floor(p.t*4)),x*w,b,z,!right);
  shape(c,[[x*w-z*.6,b],[x*w+z*.6,b]],null,M.palettes[id][3],2)
 }
 F.front(c,w,h,ch,local);
 c.save();c.textAlign='center';c.textBaseline='middle';
 c.fillStyle='#040a1eee';c.fillRect(0,h*.859,w,h*.141);
 c.font='bold '+Math.min(h*.048,w*.057)+'px '+window.WssLetter.face;c.fillStyle='#ffdd91';
 c.fillText(M.names[id]+'　·　'+M.moves[id]+'　'+String(p.j+1).padStart(2,'0')+' 式',w*.5,h*.907,w*.96);
 c.font=Math.max(12,Math.min(w*.034,h*.029))+'px '+window.WssLetter.face;c.fillStyle='#bceafa';
 c.fillText(M.steps[p.k]+'　'+M.forms[p.r]+'　　'+(f+1).toLocaleString()+' / 384,900',w*.5,h*.96);c.restore()
}
function short(c,w,h,ch,s,fx){
 if(ch>=8&&ch<=11){
  window.River94.draw(c,w,h,ch,s,fx,plate);
  return
 }
 if(F.insert(c,w,h,ch,s))return;
 F.behind(c,w,h,ch,s);
 const active=window.Blocking892.draw(c,w,h,ch,s,fx);
 if(active){if(active!=='close')F.front(c,w,h,ch,s);return}
 if(ch===0&&s<3.4||ch===23&&s>10){F.front(c,w,h,ch,s);fx.title(ch,s);return}
 const list=shotCast[ch],segments=starts[ch];let step=0;
 while(segments[step+1]<=s)step++;
 const id=ch===23?[0,6,0,1][step]:ch===3?[2,0,2,5][step]:ch===16?[12,1,12,13,14][step]:ch===19?[6,7,6,7,6,0][step]:ch===5?4:ch===6?5:list[step%list.length];
 const local=s-segments[step],length=(segments[step+1]||12)-segments[step];
 const phase=local/length;
 const wide=w>h*1.24;
 const duo=[3,4,5,6,7,12,13,18,19,23].includes(ch)&&list.length>1;
 const side=step%2?.68:.32;
 const moment=clamp(phase*1.22-.10);
 const z=Math.min(h*.609,w*(duo?.48:.88)),bottom=h*.821;
 const x=wide?side:.5,sec=ch*12+s;
 // Story footage never draws the joint inspector or an extra copy of the lead.
 {
  const l=duo?[...new Set(list)]:[id],actors=duo?[l[0],id===l[0]?l[1]:id]:[id];
  for(let i=0;i<actors.length;i++){
   const speaker=actors[i]===id;
   const cx=w*(duo?(i===0?.26:.74):x);
   const height=z*(speaker?1:.87);
   const facing=duo?!!i:x>.5;
   const ord=speaker?Math.min(3,Math.floor(moment*4)):Math.floor((.17*s+1.8*i)%2);
   halo(c,cx,bottom-height*.42,height*.87,'#050c24dc');
   plate(c,actors[i],ord,cx,bottom,height,facing)
  }
  const rail=c.createLinearGradient(0,bottom-2,0,h);
  rail.addColorStop(0,ch>=3&&ch<=6?'#1c5146':'#20273e');rail.addColorStop(.12,'#101627');rail.addColorStop(1,'#040615');
  c.fillStyle=rail;c.fillRect(0,bottom-1,w,h-bottom+1);
  c.fillStyle='#bd9850';c.fillRect(0,bottom-2,w,2);
  if(ch>=3&&ch<=6){
   for(let j=0;j<4;j++){
    const q=clamp((s%3)*1.05-j*.226);
    fx.card(['♠','♦','♣','♥'][j],w*(.1+.38*q+j*.062),bottom-h*.29*Math.sin(q*Math.PI),h*.071,(1-q)*4+j*.26,j%2===1)
   }
   fx.chip(w*(.22+.55*moment),bottom-h*.38*Math.sin(phase*Math.PI),h*.042,sec)
  }
 }
 if(ch===0||ch===6||ch===15||ch===23){
  const q=(s*.24+.26)%1;
  fx.crane(w*(1.18*q-.08),h*(.26+.115*Math.sin(sec*2.1)),Math.min(w,h)*(.04+.032*Math.sin(q*Math.PI)),sec)
 }
 if(ch===22&&s<3.67)fx.chip(w*(.23+.56*s/3.67),h*(.54-.32*Math.sin(s*.865)),h*.043,s);
 if(ch===19&&s>9.7&&s<10.2)fx.flare(w*.5,h*.54,w*.75,1-(s-9.7)*2);
 F.front(c,w,h,ch,s)
}
function gallery(id,close){
 const el=document.createElement('dialog');
 el.id='art93';el.setAttribute('aria-label','百式原画');
 el.innerHTML='<header><select aria-label="原画角色"></select><button type="button">返回</button></header><div><canvas width="640" height="640"></canvas><span role="status"></span></div><footer><button type="button">上一幅</button><output></output><button type="button">下一幅</button></footer>';
 document.body.append(el);
 const canvas=el.querySelector('canvas'),g=canvas.getContext('2d'),select=el.querySelector('select');
 const [back,prev,next]=el.querySelectorAll('button');
 const status=el.querySelector('span'),info=el.querySelector('output');
 M.names.forEach((name,j)=>select.add(new Option(name,j)));
 let index=id*4,request=0;
 async function view(n){
  index=(n+M.names.length*4)%(M.names.length*4);
  const who=Math.floor(index/4),no=index%4,token=++request;
  select.value=who;info.value=(no+1)+' / 4';
  status.textContent='展卷中…';g.clearRect(0,0,640,640);
  try{
   const src=new Image();src.src='ink/reel93/'+M.actors[who]+'.webp';
   await Promise.all([src.decode(),script('contours93.js')]);
   if(token!==request||!el.open)return;
   const [x,y,w,h]=window.FilmContours93[M.actors[who]][0][no];
   canvas.width=w;canvas.height=h;
   g.drawImage(src,x,y,w,h,0,0,w,h);
   status.textContent=''
  }catch{if(token===request)status.textContent='加载失败，点此重试'}
 }
 back.onclick=()=>el.close();prev.onclick=()=>view(index-1);next.onclick=canvas.onclick=()=>view(index+1);
 select.onchange=()=>view(+select.value*4);status.onclick=()=>view(index);
 el.onkeydown=e=>{
  if(e.target===select)return;
  if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();view(index+(e.key==='ArrowLeft'?-1:1))}
 };
 el.onclose=()=>{request++;el.remove();close()};el.showModal();view(index)
}
return {preload,load,clear,short,extended,env,plate,shotCast,gallery}
})();
