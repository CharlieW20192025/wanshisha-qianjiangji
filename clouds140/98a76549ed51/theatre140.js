/* 飞渡 / dependency-free spatial navigation. All coordinates are local CSS pixels. */
(function(scope){
'use strict';
const TAU=Math.PI*2, clamp=(x,l=0,h=1)=>Math.max(l,Math.min(h,x));
const off=()=>matchMedia('(prefers-reduced-motion:reduce)').matches||document.hidden;
let current=null;
function fly({from,to,ink='#59efff',metal='#ffdd96',style=0,duration=550,light=false,draw,quiet=false}={}){
 current?.stop();
 if(quiet||off())return;
 const w=innerWidth,h=innerHeight,size=Math.hypot(w,h),mobile=matchMedia('(pointer:coarse)').matches;
 const a=from||[w*.5,h*.45], b=to||[w*.5,h*.45],plane=document.createElement('canvas');
 const scale=Math.min(light?.65:1.45,devicePixelRatio||1,(light?710:mobile?1100:1640)/Math.max(w,h));
 plane.setAttribute('aria-hidden','true');plane.dataset.passage='';
 plane.style.cssText='position:fixed;inset:0;pointer-events:none;z-index:2147483000;width:100%;height:100%;contain:strict;margin:0;';
 plane.width=Math.max(1,w*scale|0);plane.height=Math.max(1,h*scale|0);
 const ctx=plane.getContext('2d',{alpha:true,desynchronized:true});if(!ctx)return;
 ctx.scale(scale,scale);document.body.appendChild(plane);
 let id=0,seen=0,t0=performance.now(),timer;
 function stop(){
  if(!plane.isConnected)return;
  cancelAnimationFrame(id);clearTimeout(timer);plane.remove();current=null;
  document.removeEventListener('visibilitychange',stop);window.removeEventListener('resize',stop)
 }
 current={stop};timer=setTimeout(stop,duration+220);
 document.addEventListener('visibilitychange',stop);window.addEventListener('resize',stop);
 const count=light?28:mobile?50:82;
 const rays=Array.from({length:count},(_,i)=>{
  let a=(i*2.39996+style*.08);return [Math.cos(a),Math.sin(a),((i*53)%97)/97,(1+i%4)*.065,i%3?ink:metal]
 });
 function frame(now){
  const t=clamp((now-t0)/duration);
  if(t>=1||!plane.isConnected)return stop();
  id=requestAnimationFrame(frame);
  if(light&&now-seen<28)return;seen=now;
  const d=t*t*(3-2*t),x=a[0]+(b[0]-a[0])*d,y=a[1]+(b[1]-a[1])*d;
  const fade=Math.sin(Math.PI*Math.pow(t,.78)),tilt=Math.min(.53,(x-w/2)/w*.6+.25)*(1-d),twist=style%2?1:-1;
  ctx.clearRect(0,0,w,h);ctx.save();ctx.translate(x,y);
  const iris=size*(.02+.90*d);
  const veil=ctx.createRadialGradient(0,0,0,0,0,Math.max(1,iris*1.15));
  veil.addColorStop(0,ink+'14');veil.addColorStop(.58,'#05102c89');veil.addColorStop(.84,ink+'80');veil.addColorStop(1,'#020818ee');
  ctx.globalAlpha=fade;ctx.fillStyle=veil;ctx.fillRect(-x,-y,w,h);
  ctx.globalCompositeOperation='lighter';
  // The camera travels through a world-space sequence of beveled hoops.
  const lens=size*.175;
  function proj(i,n,depth,rad,ang,sides){
    let u=(i/n)*TAU;
    const z=depth+rad*tilt*Math.cos(u+ang),k=lens/Math.max(.055,z);
    if(sides){
      let edge=TAU/sides;
      rad*=Math.cos(edge*.5)/Math.cos(u%edge-edge*.5)
    }
    return [Math.cos(u+ang)*k*rad,Math.sin(u+ang)*k*rad,k];
  }
  const sides=[0,8,6,0,4][style%5];
  for(let layer=light?1:3;layer>=0;layer--){
    let z=1.45+layer*.68-3.25*d;
    if(z<.09)continue;
    let ang=twist*(t*.92+layer*.33),N=sides?sides*6:60;
    function ring(rad,thick,alpha,color,dash=[]){
     ctx.lineWidth=thick;ctx.globalAlpha=alpha*fade*clamp(1.6/z)*clamp((z-.08)*4);
     ctx.setLineDash(dash);ctx.strokeStyle=color;ctx.beginPath();
     for(let i=0;i<=N;i++){const p=proj(i,N,z,rad,ang,sides);if(!i)ctx.moveTo(p[0],p[1]);else ctx.lineTo(p[0],p[1])}
     ctx.stroke()
    }
    ring(1,Math.min(45,lens/z*.08),.15,ink);ring(.93,1.7,.79,metal);
    ring(1.04,3,.89,ink);ring(1.13,1.2,.74,metal,[24,5,3,5]);ctx.setLineDash([]);
    ctx.beginPath();
    for(let i=0;i<N;i++){
      const p=proj(i,N,z,1,ang,sides),q=proj(i,N,z,i%(sides?6:5)?1.05:1.26,ang,sides);
      ctx.moveTo(p[0],p[1]);ctx.lineTo(q[0],q[1])
    }
    ctx.stroke()
  }
  ctx.globalAlpha=fade*.88;
  for(const [dx,dy,seed,len,c] of rays){
    const z=2.6*(1-((seed+1.12*d)%1))+.1;
    const l=lens/z,r=lens/(z+len);
    ctx.strokeStyle=c;ctx.lineWidth=clamp(1/z,.6,2.7);ctx.beginPath();ctx.moveTo(r*dx,r*dy);ctx.lineTo(l*dx,l*dy);ctx.stroke()
  }
  ctx.restore();if(draw)draw({t,d,x,y,ctx});
 }
 frame(t0+12);return current
}
function compass({handle,pad,targets,highlight,commit,cancel,open,close,dead=24}){
 let start=null,idx=-1,hold=false,via=false,prev,ignore=false;
 const all=()=>Array.from(targets());
 function preview(i){
  if(i===idx)return;
  const items=all();idx=i;
  items.forEach((node,n)=>node.toggleAttribute('data-aim',n===i));
  highlight?.(items[i],i)
 }
 function present(touch){
   if(hold)return;
   prev=document.activeElement;hold=true;open?.(touch);pad.hidden=false;
   handle.setAttribute('aria-expanded','true');
   pad.setAttribute('data-alive','');
 }
 function hide(focus=true){
   if(!hold)return;
   hold=false;start=null;via=false;preview(-1);pad.hidden=true;pad.removeAttribute('data-alive');
   handle.setAttribute('aria-expanded','false');close?.();if(focus&&prev?.isConnected)prev.focus({preventScroll:true})
 }
 function select(n){
   const node=all()[n];if(!node)return;
   hide(false);commit?.(node,n)
 }
 function aim(e){
   const rect=pad.getBoundingClientRect(),dx=e.clientX-rect.left-rect.width/2,dy=e.clientY-rect.top-rect.height/2;
   if(Math.hypot(dx,dy)<dead||e.clientX<0||e.clientY<0||e.clientX>innerWidth||e.clientY>innerHeight){preview(-1);return}
   let best=-1,dist=Infinity;
   all().forEach((n,i)=>{
     const r=n.getBoundingClientRect(),d=Math.hypot(r.left+r.width/2-e.clientX,r.top+r.height/2-e.clientY);
     if(d<dist){best=i;dist=d}
   });preview(best)
 }
 function down(e){
  if(!e.isPrimary||e.button!==0||start)return;
  ignore=false;start={x:e.clientX,y:e.clientY,id:e.pointerId,src:e.currentTarget};
  if(start.src===handle)start.src.setPointerCapture?.(e.pointerId);
  via=false
 }
 function move(e){
  if(!start||e.pointerId!==start.id)return;
  if(!via&&Math.hypot(e.clientX-start.x,e.clientY-start.y)<6)return;
  if(!via)start.src.setPointerCapture?.(e.pointerId);present(true);via=true;aim(e)
 }
 function up(e){
  if(!start||start.id!==e.pointerId)return;
  start=null;
  if(via){ignore=true;aim(e);if(idx<0){hide();cancel?.()}else select(idx)}
 }
 function abort(){if(start||hold){start=null;hide();cancel?.()}}
 for(const el of [handle,pad]){
   el.addEventListener('pointerdown',down);el.addEventListener('pointermove',move);
   el.addEventListener('pointerup',up);el.addEventListener('pointercancel',abort);
   el.addEventListener('lostpointercapture',e=>{if(start?.src===el&&e.target===el)abort()});
   el.addEventListener('keydown',e=>{
    if(!hold)return;
    if(e.key==='Escape'){e.preventDefault();hide();return}
    if(/^Arrow/.test(e.key)){
     e.preventDefault();const n=all().length;
     preview((Math.max(idx,0)+(/Right|Down/.test(e.key)?1:-1)+n)%n);
     all()[idx]?.focus({preventScroll:true})
    }
   });
 }
 handle.onclick=e=>{if(ignore&&e.detail){ignore=false;return}if(hold)hide();else{present(false);all()[0]?.focus({preventScroll:true})}};
 pad.onclick=e=>{
  if(ignore&&e.detail){ignore=false;return}ignore=false;
  const i=all().findIndex(x=>x===e.target||x.contains(e.target));
  if(i===-1)hide();else select(i)
 };
 pad.addEventListener('pointerover',e=>{
  if(!start&&e.pointerType==='mouse'){const i=all().findIndex(x=>x.contains(e.target));if(i>=0)preview(i)}
 });
 pad.addEventListener('focusin',e=>preview(all().indexOf(e.target)));
 window.addEventListener('blur',abort);window.addEventListener('resize',abort);
 return {hide,present,abort}
}
scope.Passage140={fly,stop:()=>current?.stop(),compass,clamp,off}
})(window);

/* An action is previewed during the gesture. Only a release in the target commits.
   This file and 00-flight.js have no game, network, or storage dependencies. */
(function(api){
'use strict';
const {clamp}=api;
const distance=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]);
const center=e=>{const r=e.getBoundingClientRect();return [r.x+r.width*.5,r.y+r.height*.5]};
function gesture(el,{allow=()=>true,begin=()=>{},move=()=>{},end=()=>{},tap,slop=5}){
 const safe=new AbortController(),on=(node,type,fn,extra={})=>node.addEventListener(type,fn,{signal:safe.signal,...extra});
 let state=null,consume=false;
 function abort(){
  if(!state)return;
  const p=state;state=null;consume=p.used;el.removeAttribute('data-held');end(p,false)
 }
 function run(e){
   const p=state;if(!p||e.pointerId!==p.id)return;
   p.at=[e.clientX,e.clientY];p.dx=e.clientX-p.start[0];p.dy=e.clientY-p.start[1];
   if(!p.used&&Math.hypot(p.dx,p.dy)<slop)return;
   p.used=true;el.dataset.held='';move(p,e)
 }
 function up(e){
   if(!state||e.pointerId!==state.id)return;
   run(e);const p=state;state=null;el.removeAttribute('data-held');consume=p.used;
   end(p,p.used&&e.clientX>=0&&e.clientX<innerWidth&&e.clientY>=0&&e.clientY<innerHeight)
 }
 on(el,'pointerdown',e=>{
  if(state||!e.isPrimary||e.button!==0||!allow(e))return;
  consume=false;
  const p={id:e.pointerId,start:[e.clientX,e.clientY],at:[e.clientX,e.clientY],dx:0,dy:0,used:false};
  if(begin(p,e)===false)return;
  state=p;el.setPointerCapture?.(e.pointerId)
 });
 on(el,'pointermove',run);on(el,'pointerup',up);on(el,'pointercancel',abort);
 on(el,'lostpointercapture',e=>{if(e.target===el&&state?.id===e.pointerId)abort()});
 on(el,'dragstart',e=>e.preventDefault());
 on(el,'click',e=>{
   if(consume&&e.detail){consume=false;e.stopImmediatePropagation();e.preventDefault();return}
   if(tap&&allow(e))tap(e)
 },{capture:true});
 on(window,'blur',abort);on(window,'resize',abort);on(document,'visibilitychange',abort);
 return {abort,destroy(){abort();safe.abort()},get dragging(){return !!state?.used}}
}
function rotor(el,{count,value,enabled=()=>true,allow=()=>true,range=[.1,.51],preview,commit,restore,wrap=true,perTurn}){
 const n=()=>typeof count==='function'?count():count;
 const point=(at,c)=>Math.atan2(at[1]-c[1],at[0]-c[0]);
 return gesture(el,{
  allow:e=>enabled()&&allow(e),
  begin(p){
   p.c=center(el);p.w=el.getBoundingClientRect().width;
   const r=distance(p.start,p.c)/p.w;
   if(!n()||r<range[0]||r>range[1])return false;
   p.origin=p.index=value();p.last=point(p.start,p.c);p.angle=0;p.tick=2*Math.PI/(perTurn||n());
  },
  move(p){
   if(distance(p.at,p.c)<p.w*.08)return;
   const a=point(p.at,p.c),d=a-p.last;p.last=a;
   p.angle+=Math.atan2(Math.sin(d),Math.cos(d));
   const count=n(),offset=Math.round(p.angle/p.tick);
   const i=wrap?((p.origin+offset)%count+count)%count:clamp(p.origin+offset,0,count-1);
   preview(i,p.angle*180/Math.PI,p.index!==i);p.index=i
  },
  end(p,ok){
   if(ok&&enabled()&&p.index!==p.origin&&p.index>=0&&p.index<n()&&value()===p.origin)commit(p.index);
   restore?.(value())
  }
 })
}
function slide(el,{destination,enabled=()=>true,preview,commit,tap,threshold=.68,restore}){
 return gesture(el,{allow:enabled,tap,
  begin(p){p.o=center(el);p.t=destination();if(!p.t)return false;
   p.v=[p.t[0]-p.o[0],p.t[1]-p.o[1]];p.d=Math.max(1,Math.hypot(...p.v));p.progress=0},
  move(p){
    const [x,y]=p.v;
    const projection=(p.dx*x+p.dy*y)/(p.d*p.d);
    const error=Math.abs(p.dx*y-p.dy*x)/p.d;
    p.progress=clamp(projection);p.valid=projection>=threshold&&projection<=1.65&&error<Math.max(32,p.d*.54);
    preview?.(p.progress,p.valid,p.v,p)
  },
  end(p,ok){restore?.();if(ok&&enabled()&&p.valid)commit()}
 })
}
function shortest(from,to,count){return ((to-from+count*1.5)%count-count*.5)}
Object.assign(api,{center,gesture,rotor,slide,shortest,distance})
})(window.Passage140);

/* Faceted paper model. Mesh triangles are projected with a pinhole camera and
   depth sorted. A single pose update runs on interaction, no idle canvas loop. */
(function(api){
 const NS='http://www.w3.org/2000/svg';
 function fold({points,faces,palette,box='-150 -115 300 230',pose}){
  const svg=document.createElementNS(NS,'svg');svg.setAttribute('viewBox',box);svg.setAttribute('aria-hidden','true');
  const tiles=faces.map(([a,b,c,k])=>{
   const tri=document.createElementNS(NS,'polygon'),fill=palette[k];tri.setAttribute('fill',fill);tri.setAttribute('stroke',fill);tri.setAttribute('stroke-width','.7');
   tri.setAttribute('stroke-linejoin','round');svg.append(tri);
   return [a,b,c,tri]
  });
  let prev=[];
  function render(phase=0,yaw=0,roll=0){
   const vertices=points.map((p,i)=>{
    const [x,y,z]=pose?pose(p,i,phase):p;
    const q=x*Math.cos(yaw)+z*Math.sin(yaw),d=z*Math.cos(yaw)-x*Math.sin(yaw);
    const f=480/(480-d);
    return [((q*Math.cos(roll)-y*Math.sin(roll))*f).toFixed(2),((q*Math.sin(roll)+y*Math.cos(roll))*f).toFixed(2),d];
   });
   const buffer=tiles.map(([a,b,c,tri],i)=>{
     const v=[vertices[a],vertices[b],vertices[c]];
     tri.setAttribute('points',v.map(p=>p[0]+','+p[1]).join(' '));
     return [i,v.reduce((sum,p)=>sum+p[2],0),tri]
   }).sort((a,b)=>a[1]-b[1]);
   if(buffer.some(([n],i)=>prev[i]!==n)){svg.replaceChildren(...buffer.map(x=>x[2]));prev=buffer.map(x=>x[0])}
  }
  let frame;
  function motion(duration,sample,finish){
   cancelAnimationFrame(frame);const start=performance.now();let stamp=0;
   if(api.off()){render();finish?.();return}
   function tick(t){
     const k=api.clamp((t-start)/duration);
     if(k<1)frame=requestAnimationFrame(tick);
     if(k===1||t-stamp>=26){stamp=t;render(...sample(k))}
     if(k===1)finish?.()
   }
   tick(start)
  }
  render();
  return {svg,render,motion,cancel(){cancelAnimationFrame(frame);render()}}
 }
 function crane(tone='ivory'){
  const wings={ivory:['#fffbe5','#ffe1a8','#e19140','#bd5428','#ff7343','#ffe274','#b43226','#a4683d','#fff'],
  reef:['#f3ffff','#a8f7f2','#30c3ce','#087a9c','#4fdef6','#e4ffff','#1e6187','#1293af','#fff'],
  rose:['#fff9e9','#ffbaa3','#fe7856','#db4339','#ff9f80','#ffde82','#bc3551','#d84c30','#fff']};
  // shoulders, left-facing neck, bill, two tail creases, near and far wing ribs
  const points=[[-44,18,1],[-16,-3,2],[29,14,6],[2,47,1],[-14,20,31],[36,7,-15],[-72,-38,2],[-86,-38,0],[-65,-24,3],[-123,-9,2],[-27,22,22],[119,-55,-13],[65,9,-25],[110,13,-7],[-5,29,-7],
  [-26,10,7],[24,20,24],[73,-99,68],[16,-40,45],[-6,-17,24],[34,-21,27],[-18,9,-16],[5,15,-20],[7,-79,-94],[-43,-45,-55],[-32,-8,-54]];
  const faces=[
   [0,1,3,3],[1,2,3,2],[0,1,4,1],[0,4,3,7],[4,2,3,3],[1,4,2,2],
   [0,6,7,1],[0,6,10,3],[6,7,8,4],[7,8,9,0],[6,8,10,0],[7,9,6,5],
   [2,11,12,1],[11,2,5,0],[2,12,13,2],[2,5,13,5],[3,2,13,7],
   [21,24,23,5],[21,22,23,1],[21,24,25,1],[21,25,22,3],[24,22,23,0],[23,22,5,2],
   [15,16,17,2],[15,16,18,8],[15,18,19,1],[16,17,18,0],[16,17,20,1],[3,16,20,2],[15,16,3,4],[15,4,3,3],[10,15,4,5]
  ];
  return fold({points,faces,palette:wings[tone],box:'-144 -130 288 223',pose:([x,y,z],i,k)=>{
    if(![17,18,19,20,23,24,25].includes(i))return [x,y,z];
    const a=k*(z>0?1:-1)*.96,cy=y-14;
    return [x,cy*Math.cos(a)+z*Math.sin(a)+14,z*Math.cos(a)-cy*Math.sin(a)]
  }})
 }
 Object.assign(api,{fold,crane})
})(window.Passage140);

/* Atmospheric path. A volume of illuminated billboards passes the near clip plane.
   Source and destination are in CSS-pixel coordinates. Only the trip owns a loop. */
(function(api){
 const {clamp}=api;
 let stop=null,puffs=null;
 function noiseCloud(){
  const n=164,out=document.createElement('canvas');out.width=out.height=n;
  const g=out.getContext('2d'),img=g.createImageData(n,n);
  let seed=77;const rand=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
  const p=Array.from({length:54},()=>[(rand()-.5)*1.55,(rand()-.5)*.81,.08+rand()*.34]);
  const lattice=Float32Array.from({length:64*64},rand);
  const f=(i,j)=>lattice[(i&63)+(j&63)*64];
  function value(x,y){
    const a=Math.floor(x),b=Math.floor(y);x-=a;y-=b;x*=x*(3-2*x);y*=y*(3-2*y);
    return (f(a,b)*(1-x)+x*f(a+1,b))*(1-y)+(f(a,b+1)*(1-x)+x*f(a+1,b+1))*y
  }
  const h=new Float32Array(n*n);
  for(let y=0;y<n;y++)for(let x=0;x<n;x++){
    const u=x*2/n-1,v=y*2/n-1;
    let z=0;
    for(const e of p){
      const d=(u-e[0])**2+(v-e[1])**2,q=e[2]**2;
      if(d<q)z+=q-d
    }
    const density=Math.sqrt(z)*.79+.27*value(x*.05,y*.05)+.106*value(x*.15,y*.15)+.046*value(x*.4,y*.4)-.224;
    h[x+y*n]=Math.max(0,density)*clamp((1-u*u-v*v)*3.6)
  }
  for(let y=1;y<n-1;y++)for(let x=1;x<n-1;x++){
   const i=x+y*n,o=i*4,light=clamp(.33+(h[i+n+1]-h[i-n-1])*2.6+(1-y/n)*.39);
   img.data[o]=155+light*107;img.data[o+1]=186+light*76;img.data[o+2]=221+light*37;img.data[o+3]=255*clamp(h[i]*2.4)
  }
  g.putImageData(img,0,0);return out
 }
 function provision(){if(!puffs)puffs=noiseCloud()}
 function cross({from,to,texture,kind='sky',light=false,quiet=false,returning=false,duration=790,oldPlace,arrival}={}){
  stop?.();api.stop();
  if(quiet||api.off())return;
  const W=innerWidth,H=innerHeight,diag=Math.hypot(W,H),orig=from||[W/2,H/2],dst=to||[W/2,H/2];
  const cover=document.createElement('div'),c=document.createElement('canvas');
  cover.setAttribute('aria-hidden','true');cover.dataset.travel=kind;
  cover.style.cssText='position:fixed;inset:0;z-index:2147482000;overflow:hidden;pointer-events:none;isolation:isolate;perspective:900px;contain:strict';
  c.style.cssText='width:100%;height:100%;position:absolute;inset:0;pointer-events:none';
  const res=Math.min(light?.76:1.06,(light?840:1344)/Math.max(W,H));
  c.width=Math.round(W*res);c.height=Math.round(H*res);
  const g=c.getContext('2d',{alpha:true});if(!g)return;g.scale(res,res);
  const layer=document.createElement('div');
  layer.style.cssText='position:absolute;inset:0;will-change:transform;backface-visibility:hidden';
  if(oldPlace){layer.style.background=oldPlace;layer.style.backgroundSize='100% 100%';layer.style.backgroundPosition='center'}
  if(texture?.src){
   layer.style.background='linear-gradient(0deg,#0b192920,#0b192900),url("'+texture.src+'") '+texture.x+'px '+texture.y+'px / '+texture.w+'px '+texture.h+'px no-repeat';
  }
  const x=orig[0],y=orig[1];layer.style.transformOrigin=x+'px '+y+'px';
  cover.append(layer,c);document.body.appendChild(cover);
  const ms=duration;
  const old=layer.animate([
    {transform:'translate3d(0,0,0)',opacity:1},
    {offset:.3,transform:'translate3d('+(W*.5-x)*.76+'px,'+(H*.46-y)*.76+'px,'+(returning?-68:259)+'px)',opacity:1},
    {offset:.57,transform:'translate3d('+(W*.5-x)+'px,'+(H*.5-y)+'px,'+(returning?-385:684)+'px)',opacity:0},
    {transform:'none',opacity:0}
  ],{duration:ms,easing:'cubic-bezier(.22,.42,.44,1)',fill:'forwards'});
  let landing;
  if(arrival&&arrival.animate){
   arrival.style.transformOrigin=dst[0]+'px '+dst[1]+'px';
   landing=arrival.animate([{transform:'perspective(1100px) translate3d(0,0,80px)',opacity:1},{offset:.44,transform:'perspective(1100px) translate3d(0,0,107px)',opacity:1},{transform:'perspective(1100px) translate3d(0,0,0)',opacity:1}],{duration:ms,easing:'ease-out'})
  }
  const warm=kind==='fire',water=kind==='ocean',tint=warm?'255,211,151':water?'172,235,244':'226,243,255';
  const t0=performance.now();let id,dead,then=-100;
  function done(){
   if(!cover.isConnected)return;
   cancelAnimationFrame(id);clearTimeout(dead);old.cancel();landing?.cancel();cover.remove();stop=null;
   document.removeEventListener('visibilitychange',done);window.removeEventListener('resize',done)
  }
  document.addEventListener('visibilitychange',done);window.addEventListener('resize',done);stop=done;dead=setTimeout(done,ms+300);
  const count=light?16:34;
  const particles=Array.from({length:count},(_,i)=>{
    const a=i*2.39996,s=.38+.62*((i*13)%19)/19;
    return [Math.cos(a)*s,Math.sin(a)*s,.2+((i*93)%23)/20,(i%4)*.23-.29]
  });
  function frame(ts){
   const t=clamp((ts-t0)/ms);
   if(t>=1||document.hidden)return done();
   id=requestAnimationFrame(frame);if(light&&ts-then<26)return;then=ts;
   const d=t*t*(3-2*t),x=orig[0]+(dst[0]-orig[0])*d,y=orig[1]+(dst[1]-orig[1])*d;
   const alpha=clamp(t/.37)*clamp((1-t)/.56);
   g.clearRect(0,0,W,H);
   const front=clamp((t-.17)/.28)*clamp((.76-t)/.35);
   g.fillStyle='rgba('+tint+','+front*.85+')';g.fillRect(0,0,W,H);
   const fog=diag*.48;
   let j=0;
   for(const [rx,ry,z,spin] of particles){
     const depth=z+.48-d*1.82;
     if(depth<.1)continue;
     const size=fog*(.377+z*.68)/depth;
     const sep=.11+Math.abs(t-.4)*2.25;
     const px=x+rx*diag*sep/depth,py=y+ry*diag*sep/depth;
     if(px+size<0||py+size<0||px-size>W||py-size>H)continue;
     g.save();g.translate(px,py);g.rotate(spin+t*spin*.7);g.globalAlpha=alpha*clamp((depth-.1)*4);
     if(puffs)g.drawImage(puffs,-size*.65,-size*.52,size*1.3,size*1.05);
     g.restore();j++
   }
   g.save();g.translate(x,y);g.globalCompositeOperation='lighter';
   for(let k=0;k<(light?20:55);k++){
      const angle=k*2.3999+.12*d,deep=.27+((k*17%57)/57+1-d)%1,r=diag*.11/deep;
      g.globalAlpha=alpha*clamp((r-18)/150)*.94;g.fillStyle=k%3||warm?'#ffcf76':'#b7f6ff';
      g.save();g.rotate(angle);g.translate(r,0);g.scale(1+7*front,1);g.rotate(.8);g.fillRect(-1,-1,2.3,2.3);g.restore()
   }
   g.restore()
  }
  frame(t0+5);return done
 }
 api.cloud=()=>puffs;api.provision=provision;api.travel=cross;api.stopTravel=()=>stop?.()
})(window.Passage140);

/* A small sailing junk. All the planks, yards, canvas and pennants live in
   ship coordinates. The same rig turns into the channel or lies at anchor. */
(function(api){
const {clamp}=api,PI=Math.PI,{cos,sin,abs,sqrt}=Math;
const colors=['#ffe6ac','#fff2d8','#fff9e0','#fff3c8','#ffecae','#ffdc96','#ffbc60','#efa041'];
function junk(g,x,y,size,heading,t,rate=0,moon=false){
 if(!size)return;
 const c=cos(heading),s=sin(heading),r=.039*sin(t*1.5)+rate*.052,cr=cos(r),sr=sin(r);
 const d=.29+.08*abs(s),cv=cos(d),sv=sin(d),q=clamp(size/236,.33,1);
 let poly=[],lineIndex=0;
 function proj([x,y,z]){
   const u=cr*y-sr*z,v=sr*y+cr*z,w=x*s+v*c;
   return [x*c-v*s,-cv*u+sv*w,w*cv+u*sv]
 }
 const shape=(ps,ink,line=null,stroke=.65,b=0)=>{
   const p=ps.map(proj);let depth=b;for(const v of p)depth+=v[2]/p.length;
   poly.push({p,ink,line,stroke,depth})
 };
 const rope=(a,b,ink,w=.6,depth=0)=>shape([a,b],null,ink,w,depth);
 const bead=(p,a,ink)=>{
   const [x,y,z]=p;shape([[x-a,y,z],[x,y+a,z],[x+a,y,z],[x,y-a,z]],ink,'#81300a',.35,6)
 };
 g.save();g.translate(x,y+sin(t*1.9)*size*.007);g.scale(size/241,size/241);
 const rad=48+66*abs(c);g.save();g.scale(rad,9+sv*65*abs(s));
 const halo=g.createRadialGradient(0,0,.1,0,0,1);halo.addColorStop(0,'#03263bb6');halo.addColorStop(.72,'#05304c51');halo.addColorStop(1,'#05244200');g.fillStyle=halo;g.fillRect(-1,-1,2,2);g.restore();
 g.lineCap='round';g.lineJoin='round';
 for(let i=0;i<(size>180?15:7);i++){
   const a=(i*.618+t*(.21+rate*.32))%1,P=proj([-103+205*((i*.274)%1)-rate*a*32,0,(i%2?1:-1)*(10+15*a)]);
   g.strokeStyle='rgba(209,255,255,'+(.71*sin(a*PI))+')';g.lineWidth=.85+1.25*(i%3);
   g.beginPath();g.moveTo(P[0]-11,P[1]+2);g.quadraticCurveTo(P[0]-3,P[1],P[0]+8,P[1]+.7);g.stroke()
 }
 const hull=[[-101,36,7],[-85,27,16],[-64,23,21],[-40,19,23],[-18,17,24],[8,17,24],[33,19,21],[59,23,16],[78,30,10],[90,40,5],[101,46,0]];
 const bands=[[0,'#2d1a22'],[.19,'#995326'],[.28,'#e8a344'],[.36,'#543221'],[.71,'#ffd579'],[.77,'#832f17'],[.91,'#ffe7a3'],[1,'']];
 function rim(i,sign,l){
   const [x,y,z]=hull[i];return [x*(.66+.34*sqrt(l)),y*l,z*sign*(.5+l*.5)]
 }
 for(const sig of [-1,1])for(let i=1;i<hull.length;i++){
   for(let j=1;j<bands.length;j++){
     const a=bands[j-1][0],b=bands[j][0],ink=bands[j-1][1];
     shape([rim(i-1,sig,a),rim(i,sig,a),rim(i,sig,b),rim(i-1,sig,b)],ink,ink,.5)
   }
   const a=rim(i-1,sig,1),b=rim(i,sig,1),u=a.slice(),v=b.slice();
   u[1]+=5.4;v[1]+=5.4;rope(a,u,'#623517',1.6,3);rope(u,v,'#fce18e',1.8,3);
   if(i>1&&i<9){
    const z=rim(i,sig,.555);bead(z,2.8,'#ffedbd');rope(z,[z[0]+1,z[1]+1,z[2]],'#fffbd4',1.3,7)
   }
   shape([a,b,[b[0],b[1],0],[a[0],a[1],0]],i%2?'#b97337':'#aa6326','#713a20',.5,-1)
 }
 function cabin(x,y,w,h,l){
  const corn=(i,j,k)=>[x+i*w,y+h*k,j*l];
  for(let j of [-1,1]){
   shape([corn(-1,j,0),corn(1,j,0),corn(1,j,1),corn(-1,j,1)],'#4b2430','#d4974d',1);
   for(let z=-.85;z<.86;z+=.38){
    const a=z+.26;shape([corn(z,j,.15),corn(a,j,.15),corn(a,j,.8),corn(z,j,.8)],'#fff5b3','#bb642d',.65,1)
   }
   shape([corn(1,j,1),corn(1,-j,1),corn(1,-j,0),corn(1,j,0)],'#653630','#d89b45',1,-1);
   shape([corn(-1,j,1),corn(-1,-j,1),corn(-1,-j,0),corn(-1,j,0)],'#412321','#d89b45',1,-1);
   const ps=[corn(-1.29,j*1.39,1.39),corn(-.66,j*1.2,1),corn(.57,j*1.2,1),corn(1.29,j*1.39,1.39),corn(.6,0,1.88),corn(-.74,0,1.88)];
   shape(ps,'#3d3743','#eab661',1.4,1)
  }
 }
 cabin(-59,25,21,11,12);cabin(40,22,11,7,9);
 function mast(x,H,width,scale,color){
   const F=1+sin(t*1.3+x)*.023;
   rope([x,17,0],[x,H+9,0],'#57260f',2.6);rope([x-.45,18,1],[x-.45,H+9,1],'#ffca61',.8);
   for(const a of [-1,1]){
    rope([x,H-7,0],[x+31,23,a*13],'#754220',.65);
    rope([x,H,0],[x-31,22,a*13],'#804517',.58)
   }
   const n=7,m=size>138?10:6;
   function point(i,j){
    const u=i/m,v=j/n,D=sin(v*PI),W=sin(u*PI);
    return [x+((.5-u)*width*(.71+.29*D)+.21*width*D)*F+(v-.5)*width*.18+W*scale*4,
     H-(H-30)*v+(u-.5)*(8-13*v)+W*.56,
     ((u-.48)*width*.85+sin(v*PI)*8+W*7)*scale+sin(5*v+4*u+t*2.1)*(.5+v)]
   }
   for(let j=0;j<n;j++){
    for(let i=0;i<m;i++){
     const edge=i===m-1||!i,bright=clamp(Math.floor(2.9+2.12*sin(i/m*5)+j*.26),0,7);
     let red=color?i>=m-2||i===0||j===n-1||i===1&&j===n-2:!(i===1||j===1&&i>=m-2);
     const ink=red?['#ffb962','#ff7837','#f44923','#dd2b14','#d6220c','#b5150b','#961610','#690f0b'][bright]:colors[bright];
     const p=point(i,j),p1=point(i+1,j);
     shape([p,p1,point(i+1,j+1),point(i,j+1)],ink,ink,.69);
     if(j%2===0||j===n-1)rope(p,p1,j?'#a85623':'#6f3517',j?.56:1.23,1.9)
    }
    rope(point(m,j),point(m,j+1),'#ffe097',1.33,.2);
    rope(point(0,j),point(0,j+1),'#f5c764',1.09,.2)
   }
   for(let i=1;i<=m;i++)rope(point(i-1,n),point(i,n),'#6c361b',1.17,1);
   bead([x,H+8,0],2.3,'#ffea8d');
   const N=14,L=32+scale*24;
   function silk(i,u){const k=i/N;return [x-L*k,H+7-k*7+sin(k*9-t*5)*k*4-u*(1-k)*6,4*sin(k*10-t*4)*k]}
   for(let i=1;i<=N;i++){
    shape([silk(i-1,0),silk(i,0),silk(i,1),silk(i-1,1)],sin(i-t*4)>.4?'#ff5022':'#df3018','#dc4415',.7,1);
    rope(silk(i-1,0),silk(i,0),'#ffcc64',.62,1.3)
   }
 }
 mast(-46,81,47,.87,false);mast(1,116,73,1,true);mast(52,82,41,.75,false);
 rope([-98,34,0],[-46,81,0],'#573416',1);rope([102,45,0],[52,83,0],'#573416',1);
 for(const sig of [-1,1]){
  const spine=[[69,22,7],[79,26,6],[87,38,4],[95,47,2],[103,49,2],[110,46,2],[102,52,2],[92,52,2],[80,47,2]];
  const ss=spine.map(([x,y,z])=>[x,y,sig*z]);
  for(let i=1;i<ss.length;i++){rope(ss[i-1],ss[i],'#a35314',5,8);rope(ss[i-1],ss[i],'#ffd171',3,9)}
  bead([99,50,3*sig],1.7,'#162637')
 }
 poly.sort((a,b)=>a.depth-b.depth);
 for(const {p,ink,line,stroke} of poly){
  g.beginPath();g.moveTo(p[0][0],p[0][1]);for(let i=1;i<p.length;i++)g.lineTo(p[i][0],p[i][1]);
  if(ink){g.closePath();g.fillStyle=ink;g.fill()}
  if(line){g.strokeStyle=line;g.lineWidth=stroke;g.stroke()}
 }
 g.restore()
}
api.junk=junk
})(window.Passage140);



/* Non-overlapping atlas rectangles in the original illustration. The last two
   numbers are the horizontal anchor and contact radius on the plinth. */
Passage140.foundry={
 king:['thrones',0,19,441,1008,228,210,[[0,19],[424,19],[430,798],[441,888],[441,1008],[0,1008]]],
 sky:['thrones',433,0,999,1008,768,212,[[433,0],[999,0],[999,1008],[486,1008],[435,824]]],
 storm:['thrones',999,77,1536,1008,1293,213],
 red:['rebels',4,35,478,994,278,191],
 dawn:['rebels',479,6,986,994,756,192],
 hammer:['rebels',993,11,1536,995,1271,202],

 lake:['council',0,14,443,1003,230,205],
 cloud:['council',443,8,994,1001,770,212],
 falcon:['council',995,0,1536,1001,1308,214],
 wild:['titans',0,97,756,1024,375,356],
 night:['titans',779,2,1536,1024,1183,332]
};

/* Polychrome sculptures. We only move the complete rigid castings, preserving
   the proportions of every face, weapon and plinth. Height and contact shadows
   are projected from each 3-D point on the stone floor. */
