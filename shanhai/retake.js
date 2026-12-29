/* 逆潮残局 · 从已结束的回合生成一回合挑战。
 * 只在玩家主动复盘时使用当时的完整状态。参考路线在正式规则引擎里复验，绝不交给敌方决策。 */
'use strict';
(function(S){
 const C=S.chronicle,{min,max,round}=Math;
 const left=r=>r.b?S.alive(r).reduce((s,e)=>s+e.hp,0):0;
 const names={save:'险处求生',clear:'提前破阵',guard:'守住船身',hunt:'以攻代守',spare:'留有后手'};
 const compact=steps=>steps.map(args=>C.action(...args)).join('');
 const beginAt=r=>({hp:r.hp,foe:left(r),bag:r.stat.potions,shift:r.compass,turn:r.b.turn});
 function measure(r,start,path){
  const ok=r.screen==='loot'||r.screen==='practiceEnd'&&r.won;
  return {clear:!!ok,live:!!(ok||r.screen==='fight'&&r.hp>0),hp:r.hp,foe:left(r),
   spent:r.stat.potions-start.bag,used:path.filter(([a,k])=>a==='clock'||a==='steal'&&k===0).length,
   size:path.filter(([a])=>!['target','end','left'].includes(a)).length}
 }
 function meets(g,x){
  return !!(x.live&&x.hp>=g.hp&&(x.clear||!g.clear&&x.foe<=g.foe)&&x.spent<=g.spent&&x.used<=g.used&&x.size<=g.size)
 }
 function goalText(g){
  if(g.kind==='save')return '活过本轮，结算后至少保留 '+g.hp+' 生命。';
  if(g.kind==='clear')return '本轮内获胜，结算后至少保留 '+g.hp+' 生命。';
  if(g.kind==='spare')return '少用补给或罗盘，本轮内获胜并保留至少 '+g.hp+' 生命。';
  if(g.kind==='guard')return '结算后至少保留 '+g.hp+' 生命，敌方总生命至多 '+g.foe+'。';
  return '将敌方总生命压到 '+g.foe+' 或以下，结算后至少保留 '+g.hp+' 生命。'
 }
 function measureText(x){
  if(!x.live)return '战败';
  return (x.clear?'胜利':'生还')+'　生命 '+x.hp+(x.clear?'':'　敌方 '+x.foe)
 }
 function budget(g){return '最多 '+g.size+' 次行动　药品 '+g.spent+'　罗盘 '+g.used}
 function checked(seed,steps){
  const r=structuredClone(seed),start=beginAt(seed);
  r.testBranch=true;delete r.tape;
  const descriptions=[];
  for(const args of steps){
   if(!r.b||r.b.turn!==start.turn)return null;
   const [a,i]=args,b=r.b,e=S.target(r);
   let line=C.explain(r,args);
   if(a==='steal')line=['截招','偷师','施展招匣'][i];
   if(a==='clock')line='拨针 → '+S.foes[e.id].name;
   if(a==='potion'||a==='assist'||a==='steal'&&i===2)line+=' → '+S.foes[e.id].name;
   if(a==='play'||a==='aim')line='第 '+(i+1)+' 张 · '+line.replace('出牌 · ','');
   if(!C.tryAct(r,args))return null;
   descriptions.push(line)
  }
  if(r.b&&r.b.turn===start.turn)return null;
  return {result:measure(r,start,steps),descriptions,r}
 }
 // Search only complete combat turns. The original branch is preserved intact.
 function* collect(tape,k=5){
  if(!tape||!C.compatible(tape.version)||tape.full||tape.start.crew?.length)return [];
  const actions=C.parse(tape.data),r=C.resume(tape,false,[]);
  const best=[];
  let active=null;
  for(let i=0;i<actions.length;i++){
   const step=actions[i];
   if(r.b&&!active&&!r.berth&&step[0]!=='quit'){
    active={at:i,r:structuredClone(r),start:beginAt(r)};
    active.r.testBranch=true;
   }
   if(!C.tryAct(r,step))throw Error('原航迹已无法重现。');
   if(active&&(step[0]==='end'||!r.b)){
    const t=active;active=null;
    if(step[0]!=='quit'){
     t.steps=actions.slice(t.at,i+1);
     t.original=measure(r,t.start,t.steps);
     t.end=i+1;
     const x=t.original;
     t.value=(!x.live?90:0)+min(34,t.start.hp-x.hp)+(x.clear?-13:0)+4*x.spent+2*x.used+2*t.r.b.hard;
     if(t.value>=0||x.clear&&(x.spent||x.used)){
      best.push(t);best.sort((a,b)=>b.value-a.value||b.at-a.at);
      if(best.length>k)best.length=k
     }
    }
   }
   yield i
  }
  return best
 }
 function candidates(r){
  const b=r.b,seen=new Set(),list=[];
  const add=(move,aim=b.target)=>list.push(aim===b.target?[move]:[['target',aim],move]);
  if(r.surge)for(let i=0;i<3;i++)if(S.sorcery.canForm(r,i)){if(i===0)for(const e of S.alive(r))add(['reserve',i],e.i);else add(['reserve',i])}
  const foes=S.alive(r).sort((e,f)=>+(f.i===b.target)-+(e.i===b.target)||e.i-f.i);
  for(const [i,c] of b.hand.entries()){
   const counter=r.surge&&S.sorcery.payment(r,i);
   if(counter&&counter.cost<=b.qi)add(['interrupt',i]);
   if(S.blocked(r,i))continue;
   const key=JSON.stringify(c);
   if(seen.has(key))continue;seen.add(key);
   for(const e of foes)add(['play',i],e.i)
  }
  if(b.ready&&!b.decided){
   if(r.compass)add(['steal',0]);
   if(!r.lesson)add(['steal',1])
  }
  if(r.memoryMode===1&&!b.inherited&&b.hand.length<=7)add(['echo']);
  for(const e of foes){
   if(r.lesson&&!b.usedLesson)add(['steal',2],e.i);
   if(!b.help&&b.link>=3){
    if(b.link===6)add(['assist',2],e.i);
    add(['assist',0],e.i);add(['assist',1],e.i)
   }
   if(r.compass&&!b.shift&&!e.skip&&!e.summoned)add(['clock'],e.i);
   for(const [i,id] of r.bag.entries())if(i===r.bag.indexOf(id))add(['potion',i],e.i)
  }
  return list
 }
 function safety(r){
  const b=r.b,p=b.p;
  let armor=p.armor+(b.front?0:p.soldier)-p.fade,hits=0,loss=p.poison,vanish=p.vanish;
  for(const e of S.admiral.order(r)){
   if(e.hp<=e.poison||e.skip||e.summoned)continue;
   const a=S.intent(r,e);
   if(!a.sealed&&a.effect==='破')armor=max(0,armor-a.n);
   for(let j=0;j<a.hits;j++){
    const hit=max(0,a.dmg-(hits++===0?3*S.owns(r,20):0));
    if(hit&&vanish>0){vanish--;continue}
    loss+=max(0,hit-max(0,armor));armor=max(0,armor-hit)
   }
  }
  return r.hp-loss-S.tideHit(r)
 }
 function estimate(r,start,steps){
  const v=measure(r,start,steps);
  if(!r.b)return {safe:v.clear?1e4:-1e4,push:v.clear?1e4:-1e4};
  const b=r.b,guard=safety(r);
  const craft=b.qi*3.6+b.link*1.8+b.hand.length*.65+(b.ready&&!b.decided?5:0)+b.p.discount*3+b.p.focus*.7;
  const cost=v.used*2.1+v.spent*3+v.size*.35;
  const pressure=left(r)+S.alive(r).length*4-S.alive(r).reduce((s,e)=>s+min(e.hp,e.poison)+e.open*.75,0);
  return {safe:guard*3.3-pressure*.62+craft-cost,push:guard*.62-pressure*1.7+craft-cost}
 }
 function evaluate(sample,steps,state){
  const x=measure(state,sample.start,steps),o=sample.original;
  if(!x.live||!x.size||x.size>8)return null;
  const hp=x.hp-o.hp,hit=o.foe-x.foe;
  let kind='',score=0;
  if(!o.live){kind='save';score=200+min(15,x.hp)*2+Number(x.clear)*7}
  else if(!o.clear&&x.clear){kind='clear';score=124+min(12,hp)}
  else if(o.clear&&x.clear&&hp>=-1&&x.used+x.spent<o.used+o.spent){kind='spare';score=120+max(0,hp)}
  else if(!o.clear&&hp>=4&&hit>=-3){kind='guard';score=70+hp*2+min(10,hit)}
  else if(!o.clear&&hp>=0&&hit>=5){kind='hunt';score=65+hit*1.4+min(4,hp)}
  else return null;
  const g={kind,clear:x.clear&&kind!=='save',hp:kind==='save'?max(1,min(x.hp,round(sample.start.hp*.8))):x.hp,
   foe:kind==='save'?999999:x.foe,size:x.size,used:x.used,spent:x.spent};
  if(!meets(g,x)||meets(g,o))return null;
  return {goal:g,steps,result:x,score:score-3*x.used-5*x.spent-x.size*.85}
 }
 function polish(sample,solution,examined){
  if(!solution)return null;
  const must=checked(sample.r,solution.steps),was=checked(sample.r,sample.steps);
  if(!must||!was||!meets(solution.goal,must.result)||meets(solution.goal,was.result))return null;
  return {r:sample.r,at:sample.at,end:sample.end,goal:solution.goal,steps:solution.steps,examined,start:sample.start,
   expected:must.result,solution:must.descriptions,prior:was.result,previous:was.descriptions}
 }
 // An estimate prunes the tree. Only terminal states from the unmodified combat engine can certify a goal.
 function* solve(sample,limit=300){
  const seed=sample.r,start=sample.start;
  let frontier=[{q:seed,steps:[]}],best=null,examined=0,checkedTurns=0;
  function consider(out,steps){
   checkedTurns++;
   const result=evaluate(sample,steps,out);
   if(result&&(!best||result.score>best.score))best=result
  }
  for(let depth=0;frontier.length&&depth<7&&examined<limit;depth++){
   const next=[],unique=new Set;
   for(const v of frontier){
    for(const actions of candidates(v.q)){
     if(examined>=limit)break;
     const q=structuredClone(v.q),steps=v.steps.concat(actions);
     if(!actions.every(args=>S.act(q,...args)))continue;
     examined++;
     if(!q.b){consider(q,steps);yield examined;continue}
     const b=q.b;
     const key=JSON.stringify([q.rng,q.hp,q.compass,q.bag,q.lesson,b.link,b.hand,b.qi,b.p,b.combo,b.enemies,b.notes,b.types,b.draw.length,b.dis.length,b.help,b.shift,b.hits,b.decided]);
     if(!unique.has(key)){
      unique.add(key);next.push({q,steps,...estimate(q,start,steps)})
     }
     yield examined
    }
   }
   const mix=new Set;
   for(const prop of ['safe','push']){
    next.sort((a,b)=>b[prop]-a[prop]);
    for(const cand of next.slice(0,4))mix.add(cand)
   }
   frontier=Array.from(mix);
   for(const v of frontier){
    const q=structuredClone(v.q);
    if(S.act(q,'end'))consider(q,v.steps.concat([['end']]));
    yield examined
   }
   if(best&&best.result.clear&&best.goal.spent===0&&best.goal.used===0)break
  }
  return polish(sample,best,examined+checkedTurns)
 }
 function* find(tape){
  const list=yield* collect(tape);
  let i=0;
  for(const sample of list){
   const result=yield* solve(sample,++i===1?360:210);
   if(result)return result
  }
  return null
 }
 const available=tape=>C.compatible(tape?.version)&&!tape.full&&tape.count>0&&!tape.start.crew?.length;
 function* selected(spec){
  const t=C.readCode(spec.code),stepsInGame=C.parse(t.data),r=C.resume(t,false,[]);
  for(let i=0;i<spec.at;i++){
   if(!C.tryAct(r,stepsInGame[i]))return null;
   if(i%6===5)yield i
  }
  if(!r.b||r.berth||r.fleet)return null;
  r.testBranch=true;
  const sample={r,start:beginAt(r),steps:stepsInGame.slice(spec.at),at:spec.at,end:stepsInGame.length};
  const steps=C.parse(spec.line,30);
  return polish(sample,{steps,goal:spec.goal},spec.examined)
 }
 S.retake={names,available,measure,meets,goalText,measureText,budget,checked,compact,candidates,collect,solve,find,selected}
})(globalThis.ShanhaiLib);
