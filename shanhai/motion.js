/* 手绘逐姿切换与战场轨迹。动效没有写入权限，不读写战斗随机序列。 */
'use strict';
(function(S){
 const palette=['#ff945a','#7dd6ff','#89ffb8','#86e8ff','#ffa844','#ffd795','#cca5ff','#eed799','#6ee1ff','#ffe786','#ff8b6b','#e4b3ff'];
 const reduced=()=>document.hidden||window.Motion136?.small()||window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
 const assets=new Map();
 const url=(base,key,hero)=>base+'art/'+key+(1+Math.floor(hero/4))+'.webp';
 function warm(base,hero){
  if(reduced())return;
  for(const act of ['guard','strike','spell']){
   const src=url(base,act,hero);if(assets.has(src))continue;
   const im=new Image();assets.set(src,im);im.decoding='async';im.src=src;
   im.decode().catch(()=>assets.delete(src))
  }
  if(assets.size>6)for(const [key] of assets){if(assets.size<=6)break;if(!key.endsWith((1+Math.floor(hero/4))+'.webp'))assets.delete(key)}
 }
 function point(el,rect){
  if(!el)return null;
  const m=el.getBoundingClientRect();return {x:m.left-rect.left+m.width*.53,y:m.top-rect.top+m.height*.51,size:min(m.width,m.height)}
 }
 const {min,max,sin,cos,PI}=Math;
 function before(main,r,a,k,aim){
  const focus=a==='aim'?aim:r.b?.target;if(a==='aim')a='play';
  if(reduced()||!r.b||!['end','play','assist','potion','clock','delay','steal'].includes(a))return null;
  const arena=main.querySelector('.stage');if(!arena)return null;
  const rect=arena.getBoundingClientRect();
  const b=r.b,c=a==='play'||a==='delay'?b.hand[k]:null;
  const player=point(arena.querySelector('.player .sprite'),rect);
  const foes={};
  for(const e of S.alive(r))foes[e.i]=point(arena.querySelector('.u'+e.i+' .sprite'),rect);
  return {a,k,c,player,foes,aim:focus,hero:r.hero,turn:b.turn,hitList:a==='end'?(S.admiral?.order(r)||S.alive(r)).filter(e=>S.intent(r,e).dmg>0).map(e=>e.i):[],name:S.foes[S.target(r,focus).id].name}
 }
 function flash(base,sprite,id,act){
  const src=url(base,act,id),im=assets.get(src);
  if(!sprite||!im)return;if(!im.naturalWidth){const deadline=performance.now()+520;im.decode().then(()=>{if(im.naturalWidth&&sprite.isConnected&&performance.now()<deadline)flash(base,sprite,id,act)}).catch(()=>{});return}
  const prior=sprite.style.backgroundImage;
  function pose(key){const shot=url(base,key,id);if(assets.get(shot)?.naturalWidth)sprite.style.backgroundImage='url("'+shot+'")'}
  if(act==='strike'){
   pose('guard');setTimeout(()=>{if(sprite.isConnected)pose(act)},85)
  }else pose(act);
  setTimeout(()=>{if(sprite.isConnected)sprite.style.backgroundImage=prior},act==='guard'?510:485)
 }
 function run(main,base,z,events,won){
  if(!z||reduced())return;
  const arena=main.querySelector('.stage'),color=palette[z.hero];
  if(!arena||!z.player){
   if(won){
    const ribbon=document.createElement('div');ribbon.className='victoryInk';
    ribbon.style.setProperty('--signature',color);
    ribbon.textContent='破阵　'+z.name;main.appendChild(ribbon);setTimeout(()=>ribbon.remove(),720)
   }
   return
  }
  const rect=arena.getBoundingClientRect(),w=rect.width,h=rect.height;
  if(w<30||h<30)return;
  const type=z.c?S.cards[z.c.id].type:'',hero=arena.querySelector('.player .sprite');
  const pose=z.a==='end'||type==='御'?'guard':type==='锋'?'strike':'spell';
  if(z.a!=='assist')flash(base,hero,z.hero,pose);
  const painter=document.createElement('canvas');
  painter.className='actionWash';painter.setAttribute('aria-hidden','true');
  const dpr=min(1.55,devicePixelRatio||1);
  painter.width=Math.ceil(w*dpr);painter.height=Math.ceil(h*dpr);
  const ctx=painter.getContext('2d');if(!ctx)return;
  ctx.scale(dpr,dpr);ctx.lineCap='round';arena.appendChild(painter);
  const bound=main.getBoundingClientRect(),start=performance.now();
  const A=point(hero,rect)||z.player,scale=max(.48,min(1.35,h/230)),arcs=[],blows=[];
  const B=k=>point(arena.querySelector('.u'+k+' .sprite'),rect)||z.foes[k];
  const struck=new Set(events.filter(e=>e.index>=0&&['hit','block'].includes(e.type)).map(e=>e.index));
  const damage=events.some(e=>e.index===-1&&e.type==='hit'),shield=events.some(e=>e.index===-1&&['block','shield'].includes(e.type));
  function arc(src,dest,delay,tint,kind){
   if(!src||!dest)return;
   const dy=kind==='blade'?10:kind==='orb'?min(h*.3,72):kind==='bow'?min(42,h*.18):min(h*.27,58);
   arcs.push({src,dest,delay,tint,dy,kind})
  }
  if(z.a==='play'){
   const aims=struck.size?Array.from(struck):type==='御'?[]:[z.aim];
   for(const k of aims){
    const d=B(k);if(!d)continue;
    const src={x:A.x+A.size*.23,y:A.y-A.size*.08};
    const kind=[5,6,10].includes(z.hero)?'bow':type==='术'||[2,3,7,9,11].includes(z.hero)?'orb':'blade';
    arc(src,d,85,color,kind);
    blows.push({d,t:295,color,kind});
    if(z.hero===8)arc({x:A.x,y:A.y+18},d,138,'#bbefff','blade')
   }
  }else if(z.a==='end'){
   for(const [k,id] of z.hitList.entries()){
    const from=B(id);if(!from)continue;
    arc(from,A,k*72,'#ff7757','claw');
    const caster=arena.querySelector('.u'+id+' .sprite');
    caster?.animate([{translate:'0'},{translate:'-10% -2%'},{translate:'0'}],{duration:300,delay:k*72,easing:'ease-out'})
   }
   if(damage||shield)blows.push({d:A,t:210,color:shield?'#b2f5ff':'#ff794b',kind:'claw'});
   for(const k of struck)if(B(k))blows.push({d:B(k),t:115,color:'#acffbd',kind:'orb'})
  }else if(z.a==='assist'){
   const mates=arena.querySelectorAll('.mateBox');
   for(const k of struck){
    const d=B(k);
    if(z.k!==1)arc(point(mates[0],rect)||A,d,0,'#ffb264','bow');
    if(z.k!==0)arc(point(mates[1],rect)||A,d,65,'#64f7ff','bow');
    if(d)blows.push({d,t:245,color:'#ffdd88',kind:'bow'})
   }
  }else if(z.a==='delay')arc(A,{x:w*.52,y:h*.1},15,'#bda3ff','orb');
  else if(z.a==='clock'||z.a==='potion')arc({x:w*.5,y:8},struck.size||z.a==='clock'?B(z.aim):A,5,color,'orb');
  function line(x,y,dx,dy,thick,col){
   ctx.lineWidth=thick*scale;ctx.strokeStyle=col;ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(dx,dy);ctx.stroke()
  }
  function ring(d,r,rotation,span,c,width,y=1){
   ctx.beginPath();ctx.strokeStyle=c;ctx.lineWidth=width*scale;ctx.ellipse(d.x,d.y,r*.78,r*y,rotation*.05,rotation,rotation+span);ctx.stroke()
  }
  function trail({src:a,dest:b,delay,tint,dy,kind},ms){
   const t=(ms-delay)/235;if(t<0||t>1.52)return;
   const p=min(1,t),alpha=min(1,(1.52-t)*2);
   const x=s=>a.x+(b.x-a.x)*s,y=s=>a.y+(b.y-a.y)*s-4*dy*s*(1-s);
   ctx.globalAlpha=alpha;
   for(let j=0;j<13;j++){
    const at=p-j*.036,back=at-.036;if(back<0)break;
    ctx.globalAlpha=alpha*(1-j/13);
    line(x(at),y(at),x(back),y(back),(1-j/14)*(kind==='blade'?8:5),tint);
    line(x(at),y(at),x(back),y(back),1.6,'#fffce6')
   }
   ctx.globalAlpha=alpha;
   const v={x:x(p),y:y(p)};
   if(kind==='orb'){
    ring(v,9*scale,p*PI*2,5.1,tint,2);ring(v,5*scale,-p*PI*2,6.25,'#fffcdf',4)
   }else if(kind==='blade'){
    ctx.save();ctx.translate(v.x,v.y);ctx.rotate(-1.85+2.65*p);
    ctx.beginPath();ctx.moveTo(-14*scale,-48*scale);ctx.quadraticCurveTo(36*scale,0,-10*scale,49*scale);
    ctx.quadraticCurveTo(15*scale,0,-14*scale,-48*scale);ctx.closePath();ctx.fillStyle=tint;ctx.fill();ctx.strokeStyle='#ffefcb';ctx.lineWidth=2*scale;ctx.stroke();ctx.restore()
   }else{
    const q=max(0,p-.02),rad=Math.atan2(v.y-y(q),v.x-x(q));
    for(const s of [-1,1])line(v.x,v.y,v.x-17*scale*cos(rad+s*.42),v.y-17*scale*sin(rad+s*.42),2.3,'#fefff6')
   }
  }
  function burst({d,t,color,kind},ms){
   const u=(ms-t)/355;if(u<0||u>1)return;
   ctx.globalAlpha=1-u;
   if(kind==='orb')ring(d,scale*(9+u*53),u*4,5.81,color,2.6);
   for(let i=0;i<15;i++){
    const ang=i*2.399+z.hero*.17+z.turn*.03;
    const speed=95+47*(i%4),v=ms*.001-t*.001,q=max(0,v-.044);
    const x=a=>d.x+scale*(speed*cos(ang)*a),y=a=>d.y+scale*((speed*sin(ang)-65)*a+310*a*a);
    line(x(v),y(v),x(q),y(q),1.4+(i%3)*.9,i%3===1?'#fffde9':color)
   }
  }
  const frame=now=>{
   const t=now-start;
   if(!painter.isConnected||!main.isConnected||t>815){painter.remove();return}
   ctx.clearRect(0,0,w,h);ctx.save();
   if((shield||type==='御'||z.a==='clock')&&t<570){
    const v=t/570,d=z.a==='clock'?B(z.aim):A;
    if(d){
     const radius=max(18,min(106,d.size*.42))*(.68+.32*Math.sin(v*PI));
     ctx.globalAlpha=Math.min(1,5*v,3*(1-v))*.94;
     for(let j=0;j<3;j++)ring(d,radius,2*PI*j/3+v*3.8,1.7,j===0?'#fff5bd':'#7af4ed',2.9);
     ring(d,radius*.87,-v*3.8,5.25,'#b8e3ff',1.6)
    }
   }
   for(const a of arcs)trail(a,t);for(const a of blows)burst(a,t);
   ctx.restore();(globalThis.Motion136?.frame||requestAnimationFrame)(frame)
  };
  (globalThis.Motion136?.frame||requestAnimationFrame)(frame)
 }
 S.motion={warm,before,run,reduced}
})(globalThis.ShanhaiLib);
