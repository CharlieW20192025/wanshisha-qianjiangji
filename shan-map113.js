/* 万史山河 · 九州舆图。跨朝代的架空疆域，坐标单位为舆图像素。
 * 每个州按都城、西北起顺时针六郡排列，驿道双向。 */
(() => {
'use strict';
const W=1920,H=1240;
const nations=[
 ['大唐','唐','#fcb14e','陇右','李世民'],
 ['大汉','汉','#9bd65b','河朔','刘彻'],
 ['大明','明','#ff7065','燕云','朱棣'],
 ['大秦','秦','#72d3e3','关中','嬴政'],
 ['曹魏','魏','#98acff','中原','曹操'],
 ['大宋','宋','#ff9acc','齐鲁','赵匡胤'],
 ['蜀汉','蜀','#38dfa8','巴蜀','刘备'],
 ['西楚','楚','#dd9cff','荆襄','项羽'],
 ['东吴','吴','#ffe486','江东','孙权']
].map(([name,short,color,land,ruler])=>({name,short,color,land,ruler}));
const types=['平原','山地','水乡','关隘','草原'];
const sites=[
 ['武威',319,223,4],['敦煌',126,116,0],['张掖',367,95,4],['灵州',546,185,4],['金城',424,353,1],['西平',198,372,1],['玉门关',94,246,3],
 ['晋阳',908,244,0],['五原',684,99,4],['云中',947,122,4],['雁门关',1131,233,3],['上党',1031,353,1],['平阳',797,381,0],['朔方',694,237,4],
 ['北平',1434,229,0],['宣府',1237,141,4],['辽阳',1655,96,4],['山海关',1682,227,3],['直沽',1587,361,2],['河间',1374,379,0],['保定',1251,284,0],
 ['咸阳',441,555,0],['天水',223,471,1],['萧关',601,421,3],['潼关',648,582,3],['长安',521,687,0],['汉中',319,718,1],['陈仓',178,603,1],
 ['许昌',984,577,0],['洛阳',819,477,0],['邺城',1140,449,0],['陈留',1181,577,0],['汝南',1085,727,0],['宛城',853,694,0],['虎牢关',808,590,3],
 ['汴京',1359,563,0],['大名',1275,465,0],['济南',1497,488,2],['登州',1777,532,2],['密州',1615,624,1],['徐州',1408,708,0],['商丘',1248,688,0],
 ['成都',338,939,0],['阴平',167,813,1],['剑阁',407,817,3],['巴郡',558,899,1],['牂牁',548,1079,1],['建宁',306,1117,1],['越巂',162,1007,1],
 ['江陵',915,925,2],['襄阳',765,815,3],['江夏',1038,839,2],['柴桑',1127,971,2],['长沙',989,1082,2],['零陵',791,1141,1],['武陵',722,973,1],
 ['建业',1478,906,2],['寿春',1264,813,0],['广陵',1518,778,2],['吴郡',1662,915,2],['会稽',1566,1039,2],['建安',1386,1112,1],['豫章',1278,996,2]
].map(([name,x,y,t],id)=>({id,name,x,y,zone:Math.floor(id/7),terrain:types[t],links:[]}));
function connect(a,b){ sites[a].links.push(b);sites[b].links.push(a) }
for(let i=0;i<63;i+=7)for(let k=1;k<=6;k++){
 connect(i,i+k);connect(i+k,i+1+k%6);
}
[
 [2,8],[3,8],[3,13], [5,22],[4,22],[4,23],
 [9,15],[10,15],[10,20], [13,23],[12,23], [12,29],[11,29],[11,30],
 [20,30],[19,36],[19,37],[18,37],[18,38],
 [24,29],[24,34], [30,36],[31,36],[31,41],[32,41],
 [26,43],[26,44],[25,44],[25,45],[25,50],
 [33,50],[32,51],[32,57],[41,57],[40,58],[39,58],[39,59],
 [45,50],[45,55],[46,55],[46,54], [51,57],[52,62]
].forEach(([a,b])=>connect(a,b));

// 山川底稿。各帧共用相同的坐标系，海陆、边界、驿道与城池可独立重绘。
const INK='#09212a',GOLD='#fde1a2',SEA='#071f31';
const TAU=2*Math.PI,clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
const provinceLabels=[
 ['陇　右',280,291],['河　朔',921,312],['燕　云',1461,304],
 ['关　中',443,474],['中　原',986,507],['齐　鲁',1490,621],
 ['巴　蜀',350,1013],['荆　襄',916,996],['江　东',1418,983]
];
const ridges=[
 [65,57,231,88,7],[405,54,172,72,5],[104,305,181,85,8],[242,166,164,54,6],
 [332,320,201,84,9],[60,435,148,128,9],[245,534,147,88,6],[65,571,134,81,6],
 [555,280,155,55,5],[555,381,162,78,7],[887,67,147,57,6],[1031,205,138,82,6],
 [984,401,176,77,5],[1203,88,237,76,8],[1220,206,152,76,6],[1511,186,167,67,7],
 [1719,143,165,98,8],[1582,309,122,65,4],[1320,327,134,43,5],[1557,573,176,73,6],
 [744,482,148,88,6],[713,602,106,59,4],[311,648,361,99,15],[111,728,168,130,10],
 [240,788,135,61,7],[324,865,174,81,10],[539,806,139,76,7],[682,730,113,78,6],
 [812,759,135,66,5],[914,875,90,46,4],[1212,922,125,69,4],[125,937,138,94,8],
 [81,1072,121,99,5],[479,1007,134,76,7],[604,984,113,94,7],[357,1084,156,71,6],
 [450,1179,224,96,10],[714,1107,161,91,7],[889,1179,131,79,5],[1105,1094,196,107,10],
 [1274,1087,132,86,6],[1164,1170,161,64,5],[1489,1150,166,106,8],[1482,1058,118,81,5],
 [1658,990,112,68,5],[1815,1047,83,56,5],[1877,178,103,72,4]
];
const coast=[
 [15,113],[39,57],[180,22],[285,36],[499,12],[537,54],[752,19],[834,58],[1011,35],
 [1074,101],[1166,54],[1366,53],[1495,97],[1577,27],[1735,12],[1890,59],[1909,196],
 [1841,159],[1821,250],[1786,282],[1793,335],[1753,347],[1731,282],[1652,287],[1678,346],
 [1644,382],[1615,398],[1622,439],[1677,465],[1733,429],[1760,488],[1832,465],[1866,511],
 [1844,541],[1802,558],[1773,584],[1712,586],[1695,657],[1648,687],[1642,730],[1671,803],
 [1660,851],[1734,913],[1710,940],[1668,977],[1701,997],[1636,1059],[1609,1077],[1579,1127],
 [1541,1136],[1432,1211],[1302,1178],[1229,1193],[1158,1211],[1110,1190],[1024,1216],[918,1190],
 [834,1234],[690,1197],[599,1232],[539,1201],[402,1223],[349,1171],[222,1204],[130,1136],
 [52,1112],[71,1027],[26,988],[73,927],[49,808],[26,678],[56,625],[14,535],[36,449],
 [5,393],[48,300],[12,218]
];
const waterways=[
 [15,[[44,324],[181,323],[320,391],[467,317],[565,326],[633,167],[838,163],[871,193],[846,280],[748,363],[744,538],[924,527],[1039,514],[1173,492],[1447,420],[1617,405]]],
 [7,[[95,548],[313,573],[408,599],[590,586],[744,538]]],
 [6,[[1212,107],[1319,229],[1481,264],[1617,405]]],
 [19,[[23,764],[149,837],[241,1024],[426,989],[464,920],[557,941],[715,853],[855,927],[986,915],[1091,879],[1175,946],[1290,921],[1374,933],[1492,851],[1679,865]]],
 [8,[[146,699],[237,903],[306,950],[425,989]]],
 [8,[[322,750],[559,720],[696,806],[875,846],[965,869],[1091,879]]],
 [9,[[586,1145],[789,1061],[899,1019],[986,915]]],
 [8,[[985,1202],[980,1138],[922,1057],[899,1019]]],
 [7,[[1248,1185],[1193,1057],[1217,974],[1175,946]]],
 [10,[[760,682],[911,653],[1017,673],[1155,630],[1267,751],[1455,749],[1592,708],[1649,709]]]
];
function seeded(seed){return ()=>{seed=(1664525*seed+1013904223)>>>0;return seed/4294967296}}
function poly(points,closed=true){
 const p=new Path2D();for(const [x,y] of points)p.lineTo(x,y);
 if(closed)p.closePath();return p;
}
function line(c,p,color,width,dash=[]){
 c.strokeStyle=color;c.lineWidth=width;c.setLineDash(dash);c.stroke(p);
 if(dash.length)c.setLineDash([]);
}
function fill(c,p,color){c.fillStyle=color;c.fill(p)}
function ellipse(x,y,w,h,angle=0){
 const p=new Path2D();p.ellipse(x,y,w,h,angle,0,TAU);return p;
}
function colorwash(c,x,y,w,h,color){
 c.save();c.translate(x,y);c.scale(w,h);
 const g=c.createRadialGradient(0,0,0,0,0,1);
 g.addColorStop(0,color);g.addColorStop(1,color.slice(0,7)+'00');
 c.fillStyle=g;c.fillRect(-1,-1,2,2);c.restore();
}
function rough(points,random,strength=.17,res=5,closed=true){
 const out=[points[0]];
 function edge([x,y],[u,v]){
  const dx=u-x,dy=v-y;
  if(dx*dx+dy*dy<=res*res){out.push([u,v]);return}
  const s=(random()-.5)*strength*2;
  const m=[x+dx*.5+dy*s,y+dy*.5-dx*s];
  edge([x,y],m);edge(m,[u,v])
 }
 for(let i=1;i<points.length;i++)edge(points[i-1],points[i]);
 if(closed)edge(points.at(-1),points[0]);
 return out;
}
function coastLine(){
 const random=seeded(31),shore=poly(rough(coast,random,.135,4));
 for(const [x,y,w,h] of [[1795,1012,33,86],[1763,1113,8,12],[1711,1095,8,7],[1751,1002,6,9],
 [1784,850,7,15],[1733,962,5,9],[1731,716,12,18],[1679,739,9,4],[1822,593,7,7],[1808,364,8,11],
 [1662,428,7,5],[1840,300,10,23],[1621,1169,17,8],[1554,1193,13,6]]){
  shore.addPath(poly(rough(Array.from({length:9},(_,i)=>[x+w*Math.cos(i*TAU/9)+h*.37*Math.sin(i*TAU/9),y+h*Math.sin(i*TAU/9)]),random,.16,3)))
 }
 return shore;
}
function vessel(c,x,y,s,flip=1){
 c.save();c.translate(x,y);c.scale(s*flip,s);
 line(c,new Path2D('M-39 2l45 2 27-3M-21 7l41 0M-13 10h21'),'#8eddd2a6',1.4);
 fill(c,new Path2D('M-29 -7Q-2 0 28 -10L17 1L-17 1Z'),'#081b24');
 line(c,new Path2D('M-29 -7Q-2 0 28 -10M-18 -9L-1 -10M2 -4V-46M-12 -3V-34'),'#edc888',1.7);
 fill(c,new Path2D('M-10 -33Q5 -32 -6 -13L-16 -12Q-9 -19 -10 -33M4 -43Q16 -38 9 -12L-1 -11Q6 -19 4 -43'),'#ffdead');
 fill(c,new Path2D('M8 -42Q26 -32 23 -15L14 -13Q18 -29 8 -42M-15 -32Q-11 -26 -18 -14L-24 -15Z'),'#c48352');
 fill(c,new Path2D('M2 -46v-6l-19 3Z'),'#ff956c');c.restore();
}
function sea(c,random,shore){
 c.fillStyle=SEA;c.fillRect(0,0,W,H);
 colorwash(c,1740,634,500,620,'#36809291');colorwash(c,199,450,290,600,'#14717b80');
 for(let i=0;i<3000;i++){
  const x=random()*W,y=random()*H;
  if(x>390&&x<1430&&y>130&&y<1120)continue;
  const p=new Path2D();p.moveTo(x,y);p.bezierCurveTo(x+8,y-7,x+15,y+5,x+30,y-1);
  line(c,p,random()<.6?'#9cd6cc2a':'#03172352',1);
 }
 c.save();c.translate(0,7);line(c,shore,'#00151eb5',13);c.restore();
 for(const [w,a] of [[78,'#7ce3d210'],[56,'#7ce3d214'],[36,'#7ce3d21c'],[21,'#7ce3d227'],[7,'#ffd77b80']])line(c,shore,a,w);
 line(c,shore,'#ffe2a1',3.7);
 vessel(c,1843,833,.82);vessel(c,1776,796,.54,-1);vessel(c,1843,387,.66,-1);vessel(c,1690,1173,.72);
 c.font='italic 28px '+window.WssLetter.face;c.fillStyle='#cbe9df60';
 c.textAlign='center';c.fillText('東',1814,687);c.fillText('海',1813,724);
}

// 用山脊的左右受光面、短线皴和雾脚表现高差。
function mountain(c,x,y,w,h,rnd){
 c.save();c.translate(x,y);c.scale(w/80,h/80);
 const k=11*rnd()-6,top=[k,-77];
 const left=rough([top,[-10,-60],[-17,-49],[-34,-39],[-42,-21],[-62,-11],[-76,0]],rnd,.19,4,false);
 const right=rough([top,[16,-57],[16,-51],[29,-42],[38,-22],[53,-18],[78,1]],rnd,.21,4,false);
 const ridge=rough([top,[-2,-54],[9,-40],[4,-22],[21,-11],[17,3]],rnd,.22,4,false);
 const mass=poly([...left,...right.slice().reverse()]);
 const g=c.createLinearGradient(-20,-70,0,4);
 g.addColorStop(0,'#325556');g.addColorStop(.65,'#203c3b');g.addColorStop(1,'#21444900');
 fill(c,mass,g);
 const light=c.createLinearGradient(-16,-78,1,3);
 light.addColorStop(0,'#f2e9cf');light.addColorStop(.25,'#b5bbb0');light.addColorStop(.73,'#5b8e7d');light.addColorStop(1,'#5a887600');
 fill(c,poly([...left,...ridge.slice().reverse()]),light);
 c.save();c.clip(mass);
 for(let j=0;j<7;j++){
  const a=ridge[~~(rnd()*(ridge.length*.75))],s=(rnd()<.5?-1:1);
  const p=poly([a,[a[0]+s*(4+rnd()*5),a[1]+17],[a[0]+s*(17+rnd()*30),a[1]+36+rnd()*25]]);
  fill(c,p,s===-1?'#193a363d':'#a6ddc327')
 }
 if(h>53){
  const snow=poly([[k,-81],[-21,-55],[-7,-61],[-9,-51],[2,-62],[6,-57],[9,-56],[9,-63],[15,-55],[20,-62]]);
  fill(c,snow,'#f6ecdacc')
 }
 c.restore();
 line(c,poly(left,false),'#d8dac1ac',1.15);
 line(c,poly(right,false),'#0d302eee',1.2);
 line(c,poly(ridge,false),'#d3dfbf71',.7);
 c.restore();
}
function tree(c,x,y,size,rnd){
 c.save();c.translate(x,y);c.scale(size*.1,size*.1);
 fill(c,ellipse(2,-.5,5,1.9),'#102e3380');
 fill(c,new Path2D('M-4 -1l3 -4h-2l2 -4h-1l2 -5 3 6h-1l2 4H3L5 -1Z'),rnd()>.4?'#112f35':'#163a34');
 fill(c,new Path2D('M-4 -2L-1 -6H-3L-1 -9H-2L0 -14V-8L1 -7L-1 -6L0 -4Z'),rnd()>.5?'#6fa583':'#43857a');
 c.restore();
}
function relief(c,rnd){
 c.fillStyle='#486b5d';c.fillRect(0,0,W,H);
 colorwash(c,111,51,880,540,'#c28d56c0');
 colorwash(c,1041,122,780,302,'#aec680af');
 colorwash(c,808,580,708,334,'#c4ae64a2');
 colorwash(c,1214,1032,787,439,'#4e9f92cf');
 colorwash(c,332,951,767,365,'#196c6ad6');
 for(let i=0;i<480;i++){
  const x=rnd()*W,y=rnd()*H,w=rnd()*160;
  colorwash(c,x,y,w,w*(.2+rnd()*.6),rnd()>.5?'#edd18f45':'#03273842');
 }
 for(let i=0;i<1410;i++){
  const x=rnd()*W,y=rnd()*H,s=5+rnd()*24;
  const p=poly([[x-9,y],[x+s*.6,y-4],[x+s,y+1],[x+5,y+6]]);
  if(y>400&&y<985&&x>330&&x<1650){
   line(c,p,'#f7e0b222',.8);
   if(i%3===0)fill(c,p,'#d6a94925')
  }else line(c,poly([[x-4,y-4],[x,y],[x+1,y-5],[x+1,y],[x+6,y-5]],false),'#f7e0b240',1.1);
 }
 const woods=[];
 for(let i=0;i<275;i++){
  const x=rnd()*W,y=30+rnd()*1190;
  if(x<690&&y<300||x>575&&x<1430&&y<270)continue;
  const count=4+Math.round(rnd()*14),r=rnd()*49+23;
  colorwash(c,x,y,r+5,r*.65,'#0f423aa6');
  for(let j=0;j<count;j++){
   const k=(rnd()+rnd()-1)*r,y1=y+(rnd()+rnd()-1)*r*.54;
   woods.push([x+k,y1,5+rnd()*6])
  }
 }
 woods.sort((a,b)=>a[1]-b[1]).forEach(p=>tree(c,...p,rnd));
 for(const [x,y,w,h,count] of ridges){
  colorwash(c,x+12,y-h*.21,w*.73,h*.46,'#00252ad1');
  const peaks=[];
  for(let i=0;i<count;i++){
   const v=(i+rnd())/count-.5,peak=(1-Math.abs(v))*(.5+rnd()*.63)*h;
   peaks.push([x+v*w,y+rnd()*.27*h,peak*(.72+rnd()*.56),peak])
  }
  peaks.sort((a,b)=>a[1]-b[1]).forEach(p=>mountain(c,...p,rnd));
  colorwash(c,x-9,y+h*.08,w*.6,h*.26,'#d5e9d770');
 }
 for(let i=0;i<85;i++){
  const x=rnd()*W,y=38+rnd()*1162;
  colorwash(c,x,y,80+rnd()*135,rnd()*10+6,'#dfecdd4d')
 }
}
function waters(c,rnd){
 for(const [w,points] of waterways){
  const p=poly(rough(points,rnd,.105,5,false),false);
  line(c,p,'#091e2980',w+5);line(c,p,'#ced7a5c0',w+2.2);line(c,p,'#175060',w);
  line(c,p,'#348697',w*.56);line(c,p,'#b1ebe89c',1,[1,7,15,7,26,5]);
 }
 for(const [x,y,w,h] of [[963,974,49,28],[1198,951,17,57],[1550,940,27,19],[752,353,32,14],[359,347,32,14],[1384,806,39,15]]){
  const p=poly(rough(Array.from({length:11},(_,i)=>[x+w*Math.sin(i*TAU/11),y+h*Math.cos(i*TAU/11)]),rnd,.24,3));
  line(c,p,'#c9d6a2a0',2.5);fill(c,p,'#256777');
  for(let j=0;j<9;j++){
   const u=x-w*.62+rnd()*w*.75,v=y+(rnd()-.5)*h;
   line(c,poly([[u,v],[u+w*.44,v]],false),'#85d9da7a',.9)
  }
 }
}
function province(c){
 c.save();c.textAlign='center';c.textBaseline='middle';c.font='bold 48px '+window.WssLetter.face;
 for(const [s,x,y] of provinceLabels){
  c.fillStyle='#dfd7a736';c.fillText(s,x,y+2);
  c.fillStyle='#06262f7d';c.fillText(s,x,y);
 }
 c.restore();
}
// 沿共享边对坐标做一致扰动，保留相邻区域之间的接缝，边界随攻占实时重分。
function region(a){
 let points=[[0,0],[W,0],[W,H],[0,H]];
 for(const b of sites)if(a!==b){
  const ux=(a.x+b.x)*.5,uy=(a.y+b.y)*.5;
  const side=([x,y])=>(x-ux)*(b.x-a.x)+(y-uy)*(b.y-a.y);
  const next=[];
  for(let i=0;i<points.length;i++){
   const u=points[i],v=points[(i+1)%points.length],d=side(u),e=side(v);
   if(d<=0)next.push(u);
   if((d<0&&e>0)||(d>0&&e<0)){const t=d/(d-e);next.push([u[0]+(v[0]-u[0])*t,u[1]+(v[1]-u[1])*t])}
  }
  points=next;
 }
 const curve=[],edges=[];
 for(let i=0;i<points.length;i++){
  const [x,y]=points[i],[u,v]=points[(i+1)%points.length];
  const len=Math.hypot(u-x,v-y);if(len<.01)continue;
  const n=Math.max(1,Math.round(len/5)),arr=[];
  for(let j=0;j<=n;j++){
   const m=x+(u-x)*j/n,k=y+(v-y)*j/n;
   const r=Math.min(1,Math.min(m,k,W-m,H-k)/21);
   arr.push([m+r*(6*Math.sin(k*.043)+4.8*Math.sin(k*.112+m*.032)+2.8*Math.sin(k*.335+m*.1)),
             k+r*(9*Math.sin(m*.052)+2.7*Math.sin(m*.155-k*.032)+2.1*Math.sin(m*.241+k*.123))])
  }
  curve.push(...arr);
  const midx=(x+u)/2,midy=(y+v)/2;
  if(midx<.01||midy<.01||midx>W-.01||midy>H-.01)continue;
  const dist=b=>Math.hypot(b.x-midx,b.y-midy);
  const peer=sites.filter(b=>b!==a).sort((s,t)=>dist(s)-dist(t))[0];
  if(peer.id>a.id)edges.push([a.id,peer.id,poly(arr,false)]);
 }
 return {field:poly(curve),edges};
}
function atlas(c,shore){
 const rnd=seeded(639042);
 c.lineJoin='round';c.lineCap='round';
 sea(c,rnd,shore);
 c.save();c.clip(shore);relief(c,rnd);
 c.fillStyle='#091e2d43';c.fillRect(0,0,W,H);
 waters(c,rnd);province(c);
 c.restore();
 const shade=c.createRadialGradient(921,595,389,921,595,1125);
 shade.addColorStop(0,'#03142100');shade.addColorStop(.9,'#02101f40');shade.addColorStop(1,'#02101fbb');
 c.fillStyle=shade;c.fillRect(0,0,W,H);
}

// 驿道、渡口和城防分层，切换目标或拖动画布时不重算山川。
function road(a,b){
 const p=new Path2D(),dx=b.x-a.x,dy=b.y-a.y;
 const water=[[18,38],[39,59]].some(([i,j])=>a.id===i&&b.id===j);
 const k=water?-.44:(a.id===35&&b.id===38 ? .18 : ((a.id*73+b.id)%5-2)*.039);
 p.moveTo(a.x,a.y);
 p.quadraticCurveTo((a.x+b.x)/2-dy*k,(a.y+b.y)/2+dx*k,b.x,b.y);
 return {p,a:a.id,b:b.id,water};
}
function routes(c,roads,options,near,areas,shore,owner){
 const {selected:s,target:t}=options;
 c.clearRect(0,0,W,H);c.lineCap='round';c.lineJoin='round';
 c.save();c.clip(shore);
 areas.forEach(({field},i)=>fill(c,field,(nations[owner(i)]?.color||'#aab7c0')+'47'));
 for(const {edges} of areas)for(const [a,b,path] of edges){
  if(owner(a)===owner(b))continue;
  line(c,path,'#131b25a8',6);line(c,path,'#edcc89ce',2);line(c,path,'#fff6d987',1,[4,5])
 }
 c.restore();
 for(const {p,water} of roads){
  line(c,p,water?'#073347ce':'#1e2118ad',water?4:3.6);
  line(c,p,water?'#94ecffde':'#ffedb0a8',water?2:1.5,water?[3,6]:[6,5]);
 }
 // 与调兵规则同序遍历，只沿友方连通的驿道标出最短补给线。
 const route=new Map();
 if(sites[s]&&sites[t]&&s!==t){
  if(sites[s].links.includes(t))route.set(t,s);
  else if(near.has(t)&&owner(s)===owner(t)){
   const q=[s],prev=new Map([[s,-1]]);
   for(const a of q){
    if(a===t)break;
    for(const b of sites[a].links)if(owner(b)===owner(s)&&!prev.has(b)){
     q.push(b);prev.set(b,a)
    }
   }
   if(prev.has(t))for(let i=t;i!==s;i=prev.get(i))route.set(i,prev.get(i));
  }
 }
 for(const {p,a,b} of roads){
  const active=route.get(a)===b||route.get(b)===a;
  if(!active&&a!==s&&b!==s)continue;
  const n=a===s?b:a,ok=near.has(n);
  const color=active?'#fff6be':ok?'#fdda73':'#ffedbf';
  line(c,p,'#0d191cbf',active?11:ok?8:5);
  line(c,p,color,active?5:ok?3.5:2.6,active?[]:[8,6])
 }
}
function keep(capital,pass){
 const roof=capital?
  '<path d="M17 26V15H49V26 M22 16V8H44V16" fill="#6e3320"/>'+
  '<path d="M25 20V11M33 19V9M41 20V11M19 27V19M47 26V20" stroke="#ffcd79" stroke-width="2"/>'+
  '<path d="M16 7Q19 11 29 4L33 1 37 4Q48 11 50 7L47 13H19Z" fill="#2b3434" stroke="#fadf95" stroke-width="1.5"/>':
  pass?'<path d="M9 32L9 16h6v4h5v-4h5v14M41 30V16h5v4h5v-4h6v16" fill="#a29b7a" stroke="#3b312d" stroke-width="2"/>':'';
 return '<svg class="sm113-fort" viewBox="0 0 66 48" aria-hidden="true">'+
 '<ellipse cx="33" cy="42" rx="31" ry="5" fill="#071719" opacity=".58"/>'+
 '<path d="M50 27V1M17 27V7" stroke="#f8dca7" stroke-width="1.4"/>'+
 '<path d="M50 2Q57 0 65 5L61 7 64 11Q55 8 50 10ZM17 7L4 10 8 13 3 16 17 15Z" fill="currentColor" stroke="#22191d" stroke-width=".8"/>'+
 roof+
 '<path d="M16 31V19H50V31M8 42V30H57V41" fill="#7e5840" stroke="#1a2625" stroke-width="2"/>'+
 '<path d="M11 28L13 41H54L56 28" fill="#c9bc9c"/>'+
 '<path d="M11 35H54M14 31H54M20 30V35M45 30V35M15 35V40M51 35V40" stroke="#99826c" stroke-width="1"/>'+
 '<path d="M23 42V23H43V42M6 41V25H17V42M49 42V25H60V41" fill="#8e6a47" stroke="#422f26" stroke-width="1.7"/>'+
 '<path d="M28 42V35A5 5 0 0 1 38 35V42" fill="#131e20" stroke="#ffdfa2" stroke-width="2"/>'+
 '<path d="M21 30V17H45V30Z" fill="currentColor"/>'+
 '<path d="M24 27V20H42V27" fill="#291f1b" stroke="#734228" stroke-width="1.5"/>'+
 '<path d="M27 21V26M33 21V26M39 21V26" stroke="#ffda82" stroke-width="2.7"/>'+
 '<path d="M3 25H19L15 22H7ZM47 25H63L59 22H51Z" fill="#15383e" stroke="#fbe5a1" stroke-width="1.3"/>'+
 '<path d="M11 14Q18 18 29 12L33 8 37 12Q49 18 55 14L51 21H15Z" fill="#183337" stroke="#fae1a2" stroke-width="1.7"/>'+
 '<path d="M20 20L28 15M46 20L38 15" stroke="#96b9b1" stroke-width="1.8"/></svg>';
}
function makeCity(root,a){
 const el=document.createElement('button');
 el.type='button';el.dataset.city=a.id;
 el.style.setProperty('background-image','none','important');el.className='sm113-city'+(a.id%7===0?' sm113-cap':'');
 el.style.left=a.x+'px';el.style.top=a.y+'px';
 el.innerHTML='<span class="sm113-disc"></span>'+keep(a.id%7===0,a.terrain==='关隘')+
 '<span class="sm113-face"><span class="sm113-banner"></span><span class="sm113-name">'+a.name+'</span><span class="sm113-army"></span></span>';
 root.append(el);return el
}
function mount(host,options={}){
 if(!host||typeof host.append!=='function')throw new TypeError('请指定舆图容器');
 const box=document.createElement('div');
 box.className='sm113';box.tabIndex=0;box.setAttribute('role','region');box.setAttribute('aria-label','九州舆图 · 拖动平移，滚轮或双指缩放');
 box.innerHTML='<div class="sm113-plane"><img class="sm113-terrain" draggable="false" decoding="async" alt=""><canvas class="sm113-roads" aria-hidden="true"></canvas></div>';
 host.append(box);
 const world=box.firstElementChild;
 const terrain=world.firstElementChild;
 const mobile=matchMedia('(pointer:coarse)').matches||innerWidth<900;
 const dpr=mobile?.75:1.5;
 const canvas=world.lastElementChild;
 canvas.width=Math.round(W*dpr);canvas.height=Math.round(H*dpr);
 const roadsCtx=canvas.getContext('2d');
 if(roadsCtx)roadsCtx.scale(dpr,dpr);
 const warn=()=>{
   if(!box.isConnected)return;
   if(box.querySelector('[data-sm=home]'))return;
   const tip=document.createElement('button');tip.className='sm-btn';tip.dataset.sm='home';
   tip.style.cssText='position:absolute;top:50%;right:6px;transform:translateY(-50%);z-index:8;max-width:72%';
   tip.addEventListener('pointerdown',e=>e.stopPropagation());
   tip.addEventListener('click',e=>{e.stopPropagation();document.querySelector('#shan113 .sm-top [data-sm=home]')?.click()});
   tip.textContent='地图未完整加载 · 返回战册';box.append(tip)
 };
 terrain.onerror=warn;terrain.src='ink/terrain125.webp';
 if(!roadsCtx)warn();
 const shore=coastLine(),areas=sites.map(region);
 const roads=sites.flatMap(a=>a.links.filter(v=>v>a.id).map(v=>road(a,sites[v])));
 const nodes=sites.map(a=>makeCity(world,a));
 const active=new Map();

 let destroyed=false,routeKey='',frame=0;
 let w=0,h=0,z=1,px=0,py=0,minZ=.1,fitMode=true,waitFocus=-1;
 const owner=id=>options.cities?.[id]?.owner??sites[id].zone;
 const update=(next={})=>{
  if(destroyed)return;
  options={...options,...next};
  const colors=sites.map(a=>owner(a.id)).join(',');
  const {selected:s,target:t,player}=options;
  const near=new Set(options.eligible||[]);
  const marks=[s,t,player,colors,...near].join('/');
  if(marks!==routeKey){if(roadsCtx)routes(roadsCtx,roads,options,near,areas,shore,owner);routeKey=marks}
  for(const a of sites){
   const i=a.id,node=nodes[i],n=nations[owner(i)],city=options.cities?.[i];
   const troops=String(Math.max(0,Math.round(city?.troops||0)));
   const nearBy=sites[s]?.links.includes(i);
   const tags='sm113-city'+(i%7===0?' sm113-cap':'')+(owner(i)===player?' sm113-home':'')+
   (nearBy?' sm113-next':'')+(near.has(i)?' sm113-ok':'')+(i===s?' sm113-selected':'')+(i===t&&s!==t?' sm113-target':'');
   if(node.className!==tags)node.className=tags;
   const title=(n?n.name:'中立义军')+' · '+a.name+' · '+a.terrain+' · 兵力 '+troops+' 百人'+(city?.wall!=null?' · 城防 '+city.wall:'');
   if(node.title!==title){
    node.title=title;node.setAttribute('aria-label',title);
    node.style.setProperty('--faction',n?n.color:'#d1cfbb');
    node.querySelector('.sm113-banner').textContent=n?n.short:'义';
    node.querySelector('.sm113-army').textContent=troops;
   }
   const pressed=String(i===s||i===t);if(node.getAttribute('aria-pressed')!==pressed)node.setAttribute('aria-pressed',pressed)
  }
 };

 function draw(){
  frame=0;if(destroyed)return;
  world.style.transform='translate('+px+'px,'+py+'px) scale('+z+')';
  const mode=z<.29?'mini':z<.48?'small':z<.76?'mid':'full';
  if(box.dataset.zoom!==mode)box.dataset.zoom=mode;
  const scale=mode==='full'?clamp(1/z,.65,1.21):mode==='mid'?clamp(.96/z,1.17,1.65):mode==='small'?clamp(.86/z,1.82,2.6):clamp(.82/z,2.84,4.4);
  world.style.setProperty('--sm-pin',scale.toFixed(4));
 }
 function present(){
  if(destroyed)return;
  const limit=(p,side,extent)=>{
   if(extent<=side)return (side-extent)/2;
   const pad=Math.min(93,side*.15,Math.max(0,(extent-side)*.27));
   return clamp(p,side-extent-pad,pad)
  };
  px=limit(px,w,W*z);py=limit(py,h,H*z);
  if(!frame)frame=(globalThis.Motion136?.frame||requestAnimationFrame)(draw)
 }
 function fit(){
  waitFocus=-1;fitMode=true;z=minZ;
  px=(w-W*z)/2;py=(h-H*z)/2;present()
 }
 function focus(id){
  const a=sites[id];if(!a||destroyed)return;
  if(!w||!h){waitFocus=id;return}
  waitFocus=-1;fitMode=false;const near=w<460||h<342?clamp(Math.min((w-67)/420,(h-54)/322),.58,.74):clamp(Math.min(w/760,h/460),.89,1.36);
  z=clamp(Math.max(z,near),minZ,2.35);
  px=w*.5-z*a.x;py=h*.5-z*a.y;present()
 }
 function resize(){
  const nw=box.clientWidth,nh=box.clientHeight;
  if(!nw||!nh||destroyed||w===nw&&h===nh)return;
  const x=(w/2-px)/z,y=(h/2-py)/z;
  const pin=sites[options.selected];
  const visible=pin&&px+pin.x*z>=0&&px+pin.x*z<=w&&py+pin.y*z>=0&&py+pin.y*z<=h;
  w=nw;h=nh;minZ=Math.min(w/W,h/H);
  if(waitFocus>=0)return focus(waitFocus);
  if(fitMode)return fit();
  z=Math.max(minZ,z);px=w/2-x*z;py=h/2-y*z;
  // 旋转设备后避免把原本可见的选中城挤到工具栏或屏幕之外。
  if(visible&&(px+pin.x*z<48||px+pin.x*z>w-48||py+pin.y*z<50||py+pin.y*z>h-40))return focus(pin.id);
  present()
 }
 function zoom(factor,x=w*.5,y=h*.5,dx=0,dy=0){
  if(!Number.isFinite(factor)||factor<=0||destroyed)return;
  const next=clamp(z*factor,minZ,Math.max(minZ,2.35)),ratio=next/z;
  if(next===minZ)return fit();
  px=x+(px-x)*ratio+dx;py=y+(py-y)*ratio+dy;
  z=next;fitMode=false;present();
 }
 const pick=id=>{
  if(!sites[id]||destroyed)return;
  if(z<.48)focus(id);
  options.onPick?.(id);
 };
 const point=e=>{const q=box.getBoundingClientRect();return [e.clientX-q.left,e.clientY-q.top]};
 let tap=null;
 box.addEventListener('pointerdown',e=>{
  if(e.button!==0)return;
  const [x,y]=point(e);active.set(e.pointerId,[x,y]);
  const city=e.target.closest('.sm113-city');
  tap=active.size===1?{x,y,id:city?+city.dataset.city:-1}:null;
  box.setPointerCapture(e.pointerId);
 });
 box.addEventListener('pointermove',e=>{
  const old=active.get(e.pointerId);if(!old)return;
  const [x,y]=point(e);
  if(tap&&Math.hypot(tap.x-x,tap.y-y)<5)return;
  tap=null;box.classList.add('sm113-pan');
  if(active.size===1){
   px+=x-old[0];py+=y-old[1];present()
  }else if(active.size===2){
   const [u,v]=[...active.values()].find(p=>p!==old);
   const a=Math.hypot(u-old[0],v-old[1]),b=Math.hypot(u-x,v-y);
   if(a>4&&b>4)zoom(b/a,(u+old[0])/2,(v+old[1])/2,(x-old[0])/2,(y-old[1])/2);
  }
  active.set(e.pointerId,[x,y])
 });
 function end(e){
  if(!active.has(e.pointerId))return;
  active.delete(e.pointerId);const t=tap;tap=null;
  if(!active.size)box.classList.remove('sm113-pan');
  if(t&&e.type==='pointerup'&&!window.WssInkTips?.held(e))pick(t.id);
 }
 for(const k of ['pointerup','pointercancel','lostpointercapture'])box.addEventListener(k,end);
 box.addEventListener('click',e=>{
  e.stopPropagation();
  if(!e.detail){const b=e.target.closest('.sm113-city');if(b)pick(+b.dataset.city)}
 });
 box.addEventListener('wheel',e=>{
  if(!e.deltaY)return;
  e.preventDefault();e.stopPropagation();
  zoom(Math.exp(-clamp(e.deltaY*(e.deltaMode===1?24:1),-225,225)*.0024),...point(e));
 },{passive:false});
 box.addEventListener('keydown',e=>{
  const d={ArrowRight:[-80,0],ArrowLeft:[80,0],ArrowUp:[0,80],ArrowDown:[0,-80]}[e.key];
  if(d){px+=d[0];py+=d[1];present()}
  else if(e.key==='+'||e.key==='=')zoom(1.25);
  else if(e.key==='-')zoom(.8);
  else if(e.key==='Home')fit();
  else return;
  e.stopPropagation();e.preventDefault()
 });
 box.addEventListener('focusin',e=>{
  const el=e.target.closest('.sm113-city');if(!el||active.size)return;
  const a=sites[+el.dataset.city],x=px+z*a.x,y=py+z*a.y;
  if(x<55||x>w-55||y<48||y>h-48)focus(a.id)
 });
 const observer=new ResizeObserver(resize);observer.observe(box);
 resize();update();
 function destroy(){
  if(destroyed)return;
  destroyed=true;observer.disconnect();(globalThis.Motion136?.cancel||cancelAnimationFrame)(frame);active.clear();
  terrain.onerror=null;box.remove();canvas.width=canvas.height=0
 }
 return {update,focus,zoom,fit,destroy};
}
globalThis.ShanMap113={sites,nations,mount};
})();
