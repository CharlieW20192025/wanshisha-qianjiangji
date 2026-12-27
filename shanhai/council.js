/* 山海劫 · 潮鉴
 * 对局内只处理公开事件。策略网络的训练、对照与评估在 x2/learn 中离线运行。
 * 菜单由正式战斗引擎提供，选中后锁定，绝不通过再抽牌或重掷随机数选招。
 */
'use strict';
(function(S){
 const {max,min,round,abs}=Math;
 const sum=(a,fn)=>{let n=0;for(const x of a)n+=fn(x);return n};
 const cap=(x,hi=1)=>min(hi,max(x,0));
 const tenth=x=>round(x*10)/10;
 const band=n=>n<7?0:n<17?1:2;
 const tree=['强攻','架盾','蓄势','转招'];
 function lock(r){
  const b=r.b,team=S.alive(r);
  b.exposed={incoming:sum(team,e=>{const a=S.intent(r,e);return a.dmg*a.hits}),life:team.map(e=>[e.i,e.hp,e.armor,e.poison]),turn:b.turn}
 }
 function observe(r){
  const b=r.b,o=b.exposed;
  if(!o||o.turn!==b.turn)return;
  const p=b.p,guard=cap(p.armor-b.carryArmor+5*p.vanish+2*p.parry,40);
  let hit=0,toxin=0,removed=0;
  for(const [i,h,a,t] of o.life){
   const e=b.enemies[i];if(!e)continue;
   hit+=max(0,h-e.hp)+max(0,a-e.armor);toxin+=max(0,e.poison-t);
   if(!e.hp||e.seal||e.skip)removed++;
  }
  const redirected=+(b.shift||b.decided&&b.enemies[0]?.skip),kind=redirected?3:
   guard>=max(5,o.incoming*.53)&&guard>=hit*.39?1:hit>=10||removed?0:2;
  // 跨战只带走衰减计数，不存玩家的手牌、完整操作或随机源。
  const history=r.tactics??={n:0,lanes:[null,null,null]};
  history.n++;
  for(const i of [band(o.incoming),3]){
   const lane=history.lanes[i]??={count:0,n:0,g:0,d:0,t:0,k:0,w:[0,0,0,0]};
   const decay=i===3?.84:.91;
   lane.count++;
   for(const [k,v] of [['n',1],['g',guard],['d',min(72,hit)],['t',min(12,toxin)],['k',+!!removed]]){
    lane[k]=round((lane[k]*decay+v)*1000)/1000;
   }
   lane.w=lane.w.map((val,j)=>round((val*decay+(j===kind?1:0))*1000)/1000)
  }
 }
 function signals(r){
  const b=r.b,p=b.p;
  const stats=r.tactics?.lanes||[];
  const lanes=[0,1,2].map(i=>{
   const u=stats[i],all=stats[3],w=u?.n||0,at=all?.n||0;
   const prior=(key,fallback)=>(3*fallback+(all?.[key]||0))/(3+at);
   const estimate=(key,fallback)=>tenth((2*prior(key,fallback)+(u?.[key]||0))/(2+w));
   const pc=[.35,.31,.25,.09].map((q,j)=>((q*3+(all?.w[j]||0))/(3+at)*2+(u?.w[j]||0))/(2+w));
   return {guard:estimate('g',b.read?.guard??5),hit:estimate('d',b.read?.pain??13),venom:estimate('t',0),kill:estimate('k',.25),n:u?.count||0,pc:pc.map(x=>round(x*1000)/1000)}
  });
  return {lanes,rounds:r.tactics?.n||0,compass:r.compass||0,revenge:!!(S.owns(r,32)&&!r.revived),hard:+b.hard,
   sky:b.sky,storm:p.storm||0,sea:r.sea,barrier:p.barrier||0,flow:p.flow||0,
   help:b.link>=3?1:0,order:b.order&&!b.decided?S.pattern(b.order,b.notes):0,queue:b.pending.filter(z=>z.turn<=b.turn).length,
   maxEnergy:b.cap||3,extra:(S.owns(r,52)?5:0),defense:p.keep?1:0,stormGuard:S.owns(r,63)*6}
 }
 function roster(r,e,m){
  // 当前招式的下一格可用罗盘查看。下轮攻击按面板基值估算，不取未来的波动。
  return {trait:e.trait,regrow:e.regrow||0,skip:!!(e.skip||e.summoned),step:e.step,atk:e.atk,edge:e.edge||0,
   raw:m.moves.map(x=>x.attack?max(1,round(x.attack*e.atk)+(e.edge||0)):0),
   redirect:m.moves.map((x,k)=>{const a=S.intent(r,e,(k-e.step%m.moves.length+m.moves.length)%m.moves.length+1);return a.hits*a.dmg})}
 }
 // 估计玩家在三种攻击压力下的反应。每条候选阵形都要面对各自的响应。
 function outlook(v,path){
  const s=v.signals,m=v.read;
  const incoming=sum(path,x=>x.a.skip?0:x.a.total);
  const lane=s.lanes[band(incoming)];
  const comfort=cap(lane.guard*.65+(m.guard||0)*.35+v.dex*.35,26);
  const punch=cap(lane.hit*.67+(m.pain??14)*.33+v.force*.27+3*s.queue+2*s.help,60);
  const low=+(v.hp<=incoming+v.poison+v.thunder+3);
  const flex=s.compass>0?min(.52,lane.pc[3]+.06*low+.05*s.order):0;
  const burst=cap(lane.pc[0]*.93-.08*low+.04, .78);
  const gather=cap(lane.pc[2]*.74, .48);
  const wall=max(.08,lane.pc[1]+.17*low);
  const total=flex+burst+gather+wall;
  return {incoming,lane,comfort,punch,weights:[burst,wall,gather,flex].map(x=>x/total),low}
 }
 function follow(e,idx,bonus,uncovered,slow){
  const menu=S.foes[e.id].moves,raw=e.formation.raw;
  let high=0,idx2=-1,hits=0;
  for(let i=0;i<menu.length;i++){
   if(i===idx&&menu.length>1)continue;
   const x=menu[i],base=raw[i]+e.str+bonus;
   const dmg=x.hits*Math.floor(max(0,base)*(uncovered?1.35:1)*(slow?.75:1));
   const impact=dmg+(x.effect==='破'?min(4,x.n):0)+(x.effect==='毒'?x.n*1.4:0);
   if(impact>high){high=impact;idx2=i;hits=x.hits}
  }
  return {high,idx:idx2,hits}
 }
 function followPressure(v,e,a,bonus=0,open=false){
  return follow(e,a.idx,bonus,v.soft>1||open,e.weak>1).high
 }
 // 公开信息下的两轮近似树。毒与场伤早于行动，群体加力晚于本轮攻击锁定。
 function probe(v,path,o,style){
  const pri=v.signals,team=v.team;
  let guard=v.armor+(v.formation?0:v.soldiers),vanish=v.vanish,deflect=v.deflect;
  guard+=round(style===0?o.comfort*.25:style===1?o.comfort*1.36+3:style===2?o.comfort*.65:o.comfort*.85);
  if(!guard)guard+=pri.extra;
  let focus=-1,value=-1e9,changed=-1,pivot=0;
  let power=round(o.punch*(style===0?1.22:style===1?.56:style===2?.76:.92));
  const states=team.map((e,i)=>{
   const a=path[i].a,extra=e.formation,soft=e.open>0?1.35:1;
   const hp=e.hp-e.poison-max(0,pri.storm+v.thunder-e.armor);
   const shield=max(0,e.armor-pri.storm-v.thunder);
   const need=(hp+shield)/soft;
   const priority=(need<=power?13:0)+a.total*.46+(a.effect==='群强'||a.effect==='群疗'?3:0)-min(20,need*.28);
   if(hp>0&&priority>value){value=priority;focus=i}
   const swing=a.total-extra.redirect[a.idx];
   if(swing>pivot&&!a.skip){pivot=swing;changed=i}
   return {hp,shield,guard:0,power:0,acid:max(0,e.poison-1),clean:false,slow:e.weak>1}
  });
  if(focus!==-1){
   const who=states[focus],f=team[focus];
   who.hp-=max(0,round(power*(f.open>0?1.35:1)*(v.weak>0?.75:1))+(v.formation?v.soldiers:0)+(team.length===1?v.gear:0)-who.shield)
  }
  const surge=style===3&&pri.compass&&pivot>0;
  let player=max(0,min(v.max,v.hp+v.regen)-v.poison),dealt=0,ward=v.ward,
   breaks=0,acid=0,open=v.soft>1,weak=v.weak>1,shut=0,energy=0,guards=0,cures=0,summons=0,spikes=0,extras=0,damageCut=0;
  function hurt(n){
   if(n&&vanish>0){vanish--;return 0}
   const hit=max(0,n-guard);guard=max(0,guard-n);player-=hit;dealt+=hit;return hit
  }
  hurt(v.thunder);
  const eachAlive=fn=>{for(let j=0;j<states.length;j++)if(states[j].hp>0)fn(states[j],team[j])};
  const heal=(x,e,n)=>{const h=min(n,max(0,e.max-x.hp));x.hp+=h;cures+=h};
  for(let i=0;i<team.length&&player>0;i++){
   const e=team[i],x=states[i],a=path[i].a;
   if(x.hp<=0||a.skip)continue;
   const rotate=surge&&i===changed;
   const actual=rotate?S.foes[e.id].moves[(a.idx+1)%e.size]:a,fx=a.sealed?'':actual.effect,n=actual.n;
   x.guard+=actual.guard;
   if(fx==='破'){breaks+=min(guard,n);guard=max(0,guard-n)}
   const base=rotate?e.formation.redirect[a.idx]/max(1,actual.hits):a.dmg;
   let lost=0;
   for(let j=0;j<actual.hits&&x.hp>0&&player>0;j++){
    lost+=hurt(max(0,base-deflect));deflect=0;
    x.hp-=max(0,v.thorns-x.guard);x.guard=max(0,x.guard-v.thorns)
   }
   if(x.hp<=0||player<=0)continue;
   if(['弱','断刃','惧','毒','迷','阻','蚀'].includes(fx)&&ward&&(fx!=='蚀'||x.acid)){
    ward--;
    if(fx==='蚀')x.acid=max(0,x.acid-n);
   }else switch(fx){
    case '阻':energy+=n;break;
    case '迷':shut+=n;break;
    case '惧':open=true;break;
    case '断刃':case '弱':weak=true;break;
    case '毒':acid+=n;break;
    case '蚀':acid+=min(n,x.acid);x.acid=max(0,x.acid-n);break;
    case '强':x.power+=n;break;
    case '群强':eachAlive(y=>y.power+=n);break;
    case '刺':spikes+=min(max(0,4-e.thorns),n);break;
    case '群疗':eachAlive((y,f)=>heal(y,f,n));break;
    case '净疗':x.acid=0;x.clean=true;x.slow=false;heal(x,e,n);break;
    case '饮':heal(x,e,min(n,lost));break;
    case '蝶':heal(x,e,min(n,v.butterflies)*3);break;
    case '群甲':eachAlive(y=>y.guard+=n);break;
    case '援':if(pri&&v.available&&states.filter(z=>z.hp>0).length+summons<3)summons++;break;
    case '逆':x.guard+=n;break;
    case '耀':x.guard+=n*max(0,e.mark-1);break;
    case '冰':extras+=min(n,1)*2;break;
    case '摧':extras+=min(n,v.gear)*1.4;break;
    case '散':extras+=min(n,v.soldiers)*1.3;break;
    case '噤':extras+=min(n,v.seals);break;
    case '断':extras+=min(n,v.link)*1.2;break;
    case '烧':case '焦':case '篡':case '锚':case '溺':extras+=min(n,3)*1.5;break;
   }
   if(e.formation.trait===11)x.guard+=4;
   if(e.formation.trait===6&&v.round%2===0)eachAlive(y=>{if(x!==y)y.guard+=3});
   if(e.formation.regrow>0)heal(x,e,2)
  }
  const finish=player<=0&&!pri.revenge;
  let next=0,alive=0,removed=0,staying=0,rawPower=0,largest=0,fragile=0;
  const damage=max(1,o.punch*(weak?.77:1)*(1-cap(energy/max(pri.maxEnergy,1),.68)));
  for(let i=0;i<team.length;i++){
   const x=states[i],e=team[i],a=path[i].a;
   if(x.hp<=0){removed+=a.total;continue}
   alive++;guards+=min(x.guard,damage);
   rawPower+=x.power;
   const left=x.hp+x.guard-x.acid;
   const chance=cap(left/(damage*1.25+1));
   const f=follow(e,surge&&i===changed?(a.idx+1)%e.size:a.idx,x.power,open,x.slow);
   const burst=f.high;
   const risk=left<=0?1:(1-chance)*(team.length===1?1:.45);
   next+=burst*(1-risk);largest=max(largest,burst*(1-risk));fragile+=risk;staying+=min(max(0,left),damage*2)
  }
  const defense=max(0,o.comfort+pri.barrier+pri.stormGuard+v.deflect-energy*2-shut);
  const after=alive?max(0,next-defense)+acid+max(0,v.poison-1):0;
  const hazard=cap((dealt+after+v.poison-v.hp+4)/8);
  const leverage=alive?min(10,shut*1.4+energy*3+acid*.8+spikes*(1+(v.read.attack||0))+.35*guards+.46*cures+extras+summons*5+(weak?2.4:0)):0;
  const value2=min(v.hp,dealt)+.61*min(max(0,player),after)+.54*leverage+4*hazard+
    (finish?19:0)-(alive?0:6)-fragile*1.2+(v.ward-ward)*.9;
  return [value2,dealt,after,+finish,hazard,alive,removed,guards,cures,rawPower,acid,energy,shut,breaks,spikes,summons,extras,fragile,staying,largest,ward,+(open&&v.soft<=1),+(weak&&v.weak<=1)]
 }
 function summarize(v,row){
  const path=row.line,o=outlook(v,path);
  const branches=[0,1,2,3].map(i=>probe(v,path,o,i));
  const avg=branches[0].map((_,j)=>branches.reduce((n,z,i)=>n+z[j]*o.weights[i],0));
  const lower=min(...branches.slice(0,o.weights[3]?4:3).map(q=>q[0]));
  const marker=o.weights.indexOf(max(...o.weights));
  return {o,branches,avg,lower,marker,score:avg[0]*.78+lower*.22}
 }
 // 输入以阵形为单位，不以敌人编号或海图种子为特征。同一招由不同敌人使用可以迁移经验。
 const keys=['强','群强','群甲','群疗','净疗','刺','惧','弱','断刃','毒','蚀','饮','援','阻','迷','隐','破','掠','摧','蝶','散','断','噤','冰','耀','逆','锚','烧','溺','篡','焦'];
 function encode(v,row,z=summarize(v,row)){
  const {o,branches,avg,lower,score}=z,m=v.read,s=v.signals,t=v.team,path=row.line;
  const totals=Array(keys.length).fill(0);
  let attack=0,hits=0,block=0,fx=0,raw=0,cost=0,chance=0,hp=0,armor=0,heavy=0;
  for(let i=0;i<t.length;i++){
   const e=t[i],a=path[i].a;
   hp+=e.hp;armor+=e.armor;
   if(a.skip)continue;
   attack+=a.total;hits+=a.hits;block+=a.guard;fx+=path[i].value;
   heavy=max(heavy,a.total);
   raw+=followPressure(v,e,a);
   cost+=max(0,a.total-e.formation.redirect[a.idx]);
   chance+=a.total*cap((e.hp+e.armor-e.poison)/(o.punch+1));
   if(!a.sealed&&a.effect){
    const j=keys.indexOf(a.effect);
    if(j>=0)totals[j]+=a.n
   }
  }
  const X=[v.round,v.diff,v.hp,v.hp/v.max,v.armor,v.ward,v.thorns,v.soft,v.weak,v.poison,v.regen,v.dex,v.force,v.soldiers,v.butterflies,v.gear,v.link,v.seals,v.focus,v.vanish,v.thunder,v.deflect,
   t.length,+t[0].boss,s.hard,s.compass,+s.revenge,s.storm,s.barrier,s.flow,s.order,s.queue,s.maxEnergy,
   m.attack,m.utility,m.guard,m.pain,m.tempo,m.uses,m.delay,m.poison,m.marks,
   hp,armor,sum(t,e=>e.str),sum(t,e=>e.open),sum(t,e=>e.poison),sum(t,e=>e.weak),sum(t,e=>e.peak),
   row.score,row.open,row.likely,row.brace,row.lethal,row.swift,
   attack,hits,block,fx,raw,cost,chance,heavy,o.punch,o.comfort,o.low,o.lane.venom,o.lane.kill,...o.weights,
   score,lower,...avg,...branches.flatMap(q=>q.slice(0,4)),...totals];
  return X.map(n=>max(-512,min(1024,n??0)))
 }
 let known,network;
 function prepare(){
  if(S.oracle===known)return network;
  known=S.oracle;network=null;
  if(!known||known.schema!==1||known.mean?.length!==144||known.std?.length!==144||known.layers?.length!==3)return null;
  let size=144;
  for(const m of known.layers){
   if(!Number.isInteger(m.n)||m.n<1||m.n>128||m.w?.length!==size*m.n||m.b?.length!==m.n)return null;
   size=m.n
  }
  if(size!==1||!known.std.every(x=>x>0&&Number.isFinite(x)))return null;
  return network={x:new Float64Array(144),mu:Float64Array.from(known.mean),inv:Float64Array.from(known.std,x=>1/x),
   layers:known.layers.map(m=>({w:Float64Array.from(m.w),b:Float64Array.from(m.b),out:new Float64Array(m.n)}))}
 }
 // Standalone CPU inference. Inference consumes no game randomness.
 function predict(input){
  const net=prepare();if(!net||input.length!==net.x.length)return null;
  let x=net.x;
  for(let i=0;i<x.length;i++)x[i]=max(-5,min(5,(input[i]-net.mu[i])*net.inv[i]));
  for(let l=0;l<net.layers.length;l++){
   const {out,w,b}=net.layers[l];
   for(let i=0,k=0;i<out.length;i++){
    let n=b[i];
    for(let j=0;j<x.length;j++)n+=x[j]*w[k++];
    out[i]=l===2?n:n/(1+Math.exp(-n))
   }
   x=out
  }
  return Number.isFinite(x[0])?x[0]:null
 }
 function rank(v,lines){
  if(!lines.length||!S.oracle||!v.signals)return;
  return weigh(v,lines)
 }
 // 保留明确的战术反制。模型在缺少对应训练样本时容易一味追求本轮伤害。
 function doctrine(v,row,z){
  let prior=0;
  const team=v.team,units=team.filter(e=>e.hp>e.poison);
  let help=0,block=0,boost=0,aid=0,stifle=0;
  for(let i=0;i<row.line.length;i++){
   const e=team[i],a=row.line[i].a;
   if(e.hp<=e.poison||a.skip||a.sealed)continue;
   const n=a.n;
   switch(a.effect){
    case '净疗':if(e.poison>=4||e.weak&&e.open)prior+=min(1.8,e.poison*.18+.7);break;
    case '群疗':
     if(help++)prior-=2;
     else if(units.filter(u=>u.max-u.hp>=n).length>=2)prior+=1.65;
     else if(!a.total&&!units.some(u=>u.hp<u.max)&&z.o.punch<4)prior-=1.9;
     break;
    case '群甲':if(block++)prior-=1.7;break;
    case '群强':if(boost++)prior-=2;else if(units.length===3&&z.avg[5]>=1.5)prior+=.9;break;
    case '蚀':if(e.poison>=4&&!v.ward)prior+=.75;break;
    case '摧':if(v.gear>=3)prior+=min(1.6,v.gear*.25);break;
    case '散':if(v.soldiers>=3)prior+=min(1.5,v.soldiers*.25);break;
    case '蝶':if(v.butterflies>=2&&e.hp<.55*e.max)prior+=1;break;
    case '阻':case '迷':case '冰':stifle+=n;break;
    case '援':if(!v.available||units.length+aid++>=3)prior-=2.3;break;
    case '刺':if(e.thorns===4)prior-=1.6;break;
    case '隐':if(e.ward===3)prior-=1.5;break
   }
   if(a.seen===1&&e.size>3)prior-=.2;
   if(v.thorns*a.hits>=e.hp-e.poison+a.guard&&row.lethal===0)prior-=1
  }
  if(stifle>2)prior-=.85*(stifle-2);
  if(z.avg[3]>.98&&!v.signals.revenge)prior+=5;
  return prior
 }
 function mix(v,row,z,net){
  const learned=v.diff<2?.48:v.diff<5?.78:1;
  const caution=v.diff<2?.42:v.diff<5?.23:.092;
  return learned*net+row.score*caution+.045*z.score+doctrine(v,row,z)
 }
 // 动作在回合开始一起锁定。轮到谁先出手会影响破甲、净障、反击和联防。
 const permutations=[[0,1,2],[0,2,1],[1,0,2],[1,2,0],[2,0,1],[2,1,0]];
 function arrange(v,entry){
  const n=v.team.length;
  if(v.diff<3||n<2||n>3)return;
  const options=n===2?[[1,0]]:permutations.slice(1);
  let best=null,margin=.12;
  const original=entry.z;
  for(const p of options){
   const q={...v,team:p.map(j=>v.team[j])},trial={line:p.map(j=>entry.row.line[j])};
   const z=summarize(q,trial),gain=z.score-original.score;
   if(gain>margin){
    best={seq:q.team.map(e=>e.i),z};margin=gain
   }
  }
  if(best){
   entry.seq=best.seq;entry.z=best.z;
   entry.score+=min(3.4,margin*.48)
  }
 }
 function weigh(v,lines){
  const candidates=[];
  for(const row of lines){
   const z=summarize(v,row),net=predict(encode(v,row,z));
   if(net===null)return;
   const score=mix(v,row,z,net);
   if(!Number.isFinite(score))return;
   candidates.push({row,z,score,net})
  }
  candidates.sort((a,b)=>b.score-a.score);
  for(const x of candidates.slice(0,5))arrange(v,x);
  candidates.sort((a,b)=>b.score-a.score);
  const best=candidates[0],z=best.z,baseline=lines[0];
  for(let i=0;i<lines.length;i++){
   const x=candidates[i];
   lines[i]=x.row;lines[i].score=x.score
  }
  const publicOrders=best.row.line.map(x=>x.a.idx);
  const responses=z.branches.map((q,i)=>[round(z.o.weights[i]*100),round(q[1]),round(q[2]),q[5]]);
  const dominant=z.marker,paired=z.o.lane.n;
  const notes=[];
  if(best.seq)notes.push('调整出手顺序，争取更好的连携。');
  if(z.avg[3]>.7&&z.avg[1]>0)notes.push('多种应对下都有击破机会，优先抢攻。');
  if(z.avg[5]+.45<v.team.length)notes.push('预留减员的可能，评估队友倒下后还能造成的威胁。');
  if(v.thorns>=2&&best.row.line.some(x=>x.a.hits<2))notes.push('避开高反刺下的多段损失。');
  if(z.avg[2]>z.avg[1]+3&&z.avg[5]>.6)notes.push('这一轮准备，下一轮才是主攻。');
  if(z.o.weights[3]>.18&&v.signals.compass)notes.push('你还有罗盘，已比较被拨针后的风险。');
  if(!notes.length)notes.push(best.row.swift>1?'合算出手次序和护甲消耗，争取集火。':'权衡本轮威胁和冷却后的下一轮攻势。');
  return {name:S.oracle.name,turn:v.round,rounds:v.signals.rounds,band:band(z.o.incoming),
   seq:best.seq||v.team.map(e=>e.i),team:v.team.map(e=>e.i),
   paired,dominant,orders:publicOrders,examined:lines.length,switched:best.row!==baseline,
   responses,notes:notes.slice(0,2),threats:candidates.slice(0,3).map(x=>x.row.line.map(y=>y.a.idx)),
   forecast:round(z.o.punch),brace:round(z.o.comfort)}
 }
 function order(r){
  const list=S.alive(r),seq=r.b.brief?.seq;
  if(!seq||r.b.brief.turn!==r.b.turn||list.length<2)return list;
  const key=e=>{const j=seq.indexOf(e.i);return j<0?seq.length+e.i:j};
  return list.sort((a,b)=>key(a)-key(b))
 }
 // 每战一次的反读。接下赌约后立即付出默契，不能在看到结果后补签。
 const bets=[
  ['让锋','本轮不出锋，至少出一张御，收势时有 7 甲。',b=>b.types.锋===0&&b.types.御>=1&&b.p.armor>=7],
  ['破围','本轮打出两张锋，不出御。',b=>b.types.锋>=2&&!b.types.御],
  ['齐发','本轮锋、御、术各至少打出一张。',b=>!!(b.types.锋&&b.types.御&&b.types.术)],
  ['定针','本轮不拨针，至少打出 3 张牌，并保留 1 点气。',b=>!b.shift&&b.played>=3&&b.qi>=1]
 ];
 function wager(b){
  const z=b.brief;
  if(!z||z.turn!==b.turn||b.bet&&b.bet.turn!==b.turn)return null;
  const [name,rule,check]=bets[z.dominant];
  const reason=b.bet?'已立约':b.played||b.queued||b.shift||b.help||b.itemsUsed!==b.startItems?'须在出牌或使用道具前立约':b.link<2?'还需 '+(2-b.link)+' 点默契':'';
  return {name,rule,met:check(b),reason,active:!!b.bet}
 }
 function commit(r){
  const b=r.b,z=wager(b);if(!z||z.reason)return false;
  b.bet={turn:b.turn};b.link-=2;
  S.note(r,'立约「'+z.name+'」 · 默契 −2。'+z.rule);return true
 }
 function settle(r){
  const b=r.b;if(!b.bet||b.bet.turn!==b.turn||b.bet.resolved)return;
  const z=wager(b);if(!z)return;
  b.bet.resolved=true;b.bet.met=z.met;
  if(z.met){
   b.link=min(6,b.link+2);b.p.charge=min(S.limits.charge??9,b.p.charge+1);
   r.stat.feints=(r.stat.feints||0)+1;
   S.note(r,'反读成功 · 收回 2 默契，下轮多 1 气。')
  }else S.note(r,'反读未成 · 已支付的默契不返还。')
 }
 // 侧重曾实际奏效且仍有价值的伏击。若对手总能绕开一种伏击，降低其优先级。
 function ambush(r,id){
  if(S.rank(r)<4||!S.oracle)return 0;
  const b=r.b,p=b.p,m=r.trapMemory?.[id],recall=m?(m.hit+1)/(m.seen+2)-.5:0;
  const w=p.ward?.44:1;
  const impacts=[b.enemies.length>1?.9:.6,w*.67,w*.74,.47,.65,b.link>=2?.79:.31,w*.83,.68,w*.94,.5];
  return recall*.38+(impacts[id]-.5)*.29
 }
 function feedback(r,id,hit){
  const ledger=r.trapMemory??={},item=ledger[id]??={seen:0,hit:0};
  item.hit=round((item.hit*.79+Number(hit))*1000)/1000;
  item.seen=round((item.seen*.79+1)*1000)/1000
 }
 S.admiral={observe,lock,roster,signals,rank,summarize,encode,predict,mix,doctrine,tree,keys,order,wager,commit,settle,ambush,feedback}
})(globalThis.ShanhaiLib);
