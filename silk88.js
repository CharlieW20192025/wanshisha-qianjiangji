// V88 · 云川流光。全站共用一层画布，只绘制当前场景。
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
 // 各场景共用同一张画布。原生对话框进入顶层时跟随它，隔离装饰和游戏的画布选择器。
 const panel=document.createElement('wss-lumina');
 panel.setAttribute('aria-hidden','true');
 const shadow=panel.attachShadow({mode:'open'});
 panel.style.cssText='position:fixed!important;display:block!important;inset:0!important;width:100%!important;height:100%!important;pointer-events:none!important;z-index:2147483000!important;overflow:hidden!important;contain:strict!important;padding:0!important;border:0!important;margin:0!important;background:none!important';
 const palettes={
  coin:['#ffb93c','#ff886b','#ffefa0'],jade:['#69fdea','#65c4ff','#efecaa'],star:['#ffd442','#ff82ad','#fff8c9'],
  blossom:['#ffa4be','#ffcc72','#fff3ef'],feather:['#9efaf5','#a0bafc','#fff3b8'],
  letter:['#ffce81','#71edec','#fff4c7'],card:['#80fbd0','#ff739e','#ffe6a4'],
  gem:['#5eeafa','#d38aff','#fffaca'],fire:['#ff8856','#f24967','#ffe3a2'],snow:['#8cf0ff','#709cff','#e3ffff']
 };
 function themeOf(id){
  if(/finance|bank|shop82|verify82/.test(id))return 'coin';
  if(/gacha|vault|odds|summon|detail821|win813/.test(id))return 'gem';
  if(/achievement|reputation|journey|gameover/.test(id))return 'star';
  if(/pavilion|cards|studio|groups|picker/.test(id))return 'card';
  if(/calendar|festival|gallery|bag|props/.test(id))return 'blossom';
  if(/mail|announcement|history/.test(id))return 'letter';
  if(/battle|trial|draft|orders|crane|curtain|c70|response|opp-detail/.test(id))return 'fire';
  if(/online|account|prison|admin|setting/.test(id))return 'snow';
  if(/hero|owned|ink|rules|portrait/.test(id))return 'feather';
  return 'jade'
 }
 const emblems=new Map();
 function emblem(key){
  if(emblems.has(key))return emblems.get(key);
  const el=document.createElement('canvas');el.width=el.height=80;
  const c=el.getContext('2d'),[gold,red,white]=palettes[key],dark='#17223f';
  c.translate(40,40);c.scale(2,2);c.lineJoin=c.lineCap='round';c.lineWidth=1.4;
  function shape(d,fill,stroke=dark){
   const p=new Path2D(d);if(fill){c.fillStyle=fill;c.fill(p)}
   if(stroke){c.strokeStyle=stroke;c.stroke(p)}
  }
  if(key==='coin'){
   shape('M0-14a14 14 0 1 0 .1 0Z',gold);shape('M0-11a11 11 0 1 0 .1 0Z','#c55722',white);
   shape('M-5-5H5V5H-5Z',dark,gold);shape('M-8-9L-4-11M5 10L9 7',null,white)
  }else if(key==='card'){
   c.rotate(-.29);shape('M-10-12H8V14H-10Z',red);
   c.rotate(.52);shape('M-8-14H10V12H-8Z',white);
   shape('M1 7 Q-11-4-3-6 Q0-7 1-4 Q5-10 8-4 Q9-1 1 7','#e94163',null)
  }else if(key==='letter'){
   shape('M-15-10H15V10H-15Z',white);shape('M-15 10L0-2L15 10',gold);
   shape('M-15-10L0 3L15-10',white);shape('M0-3a4 4 0 1 0 .1 0Z','#ed4358')
  }else if(key==='feather'){
   shape('M-12 14Q-10-8 15-16L11-4L5 0L10-1Q6 8-8 10Z',gold);
   shape('M-15 17L9-10',null,white)
  }else if(key==='fire'){
   shape('M-11 6L9-14L16-16L14-9L-6 11Z',white);shape('M-14 0L0 14M-7 7L-15 15',null,gold);
   shape('M-6 5L12-12',null,red)
  }else if(key==='gem'||key==='jade'){
   shape('M0-16L12-2L0 16L-12-2Z',gold);shape('M-12-2H12L0 16Z',red);
   shape('M0-16L-4-2L0 16L4-2Z',white,null)
  }else{
   for(let j=0;j<5;j++){
    if(key==='blossom')shape('M0 0Q-11-13-3-16L0-13L3-16Q11-13 0 0',gold,white);
    else if(key==='snow')shape('M0 0V-16M-4-12L0-8L4-12',null,gold);
    else shape('M-5-6L0-17L5-6L0 0Z',gold,white);
    c.rotate(tau/5)
   }
   shape('M0-3a3 3 0 1 0 .1 0Z',white,red)
  }
  emblems.set(key,el);return el
 }
 let surface=null,theme='',overlay=false,intense=false,activeTab='',lastTap=null;
 // 绸带只在边沿摆动，单位为屏幕像素。内容密集的横屏与牌桌使用较窄的轨迹。
 function borderSilk(t,colour,reverse){
  const breadth=Math.min(h*(reverse?.055:.089),w<680?35:62);
  const phase=t*.96+reverse*1.8;
  const arc=(x,k)=>breadth*(.28+.15*cos(x*6+phase)+.18*sin(x*10-t*.82)+k*(.13+.1*sin(phase*2+7*x)));
  const q=(t*(reverse?.12:.155)+reverse*.47)%1.5-.25;
  const flow=g.createLinearGradient(0,0,w,0);
  for(let k=0;k<=8;k++){
   const f=k/8;
   flow.addColorStop(f,colour+Math.round(24+180*Math.exp(-((q-f)**2)*18)).toString(16).padStart(2,'0'))
  }
  g.globalAlpha=reverse?.13:.21;g.fillStyle=flow;g.beginPath();
  for(let n=0;n<=36;n++)g.lineTo(w*n/36,arc(n/36,1));
  for(let n=36;n>=0;n--)g.lineTo(w*n/36,arc(n/36,-1));
  g.fill();
  for(let k of [-1,1]){
   g.globalAlpha=k>0?.35:.55;g.strokeStyle=flow;g.lineWidth=k>0?.7:1.35;g.beginPath();
   for(let n=0;n<=36;n++)g.lineTo(w*n/36,arc(n/36,k));
   g.stroke()
  }
  glint(q*w,arc(q,-1),5,colour,.77)
 }
 function illuminate(){
  const t=time,colors=palettes[theme],mobile=w<680,size=Math.min(w,h),edge=Math.min(88,size*.145);
  g.setTransform(scale,0,0,scale,0,0);g.clearRect(0,0,w,h);
  g.globalCompositeOperation='source-over';
  // 只沿四边绘制流光，不在阅读区和战区中心加滤镜。
  for(let j=0;j<2;j++){
   g.save();if(j){g.translate(w,h);g.rotate(PI)}
   if(!intense&&!lite)borderSilk(t,colors[j],j);
   const u=(t*(.15+j*.042)+j*.43)%1.28-.14,x=u*w,colour=colors[j];
   const fade=intense?.42:1;
   halo(x,0,w*.37,edge*1.34,colour,.38*fade);
   halo(0,h*(.5+.4*sin(t*.84+j)),edge*1.8,h*.34,colour,.21*fade);
   const y=mobile?3:5;
   g.globalAlpha=fade;g.fillStyle=colour;
   g.beginPath();g.moveTo(x-w*.23,y);g.quadraticCurveTo(x-w*.08,y-3,x+9,y);
   g.quadraticCurveTo(x-w*.08,y+3,x-w*.23,y);g.fill();
   glint(x,y+1,mobile?7:10,colour,fade);
   const count=intense?1:lite?2:mobile?5:8;
   for(let i=0;i<count;i++){
    const p=(t*(.105+.021*(i%3))+.315*j+i*.382)%1;
    const px=(mobile?7:10)+(.5+.5*sin(t*1.6+i*19))*(mobile?6:15),py=h*(1-p);
    const a=Math.min(1,5*p,5-5*p)*fade;
    if(i%3===0&&!intense){
     const d=(mobile?16:24)*(1+.14*cos(t*2+i));
     halo(px,py,d*1.9,d*1.9,colour,a*.52);
     g.save();g.translate(px,py);g.rotate((j?PI:0)+sin(t*1.64+i)*.59);
     g.globalAlpha=a*.72;g.drawImage(emblem(theme),-d/2,-d/2,d,d);g.restore()
    }else if(window.__WSS_PARTICLES!==false)glint(px,py,2+Math.abs(sin(i+t*2))*4,colors[2],a*.8)
   }
   if(!lite&&!intense){
    const y0=h*(.37+.23*sin(t*.93+j));
    g.strokeStyle=colour;
    for(let k=0;k<2;k++){
     const width=edge*(.46+k*.06+.23*cos(t*.98+j));
     g.globalAlpha=.25;g.lineWidth=k?1:2;
     g.beginPath();g.moveTo(-4,y0-h*.32);
     g.bezierCurveTo(width,y0-h*.08,width*.3,y0+h*.08,-7,y0+h*.28);g.stroke()
    }
   }
   g.restore()
  }
  if(lastTap&&t-lastTap.t<.44){
   const u=(t-lastTap.t)/.44;
   for(let i=0;i<6;i++){
    const a=i*tau/6+u*.46,d=13+26*u;
    glint(lastTap.x+d*cos(a),lastTap.y+d*sin(a),5*(1-u),colors[i%3],1-u)
   }
  }
  g.globalAlpha=1
 }
 document.addEventListener('pointerdown',e=>{
  if(!overlay||!frame||intense||lite||window.__WSS_PARTICLES===false||!e.target.closest?.('button,[role=button],a'))return;
  const b=canvas.getBoundingClientRect();
  lastTap={x:e.clientX-b.left,y:e.clientY-b.top,t:time}
 },{passive:true,capture:true});
 const tabs=[...document.querySelectorAll('main>section[id^="view-"]')];
 const special='[id$="-modal"]:not(button),#wss-battle-drawer,#festival-stage,#phone-sheet,#hotseat-curtain,#wss-tut-overlay';
 const layers=[...document.querySelectorAll(special)];
 const stack=[];
 const visible=el=>el&&!el.hidden&&!el.classList.contains('hidden')&&!!el.getClientRects().length;
 function current(){
  const dlg=stack.slice().reverse().find(visible);
  if(dlg)return dlg;
  let top=null,z=-Infinity;
  for(const el of [...layers,by('phone-sheet')]){
   if(!visible(el))continue;
   const next=parseInt(getComputedStyle(el).zIndex)||0;
   if(next>=z){top=el;z=next}
  }
  return top
 }
 function paint(ms){
  frame=requestAnimationFrame(paint);
  const gap=ms-last;
  if(last&&gap<(lite?61:intense?46:31))return;
  if(!lite&&last){slow=Math.max(0,slow+(gap>72?2:-1));if(slow>20){lite=true;ring.remove();resize()}}
  time+=last?Math.min(.115,gap/1000):0;last=ms;
  if(overlay)illuminate();else draw()
 }
 function resize(){
  if(overlay){
   const b=surface.getBoundingClientRect();
   const left=Math.max(0,b.left),top=Math.max(0,b.top);
   const width=Math.max(1,Math.min(innerWidth,b.right)-left),height=Math.max(1,Math.min(innerHeight,b.bottom)-top);
   for(const [k,v] of Object.entries({top,left,width,height}))panel.style.setProperty(k,v+'px','important');
   panel.style.setProperty('border-radius',getComputedStyle(surface).borderRadius,'important')
  }
  w=canvas.clientWidth;h=canvas.clientHeight;
  scale=Math.min(devicePixelRatio||1,1.28,Math.sqrt((lite?210000:overlay?520000:800000)/Math.max(1,w*h)));
  const pw=Math.round(w*scale),ph=Math.round(h*scale);
  if(canvas.width!==pw||canvas.height!==ph){canvas.width=pw;canvas.height=ph}
 }
 let pending=0;
 function queue(){if(!pending)pending=requestAnimationFrame(sync)}
 const ro=new ResizeObserver(queue);
 function sync(){
  pending=0;
  const modal=current(),tab=tabs.find(visible),prev=surface;
  const titleUp=title.matches('.classic-open:not(.title-hidden):not(.title-exiting)');
  coverOn=!modal&&titleUp;
  activeTab=tab?.id||'';
  const lobby=!modal&&!coverOn&&activeTab==='view-play'&&visible(hall);
  const battle=activeTab==='view-play'&&!lobby;
  const native=modal?.tagName==='DIALOG';
  const host=coverOn?sky:lobby?stage:native?modal:document.body;
  const twins=modal?.id==='twins83',veil=twins&&modal.querySelector('.veil .panel');
  surface=modal?(native?veil||modal:modal.querySelector(':scope>div:not([hidden]):not(.hidden)')||modal):coverOn?sky:lobby?stage:battle?by('battle-screen'):tab;
  if(!visible(surface))surface=modal||tab;
  overlay=!!modal||!coverOn&&!lobby;
  const fight=twins&&modal.classList.contains('live')&&!veil;
  intense=fight||!modal&&battle&&!coverOn||!!modal?.querySelector('.desk,.p67table');
  theme=themeOf(twins?modal.className:modal?.id||surface?.id||'');
  // 实时战斗已有逐帧绘制，进入战场时释放整块装饰画布，弹出升级面板时再启用。
  const stop=modal?.matches('#show89.cinema89,#ritual90')||document.hidden||!surface||WssMotion.reduced()||fight||coverOn&&cover.classList.contains('chase-paused')||!titleUp&&!title.classList.contains('title-hidden')&&!modal;
  const wash=!stop&&!modal&&overlay&&!battle&&!WssMotion.eco();
  if(wash&&stage.dataset.glow88!==theme){
   stage.dataset.glow88=theme;
   stage.style.setProperty('--silk-a',palettes[theme][0]+'83');
   stage.style.setProperty('--silk-b',palettes[theme][1]+'73')
  }else if(!wash)delete stage.dataset.glow88;
  if(stop){
   cancelAnimationFrame(frame);frame=0;canvas.remove();panel.remove();ring.remove();ro.disconnect();surface=null;return
  }
  if(prev!==surface||!frame){
   ro.disconnect();ro.observe(surface);
   if(overlay&&!modal)ro.observe(document.documentElement);
   lastTap=null;slow=last=0;lite=WssMotion.eco()
  }else if(WssMotion.eco())lite=true;
  if(!lobby||lite)ring.remove();
  if(overlay){
   if(canvas.parentNode!==shadow)shadow.append(canvas);
   if(panel.parentElement!==host)host.append(panel);
   panel.dataset.scene=modal?.id||surface.id;panel.dataset.theme=theme
  }else{
   panel.remove();if(canvas.parentElement!==host)host.append(canvas)
  }
  resize();
  if(!frame)frame=requestAnimationFrame(paint)
 }
 const observer=new MutationObserver(records=>{
  let changed=false;
  for(const m of records){
   const el=m.target;
   if(m.type==='attributes'&&m.attributeName==='open'&&el.tagName==='DIALOG'){
    const i=stack.indexOf(el);if(i>=0)stack.splice(i,1);
    if(el.open)stack.push(el);changed=true
   }else if(m.type==='attributes')changed=true;
   else if(el.tagName==='DIALOG'&&el.open||[...m.addedNodes,...m.removedNodes].some(n=>n.id==='phone-sheet'))changed=true
  }
  if(changed)queue()
 });
 for(const el of [title,cover,hall,view,by('battle-screen'),document.body,...tabs,...layers,...document.querySelectorAll('dialog')]){
  if(!el)continue;
  const dlg=el.tagName==='DIALOG';
  if(dlg&&el.open)stack.push(el);
  observer.observe(el,{attributes:true,attributeFilter:['class','hidden','open'],childList:dlg||el===document.body})
 }
 window.addEventListener('resize',queue);
 window.addEventListener('w66prefs',()=>{lite=WssMotion.eco();slow=0;queue()});
 window.addEventListener('scroll',()=>{if(overlay&&surface&&surface.matches('section[id^="view-"],#battle-screen'))queue()},{passive:true});
 matchMedia('(prefers-reduced-motion: reduce)').addEventListener?.('change',queue);
 document.addEventListener('visibilitychange',()=>{if(document.hidden){cancelAnimationFrame(frame);frame=last=0;delete stage.dataset.glow88}else queue()});
 sync()
})();
