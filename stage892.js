/* 第十二响 · 以章内秒数驱动镜头、机关和前景，跳转时无需重演。 */
window.FilmStage892=(()=>{
'use strict';
const locations={
 crane:'crane',lock:'lock',ticket:'ticket',map:'map',rope:'rope',ledger:'ledger',dial:'dial',gems:'gems',letters:'letters',bell:'bell',
 clock:'clock', roofs:'roofs', port:'port', salon:'salon', bridge:'bridge',
 archive:'archive', machine:'machine', gate:'gate', storm:'storm', dawn:'dawn',
 river:'city',hall:'palace89',field:'field891',temple:'pavilion891'
};
// Each take has its own direction, speed and framing. t, plate, camera, depth.
const cuts=[
 [[0,'clock',1,1],[3.4,'roofs',1,2],[7.26,'river',1,1],[9.6,'clock',-1,0]],
 [[0,'roofs',1,2],[2.78,'bridge',1,2],[6.3,'roofs',-1,2],[9.6,'port',-1,1]],
 [[0,'port',1,1],[3.3,'bridge',-1,0],[4.22,'port',1,2],[10.3,'salon',1,1]],
 [[0,'salon',1,1],[4.8,'salon',-1,2],[8.29,'salon',1,0]],
 [[0,'salon',-1,1],[4.42,'port',1,2],[6.48,'salon',1,0]],
 [[0,'salon',1,2],[4.33,'salon',-1,0],[7.64,'salon',-1,2]],
 [[0,'salon',-1,1],[5.5,'salon',1,2],[9,'river',1,1]],
 [[0,'archive',1,1],[6.17,'salon',-1,2],[10.6,'bridge',1,0]],
 [[0,'bridge',1,0],[3.93,'port',-1,1],[5.85,'bridge',-1,2],[10.32,'port',1,1]],
 [[0,'port',-1,2],[3.7,'bridge',1,1],[8.1,'storm',1,0]],
 [[0,'bridge',1,2],[2.9,'storm',-1,1],[5.93,'bridge',-1,2],[8.94,'port',1,1]],
 [[0,'storm',1,1],[4.73,'bridge',-1,2],[6.82,'port',1,1]],
 [[0,'archive',1,0],[3.94,'archive',-1,2],[6.72,'hall',1,1],[9,'machine',-1,2]],
 [[0,'machine',-1,1],[4.91,'archive',1,1],[6.25,'machine',1,2],[9.7,'clock',-1,1]],
 [[0,'machine',1,2],[3.4,'hall',1,1],[7.63,'machine',-1,0]],
 [[0,'archive',-1,2],[4.37,'temple',1,1],[6.51,'river',-1,0],[9.8,'port',1,1]],
 [[0,'river',1,1],[3.61,'temple',-1,1],[7.08,'gate',1,0],[9.69,'roofs',1,2]],
 [[0,'roofs',-1,0],[3.25,'gate',1,2],[5.7,'roofs',1,2],[8.33,'gate',-1,1]],
 [[0,'gate',1,1],[1.84,'gate',-1,0],[5.33,'roofs',-1,2],[9.29,'gate',1,2]],
 [[0,'gate',1,2],[2.55,'machine',-1,1],[5.16,'gate',-1,0],[9.7,'gate',1,2]],
 [[0,'gate',1,2],[2.48,'bridge',1,0],[5.12,'storm',-1,1],[7.68,'bridge',1,2]],
 [[0,'storm',-1,0],[4.29,'port',1,1],[6.61,'storm',1,2],[9.74,'bridge',-1,1]],
 [[0,'clock',1,1],[3.85,'storm',-1,2],[6.57,'machine',1,1],[8.48,'clock',-1,0],[10.18,'dawn',1,0]],
 [[0,'dawn',-1,0],[3.4,'dawn',1,1],[7.39,'dawn',-1,2],[10,'dawn',1,0]]
];
// Narrative inserts replace wide shots only between the existing acting exposures.
const details={
 0:[[9.1,12,'crane']],
 2:[[8.49,10.3,'lock']],
 4:[[4.42,6.48,'ticket']],
 6:[[8.95,10.52,'map']],
 7:[[0,1.91,'map'],[5.99,7,'ticket']],
 8:[[3.9,5.85,'map']],
 9:[[0,3.7,'map']],
 11:[[4.64,6.82,'rope'],[10.77,12,'crane']],
 12:[[0,1.57,'crane'],[6.68,9.08,'ledger'],[9.08,12,'dial']],
 13:[[4.91,7.35,'dial']],
 14:[[3.28,7.63,'gems'],[7.63,9.28,'dial']],
 15:[[4.37,6.51,'letters'],[6.51,9.8,'crane']],
 18:[[5.33,6.83,'lock']],
 22:[[6.7,8.48,'bell']]
};
function insert(c,w,h,idx,s){
 const item=details[idx]?.find(([a,b])=>a<=s&&s<b);
 if(!item)return false;
 const [a,b,id]=item,im=request(id).im;
 if(!im.naturalWidth)return false;
 const f=(s-a)/(b-a),v=smooth(f),v2=idx%2?v:1-v;
 const zoom=1.015+.133*v2,ratio=zoom*Math.max(w/im.naturalWidth,h/im.naturalHeight);
 const bw=ratio*im.naturalWidth,bh=ratio*im.naturalHeight;
 c.drawImage(im,(w-bw)*(.28+.48*v),(h-bh)*(.66-.31*v),bw,bh);
 setFrame(c,w,h);
 if(id==='dial'||id==='lock'||id==='gems'){
  gear(c,1580-126*v,100,247,s*.74,32);
  gear(c,91-180*v,781,196,-s*.71,28);
  if(id==='gems'){
   const i=Math.min(3,Math.floor(f*4));
   glow(c,334+312*i,501,299,['#50ff83aa','#2adeffee','#bd69ffcf','#ffbf3cd9'][i])
  }
  if(id==='lock'&&idx===2)glow(c,800,449,185+v*670,'#ffe6a5ad')
 }else if(id==='bell'){
  const p=smooth(f*1.82);
  glow(c,810,382,202+p*840,'#fff7cf');
  for(let i=0;i<5;i++){
   const z=(p*1.7+i*.2)%1;
   c.beginPath();c.arc(810,382,1000*z,0,turn);c.lineWidth=13*(1-z);c.strokeStyle='#ffeda0ae';c.stroke()
  }
 }else if(id==='map'){
  const x=230+1050*v,y=460+163*Math.sin(4*v);
  c.beginPath();c.moveTo(230,460);
  for(let j=0;j<=v*84;j++)c.lineTo(230+j*12.5,460+163*Math.sin(4*j/84));
  c.strokeStyle='#c23526';c.lineWidth=9;c.setLineDash([14,10]);c.stroke();
  glow(c,x,y,106,'#fff6c4')
 }else if(id==='ticket'||id==='crane'||id==='rope'){
  for(let i=0;i<44;i++){
   const x=1820-((i*177+s*467)%2010),y=336+395*Math.sin(i+s*.88);
   c.fillStyle=i%3?'#ffdc9ccc':'#cef6ff99';c.fillRect(x,y,3+(i%6)*2,2.2)
  }
 }else if(id==='letters'||id==='ledger'){
  glow(c,1050-v*830,625,510,'#ffd9647d')
 }
 c.restore();return true
}
const pool=new Map(),pi=Math.PI,turn=pi*2;
const clamp=x=>Math.min(1,Math.max(0,x)),smooth=x=>clamp(x)**2*(3-2*clamp(x));
const url=id=>'ink/'+locations[id]+(['river','temple','field','hall'].includes(id)?'':'892')+'.webp';
function request(id){
 if(!pool.has(id)){
  const im=new Image();im.decoding='async';im.src=url(id);
  pool.set(id,{im,ready:im.decode().catch(e=>{if(pool.get(id)?.im===im)pool.delete(id);throw e})});
 }
 const item=pool.get(id);pool.delete(id);pool.set(id,item);
 while(pool.size>8)pool.delete(pool.keys().next().value);
 return item
}
function preload(chapter){
 const list=new Set(cuts[chapter].map(row=>row[1]));
 for(const row of details[chapter]||[])list.add(row[2]);
 if(cuts[chapter+1])list.add(cuts[chapter+1][0][1]);
 return Promise.all(Array.from(list,id=>request(id).ready))
}
function shot(idx,s){
 const list=cuts[idx];let i=0;
 while(i+1<list.length&&list[i+1][0]<=s)i++;
 const [start,id,dir,depth]=list[i],span=(list[i+1]?.[0]||12)-start;
 const f=clamp((s-start)/span),v=.57*smooth(f)+.43*f;
 return {id,idx,dir,depth,f,v,s,t:idx*12+s,start,span}
}
function path(c,p,fill,stroke,width=1){
 if(fill){c.fillStyle=fill;c.fill(p)}
 if(stroke){c.strokeStyle=stroke;c.lineWidth=width;c.stroke(p)}
}
function glow(c,x,y,r,color){
 const g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,color);g.addColorStop(1,'#ff9c3b00');
 c.fillStyle=g;c.fillRect(x-r,y-r,2*r,2*r)
}
function lantern(c,x,y,r,a){
 c.save();c.translate(x,y);c.rotate(a);c.scale(r,r);
 c.fillStyle='#311e2b';c.fillRect(-2,-460,4,440);
 glow(c,0,5,124,'#ff9a2799');
 const g=c.createLinearGradient(-43,0,43,0);
 ['#590e24','#ef421b','#ffbe49','#da281a','#57091d'].forEach((k,i)=>g.addColorStop(i/4,k));
 c.beginPath();c.ellipse(0,0,42,51,0,0,turn);c.fillStyle=g;c.fill();
 c.strokeStyle='#932113a8';c.lineWidth=1.8;
 for(let j=0;j<3;j++){c.beginPath();c.ellipse(0,0,10+j*12,50,0,0,turn);c.stroke()}
 for(const k of [-1,1]){
  c.fillStyle='#452033';c.fillRect(-22,45*k-5,44,10);c.fillStyle='#ffc46e';c.fillRect(-21,42*k,42,2)
 }
 c.translate(0,48);c.rotate(a*1.6);
 c.fillStyle='#ffba43';c.fillRect(-2,0,4,18);c.fillRect(-6,16,12,5);
 for(let j=-2;j<=2;j++){c.fillStyle=j%2?'#a31329':'#f24c22';c.fillRect(j*3,21,3,36+j*j)}
 c.restore()
}
function gear(c,x,y,r,a,teeth){
 c.save();c.translate(x,y);c.rotate(a);c.scale(r/200,r/200);
 const metal=c.createLinearGradient(-150,-150,130,180);
 ['#412232','#bc6c38','#ffde83','#653126','#e6a34a'].forEach((col,i)=>metal.addColorStop(i/4,col));
 const rim=new Path2D();
 for(let i=0;i<teeth;++i)for(const [p,d] of [[0,183],[.13,204],[.56,204],[.69,183]]){
  const rad=turn*(i+p)/teeth;rim.lineTo(d*Math.cos(rad),d*Math.sin(rad))
 }
 rim.closePath();rim.moveTo(155,0);rim.arc(0,0,155,0,turn);
 c.fillStyle=metal;c.fill(rim,'evenodd');path(c,rim,null,'#32161f',3);
 c.strokeStyle='#ffda77';c.lineWidth=3;c.beginPath();c.arc(0,0,172,0,turn);c.stroke();
 for(let j=0;j<8;j++){
  c.rotate(pi/4);c.fillRect(17,-8,141,16);c.fillStyle='#451f27';c.fillRect(128,-4,20,8);c.fillStyle=metal
 }
 c.beginPath();c.arc(0,0,45,0,turn);c.fill();c.beginPath();c.arc(0,0,24,0,turn);c.fillStyle='#351c2a';c.fill();c.restore()
}
function cards(c,s,idx){
 const clk=s+idx*1.9;
 for(let i=0;i<4;i++){
  const f=(clk*.34+.25*i)%1,z=.38+f*1.3;
  c.save();c.translate(1980-f*2380,665-Math.sin(f*pi)*(185+121*(i%3)));
  c.rotate(.7*Math.sin(f*9+i)+f*3);c.scale(z*Math.cos(f*12+i),z);
  const p=new Path2D();p.roundRect(-38,-58,76,116,6);
  const back=Math.cos(f*12+i)<0;
  path(c,p,back?'#3e1221':'#ffeac0','#452033',2);
  c.strokeStyle='#d9934b';c.lineWidth=2;c.strokeRect(-32,-52,64,104);
  c.fillStyle=back?'#ffca78':i%2?'#15192e':'#ba2440';
  c.font='48px '+window.WssLetter.face;c.textAlign='center';c.textBaseline='middle';c.fillText(back?'✧':['♦','♠','♥','♣'][i],0,1);c.restore()
 }
}
function tide(c,t,s,idx,front){
 const surge=idx===21?smooth((s-5.85)/2.8):idx===9?smooth((s-3.3)/4):.22;
 const base=(front?916:814)-surge*(front?95:310);
 const g=c.createLinearGradient(0,base-55,0,960);g.addColorStop(0,'#5fcaccce');g.addColorStop(.37,'#0a507fd6');g.addColorStop(1,'#081733');
 for(let n=0;n<3;n++){
  const a=t*(1+n*.33),p=new Path2D();
  for(let x=-120;x<=1780;x+=13){
   const q=x*.009-a*2.77+n*8,y=base+n*37+(17+surge*27)*Math.sin(q)+Math.cos(x*.017+a*4)*17+5*Math.cos(x*.11-12*a);
   p.lineTo(x,y)
  }
  path(c,p,null,'#b2fcf2b0',6-n);p.lineTo(1780,1100);p.lineTo(-140,1100);path(c,p,g)
 }
}
function flock(c,t,dark){
 c.fillStyle=dark?'#090f1f':'#fff1b4';
 for(let i=0;i<11;i++){
  const x=((t*(95+i%4*21)+i*197)%2100)-250,y=205+i%4*36-102*Math.sin(t*.77+i),r=8+(i%5)*4;
  const a=Math.cos(t*(5+i%3)+i*.8);
  c.save();c.translate(x,y);c.scale(r,r);
  const p=new Path2D('M0 0 Q-.35 '+(-1.5*a)+' -1 '+(-a)+' Q-.4 '+(-.51*a)+' 0 .26 Q.46 '+(-.65*a)+' 1.3 '+(-a)+' Q.48 '+(-1.25*a)+' 0 0');
  c.fill(p);c.restore()
 }
}
function setFrame(c,w,h){
 c.save();c.beginPath();c.rect(0,0,w,h);c.clip();
 c.scale(w/1600,h/900)
}
function behind(c,w,h,idx,s){
 const q=shot(idx,s),{id,t,v,f,dir,depth}=q;
 const im=request(id).im;
 if(!im.naturalWidth)return false;
 const fast=idx===1||idx===17||idx===20,impact=idx===19?Math.max(0,1-Math.abs(s-9.8)*3):0;
 const yaw=(dir>0?v:1-v),move=depth===2?1-v:v;
 const z=1+depth*.012+move*(fast?.045:.036);
 const roll=(v-.5)*dir*(fast?.068:.018)+impact*.021*Math.sin(t*61);
 const k=Math.max((w+h*Math.abs(roll))/im.naturalWidth,(h+w*Math.abs(roll))/im.naturalHeight)*z;
 const x=(w-im.naturalWidth*k)*(.14+.72*yaw),y=(h-im.naturalHeight*k)*(.25+.5*move);
 c.save();c.translate(w/2,h/2);c.rotate(roll);c.translate(-w/2,-h/2);
 c.drawImage(im,x,y,im.naturalWidth*k,im.naturalHeight*k);
 c.restore();
 setFrame(c,w,h);
 if(id==='roofs'||id==='river'||id==='port'||id==='clock'||id==='bridge'){
  for(let i=0;i<13;i++){
   const x=(197*i+2500-360*dir*v+14*Math.sin(t+i))%1830-115;
   const y=610-((i*179+t*(27+i*2))%735);
   lantern(c,x,y,.095+i%4*.035,.14*Math.sin(i+t*2))
  }
 }
 if(id==='gate'&&idx===19&&s>9.7){
  const a=smooth((s-9.7)/1.12);
  const sky=request('bridge').im;
  if(sky.naturalWidth){
   c.save();c.beginPath();c.rect(800-a*850,0,a*1700,900);c.clip();c.drawImage(sky,0,0,1600,900);c.restore()
  }
  glow(c,800,526,a*1250,'#fff9db')
 }
 if(id==='machine'||id==='archive'){
  const at=idx===19?Math.abs(s-3.13):t;
  gear(c,-80+yaw*300,720,354,at*.31,38);
  gear(c,305+yaw*300,368,187,-at*.589,20);
  if(id==='machine')gear(c,1620-120*yaw,125,269,-at*.42,29)
 }
 if(id==='salon'){
  c.fillStyle='#31122444';c.fillRect(0,0,1600,900);
  glow(c,1250-850*yaw,270,480,'#ffbc667c');
  if(idx===5){
   const a=smooth((s-3.2)/1.2)*(1-smooth((s-6.1)/.78));
   c.save();c.globalAlpha=a*.8;c.translate(1150-(s-4)*186,550+63*Math.sin(t*4));c.scale(1.45,1);
   path(c,new Path2D('M-170 -91L-30 -30L0 -3L120 -142L38 -20L110 12L48 6L-35 38Z'),'#10091c');c.restore()
  }
 }
 if(id==='dawn'||idx===17||idx===20)flock(c,t,id!=='dawn');
 if((idx<8||idx>11)&&id==='storm')tide(c,t,s,idx,false);
 if(id==='storm'||idx===20){
  const lightning=Math.max(0,Math.cos(t*3.9))**48;
  c.fillStyle='rgba(201,239,255,'+lightning*.43+')';c.fillRect(0,0,1600,900)
 }
 if(idx===22&&s>8.48&&s<10.5)glow(c,1350,242,200+1200*(s-8.48),'#ffe586');
 c.restore();return true
}
function front(c,w,h,idx,s){
 const {id,t,dir,v,depth}=shot(idx,s),speed=idx===1||idx===17?2:1;
 setFrame(c,w,h);
 const offset=v*dir*speed;
 if(id==='salon'||id==='archive'||id==='machine'||id==='hall'){
  if(id==='salon'&&(idx===3&&s>7||idx===6&&s>4||idx===5&&s>8))cards(c,s,idx);
  if(id==='machine')gear(c,dir>0?1710-240*v:-110+240*v,928,287,t*.45,32);
  if(id==='archive'&&idx===15){
   for(let j=0;j<10;j++){
    const a=(t*.24+j*.1)%1;
    c.save();c.translate(1880-a*2200,516+255*Math.sin(a*turn+j));c.rotate(a*9);c.scale(1,Math.cos(12*a));
    c.fillStyle='#ffdda2';c.fillRect(-68,-46,136,92);c.strokeStyle='#ab7042';c.lineWidth=3;
    c.beginPath();c.moveTo(-68,-44);c.lineTo(0,16);c.lineTo(68,-44);c.stroke();
    c.fillStyle='#c23424';c.beginPath();c.arc(0,13,10,0,turn);c.fill();c.restore()
   }
  }
 }else if(id==='storm'||id==='bridge'||idx===20){
  if(id==='storm'||idx===9)tide(c,t,s,idx,true);
  if(id==='storm'||idx>=19||idx===9||idx===10){
   c.lineWidth=1.7;c.strokeStyle='#cef6ff91';c.beginPath();
   for(let j=0;j<100;j++){
    const y=(j*57+t*(823+j%6*130))%1080-80,x=(j*269+2200-y*.32)%1850-80;
    c.moveTo(x,y);c.lineTo(x-7-j%8,y+21+j%8*2)
   }
   c.stroke()
  }
 }else if(id==='roofs'||id==='river'||id==='port'||id==='gate'||id==='clock'){
  if(idx!==19){
   for(let j=0;j<3;j++){
    const x=((j*840+2460-offset*940)%2420)-410;
    c.save();c.globalAlpha=1-smooth((430-Math.abs(x-800))/190);
    lantern(c,x,75+37*Math.cos(j*10)+37*depth,1.06+.31*j,.13*Math.sin(t*2.1+j));c.restore()
   }
  }
  if(id==='gate'&&idx===18){
   for(let j=0;j<4;j++){
    const x=((j*690+2760-offset*1290)%2760)-180;
    c.fillStyle='#120f1eee';c.fillRect(x,737,69,180);c.fillStyle='#a45830';c.fillRect(x-5,739,79,10);
    c.fillStyle='#291727';c.fillRect(x-9,725,87,14)
   }
  }
 }
 if(id==='dawn'||idx===16){
  for(let j=0;j<48;j++){
   const z=3+j%9,x=(2000+j*107+t*(79+z*6))%1950-166,y=(j*181+t*53+99*Math.cos(j+t))%1100-118;
   c.save();c.translate(x,y);c.rotate(t*1.8+j);c.scale(z,z*Math.cos(j+t*3.1));
   path(c,new Path2D('M-1 0Q-.8 -1.5 1.6 -.4L1.1 -.1L1.5 .4Q-.6 1 -1 0'),j%2?'#f7889ddb':'#ffdae0ef');c.restore()
  }
 }
 c.restore()
}
return {cuts,details,insert,preload,behind,front,clear:()=>pool.clear()}
})();