(function(api){
const {clamp}=api,{sin,cos,PI}=Math,tau=PI*2;
const ease=u=>1-(1-u)**3;
function brigade(canvas,layer,{quiet,light,ready,url}){
 const g=canvas.getContext('2d'),cache=new Map(),shine=new Map();
 let w=0,h=0,px=1,tick=0,time=0,last=0,hot=-1,fire=-1,live=false,drag=0,paintAt=0,fields=[],nowId=0,level=1,cost=0,idle=0,formation=[];
 const active=()=>live&&ready()&&!document.hidden&&w>0&&h>0;
 function load(n){
  if(!cache.has(n)){
    const img=new Image();img.decoding='async';img.src=url(n);img.onload=()=>{if(!quiet())time=Math.max(time,performance.now()-220);resume()};
    cache.set(n,img)
  }
  return cache.get(n)
 }
 function fit(){
  if(!live)return;
  w=layer.clientWidth;h=layer.clientHeight;if(!w||!h)return;
  px=Math.min(light()?1.56:2,Math.max(1.2,devicePixelRatio||1),(light()?1310:2300)/w,1450/h)*level;
  canvas.width=Math.ceil(w*px);canvas.height=Math.ceil(h*px);g.setTransform(px,0,0,px,0,0);
  resume()
 }
 const ro=new ResizeObserver(fit);ro.observe(layer);
 function spirit(x,z,r,lift,hot,t,color){
   g.save();g.translate(x,z);g.scale(r,r*.294);
   const shadow=g.createRadialGradient(0,0,0,.24,.07,1.43);
   shadow.addColorStop(0,'#371c0edb');shadow.addColorStop(.52,'#3c0f018c');shadow.addColorStop(.84,'#61241619');shadow.addColorStop(1,'#76351600');
   g.fillStyle=shadow;g.globalAlpha=1-.65*lift;g.fillRect(-1.63,-1.63,3.37,3.37);
   if(hot){
    const l=g.createRadialGradient(0,0,.41,0,0,1.57);
    l.addColorStop(0,'#ffed7799');l.addColorStop(.54,'#fff9b7');l.addColorStop(1,'#ff790000');
    g.fillStyle=l;g.fillRect(-1.7,-1.7,3.4,3.4);g.lineWidth=.043;
    g.strokeStyle='#a34411';g.rotate(t*.63);
    for(let i=0;i<12;i++){g.rotate(tau/12);g.beginPath();g.arc(0,0,1.23,.06,.44);g.stroke()}
    g.fillStyle='#ffffbd';g.rotate(-t*1.72);
    for(let i=0;i<4;i++){g.rotate(PI*.5);g.beginPath();g.moveTo(1.14,0);g.lineTo(1.25,.12);g.lineTo(1.49,0);g.lineTo(1.25,-.12);g.closePath();g.fill();g.stroke()}
   }
   g.restore()
 }
 function statue(a,px,py,height,t,f,hit,focused){
   const [key,L,T,R,B,middle,plinth,clip]=api.foundry[a.color],im=load(key);
   if(!im.naturalWidth)return;
   const k=height/(B-T);
   g.save();g.translate(px,py);g.scale((a.x>.515?-1:1)*k,k);
   const tw=R-L,th=B-T;
   g.translate(L-middle,-th);
   if(clip){g.beginPath();for(const [x,y] of clip)g.lineTo(x-L,y-T);g.closePath();g.clip()}
   g.globalAlpha=clamp(4*f);g.drawImage(im,L,T,tw,th,0,0,tw,th);
   g.restore()
 }
 function render(ts){
   if(!active())return;
   const still=quiet(),t=still?0:ts/1000,u=still?1:clamp((ts-time)/655);
   g.clearRect(0,0,w,h);
   const poses=formation.map((a,i)=>{
    const f=clamp((u-.029*i)/.742),e=ease(f),prev=fields[i],dx=prev?prev.x-a.x:0,dz=prev?prev.y-a.y:.09;
    const baseX=a.x+dx*(1-e),baseZ=a.y+dz*(1-e),c=cos(drag*.91),s=sin(drag*.91);
    const dx2=baseX-.5,dz2=baseZ-.552;
    const x=w*(.5+dx2*c-dz2*s*.68),z=h*(.552+dz2*c+dx2*s*.78);
    const height=Math.min(h*a.scale,w*a.scale*(w/h<1.1?1.03:.756))*(.855+.145*e);
    const lift=sin(f*PI),pulse=fire===i?clamp(1-(ts-paintAt)/640):0;
    const hit=still?0:sin(pulse*PI),activeHero=hot===i||a.active||pulse>0;
    const ground=z-lift*height*.36-hit*height*.068;
    const spec=api.foundry[a.color],size=height*spec[6]/(spec[4]-spec[2]);
    spirit(x,z-size*.13,size,lift,activeHero,t,a.color);
    if(a.el){
      const unit=a.el.style;
      unit.setProperty('--x',x+'px');unit.setProperty('--y',ground+'px');unit.setProperty('--h',height+'px');
      a.el.style.zIndex=Math.round(z/10);a.el.style.opacity=clamp(f*3)
    }
    return {a,x,z,size,ground,height,f,hit,activeHero}
   }).sort((a,b)=>a.z-b.z);
   for(const {a,x,z,size,ground,height,f,hit,activeHero} of poses){
     statue(a,x,ground,height,t,f,hit,activeHero);
     if(f>=1&&!activeHero||f<.05)continue;
     g.save();g.globalCompositeOperation='lighter';
     const v=1-f;
     if(f<1){
       g.globalAlpha=sin(PI*f)*.92;g.lineWidth=2;
       g.strokeStyle='#ffe1a4';g.beginPath();g.ellipse(x,z,size*(.9+f),size*(.9+f)*.34,0,0,2*PI);g.stroke()
     }
     for(let k=0;k<(activeHero?19:13);k++){
       const a=k*2.41+t*.73,phase=(k*.185+t*.6)%1,v2=(.9+.11*(k%4)),alpha=sin(phase*PI);
       g.fillStyle=k%2?'#ffcb42':'white';g.globalAlpha=alpha*.9*(activeHero?1:sin(f*PI));
       const X=x+size*v2*cos(a),Y=z+size*.38*v2*sin(a)-phase*height*.86;
       g.beginPath();g.arc(X,Y,1.55*alpha,0,tau);g.fill()
     }
     g.restore()
   }
 }
 function stop(){cancelAnimationFrame(tick);clearTimeout(idle);tick=idle=0}
 function resume(){
  stop();if(!active())return;
  tick=requestAnimationFrame(ts=>{
   tick=0;if(!active())return;
   const fast=(ts-time<685||ts-paintAt<618||drag!==0);
   if(!fast&&!quiet()&&ts-last<(light()?62:39)){resume();return}
   const a=performance.now();
   render(ts);last=ts;cost=cost*.8+(performance.now()-a)*.2;
   if(cost>18&&level>.74){level=.72;fit();return}
   if(quiet()||!fast&&hot===-1&&!formation.some(x=>x.active))return;
   idle=setTimeout(resume,fast?0:light()?54:34)
  })
 }
 function draw(list){
  fields=formation;formation=list;time=performance.now();fire=hot=-1;
  const activeNow=live;live=true;
  if(!activeNow)fit();
  for(const a of list)load(api.foundry[a.color][0]);
  resume()
 }
 function suspend(){live=false;stop();fields=[];formation=[]}
 document.addEventListener('visibilitychange',resume);
 return {draw,fit,suspend,resume,tilt(x){drag=x;resume()},hint(k){hot=k;resume()},pulse(k){fire=k;paintAt=performance.now();resume()}}
}
api.brigade=brigade
})(window.Passage140);

/* Reusable portal from an actual opening in the environment to the whole
   scene. A single film plane follows the projection both ways. */
(function(api){
'use strict';
const {clamp}=api;
function aperture({frame,screen,canvas,src,draw,reduce=api.off,low=()=>false,onExit=()=>{},changed=()=>{},valid=()=>true,blocked=()=>false}){
 const pic=new Image(),ctx=canvas.getContext('2d',{alpha:true}),pointers=new Map();
 const ease=t=>t*t*(3-2*t),mix=(a,b,t)=>a+(b-a)*t;
 let active=false,visible=false,ready=false,flying=null,plane=0,view={z:1,x:.5,y:.5},gesture=null,drift=0,previewAt=0,auto=0,job=0,timer=0,bounce=null,measure=0;
 let eligibleTap=false;
 let W=0,H=0,pw=1,ph=1,r=1,hover=false,held=false,rect,never=false;
 function resize(){
    rect=frame.getBoundingClientRect();
    W=visible?innerWidth:Math.max(1,rect.width);H=visible?innerHeight:Math.max(1,rect.height);
    const cap=visible?(low()?1550:2200):(low()?850:1220);
    r=Math.min(Math.max(1,devicePixelRatio),cap/Math.max(W,H),Math.sqrt(2720000/(W*H)));
    const a=Math.round(W*r),b=Math.round(H*r);
    if(canvas.width!==a||canvas.height!==b){canvas.width=a;canvas.height=b}
 }
 function extent(box,cam){
    const s=Math.max(box.w/pw,box.h/ph)*cam.z;
    const w=pw*s,h=ph*s;
    const x=w<=box.w?(box.w-w)*.5:clamp(box.w*.5-cam.x*w,box.w-w,0);
    const y=h<=box.h?(box.h-h)*.5:clamp(box.h*.5-cam.y*h,box.h-h,0);
    return {x:x+box.x,y:y+box.y,w,h}
 }
 function zoomMin(){return Math.min(W/pw,H/ph)/Math.max(W/pw,H/ph)}
 function normalize(cam){
   const z=clamp(cam.z,zoomMin(),3.1),s=Math.max(W/pw,H/ph)*z;
   const dx=Math.min(.5,W/(pw*s*2)),dy=Math.min(.5,H/(ph*s*2));
   return {x:clamp(cam.x,dx,1-dx),y:clamp(cam.y,dy,1-dy),z}
 }
 function frameLens(){
   const w=rect.width,h=rect.height,m=Math.max(w/pw*1.077,h/ph);
   const mx=pw*m,my=Math.max(h,Math.min(ph*m,h*1.288));
   return {x:(visible?rect.left:0)+(w-mx)*(.5+.485*Math.sin(previewAt*.085)),y:(visible?rect.top:0)+(h-my)*.13,w:mx,h:my}
 }
 function request(immediate=true){
    clearTimeout(timer);timer=0;
    if(!active||!ready||document.hidden||job)return;
    if(immediate)job=requestAnimationFrame(paint);else timer=setTimeout(request,low()?54:29)
 }
 function paint(clock){
    job=0;
    if(!active||!ready||document.hidden)return;
    if(!visible&&(!valid()||blocked()||!frame.offsetWidth)){
       if(valid()&&active)timer=setTimeout(request,230);
       return
    }
    const still=reduce(),t=still?0:clock/1000,delta=drift?clamp(t-drift,0,.09):0;
    drift=t;
    if(!visible&&!hover)previewAt+=delta;
    if(flying){
      const f=flying,q=still?1:clamp((clock-f.at)/f.len,0,1);
      plane=mix(f.start,f.end,ease(q));
      if(q===1){flying=null;if(f.end===0)return finish();auto=t+2.6}
    }
    if(visible&&bounce){
       const m=still?1:clamp((clock-bounce.at)/385,0,1),s=ease(m),a=bounce.a,b=bounce.b;
       view=normalize({z:mix(a.z,b.z,s),x:mix(a.x,b.x,s),y:mix(a.y,b.y,s)});
       if(m===1)bounce=null
    }
    if(visible&&!held&&!still&&auto&&t>auto&&!flying&&!bounce&&W/H<1.45&&view.z>=.96){
       const lim=clamp(.5-W/(Math.max(W/pw,H/ph)*pw*view.z*2),0,.5);
       if(lim>.06){
         const movement=(t-auto)*.126;
         view=normalize({...view,x:.5+lim*.965*Math.sin(movement)})
       }
    }
    const win={x:visible?rect.left:0,y:visible?rect.top:0,w:rect.width,h:rect.height};
    const full={x:0,y:0,w:W,h:H},small=frameLens(),large=extent(full,view);
    const blend=(a,b)=>({x:mix(a.x,b.x,plane),y:mix(a.y,b.y,plane),w:mix(a.w,b.w,plane),h:mix(a.h,b.h,plane)});
    const paper=blend(win,full),target=blend(small,large);
    ctx.setTransform(1,0,0,1,0,0);ctx.clearRect(0,0,canvas.width,canvas.height);
    ctx.save();ctx.scale(r,r);
    ctx.beginPath();
    if(visible&&plane<1&&ctx.roundRect)ctx.roundRect(paper.x,paper.y,paper.w,paper.h,Math.max(0,Math.min(rect.width,rect.height)*.108*(1-plane)));
    else ctx.rect(paper.x,paper.y,paper.w,paper.h);
    ctx.clip();
    ctx.fillStyle='#020c23';ctx.fillRect(paper.x,paper.y,paper.w,paper.h);
    draw(ctx,pic,{time:t,view:target,window:paper,plane,low:low(),still,desktop:!visible});
    ctx.restore();
    if(!still||flying||bounce)request(!!flying||!!bounce||pointers.size>0)
 }
 function remember(){
   const L=Array.from(pointers.values());
   if(!L.length){gesture=null;return}
   const second=L[1]||L[0];
   gesture={ox:(L[0].x+second.x)*.5,oy:(L[0].y+second.y)*.5,d:Math.max(1,Math.hypot(L[0].x-second.x,L[0].y-second.y)),base:extent({x:0,y:0,w:W,h:H},view),cam:{...view}}
 }
 function at(ax,ay,x,y,base,z){
   z=clamp(z,zoomMin(),3.1);
   const b=Math.max(W/pw,H/ph)*z;
   return normalize({x:(ax-base.x)/base.w+(W*.5-x)/(pw*b),y:(ay-base.y)/base.h+(H*.5-y)/(ph*b),z})
 }
 function hand(){
   held=true;auto=0;bounce=null
 }
 function move(e){
   if(!pointers.has(e.pointerId)||!gesture||flying)return;
   const saved=pointers.get(e.pointerId);
   const x=e.clientX,y=e.clientY;
   if(!never&&Math.hypot(x-saved.ox,y-saved.oy)<6)return;
   never=true;hand();saved.x=x;saved.y=y;
   const L=[...pointers.values()],other=L[1]||L[0],a=gesture;
   const z=L.length<2?a.cam.z:a.cam.z*Math.hypot(L[0].x-other.x,L[0].y-other.y)/a.d;
   view=at(a.ox,a.oy,(L[0].x+other.x)*.5,(L[0].y+other.y)*.5,a.base,z);changed(view.z,zoomMin(),true);request()
 }
 canvas.addEventListener('pointerdown',e=>{
    if(!visible||flying||e.button!==0||pointers.size>=2)return;
    eligibleTap=false;if(!pointers.size)never=false;else never=true;
    pointers.set(e.pointerId,{x:e.clientX,y:e.clientY,ox:e.clientX,oy:e.clientY});
    canvas.setPointerCapture(e.pointerId);hand();remember()
 });
 canvas.addEventListener('pointermove',move,{passive:true});
 function up(e){
    if(!pointers.has(e.pointerId))return;
    const tap=!never&&pointers.size===1&&e.type==='pointerup';
    pointers.delete(e.pointerId);remember();eligibleTap=tap
 }
 canvas.addEventListener('click',e=>{
   if(!visible)return;
   e.stopImmediatePropagation();e.preventDefault();
   if(eligibleTap){eligibleTap=false;exit()}
 });
 for(const evt of ['pointerup','pointercancel','lostpointercapture'])canvas.addEventListener(evt,up);
 canvas.addEventListener('wheel',e=>{
    if(!visible||flying)return;
    e.preventDefault();hand();
    const k=Math.exp(clamp(-e.deltaY*.0017,-.35,.35));
    view=at(e.clientX,e.clientY,e.clientX,e.clientY,extent({x:0,y:0,w:W,h:H},view),view.z*k);
    changed(view.z,zoomMin(),true);request()
 },{passive:false});
 function setView(target){
   if(!visible||flying)return;hand();
   const b=normalize(target);bounce={at:performance.now(),a:{...view},b};changed(b.z,zoomMin());request()
 }
 function fit(){setView({x:.5,y:.5,z:view.z>zoomMin()+.015?zoomMin():Math.max(1,zoomMin()+.44)})}
 function motion(target){
   if(reduce()){plane=target;if(!target)return finish();request();return}
   flying={start:plane,end:target,len:target?675:Math.max(115,485*plane),at:performance.now()};request()
 }
 function launch(){
   if(!ready||!valid()||visible||!frame.offsetWidth)return;
   visible=true;held=false;hover=false;plane=0;auto=0;screen.dataset.enter='';
   screen.prepend(canvas);
   try{screen.showModal()}catch{visible=false;frame.prepend(canvas);return}
   resize();view=normalize({x:.5,y:.5,z:1});
   screen.focus({preventScroll:true});changed(view.z,zoomMin());motion(1)
 }
 function finish(){
   if(!visible)return;
   eligibleTap=false;visible=false;plane=0;gesture=null;flying=null;bounce=null;pointers.clear();
   delete screen.dataset.enter;delete screen.dataset.leave;
   frame.prepend(canvas);if(screen.open)screen.close();resize();
   if(active&&valid())frame.focus({preventScroll:true});onExit();request()
 }
 function exit(){
   if(visible&&!screen.hasAttribute('data-leave')){
     bounce=null;screen.dataset.leave='';motion(0)
   }
 }
 screen.addEventListener('cancel',e=>{e.preventDefault();e.stopPropagation();exit()});
 screen.addEventListener('close',()=>{if(visible&&!screen.open)finish()});
 screen.addEventListener('keydown',e=>{
    if(e.key==='Escape')return;
    const n=({ArrowLeft:[-.13,0],ArrowRight:[.13,0],ArrowUp:[0,-.105],ArrowDown:[0,.105]})[e.key];
    if(n){e.preventDefault();setView({...view,x:view.x+n[0]/view.z,y:view.y+n[1]/view.z})}
    else if(['+','=','-'].includes(e.key)){e.preventDefault();setView({...view,z:view.z*(e.key==='-'?.78:1.28)})}
    else if(e.key==='0'||e.key.toLowerCase()==='f'){e.preventDefault();fit()}
 });
 frame.addEventListener('click',launch);
 frame.addEventListener('pointerenter',()=>hover=true);frame.addEventListener('pointerleave',()=>hover=false);
 function reset(){
   if(!active)return;
   gesture=null;never=true;pointers.clear();resize();view=normalize(view);changed(view.z,zoomMin(),false);request()
 }
 pic.onload=()=>{
   pw=pic.naturalWidth;ph=pic.naturalHeight;ready=true;frame.dataset.projected='';if(active)reset()
 };
 pic.onerror=()=>{frame.disabled=true;frame.removeAttribute('data-projected')};
 const watch=new ResizeObserver(()=>{if(active){cancelAnimationFrame(measure);measure=requestAnimationFrame(reset)}});
 watch.observe(frame);window.addEventListener('resize',reset);
 document.addEventListener('visibilitychange',()=>{if(document.hidden&&visible&&screen.hasAttribute('data-leave'))finish();if(!document.hidden&&active)reset()});
 window.addEventListener('w66prefs',reset);
 return {
  on(){
   if(active)return;active=true;
   if(!pic.getAttribute('src'))pic.src=src;
   resize();request()
  },
  off(){
   active=false;if(visible)finish();
   cancelAnimationFrame(measure);cancelAnimationFrame(job);clearTimeout(timer);timer=job=0
  },
  launch,fit,exit,get open(){return visible}
 }
}
api.aperture=aperture
})(window.Passage140);

