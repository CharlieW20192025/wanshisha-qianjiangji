/* 山海交锋 · 分解姿态、关节和兵器轨迹。动效没有写入权限，不读写战斗随机序列。 */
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
 // Each plate stores the striking limb, its pivot and tip in a 100-unit tile.
 // 0–59 near seas, 60–119 outer fleets, 120–239 deep seas, 240 mirror.
 const mounts=`
 C40482062 S46460419 F45402132 A53631587 M39390725 B42390240 V46371013 H59786111 L49331862 W48291861
 D48340921 W52402136 Y40580384 B45310248 H53432655 H49361220 N43340752 R45362406 I44221729 H53570558
 T46452340 b47599103 T42473527 Z54321843 S45302041 O51561534 O45301523 O46371329 E42281353 E48441074
 H46451034 J46360937 b49598505 X50453035 S41451645 P46480251 G55439213 W48460768 L48331016 H47430763
 Q46431518 B45271124 Z51332225 P44330428 N46410863 K51441044 K53221523 H47401446 Z55331433 R45342006
 L45331154 W43410937 R46311818 Z44311222 F43260747 J46323312 X51311539 G51441413 F49340625 K45341545
 Q45450745 Y45541176 Y45412633 P49310510 F45300431 W49330940 P46320432 D42314109 Y41330809 W41321236
 D44340922 L44320938 G45449307 H46349023 $48331217 Q43421148 R48310943 O50491428 M44381069 G45439613
 G44419508 R45311707 H43431272 I42311034 I45200845 T46411232 G52459604 Y46340638 T45310222 H45400652
 G44468605 O43421719 Q43471454 L49341757 N56411622 J52448617 E47410672 E45321125 E46420843 E47331023
 X48330929 G41539615 K47411338 J44360653 G44509927 G42439309 L45310664 L46360422 H45370852 N41331042
 X48460932 P43340364 M46410568 H46330441 F44331335 K44240539 A46311354 K44351613 S49420490 K47440831
 H48470889 F48480543 F44450557 F45461056 P52440055 G51439010 A45230916 F47250837 G52329308 F44281379
 $45250952 C44431075 S43417159 Z44331920 W42430827 G43429205 $46431618 L44311053 N46300862 F44310915
 S47320131 P50301135 L46270921 G45448407 J46391518 P49330414 S46260470 R42471527 L44341011 S45400634
 b42421519 O44311064 L48411955 O43331305 b45448508 U44360618 b46418511 M47300835 b48410513 b44300414
 N47290350 X47300540 H49300922 C46491343 N47471233 G44338309 C48340748 L43411951 Z43270828 O45311109
 G47330441 D41301612 S47400569 H48460980 F44300540 K45370644 K46341213 D46341624 Z49331615 X45240928
 S44290283 N44330444 S46410635 G43339506 N43320956 H48301668 P48320529 P43320127 S45331236 S43310761
 R46331715 I43301845 B46321422 I45331920 M43320476 R44311512 H47311066 L48338222 I45330725 W48410754
 C44320774 F46440848 Y47451634 T48281015 F42320657 C45460884 P44320933 T45442543 L45420739 P46350368
 P43330412 K47300910 W44310831 U42300458 N45310562 U44331030 D45330628 H50371533 U45300612 D44320837
 T44440929 H51542217 F44321150 Z46311038 J46331525 Z44331419 Y43300724 W44341548 Z50350925 F46301441
 L47300541 G48336703 Q42311259 O44321914 O44322170 L46311313 K45330638 P46310667 O46281038 Z48321033
 X48320731`.trim().split(/\s+/);
 const keel=['#6ce1fe','#8ce678','#ff9873','#ffbf65','#a5eaff','#b6ed61','#cbb0ff','#ffe978','#ffa2dd','#ff7441','#68ffdf','#acbaff','#8addff','#ffda78','#ff815c','#d6a1ff','#84e4da','#f6a6cf','#b2d7ff','#c4eeff','#ff787f','#ebbe81','#71ffdb','#ffdb7a'];
 const hands=Array.from('SHTJLBEKD$Pb');
 // Lead from the shoulder, then follow the weapon through contact. In order:
 // step cut, shield rush, herb toss, flute, uppercut, crossbow, longbow, brush,
 // crescent turn, golden fan, low spear and suspended butterfly cast.
 const forms=[
  [1,.94,1.3,.18,-10],[.55,.36,.38,.92,0],[.48,.72,.55,.23,6],
  [.27,.96,.38,.46,-4],[1.17,1.34,1.21,.32,14],[.38,.25,.47,.88,7],
  [1.31,1.06,.42,.95,10],[.79,.61,1.56,.54,-13],[.85,1.27,1.78,.42,22],
  [.33,.68,.81,.17,7],[1.44,.6,.62,.28,-8],[.54,1.62,-.67,.65,6]
 ];
 const tips=[[97,42],[95,51],[81,32],[91,31],[94,31],[96,30],[95,27],[86,63],[83,32],[89,33],[96,39],[86,25]];
 function rig(i){
  const d=S.foes[i],j=d.sigil?.art??i;
  const row=mounts[j],num=k=>+row.slice(k,k+2);
  return {key:row[0],joint:[num(1),num(3)],tip:[num(5),num(7)],plate:j,ink:keel[d.area],slot:d.sigil?.slot,chief:d.rank==='首领'}
 }

 const {min,max,sin,cos,PI,abs}=Math,tau=PI*2,white='#fff9dc',shade='#112035';
 const clamp=t=>max(0,min(1,t)),mix=(a,b,t)=>a+(b-a)*t;
 const anim=()=>window.Motion136;
 const short=()=>!!anim()?.small(),throttle=()=>short()||anim()?.tier()<2||innerWidth<720||window.matchMedia?.('(pointer:coarse)').matches;
 const sheets=anim()?.surfaces(1);
 const arcane=[
  [/毒|蚀/,'T'],[/锚|溺|篡|焦|[a-x]/,'U'],[/冰|封/,'I'],[/蝶/,'b'],[/烧|血|饮/,'L'],
  [/断|散|摧|破|藏|裂|钝|刺|箭|剥|拆/,'Q'],[/银|税|掠|夺/,'$'],[/逆|迷|镜|耀|隐|判/,'X'],
  [/阻|惧|弱|噤|缄|迟|乱|锁|压|禁|耗|扰|怯|丧|寂|溃|埋|没/,'Y'],[/潮|浪|雨/,'F'],
  [/势|擂|响|放|逐|狼|猎|力|强|鼓/,'E'],[/星|炼/,'O'],[/援|阵/,'P'],
  [/疗|愈|泉|净|续|息/,'+'],[/甲|壳|磐|护|叠/,'H']
 ];
 const motifs=[
  [/poison|venom|sap|serum|graft|brew/,'T'],[/butterfly|dream|phantom|cocoon/,'b'],[/orbit|stars|meteor|detonate/,'O'],
  [/arrow|turret|pike|drone/,'B'],[/spark|bolt|storm|stun/,'E'],[/blood|fury|cinder|burned|rage|leech/,'L'],
  [/muster|soldier|rally|vanguard/,'P'],[/dice|cash|invest|payoff|coin/,'$'],[/flow|flood|foam|flip|surf/,'F'],
  [/heal|regen|treat|revive|repair/,'+'],[/mirror|echo|vanish/,'X'],[/bash|thorns|harden|plate|barrier/,'H'],
  [/shred|pierce|shatter|spike/,'Q'],[/seal|weak|sleep|slow/,'Y'],[/draw|seek|tuck|recall/,'K']
 ];
 const glyph=(table,s)=>table.find(([p])=>p.test(s))?.[1];
 function before(main,r,a,k,aim){
  const focus=a==='aim'?aim:r.b?.target;if(a==='aim')a='play';
  if(reduced()||!r.b||!['end','play','reserve','interrupt','assist','potion','clock','delay','steal'].includes(a))return null;
  const arena=main.querySelector('.stage');if(!arena)return null;
  const rect=arena.getBoundingClientRect(),b=r.b,c=a==='reserve'?S.sorcery.forms[k]:a==='play'||a==='delay'?b.hand[k]:null;
  const actor={},live=S.alive(r),target=live.find(e=>e.i===focus)||live[0];
  if(!target)return null;
  for(const i of [-1,...live.map(e=>e.i)]){
   const el=arena.querySelector('.u'+i+' .sprite');if(!el)continue;
   const copy=el.cloneNode(true);copy.style.removeProperty('visibility');
   actor[i]={el:copy,box:el.getBoundingClientRect(),id:i<0?r.hero:live.find(e=>e.i===i).id}
  }
  const mates=Array.from(arena.querySelectorAll('.mateBox'),v=>v.getBoundingClientRect());
  return {a,k,card:S.cards[c?.id],actor,rect,mates,aim:a==='interrupt'?b.ritual?.i??target.i:target.i,hero:r.hero,turn:b.turn,name:S.foes[target.id].name}
 }
 let active=null;
 function stop(){
  if(!active)return;
  const z=active;active=null;clearTimeout(z.end);
  if(z.raf)(anim()?.cancel||cancelAnimationFrame)(z.raf);
  z.panel.remove();
  if(z.canvas)sheets?.give(z.canvas);
  for(const el of z.hidden)el.style.removeProperty('visibility')
 }
 anim()?.onClear(stop);
 addEventListener('resize',stop,{passive:true});
 function sync(main){
  if(!active)return;
  if(active.replay?!main.querySelector('.watchFilm'):!main.querySelector('.fight')){stop();return}
  for(const id of active.ids){
   const el=main.querySelector((active.replay?'.watchField .u':'.stage .u')+id+' .sprite');
   if(el&&!active.hidden.has(el)){active.hidden.add(el);el.style.visibility='hidden'}
  }
 }
 const pose=(offset,x=0,y=0,angle=0,k=1,opacity=1)=>({offset,x,y,angle,k,opacity});
 function sample(seq,t){
  let a=seq[0];
  for(let i=1;i<seq.length;i++){
   const b=seq[i];if(t<=b.offset){
    const p=clamp((t-a.offset)/(b.offset-a.offset));
    return {x:mix(a.x,b.x,p),y:mix(a.y,b.y,p),angle:mix(a.angle,b.angle,p),k:mix(a.k,b.k,p)}
   }a=b
  }
  return a
 }
 // Disjoint forelimb and torso. The overlapping socket stays under the shoulder.
 function articulate(node,model,move,t,attack){
  const frame=node.firstElementChild,body=frame.querySelector('.runeBody')||frame;
  if(!CSS.supports('clip-path','polygon(0 0,100% 0,0 100%)'))return;
  const arm=body.cloneNode(false),[x,y]=model.joint,[u,v]=model.tip,key=model.key;
  const dx=u-x,dy=v-y,d=Math.hypot(dx,dy),a=dx/d,b=dy/d;
  const broad='GFWNRZb'.includes(key),width=broad?23:'CSBPHM'.includes(key)?13:16;
  const pt=(i,j)=>+(x+i*a-j*b).toFixed(2)+'% '+(+(y+i*b+j*a).toFixed(2))+'%';
  // Transparent areas of the atlas remain transparent. Only the limb moves.
  const cut=(h,w)=>[pt(h,-w*.5),pt(12,-w),pt(84,-w*1.32),pt(84,w*1.32),pt(12,w),pt(h,w*.5),pt(h-3,0),pt(h,-w*.5)];
  arm.style.clipPath='polygon('+cut(-5,width+1)+')';
  body.style.clipPath='polygon(evenodd,'+[pt(-160,-160),pt(-160,160),pt(160,160),pt(160,-160),pt(-160,-160),...cut(3,width-2)].join(',')+')';
  arm.style.transformOrigin=x+'% '+y+'%';arm.dataset.joint=key;
  body.after(arm);
  const wind=(v<y-12&&u>x?-1:1)*(broad?16:'HSMAC'.includes(key)?27:19);
  const angles=attack?[0,wind,-wind*.52,wind*.22,0]:[0,wind*.5,wind*.87,-wind*.13,0];
  const seq=angles.map((r,i)=>pose([0,.23,.445,.72,1][i],0,0,r));
  move(arm,seq,660,t);
  return seq
 }

 function actors(main,base,z,events){
  stop();if(!z.actor[-1])return;
  const arena=main.querySelector(z.replay?'.watchField':'.stage'),rect=arena?.getBoundingClientRect()||z.rect;
  if(rect.width<20||rect.height<20||!main.isConnected)return;
  const light=short(),speed=light?.59:z.replay?(z.a==='end'?.89:.67):1,root=main.getRootNode();
  const panel=document.createElement('div');panel.className='clash1381';panel.setAttribute('aria-hidden','true');
  Object.assign(panel.style,{left:rect.left+'px',top:rect.top+'px',width:rect.width+'px',height:rect.height+'px',overflow:'hidden'});
  const marks=events.filter(t=>t.type==='swing'&&z.actor[t.index]),hit=events.filter(t=>t.index>=0&&(t.type==='hit'||t.type==='block'));
  const incoming=z.a==='end',targets=[...new Set(hit.map(e=>e.index))].filter(i=>z.actor[i]);
  const ids=[-1,...new Set([...targets,...marks.map(e=>e.index),...(!incoming&&z.actor[z.aim]?[z.aim]:[])])];
  const fig={},at={},jobs=[];
  for(const id of ids){
   const {el,box}=z.actor[id],next=arena?.querySelector('.u'+id+' .sprite')?.getBoundingClientRect()||box;
   const x=next.left-rect.left,y=next.top-rect.top,w=next.width,h=next.height;
   const f=document.createElement('div');f.className='fighter1381';f.dataset.actor=id;
   Object.assign(f.style,{width:w+'px',height:h+'px',left:x+'px',top:y+'px',transformOrigin:'50% 50%'});
   f.appendChild(el);panel.appendChild(f);fig[id]=f;
   at[id]={x:x+w*.5,y:y+h*.5,s:min(w,h)}
  }
  root.appendChild(panel);
  const scene=active={panel,ids,hidden:new Set(),replay:z.replay};sync(main);
  let end=660,clock;
  function move(el,frames,duration,delay=0){
   if(!el)return;
   end=max(end,delay+duration);
   const step=el.animate(frames.map(({offset,x,y,angle,k,opacity})=>({offset,opacity,
    transform:'translate3d('+x+'px,'+y+'px,0) rotate('+angle+'deg) scale('+k+')'})),
    {duration:duration*speed,delay:delay*speed,fill:'both',easing:'linear'});
   if(!clock)clock=step
  }
  function swing(id,to,t,model,count,cast,self,effects){
   const node=fig[id],A=at[id],B=at[to]||A,side=id<0?1:-1;
   const key=model.key,close=!cast&&!self&&'SCHAWMPNRDZ'.includes(key);
   const air='GbEFOD'.includes(key),heavy='HARQC'.includes(key),spring='ZWNM'.includes(key);
   const distance=B.x-A.x,room=abs(distance);
   // Keep both faces visible even beside a giant seal in portrait.
   const size=A.s,cap=id<0?1:min(1,.99*B.s/max(1,size)+.23);
   const gap=.46*(size*cap+B.s);
   const stride=close?max(0,room-gap):min(max(0,room-gap)*.22,size*(self?.04:.13));
   const dx=Math.sign(distance)*stride,dy=close?(B.y-A.y)*min(1,stride/max(1,room-gap)):0;
   const [brace,height,twist,release,follow]=id<0?forms[z.hero]:[1,1,1,heavy?.46:.68,0];
   const lift=min(size*height*(air?.26:heavy?.095:spring?.23:.15),rect.height*.15,A.y*.29);
   const lean=side*twist*(air?10:heavy?6:cast?5:12),draw=side*brace*size*(key==='E'||key==='B'?.16:.085);
   const seq=[pose(0),pose(.15,-draw,lift*(spring?.52:.25),-lean,.94),pose(.235,dx*.06-draw*.7,-lift*.33,-lean*.64,cap),
    pose(.35,dx*release,dy*.55-lift,lean*.42-follow*.48,cap*1.018),
    pose(.445,dx,dy+(close?0:-lift*.38),lean,cap*(heavy?1.075:1.032))];
   const repeats=min(3,max(0,count-1));
   for(let k=0;k<repeats;k++){
    const beat=.445+k*.075;
    seq.push(pose(beat+.034,dx-side*size*.11,dy-lift*.58,-lean*.77,cap),pose(beat+.075,dx,dy,lean*.75,cap*1.02))
   }
   seq.push(pose(.71,dx*.85,dy*.83-lift*.23,lean*.35+follow,cap),pose(.86,dx*.19,-lift*.6,-lean*.38,1),pose(.95,-draw*.19,2,lean*.15,.99),pose(1));
   node.style.zIndex=3;
   node.dataset.move=self?'ward':cast?'spell':key;
   node.dataset.style=key;node.dataset.effect=effects.join('');
   move(node,seq,660,t);
   const wheel=node.querySelector('.runeWheel');
   if(wheel)move(wheel,[pose(0),pose(.23,0,0,16,.9,.82),pose(.46,0,0,cast?-58:-24,cast?.86:.52,.38),pose(.78,0,0,-7,.83,.74),pose(1)],660,t);
   const foot=node.querySelector('.runeBase');
   if(foot)move(foot,[pose(0),pose(.28,0,0,0,.8,0),pose(.68,0,0,0,.8,0),pose(1)],660,t);
   const joint=id>=0&&model.plate!==240&&!light?articulate(node,model,move,t,!cast):null;
   jobs.push({A,B,seq,key,model,effects,joint,t,side,self,cast,close,count,beats:repeats});
  }
  function recoil(id,t,blocked,down,dodge=false){
   const node=fig[id];if(!node)return;
   const u=at[id].s,dir=id<0?-1:1,room=dir===1?rect.width-at[id].x:at[id].x;
   const shift=dir*min(u*(blocked?.09:.19),max(3,room-u*.52));
   const seq=dodge?[pose(0),pose(.44,shift,-.22*u,dir*13,.91,.45),pose(1)]:
    [pose(0),pose(.16,shift,-u*.055,dir*(blocked?4:13),1.04),pose(.34,shift*.51,0,dir*4,.98),pose(.56,shift*.72,-u*.026,dir*6,1.02),
     down?pose(1,shift*1.45,u*.3,dir*29,.72,0):pose(1)];
   move(node.firstElementChild,seq,down?317:205,t);
  }
  const A=at[-1],hero=fig[-1].firstElementChild,card=z.card,foe=(targets.includes(z.aim)||!targets.length)?z.aim:targets[0];
  const type=card?.type,ward=type==='御'&&!targets.length;
  const heroAct=incoming||ward?'guard':type==='锋'?'strike':'spell';
  let lastPose='',prior=hero.style.backgroundImage;
  function change(ms){
   if(z.a==='assist')return;
   const key=ms>(incoming?end-106:526)?'idle':heroAct==='strike'&&ms<121?'guard':heroAct;
   if(lastPose===key)return;
   if(key==='idle'){hero.style.backgroundImage=prior;lastPose=key;return}
   const src=url(base,key,z.hero);if(!assets.get(src)?.naturalWidth)return;
   hero.style.backgroundImage='url("'+src+'")';lastPose=key
  }
  if(incoming){
   for(const [j,m] of marks.entries()){
    const t=202*j,model=rig(z.actor[m.index].id),index=events.indexOf(m);
    const effects=events.slice(index+1,j+1<marks.length?events.indexOf(marks[j+1]):undefined).filter(e=>e.index===-1);
    const wounds=effects.some(e=>e.type==='hit'),dodge=!wounds&&effects.some(e=>e.n==='闪避');
    const spell=m.spell==null?null:S.sorcery.arts[m.spell],cast=spell&&events.some(e=>e.index===m.index&&e.n===spell.name)?spell.code:'';
    const keys=[m.effect,...cast].filter(Boolean).map(s=>glyph(arcane,s)).filter(Boolean);
    const local=!m.n&&!/[弱惧毒锚烧阻迷掠溺篡蚀摧蝶散断噤冰焦破藏裂箭迟锁丧钝扰税剥缄没怯禁耗溃埋压拆a-x]/.test((m.effect||'')+cast);
    if(m.guard)keys.push('H');
    swing(m.index,local?m.index:-1,t,model,m.n,!m.n,local,[...new Set(keys)]);
    const job=jobs.at(-1);job.block=m.n&&!wounds&&!dodge;job.dodge=dodge;
    if(m.n)recoil(-1,t+(dodge?164:294),!wounds,!arena&&j===marks.length-1,dodge);
    if(targets.includes(m.index))job.counter=true
   }
   if(!marks.length)move(fig[-1],[pose(0),pose(.4,0,A.s*.035,-5,.95),pose(1)],375);
  }else{
   const action=z.a,attack=targets.length||['interrupt','clock','steal'].includes(action);
   const key=hands[z.hero],ink=palette[z.hero],model={key,tip:tips[z.hero],ink};
   const mods=card?.ops?.map(o=>o[0]).join(' ')||'';
   const keys=[action==='interrupt'?'X':action==='clock'?'O':action==='delay'?'K':action==='steal'?'$':action==='potion'?'+':glyph(motifs,mods)];
   if(events.some(e=>e.type==='heal'))keys.push('+');
   if(ward||events.some(e=>e.type==='shield'))keys.push('H');
   if(action==='assist'){
    z.mates.forEach((box,i)=>{
     if(z.k===1-i)return;
     const src={x:box.left-rect.left+box.width*.5,y:box.top-rect.top+box.height*.5,s:min(box.width,box.height)};
     for(const target of targets.length?targets:[-1])jobs.push({A:src,B:at[target],model:{key:i?'E':'B',ink:i?'#71dbff':'#ffc475',tip:[65,50]},effects:[],key:i?'E':'B',side:1,t:i*53,seq:[pose(0),pose(1)],beats:0})
    })
   }else{
    swing(-1,attack?foe:-1,0,model,hit.filter(e=>e.index===foe).length,type!=='锋',!attack,[...new Set(keys.filter(Boolean))]);
    for(const id of targets)if(id!==foe)jobs.push({...jobs[0],B:at[id],secondary:true,close:false});
    if(action==='interrupt')jobs[0].shatter=true
   }
   for(const id of targets)recoil(id,294,!hit.some(e=>e.index===id&&e.type==='hit'),!arena?.querySelector('.u'+id));
  }
  const paint=jobs.length?illustrate(scene,rect,jobs):null;
  const start=performance.now(),frame=anim()?.frame||requestAnimationFrame;
  const mobile=window.matchMedia?.('(pointer:coarse)').matches;
  let lastDraw=-100;
  function tick(now){
   if(active!==scene)return;
   if(reduced()||!panel.isConnected||!main.isConnected){stop();return}
   const ms=(clock?.currentTime??max(0,now-start))/speed;
   if(ms>=end){stop();return}
   change(ms);
   // Keep native body motion at panel refresh. Bound only the translucent paint pass.
   if(!mobile||now-lastDraw>=15){paint?.(ms);lastDraw=now}
   scene.raf=frame(tick)
  }
  tick(start);
  scene.end=setTimeout(()=>{if(active===scene)stop()},Math.ceil(end*speed)+96)
 }
 function run(main,base,z,events,won){
  if(!z||reduced())return;
  actors(main,base,z,events);
  if(won&&!short()){
   const ribbon=document.createElement('div');ribbon.className='victoryInk';
   ribbon.style.setProperty('--signature',palette[z.hero]);
   ribbon.textContent='破阵　'+z.name;main.appendChild(ribbon);setTimeout(()=>ribbon.remove(),720)
  }
 }

 function replay(main,base,{action,prev}){
  if(!action||action.kind==='end'||action.stop||reduced())return;
  const arena=main.querySelector('.watchFilm .watchField');if(!arena)return;
  const {hero,crew}=action.state,actor={},events=[],attack=action.kind==='guard';
  for(const e of [hero,...crew]){
   const i=e===hero?-1:e.i,el=arena.querySelector('.u'+i+' .sprite');
   if(!el)continue;
   el.style.animation='none';
   actor[i]={el:el.cloneNode(true),box:el.getBoundingClientRect(),id:e.id};
   const old=i<0?prev.hero:prev.crew[i];if(!old)continue;
   if(e.hp<old.hp)events.push({index:i,type:'hit',n:old.hp-e.hp});
   else if(e.armor<old.armor)events.push({index:i,type:'block',n:old.armor-e.armor})
  }
  if(attack)events.unshift({type:'swing',index:action.actor,n:action.hits??Number(action.hit>0),effect:action.effect,guard:action.guard});
  if(actor[-1])actors(main,base,{actor,replay:true,a:attack?'end':'play',aim:action.target,hero:hero.id,card:S.cards[action.id]},events)
 }

 // 40 unit brush stamps. Cut edge, inlay and moving halves are drawn separately.
 const strokes={
 S:'M-18 13 Q14 7 19 -15 Q17 13 -18 13 M-14 17 Q9 15 16 5 Q10 17 -14 17',
 H:'M-16 -11 L0 -18 16 -11 13 7 0 19 -13 7 Z M0 -12 L-10 -7 -8 5 0 12 8 5 10 -7 Z M0 -7 L4 0 0 7 -4 0Z',
 T:'M-16 12 Q-13 -9 17 -17 Q18 13 -16 12 L10 -10 Q-7 -1 -16 12',
 J:'M-10 9 Q-5 7 -6 -5 Q0 -17 6 -5 Q5 7 10 9 Z M-4 13 Q0 19 4 13Z',
 L:'M-18 7 Q-5 7 -7 -15 Q-2 -7 0 -10 L6 -18 Q17 -11 17 0 Q13 16 -13 15 Q-4 11 -3 5 Q-10 10 -18 7 M12 1 Q7 -4 5 -7 Q4 4 0 9 Q9 10 12 1',
 B:'M-20 -5 L-12 -1 7 -1 4 -6 21 0 4 6 7 1 -12 1 -20 5 -17 0 Z',
 E:'M-18 4 L5 -16 1 -5 17 -7 -8 17 -3 4 Z',
 K:'M-16 -9 Q-8 -19 3 -10 L14 -14 10 6 Q-5 1 -7 13 L-17 15 Z M-10 -5 L7 -7 -5 -8 Z M-11 1 L5 -1 -6 -2Z',
 D:'M-17 -10 Q-10 17 16 -12 Q5 17 -17 11Z M-10 -8 Q-5 0 14 -17 Q1 6 -10 -8',
 '$':'M-14 0 A14 14 0 1 0 14 0 A14 14 0 1 0 -14 0 M-5 -5 H5 V5 H-5Z',
 P:'M-19 0 L7 -7 21 0 7 7 Z M-19 0 L9 0 6 4 Z M-14 -7 Q-21 -13 -26 -7 L-17 -3Z',
 b:'M0 0 Q15 -20 19 -13 Q21 1 5 3 Q20 6 12 14 Q3 17 0 0 M4 -1 L15 -10 8 -2Z',
 C:'M-13 4 C-21 -12 4 -21 18 -3 Q8 -7 6 -2 L3 -5 -2 1 -6 -2Z',
 M:'M-12 12 Q-11 -24 19 -16 Q0 -12 -5 16 L-8 4Z',
 G:'M-15 5 Q-7 -5 18 -16 L9 -5 13 -6 5 2 9 1 Q-7 17 -15 5',
 R:'M-11 18 Q-6 2 -15 -12 L-7 -6 -4 -19 1 -6 11 -12 7 -1 18 -5 Q1 10 -11 18',
 A:'M-3 -14 L3 -14 2 -7 10 -7 10 -4 2 -4 2 10 11 5 8 3 17 -1 14 10 12 8 0 18 -12 8 -14 10 -17 -1 -8 3 -11 5 -2 10 -2 -4 -10 -4 -10 -7 -2 -7Z',
 W:'M-15 -7 Q-2 -5 18 -16 Q-7 3 -15 -7 M-10 0 Q-2 3 18 -6 Q-3 12 -10 0 M-8 7 Q-2 12 16 4 Q-3 20 -8 7',
 N:'M-16 -5 Q-6 -17 18 -8 L14 10 8 -5 4 1 0 -4 -7 15 -10 -5Z',
 Z:'M-20 11 C-1 10 -18 -16 6 -9 L16 -17 13 -7 21 -3 9 5 1 -3 Q-2 17 -20 11 M9 -3 L13 -5 10 0Z',
 I:'M0 -20 L5 -4 16 -10 10 1 18 10 5 6 0 20 -5 6 -17 10 -10 0 -16 -10 -5 -4 Z M0 -10 L-2 0 0 10 2 0 Z',
 X:'M0 -19 L14 0 0 19 -14 0Z M0 -12 L-9 0 0 12 9 0 Z M0 -8 L4 0 0 8 -4 0Z',
 Q:'M-17 11 L-4 -10 -4 1 14 -15 6 3 19 -3 7 12 Z',
 O:'M0 -20 L4 -5 18 0 4 5 0 20 -4 5 -18 0 -4 -5Z',
 U:'M-13 -14 L6 -17 13 13 -6 17Z M-6 -9 L-1 10 7 9 2 -10 Z M-3 2 L2 -5 1 -1 5 -1 -1 6 0 2Z',
 Y:'M-17 1 Q-8 -12 4 -4 Q16 6 14 -5 Q23 12 3 4 Q-11 -4 -13 10Z',
 V:'M-5 12 L-16 -8 Q2 -23 18 0 L-5 12 M-4 8 L0 -11 2 -9 Z M0 9 L10 -5 11 -3Z',
 F:'M-19 12 Q-10 11 -7 -2 Q0 -22 18 -4 Q6 -8 11 2 Q4 0 5 6 Q13 11 19 6 Q11 20 -19 12',
 '+':'M-5 -15 H5 V-5 H15 V5 H5 V15 H-5 V5 H-15 V-5 H-5Z'
 };
 let stamps;
 const tints={T:'#8de669',I:'#9ceaff',L:'#ff8638',E:'#c9afff',X:'#b1faff',Y:'#dd8bff',U:'#bd7eff',H:'#83eaff',b:'#f9a5ff',K:'#efbf6a','$':'#ffc543','+':'#84febc',F:'#6de9ff'};
 function illustrate(scene,rect,jobs){
  const w=rect.width,h=rect.height,lean=throttle(),quick=short();
  const canvas=sheets?.take()||document.createElement('canvas');
  const ctx=canvas.getContext('2d');if(!ctx||!window.Path2D)return;
  stamps??=Object.fromEntries(Object.entries(strokes).map(([k,v])=>[k,new Path2D(v)]));
  const dpr=min(devicePixelRatio||1,lean?1.12:1.7,Math.sqrt((lean?168000:490000)/(w*h)));
  const pw=Math.ceil(w*dpr),ph=Math.ceil(h*dpr);
  if(anim())anim().fit(canvas,pw,ph);else{canvas.width=pw;canvas.height=ph}
  canvas.style.cssText='position:absolute;inset:0;z-index:5;width:100%;height:100%;pointer-events:none';
  canvas.className='weaponInk';scene.canvas=canvas;scene.panel.append(canvas);
  ctx.setTransform(dpr,0,0,dpr,0,0);ctx.lineJoin='round';ctx.lineCap='round';
  const colors=new Map();
  function stamp(k,x,y,r,a,tint,spin=1){
   const path=stamps[k]||stamps.O;if(r<.2)return;
   ctx.save();ctx.translate(x,y);ctx.rotate(a);ctx.scale(r/18*spin,r/18);
   if(!colors.has(tint)){
    const g=ctx.createLinearGradient(-8,-14,6,14);g.addColorStop(0,white);g.addColorStop(.33,tint);g.addColorStop(.83,tint);g.addColorStop(1,white);colors.set(tint,g)
   }
   ctx.lineWidth=2.4;ctx.strokeStyle='#08243aae';ctx.stroke(path);ctx.fillStyle=colors.get(tint);ctx.fill(path,'evenodd');
   ctx.lineWidth=1.2;ctx.strokeStyle=white;ctx.stroke(path);ctx.restore()
  }
  function line(x,y,u,v,width,col){
   ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(u,v);ctx.lineWidth=width;ctx.strokeStyle=col;ctx.stroke()
  }
  function arc(x,y,r,angle,span,width,col,aspect=1,tilt=0){
   ctx.beginPath();ctx.ellipse(x,y,r,r*aspect,tilt,angle,angle+span);ctx.lineWidth=width;ctx.strokeStyle=col;ctx.stroke()
  }

  function crest(k,x,y,r,a,col,f){
   if(k==='b'||k==='C'||k==='N'){
    const wing=k==='b',s=wing?.64+.35*cos(f*22):.74;
    for(const d of [-1,1]){
     ctx.save();ctx.translate(x,y);ctx.rotate(a);ctx.scale(wing?d:1,wing?1:d);
     const open=wing?0:1-clamp((f-.36)*10);
     stamp(k,0,wing?0:-r*(open*.36+.04),r*(wing?.78:1),-open*.37,col,s);ctx.restore()
    }
   }else stamp(k,x,y,r,a,col)
  }
  // Actual impact shape follows the branch and is separate from the travelling weapon.
  function strike(key,x,y,r,u,tint,side){
   ctx.save();ctx.translate(x,y);ctx.scale(side,1);ctx.globalAlpha=clamp(1.42-u*1.45);
   const q=1-(1-u)**3;
   if(!quick){
    const halo=ctx.createRadialGradient(0,0,0,0,0,r*(.51+q));
    halo.addColorStop(0,'#fffdecbd');halo.addColorStop(.25,tint+'88');halo.addColorStop(1,tint+'00');
    ctx.fillStyle=halo;ctx.fillRect(-r*1.52,-r*1.52,r*3.04,r*3.04)
   }
   if('SDMW'.includes(key)){
    const a=key==='D'?1.1:-1.26;
    ctx.rotate(a);
    for(let j=0;j<(key==='W'?3:key==='D'?2:1);j++){
     const s=r*(.72+q*.81);ctx.translate(0,j*r*.27);
     ctx.beginPath();ctx.moveTo(-s,0);ctx.quadraticCurveTo(0,-s*.43,s,0);ctx.quadraticCurveTo(s*.25,-s*(.18+u*.22),-s,0);
     ctx.fillStyle=tint;ctx.fill();ctx.strokeStyle=white;ctx.lineWidth=1.5;ctx.stroke()
    }
   }else if('EIO'.includes(key)){
    const n=key==='E'?5:7;
    for(let j=0;j<n;j++){
     const a=j*tau/n+.3+q*.2;
     const x=r*cos(a),y=r*sin(a);
     if(key==='E'){
      line(0,0,x*.49-y*.21,y*.49+x*.21,2.2,tint);line(x*.49-y*.21,y*.49+x*.21,x*q,y*q,1.5,white)
     }else stamp(key,x*q,y*q,r*(.13+q*.19),a+1.57,tint)
    }
   }else if('HJA'.includes(key)){
    arc(0,r*.38,r*(.26+q),u*tau,6.22,2.3,tint,.32);
    arc(0,r*.52,r*(.2+q*1.22),-u*tau,5.47,1.5,white,.3);
    stamp(key,0,0,r*(.4+q*.38),0,tint)
   }else crest(key,0,0,r*(.21+q*.39),.2-u*.54,tint,u*.21+.439);
   ctx.restore();
   if(quick)return;
   ctx.globalAlpha=1-u;
   for(let i=0;i<(lean?6:12);i++){
    const a=i*2.4+.64,v=r*(.6+.35*(i%3)),s=max(0,q-.18);
    line(x+v*cos(a)*q,y+v*sin(a)*q+r*u*u*.51,x+v*cos(a)*s,y+v*sin(a)*s+r*u*u*.43,(i%3)*.6+1.15,i%2?tint:white)
   }
  }
  function draw(job,ms){
   const {A,B,model,seq,joint,side,key:k,close,self,cast,beats,effects,block}=job;
   const f=(ms-job.t)/660;if(f<=0||f>=1)return;
   const p=sample(seq,f),cx=A.x+p.x,cy=A.y+p.y;
   const r=max(16,min((model.chief?.53:.43)*min(A.s,B.s),h*.31,94)),unit=A.s*p.k/100;
   const angle=p.angle*PI/180,grow=clamp(f*5),alpha=min(grow,clamp((1-f)*4));
   const ink=model.ink,hero=side>0;
   let [tx,ty]=model.tip;
   if(joint){
    const [jx,jy]=model.joint,a=sample(joint,f).angle*PI/180,x=tx-jx,y=ty-jy;
    tx=jx+cos(a)*x-sin(a)*y;ty=jy+sin(a)*x+cos(a)*y
   }
   const a=cx+((tx-50)*cos(angle)-(ty-50)*sin(angle))*unit,b=cy+((tx-50)*sin(angle)+(ty-50)*cos(angle))*unit;
   const end=B.x-side*B.s*.13,ey=B.y-B.s*.035;
   ctx.globalAlpha=alpha;
   if(!job.secondary){
    // Back swing, bow string, shield brace, rotating sigil and conductor rings.
    const pull=sin(PI*clamp(f/.44));
    if('BE'.includes(k)&&f<.49){
     const e=a-side*r*.34,y=r*(.51+pull*.32),hand=e-side*r*pull;
     for(const d of [-1,1]){
      line(hand,b,e,b+y*d,1.25,white);line(e,b+y*d,a,b,2.4,ink)
     }
     stamp('B',a-side*r*pull*.48,b,r*.65,side<0?PI:0,ink)
    }else if('SMAPCDHNW'.includes(k)&&!cast&&f<.71){
     ctx.save();ctx.translate(a,b);ctx.scale(side,1);
     const theta=mix(-2.45,.83,clamp((f-.14)/.36));
     for(let i=0;i<2;i++)arc(-r*.38,0,r*(.79+i*.125),theta-1.5,1.52,i?1.4:3.6,i?white:ink);
     crest(k,0,0,r*(k==='C'?.38:.3),theta*.57,ink,f);
     ctx.restore()
    }else{
     for(let i=0;i<2;i++)arc(a,b,r*(.32+.25*pull),i*PI+f*8,2.65,1.65,i?white:ink,k==='J'?.62:1);
     crest(k,a,b,r*(.16+.23*grow),k==='K'?f*3:0,ink,f)
    }
    if(model.slot!==undefined&&!quick&&f<.6){
     const n=3+model.slot%4;
     for(let i=0;i<n;i++){
      const a=tau*i/n+f*(model.slot%2?-3:3),s=A.s*p.k*(.44-.135*grow);
      stamp('X',cx+s*cos(a),cy+s*sin(a),r*.16,a,ink)
     }
    }
   }
   const first=job.shatter?'X':k;
   if(!self){
    const lift=r*(close?.2:'KEGPb'.includes(k)?.84:.53);
    const at=clamp((f-(close?.29:.176))/(close?.155:.269));
    if(at>0&&f<.58){
     ctx.globalAlpha=alpha*clamp((.58-f)*7.5);
     let x=a,y=b;
     for(let j=1;j<=(lean?6:10);j++){
      const q=at*j/(lean?6:10);
      const xx=mix(a,end,q),yy=mix(b,ey,q)-4*lift*q*(1-q)+('YFZb'.includes(k)?sin(q*12)*lift*.5:k==='E'?sin(j*2.7)*r*.24:0);
      const w=max(1.4,(q+.2)*r*.123);
      line(x,y,xx,yy,w*1.55,ink);line(x,y,xx,yy,w*.42,white);
      if(k==='A'||k==='Y')arc(xx,yy,r*.126,q,6.24,1.4,ink,.5,j);
      if('GT$Lb'.includes(k)&&j%3===1)crest(k,xx,yy+r*.29*sin(j),r*.22,j+f*5,ink,f);
      if(k==='J'&&j%3===0)arc(xx,yy,r*(.16+.72*q),q,5.7,2,ink,.38,1.48);
      x=xx;y=yy
     }
     const angle=Math.atan2(ey-b-4*lift*(1-at*2),end-a);
     if(!close)crest(k,x,y,r*('BP'.includes(k)?.55:.42),'BPG'.includes(k)?angle:f*2,ink,f)
    }
   }
   if(!self&&!job.dodge){
    for(let i=0;i<=beats;i++){
     const u=(f-.445-i*.075)/(beats?.23:.42);
     if(u<0||u>1)continue;
     strike(block?'H':first,end,ey+(i%2)*r*.32,r,u,block?'#8bedff':ink,side)
    }
   }
   if(job.counter&&f>.54){
    const p=clamp((f-.54)*4.3);
    ctx.globalAlpha=alpha;stamp('S',mix(end,cx,p),mix(ey,cy,p)-r*sin(p*PI)*.6,r*.49,PI*p,white)
   }
   // Buffs stay at the caster, debuffs reach the victim. Sealed arts never emit a mark.
   const symbols=effects.length?effects:self?[k]:[];
   for(const [i,key] of symbols.entries()){
    const u=(f-.28-i*.067)/.55;if(u<=0||u>=1)continue;
    const ally=self||'H+'.includes(key)||(!hero&&'P'.includes(key));
    const x=ally?cx:end,y=ally?cy:ey,s=r*(.49+.51*sin(PI*u)),color=tints[key]||ink;
    ctx.globalAlpha=min(1,u*6,(1-u)*4);
    if(key==='H'||key==='X'){
     const q=key==='H'?1:-1;
     for(let j=0;j<4;j++)arc(x,y,s*1.1,j*PI/2+u*2.8*q,1.23,1.9,j%2?white:color,.93);
    }
    const sideX=x+(ally?side:-side)*r*(1.08-i*.43);
    crest(key,sideX,y+r*(.38-u*1.32),s*.36,(u-.5)*.6,color,f);
    if(key==='U'&&!quick)stamp(key,sideX+r*.21,y+r*(.35-u*1.11),s*.24,.48,color)
   }
  }
  return ms=>{
   ctx.clearRect(0,0,w,h);
   for(const job of jobs)draw(job,ms)
  }
 }
 S.motion={warm,before,run,replay,reduced,sync,stop}
})(globalThis.ShanhaiLib);
