/* 第十二响 · 百式长篇。60 Hz, 24 performers, 100 phrases per performer.
   This module also runs in Node to bake the complete frame archive. */
(function(global){
'use strict';
const TAU=Math.PI*2,pi=Math.PI,clamp=x=>Math.max(0,Math.min(1,x)),ease=t=>clamp(t)**2*(3-2*clamp(t));
const actors='jinx cait samira fortune graves fate vi ekko darius irelia ashe yasuo ahri lux kata swain zed akali jhin garen lee riven leblanc nami'.split(' ');
const names='金克丝 凯特琳 莎弥拉 厄运小姐 格雷福斯 崔斯特 蔚 艾克 德莱厄斯 艾瑞莉娅 艾希 亚索 阿狸 拉克丝 卡特琳娜 斯维因 劫 阿卡丽 烬 盖伦 李青 锐雯 乐芙兰 娜美'.split(' ');
const moves='飞星连射 霜镜狙击 烈风连斩 潮汐齐射 烟幕重铳 金牌飞掷 铁拳破门 回时横扫 断头重斧 比翼飞刃 凝霜满弓 逐风拔刀 灵珠引路 晨光破晓 双刃旋舞 群鸦令 影缚手里剑 流烟镰 星落四击 旗卫重剑 回旋踢 折锋断浪 金锁幻影 唤潮引浪'.split(' ');
const steps='蹲守 滑步 沉肩 纵跃 跨步 凌空 回撤 腾挪 弓步 抢身'.split(' '),forms='拦截 破势 挑击 俯冲 反手 穿刺 连环 格挡 追击 收锋'.split(' ');
const total=384900,fps=60,count=2400,begin=i=>Math.floor(i*total/count);
const chapter=i=>begin(i*100),indexAt=f=>Math.min(2399,Math.ceil((f+1)*count/total)-1);
const jointNames='pelvis chest neck head farShoulder farElbow farHand nearShoulder nearElbow nearHand farHip farKnee farFoot nearHip nearKnee nearFoot bladeTip offTip'.split(' ');
const polar=(p,l,a)=>[p[0]+Math.cos(a)*l,p[1]+Math.sin(a)*l];
const add=(p,x,y)=>[p[0]+x,p[1]+y];
function hinge(a,b,l,sign){
 const x=b[0]-a[0],y=b[1]-a[1],d=Math.hypot(x,y)||.01;
 const r=Math.sqrt(Math.max(0,l*l-d*d*.25))*sign/d;
 return [a[0]+x*.5-y*r,a[1]+y*.5+x*r]
}
const kind='gun rifle blade gun rifle card fist club axe shard bow sword orb wand dagger claw star sickle gun sword kick sword chain staff'.split(' ');
const heavy=new Set([4,8,15,19]);
const launch=[.29,.32,.4,.2,.38,.24,.16,.31,.37,.23];
const offsets=new Float32Array(total);
function pose(frame){
 const slot=indexAt(frame),id=Math.floor(slot/100),j=slot%100;
 const k=(Math.floor(j/10)+3*j+id*7)%10,r=(j+id*3)%10;
 const sample=frame+(offsets[frame]||0);
 const t=(sample-begin(slot)+.5)/(begin(slot+1)-begin(slot));
 const ph=t*TAU,clock=sample/fps,weight=heavy.has(id)?1.12:1,style=kind[id];
 const handed=(id===6||id===12||id===14||id===20);
 const lift=Math.sin(pi*t)**2,st=launch[k]+.009*(id%6);
 const pull=ease(t/st),hit=ease((t-st)/(.115+.013*r)),relax=ease((t-.69)/.31);
 const recoil=(hit-relax),roll=Math.sin(pi*hit);
 const sync=clock*2.11+id*.71,fatigue=Math.sin(sync);
 const beat=lift*Math.sin((r===6?3:1)*ph+.21*id);
 const planted=(k===0||k===2||k===8);
 const leap=([0,0,0,130,20,218,0,102,0,35][k])*Math.sin(pi*clamp((t-.12)/.71))**1.44;
 const shift=([0,66,-21,85,58,54,-70,-26,24,94][k])*lift;
 const rootX=shift+8*fatigue+Math.sin(sync*.72)*6;
 const depth=([48,16,37,12,25,14,23,24,39,18][k])*lift+14*roll;
 const body=([.13,.31,.22,.1,-.14,.15,-.34,.23,.34,.46][k])*lift+.125+.079*Math.sin(sync*.95)+.19*roll-.12*(pull-hit);
 const hip=[rootX, -171+depth-leap+4*Math.cos(sync)+4*Math.sin(3.7*clock)];
 const chest=polar(hip,94,-pi/2+body),neck=polar(chest,26,-pi/2+body*.69);
 const head=polar(neck,34,-pi/2+body*.46+.12*Math.sin(sync*1.19));
 const shoulders=32*weight*(.72+.15*Math.sin(sync)+.21*Math.cos(beat));
 const far=add(chest,shoulders,-4+9*Math.sin(ph)*lift),near=add(chest,-shoulders,2-7*beat);
 const width=(47+11*Math.cos(clock*1.61))*(1+.42*lift);
 function leg(side){
  const joint=add(hip,side*15,0);
  const move=planted?0:Math.sin(pi*clamp((t-(side===1?.04:.37))/.53));
  let foot=[rootX*(.77-(planted?.49:0)*lift)+side*width+(side<0?-7:5)+move*side*(9+2*k),-leap-move*(17+4*k)-lift*leap*.19];
  if(style==='kick'&&side>0){
   const kick=Math.sin(pi*clamp((t-st+.05)/.47));
   foot=add(foot,124*kick,-(135+r*12)*kick)
  }
  const reach=Math.hypot(foot[0]-joint[0],foot[1]-joint[1]);
  if(reach>204)foot=polar(joint,204,Math.atan2(foot[1]-joint[1],foot[0]-joint[0]));
  return [joint,hinge(joint,foot,103,-1),foot]
 }
 const dir=[-.42,.18,-.95,.69,-.16,.03,-.38,-.67,.31,-1.04][r]+.135*Math.sin(sync*.51);
 const wind=[1.2,-1.1,.87,-2.3,-2.35,.53,1.8,-1.56,-1.7,1.46][r];
 const range=style==='fist'||style==='claw'?36:style==='rifle'||style==='bow'?152:style==='axe'||style==='staff'?186:132;
 const gun=style==='rifle'||style==='gun'||style==='bow';
 const a=dir*lift+(gun?.35:wind)*(pull-hit)+.36*(1-pull+relax)+.12*beat-.17*roll+.031*Math.cos(5.6*clock);
 const d=knuckle(style,r*lift)+10*fatigue+42*recoil;
 const hand=polar(near,Math.min(137,d),a);
 const elbow=hinge(near,hand,70,1);
 const b=gun?dir*lift-.2+(1-recoil)*.76+.21*beat:
  .57+Math.cos(ph+.29*id)*lift*(handed?1.85:1.12)-.26*recoil+.18*Math.cos(sync*1.69);
 const palm=polar(far,104+24*Math.sin(sync*.83)+10*beat,b);
 const elbow2=hinge(far,palm,70,handed?-1:1);
 const weapon=a+(gun?-.13:(pull-hit)*1.01-.65+.12*Math.cos(sync*1.14))-(style==='axe'?.24:0);
 const tip=polar(hand,range,weapon),tip2=polar(palm,style==='dagger'||style==='shard'?100:53,b-.15);
 const joints=[hip,chest,neck,head,far,elbow2,palm,near,elbow,hand,...leg(-1),...leg(1),tip,tip2];
 return {id,slot,j,k,r,t,clock,body,style,weight,joints,roll,recoil,dir,leap,shift}
}
function knuckle(style,r){return style==='gun'?86:style==='fist'?94:69+2*r}
function serialize(p){
 const row=new Int16Array(jointNames.length*2);
 for(let j=0;j<p.joints.length;j++){row[2*j]=Math.round(p.joints[j][0]*16);row[2*j+1]=Math.round(p.joints[j][1]*16)}
 return row
}
const api={offsets,pose,serialize,total,fps,actors,names,moves,steps,forms,chapter,begin,indexAt,jointNames};
if(typeof module!=='undefined'&&module.exports){module.exports=api;return}
global.Motion93=api;

// Opaque articulated figures. Local y=0 is the contact plane.
const palettes=[
 ['#2f173e','#db4187','#0e8cd4','#79f7ff'],['#1f2155','#b88a44','#28214b','#afeaff'],
 ['#511728','#ce984b','#201327','#ff642f'],['#512034','#e0aa42','#c02728','#ff9a4e'],
 ['#512d28','#a32a23','#463032','#ffab44'],['#2b142c','#ba823a','#26161a','#ffcc65'],
 ['#471f3a','#c88c4b','#e34079','#73cafd'],['#143b41','#b44026','#e4e6eb','#69fce0'],
 ['#26243c','#a21b28','#18162a','#f23049'],['#661630','#e39346','#1e1837','#77eeff'],
 ['#17497a','#bde8ff','#f1f8ff','#a8feff'],['#234976','#99cff7','#281b25','#b9efff'],
 ['#8c1431','#fff2c9','#251635','#4eeaff'],['#163668','#d3a54b','#f3cb74','#fff2a1'],
 ['#241d32','#bcafb2','#bd1824','#ed4033'],['#2a1022','#bd2a22','#d4d5ed','#e1322f'],
 ['#252337','#93303e','#657395','#b99dff'],['#123b30','#80bd62','#221e2e','#80ff99'],
 ['#3b1827','#cf9648','#2b2437','#ffd7aa'],['#142683','#edb65c','#3d2524','#ffc458'],
 ['#6a1a22','#b6342c','#2f1b1a','#ffe56f'],['#203831','#9ad1bc','#f2edee','#90ff9b'],
 ['#391355','#d5af6a','#251437','#e4a2fa'],['#00575c','#e4bc56','#21b6b5','#55f1fa']
];
function line(c,pts,col,width){
 c.beginPath();for(const j of pts)c.lineTo(j[0],j[1]);c.strokeStyle=col;c.lineWidth=width;c.stroke()
}
function poly(c,pts,fill,stroke='#0c0d20',width=2){
 c.beginPath();for(const j of pts)c.lineTo(j[0],j[1]);c.closePath();c.fillStyle=fill;c.fill();
 if(stroke){c.lineWidth=width;c.strokeStyle=stroke;c.stroke()}
}
function oval(c,p,x,y,col,stroke=null,width=1){
 c.beginPath();c.ellipse(p[0],p[1],x,y,0,0,TAU);c.fillStyle=col;c.fill();
 if(stroke){c.strokeStyle=stroke;c.lineWidth=width;c.stroke()}
}
function ribbon(c,p,dx,dy,sz,phase,col,trim){
 const top=[],bottom=[];
 for(let i=0;i<=13;i++){
  const t=i/13,w=sz*(1-t*.94);
  const y=p[1]+dy*t+sz*.78*t*Math.sin(t*8-phase)+Math.sin(phase*.41-t*6)*sz*t*.7;
  top.push([p[0]+dx*t,y-w]);bottom.unshift([p[0]+dx*t,y+w])
 }
 poly(c,[...top,...bottom],col);line(c,top,trim,1.6)
}
function limb(c,a,b,r,s,col,edge){
 const length=Math.hypot(b[0]-a[0],b[1]-a[1]);
 c.save();c.translate(...a);c.rotate(Math.atan2(b[1]-a[1],b[0]-a[0]));
 const g=c.createLinearGradient(0,-r,0,r);
 g.addColorStop(0,edge);g.addColorStop(.17,col);g.addColorStop(.63,col);g.addColorStop(1,'#0c0c23');
 poly(c,[[-4,-r*.62],[length*.24,-r],[length,-s],[length+s*.45,0],[length,s],[length*.21,r],[-4,r*.6]],g);
 line(c,[[length*.77,s+2],[length*.74,0],[length*.78,-s-2]],edge,4);
 line(c,[[length*.34,-r*.6],[length*.69,-s*.7]],'#fffac67a',1.4);c.restore()
}
function weapon(c,p,hand,tip,off){
 const [cloth,trim,hair,glint]=palettes[p.id],type=p.style;
 c.save();c.translate(...hand);c.rotate(Math.atan2(tip[1]-hand[1],tip[0]-hand[0]));
 if(off&&type!=='dagger'&&type!=='shard'&&type!=='fist'){c.restore();return}
 const l=Math.hypot(tip[0]-hand[0],tip[1]-hand[1]);
 const steel=c.createLinearGradient(0,-18,0,18);steel.addColorStop(0,'#d7faff');steel.addColorStop(.34,'#7886b5');steel.addColorStop(.5,'#233052');steel.addColorStop(.95,'#91afd1');
 if(type==='fist'||type==='claw'){
  for(let i=-2;i<=2;i++){
   const a=i*9;
   poly(c,[[-30,a-6],[16,a-6],[type==='fist'?27:53,a-2],[15,a+7],[-22,a+10]],i%2?trim:steel);
   oval(c,[10,a],4,3,glint)
  }
 }else if(type==='gun'||type==='rifle'){
  poly(c,[[-35,-6],[-13,-12],[18,-16],[l,-11],[l,-3],[29,-1],[6,6],[-25,16]],steel);
  line(c,[[-14,-11],[l-3,-8]],trim,4);
  if(type==='rifle'){limb(c,[4,-20],[58,-20],9,6,cloth,trim);oval(c,[57,-20],4,8,glint)}
  for(const x of [0,20,l-7])line(c,[[x,-14],[x,0]],trim,5)
 }else if(type==='bow'){
  c.beginPath();c.moveTo(-32,-110);c.bezierCurveTo(64,-52,64,51,-32,110);c.lineWidth=8;c.strokeStyle=glint;c.stroke();
  line(c,[[-32,-110],[-94,0],[-32,110]],'#f7fdff',1.8);line(c,[[-96,0],[100,0]],glint,4)
 }else if(type==='card'||type==='star'||type==='orb'||type==='kick'){
  if(type==='card')for(let i=0;i<3;i++){c.rotate(-.35);poly(c,[[4,-12],[47,-12],[47,14],[4,14]],i?'#8c1e39':cloth,trim);oval(c,[27,1],8,6,glint)}
  if(type==='orb'){oval(c,[41,0],30,30,'#006f95',glint,3);oval(c,[33,-6],16,16,'#aaefff','#fff',2)}
  if(type==='star')for(let i=0;i<3;i++){c.rotate(TAU/3);poly(c,[[0,-7],[31,-17],[19,2],[0,9]],steel)}
 }else if(['staff','wand','club','chain','axe','sickle'].includes(type)){
  limb(c,[-72,0],[l,0],6,6,cloth,trim);
  if(type==='axe'||type==='sickle'){
   poly(c,[[l-46,0],[l-39,-31],[l-62,-66],[l,-48],[l+22,-23],[l+25,12],[l+13,40],[l-44,75],[l-23,33]],steel,trim,4)
  }else{
   poly(c,[[l-55,0],[l-13,-32],[l+29,0],[l-13,32]],trim);
   oval(c,[l-10,0],14,16,glint,cloth,4)
  }
 }else{
  const b=p.id===19||p.id===21?21:10;
  line(c,[[-25,0],[l,0]],'#0b1b2a',7);
  poly(c,[[10,-b],[l-26,-b],[l+16,-b*.55],[l-25,b],[10,b]],steel,glint,2.4);
  line(c,[[14,-25],[10,0],[14,25]],trim,6)
 }
 c.restore()
}
function figure(c,p,x,y,sz,flip=false){
 const {id,joints:j,clock:t,weight:w}=p;
 const [cloth,trim,hair,glint]=palettes[id],ink='#090e23',skin=[2,7,20].includes(id)?'#b57252':'#ffd1a5';
 const [hip,chest,neck,head,rs,re,rh,ls,le,lh,ra,rk,rf,la,lk,lf,tip,back]=j;
 const plate=[6,8,9,16,19,21].includes(id),mask=[16,18].includes(id),flow=t*6+id;
 c.save();c.translate(x,y);c.scale(flip?-sz:sz,sz);c.lineJoin='round';c.lineCap='round';
 if([1,3,5,8,9,10,13,15,19,22].includes(id))ribbon(c,neck,-127-35*p.recoil,157,55,flow,cloth,trim);
 if(id===12)for(let i=-2;i<=2;i++)ribbon(c,hip,-169+i*19,i*50,28,flow+i,'#dae6fd','#ffffff');
 if([0,1,2,3,6,9,10,11,12,13,14,15,17,20,21,23].includes(id)){
  const long=id===0?247:id===6||id===21?68:139;
  ribbon(c,add(head,-15,-8),-long,44,19,flow,hair,glint);
  if(!id)ribbon(c,add(head,-11,2),-long*.9,108,11,flow+2,hair,glint)
 }
 function arm(s,e,h,tip,off){
  limb(c,s,e,17*w,12,cloth,trim);
  limb(c,e,h,(id===6?28:16)*w,11,plate?trim:cloth,off?cloth:trim);
  oval(c,h,12,13,skin,ink,2);weapon(c,p,h,tip,off)
 }
 arm(rs,re,rh,back,true);
 if(id===23){
  ribbon(c,hip,-184,113,57,flow,'#008493',glint);
  ribbon(c,add(hip,-170,107),-58,-32,28,flow,'#00aec3','#b0ffff');
  ribbon(c,add(hip,-170,107),-47,48,28,flow+1,'#00aec3','#b0ffff')
 }else for(const [joint,knee,foot] of [[ra,rk,rf],[la,lk,lf]]){
  limb(c,joint,knee,26*w,15,id===0?'#a11251':cloth,trim);
  limb(c,knee,foot,18*w,10,ink,plate?trim:cloth);
  oval(c,knee,17,15,plate?'#6e7690':cloth,trim,2);
  poly(c,[add(foot,-11,-18),add(foot,9,-17),add(foot,32,-9),add(foot,38,1),add(foot,-13,1)],ink,trim)
 }
 const body=[add(hip,-26,12),add(ls,-11,3),neck,add(rs,11,1),add(hip,22,8)];
 poly(c,body,cloth);poly(c,[ls,neck,rs,add(chest,12,52),add(chest,-10,47)],plate?'#687ca1':cloth,trim,3);
 line(c,[ls,add(hip,12,-16)],trim,9);
 limb(c,add(hip,-30,-8),add(hip,28,-9),10,9,'#301826',trim);
 oval(c,add(hip,4,-7),9,9,trim,ink,2);oval(c,add(hip,4,-7),5,5,glint);
 limb(c,chest,neck,16,12,skin,trim);
 c.save();c.translate(...head);c.rotate(p.body*.45-.1);
 poly(c,[[-24,-21],[3,-34],[26,-22],[28,-2],[34,6],[27,9],[24,23],[8,31],[-16,20],[-27,2]],mask?'#e2d7bf':skin);
 poly(c,[[-27,18],[-35,-14],[-25,-35],[-6,-42],[22,-38],[36,-23],[21,-23],[16,-11],[11,-21],[-4,-9],[-11,8],[-16,22],[-17,9]],hair,ink);
 line(c,[[-28,-23],[-13,-35],[12,-34],[23,-28]],glint,2);
 poly(c,[[4,-3],[25,-5],[20,4],[13,5]],mask?'#ed2849':'#fff');oval(c,[19,0],4,5,id===0?'#e1136c':ink);
 line(c,[[1,-11],[24,-7]],ink,3);line(c,[[14,16],[24,15]],ink,2);
 if(id===2||id===20||id===17)poly(c,[[-18,id===17?9:-14],[26,id===17?5:-10],[27,id===17?23:3],[-7,id===17?20:3]],id===20?'#bc1721':ink);
 if(id===1||id===3||id===5){
  poly(c,[[-34,-28],[-44,-74],[22,-73],[26,-28]],cloth,trim,3);
  oval(c,[-4,-27],59,8,cloth,trim,3);oval(c,[7,-39],12,12,glint,trim,4)
 }
 if([12,22,23].includes(id))for(const x of [-25,19])poly(c,[[x-11,-21],[x,-61],[x+12,-24]],id===12?hair:trim,glint);
 if(id===4)poly(c,[[-22,1],[12,23],[28,17],[16,38],[-19,30]],hair);
 c.restore();
 arm(ls,le,lh,tip,false);
 oval(c,ls,23*w,17*w,plate?'#596482':cloth,trim,2.2);
 line(c,[add(ls,-13,2),add(ls,0,-9),add(ls,17,-5)],glint,2);c.restore()
}
Object.assign(api,{figure,palettes});
})(globalThis);