/* 万界狂想曲 · 天枢。The old screen controllers remain the source of truth. */
(function(){
'use strict';
const D=document,root=D.documentElement,$=id=>D.getElementById(id),one=(s,d=D)=>d.querySelector(s),all=(s,d=D)=>Array.from(d.querySelectorAll(s));
const realBase=new URL('./realms/',D.currentScript.src).href,artUrl=file=>realBase+file+'.webp';
const {compass,fly,clamp,off}=Passage140;
const h=(tag,cn,content)=>{const e=D.createElement(tag);e.className=cn||'';if(content)e.innerHTML=content;return e};
const button=(cn,txt,fn)=>{const e=h('button',cn,txt);e.type='button';e.dataset.inkOff='';e.dataset.noArt='';if(fn)e.onclick=fn;return e};
const svg=(paths,v='0 0 32 32')=>'<svg aria-hidden="true" viewBox="'+v+'" stroke="currentColor" fill="none" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5">'+paths+'</svg>';
const marks={
 play:'M3 15 16 3l13 12M6 13v13h20V13M12 26V16h8v10M2 27h28',
 owned:'M16 3 4 8v8c0 6 7 11 12 13 6-3 12-7 12-13V8L16 3ZM10 11h12M16 8v14m-5-5h10',
 online:'M4 16a12 12 0 1 0 24 0A12 12 0 1 0 4 16M16 1v5m0 20v5M1 16h5m20 0h5M22 10l-4 8-8 4 4-8Z',
 finance:'M4 16a12 12 0 1 0 24 0A12 12 0 1 0 4 16M12 12h8v8h-8ZM16 4v4m0 16v4m8-12h4M4 16h4',
 gacha:'M16 2 7 14l9 16 9-16L16 2Zm0 0v28M7 14h18M4 6V2m-2 2h4m19 21h5m-2.5-2.5v5',
 heroes:'M7 3h19v26H7a3 3 0 0 1-3-3V6a3 3 0 0 1 3-3ZM4 24h22M9 4v20m5-15h7m-7 5h5',
 cards:'M10 22 3 18 13 3l9 6m-10 1h16v19H12ZM20 14l4 6-4 5-4-5Z',
 rules:'M16 9C12 6 7 5 2 6v19c5-1 10 0 14 3 4-3 9-4 14-3V6C25 5 20 6 16 9Zm0 0v19M6 12l6 1m-6 4 6 1m8-5 6-1m-6 6 6-1',
 reputation:'M2 12 16 3l14 9H2Zm3 5h22M7 17v10m18-10v10M3 28h26M14 17v10m5-10v10',
 achievements:'M7 5h18v7c0 7-5 10-9 10s-9-3-9-10ZM7 8H2c0 6 2 8 6 8M25 8h5c0 6-2 8-6 8M16 22v6m-7 0h14M16 9v7m-3-4h6',
 thin:'M6 11l10 10 10-10',arrow:'M11 5l11 11-11 11',cross:'M6 6l20 20M6 26 26 6',
 compass:'M16 1l3.5 11.5L31 16l-11.5 3.5L16 31l-3.5-11.5L1 16l11.5-3.5ZM6 6l3 3m14 14 3 3M6 26l3-3M23 9l3-3',
 switch:'M3 10h25l-6-6M29 22H4l6 6',chat:'M4 5h24v18H14l-8 6v-6H4ZM9 12h14M9 17h8',
 bag:'M7 10h18l2 17H5ZM11 10V8a5 5 0 0 1 10 0v2M11 16l5 5 5-5',task:'M6 4h20v24H6Zm5 12 4 4 7-9',
 date:'M4 7h24v21H4Zm0 6h24M10 3v8M22 3v8M10 18h3m5 0h3m-11 5h3',
 battle:'M6 3 24 21m-6 4 7-7m-3 4 6 6M4 3l2 8 13 12M26 3 15 14M6 25l6-6M20 14l6-4 2-7-6 2M4 18l10 10M3 29l5-5',
 ship:'M3 20q13 3 26-2l-6 9H9ZM16 2v18M16 3 5 16h11m3-11 7 9-7 1',
 close:'M8 8l16 16M8 24 24 8',plus:'M16 7v18M7 16h18'
};
const icon=k=>svg('<path d="'+(marks[k]||marks.compass)+'"/>');
const set=(e,v)=>{if(e&&e.textContent!==String(v))e.textContent=String(v)};
const listen=(e,f,options={childList:true,subtree:true,characterData:true})=>{if(!e)return;const mo=new MutationObserver(f);mo.observe(e,options);return mo};
const attr={attributes:true,attributeFilter:['class','hidden']};
const silent=()=>off()||!!window.__WSS_PERF_ECO||root.matches('[data-motion136="fast"],[data-motion136="minimal"]')||document.body.classList.contains('wss-eco')||window.Motion136?.mode==='minimal';
const modest=()=>matchMedia('(pointer:coarse)').matches||(navigator.hardwareConcurrency||8)<5;
const animate=(el,frames,time=380,opts={})=>{
 if(!el||silent()||!el.animate)return;
 return el.animate(frames,{duration:time,easing:'cubic-bezier(.17,.78,.23,1)',...opts})
};
const worlds={
 play:['云港','主城','harbor',.49,.39,'#76eaf2',0],
 online:['观星台','好友联机','skyport',.395,.42,'#68f1ff',0],
 gacha:['熔星炉','天机招募','helios',.50,.40,'#ff754c',2],
 owned:['点将台','我的武将','camp',.38,.50,'#a7fdce',1],
 heroes:['英灵殿','群英谱','archive',.5,.51,'#a8dfff',4],
 cards:['夜行列车','万象牌谱','train',.49,.61,'#63edc0',3],
 rules:['深海学宫','玩法教程','library',.5,.4,'#83d3ff',4],
 achievements:['云钟阁','成就','bells',.5,.37,'#ffca68',2],
 reputation:['百工城','声望爵位','city',.48,.45,'#ff9471',1],
 finance:['金鳞行','九州钱庄','vault',.22,.46,'#efda8d',4]
};
const pages={},setup=[],hooks={},mapKey='wss_realms_140',coverKey='wss_realms_style';
const settings=(key,val)=>{try{if(val!==undefined)localStorage.setItem(key,val);return localStorage.getItem(key)}catch{return null}};
const enabled=()=>root.classList.contains('realms140')&&!D.body.classList.contains('wss-in-battle')&&!D.body.classList.contains('wss-zen-bg');
const go=k=>route(k);
const click=id=>$(id)?.click();
let scene='',point=null,dial=null,seatState=null,shown=false,portal,reticle=null,launch;
function sitePoint(e){if(!e.isTrusted||e.button!==0)return;point=[e.clientX,e.clientY,performance.now()]}
function enter(k,changed,from){
 if(!worlds[k]||!root.classList.contains('realms140'))return;
 const was=scene;scene=k;const info=worlds[k];root.dataset.realm=k;
 const target=$('view-'+k);
 root.style.setProperty('--aura',info[5]);
 for(const btn of all('.nav-btn,.mnav-btn'))btn.setAttribute('aria-current',btn.dataset.tab===k?'page':'false');
 if(!enabled()){dismissScenes();return}
 for(const f of hooks[k]||[])f(changed);
 portal?.hide(false);
 if(k!=='play')launch?.close();
 afterScene(k,!place);

}
function hook(k,fn){(hooks[k]||(hooks[k]=[])).push(fn)}
function read(k){
 const text=id=>($(id)?.textContent||'').trim().slice(0,26);
 return (k==='online'?(seatState?.joined?seatState.seats.length+' / '+seatState.limit+' 人在席':seatState?.code?'等待加入':'可创建房间'):
 k==='play'?text('lobby-active-mode-pill'):k==='owned'?text('unlock-progress-pill'):k==='heroes'?text('page-indicator'):
 k==='gacha'?text('stair-gacha-badge'):k==='cards'?text('card-count'):k==='achievements'?text('header-level-text'):
 k==='reputation'?'声望 '+text('header-rep-text'):k==='finance'?text('top-yuanbao-pill')+' 元宝':'')||worlds[k][0]
}

/* A stack of actual scenes. Retain each page's filters, scroll, selection and opener. */
const locations=new Map(),history140=[],sceneCallbacks=[],scrollKeys=new Map();
let place='',source140=null,returning=false,pendingAnchor=null,sceneBack=null,wallet140=null,atlas140=null;
const photo={arena:'arena',formation:'warcourt',duo:'twinsea',voyage:'sunsea',locker:'camp'};
const spotTitle=k=>locations.get(k)?.title||worlds[k]?.[0]||'云港';
function registerPlace(key,title,el,update,away){
 el.hidden=true;el.dataset.place=key;el.dataset.inkOff='';el.dataset.noArt='';
 el.classList.add('place140');el.setAttribute('aria-label',title);
 D.body.append(el);locations.set(key,{title,el,update,away})
}
function activeLayer(k=place){return locations.get(k)?.el||$('view-'+k)}
function aimAt(el){if(!el||!el.offsetWidth)return;const c=Passage140.center(el);point=[...c,performance.now()]}
function rememberScene(k){
 const target=activeLayer(k);
 if(!k||!target)return null;
 const memory={top:scrollY,root:target.scrollTop,anchor:target.contains(D.activeElement)?D.activeElement:null,locals:[]};
 const track=all('[data-keep],.custom-scroll,#compendium-grid,#owned-heroes-grid,#card-codex-grid,#ach-grid,#rep-projects-grid,.aero-viewport,.current121,.rchap-panel,.route-scroll',target);
 for(const n of track)if(n.scrollTop||n.scrollLeft)memory.locals.push([n,n.scrollTop,n.scrollLeft]);
 scrollKeys.set(k,memory);
 const bg=one('[data-trip-art],.aero-scene,.sky-art,.place-skin',target);
 const art=innerWidth/innerHeight<1.2&&climate[k+'-v']?(k==='owned'?'camp-deep-v':(photo[k]||worlds[k]?.[2])+'-v'):photo[k]||worlds[k]?.[2];if(!art)return null;
 const r=bg?.getBoundingClientRect();
 return {src:artUrl(art),x:r?.width?r.x:0,y:r?.width?r.y:0,w:r?.width||innerWidth,h:r?.height||innerHeight}
}
function beforeScene(k){
 if(!enabled()||k===place)return;
 source140={from:place,texture:rememberScene(place)};
}
function afterScene(k,init=false){
 if(!root.classList.contains('realms140'))return;
 const was=place,old=source140,isBack=returning;
 returning=false;source140=null;
 if(!enabled()){dismissScenes();return}
 if(!isBack&&k!==place&&place){
   if(k==='play')history140.length=0;
   else{
     const n=history140.lastIndexOf(k);
     if(n!==-1)history140.splice(n);
     else{history140.push(place);if(history140.length>24)history140.shift()}
   }
 }
 if(was!==k&&locations.has(was)){
  const prev=locations.get(was);prev.el.hidden=true;prev.away?.(k)
 }
 place=k;root.dataset.place=k;
 const sub=locations.get(k);root.toggleAttribute('data-deep',!!sub);
 const main=one('body>main');
 if(main)main.inert=!!sub;
 const target=activeLayer(k);
 if(sub){sub.el.hidden=false;sub.update?.(was,isBack)}
 for(const cb of sceneCallbacks)cb(k,was,isBack);
 if(isBack||k==='play'&&was){
   const saved=scrollKeys.get(k);
   if(saved){
    if(target)target.scrollTop=saved.root;
    window.scrollTo({top:saved.top,behavior:'instant'});
    for(const [el,y,x] of saved.locals)if(el.isConnected){el.scrollTo({left:x,top:y,behavior:'instant'})}
    if(saved.anchor?.isConnected&&saved.anchor.offsetWidth)saved.anchor.focus({preventScroll:true})
   }
 }
 if(init||!was||k===was||!target||silent()||window.__WSS_TITLE_ACTIVE){point=null;return}
 const key=worlds[k]||['','',photo[k],.5,.56,'#ffd690',0];
 let to=[innerWidth*key[3],innerHeight*key[4]];
 const landed=one('[data-vanish]',target);
 if(landed?.offsetWidth)to=Passage140.center(landed);
 const pin=one('[data-stop="'+(was==='arena'?'battle':was==='voyage'?'ship':was)+'"] .aero-beacon',target);
 if(isBack&&pin?.offsetWidth)to=Passage140.center(pin);
 const from=point&&performance.now()-point[2]<1300?point:[innerWidth*.55,innerHeight*.53];
 const light=modest();
 const kind=([k,was].includes('gacha')?'fire':[k,was].some(t=>['voyage','rules','duo'].includes(t))?'ocean':'sky');
 const sceneArt=one('[data-trip-art],.aero-scene,.sky-art,.place-skin',target);
 const long=[k,was].some(t=>['arena','voyage','duo','play'].includes(t));
 lastTravelAt=performance.now();
 Passage140.travel({from,to,kind,light,texture:old?.texture,arrival:sceneArt,returning:isBack,duration:long?(light?710:850):(light?520:610)});
 const plane=one('.depth140',target);
 if(plane)animate(plane,[{opacity:.03,rotate:'x 12deg'},{opacity:1,rotate:'x 0deg'}],long?490:345,{delay:long?260:170,fill:'backwards'});
 point=null
}
let lastTravelAt=0;
function route(k,el){
 if(el)aimAt(el);
 portal?.hide(false);wallet140?.close?.();
 if(locations.has(k)){if(k===place)return;beforeScene(k);afterScene(k);return}
 if(worlds[k])switchTab(k)
}
const retreat140={};
function travelBack(skipChild=false){
 if(skipChild!==true&&retreat140[place]?.())return;
 let dest=history140.pop();
 while(dest===place&&history140.length)dest=history140.pop();
 returning=true;route(dest||'play')
}
function dismissScenes(){
 if(locations.has(place)){const prev=locations.get(place);prev.el.hidden=true;prev.away?.('battle')}
 one('body>main').inert=false;
 place='';source140=null;history140.length=0;root.removeAttribute('data-place');root.removeAttribute('data-deep');
 portal?.hide(false);wallet140?.close?.();Passage140.stopTravel()
}
function worldInit(){
 (window.requestIdleCallback||(fn=>setTimeout(fn,250)))(()=>Passage140.provision());
 listen($('battle-screen'),()=>{if(!$('battle-screen').classList.contains('hidden'))dismissScenes();
 else if(!place&&!$('lobby-screen').classList.contains('hidden'))requestAnimationFrame(()=>{if(enabled()&&!place)afterScene('play',true)})},attr);
}
setup.push(worldInit);


/* One Escape belongs to the frontmost layer. Native dialogs retain their
   own cancel listeners, pause logic, IME, choices, and save confirmation.
   No clicks on exit/surrender, no history.back, and no synthetic Escape. */
const backOverrides=[],pendingChildren=new WeakMap();
const onScreen140=el=>!!el?.isConnected&&!el.hidden&&!el.closest('[hidden],.hidden,[inert]')&&!!el.getClientRects().length&&getComputedStyle(el).visibility!=='hidden';
const frontSelectors140=[
 ['portrait-lightbox-modal','plb-close'],['account-modal','btn-close-account'],['install-modal','btn-close-install'],['admin-modal','btn-close-admin'],['rules-modal','btn-close-rules'],['hero-modal','btn-close-hero-modal'],['opp-detail-modal','btn-close-opp-detail'],['props-modal','btn-close-props'],['wss-history-modal','btn-close-history'],['wss-battle-drawer','btn-close-battle-drawer'],['wss-calendar-modal','btn-close-calendar'],['wss-bg-gallery-modal','btn-close-bg-gallery'],['wss-studio-modal','btn-close-studio'],['wss-bag-modal','btn-close-bag'],['journey-modal','journey-close'],['wss-showcase-picker-modal','btn-close-showcase-picker'],['prematch-draft-modal','btn-prematch-close'],['settings-modal','btn-close-settings']
];
const topSheets140=()=>frontSelectors140.map(([id,close])=>({id,el:$(id),close})).filter(({el})=>onScreen140(el));
function visibleStack140(){
 const visible=topSheets140();
 if(visible.length>1){
  const z=a=>Number(getComputedStyle(a.el).zIndex)||0;
  const mid=D.elementsFromPoint(innerWidth*.5,innerHeight*.5);
  const order=a=>{const i=mid.findIndex(e=>a.el.contains(e));return i<0?1e9:i};
  visible.sort((a,b)=>order(a)-order(b)||z(b)-z(a))
 }
 return visible
}
function backKey140(event){
 if(!shown||!root.classList.contains('realms140')||$('wss-boot'))return false;
 if(document.querySelector('dialog[open]'))return false;
 const node=event.composedPath()[0];
 if(node?.closest?.('[data-escape-owner]'))return false;
 if(D.body.classList.contains('wss-zen-bg'))return false;
 if(all('.wss-popover-menu:not(.hidden),.dragging-card,#wss-skill-cutin:not(.hidden)').some(onScreen140))return false;
 const frame=visibleStack140()[0];
 if(frame){
   if(frame.id==='wss-bg-gallery-modal'&&(onScreen140($('waPeek'))||onScreen140($('waPrefs'))))return false;
   if(frame.id==='portrait-lightbox-modal'){window.closePortraitLightbox();return true}
   if(frame.id==='prematch-draft-modal'&&place==='arena'&&retreat140.arena?.())return true;
   if(frame.id==='settings-modal'&&node?.closest?.('input[type=text],input[type=search],textarea,select,[contenteditable=true]')){
     node.blur();return true
   }
   const close=$(frame.close);
   if(close&&!close.disabled){close.click();return true}
   return false
 }
 if(onScreen140($('hotseat-curtain')))return true;
 if(onScreen140($('phone-sheet'))){window.phoneBoard?.close();return true}
 if(onScreen140($('battle-log-backdrop'))){click('btn-close-log-drawer');return true}
 if(window.__WSS_TITLE_ACTIVE&&onScreen140($('jade-return140'))){click('jade-return140');return true}
 if(!enabled()||window.__WSS_TITLE_ACTIVE||!place)return false;
 if(onScreen140($('destinations140'))){portal.hide();return true}
 if(onScreen140(one('.sky-tools:not([hidden])'))){one('.sky-tools .sky-close')?.click();return true}
 for(let i=backOverrides.length-1;i>=0;i--)if(backOverrides[i](event))return true;
 if(retreat140[place]?.())return true;
 if(node?.closest?.('input:not([type=button]):not([type=checkbox]):not([type=range]),textarea,select,[contenteditable=true]')){
    node.blur();return true
 }
 // Unknown legacy overlays own their events. Never push a second settings
 // layer below them or close the parent scene behind an unanswered prompt.
 if(all('body>[role=dialog]:not(dialog),body>[id$="-modal"]:not(dialog)').some(onScreen140))return false;
 if(place!=='play'){travelBack(true);return true}
 return false
}
/* Link the return to the exact sheet invoked from a passport, not to a tab
   name. A nested native close cannot accidentally return its parent twice. */
function rememberChild140(run,restore){
 const before=new Set([...all('dialog[open]'),...topSheets140().map(x=>x.el)]),where=place;
 run();
 const finish=()=>{
   if(!enabled()||where!==place||window.__WSS_TITLE_ACTIVE)return;
   const child=all('dialog[open]').find(e=>!before.has(e))||visibleStack140().map(x=>x.el).find(e=>!before.has(e));
   if(!child)return;
   pendingChildren.get(child)?.();
   let watcher,done=false;
   const cancel=()=>{
     done=true;watcher?.disconnect();child.removeEventListener('close',restoreOnClose);pendingChildren.delete(child)
   };
   function restoreOnClose(){
     if(done||child.open||onScreen140(child))return;
     cancel();
     requestAnimationFrame(()=>{
       if(place===where&&enabled()&&!window.__WSS_TITLE_ACTIVE&&!one('dialog[open]')&&!visibleStack140().length)restore()
     })
   }
   pendingChildren.set(child,cancel);
   if(child.tagName==='DIALOG')child.addEventListener('close',restoreOnClose);
   else watcher=listen(child,restoreOnClose,attr)
 };
 queueMicrotask(finish)
}

D.addEventListener('cancel',event=>{
  if(!root.classList.contains('realms140')||event.target?.id!=='orders86')return;
  const go=one('[data-o=return]',event.target);
  if(go&&!go.disabled&&onScreen140(go)){
    event.preventDefault();event.stopImmediatePropagation();go.click()
  }
},true);

function bindCompass(){
 const handle=button('astral140',icon('online')+'<strong>穿梭</strong>');
 handle.setAttribute('aria-expanded','false');handle.setAttribute('aria-label','穿梭各地，按住拖动或点击展开');
 handle.title='按住拖向目的地，或点开选择';
 const nav=one('.desktop-nav');
 const strip=one('body>header');strip.prepend(handle);
 const jump=button('toSky140',icon('online')+'<span>联机</span>',()=>go('online'));jump.dataset.home='online';nav.children[1].before(jump);
 const pad=h('div','orbital140','<div class="or-lens"><div class="or-glass"></div><b></b><em></em><span>松开抵达 · 回中取消</span></div>');
 pad.id='destinations140';pad.dataset.inkOff='';pad.dataset.noArt='';pad.hidden=true;pad.setAttribute('role','group');pad.setAttribute('aria-label','选择目的地');
 handle.setAttribute('aria-controls',pad.id);
 const shield=h('div','or-veil');shield.hidden=true;
 const ring=h('div','or-wheel');pad.append(ring);
 const cards=Object.entries(worlds).map(([k,[place,label,file]],i)=>{
    const e=button('or-entry','<i class="or-pin" aria-hidden="true"></i><span>'+label+'</span>');e.dataset.dest=k;
    const angle=i*Math.PI/5;
    e.style.setProperty('--ix',(i%5)*25+'%');e.style.setProperty('--iy',i<5?'0%':'100%');
    e.style.setProperty('--xx',Math.sin(angle).toFixed(4));e.style.setProperty('--yy',(-Math.cos(angle)).toFixed(4));
    ring.append(e);return e
 });
 D.body.append(shield,pad);
 let heading=0,dragging=false;
 pad.addEventListener('pointerdown',()=>{dragging=true});
 pad.addEventListener('pointerup',()=>{dragging=false});
 const lens=one('.or-lens',pad),glass=one('.or-glass',pad);
 const highlight=(item,i)=>{
    const k=item?.dataset.dest||scene||'play',info=worlds[k];
    set(one('b',lens),info[0]);set(one('em',lens),read(k));
    pad.style.setProperty('--live',info[5]);
    glass.style.backgroundImage='url("'+artUrl(info[2])+'")';
    const dest=i>=0?i:Math.max(0,Object.keys(worlds).indexOf(k));
    heading+=((dest*36-heading)%360+540)%360-180;
    pad.style.setProperty('--aim',heading+'deg');
    set(one('span',lens),dragging?'松开抵达 · 回中取消':D.activeElement?.matches(':focus-visible.or-entry')?'方向键选择 · 回车抵达':'点选目的地 · 轻触收起')
 };
 portal=compass({handle,pad,targets:()=>cards,dead:Math.min(innerHeight*.14,innerWidth*.15,102),
  open:touch=>{shield.hidden=false;dragging=touch;highlight();root.classList.add('inTransit140');for(const e of cards)e.toggleAttribute('data-here',place===e.dataset.dest)},
  close:()=>{root.classList.remove('inTransit140');shield.hidden=true;glass.style.backgroundImage='none'},
  highlight,commit:item=>{
    const k=item.dataset.dest;if(k===place){if(k==='play'&&launch)launch.city();return}
    go(k)
  }
 });
 shield.onclick=()=>portal.hide();
 D.addEventListener('keydown',e=>{
   if(e.key==='Escape'&&!pad.hidden){portal.hide();e.preventDefault();e.stopImmediatePropagation()}
   if(!pad.hidden&&e.key==='Tab'){
     const i=cards.indexOf(D.activeElement);e.preventDefault();cards[(i+(e.shiftKey?cards.length-1:1))%cards.length].focus()
   }
 },true)
}
function carillon(diam=300,n=48){
 let out='';for(let i=0;i<n;i++){
   const j=i*360/n;out+='<path d="M150 7v'+(i%6?i%2?4:8:15)+'" transform="rotate('+j+' 150 150)"/>'
 }
 return svg('<circle cx="150" cy="150" r="145" stroke-width="1"/><circle cx="150" cy="150" r="130" stroke-width=".6"/>'+out,'0 0 300 300')
}
setup.push(bindCompass);

/* 观星台. The visitor's place IS the ready control.
   Input & chat tools appear only when deliberately invoked. */
function sky(){
 const {rotor,slide,crane,center,gesture,distance,shortest}=Passage140;
 const view=$('view-online'),duel=$('duel'),grid=duel.parentElement,segments=one('.duel121',view);
 const modes=$('room-mode'),native=$('btn-p2p-launch'),nativeHero=$('room-hero'),heroWrap=nativeHero.parentElement;
 const invite=$('room-invite'),line=$('room-input').parentElement,roomInput=$('room-input');
 const info=$('room-size8'),note=modes.parentElement.nextElementSibling;
 const manual=one('details',duel),chatLog=$('p2p-chat-log'),chatInput=$('p2p-chat-input');
 const slot=h('div','sky-room140');
 const globe=h('div','skydome140','<div class="sky-plate"><div class="sky-art"></div><b class="sky-dust"></b><b class="sky-shoot"></b><b class="sky-halo"></b><div class="sky-axis depth140" data-vanish><div class="sky-ticks">'+carillon()+'</div><div class="sky-links"></div><div class="sky-crown"></div><div class="sky-motor"></div><div class="sky-keyway"></div></div></div>');
 const bridge=h('div','sky-transit');
 const remarks=h('div','sky-remarks');
 const way=h('nav','sky-coast');
 const cards=h('div','sky-instruments');
 const board=h('div','sky-board');
 const tagline=h('div','sky-voice','<b></b><span></span>');tagline.setAttribute('role','status');
 const lobbyTitle=h('div','sky-head','<b>观星台</b><i></i>');
 const msg=$('p2p-status-badge');lobbyTitle.append(msg);
 const dock=h('div','sky-dock');dock.setAttribute('role','group');dock.setAttribute('aria-label','我的武将');
 const face=h('div','sky-face','<img alt="" draggable="false"><b></b><span>换将</span>');
 const cue=h('span','sky-cue');
 const joint=h('div','sky-purpose');
 heroWrap.classList.add('sky-cast');dock.append(face,heroWrap);
 const ink=one('.sky-art',globe);
 const help=one('.roomHelp119',duel),switchMode=button('sky-link',icon('switch')+'<span>同屏</span>',()=>route('duo'));
 const call=button('sky-link',icon('chat')+'<span>传讯</span>',()=>openTool('chat'));
 const codeBtn=button('sky-link',icon('compass')+'<span>直连</span>',()=>openTool('manual'));
 const exit=$('room-leave'),retry=$('room-retry');
 const stand=button('sky-link',icon('online')+'<span>席位</span>',()=>openTool('list'));
 const news=button('sky-link',icon('rules')+'<span>玩法</span>',()=>openTool('info'));
 help.classList.add('sky-link');help.innerHTML=icon('rules')+'<span>教程</span>';
 exit.classList.add('sky-link');retry.classList.add('sky-link');
 set(exit,'离席');set(retry,'重连');
 const release=native.nextElementSibling;
 way.append(switchMode,codeBtn,help,news,stand,call,retry,exit);
 if(release?.textContent==='结束合击'){release.classList.add('sky-link');way.append(release)}
 bridge.append(lobbyTitle,cards,tagline);
 remarks.append(info,cue);board.append(dock,remarks,way);
 for(const a of [slot,globe,grid]){a.dataset.noArt='';a.dataset.inkOff=''}
 view.prepend(globe,slot);slot.append(bridge,board);
 const gear=one('.sky-axis',globe),marks=one('.sky-ticks',gear),links=one('.sky-links',gear),motor=one('.sky-motor',gear),track=one('.sky-keyway',gear);
 const star=h('div','sky-crest'),name=h('strong','sky-name'),size=h('span','sky-count');
 const label=modes.parentElement;label.classList.add('sky-switch');label.prepend(name);
 const hub=h('div','sky-dial');hub.append(label,size);motor.append(star,hub);
 const back=button('sky-back',icon('arrow'),()=>selectRelative(-1));
 const next=button('sky-next',icon('arrow'),()=>selectRelative(1));
 back.setAttribute('aria-label','上一种玩法');next.setAttribute('aria-label','下一种玩法');
 motor.append(back,next);
 const stamp=button('sky-signet',icon('compass')+'<span></span>',()=>sendReady());stamp.hidden=true;
 const path=h('div','sky-path');gear.append(path,stamp);
 const closeBtn=button('sky-close',icon('close'),closeTool);closeBtn.setAttribute('aria-label','收起');
 const title=h('h3','sky-title'),sheet=h('div','sky-sheet'),sheetHead=h('div','sky-sheet-head');
 sheetHead.append(title,closeBtn);sheet.append(sheetHead);
 grid.className='sky-tools';const local=grid.firstElementChild;local.classList.add('sky-pair');grid.append(sheet);segments.hidden=true;
 const panels={};
 function pane(k,...items){const panel=h('div','leaf-'+k);panel.hidden=true;panel.append(...items);sheet.append(panel);return panels[k]=panel}
 const num=h('div','sky-digits');
 const pen=h('p','sky-note');set(pen,'粘贴邀请链接或输入 8 位房号。只与信任的好友直连，彼此可见网络地址。');
 const list=h('ol','sky-roll');
 pane('local',local);pane('join',pen,num,line);pane('manual',h('p','sky-note','仅限两人直连，双方可见网络地址。'));
 const box=one('.leaf-manual',sheet);
 // Keep the real details below #duel: the transport hides it while connected.
 const backstage=h('div','sky-backstage');while(duel.firstChild)backstage.append(duel.firstChild);
 duel.append(backstage,manual);box.append(duel);
 pane('list',list);
 const rules=h('p','sky-note');pane('info',rules,joint);joint.append(note);
 const panel=$('p2p-room-panel');
 pane('chat',chatLog,chatInput.parentElement);
 const cover=h('div','sky-scrim');grid.prepend(cover);cover.onclick=closeTool;
 const code=h('div','sky-invite','<span>房号 · 轻点复制</span>');
 const press=button('sky-ticket','',()=>click('room-copy'));press.append($('room-code'));
 const share=$('room-share'),qr=$('room-qr119');
 const tail=h('div','sky-send');tail.append(share,qr);
 code.append(press,tail);cards.append(code);set(share,'传链接');set(qr,'出示二维码');
 const readout=h('div','sky-own','<div class="sky-nebula"></div><img alt="" draggable="false"><strong></strong><i></i>');
 const skytext=h('div','sky-word','<b></b><small></small>');cards.append(readout,skytext);
 const hint=h('p','sky-tip');hint.hidden=true;view.append(hint);
 let lastFocus=null,tool='',oldMode='',rotation=0,cache='',tipTimer=0,seen=null,lastId='',hostTurning=false,guestDragging=false,busy=false;
 const openTitle={local:'同屏对战',join:'接收邀请',manual:'手动直连',list:'入席名册',chat:'房内传讯',info:'当前玩法'};
 function openTool(k){
   lastFocus=D.activeElement;tool=k;set(title,openTitle[k]);
   for(const [id,n] of Object.entries(panels))n.hidden=id!==k;
   grid.dataset.leaf=k;grid.hidden=false;
   if(k==='local')segments.children[1].click();
   if(k==='manual')manual.open=true;
   if(k==='join'){roomInput.value=seatState?.code||'';updateDigits();roomInput.focus();roomInput.select()}
   else if(k==='chat'){call.removeAttribute('data-unread');chatLog.scrollTop=chatLog.scrollHeight;chatInput.focus()}
   else closeBtn.focus({preventScroll:true});
   animate(sheet,[{translate:'14% 0',opacity:0,rotate:'y -19deg'},{translate:'0 0',opacity:1,rotate:'y 0deg'}],310)
 }
 retreat140.online=()=>{if(!tool||grid.hidden)return false;closeTool();return true};
 function closeTool(){
   if(!tool)return;
   if(tool==='local')segments.firstElementChild.click();
   if(tool==='manual')manual.open=false;
   tool='';grid.hidden=true;delete grid.dataset.leaf;
   lastFocus?.focus({preventScroll:true});lastFocus=null;
 }
 function tip(t){
   clearTimeout(tipTimer);set(hint,t);hint.hidden=false;
   tipTimer=setTimeout(()=>hint.hidden=true,2600)
 }
 function updateDigits(){
   let val=roomInput.value.trim().split('#room=').pop().replace(/[\s-]/g,'').toUpperCase();
   if(num.children.length===0)for(let i=0;i<8;i++)num.append(h('span'));
   [...num.children].forEach((e,i)=>{set(e,val[i]||'·');e.toggleAttribute('data-error',!!val[i]&&!/[A-Z2-9]/.test(val[i]))});
   $('room-join').disabled=!/^[A-Z2-9]{8}$/.test(val)
 }
 roomInput.addEventListener('input',updateDigits);roomInput.addEventListener('change',updateDigits);
 roomInput.setAttribute('aria-describedby','p2p-status-badge');
 num.onclick=()=>roomInput.focus();
 const feedback=h('span','sky-feedback');panels.join.append(feedback);feedback.setAttribute('role','status');
 listen(msg,()=>{set(feedback,msg.textContent);if(seatState&&!msg.textContent.includes('连接中'))exit.hidden=!seatState.code&&!seatState.joined&&!seatState.active&&!$('p2p-local-sdp').value});
 listen(chatLog,()=>{if(tool!=='chat'&&chatLog.childElementCount)call.toggleAttribute('data-unread',true)});
 grid.hidden=true;grid.setAttribute('role','dialog');grid.setAttribute('aria-label','联机工具');
 D.addEventListener('keydown',e=>{
   if(!tool||grid.hidden||view.classList.contains('hidden')||D.querySelector('dialog[open]'))return;
   if(e.key==='Escape'){e.stopImmediatePropagation();e.preventDefault();closeTool()}
   if(e.key==='Tab'){
    const items=all('input,select,textarea,button,summary',grid).filter(x=>!x.disabled&&x.offsetWidth);
    if(e.shiftKey&&D.activeElement===items[0]){e.preventDefault();items.at(-1)?.focus()}
    else if(!e.shiftKey&&D.activeElement===items.at(-1)){e.preventDefault();items[0]?.focus()}
   }
 },true);
 listen(view,()=>{if(view.classList.contains('hidden'))closeTool()},attr);
 const stateLine=t=>set(one('b',tagline),t),explain=t=>set(one('span',tagline),t);
 function goHero(){
   const s=$('room-hero');if(s.disabled||heroWrap.hidden)return;
   s.focus({preventScroll:true});if(s.localName!=='select')s.click();
   else try{if(s.showPicker)s.showPicker();else s.click()}catch{tip('点下方武将名更换出战武将')}
 }
 function modeName(i){return (modes.options[i]?.textContent||'').split(/[ ·/]/)[0]}
 function displayMode(i){
   const text=modeName(i);set(name,text);name.toggleAttribute('data-long',text.length>4);
   set(star,(modes.options[i]?.parentElement.label||'').split(' · ')[0]);
 }
 function commit(index){if(modes.disabled||index===modes.selectedIndex)return;modes.selectedIndex=index;modes.dispatchEvent(new Event('change',{bubbles:true}))}
 function selectRelative(n){commit((modes.selectedIndex+n+modes.length)%modes.length)}
 function wheel(i,deg){marks.style.transform='rotate('+deg+'deg)';displayMode(i)}
 function enabledSeal(){const s=seatState;return !!s&&s.host&&s.joined&&!s.active&&!native.disabled}
 function sendReady(){
   if(!seatState||native.disabled||busy)return;
   busy=true;try{native.click()}finally{setTimeout(()=>busy=false,260)}
 }
 function focus(i){
  const s=seatState;if(!s)return;
  const a=s.seats[i];
  if(a){
   if(i===s.me&&!s.host&&s.joined&&!s.active){sendReady();return}
   if(i===s.me&&!s.joint){goHero();return}
   tip((i+1)+' 席 · '+a.name+' · '+(!a.online?'断线':!i?'房主':a.ready?'准备完毕':'等待准备'));return
  }
  if(s.host&&s.code&&!invite.hidden)click('room-copy');
  else if(!s.joined&&!s.code)sendWing();
  else tip('空位 · '+(s.host?'请邀请好友':'房主可邀请好友'))
 }
 const seats=Array.from({length:8},(_,i)=>{
   const e=button('sky-socket','<span class="sky-stone"><img alt="" draggable="false"><i></i></span><span class="sky-label"></span><small></small>');
   e.dataset.index=i;gear.append(e);
   const inSeat=()=>seatState?.me===i&&i>0&&seatState.joined&&!seatState.host&&!seatState.active&&!native.disabled;
   slide(e,{
     enabled:()=>true,
     destination(){
      if(!inSeat())return null;
      const c=center(gear),a=center(e),ratio=seatState.seats[i].ready?1.49:.68;
      return [c[0]+(a[0]-c[0])*ratio,c[1]+(a[1]-c[1])*ratio]
     },
     preview(t,valid,[dx,dy]){
      guestDragging=true;
      e.style.translate=(dx*t)+'px '+(dy*t)+'px';e.toggleAttribute('data-seated',valid);
      gear.style.setProperty('--slip',t);
      stateLine(valid?(seatState.seats[i]?.ready?'松手撤回':'松手入阵'):(seatState.seats[i]?.ready?'向外拉回':'向内推入'))
     },
     restore(){e.style.translate='';e.removeAttribute('data-seated');gear.style.removeProperty('--slip');if(guestDragging){guestDragging=false;paint(seatState)}},
     commit(){if(inSeat())sendReady()},tap(){focus(i)}
   });
   return e
 });
 const allowTurn=e=>!e.target.closest('.sky-socket,.sky-dial,button,.sky-motor');
 const tune=rotor(gear,{count:()=>modes.length,value:()=>modes.selectedIndex,range:[.17,.485],
   enabled:()=>!modes.disabled,allow:e=>allowTurn(e)&&(!enabledSeal()||distance(center(gear),[e.clientX,e.clientY])<gear.offsetWidth*.353),
   preview(i,delta,changed){gear.dataset.tuning='';wheel(i,rotation+delta);if(changed)set(size,'松手切换')},
   commit,restore(){delete gear.dataset.tuning;wheel(modes.selectedIndex,rotation);if(seen)paint(seatState)}
 });
 gesture(gear,{
   allow:e=>allowTurn(e)&&enabledSeal()&&distance(center(gear),[e.clientX,e.clientY])>=gear.offsetWidth*.353,
   begin(p){p.at0=center(gear);p.origin=Math.atan2(p.start[1]-p.at0[1],p.start[0]-p.at0[0]);p.now=seatState;hostTurning=true},
   move(p){
     const delta=Math.atan2(p.at[1]-p.at0[1],p.at[0]-p.at0[0])-p.origin;
     p.f=clamp(Math.atan2(Math.sin(delta),Math.cos(delta))/.81);gear.dataset.sealing='';gear.style.setProperty('--turn',p.f);
     stateLine(p.f>.89?'松手开局':'顺时针转动外环')
   },
   end(p,ok){hostTurning=false;delete gear.dataset.sealing;gear.style.removeProperty('--turn');if(ok&&p.f>.89&&p.now===seatState&&enabledSeal())sendReady();else if(seen)paint(seatState)}
 });

 function courier(kind,tone,label,caption,run){
   const bird=crane(tone),e=button('sky-bird','<b>'+label+'</b><small>'+caption+'</small>');
   e.dataset.courier=kind;e.prepend(bird.svg);
   const flap=()=>{if(!silent())bird.motion(940,t=>[Math.sin(t*Math.PI)**2*.76,.28*Math.sin(t*Math.PI),-.08*Math.sin(t*Math.PI)])};
   e.onpointerenter=flap;e.onfocus=flap;
   gesture(e,{allow:()=>!e.hidden&&!e.disabled,
    begin(p){p.mid=center(gear);p.o=center(e);p.rad=gear.offsetWidth*.45},
    move(p){e.style.translate=p.dx+'px '+p.dy+'px';
     p.good=distance([p.o[0]+p.dx,p.o[1]+p.dy],p.mid)<=p.rad;
     gear.toggleAttribute('data-drop',p.good);view.toggleAttribute('data-lifting',true);
     bird.render(.45,.24,-p.dy/700)
    },
    end(p,ok){
     view.removeAttribute('data-lifting');gear.removeAttribute('data-drop');e.style.translate='';bird.render();
     if(ok&&p.good)run()
    },tap:run});
   cards.append(e);return {e,bird,flap}
 }
 function sendWing(){
   if($('room-new').hidden||seatState.joined||seatState.active)return;
   if(!silent())flyBird(open.e,'ivory',center(gear));
   click('room-new')
 }
 function flyBird(el,tone,end){
   const model=crane(tone),start=center(el),w=Math.min(235,Math.max(105,el.offsetWidth));
   const dest=[end[0]-start[0],end[1]-start[1]],bird=model.svg;
   bird.setAttribute('class','sky-fly');bird.style.cssText='position:fixed;pointer-events:none;z-index:2147481910;width:'+w+'px;left:'+(start[0]-w/2)+'px;top:'+(start[1]-w*.48)+'px';
   D.body.append(bird);
   const m=animate(bird,[{transform:'translate3d(0,0,0) scale(.72)',opacity:.87},{offset:.45,transform:'translate3d('+dest[0]*.48+'px,'+(dest[1]*.46-innerHeight*.095)+'px,0) scale(1.22)',opacity:1},{transform:'translate3d('+dest[0]+'px,'+dest[1]+'px,0) scale(.07)',opacity:.1}],600,{easing:'cubic-bezier(.22,.43,.54,1)'});
   if(!m){bird.remove();return}
   model.motion(590,t=>[Math.sin(t*Math.PI*3)*.49+.29,-.65*t,t*.26]);
   m.onfinish=m.oncancel=()=>{model.cancel();bird.remove()}
 }
 const open=courier('out','ivory','开房','送出邀请',sendWing);
 const join=courier('in','reef','加入','已有房号',()=>openTool('join'));
 const again=courier('again','ivory','归阵','回到对局',()=>sendReady());
 const gather=courier('gather','ivory','邀请','轻点复制房号',()=>click('room-copy'));
 const keylit=h('div','sky-inlet');
 keylit.innerHTML=svg('<path d="M2 25 16 8l14 17M9 25l7-9 7 9"/>');
 gear.append(keylit);
 const statusText=(s,me,ready)=>{
   if(s.active)return ['归阵','轻点纸鹤回到对局'];
   if(!s.joined)return s.host&&s.code&&!invite.hidden?['已开房','保持本页打开，等待好友入席']:['','点纸鹤，或将它送入星盘'];
   const lost=s.seats.map((a,i)=>!a.online?i+1:0).filter(Boolean);
   const wait=s.seats.map((a,i)=>!a.ready&&i?i+1:0).filter(Boolean);
   if(s.seats.length>s.limit)return ['超出 '+(s.seats.length-s.limit)+' 席','请房主切换人数更多的玩法'];
   if(lost.length)return [lost.join('、')+' 席掉线','等待好友重新连接'];
   if(!s.host)return me?me.ready?['已入阵','把自己的星石向外拉，或轻点撤回']:['等你入阵','把自己的星石向内推，或轻点准备']:['正在分配席位','等待房主确认'];
   if(!ready)return [wait.length?wait.join('、')+' 席待准备':'等待入席','亮起的连线代表已准备'];
   return ['全员就绪','顺时针转外环，或轻点环顶开局']
 };
 function paint(s){
   if(!s)return;
   seen=s;
   const me=s.seats[s.me],local=!s.joined&&!s.active&&(invite.hidden||!s.host||!s.code);
   const can=enabledSeal(),guest=!s.host&&s.joined&&!s.active;
   if((s.joined||s.active)&&['local','join','manual'].includes(tool))closeTool();
   if(!s.joined&&tool==='chat')closeTool();
   const mode=modes.value,n=Math.max(s.seats.length,s.limit);
   const jointGame=s.joint,shareable=s.host&&!!s.code&&!invite.hidden&&!s.active;
   if(guest&&s.me>0)view.dataset.orbit=me?.ready?'in':'out';else delete view.dataset.orbit;
   view.dataset.voyage=s.active?'session':local?'idle':s.joined?s.host?'captain':'traveler':'await';
   view.toggleAttribute('data-maystart',can);
   view.toggleAttribute('data-shared',shareable);
   view.toggleAttribute('data-crowd',s.seats.length>4);
   if(s.code!==lastId){lastId=s.code;hint.hidden=true}
   open.e.hidden=join.e.hidden=!local;
   again.e.hidden=!s.active;
   gather.e.hidden=!shareable||s.joined;
   code.hidden=!shareable;
   dock.hidden=jointGame;
   call.hidden=!s.joined;exit.hidden=!s.joined&&!s.active&&!s.code&&!$('p2p-local-sdp').value;
   codeBtn.hidden=s.joined||s.active;switchMode.hidden=s.joined||s.active;
   help.hidden=!!s.joined;stand.hidden=!s.joined;news.hidden=!s.joint;
   stamp.hidden=!can;
   set(one('span',stamp),s.joint?'合击':'开局');
   const isHero=!s.joint&&me?.art;
   const faceImg=one('img',face),soul=one('img',readout);
   if(isHero){
      if(faceImg.getAttribute('src')!==me.art){faceImg.src=me.art;soul.src=me.art}
      set(one('b',face),me.name);set(one('strong',readout),me.name)
   }else{set(one('b',face),'选择武将');set(one('strong',readout),s.me>=0?'第 '+(s.me+1)+' 席':'分配中')}
   faceImg.hidden=soul.hidden=!isHero;
   const visibleHero=(guest||s.host&&s.joined&&!shareable)&&!s.active;
   readout.hidden=!visibleHero;
   set(one('i',readout),s.host?'房主':s.me>0?'第 '+(s.me+1)+' 席 · 我':'客席');
   readout.dataset.lit=me?.ready?'yes':'no';
   const [headline,small]=statusText(s,me,can);
   if(!guestDragging&&!hostTurning)stateLine(headline);explain(small);
   set(one('span',face),$('room-hero').disabled?'已锁定':'换将');
   set(cue,s.active?'本局进行中':modes.disabled?'玩法由房主选择':'拨环或轻点中央换玩法');
   back.disabled=next.disabled=modes.disabled;
   set(rules,modes.selectedOptions[0]?.textContent+'　'+info.textContent);
   if(mode!==oldMode){
     const prev=[...modes.options].findIndex(o=>o.value===oldMode);
     rotation+=shortest(Math.max(0,prev),modes.selectedIndex,modes.length)*360/modes.length;
     if(oldMode){animate(name,[{transform:'rotateX(80deg)',opacity:0},{transform:'rotateX(0)',opacity:1}],300)}
     oldMode=mode
   }
   if(!tune.dragging){
     wheel(modes.selectedIndex,rotation);
     set(size,local?(s.limit===2?'双人局':'2 – '+s.limit+' 人'):(s.seats.length+' / '+s.limit+' 人'))
   }
   const coords=[],tokens=[],rows=[];
   for(let i=0;i<8;i++){
     const e=seats[i],a=s.seats[i];e.hidden=i>=n;if(e.hidden)continue;
     const theta=i*2*Math.PI/n-Math.PI/2;
     const mine=s.me===i,tag=!a?'void':!a.online?'lost':i===0?'host':a.ready?'ready':'wait';
     const waiting=tag==='wait'||tag==='lost',r=waiting?37.9:26.8;
     const x=50+Math.cos(theta)*r,y=50+Math.sin(theta)*r;
     const desc=!a?'第 '+(i+1)+' 席 · 空位':(i+1)+' 席 · '+(mine?'我 · ':'')+(s.joint?'合击':a.name)+' · '+(!a.online?'断线':!i?'房主':a.ready?'已准备':'待准备');
     const was=e.dataset.state;
     e.style.left=x+'%';e.style.top=y+'%';e.dataset.state=tag;
     e.toggleAttribute('data-me',mine);e.title=desc;
     let action=mine&&guest?(me?.ready?' · 轻点撤回准备':' · 轻点准备'):mine&&!s.joint?' · 选择出战武将':!a&&shareable?' · 复制房号':!a&&local?' · 创建房间':'';
     e.setAttribute('aria-label',desc+action);
     if(mine&&guest)e.setAttribute('aria-pressed',String(!!me?.ready));else e.removeAttribute('aria-pressed');
     const im=one('img',e),gem=one('i',e);
     im.hidden=!a?.art||jointGame;
     if(!im.hidden&&im.getAttribute('src')!==a.art)im.src=a.art;
     gem.hidden=!im.hidden;if(im.hidden)set(gem,a?i+1:'✧');
     set(one('.sky-label',e),a?(mine?'我':!i?'房主':jointGame?'第'+(i+1)+'席':a.name):'');
     set(one('small',e),!a?'':!a.online?'!':i===0?'主':a.ready?'✓':'…');
     if(a&&was&&tag!==was)animate(one('.sky-stone',e),[{scale:.7},{scale:1.18,offset:.58},{scale:1}],360);
     if(a){const li=h('li','sky-one');set(li,desc);rows.push(li)}
     if(mine&&guest&&i>0){
       keylit.style.setProperty('--theta',theta+'rad');keylit.style.setProperty('--ang',theta+Math.PI/2+'rad');
       keylit.style.left=(50+Math.cos(theta)*32.3)+'%';keylit.style.top=(50+Math.sin(theta)*32.3)+'%';
       keylit.toggleAttribute('data-reverse',!!a?.ready)
     }
     coords.push([x,y]);tokens.push(tag)
   }
   const key=n+'/'+tokens.join('-');
   if(key!==cache){
    cache=key;
    const points=coords.map(([x,y])=>x.toFixed(2)+','+y.toFixed(2));
    const edges=coords.map(([x,y],i)=>{
     const on=['ready','host'].includes(tokens[i]),lost=tokens[i]==='lost',waiting=tokens[i]==='wait';
     const ang=i*2*Math.PI/n-Math.PI/2;
     const ix=50+26.8*Math.cos(ang),iy=50+26.8*Math.sin(ang);
     const sockets=waiting||lost?'<circle cx="'+ix+'" cy="'+iy+'" r="5.4" fill="#052837" stroke="'+(lost?'#ff9672':'#f5e7ac')+'" stroke-dasharray="1.5 1" stroke-width=".5"/>':'';
     const channel='<path d="M50 50L'+points[i]+'" stroke="'+(lost?'#f59775':on?'#fff7c3':'#81dced')+'" opacity="'+(on?'.95':waiting?'.87':'.25')+'" stroke-width="'+(on?'.54':'.21')+'" '+(on?'':'stroke-dasharray=".8 1"')+'/>';
     const nxt=(i+1)%n;
     const bond=n>2?'<path d="M'+points[i]+' L'+points[nxt]+'" stroke="'+(on&&tokens[nxt]==='ready'?'#fff4ba':'#a4e4ef')+'" opacity="'+(on&&tokens[nxt]==='ready'?'.85':'.21')+'" stroke-width=".25"/>':'';
     return channel+bond+sockets
    }).join('');
    links.innerHTML=svg(edges,'0 0 100 100')
   }
   keylit.hidden=!guest||s.me<1;
   list.replaceChildren(...rows)
 }
 dial=paint;paint(seatState);
 hook('online',()=>{if(!seen&&seatState)paint(seatState);if(!silent())open.flap()})
}
setup.push(sky);

function harbor(){
 const hall=$('lobby-screen'),star=one('.wss-v29-grid',hall);
 const city=h('div','aerocity140','<div class="aero-viewport"><div class="aero-map"><div class="aero-scene"></div><div class="aero-atmos"></div><div class="aero-mist"></div><div class="aero-flock"></div><div class="aero-trails" aria-hidden="true"></div></div></div>');
 city.dataset.inkOff='';city.dataset.noArt='';city.setAttribute('aria-label','云港 · 选择建筑进入');
 const sea=one('.aero-map',city);
 const veil=one('.aero-viewport',city);
 const sky=one('.aero-trails',city);
 const sun=one('.aero-atmos',city);
 const rail=h('nav','aero-quay');rail.setAttribute('aria-label','主城行装');
 const flags=h('nav','aero-flags');
 const toggle=button('aero-return',icon('switch')+'<span>云港</span>');
 toggle.title='返回云港立体场景';hall.prepend(city,toggle);
 const klass=button('aero-sign',icon('switch')+'<span>主将大厅</span>');
 function change(on,silentMode=false){
   hall.classList.toggle('city140',on);city.hidden=!on;toggle.hidden=on;
   if(!silentMode){settings(coverKey,on?'harbor':'hero');
     animate(on?city:star,[{opacity:0},{opacity:1}]);if(on)focusMap()
   }
 }
 toggle.onclick=()=>change(true);klass.onclick=()=>change(false);flags.append(klass);
 const voyages=[
 ['gate-edge','鹤刃行','动作闯关'],['gate-shanhai','山海劫','卡组远征'],['gate-tome129','天书乱斗','双人闯关'],['gate-nian129','年兽讨伐','三人守岁'],['gate-ink','一纸风云','简化身份'],['gate-tide','鹤影潮生','水墨生存'],['open-poker67','扑克馆','牌桌切磋'],
 ['open-trial67','十境战局','变化战局'],['open-crane','鹤引三境','组队挑战'],['gate-star93','星门防线','裂星远征'],['league95','六境联征','万象工坊'],['gate-shan113','万史山河','九州战略'],['gate-ww2','二战重制','战争与策略'],['gate-starglade','Starglade','5v5']
 ];
 makeSea(voyages);
 const routes=[
  ['online','观星台','好友联机',19.2,15.4,28,29,18,15],
  ['gacha','熔星炉','招募武将',84.2,18,29,31,81,15],
  ['heroes','英灵殿','群英谱',17,65.5,29,27,20,67],
  ['finance','金鳞行','九州钱庄',83.7,56.6,30,29,80,66],
  ['battle','凌霄擂台','牌局对战',49,39,32,29,50,39],
  ['ship','逐风号','群岛远航',49,72,29,23,50,79]
 ];
 function open(k,b){
    aimAt(one('.aero-beacon',b));route(k==='battle'?'arena':k==='ship'?'voyage':k)
 }
 let last=null;
 const pins=routes.map(([k,place,name,x,y,w,ht,px,py],i)=>{
   const dest=button('aero-port','<div class="aero-beacon"></div><span class="aero-inscription"><b>'+name+'</b></span>',()=>open(k,dest));
   dest.setAttribute('aria-label',name+' · '+place);
   dest.dataset.stop=k;dest.title=place+' · '+name;
   for(const [a,b] of Object.entries({x,y,w,ht,px,py}))dest.style.setProperty('--'+a,b+'%');
   const bg=one('.aero-beacon',dest);
   if(k==='online')bg.innerHTML='<i></i><i></i><i></i><u></u>';
   if(k==='battle'){bg.innerHTML='<i></i><i></i><i></i>';bg.dataset.vanish=''}
   dest.onpointerenter=dest.onfocus=()=>{
     if(last===dest)return;last=dest;
     const m=sea.getBoundingClientRect(),r=bg.getBoundingClientRect(),from=one('[data-stop=battle] .aero-beacon',sea)?.getBoundingClientRect();
     if(!from||m.width<1||silent()||k==='battle'){sky.replaceChildren();return}
     const ox=(from.left+from.width/2-m.left)/m.width*1000,oy=(from.top+from.height/2-m.top)/m.height*562;
     const ax=(r.left+r.width/2-m.left)/m.width*1000,ay=(r.top+r.height/2-m.top)/m.height*562;
     const path='M'+ox+' '+oy+' Q'+(ox+ax)/2+' '+(Math.min(oy,ay)-80)+' '+ax+' '+ay;
     sky.innerHTML='<svg viewBox="0 0 1000 562" preserveAspectRatio="none"><path d="'+path+'" fill="none" stroke="#50311b" stroke-width="2" opacity=".3"/><path d="'+path+'" fill="none" stroke="#ffeb9a" stroke-width="2" stroke-linecap="round" pathLength="100" stroke-dasharray=".8 2.5"/><circle r="4.5" fill="#fff6b2"><animateMotion dur=".6s" fill="freeze" path="'+path+'"/></circle></svg>'
   };
   dest.onpointerleave=dest.onblur=()=>{if(last===dest){sky.replaceChildren();last=null}};
   sea.append(dest);return dest
 });
 const doors=h('div','aero-pages');
 const ways=routes.map(([k,p,t,x])=>button('aero-way',t,()=>focusMap(x)));
 const group=['联机 · 群英','擂台 · 远航','招募 · 钱庄'];
 group.forEach((t,i)=>{const b=button('aero-way',t,()=>focusMap([18,49,84][i]));doors.append(b)});
 function focusMap(x=49){
   if(!veil.clientWidth||veil.scrollWidth<=veil.clientWidth)return;
   veil.scrollTo({left:veil.scrollWidth*x/100-veil.clientWidth/2,behavior:silent()?'instant':'smooth'})
 }
 veil.onscroll=()=>{const v=(veil.scrollLeft+veil.clientWidth*.5)/veil.scrollWidth;
   [...doors.children].forEach((b,i)=>b.toggleAttribute('data-watching',i===(v<.35?0:v>.65?2:1)))
 };
 city.append(rail,flags,doors);
 change(settings(coverKey)!=='hero',true);
 hook('play',()=>{if(!city.hidden&&!scrollKeys.has('play'))requestAnimationFrame(()=>focusMap())});
 retreat140.play=()=>{if(!city.hidden)return false;change(true);return true};
 launch={close:()=>{},city:()=>change(true),classic:()=>change(false)};
 let priorWidth=0;if(window.ResizeObserver)new ResizeObserver(()=>{if(!city.hidden&&veil.offsetWidth&&priorWidth!==veil.offsetWidth){priorWidth=veil.offsetWidth;focusMap()}}).observe(veil)
}
setup.push(harbor);

/* The edges belong to the traveller, not to a page-specific toolbar.
   The passport reads balances and invokes existing controls, never writes a game profile. */
function traveler(){
 const dock=h('nav','wayfarer140');dock.dataset.inkOff='';dock.dataset.noArt='';dock.setAttribute('aria-label','穿梭与随身物品');
 const handle=one('.astral140');
 const vessel=h('div','pilgrim140');
 const bird=Passage140.crane('ivory');
 handle.replaceChildren(bird.svg,h('span','','穿梭'));handle.title='轻点纸鹤，或按住拖向目的地';
 const prior=button('previous140',icon('arrow')+'<span></span>',travelBack);
 const key=button('keepsake140','<span class="knot-ring"><i></i><b></b></span><span class="knot-who"><strong></strong><small></small></span><em></em>');
 key.setAttribute('aria-label','打开随身通行证，查看账号、财物、邮件和设置');
 key.title='轻点或下拉，打开通行证';
 const budget=h('div','travel-funds');
 const pay=button('travel-gold',icon('finance')+'<b></b>',()=>route('finance'));
 const crystal=button('travel-gem',icon('gacha')+'<b></b>',()=>click('topGem81'));
 pay.setAttribute('aria-label','元宝，进入钱庄');crystal.setAttribute('aria-label','钻石，打开钻石阁');
 budget.append(pay,crystal);
 const passport=h('dialog','passport140 spatial140');passport.dataset.inkOff='';passport.dataset.noArt='';passport.setAttribute('aria-label','随身通行证');
 const caseShell=h('div','fob-body');
 const side=h('section','fob-left');
 const leaf=h('section','fob-right');
 const feature=button('fob-portrait','<div><img alt="" draggable="false"><i></i></div><strong></strong><span></span><small>切换账号</small>');
 const statement=h('div','fob-progress','<b></b><i><u></u></i><span></span>');
 const owned=h('div','fob-currencies');const margin=h('div','fob-margin');
 const mark=h('div','fob-mark','<span>云港巡游</span><b>万界通行证</b><em>离线版</em>');
 side.append(mark,feature,statement,owned);
 const tools=h('div','fob-tools');
 const caption=h('div','fob-caption','<small>随身物件</small><strong>行旅收件处</strong>');
 const bonus=button('fob-bonus',icon('achievements')+'<strong>一键领奖</strong><span></span>');
 const mail=button('fob-mail','<u></u><i></i><b>邮箱</b><small></small>');
 const cabinet=button('fob-tools-key',icon('bag')+'<span>工具与设置</span>');
 const support=h('div','fob-support');
 const first=h('div','fob-post');first.append(mail,bonus);
 leaf.append(caption,first,tools,support,cabinet);
 const close=button('fob-close',icon('cross'),()=>passport.close());close.setAttribute('aria-label','合起通行证');
 close.autofocus=true;caseShell.append(side,leaf,margin,close);passport.append(caseShell);
 const read=id=>$(id)?.textContent.trim()||'0';
 const goThrough=target=>{
   const submenu=expanded,here=D.activeElement;
   passport.close();
   if(typeof target==='string'&&(worlds[target]||locations.has(target))){route(target);return}
   rememberChild140(()=>{
     if(typeof target==='function')target();
     else if(typeof target==='object')target.click();
     else click(target)
   },()=>{
     unfurl();if(submenu)renderTools(true);
     if(here?.isConnected&&here.offsetWidth)here.focus({preventScroll:true})
   })
 };
 passport.addEventListener('cancel',e=>{
   if(!expanded)return;e.preventDefault();renderTools(false);cabinet.focus({preventScroll:true})
 });
 function tie(el,target){el.onclick=()=>goThrough(target);return el}
 tie(feature,'btn-header-account');tie(bonus,'btn-global-claim-all');tie(mail,'inbox81');
 const currency=[['yuanbao-display','元宝','finance'],['gem81','钻石','topGem81'],['topCredit89','额度',()=>one('#topCredit89 button')?.click()],['header-rep-text','声望','reputation']];
 for(const [id,title,to] of currency){
   const e=tie(button('fob-cash','<span>'+title+'</span><b></b>'),to);e.dataset.value=id;owned.append(e)
 }
 const shortcuts=[['btn-ingame-settings','设置'],['btn-stage-bag','行囊'],['btn-stage-calendar','万史历'],['journey-open','任务'],['pr-open','天牢'],['btn-stage-gallery','画廊']];
 for(const [to,name] of shortcuts){const e=tie(button('fob-tab',name),to);e.dataset.to=to;support.append(e)}
 let expanded=false;
 function renderTools(status){
   expanded=status;
   first.hidden=support.hidden=status;tools.hidden=!status;
   set(one('span',cabinet),status?'回到收件处':'全部工具');
   set(one('strong',caption),status?'随身工具':'行旅收件处');
   if(!status)return;
   tools.replaceChildren();
   const names={'btn-open-history':'历史战绩','btn-open-bg-gallery-pop':'更换背景','btn-open-studio':'丹青画坊','btn-open-cal-pop':'万史历','btn-open-bag-pop':'行囊','btn-admin-modal':'掌印特权','btn-ingame-settings':'系统设置','btn-install-app':'安装应用','btn-sound':'音效开关','btn-rules':'规则速查','vip89':'凌霄会馆'};
   for(const control of [...all('#wss-toolbox-pop button'),one('#wss-nav-more-pop [data-open-announcements]')]){
     if(!control||control.hidden||control.classList.contains('hidden')&&control.id!=='btn-install-app'||control.style.display==='none')continue;
     const label=names[control.id]||control.textContent.trim().replace(/^[^一-龥\w]+/u,'');
     if(!label)continue;
     const b=tie(button('fob-tool'),control);set(b,label);tools.append(b)
   }
   for(const [id,title] of [['btn-stage-zen','纯享背景'],['btn-change-showcase','钦点主将'],['btn-stage-bg-next','更换景色']])tools.append(tie(button('fob-tool',title),()=>{route('play');launch?.classic?.();click(id)}));
   tools.append(tie(button('fob-tool','主将大厅'),()=>{route('play');launch?.classic?.()}))
 }
 cabinet.onclick=()=>renderTools(!expanded);
 function paint(){
   const level=read('header-level-text'),title=read('header-title-text'),name=read('header-username-text');
   const mailReady=$('inbox81').classList.contains('pending81'),gift=!$('global-claim-dot').classList.contains('hidden')&&!$('global-claim-dot').hidden;
   set(one('.knot-who strong',key),name);set(one('.knot-who small',key),mailReady?'新邮件':gift?'有奖励':'通行证');
   set(one('.knot-ring b',key),level.replace(/[^\d]/g,'')||'1');
   key.toggleAttribute('data-ready',gift||mailReady);key.style.setProperty('--xp',$('header-exp-bar').style.width||'0%');
   set(one('b',pay),read('yuanbao-display'));set(one('b',crystal),read('gem81'));
   if(!passport.open)return;
   set(one('strong',feature),name);set(one('span',feature),title);set(one('b',statement),level);set(one('span',statement),'成长进度');
   one('u',statement).style.width=$('header-exp-bar').style.width||'0%';
   set(one('small',mail),$('inbox81').title||'收取信件');
   set(one('span',bonus),gift?'有可领物品':'检查可领奖励');
   bonus.toggleAttribute('data-ready',gift);
   for(const cash of all('.fob-cash',owned)){
     const id=cash.dataset.value,t=id==='topCredit89'?one('#topCredit89 button>span:last-child')?.textContent||'开卡':read(id);
     set(one('b',cash),t)
   }
   const hero=typeof ALL_HEROES!=='undefined'&&ALL_HEROES.find(x=>x.id===selectedLobbyHeroId);
   const src=hero&&getHeroPortrait(hero)||'ink/worlds-avatar.webp';
   const img=one('img',feature);if(img.getAttribute('src')!==src)img.src=src;
 }
 for(const id of ['header-level-text','header-title-text','header-username-text','header-rep-text','yuanbao-display','topCredit89','gem81','header-exp-bar','inbox81','global-claim-dot']){
   listen($(id),paint,{childList:true,subtree:true,characterData:true,attributes:true,attributeFilter:['style','hidden','class','title']})
 }
 function unfurl(){
   if(!enabled()||passport.open)return;
   portal?.hide(false);renderTools(false);passport.showModal();paint();
   animate(side,[{transform:'perspective(950px) rotateY(81deg)',opacity:.3},{transform:'perspective(950px) rotateY(0)',opacity:1}],450);
   animate(leaf,[{transform:'perspective(950px) rotateY(-56deg)',opacity:.4},{transform:'perspective(950px) rotateY(0)',opacity:1}],410)
 }
 Passage140.gesture(key,{move:p=>{key.style.translate='0 '+clamp(p.dy,0,72)+'px'},end:(p,ok)=>{key.style.translate='';if(ok&&p.dy>32)unfurl()},tap:unfurl});
 passport.addEventListener('click',e=>{if(e.target===passport)passport.close()});
 wallet140=passport;
 vessel.append(handle,prior);dock.append(vessel,budget,key);D.body.append(dock,passport);
 const update=k=>{
   const last=history140.at(-1);
   prior.hidden=k==='play';set(one('span',prior),spotTitle(last||'play'));
   prior.setAttribute('aria-label','返回'+spotTitle(last||'play'));
   dock.dataset.realm=k;budget.hidden=!['finance','gacha','heroes','owned'].includes(k);
   paint()
 };
 sceneCallbacks.push(update);paint();
 const showMenu=()=>{
  const splash=$('title-splash-screen');
  dock.hidden=!!(window.__WSS_TITLE_ACTIVE&&splash&&!splash.classList.contains('hidden'))||!$('battle-screen').classList.contains('hidden');
 };
 for(const el of [$('title-splash-screen'),$('battle-screen'),D.body])listen(el,showMenu,attr);
 window.addEventListener('wss-hall-ready',showMenu);window.addEventListener('wss-entered',showMenu);showMenu();
 handle.addEventListener('pointerenter',()=>{if(!silent())bird.motion(720,t=>[Math.sin(t*Math.PI)*.7,t*.15,0])});
}
setup.push(traveler);

/* One atmosphere for the active scene only. Coordinates follow the painting in
   normalized world space. Streamlets accelerate and break up at the splash line. */
const climate={
 play:{falls:[[.055,.811,.999,.033,.019],[.177,.817,.982,.046,.016],[.227,.814,.99,.023,.024],[.28,.79,.96,.013,.041],[.355,.542,.744,.018,-.053],[.43,.544,.689,.029,-.023],[.46,.572,.626,.013,-.007],[.614,.534,.685,.021,.024],[.206,.316,.413,.017,-.013],[.775,.365,.481,.015,-.014],[.863,.37,.43,.026,0]],
  water:[[.806,.764,.106,.051],[.919,.817,.085,.068],[.75,.89,.07,.055],[.318,.586,.064,.085],[.188,.739,.063,.033],[.71,.663,.041,.099],[.57,.785,.061,.026],[.434,.814,.114,.024],[.58,.67,.045,.072]],
  mist:[[.14,.32,.45],[.5,.18,.26],[.35,.68,.17],[.6,.625,.21],[.82,.39,.37],[.38,.972,.49],[.92,.957,.55],[.076,.968,.28]],
  glow:[[.19,.144,.054],[.845,.083,.045],[.491,.388,.1],[.566,.689,.034]],leaves:22},
 online:{falls:[[.788,.531,.65,.006,-.021],[.877,.537,.613,.008,-.011],[.946,.498,.572,.008,-.012]],
  mist:[[.128,.689,.33],[.855,.637,.42],[.721,.45,.17],[.024,.545,.22]],
  glow:[[.185,.126,.09],[.05,.744,.035],[.786,.527,.026],[.884,.752,.03],[.956,.738,.024],[.688,.255,.014]],stars:60},
 formation:{mist:[[.15,.177,.2],[.348,.153,.173],[.63,.092,.2],[.797,.201,.12],[.004,.712,.15],[.97,.779,.177]],falls:[[.275,.151,.199,.009,.002],[.012,.517,.63,.026,.008],[.968,.631,.764,.035,-.032]],glow:[[.116,.394,.049],[.864,.25,.079],[.099,.071,.098],[.5,.154,.029],[.504,.86,.069]],leaves:21},
 arena:{mist:[[.044,.255,.35],[.79,.3,.26],[.484,.206,.32],[.28,.295,.28]],glow:[[.5,.34,.047],[.259,.216,.034],[.929,.18,.03],[.49,.686,.094]],leaves:25},
 duo:{glow:[[.5,.095,.116],[.225,.372,.052],[.816,.379,.05],[.13,.225,.034],[.837,.165,.03]],falls:[[.512,.284,.392,.008,0],[.211,.474,.588,.013,.008],[.765,.495,.605,.011,-.01]],water:[[.49,.791,.124,.075],[.901,.874,.075,.031],[.19,.867,.092,.027]],stars:47,mist:[[.35,.581,.486],[.737,.546,.465],[.515,.348,.18]]},
 gacha:{glow:[[.5,.39,.186],[.5,.69,.12],[.158,.568,.17],[.582,.389,.039]],fire:68},
 finance:{glow:[[.277,.421,.104],[.382,.48,.059],[.926,.546,.06]],dust:54},
 heroes:{glow:[[.072,.856,.052],[.95,.87,.054],[.505,.716,.095],[.243,.168,.042],[.875,.24,.027]],falls:[[.094,.457,.631,.021,.005],[.177,.378,.489,.029,.004],[.216,.546,.697,.029,.004],[.261,.55,.699,.019,0],[.244,.225,.325,.006,-.002],[.789,.442,.553,.037,-.004],[.794,.551,.692,.045,-.009],[.863,.211,.346,.008,.004],[.942,.447,.539,.013,-.004]],water:[[.167,.8,.064,.078],[.37,.91,.094,.068],[.739,.802,.145,.08],[.574,.954,.108,.049],[.568,.819,.069,.044]],stars:35,mist:[[.15,.695,.282],[.85,.673,.279],[.098,.242,.16],[.849,.184,.211]]},
 owned:{dust:38,water:[[.132,.581,.05,.043]],mist:[[.121,.354,.163]],glow:[[.165,.047,.04],[.111,.132,.029],[.554,.061,.037],[.15,.421,.07],[.791,.153,.056],[.133,.579,.032]]},
 
 reputation:{glow:[[.498,.08,.115],[.5,.364,.035],[.227,.649,.048],[.157,.275,.046],[.858,.69,.063]],water:[[.49,.824,.124,.151],[.29,.567,.052,.043],[.124,.413,.069,.042],[.734,.565,.046,.048],[.663,.86,.078,.091],[.33,.38,.058,.055]],falls:[[.502,.409,.519,.027,.001],[.202,.71,.779,.022,.018],[.272,.785,.869,.01,.052],[.171,.597,.648,.016,.006]],mist:[[.106,.31,.133],[.93,.381,.184],[.688,.085,.42],[.31,.073,.24]],leaves:37},
 'reputation-v':{glow:[[.501,.089,.144],[.495,.327,.085],[.285,.728,.055],[.837,.61,.075]],water:[[.505,.854,.284,.17],[.354,.58,.077,.041],[.415,.282,.055,.054],[.717,.351,.079,.04],[.501,.753,.038,.086],[.119,.409,.092,.045]],falls:[[.503,.433,.497,.046,.001],[.188,.677,.708,.06,.034],[.29,.724,.756,.035,.061],[.172,.327,.348,.022,.017]],mist:[[.227,.13,.44],[.82,.148,.45],[.102,.531,.34],[.859,.302,.287]],leaves:31},
 workyard:{glow:[[.293,.175,.09],[.075,.119,.059],[.475,.162,.037],[.19,.694,.05],[.799,.824,.044]],dust:41,water:[[.277,.488,.058,.031]],falls:[[.276,.355,.406,.012,0]],mist:[[.351,.218,.117]]},
 'workyard-v':{glow:[[.571,.12,.161],[.101,.079,.063],[.873,.083,.088],[.454,.352,.061],[.769,.887,.068]],dust:29,water:[[.529,.273,.07,.014]],falls:[[.536,.216,.24,.021,.005]]},
 achievements:{glow:[[.303,.489,.061],[.295,.84,.094],[.854,.091,.082],[.867,.746,.042]],snow:104,mist:[[.14,.695,.21],[.432,.678,.176],[.714,.576,.34],[.882,.65,.24],[.629,.743,.41]]},
 cards:{dust:25,glow:[[.919,.43,.064],[.048,.23,.052],[.946,.22,.043],[.05,.635,.029]],water:[]},
 rules:{bubbles:48,glow:[[.33,.18,.2],[.86,.436,.062]],mist:[[.5,.876,.43]]}
};
climate['achievements-v']={glow:[[.511,.257,.112],[.785,.155,.102],[.475,.452,.085],[.49,.925,.11]],snow:94,mist:[[.16,.36,.29],[.853,.378,.34],[.272,.77,.41],[.724,.897,.512]]};
climate['formation-v']={mist:[[.105,.235,.49],[.365,.189,.49],[.849,.192,.44],[.672,.245,.56],[.39,.888,.51],[.599,.904,.52]],falls:[[.27,.211,.231,.015,.004],[.715,.199,.224,.014,-.003],[.029,.743,.775,.028,.018],[.108,.781,.844,.037,.018],[.22,.811,.858,.037,.015],[.796,.81,.872,.028,-.03],[.922,.772,.854,.036,-.046]],glow:[[.218,.293,.07],[.779,.275,.081],[.106,.152,.191],[.5,.241,.034]],leaves:23};
climate['heroes-v']={stars:29,falls:[[.082,.171,.209,.018,.008],[.151,.296,.374,.034,.015],[.845,.295,.377,.044,-.008],[.832,.229,.269,.012,.003],[.887,.13,.173,.009,-.003],[.204,.134,.189,.011,-.004]],mist:[[.104,.371,.39],[.871,.37,.34],[.057,.629,.25],[.881,.63,.37],[.339,.896,.186]],water:[[.225,.925,.181,.052],[.812,.915,.156,.047],[.18,.546,.085,.124],[.74,.564,.132,.095],[.5,.665,.136,.039],[.484,.765,.115,.025]],glow:[[.182,.752,.113],[.803,.708,.066],[.497,.369,.055]]};
climate['owned-v']={dust:31,water:[[.773,.326,.068,.015],[.271,.33,.082,.013]],glow:[[.792,.272,.132],[.219,.116,.082],[.766,.121,.077],[.599,.075,.038],[.54,.66,.058],[.185,.804,.069]],mist:[[.788,.233,.16]]};
climate['cards-v']={glow:[[.898,.308,.126],[.037,.138,.088],[.948,.142,.074],[.118,.375,.05]],dust:24,water:[[.22,.282,.15,.021],[.59,.268,.174,.013]]};
climate.rules={bubbles:50,glow:[[.51,.022,.18],[.443,.795,.091],[.169,.412,.035],[.865,.761,.03]],shoal:true};
climate['rules-v']={bubbles:34,glow:[[.498,.025,.33],[.29,.713,.137],[.222,.451,.048],[.814,.723,.034]],shoal:true};
climate['arena-v']={water:[],falls:[[.177,.282,.328,.025,.012],[.849,.297,.343,.022,-.002],[.917,.297,.322,.018,.007]],mist:[[.36,.297,.36],[.764,.331,.45],[.977,.325,.48],[.372,.451,.22]],glow:[[.05,.037,.18],[.5,.38,.08],[.49,.643,.125]],leaves:18};
climate['duo-v']={glow:[[.505,.141,.13],[.186,.251,.048],[.915,.323,.037],[.491,.739,.17]],falls:[[.085,.393,.46,.016,.016],[.966,.412,.458,.014,-.002],[.531,.265,.294,.009,-.001]],mist:[[.5,.325,.55],[.86,.412,.51],[.122,.456,.46]],water:[[.49,.571,.134,.063],[.188,.57,.127,.026],[.79,.588,.139,.043]],stars:39};
climate.entry={gate:true,falls:[[.083,.497,.637,.015,-.001],[.133,.494,.556,.011,.004],[.891,.482,.596,.017,-.007],[.913,.466,.582,.021,-.005],[.979,.455,.623,.023,-.01]],water:[[.094,.724,.093,.036],[.875,.735,.094,.034],[.235,.977,.22,.037],[.683,.96,.3,.041]],mist:[[.076,.601,.249],[.915,.594,.23]],glow:[[.141,.239,.056],[.861,.239,.056],[.05,.412,.089],[.49,.488,.026]],leaves:31};
climate['entry-v']={gate:true,falls:[[.027,.395,.455,.03,-.002],[.97,.396,.458,.034,-.002]],mist:[[.02,.46,.19],[.98,.46,.17]],water:[[.256,.897,.195,.041],[.714,.872,.22,.04],[.48,.95,.3,.034]],glow:[[.039,.222,.107],[.96,.222,.108],[.498,.47,.047]],leaves:18};
function weather(){
 const canvas=h('canvas','weather140'),ctx=canvas.getContext('2d',{alpha:true,desynchronized:true});
 if(!ctx)return;
 canvas.setAttribute('aria-hidden','true');
 const light=D.createElement('canvas');light.width=light.height=100;
 const brush=light.getContext('2d'),rad=brush.createRadialGradient(50,50,0,50,50,50);
 rad.addColorStop(0,'#fffde4');rad.addColorStop(.14,'#ffea9aba');rad.addColorStop(.46,'#ffc44a48');rad.addColorStop(1,'#ffcd8900');
 brush.fillStyle=rad;brush.fillRect(0,0,100,100);
 let w=0,v=0,fi=0,timer=0,env=null,parent,frame=0,stopTime=0,cheap=false,lag=0;
 const frac=x=>x-Math.floor(x),noise=i=>frac(Math.sin(i*325.485+2.11)*9127.432);
 const rand=Array.from({length:512},(_,i)=>noise(i)),r=i=>rand[i&511];
 const fit=()=>{
   if(!parent)return;
   const width=parent.clientWidth,height=parent.clientHeight;if(!width||!height)return;
   const scale=Math.min(modest()?.96:1.06,(modest()?1024:1536)/width,960/height);
   w=canvas.width=Math.max(1,width*scale|0);v=canvas.height=Math.max(1,height*scale|0)
 };
 const ro=window.ResizeObserver?new ResizeObserver(fit):null;
 function falls(t,fall,n){
  const [x,y,bottom,ww,dx]=fall,base=(x+dx)*w,foot=bottom*v,span=ww*w,level=cheap?5:13;
  ctx.strokeStyle='#e7fcff';ctx.fillStyle='#f5ffff';ctx.lineCap='round';
  for(let i=0;i<level;i++){
   const k=i+29*n,u=r(k),time=frac(t*(1.15+u*.58)+r(k+26)),offset=(u-.5)*span;
   const a=time*time,b=Math.min(1,a+.018+.14*time);
   const at=s=>[x*w+offset*(1-.32*s)+w*dx*(.15*s+.85*s*s),v*(y+(bottom-y)*s)];
   const p=at(a),q=at(b);
   ctx.lineWidth=Math.max(.55,span*(.023+u*.056));ctx.globalAlpha=.21+u*.54;ctx.beginPath();ctx.moveTo(p[0],p[1]);ctx.lineTo(q[0],q[1]);ctx.stroke();
   const t1=frac(t*(1.6+r(k+46))+r(k+116)),speed=(r(k+243)-.5)*span*2.35;
   const xx=base+offset*.6+speed*t1,yy=foot+v*.002*t1-4*t1*(1-t1)*(.24+u)*Math.min(span*.64,v*.031);
   ctx.globalAlpha=.82*(1-t1);ctx.beginPath();ctx.arc(xx,yy,Math.max(.65,span*(.03+u*.028)),0,6.283);ctx.fill()
  }
  const p=Passage140.cloud();if(p){
   const width=Math.max(.074*w,span*4.9);
   for(let i=0;i<2;i++){
    const step=frac(t*.34+i*.5+n*.3);ctx.globalAlpha=.61*Math.sin(step*Math.PI);
    ctx.drawImage(p,base-width*(.44+step*.08)+step*.011*w,foot-width*(.31+.23*step),width,width*.69)
   }
  }
 }
 function water(t,x,y,rx,ry,k){
   ctx.strokeStyle='#d4fcff';ctx.lineCap='round';
   const amount=cheap?5:15;
   for(let i=0;i<amount;i++){
     const j=i+k*17,s=frac(r(j+142)+t*(.19+r(j)*.28)),a=(r(j)-.5)*1.6;
     const ox=w*(x+rx*(a+(s-.5)*.31)),oy=v*(y+ry*((r(j+42)-.5)*1.6+s*.32));
     const size=w*rx*(.04+.21*r(j+9));
     ctx.globalAlpha=Math.sin(s*Math.PI)*(.18+r(j+34)*.64);ctx.lineWidth=r(j+3)*1.65+.5;
     ctx.beginPath();ctx.moveTo(ox-size*.5,oy);ctx.quadraticCurveTo(ox,oy-Math.sin(s*6.28)*1.32,ox+size*.5,oy);ctx.stroke()
   }
 }
 function particles(t){
   const n=env.snow||env.stars||env.leaves||env.bubbles||env.fire||env.dust||0;
   for(let j=0;j<n;j+=cheap?2:1){
     const q=r(j+3),i=r(j+125),d=r(j+228),phase=frac(q+t*(.044+d*.073));
     const alpha=Math.sin(phase*Math.PI);
     ctx.globalAlpha=alpha*.85;
     if(env.snow){
       const a=frac(i+Math.sin(q*100+t*(d*.63+.52))*.013+t*(.007+.023*d));
       const y=frac(q+t*(.048+.112*d*d));
       const f=clamp((a-(innerWidth/innerHeight<1.2?.64:.55))/.1,0,1);
       ctx.globalAlpha=Math.sin(Math.PI*y)*(.20+f*.55);
       ctx.fillStyle='#fffaff';ctx.beginPath();ctx.arc(w*a,v*y,.35+2.24*d*d,0,6.283);ctx.fill()
     }else if(env.stars){
      const op=Math.sin(i*10+t*(1+d*2))**6;ctx.globalAlpha=op*.85;
      ctx.fillStyle=i>.3?'#c1ffff':'#ffe2a0';
      ctx.beginPath();ctx.arc(w*i,v*q*.85,d*1.4+.22,0,6.283);ctx.fill();
      if(op>.75&&d>.65){ctx.fillRect(w*i-4,v*q*.85-.48,8,.9);ctx.fillRect(w*i-.45,v*q*.85-4,.9,8)}
     }else if(env.leaves){
      let x=frac(i+t*.019+.09*phase),y=frac(q+t*(.02+d*.054)+Math.sin(i*500+t)*.022);
      ctx.fillStyle=d<.52?'#fff3b5':d>.75?'#ff8787':'#ffc693';
      ctx.beginPath();ctx.ellipse(w*x,v*y,1.6+3.4*d,.4+1.75*Math.abs(Math.cos(i*47+t*2.8)),Math.sin(t+i*64),0,6.28);ctx.fill();
     }else if(env.bubbles){
      ctx.strokeStyle='#bdfaff';ctx.globalAlpha*=.6;ctx.lineWidth=.8;ctx.beginPath();
      ctx.arc(w*(i+.024*Math.sin(t*.9+j)),v*(1-phase),1+d*d*7,0,6.28);ctx.stroke()
     }else{
      const a=i*Math.PI*2;let x=w*(i+.021*Math.sin(phase*5+a)),y=v*(1-phase);
      if(env.fire){x=w*(.5+(.22+.39*phase)*Math.cos(a)+Math.sin(t+q*16)*.027);y=v*(.92-.85*phase+d*.06)}
      ctx.fillStyle=env.fire?'#ffbb53':'#fff6cd';ctx.beginPath();ctx.ellipse(x,y,.56+d*1.3,.9+d*(env.fire?3.4:1.15),Math.sin(a)*.48,0,6.28);ctx.fill()
     }
   }
 }
 function draw(t){
  if(!w||!v||!env)return;
  ctx.clearRect(0,0,w,v);
  const cloud=Passage140.cloud();
  ctx.globalCompositeOperation='source-over';
  if(cloud)env.mist?.forEach(([x,y,s],j)=>{
    const a=t*.18+j*5.4,wind=.045*Math.sin(a),x0=x+wind;
    ctx.globalAlpha=.27+.22*Math.sin(a*.85+j);
    ctx.drawImage(cloud,(x0-s/2)*w,(y+.019*Math.sin(a*1.22)-s*.32)*v,s*w,s*v*.61)
  });
  env.falls?.forEach((p,j)=>falls(t,p,j));env.water?.forEach(([x,y,rx,ry],j)=>water(t,x,y,rx,ry,j));
  ctx.globalCompositeOperation='lighter';
  env.glow?.forEach(([x,y,d],j)=>{
    const a=d*w*(.83+.17*Math.sin(t*1.1+j));ctx.globalAlpha=.29+.17*Math.sin(t*1.93+j);ctx.drawImage(light,x*w-a,y*v-a,a*2,a*2)
  });
  particles(t);ctx.globalAlpha=1;ctx.globalCompositeOperation="source-over";
  if(env.river){env.river(t);skyFlock140(ctx,w,v,t,cheap)}
  if(env.shoal)deepCurrent140(ctx,w,v,t,cheap)
 }
 function halt(){clearTimeout(timer);cancelAnimationFrame(frame);timer=frame=0}
 function resume(){
  halt();if(!env||document.hidden||silent()||!enabled()||!!window.__WSS_TITLE_ACTIVE!==!!env.gate||!parent?.isConnected||!parent.offsetWidth)return;
  frame=requestAnimationFrame(ts=>{
    frame=0;if(!env)return;const now=performance.now(),blocked=!!D.querySelector('dialog[open]')||!!D.querySelector('[data-travel]');
    if(!blocked)draw(ts/1000);
    const dt=performance.now()-now;
    if(dt>6)lag++;else lag=Math.max(0,lag-.25);cheap=modest()||lag>3;
    timer=setTimeout(resume,blocked?160:cheap?55:27)
  })
 }
 function shift(k){
  const gate=window.__WSS_TITLE_ACTIVE&&$('title-splash-screen')?.hasAttribute('data-jade140');
  halt();ro?.disconnect();canvas.remove();env=gate?climate[innerWidth/innerHeight<=.72?'entry-v':'entry']:climate[(innerWidth/innerHeight<1.2&&climate[k+'-v'])?k+'-v':k];parent=null;
  if(!env)return;
  const target=activeLayer(k);parent=gate?$('jade-paint140'):target&&one('.sky-plate,.aero-map,.place-skin,[data-weather]',target);
  if(!parent)return;
  parent.append(canvas);ro?.observe(parent);fit();resume()
 }
 sceneCallbacks.push(shift);
 matchMedia('(max-aspect-ratio:18/25)').addEventListener?.('change',()=>{if(window.__WSS_TITLE_ACTIVE)shift(place)});
 window.addEventListener("climate140",()=>shift(place));
 window.addEventListener('wss-hall-ready',()=>shift(place));
 window.addEventListener('pagehide',halt);window.addEventListener('pageshow',resume);
 D.addEventListener('visibilitychange',resume);window.addEventListener('w66prefs',()=>{if(silent())ctx.clearRect(0,0,w,v);resume()});
 matchMedia('(prefers-reduced-motion: reduce)').addEventListener?.('change',()=>{if(silent()){halt();ctx.clearRect(0,0,w,v)}else resume()});
 if(!ro)window.addEventListener('resize',fit);
 const flip=matchMedia('(aspect-ratio < 6/5)');flip.addEventListener?.('change',()=>shift(place));
 listen(root,()=>{if(silent())ctx.clearRect(0,0,w,v);resume()},{attributes:true,attributeFilter:['data-motion136']});
 listen(D.body,resume,attr)
}
setup.push(weather);

/* Active landscape only. The spine is a chain of constant length joints.
   Project its heading and depth before painting each overlapping section.
   Local file origins need no pixel readback and no cross-origin WebGL textures. */
function openWaters140(){
 const bay=one('.aero-map');if(!bay)return;
 const carp=new Image(),boat=new Image();
 let t0=-1;const tau=2*Math.PI,cos=Math.cos,sin=Math.sin;
 const canvas=h('canvas','cloudlife140'),g=canvas.getContext('2d',{alpha:true});
 if(!g)return;
 canvas.setAttribute('aria-hidden','true');bay.prepend(canvas);
 const moor=h('div','harbor-dock140'),hull=h('span','moored140'),water=h('span','mooring140');moor.append(water,hull);bay.prepend(moor);
 const city=new Image();let installed=false;
 const install=()=>{
   if(![boat,city,carp].every(x=>x.complete&&x.naturalWidth))return;
   installed=true;bay.dataset.wild='';
   fit();swim(0)
 };
 let w=0,v=0;function fit(){
   const W=bay.clientWidth,H=bay.clientHeight;if(!(W&&H))return;
   const d=Math.min(devicePixelRatio,modest()?1.32:1.7,2420/W,1510/H);
   w=canvas.width=Math.floor(d*W);v=Math.floor(d*H);canvas.height=Math.ceil(v*.28);
   if(installed)swim(t0<0?0:performance.now()/1000-t0)
 }
 function fish(t,x,y,length,phase,alpha=1){
   const q=t*1.94+phase,scale=length*w,span=carp.naturalWidth,hi=carp.naturalHeight;
   let u=0,sx=0,sy=0,sz=0;
   g.save();g.translate(x*w-length*w*.5,y*v);g.rotate(.035*sin(q*.49)-.055*sin(phase+t*.32));
   g.globalAlpha=alpha;
   const N=length>.14?24:10;
   for(let i=0;i<N;i++){
     const a=i?u:0,b=u=i===0?.275:.275+.725*i/(N-1);
     const joint=(a+b)*.5,p=joint*joint;
     const yaw=.09*cos(q-3*joint)+p*.65*sin(q-5.36*joint);
     const pitch=.032*sin(q*.81-2*joint)+p*.29*cos(q-6*joint);
     const d=(b-a),nx=sx+cos(yaw)*cos(pitch)*d,ny=sy+sin(pitch)*d,nz=sz+sin(yaw)*cos(pitch)*d;
     const z=1/(1+.64*sz),k=1/(1+.64*nz);
     const ax=(sx-.45)*z+.45,ay=sy*z,bx=(nx-.45)*k+.45,by=ny*k;
     const spine=.533+.062*sin((joint-.42)*8);
     const height=scale*hi/span*(z+k)*.5;
     const width=Math.max(.1,(bx-ax)*scale);
     g.save();g.translate(ax*scale,(ay-(.54-spine)*.66666)*scale);
     g.transform(1,(by-ay)*scale/width,0,1,0,0);
     g.drawImage(carp,a*span,0,d*span,hi,-.28,-height*spine,width+.69,height);
     g.restore();
     sx=nx;sy=ny;sz=nz
   }
   g.restore()
 }
 function swim(t){
   if(!w||!installed)return;
   g.clearRect(0,0,canvas.width,canvas.height);
   const head=1.25-((t*.0105+.69)%1.5);
   for(const x of [head,head-.75,head+.75]){
     if(x<-.52||x>1.2)continue;
     const f=x-head;
     const phase=f?3.2:0;
     const h=.089+.011*sin(t*.5+phase);
     fish(t,x+.17,h-.037,.062,phase+1,.8);
     fish(t,x+.247,h+.026,.042,phase+1.9,.62);
     fish(t,x,h,f?.16:.232,phase,.975);
   }
 }
 function prep(){
   city.onload=carp.onload=boat.onload=install;
   city.src=artUrl('aerodrome');carp.src=artUrl('carp');boat.src=artUrl('junks')
 }
 if(window.ResizeObserver)new ResizeObserver(fit).observe(bay);else window.addEventListener('resize',fit);
 if(window.requestIdleCallback)requestIdleCallback(prep,{timeout:800});else setTimeout(prep,210);
 climate.play.river=t=>{
   if(t0<0)t0=t;
   swim(t-t0);
 };
}
setup.push(openWaters140);
/* Wading birds with a separate shoulder and wrist. The near and far wing
   are projected together about the flight axis, legs remain behind the tail. */
function skyFlock140(ctx,w,v,t,cheap){
 const cos=Math.cos,sin=Math.sin;
 const T=t*.033,r=T%1;
 const draw=(x,y,d,k)=>{
  ctx.save();ctx.translate(x*w,y*v);ctx.scale(d*w,d*w);ctx.rotate(.055*sin(2*t+k));
  ctx.globalAlpha=.93;ctx.lineJoin='round';ctx.lineCap='round';
  const beat=t*4.5+k,fold=sin(beat),wrist=sin(beat-.91);
  function wing(s){
   const dx=s*.19,dy=s*.24,elbow=.12+dx,up=-.41*fold+dy;
   const tip=elbow+.12+dx*.81,flap=up-.33*wrist+dy*.64;
   ctx.beginPath();ctx.moveTo(-.11,.02);
   ctx.quadraticCurveTo(elbow-.18,up*.94,elbow-.065,up);
   ctx.lineTo(tip,flap);ctx.lineTo(tip+.16,flap+.07);
   ctx.quadraticCurveTo(elbow+.17,up+.19,.17,.055);ctx.closePath();
   ctx.fillStyle=s>0?'#edf9ff':'#d7e4f4';ctx.fill();
   ctx.strokeStyle='#395169';ctx.lineWidth=.021;
   for(let i=0;i<5;i++){ctx.beginPath();ctx.moveTo(tip-.014+i*.031,flap+.04+i*.015);ctx.lineTo((tip+elbow)*.5+.03*i,(up+flap)*.5+.055*i*.53);ctx.stroke()}
  }
  wing(-1);
  ctx.lineWidth=.027;ctx.strokeStyle='#303f51';
  for(let i=-1;i<=1;i+=2){ctx.beginPath();ctx.moveTo(.08,0);ctx.lineTo(.61,.084+i*.021);ctx.stroke()}
  ctx.fillStyle='#fcfcf6';ctx.beginPath();ctx.ellipse(0,0,.222,.075,.09,0,6.29);ctx.fill();
  ctx.strokeStyle='#fffdf4';ctx.lineWidth=.069;ctx.beginPath();ctx.moveTo(-.171,0);ctx.bezierCurveTo(-.34,.035,-.39,-.163,-.5,-.108);ctx.stroke();
  ctx.strokeStyle='#834831';ctx.lineWidth=.025;ctx.beginPath();ctx.moveTo(-.5,-.113);ctx.lineTo(-.65,-.095);ctx.stroke();
  ctx.fillStyle='#db5131';ctx.beginPath();ctx.arc(-.489,-.141,.027,0,6.3);ctx.fill();
  wing(1);ctx.restore()
 };
 for(let i=0;i<(cheap?3:5);i++){
   const j=i%2?1:-1,a=Math.ceil(i/2);
   const x=1.12-r*1.46+.073*a;
   const y=.23+r*.071+.061*sin(t*.26)+a*j*.032+.009*cos(i+t*.9);
   if(x>-.1&&x<1.1)draw(x,y,.026-i*.0018,i*2.3)
 }
 const l=(t*.056+.2)%1,x=1.19-l*1.44;
 if(x>-.08&&x<1.11){
  draw(x,.86-.12*l+.061*cos(t*.59),.048,3);
  if(!cheap)draw(x+.068,.911-.11*l+.059*cos(t*.59+.52),.033,2)
 }
}
/* A school turns through the light shaft: body turn, tail flick, change in depth. */
function deepCurrent140(ctx,w,v,t,cheap){
 const {cos,sin,PI}=Math;
 ctx.save();ctx.globalCompositeOperation='lighter';
 for(let j=0;j<4;j++){
   const x=w*(.33+.084*j+.083*cos(t*.21+.37*j)),ex=w*(.07*sin(t*.25+j*.45)+.05*j-.162);
   const sheen=ctx.createLinearGradient(x,0,x+ex,v*.8);
   sheen.addColorStop(0,'#88feff');sheen.addColorStop(1,'#0f9eb300');ctx.globalAlpha=.058+.04*cos(t*.74+j*.66);
   ctx.fillStyle=sheen;ctx.beginPath();ctx.moveTo(x,0);ctx.lineTo(x+.026*w,0);ctx.lineTo(x+ex+.116*w,v*.8);ctx.lineTo(x+ex-.066*w,v*.7);ctx.closePath();ctx.fill()
 }
 for(let i=0;i<(cheap?15:26);i++){
    const a=t*.13+i*.032,phase=i*22.758,s=(1+.52*cos(a*2+phase))*.007*Math.min(w,v);
    const X=w*(.51+.574*cos(a)+.095*cos(phase*3)),Y=v*(.41+.106*sin(a*2+2)+.045*sin(phase)+.015*cos(phase+t*1.73));
    const theta=Math.atan2(.21*cos(a*2+2)*v,-.574*sin(a)*w);
    ctx.save();ctx.globalAlpha=.45+.23*cos(phase+t*1.13);
    ctx.translate(X,Y);ctx.rotate(theta);ctx.scale(s,s);
    ctx.fillStyle=i%5?'#74eaff':'#fdd280';
    ctx.beginPath();ctx.ellipse(0,0,1,.31,0,0,PI*2);ctx.fill();
    const tail=.27*sin(phase+t*7);
    ctx.beginPath();ctx.moveTo(-.7,0);ctx.lineTo(-1.52,tail-.4);ctx.lineTo(-1.47,tail+.42);ctx.fill();ctx.restore()
 }
 ctx.restore()
}

/* Inside the cloud arena, banners are the mode control and the drum is the
   commit point. No order is charged by hovering, scrolling or changing scenes. */
function arena(){
 const {gesture,center,rotor,distance,shortest}=Passage140;
 const hall=h('section','arena140','<div class="field140"><div class="place-skin" data-trip-art></div><div class="stadium-shade"></div></div>');
 const field=one('.field140',hall);
 const source=$('mode-selector'),buttons=all('[data-mode]',source),count=$('draft-count-input'),randomBox=$('prematch-draft-modal'),raw=$('prematch-draft-grid');
 const title=e=>(one('div',e)?.textContent||'').replace(/^[^一-龥0-9a-zA-Z]+/u,'').trim().replace('挑战Boss','挑战魔神');
 const banner=button('standard140','<b></b><small>点此演兵</small>');
 const gate=button('arch140','<span>回云港</span>',()=>route('play'));
 const star=button('horizon140 astra','观星台',()=>route('online',star));
 const tower=button('horizon140 heaven','招募塔',()=>route('gacha',tower));
 const drum=button('drum140','<u></u><em></em><b></b><span></span><i></i>');
 const counter=h('div','sun140','<div class="sun-plane"><div class="solar-ring">'+carillon()+'</div></div>');
 const centerGlass=button('sun-glass','<span>免费候选</span><b></b><small>拨动日晷调人数</small>');
 const minus=button('sun-minus','−',()=>amount(-1)),plus=button('sun-plus','＋',()=>amount(1));
 minus.setAttribute('aria-label','减少候选');plus.setAttribute('aria-label','增加候选');
 centerGlass.setAttribute('aria-label','候选人数，点击键入');
 const typing=h('input','sun-type');typing.type='number';typing.inputMode='numeric';typing.min=1;typing.hidden=true;typing.setAttribute('aria-label','候选人数');
 counter.append(centerGlass,minus,plus,typing);counter.dataset.vanish='';
 const rule=button('marshal140','<b></b><small>身份设置</small>',()=>route('formation',rule));
 const bid=h('label','stake140','<b>倍率</b>'),rate=$('rate85'),rateUI=rate.cloneNode(true);rateUI.id='betControl140';bid.append(rateUI);
 rateUI.onchange=()=>{rate.value=rateUI.value;rate.dispatchEvent(new Event('change',{bubbles:true}));renderMode()};
 const brief=h('div','stadium-note');brief.setAttribute('role','status');
 const startInfo=h('div','stadium-report','<strong></strong><span></span>');
 const rail=h('div','armoury140');
 const reserve=h('div','bench140');reserve.hidden=true;
 const crown=h('div','parade140'),pool=h('div','rank140'),people=h('div','officers140');
 const base=h('div','captain140','<b></b><span></span>');
 const cancel=button('stow140','收回候选',closeDraft);
 pool.append(people,base);reserve.append(crown,pool,cancel);
 field.append(gate,star,tower,banner,drum,counter,rule,bid,brief,reserve);
 hall.append(rail,startInfo);
 let idx=0,round=[],unsub=[],open=false,originMode='',charge='',stopAnimation=0,prevPick=0;
 const objects=[
  ['owned','武将馆','owned',()=>route('owned')],['cards','牌堆','deck',()=>click('draft81')],['rules','学堂','lesson',()=>one('#wss-battle-drawer [data-school119]')?.click()],
  ['compass','教学局','tutor',()=>click('btn-start-tutorial')],['gacha','指定武将','paid',()=>Orders86.picker()],['finance','补给','items',()=>click('orderShop86')]
 ];
 for(const [symbol,tag,k,run] of objects){
   const el=button('arena-token '+k,icon(symbol)+'<b>'+tag+'</b><small></small>',run);el.dataset.service=k;rail.append(el)
 }
 const redraw=button('arena-token swap',icon('switch')+'<b>换一批</b><small></small>',()=>{
  if(!$('btn-prematch-reroll').disabled&&confirm('消耗 1 张换将卡更换候选，身份保持不变。确定换将？'))click('btn-prematch-reroll')
 });
 const blind=button('arena-token blind',icon('compass')+'<b>盲选出战</b>',()=>click('btn-prematch-blind'));
 const sub=button('arena-token swap',icon('owned')+'<b>换副将</b><small>换将卡 ×1</small>',()=>{
  if(confirm('消耗 1 张换将卡更换副将。确定继续？'))click('btn-reroll-subhero')
 });
 rail.append(redraw,sub,blind);
 function expose(){route('formation',banner)}
 buttons.forEach(btn=>btn.addEventListener('click',()=>{if(place==='arena')queueMicrotask(renderMode)}));
 gesture(banner,{
  move:p=>{banner.style.translate='0 '+clamp(p.dy,-16,36)+'px'},
  end:(p,ok)=>{banner.style.translate='';if(ok&&Math.hypot(p.dx,p.dy)>16)expose()},
  tap:expose
 });
 const max=()=>Math.min(Number(count.max)||50,HeroPrison.pool().length||1,50);
 const mark=one('.solar-ring',counter);
 function showCount(n){set(one('b',centerGlass),n+' 选 1');mark.style.transform='rotate('+n*15+'deg)'}
 function commit(n){
   count.value=clamp(n,1,max());count.dispatchEvent(new Event('change',{bubbles:true}));
   renderMode()
 }
 function amount(n){commit(+count.value+n)}
 const sun=rotor(counter,{count:max,value:()=>Number(count.value)-1,range:[.05,.57],perTurn:24,wrap:false,
   allow:e=>!e.target.closest('button,input'),preview:i=>showCount(i+1),commit:i=>commit(i+1),restore:()=>showCount(count.value)});
 centerGlass.onclick=()=>{typing.hidden=false;typing.max=max();typing.value=count.value;typing.focus();typing.select()};
 typing.onblur=()=>{const n=Math.floor(typing.valueAsNumber);typing.hidden=true;if(n>0)commit(n)};
 typing.onkeydown=e=>{if(e.key==='Escape'){typing.value=count.value;typing.blur()}if(e.key==='Enter')typing.blur()};
 function ripple(){
  animate(one('u',drum),[{scale:.15,opacity:0},{scale:.67,opacity:1,offset:.28},{scale:1.64,opacity:0}],480);
  animate(drum,[{scale:1},{scale:.96,offset:.24},{scale:1}],230);
  animate(one('.place-skin',hall),[{translate:'0 0'},{translate:'0 2px',offset:.32},{translate:'0 0'}],195)
 }
 function strike(){
   if(drum.disabled||place!=='arena')return;
   ripple();
   if(open){
    if(originMode!==lobbyMode||randomBox.classList.contains('hidden')){closeDraft();return}
    const pick=round[idx];if(!pick?.isConnected||!raw.contains(pick))return;
    pick.click()
   }else{
    click('btn-start-match');
    if(!randomBox.classList.contains('hidden'))syncDraft()
   }
 }
 drum.onclick=strike;
 function renderMode(){
  if(place!=='arena')return;
  const btn=buttons.find(x=>x.dataset.mode===lobbyMode)||buttons[0],identity=Court70.identity(lobbyMode);
  if(open&&originMode!==lobbyMode)closeDraft();
  set(one('b',banner),title(btn));banner.title='换玩法 · '+title(btn);
  showCount(count.value);plus.disabled=+count.value>=max();minus.disabled=+count.value<=1;
  rule.hidden=!identity||open;
  if(identity)set(one('b',rule),one('.c70-launch')?.textContent||'身份设置');
  bid.hidden=lobbyMode!=='doudizhu'||open;rateUI.value=rate.value;
  set(one('strong',startInfo),open?'把选中的将牌送到鼓面':'拉旗变阵 · 击鼓召将');
  set(one('span',startInfo),open?'也可轻点将牌，再击鼓出战':one('p',btn)?.textContent||'');
  set(one('em',drum),open?'击鼓':'免费');
  set(one('b',drum),open?'出战':'召将');
  set(one('span',drum),open?'当前主将':count.value+' 选 1');
  drum.setAttribute('aria-label',open?'击鼓，使用所选候选免费出战':'击鼓，免费抽取 '+count.value+' 位候选');
  sub.hidden=lobbyMode!=='guozhan';blind.hidden=redraw.hidden=!open;
  for(const k of ['tutor','lesson','items'])one('.'+k,rail).hidden=open;
  counter.hidden=open;reserve.hidden=!open;hall.toggleAttribute('data-choosing',open);
  const bank=i=>window.Seals86?.qty?.(i)??one('[data-qty86='+(i?'swap':'pick')+']')?.textContent??'0';
  set(one('.paid small',rail),'点将卡 ×1 · 余 '+bank(0));set(one('small',redraw),'换将卡 ×1 · 余 '+bank(1));redraw.disabled=$('btn-prematch-reroll').disabled;
  set(brief,lobbyMode==='guozhan'?$('guozhan-sub-text').textContent:'');
  if(open&&round.length){
    const id=+round[idx].dataset.pmHid,hero=ALL_HEROES.find(x=>x.id===id);
    set(one('span',drum),hero?.n||'');
    set(one('b',base),(idx+1)+' / '+round.length+'　'+(hero?.n||''));
    set(one('span',base),(hero?.s||[]).map(a=>a.n).join(' · '));
    if(lobbyMode==='guozhan'&&hero)set(brief,'主将 '+hero.n+'　副将 '+(Orders86.sub(hero)?.n||'待定'))
  }
 }
 function tidy(){unsub.splice(0).forEach(g=>g.destroy());people.replaceChildren()}
 function closeDraft(){
   if(!open)return;
   open=false;prevPick=idx;tidy();round=[];click('btn-prematch-close');renderMode()
 }
 function select(i,scroll=true){
   if(!open||!round.length)return;
   idx=clamp(i,0,round.length-1);
   for(const [j,e] of [...people.children].entries()){
     e.setAttribute('aria-pressed',String(idx===j));
     e.style.setProperty('--offset',clamp(j-idx,-3,3));
   }
   if(scroll){
     const el=people.children[idx];people.scrollTo({left:el.offsetLeft-(people.clientWidth-el.offsetWidth)/2,behavior:silent()?'instant':'smooth'})
   }
   renderMode()
 }
 function syncDraft(){
   if(place!=='arena'||randomBox.classList.contains('hidden'))return;
   const candidates=all('[data-pm-hid]',raw);if(!candidates.length)return;
   if(open&&round[0]===candidates[0])return;
   tidy();open=true;originMode=lobbyMode;round=candidates;
   const role=$('prematch-draft-title').textContent.replace(/^🎲\s*/u,'').replace('战前点将台 · ','');
   set(crown,role);crown.title=$('prematch-pool-info').textContent;
   reserve.hidden=false;counter.hidden=true;
   candidates.forEach((row,i)=>{
     const hero=ALL_HEROES.find(x=>x.id===+row.dataset.pmHid);
     const p=button('officer140','<img alt="" draggable="false"><span></span><small></small>');
     p.dataset.id=row.dataset.pmHid;set(one('span',p),hero?.n||'候选');set(one('small',p),(hero?.hp||'?')+' 血');
     p.title=row.innerText||hero?.n||'候选';
     const img=one('img',p);img.loading='lazy';img.decoding='async';img.src=one('img',row)?.src||getHeroPortrait(hero);
     people.append(p);
     unsub.push(gesture(p,{
       begin:v=>{v.left=people.scrollLeft;v.a=center(drum);v.d=drum.getBoundingClientRect().width*.6},
       move:v=>{
         if(!v.ghost&&Math.abs(v.dx)>Math.abs(v.dy)*2.5&&v.dx<0){people.scrollLeft=v.left-v.dx;return}
         if(!v.ghost){
          const r=p.getBoundingClientRect();v.ghost=p.cloneNode(true);v.ghost.className='officer140 catch140';v.ghost.setAttribute('aria-hidden','true');v.ghost.tabIndex=-1;
          v.ghost.style.cssText='position:fixed;z-index:85;width:'+r.width+'px;height:'+r.height+'px;pointer-events:none;left:'+r.left+'px;top:'+r.top+'px';
          hall.append(v.ghost)
         }
         v.ghost.style.translate=v.dx+'px '+v.dy+'px';
         v.valid=distance(v.at,v.a)<v.d;
         drum.toggleAttribute('data-drop',v.valid)
       },
       end(v,ok){
         v.ghost?.remove();drum.removeAttribute('data-drop');
         if(ok&&v.valid&&row.isConnected){select(i,false);strike()}
       },
       tap:()=>select(i)
     }));
     p.onkeydown=e=>{if(/^Arrow(Left|Right)$/.test(e.key)){e.preventDefault();select(idx+(e.key==='ArrowLeft'?-1:1));people.children[idx].focus({preventScroll:true})}};
     if(i<7)animate(p,[{opacity:0,translate:'0 58%',rotate:'x 70deg'},{opacity:1,translate:'0 0',rotate:'x 0deg'}],420,{delay:i*45,fill:'backwards'})
   });
   select(Math.min(prevPick,round.length-1),false)
 }
 const arrow=(d)=>button('parade-step '+(d<0?'before':'after'),icon('arrow'),()=>select((idx+d+round.length)%round.length));
 const prev=arrow(-1),next=arrow(1);prev.setAttribute('aria-label','上一位候选');next.setAttribute('aria-label','下一位候选');pool.append(prev,next);
 people.addEventListener('wheel',e=>{if(Math.abs(e.deltaY)>Math.abs(e.deltaX)){people.scrollLeft+=e.deltaY;e.preventDefault()}},{passive:false});
 listen(raw,syncDraft,{childList:true});listen(randomBox,()=>{if(place==='arena'&&!randomBox.classList.contains('hidden'))syncDraft();else if(open&&randomBox.classList.contains('hidden')){open=false;tidy();round=[];renderMode()}},attr);
 listen(one('.c70-launch'),renderMode);
 listen($('guozhan-sub-text'),renderMode);
 $('orders86')?.addEventListener('close',renderMode);
 retreat140.arena=()=>{
   if(!typing.hidden){typing.value=count.value;typing.blur();typing.hidden=true;centerGlass.focus({preventScroll:true});return true}
   if(open){closeDraft();drum.focus({preventScroll:true});return true}
   return false
 };
 registerPlace('arena','凌霄擂台',hall,()=>{
  if(!randomBox.classList.contains('hidden'))syncDraft();
  renderMode();if(!open&&prevPick>=0&&charge===lobbyMode){charge='';click('btn-start-match')}
 },dest=>{
   if(open&&dest!=='battle')charge=lobbyMode;else charge='';
   if(open)closeDraft();typing.hidden=true
 })
}
setup.push(arena);


/* Build a match by assembling its combatants. The tiger changes ranks, the
   dragon changes allegiances. Previewing never calls the game's random draw. */
function formation140(){
 const hall=h('section','formation140','<div class="place-skin" data-trip-art></div><div class="balcony140"></div>');
 const {gesture,slide,center,brigade}=Passage140;
 const selector=$('mode-selector'),source=all('[data-mode]',selector);
 const stages={
  '1v1':['1v1 单挑','一对一，击倒对手获胜',['你','对手'],['sky','red']],
  endless:['血战到底','一人守擂，连胜迎战下一位强敌',['挑战者','守关强敌'],['sky','storm']],
  '3p':['三人乱斗','三方各自为战，留到最后获胜',['你','豪杰','豪杰'],['sky','red','lake']],
  doudizhu:['斗地主','一名地主迎战两名农民，可调倍率',['地主','农民','农民'],['king','cloud','sky']],
  tome:['天书乱斗','双人执卷，对抗两名守卷者，连闯三关',['执卷者','执卷者','守卷者','守卷者'],['lake','sky','red','dawn']],
  nian:['年兽讨伐','三人合力斩兽或完成封印，年兽 32 血、4 甲',['守岁人','守岁人','守岁人','年兽'],['lake','sky','cloud','wild']],
  boss:['挑战魔神','三人并肩作战，击败 22 血、4 甲的魔神',['联军','联军','联军','魔神'],['sky','lake','cloud','night']],
  guozhan:['国战双将','四方各出两将，同阵营的主副将多一层护甲',['主将','主将','主将','主将'],['sky','lake','storm','red']],
  '5p':['五人身份',''], '8p':['八人身份','']
 };
 const rings=[['1v1','endless'],['3p','doudizhu'],['tome','nian','boss','guozhan'],['5p'],['8p']];
 const every=rings.flat(),names=['两人','三人','四人','五人','八人'],laws=['balance','open','flag','classic'];
 const playerColors={'主公':'king','忠臣':'sky','反贼':'red','内奸':'storm','青岚':'sky','赤霄':'red'};
 const runes=button('tiger140','<i></i><b>调兵</b><span></span>');
 const orb=button('dragon140','<i></i><b>变阵</b><span></span>');
 const tableau=h('div','rehearsal140'),canvas=h('canvas','ranked140'),landing=h('div','maniples140');
 const display=h('div','claim140','<b></b><strong></strong><span></span>');
 display.setAttribute('role','status');display.setAttribute('aria-live','polite');
 const instruction=h('div','trumpet140','<b></b><span></span>');
 const press=button('engrave140','<i></i><em>定阵</em>');press.setAttribute('aria-label','按下印玺，采用预演阵型');
 const detail=h('div','tactics140','<b></b><span></span>');
 const payoff=h('div','spoils140','<b>本局</b><span></span>');
 const raise=h('div','force140');raise.dataset.vanish='';
 tableau.append(canvas,landing);hall.append(tableau,raise,display,detail,payoff,instruction,runes,orb,press);
 const ready=()=>place==='formation'&&!hall.hidden;
 const army=brigade(canvas,tableau,{quiet:silent,light:modest,ready,url:artUrl});
 let mode,law,role,players=[],locks=[],picked=-1,turn=0,preview=null,guiding=false,flyout=null;
 const court=()=>Court70.identity(mode);
 const family=()=>rings.findIndex(a=>a.includes(mode));
 const nextId=(a,current,d=1)=>a[(a.indexOf(current)+d+a.length)%a.length];
 const order=()=>court()?Court70.roster(mode,law):stages[mode][2];
 const data=()=>source.find(el=>el.dataset.mode===mode);
 const labels={挑战者:'初始体力 +1，迎击守关强敌',守关强敌:'击败此将后可以继续挑战',你:'操控自己的武将',对手:'击倒这名对手即获胜',豪杰:'与其他所有人敌对',地主:'体力上限与体力各 +1，以一敌二',农民:'两人同心，击倒地主',联军:'三名武将组成同盟',守岁人:'保护灯火，合力斩兽或封印',年兽:'32 点体力，开场有 4 点护甲',魔神:'22 点体力，开场有 4 点护甲',执卷者:'两名执卷者携手改写天律',守卷者:'两名守卷者共同守关',主将:'同一阵营的主将和副将获得额外护甲',副将:'与主将合计体力上限的一半，向上取整'};
 function layout(){
   const count=order().length;
   if(mode==='guozhan')return [
    [.303,.428,.189],[.384,.418,.15],[.623,.418,.191],[.712,.445,.154],
    [.596,.693,.188],[.668,.697,.162],[.329,.695,.198],[.413,.689,.167]
   ];
   if(['nian','boss'].includes(mode))return [[.235,.62,.214],[.385,.447,.206],[.394,.696,.202],[.627,.623,.334]];
   if(mode==='tome')return [[.312,.624,.273],[.408,.461,.198],[.595,.466,.198],[.692,.624,.273]];
   if(count===2)return [[.358,.639,.389],[.642,.639,.389]];
   if(count===3)return [[.504,.6,.323],[.315,.515,.251],[.69,.515,.251]];
   if(count===5)return [[.499,.458,.262],[.283,.525,.247],[.702,.525,.251],[.61,.697,.265],[.387,.697,.265]];
   return [[.5,.403,.203],[.374,.424,.188],[.631,.424,.189],[.735,.568,.196],[.629,.717,.216],[.376,.717,.216],[.264,.565,.196],[.5,.628,.167]]
 }
 function stateLine(){
   const team=court(),i=family(),setNext=rings[(i+1)%rings.length];
   set(one('b',display),team?Court70.name(law):names[i]+'上场');
   set(one('strong',display),stages[mode][0]);
   set(one('span',display),team?Court70.books[law][1]+' · '+Court70.rosterInfo(mode,law).replace(/^(五人|八人)(局)?[ ·：]*/u,''):stages[mode][1]);
   set(one('span',runes),names[(i+1)%5]+'上场');
   set(one('span',orb),team?Court70.name(nextId(laws,law)):stages[nextId(rings[i],mode)][0]);
   runes.setAttribute('aria-label','调兵到'+names[(i+1)%5]+'，向上或向下拨动金球逐档调整人数');
   orb.setAttribute('aria-label','变阵为'+one('span',orb).textContent);
   const note=team?(role?'偏好 · '+role:'随机身份'):'战局预演';
   set(one('b',detail),note);set(one('span',detail),team?'点棋子选身份，再点恢复随机':'点棋子了解职责');
   if(picked>=0&&players[picked]){
     const who=players[picked].name;
     const brief=team?Court70.briefing(law,who,mode):labels[who];
     if(brief)set(one('span',detail),brief.split('。')[0])
   }
   set(one('b',payoff),mode==='doudizhu'?'基础奖惩':mode==='tome'||mode==='nian'?'闯关':'战果');
   set(one('span',payoff),one('p',data())?.textContent?.trim()||'');
   set(one('b',instruction),'左右拨动擂台，预演十种玩法');
   set(one('span',instruction),team?'点龙珠切换规则 · 点印玺定阵':'点虎球调人数 · 点龙珠换玩法');
   press.setAttribute('aria-label','定阵，选择'+stages[mode][0]+(team?' · '+Court70.name(law)+' · '+(role||'随机身份'):''))
 }
 function take(i){
    if(!ready()||!players[i])return;
    const rider=players[i],name=rider.name;
    picked=i;
    if(court()){
     if(role===name){role='';picked=-1}else role=name;
    }
    players.forEach((a,j)=>{
       a.active=j===picked;
       a.el.setAttribute('aria-pressed',String(a.active));set(one('span',a.el),a.active&&court()?'我 · '+a.name:a.name)
    });
    army.pulse(i);stateLine()
 }
 function register(e,special){
   const steer=(v,end)=>{
    const d=Math.max(38,Math.min(innerHeight*.146,innerWidth*.105));
    const vertical=Math.abs(v.dy)>Math.abs(v.dx);
    const a=clamp((vertical?v.dy:v.dx)/d,-2,2);
    if(!end){
       army.tilt(clamp(a,-1,1)*.37);
       const next=vertical?rings[(family()+(a>0?4:1))%5][0]:nextId(every,mode,a>0?-1:1);
       set(one('b',instruction),Math.abs(a)>.62?'松开 · '+stages[next][0]:'继续拨动，或退回原位');
       return
    }
    army.tilt(0);
    if(Math.abs(a)<.62)return stateLine();
    if(vertical)grow(a<0?1:-1);else roll(a>0?-1:1)
   };
   return gesture(e,{allow:event=>!special||!event.target.closest('button'),
    move:p=>steer(p,false),end(p,ok){if(ok)steer(p,true);else{army.tilt(0);if(ready()&&mode)stateLine()}}})
 }
 register(tableau,true);
 function populate(){
   if(!ready())return;
   const raw=order(),rows=layout();
   const names=mode==='guozhan'?raw.flatMap(()=>['主将','副将']):raw;
   if(!court()||!raw.includes(role))role='';
   picked=role?names.indexOf(role):-1;
   const counts={};
   players=rows.map(([x,y,scale],i)=>{
     const name=names[i],n=counts[name]||0;counts[name]=n+1;
     const blue=['sky','cloud','lake','storm'],crimson=['red','dawn','hammer','falcon'];
     const color=court()?(name==='反贼'||name==='赤霄'?crimson[n]:name==='忠臣'||name==='青岚'?blue[n]:playerColors[name]):mode==='guozhan'?['sky','cloud','lake','dawn','storm','hammer','red','falcon'][i]:stages[mode][3][i];
     const el=button('figurine140','<span></span>',()=>take(i));
     const right=x>.51;el.toggleAttribute('data-reverse',right);
     el.dataset.style=color;
     el.setAttribute('aria-pressed',String(i===picked));el.setAttribute('aria-label',court()?'偏好身份 · '+name:name+' · '+(labels[name]||''));
     const tandem=mode==='guozhan'&&i%2===1;
     set(one('span',el),tandem?'副':i===picked?'我 · '+name:name);
     el.onpointerenter=el.onfocus=()=>army.hint(i);
     el.onpointerleave=el.onblur=()=>army.hint(-1);
     return {el,x,y,scale,name,color,active:i===picked}
   });
   const old=locks;locks=[];
   landing.replaceChildren(...players.map(a=>a.el));
   for(const e of players)locks.push(register(e.el,false));
   for(const one of old)one.destroy();
   stateLine();army.draw(players);
   animate(display,[{opacity:.27,translate:'0 11px'},{opacity:1,translate:'0 0'}],305);
   const a=one('.force140',hall);
   animate(a,[{opacity:0,scale:.21},{opacity:1,offset:.36},{opacity:0,scale:2.28}],595)
 }
 function grow(d){const k=(family()+d+5)%5;mode=rings[k][0];populate()}
 function roll(d){mode=nextId(every,mode,d);populate()}
 function transform(d){if(court())law=nextId(laws,law,d);else mode=nextId(rings[family()],mode,d);populate()}
 function throwPearl(e,fn){
   const glow=one('i',e);
   const send=dir=>{
     const a=center(glow),b=center(raise);
     animate(glow,[{translate:'0 0',opacity:1},{translate:(b[0]-a[0])*.36+'px '+((b[1]-a[1])*.43-56)+'px',opacity:1,offset:.39},{translate:(b[0]-a[0])+'px '+(b[1]-a[1])+'px',opacity:.2,scale:.37}],375);
     fn(dir)
   };
   gesture(e,{
    move(p){glow.style.translate=p.dx+'px '+p.dy+'px';glow.style.opacity='1'},
    end(p,ok){glow.style.translate='';glow.style.opacity='';if(ok&&Math.hypot(p.dx,p.dy)>25){
       const inside=p.at[0]>innerWidth*.18&&p.at[0]<innerWidth*.82;
       send(inside?1:p.dy>0?-1:1)
    }},tap:()=>send(1)})
 }
 throwPearl(runes,grow);throwPearl(orb,transform);
 press.onclick=()=>{
  if(!ready()||press.disabled)return;press.disabled=true;
  const target=mode,id=law,choice=role;
  const use=()=>{press.disabled=false;if(!ready()||target!==mode)return;
   if(court())Court70.select140(target,id,choice);
   else if(lobbyMode!==target)data()?.click();
   travelBack()
  };
  if(!silent()){
   animate(one('i',press),[{translate:'0 -10%'},{translate:'0 17%',scale:.912,offset:.64},{translate:'0 0'}],229);
   turn=setTimeout(use,185)
  }else use()
 };
 D.addEventListener('keydown',e=>{
   if(!ready()||D.querySelector('dialog[open],.orbital140:not([hidden])')||e.ctrlKey||e.altKey)return;
   const map={ArrowLeft:()=>roll(-1),ArrowRight:()=>roll(1),ArrowUp:()=>grow(1),ArrowDown:()=>grow(-1)};
   if(map[e.key]){map[e.key]();e.preventDefault();e.stopImmediatePropagation()}
 },true);
 registerPlace('formation','演兵场',hall,()=>{
   const orig=Court70.pref();
   law=orig.id;role=orig.role;mode=stages[lobbyMode]?lobbyMode:'5p';populate()
 },()=>{clearTimeout(turn);press.disabled=false;army.suspend()})
}
setup.push(formation140);


function handover140(){
 const el=$('hotseat-curtain'),ready=$('btn-hotseat-ready');
 if(!el||!ready)return;
 const body=el.firstElementChild,mark=one('#hotseat-curtain-title',el);
 const caption=$('hotseat-curtain-desc'),fold=h('div','escort140','<i></i><span></span>');
 const tag=one('span',fold);
 ready.innerHTML='<i></i><em>接令</em>';ready.setAttribute('aria-label','接令，显示自己的手牌');
 body.insertBefore(fold,mark);
 body.dataset.inkOff='';body.dataset.noArt='';
 const refresh=()=>{
    if(el.classList.contains('hidden'))return;
    const me=G?.players?.[G.turnIdx],seat=me?.idx||0;
    el.dataset.host=String(seat);
    set(tag,seat?'朱雀':'苍龙');
    set(caption,'交给玩家 '+(seat+1)+'，接令后显示自己的手牌');
    requestAnimationFrame(()=>{if(!el.classList.contains('hidden')){ready.focus({preventScroll:true});animate(fold,[{opacity:.3,scale:.7,rotate:'-45deg'},{opacity:1,scale:1,rotate:'0deg'}],490)}})
 };
 listen(el,refresh,attr);refresh();
 Passage140.slide(ready,{enabled:()=>!el.classList.contains('hidden'),
   destination:()=>Passage140.center(fold),
   preview:(t,ok,[x,y])=>{ready.style.translate=t*x+'px '+t*y+'px';fold.toggleAttribute('data-held',ok)},
   restore:()=>{ready.style.translate='';fold.removeAttribute('data-held')},commit:()=>ready.click()})
}
setup.push(handover140);


/* Three seas. Routes end at the landing just offshore. The original game
   entry points own all confirmation, saves, rewards, and network state. */
function makeSea(voyages){
 const swell=[
  [[.068,.46,.12,.03],[.766,.49,.077,.032],[.514,.42,.135,.045],[.507,.614,.032,.13],[.384,.822,.098,.07],[.604,.927,.162,.095],[.923,.554,.042,.089]],
  [[.147,.44,.135,.027],[.51,.422,.098,.025],[.526,.518,.11,.07],[.505,.735,.047,.158],[.262,.923,.185,.03],[.62,.953,.14,.04],[.657,.16,.025,.07]],
  [[.5,.247,.059,.125],[.475,.403,.102,.082],[.47,.678,.062,.132],[.526,.815,.043,.086],[.246,.915,.146,.048],[.746,.932,.158,.057],[.087,.38,.082,.032]]
 ];
 const seas=[
  ['晨曦海','sunsea',0,[
   [.165,.23,.32,.39,.252,.441],[.504,.22,.33,.337,.492,.404],[.854,.254,.29,.42,.65,.449],[.258,.627,.41,.744,.332,.808],[.728,.634,.395,.78,.673,.837]
  ],{falls:[[.183,.324,.384,.019,.006],[.393,.251,.318,.006,-.006],[.513,.205,.328,.013,.003],[.699,.327,.4,.011,-.012],[.796,.366,.428,.009,.002],[.862,.352,.434,.028,-.015],[.771,.75,.805,.017,-.014]],glow:[[.636,.032,.115],[.862,.233,.071],[.387,.517,.028],[.752,.656,.032],[.159,.119,.021]],mist:[[.055,.13,.326],[.458,.166,.225],[.939,.077,.23],[.061,.926,.3],[.955,.923,.351]]}],
  ['弦月海','moonsea',5,[
   [.169,.23,.293,.39,.236,.452],[.497,.227,.332,.376,.527,.419],[.842,.232,.318,.399,.728,.437],[.247,.658,.406,.804,.292,.902],[.748,.664,.465,.824,.685,.922]
  ],{falls:[[.187,.357,.405,.014,.006],[.255,.331,.397,.007,.004],[.768,.321,.371,.016,-.013],[.86,.331,.412,.031,-.004],[.093,.778,.834,.012,.005],[.35,.785,.84,.023,.013],[.592,.771,.844,.009,-.011],[.82,.789,.892,.02,.012]],stars:53,glow:[[.653,.049,.092],[.486,.231,.059],[.856,.084,.06],[.146,.305,.031],[.746,.718,.074],[.752,.584,.045]],mist:[[.166,.666,.255],[.684,.206,.146],[.038,.07,.221],[.996,.89,.39]]}],
  ['落日海','stormsea',10,[
   [.224,.213,.42,.36,.34,.421],[.779,.216,.435,.356,.68,.429],[.207,.659,.4,.808,.326,.884],[.772,.664,.431,.823,.683,.91]
  ],{falls:[[.832,.139,.227,.017,-.002],[.652,.73,.79,.012,-.008],[.731,.809,.871,.027,-.011],[.835,.811,.876,.021,.01],[.892,.696,.747,.008,.005]],glow:[[.496,.19,.174],[.243,.237,.072],[.256,.339,.042],[.066,.468,.043],[.78,.51,.083],[.767,.762,.04]],mist:[[.097,.066,.217],[.957,.239,.216],[.626,.268,.213],[.041,.866,.324]]}]
 ];
 const hall=h('section','voyage140'),view=h('div','oceanview140'),map=h('div','ocean140'),skin=h('div','place-skin'),art=h('div','coast140'),paths=h('div','course140'),fleet=h('canvas','fleet140'),haze=h('div','spray140');
 skin.dataset.tripArt='';fleet.setAttribute('aria-hidden','true');
 const wind=h('div','logbook140','<span></span><b></b><small></small>');wind.setAttribute('role','status');
 const radio=h('div','weathervane140');
 const skip=button('lee140','立即靠岸',()=>dock(true));skip.hidden=true;
 const routes=h('nav','voyage-leg140');
 const clouds=h('div','shoreline140');
 const g=fleet.getContext('2d');
 const sectors=seas.map(([label,file,idx,piers],j)=>{
   const e=button('beacon140',icon(j===0?'compass':j===1?'online':'gacha')+'<b>'+label+'</b>',()=>choose(j));
   e.dataset.route=j;e.setAttribute('aria-label',label+' · '+voyages.slice(idx,idx+piers.length).map(x=>x[1]).join('、'));
   radio.append(e);return e
 });
 const step=dir=>{const e=button('headland140 '+(dir<0?'west':'east'),icon('arrow')+'<b></b>',()=>choose(idx+dir));routes.append(e);return e};
 const west=step(-1),east=step(1);
 map.append(skin,haze,art,paths,fleet);view.append(map);hall.append(view,clouds,routes,radio,wind,skip);
 let idx=0,trip=null,frame=0,last=0,bays=[],idleTimer=0,vw=0,vh=0,W=0,H=0,pan=0,yaw=2.78;
 const from=[.5,.929],pi=Math.PI;
 const current=()=>seas[idx],at=i=>voyages[current()[2]+i];
 const ready=()=>place==='voyage'&&!hall.hidden&&!trip;
 function resize(){
   if(!map.offsetWidth||!g)return;
   vw=map.clientWidth;vh=map.clientHeight;
   const dpr=Math.min(devicePixelRatio,modest()?1.25:1.5,2020/vw);
   W=fleet.width=Math.round(vw*dpr);H=fleet.height=Math.round(vh*dpr);
   if(pan!==vw&&!scrollKeys.has('voyage'))recenter(.5);
   pan=vw;draw(performance.now())
 }
 function recenter(x){view.scrollTo({left:vw*x-view.clientWidth*.5,behavior:'instant'})}
 const lay=()=>{
   const [title,file,off,piers,fx]=current();
   photo.voyage=file;climate.voyage={...fx,water:swell[idx],ocean:idx};
   skin.style.backgroundImage='url("'+artUrl(file)+'")';
   hall.dataset.ocean=idx;
   sectors.forEach((s,i)=>s.setAttribute('aria-pressed',String(i===idx)));
   set(one('b',west),seas[(idx+2)%3][0]);set(one('b',east),seas[(idx+1)%3][0]);
   [west,east].forEach((b,i)=>b.setAttribute('aria-label','驶向'+one('b',b).textContent));
   art.replaceChildren();
   bays=piers.map(([x,y,w,label],i)=>{
     const [id,name,kind]=at(i);
     const site=button('isle140','<span><b>'+name+'</b><small>'+kind+'</small></span>',()=>sail(i));
     site.dataset.destination=id;site.setAttribute('aria-label','驶向'+name+' · '+kind);
     const height=.346;
     for(const [key,val] of Object.entries({x,y,w,height,foot:(label-y)/height+.5}))site.style.setProperty('--'+key,val*100+'%');
     site.onpointerenter=site.onfocus=()=>{if(ready())plot(i)};
     site.onpointerleave=site.onblur=()=>{if(ready())plot(-1)};
     art.append(site);return site
   });
   plot(-1);if(place==='voyage'){window.dispatchEvent(new Event('climate140'));recenter(.5);resize()}
 };
 function choose(i){
   if(!ready())return;i=(i+3)%3;if(i===idx)return;
   const t=rememberScene(place),dir=i===(idx+1)%3?1:-1;idx=i;
   lay();
   if(!silent()){
     Passage140.travel({from:[innerWidth*(dir===1?.96:.04),innerHeight*.47],to:[innerWidth*.5,innerHeight*.55],texture:t,arrival:skin,kind:'ocean',duration:600,light:modest()});
     animate(art,[{opacity:0,translate:dir*16+'% 0'},{opacity:1,translate:'0 0'}],540)
   }
 }
 function path(i){
  const [x,y,w,l,dx,dy]=current()[3][i],A=idx===0?.495:idx===1?.494:.466;
  return y<.48?'M500 929 C'+(A*1000-38)+' 850 '+A*1000+' 731 '+A*1000+' 634 S'+(A*1000+(dx-A)*80)+' '+(dy*1000+1)+' '+(A*1000+(dx-A)*300)+' '+(dy*1000+8)+' Q'+(dx*1000-42*Math.sign(dx-A))+' '+(dy*1000+16)+' '+dx*1000+' '+dy*1000:
    'M500 929 Q'+(500+Math.sign(dx-.5)*87)+' '+(931+12*idx)+' '+dx*1000+' '+dy*1000
 }
 function plot(i){
   if(i>=0){
     paths.innerHTML='<svg viewBox="0 0 1000 1000" preserveAspectRatio="none"><path d="'+path(i)+'" fill="none" stroke="#164169" stroke-width="3"/><path d="'+path(i)+'" fill="none" stroke="#fffab5" stroke-linecap="round" stroke-width="2.6" pathLength="100" stroke-dasharray=".8 2.15"/></svg>';
     const [id,name,kind]=at(i);set(one('span',wind),current()[0]);set(one('b',wind),name);set(one('small',wind),kind)
   }else{
     paths.replaceChildren();set(one('span',wind),'0'+(idx+1)+' / 03');set(one('b',wind),current()[0]);set(one('small',wind),vw>innerWidth+16?'横滑看岛 · 轻点启航':'轻点岛屿启航')
   }
 }
 function sail(i){
   if(!ready())return;
   const [id]=at(i),node=$(id);if(!node)return;
   if(silent()){node.click();return}
   plot(i);const p=one('path',paths),L=p.getTotalLength();
   trip={idx:i,target:node,origin:performance.now(),p,L,base:view.scrollLeft,t:0,startYaw:yaw};
   trip.ms=clamp(L*1.55+605,850,1600);
   hall.dataset.sailing='';skip.hidden=false;
   set(one('small',wind),'逐风号 · 航行中');
   run()
 }
 function dock(finish){
   if(!trip)return;
   const {idx:i,target}=trip;trip=null;delete hall.dataset.sailing;
   skip.hidden=true;plot(-1);yaw=2.78;draw(performance.now());
   if(finish&&place==='voyage'&&target?.isConnected){
     aimAt(bays[i]);target.click();
     if(place==='voyage')animate(bays[i],[{opacity:.28},{opacity:1}],550)
   }
 }
 function draw(now){
   if(!g||!W)return;
   const time=silent()?0:now/1000;
   let X=from[0]+.008*Math.cos(time*.45),Y=from[1],size=Math.min(.143*W,.275*H),speed=0;
   g.clearRect(0,0,W,H);
   if(trip){
     const p=trip.p,L=trip.L,u=trip.t=clamp((now-trip.origin)/trip.ms);
     const d=u*u*(3-2*u),dist=L*d,b=p.getPointAtLength(dist),a=p.getPointAtLength(Math.max(0,dist-24)),next=p.getPointAtLength(Math.min(L,dist+23));
     X=b.x/1000;Y=b.y/1000;size*=1-d*.49;
     const target=Math.atan2((next.y-a.y)*H*2.4,(next.x-a.x)*W);
     const e=target-yaw;yaw+=Math.atan2(sin(e),cos(e))*clamp((now-last)/82,.05,1);
     speed=Math.sin(pi*d);
     if(vw>view.clientWidth+1)view.scrollLeft=trip.base*(1-d)+clamp(vw*X-view.offsetWidth*.5,0,vw-view.offsetWidth)*d;
     for(let j=1;j<=16;j++){
       const ptr=dist-size/W*j*8.1;if(ptr<0)break;
       const at=p.getPointAtLength(ptr);
       g.beginPath();g.ellipse(at.x*W*.001,at.y*H*.001,j*size*.009,size*.025,0,0,6.283);
       g.strokeStyle='rgba(224,255,255,'+.87*(1-j/17)*speed+')';g.lineWidth=size*.014;g.stroke()
     }
   }else yaw=2.81+.1*Math.sin(time*.66);
   Passage140.junk(g,X*W,Y*H,size,yaw,time,speed,idx===1);
   if(trip&&trip.t>=1)dock(true)
 }
 const {cos,sin}=Math;
 function stop(){cancelAnimationFrame(frame);clearTimeout(idleTimer);frame=idleTimer=0}
 function run(){
  stop();if(place!=='voyage'||D.hidden||!enabled()||!map.offsetWidth)return;
  if(silent()){if(trip)dock(false);return draw(0)}
  frame=requestAnimationFrame(ts=>{
   frame=0;
   if(!D.querySelector('dialog[open]')){draw(ts);last=ts}
   idleTimer=setTimeout(run,trip?0:modest()?75:49)
  })
 }
 function change(){
   if(place==='voyage'){if(D.hidden)dock(false);run()}
 }
 D.addEventListener('visibilitychange',change);matchMedia('(prefers-reduced-motion: reduce)').addEventListener?.('change',change);
 if(window.ResizeObserver)new ResizeObserver(()=>{if(place==='voyage'){resize();run()}}).observe(map);
 hall.addEventListener('keydown',e=>{
   if(e.key==='Escape'&&trip){e.stopPropagation();dock(false)}
   if(e.key==='PageDown'||e.key==='PageUp'){e.preventDefault();choose(idx+(e.key==='PageUp'?-1:1))}
 });
 const {gesture}=Passage140;
 gesture(view,{allow:e=>!e.target.closest('button')&&view.scrollWidth<=view.clientWidth+1,
   end(p,ok){if(ok&&Math.abs(p.dx)>vw*.12&&Math.abs(p.dy)<.6*Math.abs(p.dx))choose(idx+(p.dx<0?1:-1))}});
 retreat140.voyage=()=>{if(trip){dock(false);return true}return false};
 registerPlace('voyage','逐风号',hall,()=>{resize();plot(-1);run()},()=>{stop();dock(false)});
 lay()
}

/* Each of two local players fits their own part of a jade tally into the
   eclipse. Game ownership, ban and turn checks remain in startMatch(). */
function twins140(){
 const {gesture,slide,center}=Passage140;
 const hall=h('section','duo140','<div class="place-skin" data-trip-art></div><div class="twin-night"></div>');
 const balance=h('div','twin-core','<i></i><u></u>');
 balance.dataset.vanish='';
 const title=h('div','twin-orbit','<b>同屏对战</b><span></span>');title.setAttribute('role','status');
 const instruction=h('span','twin-advice','滑动画像换将 · 轻点画像查找');
 hall.append(balance,title,instruction);
 const heroes=h('div','twin-candidates');heroes.hidden=true;heroes.dataset.interrupt='';
 const mask=button('twin-canopy','','');mask.setAttribute('aria-label','收起查找');
 const query=h('input','twin-query');query.type='search';query.autocomplete='off';query.placeholder='武将名、称号或技能';query.setAttribute('aria-label','搜索出战武将');
 const list=h('div','twin-choices');list.dataset.keep='';const tip=h('span','twin-amount');
 const back=button('twin-exit',icon('cross'),hide);back.setAttribute('aria-label','收起查找');
 const stem=h('label','twin-lookup','<b></b>');stem.append(query,tip,back);heroes.append(mask,stem,list);hall.append(heroes);
 const roleNames=['苍龙','朱雀'],selected=[null,null],docked=[false,false],bodies=[],seals=[];
 let showing=-1,eligible=[],timer=0,block=false,candidates=[],amount=0;
 function fresh(){eligible=Ink137.forms(HeroPrison.pool())}
 const search=(hero,q)=>!q||WssHeroQuery.match(hero,q,key=>nameHit134(hero,key)||String(hero.t||'').toLowerCase().includes(key));
 function hide(){
   heroes.hidden=true;query.blur();if(!hall.hidden&&showing>-1)bodies[showing].avatar.focus({preventScroll:true});
   showing=-1
 }
 mask.onclick=hide;
 function choose(i,hero){
    if(!hero||block)return;
    selected[i]=hero;docked[i]=false;
    const pane=bodies[i];
    pane.img.src=getHeroPortrait(hero);pane.img.alt='';
    pane.avatar.setAttribute('aria-label','玩家 '+(i+1)+'，'+hero.n+'，滑动换将，点按查找');
    set(one('b',pane.info),hero.n);set(one('small',pane.info),hero.t+' · '+hero.hp+' 血');
    set(one('span',pane.info),(hero.s||[]).map(s=>s.n).join(' · '));
    paint()
 }
 function spin(i,d){
   if(!eligible.length||block)return;
   const at=eligible.findIndex(x=>x.id===selected[i]?.id);
   choose(i,eligible[(at+d+eligible.length)%eligible.length]);
   animate(bodies[i].img,[{opacity:.16,translate:d*17+'% 0',rotate:'y '+d*21+'deg'},{opacity:1,translate:'0 0',rotate:'y 0deg'}],289)
 }
 function fill(){
   const chunk=candidates.slice(amount,amount+26);amount+=chunk.length;
   for(const hero of chunk){
    const el=button('twin-entry','<img loading="lazy" alt="" draggable="false"><b></b><span></span>',()=>{choose(showing,hero);hide()});
    el.setAttribute('aria-pressed',String(selected[showing]?.id===hero.id));one('img',el).src=getHeroPortrait(hero);set(one('b',el),hero.n);set(one('span',el),hero.hp+' 血');list.append(el)
   }
 }
 function filter(){
   const q=query.value.trim().toLowerCase();
   amount=0;list.replaceChildren();list.scrollTop=0;candidates=eligible.filter(x=>search(x,q));
   set(tip,candidates.length?candidates.length+' 位':'没有匹配');fill()
 }
 function reveal(i){
   if(block)return;
   fresh();showing=i;heroes.hidden=false;hall.dataset.who=i;heroes.dataset.for=i;query.value='';
   set(one('b',stem),'玩家 '+(i+1));filter();if(!modest())query.focus({preventScroll:true});
   animate(list,[{opacity:0,translate:i?'21% 0':'-21% 0'},{opacity:1,translate:'0 0'}],390)
 }
 query.addEventListener('input',filter);query.onkeydown=e=>{if(e.key==='Enter'&&!e.isComposing)one('button',list)?.click()};
 list.onscroll=()=>{if(showing>=0&&list.scrollTop+list.clientHeight>list.scrollHeight-list.clientHeight*.7&&amount<candidates.length)fill()};
 hall.addEventListener('keydown',e=>{
   if(e.key==='Escape'&&showing>=0){hide();e.preventDefault();e.stopImmediatePropagation()}
 },true);
 function paint(){
   const ok=!!selected[0]&&!!selected[1];
   if(!seals[1])return;
   for(let i=0;i<2;i++){
     const v=seals[i],yes=docked[i];
     v.disabled=block||!ok;
     v.toggleAttribute('data-locked',yes);v.setAttribute('aria-pressed',String(yes));
     set(one('span',v),yes?'已合':'合璧');
     v.setAttribute('aria-label','玩家 '+(i+1)+(yes?'，取回玉佩':'，将玉佩合入月轮'))
   }
   set(one('span',title),!ok?'没有可用武将':block?'合璧 · 开战':docked[0]||docked[1]?'等玩家 '+(docked[0]?2:1)+' 合璧':'两人把玉佩推到月心，合璧即开战');
   balance.toggleAttribute('data-complete',block);
 }
 function unite(i){
    if(!selected[0]||!selected[1]||block||place!=='duo')return;
    docked[i]=!docked[i];block=docked.every(Boolean);paint();
    if(!block)return;
    const finish=()=>{
      if(place!=='duo')return;
      fresh();
      if(selected.every(q=>eligible.some(x=>x.id===q.id))){
        for(let j=0;j<2;j++){
          const s=$('p'+(j+1)+'-hero-select'),x=selected[j];
          if(![...s.options].some(o=>Number(o.value)===x.id))s.add(new Option(x.n,String(x.id)));
          s.value=String(x.id)
        }
        click('btn-start-hotseat')
      }else{showToast('可出战武将已变化，请重新选将');reset()}
      block=false;docked.fill(false);paint()
    };
    if(silent())finish();else timer=setTimeout(finish,575)
 }
 function reset(){
  clearTimeout(timer);block=false;docked.fill(false);hide();fresh();
  for(let i=0;i<2;i++){
    const picked=eligible.find(x=>x.id===selected[i]?.id)||eligible.find(x=>x.id===+$('p'+(i+1)+'-hero-select').value)||eligible[i%eligible.length];
    if(!picked){selected[i]=null;set(one('b',bodies[i].info),'暂无可选武将');bodies[i].img.removeAttribute('src')}
    else choose(i,picked)
  }
  paint()
 }
 for(let i=0;i<2;i++){
  const side=h('div','twin-half'),sig=button('twin-jade','<i></i><span></span>'),avatar=button('twin-art','<img draggable="false" alt=""><u></u>'),info=h('div','twin-titles','<b></b><small></small><span></span>');
  side.dataset.side=sig.dataset.side=i;
  const who=h('span','twin-seat','玩家 '+(i+1)+' · '+roleNames[i]);
  const prev=button('twin-change prior',icon('arrow'),()=>spin(i,-1)),next=button('twin-change next',icon('arrow'),()=>spin(i,1));
  prev.setAttribute('aria-label','玩家 '+(i+1)+'，上一位武将');next.setAttribute('aria-label','玩家 '+(i+1)+'，下一位武将');
  side.append(avatar,who,info,prev,next);
  const img=one('img',avatar);
  hall.append(side,sig);bodies.push({avatar,info,img});seals.push(sig);
  gesture(avatar,{
   allow:()=>!block,
   move:p=>{img.style.translate=clamp(p.dx,-84,84)*.63+'px 0'},
   end(p,ok){img.style.translate='';if(ok&&Math.abs(p.dx)>24)spin(i,p.dx<0?1:-1)},
   tap:()=>reveal(i)
  });
  avatar.onkeydown=e=>{if(e.key==='ArrowLeft'||e.key==='ArrowRight'){spin(i,e.key==='ArrowLeft'?-1:1);e.preventDefault()}};
  slide(sig,{enabled:()=>!block&&!sig.disabled,
   destination:()=>{const [x,y]=center(balance);return [x+sig.offsetWidth*(i?1:-1)*(docked[i]?1.62:.5),y]},
   preview:(t,ok,[dx,dy])=>{sig.style.translate=dx*t+'px '+dy*t+'px';balance.toggleAttribute('data-near',ok)},
   restore:()=>{sig.style.translate='';balance.removeAttribute('data-near')},tap:()=>unite(i),commit:()=>unite(i)
  })
 }
 retreat140.duo=()=>{
   if(showing>=0){hide();return true}
   if(block||docked.some(Boolean)){
     clearTimeout(timer);block=false;docked.fill(false);paint();return true
   }
   return false
 };
 registerPlace('duo','龙凤台',hall,reset,()=>{clearTimeout(timer);block=false;hide()})
}
setup.push(twins140);

/* The native controllers are still live. Hide only the presentation surface
   for tabs that have successfully mounted a replacement. Keep the real
   dialogs and status hooks reachable. */
const worldArt={};
const glyphButton=(c,sym,words,fn)=>button(c,icon(sym)+'<span>'+words+'</span>',fn);
function stage140(k,cn,art=worlds[k][2]){
 const target=$('view-'+k),el=h('article','place140 world140 '+cn);
 const skin=h('div','place-skin');
 skin.dataset.tripArt='';
 skin.style.backgroundImage='url("'+artUrl(art)+'")';
 photo[k]=art;worldArt[k]=el;el.dataset.for=k;el.dataset.inkOff='';el.dataset.noArt='';
 el.setAttribute('aria-label',worlds[k][1]);el.append(skin);
 for(const item of [...target.children]){
    if(item.matches('dialog,script,style,link,template,svg,[popover],.world140'))continue;
    item.classList.add('storehouse140');
 }
 target.append(el);
 target.classList.add('imagine140');
 return el
}
function travelArt(k,img){
 if(!worldArt[k]||!img)return;
 const skin=one('.place-skin',worldArt[k]);if(photo[k]===img)return;
 skin.style.backgroundImage='url("'+artUrl(img)+'")';photo[k]=img
}
const tn=id=>$(id)?.textContent?.trim()||'';
function purgeMark(t){return (t||'').replace(/^[^A-Za-z0-9\u4e00-\u9fff]+/u,'').replace(/[\s›＞]+$/gu,'').trim()}
function nextTick(fn){
 let id=0;return ()=>{if(!id)id=requestAnimationFrame(()=>{id=0;fn()})}
}
function sampleState(k,fn,outlets){
 const draw=nextTick(()=>{if(enabled()&&place===k)fn()});
 hook(k,fn);
 for(const node of outlets)listen(typeof node==='string'?$(node):node,draw,{attributes:true,attributeFilter:['class','hidden','disabled','aria-pressed','aria-valuenow','value','max'],childList:true,subtree:true,characterData:true});
 return draw
}
function follow(el,parent,n){
 const ref=$(n);if(!ref)return;
 el.title=ref.title||'';
 el.onclick=()=>{if(!ref.disabled)ref.click()};
 if(parent)parent.append(el);
 return el
}
function stepper(el,size,select,allowed=()=>true,turn='x'){
 const {gesture}=Passage140;
 return gesture(el,{
  allow:e=>allowed(e),
  begin:p=>p.len=Math.min(75,el.offsetWidth*.23),
  move:p=>{const d=turn==='x'?p.dx:p.dy;el.style.setProperty('--trail',clamp(d*.52,-45,45)+'px')},
  end(p,ok){const d=turn==='x'?p.dx:p.dy;el.style.removeProperty('--trail');if(ok&&Math.abs(d)>Math.max(18,p.len*.6))select(d>0?-1:1)}
 })
}


/* Four furnaces share the real inventory. Drawing the blade prepares a quote.
   Striking the ember accepts precisely that quote. Changing anything voids it. */
function helios140(){
 const {rotor,gesture}=Passage140,k='gacha',el=stage140(k,'helios140','helios'),art=one('.place-skin',el);
 const titles=['翡翠双鹰','冰魄银龙','望舒玉轮','赤霄龙渊'],flame=['#4dffbc','#67c6ff','#d49fff','#ffab38'];
 const arity=[...Draw89.drawCounts],input=arity.map(n=>$('btn-gacha-draw'+(n===1?'':n)));
 const surround=h('div','goldleaf140');
 const sun=h('div','starforge140','<i></i><u></u><em></em>');
 const scale=h('div','reliquary140','<div class="engine140">'+carillon(300,60)+'</div><i></i>');
 scale.dataset.spin='';scale.setAttribute('role','slider');scale.tabIndex=0;
 scale.setAttribute('aria-label','沿龙环旋转调整招募次数');scale.setAttribute('aria-valuemin','1');scale.setAttribute('aria-valuemax','640');
 const blade=button('blade140','<i></i><u></u>');blade.dataset.spin='';blade.dataset.vanish='';
 const caption=h('div','action140','<b></b><span></span>');caption.setAttribute('role','status');
 const feed=h('div','ingot140');
 const metal=button('gpu-shell140','<i></i><span></span><b></b><small>滑动换卡</small>');metal.dataset.spin='';
 const slot=one('i',metal);
 const change=d=>button('forge-change '+(d>0?'forth':'back'),icon('arrow'),()=>cycle(d));
 const earlier=change(-1),later=change(1);earlier.setAttribute('aria-label','上一张显卡');later.setAttribute('aria-label','下一张显卡');
 const replenish=button('west-port140','<b>补充显卡</b><span></span>',()=>{reset();click('balance82')});
 feed.append(earlier,metal,later,replenish);
 const tally=h('div','forge-tally','<em></em><b></b><span></span><i><u></u></i><small></small>');
 const tune=h('div','conduit140','<small>转动龙环调抽数</small>');
 const lower=button('cool140','−',()=>setIndex(count-1)),higher=button('heat140','＋',()=>setIndex(count+1));
 lower.setAttribute('aria-label','减小连抽次数');higher.setAttribute('aria-label','增加连抽次数');
 const amount=button('stoke140','<b></b><span></span>',()=>setIndex(count+1));
 tune.prepend(lower,amount,higher);
 const record=button('supply-record','<b></b><span></span>',()=>{reset();click('log813')});
 const odds=button('supply-odds','<b></b><span></span>',()=>{reset();click('rates813')});
 const north=button('supply-west','<span>会员楼</span>',()=>{reset();click('pass82')});
 const east=button('supply-east','<span>武将馆</span>',()=>route('owned',east));
 const quote=h('div','oath140');quote.hidden=true;quote.dataset.interrupt='';
 const accept=button('oath-fire','<b>确认招募</b><span></span>');
 const abort=button('oath-recall','收剑',reset);
 const receipt=h('div','oath-sum','<b></b><small></small>');quote.append(receipt,accept,abort);
 el.append(surround,sun,scale,blade,caption,feed,tune,tally,north,east,record,odds,quote);
 let count=0,now=-1,signed=null,block=false;
 const live=()=>place===k&&enabled()&&!gachaBusy&&!Scroll821.busy()&&!Ritual90.busy();
 const note=()=>input[count]?.querySelector('small')?.textContent?.trim()||'';
 const stats=()=>[tn('gacha-pity-text'),tn('pityLabel90'),tn('gacha-used-text')];
 function setIndex(i){
    if(!live())return;
    count=(i+arity.length)%arity.length;reset();paint();
    animate(amount,[{scale:.75},{scale:1.12,offset:.63},{scale:1}],300)
 }
 function reflect(i){
   const n=arity[i];
   set(one('b',amount),n===1?'单抽':n+' 连');set(one('span',amount),input[i]?.querySelector('small')?.textContent||'');
   set(one('em',tally),tn('pityLabel90'));
   one('.engine140',scale).style.transform='rotate('+(i*42)+'deg)';scale.setAttribute('aria-valuenow',String(n));
   amount.setAttribute('aria-label',n+' 抽，轻点切换数量');scale.setAttribute('aria-valuetext',n+' 抽')
 }
 function cycle(d){
   if(!live())return;
   reset();const i=(Draw89.selected()+d+4)%4;
   if(Draw89.select(i)){paint();animate(slot,[{opacity:0,translate:d*46+'% 0',rotate:'y '+d*40+'deg'},{opacity:1,translate:'0 0',rotate:'y 0deg'}],375)}
 }
 function reset(){
   signed=null;quote.hidden=true;el.removeAttribute('data-armed');blade.removeAttribute('aria-expanded');caption.hidden=false
 }
 function paint(){
   const i=Draw89.selected(),s=Draw89.model(i),num=Draw89.count(i),label=note();
   if(now!==i){
    now=i;reset();el.style.setProperty('--fuel',flame[i]);el.dataset.flame=i;
    slot.innerHTML=Draw89.art(i);
    const b=one('i',blade);b.style.backgroundPosition=(i*100/3)+'% 50%';
    animate(b,[{opacity:0,translate:'0 21%',rotate:'y 87deg'},{opacity:1,translate:'0 -7%',rotate:'y -10deg',offset:.69},{opacity:1,translate:'0 0',rotate:'y 0deg'}],520)
   }
   if(signed&&(signed.id!==i||signed.balance!==num||signed.label!==label||signed.owner!==PROFILE||signed.n!==arity[count]))reset();
   reflect(count);
   const dim=gachaBusy||!input[count]||input[count].disabled;
   set(one('span',metal),titles[i]);set(one('b',metal),s.name+' × '+num);
   set(one('span',replenish),tn('gacha-remaining-heroes'));set(one('b',record),purgeMark(tn('log813')));
   set(one('span',record),tn('gacha-total-stats'));set(one('b',odds),purgeMark(tn('rates813')));set(one('span',odds),tn('hint813'));
   set(one('b',tally),tn('gacha-pity-text').replace(/\s+/g,' '));set(one('span',tally),'今日 '+tn('gacha-used-text'));
   set(one('b',caption),gachaBusy?'炉火已燃':dim?'库存与额度':'拔剑招募');
   set(one('span',caption),gachaBusy?'正在招募':dim?label+' · 点显卡下方查看补给':'上提剑柄或点剑，核对消耗');
   const line=$('gacha-pity-bar');one('i',tally).hidden=line.parentElement.hidden;one('u',tally).style.width=line.style.width;
   blade.setAttribute('aria-label','拔出'+titles[i]+'，准备招募 '+arity[count]+' 次，'+label);
   for(const c of [metal,earlier,later,blade,replenish,tune,record,odds,north])if(c.tagName==='BUTTON')c.disabled=gachaBusy;
   holdDisabled(dim)
 }
 function holdDisabled(v){blade.toggleAttribute('data-dormant',v)}
 function prime(){
   if(!live()||block||signed)return;
   const i=Draw89.selected(),n=arity[count],owner=PROFILE,balance=Draw89.count(i);
   const price=price813(n);
   if(!price.ok||input[count].disabled||price.label!==note()){
     renderGachaView();paint();showToast(price.label);animate(metal,[{scale:1},{scale:1.09,offset:.5},{scale:1}],380);return
   }
   signed={owner,id:i,n,balance,label:price.label,day:getTodayKey(),time:performance.now()};
   el.dataset.armed='';quote.hidden=false;caption.hidden=true;blade.setAttribute('aria-expanded','true');
   set(one('b',receipt),Draw89.model(i).name+' · '+n+' 抽');
   set(one('small',receipt),price.label.includes('免费')?price.label:'将消耗 '+n+' 张　库存 '+balance+' → '+(balance-n));
   set(one('span',accept),price.label);abort.focus({preventScroll:true});
   animate(quote,[{opacity:0,translate:'-50% 24%'},{opacity:1,translate:'-50% 0'}],280)
 }
 accept.onclick=()=>{
   if(!signed||!live()||block)return;
   const s=signed,sim=price813(s.n);
   if(!sim.ok||input[count].disabled||sim.label!==s.label||s.n!==arity[count]||s.owner!==PROFILE||s.id!==Draw89.selected()||s.balance!==Draw89.count(s.id)||s.day!==getTodayKey()){
    reset();renderGachaView();paint();showToast('库存或选择已变化，请重新确认');return
   }
   block=true;reset();
   animate(one('i',blade),[{translate:'0 -19%'},{translate:'0 7%',offset:.68},{translate:'0 0'}],307);
   animate(sun,[{scale:1,opacity:.8},{scale:2,opacity:1,offset:.4},{scale:1,opacity:.8}],535);
   try{input[count].click()}finally{setTimeout(()=>{block=false;paint()},470)}
 };
 const turn=rotor(scale,{count:arity.length,value:()=>count,range:[.055,.6],perTurn:9,
   enabled:()=>live()&&!signed,preview:i=>reflect(i),commit:i=>setIndex(i),restore:()=>reflect(count)});
 const drive=e=>{if(e.key==='ArrowRight'||e.key==='ArrowUp'){e.preventDefault();setIndex(count+1)}if(e.key==='ArrowLeft'||e.key==='ArrowDown'){e.preventDefault();setIndex(count-1)}};
 scale.onkeydown=drive;
 gesture(blade,{allow:()=>live()&&!signed,
  move(p){const f=clamp(-p.dy/Math.max(35,innerHeight*.18));el.style.setProperty('--charge',f.toFixed(3));el.toggleAttribute('data-ignite',f>.59)},
  end(p,ok){el.removeAttribute('data-ignite');el.style.removeProperty('--charge');if(ok&&-p.dy>Math.max(28,innerHeight*.097))prime()},tap:prime});
 stepper(metal,4,cycle,()=>live()&&!signed);
 metal.onclick=()=>cycle(1);metal.onkeydown=e=>{if(/^Arrow(Left|Right)$/.test(e.key)){e.preventDefault();cycle(e.key==='ArrowLeft'?-1:1)}};
 retreat140.gacha=()=>{if(!signed)return false;reset();blade.focus({preventScroll:true});return true};
 sampleState(k,paint,['gpuRack90','gacha-pity-text','gacha-used-text','gacha-total-stats','hint813',...input]);
 sceneCallbacks.push((key,was)=>{if(key!==k&&was===k)reset()})
}
setup.push(helios140);


/* Decimal suanpan. The upper jade counts five, each of the lower beads counts one.
   Gestures edit the quote only. This instrument has no access to the order API. */
function suanpan140({input,onchange,digits=7}){
 const stack=h('div','suanpan140','<i class="suan-spar"></i><i class="suan-joint"></i><b class="suan-joint"></b>');
 const rods=[],meter=['个','十','百','千','万','十万','百万','千万','亿'];
 stack.setAttribute('role','group');stack.setAttribute('aria-label','算盘，靠梁算入，上珠为五，下珠各一');
 const read=()=>Math.max(0,Math.trunc(Number(input.value)||0));
 const digit=(v,i)=>Math.trunc(v/10**i)%10;
 function display(value){
  for(const {el,i,beads} of rods){
   const d=digit(value,i);
   el.setAttribute('aria-valuenow',d);el.setAttribute('aria-valuetext',d+' 个'+meter[i]);
   for(const [j,b] of beads.entries()){
    const here=j===0?d>=5:d%5>=j;
    b.toggleAttribute('data-active',here);
    b.style.setProperty('--seat',(j===0?(here?13.1:0):30+12*(j-1)+(here?0:21.5))+'%')
   }
   set(one('em',el),d)
  }
  stack.toggleAttribute('data-over',value>=10**digits)
 }
 function edit(i,d){
   const q=read(),prev=digit(q,i),v=q+(Math.max(0,Math.min(9,d))-prev)*10**i;
   if(!Number.isSafeInteger(v)||v<0)return;
   input.value=String(v);display(v);onchange(v)
 }
 for(let i=digits-1;i>=0;--i){
   const rod=h('div','suan-rod','<u></u><em></em><label>'+meter[i]+'</label>');
   rod.dataset.spin='';rod.tabIndex=0;rod.setAttribute('role','slider');
   rod.setAttribute('aria-label','拨动'+meter[i]+'位');rod.setAttribute('aria-valuemin','0');rod.setAttribute('aria-valuemax','9');
   let beads=[];
   for(let j=0;j<5;j++){
    const b=h('i','suan-bead');b.dataset.bead=j;
    b.setAttribute('aria-hidden','true');rod.append(b);beads.push(b)
   }
   rods.push({el:rod,i,beads});
   rod.onkeydown=e=>{
     const d=digit(read(),i),go=({ArrowUp:d+1,ArrowRight:d+1,ArrowDown:d-1,ArrowLeft:d-1,Home:0,End:9})[e.key]??(/^[0-9]$/.test(e.key)?+e.key:null);
     if(go!==null){edit(i,go);e.stopImmediatePropagation();e.preventDefault()}
   };
   let recent=null;
   Passage140.gesture(rod,{
     begin(p,e){
       const box=rod.getBoundingClientRect(),d=digit(read(),i),rel=(e.clientY-box.y)/box.height;
       p.bead=Number(e.target.closest('[data-bead]')?.dataset.bead??(rel<.294?0:clamp(Math.round((rel-.365-(rel*100>30+12*(d%5)? .215:0))/.12)+1,1,4)));
       p.old=read();p.d=d;p.next=d;recent={bead:p.bead,d}
     },
     move(p){
       if(Math.abs(p.dy)<5)return;
       if(p.bead===0)p.next=p.d%5+(p.dy>0?5:0);
       else p.next=(p.d>=5?5:0)+(p.dy<0?Math.max(p.bead,p.d%5):Math.min(p.bead-1,p.d%5));
       display(p.old+(p.next-p.d)*10**i)
     },
     end(p,ok){if(ok&&p.used&&read()===p.old)edit(i,p.next);else display(read());if(p.used)recent=null},
     tap(){
       if(!recent)return;
       const {bead,d}=recent;recent=null;
       edit(i,bead===0?(d+5)%10:(d>=5?5:0)+(d%5>=bead?bead-1:bead))
     }
   });
   stack.append(rod)
 }
 input.oninput=()=>{display(read());onchange(read())};
 display(read());return {el:stack,show:()=>display(read())}
}


/* The trading hall is a physical index. Each destination has one way back,
   even on phones where the old desk used an independent second tab strip. */
function goldfish140(){
 const k='finance',host=$('view-finance'),parts=[...host.children].filter(e=>!['phone-finance','desk-bank92'].includes(e.id)&&e.tagName==='DIV');
 if(parts.length!==5)throw Error('钱庄结构已变化 '+parts.length);
 const el=stage140(k,'bankhall140','vault'),foyer=h('div','bank-foyer');
 const plate=h('div','counter140'),top=h('div','counter-head'),title=h('div','counter-name','<b></b><small></small>');
 const lamp=button('counter-lamp',icon('arrow')+'<span>回钱庄</span>',()=>back());
 const orders=button('counter-orders','<b>条件挂单</b>',()=>open(3));
 const balance=button('counter-book','我的持仓',positions);
 const desk=h('div','merchant140');
 plate.hidden=true;desk.hidden=true;
 plate.append(top,desk);top.append(lamp,title,balance,orders);
 const item=(cn,label,fn)=>{
  const b=button('brass140 '+cn,'<i></i><span><b>'+label+'</b><small></small></span>',fn);foyer.append(b);return b
 };
 const vault=item('vault-lock','存款与基金',()=>open(2));
 const boat=item('vault-river','九州产业',()=>open(4));
 const deed=item('vault-drawer','借贷与挂单',()=>open(3));
 const shop=item('vault-desk','商股交易',()=>open(1));
 const guild=item('vault-light','商会经营',()=>Guild97.open());
 const book=item('vault-assets','我的家资',()=>open(0));
 const cycle=item('vault-fish','经济全景',()=>Fin101.open('cycle'));
 const news=h('div','gazette140','<b></b><span></span><small></small>');
 const market=h('div','gazette-chart');shop.prepend(market);
 const trigger=h('div','vault-needle',carillon(300,56));vault.prepend(trigger);
 vault.dataset.spin='';vault.dataset.vanish='';
 const glow=h('i','vault-flood');
 const headings=['家资与信用','百埠商股','存银与基金','借贷与挂单','九州产业','商股交易'];
 const trail=[];let at=-1,armed=null,locking=false,scroller=null;
 const native=$('fin-trade-qty'),legacy=$('btn-fin-exec-trade');
 const left=h('div','merchant-chart'),right=h('div','merchant-instrument');
 const brief=h('div','merchant-brief','<div><b></b><em></em></div><span></span><small></small>'),chart=$('fin-chart-canvas');
 const holdings=button('merchant-assets','<b></b><span></span>',positions);
 const about=button('merchant-change','选别的商股',()=>open(1));
 const side=h('div','merchant-side'),actions=all('#view-finance [data-tmode]');
 for(const b of actions){
   const f=button('',b.textContent,()=>{cancel();b.click();tick()});f.dataset.trade=b.dataset.tmode;side.append(f)
 }
 const amount=h('input','merchant-order');amount.type='number';amount.inputMode='numeric';amount.min='0';amount.step='1';amount.setAttribute('aria-label','交易数量，单位批');amount.value=native.value;
 const ab=suanpan140({input:amount,onchange:()=>{cancel();native.value=amount.value;updateTradePreview();updateQuote()}});
 const pct=h('div','merchant-pct');
 for(const b of all('#view-finance [data-fin-pct]'))pct.append(button('',b.textContent,()=>{cancel();b.click();amount.value=native.value;ab.show();updateQuote()}));
 const total=h('div','merchant-sum','<span></span><b></b>');
 const memo=h('div','merchant-memo','<small>上珠抵五，下珠各一。靠梁算入。</small>');
 const qty=h('label','merchant-qty','<span>共</span>');qty.append(amount,h('span','','批'));
 const clear=button('merchant-clear','清零',()=>{amount.value=0;amount.dispatchEvent(new Event('input'))});
 const block=h('div','merchant-number');block.append(qty,clear,pct);
 const mark=button('merchant-mark','<b></b><span></span>',act);
 const recall=button('merchant-cancel','撤回',()=>{cancel();mark.focus({preventScroll:true})});recall.hidden=true;
 const sig=h('div','merchant-sign');sig.append(total,mark,recall);
 left.append(brief,chart,holdings,about,side);right.append(memo,ab.el,block,sig);
 desk.append(left,right);
 foyer.append(news,glow);el.append(foyer,plate);
 parts.forEach((b,i)=>{b.dataset.box=i;b.dataset.keep='';b.dataset.inkOff='';b.dataset.noArt=''});
 const original=parts[1].firstElementChild;
 original.classList.add('stock-ticker140');parts[1].lastElementChild.classList.add('old-order140');
 const buyHere=button('buy-here140','<b></b><span></span>',()=>open(5));
 original.prepend(buyHere);
 const good=()=>ANCIENT_GOODS.find(g=>g.id===selectedGoodId)||ANCIENT_GOODS[0];
 const v=()=>MARKET[selectedGoodId];
 const ink=(e,text)=>set(one('small',e),text);
 function quote(){
  const n=Number(amount.value),g=good(),m=v(),p=PROFILE.holdings?.[g.id],a=PROFILE.finance?.shorts?.[g.id];
  if(!(n>0&&Number.isSafeInteger(n)&&m?.price>0&&Number.isSafeInteger(n*m.price)&&Number(native.value)===n))return null;
  return {id:selectedGoodId,mode:selectedTradeMode,n,owner:PROFILE,cash:PROFILE.yuanbao,long:p?.qty||0,short:a?.qty||0,price:m.price}
 }
 const matches=(a,b)=>a&&b&&Object.keys(a).every(key=>a[key]===b[key]);
 function cancel(){
   armed=null;delete desk.dataset.armed;recall.hidden=true;
   set(one('b',mark),'核单');set(one('span',mark),legacy.textContent)
 }
 function act(){
   if(locking||place!==k||at!==5||legacy.disabled)return;
   const q=quote();if(!q){showToast('请填写有效的正整数批次');amount.focus();return}
   if(!armed){
    armed=q;desk.dataset.armed='';recall.hidden=false;set(one('b',mark),'落印');set(one('span',mark),legacy.textContent);
    animate(mark,[{scale:.87,rotate:'-9deg'},{scale:1.14,offset:.8},{scale:1}],300);
    return
   }
   if(!matches(armed,q)){cancel();renderFinanceView();tick();showToast('价格、账户或持仓已变化，请重新核单');return}
   cancel();locking=true;
   animate(mark,[{scale:1.21},{scale:.81,offset:.62},{scale:1}],315);
   try{legacy.click()}finally{tick();setTimeout(()=>locking=false,440)}
 }
 function updateQuote(){
   const preview=$('fin-trade-preview');
   set(one('span',total),preview.children[0]?.textContent||'');set(one('b',total),preview.children[1]?.textContent||'');
   if(armed){
     if(!matches(armed,quote())){armed.expired=true;set(one('b',mark),'重核');set(one('span',total),'行情或持仓已变化，请先重新核单。')}
   }
   set(one('span',mark),legacy.textContent);mark.disabled=!quote()||legacy.disabled;
   memo.firstChild.textContent=Number(amount.value)>9999999?'算盘显示末七位，按输入框完整数量核算。':'上珠抵五，下珠各一。靠梁算入。'
 }
 function tick(){
  if(place!=='finance')return;
  const g=good(),m=v(),yn=q=>Number(q||0).toLocaleString(),signed=q=>q>=0?'+'+yn(q):yn(q);
  if(at===-1){
    const crisis=!$('fin-crisis-banner').classList.contains('hidden');
    foyer.toggleAttribute('data-alarm',crisis);
    ink(book,'净家资 '+tn('fin-net-worth'));ink(vault,'活期 '+yn(PROFILE.deposit)+' · 拨锁开启');
    ink(boat,tn('fin-passive-rate').replace('当前时薪净额：',''));ink(deed,tn('fin-loan-status').replace(/^.*?·\s*/,'').replace('当前',''));
    ink(shop,g.name+'　'+yn(m?.price)+'　'+tn('fin-sel-chg'));
    ink(guild,'灯下议事');ink(cycle,purgeMark(tn('fin-macro-badge')).split('：').pop());
    set(one('span',news),tn('fin-gazette-text'));
    set(one('b',news),crisis?'银根紧缩 · '+tn('fin-crisis-ticks'):'九 州 邸 报');
    set(one('small',news),purgeMark(tn('fin-sector-hot')));
    const history=(m?.history||[]).slice(-35),lo=Math.min(...history),hi=Math.max(lo+1,...history);
    const path=history.map((v,i)=>(i?'L':'M')+(i*416/Math.max(1,history.length-1)).toFixed(1)+' '+(71-65*(v-lo)/(hi-lo)).toFixed(1)).join(' ');
    if(path&&path!==market.dataset.path){
      market.dataset.path=path;market.innerHTML='<svg viewBox="0 0 416 80" preserveAspectRatio="none"><path d="'+path+'L416 80 H0Z" fill="#ffb94820"/><path d="'+path+'" fill="none" stroke="#ffcb71" stroke-width="2"/></svg>'
    }
    return
  }
  set(one('small',title),'现银 '+tn('fin-cash')+' 元宝');
  if(at===1){
    set(one('b',buyHere),g.name);set(one('span',buyHere),'交易台　'+yn(m.price)+'　'+tn('fin-sel-chg')+'　›');
    for(const node of all('[data-good-id]',original)){
      if(node.tabIndex<0){node.tabIndex=0;node.setAttribute('role','button')}
      node.toggleAttribute('data-current',node.dataset.goodId===selectedGoodId)
    }
  }else if(at===5){
    const long=PROFILE.holdings?.[g.id],short=PROFILE.finance?.shorts?.[g.id];
    set(one('b',brief),g.name);set(one('em',brief),tn('fin-sel-style'));
    set(one('span',brief),yn(m.price)+'　'+tn('fin-sel-chg'));
    set(one('small',brief),tn('fin-sel-sub'));
    set(one('b',holdings),'持有 '+yn(long?.qty)+' 批  ·  成本 '+yn(Math.round(long?.avgCost||0))+'  ·  浮盈亏 '+signed(Math.round((long?.qty||0)*(m.price-(long?.avgCost||0)))));
    set(one('span',holdings),short?.qty?'空仓 '+yn(short.qty)+' 批  ·  均价 '+yn(Math.round(short.avgPrice))+'  ·  浮盈亏 '+signed(Math.round(short.qty*(short.avgPrice-m.price))):'暂无空仓');
    for(const b of side.children)b.setAttribute('aria-pressed',String(b.dataset.trade===selectedTradeMode));
    updateQuote()
  }
 }

 function open(i,retrace=false,withoutFx=false){
  if(i===at&&!withoutFx)return;
  const old=at;cancel();
  if(!retrace){
    if(i===-1)trail.length=0;
    else if(trail.includes(i))trail.splice(trail.indexOf(i));
    else trail.push(at)
  }
  const past=old>=0&&(old===5?desk:parts[old]);
  if(past)past.dataset.y=past.scrollTop;
  at=i;foyer.hidden=i!==-1;plate.hidden=i===-1;desk.hidden=i!==5;
  host.dataset.teller=i<0||i===5?'1':String(i);
  host.dataset.chamber=String(i);
  for(const [n,e] of parts.entries())e.toggleAttribute('data-ledger',i===n);
  set(one('b',title),headings[i]||'');
  set(one('span',lamp),trail.at(-1)>=0?'回'+headings[trail.at(-1)]:'回钱庄');
  balance.hidden=![1,5].includes(i);orders.hidden=balance.hidden;
  const area=i===5?desk:parts[i];
  if(i===5){amount.value=native.value;ab.show()}
  if(i===3)set($('order-stock92'),'当前标的 '+good().name+' · 现价 '+v().price.toLocaleString());
  if(host.offsetWidth){renderFinanceView();tick()}
  if(i>=0){
    area.scrollTop=retrace?Number(area.dataset.y)||0:0;
    if(!withoutFx){
      animate(plate,[{clipPath:'inset(31% 27% 34% 23% round 48%)',opacity:.28},{clipPath:'inset(0 0 0 0 round 0%)',opacity:1}],old===-1?498:0);
      animate(area,[{opacity:0,translate:'0 32px',rotate:'x 15deg'},{opacity:1,translate:'0 0',rotate:'x 0deg'}],365,{delay:old===-1?150:0,fill:'backwards'});
      lamp.focus({preventScroll:true})
    }
  }else if(old!==-1){
    animate(foyer,[{opacity:.12,scale:1.12},{opacity:1,scale:1}],320);
    [book,shop,vault,deed,boat,shop][old]?.focus?.({preventScroll:true})
  }
 }
 function back(){
   if(armed){cancel();mark.focus({preventScroll:true});return true}
   if(at<0)return false;
   open(trail.pop()??-1,true);return true
 }
 function positions(){
   open(1);
   const own=one('[data-own]',$('bank91-stock'));
   if(own?.getAttribute('aria-pressed')!=='true')own?.click()
 }
 Passage140.gesture(vault,{
   allow:()=>place===k&&at===-1,
   move:p=>{const turn=clamp(p.dx*.54-p.dy*.35,-81,81);trigger.style.setProperty('--handle',turn+'deg');glow.style.setProperty('--shine',Math.abs(turn)/105)},
   end:(p,ok)=>{trigger.style.removeProperty('--handle');glow.style.removeProperty('--shine');if(ok&&Math.hypot(p.dx,p.dy)>30)open(2)}
 });
 const stock=$('fin-market-list');
 stock.addEventListener('click',e=>{if(e.target.closest('[data-good-id]')&&at===1)open(5)});
 stock.addEventListener('keydown',e=>{if(['Enter',' '].includes(e.key)){const s=e.target.closest('[data-good-id]');if(s){e.preventDefault();s.click()}}});
 retreat140.finance=back;
 sampleState(k,tick,['fin-cash','fin-net-worth','fin-sel-chg','fin-pos-info','fin-gazette-text','fin-order-count','fin-trade-preview',legacy,'fin-deposit-amt']);
 sceneCallbacks.push((next,last,returning)=>{
  if(next!==k){if(last===k)cancel();return}
  if(!returning&&last!==k)trail.length=0;
  open((returning||last===k)?at:-1,true,true)
 })
}
setup.push(goldfish140);


/* Single source for roster queries. We receive the post-filtered list from
   the game's existing collection reader, before it is split into DOM pages. */
const cabinets140=new Map();
function receiveShelf(k,list){
 const slot=cabinets140.get(k)||{};
 slot.items=list;
 cabinets140.set(k,slot);
 slot.request?.()
}
function selection140(key){
 let cursor=0,chosen=null;
 const slot=cabinets140.get(key)||{};cabinets140.set(key,slot);
 let stamp='';
 const list=()=>slot.items||[];
 function rotate(n){
    const units=list(),l=units.length;if(!l)return;
    cursor=(n%l+l)%l;chosen=units[cursor]?.id??null;
    slot.paint?.()
 }
 function follow(){
   if(place!==key)return;
   let arr=list(),now=slot.query?.()||'';
   cursor=now===stamp?Math.max(0,arr.findIndex(p=>p.id===chosen)):0;
   stamp=now;
   chosen=arr[cursor]?.id??null;slot.paint?.()
 }
 slot.request=nextTick(follow);hook(key,()=>slot.request());
 return {slot,list,rotate,follow,idx:()=>cursor,current:()=>list()[cursor],step:d=>rotate(cursor+d)}
}
function query140({key,mount,origin,fields=[],after,more,extra}){
 const el=h('div','seek140');
 const search=h('div','seek-field'),needle=h('span','seek-glass',svg('<circle cx="13" cy="13" r="9"/><path d="M20 20L29 29"/>'));
 const x=button('seek-reset',icon('close'),reset); x.setAttribute('aria-label','清除搜索和筛选');
 const input=$(origin);
 
 const tags=h('div','seek-tools'),layer=h('div','seek-menu');layer.hidden=true;layer.dataset.interrupt='';
 const count=button('seek-count','<b></b><span></span>',()=>jump());
 const dial=h('input','seek-turn');dial.type='number';dial.min='1';dial.hidden=true;dial.inputMode='numeric';dial.setAttribute('aria-label','跳至第几个结果');
 const funnel=button('seek-filter',svg('<path d="M3 7h26L19 17v8l-6 3V17Z"/>')+'<span>筛选</span>',()=>open(layer.hidden));
 layer.setAttribute('aria-label','筛选条件');funnel.setAttribute('aria-expanded','false');
 const filters=[];
 function wireFields(){for(const [id,label] of fields){
   const src=$(id);if(!src||filters.includes(src))continue;
   src.setAttribute('aria-label',label);const box=h('label','','<span>'+label+'</span>');box.append(src);tags.append(box);
   src.addEventListener('change',sync);filters.push(src)
 }}
 wireFields();
 if(filters.length!==fields.length){
   const watcher=listen(search,()=>{wireFields();if(filters.length===fields.length)watcher.disconnect()});
   window.addEventListener('load',wireFields,{once:true})
 }
 const current=()=>filters.filter(s=>s.id==='atlas-mode'?s.value!=='5p':s.value&&!['all','0'].includes(s.value)).length;
 const choose=button('seek-ok','看结果',()=>open(false));
 const again=button('seek-again','清空条件',reset);
 function reset(){
   for(const f of filters)f.selectedIndex=0;
   input.value='';
   input.dispatchEvent(new Event('input',{bubbles:true}));sync();
 }
 function open(v){
    layer.hidden=!v;funnel.setAttribute('aria-expanded',String(v));mount.toggleAttribute('data-filter',v);
    if(v){
      animate(layer,[{translate:'0 -6%',opacity:.25},{translate:'0 0',opacity:1}],265);
      (filters[0]||choose).focus({preventScroll:true})
    }else funnel.focus({preventScroll:true})
 }
 function sync(){
   let n=current();
   x.hidden=!input.value&&!n;set(one('span',funnel),n?'筛选 '+n:'筛选');
   
 }
 function jump(){
   if(!amount)return;dial.hidden=false;count.hidden=true;
   dial.value=pos+1;dial.select();dial.focus({preventScroll:true})
 }
 let amount=0,pos=0;
 function done(commit){
   if(dial.hidden)return;
   dial.hidden=true;count.hidden=false;
   if(commit&&Number.isFinite(dial.valueAsNumber)&&dial.valueAsNumber>=1)more?.(clamp(Math.floor(dial.valueAsNumber)-1,0,amount-1))
 }
 dial.onblur=()=>done(true);dial.onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();done(true)}};
 input.addEventListener('input',sync);input.autocomplete='off';input.spellcheck=false;
 input.onkeydown=e=>{if(e.key==='Enter'&&!e.isComposing){input.blur();if(!layer.hidden)open(false)}};
 const actions=h('div','seek-actions');actions.append(again,choose);
 search.append(needle,input,x);el.append(search,funnel,count,dial);
 if(extra)el.append(extra);
 layer.append(tags,actions);mount.append(el,layer);
 sync();
 return {
   input,el,funnel,tags,layer,sync,open,filters,
   query:()=>[input.value,...filters.map(f=>f.value)].join('∥'),
   update(i,n){
     pos=i;amount=n;dial.max=Math.max(n,1);count.disabled=!n;
     set(one('b',count),n?i+1:0);set(one('span',count),'/ '+n);
     count.setAttribute('aria-label','第 '+(n?i+1:0)+' 项，共 '+n+' 项，点此跳转');
     set(choose,'查看 '+n+' 项');sync()
   },
   close(){
     if(!dial.hidden){done(false);return true}
     if(!layer.hidden){open(false);return true}
     if(D.activeElement===input){input.blur();return true}
     return false
   },reset
 }
}


