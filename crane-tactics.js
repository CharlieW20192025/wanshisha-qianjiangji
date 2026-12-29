/* 《鹤刃行》· 守将变阵与合击
 * All clocks are simulation ticks. Save plain coordinates and IDs only.
 * Damage uses the game's normal hostile zones, guard bars and parry rules.
 */
(function(root,factory){
  if(typeof module==='object'&&module.exports)module.exports=factory();
  else root.CraneTactics=factory();
})(globalThis,function(){
'use strict';
const PLANS=[
 ['回潮拖锚','架住头钩或踩锚','沉舟将甩出铁锚。架住第一钩，或先踏住青锚，截断回潮。'],
 ['竹影折返','抢占竹节截身','听篁君向青竹挪身。提早踩住落点能截住他，错过就横穿两道交叉箭路。'],
 ['引戟撞碑','引他冲向石碑','先移到将与石碑的连线上，长线落定后再闪开。撞碑会让金砂王倒地。'],
 ['踏霜返镜','离开冰心再折返','第一圈破裂前走出冰心，等冰面转青再踩回原处。过早回来会封住退路。'],
 ['扇甲开炉','绕开铜甲打背','亮铜弧会拦下正面普攻。绕到背后出招，或用灯线切过炉栓，赶在关炉前拆甲。'],
 ['斗转移星','依次踩壹、贰','司夜人会记住你上一段交手。先踏壹星再踏贰星，或一次收灯穿过双星，截断星阵。']
];
const PAIRS=[
 ['夹道','架首击或破一人','先手封路，另一人从侧面截断去路。'],
 ['霜囚','出圈再靠近','前锋封住脚下，副手补上外环。'],
 ['铁壁','绕锋攻后卫','前锋立盾，后卫沿阵线挥锤。'],
 ['换影','切断星线','两人交替穿身，第二刀会瞄准你刚才的落脚处。']
];
const PI=Math.PI;
function bind(E){
 const {pos,at,offset,distance,angle,delta,clamp,bound,inside,lineDist,disc,lane,ring,sector,
        hostile,effect,events,pop,qi,ink,ghostAt}=E;
 const count=(s,k)=>s.stats[k]=(s.stats[k]||0)+1;
 const get=(s,id)=>s.enemies.find(e=>e.id===id&&e.hp>0);
 const warning=(s,text)=>events(s,'warning',{text,tactical:!!(s.road.room.plan||s.road.room.call)});
 const practice=s=>s.spar121?.focus===7;
 const clip=(p,r=37)=>pos(bound({...p,r}));
 // Prefer a full-size displacement, switching side at the border. A point
 // must remain reachable even if the actor backs into an arena corner.
 function aside(o,a,d,side,avoid){
   let best=-Infinity,out;
   for(const turn of [side,-side,0,2,side*.5,-side*.5,side*1.5,-side*1.5]){
     const t=clip(offset(o,a+turn*PI/2,d)),dist=distance(o,t);
     const score=dist-(avoid?Math.max(0,95-distance(t,avoid))*2:0);
     if(score>best+.1){best=score;out=t}
     if(score>=d-.1)break;
   }
   return out;
 }
 function title(f){
   return (f.pair?PAIRS[f.a-2]:PLANS[f.a])[0];
 }
 function hint(f){
   if(!f)return '';
   if(f.pair)return PAIRS[f.a-2][1];
   if(f.a===2&&f.lock&&!f.collision)return '避开流沙';
   if(f.a===3&&f.cracked&&!f.ready&&f.age>155)return '避开残影';
   if(f.a===4&&f.vent)return f.splash?'进入内圈 · 反击':'移开锤心再反击';
   if(f.a===2)return f.lock?'已锁定 · 横闪':f.lined?'对准 · 等锁定':'引他冲向石碑';
   if(f.a===3)return f.ready?'冰融 · 踩回镜心':'先离开冰心';
   if(f.a===5&&f.sweep&&f.age<55&&!f.n)return '折返或切进内圈';
   if(f.a===5)return f.n?'再踏贰星':'先踏壹星';
   return PLANS[f.a][1];
 }
 function mark(s,f,e,z,frames,name,stage,kind='hit',damage=16){
   const life=Math.max(34,frames+[10,0,-3,-5][s.diff]);
   const v=hostile(s,z,life,damage,e,true,name,{kind,scheme:f.id,part:stage,roadStrike:true,placed:loose(f)});
   if(s.spar121&&!s.spar121.names.includes(name))s.spar121.names.push(name);
   effect(s,'warn',e,{parryable:true,kind});
   return v;
 }
 function beam(o,t,r,extra=76){
   // Keep the lane on the player's side of the map even at the rails.
   const a=angle(o,t);
   const d=distance(o,t)+extra;
   const c=Math.cos(a),b=Math.sin(a);
   const dx=Math.abs(c)<.0001?d:((c>0?1052:68)-o.x)/c;
   const dy=Math.abs(b)<.0001?d:((b>0?538:122)-o.y)/b;
   return lane(o,offset(o,a,Math.max(0,Math.min(d,dx,dy))),r);
 }
 function face(e,o){
   e.dir=angle(e,o);e.face=Math.cos(e.dir)<0?-1:1;
 }
 function across(s,f,e,o,to){
   f.slide={from:pos(o),to:clip(to,e.r+2),start:s.tick,end:s.tick+18};
   face(e,to);effect(s,'spawn',to,{r:39});
 }
 function cancel(s,f,reason=''){
   const q=s.road.room;
   if(!f||q.plan!==f)return;
   for(const z of s.zones)if(z.scheme===f.id)z.cancelled=true;
   if(s.smith){
     const grace=s.roomTime+(reason?52:18);
     s.smith.next=Math.max(s.smith.next,grace);
     s.smith.sealAt=Math.max(s.smith.sealAt,grace);
   }
   if(practice(s))s.spar121.judge=reason||'未破阵';
   q.plan=null;
   q.planWait=practice(s)?56:f.pair?122:Math.max(95,216-f.a*14-s.diff*9);
   const e=get(s,f.lead),b=get(s,f.mate);
   for(const v of [e,b]){
     if(!v||v.shift)continue;
     v.cd=Math.max(v.cd,reason?22:6);v.recover=Math.max(v.recover,reason?15:7);
     if(!reason)continue;
     v.stun=Math.max(v.stun,v.break||0,f.pair?36:67);
     v.follow121=v.back121=0;
     effect(s,'break',v,{r:v.r});
   }
   if(reason){
     const o=e||b||s.p;
     pop(s,o,reason,'#86ffe1');qi(s,f.pair?7:17);ink(s,f.pair?5:12);
     count(s,f.pair?'splitPairs':'unraveled');
     if(!f.pair&&reason!=='破势截招'){count(s,'solved');q.claimed=true}
     if(!f.pair){q.solved=(q.solved||0)+1;q.solution=reason}
   }else if(e&&!e.shift){
     count(s,f.pair?'pairFollow':'escapes');
   }
 }
 function busy(s,e){
   const f=s.road?.room?.plan;
   return !!f&&(f.lead===e.id||f.mate===e.id);
 }
 function broken(s,e){
   const f=s.road?.room?.plan;
   if(f&&(f.lead===e.id||f.mate===e.id))cancel(s,f,e.shift?'':f.pair?'合击断绝':'破势截招');
 }
 function cut(s,z){
   const q=s.road.room,f=q.plan;
   if(q.relay)rescue(s,z);
   if(q.call&&inside(z,q.call,35))repel(s);
   if(!f)return;
   const e=get(s,f.lead),b=get(s,f.mate);
   const hit=t=>inside(z,t,21);
   if(f.pair){
     if(e&&b&&(hit(e)||hit(b)||crossing(z,z.to,e,b)))cancel(s,f,'灯断合击');
   }else if(f.a===5){
     if(hit(f.pin)&&hit(f.other))cancel(s,f,'双星贯穿');
   }else if(f.a!==2&&hit(f.pin)&&(f.a!==3||f.ready))cancel(s,f,['锁锚','截竹','','破镜','断栓'][f.a]);
 }
 function crossing(a,b,c,d){
   const cross=(o,t,p)=>(t.x-o.x)*(p.y-o.y)-(t.y-o.y)*(p.x-o.x);
   return cross(a,b,c)*cross(a,b,d)<0&&cross(c,d,a)*cross(c,d,b)<0;
 }
 // A copper plate has an exposed back. It can intercept each incoming
 // projectile once. Reflections, arts, guard counters and burn still land.
 // After two confirmed hits from the same direction these three lords
 // slip once along a premarked path. A strong hit can break them first.
 // The move is never an invulnerable teleport and never bends an existing zone.
 function remember(s,e,source,impact){
   const f=s.road.room.plan;
   if(!f||f.lead!==e.id||!f.perch||f.slipped||f.depart||f.age>94||
      !['basic','wave'].includes(source)||e.break||e.shift||e.hp<=0)return;
   const a=angle(e,impact.origin||s.p);
   if(f.bearing!=null&&delta(f.bearing,a)<.77&&s.tick-f.lastContact>=5){
     f.depart=f.age+15;effect(s,'spawn',f.perch,{r:40});
   }
   f.lastContact=s.tick;f.bearing=a;
 }
 function shield(s,e,source,impact){
   const f=s.road?.room?.plan;
   if(!f||f.a!==4||e.id!==f.lead||e.break||e.shift||f.vent)return false;
   if(!['basic','echo','wave','thread'].includes(source))return false;
   const o=impact.origin||s.p;
   if(delta(f.axis,angle(e,o))>f.arc){
     cancel(s,f,f.pair?'绕阵':'背击开炉');
     return false;
   }
   if(source==='thread')return false;
   if(!f.lastBlock||s.tick-f.lastBlock>=12){
     pop(s,e,'铜甲 · 绕背','#ffda8a');effect(s,'clash',e,{r:31});
     f.lastBlock=s.tick;f.blocks++;count(s,'plated');
     if(!f.pair&&f.blocks===1)lay(s,f,s.p,118,63);
   }
   return true;
 }
 function start(s,q,e,a,b){
   const p=s.p,f=q.plan={a,id:s.tick,lead:e.id,mate:b?.id||0,pair:!!b,
     from:pos(e),foot:pos(p),pin:pos(p),axis:angle(e,p),arc:1.72,n:0,blocks:0,
     age:0,side:(e.id+(q.turns||0)+(e.fury||0))%2?1:-1,limit:348};
   for(const v of [e,b])if(v){
     v.follow121=v.back121=0;v.speed=0;face(v,p);
   }
   const dir=f.axis;
   if(b){
     count(s,'pairs');q.pairWave=s.wave;
     f.pin=pos(b);
     if(a===2)mark(s,f,e,beam(e,p,47),64,'夹道 · 封路',1);
     if(a===3)mark(s,f,e,disc(p,103),62,'霜囚 · 冰心',1);
     if(a===4)mark(s,f,e,sector(e,dir,Math.min(270,92+distance(e,p)),1.37),64,'铁壁 · 盾推',1);
     if(a===5)mark(s,f,e,beam(e,p,48,144),59,'换影 · 前刃',1,'rush');
     warning(s,title(f)+' · '+hint(f));
     return;
   }
   q.turns=(q.turns||0)+1;
   q.casts=(q.casts||0)+1;count(s,'formations');
   // Decide on the previous exchange, then commit. Do not inspect input,
   // weapon, cooldown or the next position while an attack is live.
   const h=q.read;
   f.style=distance(p,e)>265&&h.far>h.near?'far':h.parries>0?'guard':h.run>95?'run':'press';
   q.read=null;
   if(e.duel){e.duel.pressure=0;e.duel.wait=Math.max(e.duel.wait,79)}
   if(a===0){
     f.pin=aside(p,dir,110,f.side,e);
     mark(s,f,e,beam(e,p,54,110),72,'拖锚 · 头钩',1);
   }else if(a===1){
     f.pin=aside(p,dir,195,f.side,e);
     f.perch=aside(e,dir,202,-f.side,f.pin);
     mark(s,f,e,beam(e,p,47,400),62,'留竹 · 先矢',1);
   }else if(a===2){
     f.pin=aside(p,dir,114,f.side,e);
     f.lockAt=75-s.diff*3;
     if(distance(e,p)<260)across(s,f,e,e,aside(e,dir+PI,159,1,p));
   }else if(a===3){
     f.pin=clip(p);lay(s,f,f.pin,99,62);
     f.perch=aside(e,dir,199,f.side,f.pin);
     mark(s,f,e,disc(f.pin,99),62,'踏霜 · 镜裂',1);
   }else if(a===4){
     f.arc=1.89;
     f.pin=clip(offset(e,dir+PI,93));
     if(distance(f.pin,e)<60)f.pin=aside(e,dir,95,f.side,p);
     mark(s,f,e,sector(e,dir,247,f.arc),83,'扇甲 · 炉门',1);
   }else{
     // A player who keeps range gets converging lanes. Close guards draw a
     // closing ring. Repeated runs across one lane invite a returning cut.
     f.pin=aside(p,dir,138,f.side,e);lay(s,f,p,127,63);
     f.perch=aside(e,dir,218,-f.side,f.pin);
     f.other=aside(f.pin,angle(f.pin,p),177,-f.side,p);
     const spin=Math.sign(h.cross||0);
     f.sweep=f.style==='far'&&Math.abs(h.cross)>31;
     if(f.sweep)count(s,'starSweeps');
     const cut={...pos(e),shape:'sweep',inner:183,r:Math.max(569,distance(e,p)+186),
       a:dir+spin*.48,arc:.58,spin,entry:dir};
     const z=f.sweep?cut:f.style==='far'?beam(e,p,61,260):f.style==='guard'?ring(p,75,236):
             f.style==='run'?beam(f.pin,p,63,180):disc(p,119);
     mark(s,f,e,z,64,f.sweep?'落子 · 断弧':'落子 · '+({far:'追弦',guard:'合围',run:'截路',press:'离刃'})[f.style],1);
   }
   if(s.spar121&&!s.spar121.names.includes(title(f)))s.spar121.names.push(title(f));
   warning(s,title(f)+' · '+hint(f));
 }
 function release(s,z,e,parried){
   const f=s.road?.room?.plan;
   if(!f||!e||z.scheme!==f.id||e.hp<=0||e.break||e.shift||s.phase!=='fight')return;
   const p=s.p,k=z.part,a=f.a;
   if(f.pair){
     const b=get(s,f.mate);
     if(parried||!b){cancel(s,f,'架断合击');return}
     if(k>1){cancel(s,f);return}
     const target=a===5?pos(p):f.foot;
     const follow=a===2?beam(b,target,52,268):a===3?ring(target,91,249):
                  a===4?beam(b,p,72,133):beam(b,target,52,172);
     face(b,target);
     mark(s,f,b,follow,[0,0,46,48,52,49][a],['','','夹道 · 侧袭','霜囚 · 外环','铁壁 · 锻锤','换影 · 回刃'][a],2,a===5?'rush':'hit');
     return;
   }
   const cast=(shape,time,name,part,kind='hit')=>mark(s,f,e,shape,time,name,part,kind,17+(e.fury||0));
   const aim=pos(p);
   if(a===0){
     if(parried){cancel(s,f,'架断重锚');return}
     if(k===1){
       across(s,f,e,e,f.pin);
       cast(beam(f.pin,f.foot,68,204),58,'拖锚 · 回潮',2);
       return;
     }
   }
   if(a===1){
     if(k===1){
       across(s,f,e,e,f.pin);f.depart=0;
       cast(beam(f.pin,aim,49,375),55,'折竹 · 侧矢',2);
       return;
     }
     if(k===2&&(e.fury||f.style==='far'||!parried)){
       cast(beam(f.from,aim,53,367),48,'留竹 · 回矢',3);
       return;
     }
   }
   if(a===2){
     if(f.collision){cancel(s,f,'撞碑倒地');return}
     if(k===1){
       cast(disc(f.foot,111),46,'沙雷 · 踏阵',2);
       return;
     }
     if(k===2){
       cast(beam(e,aim,57,191),52,'金戟 · 回马',3,'rush');
       return;
     }
   }
   if(a===3){
     if(k===1){
       f.cracked=true;f.returnAt=s.tick+83;f.ready=!!f.away;
       if(f.ready)warning(s,'冰面已融 · 踩回镜心');
       cast(ring(f.pin,83,241),59,'返镜 · 冰轮',2);
       return;
     }
     if(k===2){
       cast(disc(aim,102),53,'封湖 · 残影',3);
       return;
     }
     if(k===3){
       across(s,f,e,e,f.pin);
       cast(beam(f.pin,aim,55,280),48,'封湖 · 照影',4);
       return;
     }
   }
   if(a===4){
     if(k===1){
       const vent=f.blocks>=2;
       f.splash=f.vent=vent;
       if(vent){
         warning(s,'炉火外泄 · 走进内圈');
         cast(ring(e,94,326),51,'开炉 · 流火',2);
       }else cast(beam(e,aim,73,131),56,'合炉 · 锻锤',2);
       return;
     }
     if(k===2){
       f.splash=false;f.vent=true;
       cast(disc(aim,128),50,'落铁 · 熔池',3);
       return;
     }
   }
   if(a===5){
     if(k===1){
       across(s,f,e,e,f.pin);
       cast(beam(f.pin,aim,58,310),54,'斗转 · 贯星',2);
       return;
     }
     if(k===2){
       across(s,f,e,e,f.other);lay(s,f,p,132,57);
       cast(beam(f.other,aim,62,348),52,'移星 · 折光',3);
       return;
     }
     if(k===3){
       const last=f.style==='far'?beam(e,aim,67,202):f.style==='guard'?disc(aim,132):ring(f.foot,79,311);
       cast(last,50,'归墟 · '+(f.style==='far'?'追月':f.style==='guard'?'坠星':'收网'),4,f.style==='far'?'rush':'hit');
       return;
     }
   }
   cancel(s,f);
 }
 // A floor is a place, never an incoming strike. One dose per patch,
 // only after continuous exposure. Leaving the hatching removes all buildup.
 // A guard, dash or invulnerability in progress cannot be stolen by the floor.
 const FLOORS=['','','流沙','霜蚀','铜汁','星蚀'];
 function lay(s,f,o,r,t){
   f.floor={...disc(o,r),need:t+(s.diff===0?18:0),dose:0,life:t+93};
 }
 function ground(s,f,e){
   const g=f.floor,p=s.p;
   if(!g)return;
   if(--g.life<=0){f.floor=null;return}
   if(!inside(g,p)){
     if(g.dose>=22)count(s,'leftFloor');
     g.dose=0;return;
   }
   g.dose=Math.min(g.need,g.dose+1);
   if(g.dose<g.need||p.evading||p.guard||p.immune||s.build127?.mask&1)return;
   f.floor=null;count(s,'scorched');
   E.suffer(s,14,e,false,FLOORS[f.a],{shape:'disc',floor:true});
 }
 function loose(f){
   return !f.pair&&[1,3,5].includes(f.a);
 }
 function act(s,q,f,a){
   const e=get(s,f.lead),b=get(s,f.mate),p=s.p;
   if(!e||e.shift||f.pair&&!b||++f.age>f.limit){cancel(s,f);return}
   if(e.break||b?.break){broken(s,e);return}
   if(f.pair)return;
   ground(s,f,e);
   if(f.depart&&f.age>=f.depart&&!f.slide){
     f.depart=0;f.slipped=true;
     across(s,f,e,e,f.perch);count(s,'sidesteps');
   }
   if(f.slide){
     const {from,to,start,end}=f.slide;
     const t=clamp((s.tick-start)/(end-start),0,1),v=t*t*(3-2*t);
     e.x=from.x+v*(to.x-from.x);e.y=from.y+v*(to.y-from.y);
     e.walk+=1.2;
     if(t===1){f.slide=null;face(e,p)}
   }
   const shadow=s.echo&&ghostAt(s.echo);
   const steps=(o,r=45)=>distance(p,o)<=r||!!(shadow&&distance(shadow,o)<=r);
   if(a===0&&steps(f.pin)){cancel(s,f,'踩锚止潮');return}
   if(a===1&&steps(f.pin,54)){cancel(s,f,'截竹擒身');return}
   if(a===2&&!f.lock){
     // The dashed aiming guide is not a live attack. Freeze the exact same
     // corridor as a damaging zone only once the tell begins.
     const dir=angle(e,p),o=beam(e,p,51,240);
     f.guide=o;f.lined=inside(o,f.pin,7)&&delta(dir,angle(e,f.pin))<1.15;
     face(e,p);
     if(f.age>=f.lockAt){
       f.lock=true;f.foot=pos(p);f.collision=f.lined;
       if(!f.lined)lay(s,f,p,102,69);
       const z=f.collision?lane(e,f.pin,51):o;
       mark(s,f,e,z,57,'金戟 · 撞关',1,'rush',20);
       warning(s,f.collision?'将撞石碑 · 横闪':'长戟已定 · 横闪');
     }
   }
   if(a===3){
     if(distance(p,f.pin)>99)f.away=true;
     if(f.cracked&&f.away&&s.tick<f.returnAt){f.ready=true;f.floor=null}
     if(f.ready&&f.away&&s.tick<f.returnAt&&steps(f.pin,57)){cancel(s,f,'返镜破冰');return}
     if(s.tick>=f.returnAt)f.ready=false;
   }
   if(a===5){
     if(!f.n&&steps(f.pin,53)){
       f.n=1;pop(s,f.pin,'壹 · 亮','#8dfcdf');effect(s,'link',f.pin);
     }
     if(f.n&&steps(f.other,53))cancel(s,f,'双星归位');
   }
 }
 function pair(s,q,a){
   // These are squad engagements, not additions to escort, puzzle or
   // intermission rooms. Never combine a pincer with the commander's order.
   if(a<2||q.m!=='b'&&q.m!=='q'||q.guardian||s.spar121||s.order121||
      s.wave<0||s.wave===q.pairWave||s.enemies.length<2||
      s.roomTime-s.formedAt<31||s.zones.some(z=>!z.good&&!z.cancelled))return;
   const lead=s.enemies.find(e=>e.hp>0&&!e.spawn&&!e.move&&!e.stun&&!e.break&&!e.recover&&e.type<6);
   if(!lead)return;
   let mate,score=-1,active=0;
   for(const v of s.enemies){
     if(v.move){active++;continue}
     if(v===lead||v.hp<=0||v.spawn||v.stun||v.break||v.recover||v.type>=6)continue;
     const d=distance(v,lead);
     if(d>score){score=d;mate=v}
   }
   if(mate&&!active&&score>91)start(s,q,lead,a,mate);
 }
 // An actual flank call is earned by two separated hits at long range.
 // One such call per duel (one more in the final lord's last phase).
 // This reads completed hits only, so a single fan of arrows is one volley.
 const GUARD=[
   [0,'沙骑','夹沙突骑','引向侧边，或架住突刺'],
   [3,'霜哨','霜哨封路','留意内圈，向哨兵靠近'],
   [4,'炉卫','盾落封门','绕到盾后，错开震地'],
   [5,'星隼','星隼折袭','先横移，再切回来路']
 ];
 function rally(s,e,source){
   const r=s.road,q=r.room,a=r.area,p=s.p;
   if(q.call&&e.id===q.boss&&distance(e,p)<147&&(source==='basic'||source==='counter')){
     repel(s);return;
   }
   if(a<2||r.kind===1||s.spar121||q.m!=='k'||e.id!==q.boss||source!=='basic'||
      e.break||e.shift||e.hp<=0||q.call||q.plan||s.enemies.length>1||q.called||
      distance(e,p)<=265)return;
   if(s.smith?.sig||e.duel?.window||e.standardLife>0||e.move?.challenge!=null||
      s.zones.some(z=>z.surge&&!z.cancelled)||q.shotAt!=null&&s.tick-q.shotAt<17)return;
   if(q.shotAt==null||s.tick-q.shotAt>152){q.shotAt=s.tick;return}
   const d=angle(e,p),side=((p.x-e.x)*(p.vy||0)-(p.y-e.y)*(p.vx||0))>=0?1:-1;
   const pin=aside(p,d,202,side,e);
   q.call={...pin,life:64,max:64};q.called=true;q.shotAt=null;count(s,'alarms');
   effect(s,'spawn',pin,{r:49});
   warning(s,GUARD[a-2][1]+'将至 · 踩旗或近击截援');
 }
 function repel(s){
   const q=s.road.room;
   if(!q.call)return;
   effect(s,'link',q.call);q.call=null;count(s,'denied');
   pop(s,s.p,'截援','#93ffdb');qi(s,11);
 }
 function call(s,q,a,e){
   const t=q.call;
   if(distance(s.p,t)<48){repel(s);return}
   if(--t.life>0)return;
   q.call=null;
   if(s.enemies.length>1)return;
   const v=E.addFoe(s,GUARD[a-2][0],t.x,t.y,1);
   v.spawn=15;v.roadSkin=v.type;v.attackIndex=0;v.retainer=a;v.firstCall=true;
   s.road.seen|=1<<v.type;
   if(s.smith)E.Smith.enemy(s,v);
   count(s,'retainers');effect(s,'spawn',v,{r:41});pop(s,v,GUARD[a-2][1],'#ffdf9a');
 }
 function retainer(s,e){
   if(!e.firstCall||e.move||e.break||e.stun||e.recover)return false;
   const a=e.retainer,p=s.p,t=pos(p),dir=angle(e,p),name=GUARD[a-2][2];
   const z=a===2?beam(e,t,43,173):a===3?ring(t,67,207):
           a===4?disc(t,114):beam(e,t,51,113);
   const kind=a===4?'leap':a===3?'hit':'rush';
   E.wind(s,e,z,name,59,16,true,kind,{roadStrike:true,retainer:a,origin:pos(e)});
   e.dir=dir;e.firstCall=false;e.move.link121=false;
   const v=e.move;
   for(const b of s.enemies)if(b!==e&&b.move&&Math.abs(b.move.life-v.life)<30)
      v.life=v.max=b.move.life+30;
   for(const x of s.zones)if(!x.good&&!x.cancelled&&Math.abs(x.life-v.life)<28)v.life=v.max=x.life+28;
   return true;
 }
 function pursuit(s,z,e,parried){
   if(!e||parried||e.break||e.stun||e.hp<=0)return;
   if(z.retainer===5)hostile(s,beam(z.origin,s.p,43,152),48,15,e,true,
     '星隼 · 掠回',{roadStrike:true,followRoad:true});
   if(z.retainer===3)hostile(s,disc(z,84),49,13,e,true,
     '霜哨 · 收冰',{roadStrike:true,followRoad:true});
 }
 // An intermission remembers how its preceding phase was fought. The
 // stored technique advances an objective only after a real interaction.
 // An unresolved seal can be recovered by a lamp line, stamped out or parried.
 const GIFTS={
   d:'断锁震裂其余锁',l:'点灯击退守军',x:'拦一萤，再引一萤',
   v:'还一矢，破两弩',t:'入场切断同命',c:'登台后石碑代守',
   p:'踩一阵，留下一影',f:'穿一钱，再破一钱'
 };
 const SIGNS=['回潮','竹风','裂城','寒镜','熔芯','夜蚀'];
 function transfer(s,casts,taken){
   const r=s.road,q=r.room,a=r.area;
   if(!casts||r.kind===1||s.spar121?.focus>=0)return;
   const pads=q.m==='v'?q.towers:q.objs,pts=[at(535,206),at(561,449),at(550,328),
     at(381,350),at(742,306),at(184,302),at(935,353)];
   let best=-1,point;
   for(const o of pts){
     let score=Math.min(231,distance(o,s.p));
     for(const v of pads)score=Math.min(score,distance(v,o)*1.5);
     if(score>best){best=score;point=o}
   }
   q.relay={...point,good:!!taken,wait:105-a*7,casts:0,step:q.n};
   if(taken)count(s,'carried');
   else count(s,'residues');
 }
 function rescue(s,z){
   const q=s.road.room,u=q.relay;
   if(!u||u.good||distance(z,z.to)<94||!inside(z,u,17))return;
   for(const v of s.zones)if(v.residue)v.cancelled=true;
   u.good=true;u.step=q.n;
   effect(s,'link',u);count(s,'reclaimed');
   pop(s,u,'收灯夺式','#9fffd8');
 }
 function quiet(s,parry=false){
   const q=s.road.room,u=q.relay;
   if(!u||u.good)return;
   for(const v of s.zones)if(v.residue)v.cancelled=true;
   pop(s,u,parry?'架散余阵':'踏碎余阵','#a6ffe6');
   count(s,'doused');q.relay=null;
 }
 function counterseal(s,parry){
   const q=s.road.room,u=q.relay;
   if(!u||u.good)return;
   if(parry){quiet(s,true);return}
   if(u.casts>=(s.road.area>=3?2:1)){q.relay=null;return}
   u.wait=92;
 }
 function relay(s,q,a){
   const u=q.relay,m=q.m,p=s.p;
   if(!u||!q.guardian||u.good)return;
   if(!q.lamp&&distance(p,u)<42){quiet(s);return}
   if(u.wait>0&&--u.wait>0)return;
   if(q.volley||s.shots.some(b=>b.returnTrial&&!b.friendly)||
      s.zones.some(z=>!z.cancelled&&(z.residue||z.surge||z.owner&&z.life<36)))return;
   const j=u.casts++,name=SIGNS[a]+'余阵';
   let z;
   if(a===0)z=beam(u,p,44,156);
   if(a===1)z=beam(offset(p,0,p.x<560?692:-692),p,49,510);
   if(a===2)z=disc(p,110);
   if(a===3)z=j?disc(p,107):ring(p,91,238);
   if(a===4)z=j?ring(p,93,271):beam(u,p,68,324);
   if(a===5)z=j?beam(u,p,69,160):disc(p,117);
   const time=62+(s.diff===0?13:0);
   if(m==='v')q.cool=Math.max(q.cool,time+23);
   hostile(s,z,time,14,null,true,name,{residue:true,roadStrike:true});
   effect(s,'warn',u,{parryable:true,kind:'hit'});
 }
 function releaseGift(s,q){
   const u=q.relay;
   if(!u?.good||q.n>=q.goal&&q.m!=='p'&&q.m!=='c')return;
   const m=q.m,lit=o=>{if(o)effect(s,'link',o);q.n++};
   if(m==='p'||m==='c'){
     if(q.n<=u.step)return;
   }else if(m==='t'){
     if(!q.tethers?.length||q.broken)return;
     q.broken=true;q.remedy=null;
   }else{
     if(q.n<=u.step)return;
     if(m==='d'){
       for(const v of q.objs)if(v.hp>0){v.hp=Math.max(1,v.hp-1);effect(s,'clash',v,{r:29})}
     }else if(m==='f'){
       const slot=q.objs.find(o=>o.hp>0);
       if(!slot)return;
       slot.hp=0;lit(slot);
     }else if(m==='x'){
       const o=q.objs.find(v=>!v.sent);
       if(!o)return;
       o.sent=true;lit(o);
     }else if(m==='l'){
       for(const v of s.enemies)if(v.hp>0){
         v.move=null;v.stun=Math.max(v.stun,89);
         const t=clip(offset(v,angle(s.p,v),152),v.r+1);
         v.x=t.x;v.y=t.y;effect(s,'clash',v,{r:34});
       }
       s.p.dash=E.maxDash(s);
     }else if(m==='v')lit(q.towers[(q.signal||1)%4]);
   }
   count(s,'borrowed');pop(s,s.p,'借势 · '+SIGNS[s.road.area],'#92ffe3');
   q.relay=null;
 }
 function occupy(q){
   const u=q.relay;
   if(!u?.good||u.step!==q.n)return;
   if(q.m==='c'){
     if(q.hold&&!q.contest)u.fort=true;
     if(u.fort)q.hold=true;
   }else if(q.m==='p'){
     const a=q.objs[q.n*2],b=q.objs[q.n*2+1];
     if(!u.echo&&(a.on||b.on))u.echo=a.on?1:2;
     if(u.echo===1)a.on=true;
     if(u.echo===2)b.on=true;
   }
 }
 function objective(s){
   const q=s.road.room,u=q.relay;
   if(!u)return '';
   if(!u.good)return '余阵 · 踩碎或收灯夺式';
   if(u.fort)return '石碑代守 · 清走争夺者';
   if(u.echo)return '影已留阵 · 踏入另一阵';
   return '借势 · '+GIFTS[q.m];
 }
 function tick(s){
   const r=s.road,q=r.room,a=r.area;
   if(q.current||q.edict||r.kind===1||s.practice||s.spar121?.focus>=0&&!practice(s))return;
   if(q.call){
     const commander=get(s,q.boss);
     if(commander&&!commander.shift)call(s,q,a,commander);
     else q.call=null;
   }
   if(q.plan){act(s,q,q.plan,a);return}
   if(q.planWait>0)q.planWait--;
   if(q.m!=='k'){
     if(q.relay)relay(s,q,a);
     if(!q.planWait)pair(s,q,a);
     return;
   }
   const e=get(s,q.boss);
   if(!e||e.spawn||e.shift)return;
   const p=s.p,d=distance(e,p);
   const h=q.read||(q.read={age:0,parries:0,last:s.stats.parries,far:0,near:0,run:0,origin:pos(p)});
   h.age++;h.parries=s.stats.parries-h.last;
   if(d>260){
     h.far++;
     const dx=p.x-e.x,dy=p.y-e.y;
     const lateral=(dx*(p.vy||0)-dy*(p.vx||0))/d;
     h.cross=clamp((h.cross||0)*.982+lateral,-145,145);
   }else{
     h.near++;h.cross=(h.cross||0)*.94;
   }
   h.run=Math.max(h.run,distance(h.origin,p));
   if(q.call||q.planWait>0||e.move||e.recover||e.stun||e.break||e.back121||e.follow121>s.tick||
      s.smith?.sig||e.duel?.screen||e.duel?.window||e.standardLife>0||
      s.zones.some(v=>!v.good&&!v.cancelled&&(v.owner===e.id||v.surge)))return;
   if(!practice(s)){
     // Give each ordinary opening time to resolve. A fast flank or an
     // early poise break can skip the pattern on a short phase.
     if(h.age<(q.casts?101:57)||!q.casts&&!e.attackIndex&&!e.duel?.casts&&h.age<155)return;
   }else if(h.age<9)return;
   start(s,q,e,a);
 }
 // The book drill is a disposable four-attempt challenge. Judge the
 // interaction, not damage or equipment. It cannot advance a campaign.
 function training(s){
   const lesson=s.spar121,q=s.road.room;
   if(!practice(s))return false;
   if(!lesson.judge||s.phase!=='fight')return true;
   lesson.tried=(lesson.tried||0)+1;
   const win=s.stats.solved>=2,done=win||lesson.tried>=4;
   const result=lesson.judge;lesson.judge='';
   if(done){
     s.phase=win?'won':'lost';E.events(s,s.phase);
     if(!win)s.cause='未能破阵';
     return true;
   }
   const e=get(s,q.boss),p=s.p;
   Object.assign(e,at(p.x<560?815:305,p.y<330?405:235),{stun:0,recover:0,move:null,spawn:24,cd:0});
   face(e,p);
   s.echo=null;s.shots=[];s.zones=[];s.mirror=null;
   q.read=null;q.lamp=null;q.cut=q.cd=0;q.planWait=69;
   p.hp=p.max;p.dash=E.maxDash(s);p.guard=p.guardQueue=p.guardCd=0;
   warning(s,result+' · 已破 '+(s.stats.solved||0)+'/2　余 '+(4-lesson.tried)+' 试');
   return true;
 }
 function reset(s){
   const q=s.road.room;
   q.plan=null;q.read=null;q.planWait=0;q.casts=0;q.call=null;q.shotAt=null;
   q.claimed=false;q.relay=null;
   if(s.road.area===5&&get(s,q.boss)?.fury===1)q.called=false;
 }
 function valid(s){
   const r=s.road,q=r.room,f=q.plan,h=q.read;
   const pt=o=>o&&Number.isFinite(o.x)&&Number.isFinite(o.y)&&Math.abs(o.x)<5000&&Math.abs(o.y)<5000;
   const nat=(v,max=1e9)=>Number.isInteger(v)&&v>=0&&v<=max;
   if([q.planWait,q.turns,q.casts,q.pairWave,q.solved].some(v=>v!=null&&!nat(v)))return false;
   if(h&&(!pt(h.origin)||h.cross!=null&&!Number.isFinite(h.cross)||![h.age,h.parries,h.last,h.far,h.near,h.run].every(Number.isFinite)))return false;
   const u=q.relay;
   if(u&&(!pt(u)||!q.guardian||!Object.hasOwn(GIFTS,q.m)||typeof u.good!=='boolean'||
      !nat(u.casts,2)||!nat(u.step,q.goal)||!nat(u.wait,120)||u.echo&&!nat(u.echo,2)))return false;
   if(s.zones.some(z=>z.residue&&!z.cancelled&&(!u||u.good||!pt(z)||z.shape==='lane'&&!pt(z.to)||!nat(z.life,85))))return false;
   if(q.call&&(!pt(q.call)||!nat(q.call.life,64)||q.call.max!==64||q.m!=='k'||r.area<2))return false;
   if(s.enemies.some(v=>v.retainer!=null&&(!nat(v.retainer,5)||v.retainer<2)))return false;
   if(!f)return !s.zones.some(z=>z.scheme!=null&&!z.cancelled);
   if(f.a!==r.area||typeof f.pair!=='boolean'||f.pair&&(f.a<2||!['b','q'].includes(q.m))||
      !f.pair&&q.m!=='k'||!get(s,f.lead)||f.pair&&!get(s,f.mate)||
      !nat(f.id)||!nat(f.age,348)||f.limit!==348||!nat(f.n,1)||!nat(f.blocks)||!pt(f.pin)||
      !pt(f.from)||!pt(f.foot)||!Number.isFinite(f.axis)||!Number.isFinite(f.arc)||
      !f.pair&&f.a===5&&!pt(f.other)||!f.pair&&f.a===2&&!nat(f.lockAt,80)||
      f.perch&&!pt(f.perch)||f.depart&&!nat(f.depart,140)||
      f.floor&&(!pt(f.floor)||f.floor.shape!=='disc'||!nat(f.floor.r,144)||
        !nat(f.floor.need,120)||!nat(f.floor.dose,f.floor.need)||!nat(f.floor.life,222))||
      f.guide&&(!pt(f.guide)||!pt(f.guide.to))||
      f.slide&&(!pt(f.slide.from)||!pt(f.slide.to)||!nat(f.slide.start)||f.slide.end!==f.slide.start+18))return false;
   return s.zones.every(z=>z.scheme==null||z.cancelled||
     z.scheme===f.id&&(z.owner===f.lead||z.owner===f.mate)&&pt(z)&&
     (z.shape!=='lane'||pt(z.to))&&nat(z.life,130)&&nat(z.part,4));
 }
 return {PLANS,PAIRS,FLOORS,GUARD,training,transfer,releaseGift,occupy,objective,counterseal,rally,retainer,pursuit,remember,title,hint,shield,busy,tick,release,cut,broken,reset,valid};
}
return {bind};
});
