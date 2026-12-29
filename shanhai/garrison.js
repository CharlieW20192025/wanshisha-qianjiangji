/* 镇海司。反过来指挥怪物。守将只能看到公开情报，闯关方只用自己的当前手牌选择行动。
 * 两边都在正式的战斗引擎里结算。演武不使用普通航程的奖励、图鉴和记忆。 */
'use strict';
(function(S){
 const C=S.commander,A=S.admiral,{min,max,round}=Math;
 const names=['截舷','护将','断航','自由布阵'],suits=['锋','御','术'];
 const sum=(a,f)=>a.reduce((s,x)=>s+f(x),0),valid=(i,n)=>Number.isSafeInteger(i)&&i>=0&&i<n;
 const total=b=>sum(b.enemies,e=>max(0,e.hp));
 const living=b=>b.enemies.filter(e=>e.hp>0);
 const conditions=['施压，迫使来船撤退','保护主将，拖到潮落','限时击破领航人','从试招台接管敌阵'];
 // 关卡表由守关演练脚本按真实交手结果选定。只记录图号与目标，不预录领航人动作。
 function mission(key,attempt=0){
  if(!valid(key,72))throw Error('未知的海防图。');
  const sea=Math.floor(key/3),kind=key%3,seed=8100000+key*100+attempt;
  const rng=S.branch(seed,250,sea),group=rank=>S.shuffle(rng,S.regional(sea,rank).slice());
  const mobs=group('寻常'),lords=group('精英'),boss=group('首领');
  const team=kind===0?mobs.slice(0,2):kind===1?[lords[0],mobs[0],mobs[1]]:[boss[0]];
  const hero=(sea*5+kind*7)%12,school=(Math.floor(sea/2)+kind)%4;
  const deck=S.starters(hero,school);
  const pool=S.shuffle(rng,S.coreCards().filter(x=>x.owner===hero&&x.branch===school&&x.cost<=2&&!deck.some(v=>v.id===x.id)));
  for(let j=0;j<3+kind;j++){
   const v=pool[j];
   if(!v)break;
   if(j<2)deck[j]={id:v.id,up:j<kind};else deck.push({id:v.id,up:j===3})
  }
  if(kind>=1){deck[2].up=true;deck[4].up=true}
  const data=S.harborPosts?.[key],bound=data?.[1];
  return {key,kind,sea,school,limit:[3,4,7][kind],goal:bound??[20,43,0][kind],
   hp:kind===2?bound??48:S.heroes[hero].hp,cfg:{hero,diff:[6,4,6][kind],team,seed,stage:kind===2?2:1,cards:deck}}
 }
 function scenario(key){
  return mission(key,S.harborPosts?.[key]?.[0]||0)
 }
 function sandbox(lab){
  const cfg=S.cleanLab(lab),sea=S.foes[cfg.team[0]].area;
  return {key:-1,kind:3,cfg,sea,school:-1,hp:S.heroes[cfg.hero].hp,limit:18,goal:0}
 }
 function objective(t){
  if(t.kind===0)return t.limit+' 轮内让对手生命降至 '+(t.hp-t.goal)+' 或更低';
  if(t.kind===1)return '守过 '+t.limit+' 轮，主将保有 '+t.goal+' 生命，或提前击破对手';
  return t.limit+' 轮内击破领航人'
 }
 function launch(t){
  const r=S.drill(t.cfg,t.kind===3,false);
  if(t.kind!==3){r.hp=min(r.max,t.hp);r.compass=t.kind;r.bag=t.kind?[1]:[]}
  r.b.read={guard:5,attack:1.5,utility:1,poison:0,marks:0,pain:14,tempo:3,uses:0,delay:0,turn:0};
  return r
 }
 // 先排除本轮强制招式和硬冷却，再让双方在同一组可选招式中安排次序。
 function menu(r){
  const v=C.snapshot(r),b=r.b;
  for(const e of v.team){
   const u=b.enemies[e.i];
   if(u.thought?.label==='变招'&&!u.skip&&!u.summoned){
    const a=S.intent(r,u);e.options=[{...a,offset:0,idx:u.step%e.size,seen:-1,step:u.step,total:a.dmg*a.hits}]
   }
   e.options=e.options.map(z=>{
    const a=S.intent(r,{...u,step:z.step});
    return {...z,...a,total:a.dmg*a.hits}
   });
   e.peak=max(0,...e.options.map(x=>x.total))
  }
  const d=C.choose(v),ready=b.turn%2===0&&b.hard;
  const source=ready&&v.team.find(e=>e.prime&&!e.formation.skip);
  const traps=[];
  if(source){
   if(b.ambush)traps.push(b.ambush.id);
   const q=r.tells?.recent||[];
   const priority=[0,1,2,5,4,7,3,6,9,8].filter(i=>!traps.includes(i)&&(![3,6,9,8].includes(i)||q[i]));
   const bonus=i=>i===5&&b.link<3?-1:0;
   priority.sort((a,c)=>(q[c]||0)+bonus(c)-(q[a]||0)-bonus(a));
   traps.push(...priority.slice(0,3-traps.length))
  }
  const slots=v.team.map(x=>x.i),fallback=slots.slice();
  const base={seq:fallback,steps:v.team.map(x=>x.options.slice().sort((a,b)=>a.idx-b.idx)[0].step),trap:traps[0]??-1};
  const adviser={seq:d.brief?.seq?.slice()||slots.slice(),steps:d.line.map(x=>x.step),trap:traps[0]??-1};
  return {turn:b.turn,team:v.team,traps,source:source?.i,base,adviser,notes:d.brief?.notes||[],examined:d.examined}
 }
 function legal(m,p){
  return !!(p&&Array.isArray(p.steps)&&Array.isArray(p.seq)&&m.team.length===p.steps.length&&m.team.length===p.seq.length&&
   m.team.every((e,i)=>p.seq.includes(e.i)&&e.options.some(a=>a.step===p.steps[i]))&&
   (m.traps.length?m.traps.includes(p.trap):p.trap===-1))
 }
 function order(m,p){
  return p.seq.map(i=>{const k=m.team.findIndex(e=>e.i===i),u=m.team[k];return {i,k,u,a:u.options.find(v=>v.step===p.steps[k])}})
 }
 function apply(r,m,p){
  if(m.turn!==r.b?.turn||!legal(m,p))throw Error('请按当前轮次选择可用招式。');
  const b=r.b;
  for(const {i,a} of order(m,p))b.enemies[i].step=a.step;
  b.brief={turn:b.turn,seq:p.seq.slice()};
  b.ambush=m.traps.length?{i:m.source,id:p.trap,cases:r.tells?.counts?.[p.trap]||0,rounds:r.tells?.rounds||0}:null;
  if(b.ambush)b.lastTrap=p.trap;
  A.lock(r)
 }
 // 领航人每次决策前重新构造一副未知顺序的抽牌堆。任何真实随机源都不用于选牌分支。
 function screened(r){
  const q=structuredClone(r),b=q.b;
  const seed=(b.turn*1009+b.played*277+r.hero*103+b.qi*31+b.hand.length+23)>>>0;
  q.rng=seed;
  const code=c=>[c.id,+!!c.up,c.g??-1,c.link?.id??-1,c.light||0].join('.');
  const sorted=b.draw.map(c=>[c,code(c)]).sort((a,v)=>a[1]<v[1]?-1:a[1]>v[1]?1:0);
  b.draw=S.shuffle(q,sorted.map(x=>x[0]));b.fx=[];q.log=[];
  return q
 }
 function danger(r){
  const b=r.b,p=b.p;
  let shield=p.armor+(b.front?0:p.soldier),d=p.poison+S.tideHit(r),dodge=p.vanish;
  for(const e of A.order(r)){
   const a=S.intent(r,e);
   if(a.skip||e.hp<=e.poison)continue;
   if(!a.sealed&&a.effect==='破')shield=max(0,shield-a.n);
   for(let j=0;j<a.hits;j++){
    if(a.dmg&&dodge){dodge--;continue}
    d+=max(0,a.dmg-shield);shield=max(0,shield-a.dmg)
   }
  }
  return d
 }
 function value(r){
  if(!r.b)return r.hp>0?6000+r.hp:-6000;
  const b=r.b,p=b.p,units=S.alive(r),hits=danger(r),trap=C.trapInfo(b);
  const stage=min(1,total(b)/24);
  const defense=p.armor*(p.keep?.58:.05)+p.parry*.6+p.ward*1.4+p.thorns*2.9+p.shield*1.2;
  const future=3.3*(p.str+p.dex+p.regen+p.forge+p.flow+p.barrier)+2.7*(p.charge+p.discount)+
   1.8*(p.reserve+p.chip+p.butterfly)+3*(p.soldier+p.storm)+p.focus+5.4*p.echo+
   sum(b.powers,x=>x.repeat?5.2:2.2);
  const stamina=3.2*b.qi+min(7,b.hand.length)*1.12+1.8*b.link+1.5*b.combo.length+
   sum(b.pending,x=>5+min(3,S.cost(x.c))*1.55-(x.turn-b.turn));
  const stock=b.order&&!b.decided?b.ready?4:S.pattern(b.order,b.notes):0;
  return 3.3*r.hp-hits*1.86-(hits>=r.hp?560:0)-2.5*(p.poison+p.open+p.weak)-
   sum(units,e=>e.hp+.55*e.armor+6-min(e.hp,e.poison)-1.35*e.mark-1.75*e.open-1.2*e.weak)+
   stage*(future+defense)+stamina+stock-(trap?.active?3.9:0)
 }
 function candidates(r,nested){
  const b=r.b,rows=[],seen=new Set(),foes=S.alive(r),base=value(r);
  function trial(a,i,j,target=b.target,cost=0){
   const q=structuredClone(r);
   q.b.target=target;
   if(!S.fightAction(q,a,i,j))return;
   const gain=value(q)-base-cost;
   if(!nested||gain>-3)rows.push({a,i,j,target,q,gain,score:gain})
  }
  for(const [i,c] of b.hand.entries()){
   const key=S.label(c)+'/'+c.g+'/'+c.light;
   if(seen.has(key))continue;seen.add(key);
   const why=S.blocked(r,i);
   if(!why)for(const e of foes)trial('play',i,undefined,e.i);
   if(!nested&&!b.queued&&b.turn<8&&!S.flag(c,'bad')&&(why||S.cost(c)>=2)){
    const n=S.blocked(r,i,1)?2:1;
    if(!S.blocked(r,i,n))trial('delay',i,n,b.target,2.25)
   }
  }
  if(!nested&&b.ready&&!b.decided&&r.compass)trial('steal',0,undefined,b.target,2);
  if(!b.help&&b.link>=3)for(const e of foes){
   if(b.link===6)trial('assist',2,undefined,e.i);
   for(const i of [0,1])trial('assist',i,undefined,e.i)
  }
  if(!nested){
   if(!b.shift&&r.compass&&danger(r)>=3)for(const e of foes)trial('clock',0,undefined,e.i,4.8);
   for(const [i,id] of r.bag.entries())if(id!==0||r.max-r.hp>=8)for(const e of foes)trial('potion',i,undefined,e.i,4.6)
  }
  return rows.sort((x,y)=>y.score-x.score)
 }
 function choose(r){
  const view=screened(r),moves=candidates(view,false);
  if(!moves.length)return {a:'end'};
  if(moves.length>1&&moves[0].gain<200){
   for(const v of moves.slice(0,3)){
    if(!v.q.b)continue;
    const follow=candidates(v.q,true)[0];
    if(follow)v.score+=.72*max(0,follow.gain)
   }
   moves.sort((x,y)=>y.score-x.score)
  }
  const {a,i,j,target,score}=moves[0];
  return score<-(r.b.qi?2:1)?{a:'end'}:{a,i,j,target}
 }
 function roster(r,b){
  const unit=e=>({i:e.i,id:e.id,hp:e.hp,max:e.max,armor:e.armor,phase:!!e.phase});
  return {hero:{id:r.hero,hp:r.hp,max:r.max,armor:b.p.armor},crew:b.enemies.map(unit)}
 }
 function caption(r,x){
  const b=r.b,{a,i,j,target}=x;
  const id=a==='play'||a==='delay'?b.hand[i].id:null;
  const text=a==='end'?'守军行动':a==='clock'?'拨针改招':a==='steal'?'截招':a==='assist'?S.duo[i][1]:
   a==='potion'?S.items[r.bag[i]].name:(a==='delay'?'寄潮 +'+j+' · ':'')+S.label(b.hand[i]);
  return {id,text,target,kind:a,type:id==null?'':S.cards[id].type}
 }
 function* battle(r,m,p,frames){
  const v=structuredClone(r),b=v.b,old=r.hp,hull=total(b);
  apply(v,m,p);
  const list=[],start=roster(v,b),response=[],beats=[];
  const declared=order(m,p);
  let first='',origin;
  function trace(e,a,before){
   if(before){origin={hp:v.hp,armor:b.p.armor,step:e.step};return}
   const i=e.i,plan=declared.find(x=>x.i===i),altered=plan&&origin.step!==plan.a.step&&!a.skip;
   const label=a.skip?a.text:(altered?'改招 · ':'')+a.text;
   const hit=origin.hp-v.hp,blocked=max(0,origin.armor-b.p.armor);
   response.push({id:e.id,i,text:label,hit,blocked,stop:a.skip});
   if(frames)beats.push({kind:'guard',actor:i,who:e.id,hits:a.hits,guard:a.guard,effect:a.sealed?'':a.effect,text:label,hit,blocked,stop:a.skip,state:roster(v,b)})
  }
  // 每个让出点恰好是一张牌或一次战斗动作，界面可逐步播放或直接跳到战报。
  for(let k=0;k<=24&&v.b&&b.turn===m.turn;k++){
   const act=k===24?{a:'end'}:choose(v);
   const line=caption(v,act);
   if(act.a==='play'&&!first)first=line.type;
   if(act.a!=='end')b.target=act.target;
   if(!S.fightAction(v,act.a,act.i,act.j,act.a==='end'?trace:null))throw Error('闯关方的动作与当前状态不兼容。');
   if(frames)line.state=roster(v,b);
   list.push(line);yield line
  }
  for(const {i,u} of declared){
   if(!response.some(x=>x.i===i))response.push({id:u.id,i,text:b.enemies[i]?.hp>0?'战斗结束，未出手':'出手前倒下',stop:true})
  }
  list.at(-1).response=response;
  if(frames)list.at(-1).beats=beats;
  const recap={hp:v.hp,hit:old-v.hp,guard:total(b),loss:hull-total(b),lead:b.enemies[0].hp,
   force:living(b).length,first,won:v.hp<=0,defeat:!!v.won,snared:(v.stat.snared||0)>(r.stat.snared||0),
   position:order(m,p).map(({a,u})=>[u.id,a.text]),trap:p.trap};
  return {v,recap,list,start}
 }
 const same=(a,b)=>a.trap===b.trap&&String(a.steps)===String(b.steps)&&String(a.seq)===String(b.seq);
 function settle(t,turn,x){
  if(x.won)return 1;
  if(x.defeat)return -1;
  if(t.kind===0&&x.hp<=t.hp-t.goal)return 1;
  if(t.kind===1&&turn>=t.limit&&x.lead>=t.goal)return 1;
  if(turn>=t.limit)return -1;
  return 0
 }
 function* compare(t,r,m,p,frames=true){
  const actual=yield* battle(r,m,p,frames);
  const equal=same(p,m.adviser);
  let other=actual;
  if(!equal)other=yield* battle(r,m,m.adviser,false);
  return {...actual,other:other.recap,equal,status:settle(t,m.turn,actual.recap)}
 }
 function finish(iterator){let s=iterator.next();while(!s.done)s=iterator.next();return s.value}
 function record(t,history){
  const last=history.at(-1),pass=last?.status===1;
  const hits=history.filter(v=>v.guess&&v.guess===v.recap.first).length;
  const clean=history.every(v=>!v.advised);
  const stars=pass?1+Number(hits>0)+Number(clean):0;
  return {hits,clean,pass,stars}
 }
 S.garrison={mission,scenario,sandbox,objective,launch,menu,legal,order,apply,danger,screened,candidates,choose,
  roster,battle,compare,settle,finish,same,names,suits,conditions,record}
})(globalThis.ShanhaiLib);
