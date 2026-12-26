/* 裂星远征 · 轻量的战场合成、单位精灵与指挥视角 */
(function(S){
'use strict';
const {W,H,N,TAU,point,tile,clamp,ix,kb,nav,near,len,biomes,range,paths}=S;
const root='ink/frontier110/',rects={"citadel": [[24, 18, 385, 362], [466, 91, 320, 231], [860, 105, 375, 233], [25, 437, 395, 347], [464, 411, 329, 370], [828, 428, 397, 352], [33, 848, 351, 339], [423, 851, 384, 330], [844, 835, 395, 353]], "guns": [[65, 6, 287, 377], [470, 17, 315, 369], [904, 6, 285, 384], [66, 435, 287, 342], [481, 425, 293, 357], [885, 446, 323, 324], [75, 828, 269, 401], [474, 846, 305, 374], [895, 828, 298, 401]], "taskforce": [[96, 100, 235, 239], [446, 43, 361, 341], [901, 2, 292, 413], [52, 468, 320, 304], [488, 455, 278, 321], [871, 495, 349, 243], [73, 831, 279, 376], [441, 828, 371, 389], [912, 835, 273, 373]], "hostiles": [[128, 56, 181, 289], [493, 16, 268, 339], [934, 16, 222, 355], [22, 445, 389, 307], [543, 418, 177, 373], [890, 437, 311, 295], [68, 836, 283, 340], [477, 824, 287, 404], [830, 797, 411, 441]], "props": [[66, 16, 281, 336], [501, 63, 252, 272], [891, 12, 301, 356], [6, 379, 402, 371], [427, 373, 401, 375], [846, 382, 402, 363], [20, 776, 379, 440], [423, 774, 404, 427], [879, 756, 334, 457]], "geology": [[15, 70, 390, 303], [463, 30, 325, 358], [849, 67, 387, 292], [16, 448, 374, 347], [443, 431, 367, 369], [850, 462, 392, 334], [11, 855, 383, 371], [444, 860, 353, 357], [847, 867, 396, 339]], "species": [[38, 16, 360, 371], [442, 11, 371, 388], [838, 13, 416, 394], [4, 414, 423, 417], [476, 436, 303, 378], [868, 422, 352, 394], [45, 852, 332, 369], [452, 863, 351, 352], [850, 850, 391, 392]], "armory": [[21, 11, 373, 394], [430, 25, 398, 365], [888, 4, 335, 402], [4, 435, 401, 365], [444, 448, 366, 330], [849, 430, 402, 366], [10, 855, 395, 363], [421, 824, 394, 387], [848, 856, 397, 359]], "arsenal": [[20, 16, 392, 357], [443, 43, 373, 324], [862, 3, 359, 375], [37, 414, 324, 349], [415, 422, 424, 353], [867, 412, 352, 362], [19, 820, 389, 383], [458, 808, 323, 398], [842, 822, 403, 392]], "invaders": [[136, 27, 173, 355], [475, 9, 306, 382], [891, 38, 317, 338], [28, 418, 383, 358], [479, 429, 293, 346], [869, 415, 359, 366], [76, 793, 289, 436], [413, 796, 433, 444], [859, 875, 376, 298]], "fieldkit": [[25, 8, 393, 398], [510, 26, 235, 355], [845, 59, 386, 320], [33, 460, 383, 296], [453, 490, 347, 242], [846, 397, 385, 384], [19, 819, 395, 406], [440, 818, 366, 399], [824, 840, 418, 348]], "blasts": [[134, 143, 162, 160], [490, 82, 265, 263], [859, 46, 358, 329], [19, 433, 385, 374], [435, 429, 378, 367], [842, 431, 398, 368], [18, 853, 388, 372], [437, 862, 379, 359], [872, 873, 352, 329]], "infantry": [[107, 49, 235, 326], [488, 35, 274, 361], [919, 24, 233, 375], [49, 426, 344, 325], [520, 438, 220, 307], [863, 424, 360, 320], [12, 779, 431, 449], [442, 769, 373, 417], [813, 769, 435, 457]]},images={},sources={},shades={};
const alternate=['riftfloor','glacial','skyline','orchid'];
const cold='#77efff',mint='#6bfac5',gold='#ffce78',scarlet='#ff6843',white='#ecfaff';
const {sin,cos,PI}=Math,colors=[cold,gold,mint,'#b99bff'];
const motion=matchMedia('(prefers-reduced-motion: reduce)');
const reduce=()=>motion.matches||document.documentElement.classList.contains('w66-quiet');
const board=(w,h=w)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return c};
const seeded=(i)=>{const v=Math.sin(i*123.72+79.42)*34572.127;return v-Math.floor(v)};
function getsrc(name){return root+name+'.webp'}
function loadOne(k){
 if(sources[k])return sources[k];
 const pending=sources[k]=new Promise(resolve=>{
  const im=new Image();
  im.decoding='async';
  im.onload=async()=>{
   try{await im.decode()}catch{}
   if(sources[k]===pending)images[k]=im;
   resolve(im.naturalWidth>0)
  };
  im.onerror=()=>{if(sources[k]===pending)delete sources[k];resolve(false)};
  im.src=getsrc(k)
 });return pending
}
// 仅预备本关需要的材质。指挥部和插画页依赖 CSS 自己的缓存。
function load(m,scope='battle'){
 if(!m)return Promise.all([...Object.keys(rects),'powers','chapters','officers','adversaries','overture',...alternate,...biomes.map(b=>b[1])].map(loadOne));
 const keys=[m.alternate?alternate[m.bio]:biomes[m.bio][1],m.bio===2?'armory':'geology','props','citadel'];
 if(scope==='rival'||scope==='duel')keys.push('arsenal','fieldkit');
 if(scope==='battle'||scope==='duel'){
  keys.push('armory','guns','taskforce','fieldkit','infantry','blasts','powers');
  if(scope==='duel')keys.push('invaders');else keys.push('hostiles','species')
 }
 return Promise.all([...new Set(keys)].map(loadOne))
}
function release(){
 for(const key of Object.keys(sources)){delete sources[key];delete images[key]}
}
function crop(img,i){
 if(rects[img])return rects[img][i];
 const [w,h]=['officers','adversaries'].includes(img)?[3,1]:img==='chapters'?[2,2]:[3,3];
 const a=images[img],x=a.naturalWidth/w,y=a.naturalHeight/h;
 return [(i%w)*x,Math.floor(i/w)*y,x,y]
}
function sprite(c,img,i,x,y,d,a=0,off=0,sy=1){
 if(!images[img]){circle(c,x,y,d*.34,img==='hostiles'?'#d84922':'#1986a8',white,1);text(c,x,y,String(i+1),white,Math.max(9,d*.28));return}
 const q=crop(img,i),ratio=d/Math.max(q[2],q[3]),w=q[2]*ratio,h=q[3]*ratio;
 c.save();c.translate(x,y);if(sy!==1)c.scale(1,sy);if(a)c.rotate(a);
 c.drawImage(images[img],...q,-w*.5,-h*(.5+off),w,h);
 c.restore()
}
function icon(el){
 for(const a of el.querySelectorAll('canvas[data-art]')){
  const [img,i]=a.dataset.art.split('/');
  const paint=()=>{
   if(!a.isConnected||!images[img])return;
   const c=a.getContext('2d'),w=a.width,h=a.height;
   c.clearRect(0,0,w,h);
   sprite(c,img,+i,w/2,h/2,Math.min(w,h)*(a.hasAttribute('data-fill')?1:.93))
  };
  if(images[img])paint();else loadOne(img).then(paint)
 }
}
function circle(c,x,y,r,f,s,l=1,end=TAU,a=0){
 if(!(r>0))return;
 c.beginPath();c.arc(x,y,r,a,end+a);
 if(f){c.fillStyle=f;c.fill()}
 if(s){c.strokeStyle=s;c.lineWidth=l;c.stroke()}
}
function glow(c,x,y,r,col,power=1){
 if(r<.5||power<=.005)return;
 if(!shades[col]){
  const a=shades[col]=board(128),b=a.getContext('2d'),gr=b.createRadialGradient(64,64,0,64,64,64);
  gr.addColorStop(0,col+'ff');gr.addColorStop(.19,col+'a1');gr.addColorStop(.56,col+'35');gr.addColorStop(1,col+'00');
  b.fillStyle=gr;b.fillRect(0,0,128,128)
 }
 const before=c.globalAlpha;c.globalAlpha=before*clamp(power,0,1);
 c.drawImage(shades[col],x-r,y-r,2*r,2*r);c.globalAlpha=before
}
function line(c,a,b,col,size=1){c.beginPath();c.moveTo(a.x,a.y);c.lineTo(b.x,b.y);c.strokeStyle=col;c.lineWidth=size;c.stroke()}
function text(c,x,y,v,color,size,align='center'){
 c.font='700 '+size+'px '+window.WssLetter.face;c.textBaseline='middle';c.textAlign=align;c.lineWidth=3;c.strokeStyle='#08101ae0';c.strokeText(v,x,y);c.fillStyle=color;c.fillText(v,x,y)
}
function shadow(c,x,y,r,k=.65){
 c.save();c.translate(x+2,y+3);c.scale(1,k);glow(c,0,0,r,'#010409',1);glow(c,2,2,r,'#04050a',.93);c.restore()
}
function bracket(c,x,y,r,col,w=1.8){
 c.strokeStyle=col;c.lineWidth=w;
 for(let i=0;i<4;i++){
  const a=i%2?1:-1,b=i>1?1:-1;
  c.beginPath();c.moveTo(x+r*a,y+r*b*.55);c.lineTo(x+r*a,y+r*b);c.lineTo(x+r*a*.55,y+r*b);c.stroke()
 }
}
function cover(c,im,w,h){
 if(!im){c.fillStyle='#142635';c.fillRect(-w/2,-h/2,w,h);return}
 const s=Math.max(w/im.width,h/im.height);c.drawImage(im,-s*im.width/2,-s*im.height/2,s*im.width,s*im.height)
}
function terrain(c,m,pos,s,tall,w,h){
 const b=biomes[m.bio];
 c.save();c.translate(w/2,h/2);if(tall)c.rotate(PI/2);
 cover(c,m.alternate&&images[alternate[m.bio]]||images[b[1]],tall?h:w,tall?w:h);c.restore();
 const grd=c.createRadialGradient(w*.52,h*.5,Math.min(w,h)*.18,w*.5,h*.5,Math.max(w,h)*.6);
 grd.addColorStop(0,'#03132710');grd.addColorStop(.58,'#05122023');grd.addColorStop(1,'#010813ab');
 c.fillStyle=grd;c.fillRect(0,0,w,h);
 const sorted=m.rocks.map(i=>[pos(point(i)),i]).sort((a,b)=>a[0].y-b[0].y);
 for(const [p,i] of sorted){
  const d=s*(1.02+seeded(i)*.38);
  const v=(Math.floor(i/W)*5+(i%W)*3+Math.floor(seeded(11+i)*2))%4;
  const bio=m.bio,k=v===3?[3,4,6,5][bio]:[0,3,3,6][bio]+v;
  const atlas=v===3?'props':bio===2?'armory':'geology';
  shadow(c,p.x,p.y,d*.74,.86);
  c.save();c.translate(p.x+s*(seeded(i+53)-.5)*.13,p.y);
  if(seeded(i*5)<.5)c.scale(-1,1);
  if(seeded(i*8)>.4)sprite(c,atlas,k,-.37*s,.26*s,.49*s,.09,0,.7);
  sprite(c,atlas,k,0,-d*.05,d,bio===2?0:seeded(i+400)*.38-.19,0,.89);c.restore()
 }
 for(const i of m.ore){
  if(m.gold?.includes(i))continue;
  const p=pos(point(i));
  glow(c,p.x,p.y,s*1.05,'#18beff',.4);shadow(c,p.x,p.y,s*.66);
  sprite(c,'props',0,p.x,p.y-s*.08,s*1.12);
  for(let j=0;j<3;j++)sprite(c,'props',0,p.x+s*(j*.31-.27),p.y+s*(.19+.14*seeded(i+j)),s*(.31+seeded(i+j)*.17),j*.25-.25)
 }
}
function preview(c,m,vs=false,roads=false){
 const w=c.canvas.width,h=c.canvas.height,d=Math.min(w/24.6,h/13.6),pos=o=>({x:w/2+(o.x-11)*d,y:h/2+(o.y-6)*d*.93});
 terrain(c,m,pos,d,false,w,h);
 c.fillStyle='#02101c21';c.fillRect(0,0,w,h);
 if(roads){
  c.save();c.strokeStyle='#fed393ca';c.lineWidth=2;c.setLineDash([7,4]);
  for(const route of paths({map:m,buildings:[]})){
   c.beginPath();route.forEach((v,j)=>{const p=pos(v);if(j)c.lineTo(p.x,p.y);else c.moveTo(p.x,p.y)});c.stroke()
  }
  c.restore()
 }
 for(const i of m.doors){
  const p=pos(point(i));
  if(vs){glow(c,p.x,p.y,d*1.56,scarlet,.57);sprite(c,'arsenal',0,p.x,p.y,d*2.34);continue}
  glow(c,p.x,p.y,d*1.5,'#ff5225',.9);circle(c,p.x,p.y,d*.53,'#661b14',scarlet,2);
  line(c,{x:p.x-d*.2,y:p.y},{x:p.x+d*.2,y:p.y},'#ffcc98',3)
 }
 const hq=pos(point(m.core));glow(c,hq.x,hq.y,d*1.6,cold);sprite(c,'citadel',0,hq.x,hq.y,d*2.25);
 if(vs)for(const i of m.ore.slice(-2)){const p=pos(point(i));sprite(c,'fieldkit',7,p.x,p.y,d*1.3)}
 for(const t of m.spots){const p=pos(point(t));if(vs)sprite(c,'fieldkit',6,p.x,p.y,d*1.37);bracket(c,p.x,p.y,d*.53,gold,2.5)}
}
function make(canvas,mini,audio,preferences){
 const c=canvas.getContext('2d',{alpha:false,desynchronized:false}),mc=mini?.getContext('2d');
 const cam={x:0,y:0,z:1,angle:0};
 let w=0,h=0,s=1,sy=1,dpr=1,tall=false,base=null,scale=1,baseH=1,baseW=1,frameMap=null,shown=nil(),prev=0;
 let effects=[],scars=[],sparks=[],shake=0,pc=0,stamp=0,projection=null,reduced=reduce();
 const orient=new Map();
 function nil(){return {ids:[],cell:-1}}
 function refresh(){
  const r=canvas.getBoundingClientRect();if(!r.width||!r.height)return;
  const ratio=Math.min(2.25,devicePixelRatio||1,Math.sqrt(3350000/(r.width*r.height)));
  if(w===r.width&&h===r.height&&dpr===ratio)return;
  w=r.width;h=r.height;dpr=ratio;
  canvas.width=Math.round(w*dpr);canvas.height=Math.round(h*dpr);
  tall=h>w*.94;cam.angle=tall?PI/2:0;
  scale=tall?Math.min(h/24.4,w/12.75):Math.min(w/24.45,h/12.35);
  baseW=Math.max(w,(tall?13.4:24.75)*scale);baseH=Math.max(h,(tall?24.75:13.4)*scale);
  base=null;cam.x=cam.y=0;sync()
 }
 function sync(){
  s=scale*cam.z;sy=s*(tall?.89:.88);
  cam.x=clamp(cam.x,-Math.max(0,(cam.z*baseW-w)/2),Math.max(0,(cam.z*baseW-w)/2));
  cam.y=clamp(cam.y,-Math.max(0,(cam.z*baseH-h)/2),Math.max(0,(cam.z*baseH-h)/2))
 }
 function pos(o){
  return tall?{x:w/2+cam.x-(o.y-6)*sy,y:h/2+cam.y+(o.x-11)*s}:{x:w/2+cam.x+(o.x-11)*s,y:h/2+cam.y+(o.y-6)*sy}
 }
 function world(x,y){
  const a=x-w/2-cam.x,b=y-h/2-cam.y;
  return tall?{x:b/s+11,y:6-a/sy}:{x:a/s+11,y:b/sy+6}
 }
 function hit(x,y){
  const p=world(x,y),a=Math.round(p.x),b=Math.round(p.y);
  return {...p,i:S.inside(a,b)?ix(a,b):-1}
 }
 function zoom(z,x=w/2,y=h/2){
  const prev=cam.z;cam.z=clamp(z,1,3.2);
  const d=cam.z/prev;
  cam.x=(cam.x-x+w/2)*d+x-w/2;cam.y=(cam.y-y+h/2)*d+y-h/2;
  if(cam.z===1)cam.x=cam.y=0;sync()
 }
 function pan(dx,dy){cam.x+=dx;cam.y+=dy;sync()}
 function center(p){const screen=pos(p);pan(w/2-screen.x,h/2-screen.y)}
 function reset(){
  base=null;frameMap=null;orient.clear();effects=[];scars=[];sparks=[];shake=0;prev=0;projection=null;refresh();zoom(1)
 }
 function layer(m){
  if(base&&frameMap===m)return;
  const ratio=Math.min(Math.max(dpr,1.45),Math.sqrt(4500000/(baseW*baseH)));
  base=board(Math.ceil(baseW*ratio),Math.ceil(baseH*ratio));frameMap=m;
  const b=base.getContext('2d');b.scale(ratio,ratio);
  const from=o=>tall?{x:baseW/2-(o.y-6)*scale*.89,y:baseH/2+(o.x-11)*scale}:{x:baseW/2+(o.x-11)*scale,y:baseH/2+(o.y-6)*scale*.88};
  terrain(b,shown.duel?{...m,gold:shown.duel.gold}:m,from,scale,tall,baseW,baseH)
 }
 function fx(kind,a,b,col='#ffb43b',r=1){
  if(!a||kind==='report'||shown?.duel&&a.red&&a.hidden&&kind!=='enemy')return;
  const time={blast:.55,shot:.135,laser:.19,orbital:.5,flame:.26,rail:.36,income:.85,note:1.6,arc:.21,pulse:.54,heal:.3,enemy:.18,build:.54,order:.55,entry:.36,muzzle:.16,mine:.25,acid:.32}[kind]||.45;
  if(effects.length>=210)effects.shift();
  effects.push({kind,x:a.x,y:a.y,X:b?.x??a.x,Y:b?.y??a.y,col,r,life:time,ttl:time,seed:pc++});
  if(kind==='blast'){
   const amount=reduced?3:Math.ceil(12*r);
   if(r>.83)shake=Math.max(shake,Math.min(5.2,r*2.8));
   if(scars.length>=36)scars.shift();scars.push({x:a.x,y:a.y,r:Math.min(1.34,r*.71),seed:pc++,life:13});
   for(let i=0;i<amount&&sparks.length<275;i++){
    const angle=Math.random()*TAU,mag=(1+Math.random()*3.3)*r;
    sparks.push({x:a.x,y:a.y,vx:mag*cos(angle),vy:mag*sin(angle),life:.25+Math.random()*.4,col})
   }
  }
  audio.cue(kind,r,a.x/11-1)
 }
 function animate(dt){
  for(const e of effects)e.life-=dt;
  for(const e of scars)e.life-=dt;
  for(const e of sparks){e.life-=dt;e.x+=dt*e.vx;e.y+=dt*e.vy;e.vy+=dt*3.5;e.vx*=1-dt*2}
  if(effects.length)effects=effects.filter(e=>e.life>0);
  if(scars.length)scars=scars.filter(e=>e.life>0);
  if(sparks.length)sparks=sparks.filter(e=>e.life>0);
  shake*=Math.max(0,1-dt*9)
 }
 function ellipse(p,r,fill,border,width=1){
  c.beginPath();c.ellipse(p.x,p.y,(tall?sy:s)*r,(tall?s:sy)*r,0,0,TAU);if(fill){c.fillStyle=fill;c.fill()}if(border){c.strokeStyle=border;c.lineWidth=width;c.stroke()}
 }
 function shade(g,t){
  for(const o of g.weather){
   const p=pos(o),a=g.map.bio===1?'#80ccff':'#6cf6af';
   glow(c,p.x,p.y,s*o.r*1.43,a,.17);
   c.setLineDash([2,5]);ellipse(p,o.r,a+'13',a+'6b');c.setLineDash([]);
   for(let j=0;j<12;j++)glow(c,p.x+Math.cos(t*.13+j)*o.r*s*seeded(j),p.y+Math.sin(j*2+t*.15)*o.r*sy*.77,s*.12,a,.47)
  }
  for(const h of scars){
   const p=pos(h);
   glow(c,p.x,p.y,h.r*s,'#0a0605',.78*Math.min(1,h.life*.23));
   if(h.life>8)for(let i=0;i<5;i++){
    const a=seeded(i+h.seed)*TAU;
    glow(c,p.x+cos(a)*s*h.r*.4,p.y+sin(a)*s*h.r*.33,s*.1,'#ff822d',.64*Math.min(1,(h.life-8)*.3))
   }
  }
 }
 function portal(p,t,seed){
  const r=s*.71;
  sprite(c,'armory',7,p.x,p.y,2.67*r,t*.08);
  c.save();c.translate(p.x,p.y);c.scale(1,.86);
  glow(c,0,0,r*2.2,'#ff300b',.55);
  circle(c,0,0,r*.84,'#280e1a','#ff6345',1.6);
  circle(c,0,0,r*.53,'#070519','#e32a13',1.4);
  c.globalCompositeOperation='lighter';
  for(let j=0;j<9;j++){
   const angle=t*(j%2?1.25:-1.42)+j*PI*.44+seed;
   const d=r*(.22+.1*j);circle(c,0,0,d,null,j%2?'#ff6018ad':'#f9371ac1',j%3?1.4:2.2,1.47,angle);
   glow(c,d*cos(angle),d*sin(angle),r*.22,'#ff8f3a',.9)
  }
  c.restore()
 }

 function grid(g,ui,t){
  const drag=ui.build||ui.move,wall=ui.move?ui.move.k:ui.build,edit=ui.editor,selected=ui.b;
  const gridOn=!!drag||ui.grid||edit;
  if(gridOn){
   const bw=tall?sy:s,bh=tall?s:sy;
   c.lineWidth=1;
   for(let i=0;i<N;i++){
    const o=point(i),p=pos(o);
    if(p.x<-s||p.x>w+s||p.y<-s||p.y>h+s)continue;
    const free=drag&&!(g.duel&&(S.covered(g,o)||g.phase==='plan'&&o.x<13||g.spots.some(e=>tile(e)===i)))&&(wall==='wall'||S.powered(g,o))&&!g.map.rocks.includes(i)&&!S.busy(g,i)&&!g.map.spots.includes(i)&&!g.map.doors.includes(i)&&((wall==='mine')===g.map.ore.includes(i));
    c.fillStyle=free?'#1affd316':drag?'#020b183b':'#00000000';
    c.strokeStyle=free?'#64eaf550':edit?'#adf4ff48':'#aed3ff1b';
    c.beginPath();c.rect(p.x-bw*.49,p.y-bh*.49,bw*.98,bh*.98);if(drag)c.fill();c.stroke()
   }
  }
  if(!edit&&(drag||ui.showRange||selected?.k==='power'||selected?.k==='hq'||selected?.k==='post')){
   for(const a of g.buildings){
    const p=pos(a);
    if(a.on&&['hq','post','power'].includes(a.k)){
     ellipse(p,S.linkRadius(g,a),'#3aeccc08','#72ffdd78');
     if(a.feed){const b=S.byId(g.buildings,a.feed);if(b){c.setLineDash([6,5]);c.lineDashOffset=-t*16;line(c,pos(b),p,'#77ffd2bb',2);c.setLineDash([])}}
    }else if(a.feed&&ui.circuit){
     const b=S.byId(g.buildings,a.feed);if(b)line(c,pos(b),p,'#71eeffa0',1)
    }
   }
  }
  if(!edit&&!g.duel&&(g.phase==='plan'||ui.grid||drag||ui.routes)){
   const i=drag&&ui.cell>=0&&wall!=='mine'&&!ui.invalid?ui.cell:-1;
   if(!projection||projection.mesh!==nav(g)||projection.i!==i){
    projection={mesh:nav(g),i,roads:paths(g,i)}
   }
   for(const [j,list] of projection.roads.entries()){
    if(list.length<2)continue;
    const pts=list.map(pos);
    c.beginPath();c.moveTo(pts[0].x,pts[0].y);
    for(let k=1;k<pts.length;k++){
     const a=pts[k-1],b=pts[k];
     c.lineTo((a.x+b.x)*.5,(a.y+b.y)*.5);
     if(k<pts.length-1)c.quadraticCurveTo(b.x,b.y,b.x*.5+pts[k+1].x*.5,b.y*.5+pts[k+1].y*.5);
     else c.lineTo(b.x,b.y)
    }
    c.strokeStyle='#070d1970';c.lineWidth=s*.17;c.stroke();
    c.strokeStyle=i>=0?'#feca6e':j%2?'#ff9e64ab':'#ff855eab';
    c.lineWidth=1.25;c.setLineDash([4,5]);c.lineDashOffset=-t*15;c.stroke();c.setLineDash([]);
    for(let u=(t*.86+j*.53)%3;u<pts.length-1;u+=3){
     const k=Math.floor(u),a=pts[k],b=pts[k+1],f=u-k;
     if(f<.14||f>.86)continue;
     c.save();c.translate(a.x*(1-f)+b.x*f,a.y*(1-f)+b.y*f);c.rotate(Math.atan2(b.y-a.y,b.x-a.x));
     c.beginPath();c.moveTo(-s*.08,-s*.09);c.lineTo(s*.04,0);c.lineTo(-s*.08,s*.09);
     c.strokeStyle=gold;c.lineWidth=1.9;c.stroke();c.restore()
    }
   }
  }
  if(ui.showRange||selected){
   for(const b of g.buildings){
    if((ui.showRange&&kb[b.k].gun||selected?.uid===b.uid)&&kb[b.k].r){
     const p=pos(b),on=selected?.uid===b.uid;
     ellipse(p,range(g,b),on?'#54edff16':'#6ad7fb08',on?cold:'#50faff66',on?1.4:1)
    }
   }
  }
 }
 function targets(g,t,ui){
  if(!g.duel)for(const i of g.map.doors)portal(pos(point(i)),t,i);
  if(!g.duel&&(g.phase==='plan'||ui.editor)){
   for(let j=0;j<g.map.doors.length;j++){
    const p=pos(point(g.map.doors[j]));
    text(c,p.x,p.y,String.fromCharCode(65+j),'#ffdcc2',clamp(s*.31,10,17))
   }
  }
  if(ui.editor){
   const a=pos(point(g.map.core));sprite(c,'citadel',0,a.x,a.y,2*s);return
  }
  for(const mine of g.bombs){
   const p=pos(mine);sprite(c,'fieldkit',3,p.x,p.y,s*.53);
   glow(c,p.x,p.y,.32*s,mine.armed>g.time?gold:cold,.55+.25*sin(3*t))
  }
  if(!g.duel)for(const a of g.nodes){
   const p=pos(a),col=a.owned?mint:gold;
   ellipse(p,1.62,col+'10',col+'a3');
   glow(c,p.x,p.y,s*1.25,col,.39);
   sprite(c,'props',8,p.x,p.y-s*.25,1.58*s);
   circle(c,p.x,p.y,.84*s,null,col,3,TAU*a.progress,-PI/2);
   text(c,p.x,p.y+.72*s,a.owned?'已占领':a.progress?Math.round(a.progress*100)+'%':'占领',col,clamp(s*.24,10,15))
  }
  for(const a of g.fields){
   const p=pos(a),col=a.type===2?'#9df5ce':a.type===5?'#db9bff':'#79caff';
   ellipse(p,a.r,col+'18',col,1.5);
   c.save();c.translate(p.x,p.y);c.scale(1,.88);
   if(a.type===2){c.rotate(t*2);line(c,{x:0,y:0},{x:s*a.r,y:0},col,1.5)}
   if(a.type===1){
    const gr=c.createRadialGradient(0,0,0,0,0,s*a.r);
    gr.addColorStop(.4,'#5dcfff00');gr.addColorStop(.88,'#6bdcff26');gr.addColorStop(1,'#449dff95');
    circle(c,0,0,a.r*s,gr);
   }
   if(a.type===5){
    glow(c,0,0,s*a.r,'#ae55ff',.82);
    for(let j=0;j<9;j++)circle(c,0,0,(.45+j*.29)*s,null,'#d59effa9',2,2.2,j*2-t*3);
    circle(c,0,0,.51*s,'#110629','#fbccff',2)
   }
   c.restore()
  }
  for(const a of g.hazards){
   const p=pos(a),r=a.r,f=1-a.wait/a.span,col=a.type==='orbit'?cold:a.type==='raid121'?'#df82ff':'#ff654b';
   ellipse(p,r,col+'27',col,1.4);ellipse(p,(1-f)*r,null,col+'ce',1.2);
   if(a.type==='siege121'){
    const leader=g.foes.find(e=>e.uid===a.source);
    if(leader){
     c.save();c.setLineDash([5,5]);c.lineDashOffset=-t*24;line(c,pos(leader),p,'#ffb059',2);c.restore()
    }
   }
   if(a.type==='orbit'||a.type==='raid121')bracket(c,p.x,p.y,r*s*.78,col);
   else text(c,p.x,p.y,'!',gold,clamp(s*.46,13,24))
  }
 }
 function health(p,u,enemy,above,force=false){
  if(!force&&u.hp>=u.max)return;
  const width=clamp(s*(u.kind===8||u.k==='hq'?1.6:.77),14,100),x=p.x-width/2,y=p.y-above;
  c.fillStyle='#000b13e6';c.fillRect(x-1,y-1,width+2,5.4);
  c.fillStyle=u.hp/u.max<.28?'#ff5146':enemy?'#ff815a':u.k==='rover'||u.k==='post'?gold:mint;
  c.fillRect(x,y,width*clamp(u.hp/u.max,0,1),3.4)
 }
 function angle(uid,to,dt){
  const a=orient.get(uid)??to,delta=Math.atan2(sin(to-a),cos(to-a));
  const v=a+clamp(delta,-dt*13.5,dt*13.5);orient.set(uid,v);return v
 }
 function building(b,p,t,dt,focus=false,preview=false){
  const a=kb[b.k],x=p.x,y=p.y,q=b.k==='hq'?2.28:b.k==='wall'?1.14:b.k==='post'?1.76:a.gun?1.13:1.47,d=q*s;
  shadow(c,x,y+d*.11,d*.88,.64);
  if(focus){ellipse(p,q*.61,'#6ae9ff24',cold,2.2);bracket(c,x,y,d*.55,cold,1.7)}
  if(!b.on)c.globalAlpha*=.58;
  if(a.gun){
   const recoil=clamp(1-(shown.time-(b.shot??-1))/.22,0,1);
   const dir=preview?b.dir+cam.angle:angle(b.uid,b.dir+cam.angle,dt);
   glow(c,x,y,d*.9,b.on?'#4dcfee':'#ee6650',.27);
   sprite(c,'citadel',1,x,y+d*.06,d*.95);
   if(b.lv>1){
    c.save();c.translate(x,y);c.scale(1,.81);
    for(let i=0;i<4;i++)circle(c,0,0,d*.49,null,b.lv===2?cold:gold,2.4,1.14,t*.41+i*PI/2);
    c.restore()
   }
   sprite(c,a.img,a.i,x-sin(dir)*recoil*s*.06,y-.13*d+cos(dir)*recoil*s*.06,d*(.97+.065*(b.lv-1)),a.i===4||a.i===5?0:dir,a.i===5||a.i===4?0:.12,.89);
   if(recoil>0)glow(c,x+sin(dir)*d*.48,y-.13*d-cos(dir)*d*.48,d*.44,a.cold?cold:gold,recoil*.85)
  }else{
   if(b.k==='wall'&&b.open)c.globalAlpha*=.45;
   const y0=y-(b.k==='wall'?.04:.13)*d,elite=b.lv===3?{mine:0,power:1,port:2}[b.k]:null;
   if(elite!=null)sprite(c,'armory',elite,x,y0,d*1.16);
   else sprite(c,a.img,a.i,x,y0,d);
   const col=b.k==='mine'?gold:b.k==='med'?mint:b.k==='lab'?'#bf73ff':cold;
   if(b.on&&b.k!=='wall'){
    glow(c,x,y0-.02*d,.32*d,col,.24+.09*sin(3*t+b.uid));
    if(b.k==='power'||b.k==='hq'||b.k==='post'){
     c.save();c.translate(x,y+.2*d);c.scale(1,.47);
     circle(c,0,0,d*.52,null,cold+'b5',1.6,1.51,t*.6);
     circle(c,0,0,d*.52,null,cold+'b5',1.6,1.51,t*.6+PI);c.restore()
    }
   }
   if(b.jobs?.length){
    const job=b.jobs[0],v=1-job.remain/job.time;
    c.fillStyle='#030d18';c.fillRect(x-s*.5,y+.48*s,s,4);
    c.fillStyle=gold;c.fillRect(x-s*.5,y+.48*s,s*v,3)
   }
  }
  if(preview)return;
  if(b.lv>1){
   for(let n=0;n<b.lv;n++){
    const ox=x+(n-b.lv*.5+.5)*s*.13;
    circle(c,ox,y+s*.39,s*.054,b.lv===3?gold:cold,'#161e2c',1)
   }
  }
  if(!b.on)text(c,x,y,'断电','#ffbc5c',12);
  if(b.k==='wall'&&b.open)text(c,x,y,'开',mint,11);
  if(b.k==='post')text(c,x,y+s*.61,'前哨',gold,12);
  health(p,b,false,d*.64,focus||b.k==='hq'||b.k==='post')
 }

 function mobile(u,p,t,dt,focus){
  const m=kb[u.k],air=m.air,k=u.k,d=s*({jet:1,gunship:1.27,carrier:1.98,healer:.94,shield:1.02,ram:u.fixed?1.65:1.19,rifle:.68,phalanx:.88,marks:.75,engineer:.78,hound:.68,titan:1.65,hawk:1.57,oracle:1.56,mech:1.28,rover:1.32,drone:.78}[k]||1.04);
  const theta=angle(u.uid,u.dir+cam.angle,dt);
  if(m.hero){glow(c,p.x,p.y,d*1.04,'#ffbb47',.45);ellipse(p,.72,null,gold,1.7)}
  if(u.fixed&&focus)ellipse(p,7.2,'#ffb4380a','#ffc26bbb',1.5);
  if(u.frenzy>shown.time){ellipse(p,k==='phalanx'?2.8:.55,'#63e7ff10','#78eefff0',2)}
  const moving=(shown.time-(u.moving??-10))<.1;
  const x=p.x,y=p.y-(air?.29*s+.041*s*sin(t*4+u.uid):k==='mech'?.17*s:0);
  shadow(c,x+(air?d*.23:.04*d),p.y+d*.18,d*.78,air?.57:.71);
  if(focus)ellipse(p,.52,'#22e3ff22',mint,2);
  if(air){
   const dx=-sin(theta),dy=cos(theta);
   c.save();c.globalCompositeOperation='lighter';
   glow(c,x+dx*d*.38,y+dy*d*.38,d*(moving?.46:.28),k==='healer'?mint:cold,.76);
   if(moving)line(c,{x:x+dx*.35*d,y:y+dy*.35*d},{x:x+dx*d*.68,y:y+dy*d*.68},cold+'88',s*.04);
   c.restore()
  }
  if(k==='mech'){
   c.save();c.translate(x,y);if(sin(theta)<0)c.scale(-1,1);
   const phase=moving?sin(t*14.7+u.uid):sin(t*2)*.19;
   sprite(c,m.img,m.i,0,-d*.024*phase,d,.024*phase);
   if((u.shot??-1)+.18>shown.time)glow(c,.34*d,.16*d,d*.36,'#ffab4b',.77);
   c.restore()
  }else sprite(c,m.img,u.fixed?0:m.i,x,y,d,theta);
  if(m.hero)text(c,x,y+d*.63,'Lv.'+u.lv,gold,clamp(s*.25,10,14));
  if(k==='drone'&&u.cargo){glow(c,x,y,d*.37,cold,.87);sprite(c,'props',0,x,y,d*.33)}
  if(k==='shield'){ellipse(p,1.08,'#3bcdff0e','#6de4ff8a');if(focus)ellipse(p,m.r,null,cold+'89')}
  if(k==='rover')text(c,x,y+d*.65,'运输车',gold,clamp(s*.26,10,14));
  if(focus){bracket(c,x,y,d*.55,mint,1.45);if(u.duration>0)text(c,x,y+d*.58,Math.ceil(u.duration)+'s',white,11)}
  health({x,y},u,false,d*.61,focus||k==='rover')
 }
 function creep(e,p,t,dt,focus){
  if(e.red){obsidian(shown,e,p,t,dt,focus);return}
  const k=e.kind,fly=e.air,d=s*[.85,1.22,1.09,1.22,1.23,.99,1.36,1.41,2.63,2.15][k]*(e.elite?1.22:e.child?.68:1);
  const theta=angle(e.uid,(e.dir??0)+cam.angle,dt),v=e.offset||0;
  const x=p.x+v*s*cos(theta),y=p.y+v*s*sin(theta)-(fly?s*(.32+.06*sin(t*6+e.uid)):k===9?.25*s:0);
  if(focus)bracket(c,x,y,d*.58,scarlet);
  if(e.hidden)c.globalAlpha=.24;
  shadow(c,x,p.y+d*.18,d*.82,.8);
  if(e.elite||k>=8)glow(c,x,y,d*.87,'#ff4527',.53);
  if(e.slow>0)ellipse(p,.43,'#3589ff52',cold);
  if(e.marked)bracket(c,x,y,d*.55,gold);
  if(k===9){
   sprite(c,'species',3+(shown.spots.indexOf(e)%3),x,y,d);glow(c,x,y,d*(.38+.05*sin(t*4)),'#ff2741',.55)
  }else{
   if((e.last??-5)+.13>shown.time)glow(c,x,y,d*.64,'#ffb965',.88);
   const pace=t*(k===8?5:11)+e.uid;
   const boss=k===8&&shown.map.bio>0,wing=k===3&&shown.map.bio>0;
   sprite(c,boss||wing?'species':'hostiles',boss?shown.map.bio-1:wing?shown.map.bio+5:k,x,y,d,theta+sin(pace)*.056,0,.96);
   if(e.dot>0)for(let j=0;j<4;j++){
    const f=(t*1.8+j*.25)%1;
    glow(c,x+d*.24*cos(j*2.31),y-d*f*.59,d*.28,'#ff7f10',1-f)
   }
  }
  c.globalAlpha=1;
  health({x,y},e,true,d*.55,e.elite||focus||k>=8);
   if(e.gunner121&&(!e.fired121||shown.hazards.some(a=>a.source===e.uid&&a.type==='siege121'))){
    bracket(c,x,y,d*.63,gold,2);text(c,x,y-d*.78,'标兵',gold,clamp(s*.44,12,17))
   }
 }
 function fxPass(g){
  c.save();c.globalCompositeOperation='lighter';c.lineCap='round';
  for(const m of g.missiles){
   const v=1-m.wait/m.span,r=m.type==='mortar'?1.32:.8;
   const a=pos(m),b=pos({x:m.X,y:m.Y});
   const p={x:a.x+v*(b.x-a.x),y:a.y+v*(b.y-a.y)-sin(v*PI)*s*r};
   const col=m.type==='sun'?gold:m.type==='sky'?cold:'#ff8635';
   for(let j=1;j<=5;j++){
    const k=v-j*.028;if(k<0)break;
    glow(c,a.x+k*(b.x-a.x),a.y+k*(b.y-a.y)-sin(k*PI)*s*r,s*.14,col,.6-j*.09)
   }
   glow(c,p.x,p.y,s*.28,col,.95);circle(c,p.x,p.y,s*.067,white)
  }
  for(const e of effects){
   const a=pos(e),b=pos({x:e.X,y:e.Y}),f=e.life/e.ttl,u=1-f,r=e.r*s,col=e.col,k=e.kind;
   if(k==='note'||k==='income')continue;
   c.globalAlpha=Math.min(1,f*1.8);
   if(k==='blast'){
    glow(c,a.x,a.y,r*(1.35+u),col,f*.64);
    circle(c,a.x,a.y,(.23+u*.82)*r,null,col+'7b',s*.025*f+1);
    for(let j=0;j<7;j++){
     const dir=seeded(j+e.seed)*TAU;
     const distance=Math.sqrt(u)*r*(.31+.43*seeded(j+43));
     const x=a.x+cos(dir)*distance,y=a.y+sin(dir)*distance-s*u*.26;
     glow(c,x,y,r*(.2+f*.37),j%2?col:'#ff6018',.55+f*.41)
    }
    if(images.blasts&&!reduced){
     c.globalCompositeOperation='source-over';
     sprite(c,'blasts',Math.min(8,Math.floor(9*u)),a.x,a.y-.2*s*u,(1.15+u)*r,e.seed%3);
     c.globalCompositeOperation='lighter'
    }
    glow(c,a.x,a.y,r*f,'#ffefbd',.74);
   }else if(k==='orbital'){
    const src={x:a.x+s*.62,y:-10};
    for(const [mul,color] of [[.88,col+'32'],[.5,col+'76'],[.22,white]])line(c,src,a,color,mul*s*f);
    glow(c,a.x,a.y,s*2,col,.95)
   }else if(['order','pulse','build','entry'].includes(k)){
    ellipse(a,(k==='order'?1-u*.72:.15+.85*u)*e.r,col+'1c',col,1.5);
    if(k==='build'){line(c,{x:a.x-s*.56,y:a.y-s*u},{x:a.x+s*.56,y:a.y-s*u},cold,2);glow(c,a.x,a.y-s*u,s,cold,f*.6)}
   }else if(k==='arc'){
    let prev=a;
    for(let j=1;j<=8;j++){
     const p=j===8?b:{x:a.x+(b.x-a.x)*j/8+s*.3*(seeded(j+e.seed+Math.floor(f*12))-.5),y:a.y+(b.y-a.y)*j/8+s*.32*(seeded(61+j+Math.floor(f*12))-.5)};
     line(c,prev,p,'#309eff90',Math.max(2,s*.11*f));line(c,prev,p,white,1.35);prev=p
    }
    glow(c,b.x,b.y,s*.4,col,f)
   }else if(k==='flame'){
    for(let j=0;j<13;j++){
     const v=(u+j/13)%1,x=a.x+(b.x-a.x)*v+s*(seeded(j+e.seed)-.5)*v,y=a.y+(b.y-a.y)*v+s*(seeded(j+28)-.5)*v;
     glow(c,x,y,s*(.27+.45*v),j%3?'#ff5811':'#ffb01b',.72-v*.49)
    }
   }else if(k==='muzzle'){
    glow(c,a.x,a.y,s*.55,col,f)
   }else{
    const ray=k==='laser'||k==='heal'||k==='rail'||k==='mine';
    const p=ray?b:{x:a.x+(b.x-a.x)*u,y:a.y+(b.y-a.y)*u},q=ray?a:{x:a.x+(b.x-a.x)*Math.max(0,u-.21),y:a.y+(b.y-a.y)*Math.max(0,u-.21)};
    line(c,q,p,col+'62',Math.max(2,s*(k==='rail'?.26:.12)*f));
    line(c,q,p,col,Math.max(1.05,s*(k==='rail'?.08:.036)*f));
    glow(c,p.x,p.y,s*.36,col,.88);glow(c,a.x,a.y,s*.28,col,.55)
   }
  }
  for(const a of sparks){
   const p=pos(a);c.globalAlpha=clamp(a.life*2,0,1);
   line(c,p,{x:p.x-s*.04*a.vx,y:p.y-s*.04*a.vy},a.col,1.4);glow(c,p.x,p.y,s*.085,gold,.89)
  }
  c.restore();
  for(const e of effects)if(e.kind==='note'||e.kind==='income'){
   const p=pos(e),f=e.life/e.ttl,amt=e.kind==='income';
   c.globalAlpha=Math.min(f*2,1);
   text(c,clamp(p.x,amt?22:52,w-(amt?22:52)),Math.max(14,p.y-s*(1.55-f*.82)),e.col,amt?cold:gold,amt?11:13);
   c.globalAlpha=1
  }
 }
 function previewAction(g,ui,t){
  const {cell:i,skill,build,move,invalid,box}=ui;
  if(i>=0){
   const o=point(i),p=pos(o);
   if(build||move){
    const k=move?.k||build,m=kb[k],col=invalid?scarlet:mint;
    if(m.r)ellipse(p,move?range(g,move):m.r*(1+.16*Number(g.tech.includes(1))+.12*g.bonus[5]),col+'17',col);
    if(k==='power')ellipse(p,S.linkRadius(g,move||{k,lv:1}),col+'1b',col);
    c.save();c.globalAlpha=.7;building({k,lv:1,dir:4.71,on:true,x:o.x,y:o.y,uid:0},p,t,0,false,true);c.restore();
    bracket(c,p.x,p.y,s*.55,col,2.5)
   }else if(skill!=null){
    const r=S.skills[skill][3];ellipse(p,r,'#fee06820',gold,1.7);
    bracket(c,p.x,p.y,r*s*.68,gold,2);
    const n=g.foes.filter(e=>!e.hidden&&near(e,o,r)).length;
    text(c,p.x,Math.max(13,p.y-s*.68),n?'范围内 '+n+' 敌军':S.skills[skill][0],gold,12)
   }else bracket(c,p.x,p.y,s*.46,'#eefbff92',1.4)
  }
  if(box){
   c.fillStyle='#5ee4ff29';c.strokeStyle=cold;c.lineWidth=1;c.fillRect(box.x,box.y,box.w,box.h);c.strokeRect(box.x,box.y,box.w,box.h)
  }
 }

 function radar(g,ui){
  if(!mc)return;
  const x=o=>(o.x+.5)*mini.width/W,y=o=>(o.y+.5)*mini.height/H;
  mc.clearRect(0,0,mini.width,mini.height);
  mc.fillStyle='#04101c';mc.fillRect(0,0,mini.width,mini.height);
  for(const n of g.map.rocks){const o=point(n);mc.fillStyle='#455664';mc.fillRect(x(o)-5,y(o)-5,10,10)}
  for(const a of g.map.ore){const o=point(a);circle(mc,x(o),y(o),3.6,'#5ee3ff')}
  for(const a of g.map.doors){const o=point(a);circle(mc,x(o),y(o),6,null,scarlet,2)}
  if(g.duel)for(const n of g.nodes)circle(mc,x(n),y(n),5,n.side===1?mint:n.side===-1?scarlet:gold);
  for(const a of g.buildings)circle(mc,x(a),y(a),a.k==='hq'?7:4,a.on?cold:gold);
  for(const a of g.units)circle(mc,x(a),y(a),4,mint);
  for(const a of [...g.foes,...g.spots])if(a.hp>0&&!a.hidden)circle(mc,x(a),y(a),a.kind>=8?6:3,'#ff623a');
  const a=world(0,0),b=world(w,h);mc.lineWidth=2;mc.strokeStyle='#fbffffd5';mc.strokeRect(x(a),y(a),x(b)-x(a),y(b)-y(a))
 }
 const margin=15,mw=W+margin*2,mh=H+margin*2;
 const veil=board(mw,mh),shadeMap=veil.getContext('2d'),mask=shadeMap.createImageData(mw,mh);
 let veilTick=-Infinity;
 function blackout(g,t){
  const d=g.duel;
  if(d.fog){
   if(g.time-veilTick>.143||veilTick>=g.time){
    const a=mask.data;
    for(let y=-margin;y<H+margin;y++)for(let x=-margin;x<W+margin;x++){
     const i=(x+margin+(y+margin)*mw)*4;
     a[i]=1;a[i+1]=9;a[i+2]=21;
     const v=d.seen[ix(clamp(x,0,W-1),clamp(y,0,H-1))];a[i+3]=v===2?0:v===1?108:194
    }
    shadeMap.putImageData(mask,0,0);veilTick=g.time
   }
   c.save();
   const origin=pos({x:-margin-.5,y:-margin-.5});
   c.translate(origin.x,origin.y);c.rotate(cam.angle);
   c.imageSmoothingEnabled=true;c.drawImage(veil,0,0,mw*s,mh*sy);
   c.restore();
   for(const b of d.memory)if(S.covered(g,b)){
    const p=pos(b);
    c.globalAlpha=.38;sprite(c,'arsenal',b.site,p.x,p.y-.1*s,s*(b.site===0?2.1:1.26));c.globalAlpha=1
   }
  }
  const p=pos(point(g.map.doors[0]));
  if(d.fog&&S.covered(g,g.spots[0])){
   bracket(c,p.x,p.y,.86*s,'#ff8c63d6',1.3);
   text(c,p.x,p.y,'敌方中枢','#ffb38f',clamp(s*.24,10,15))
  }
  for(const i of d.gold){
   const q=pos(point(i));
   if(!S.busy(g,i)&&!g.spots.some(b=>tile(b)===i&&!b.hidden)){
    glow(c,q.x,q.y,s*.86,'#ffd262',.4);
    sprite(c,'fieldkit',7,q.x,q.y-.08*s,1.27*s);
    text(c,q.x,q.y+.56*s,'富矿 ×2',gold,clamp(s*.19,9,14))
   }
  }
  for(const [i,n] of g.nodes.entries()){
   const q=pos(n),team=n.side===1?mint:n.side===-1?scarlet:gold;
   sprite(c,'fieldkit',6,q.x,q.y,s*1.54);
   glow(c,q.x,q.y,s*1.23,team,.66+.14*sin(t*2+i));
   c.save();c.translate(q.x,q.y);c.rotate(t*.9);
   c.fillStyle=team;c.fillRect(-s*.17,-s*.17,s*.34,s*.34);c.restore();
   circle(c,q.x,q.y,.83*s,null,'#122431b9',3.5);
   if(n.progress)circle(c,q.x,q.y,.83*s,null,n.progress<0?scarlet:mint,2.5,TAU*Math.abs(n.progress),-PI/2);
   text(c,q.x,q.y+.83*s,String.fromCharCode(65+i)+' '+(n.side===1?'我方':n.side===-1?'敌方':n.progress?Math.ceil(Math.abs(n.progress)*100)+'%':'争夺'),team,clamp(s*.2,9,14))
  }
 }
 function obsidian(g,e,p,t,dt,focus){
  const [img,k]=S.enemyIcon(e),building=e.site!=null;
  const angleNow=angle(e.uid,e.dir+cam.angle,dt);
  const d=s*(building?[2.13,1.19,1.36,1.2,1.46,1.35,1.22,1.14,1.46][k]:[.76,1.21,1.07,1.08,.91,.97,1.31,1.92,.72][k]);
  const v=e.offset||0;
  const x=p.x+s*v*cos(angleNow),y=p.y+s*v*sin(angleNow)-(building?.13*d:e.air?.36*s+s*.045*sin(4.5*t+e.uid):0);
  if(building&&k===5&&!e.build){
   ellipse(p,1.35,'#ff822415','#ff935891');
   if(focus)ellipse(p,4,'#ff642717','#ffbd7ae4')
  }
  if(focus||e.marked)bracket(c,x,y,.61*d,e.marked?gold:scarlet,1.6);
  if(focus)ellipse(p,building?k===3?4.4:k===0?3.8:.78:S.redTroops[k][7],'#ff562010','#ff694e79');
  shadow(c,x+(e.air?d*.26:0),p.y+d*.15,d*.82,.63);
  if(building&&e.build>0)c.globalAlpha=.64;
  if(e.air)glow(c,x-sin(angleNow)*d*.47,y+cos(angleNow)*d*.47,d*.46,'#ff6b24',.91);
  sprite(c,img,k,x,y,d,building&&k!==3?0:angleNow,0,.97);c.globalAlpha=1;
  if(!building&&k===8&&e.cargo)sprite(c,'props',0,x,y,d*.39);
  if(e.build>0||e.job){
   const q=e.build>0?1-e.build/S.redSites[k][4]:1-e.job.left/S.redTroops[e.job.k][11];
   c.fillStyle='#140d16';c.fillRect(x-s*.5,p.y+.43*s,s,4);
   c.fillStyle='#ffc26a';c.fillRect(x-s*.5,p.y+.43*s,s*clamp(q,0,1),3)
  }
  if(e.site===0||e.site===7||e.site===8){
   glow(c,x,y-.11*d,d*.36,'#ff803f',.41+.27*sin(t*3));
   if(e.site===0&&g.time<68&&g.spots.some(o=>o.site===1&&o.hp>0&&!o.build))ellipse(p,1.29,'#ffac4b14','#ff8755bd',1.55)
  }
  if((e.flash??-10)+.11>g.time)glow(c,x+sin(angleNow)*d*.46,y-cos(angleNow)*d*.46,d*.39,'#ff994d',.92);
  if(e.stun>g.time||e.slow>0)ellipse(p,.49,'#45d4f02a',cold,1.2);
  health({x,y},e,true,d*.61,focus||e.site===0)
 }
 // 倒计时只画一遍，避开落点、左右工具栏和另一条同时生效的预警。
 function warnings122(g){
  let last=null;
  for(const a of g.hazards){
   if(a.type!=='siege121'&&a.type!=='raid121')continue;
   const air=a.type==='raid121',p=pos(a),sz=Math.round(clamp(s*.41,12,17));
   const tint=air?'#edafff':'#ffd487',stroke=air?'#d389ff':'#ff9956';
   const label=(air?'天眼阻断 ':'击破或开盾 ')+(Math.ceil(Math.max(.01,a.wait)*10)/10).toFixed(1);
   const radius=sz*.5+6,half=sz*(air?3.34:3.84)+8,anchor=clamp(s*1.32,20,h*.26);
   let y=p.y-anchor-radius;
   if(y<radius+4)y=p.y+anchor+radius;
   y=clamp(y,radius+4,h-radius-4);
   const pad=w>330&&y<203?42:5;
   const x=clamp(p.x,half+pad,w-half-pad);
   if(last&&Math.abs(x-last.x)<last.half+half+5&&Math.abs(y-last.y)<radius*2+4){
    const other=last.y+(last.y>h*.5?-1:1)*(radius*2+6);
    y=clamp(other,radius+4,h-radius-4)
   }
   last={x,y,half};
   c.save();
   const left=x-half,right=x+half,top=y-radius,bottom=y+radius;
   if(Math.abs(x-p.x)>5||Math.abs(y-p.y)>radius+10)
    line(c,{x,y},{x:p.x,y:p.y+(y<p.y?-1:1)*Math.min(anchor*.8,s)},stroke,1.25);
   c.beginPath();c.moveTo(left+5,top);c.lineTo(right,top);c.lineTo(right,bottom-5);
   c.lineTo(right-5,bottom);c.lineTo(left,bottom);c.lineTo(left,top+5);c.closePath();
   c.fillStyle=air?'#1a0c2cf5':'#281814f5';c.fill();
   c.strokeStyle=stroke;c.lineWidth=1.1;c.stroke();
   c.fillStyle=stroke;c.fillRect(left+5,bottom-3,(half*2-10)*clamp(a.wait/a.span,0,1),2);
   text(c,x,y-1,label,a.wait<=1?'#fff':tint,sz);
   c.restore()
  }
 }
 function draw(g,ui,t,dt=0){
  if(!w||!h)return;
  shown=g;reduced=reduce();if(reduced)t=(g.time||0)*.1;
  layer(g.map);animate(dt);
  c.setTransform(dpr,0,0,dpr,0,0);
  if(shake>.15&&preferences.shake&&!reduced)c.translate((Math.random()-.5)*shake,(Math.random()-.5)*shake);
  const dw=baseW*cam.z,dh=baseH*cam.z;
  c.drawImage(base,(w-dw)*.5+cam.x-3,(h-dh)*.5+cam.y-3,dw+6,dh+6);
  c.lineJoin='round';c.lineCap='round';
  shade(g,t);if(g.duel)blackout(g,t);grid(g,ui,t);targets(g,t,ui);
  const ids=ui.ids||[];
  if(!ui.editor){
   if(ui.b?.rally!=null){const p=pos(point(ui.b.rally));line(c,pos(ui.b),p,gold,1.6);bracket(c,p.x,p.y,s*.26,gold)}
   for(const u of g.units){
    if(ids.includes(u.uid)&&u.target){
     c.setLineDash([5,4]);c.lineDashOffset=-t*14;line(c,pos(u),pos(u.target),u.focus?scarlet:mint,1.6);c.setLineDash([]);
     const p=pos(u.target);ellipse(p,.24,null,mint,1.8);
     if(u.orders?.length){
      let last=p;c.setLineDash([3,5]);
      for(let i=0;i<u.orders.length;i++){
       const job=u.orders[i],next=pos(job.to),col=job.enemy?scarlet:gold;
       line(c,last,next,col,1.3);last=next;
       if(u.uid===ids[0]){circle(c,next.x,next.y,8,'#051428',col,1.3);text(c,next.x,next.y,i+1,col,10)}
      }
      c.setLineDash([])
     }
    }
   }
   const order=[];
   for(const list of [g.spots,g.buildings,g.units,g.foes])for(const u of list)if(u.hp>0&&(!g.duel||!u.hidden)){
    const p=pos(u),air=u.air||kb[u.k]?.air;
    if(p.x<-s*2||p.y<-s*2||p.x>w+2*s||p.y>h+2*s)continue;
    order.push({p,u,z:p.y+(air?4096:0)})
   }
   order.sort((a,b)=>a.z-b.z);
   if(orient.size>480)orient.clear();
   for(const {p,u} of order){
    c.save();
    if(u.kind!=null)creep(u,p,t,dt,u.uid===ui.enemy);
    else if(kb[u.k].mobile)mobile(u,p,t,dt,ids.includes(u.uid));
    else building(u,p,t,dt,u.uid===ui.b?.uid);
    c.restore()
   }
   fxPass(g);
   warnings122(g)
  }
  if(!reduced){
   const bio=g.map.bio,col=['#ff9735','#c8f5ff','#ffde80','#c1ff58'][bio];
   c.globalCompositeOperation='lighter';
   for(let i=0;i<(bio===1?52:27);i++){
    const k=seeded(i+83),x=(seeded(i+323)*w+t*(6+k*8))%w,y=(seeded(i+8)*h+(bio===1?1:-1)*(t*(8+14*k))%h+h)%h;
    glow(c,x,y,1.4+3.1*k,col,.22+.36*Math.abs(sin(t+i)))
   }
   c.globalCompositeOperation='source-over'
  }
  previewAction(g,ui,t);
  if(t-stamp>.12||t===0||t<stamp||!dt){radar(g,ui);stamp=t}
 }
 return {draw,reset,refresh,invalidate(){base=null;projection=null},cam,zoom,pan,center,world,pos,hit,fx,get tall(){return tall},get size(){return s},get width(){return w},get height(){return h}}
}
// 短音效在本地生成，每一类限制同时触发的频率，静音及页面隐藏时立即停止。
function sound(prefs){
 let ctx,out,noise,compress,used=0;const next={};
 function wake(){
  if(!prefs.sfx||document.hidden)return;
  try{
   if(!ctx){
    ctx=new AudioContext();out=ctx.createGain();out.gain.value=.33;compress=ctx.createDynamicsCompressor();
    out.connect(compress);compress.connect(ctx.destination);
    noise=ctx.createBuffer(1,ctx.sampleRate*.8|0,ctx.sampleRate);
    const d=noise.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1
   }
   if(ctx.state==='suspended')ctx.resume().catch(()=>{})
  }catch{}
 }
 function pause(){if(ctx&&ctx.state==='running')ctx.suspend().catch(()=>{})}
 function cue(kind,amount=1,pan=0){
  if(!ctx||!prefs.sfx||document.hidden||ctx.state!=='running'||used>32)return;
  const t=ctx.currentTime;
  if(t<next[kind])return;
  const play=(type,a,b,time,vol,delay=0)=>{
   const src=type==='noise'?ctx.createBufferSource():ctx.createOscillator(),gain=ctx.createGain(),at=t+delay;
   let node=src;
   if(type==='noise'){
    src.buffer=noise;node=ctx.createBiquadFilter();node.type='lowpass';src.connect(node)
   }else src.type=type;
   node.frequency.setValueAtTime(a,at);node.frequency.exponentialRampToValueAtTime(b,at+time);
   gain.gain.setValueAtTime(.0001,at);gain.gain.linearRampToValueAtTime(vol,at+.004);gain.gain.exponentialRampToValueAtTime(.0001,at+time);
   node.connect(gain);
   if(ctx.createStereoPanner){const stereo=ctx.createStereoPanner();stereo.pan.value=clamp(pan,-1,1)*.7;gain.connect(stereo);stereo.connect(out)}
   else gain.connect(out);
   src.start(at);src.stop(at+time+.01);used++;src.onended=()=>used--
  };
  next[kind]=t+.106;
  switch(kind){
   case 'blast':play('noise',2700,90,.45,.55*amount);play('sine',135,34,.31,.67);break;
   case 'orbital':play('noise',6000,90,.74,.36);play('sawtooth',380,27,.58,.15);break;
   case 'muzzle':play('sine',210,34,.23,.53);play('noise',1300,110,.21,.27);break;
   case 'shot':case 'enemy':next[kind]=t+.081;play('triangle',kind==='shot'?420:170,49,.108,.24);play('noise',3600,270,.092,.14);break;
   case 'laser':case 'arc':case 'rail':case 'flame':play('triangle',1100,95,.16,.15);play('noise',6000,480,.24,.1);break;
   case 'build':play('noise',1900,120,.24,.42);play('sine',280,750,.14,.24,.05);break;
   case 'launch':play('sawtooth',54,120,.56,.1);play('noise',200,3100,.55,.38);break;
   case 'won':play('sine',360,1100,.5,.36);play('noise',320,4200,.66,.26);break;
   case 'lost':play('sawtooth',98,37,.6,.17);play('noise',1700,90,.67,.38);break;
   case 'click':case 'order':play('sine',kind==='order'?670:900,500,.08,.18);break
  }
 }
 return {wake,pause,cue,close(){if(ctx)ctx.close().catch(()=>{});ctx=null}}
}
window.RiftView={getsrc,images,load,release,icon,make,preview,sound,sprite,reduce,loadOne};
})(window.RiftSim);