function gallery140(key){
 const owned=key==='owned',prefix=owned?'owned':'hero',home=$(owned?'view-owned':'view-heroes');
 const house=stage140(key,owned?'puppet140':'mirrors140'),stage=h('div','legends140');
 const {slot,list,idx,current,rotate,step,follow:reload}=selection140(key);
 const medium=h('div','legend-scene');
 const gate=button('legend-portrait','<img draggable="false" alt=""><i></i><span></span>',detail);
 gate.dataset.spin='';gate.dataset.vanish='';const art=one('img',gate);
 const facts=h('div','legend-words','<em></em><b></b><span></span><small></small>');
 facts.setAttribute('aria-live','polite');
 const hold=h('div','legend-skills');
 const support=h('div',owned?'playbill140':'lilies140',owned?'<u></u><i class="playbill-cornice"></i><i class="playbill-back"></i><i class="playbill-foot"></i>':'');
 support.dataset.support=key;support.append(hold);
 hold.setAttribute('role','group');hold.setAttribute('aria-label',owned?'戏牌架上的技能':'莲灯上的技能');
 let skillOrigin=null;
 function landSkill(entry,index,skill){
    skillOrigin=entry;
    detail();
    const node=all('#hero-modal-body>.space-y-2>div.p-3:has(>.leading-relaxed)')[index];
    if(!node)return;
    node.dataset.here='';node.tabIndex=-1;
    requestAnimationFrame(()=>{
       if($('hero-modal').classList.contains('hidden')||!node.isConnected)return;
       node.focus({preventScroll:true});node.scrollIntoView({block:'center',inline:'nearest',behavior:'instant'});
       animate(node,[{opacity:.62,translate:'0 6%'},{opacity:1,translate:'0 0'}],280)
    })
 }
 const action=button('legend-act','<b></b><small></small>',primary);
 const read=button('legend-read','<b>武将详情</b><span>技能与身世</span>',detail);
 const far=button('legend-far','<b>'+(owned?'群英谱':'我的武将')+'</b><span></span>',()=>route(owned?'heroes':'owned',far));
 const second=button('legend-arm','<b>'+(owned?'天牢':'二战六人')+'</b><span></span>',()=>{
   if(owned){one('[data-pr-open]',home)?.click();return}
   click('front-six-jump');seek.sync()
 });
 const center=h('div','legend-rest');
 const targets=h('div','legend-flanks');
 const hinge=h('div','legend-track');
 const page=d=>button('legend-turn '+(d<0?'past':'future'),icon('arrow'),()=>move(d));
 const before=page(-1),after=page(1);
 before.setAttribute('aria-label','上一位武将');after.setAttribute('aria-label','下一位武将');
 const halo=h('div','legend-ring',carillon()),pool=h('div','legend-shadow');
 const hint=h('aside','legend-tips','<span></span>');hint.setAttribute('role','status');
 const clear=button('legend-all','重置全部条件',()=>{seek.reset();if(owned){one('[data-owned-filter=all]',home)?.click();resetFilter('all')}});
 hint.append(clear);hint.hidden=true;center.append(gate,halo,pool,before,after);stage.append(center,targets,hinge,facts,support,action,read);medium.append(stage);house.append(medium,far,second,hint);
 const specs=owned?[['faction','势力'],['quality','品质']]:[['faction','势力'],['quality','品质'],['stype','技能类型'],['hp','体力上限'],['gender','性别'],['arch','定位'],['own','获取途径']];
 const seek=query140({key,mount:house,origin:prefix+'-search',fields:specs.map(([field,name])=>[prefix+'-'+field+'-filter',name]),more:rotate});
 seek.input.placeholder='姓名、技能、编号';seek.input.setAttribute('aria-label',owned?'搜索已有武将':'搜索群英谱');
 const scope=h('div','legend-view');let tab='all';
 function resetFilter(q){
    tab=q;
    for(const b of scope.children)b.setAttribute('aria-pressed',String(b.dataset.group===q))
 }
 if(owned){
   const raw=all('button[data-owned-filter]',home);
   for(const b of raw){
    const z=b.dataset.ownedFilter;
    const opt=button('legend-type',({all:'全部',purchased:'招募所得',starter:'初始武将'})[z],()=>{resetFilter(z);b.click()});
    opt.dataset.group=z;scope.append(opt)
   }
   seek.tags.prepend(scope);resetFilter('all');
   one('.seek-again',seek.layer).addEventListener('click',()=>scope.firstElementChild?.click())
 }
 let fingerprint='',flash=0;
 const keyOf=m=>m.inkForm137?1174137:m.id;
 const imageOf=(img,hero)=>{
    const u=getHeroPortrait(hero);
    if(img.getAttribute('src')!==u){img.removeAttribute('data-failed');img.src=u}
    img.onerror=()=>{img.dataset.failed='';img.removeAttribute('src')};
    img.setAttribute('alt','')
 };
 const companions=Array.from({length:owned?4:6},(_,j)=>{
   const close=j%2?-1:1,d=(Math.floor(j/2)+1)*close;
   const item=button('legend-echo','<i><img draggable="false" alt=""><u></u></i><span></span>',()=>move(d));
   item.dataset.orbit=j;targets.append(item);
   return {item,d,img:one('img',item),name:one('span',item)}
 });
 const ringChanger=Passage140.rotor(halo,{count:()=>list().length,value:idx,perTurn:18,
  enabled:()=>place===key&&seek.layer.hidden&&list().length>1,range:[.36,.57],
  preview(i,angle,changed){halo.style.setProperty('--swivel',angle+'deg');if(changed)set(one('span',gate),list()[i]?.n||'')},
  commit:rotate,restore(){halo.style.removeProperty('--swivel');set(one('span',gate),owned?'轻点查看武将':'入镜看详情')}
 });
 const drag=stepper(gate,0,move,()=>place===key&&list().length>1&&seek.layer.hidden);
 gate.onkeydown=e=>{const n={ArrowLeft:-1,ArrowRight:1,PageUp:-7,PageDown:7}[e.key];if(n){e.stopPropagation();e.preventDefault();move(n)}};
 function move(dir){if(list().length<2)return;step(dir);sweep(dir)}
 function sweep(d){
   animate(one('i',gate),[{opacity:.95,translate:(d>0?-30:30)+'% 0'},{opacity:0,translate:'0 0'}],406);
   animate(facts,[{opacity:.25,translate:'0 9px'},{opacity:1,translate:'0 0'}],260);
   animate(halo,[{rotate:-24*Math.sign(d)+'deg'},{rotate:'0deg'}],370)
 }
 function detail(){
   const c=current();if(!c)return;
   openHeroModal(keyOf(c));
   $('hero-modal').dataset.gallery=key
 }
 function primary(){
    const hero=current();if(!hero)return;
    const id=hero.inkForm137?1174:hero.id;
    if(!isHeroUnlocked(id)){detail();return}
    if(HeroPrison.banned(id)){HeroPrison.open(id);return}
    Orders86.picker(keyOf(hero))
 }
 function repaint(){
   if(place!==key)return;
   const items=list(),n=items.length,c=items[idx()];
   hint.hidden=!!c;stage.hidden=!c;seek.update(idx(),n);
   if(!owned)set(one('b',second),tn('front-six-jump'));
   set(one('span',far),owned?'查找与招募':PROFILE.unlockedIds?.length+' 位已拥有');
   set(one('span',second),owned?'查看被禁武将':seek.input.value.trim()==='二战'?'恢复图鉴':'直达专辑');
   if(!c){set(one('span',hint),owned?'武将库里没有符合条件的武将':'没有找到符合条件的武将');fingerprint='';return}
   const id=c.inkForm137?1174:c.id,q=getHeroQuality(c),active=isHeroUnlocked(id),locked=HeroPrison.banned(id);
   const status=active?'已拥有':getHeroUnlockStatus(c);
   set(one('b',action),active?(locked?'前往天牢':'点将出战'):status.canFreeClaim?'领取武将':status.canBuy?'查看招募':'解锁条件');
   set(one('small',action),active?(locked?'暂不可出战':'点将卡确认后消耗'):status.rule?.label||'查看详情');
   const signature=[keyOf(c),n,tab,idx(),active,seek.query(),q.label].join('-');
   if(fingerprint===signature)return;fingerprint=signature;
   before.hidden=after.hidden=n<2;targets.hidden=n<2;
   house.style.setProperty('--tint',q.color||'#93f1fa');
   imageOf(art,c);gate.dataset.hid=id;
   set(one('span',gate),owned?'轻点查看武将':'入镜看详情');gate.setAttribute('aria-label','查看 '+c.n+' 详情，可左右切换');
   set(one('b',facts),c.n);set(one('em',facts),q.label+'　'+c.hp+' 血');
   set(one('span',facts),(FACTION_MAP[c.f]?.name||'群雄')+' · '+c.t);
   set(one('small',facts),'№ '+id+'　'+(active?'已拥有':'未拥有'));
   facts.toggleAttribute('data-long',Array.from(c.n).length>8);
   const skills=c.s||[];hold.replaceChildren();
   support.dataset.total=String(skills.length);
   support.toggleAttribute('data-two',skills.length>4);
   support.toggleAttribute('data-many',skills.length>6);
   support.style.setProperty('--units',Math.min(6,skills.length));
   support.style.setProperty('--seats',skills.length<=4?skills.length:3);
   support.hidden=!skills.length;
   for(const [index,s] of skills.entries()){
     const entry=button('legend-skill','<i aria-hidden="true"></i><span class="chisel"><small></small><b></b></span>',()=>landSkill(entry,index,s));
     entry.dataset.seat=String(index);
     entry.dataset.letters=String(Array.from(s.n).length);
     entry.toggleAttribute('data-epic',Array.from(s.n).length>5);
     entry.toggleAttribute('data-long',Array.from(s.n).length>4);
     entry.style.setProperty('--phase',(-index*.74)+'s');
     entry.style.setProperty('--roll',(3.2+index*.48)+'s');
     entry.setAttribute('aria-label',(SKILL_TYPE_MAP[s.st]?.name||'技能')+' '+s.n+'，查看技能说明');
     set(one('b',entry),s.n);set(one('small',entry),SKILL_TYPE_MAP[s.st]?.name||'技能');
     if(getBaseEff(s.e).startsWith('neg_'))entry.dataset.harm='';
     hold.append(entry);
     animate(entry,owned?[
       {transform:'perspective(520px) rotateX(-85deg)',opacity:.15},
       {transform:'perspective(520px) rotateX(7deg)',opacity:1,offset:.75},
       {transform:'perspective(520px) rotateX(0deg)'}
     ]:[{opacity:0,transform:'translateY(20%) scale(.83)'},{opacity:1,transform:'translateY(0) scale(1)'}],owned?404:455,{delay:40*index,fill:'backwards'})
   }
   hold.hidden=!skills.length;
   const visited=new Set([idx()]);
   for(const {item,d,img,name} of companions){
      const j=(idx()+d+n*3)%n;
      item.hidden=visited.has(j);if(item.hidden)continue;
      visited.add(j);const m=items[j];
      imageOf(img,m);set(name,m.n);
      item.setAttribute('aria-label','切换到 '+m.n);
      item.style.setProperty('--halo',getHeroQuality(m).color||'#91fff2')
   }
 }
 slot.query=()=>seek.query()+'|'+tab;slot.paint=repaint;
 sceneCallbacks.push((to,from)=>{
    if(from===key&&to!==from){ringChanger.abort();drag.abort();if(!seek.layer.hidden)seek.open(false)}
    if(to===key)slot.request()
 });
 retreat140[key]=()=>seek.close();
 listen($('hero-modal'),()=>{if(place===key){if($('hero-modal').classList.contains('hidden')){const focus=skillOrigin?.isConnected?skillOrigin:gate;skillOrigin=null;focus.focus({preventScroll:true});repaint()}}},attr);
}
setup.push(()=>gallery140('heroes'),()=>gallery140('owned'));


