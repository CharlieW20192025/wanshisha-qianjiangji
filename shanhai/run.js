'use strict';
(function(S){
const {int,shuffle,random,owns,hazard,track,heal,note,heroes,relics,cards,items,trials,events,foes}=S;
const modes=[['四海行',4,'四章远航 · 每章自选一片海'],['一叶舟',1,'任选一境 · 随机 7 至 10 站'],['十二劫',12,'从二十四海中连过十二境'],['今日同航',4,'北京时间每日换图 · 固定配置'],['百劫令',1,'百道试炼 · 带目标通关'],['山海尽',24,'二十四海不重样 · 超长远征']];
const today=()=>Number(new Date(Date.now()+28800000).toISOString().slice(0,10).replace(/-/g,''));
const emptySeen=()=>({cards:[],foes:[],relics:[],events:[],seas:[],chants:[],pairs:[],ends:[],wins:[],trials:[],titles:[],styles:[],bosses:[],seals:[],beacons:[],lessons:[],omens:[]});
const book=()=>({v:3,run:null,seen:emptySeen(),history:[],best:0,clears:0,memories:[],options:{fx:true,sound:true,guide:true}});
const freeRelic=id=>[6,7,33,34,35,36,37,38,39,42,47].includes(id);
const slots=r=>6+Number(r.act>=4)+Number(r.act>=12);
function loadout(r){
 if(!r.equip)r.equip=[];
 for(const id of r.relics)if(!r.stowed?.includes(id)&&!freeRelic(id)&&!r.equip.includes(id)&&r.equip.length<slots(r))r.equip.push(id)
}
const capacity=r=>3+owns(r,36);
const validCard=c=>c&&Number.isInteger(c.id)&&cards[c.id]&&!cards[c.id].bane&&(!c.link||!c.link.link&&validCard(c.link));
const asCard=id=>({id});
function add(r,c){r.deck.push(c);track(r.seen.cards,c.id);note(r,'获得 '+S.label(c))}
function gainMax(r,n){
 const cap=Math.max(r.max,heroes[r.hero].hp+36),applied=Math.min(cap-r.max,n);
 r.max+=applied;heal(r,n);
 if(n>applied)note(r,'船体已满 · 多余上限改为治疗')
}
function upgrade(r,n){
 for(const c of shuffle(r,r.deck.filter(c=>S.collectable(c)&&!c.up)).slice(0,n)){c.up=true;note(r,'精炼 '+S.label(c))}
}
function relic(r,id){
 if(id==null||r.relics.includes(id)){r.gold+=45;return}
 r.relics.push(id);
 if(!freeRelic(id)&&Array.isArray(r.equip)){
  if(r.equip.length<slots(r))r.equip.push(id);
  else note(r,'奇珍架已满，可以在行囊换装。')
 }
 track(r.seen.relics,id);note(r,'获珍 · '+relics[id].name);
 if(id===7)gainMax(r,13);
 if(id===37)r.gold+=80;
 if(id===38)upgrade(r,2)
}
function treasure(r,n,boss=false){
 return shuffle(r,relics.filter(c=>!r.relics.includes(c.id)&&(boss?c.id>=36:c.id<60))).slice(0,n).map(x=>x.id)
}
// 同一套图号，同一分支的对手、候选和商店不受反复开关、查看或拖牌干扰。
const buckets={};
for(const v of S.coreCards()){
 if(v.id<2)continue;
 const key=v.rarity+'_'+v.owner;
 (buckets[key]??=[]).push(v)
}
function draft(r,n,kind='normal'){
 const result=[],old=new Set(r.deck.flatMap(c=>S.parts(c).map(x=>x.id)));
 for(let j=0;j<n;j++){
  const roll=int(r,100),high=kind==='boss'||kind==='rare'||roll<(kind==='elite'?26:7),mid=!high&&roll<42;
  const rarity=high?'传说':mid?'珍奇':'寻常';
  let owner=j===0||int(r,100)<52?r.hero:-1;
  if(kind==='fleet')owner=(r.hero+1+int(r,11))%12;
  if(owner>=12)owner=S.sisters[owner-12].masters[r.school>=0?r.school:j%4];
  const unique=c=>!result.some(x=>x.id===c.id);
  let list=buckets[rarity+'_'+owner].filter(unique);
  if(!list.length)list=S.coreCards().filter(v=>v.rarity===rarity&&unique(v));
  if(j===0&&r.school>=0&&int(r,100)<60){
   const preferred=list.filter(v=>v.branch===r.school);
   if(preferred.length)list=preferred
  }
  if(int(r,100)<75){
   const fresh=list.filter(v=>!old.has(v.id));
   if(fresh.length)list=fresh
  }
  result.push({id:S.pick(r,list).id,up:int(r,100)<(kind==='boss'?21:5)+Math.min(18,r.depth*2)})
 }
 return result
}
function options(r){
 const list=S.seas.map(x=>x.id);
 if(r.mode===4)return [trials[r.trial].sea];
 if(r.mode===1)return list;
 const available=list.filter(i=>!r.seen.seas.includes(i)),chart=S.branch(r.seed,343,r.act);
 if(r.mode===3)return [S.pick(chart,available)];
 return shuffle(chart,available).slice(0,r.mode===5?4:3)
}
function starters(hero,school){
 const start=S.starterID(hero);
 const deck=[0,0,0,0,1,1,1,...(hero<12?[start,start+1,start+2]:S.sisters[hero-12].pack)];
 if(school>=0){
  const owner=hero>=12?S.sisters[hero-12].masters[school]:hero;
  const list=cards.filter(c=>c.owner===owner&&c.branch===school&&c.rarity==='寻常'&&c.id!==start);
  const pick=(type,skip)=>list.find(v=>v.type===type&&v.cost<=1&&v.id!==skip)?.id??list.find(v=>v.id!==skip).id;
  deck[8]=pick('御');deck[9]=pick(school%2?'术':'锋',deck[8])
 }
 return deck.map(asCard)
}
const bounties=[
 ['一击不漏','战损不超过 4','guard',4],
 ['潮汐寄信','本战寄潮 2 张','future',2],
 ['三色共鸣','本战发动 2 次船令','chants',2],
 ['少即是多','至多出 9 张牌','thin',9],
 ['合击时刻','本战使用双星合击','joint',1],
 ['高帆疾进','在 3 回合内取胜','speed',3],
 ['孤舟','本战不使用支援','solo',0],
 ['断舍离','本战焚去 2 张牌','burned',2],
 ['经世','本战不喝药','dry',0],
 ['破阵','本战打出至少 3 张锋牌','blade',3]
];
function bountyOK(r,b){
 if(!r.vow)return false;
 const [,,type,n]=bounties[r.vow.id],s=r.vow.base;
 if(type==='guard')return b.loss<=n;
 if(type==='speed')return b.turn<=n;
 if(type==='solo')return r.stat.help===s.help;
 if(type==='dry')return !b.itemsUsed;
 if(type==='thin')return r.stat.plays-s.plays<=n;
 if(type==='blade')return (b.blades||0)>=n;
 return r.stat[type]-s[type]>=n
}
// 独立试招台。只保存配方，不把训练战斗提交给航海志。
function cleanLab(v={}){
 const num=(v,n,d)=>Number.isInteger(v)&&v>=0&&v<n?v:d;
 const list=Array.isArray(v?.cards)?v.cards.filter(c=>Number.isInteger(c?.id)&&S.collectable(c)).slice(0,18).map(c=>({id:c.id,up:!!c.up})):[];
 const row=Array.isArray(v?.team)?v.team.filter(i=>Number.isInteger(i)&&foes[i]).slice(0,3):[];
 const team=row.length?row:[48];
 return {hero:num(v?.hero,heroes.length,0),diff:num(v?.diff,10,4),seed:(Number(v?.seed)>>>0)||97,stage:num(v?.stage,3,0),cards:list,team}
}
function tryDeck(lab){
 const deck=structuredClone(lab.cards),start=starters(lab.hero,-1);
 return deck.concat(start.slice(0,Math.max(0,10-deck.length)))
}
function drill(v,modern=true,surge=true){
 const cfg=cleanLab(v),r=newRun({mode:0,seed:cfg.seed,hero:cfg.hero,diff:cfg.diff,school:-1,sail:0},undefined,modern,modern,surge);
 const team=cfg.team,lead=foes[team[0]],kind=lead.rank==='首领'?'boss':lead.rank==='精英'?'elite':'battle';
 r.practice=true;r.deck=tryDeck(cfg);r.place=kind;r.depth=[0,1.5,3][cfg.stage];r.sea=lead.area;r.compass=3;
 r.seen.seas=[r.sea];r.row=0;r.node={kind,team,seed:r.seed,sky:-1};
 if(lead.secret)r.reflected=r.deck.slice(0,3);
 S.combat(r,team,kind);return r
}
function drillEnd(r,won){
 r.screen='practiceEnd';r.won=won;r.b=null;r.payout=0
}
function upgradeBook(obj){
 const bk=Object.assign(book(),obj||{}),run=bk.run;
 bk.lab=cleanLab(bk.lab);
 bk.seen=Object.assign(emptySeen(),bk.seen||{});
 for(const key of Object.keys(bk.seen))if(!Array.isArray(bk.seen[key]))bk.seen[key]=[];
 bk.options=Object.assign(book().options,bk.options||{});
 if(bk.v===1){
  bk.seen.pairs=bk.seen.pairs.map(k=>Math.floor(k/200)*1024+k%200);
  bk.v=2
 }
 const newSeals=keys=>keys.map(k=>Math.floor(k/4)*10+S.legacyTier[k%4]);
 if(bk.v<3){
  bk.seen.seals=newSeals(bk.seen.seals);
  for(const v of bk.history)v.diff=S.legacyTier[v.diff]??3;
  bk.v=3
 }
 if(run){
  run.seen=Object.assign(emptySeen(),run.seen);
  if(run.v===1){
   run.seen.pairs=run.seen.pairs.map(k=>Math.floor(k/200)*1024+k%200);
   run.v=2
  }
  if(run.v<3){
   run.diff=S.legacyTier[run.diff]??3;
   run.seen.seals=newSeals(run.seen.seals);run.v=3
  }
  if(!run.equip&&!run.b)loadout(run);
  run.school??=-1;run.stat.vows??=0;run.stat.rifts??=0;run.stat.lines??=0;run.stat.thread??=0;run.stat.snared??=0;run.stat.outread??=0;run.stowed??=[];run.stat.imitated??=0;run.stat.decoded??=0;
  if(run.b)S.modernize(run.b);
 }
 return bk
}
// 这些百劫令在新敌谱下重新选过图，保留原目标、海域、规则及旧航迹的种子。
const trialCharts={15:4286438,24:1356098,54:2588331,55:38596180,56:2603813,58:2619295,66:2681223,74:1743148,
 79:2781856,80:1789594,81:12797368,85:1828299,86:4836049,87:2843784,
 90:50867151,91:31874835,92:19882540,93:16890272,94:5897980,95:15905751,96:46913585,97:9921215,98:1928932,99:33936769};
S.trialSeed=(id,gale=true)=>gale&&trialCharts[id]||S.trials[id].seed;
function newRun(o={},replayDate,modern=true,gale=true,surge=true){
 const mode=modes[o.mode]?o.mode:0,trial=trials[o.trial]?o.trial:0,t=trials[trial];
 const seed=mode===3?(replayDate||today()):mode===4?S.trialSeed(trial,modern&&gale):(Number(o.seed)>>>0)||1;
 const hero=mode===3?S.pilotDay(seed):heroes[o.hero]?o.hero:0,diff=mode===3?3:mode===4?t.diff:Number.isInteger(o.diff)&&S.winds[o.diff]?o.diff:4;
 const hp=heroes[hero].hp,school=mode===3||mode===4||![0,1,2,3].includes(o.school)?-1:o.school,seen=emptySeen();
 const deck=starters(hero,school);
 const memory=mode!==3&&mode!==4&&o.memory?.length===3&&o.memory.every(validCard)?structuredClone(o.memory):null;
 const r={v:3,school,seed,rng:seed,hero,diff,mode,trial,sail:mode===3||mode===4?0:(o.sail||0),act:0,depth:0,sea:0,screen:'gift',deck,equip:[],stowed:[],bag:!modern&&diff===0?[0,1]:[1],relics:[],talents:[],max:hp,hp,gold:85,compass:!modern&&diff===1?3:2,b:null,log:[],seen,memory,memoryMode:memory?o.memoryMode:0,memories:[],rules:mode===4?t.rules.slice():mode===3?[seed%16]:[],letters:[],steps:0,path:[],stat:{damage:0,kills:0,plays:0,turns:0,chants:0,parried:0,future:0,shift:0,help:0,joint:0,elites:0,bosses:0,battles:0,fused:0,perfect:0,potions:0,burned:0,variety:0,vows:0,rifts:0,lines:0,thread:0,snared:0,outread:0,decoded:0,imitated:0}};
 if(modern){r.storm=1;if(gale){r.gale=1;if(surge&&mode!==4)r.surge=1}}
 if(mode===4){add(r,{id:t.card});relic(r,t.relic);if(trial%10===7)r.bag.push(0)}
 if(hazard(r,11))r.hp=Math.round(r.hp*.6);
 for(const c of deck)track(seen.cards,c.id);
 r.offers=treasure(r,3);r.areas=options(r);
 if(o.supply&&!o.custom)S.trade.apply(r,o.supply);
 return r
}
function enterSea(r,sea){
 r.pin=null;r.sea=sea;r.row=0;r.lane=1;r.route=[];r.screen='map';r.node=null;
 r.depth=r.mode===2?Math.min(5.4,r.act*.60):r.mode===5?Math.min(5.95,r.act*.39):r.act*(1+Math.min(.34,.04*S.rank(r)));
 loadout(r);
 track(r.seen.seas,sea);
 Object.assign(r,S.makeChart(r,sea));
 if(r.charter)S.harbor.rival(r);
 if(r.charter?.hunt)S.pursuit.deploy(r,true);
 r.banner=S.seas[sea].story;note(r,'驶入 '+S.seas[sea].name)
}
const reachable=S.reachable;
function remap(r,future=r.row+1){
 for(const [i,v] of (r.map[future]||[]).entries()){
  if(!v.team?.length)continue;
  const s=S.branch(v.seed,981,i);
  v.sky=S.pick(s,[0,2,4,7,8,10]);
  v.variation?.forEach((a,j)=>{a.edge=-1;a.trait=j===0?9:-1;a.life=Math.min(98,a.life)});
 }
}
function openRift(r){
 r.screen='rift';r.refraction=draft(r,2,'fleet');
 for(const c of r.refraction)c.g=S.pick(r,[1,2,3,5,6,7,...(S.cost(c)?[4]:[]),...(cards[c.id].type==='锋'?[0]:[])]);
 r.echoToll=S.roll(r,3,7)
}
function openVow(r){
 r.screen='contract';
 r.brief=shuffle(r,bounties.map((_,i)=>i)).slice(0,3).map((id,i)=>({id,gold:S.roll(r,24,42),reward:['relic','upgrade','max'][i]}))
}
function tradeCost(r,n){return Math.floor(n*(1+S.level(r).shop/100)*(owns(r,34)?.8:1)*(r.node?.kind==='shop'?r.node.price/100||1:1))}
function shop(r){
 r.screen='shop';r.stock=[
 ...draft(r,4).map(c=>({c,price:tradeCost(r,({寻常:32,珍奇:50,传说:74})[cards[c.id].rarity]+(c.up?10:0))})),
 ...treasure(r,2).map(id=>({relic:id,price:tradeCost(r,78)})),
 ...shuffle(r,items).slice(0,2).map(v=>({item:v.id,price:tradeCost(r,22)}))];r.usedService=false
}
function lightBeacon(r,v){
 if(!v||v.lit||v.to[0]!==r.row||r.route[v.from[0]]!==v.from[1])return;
 v.lit=true;r.stat.lines++;track(r.seen.beacons,v.id);
 let msg=S.beacons[v.id][2];
 switch(v.id){
  case 0:heal(r,9);break;
  case 1:r.compass=Math.min(6,r.compass+2);r.gold+=15;break;
  case 2:r.gold+=48;break;
  case 5:if(r.deck.some(c=>S.collectable(c)&&!c.up))upgrade(r,1);else{msg='精炼已满，获得 30 钱。';r.gold+=30}break;
  case 7:apply(r,'potion1 heal4');break
 }
 r.litNote='星路连成 · '+S.beacons[v.id][1]+'　'+msg;note(r,r.litNote)
}
function enter(r,i){
 if(r.hunt)S.pursuit.cross(r,i);
 const node=r.map[r.row][i],kind=node.kind;
 r.lane=i;r.route.push(i);r.path.push(kind);r.place=kind;r.banner='';r.steps++;r.node=node;
 r.litNote='';
 if(node.seed!=null)r.rng=S.branch(node.seed,295).rng;
 lightBeacon(r,S.beaconAt(r,r.row,i));
 if(node.seed!=null)r.rng=S.branch(node.seed,808).rng;
 if(kind==='rift')return openRift(r);
 if(kind==='contract'&&!r.vow)return openVow(r);
 if(kind==='contract'&&r.vow){r.gold+=18;r.compass=Math.min(6,r.compass+1);progress(r);r.banner='旧约未了，驿官赠 18 钱与 1 罗盘。';return}
 if(node.team.length){S.combat(r,node.team,kind);return}
 if(kind==='shop')return shop(r);
 if(kind==='event'){r.event=node.event;track(r.seen.events,r.event);r.screen='event';return}
 if(kind==='fleet'){r.screen='loot';r.loot={choices:draft(r,3,'fleet'),item:null,gold:0};return}
 if(kind==='chest'){r.screen='treasure';r.offers=treasure(r,3);return}
 if(kind==='shrine')r.sacred=draft(r,2,'rare');
 r.runes=shuffle(r,[0,1,2,3,4,5,6,7]).slice(0,3);
 r.screen=kind
}
function progress(r){
 r.row++;r.screen='map';r.banner=r.litNote||'';r.litNote='';
 if(r.pin&&!S.trace(r,...r.pin))r.pin=null;
 const due=r.steps+(r.row===r.map.length-1?1:0);
 for(const l of r.letters.filter(l=>l.at<=due)){r.banner+=l.message+' '+explain(l.pay);apply(r,l.pay,true)}
 r.letters=r.letters.filter(l=>l.at>due);
 delete r.stock;delete r.loot;delete r.sacred;delete r.brief;delete r.refraction;r.node=null;
 if(r.hunt)S.pursuit.deploy(r)
}
function victory(r,b){
 if(r.practice)return drillEnd(r,true);
 if(r.berth)return homeward(r,true);
 if(b.ready&&!b.decided&&!r.lesson)S.steal(r,1);
 const k=b.kind,isBoss=k==='boss';
 if(r.node?.seed!=null)r.rng=S.branch(r.node.seed,909).rng;
 if(isBoss)track(r.seen.bosses,b.enemies[0].id);
 let bonus='';
 if(r.vow){
  if(bountyOK(r,b)){
   r.stat.vows++;b.gift+=r.vow.gold;
   const k=r.vow.reward;
   if(k==='upgrade')upgrade(r,1);else if(k==='max')gainMax(r,4);else relic(r,treasure(r,1)[0]);
   bonus='悬赏达成 · '+r.vow.gold+' 钱已计入，'+({relic:'随机奇珍',upgrade:'随机精炼',max:'生命上限 +4'})[k]
  }else bonus='悬赏没有达成，未领到赏金。';
  note(r,bonus);r.vow=null
 }
 r.stat.battles++;r.stat.perfect+=+(b.loss===0);r.stat.elites+=+(k==='elite');r.stat.bosses+=+isBoss;r.stat.variety=r.seen.chants.length;
 if(k!=='battle')r.compass=Math.min(6,r.compass+1);
 if(isBoss&&owns(r,53))gainMax(r,5);
 const gold=((isBoss?70:k==='elite'?38:22)+int(r,15)+b.gift+9*(b.sky===1)+5*(b.sky===2)+6*(r.sea===13)+15*owns(r,6)+12*(r.sea===2)+12*(r.sail===4))*(1+owns(r,61));
 const old=r.hp;r.gold+=gold;
 heal(r,3*(b.sky===7)+4*owns(r,5)+3*(r.hero===4)+2*(r.sail===3));
 r.loot={bonus,choices:draft(r,3+owns(r,35)+(b.sky===3),k),gold,healed:r.hp-old,item:owns(r,42)||int(r,100)<40?int(r,16):null,loss:b.loss,turns:b.turn};
 if(r.charter)S.harbor.victory(r);
 r.screen='loot';r.b=null;if(!r.equip)loadout(r);note(r,'胜战 · +'+gold+' 钱')
}
function afterLoot(r){
 if(r.place==='elite'||r.place==='boss'){
  r.screen='treasure';r.offers=treasure(r,3,r.place==='boss');
  if(r.offers.length)return
 }
 afterTreasure(r)
}
function afterTreasure(r){
 if(r.place!=='boss')return progress(r);
 if(r.act+1===modes[r.mode][1]){
  if(r.mode===4&&!trialMet(r))return gameOver(r,false,'首领已破，劫令目标未达成');
  r.screen='ending';r.ends=[0,1,2];
  if(r.stat.bosses>=4&&r.seen.events.length>=3)r.ends.push(3);
  if(r.stat.joint>=5)r.ends.push(4);
  if(r.stat.parried>=6)r.ends.push(5);
  if(r.stat.thread>=S.stories[r.hero][2])r.ends.push(S.letterId(r.hero));
  if(r.stat.lines>=3)r.ends.push(18);
  if(r.stat.outread>=5)r.ends.push(19);
  if(r.mode===5)r.ends.push(20);
  if(r.stat.vows>=3)r.ends.push(21);
  if(r.stat.imitated>=3)r.ends.push(22);
  return
 }
 heal(r,Math.ceil(r.max*S.level(r).heal/100));r.screen='chapter';
 r.training=shuffle(r,S.talents.map((_,i)=>i).filter(i=>!r.talents.includes(i))).slice(0,3)
}
function trialMet(r){const t=trials[r.trial];return r.stat[t.stat]>=t.n}
// 远航的加赛保留抵达终点时的整份航海志。胜负都只能挑战一次。
function reprise(r){
 return r.memories.filter(m=>m.list.length===3&&m.list.every(c=>S.collectable(c))).slice().sort((a,b)=>b.score-a.score)[0]?.list||r.deck.filter(c=>S.collectable(c)).slice(0,3)
}
function challengeMirror(r){
 if(r.screen!=='ending'||r.berth||r.reflection||modes[r.mode][1]<4)return false;
 const list=reprise(r);if(list.length!==3)return false;
 r.berth=structuredClone(r);r.reflected=list;
 r.hp=r.max;r.compass=Math.max(2,r.compass);
 r.node={team:[240],kind:'boss',seed:S.branch(r.seed,r.act,618).rng};
 r.rng=r.node.seed;r.place='boss';r.depth=Math.min(4.5,Math.max(2.6,r.depth));
 r.vow=null;r.memoryMode=0;
 S.combat(r,[240],'boss');note(r,'镜海照出本航程的连招，击破倒影可选择新结局。');return true
}
function homeward(r,won){
 if(r.b)r.b.endLife=r.hp;
 const safe=structuredClone(r.berth);
 for(const key of Object.keys(r))delete r[key];
 Object.assign(r,safe);r.reflection=won?'won':'lost';
 track(r.seen.foes,240);
 if(won){track(r.seen.bosses,240);track(r.ends,23)}
 note(r,won?'照破镜海 · 镜外有海结局已开启。':'镜面闭合 · 保留原航程的全部通关选择。')
}
function gameOver(r,won,reason=''){
 if(r.practice)return drillEnd(r,false);
 if(r.berth)return homeward(r,false);
 r.screen='result';r.b=null;r.won=won;r.reason=reason;
 if(won){
  track(r.seen.wins,r.hero);
  track(r.seen.seals,r.hero*10+r.diff);
  if(r.school>=0)track(r.seen.styles,r.hero*4+r.school);
  for(const [i,yes] of [r.stat.vows>0,r.stat.rifts>0,r.stat.perfect>=3,r.stat.fused>=2,r.stat.variety>=8,r.stat.parried>=3,r.mode===5,r.mode===2,r.stat.bosses>=4&&r.diff===9,r.stat.elites>=4,r.stat.help===0,r.stat.potions===0].entries())if(yes)track(r.seen.titles,i);
  if(r.mode===4)track(r.seen.trials,r.trial);track(r.seen.ends,r.end)}
 r.score=Math.floor((r.stat.damage+r.stat.battles*60+r.stat.perfect*90+r.stat.elites*140+r.stat.bosses*350+r.stat.fused*45+r.stat.parried*15+(won?500+r.hp*3:0)+(r.reflection==='won'?1200:0)+25*(r.stat.decoded||0))*(.8+r.diff/15));
 r.payout=won&&!r.charter&&!r.testBranch?Math.round((r.mode===4?14:8*modes[r.mode][1])*(1+r.diff/12)):0
}
const effectList=s=>s.split(' ').map(k=>{const [,name,n]=k.match(/^([a-z]+)(-?\d+)$/);return [name,+n]});
function explain(s){
 return effectList(s).map(([k,n])=>({hp:'失去 '+(-n)+' 生命',heal:'回复 '+n+' 生命',max:'生命上限与当前值 +'+n,gold:(n>0?'+':'')+n+' 钱',compass:'罗盘 +'+n,remove:'随机移除一张牌',upgrade:'随机精炼 '+n+' 张',rare:'随机传说牌',potion:'随机药品一瓶',relic:'随机奇珍一件',curse:'加入'+cards[n]?.name,current:'让前方第一排战斗获得顺风，对手血量至多 98%，首敌携金',torch:'下一战开场多 1 气，已有灯火则折 20 钱',forge:'随机为一张牌镶嵌宝石，已满折 25 钱',change:'一张未改造的基础牌变成精炼本派牌，若无则随机精炼',cleanse:'移除一张劫厄，没有可删的劫厄则回复 8 生命'})[k]).join('，')
}
function canApply(r,s){return effectList(s).every(([k,n])=>k==='hp'?r.hp+n>0:k==='gold'?r.gold+n>=0:k==='remove'?r.deck.length>5:k==='potion'?r.bag.length<capacity(r):true)}
function apply(r,s,fromLetter=false){
 for(const [k,n] of effectList(s))switch(k){
  case 'gold':case 'hp':r[k]+=n;break;
  case 'max':gainMax(r,n);break;
  case 'compass':r.compass=Math.min(6,r.compass+n);break;
  case 'heal':heal(r,n);break;
  case 'upgrade':upgrade(r,n);break;
  case 'remove':note(r,'放下 '+S.label(r.deck.splice(int(r,r.deck.length),1)[0]));break;
  case 'rare':add(r,draft(r,1,'rare')[0]);break;
  case 'potion':if(r.bag.length<capacity(r))r.bag.push(int(r,16));else r.gold+=20;break;
  case 'relic':relic(r,treasure(r,1)[0]);break;
  case 'curse':add(r,{id:n});break;
  case 'current':{
   const start=r.row+Number(!fromLetter),where=r.map.findIndex((line,j)=>j>=start&&line.some(x=>x.team?.length));
   if(where>=0)remap(r,where);else r.compass=Math.min(6,r.compass+1);
   break
  }
  case 'torch':if(r.torch)r.gold+=20;else r.torch=1;break;
  case 'forge':{
   const c=S.pick(r,r.deck.filter(c=>S.collectable(c)&&c.g==null));
   if(!c){r.gold+=25;break}
   c.g=S.pick(r,[1,2,3,5,6,7,...(S.cost(c)?[4]:[]),...(cards[c.id].type==='锋'?[0]:[])]);
   note(r,'镶嵌 '+S.glyphs[c.g][0]+' · '+S.label(c));break
  }
  case 'change':{
   const basic=r.deck.filter(c=>!c.link&&c.id<2&&!c.up&&c.g==null);
   if(!basic.length){upgrade(r,1);break}
   const c=S.pick(r,basic),v=draft(r,1)[0];c.id=v.id;c.up=true;track(r.seen.cards,c.id);note(r,'易形 · '+S.label(c));break
  }
  case 'cleanse':{
   const i=r.deck.findIndex(c=>S.flag(c,'bad'));
   if(i<0||r.deck.length<=5)heal(r,8);else note(r,'净化 '+S.label(r.deck.splice(i,1)[0]));break
  }
 }
}
const services={up:'精炼',remove:'删牌',copy:'复制',fuse:'合契',gem:'镶嵌'};
function canCraft(r,op,i,j){
 const c=r.deck[i],d=r.deck[j];if(!c)return false;
 if(op==='remove')return r.deck.length>5;
 if(!S.collectable(c))return false;
 if(op==='up')return !c.up;
 if(op==='copy')return true;
 if(op==='gem')return c.g==null&&r.runes?.includes(j)&&(j!==4||S.cost(c)>0)&&(j!==0||cards[c.id].type==='锋');
 return op==='fuse'&&d&&i!==j&&S.collectable(d)&&!c.link&&!d.link&&r.deck.length>5
}
function act(r,a,i,j){
 const tape=r?.tape;
 if(r?.fleet&&!S.fleet.permit(r,S.fleet.captain(r,a,i),a,i,j))return false;
 const ok=coreAct(r,a,i,j);
 if(ok&&r.fleet)S.fleet.movement(r,a);
 // 镜海返回时会恢复进门前的快照，操作带必须延续到战斗之后。
 if(ok&&tape){r.tape=tape;S.chronicle.append(tape,a,i,j)}
 return ok
}
function coreAct(r,a,i,j){
 if(!r||r.screen==='result')return false;
 if(a==='equip'){
  if(r.b||!r.relics.includes(i)||freeRelic(i))return false;
  r.equip??=[];
  if(r.equip.includes(i)){
   track(r.stowed??=[],i);r.equip.splice(r.equip.indexOf(i),1);return true
  }
  else if(r.equip.length<slots(r))r.equip.push(i);
  else if(r.equip.includes(j)){track(r.stowed??=[],j);r.equip[r.equip.indexOf(j)]=i}
  else return false;
  r.stowed=(r.stowed||[]).filter(id=>id!==i);
  return true
 }
 if(a==='quit'){gameOver(r,false,'主动返航');return true}
 if(r.screen==='draft')return S.harbor.pick(r,a,i);
 if(a==='ballot')return S.fleet.vote(r,i,j);
 if(a==='rig')return S.fleet.tune(r,i,j);
 if(a==='discard'&&r.bag[i]!=null){r.bag.splice(i,1);return true}
 const page=r.screen;
 if(page==='fight')return S.fightAction(r,a,i,j);
 if(a==='craft'&&['shop','rest','forge'].includes(page)){
  const op=i,[x,y]=j,c=r.deck[x];
  if(!canCraft(r,op,x,y))return false;
  if(page==='shop'){
   const price=tradeCost(r,45);
   if(r.usedService||r.gold<price||!['remove','up','fuse'].includes(op))return false;
   r.gold-=price;r.usedService=true
  }
  if(op==='remove')r.deck.splice(x,1);
  if(op==='up')c.up=true;
  if(op==='copy')add(r,structuredClone(c));
  if(op==='gem')c.g=y;
  if(op==='fuse'){c.link=r.deck.splice(y,1)[0];r.stat.fused++;track(r.seen.pairs,c.id*1024+c.link.id)}
  note(r,services[op]+' · '+S.label(c));if(page!=='shop')progress(r);return true
 }
 switch(page){
 case 'gift':case 'treasure':
  if(a!=='take'||(r.offers[i]==null&&i!==-1))return false;
  if(i===-1)r.gold+=35;else relic(r,r.offers[i]);
  if(page==='gift')r.screen='area';else afterTreasure(r);break;
 case 'area':if(a!=='area'||!r.areas.includes(i))return false;enterSea(r,i);break;
 case 'map':
  if(a==='hunt')return S.pursuit.act(r,i);
  if(a==='pin'){
   if(i===-1){r.pin=null;return true}
   if(!Number.isInteger(i)||!Number.isInteger(j)||!S.trace(r,i,j))return false;
   r.pin=[i,j];return true
  }
  if(a==='rotate'&&r.compass>0&&i>=r.row&&i<r.map.length-1&&r.map[i]?.length>1&&Number.isInteger(i)){
   const line=r.map[i];line.unshift(line.pop());r.compass--;r.stat.shift++;r.banner='第 '+(i+1)+' 站的航路已顺移。';break
  }
  if(a!=='go'||!reachable(r,i))return false;enter(r,i);break;
 case 'contract':
  if(a==='vow'&&r.brief[i])r.vow={...r.brief[i],base:{...r.stat}};
  else if(a==='pass')r.gold+=15;
  else return false;
  progress(r);break;
 case 'rift':
  if(a==='mirror'&&r.hp>r.echoToll&&r.refraction[i]){r.hp-=r.echoToll;add(r,r.refraction[i])}
  else if(a==='forecast'){remap(r);r.compass=Math.min(6,r.compass+1)}
  else return false;
  r.stat.rifts++;progress(r);break;
 case 'event':{
  const opt=events[r.event].options[i];if(a!=='option'||!opt||!canApply(r,opt[1]))return false;
  apply(r,opt[1]);if(opt[2])r.letters.push({message:opt[2],pay:opt[3],at:r.steps+2});
  note(r,opt[0]+' · '+explain(opt[1]));progress(r);break
 }
 case 'rest':case 'forge':
  if(a==='heal'&&!hazard(r,5)&&page==='rest')heal(r,Math.ceil(r.max*.35)+owns(r,33)*10);
  else if(a==='leave')r.compass=Math.min(6,r.compass+1);
  else return false;
  progress(r);break;
 case 'shrine':
  if(a==='bless')heal(r,12);
  else if(a==='blood'&&r.hp>7&&r.sacred[i]){r.hp-=7;add(r,r.sacred[i])}
  else return false;
  progress(r);break;
 case 'shop':{
  if(a==='leave'){if(owns(r,39))heal(r,6);progress(r);break}
  const s=r.stock[i];if(a!=='buy'||!s||s.sold||s.price>r.gold||s.item!=null&&r.bag.length>=capacity(r))return false;
  r.gold-=s.price;s.sold=true;
  if(s.c)add(r,s.c);else if(s.relic!=null)relic(r,s.relic);else r.bag.push(s.item);
  break
 }
 case 'loot':
  if(a==='bottle'&&r.loot.item!=null&&r.bag.length<capacity(r)){r.bag.push(r.loot.item);r.loot.item=null;break}
  if(a!=='pick'||(i!==-1&&!r.loot.choices[i]))return false;
  if(i===-1)r.gold+=22*owns(r,47);else add(r,r.loot.choices[i]);
  if(r.loot.item!=null&&r.bag.length<capacity(r))r.bag.push(r.loot.item);
  afterLoot(r);break;
 case 'chapter':
  if(a!=='train'||(![-1,-2].includes(i)&&!r.training.includes(i)))return false;
  if(i===-2){
   if(r.gold<48||r.hp>=r.max||hazard(r,5))return false;
   r.gold-=48;heal(r,Math.ceil(r.max*.24));note(r,'入坞检修 · 放弃本章传承并支付 48 钱。')
  }else if(i===-1)gainMax(r,4);else r.talents.push(i);
  r.act++;if(r.charter)S.harbor.chapter(r);r.areas=options(r);r.screen='area';break;
 case 'ending':
  if(a==='reflection')return challengeMirror(r);
  if(a!=='ending'||!r.ends.includes(i))return false;r.end=i;gameOver(r,true);break;
 default:return false
 }
 return true
}
function record(book,r){
 if(r.practice||r.testBranch)return 0;
 if(r.charter)return S.chronicle.alternate(book,r);
 for(const key of Object.keys(book.seen))for(const id of r.seen[key]||[])track(book.seen[key],id);
 if(r.screen!=='result'||r.reported)return 0;
 r.reported=true;
 book.clears+=+r.won;book.best=Math.max(r.score,book.best);
 const {hero,seed,mode,diff,score,won,trial,end,stat,sail,school}=r;
 book.history.unshift({hero,seed,mode,diff,score,won,trial,end,stat:{...stat},sail,school,at:Date.now(),cards:r.deck.map(S.label).slice(0,40),seas:r.seen.seas});
 book.history.length=Math.min(24,book.history.length);
 if(S.chronicle)S.chronicle.finish(book,r,book.history[0]);
 const m=r.memories.slice().sort((a,b)=>b.score-a.score)[0];
 if(m)remember(book,m);
 return r.payout
}
function remember(book,m){book.memories=[m,...book.memories.filter(v=>v.signature!==m.signature)].slice(0,6)}
Object.assign(S,{giftRelic:relic,cleanLab,drill,tryDeck,reprise,slots,freeRelic,bounties,bountyOK,upgradeBook,starters,draft,modes,today,book,newRun,act,gameOver,victory,record,remember,canCraft,services,canApply,explain,tradeCost,reachable,capacity,trialMet,validCard});
})(globalThis.ShanhaiLib);
