// V88 · 云川流光。封面与四季大厅共用一层画布，切页或打开面板时停绘。
(()=>{
 const by=id=>document.getElementById(id),title=by('title-splash-screen'),stage=by('wss-season-stage'),hall=by('lobby-screen'),view=by('view-play');
 const cover=title.querySelector('.wss-cover-frame'),sky=title.querySelector('.dawn81');
 const canvas=document.createElement('canvas'),g=canvas.getContext('2d');
 if(!g)return;
 canvas.id='sky88';canvas.ariaHidden='true';
 canvas.style.cssText='position:absolute;inset:0;width:100%;height:100%;pointer-events:none;z-index:3';
 const {sin,cos,PI}=Math,tau=PI*2,ivory='#fff8d5';
 const tones={title:['#ff679e','#51faff','#ffcb62'],spring:['#ff7aa1','#ffdf9b','#fff2b7'],summer:['#41f2db','#a6deff','#fff799'],autumn:['#ff843d','#ffc14c','#fff0b6'],winter:['#67beff','#96f2ff','#ffe8cc']};
 const cache=new Map();
 function halo(x,y,w,h,color,alpha){
  let tile=cache.get(color);
  if(!tile){
   tile=document.createElement('canvas');tile.width=tile.height=192;
   const c=tile.getContext('2d'),grad=c.createRadialGradient(96,96,0,96,96,96);
   for(const [p,a] of [[0,'ff'],[.14,'ca'],[.42,'5c'],[.75,'14'],[1,'00']])grad.addColorStop(p,color+a);
   c.fillStyle=grad;c.fillRect(0,0,192,192);cache.set(color,tile)
  }
  g.globalAlpha=alpha;g.drawImage(tile,x-w,y-h,2*w,2*h)
 }
 function glint(x,y,r,color,a){
  halo(x,y,r*4,r*4,color,a*.5);g.globalAlpha=a;g.fillStyle=ivory;
  g.beginPath();g.moveTo(x,y-r*1.4);
  for(const [u,v] of [[1,0],[0,1],[-1,0],[0,-1]])g.quadraticCurveTo(x,y,x+u*r,y+v*r*1.4);
  g.fill()
 }
 let w,h,coverOn,lite,frame=0,time=0,last=0,scale=1,slow=0;
 const flight=new Path2D('M-34 5Q-23 4-16 0Q-8-5 5-2Q15 0 25-7Q29-10 34-7L46-6L33-4Q30-5 27-4Q10 4 1 6Q-9 9-23 4L-39 7Z');
 const wing=new Path2D('M6 1Q4-15-15-24Q-31-30-38-43Q-37-28-28-23L-32-24Q-27-15-21-14L-24-14Q-20-7-12-6L-14-4Q-7 2 6 1Z');
 const feather=new Path2D('M-38-43Q-36-32-22-24L-28-29Q-25-19-12-14L-20-21Q-15-13-5-11Q-13-21-22-26Q-33-34-38-43Z');
 function crane(x,y,size,phase){
  g.save();g.translate(x,y);g.scale(size,size);g.rotate(-.07+sin(phase)*.035);
  function flap(back){
   g.save();const a=phase+(back?.36:0);
   g.transform(back?.74:1,.09*cos(a),back?-.54:.1*cos(a),.17+.84*sin(a),back?3:0,0);
   g.fillStyle=back?'#edbe76':'#fffce1';g.fill(wing);g.fillStyle=back?'#85415b':'#283053';g.fill(feather);g.restore()
  }
  flap(true);g.fillStyle='#fef4c9';g.fill(flight);
  g.fillStyle='#fa634a';g.beginPath();g.arc(29,-7,2.5,0,tau);g.fill();
  flap(false);g.restore()
 }
 // 三束随风起伏的绸带，每束使用相同曲线绘制金边、细丝与沿线游走的星芒。
 function silk(j,t,col){
  const dir=j%2?-1:1,b=coverOn?[.49,.62,.37][j]:[.38,.58,.23][j];
  const range=h*(coverOn?.085:.12),wind=t*(.81+j*.08)+j*3.8;
  const y=(u,k)=>h*b+range*(sin(u*5.4+wind)*.68+cos(u*9-t*.72+j)*.28+sin(u*2.5-t*.52)*.39)+k*(7+9*sin(wind+u*7))*Math.min(1.25,w/730);
  const x=u=>w*(dir===1?u:1-u);
  const center=(t*(.18+j*.014)+j*.37)%1.54-.27;
  const n=lite?32:62;
  const grad=g.createLinearGradient(x(0),0,x(1),0);
  for(let i=0;i<=12;i++){
   const u=i/12,p=Math.exp(-((u-center)**2)*20);
   grad.addColorStop(u,col+Math.round(38+214*p).toString(16).padStart(2,'0'))
  }
  g.globalAlpha=j===2?.24:.35;g.fillStyle=grad;g.beginPath();
  for(let i=0;i<=n;i++)g.lineTo(x(i/n),y(i/n,1));
  for(let i=n;i>=0;i--)g.lineTo(x(i/n),y(i/n,-1));
  g.fill();
  for(const k of [-1,0,1]){
   g.globalAlpha=k?.69:.35;g.lineWidth=k===-1?1.9:.85;g.strokeStyle=grad;g.beginPath();
   for(let i=0;i<=n;i++)g.lineTo(x(i/n),y(i/n,k));
   g.stroke()
  }
  halo(x(center),y(center,0),.22*w,.115*h,col,.46);
  for(let i=0;i<12;i++){
   const u=center-i*.009;
   glint(x(u),y(u,-1)+sin(i*8+t*4)*i*.9,i===0?8:1.2+1.5*cos(t*4+i)**2,col,.95-i*.072)
  }
 }
 // 金线在两侧副牌之前、主将之后绕行，拖动卡片和点按收藏均可穿透。
 const holder=by('wss-bamboo-stage'),ring=document.createElement('canvas'),a=ring.getContext('2d');
 ring.ariaHidden='true';ring.id='wings88';ring.style.cssText='position:absolute;left:50%;top:50%;transform:translate3d(-50%,-50%,-44px);z-index:8;pointer-events:none';
 let rw=0,rh=0;
 function wings(t,colors){
  if(!a||!holder.clientHeight)return;
  if(!ring.isConnected)holder.append(ring);
  const ww=Math.min(w,holder.clientHeight*1.95),hh=holder.clientHeight*1.08;
  if(rw!==ww||rh!==hh){
   rw=ww;rh=hh;ring.width=ww;ring.height=hh;
   ring.style.width=ww+'px';ring.style.height=hh+'px'
  }
  a.setTransform(1,0,0,1,0,0);a.clearRect(0,0,rw,rh);a.translate(rw/2,rh/2);
  const radius=Math.min(rw*.452,rh*.48);
  a.scale(radius/170,radius/170);a.lineCap='round';
  for(let j=0;j<2;j++){
   const dir=j?-1:1,angle=t*(j?-.83:.98)+j*PI,col=j?colors[0]:'#ffe58c';
   a.save();a.rotate(angle);
   const rad=j?154:169;
   for(let k=0;k<3;k++){
    a.rotate(tau/3);
    a.beginPath();a.arc(0,0,rad,.02,1.86);a.lineWidth=j?1.1:1.65;a.strokeStyle=col+'c9';a.stroke();
    for(let n=0;n<6;n++){
     a.save();a.rotate(1.95+n*.027);
     a.fillStyle=ivory;a.fillRect(rad-3,-.5,n===2?10:5,1.2);a.restore()
    }
   }
   for(let k=0;k<2;k++){
    a.rotate(PI);
    for(let n=0;n<12;n++){
     a.beginPath();a.arc(0,0,rad,Math.min(-dir*n*.081,-dir*(n+1)*.081),Math.max(-dir*n*.081,-dir*(n+1)*.081));
     a.strokeStyle=col;a.globalAlpha=(12-n)/12;a.lineWidth=3.4-n*.24;a.stroke()
    }
    a.globalAlpha=1;
    const tile=cache.get(col)||cache.get(colors[2]);
    if(tile)a.drawImage(tile,rad-52,-52,104,104);
    a.fillStyle=ivory;a.beginPath();a.moveTo(rad-13,0);a.lineTo(rad,-4);a.lineTo(rad+13,0);a.lineTo(rad,4);a.fill();
    a.fillStyle='#f28e43';a.beginPath();a.arc(rad,0,2.3,0,tau);a.fill()
   }
   a.restore()
  }
 }
 function draw(){
  const t=time,colors=tones[coverOn?'title':stage.dataset.season]||tones.spring;
  g.setTransform(scale,0,0,scale,0,0);g.clearRect(0,0,w,h);g.globalCompositeOperation='lighter';
  for(let j=0;j<3;j++){
   const x=w*(.5+.41*sin(.54*t+j*2.12)),y=h*((coverOn?.38:.32)+.19*cos(.87*t+j*2.8));
   halo(x,y,w*.37,h*.28,colors[j],.22+.1*sin(t*1.82+j));
  }
  // 暖色斜光随风摆动。
  g.save();g.translate(w*(.58+.14*cos(t*.46)),0);g.rotate(.48+.12*sin(t*.52));
  const shaft=g.createLinearGradient(0,0,0,h*.84);shaft.addColorStop(0,colors[2]+'88');shaft.addColorStop(1,colors[2]+'00');
  for(let i=-4;i<5;i++){
   const x=i*w*.065+12*sin(t*.64+i),size=w*(.005+.019*cos(i*5.3+t*.91)**2);
   g.globalAlpha=.12+.16*cos(t*.74+i)**2;g.fillStyle=shaft;g.beginPath();g.moveTo(x,0);g.lineTo(x+size,0);g.lineTo(x+size*2,h*.84);g.lineTo(x-size,h*.84);g.fill()
  }
  g.restore();
  for(let j=0;j<(lite?1:3);j++)silk(j,t,colors[j]);
  if(!coverOn&&!lite)wings(t,colors);
  const birds=(t*.086+.42)%1.55-.15;
  for(let j=0;j<(lite?2:5);j++){
   const size=Math.min(1.14,w/890+.17)*(1-j*.112),x=birds*w-j*size*79;
   const y=h*((coverOn?.455:.27)-.073*sin(x/w*4.1-.34)+.023*sin(t*1.5+j*.3))+(j%2?1:-1)*j*size*12;
   halo(x,y,64*size,40*size,colors[2],.48);
   g.globalAlpha=.97-j*.074;g.globalCompositeOperation='source-over';crane(x,y,size,t*4.45-j*.62);g.globalCompositeOperation='lighter'
  }
  if(coverOn){
   const line=h*(h>w?.712:.70);
   for(let j=0;j<42;j++){
    const x=(.5+.46*sin(j*31.4+j*7.5)+.031*sin(2*t+j))*w,y=line+(j%9)*.009*h;
    g.fillStyle=colors[j%3];g.globalAlpha=.12+.42*sin(t*2.2+j*8)**4;g.fillRect(x,y,(6+42*sin(j*42+t*2)**2)*w/1050,1.5)
   }
  }
  if(window.__WSS_PARTICLES!==false)for(let i=0;i<(lite?14:46);i++){
   const u=(i*.618+t*(.012+i%4*.005))%1;
   const y=(1-(i*.433+t*(.05+i%3*.02))%1)*h;
   glint(u*w+sin(i+t)*21,y,1.4+4.6*sin(i*3+t*1.71)**6,colors[i%3],.27+.72*sin(i+t*1.84)**2)
  }
  g.globalAlpha=1;g.globalCompositeOperation='source-over'
 }
 function paint(ms){
  frame=requestAnimationFrame(paint);
  if(last&&ms-last<(lite?63:32))return;
  if(!lite&&last){slow=Math.max(0,slow+(ms-last>68?2:-1));if(slow>22){lite=true;ring.remove();resize()}}
  time+=last?Math.min(.115,(ms-last)/1000):0;last=ms;draw()
 }
 function resize(){
  w=canvas.clientWidth;h=canvas.clientHeight;
  scale=Math.min(devicePixelRatio||1,1.35,Math.sqrt((lite?280000:900000)/Math.max(1,w*h)));
  canvas.width=Math.round(w*scale);canvas.height=Math.round(h*scale)
 }
 function sync(){
  cancelAnimationFrame(frame);frame=last=slow=0;
  coverOn=title.matches('.classic-open:not(.title-hidden):not(.title-exiting)');
  const on=coverOn?!cover.classList.contains('chase-paused'):title.classList.contains('title-hidden')&&hall.getClientRects().length>0&&!document.body.classList.contains('wss-in-battle');
  if(document.hidden||!on||WssMotion.reduced()||document.querySelector('dialog[open]')){
   canvas.remove();ring.remove();return
  }
  const host=coverOn?sky:stage;
  if(canvas.parentElement!==host)host.append(canvas);
  lite=WssMotion.eco();if(lite||coverOn)ring.remove();resize();draw();frame=requestAnimationFrame(paint)
 }
 const observer=new MutationObserver(sync);
 for(const el of [title,cover,hall,view,document.body])observer.observe(el,{attributes:true,attributeFilter:['class','hidden']});
 observer.observe(document.documentElement,{attributes:true,attributeFilter:['open'],subtree:true});
 window.addEventListener('resize',sync);window.addEventListener('w66prefs',sync);
 document.addEventListener('visibilitychange',sync);sync()
})();
