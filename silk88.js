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
 let w,h,coverOn,lite,frame=0,time=0,last=0,scale=1,slow=0,recovery92=0;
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
  const dir=j%2?-1:1,b=coverOn?[.47,.625,.365][j]:[.38,.58,.23][j];
  const range=h*(coverOn?.085:.12),wind=t*(.81+j*.08)+j*3.8;
  const y=(u,k)=>h*b+range*(sin(u*5.4+wind)*.68+cos(u*9-t*.72+j)*.28+sin(u*2.5-t*.52)*.39)+k*(7+9*sin(wind+u*7))*Math.min(1.25,w/730);
  const x=u=>w*(dir===1?u:1-u);
  const center=coverOn?(t*(.137+j*.009)+[.92,.56,.31][j])%1.24-.12:(t*(.18+j*.014)+j*.37)%1.54-.27;
  const n=lite?32:62;
  const grad=g.createLinearGradient(x(0),0,x(1),0);
  for(let i=0;i<=12;i++){
   const u=i/12,p=Math.exp(-((u-center)**2)*20);
   grad.addColorStop(u,col+Math.round(38+214*p).toString(16).padStart(2,'0'))
  }
  g.globalAlpha=coverOn?(j===1?.24:.44):j===2?.24:.35;g.fillStyle=grad;g.beginPath();
  for(let i=0;i<=n;i++)g.lineTo(x(i/n),y(i/n,1));
  for(let i=n;i>=0;i--)g.lineTo(x(i/n),y(i/n,-1));
  g.fill();
  for(const k of [-1,0,1]){
   g.globalAlpha=coverOn?(k?.81:.52):k?.69:.35;g.lineWidth=k===-1?1.9:.85;g.strokeStyle=grad;g.beginPath();
   for(let i=0;i<=n;i++)g.lineTo(x(i/n),y(i/n,k));
   g.stroke()
  }
  halo(x(center),y(center,0),.22*w,.115*h,col,coverOn?.62:.46);
  if(coverOn){
   const u=x(center),v=y(center,-1),p=sin(4*t+j)**2;
   halo(u,v,w*.123,2.8+p*1.5,col,.92);
   glint(u,v,8+3*p,ivory,.98);
  }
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
 // Water planes and lantern reflections in native image coordinates. The camera never moves.
 const pools92={
 0:[.54,.87,.28,.1],2:[.54,.867,.25,.076],3:[.46,.83,.22,.14],4:[.44,.88,.27,.08],5:[.36,.82,.12,.08],
 10:[.54,.806,.18,.09],14:[.47,.841,.17,.115],15:[.44,.81,.2,.12],16:[.48,.77,.16,.087],21:[.58,.82,.25,.11],
 25:[.49,.87,.28,.09],36:[.52,.812,.18,.112],40:[.766,.87,.091,.065],41:[.59,.723,.19,.095],42:[.68,.836,.17,.071],
 43:[.557,.9,.175,.073],45:[.539,.826,.172,.072],46:[.534,.858,.205,.1],47:[.635,.85,.195,.108],
 48:[.437,.829,.209,.098],50:[.387,.625,.096,.034],52:[.588,.83,.163,.088],53:[.56,.828,.133,.112],
 55:[.551,.829,.17,.118],56:[.581,.87,.133,.061],59:[.576,.865,.22,.063],60:[.473,.748,.12,.06],
 63:[.595,.846,.141,.11],68:[.634,.862,.108,.084],69:[.64,.859,.181,.083],71:[.665,.819,.156,.108]
 };
 function reflect92(g,stage,variant,t,w,h,a,lite,rand,kind){
   const plane=pools92[variant];
   if(!plane||stage.dataset.imported92==='1')return;
   const [u,v,rx,ry]=plane,sw=Math.max(w,h*16/9),sh=sw*9/16;
   const cx=w*.5+(u-.5)*sw,cy=h*.5+(v-.5)*sh,r=sw*rx,b=sh*ry;
   if(cx+r<0||cx-r>w||cy+b<0||cy-b>h)return;
   g.save();g.translate(cx,cy);
   const rain=kind==='rain'||kind==='storm';
   g.lineCap='round';
   for(let k=0;k<(lite?14:48);k++){
    const id=k*3+217,z=rand(id)*1.86-.93,f=t*(.87+rand(id+2)*.9)+k*2.1;
    const x=(rand(id+1)-.5)*r*1.87*Math.sqrt(1-z*z),y=b*z+Math.sin(f*.8)*1.4*a;
    const pulse=(.5+.5*Math.sin(f))**2;
    g.globalAlpha=.08+.43*pulse;
    g.strokeStyle=k%4?'#ffd185':'#87e4ff';
    if(rain&&k%3===0){
      const age=f%2/2;g.globalAlpha=.44*(1-age);g.lineWidth=a;
      g.beginPath();g.ellipse(x,y,(3+age*19)*a,(.75+age*4)*a,0,0,2*Math.PI);g.stroke()
    }else{
      const drift=3*Math.cos(f)*a,len=(3+13*rand(k+62)*pulse)*a;
      g.lineWidth=(.55+.98*pulse)*a;
      g.beginPath();g.moveTo(x-len+drift,y);
      g.quadraticCurveTo(x,y+Math.sin(f)*2*a,x+len+drift,y);g.stroke()
    }
   }
   g.restore()
 }
