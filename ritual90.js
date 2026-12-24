/* 天机阁四式。只读取已完成的招募，不参与结算。 */
window.Ritual90=(()=>{
'use strict';
const titles=['竹影裁春','霓城跃迁','紫霄龙啸','丹凤朝阳'];
const tones=['#acffe2','#71f7ff','#e1b5ff','#ffe5a0'];
const {sin,cos,PI}=Math,TAU=PI*2;
const unit=x=>Math.min(1,Math.max(0,x));
function ease(a,b,t){let u=unit((t-a)/(b-a));return u*u*(3-2*u)}
function random(n){let x=sin(n*127.1+61)*43758.5;return x-Math.floor(x)}
let cancel=null;
function painter(c){
 const paths=new Map();
 const path=(p,fill,stroke,w=1)=>{
  if(typeof p==='string'){
   if(!paths.has(p))paths.set(p,new Path2D(p));
   p=paths.get(p)
  }
  if(fill){c.fillStyle=fill;c.fill(p)}
  if(stroke){c.strokeStyle=stroke;c.lineWidth=w;c.stroke(p)}
 };
 const poly=(a,fill,stroke,w)=>{let p=new Path2D();p.moveTo(a[0],a[1]);for(let j=2;j<a.length;j+=2)p.lineTo(a[j],a[j+1]);if(fill)p.closePath();path(p,fill,stroke,w)};
 const orb=(x,y,r,fill,stroke,w,ry=r)=>{
  if(r<=0||ry<=0)return;
  const p=new Path2D();p.ellipse(x,y,r,ry,0,0,TAU);path(p,fill,stroke,w)
 };
 const fade=(x,y,r,rgb,opacity=1)=>{
  if(r<=0)return;
  const a=c.createRadialGradient(x,y,0,x,y,r);
  a.addColorStop(0,rgb);a.addColorStop(1,rgb.slice(0,7)+'00');
  c.save();c.globalAlpha*=opacity;orb(x,y,r,a);c.restore()
 };
 const gradient=(x,y,X,Y,...a)=>{let g=c.createLinearGradient(x,y,X,Y);a.forEach((col,j)=>g.addColorStop(j/(a.length-1),col));return g};
 const place=(x,y,rot=0,sx=1,sy=sx)=>{c.save();c.translate(x,y);c.rotate(rot);c.scale(sx,sy)};
 const star=(x,y,size,color)=>{place(x,y,0,size);path('M0 -1 Q.05 -.04 .7 0 Q.05 .04 0 1 Q-.05 .04 -.7 0 Q-.05 -.04 0 -1',color);c.restore()};
 function sky(w,h,...colors){c.fillStyle=gradient(0,-h,0,h*1.15,...colors);c.fillRect(-w-2,-h-2,w*2+4,2.3*h+4)}
 function bamboo(w,h,t,n){
  sky(w,h,'#001d2a','#03646a','#95dec0','#1e7a74','#052d3c');
  const bloom=ease(.31,.76,t);
  fade(0,-100,485,'#ffeab6',.82);
  orb(0,-110,144,'#fff9ce','#fff1b9',4);
  for(let k=0;k<4;k++){
   const a=[-w,h*1.25];
   for(let j=-45;j<=45;j++){
    const x=j*59-45*t*(k+1),y=30+k*43-Math.abs(x)*.12-(170-k*24)*random(k*53+j);
    a.push(x,y)
   }
   a.push(w,h*1.25);poly(a,['#297b884a','#11656b69','#07526491','#083748'][k])
  }
  const water=gradient(0,100,0,h,'#3dafa2','#01314a','#011529');
  c.fillStyle=water;c.fillRect(-w,100,w*2,h*1.2);
  for(let k=0;k<54;k++){
   const y=110+random(k)*h*.8;
   c.fillStyle=k%2?'#a5ffe866':'#fef6b777';
   c.fillRect((random(k+5)-.5)*(100+y*1.55)+sin(k+t*10)*17,y,14+28*random(k+7),1.8)
  }
  for(const side of [-1,1])for(let j=0;j<4;j++){
   place(side*(w-23-j*46),-h,.09*side+sin(t*4+j)*.045,side,1);
   for(let a=0;a<7;a++){
    c.fillStyle=j%2?'#003637dc':'#041f32aa';c.fillRect(-10,a*143,21,140);
    if(a%2===j%2)for(let k=0;k<6;k++){
     place(0,a*143,k*.48-.83+.11*sin(t*6+k),.8+random(k)*.5);
     path('M0 0 Q-82 -41 -166 23 Q-95 3 0 0',k%2?'#0d574d':'#053836','#90d69c70',1);
     c.restore()
    }
   }
   c.restore()
  }
  for(let k=0;k<3;k++){
   const u=ease(k*.055,.62+k*.055,t);
   place((u-.5)*2.6*w*(k===1?-1:1),-56-k*50-sin(PI*u)*100,.1*sin(t*19),k===1?-.78:.85,.85);
   poly([-81,-22,20,4,74,-34,38,15,-27,22],'#fff7ca','#c4ac63',1.8);
   poly([37,8,71,-39,88,-30,73,-28,54,7],'#f2bd70');
   const fy=cos(t*29+k)*59;
   poly([-23,16,-54,fy,25,3],'#a3d8c7');poly([-23,16,-67,-fy,20,4],'#fffbec','#d4bf8c',2);
   c.restore()
  }
  for(let k=0;k<5;k++){
   const r=(t*2+k/5)%1;orb(0,145,350*r,null,'#b4fff4'+Math.round((1-r)*190).toString(16).padStart(2,'0'),2,r*50)
  }
  fade(0,54,300,'#d5ffbc',bloom);
  for(let j=0;j<3;j++)for(let k=-4;k<=4;k++){
   const a=k*(.052+bloom*(.37-j*.052));
   place(0,138+j*4,a,1-.15*j);
   const col=gradient(-40,-160,58,-15,...[['#91ffc6','#038e7b','#155667'],['#fffcda','#94e9c9','#2e9393'],['#fff7e9','#f8c0b7','#db6a82']][j]);
   path('M0 0 Q-102 -88 0 -222 Q101 -89 0 0',col,'#fff1bd',2);
   path('M0 0 L0 -220 Q63 -104 0 0','#fffef232');
   c.restore()
  }
  const y=55-143*bloom+sin(t*10)*9;
  place(0,y,t*TAU,bloom);
  orb(0,0,58,'#146d63','#fde79a',8);orb(0,0,41,'#18b99b','#ffec96',2);
  for(let i=0;i<8;i++){c.rotate(PI/4);path('M0 -48 Q-30 -4 0 0 Q30 -4 0 -48','#fdf4b4')}
  orb(0,0,12,'#17ab8c','#fffdd0',4);c.restore();
  for(let i=0;i<44+n;i++){
   place((random(i)-.5)*w*2+sin(t*7+i)*70,((random(i+37)+t*.73)%1-.5)*h*2.2,t*14+i,.45+random(i));
   path('M0 0 Q12 -17 16 -5 Q17 6 0 0',i%2?'#ffcfc2':'#fcf8c7');
   c.restore()
  }
 }
 function neon(w,h,t,n){
  sky(w,h,'#040a30','#450f69','#132c64','#021531','#010820');
  const z=ease(.06,.73,t),pulse=ease(.35,.8,t);
  fade(0,-50,420,'#0fbefc');
  for(const dir of [-1,1]){
   for(let k=0;k<25;k++){
    const x=dir*(60+random(k+3)*w)*(1+z*.39),y=30-random(k+12*dir)*h*.8;
    c.fillStyle='#071333';c.fillRect(x-22,y,54,90-y);
    c.fillStyle=k%3?'#48faff':'#ff73e5';c.fillRect(x-19,y+1,48,2);
    for(let j=0;j<10;j++)c.fillRect(x+(j%2)*16-12,y+8+j*9,j%2?15:6,2)
   }
  }
  c.fillStyle='#030d25';c.fillRect(-w,46,w*2,h*1.2);
  for(let j=-26;j<=26;j++)poly([0,33,j*138,h*1.2],null,'#36caed88',2);
  for(let j=0;j<16;j++){const y=46+Math.pow((j/16+t*1.28)%1,3)*h;c.fillStyle='#249cd2';c.fillRect(-w,y,w*2,1+y*.004)}
  for(let j=0;j<9;j++){
   const u=(j/9+t*.95)%1,r=74+u*u*1130;
   place(0,0,PI/8+t*(.4+u*.74));c.globalAlpha=1-u;
   for(let k=0;k<8;k++){
    c.rotate(PI/4);
    poly([-r*.4,r,-r*.16,r,r*.14,r,r*.4,r],null,k%2?'#4bfdff':'#f858d1',1+r/81);
    poly([-r*.1,r-7,r*.1,r-7],null,'#ffffff',2)
   }
   c.restore()
  }
  for(let j=0;j<68+n;j++){
   const r=80+Math.pow((random(j)+t*1.6)%1,3)*w*1.6;
   place(0,0,j*2.4);poly([r,0,r*(1.03+random(j)*.39),0],null,j%3?'#a4f6ff':'#f84fa0',1+random(j)*2);c.restore()
  }
  place(0,0,t*2.3,.45+z*.55);
  for(let j=0;j<12;j++){
   c.rotate(PI/6);place(0,-118-86*pulse,.38+pulse*.48);
   path('M-34 32L-47 -31L-32 -48H42L61 -12L18 72Z','#0e2046','#a4daff',3);
   path('M-36 -27H24L39 -4L-12 -12Z',j%2?'#fc4fc7':'#66fcff');
   poly([-18,28,-5,-9,25,-3],null,'#4188bd',4);c.restore()
  }
  c.restore();
  fade(0,0,230,'#4deeff',.8);
  place(0,0,0,.25+pulse*.9);
  const pts=[];
  for(let j=0;j<8;j++){
    const a=j%4*PI/2+t*6.2,x=104*cos(a),y=j<4?-72:72,v=104*sin(a),r=.45+t*.25;
    pts.push([x,y*cos(r)-v*sin(r),y*sin(r)+v*cos(r)])
  }
  const faces=[[0,1,2,3],[0,4,5,1],[1,5,6,2],[2,6,7,3],[3,7,4,0],[4,5,6,7]];
  const depth=a=>a.reduce((s,i)=>s+pts[i][2],0);
  for(let face of faces.sort((a,b)=>depth(a)-depth(b))){
    poly(face.flatMap(j=>pts[j].slice(0,2)),depth(face)>0?'#004acaab':'#4210a58c','#d6ffff',3.5)
  }
  star(0,0,57,'white');c.restore()
 }
 function storm(w,h,t,n){
  sky(w,h,'#090723','#362079','#a243bd','#200943');
  const rise=ease(.14,.58,t),roar=ease(.52,.7,t)*(1-ease(.88,1,t));
  place(0,0,-.21+t*.12);
  for(let j=0;j<100;j++){
   c.rotate(TAU/100);
   const start=100+Math.pow((random(j)+t*1.05)%1,2)*690;
   poly([start,0,2200,-random(j+3)*113,2200,15],j%4?'#0d043470':'#fb8fee80')
  }
  for(let j=0;j<44;j++)for(let k=0;k<9;k++)orb(j*36-800,180+k*26,1.4+k*.75,'#260c5780');
  c.restore();
  for(let side of [-1,1]){
   place(w*side*.9,-h,0,side,1);
   for(let j=0;j<3;j++){
    const l=[0,0];
    for(let k=1;k<17;k++)l.push(-w*(k/20+(random(k+Math.floor(t*9)*4+j*8)-.5)*.34),k*h/12);
    poly(l,null,'#a572ff',18-j*5);poly(l,null,'#ffcafe',6-j);poly(l,null,'white',2.2)
   }
   c.restore()
  }
  place(-230*(1-rise),22+260*(1-rise),-.5+rise*.38,.16+rise*.73);
  const body=[];
  for(let k=0;k<=64;k++){
   const u=k/64,a=u*TAU*1.17+t*2.1;
   body.push([cos(a)*(280-230*u),sin(a)*(210-188*u)+60,6+53*u])
  }
  for(let j=0;j<body.length-1;j++){
   const [x,y,r]=body[j],next=body[j+1],a=Math.atan2(next[1]-y,next[0]-x);
   place(x,y,a);
   poly([-r*.6,-r*.6,-r*1.75,-r*1.53,r*.52,-r*.7],'#ef89ff','#16072b',4);
   orb(0,0,r,'#5931ad','#140923',3);
   orb(1,-.13*r,r*.85,'#8650d2',null,0,r*.69);
   poly([-r*.6,-r*.5,0,-r*.79,r*.4,-r*.4],null,'#f9beff',2);
   c.restore()
  }
  place(25+sin(t*8)*24,-28-42*roar,sin(t*6)*.13,1+roar*.24);
  const edge='#0f0620',gold=gradient(0,-190,0,15,'#fff6af','#ff9437','#b43276');
  for(const side of [-1,1]){
   place(0,0,.07*sin(t*13),side,1);
   path('M22 -78 Q84 -272 175 -243 L124 -208 L152 -201 L95 -175 L84 -82Z',gold,edge,6);
   path('M10 -65 L102 -176 L94 -119 L189 -175 L151 -96 L223 -106 L138 -16 L190 -17 L94 64 L34 25Z','#ad44ec',edge,7);
   path('M104 -65 L159 -130 L144 -84 L185 -87 L76 0Z','#ffe9fc');
   c.restore()
  }
  orb(0,48,74,'#380c35',edge,6,50+roar*40);
  place(0,26+roar*61);
  path('M-80 0 Q0 54 80 0 L50 64 L0 87 L-57 61Z','#733bad',edge,6);
  for(let s of [-1,1]){place(0,0,0,s,1);poly([36,35,63,-18,63,28],'white',edge,4);c.restore()}
  c.restore();
  path('M-86 16 L-105 -81 L-64 -131 L0 -117 L70 -130 L107 -62 L86 12 Q0 84 -86 16','#9160e6',edge,7);
  for(let side of [-1,1]){
   place(0,0,0,side,1);
   path('M4 -51 L92 -83 Q65 7 9 -19Z','#fff1ac',edge,5);
   orb(36,-41,7,'#260921',null,0,16);
   path('M0 -59 L125 -118 L94 -76 L5 -41Z',gold,edge,5);
   poly([31,17,70,16,51,71],'#fff7ce',edge,4);
   c.beginPath();c.moveTo(58,15);c.bezierCurveTo(144,54,236,-36+sin(t*15)*115,244,95);c.strokeStyle='#ffda74';c.lineWidth=5;c.stroke();
   c.restore()
  }
  path('M-53 -7 Q0 -39 53 -7 L38 27 L0 35 L-38 29Z','#c3a1ff',edge,6);
  for(let s of [-1,1])orb(s*24,10,10,edge,null,0,6);
  c.restore();c.restore();
  if(roar){
   fade(0,42,265*roar,'#fda3ff',.76);
   for(let j=0;j<18+n;j++){
    place(0,42,j*2.4+t*.08);const r=210+random(j)*560*roar;
    poly([r,0,r+58,-18,r+35,13],j%2?'#ffcef9':'#ffd066',edge,3);c.restore()
   }
  }
 }
 function phoenix(w,h,t,n){
  const open=ease(.17,.64,t),lift=ease(.3,.78,t),y=108-174*lift+sin(t*12)*13;
  sky(w,h,'#110b22','#510b30','#b6381c','#400b20','#13051a');
  fade(0,y,600,'#ff8c26');
  const gold=gradient(-194,-168,120,154,'#c95c0a','#fff2ab','#fdad18','#ffeba3','#b73f0f');
  for(let k=0;k<3;k++){
   const r=147+k*69+open*24;
   orb(0,-16,r,k===0?'#ffbb39':null,'#ffd466',k?1:5);
   place(0,-16,(k%2?-1:1)*t);
   for(let j=0;j<48;j++){
    c.rotate(TAU/48);poly([0,-r-4,0,-r-(j%4?10:30)],null,'#ffdb7e',2);
    if(!(j%8))poly([-6,-r-16,0,-r-36,6,-r-16,0,-r-4],'#fff6c0');
   }
   c.restore()
  }
  for(let side of [-1,1])for(let k=0;k<3;k++){
   place(side*(w*.64+130*k),h*.43+k*38,0,side*(.75+k*.4),.75+k*.4);
   for(let j=0;j<4;j++){
    place(0,-j*63,0,1-j*.16,1);
    path('M-43 46V-2L-138 -20Q-68 -13 0 -72Q65 -12 138 -20L47 0V46Z','#370d22','#fbaa51',2);
    for(let x=-30;x<40;x+=15){c.fillStyle='#ffb739';c.fillRect(x,3,5,19)}
    c.restore()
   }c.restore()
  }
  place(0,y,0,.42+.56*open);
  for(let j=-4;j<=4;j++){
   const x=j*51+sin(t*12+j*.65)*61;
   c.beginPath();c.moveTo(0,40);c.bezierCurveTo(x*.2,155,x*1.9,176,x,384+40*cos(j*3));
   c.bezierCurveTo(x*.9,254,x*.35,228,0,64);c.fillStyle=j%2?'#eb3b19':'#ffa81d';c.fill();c.strokeStyle='#ffd363';c.lineWidth=3;c.stroke();
  }
  for(let side of [-1,1]){
   place(0,0,0,side,1);
   for(let row=0;row<3;row++)for(let k=0;k<17;k++){
    const a=-.3+open*(1.27-.071*k)+.17*sin(t*14-k*.17);
    const len=(302-66*row+79*cos(k*.19))*(.84+.16*open);
    place(14+k*3,12+k*2,-a,len/320,.88);
    path('M0 0 Q135 -70 320 -91 Q235 10 0 22Z',gradient(0,0,297,-72,'#8b0e19',row===2?'#fc821c':'#f34110','#ffaf19','#fff7b4'),'#ffd974',2.3);
    path('M32 1 Q161 -18 316 -91 Q208 -22 32 1','#fff1aa');
    c.restore()
   }
   c.restore()
  }
  path('M-10 130 Q-88 35 -28 -23 Q-4 -58 -27 -86 Q-65 -150 -7 -149 Q14 -154 37 -130 Q-16 -134 8 -85 Q71 36 -10 130',gold,'#fff4b6',4);
  path('M-36 -133 Q-88 -163 -100 -224 Q-67 -177 -23 -179 Q-4 -179 10 -154L-79 -162Z','#ff5d17','#ffda62',4);
  path('M7 -142L63 -118L14 -122Z','#ffdb59','#6d221b',2);orb(-3,-138,6,'#370e20');
  for(let k=0;k<8;k++){place(0,8,k*PI/4);poly([-7,8,0,-69,7,8],'#fff2a2');c.restore()}
  fade(0,6,112,'#fff89f');star(0,8,82,'#ffffff');c.restore();
  for(let j=0;j<85+n;j++){
   const a=j*2.4,r=35+random(j)*w*1.4;
   place(cos(a+t*.7)*r,((random(j+12)+1-t*.83)%1-.5)*h*2.35,a+t*3,random(j)*1.25+.31);
   path('M0 0 Q-8 -16 10 -27 Q13 -12 0 0',j%2?'#ffd260':'#ff7d23');c.restore()
  }
 }
 const scenes=[bamboo,neon,storm,phoenix];
 return (i,t,count,w,h)=>{
  const s=Math.min(w/865,h/735);
  c.setTransform(s,0,0,s,w*.5,h*.46);c.lineJoin='round';c.lineCap='round';
  scenes[i](w*.5/s,h*.47/s,t,count===128?50:count===10?20:0);
  const peak=ease(.34,.78,t);
  for(let j=0;j<32;j++){
   const r=80+300*peak+random(j)*40;
   star(cos(j*2.4)*r,sin(j*2.4)*r,peak*(6+5*sin(t*24+j)),'#fff3cd')
  }
 }
}
function play(i,count=0){
 if(cancel||WssMotion.reduced()||document.hidden)return Promise.resolve(true);
 return new Promise(resolve=>{
  const box=document.createElement('dialog'),owner=PROFILE;
  box.id='ritual90';box.style.setProperty('--tone',tones[i]);box.setAttribute('aria-label',titles[i]);
  box.innerHTML='<canvas aria-hidden="true"></canvas><header>'+Draw89.art(i)+'<strong>'+Draw89.model(i).name+'</strong><button type="button">跳过</button></header><footer><strong>'+titles[i]+'</strong><span>'+(count?count+' 抽　·　奖励已入账':'演出预览　·　不消耗道具')+'</span></footer>';
  document.body.append(box);
  const canvas=box.querySelector('canvas'),ctx=canvas.getContext('2d',{alpha:false});
  let id=0,done=false,start=0,last=0;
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
  const draw=painter(ctx),eco=WssMotion.eco(),duration=eco?1550:count===1?2230:count===10?2780:3200;
  function frame(now){
   if(done)return;
   if(owner!==PROFILE||WssMotion.reduced()||(count&&currentTab!=='gacha')){finish();return}
   if(!start)start=now;
   const t=unit((now-start)/duration);
   if(!last||now-last>=(eco?42:15)||t===1){
    last=now;
    const w=box.clientWidth,h=box.clientHeight,ratio=Math.min(2,devicePixelRatio||1,Math.sqrt((eco?400000:1830000)/Math.max(1,w*h)));
    if(canvas.width!==Math.ceil(w*ratio)||canvas.height!==Math.ceil(h*ratio)){
     canvas.width=Math.ceil(w*ratio);canvas.height=Math.ceil(h*ratio)
    }
    try{draw(i,t,count,canvas.width,canvas.height)}
    catch(error){console.error(error);finish();return}
   }
   if(t===1)finish(false);else id=requestAnimationFrame(frame)
  }
  try{box.showModal();frame(performance.now())}catch{finish()}
 })
}
return {play,stop(){cancel?.()},titles}
})();
