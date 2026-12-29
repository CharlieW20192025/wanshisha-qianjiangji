/* 手绘逐姿切换与战场轨迹。动效没有写入权限，不读写战斗随机序列。 */
'use strict';
(function(S){
 const palette=['#ff945a','#7dd6ff','#89ffb8','#86e8ff','#ffa844','#ffd795','#cca5ff','#eed799','#6ee1ff','#ffe786','#ff8b6b','#e4b3ff'];
 const reduced=()=>document.hidden||window.Motion136?.still()||window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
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
  if(reduced()||!r.b||!['end','play','reserve','interrupt','assist','potion','clock','delay','steal'].includes(a))return null;
  const arena=main.querySelector('.stage');if(!arena)return null;
  const rect=arena.getBoundingClientRect();
  const b=r.b,c=a==='reserve'?S.sorcery.forms[k]:a==='play'||a==='delay'?b.hand[k]:null;
  const player=point(arena.querySelector('.player .sprite'),rect);
  const foes={};
  for(const e of S.alive(r))foes[e.i]=point(arena.querySelector('.u'+e.i+' .sprite'),rect);
  const actor={};
  for(const i of [-1,...S.alive(r).map(e=>e.i)]){
   const el=arena.querySelector('.u'+i+' .sprite');if(!el)continue;
   const copy=el.cloneNode(true);copy.style.removeProperty('visibility');
   actor[i]={el:copy,box:el.getBoundingClientRect()}
  }
  return {a,k,c,actor,rect,player,foes,aim:a==='interrupt'?b.ritual?.i??focus:focus,hero:r.hero,turn:b.turn,name:S.foes[S.target(r,focus).id].name}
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
 // 镜头使用出手前的真实立绘与出手后的实收事件。角色层与指令面板分离，
 // 即使新手牌重新布局或目标退场，也能播完命中、反应与归位。
 let active=null;
 function stop(){
  if(!active)return;
  clearTimeout(active.end);active.panel.remove();
  for(const el of active.hidden)el.style.removeProperty('visibility');
  active=null
 }
 function sync(main){
  if(!active)return;
  if(!main.querySelector('.fight')&&!active.last){stop();return}
  for(const id of active.ids){
   const el=main.querySelector('.stage .u'+id+' .sprite');
   if(el&&!active.hidden.has(el)){active.hidden.add(el);el.style.visibility='hidden'}
  }
 }
 function actors(main,base,z,events){
  stop();
  if(!z.actor?.[-1])return;
  const arena=main.querySelector('.stage'),rect=arena?.getBoundingClientRect()||z.rect;
  const light=!!window.Motion136?.small(),speed=light?.58:1,root=main.getRootNode();
  const panel=document.createElement('div');panel.className='clash1381';panel.setAttribute('aria-hidden','true');
  Object.assign(panel.style,{left:rect.left+'px',top:rect.top+'px',width:rect.width+'px',height:rect.height+'px'});
  const marks=events.filter(t=>t.type==='swing'),hit=events.filter(t=>t.index>=0&&(t.type==='hit'||t.type==='block'));
  const incoming=z.a==='end',enemy=marks.map(t=>t.index);
  const aims=[...new Set([...hit.map(e=>e.index),...enemy,...(incoming?[]:[z.aim])])].filter(i=>z.actor[i]);
  const ids=[-1,...aims],fig={},at={};
  for(const id of ids){
   const {el,box}=z.actor[id];
   const next=arena?.querySelector('.u'+id+' .sprite')?.getBoundingClientRect()||box;
   const x=next.left-rect.left,y=next.top-rect.top,w=next.width,h=next.height;
   const figEl=document.createElement('div');figEl.className='fighter1381';figEl.dataset.actor=id;
   Object.assign(figEl.style,{width:w+'px',height:h+'px',left:x+'px',top:y+'px'});
   figEl.appendChild(el);panel.appendChild(figEl);fig[id]=figEl;
   at[id]={x:x+w*.5,y:y+h*.5,s:Math.min(w,h)};
  }
  root.appendChild(panel);
  const scene=active={panel,ids,hidden:new Set(),last:!arena};
  sync(main);
  let end=450;
  function move(el,frames,duration,delay=0){
   if(!el)return;
   end=Math.max(end,delay+duration);
   return el.animate(frames,{duration:duration*speed,delay:delay*speed,fill:'both',easing:'linear'})
  }
  function frame(offset,x,y,deg=0,k=1,opacity=1){
   return {offset,transform:'translate3d('+x+'px,'+y+'px,0) rotate('+deg+'deg) scale('+k+')',opacity}
  }
  const stand=t=>frame(t,0,0);
  function swing(id,to,t,style,count){
   const node=fig[id],src=at[id],dest=at[to];if(!node||!dest)return;
   const dir=id<0?1:-1,s=src.s;
   const dx=dest.x-src.x,dy=dest.y-src.y;
   const line=Math.sign(dx)*Math.max(0,Math.abs(dx)-.38*(s+dest.s));
   const close=style==='blade'||style==='claw',step=close?line:dir*Math.min(Math.abs(line)*.33,s*.54);
   const lift=Math.min(Math.max(6,.19*s),rect.height*.18);
   node.style.zIndex=3;node.dataset.move=style;
   const jump=close?dy:-s*.045,follow=Math.min(2,Math.max(0,count-1));
   const seq=[stand(0),frame(.14,-dir*s*.13,s*.055,-dir*11,.94),frame(.25,step*.19,-lift*.65,dir*3,1.07),
    frame(.37,step*.72,jump*.7-lift,dir*11,1.18),frame(.46,step,jump,dir*8,1.13)];
   if(follow)for(let j=0;j<follow;j++){
    seq.push(frame(.49+j*.095,step-dir*s*.18,jump-lift*.48,-dir*5,1.08),frame(.535+j*.095,step,jump,dir*10,1.16))
   }
   seq.push(frame(.69,step*.89,jump-lift*.12,dir*4,1.06),frame(.83,step*.28,-lift*.8,-dir*6,1.02),frame(.94,-dir*s*.05,s*.025,dir*3,.99),stand(1));
   move(node,seq,650,t);
   const wheel=node.querySelector('.runeWheel');
   if(wheel)move(wheel,[{transform:'rotate(0)'},{transform:'rotate(-36deg) scale(1.28)',offset:.4},{transform:'rotate(5deg) scale(.93)',offset:.72},{transform:'rotate(0)'}],635,t);
   const foot=node.querySelector('.runeBase');
   if(foot)move(foot,[{opacity:1},{opacity:0,offset:.34},{opacity:0,offset:.66},{opacity:1}],650,t);
   if(!light&&close){
    for(let n=1;n<=2;n++){
     const trace=node.cloneNode(true);trace.classList.add('wake1381');trace.removeAttribute('data-actor');panel.prepend(trace);
     move(trace,[frame(0,0,0,0,1,0),frame(.35,step*.24,-lift*.6,0,1,.24),frame(.72,step*.83,jump-lift,dir*10,1.1,.14),frame(1,step,jump,0,1,0)],310,t+55+n*39)
    }
   }
  }
  function recoil(id,t,defended,down=false){
   const node=fig[id];if(!node)return;
   const u=at[id].s,dir=id<0?-1:1,room=dir===1?rect.width-at[id].x:at[id].x,shift=dir*Math.min(u*(defended?.095:.23),Math.max(3,room-u*.6));
   const body=node.firstElementChild;
   move(body,[stand(0),frame(.15,shift,-u*.06,dir*(defended?4:15),1.09),frame(.29,shift*.61,0,dir*6,.98),frame(.48,shift*.8,-u*.04,dir*7,1.025),
    down?frame(1,shift*1.75,u*.31,dir*43,.62,0):stand(1)],down?330:235,t);
   const impact=document.createElement('i');
   impact.className='impact1381'+(defended?' ward1381':'');node.appendChild(impact);
   move(impact,[frame(0,0,0,-40,.16,0),frame(.15,0,0,-20,.9,1),frame(.56,0,0,10,1.2,.74),frame(1,0,0,28,1.5,0)],245,t)
  }
  const actor=fig[-1],hero=actor.firstElementChild,type=z.c?S.cards[z.c.id].type:'';
  if(incoming){
   flash(base,hero,z.hero,'guard');
   const ordered=marks.filter(m=>fig[m.index]);
   for(const [j,m] of ordered.entries()){
    const t=182*j;
    const caster=m.n===0;
    swing(m.index,-1,t,caster?'orb':'claw',m.n);
    if(!caster)recoil(-1,t+288,!events.some(e=>e.index===-1&&e.type==='hit'),!arena);
   }
   if(!ordered.length)move(actor,[stand(0),frame(.4,0,at[-1].s*.05,-5,.95),stand(1)],375)
  }else{
   const attack=z.a==='play'||z.a==='reserve';
   const shield=type==='御'&&!hit.length;
   const aimed=hit.some(e=>e.index===z.aim)||!hit.length?z.aim:hit[0].index;
   const style=z.a==='interrupt'?'orb':type==='术'||[2,3,7,9,11].includes(z.hero)?'orb':[5,6,10].includes(z.hero)?'bow':'blade';
   if(z.a!=='assist')flash(base,hero,z.hero,shield?'guard':type==='锋'?'strike':'spell');
   if(shield||!attack&&z.a!=='interrupt')move(actor,[stand(0),frame(.24,-6,3,-7,.96),frame(.51,14,-5,4,1.12),stand(1)],455);
   else swing(-1,aimed,0,style,hit.filter(e=>e.index===aimed).length);
   for(const id of aims)if(hit.some(e=>e.index===id)){
    const defeated=!arena?.querySelector('.u'+id);
    recoil(id,290,!hit.some(e=>e.index===id&&e.type==='hit'),defeated)
   }
  }
  scene.end=setTimeout(()=>{if(active===scene)stop()},Math.ceil(end*speed)+30)
 }
 function run(main,base,z,events,won){
  if(!z||reduced())return;
  actors(main,base,z,events);
  if(window.Motion136?.small())return;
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
  if(z.a==='play'||z.a==='reserve'||z.a==='interrupt'){
   const aims=struck.size?Array.from(struck):type==='御'?[]:[z.aim];
   for(const k of aims){
    const d=B(k);if(!d)continue;
    const src={x:A.x+A.size*.23,y:A.y-A.size*.08};
    const kind=z.a==='interrupt'?'orb':[5,6,10].includes(z.hero)?'bow':type==='术'||[2,3,7,9,11].includes(z.hero)?'orb':'blade';
    arc(src,d,85,color,kind);
    blows.push({d,t:295,color,kind});
    if(z.hero===8)arc({x:A.x,y:A.y+18},d,138,'#bbefff','blade')
   }
  }else if(z.a==='end'){
   for(const [k,id] of events.filter(e=>e.type==='swing').map(e=>e.index).entries()){
    const from=B(id);if(!from)continue;
    arc(from,A,65+k*182,'#ff7757','claw');

   }
   if(damage||shield)blows.push({d:A,t:295,color:shield?'#b2f5ff':'#ff794b',kind:'claw'});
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
   if(!painter.isConnected||!main.isConnected||t>1055){painter.remove();return}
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
 S.motion={warm,before,run,reduced,sync,stop}
})(globalThis.ShanhaiLib);