// Hand painted weather linked to scene ids; fixed camera and time-based paths.
 function paintLand92(t) {
  const kind=stage.dataset.weather92,variant=Number(stage.dataset.variant92)||0;
  const fx=window.__WSS_PARTICLES!==false;
  const a=Math.min(1.45,Math.max(.55,Math.min(w/940,h/540)));
  const count=lite?10:Math.min(48,Math.max(21,Math.round(w*h/26500)));
  const rand=i=>{const u=sin(variant*4.23+8.88*i+1.34)*7347.77;return u-Math.floor(u)};
  const wrap=(x,m)=>(x%m+m)%m;
  const blue=['snow','tides','storm','rain','stars','aurora','neon'].includes(kind),rose=kind==='bloom';
  const warm=kind==='ember'||kind==='leaf'||kind==='lantern';
  g.save();g.setTransform(scale,0,0,scale,0,0);g.clearRect(0,0,w,h);
  g.globalCompositeOperation='lighter';
  const main=blue?'#80dfff':rose?'#ffb5cf':warm?'#ffac54':'#fff1bd';
  const x0=w*(.15+.7*rand(33)),y0=h*(.13+.17*rand(54));
  halo(x0,y0,w*.35,h*.36,main,.10+.05*cos(.6*t));
  function line(u,v,x,y,color,width,alpha) {
   g.beginPath();g.moveTo(u,v);g.lineTo(x,y);g.lineWidth=width;g.globalAlpha=alpha;g.strokeStyle=color;g.stroke()
  }
  reflect92(g,stage,variant,t,w,h,a,lite,rand,kind);
  if(kind==='aurora'||kind==='storm'||kind==='neon'){
   for(let j=0;j<(lite?1:3);j++){
    const base=(.15+.095*j)*h,amp=h*.065,c0=kind==='storm'?'#c7a9ff':['#8eedff','#6affda','#b69cff'][j];
    const band=g.createLinearGradient(0,base-amp,0,base+amp*2);
    band.addColorStop(0,c0+'00');band.addColorStop(.53,c0+'88');band.addColorStop(1,c0+'00');
    g.fillStyle=band;g.globalAlpha=.19+.083*sin(.93*t+j);
    g.beginPath();
    for(let x=-2;x<=w+16;x+=14){
     const y=base+amp*(sin(5*x/w+.39*t+j)+.37*sin(11*x/w-.3*t));
     if(x<0)g.moveTo(x,y);else g.lineTo(x,y)
    }
    g.lineTo(w,base-amp*2);g.lineTo(0,base-amp*2);g.fill()
   }
   if(kind==='storm'){
    const pulse=wrap(t+variant,9.3);
    if(pulse<1.2)halo(x0,h*.12,w*.55,h*.35,'#cadbff',.19*sin(PI*pulse/1.2)**4)
   }
  }
  if(kind==='gear'||kind==='stars'){
   for(let j=0;j<3;j++){
    const phase=t*(.16+.08*j)+j*2.1+variant;
    g.save();g.translate(x0,y0);g.rotate(-.38+.37*j);
    const rx=(120+j*58)*a,ry=(37+7*j)*a;
    if(kind==='gear'){
     g.globalAlpha=.18;g.strokeStyle=main;g.lineWidth=a;g.beginPath();g.ellipse(0,0,rx,ry,0,0,tau);g.stroke()
    }
    glint(rx*cos(phase),ry*sin(phase),a*4,main,.68);g.restore()
   }
  }
  if(['dawn','crane','bloom','mist','sand','leaf'].includes(kind)){
   g.save();g.translate(x0,0);g.rotate(.26+.07*sin(.3*t));
   const shaft=g.createLinearGradient(0,0,0,h*.86);shaft.addColorStop(0,'#fff6cd');shaft.addColorStop(1,'#ffdaa200');
   for(let j=0;j<5;j++){
    const x=w*(rand(j+93)-.5)*.54,b=w*(.012+.063*rand(84+j));
    g.beginPath();g.moveTo(x,0);g.lineTo(x+b,0);g.lineTo(x+2*b,h*.86);g.lineTo(x-.7*b,h*.86);g.closePath();
    g.fillStyle=shaft;g.globalAlpha=.049+.023*sin(t*.59+j*2);g.fill()
   }
   g.restore()
  }
  if(kind==='mist'||kind==='sand'){
   for(let j=0;j<3;j++){
    const x=wrap((j*.46+.02*t)*w,1.5*w)-.25*w;
    halo(x,h*(.64+.033*j),w*.44,h*(.06+.015*j),main,.07)
   }
  }
  if(kind==='crane'||kind==='mist'){
   const d=wrap(t*.048+rand(25),1.6)-.16;
   for(let j=0;j<3;j++){
    const x=d*w-j*48*a, y=h*(.34-.12*d)+a*(j*13+8*sin(1.3*t+j));
    if(x>-80&&x<w+80){g.globalAlpha=.88;g.globalCompositeOperation='source-over';crane(x,y,a*(.59-j*.09),t*3.86-.62*j);g.globalCompositeOperation='lighter'}
   }
  }
  if(fx)for(let i=0;i<count;i++){
   const z=.3+.7*rand(i+66),k=i*2.17+variant;
   let x=rand(i)*w,y=rand(i+103)*h;
   const p=t*(.48+.48*z)+k;
   if(kind==='rain'||kind==='storm'){
    y=wrap(y+t*(280+310*z),h+80)-40;
    x=wrap(x-.21*y+8*sin(.57*t+k),w+40)-20;
    line(x,y,x-3*z,y+16*z,'#d4eeff',.45+z,.16+.28*z)
   }else if(kind==='bloom'||kind==='leaf'||kind==='snow'){
    y=wrap(y+(.044+.063*z)*h*t,h+50)-25;
    x=wrap(x+z*t*27+46*sin(p),w+96)-48;
    g.save();g.globalCompositeOperation='source-over';g.translate(x,y);g.rotate(p+sin(p*.7));
    g.scale(a*z*(.84+.37*z),a*z*(.26+.74*Math.abs(sin(1.9*p))));
    g.globalAlpha=.45+.42*z;
    if(kind==='snow'){
     g.fillStyle='#f6faff';g.beginPath();g.arc(0,0,1.4+1.9*z,0,tau);g.fill()
    }else{
     g.fillStyle=rose?(i%2?'#ffafcc':'#ffe2df'):(i%2?'#ffc55d':'#f67635');
     g.beginPath();g.moveTo(-7,1);g.bezierCurveTo(-5,-2,-1,-6,3,-4);g.lineTo(3,-2);g.lineTo(6,-3);g.bezierCurveTo(8,1,4,5,-7,1);g.fill();
     line(-6,1,4,-1,rose?'#fff3dc':'#ffe481',.72,.7);
    }
    g.restore()
   }else if(kind==='lantern'&&i%4===0){
    y=wrap(y-t*(7+9*z),h+66)-33;x+=a*23*sin(.52*t+k);
    const r=a*(2+4*z);
    halo(x,y,r*5,r*5,'#ff9139',.47);
    g.save();g.globalCompositeOperation='source-over';g.translate(x,y);g.rotate(.13*sin(p));g.globalAlpha=.85;
    g.fillStyle='#df5327';g.fillRect(-r,-1.2*r,r*2,r*2.35);
    g.fillStyle='#ffe999';g.fillRect(-.63*r,-r,1.26*r,1.9*r);
    line(0,r,0,r*2.3,'#f79434',1,.86);g.restore()
   }else if(kind==='neon'||kind==='sand'){
    y=h*(.18+.79*rand(i));x=wrap(x+(100+180*z)*t,w+85)-42;
    line(x,y,x+36*z,y-5*z,i%2?'#f87dd7':'#8ceeff',z*1.4,.29)
   }else{
    const speed=kind==='ember'?38:9;
    y=wrap(y-t*speed*z,h+20)-10;
    x+=sin(p)*11;
    glint(x,y,(1.3+2.7*z)*a,main,.15+.62*sin(p*1.22)**4)
   }
  }
  g.restore()
 }

