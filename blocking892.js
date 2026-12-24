window.CastFrames892={"runj":[[32,23,338,404,403,0.577],[466,23,330,404,403,0.601],[922,16,349,384,396,0.536],[1345,14,374,374,393,0.537],[15,459,396,359,388,0.538],[463,465,355,393,399,0.603],[925,465,345,399,401,0.565],[1364,465,319,401,402,0.599]],"runc":[[34,16,366,400,400,0.489],[477,19,362,397,399,0.501],[923,16,358,400,400,0.487],[1341,8,390,356,385,0.51],[42,450,382,379,393,0.492],[480,457,365,391,397,0.506],[920,459,364,401,400,0.502],[1349,463,395,392,397,0.508]],"vault":[[38,124,340,280,363,0.544],[479,42,369,360,363,0.549],[913,18,414,336,363,0.528],[1450,17,303,362,363,0.392],[38,476,372,309,363,0.53],[447,465,432,346,363,0.498],[906,492,399,364,363,0.509],[1391,453,309,414,363,0.556]],"catch":[[7,131,273,402,479,0.504],[294,125,288,410,479,0.444],[582,73,344,476,479,0.451],[926,9,291,494,479,0.409],[6,633,266,482,479,0.592],[307,704,258,414,479,0.466],[567,818,313,301,479,0.499],[898,792,301,326,479,0.491]],"aim":[[29,11,372,402,413,0.486],[491,13,356,403,414,0.484],[928,10,384,413,417,0.417],[1375,11,370,411,416,0.39],[27,458,378,416,418,0.427],[461,450,372,423,420,0.465],[942,456,357,418,419,0.4],[1394,455,351,420,419,0.383]],"slide":[[26,2,395,402,406,0.42],[469,43,370,361,406,0.43],[909,82,338,304,406,0.41],[1307,119,457,255,406,0.394],[38,570,402,277,406,0.413],[486,519,388,325,406,0.381],[909,444,395,409,406,0.386],[1389,429,340,435,406,0.36]],"jface":[[7,7,424,429,429,0.5],[451,6,421,430,430,0.5],[896,6,423,430,430,0.5],[1339,6,423,430,430,0.5],[7,450,425,431,431,0.5],[451,450,424,430,430,0.5],[896,450,428,431,431,0.5],[1339,450,428,431,431,0.5]],"cface":[[4,3,430,434,434,0.5],[449,2,430,435,435,0.5],[893,2,415,435,435,0.5],[1336,2,436,436,436,0.5],[4,447,436,437,437,0.5],[449,447,436,437,437,0.5],[893,447,436,437,437,0.5],[1336,447,436,435,435,0.5]]};
/* Full-body action blocking. Positions are expressed in the visible viewport.
 * A grounded foot, an apex and a landing are keyed separately from the camera. */