/* The ticket window and the scenic interlude share one image and the same clock.
   Draw lights, clock, fountains, lanterns and the water instead of a mirrored loop. */
function drawLake140(ctx,im,{time:t,view,window:win,plane,low,still,desktop},sky){
 const {x,y,w,h}=view,W=im.naturalWidth,H=im.naturalHeight;
 const pi=Math.PI*2,mod=x=>x-Math.floor(x),j=i=>mod(Math.sin(i*453.3+94.44)*21874.2);
 const rate=low||desktop,expanded=sky?.naturalWidth>0;
 ctx.save();
 ctx.translate(x,y);ctx.scale(w/W,h/H);
 const left=(win.x-x)*W/w,top=(win.y-y)*H/h,right=left+win.w*W/w,bottom=top+win.h*H/h;
 const bg=ctx.createLinearGradient(0,Math.min(-620,top),0,Math.max(bottom,1470));
 bg.addColorStop(0,'#000713');bg.addColorStop(.3,'#012555');bg.addColorStop(.7,'#032a4e');bg.addColorStop(1,'#010b20');
 ctx.fillStyle=bg;ctx.fillRect(left-3,top-3,right-left+6,bottom-top+6);
 if(top<-.5||left<-.5||right>W+.5){
    const start=Math.min(top,0);
    if(expanded&&top<-.5){
       const cloud=Math.max(H*1.21,-top);
       ctx.drawImage(sky,0,0,sky.naturalWidth,610,0,-cloud,W,cloud+2)
    }
    ctx.fillStyle='#dbeafb';
    for(let k=0;k<224;k++){
      const a=left+j(k+4)*(right-left),b=start+j(k+988)*(492-start);
      ctx.globalAlpha=.5+.35*Math.sin(k*15+t*(.5+j(k+7)));
      ctx.beginPath();ctx.arc(a,b,.44+1.75*j(k+18),0,pi);ctx.fill()
    }
    ctx.globalAlpha=1
 }
 ctx.imageSmoothingEnabled=true;ctx.imageSmoothingQuality=desktop?'medium':'low';
 ctx.drawImage(im,0,0);
 if(top<-.5){
   const seam=ctx.createLinearGradient(0,-43,0,51);seam.addColorStop(0,'#03173900');seam.addColorStop(.45,'#00215ed1');seam.addColorStop(1,'#03173900');
   ctx.fillStyle=seam;ctx.fillRect(0,-44,W,97)
 }
 function blink(cx,cy,size,color,a){
   const g=ctx.createRadialGradient(cx,cy,0,cx,cy,size);
   g.addColorStop(0,color);g.addColorStop(1,'rgba(112,41,4,0)');
   ctx.globalAlpha=a;ctx.fillStyle=g;ctx.fillRect(cx-size,cy-size,size*2,size*2)
 }
 ctx.save();ctx.globalCompositeOperation='lighter';
 for(const [a,b,n] of [[1117,319,36],[372,502,29],[710,526,23],[1296,503,29],[1560,301,37],[1382,540,78],[389,83,98],[1491,95,42],[75,563,39],[1460,595,68]]){
   blink(a,b,n,a===389||a===1560?'#6abbff':'#ffbc50',.24+.18*Math.cos(t*1.65+a))
 }
 // Far mountains and the bridge remain still. Droplets accelerate through the
 // rock face, throw off fine spray at the bottom and leave short lived mist.
 const falls=[[304,397,496,23,7],[487,489,553,11,7],[158,596,653,29,4],[812,583,622,11,-14],[1388,418,492,27,-12]];
 for(let k=0;k<falls.length;k++){
   const [ox,oy,Y,s,lean]=falls[k];if(ox+30<left||ox-30>right)continue;
   ctx.strokeStyle='#c0f2ff';ctx.lineCap='round';
   for(let n=0;n<(rate?9:15);n++){
     const i=k*17+n,q=mod(t*(1.36+.42*j(i+7))+j(i+54)),u=j(i+13);
     const a=q*q,b=Math.min(1,a+.03+.09*q),lx=ox+(u-.5)*s;
     ctx.lineWidth=.8+1.85*u;ctx.globalAlpha=.13+.28*q;ctx.beginPath();
     ctx.moveTo(lx+lean*Math.sqrt(a),oy+(Y-oy)*a);ctx.lineTo(lx+lean*Math.sqrt(b),oy+(Y-oy)*b);ctx.stroke();
     if(k===2||k===3){const v=mod(t*(.98+u)+j(i+406));ctx.globalAlpha=.62*(1-v);ctx.fillStyle='#dcf9ff';
       ctx.fillRect(lx+lean+(u-.5)*v*s*1.65,Y+v*1.8-v*(1-v)*32,1.3+u,1+u)}
   }
 }
 // Moving pinpoints in the river. The golden reflections narrow at the far bank.
 ctx.fillStyle='#ffedac';
 for(let i=0;i<(rate?106:236);i++){
   const u=j(29+i),phase=mod(j(i+134)+t*(.17+.23*j(i+1323))),col=[42,162,369,680,847,1131,1290,1455,1553][i%9],dir=i%2===0?-1:1;
   const X=col+(j(i)-.5)*(43+97*u)+Math.sin(u*22+t)*11+dir*phase*13,Y=668+u*273+phase*(3+u*6);
   if(X<left-26||X>right+26)continue;
   ctx.globalAlpha=Math.sin(phase*Math.PI)*(.27+u*.52);
   ctx.fillStyle=col===847||i%5===1?'#83dfff':'#ffdf7a';
   ctx.fillRect(X,Y,(.36+u)*(.69+9*j(i+72))*(1.22-.7*Math.cos(phase*pi)),.6+u*1.54)
 }
 ctx.restore();
 // A physical wheel of brass arcs and spokes turning behind the foreground roof.
 ctx.save();ctx.beginPath();ctx.moveTo(1464,447);ctx.lineTo(1466,315);ctx.lineTo(1612,326);ctx.lineTo(1612,481);ctx.lineTo(1541,481);ctx.lineTo(1514,424);ctx.lineTo(1503,441);ctx.lineTo(1464,447);ctx.closePath();ctx.clip();
 ctx.translate(1530,421);ctx.scale(.92,1);ctx.rotate(t*.115);ctx.strokeStyle='#825027';ctx.lineWidth=5;ctx.fillStyle='#58341b';ctx.globalAlpha=.85;
 ctx.beginPath();ctx.arc(0,0,59,0,pi);ctx.stroke();
 for(let i=0;i<12;i++){
    ctx.rotate(pi/12);ctx.fillRect(-2.4,8,4.8,52);ctx.fillStyle='#f5c078';ctx.fillRect(-2.3,11,1.5,48);
    ctx.fillRect(-3,54,6,6);ctx.fillStyle='#58341b'
 }
 ctx.restore();
 // Paper lanterns hang upright with a slight wind tilt. Independent bob, ember,
 // hoop ribs, reflected glow, and distance give a real sense of travel.
 function lantern(a,b,s,c){
   if(a<left-100||a>right+100||b<top-60||b>bottom+60)return;
   ctx.save();ctx.translate(a,b);ctx.rotate(Math.sin(c+t*.71)*.108);ctx.scale(s,s);
   blink(0,3,63,'#ff991f',.48);
   const g=ctx.createLinearGradient(0,-18,0,18);g.addColorStop(0,'#ff9041');g.addColorStop(.42,'#ec5b18');g.addColorStop(.79,'#ffe075');g.addColorStop(1,'#fff5aa');
   ctx.globalAlpha=.95;ctx.fillStyle=g;ctx.strokeStyle='#ffd971';ctx.lineWidth=1;
   ctx.beginPath();ctx.moveTo(-14,-14);ctx.quadraticCurveTo(-6,-20,13,-15);ctx.quadraticCurveTo(16,1,8,13);ctx.lineTo(-8,13);ctx.quadraticCurveTo(-16,1,-14,-14);ctx.fill();ctx.stroke();
   ctx.strokeStyle='#fff2a4';ctx.lineWidth=.8;ctx.globalAlpha=.55;
   for(const f of [-.72,.3,.87]){ctx.beginPath();ctx.moveTo(14*f,-15);ctx.quadraticCurveTo(14*f,0,8*f,12);ctx.stroke()}
   ctx.globalAlpha=1;ctx.fillStyle='#af3816';ctx.beginPath();ctx.ellipse(0,13.6,8.1,2.2,0,0,pi);ctx.fill();
   ctx.fillStyle='#ffe590';ctx.beginPath();ctx.ellipse(0,13.7,7.2,1.73,0,0,pi);ctx.fill();
   blink(0,10,20,'#fff891',.55+.17*Math.sin(7*t+c));ctx.restore()
 }
 for(let n=0;n<23;n++){
   const u=j(n+83),c=n*2.686,q=mod(j(n+208)+t*(.01+.019*u)),k=n%4===0?.59+j(n+1)*.33:.18+j(n)*.45;
   const a=W*(k+.09*(q-.5)+.019*Math.sin(n+t*.42)),b=(1-q)*538-89+Math.sin(t*(.28+.1*u)+c)*6;
   const size=(.19+u*u*(n%6===1?1.47:.84))*clamp(Math.min(q,1-q)*11,0,1);
   if(size>.07&&Math.hypot(a-398,b-80)>61)lantern(a,b,size,c)
 }
 if(bottom>H+.5&&expanded){
   const length=Math.max(H*1.34,bottom-H);
   ctx.drawImage(sky,0,1101,sky.naturalWidth,sky.naturalHeight-1101,0,H-1,W,length+2);
   const seam=ctx.createLinearGradient(0,H-42,0,H+61);
   seam.addColorStop(0,'#04244800');seam.addColorStop(.41,'#04305bbd');seam.addColorStop(1,'#04244800');
   ctx.fillStyle=seam;ctx.fillRect(0,H-42,W,105);
   ctx.globalCompositeOperation='lighter';
   for(let n=0;n<180;n++){
      const u=j(n),p=mod(j(n+69)+t*.052);
      const ox=mod(u+.012*Math.sin(t*.53+17*n)),F=Math.sin(p*40+u*7+t);
      ctx.globalAlpha=Math.sin(p*Math.PI)*.38;ctx.fillStyle=(u>.18&&u<.27||u>.77&&u<.85)?'#ffab46':'#3baffb';
      ctx.fillRect(W*ox,H-49+(length+49)*p,8+29*j(n+145)+5*F,1+2.2*j(n+827))
   }
   for(const x of [.084,.916])blink(W*x,H+length*.856,124,'#ffa131',.26+.16*Math.sin(x+t*2.5))
 }else if(bottom>H+.5){
   const edge=ctx.createLinearGradient(0,H-95,0,H+50);edge.addColorStop(0,'#041e4000');edge.addColorStop(1,'#032345');
   ctx.globalAlpha=1;ctx.fillStyle=edge;ctx.fillRect(0,H-95,W,146);
   const deep=ctx.createLinearGradient(0,H+50,0,bottom+70);deep.addColorStop(0,'#032345');deep.addColorStop(1,'#01091f');
   ctx.fillStyle=deep;ctx.fillRect(0,H+49,W,Math.max(0,bottom-H));
   for(let n=0;n<280;n++){
     const u=j(n),p=mod(j(n+69)+t*.047);
     ctx.globalAlpha=(1-p)*.39;ctx.fillStyle=n%3===0?'#e5ac5f':'#71c9ef';ctx.fillRect(W*u,H-49+(bottom-H+50)*p,7+32*j(n+145),1.7+2.2*j(n+827))
   }
 }
 if(left<-.5||right>W+.5){
   for(const d of [-1,1]){
     const start=d===-1?0:W,g=ctx.createLinearGradient(start-d*140,0,start,0);g.addColorStop(0,'#020b1c00');g.addColorStop(1,'#020c23');
     ctx.fillStyle=g;ctx.globalAlpha=1;ctx.fillRect(start-d*142,top,d*148,bottom-top);
   }
 }
 ctx.restore()
}