// 灯河 · 绘制于 sky88。坐标来自横、竖两幅画的原始尺寸，随 CSS cover 同步裁切。
 // 河道的折线沿石岸内缘。水面亮纹只由波面法线与各组灯火计算，不读取底图像素。
 const riverViews=[
  {W:1672,H:941,align:.47,moon:[352,129,80],clock:[1495,454,40],bridge:[841,598,84,21],
   orbit:[211,220,383,146,572,65,433,57],crest:[1427,131,1496,64,1623,35,1690,13],
   lamps:[[268,356,27],[371,409,22],[423,389,16],[211,415,17],[163,426,14],[269,539,15],[452,601,13],[1366,565,22],[1498,552,18],[1614,584,14],[1489,600,11],[1585,596,10],[1319,594,10],[1267,605,10],[1394,280,21]],
   streams:[[1144,403,1178,397,1134,485],[1296,355,1349,346,1287,434],[1570,319,1598,313,1559,369]],
   banks:[[0,773],[229,752],[477,705],[477,671],[651,660],[796,654],[889,654],[1150,674],[1150,678],[1303,690],[1303,697],[1672,738]],
   // 光带中心、半宽、颜色、强度。青色钟光和月下的银色远光在暖灯之间。
   lights:[[55,10,0,.8],[118,17,0,.86],[175,17,2,.91],[224,11,0,1],[281,15,0,1],[374,27,0,1.2],[490,18,0,1.1],[600,9,0,.82],[758,11,0,.8],[840,25,3,1.26],[923,13,0,.8],[1022,12,0,.61],[1100,14,0,.99],[1212,18,0,1],[1278,13,0,.95],[1315,17,1,1.27],[1367,11,0,1],[1420,13,0,1],[1516,17,0,1.14],[1603,14,0,1]]},
  {W:863,H:1823,align:.32,moon:[165,309,76],clock:[756,950,40],bridge:[427,1095,74,22],
   orbit:[30,402,154,339,413,254,262,239],crest:[611,198,689,114,804,109,888,14],
   lamps:[[138,872,23],[207,912,19],[247,893,16],[99,929,14],[57,937,14],[140,1056,13],[251,1110,11],[650,1067,19],[767,1052,16],[834,1098,13],[741,1110,10],[610,1102,9],[718,751,20]],
   streams:[[533,855,563,847,522,925],[657,813,701,804,646,875],[826,792,846,784,815,809]],
   banks:[[0,1265],[185,1237],[277,1210],[277,1188],[353,1166],[389,1156],[467,1156],[555,1170],[555,1180],[600,1197],[600,1203],[863,1250]],
   lights:[[22,8,0,.92],[81,13,2,.83],[111,8,0,.74],[156,14,0,1],[211,14,0,1],[283,10,0,.97],[318,10,0,.82],[356,7,0,.6],[428,26,3,1.3],[502,8,0,.76],[553,10,0,.81],[596,12,0,1],[624,10,1,1.24],[658,10,0,1],[691,13,0,1],[758,13,0,1.21],[813,11,0,.97]]}
 ];
 const waveSin=Float32Array.from({length:2048},(_,i)=>sin(i*tau/2048));
 const lamplight=(t,i)=>.69+.22*sin(2.31*t+i*1.91)+.09*sin(4.19*t+i*3.7);
 let water=null;
 function makeSurface(scene,small){
  const portrait=scene===riverViews[1],width=small?216:portrait?312:548,height=small?66:portrait?178:118;
  const layer=document.createElement('canvas');layer.width=width;layer.height=height;
  const c=layer.getContext('2d'),pixels=c.createImageData(width,height);
  const top=Math.min(...scene.banks.map(p=>p[1])),extent=scene.H-top;
  const clip=new Path2D();
  for(const [x,y] of scene.banks)clip.lineTo(x,y);
  if(portrait){clip.lineTo(863,1585);clip.lineTo(606,scene.H)}else clip.lineTo(scene.W,scene.H);
  clip.lineTo(0,scene.H);clip.closePath();
  const lamps=scene.lights.map(([x,r,k,power],i)=>{
   const at=width*x/scene.W,spread=r*width/scene.W,profile=[];
   for(let col=Math.max(0,Math.floor(at-3*spread));col<=Math.min(width-1,at+3*spread);col++)
    profile.push([col,power*Math.exp(-.5*((col-at)/spread)**2)]);
   const source=scene.lamps.reduce((best,l,j)=>Math.abs(l[0]-x)<Math.abs(scene.lamps[best][0]-x)?j:best,0);
   return {profile,k,source};
  });
  return {scene,small,width,height,c,layer,pixels,top,extent,clip,lamps,env:new Float32Array(3*width),at:-10};
 }
 function shadeWater(a,t){
  const {width:n,height:m,c,pixels,env,lamps}=a;
  const bytes=pixels.data,S=waveSin;
  env.fill(0);
  for(const {profile,k,source} of lamps){
   const pulse=k===3?.91+.17*sin(t*1.27):k===1?.83+.23*cos(t*1.72):.46+.74*lamplight(t,source);
   const r=k===1?35:k===3?202:255,b=k===0?78:k===2?148:254,v=k===0?166:k===2?52:228;
   for(const [col,weight] of profile){
    const amp=pulse*weight;
    env[col*3]+=amp*r;env[col*3+1]+=amp*v;env[col*3+2]+=amp*b;
   }
  }
  // 远处波长缩短。相向的深水波、侧风和细浪反射不同方位的灯光。
  let i=0;
  for(let y=0;y<m;y++){
   const z=y/m,q=1/(.92+z),depth=m*z*q;
   const span=(n>400?546:310)*q/n;
   const dp=29*span,df=-52*span,db=14*span;
   let p=depth*1033-t*1080-dp*n*.5+187*sin(z*51+t*.8);
   let f=depth*1594+t*1530-df*n*.5+195*sin(z*197-t);
   let b=depth*646-t*720-db*n*.5+133*cos(z*19+.6*t);
   let ripple=depth*2408-610*t+242*cos(z*153-t*.7);
   const sw=(.006+.018*z)*n,rise=1.02-.38*z;
   for(let x=0;x<n;x++){
    const noise=S[ripple&2047],v=S[b&2047],s=S[(p+199*v+41*noise)&2047],u=S[(f+208*s+66*noise)&2047];
    const slope=.43*s+.28*u+.16*v+.13*noise;
    const j=3*Math.min(n-1,Math.max(0,x+sw*(.69*s-.57*u+.88*v)|0));
    const band=Math.max(0,1-Math.abs(slope-.44)*2.4);
    const glimmer=band*band,shine=rise*(.12+1.87*glimmer);
    bytes[i++]=4+env[j]*shine+glimmer*20;
    bytes[i++]=27+19*(1-z)+env[j+1]*shine+glimmer*42;
    bytes[i++]=66+34*(1-z)+env[j+2]*shine+glimmer*63;
    bytes[i++]=39+(.95-slope)*41+glimmer*125;
    p+=dp;f+=df;b+=db;ripple+=103*span;
   }
  }
  c.putImageData(pixels,0,0);a.at=t;
 }
 function canal(t,d){
  if(!water||water.scene!==d||water.small!==lite)water=makeSurface(d,lite);
  const a=water;
  if(t-a.at>=(lite?.048:.031))shadeWater(a,t);
  g.save();g.clip(a.clip);g.globalCompositeOperation='source-over';g.globalAlpha=1;
  g.drawImage(a.layer,0,a.top,d.W,a.extent);
  g.globalCompositeOperation='lighter';
  const step=lite?3:1;
  for(let j=0;j<d.lights.length;j+=step){
   const [x,r,k]=d.lights[j],col=['#ffae54','#37e6ff','#f950a8','#a2eaff'][k];
   for(let i=0;i<(lite?3:8);i++){
    const f=j*34.5+i*13.12+t*(1.8+.14*(j%6)),p=sin(f)**6;
    const z=(.039+i*.112+.041*sin(j*18+i*7)+.015*sin(.7*f));
    const u=x+cos(f*.69+i)*r*(.4+z),y=a.top+z*a.extent;
    const len=(2+12*z+7*p)*(.81+.46*sin(j*37+i));
    halo(u,y,len*1.7,2+4*z,col,p*.64);
    g.fillStyle=col;g.globalAlpha=.08+.74*p;g.fillRect(u-len,y,len*2,1+1.4*z);
   }
  }
  // 水面远处的三色星光。与倒影共用河岸剪裁路径。
  for(let j=0;j<(lite?24:42);j++){
   const x=(.5+.46*sin(j*31.4+j*7.5)+.031*sin(2*t+j))*d.W,y=a.top+(.12+(j%9)*.058)*a.extent;
   g.fillStyle=tones.title[j%3];g.globalAlpha=.14+.46*sin(t*2.2+j*8)**4;
   g.fillRect(x,y,(6+42*sin(j*42+t*2)**2)*d.W/1050,1.9)
  }
  // 水上的涟漪逐圈扩散，岸边与桥面不会被覆盖。
  g.lineCap='round';
  for(let i=0;i<(lite?3:8);i++){
   const time=t*.41+.382*i,age=time%1,cycle=Math.floor(time);
   const x=d.W*(.5+.424*sin(i*13.32+cycle*73.13)),z=.29+.57*(.5+.5*cos(i*34+cycle*32));
   const y=a.top+z*a.extent,rx=(20+45*z)*age;
   g.strokeStyle=i%3?'#8edfff':'#ffd891';
   for(let j=0;j<3;j++){
    const r=rx-j*7;if(r<1)continue;
    g.globalAlpha=.58*(1-age)*Math.min(1,r/6);g.lineWidth=1+z;
    g.beginPath();g.ellipse(x,y,r,r*(.13+.11*z),0,j*.9+age,4.7+j*.9+age);g.stroke();
   }
  }
  g.restore()
 }

