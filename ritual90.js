/* 四式招募演出。读已结算的型号，演出与存档完全分离。 */
window.Ritual90=(()=>{
'use strict';
const titles=['竹影裁春','霓城跃迁','紫霄龙啸','丹凤朝阳'];
const tones=['#a8ffe5','#69eaff','#daa7ff','#ffe398'];
const highlights=['#ffeaa1','#ff53be','#9b7aff','#ff663c'];
const names=['crane','pursuit','storm','dawn'];
const cuts=[[0,.255,.467,.695],[0,.19,.544,.829],[0,.245,.438,.666],[0,.24,.485,.685]];
const {sin,cos,PI}=Math,TAU=2*PI;
const unit=a=>Math.min(1,Math.max(0,a));
const lerp=(a,b,t)=>a+(b-a)*t;
function ease(a,b,t){const s=unit((t-a)/(b-a));return s*s*(3-2*s)}
function random(n){const a=sin(n*138.1+81.23)*17358.545;return a-Math.floor(a)}
const cache=new Map();
let cancel=null;
function load(name){
 if(cache.has(name))return cache.get(name);
 const img=new Image();img.decoding='async';
 const promise=new Promise(resolve=>{
  img.onload=async()=>{try{await img.decode()}catch{}resolve(img)};
  img.onerror=()=>{cache.delete(name);resolve(null)};
 });
 cache.set(name,promise);img.src='ink/ritual90/'+name+'.webp';
 return promise
}
function warm(i){
 if(!names[i]||WssMotion.reduced())return;
 const keep=i===1?[names[i],'jinx','cait','city','angles']:[names[i],'flight'];
 keep.forEach(load);
 for(const key of cache.keys())if(cache.size>5&&!keep.includes(key))cache.delete(key)
}
function effects(c,i){
 const tone=tones[i],secondary=highlights[i];
 const streaks=new Map();
 function point(x,y,r,color,alpha=1){
  if(r<.5||alpha<=0)return;
  if(!streaks.has(color)){
   const tex=document.createElement('canvas');tex.width=tex.height=128;
   const g=tex.getContext('2d'),rad=g.createRadialGradient(64,64,0,64,64,64);
   for(const [t,a] of [[0,'ff'],[.055,'ef'],[.17,'85'],[.4,'32'],[1,'00']])rad.addColorStop(t,color+a);
   g.fillStyle=rad;g.fillRect(0,0,128,128);streaks.set(color,tex)
  }
  c.save();c.globalAlpha*=unit(alpha);c.drawImage(streaks.get(color),x-r,y-r,r*2,r*2);c.restore()
 }
 function line(x1,y1,x2,y2,width,color,opacity=1){
  if(opacity<=0)return;
  c.save();c.globalAlpha*=unit(opacity);c.beginPath();c.moveTo(x1,y1);c.lineTo(x2,y2);
  c.strokeStyle=color;c.lineWidth=width;c.stroke();c.restore()
 }
 function lens(x,y,r,strength=1){
  if(r<1||strength<=0)return;
  c.save();c.translate(x,y);c.globalCompositeOperation='lighter';
  point(0,0,r*.28,tone,strength);c.scale(1,.045);
  point(0,0,r,tone,strength);c.restore()
 }
 function bolt(x,y,X,Y,k,width,alpha){
  if(alpha<=0)return;
  const d=Math.hypot(X-x,Y-y),path=new Path2D();
  path.moveTo(x,y);
  for(let j=1;j<=25;j++){
   const t=j/25,m=sin(t*PI),r=sin(k+j*.67)*d*.045*m+(random(k+j)-.5)*d*.105*m;
   const u=lerp(x,X,t)+r,v=lerp(y,Y,t)+r*.62;
   path.lineTo(u,v);
   if(j%7===3&&width>1.6)bolt(u,v,u+sin(k+j)*d*.24,v+d*.24,k+j+4,width*.38,alpha*.57)
  }
  c.save();
  for(const [f,color,a] of [[11,secondary,.14],[3,tone,.54],[1,'#fffffa',.99]]){
   c.globalAlpha=alpha*a;c.lineWidth=width*f;c.strokeStyle=color;c.stroke(path)
  } c.restore()
 }
 function foliage(x,y,z,angle,f){
  c.save();c.translate(x,y);c.rotate(angle);c.scale(z,z*(.32+.68*Math.abs(sin(f))));
  const g=c.createLinearGradient(-20,0,28,0);
  g.addColorStop(0,i?'#e75a13':'#157a67');g.addColorStop(.6,i?'#ffbf42':'#66cfa6');g.addColorStop(1,i?'#fff4b7':'#edffd4');
  c.fillStyle=g;c.beginPath();c.moveTo(-28,0);
  c.bezierCurveTo(-7,-11,5,-8,30,1);c.quadraticCurveTo(-6,11,-28,0);c.fill();
  line(-28,0,26,0,.74,i?'#fff7c4':'#aaffd6',.87);
  if(i)for(let j=0;j<8;j++)line(j*5-21,0,j*5-15,-5+j*.26,.68,'#fff1af',.84);
  c.restore()
 }
 return function fx(w,h,t,shot,p,hit,low){
  const size=Math.min(w,h),clock=t*6;
  const cx=w*.5,cy=h*.46;
  c.save();c.globalCompositeOperation='lighter';
  if(i===0){
   if(shot<2||shot===3)for(let j=0;j<4;j++){
    const u=(t*3.9+j*.25)%1;
    c.beginPath();c.ellipse(cx,h*(shot===3?.71:.69),size*(.025+.5*u),size*(.012+.076*u),0,0,TAU);
    c.strokeStyle='#adffef';c.globalAlpha=(1-u)**2*.64;c.lineWidth=1.45;c.stroke()
   }
   c.globalAlpha=1;
   for(let j=0;j<24;j++){
    const a=t*3+j*2.4,s=.1+random(j)*.47;
    point(cx+cos(a)*w*s,cy+sin(a*1.5)*h*s+sin(clock*2+j)*15,6+random(j+3)*16,secondary,.32+.32*sin(clock*3+j))
   }
  }else if(i===1){
   const head=shot===3?ease(0,.32,p):.28;
   for(let j=0;j<(low?48:96);j++){
    const a=j*2.4,d=((random(j+20)+t*(4+random(j+1)*7))%1),v=.22+.86*d*d;
    const f=v+(.024+random(j+22)*.3)*d;
    const dx=cos(a)*w*.82,dy=sin(a)*h*.85;
    line(cx+dx*v,cy+dy*v,cx+dx*f,cy+dy*f,(.6+2.2*random(j)),j%3?secondary:tone,head*(1-d)*.94)
   }
   for(let j=0;j<5;j++){
    const u=((clock*1.7+j*.2)%1);
    const x=(j%2?u:1-u)*w;
    lens(x,h*(.12+random(j+7)*.69),size*.45,.44*sin(u*PI));
   }
   if(shot===2)for(let j=0;j<13;j++)line(0,h*((j*.074+clock)%1),w,h*((j*.074+clock)%1),1,tone,.14)
  }else if(i===2){
   for(let j=0;j<4;j++){
    const u=(clock*1.3+j*.25)%1,a=TAU*random(j+Math.floor(clock*1.3+j*.25)+shot*24);
    const dx=cos(a)*w*.76,dy=sin(a)*h*.81;
    if(u<.37)bolt(cx+dx,cy+dy,cx+dx*.24,cy+dy*.26,j*83+Math.floor(clock*14),2.05,unit((.37-u)*3.7))
   }
   for(let j=0;j<85;j++){
    const x=random(j+9)*w,y=((random(j+170)+t*7)%1)*h;
    line(x,y,x-14,y+34,.85,tone,.27)
   }
  }else{
   for(let j=0;j<22;j++){
    const a=-PI+.142*j+t*.15,s=sin(a),r=cos(a);
    const f=clock*.72+j*.57;
    line(cx+r*size*.19,cy+s*size*.19,cx+r*h,cy+s*h,1+5*random(j),tone,(.5+.5*sin(f))*.055)
   }
   for(let j=0;j<(low?36:86);j++){
    const u=(t*1.7+random(j))%1,ang=j*2.4+u*3.1;
    const x=cx+w*(.24+random(j+10)*.46)*sin(ang),y=h*(1.15-1.45*u);
    const r=2+random(j+1)*6;
    line(x,y,x-4*cos(ang),y+2*r,r*.34,tone,sin(u*PI));point(x,y,r*3,secondary,.9*sin(u*PI))
   }
  }
  for(let j=0;j<(low?22:58);j++){
   const a=2.4*j,depth=(random(200+j)+t*(.52+random(j+7)))%1;
   const radius=.18+depth*depth*.95;
   const x=cx+cos(a)*radius*w*.68+sin(t*8+j)*18,y=cy+sin(a)*radius*h*.78;
   point(x,y,2+depth**3*18,j%2?secondary:tone,.82*sin(depth*PI))
  }
  if(hit>.01)lens(cx,cy,hit*w*.85,hit*.8);
  c.restore();
  if(i===0||i===3)for(let j=0;j<(low?8:16);j++){
   const u=(random(j)+clock*(.12+.27*random(j+24)))%1;
   const alt=random(j+50),x=w*(alt+.17*sin(u*5+j*13)),y=h*(i?1.12-1.23*u:1.22*u-.12);
   const z=.16+random(j+12)**3*1.04;
   if(Math.abs(x-cx)<size*.22&&Math.abs(y-cy)<size*.3)continue;
   foliage(x,y,z,j+u*4+sin(clock+j),j+clock*2)
  }
 }
}

// 各镜头注视点、起止倍率。竖屏跟随主体横向构图，横屏留住眼神与运动方向。
const lenses=[
 [[.55,.49,1.32,1.02],[.54,.55,1,1.17],[.66,.43,1.17,1.03],[.50,.28,1.16,1]],
 [[.48,.53,1.44,1.06],[.46,.47,1,1.25],[.57,.35,1.1,1.56],[.51,.43,1,1.22]],
 [[.57,.48,1.51,1.02],[.51,.35,1.16,1],[.39,.42,1.04,1.28],[.52,.42,1.17,1.01]],
 [[.5,.5,1.45,1],[.68,.31,1.05,1.26],[.61,.27,1.18,1.02],[.5,.31,1.28,1]]
];
function shotArt(c,img,i,j,w,h,p){
 const [x,y,start,end]=lenses[i][j];
 const q=1-(1-unit(p))**(j===3?3.5:2),size=(img.naturalWidth*.5-10);
 const z=lerp(start,end,q),r=Math.max(w,h)*z,slack=.08*sin(PI*p);
 const dx=unit(x+(j===2?.11:-.06)*(q-.5)),dy=unit(y+slack*(i%2?-.67:.88));
 const left=Math.min(0,Math.max(w-r,w*.5-dx*r)),top=Math.min(0,Math.max(h-r,h*.44-dy*r));
 c.drawImage(img,j%2*img.naturalWidth*.5+5,(j>>1)*img.naturalHeight*.5+5,size,size,left,top,r,r);
}
// 独立动作格。飞行主角带动三次切镜中的一次，机车轨迹按抛物线落地。
function crossing(c,sprites,i,w,h,p){
 if(!sprites||p<0||p>1)return;
 const span=Math.min(w,h),clock=unit(p),v=i===1?p*p*.38+p*.62:p;
 const index=i===1?[1,0,2,3][Math.min(3,Math.floor(v*4))]:[0,1,2,3,2,1][Math.floor(clock*(i===2?9:14))%6];
 const scale=(.50+v*.48)*span,flip=i===2;
 const x=lerp(-.5*scale,w+.55*scale,v),y=h*(i===1?.68-1.04*p*(1-p):i===2?.34+.25*p:.67-.37*v)-span*.04*sin(PI*p*3);
 c.save();if(flip){c.translate(w,0);c.scale(-1,1)}
 c.translate(x,y);c.rotate(i===1?.19*(p-.5):i===2?.21:-.095+.11*cos(p*TAU));
 const tone=tones[i],sz=sprites.naturalWidth/4;
 c.save();c.globalCompositeOperation='lighter';
 for(let k=0;k<6;k++){
  const d=(k-2.5)*scale*.032;
  const trail=c.createLinearGradient(-scale*1.1,0,0,0);
  trail.addColorStop(0,tone+'00');trail.addColorStop(.6,k%2?tone+'4a':highlights[i]+'55');trail.addColorStop(1,tone+'cf');
  c.strokeStyle=trail;c.lineWidth=k%2?.9:2.6;c.beginPath();
  c.moveTo(-scale*1.1,d+scale*.2*sin(p*11+k));c.quadraticCurveTo(-scale*.65,d*.45+scale*.1*sin(p*5),-scale*.15,d+.08*scale);c.stroke()
 }
 c.restore();
 const extra=i===1&&index===2?12:0;
 const top=[4,20,4,1][i],pad=[3,6,6,3][i];
 const sy=i*sz+top,sh=sz-top-pad;
 c.drawImage(sprites,index*sz+pad+extra,sy,sz-2*pad-extra,sh,scale*(-.5+extra/sz),scale*(-.5+top/sz),scale*(1-(2*pad+extra)/sz),scale*sh/sz);
 c.restore()
}
const bikes90=[
 [[0,57,626,552],[2,92,627,552],[0,77,616,616],[0,0,627,602]],
 [[8,44,619,537],[3,95,625,537],[5,45,625,610],[3,36,627,591]]
];
const bikeRims90=[
 [[[519,450,67]],[[524,450,67]],[],[[532,327,66]]],
 [[[115,434,65],[523,438,63]],[[104,433,64],[523,439,64]],[],[[117,486,67],[527,326,62]]]
];
/* 双骑追逐。以纵深区分两条车道，镜头跟随领先者，分别计算过弯倾角与腾空轨迹。 */
function race90(c,img,w,h,t,phase){
 const [pink,blue,city]=img,wide=w>h,s=Math.min(w,h);
 const q=unit(phase?(t-.652)/.183:(t-.297)/.229);
 const travel=unit((t-.297)/.538),velocity=(1.34*travel+travel*travel*1.85+sin(travel*PI)*.14);
 const landing=phase?Math.exp(-Math.abs(q-.84)*24)*sin(42*q):0;
 const bank=sin(q*PI)*(phase?-.03:.085)*(wide?1:.53);
 const horizon=h*(wide?.58:.51),floor=h-horizon;
 c.save();c.translate(w*.5,h*.5);c.rotate(bank);const zoom=phase?1.09+sin(q*PI)*.015:1.14+sin(q*PI)*.043; c.translate(0,landing*9);c.scale(zoom,zoom);c.translate(-w*.5,-h*.5);
 const bgH=horizon/.69,bgW=bgH*city.naturalWidth/city.naturalHeight,offset=((velocity+.055*sin(travel*14))*s)%(2*bgW);
 for(let j=0;j*bgW-offset<w;j++){
  const n=j*bgW-offset;
  c.save();c.translate(n+(j%2?bgW:0),0);if(j%2)c.scale(-1,1);
  c.drawImage(city,0,0,bgW+.9,bgH);c.restore()
 }
 const road=c.createLinearGradient(0,horizon,0,h);
 road.addColorStop(0,'#05082666');road.addColorStop(.43,'#201735');road.addColorStop(1,'#050816');
 c.fillStyle=road;c.fillRect(0,horizon,w,floor+2);
 for(let j=0;j<90;j++){
  const z=random(j),len=135+random(j+61)*s*.85,period=w+len;
  const x=w-((random(j+1)*period+s*velocity*(3.4+z*4))%period);
  c.fillStyle=j%3?'#48ceff':'#ff2fba';c.globalAlpha=.02+random(j+2)*.19;
  c.fillRect(x,horizon+z*floor,len,z**3*8+1);
 }
 c.globalAlpha=1;
 for(let j=0;j<3;j++){
  const z=[0,.55,.96][j],y=horizon+floor*z;
  const step=s*(.52+z),start=-((4.8+z)*s*velocity)%step;
  c.fillStyle=j===2?'#ff49cc':'#93eeff';
  for(let x=start;x<w;x+=step)c.fillRect(x,y,step*.68,2+j);
 }
 for(let j=0;j<6;j++){
  const x=w-(velocity*s*3+j*(w+150)/6)%(w+150);
  c.fillStyle='#192148';c.fillRect(x,horizon-47,13,47);
  c.fillStyle=j%2?'#62ffff':'#ff69cb';c.fillRect(x-37,horizon-47,53,6)
 }
 const ride=(officer)=>{
  const sheet=officer?blue:pink,tint=officer?'#45deff':'#ff367d';
  const lane=officer?.22:.71;
  const gain=ease(.12,.85,q);
  const jump=phase?unit((q-(officer?.28:.06))/(officer?.67:.78)):0;
  const height=4*jump*(1-jump)*(officer?.11:.23)*s;
  const across=wide?officer?lerp(.14,.46,gain):lerp(.66,.71,gain):officer?lerp(.22,.34,gain):lerp(.56,.59,gain);
  const burst=phase?(officer?.30+.15*q:.55+(wide?.182:.08)*q):across;
  const x=w*(burst+.022*sin(t*42+(officer?1:0)));
  const base=horizon+lane*floor,y=base-height+sin(q*66)*1.35;
  const size=s*(officer?.61:.751)*(wide?1:.82)*(1-(wide?.235:.089)*sin(PI*jump));
  const pose=height>20?3:phase?1:(officer?q<.41?1:q<.78?2:0:q<.24?0:q<.68?2:1);
  const cell=sheet.naturalWidth/2;
  const [left,top,right,bottom]=bikes90[officer?1:0][pose];
  const ratio=size/(right-left),width=size,high=(bottom-top)*ratio;
  const src=[(pose%2)*cell+left,(pose>>1)*cell+top,right-left,bottom-top];
  const wheels=bikeRims90[officer?1:0][pose];
  const tireY=y-high*.45;
  c.save();c.globalCompositeOperation='lighter';
  const beam=c.createLinearGradient(x-size*1.26,0,x-size*.25,0);
  beam.addColorStop(0,tint+'00');beam.addColorStop(.76,tint+'48');beam.addColorStop(1,tint+'de');
  for(let j=0;j<5;j++){
   c.lineWidth=j===1?8:2;c.strokeStyle=beam;c.beginPath();c.moveTo(x-size*1.26,tireY+height*.38+sin(t*25+j)*21);
   c.quadraticCurveTo(x-size*.86,tireY+height*.19,x-size*.28,tireY+j*4);c.stroke()
  }
  if(officer){
   c.globalAlpha=.29+.52*Math.abs(sin(t*96));c.fillStyle=tint;c.fillRect(x+size*.19,y-high*.53,size*.53,2)
  }
  c.restore();
  const radiance=c.createRadialGradient(x,base,0,x,base,size*.56);
  radiance.addColorStop(0,tint+'96');radiance.addColorStop(1,tint+'00');
  c.fillStyle=radiance;c.fillRect(x-size*.58,base-13,size*1.16,52);
  c.save();c.translate(x,base);c.scale(1,-.26);c.globalAlpha=.22*(1-height/s);
  c.drawImage(sheet,...src,-width/2,-high,width,high);c.restore();
  c.save();c.translate(x,y);c.rotate((jump-.5)*.62*sin(PI*jump)+.009*sin(q*19));c.drawImage(sheet,...src,-width/2,-high,width,high);
  c.save();c.scale(ratio,ratio);c.translate(-(right+left)/2,-bottom);
  for(const [cx,cy,r] of wheels){
   c.save();c.translate(cx,cy);c.globalCompositeOperation='lighter';c.lineCap='round';
   for(let n=0;n<3;n++){
    const rad=t*233+n*TAU/3;
    c.beginPath();c.arc(0,0,r,rad,rad+1.16);c.strokeStyle=tint+'92';c.lineWidth=3;c.stroke();
    c.beginPath();c.arc(0,0,r*.96,rad,rad+.34);c.strokeStyle='#fffcddbc';c.lineWidth=2;c.stroke()
   }
   c.restore()
  }
  c.restore();c.restore();
  if(height<10&&(pose===2||phase))for(let k=0;k<24;k++){
   const a=(t*27+random(k))%1;c.fillStyle=k%2?tint:'#ffe1a6';c.globalAlpha=1-a;
   c.fillRect(x-size*(.28+.46*a),base-s*.13*random(k)*4*a*(1-a),3+14*a,1+random(k))
  }
  c.globalAlpha=1
 };
 ride(true);ride(false);
 for(let j=0;j<16;j++){
  const x=(w+470)*(1-((velocity*2.8+random(j))%1))-320;
  c.fillStyle=j%2?'#4ceaff94':'#f23cffaa';c.fillRect(x,h-77+random(j+14)*80,320,2+random(j)*9)
 }
 c.restore()
}
// 近景、第一人称、并道跟拍、俯拍、擦地、腾空、反打。连续跟拍段按同一时钟推进。
const chaseCuts90=[0,.156,.231,.297,.526,.568,.612,.652,.726,.776,.835,1];
const chaseAngles90=[
 [.69,.248,1.02,1.31,.03,-.033],
 [.54,.297,1.25,1.04,-.032,.026],
 [.547,.438,1.28,1,-.08,.076],
 null,
 [.59,.43,1.07,1.20,-.05,.18],
 [.61,.38,1,1.16,.08,-.066],
 [.40,.53,1,1.22,.07,-.015],
 null,
 [.575,.31,1.12,1,-.075,.04],
 null,
 [.596,.233,1,1.12,.014,-.015]
];
function chaseShot90(c,img,actors,w,h,t){
 const camera=Math.max(0,Math.min(10,chaseCuts90.findIndex(s=>s>t)-1));
 const n=t>=1?10:camera;
 const p=unit((t-chaseCuts90[n])/(chaseCuts90[n+1]-chaseCuts90[n]));
 const motion=actors?.slice(0,3).every(Boolean);
 const coords=chaseAngles90[n];
 if(!coords&&motion){race90(c,actors,w,h,t,n>=7);return}
 const other=[2,4,6,8].includes(n)&&actors?.[3];
 const film=other?actors[3]:img;
 const cell=(other?[0,1,1,0,2,0,0,0,3,0,0]:[0,1,1,2,2,2,2,3,3,3,3])[n];
 const [x,y,start,end,r1,r2]=coords||[.5,.38,1.19,1,.06,-.02];
 const u=n===0?ease(.3,1,p):n===10?ease(0,.9,p):p*(1.45-.45*p);
 const theta=lerp(r1,r2,u)+sin(t*183)*.003;
 const side=film.naturalWidth/2,R=Math.max(w,h)*lerp(start,end,u);
 // 极宽屏俯拍和仰拍时，保留整条线路，两边同时显示两人的反应。
 if((n===4||n===8)&&w>h*1.38&&other){
  const mid=w*(.5+.04*(u-.5)),panel=Math.min(w*.66,h*(.90+.04*sin(p*PI))),slope=h*.078;
  const a=mid-panel*.5,b=mid+panel*.5;
  c.save();
  for(let k=0;k<2;k++){
   const cx=k?(w+b)*.5:a*.5,size=Math.max(w*.38,h)*(1.52+.13*(k?u:1-u));
   c.save();c.beginPath();c.rect(k?mid:0,0,w*.5+Math.abs(mid-w*.5),h);c.clip();
   c.drawImage(img,(k?0:side)+4,4,side-8,side-8,cx-size*(k?.69:.55),Math.min(0,h*.44-size*(k?.22:.3)),size,size);
   c.fillStyle='#0b0a2390';c.fillRect(0,0,w,h);c.restore()
  }
  c.save();c.beginPath();c.moveTo(a+slope,0);c.lineTo(b+slope,0);c.lineTo(b-slope,h);c.lineTo(a-slope,h);c.closePath();c.clip();
  const d=panel+2*slope;
  c.drawImage(film,(cell%2)*side+4,side+4,side-8,side-8,mid-d*.5,n===4?h*.5-d*(.467+.025*u):h*.34-d*.318,d,d);
  c.restore();
  for(const edge of [a,b]){
   c.beginPath();c.moveTo(edge+slope,0);c.lineTo(edge-slope,h);c.strokeStyle=edge===a?'#86f9ff':'#ff9ee1';c.lineWidth=4;c.stroke()
  }
  c.restore();return
 }
 // 竖屏收束，两张脸始终同时保留，远景补足上方天际和下方路面。
 if(n===10&&h>w*1.23&&actors?.[2]){
  const d=w*(1.24+.09*u),x=w*.5-d*.59,top=Math.max(0,(h-d)*.36);
  const panorama=actors[2],street=h*panorama.naturalWidth/panorama.naturalHeight;
  c.drawImage(panorama,-(street-w)*(.61+u*.074),0,street,h);
  const edge=c.createLinearGradient(0,0,0,h);
  for(const [at,alpha] of [[0,'99'],[top/h,'ff'],[(top+d)/h,'ff'],[1,'7b']])edge.addColorStop(unit(at),'#070921'+alpha);
  c.fillStyle=edge;c.fillRect(0,0,w,h);
  c.drawImage(film,side+4,side+4,side-8,side-8,x,top,d,d);
  for(const [start,finish] of [[top,top+d*.09],[top+d,top+d*.22+d*.48]]){
   const shade=c.createLinearGradient(0,start,0,finish);shade.addColorStop(0,'#070921');shade.addColorStop(1,'#07092100');
   c.fillStyle=shade;c.fillRect(0,Math.min(start,finish),w,Math.abs(start-finish))
  }
  return
 }
 const bank=Math.abs(sin(theta)),extra=bank*(w/h+h/w)*.54;
 const span=R*(1+extra);
 const dx=unit(x+(n===4?.27:n===6?-.16:.065)*(u-.5));
 const dy=unit(y+(n===8?.19:n===4?-.16:n===6?-.25:.046)*(u-.5));
 const left=Math.min(-bank*h*.5,Math.max(w+bank*h*.5-span,w*.5-dx*span));
 const top=Math.min(-bank*w*.5,Math.max(h+bank*w*.5-span,h*.44-dy*span));
 c.save();c.translate(w*.5,h*.5);c.rotate(theta);c.translate(-w*.5,-h*.5);
 c.drawImage(film,cell%2*side+4,(cell>>1)*side+4,side-8,side-8,left,top,span,span);
 if(n===6){
  c.globalCompositeOperation='lighter';
  for(let z=0;z<54;z++){
   const f=(random(z)+p*2)%1;
   c.fillStyle=z%2?'#ff8023':'#fff1a1';c.globalAlpha=1-f;
   c.fillRect(left+span*(.43+.61*f),top+span*(.81-f*(random(z+4)*.38-.17)),8+14*f,1+random(z)*2)
  }
 }
 c.restore()
}
function paintScene(c,i){
 const fx=effects(c,i),row=cuts[i],low=WssMotion.eco();
 let vignette,width=0,height=0;
 return function draw(t,W,H,plate,sprites){
  const u=Math.min(W,H)/700,w=W/u,h=H/u;
  c.setTransform(u,0,0,u,0,0);c.lineJoin='round';c.lineCap='round';
  if(width!==w||height!==h){
   width=w;height=h;
   vignette=c.createRadialGradient(w*.5,h*.43,90,w*.5,h*.43,Math.hypot(w,h)*.63);
   vignette.addColorStop(0,'#04031400');vignette.addColorStop(.57,'#03031718');vignette.addColorStop(1,'#020213b0')
  }
  const j=t<row[1]?0:t<row[2]?1:t<row[3]?2:3;
  const p=unit((t-row[j])/((row[j+1]||1)-row[j]));
  const distance=Math.min(...(i===1?chaseCuts90.slice(1,-1):row.slice(1)).map(m=>Math.abs(m-t)));
  const hit=(1-unit(distance/(i===1?.011:.046)))**2;
  const move=(t-row[i===1||i===0?1:2]+.139)/.247;
  const sweep=i===1?0:unit(Math.min(move*4,(1-move)*4));
  if(i===1&&plate)chaseShot90(c,plate,sprites,w,h,t);
  else if(plate)shotArt(c,plate,i,j,w,h,p);
  else{
   const g=c.createRadialGradient(w/2,h/2,2,w/2,h/2,Math.max(w,h)*.81);
   g.addColorStop(0,highlights[i]+'88');g.addColorStop(.35,'#13162d');g.addColorStop(1,'#030611');c.fillStyle=g;c.fillRect(0,0,w,h);
  }
  c.fillStyle=vignette;c.fillRect(0,0,w,h);
  const opening=1-ease(0,i===1?.09:.16,t);
  c.fillStyle='rgba(4,5,20,'+Math.max(opening*.75,sweep*.59)+')';c.fillRect(0,0,w,h);
  if(sweep>0){
   // 动作切镜使用无角色的云层与光带，避免背景和前景出现两只相同的神兽。
   c.save();c.globalAlpha=ease(.05,.8,sweep);
   const sky=c.createLinearGradient(0,0,0,h);
   sky.addColorStop(0,['#071b23','#080b31','#0b0829','#1d041c'][i]);
   sky.addColorStop(.54,['#264855','#172863','#43316c','#99221d'][i]);
   sky.addColorStop(1,['#073337','#020419','#130c30','#2e0516'][i]);
   c.fillStyle=sky;c.fillRect(0,0,w,h);
   c.globalCompositeOperation='lighter';
   for(let k=0;k<10;k++){
    const x=w*(.5+.76*sin(k*11+move*1.7)),y=h*random(k+16);
    const beam=c.createRadialGradient(x,y,1,x,y,h*.56);beam.addColorStop(0,tones[i]+'26');beam.addColorStop(1,tones[i]+'00');
    c.fillStyle=beam;c.fillRect(x-h*.56,y-h*.56,h*1.12,h*1.12)
   }
   for(let k=0;k<42;k++){
    const x=w*((random(k)+move*1.7)%1),y=random(k*3)*h;
    c.fillStyle=k%2?tones[i]:highlights[i];c.globalAlpha=sweep*.25*random(k);
    c.fillRect(i===2?w-x:x,y,w*(.06+random(k)*.54),k%4?1:4)
   }
   c.restore()
  }
  fx(w,h,t,j,p,hit,low);
  if(i!==1)crossing(c,sprites,i,w,h,move);
  if(hit>.01){
   c.save();c.globalCompositeOperation='lighter';c.globalAlpha=hit*(sweep?.18:.42);
   c.fillStyle=tones[i];c.fillRect(0,0,w,h);c.restore()
  }
  if(t>.955){
   c.save();c.globalAlpha=ease(.955,1,t);c.fillStyle='#050816';c.fillRect(0,0,w,h);c.restore()
  }
 }
}
function play(i,count=0){
 if(cancel||WssMotion.reduced()||document.hidden||!names[i])return Promise.resolve(true);
 warm(i);
 return new Promise(resolve=>{
  const box=document.createElement('dialog'),owner=PROFILE,eco=WssMotion.eco();
  box.id='ritual90';box.dataset.style=i;box.style.setProperty('--tone',tones[i]);box.setAttribute('aria-label',titles[i]);
  box.innerHTML='<canvas aria-hidden="true"></canvas><header><strong>'+Draw89.model(i).name+'</strong><button type="button">跳过</button></header><div class="turn90" aria-hidden="true">'+Draw89.art(i)+'</div><footer><small>'+['史诗','传说','神话','至臻'][i]+'　·　'+(count?count+' 抽':'演出预览')+'</small><strong>'+titles[i]+'</strong><span>'+(count?'奖励已入账':'不消耗道具')+'</span></footer>';
  document.body.append(box);
  const canvas=box.querySelector('canvas'),ctx=canvas.getContext('2d',{alpha:false}),card=box.querySelector('.turn90'),caption=box.querySelector('footer');
  let id=0,done=false,last=0,start=0,plate=null,sprites=null;
  const finish=(fast=true)=>{
   if(done)return;
   done=true;cancel=null;cancelAnimationFrame(id);document.removeEventListener('visibilitychange',hidden);
   box.close();box.remove();resolve(fast)
  };
  const hidden=()=>{if(document.hidden)finish()};
  cancel=finish;document.addEventListener('visibilitychange',hidden);
  box.querySelector('button').onclick=()=>finish();box.oncancel=e=>{e.preventDefault();finish()};
  box.onclose=()=>finish();
  if(!ctx){finish();return}
  canvas.addEventListener('contextlost',()=>finish(),{once:true});
  const draw=paintScene(ctx,i),duration=i===1?(count===1?8310:count===10?9570:10700):(count===1?3930:count===10?4820:count===128?5580:5900)+[80,0,230,480][i];
  let wait=0,failed=false;
  load(names[i]).then(a=>{plate=a;failed=!a});
  if(i===1)Promise.all(['jinx','cait','city','angles'].map(load)).then(a=>sprites=a);
  else load('flight').then(a=>sprites=a);
  function frame(now){
   if(done)return;
   if(owner!==PROFILE||WssMotion.reduced()||(count&&currentTab!=='gacha')){finish();return}
   if(!wait)wait=now;
   if(!start&&((plate&&(i!==1||sprites))||failed||now-wait>2200))start=now;
   const t=start?unit((now-start)/duration):0;
   if(!last||now-last>=(eco?34:15)||t===1){
    last=now;
    const w=box.clientWidth,h=box.clientHeight,ratio=Math.min(2,devicePixelRatio||1,Math.sqrt((eco?495000:2073600)/Math.max(1,w*h)));
    if(!w||!h){id=requestAnimationFrame(frame);return}
    if(canvas.width!==Math.ceil(w*ratio)||canvas.height!==Math.ceil(h*ratio)){
     canvas.width=Math.ceil(w*ratio);canvas.height=Math.ceil(h*ratio)
    }
    const phase=i===1?t*1.97:t,enter=ease(0,.099,phase),exit=ease(.095,.176,phase),out=i===1?ease(.846,.886,t):ease(.73,.815,t);
    card.style.opacity=String(1-exit);
    card.style.transform='perspective(950px) translateY('+((1-enter)*23-exit*16)+'%) rotateZ('+((1-enter)*-22+exit*11)+'deg) rotateY('+(-81+enter*85+exit*75+3*sin((now-wait)/200))+'deg) scale('+(.61+enter*.4+exit*.96)+')';
    caption.style.opacity=String(out*(1-ease(.945,.994,t)));
    caption.style.transform='translateY('+(1-out)*24+'px)';
    try{draw(t,canvas.width,canvas.height,plate,sprites)}
    catch(error){console.error(error);finish();return}
   }
   if(t===1)finish(false);else id=requestAnimationFrame(frame)
  }
  try{box.showModal();frame(performance.now())}catch{finish()}
 })
}
return {play,warm,stop(){cancel?.()},titles}
})();