function nightLake140(key,house,glass){
 const moving=h('canvas','rail-water');
 glass.prepend(moving);
 glass.setAttribute('aria-label','望向窗外，欣赏湖城全景');
 glass.setAttribute('aria-haspopup','dialog');glass.setAttribute('aria-controls','lake140');
 const lens=h('span','rail-viewfinder',svg('<path d="M4 10V6h6m12 0h6v5m0 10v5h-6m-12 0H4v-5"/><circle cx="16" cy="16" r="6"/>')+'<b>看全景</b>');
 glass.append(lens);
 const whole=h('dialog','rail-film');whole.id='lake140';
 whole.setAttribute('aria-label','湖城夜游');whole.setAttribute('aria-describedby','lake-moves');whole.dataset.inkOff='';whole.dataset.noArt='';
 const sign=h('nav','rail-view-nav');
 const end=button('lake-leave',icon('arrow')+'<span>回到车厢</span>',()=>optic.exit());
 const fit=button('lake-fit',svg('<path d="M3 13V6h7m12 0h7v7m0 6v7h-7m-12 0H3v-7M9 12l5 4 5-6 6 10H7Z"/>')+'<span>看全图</span>',()=>optic.fit());
 const guide=h('p','rail-view-guide',matchMedia('(pointer:coarse)').matches?'拖动看两岸　·　双指缩放　·　轻触返回':'拖动看两岸　·　滚轮缩放　·　轻点或 Esc 返回');guide.id='lake-moves';
 sign.append(end,fit);whole.append(sign,guide);D.body.append(whole);
 let idle=0;
 function reveal(long=false){
   clearTimeout(idle);whole.toggleAttribute('data-rest',false);
   idle=setTimeout(()=>whole.toggleAttribute('data-rest',true),long?3850:2180)
 }
 whole.addEventListener('focusin',()=>reveal(true));
 whole.addEventListener('pointermove',e=>{if(!e.buttons&&e.pointerType!=='touch')reveal(false)},{passive:true});
 whole.addEventListener('keydown',e=>{if(e.key!=='Escape')reveal(true)});
 whole.addEventListener('pointerdown',()=>reveal(false),{passive:true});
 const sky=new Image();
 const optic=Passage140.aperture({
    frame:glass,screen:whole,canvas:moving,src:artUrl('lake'),draw:(ctx,im,opt)=>drawLake140(ctx,im,opt,sky),reduce:silent,low:modest,
    valid:()=>place===key&&enabled()&&!window.__WSS_TITLE_ACTIVE,
    blocked:()=>!one('.seek-menu',house).hidden||!!one('dialog[open],[data-travel]'),
    changed(z,min,busy){
      if(!whole.open)return;
      const cover=z<=min+.015;
      set(one('span',fit),cover?'放大看':'看全图');
      fit.setAttribute('aria-pressed',String(cover));
      if(busy){clearTimeout(idle);whole.toggleAttribute('data-rest',true)}else reveal(true)
    },
    onExit(){clearTimeout(idle)}
 });
 sceneCallbacks.push((k,last)=>{if(k===key){optic.on();if(!sky.getAttribute('src'))sky.src=artUrl('lake-sky')}else if(last===key)optic.off()});
 return optic
}


