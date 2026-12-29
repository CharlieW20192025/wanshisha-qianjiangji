/* 山海劫 · 自定航程。可复现的起手轮选、远航约定和宿敌。*/
'use strict';
(function(S){
 const {min,max}=Math;
 const perks=[
  ['厚舱','上限与生命各增加 12。'],
  ['星罗','初始罗盘增至 6 枚。'],
  ['金帆','带上额外 110 钱。'],
  ['重铸','随机精炼 3 张起始牌。'],
  ['宝匣','起手额外获得 1 件随机奇珍。'],
  ['拂晓','每场战斗首轮多 1 气。'],
  ['听潮','每场战斗首轮额外抽 2 张。'],
  ['鲸骨','每轮开始获得 3 甲。'],
  ['抄本','收获战利品时多选一张外派候选。'],
  ['双星','每场战斗开始获得 3 默契。'],
  ['药篓','开航塞满药囊，每次过章补 1 瓶。'],
  ['潮契','每战首张寄潮牌兑现时，获得 1 气、3 甲。']
 ];
 const openings=['本领起手','八轮选牌','开封选八'];
 const rivals=S.foes.filter(v=>v.rank==='精英').map(d=>d.id);
 const live=[0,1,2,5];
 const valid=(x,n)=>Number.isSafeInteger(x)&&x>=0&&x<n;
 const clean=(a,n,k)=>Array.isArray(a)?Array.from(new Set(a.filter(v=>valid(v,n)))).slice(0,k).sort((a,b)=>a-b):[];
 const using=(r,k)=>!!r.charter?.perks.includes(k);
 function config(q={}){
  const maxHero=S.heroes.length;
  const pilots=Array.isArray(q?.crew)?q.crew.filter(x=>valid(x,maxHero)).slice(0,4):[];
  const hero=valid(q?.hero,maxHero)?q.hero:0;
  if(pilots.length)pilots[0]=hero;
  const cfg={seed:valid(q?.seed,4294967296)&&q.seed?q.seed:97,mode:live.includes(q?.mode)?q.mode:1,hero,
   school:valid(q?.school,4)?q.school:-1,diff:valid(q?.diff,10)?q.diff:4,sail:valid(q?.sail,6)?q.sail:0,
   open:valid(q?.open,3)?q.open:0,rules:clean(q?.rules,S.rules.length,6),perks:clean(q?.perks,perks.length,4),
   rival:rivals.includes(q?.rival)?q.rival:-1,crew:pilots.length>=2?pilots:[]}
  // 旧航迹保留原来的属性顺序与字段。猎航必须由开局选项明确开启。
  if(q?.hunt===1){
   cfg.hunt=1;
   if(cfg.rival<0)cfg.rival=S.pick(S.branch(cfg.seed,7791),rivals)
  }
  return cfg
 }
 function random(seed,n=0){
  const rng=S.branch(seed,n,731),choice=l=>S.pick(rng,l),sample=(a,k)=>S.shuffle(rng,a).slice(0,k);
  const hero=S.int(rng,S.heroes.length);
  return config({seed,mode:choice([0,1]),hero,school:S.int(rng,5)-1,sail:S.int(rng,6),diff:3+S.int(rng,5),open:1+S.int(rng,2),
   perks:sample(perks.map((_,i)=>i),1+S.int(rng,3)),rules:sample(S.rules.map((_,i)=>i),2+S.int(rng,3)),rival:S.int(rng,2)?choice(rivals):-1})
 }
 function bonuses(r){
  const rand=S.branch(r.seed,r.hero,9015);
  if(using(r,0)){r.hp+=12;r.max+=12}
  if(using(r,1))r.compass=6;
  if(using(r,2))r.gold+=110;
  if(using(r,3))for(const i of S.shuffle(rand,r.deck.map((c,i)=>i)).slice(0,3))r.deck[i].up=true;
  if(using(r,4)){
   const id=S.pick(rand,S.relics.map((_,i)=>i).filter(i=>i<60&&!r.offers.includes(i)));
   S.giftRelic(r,id)
  }
  if(using(r,10))while(r.bag.length<S.capacity(r))r.bag.push(S.int(rand,S.items.length));
  if(r.rules.includes(11))r.hp=Math.round(r.max*.6)
 }
 function opening(r){
  const draw=S.branch(r.seed,r.hero,8830);
  const all=S.coreCards().filter(d=>d.id>1);
  const used=new Set();
  function take(owner,goal,rare){
   if(owner>=12)owner=S.sisters[owner-12].masters[used.size%4];
   const list=all.filter(d=>!used.has(d.id)&&(owner==='other'?d.owner!==-1&&d.owner!==r.hero:d.owner===owner));
   const pool=list.filter(d=>d.type===goal&&d.rarity===rare);
   const byType=list.filter(d=>d.type===goal);
   const v=S.pick(draw,pool.length?pool:byType.length?byType:list);
   used.add(v.id);return v.id
  }
  // Each pack guarantees attack, defence and utility. The wheel of owners is shuffled.
  const packs=[];
  for(let i=0;i<8;i++){
   const types=S.shuffle(draw,['锋','御','术']),owners=S.shuffle(draw,[r.hero,-1,'other']);
   const rare=i===3||i===7?'传说':i%2?'珍奇':'寻常';
   packs.push(owners.map((o,j)=>take(o,types[j],rare)))
  }
  return packs
 }
 function init(r,q){
  const settings=config(q);
  r.charter=settings;r.rules=settings.rules.slice();
  if(settings.crew.length)S.fleet.init(r,settings.crew);
  if(!settings.open){bonuses(r);return r}
  r.screen='draft';r.deck=[{id:0},{id:1}];r.seen.cards=[0,1];r.pool={packs:opening(r),selected:[]};
  return r
 }
 function choices(r){
  return r.charter.open===1?r.pool.packs[r.pool.selected.length]||[]:r.pool.packs.flat().slice(0,18)
 }
 function pick(r,a,i){
  if(r.screen!=='draft'||!r.pool)return false;
  const set=r.pool.selected,list=choices(r);
  if(a==='draft'){
   if(!valid(i,list.length))return false;
   const id=list[i],k=set.indexOf(id);
   if(k>=0&&r.charter.open===2)set.splice(k,1);
   else if(set.length<8&&k<0)set.push(id);
   else return false
  }else if(a==='draftBack'){
   if(!set.length)return false;
   set.pop()
  }else if(a==='draftDone'){
   if(set.length!==8)return false;
   for(const id of set){r.deck.push({id});S.track(r.seen.cards,id)}
   delete r.pool;r.screen='gift';bonuses(r)
  }else return false;
  return true
 }
 function rival(r){
  const id=r.charter?.rival;
  if(!rivals.includes(id)||!r.map?.length)return;
  // 替换一条可选战路的队长，玩家在地图上可提前查到它的招式，仍有机会绕行。
  const sites=[];
  for(let y=1;y<r.map.length-1;y++)for(const [i,n] of r.map[y].entries()){
   if((n.kind==='battle'||n.kind==='elite')&&r.map[y].length>1)sites.push([y,i,n])
  }
  if(!sites.length)return;
  const point=S.pick(S.branch(r.seed,445,r.act),sites);
  const n=point[2],rank=r.enemyTrail?.wins||0;
  n.hunter=id;n.kind='elite';n.team=[id,...(rank>=2?n.team.filter(x=>x!==id&&S.foes[x]?.rank==='寻常').slice(0,1):[])];
  n.variation=n.team.map((u,j)=>({step:S.roll(S.branch(n.seed,u,rank),0,S.foes[u].moves.length-1),life:100,edge:0,trait:j?-1:(rank*3+u)%S.traits.length}));
  r.enemyTrail??={wins:0,appeared:0};r.enemyTrail.appeared++;
  S.note(r,'宿敌「'+S.foes[id].name+'」守在第 '+(point[0]+1)+' 站。')
 }
 function firstTurn(r,draw,guard){
  if(!r.charter)return;
  const b=r.b;
  if(using(r,7))guard(r,3);
  if(b.turn!==1)return;
  if(using(r,5))b.qi++;
  if(using(r,6))draw(r,2);
  if(using(r,9))b.link=min(6,b.link+3)
 }
 function parcel(r,guard){
  if(using(r,11)&&!r.b.perkTide){r.b.perkTide=true;r.b.qi++;guard(r,3)}
 }
 function victory(r){
  if(!r.charter)return;
  if(r.node?.hunter!=null&&r.enemyTrail){
   r.enemyTrail.wins++;
   const bonus=20+min(50,r.enemyTrail.wins*5);r.gold+=bonus;
   S.note(r,'宿敌撤离，获得额外 '+bonus+' 钱。下次会更换招式与特性。');
   if(r.loot)r.loot.bonus=(r.loot.bonus||'')+'　宿敌击退 '+r.enemyTrail.wins+' 次 · +'+bonus+' 钱'
  }
  if(using(r,8)&&r.loot){
   const existing=new Set(r.loot.choices.map(c=>c.id));
   const extra=S.draft(r,5,'fleet').find(c=>!existing.has(c.id));if(extra)r.loot.choices.push(extra)
  }
 }
 function chapter(r){
  if(using(r,10)&&r.bag.length<S.capacity(r))r.bag.push(S.int(S.branch(r.seed,91,r.act),S.items.length))
 }
 function title(r){
  if(r?.testBranch)return '复盘推演';
  if(r?.charter?.hunt)return r.fleet?r.fleet.seats.length+' 人猎航':'猎航 · 宿敌争旗';
  if(r?.fleet)return r.fleet.seats.length+' 人同舟';
  if(r?.charter)return '自定航程';
  return S.modes[r?.mode||0][0]
 }
 function tags(q){
  return [...(q.hunt?['猎航']:[]),openings[q.open],...q.rules.map(i=>S.rules[i][0]),...q.perks.map(i=>perks[i][0]),...(q.rival>=0?['宿敌 · '+S.foes[q.rival].name]:[])]
 }
 S.harbor={config,random,using,init,valid,rivals,live,perks,openings,choices,pick,rival,firstTurn,parcel,victory,chapter,title,tags}
})(globalThis.ShanhaiLib);