function cascade(t,fall,id){
  const [x,y,r,b,u,v]=fall;
  const n=lite?12:32;
  g.lineCap='round';
  for(let j=0;j<n;j++){
   const f=(t*(.68+.08*(j%5))+j*.618+id*.5)%1;
   const k=(j*13%n)/n,s=x+(r-x)*k,top=y+(b-y)*k;
   const end=Math.min(1,f+.11+j%4*.075);
   const project=z=>s+(u-x)*(1-(1-z)**3)+1.14*sin(6*z+t+j);
   const drop=z=>top+(v-top)*(.22*z+.78*z*z);
   g.globalAlpha=.82*sin(PI*f)**.61;g.lineWidth=.9+(j%4)*.76;
   g.strokeStyle=j%3?'#72efff':'#fffdeb';
   g.beginPath();g.moveTo(project(f),drop(f));
   g.quadraticCurveTo(project((f+end)/2),drop((f+end)/2),project(end),drop(end));g.stroke();
  }
  for(let j=0;j<(lite?2:6);j++){
   const f=(t*.52+j*.381)%1;
   halo(u+(r-x)*.48+sin(j*43+f)*24,v-12*f,24+22*f,12+13*f,'#90eaff',.44*sin(f*PI));
  }
 }
 function passStar(t,arc,col,period){
  const [x0,y0,x1,y1,x2,y2,x3,y3]=arc;
  const pos=(a,b,c,d,f)=>a*(1-f)**3+3*b*f*(1-f)**2+3*c*f*f*(1-f)+d*f*f*f;
  const age=(t/period)%1*1.28;
  g.strokeStyle=col;g.lineCap='round';
  for(let j=0;j<18;j++){
   const f=age-.011*j;if(f<0||f>1)continue;
   const x=pos(x0,x1,x2,x3,f),y=pos(y0,y1,y2,y3,f),a=(1-j/18)*Math.min(1,f*9,(1-f)*7);
   if(!j)glint(x,y,8,col,a);
   g.lineWidth=1+3*a;g.globalAlpha=a;g.beginPath();g.moveTo(x,y);
   g.lineTo(pos(x0,x1,x2,x3,f-.012),pos(y0,y1,y2,y3,f-.012));g.stroke();
   if(j%3===0)halo(x,y,18,12,col,.48*a)
  }
 }
 function nightRiver(t){
  const d=riverViews[h>=w?1:0],s=Math.max(w/d.W,h/d.H);
  g.save();g.translate((w-s*d.W)*.5,(h-s*d.H)*d.align);g.scale(s,s);
  canal(t,d);
  const [mx,my,mr]=d.moon,moon=.5+.5*sin(t*1.27);
  halo(mx,my,mr*(2.65+moon*.54),mr*(2.65+moon*.54),'#ffa855',.24+.43*moon);
  // 月下的斜光从月轮发散，光束逐渐消隐在水面之前。
  g.save();g.translate(mx,my);g.rotate(-.53+.071*sin(t*.41));
  const length=d.H*.58;
  const shafts=g.createLinearGradient(0,mr*.78,0,length);
  shafts.addColorStop(0,'#ffda9600');shafts.addColorStop(.14,'#ffdfaaa4');shafts.addColorStop(.42,'#ffe6c15f');shafts.addColorStop(1,'#a2cfff00');
  g.fillStyle=shafts;
  for(let i=-4;i<5;i++){
   const v=i*.106+.043*cos(i+t*.55),l=.006+.022*sin(i*.79+t*.65)**2;
   g.globalAlpha=.13+.22*sin(i*3.45+t*.88)**2;g.beginPath();
   g.moveTo(-2,0);g.lineTo((v-l)*length,length);g.lineTo((v+l)*length,length);g.lineTo(2,0);g.fill()
  }
  g.restore();
  passStar(t+.35,d.orbit,'#f6a0ec',3.3);
  passStar(t+1.52,d.crest,'#62dcff',4.3);
  const [cx,cy,r]=d.clock,clock=.5+.5*cos(1.72*t);
  halo(cx,cy,3.35*r,3.35*r,'#45dcff',.18+.5*clock);
  g.strokeStyle='#b2ffff';g.lineWidth=2.7;g.globalAlpha=.22+.46*clock;
  g.beginPath();g.arc(cx,cy,r+6,t*.74,t*.74+1.65);g.stroke();
  glint(cx+(r+6)*cos(.74*t+1.65),cy+(r+6)*sin(.74*t+1.65),4.6,'#42faff',.93);
  d.streams.forEach((fall,i)=>cascade(t,fall,i));
  for(let i=0;i<d.lamps.length;i++){
   const [x,y,r]=d.lamps[i],b=lamplight(t,i);
   halo(x,y,3.6*r,4*r,'#ff8525',.64*b*b);
   halo(x,y+1,1.44*r,1.65*r,'#ffd576',.53*b*b);
  }
  const [x,y,rx,ry]=d.bridge;
  for(let i=-4;i<=4;i++){
   const pulse=.5+.5*cos(t*2-i*.85);
   halo(x+i*rx/4,y+i*i*ry/16,11+12*pulse,15+14*pulse,'#ffb04f',.18+.79*pulse*pulse)
  }
  g.restore()
 }

 function draw(){
  if(!coverOn&&stage.dataset.weather92)return paintLand92(time);
  const t=time,colors=tones[coverOn?'title':stage.dataset.season]||tones.spring;
  g.setTransform(scale,0,0,scale,0,0);g.clearRect(0,0,w,h);g.globalCompositeOperation='lighter';
  for(let j=0;j<3;j++){
   const x=w*(.5+.41*sin(.54*t+j*2.12)),y=h*((coverOn?.38:.32)+.19*cos(.87*t+j*2.8));
   halo(x,y,w*.37,h*.28,colors[j],.22+.1*sin(t*1.82+j));
  }
  if(coverOn)nightRiver(t);
  else{
  // 暖色斜光随风摆动。
  g.save();g.translate(w*(.58+.14*cos(t*.46)),0);g.rotate(.48+.12*sin(t*.52));
  const shaft=g.createLinearGradient(0,0,0,h*.84);shaft.addColorStop(0,colors[2]+'88');shaft.addColorStop(1,colors[2]+'00');
  for(let i=-4;i<5;i++){
   const x=i*w*.065+12*sin(t*.64+i),size=w*(.005+.019*cos(i*5.3+t*.91)**2);
   g.globalAlpha=.12+.16*cos(t*.74+i)**2;g.fillStyle=shaft;g.beginPath();g.moveTo(x,0);g.lineTo(x+size,0);g.lineTo(x+size*2,h*.84);g.lineTo(x-size,h*.84);g.fill()
  }
  g.restore();
  }
  for(let j=0;j<(!coverOn&&lite?1:3);j++)silk(j,t,colors[j]);
  const birds=(t*.086+.42)%1.55-.15;
  // 两列错开的鹤群，越过画外再回绕。窄屏和省电档也保留两翼和三道光。
  for(let j=0;j<(lite?(coverOn?4:2):5);j++){
   const size=coverOn?Math.min(1.23,w/810+.18)*(1-j*.092):Math.min(1.14,w/890+.17)*(1-j*.112);
   const x=coverOn?((t*.079+.91-[0,.109,.57,.668,.769][j])%1.22-.11)*w:birds*w-j*size*79;
   const y=coverOn?h*(.412-.06*sin(x/w*4.1-.34)+.022*sin(t*1.5+j*.3))+(j%2?1:-1)*size*(j+1)*6:
    h*(.27-.073*sin(x/w*4.1-.34)+.023*sin(t*1.5+j*.3))+(j%2?1:-1)*j*size*12;
   halo(x,y,64*size,40*size,colors[2],.48);
   g.globalAlpha=.97-j*.074;g.globalCompositeOperation='source-over';crane(x,y,size,t*4.45-j*.62);g.globalCompositeOperation='lighter'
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
 let budget92=0,paintCost92=0;
 function paint(ms){
  frame=(globalThis.Motion136?.frame||requestAnimationFrame)(paint);
  if(window.Origin136?.covers137?.()){last=ms;budget92=0;return}
  const gap=ms-last;
  // Carry fractional refresh time on 90/144/165Hz displays. Never catch up missed frames.
  const step92=lite?50:intense||overlay||w<760?1000/30:1000/60;
  if(!last||gap>90)budget92=0;
  if(last&&gap+budget92<step92-.65)return;
  budget92=last&&gap<90?Math.min(step92*.72,Math.max(0,budget92+gap-step92)):0;
  const start92=performance.now();
  if(last&&!lite){
   slow=Math.max(0,slow+(gap>48||paintCost92>8?2:-1));if(slow>20){lite=true;recovery92=ms+5000;ring.remove();resize()}
  }else if(lite&&recovery92&&ms>=recovery92&&!WssMotion.eco()){
   recovery92=slow=0;lite=false;resize()
  }
  time+=last?Math.min(.115,gap/1000):0;last=ms;
  if(overlay)illuminate();else{
   draw();
   if(coverOn&&w&&h)document.getElementById('wss-boot')?.skyPaint1181?.(innerWidth,innerHeight)
  }
  paintCost92=paintCost92*.87+.13*(performance.now()-start92)
 }
 function resize(){
  if(overlay){
   const b=surface.getBoundingClientRect();
   const left=Math.max(0,b.left),top=Math.max(0,b.top);
   const width=Math.max(1,Math.min(innerWidth,b.right)-left),height=Math.max(1,Math.min(innerHeight,b.bottom)-top);
   const radius=getComputedStyle(surface).borderRadius;
   for(const [k,v] of Object.entries({top,left,width,height})){
    if(panel.style[k]!==v+'px')panel.style.setProperty(k,v+'px','important')
   }
   if(panel.style.borderRadius!==radius)panel.style.setProperty('border-radius',radius,'important');
   // This is a borderless fixed panel. Reuse the measured content size instead of
   // flushing layout a second time after setting its bounds.
   w=Math.round(width);h=Math.round(height)
  }else{w=canvas.clientWidth;h=canvas.clientHeight}
  scale=Math.min(devicePixelRatio||1,1.28,Math.sqrt((lite?210000:overlay?380000:800000)/Math.max(1,w*h)));
  const pw=Math.round(w*scale),ph=Math.round(h*scale);
  if(canvas.width!==pw||canvas.height!==ph){canvas.width=pw;canvas.height=ph}
 }
 let pending=0;
 function queue(){if(!pending)pending=(globalThis.Motion136?.frame||requestAnimationFrame)(sync)}
 const ro=new ResizeObserver(queue);
 function sync(){
  pending=0;
  const modal=current(),tab=tabs.find(visible),prev=surface;
  window.StellarMotion?.cover(!!modal);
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
  // Both surfaces already paint the available screen. A second animated full-screen layer burns mobile GPU time.
  const selfPainted=modal?.matches('#seaGate,#lampGarden,#shan113,#ww2-player')||modal?.matches('#show89.lampArcade')&&(matchMedia('(pointer: coarse)').matches||!matchMedia('(pointer: fine)').matches&&navigator.maxTouchPoints>0&&Math.min(innerWidth,innerHeight)<=800);
  const painting=(lobby&&window.StellarMotion?.managed)||(modal?.id==='wss-bg-gallery-modal'&&by('waPeek')?.hidden===false);
  const stop=painting||by('crane-edge')?.open||selfPainted||(!modal&&activeTab==='view-finance'&&!coverOn)||(modal?.matches('#show89.cinema89,#ritual90,#star93,#wss-calendar-modal,#arc104,#ferry110')||!modal&&battle&&!coverOn)||document.hidden||!surface||WssMotion.reduced()||fight||coverOn&&cover.classList.contains('chase-paused')||!titleUp&&!title.classList.contains('title-hidden')&&!modal;
  const wash=!stop&&!modal&&overlay&&!battle&&!WssMotion.eco();
  if(wash&&stage.dataset.glow88!==theme){
   stage.dataset.glow88=theme;
   stage.style.setProperty('--silk-a',palettes[theme][0]+'83');
   stage.style.setProperty('--silk-b',palettes[theme][1]+'73')
  }else if(!wash)delete stage.dataset.glow88;
  if(stop){
   (globalThis.Motion136?.cancel||cancelAnimationFrame)(frame);frame=0;canvas.remove();panel.remove();ring.remove();ro.disconnect();surface=null;return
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
   const scene=modal?.id||surface.id;
   if(panel.dataset.scene!==scene)panel.dataset.scene=scene;
   if(panel.dataset.theme!==theme)panel.dataset.theme=theme
  }else{
   panel.remove();if(canvas.parentElement!==host)host.append(canvas)
  }
  resize();
  if(!frame)frame=(globalThis.Motion136?.frame||requestAnimationFrame)(paint)
 }
 const observer=new MutationObserver(records=>{
  let changed=false;
  for(const m of records){
   const el=m.target;
   // Late-loaded games mount after the lobby. Stop weather behind their full-screen dialog.
   if(m.type==='childList'&&el===document.body){
    for(const node of m.removedNodes)if(node.tagName==='DIALOG'){
     const at=stack.indexOf(node);if(at>=0){stack.splice(at,1);changed=true}
    }
    for(const node of m.addedNodes)if(node.tagName==='DIALOG'){
     observer.observe(node,{attributeFilter:['open','class','hidden'],childList:true});
     if(node.open&&!stack.includes(node)){stack.push(node);changed=true}
    }
   }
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
 document.addEventListener('wss-crane-visibility',queue);
 stage.addEventListener('wssweather',queue);window.addEventListener('resize',queue);
 window.addEventListener('w66prefs',()=>{lite=WssMotion.eco();slow=0;queue()});
 let positionFrame=0;
 window.addEventListener('scroll',()=>{
  if(positionFrame||!overlay||!surface?.matches('section[id^="view-"],#battle-screen'))return;
  positionFrame=(globalThis.Motion136?.frame||requestAnimationFrame)(()=>{
   positionFrame=0;if(overlay&&surface?.isConnected&&frame&&!pending)resize()
  })
 },{passive:true});
 matchMedia('(prefers-reduced-motion: reduce)').addEventListener?.('change',queue);
 document.addEventListener('visibilitychange',()=>{if(document.hidden){(globalThis.Motion136?.cancel||cancelAnimationFrame)(frame);frame=last=0;delete stage.dataset.glow88}else queue()});
 sync()
})();