function nightExpress140(){
 const key='cards',house=stage140(key,'express140'),{slot,list,idx,current,rotate,step}=selection140(key);
 const stage=h('div','rail-saloon'),glass=button('rail-glass','<div></div><i></i>');
 const map=h('div','rail-map');
 const plaque=button('rail-ticket','<b></b><span></span>',()=>seek.open(true));
 const head=h('section','rail-receipt','<small></small><b></b><p></p><em></em>');
 const actions=$('card-cat-filters'),only=$('atlas-fresh'),fresh=only.parentNode,mode=$('atlas-mode');
 const cards=h('div','rail-deck'),stack=h('div','rail-stack');
 const way=button('rail-light','<b>自定义牌堆</b><span>点亮台灯</span>',()=>click('atlasEdit81'));
 const cup=button('rail-cup','<b>玩法教程</b><span>深海学宫</span>',()=>route('rules',cup));
 const seek=query140({key,mount:house,origin:'card-search',fields:[['atlas-mode','牌堆规模']],more:rotate});
 seek.input.placeholder='牌名、效果';seek.input.setAttribute('aria-label','检索卡牌');
 const category=h('div','rail-filters');
 const counts=h('p','rail-counts');seek.tags.append(fresh,category,counts);map.append(glass);house.append(map,stage,plaque,way,cup);
 nightLake140(key,house,glass);
 const upstream=h('div','rail-rehearse','<span>上推试演</span>'+icon('arrow'));
 const march=d=>button('rail-step '+(d<0?'left':'right'),icon('arrow'),()=>move(d));
 const left=march(-1),right=march(1);left.setAttribute('aria-label','上一张牌');right.setAttribute('aria-label','下一张牌');
 const sign=h('div','rail-note','<b></b><small>左右滑动切牌 · 点牌或上推试演</small>');
 const help=h('div','rail-empty','<b>没有匹配的卡牌</b>');help.hidden=true;
 help.append(button('rail-new','重新查看全牌堆',reset));house.append(help);
 stage.append(head,cards,stack,sign);
 const positions=[-2,-1,1,2,0],nodes=[];
 let focus=null;
 const choose=(n)=>{if(n)move(n);else if(current())PaintSalon110.open(current().id)};
 for(const n of positions){
   const card=button('rail-card','<i></i><b></b><small></small>');
   card.dataset.number=n;card.style.setProperty('--n',n);card.style.setProperty('--abs',Math.abs(n));
   const img=one('i',card),label=one('b',card),note=one('small',card);
   nodes.push({n,card,img,label,note});
   cards.append(card);
   if(n){card.onclick=()=>choose(n);continue}
   focus=card;card.dataset.vanish='';card.dataset.spin='';card.append(upstream);
   Passage140.gesture(card,{
    allow:()=>place===key&&seek.layer.hidden&&!!current()&&!one('dialog[open]'),
    begin(p){p.item=current();p.H=card.offsetHeight;p.W=card.offsetWidth},
    move(p){
      const up=-p.dy>Math.abs(p.dx)*.81;
      p.test=up&&-p.dy>Math.max(26,p.H*.24);
      p.n=!up&&Math.abs(p.dx)>Math.max(24,p.W*.3)?Math.sign(-p.dx):0;
      card.style.setProperty('--xx',clamp(p.dx*.86,-p.W,p.W)+'px');card.style.setProperty('--yy',clamp(p.dy,-.65*p.H,.2*p.H)+'px');
      card.style.setProperty('--rr',clamp(p.dx/p.W*12,-17,17)+'deg');
      house.toggleAttribute('data-try',p.test);set(one('span',upstream),p.test?'松手试演':'上推试演')
    },
    end(p,ok){
      for(const a of ['--xx','--yy','--rr'])card.style.removeProperty(a);house.removeAttribute('data-try');
      set(one('span',upstream),'上推试演');
      if(ok&&p.item?.id===current()?.id){if(p.test)choose(0);else if(p.n)move(p.n)}
    },
    tap:()=>choose(0)
   });
   card.onkeydown=e=>{const s=({ArrowLeft:-1,ArrowRight:1,PageDown:5,PageUp:-5})[e.key];if(s){e.preventDefault();move(s)}}
 }
 stack.append(left,right);
 function reset(){
   only.checked=false;seek.input.value='';
   mode.value='5p'; if(one('[data-ccat=all]',actions))one('[data-ccat=all]',actions).click();
   renderCardCodex();seek.sync()
 }
 one('.seek-again',seek.layer).addEventListener('click',reset);one('.seek-reset',seek.el).addEventListener('click',reset);
 function move(d){
   if(list().length<2)return;
   step(d);
   animate(focus,[{transform:'translate3d('+Math.sign(d)*42+'%,0,-50px) rotateZ('+d*5+'deg)'},{transform:'translate3d(0,-6%,0) rotateZ(-1deg)',offset:.65},{transform:'translate3d(0,0,0)'}],328);
   animate(head,[{opacity:.12,translate:'13px 0'},{opacity:1,translate:'0 0'}],275)
 }
 function switches(){
   const raw=all('[data-ccat]',actions);
   if(category.dataset.signature===actions.textContent){
     for(const q of category.children)q.setAttribute('aria-pressed',String(q.dataset.group===cardFilterCat));
     return
   }
   category.dataset.signature=actions.textContent;
   category.replaceChildren();
   for(const src of raw){
     const c=src.dataset.ccat,choice=button('',null,()=>one('[data-ccat="'+c+'"]',actions)?.click());
     set(choice,src.textContent);choice.dataset.group=c;choice.setAttribute('aria-pressed',String(c===cardFilterCat));category.append(choice)
   }
 }
 function paint(){
   const entries=list(),c=current(),length=entries.length;
   seek.update(idx(),length);switches();
   set(one('b',plaque),mode.selectedOptions[0]?.textContent);set(one('span',plaque),'共 '+CARD_DEFS.length+' 种 · 查看配比');set(counts,tn('atlas-summary'));
   const selected=Number(only.checked)+Number(cardFilterCat!=='all')+Number(mode.value!=='5p');
   one('.seek-reset',seek.el).hidden=!selected&&!seek.input.value;set(one('span',seek.funnel),selected?'筛选 '+selected:'筛选');
   stage.hidden=!c;help.hidden=!!c;
   if(!c)return;
   const assigned=new Set();
   for(const node of [nodes.at(-1),nodes[1],nodes[2],nodes[0],nodes[3]]){
     const {n,card,img,label,note}=node,k=(idx()+length*3+n)%length;
     card.hidden=assigned.has(k);assigned.add(k);if(card.hidden)continue;
     const d=entries[k];
     img.style.cssText=CardShow.faceArt(d.id).replace(/url\((['"]?)([^)"']+)\1\)/g,(_,q,path)=>'url("'+new URL(path,D.baseURI).href+'")');
     set(label,d.name);set(note,CAT_MAP[d.cat].name);
     card.setAttribute('aria-label',(n?'切换到':'试演')+d.name);card.dataset.card=d.id
   }
   left.disabled=right.disabled=length<=1;
   set(one('small',head),CAT_MAP[c.cat].name+'　·　'+(c.series137||'万象牌谱'));
   set(one('b',head),c.name);set(one('p',head),c.desc);set(one('em',head),c.amount);
   set(one('b',sign),c.amount);head.scrollTop=0
 }
 slot.query=()=>[seek.input.value,only.checked,mode.value,cardFilterCat].join('|');
 slot.paint=paint;
 retreat140[key]=()=>seek.close();
 sceneCallbacks.push((k,last)=>{if(k===key)slot.request();else if(last===key&&!seek.layer.hidden)seek.open(false)})
}
setup.push(nightExpress140);