window.Blocking892=(()=>{
'use strict';
const assets={"runj":101,"runc":102,"vault":103,"catch":104,"aim":105,"slide":106,"jface":107,"cface":108};
const needs={0:['runj','vault','catch','jface'],1:['runj','runc','slide','vault','aim','cface'],2:['runj','vault','runc'],
 9:['runj'],15:['cface'],17:['runj'],18:['runj'],19:['runj'],22:['aim','cface'],23:['jface']};
const bank=new Map(),fail=new Set();
const clamp=x=>Math.max(0,Math.min(1,x)),smooth=x=>clamp(x)**2*(3-2*clamp(x));
let active=-1;
function preload(idx){
 if(active!==idx){
  active=idx;
  for(const name of bank.keys())if(!needs[idx]?.includes(name))bank.delete(name)
 }
 return Promise.all((needs[idx]||[]).map(name=>{
  if(!bank.has(name)&&!fail.has(name)){
   const item={};bank.set(name,item);
   item.task=window.Cels89.loadAction(assets[name]).then(tile=>item.tile=tile).catch(()=>{fail.add(name);bank.delete(name)})
  }
  return bank.get(name)?.task
 }))
}
function draw(c,w,h,idx,s,fx){
 const F=window.CastFrames892;
 let closeup=false;
 if(!F||!needs[idx]||needs[idx].some(n=>!bank.get(n)?.tile))return false;
 const len=Math.min(h,w*1.1),floor=h*.834,tau=Math.PI*2;
 const px=(value)=>w*value;
 function frame(name,frameNo,x,base,size,mirror=false,air=0){
  const n=Math.min(7,Math.max(0,frameNo|0));
  const [sx,sy,sw,sh,height,anchor]=F[name][n],tile=bank.get(name).tile;
  const k=len*size/height;
  c.save();c.translate(px(x),base-air*len);if(mirror)c.scale(-1,1);
  if(tile.flat)c.globalCompositeOperation='screen';
  c.imageSmoothingEnabled=true;c.imageSmoothingQuality='high';
  if(name.endsWith('face')){
   if(tile.face?.n!==n){
    const buf=document.createElement('canvas');buf.width=sw;buf.height=sh;
    const g=buf.getContext('2d');g.drawImage(tile.image,sx,sy,sw,sh,0,0,sw,sh);
    const a=g.createLinearGradient(0,0,sw,0);
    a.addColorStop(0,'transparent');a.addColorStop(.19,'black');a.addColorStop(.94,'black');a.addColorStop(1,'transparent');
    g.globalCompositeOperation='destination-in';g.fillStyle=a;g.fillRect(0,0,sw,sh);tile.face={n,buf}
   }
   c.drawImage(tile.face.buf,-sw*anchor*k,-sh*k,sw*k,sh*k)
  }else c.drawImage(tile.image,sx,sy,sw,sh,-sw*anchor*k,-sh*k,sw*k,sh*k);
  c.restore()
 }
 function contact(x,y,scale,air=0){
  c.save();c.translate(px(x),y);c.scale(1,.185);
  const r=len*scale*(.32+air*.4);
  const g=c.createRadialGradient(0,0,0,0,0,r);g.addColorStop(0,'rgba(6,8,20,'+(.86-air*2)+')');g.addColorStop(1,'#01041800');
  c.fillStyle=g;c.fillRect(-r,-r,r*2,r*2);c.restore()
 }
 function run(name,x,scale,offset=0,ground=floor){
  const phase=((s+offset)*(name==='runj'?1.83:1.61))%1;
  const air=.016*Math.sin(phase*tau)**2;
  contact(x,ground,scale,air);frame(name,phase*8,x,ground,scale,false,air)
 }
 function vault(x,f,size){
  const air=Math.sin(clamp(f)*Math.PI)*.213;
  contact(x,floor,size,air);frame('vault',f*8,x,floor,size,false,air)
 }
 function roof(clock){
  // The eaves, coping, joints and broken ridge are in front of the skyline.
  const y=floor-h*.014;
  c.save();c.translate(0,y);
  const g=c.createLinearGradient(0,0,0,h*.17);
  g.addColorStop(0,'#ae955d');g.addColorStop(.045,'#477074');g.addColorStop(.27,'#18364a');g.addColorStop(1,'#080e19');
  c.fillStyle=g;c.fillRect(0,0,w,h*.22);const step=len*.111;
  for(let i=-2;i<w/step+3;i++){
   const x=i*step-((clock*len*1.04)%step);
   c.beginPath();c.moveTo(x,0);c.lineTo(x-len*.08,len*.17);c.strokeStyle='#050818aa';c.lineWidth=len*.008;c.stroke();
   c.beginPath();c.moveTo(x+3,0);c.lineTo(x+3-len*.08,len*.17);c.strokeStyle='#699db886';c.lineWidth=len*.003;c.stroke()
  }
  c.restore()
 }
 function post(x,height,fall=0){
  const a=len*height;c.save();c.translate(px(x),floor);c.rotate(fall);
  const g=c.createLinearGradient(-a*.24,0,a*.24,0);g.addColorStop(0,'#190f24');g.addColorStop(.45,'#994533');g.addColorStop(1,'#431421');
  c.fillStyle=g;c.fillRect(-a*.17,-a,a*.34,a);c.fillStyle='#e7af50';c.fillRect(-a*.24,-a,a*.48,a*.061);
  c.beginPath();c.arc(0,-a*1.1,a*.13,0,tau);c.fill();c.restore()
 }
 function close(name,q){
  const t=smooth(q),z=h*(1.05+.065*t),half=z*.474/w;
  const x=name==='cface'?Math.max(.5,1-half+.013):Math.min(.5,half-.018);
  closeup=true;
  const g=c.createLinearGradient(0,0,w,0);g.addColorStop(0,'#050b23b5');g.addColorStop(.68,'#08132765');g.addColorStop(1,'#070c2511');c.fillStyle=g;c.fillRect(0,0,w,h);
  frame(name,q*8,x,h*1.013,z/len)
 }
 if(idx===0&&s>=3.4&&s<9.1){
  if(s<5.84){
   const f=(s-3.4)/2.44,k=(s-4.18)/1.07,x=.04+.66*f;
   roof(s);post(x+(.5-k)*.82,.132);
   if(k>=0&&k<=1)vault(x,k,.43);else run('runj',x,.442+.035*f);
   fx.crane(px(.41+.49*f),h*(.47+.09*Math.sin(s*4)),len*.055,s)
  }else if(s<7.26){
   const q=(s-5.84)/1.42;
   close('jface',q,.422,.798);fx.crane(px(.95-.27*q),h*(.47-.17*q),len*(.052+.044*q),s)
  }else{
   const f=(s-7.26)/1.84,x=.257+.41*f;
   roof(s*.5);const air=.182*Math.sin(Math.PI*clamp((f-.12)/.7));
   contact(x,floor,.48,air);frame('catch',f*8,x,floor,.48,false,air);
   const meet=px(x)+len*.14;
   if(f<.5)fx.crane(meet+w*.305*(1-smooth(f*2)),floor-(.42+air+.052*smooth(f*2))*len,len*.055,s);
   if(Math.abs(f-.5)<.066)fx.flare(meet,floor-.64*len,len*.17,1-Math.abs(f-.5)/.066)
  }
  return closeup?'close':true
 }
 if(idx===1){
  if(s<2.78){
   const x=.11+.52*s/2.78;
   roof(s);run('runj',.76+s*.215,.259,.2,floor-h*.044);
   if(s<1.1||s>2.36)run('runc',x,.486);
   else frame('slide',(s-1.1)/1.26*8,x,floor,.48);
   const beam=1.88-s*.81;
   if(beam>-.25&&beam<1.25){
    const x=px(beam),y=h*.464;
    c.strokeStyle='#492018';c.lineWidth=len*.009;c.beginPath();c.moveTo(x,0);c.lineTo(x,y);c.stroke();
    const g=c.createLinearGradient(x-len*.084,0,x+len*.084,0);
    g.addColorStop(0,'#800920');g.addColorStop(.42,'#ffab48');g.addColorStop(1,'#a22217');
    c.fillStyle=g;c.beginPath();c.ellipse(x,y-len*.118,len*.084,len*.122,0,0,tau);c.fill();
    c.fillStyle='#ffbf67';c.fillRect(x-len*.045,y-len*.013,len*.09,len*.014)
   }
  }else if(s<6.3){
   const a=s-2.78,x=.26+.167*a,f=(a-.64)/1.31;
   roof(s);run('runc',-.21+a*.16,.352,.28,floor-h*.037);
   post(x+(.5-f)*1.06,.156,clamp(f-.5)*1.9);
   if(f>=0&&f<1)vault(x,f,.48);else run('runj',x,.487);
   if(f>.62)for(let j=0;j<9;j++){
    const z=(f-.62)*1.6;
    c.save();c.translate(px(.53-z*.34+j*.018),floor+len*(z*z-z*(.56+j*.059)));c.rotate(11*z+j);
    c.fillStyle=j%2?'#0a2843':'#46768a';c.fillRect(-len*.038,0,len*.076,len*.038);c.restore()
   }
  }else if(s<7.84)close('cface',(s-6.3)/1.54,.43,.818);
  else if(s<9.6){
   roof(0);frame('aim',(s-7.84)/1.76*8,.46,floor,.558);
   const f=(s-8.68)/.24;
   if(f>=0&&f<=1){const muzzle=px(.46)+len*.266;fx.flare(muzzle,floor-len*.45,len*.315,1-f);fx.shot(muzzle+px(.53*f),floor-len*.45,len*.238,-.02,'#fff5be',4)}
  }else{
   const a=s-9.6;
   run('runj',.44+.36*a,.318,.28,floor-h*.085);
   run('runc',-.16+.43*a,.475)
  }
  return closeup?'close':true
 }
 if(idx===2&&s<2.46){
  const f=(s-.48)/1.18,x=.09+.3*s;
  run('runc',-.38+.25*s,.289,.42,floor-h*.077);
  if(f>0&&f<1)vault(x,f,.421);else run('runj',x,.413);
  for(let j=0;j<13;j++){
   const a=Math.max(0,s-.85),x=.484+(j%4)*.023+a*(j-6)*.068;
   const y=floor-len*(.021+.019*(j%3)+Math.abs(Math.sin(a*(5+j%4)))*Math.max(0,.155-a*.12));
   c.beginPath();c.arc(px(x),y,len*.022,0,tau);const g=c.createRadialGradient(px(x)-len*.008,y-len*.009,0,px(x),y,len*.022);
   g.addColorStop(0,'#ffe487');g.addColorStop(.55,'#ff901b');g.addColorStop(1,'#942b0a');c.fillStyle=g;c.fill()
  }
  return closeup?'close':true
 }
 if(idx===22&&s>=3.85&&s<6.7){
  if(s<5.21)close('cface',(s-3.85)/1.36,.44,.842);
  else{
   const q=(s-5.21)/1.49;frame('aim',q*5,.386,floor,.581);
   if(s>6.49)fx.flare(px(.657),h*.471,len*.47,clamp((s-6.49)*9))
  }
  return closeup?'close':true
 }
 if(idx===9&&s>=7.1&&s<8.1||idx===17&&s>10.89||idx===18&&s>10||idx===19&&s>10.62){
  const start=idx===9?7.1:idx===17?10.89:idx===18?10:10.62;
  run('runj',.05+.88*(s-start)/(idx===9?1:12-start),.364);return closeup?'close':true
 }
 if(idx===15&&s>=3.53&&s<4.37){close('cface',(s-3.53)*.36,.42,.762);return closeup?'close':true}
 if(idx===23&&s>=5.4&&s<7.35){close('jface',(s-5.4)/1.95,.506,.748);return closeup?'close':true}
 return false
}
return {draw,preload,fail,clear(){bank.clear();fail.clear();active=-1}}
})();