/* Seven suspended instruments share a catalogue. The state and payout
   stay in the original progress engine. No separate offline rewards. */
let bellStatus140={};
function carillon140(){
 const key='achievements',house=stage140(key,'winter140'),{slot,list,current,step,rotate,idx}=selection140(key);
 const seek=query140({key,mount:house,origin:'ach-search',fields:[['ach-book85','玩法'],['ach-status-filter','达成状态']],more:rotate});
 const crest=h('div','bell-bower depth140'),readout=h('div','bell-note');
 const birds=[['career','生涯'],['combat','战斗'],['collection','收集'],['finance','金融'],['gacha','招募'],['growth','成长']];
 const hue=['#7bf5ff','#ff9674','#d5a7fa','#ffe082','#92ffb4','#80bdff'];
 const cap=$('ach-status-filter'),deck=$('ach-cat-tabs');
 const lens=button('bell-hall','<b></b><small></small>',totals);
 const echo=button('bell-crown','<i></i><span></span><em></em><strong></strong><small></small>',strike);
 echo.dataset.vanish='';echo.dataset.effect='';echo.setAttribute('aria-label','敲响大钟');
 const allClaims=button('bell-temple','<b></b><span></span>',bulk);
 const top=button('bell-jade','<b></b><small></small>',ready);
 const panel=h('section','bell-inscription','<small></small><h2></h2><p></p><span></span><div><i></i><b></b></div><em></em>');
 const side=(n,s)=>{const b=button('bell-sib '+s,icon('arrow'),()=>move(n));b.setAttribute('aria-label',n===1?'下一项成就':'上一项成就');return b};
 const prev=side(-1,'prev'),next=side(1,'next');
 const nothing=button('bell-clear','显示全部成就',clear);nothing.hidden=true;
 const chimes=[];
 let stamp=0;
 for(const [i,[k,t]] of birds.entries()){
    const ch=button('bell-tone','<span><i></i></span><b>'+t+'</b><small></small>',()=>tune(k));
    ch.dataset.bell=k;
    ch.style.setProperty('--dye',hue[i]);
    ch.style.setProperty('--beat',i*-.67+'s');
    ch.style.setProperty('--time',(4.2+i*.45)+'s');
    ch.style.setProperty('--cellX',(i%3)*50+'%');ch.style.setProperty('--cellY',i>=3?'100%':'0%');
    chimes.push([ch,k,t]);crest.append(ch)
 }
 seek.input.placeholder='查找成就';seek.input.setAttribute('aria-label','查找成就');
 crest.append(echo,lens);
 readout.append(prev,panel,next,nothing);house.append(crest,readout,allClaims,top);
 function move(d){
   if(list().length<=1)return;
   step(d);
   animate(panel,[{opacity:.15,translate:d*16+'% 3%',rotate:'y '+d*20+'deg'},{opacity:1,translate:'0 0',rotate:'y 0deg'}],375)
 }
 panel.tabIndex=0;panel.setAttribute('aria-live','polite');
 panel.onkeydown=e=>{const d=({ArrowRight:1,ArrowLeft:-1,PageUp:-10,PageDown:10})[e.key];if(d){e.preventDefault();move(d)}};
 stepper(panel,1,move,()=>place===key&&seek.layer.hidden);
 function pulse(el){
    if(silent())return;
    for(const r of [one('i',echo),one('span',echo),one('em',echo)])animate(r,[{opacity:0,scale:.54},{opacity:.91,scale:1.53,offset:.22},{opacity:0,scale:5.3}],1030,{delay:[...echo.children].indexOf(r)*130,easing:'ease-out'});
    animate(one('.place-skin',house),[{transform:'translateY(0)'},{transform:'translateY(-1px)',offset:.13},{transform:'translateY(2px)',offset:.22},{transform:'translateY(0)'}],440);
    for(const [node,k] of chimes){
      const a=k===el?-15:7;
      animate(one('span',node),[{transform:'rotate(0deg)'},{transform:'rotate('+a+'deg)'},{transform:'rotate('+-a*.68+'deg)'},{transform:'rotate('+a*.43+'deg)'},{transform:'rotate('+-a*.22+'deg)'},{transform:'rotate(0deg)'}],1440,{easing:'ease-out'})
    }
 }
 const resolve=k=>one('[data-ach-cat="'+k+'"]',deck);
 function clear(){seek.filters.forEach(f=>f.selectedIndex=0);seek.input.value='';resolve('all').click();seek.sync()}
 function totals(){if(achCatFilter!=='all')resolve('all').click();else clear();pulse('all')}
 function ready(){
   if(cap.value==='ready'){clear();return}
   seek.input.value='';seek.filters[0].selectedIndex=0;cap.value='ready';resolve('all').click();seek.sync();pulse('all')
 }
 function tune(k){
    resolve(achCatFilter===k?'all':k).click();
    pulse(k);
    animate(panel,[{opacity:0,translate:'0 -14%'},{opacity:1,translate:'0 0'}],379)
 }
 function strike(){
    const a=current();
    if(performance.now()<stamp||!a)return;
    stamp=performance.now()+525;pulse(a.cat);
    if(!isAchievementClaimed(a.id)&&isAchievementDone(a)){claimAchievement(a.id);return}
    if(achCatFilter!=='all'){resolve('all').click();return}
    move(1)
 }
 function bulk(){
   if(performance.now()<stamp||!parseInt(tn('ach-stat-ready')))return;
   stamp=performance.now()+600;pulse('all');click('btn-ach-claim-all')
 }
 function paint(){
    const a=current(),units=list(),n=units.length;
    seek.update(idx(),n);
    set(one('b',lens),'全部成就　'+tn('ach-stat-total').replaceAll(' ',''));set(one('small',lens),tn('ach-player-lv')+' '+tn('ach-player-exp'));
    set(one('b',top),cap.value==='ready'?'返回全部':('待领取　'+tn('ach-stat-ready')));
    const [doneN,totalN]=tn('ach-stat-total').split('/').map(Number),rate=doneN&&totalN&&doneN*100/totalN<.1?(100*doneN/totalN).toFixed(2)+'%':tn('ach-stat-rate');
    set(one('small',top),'完成 '+rate+'　·　已领 '+tn('ach-stat-claimed'));
    const can=parseInt(tn('ach-stat-ready'))||0;
    set(one('b',allClaims),can?'领取全部 '+can+' 项':'奖励已领完');
    set(one('span',allClaims),can?'点亮山寺':'山寺静候下一声钟响');
    allClaims.disabled=!can;
    echo.disabled=!a;
    for(const [node,k,t] of chimes){
      const s=bellStatus140[k]||{n:0,can:0,done:0};
      node.toggleAttribute('data-ready',s.can>0);node.setAttribute('aria-pressed',String(achCatFilter===k));
      node.toggleAttribute('data-current',a?.cat===k);
      node.setAttribute('aria-label',t+'成就，已达成 '+s.done+' / '+s.n+'，待领 '+s.can);
      set(one('small',node),s.can?'可领 '+s.can:s.done+' / '+s.n)
    }
    const view=(birds.find(([k])=>k===achCatFilter)||['','全部'])[1];
    prev.hidden=next.hidden=n<2;panel.hidden=false;
    nothing.hidden=!!n;
    panel.toggleAttribute('data-empty',!n);
    const show=(sel,v)=>set(one(sel,panel),v);
    show('h2',a?.name||'未找到相符的成就');
    show('p',a?.desc||'更换钟声分类，或清除筛选。');
    if(!a){
      house.removeAttribute('data-reward');echo.setAttribute('aria-label','暂无符合条件的成就');show('small',view+' · 0 项');set(one('strong',echo),'');set(one('small',echo),'');return
    }
    const got=isAchievementClaimed(a.id),done=isAchievementDone(a),value=done?a.target:Math.min(a.target,Math.max(0,Math.floor(a.getVal(PROFILE)||0))),pct=done?100:Math.min(100,value*100/Math.max(1,a.target));
    const reward=done&&!got;
    const mode=purgeMark(resolve(a.cat)?.textContent.split('(')[0])||(a.book?[...seek.filters[0].options].find(o=>o.value===a.book)?.textContent?.split(' · ')[0]||'小游戏':view);
    const status=reward?'已达成，敲钟领取':got?'已领取':'进行中';
    show('small',mode+'　·　'+status);
    show('span',value.toLocaleString()+' / '+a.target.toLocaleString());
    show('em',a.rewardGold+' 元宝　'+a.rewardExp+' 经验　'+a.rewardRep+' 声望'+'\n军令 ×1　·　双进度 +2');
    one('div',panel).style.setProperty('--pct',pct+'%');
    house.toggleAttribute('data-reward',reward);
    const text=reward?'敲钟领取':achCatFilter!=='all'?'返回全部':n>1?'敲钟换一项':'鸣钟';
    set(one('strong',echo),text);set(one('small',echo),reward?'只领当前成就':achCatFilter==='all'?'轻触小钟选择分类':view+'成就');
    echo.setAttribute('aria-label',text+'，'+a.name);
    panel.scrollTop=0
 }
 slot.query=()=>seek.query()+'|'+achCatFilter;
 slot.paint=paint;
 retreat140[key]=()=>{if(seek.close())return true;if(achCatFilter!=='all'){resolve('all').click();return true}if(cap.value==='ready'||seek.filters[0].value){clear();return true}return false};
 sceneCallbacks.push((k,last)=>{if(k===key)slot.request();else if(last===key&&!seek.layer.hidden)seek.open(false)})
}
setup.push(carillon140);

const buildings140={"rp01":[0,7,52,498,437],"rp02":[0,521,82,502,406],"rp03":[0,1039,5,492,483],"rp04":[0,4,517,501,483],"rp05":[0,529,510,478,490],"rp06":[0,1025,527,503,473],"rp07":[1,14,21,479,444],"rp08":[1,530,18,477,446],"rp09":[1,1022,99,504,364],"rp10":[1,11,544,486,408],"rp11":[1,523,517,481,434],"rp12":[1,1031,559,498,392],"rp13":[2,6,43,492,430],"rp14":[2,522,38,487,434],"rp15":[2,1034,26,488,447],"rp16":[2,9,523,488,462],"rp17":[2,523,531,486,453],"rp18":[2,1034,527,488,457],"rp19":[3,14,12,482,455],"rp20":[3,527,21,480,446],"rp21":[3,1043,9,479,456],"rp22":[3,9,529,488,423],"rp23":[3,520,512,492,440],"rp24":[3,1028,516,497,436],"rp25":[4,8,29,493,430],"rp26":[4,517,28,495,431],"rp27":[4,1034,13,495,446],"rp28":[4,8,534,487,439],"rp29":[4,517,526,498,447],"rp30":[4,1033,538,499,435],"rp31":[5,8,4,483,470],"rp32":[5,527,17,480,457],"rp33":[5,1034,10,490,464],"rp34":[5,6,535,489,436],"rp35":[5,525,521,481,451],"rp36":[5,1032,521,497,451],"rp37":[6,7,17,491,452],"rp38":[6,517,10,501,459],"rp39":[6,1035,14,490,455],"rp40":[6,9,514,489,493],"rp41":[6,515,511,502,496],"rp42":[6,1029,504,501,503],"rp43":[7,12,12,486,460],"rp44":[7,529,80,472,391],"rp45":[7,1047,9,484,461],"rp46":[7,10,513,486,471],"rp47":[7,523,501,478,482],"rp48":[7,1042,504,480,479],"rp49":[8,11,30,513,443],"rp50":[8,545,8,439,464],"rp51":[8,1019,8,516,465],"rp52":[8,29,501,455,498],"rp53":[8,532,505,450,495],"rp54":[8,1026,513,489,485]};


/* A chapter for the 50 original projects. The buildings, rank, wallet and
   progress in the city all read the same account as the donation controller. */
function atelier140(){
 const key='reputation',sub='workyard',house=stage140(key,'civic140');
 const city=h('div','bridges140 depth140');
 const gate=button('civic-profile','<b></b><em></em><small></small>',()=>showRank(!map.hidden));
 const five=['文治','武功','民生','商贸','科技'];
 const tags=$('rep-cat-tabs');
 const any=button('civic-all','<b>查找工程</b><span></span>',()=>open('all',any));
 const map=h('section','civic-index');
 map.hidden=true;map.dataset.interrupt='';map.setAttribute('aria-label','爵位与工程进度');
 const back=button('civic-close',icon('arrow')+'回到城中',()=>showRank(true));
 const legend=h('div','civic-story','<small></small><h2></h2><p></p><div><i></i></div><span></span><aside></aside>');
 map.append(legend,back);
 const districts=five.map((c,j)=>{
   const names=['书院','城防','水利','港口','天工'],key=['scholar','fort','water','sail','tower'][j];
   const el=button('civic-ward '+key,'<i></i><span><b>'+c+'</b><small></small></span>',()=>open(c,el));
   el.dataset.district=c;el.style.setProperty('--seed',j*-.83+'s');
   if(j===4)el.dataset.vanish='';
   const item=button('civic-point','<b>'+c+'</b><span></span>',()=>open(c,item));
   one('aside',legend).append(item);city.append(el);
   return {c,key,el,item,title:names[j]}
 });
 house.append(city,gate,any,map);
 function showRank(hide){
   map.hidden=hide;city.inert=gate.inert=any.inert=!hide;
   if(hide){gate.focus({preventScroll:true});return}
   repaint();
   animate(legend,[{opacity:.24,translate:'0 18%',rotate:'x 18deg'},{opacity:1,translate:'0 0',rotate:'x 0deg'}],470);
   back.focus({preventScroll:true})
 }
 const data=p=>PROFILE.repProjects?.[p.id]||0;
 function repaint(){
   const title=tn('rep-rank-title'),pts=tn('rep-total-val'),lv=tn('rep-total-lv'),pct=tn('rep-rank-pct');
   set(one('b',gate),title);set(one('em',gate),pts+' 声望　·　'+lv);set(one('small',gate),'查看爵位');
   set(one('span',any),'全部 '+REPUTATION_PROJECTS.length+' 项');
   set(one('small',legend),'九州声望　·　'+pts);set(one('h2',legend),title);
   set(one('p',legend),tn('rep-rank-next-txt'));set(one('span',legend),'累计兴建 '+lv+'　·　晋阶进度 '+pct);
   one('i',legend).style.setProperty('--pct',pct);
   for(const {c,el,item,title} of districts){
     const arr=REPUTATION_PROJECTS.filter(x=>x.cat===c),cnt=arr.reduce((a,p)=>a+data(p),0);
     const occupied=arr.filter(p=>data(p)>0).length;
     set(one('small',el),title+' · '+(cnt?'Lv.'+cnt:'待兴建'));
     set(one('span',item),occupied+' / '+arr.length+' 座　·　Lv.'+cnt);
     el.toggleAttribute('data-lit',occupied>0);el.setAttribute('aria-label',c+'，'+title+'，已兴建 '+occupied+' 座，累计 '+cnt+' 级')
   }
 }
 sampleState(key,repaint,['rep-rank-title','rep-total-val','rep-total-lv']);
 retreat140[key]=()=>{if(!map.hidden){showRank(true);return true}return false};
 const hall=h('section','world140 workyard140','<div class="place-skin" data-trip-art></div>');
 photo[sub]='yard';const {slot,list,current,idx,rotate,step,follow:sync}=selection140(sub);
 const dial=h('div','architect-wheel depth140'),stone=button('architect-model','<i></i><canvas aria-hidden="true" width="1" height="1"></canvas>');
 stone.dataset.vanish='';stone.dataset.spin='';
 const model=one('canvas',stone);
 const plate=h('div','architect-plate','<b></b><span></span>');
 const slab=h('section','architect-board','<span></span><h2></h2><p></p><em></em><div><b></b><small></small></div><footer></footer>');
 slab.setAttribute('aria-live','polite');
 const request=button('architect-seal','<strong></strong><small></small>',press);
 const bail=button('architect-measure','<b></b><span></span>',()=>quote?drop():travelBack());
 const ruby=h('i','architect-print','已建');slab.append(ruby);
 const prev=button('architect-next fore',icon('arrow'),()=>shift(-1)),next=button('architect-next aft',icon('arrow'),()=>shift(1));
 prev.setAttribute('aria-label','上一座工程');next.setAttribute('aria-label','下一座工程');
 const seek=query140({key:sub,mount:hall,origin:'rep-search',more:rotate});
 seek.funnel.remove();seek.input.placeholder='工程名、用途';seek.input.setAttribute('aria-label','查找工程');
 const clear=button('architect-clear','查看全部工程',()=>{seek.input.value='';source('all').click();seek.sync()});
 const src=h('div','architect-desk');
 dial.append(stone,plate,prev,next);src.append(dial,slab,clear,request,bail);hall.append(src);
 let basket='',quote=null,revision=0,lock=0,resetTimer=0;
 const holder=new Map(),memory=new Map();
 const source=c=>one('[data-rep-cat="'+c+'"]',tags);
 function open(c,el,query=''){
    if(!map.hidden)showRank(true);
    fresh();seek.input.value=query;source(c).click();
    route(sub,el);sync();
    const id=memory.get(c);if(id&&!query){const i=list().findIndex(v=>v.id===id);if(i!==-1)rotate(i)}
 }
 function fresh(){
    quote=null;hall.removeAttribute('data-quote');clearTimeout(resetTimer);slab.removeAttribute('data-built')
 }
 function shift(n){
   if(list().length<2)return;
   fresh();stone.style.setProperty('--lean',Math.sign(n));step(n)
 }
 function rest(){
    stone.style.removeProperty('--tilt');stone.style.removeProperty('--pull')
 }
 Passage140.gesture(stone,{
   allow:()=>place===sub&&list().length>0,
   begin(p){p.w=stone.offsetWidth;p.model=current()},
   move(p){stone.style.setProperty('--tilt',clamp(p.dx/p.w*27,-16,16)+'deg');stone.style.setProperty('--pull',clamp(p.dx*.55,-55,55)+'px')},
   end(p,ok){rest();if(ok&&p.model===current()&&Math.abs(p.dx)>Math.max(28,p.w*.167))shift(p.dx<0?1:-1)},
   tap:()=>shift(1)
 });
 stone.onkeydown=e=>{const n=({ArrowRight:1,ArrowLeft:-1,PageDown:5,PageUp:-5})[e.key];if(n){e.preventDefault();shift(n)}};
 function image(p){
   const spec=buildings140[p.id],n=++revision;
   model.hidden=true;
   if(!spec){stone.setAttribute('data-pending','');return}
   const [number,x,y,w,H]=spec;
   const draw=img=>{
     if(n!==revision||!img.naturalWidth)return;
     model.width=w;model.height=H;model.style.aspectRatio=w+'/'+H;
     model.getContext('2d').drawImage(img,x,y,w,H,0,0,w,H);
     model.hidden=false;stone.removeAttribute('data-pending');
     model.dataset.id=p.id;
     animate(model,[
       {transform:'perspective(1000px) rotateY(-26deg) translateY(-5%) scale(.84)',opacity:.14},
       {transform:'perspective(1000px) rotateY(4deg) scale(1.012)',opacity:1,offset:.77},
       {transform:'perspective(1000px) rotateY(0deg) scale(1)'}
     ],458);
   };
   if(holder.get(number)?.naturalWidth){draw(holder.get(number));return}
   const img=holder.get(number)||new Image();img.addEventListener('load',()=>draw(img),{once:true});
   if(!holder.has(number)){
     holder.set(number,img);
     if(holder.size>2)holder.delete(holder.keys().next().value);
     img.src=artUrl('works-'+number)
   }
 }

 function terms(p){
    const level=data(p);
    return {p,owner:PROFILE,id:p.id,paid:PROFILE.yuanbao,cost:getRepProjectCost(p,level),gain:Court821.plus(p.repGain),level}
 }
 function same(f,t){
    return !!f&&!!t&&f.id===t.id&&f.level===t.level&&f.gain===t.gain&&f.owner===t.owner&&f.paid===t.paid&&f.cost===t.cost
 }
 const money=c=>c.toLocaleString('zh-CN');
 const label=(sel,v)=>set(one(sel,slab),v);
 function drop(){fresh();paint()}
 function press(){
    const p=current();if(!p||place!==sub||performance.now()<lock)return;
    const t=terms(p);
    if(!quote){
      if(t.paid<t.cost){showToast('还差 '+money(t.cost-t.paid)+' 元宝');return}
      quote=t;hall.dataset.quote='';paint();
      animate(slab,[{transform:'perspective(960px) rotateX(14deg)',opacity:.27},{transform:'perspective(960px) rotateX(0deg)',opacity:1}],280);
      lock=performance.now()+360;return
    }
    if(!same(quote,t)||t.cost>t.paid||Credit89.stale||window.__wssCanWrite81?.()===false){
        drop();showToast('账目已变化，未扣款。请重新核对工程和余额。');return
    }
    lock=performance.now()+744;
    fresh();donateRepProject(t.id);
    if(data(p)===t.level+1){
      slab.dataset.built='';
      set(ruby,'已建');animate(ruby,[{transform:'scale(2.2) rotate(5deg)',opacity:.2},{transform:'scale(.95) rotate(-14deg)',opacity:1,offset:.84},{transform:'scale(1) rotate(-10deg)'}],380);
      animate(model,[{transform:'translateY(0)'},{transform:'translateY(-5%)',offset:.24},{transform:'translateY(0)'}],605);
      resetTimer=setTimeout(()=>slab.removeAttribute('data-built'),1280)
    }
    paint()
 }
 function paint(){
    if(place!==sub)return;
    const p=current(),n=list().length;
    seek.update(idx(),n);
    prev.hidden=next.hidden=n<2;stone.hidden=plate.hidden=request.hidden=!p;clear.hidden=!!p;
    if(!p){
      fresh();label('span','百工城');label('h2','没有找到工程');label('p','换个名字，或尝试按用途搜索。');label('em','');label('div b','');label('div small','');label('footer','');
      set(one('b',bail),'返回城中');set(one('span',bail),'');basket='';return
    }
    const t=terms(p),selected=repCatFilter||'all';
    if(!seek.input.value)memory.set(selected,p.id);
    if(quote&&!same(quote,t))fresh();
    if(basket!==p.id){
       fresh();basket=p.id;image(p);slab.scrollTop=0;
       animate(slab,[{opacity:.22,translate:'0 3%'},{opacity:1,translate:'0 0'}],349)
    }
    const can=t.paid>=t.cost;
    stone.setAttribute('aria-label',p.name+'模型。左右转动选择工程，点击切至下一座。');
    set(one('b',plate),(idx()+1)+'　/　'+n);
    set(one('span',plate),n>1?'左右滑动转台':'当前工程');
    label('span',quote?'核对用款　·　'+p.cat:p.cat+'　·　'+p.id.slice(-2)+'　·　Lv.'+t.level);
    label('h2',p.name);
    label('p',quote?'本次兴建　Lv.'+t.level+'　→　Lv.'+(t.level+1):p.desc);
    label('em',quote?'将消耗 '+money(t.cost)+' 元宝':'升至 Lv.'+(t.level+1)+'　·　'+money(t.cost)+' 元宝');
    label('div b','声望 +'+money(t.gain)+'　·　经验 +'+Math.max(15,Math.round(p.repGain*.25)));
    label('div small',quote?'确认后剩余 '+money(t.paid-t.cost)+' 元宝':'已有贡献 '+money(t.level*p.repGain)+' 基础声望');
    label('footer',!can?'尚缺 '+money(t.cost-t.paid)+' 元宝':'当前持有 '+money(t.paid)+' 元宝');
    set(one('strong',request),!can?'元宝不足':quote?'盖印兴建':'核对造价');
    set(one('small',request),!can?'还差 '+money(t.cost-t.paid):quote?'扣除 '+money(t.cost)+' 元宝':'兴建至 '+(t.level+1)+' 级');
    set(one('b',bail),quote?'撤回图纸':'返回城中');set(one('span',bail),quote?'不扣元宝':'更换城区');
    request.setAttribute('aria-disabled',String(!can));request.setAttribute('aria-label',one('strong',request).textContent+' '+p.name+' '+t.cost+' 元宝');
 }
 slot.query=()=>repCatFilter+'|'+seek.input.value;
 slot.paint=paint;
 retreat140[sub]=()=>{
   if(quote){drop();return true}
   return seek.close()
 };
 registerPlace(sub,'营造工坊',hall,()=>{fresh();renderReputationView();sync()},()=>{fresh();rest()});
 sceneCallbacks.push((k,last)=>{
   if(k===key)repaint();
   if(k===sub)slot.request()
 });
 if(window.RealmUI)window.RealmUI.project=()=>{
    if(place===key&&seek.input.value.trim())open('all',null,seek.input.value)
 }
}
setup.push(atelier140);

/* The reef is the entrance, the pearl necklace is the reader's index. Keep
   the actual lesson nodes (and their exercises, progress and shortcuts) alive. */
function undersea140(){
 const source=$('view-rules'),chaps=all('#rules-chapter-tabs [data-rchap]',source),more=all(':scope>details',source);
 const panel=chaps.map(b=>$('rchap-'+b.dataset.rchap));
 if(chaps.length!==8||!panel.every(Boolean))return;
 const home=stage140('rules','abyss140'),reef=h('div','coral140'),map=one('.place-skin',home);
 const journal=h('section','tide140'),entry=h('div','tide-page'),aux=h('section','tide-plus'),texts=h('div','tide-body');
 journal.hidden=true;
 journal.setAttribute('aria-label','深海学宫 · 规则与案例');
 texts.tabIndex=0;texts.dataset.keep='';texts.setAttribute('aria-label','章节内容');
 aux.append(...more);panel.push(aux);
 for(const o of [...panel,...more])o.classList.remove('storehouse140');
 texts.append(...panel);
 const names=['实战手册','技能类型','谋略重铸','技能百科','对局模式','经济声望','大招充能','巨龙濒死','活动与账号'];
 const toc=h('nav','tide-chain');toc.setAttribute('aria-label','选择章节');
 const extra=['入门 · 练习','判定顺序','元素 · 战术','搜索技能','身份与规则','保底 · 爵位','进阶技巧','求救机制','含星门防线'];
 const title=h('h2','tide-title'),current=h('header','tide-head'),scrolls=new Map();
 let chapter=0,reading=false,innerClick=false,pearl;
 const rack=button('tide-index','',()=>{const show=!journal.hasAttribute('data-index');index(show)});
 function index(show){
   journal.toggleAttribute('data-index',show);rack.setAttribute('aria-expanded',String(show));
   if(show)links[chapter].focus({preventScroll:true})
 }
 const shift=(inc)=>show((chapter+inc+names.length)%names.length);
 const before=glyphButton('tide-prev','arrow','上一章',()=>shift(-1)),after=glyphButton('tide-next','arrow','下一章',()=>shift(1));
 const back=glyphButton('tide-return','arrow','回到学宫',leave);
 const links=names.map((t,i)=>{
   const b=button('tide-gem','<i></i><b>'+t+'</b><small>'+extra[i]+'</small>',()=>show(i));
   b.dataset.lesson=i;b.style.setProperty('--gx',i%3*50+'%');b.style.setProperty('--gy',Math.floor(i/3)*50+'%');
   b.style.setProperty('--dt',(i*.06)+'s');
   toc.append(b);return b
 });
 function show(i,external=false){
   const first=!reading;
   if(!first)scrolls.set(chapter,texts.scrollTop);
   chapter=i;reading=true;journal.hidden=false;
   reef.hidden=true;home.toggleAttribute('data-reading',true);index(false);
   if(!external&&i<chaps.length){innerClick=true;try{chaps[i].click()}finally{innerClick=false}}
   panel.forEach((n,j)=>n.classList.toggle('hidden',i!==j));
   const tag=String(i+1).padStart(2,'0');
   set(title,names[i]);rack.innerHTML='<span>'+tag+' / 09</span> 换章'+icon('thin');
   links.forEach((n,j)=>n.setAttribute('aria-current',i===j?'page':'false'));
   texts.scrollTop=scrolls.get(i)||0;
   if(first){
     animate(journal,[{opacity:.05,transform:'perspective(980px) translateZ(-160px)'},{opacity:1,transform:'none'}],500);
     rack.focus({preventScroll:true});
   }else animate(texts,[{opacity:.03,translate:'0 10px'},{opacity:1,translate:'0 0'}],250);
   if(journal.contains(D.activeElement)&&!D.activeElement.offsetWidth)rack.focus({preventScroll:true})
 }
 function leave(){
   if(!reading)return false;
   if(journal.hasAttribute('data-index')){index(false);rack.focus({preventScroll:true});return true}
   scrolls.set(chapter,texts.scrollTop);reading=false;home.removeAttribute('data-reading');journal.hidden=true;reef.hidden=false;
   pearl.focus({preventScroll:true});animate(reef,[{opacity:.1},{opacity:1}],390);return true
 }
 const book=()=>show(chapter);
 for(const [i,b] of chaps.entries())b.addEventListener('click',()=>{if(!innerClick&&enabled()&&scene==='rules')show(i,true)});
 function landmark(tag,word,detail,fn){
   const a=button('tide-arch tide-'+tag,'<strong>'+word+'</strong><span>'+detail+'</span>',fn);
   a.dataset.school=tag;reef.append(a);return a
 }
 landmark('whale','实战教学','跟着白鲸学会第一局',()=>click('btn-rules-launch-tut'));
 landmark('hall','模式学堂','玩法演练',()=>one('[data-school119]',source)?.click());
 landmark('soldier','武将研习','查将与试招',()=>click('academy-launch112'));
 pearl=landmark('pearl','规则手册','点亮珍珠 · 查规则与案例',book);
 pearl.dataset.vanish='';
 landmark('chess','双骑实练','坐骑与锦囊',()=>click('field-lab138'));
 const special=button('tide-faq','活动、星门与账号恢复',()=>show(8));reef.append(special);
 current.append(before,title,rack,after);entry.append(current,texts);journal.append(back,toc,entry);home.append(reef);source.append(journal);
 retreat140.rules=leave;
 sceneCallbacks.push(k=>{if(k==='rules'&&reading)requestAnimationFrame(()=>{if(reading&&!journal.hidden)texts.scrollTop=scrolls.get(chapter)??texts.scrollTop})});
}
setup.push(undersea140);

/* The jade seal is the original start control. The surrounding scene is optional.
   Only a decoded scene can replace the old foyer. Keep its PV and activities reachable. */
function gate140(){
 const splash=$('title-splash-screen'),hero=$('btn-start-game-hero'),bar=one('.pv-top',splash);
 if(!splash||!hero||!bar||new URL(location.href).searchParams.get('pv')==='intro')return;
 const view=h('div','jade-view140'),back=button('jade-return140','‹　云港朱门');
 view.dataset.noArt='';view.dataset.inkOff='';back.id='jade-return140';back.hidden=true;
 view.innerHTML='<div class="jade-paint" id="jade-paint140"><picture><source media="(max-aspect-ratio:18/25)" srcset="'+artUrl('doorway-v')+'"><img id="jade-art140" draggable="false" fetchpriority="high" alt="" src="'+artUrl('doorway')+'"></picture><img id="jade-name140" class="jade-name" draggable="false" src="ink/worlds-title.webp" alt="万界狂想曲"><i class="jade-seal"></i></div>';
 const art=one('#jade-art140',view),logo=one('.jade-name',view);
 const link=h('nav','jade-link');link.setAttribute('aria-label','序章、经典封面与下载');
 const pv=button('jade-film',icon('arrow')+'序章 PV'),more=button('jade-more','经典封面'+icon('switch'));
 more.title='双城追逐、灯会、鹤刃行、二战与更多玩法';link.append(pv,more);
 if(location.protocol!=='file:'){
  const install=button('jade-app','下载游戏',()=>click('btn-install-app'));link.append(install)
 }
 view.append(link);splash.append(view,back);
 let legacy=false,ready=false,leaving=null;
 const notify=()=>window.dispatchEvent(new Event('climate140'));
 function sync(){
  const classic=splash.classList.contains('classic-open'),available=ready&&classic&&bar.classList.contains('compact93')&&hero.closest('#coverMenu93');
  const use=!!available&&!legacy;
  const changed=splash.hasAttribute('data-jade140')!==use;
  if(use&&!one('.jade-text',hero)){
   const text=h('span','jade-text','开始<br>游戏');text.setAttribute('aria-hidden','true');const reach=h('i','jade-reach');reach.setAttribute('aria-hidden','true');hero.append(text,reach)
  }
  splash.toggleAttribute('data-jade140',use);
  if(changed)window.syncChase89?.();
  back.hidden=!legacy||!available||!!one('.wss-cover-frame.relay-on',splash);
  notify()
 }
 function showOld(){
   legacy=true;sync();back.focus({preventScroll:true})
 }
 back.onclick=()=>{legacy=false;sync();hero.focus({preventScroll:true})};
 more.onclick=showOld;
 pv.onclick=()=>{showOld();click('pv-mode')};
 function check(){
   ready=art.complete&&art.naturalWidth>0&&logo.complete&&logo.naturalWidth>0;
   sync()
 }
 for(const img of [art,logo]){
  img.addEventListener('load',check);img.addEventListener('error',()=>{ready=false;sync()})
 }
 const watch=new MutationObserver(sync);
 for(const el of [bar,splash,one('.wss-cover-frame',splash)])if(el)watch.observe(el,{attributes:true,attributeFilter:['class']});
 check();
 // The player and account controller own entering the game. Wait for them to
 // finish, then open a circular aperture onto the real, already-rendered lobby.
 function letIn(){
   if(!splash.hasAttribute('data-jade140')||silent()||!view.animate)return;
   leaving?.();
   const frame=h('div','jade-threshold140'),plane=one('.jade-paint',view).cloneNode(true);
   for(const n of all('[id]',plane))n.removeAttribute('id');
   plane.removeAttribute('id');one('canvas',plane)?.remove();
   frame.append(plane);frame.setAttribute('aria-hidden','true');D.body.append(frame);
   let alarm=0,anim;
   const clean=()=>{clearTimeout(alarm);frame.remove();window.removeEventListener('wss-hall-ready',reveal);window.removeEventListener('resize',clean);leaving=null};
   const reveal=()=>{
     if(silent()||!frame.isConnected){clean();return}
     clearTimeout(alarm);alarm=setTimeout(clean,1350);
     const b=one('.jade-seal',frame).getBoundingClientRect(),x=b.left+b.width/2,y=b.top+b.height/2,diag=Math.hypot(innerWidth,innerHeight);
     const stencil=r=>{
       const pts=['0 0','100% 0','100% 100%','0 100%','0 0'];
       for(let i=0;i<=48;i++){
        const t=-Math.PI*2*i/48;pts.push((x+r*Math.cos(t)).toFixed(2)+'px '+(y+r*Math.sin(t)).toFixed(2)+'px')
       }
       return 'polygon(evenodd,'+pts.join(',')+')'
     };
     const span=modest()?910:885;
     plane.style.transformOrigin='50% '+(y-plane.getBoundingClientRect().top)+'px';
     plane.animate([{transform:'scale(1)'},{transform:'scale(1.54)'}],{duration:span,easing:'cubic-bezier(.58,0,.78,.45)',fill:'both'});
     anim=frame.animate([{clipPath:stencil(.1)},{offset:.2,clipPath:stencil(b.width*.43)},{clipPath:stencil(diag*.77)}],{duration:span,easing:'cubic-bezier(.38,.07,.27,.99)',fill:'both'});
     anim.onfinish=clean;anim.oncancel=clean;
     Passage140.fly({from:[x,y],to:[innerWidth/2,innerHeight*.47],light:modest(),style:1,duration:span})
   };
   leaving=clean;window.addEventListener('resize',clean,{once:true});window.addEventListener('wss-hall-ready',reveal,{once:true});
   alarm=setTimeout(clean,2600)
 }
 window.addEventListener('wss-entered',letIn);
 window.addEventListener('pagehide',()=>leaving?.())
}
setup.push(gate140);

const init=()=>{
 if(shown||!$('duel')||!$('lobby-screen'))return;
 if(getComputedStyle(root).getPropertyValue('--theatre-ready').trim()!=='1')return;
 shown=true;
 for(const fn of setup)try{fn()}catch(e){console.error('RealmUI',fn.name,e);return}
 root.classList.add('realms140');
 window.addEventListener('pointerdown',sitePoint,{capture:true,passive:true});
 enter(typeof currentTab==='string'?currentTab:'play',false)
};
window.RealmUI={bells:t=>{bellStatus140=t},shelf:receiveShelf,escape:backKey140,mounted:()=>shown,before:beforeScene,show:enter,on:enabled,seats(s){seatState=s;dial?.(s)}};
if(D.readyState==='loading')D.addEventListener('DOMContentLoaded',init,{once:true});else init();
window.addEventListener('load',init,{once:true})
})();
