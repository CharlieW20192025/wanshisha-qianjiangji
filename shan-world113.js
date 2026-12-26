/* 万史山河 · 季度结算。随机游标与国库一同入档，重载后的下一季保持一致。 */
(() => {
'use strict';
const board=()=>globalThis.ShanMap113.sites;
const flag=i=>i<0?'义军':globalThis.ShanMap113.nations[i].short;
const states=Array.from({length:9},(_,i)=>i);
const clamp=(v,l,h)=>Math.max(l,Math.min(h,v));
const money=n=>clamp(Math.floor(n),0,99999);
const capital=id=>id%7===0;
const rate={山地:12,关隘:18,水乡:6};
const traits=[
 ['飞驿','调兵每段只耗每兵 0.06 粮'],
 ['屯田','每级农田每季多产 2 粮'],
 ['京营','州都守军战力额外 +12%'],
 ['变法','军师之外，研究花费再减 15 个百分点'],
 ['远交','签订通商和约少付 30% 军银'],
 ['市舶','每级市集每季额外收税 3 银'],
 ['蜀道','关隘、山地守军战力额外 +15%'],
 ['骁勇','同等征募费用可招 15 兵'],
 ['江防','水乡守军战力额外 +18%']
];
const bonusPlot=t=>t==='平原'||t==='水乡';
const level=(s,j)=>s.tech[j]||0;
function random(s){
 let v=s.rng>>>0||0x6d2b79f5;
 v^=v<<13;v^=v>>>17;v^=v<<5;
 return (s.rng=v>>>0)/4294967296
}
function roll(s,n){return Math.floor(random(s)*n)}
function shuffle(s,list){
 for(let i=list.length-1;i>0;i--){const j=roll(s,i+1);[list[i],list[j]]=[list[j],list[i]]}
 return list
}
function realm(s,i){
 const ids=[];let troops=0;
 for(let j=0;j<s.cities.length;j++){
  const c=s.cities[j];if(c.owner!==i)continue;
  ids.push(j);troops+=c.troops
 }
 return {ids,troops,cities:ids.length}
}
function borders(s,i){
 const result=Array(9).fill(0),sites=board();
 for(const id of realm(s,i).ids)for(const j of sites[id].links){
  const k=s.cities[j].owner;if(k>=0&&k!==i)result[k]++
 }
 return result
}
function truce(s,a,b){
 if(a<0||b<0||a===b)return 0;
 if(a===s.player||b===s.player)return s.pacts[a===s.player?b:a]||0;
 return s.treaties[a][b]
}
function pair(s,a,b,turns){s.treaties[a][b]=s.treaties[b][a]=turns}
function relations(s,i){
 const p=s.player,us=realm(s,p),them=realm(s,i),border=borders(s,p)[i]||0;
 const power=them.troops+them.cities*15;
 const ratio=power/Math.max(1,us.troops+us.cities*15);
 const turns=truce(s,p,i);
 const offer=!turns&&them.cities>0&&!!s.offers?.some(o=>o.nation===i);
 const attitude=i===p?'本国':!them.cities?'已亡':turns?'通商':offer?'求和':!border?'观望':
   ratio>1.45?'强硬':ratio<.65?'畏惧':them.cities>=8?'戒备':'对峙';
 // 国力悬殊时，弱国更愿意议和。边界越长，息兵的代价越大。
 const quoted=offer&&s.offers.find(o=>o.nation===i)?.price;
 const price=i===p||turns||!them.cities?0:quoted||Math.round((42+Math.min(them.cities,18)*3+
   Math.min(border,6)*5+clamp((ratio-1)*45,-22,80)+s.difficulty*8)*(offer ? 0.68:1));
 return {price:p===4&&!quoted?Math.ceil(price*.7):price,attitude,power,cities:them.cities,troops:them.troops,border,turns,offer}
}
function create(player=0,scenario=0,difficulty=1,seed=1){
 player=clamp(player|0,0,8);scenario=clamp(scenario|0,0,2);difficulty=clamp(difficulty|0,0,2);
 const fund=[220,310,420][scenario];
 const s={player,scenario,difficulty,seed:seed>>>0,rng:((seed>>>0)^0x9e3779b9)>>>0,turn:1,
   cities:[],silver:fund,food:fund,orders:0,tech:Array(6).fill(0),pacts:Array(9).fill(0),log:[],
   offers:[],treaties:states.map(()=>Array(9).fill(0)),
   ai:states.map(()=>({silver:130+difficulty*45+scenario*40,food:180+scenario*55}))};
 const bearing=states.map(()=>roll(s,6));
 s.cities=board().map(({id,zone:z})=>{
  const seat=capital(id),k=seat?-1:(id%7+5+bearing[z])%6;
  const owned=seat||scenario===2||(scenario===1?z!==player&&k%2===0:k%3===0);
  if(!owned){
   const weak=k===1||k===4;
   return {owner:-1,troops:weak?6+roll(s,6):10+roll(s,7),wall:weak?0:roll(s,2),
     farm:roll(s,2),market:roll(s,2),camp:0}
  }
  const lone=scenario===1&&z===player;
  return {owner:z,troops:seat?lone?48:scenario===2?40:36:scenario===2?21+roll(s,9):16+roll(s,8),
    wall:seat?(lone||scenario===2?2:1):scenario===2?1:roll(s,2),
    farm:seat?2:1,market:seat?2:1,camp:seat?(lone?2:1):scenario===2?1:0}
 });
 if(scenario===2){
  // 开局四对诸侯互保。优先结交邻国，避免中原被四面夹击。
  const rest=shuffle(s,states.filter(i=>i!==player));
  while(rest.length){
   const a=rest.pop(),front=borders(s,a);
   const j=rest.findIndex(b=>front[b]);
   const b=rest.splice(j<0?0:j,1)[0];
   pair(s,a,b,3+roll(s,3))
  }
 }
 s.orders=income(s).orders;
 return s
}
// 城邑按季产出，科技在合计后取整。每州首城为州都。
function budget(s,i){
 const human=i===s.player,{ids,cities,troops}=realm(s,i),sites=board();
 const tech=j=>human?level(s,j):0;
 let tax=0,harvest=0,growth=0,trade=0;
 for(const id of ids){
  const c=s.cities[id],seat=capital(id)?4:0;
  tax+=10+c.market*(i===5?8:5)+seat;
  harvest+=9+c.farm*(i===1?8:6)+(bonusPlot(sites[id].terrain)?3:0)+seat;
  growth+=Math.min(99-c.troops,1+c.camp+(c.camp?tech(5):0))
 }
 tax=Math.floor(tax*(100+15*tech(1))/100);
 harvest=Math.floor(harvest*(100+15*tech(0))/100);
 for(const k of states)if(truce(s,i,k)&&s.cities.some(c=>c.owner===k))trade+=10;
 const upkeep=Math.ceil(troops/5),food=harvest-upkeep;
 const reserve=(human?s:s.ai[i]).food+food;
 const shortage=Math.max(0,-reserve);
 // 赈济只保住小股军队出征的口粮，不补足下一季可能发生的亏空。
 const relief=cities&&reserve<12?12-reserve:0;
 growth=Math.max(0,Math.min(growth,harvest*5-troops,Math.floor((reserve-12)/2)));
 const orders=cities?3+Math.min(4,Math.floor(cities/3))+tech(2):0;
 return {cities,troops,silver:tax+trade,tax,trade,food,harvest,upkeep,growth,orders,shortage,relief}
}
function income(s){return budget(s,s.player)}
function collect(s,i,income){
 const bank=i===s.player?s:s.ai[i];
 bank.silver=money(bank.silver+income.silver);
 bank.food=money(bank.food+income.food+income.relief);
 const {ids}=realm(s,i);
 let growth=income.growth,lost=0;
 // 粮紧时兵额按轮分配，避免所有增兵始终流向同一座都城。
 if(income.shortage){
  const portion=Math.min(.2,income.shortage/Math.max(1,income.upkeep));
  for(const id of ids){
   const c=s.cities[id],n=Math.min(c.troops-1,Math.floor(c.troops*portion));
   c.troops-=n;lost+=n
  }
 }else if(growth){
  const limits=ids.map(id=>{
   const c=s.cities[id];return 1+c.camp+(i===s.player&&c.camp?level(s,5):0)
  });
  for(let wave=0;wave<7&&growth;wave++)for(let j=0;j<ids.length&&growth;j++){
   const k=(j+s.turn)%ids.length,c=s.cities[ids[k]];
   if(wave<limits[k]&&c.troops<99){c.troops++;growth--}
  }
 }
 return lost
}
// 同一势力相邻的强据点可以联防，围城前先切断相邻驻军便能削弱守军。
function support(s,id){
 const c=s.cities[id],t=board()[id],i=c.owner;
 if(i===-1)return 0;
 const forts=t.links.filter(j=>s.cities[j].owner===i&&s.cities[j].troops>=10).length;
 const trait=i===2&&capital(id)?12:i===6&&['山地','关隘'].includes(t.terrain)?15:i===8&&t.terrain==='水乡'?18:0;
 return 6*Math.min(3,forts)+trait
}
function defense(s,id){
 const c=s.cities[id];
 return (100+support(s,id)+c.wall*12+(rate[board()[id].terrain]||0)+(c.owner===s.player?8*level(s,4):0))/100
}
// 诸侯交锋走自动结算。败军残部撤回原城，胜军留下驻防，城墙受损一级。
function battle(s,from,to,sent,bonus=1){
 const a=s.cities[from],d=s.cities[to],sites=board();
 if(!a||!d||a.owner<0||a.owner===d.owner||truce(s,a.owner,d.owner)||!sites[from].links.includes(to)||
   !Number.isInteger(sent)||sent<1||sent>=a.troops||!Number.isFinite(bonus)||bonus<=0)return null;
 const attacker=a.owner,defender=d.owner;
 const strength=sent*bonus*(.94+random(s)*.12),guard=d.troops*defense(s,to);
 const win=strength>guard,ratio=strength/Math.max(1,guard);
 const lost=win?Math.min(sent-1,Math.round(sent/ratio*(.45+.28/ratio))):
   Math.min(sent,Math.ceil(sent*(.95-.17*ratio)));
 const killed=win?d.troops:Math.max(0,Math.min(d.troops-1,Math.round(d.troops*ratio*(.38+.21*ratio))));
 if(win){
  a.troops-=sent;d.owner=attacker;d.troops=sent-lost;d.wall=Math.max(0,d.wall-1)
 }else{a.troops-=lost;d.troops-=killed}
 const text=flag(attacker)+'从'+sites[from].name+(win?'攻取':'攻')+flag(defender)+'·'+sites[to].name+
   (win?'':'未克')+'，攻损'+lost+'、守损'+killed+'，城余'+d.troops;
 return {win,lost,killed,remain:d.troops,text,attacker,defender,from,to}
}

function fronts(s,i,ids){
 // 反向广搜到最近战线的步数；内陆军队每季只能前进一段驿道。
 const sites=board(),cities=s.cities,edges=[],queue=[],dist=Array(cities.length).fill(Infinity);
 for(const from of ids){
  for(const to of sites[from].links){
   const k=cities[to].owner;
   if(k===i||truce(s,i,k))continue;
   edges.push({from,to});
   if(dist[from]){dist[from]=0;queue.push(from)}
  }
 }
 for(let n=0;n<queue.length;n++)for(const j of sites[queue[n]].links){
  if(cities[j].owner!==i||dist[j]!==Infinity)continue;
  dist[j]=dist[queue[n]]+1;queue.push(j)
 }
 return {edges,dist}
}
function govern(s,i,ids,inc,front){
 const sites=board(),bank=s.ai[i],cities=s.cities;
 const {dist}=front;
 let orders=inc.orders;
 const danger=id=>sites[id].links.reduce((n,j)=>{
  const c=cities[j];return c.owner===i||truce(s,i,c.owner)?n:Math.max(n,c.troops)
 },0);
 const needFood=inc.food<=4||bank.food<65;
 const border=ids.filter(id=>dist[id]===0);
 // 经营与备战同用财政，国库空虚的军阀无法空手募兵。
 const works=1+Math.floor(ids.length/9);
 for(let n=0;n<works&&orders>1;n++){
  let best=0,chosen=null;
  for(const id of ids){
   const c=cities[id],risk=danger(id)/Math.max(c.troops,4);
   const prefs=[
    ['farm',needFood?12:2],['market',bank.silver<160?5:3],
    ['camp',needFood ? 0.4:dist[id]===0?5:2],
    ['wall',risk>.84?7:risk>0?2:.25]];
   for(const [kind,base] of prefs){
    const cost=40+c[kind]*26;
    if(c[kind]>=3||bank.silver<cost+24)continue;
    const value=base*(.6+random(s)*.8)/(1+c[kind]*.65);
    if(value>best){best=value;chosen={c,cost,kind}}
   }
  }
  if(!chosen||(!needFood&&random(s)>.66))break;
  bank.silver-=chosen.cost;chosen.c[chosen.kind]++;orders--
 }
 const moving=ids.filter(id=>dist[id]>0&&Number.isFinite(dist[id])&&cities[id].troops>=11)
  .sort((a,b)=>cities[b].troops-cities[a].troops);
 for(const id of moving){
  if(orders<=2||bank.food<18)break;
  const a=cities[id];
  const next=sites[id].links.filter(j=>cities[j].owner===i&&dist[j]<dist[id]&&cities[j].troops<84)
   .sort((x,y)=>(danger(y)-cities[y].troops)-(danger(x)-cities[x].troops))[0];
  if(next===undefined)continue;
  const d=cities[next],n=Math.min(99-d.troops,Math.floor((a.troops-4)*.78),25);
  if(n<4)continue;
  a.troops-=n;d.troops+=n;bank.food-=Math.ceil(n*(i===0 ? .14 : .25));orders--
 }
 if(!needFood&&border.length&&random(s)<[.43,.63,.8][s.difficulty]){
  const score=id=>danger(id)-cities[id].troops;
  border.sort((a,b)=>score(b)-score(a));
  for(const id of border.slice(0,1+Math.floor(ids.length/12))){
   if(orders<=1||bank.silver<35||bank.food<48)break;
   const c=cities[id];if(c.troops>66)continue;
   bank.silver-=35;bank.food-=22;c.troops+=i===7?15:12;orders--
  }
 }
 return orders
}
function campaign(s,i,inc,round){
 const {ids}=realm(s,i);
 if(!ids.length)return;
 const bank=s.ai[i],front=fronts(s,i,ids),cities=s.cities;
 let orders=govern(s,i,ids,inc,front);
 const strength=1+Math.min(.12,Math.floor(s.turn/12)*.04)+(.03*(s.difficulty-1));
 const acted=new Set(),engaged=new Set();
 let battles=0;
 const cap=Math.min(4,1+Math.floor(ids.length/7));
 const supports=id=>board()[id].links.filter(j=>cities[j].owner===i).length;
 const known=states.map(j=>realm(s,j).cities);
 while(orders>0&&battles<cap&&bank.food>=8){
  let best=-Infinity,move=null;
  for(const {from,to} of front.edges){
   const a=cities[from],d=cities[to],k=d.owner,human=k===s.player;
   if(a.owner!==i||k===i||acted.has(from)||engaged.has(to)||truce(s,i,k))continue;
   if(human&&(!round.allow||round.hits.has(to)))continue;
   const reserve=Math.max(capital(from)?7:4,Math.floor(a.troops*.22));
   const sent=Math.min(a.troops-reserve,Math.floor(bank.food/.7));
   if(sent<7)continue;
   const ratio=sent*strength/Math.max(1,d.troops*defense(s,to));
   // 长期对峙的满编军可冒险磨城，其余兵团等待援军而非零散送兵。
   const siege=sent>=58&&random(s)<.44;
   if(ratio<(siege ? 0.50:human&&s.turn<=6?1.18:.97))continue;
   const score=Math.min(ratio,3)*2+(k<0?4:0)+(capital(to)?1.8:0)+
    (board()[to].zone===i?1:0)+(k===round.leader?1:0)+
    (k>=0&&!human?Math.max(0,6-known[k]):0)+supports(to)*1.2+
    (human?[-1,-.25,.3][s.difficulty]:0)+random(s)*2;
   if(score>best){best=score;move={from,to,sent,k,human}}
  }
  if(!move)break;
  const {from,to,sent,k,human}=move;
  const chance=k<0 ? 0.85:human?[.44,.63,.8][s.difficulty]:.71;
  if(random(s)>chance)break;
  const event=battle(s,from,to,sent,strength);
  if(!event)break;
  bank.food-=Math.ceil(sent*.7);orders--;battles++;
  acted.add(from);engaged.add(to);
  if(human){round.allow--;round.hits.add(to)}
  if(human)round.news.push(event.text);
  else round.foreign.push(event.text);
  if(event.win&&k>=0&&!cities.some(c=>c.owner===k)){
   (human?round.news:round.foreign).push(flag(i)+'夺取最后一城，'+flag(k)+'国覆灭')
  }
 }
}
function diplomacy(s,round){
 const active=states.filter(i=>s.cities.some(c=>c.owner===i)),p=s.player;
 const ai=active.filter(i=>i!==p);
 const cooled=new Set();
 for(const a of states){
  if(s.pacts[a]>0)s.pacts[a]--;
  if((s.pacts[a]===0&&round.pacts[a]===1)||!active.includes(a)||!active.includes(p)){
   if(active.includes(a)&&active.includes(p)){
    round.news.push('与'+flag(a)+'的停战通商期满');cooled.add(a)
   }
   s.pacts[a]=0
  }
  for(let b=0;b<a;b++)if(s.treaties[a][b]){
   const end=!active.includes(a)||!active.includes(b);
   pair(s,a,b,end?0:s.treaties[a][b]-1)
  }
 }
 s.offers=[];
 if(!active.includes(p)||!ai.length)return;
 // 拥有数条战线的弱国优先缔约，领先诸侯不会相互无限停战。
 if(ai.length>2&&random(s)<.52){
  const options=[];
  for(const a of ai){
   const links=borders(s,a);
   if(s.treaties[a].some(Boolean)||s.pacts[a]||a===round.leader)continue;
   for(const b of ai){
    if(a>=b||b===round.leader||s.treaties[b].some(Boolean)||!links[b]||s.pacts[b])continue;
    const score=links.filter(Boolean).length+borders(s,b).filter(Boolean).length+random(s)*4;
    options.push({a,b,score})
   }
  }
  if(options.length){
   const {a,b}=options.sort((a,b)=>b.score-a.score)[0],turns=3+roll(s,3);
   pair(s,a,b,turns);round.foreign.push(flag(a)+'、'+flag(b)+'结盟，互保通商'+turns+'季')
  }
 }
 if(s.turn%3===0||random(s)<.25){
  const choices=ai.filter(i=>!s.pacts[i]&&!cooled.has(i)).map(i=>{
   const r=relations(s,i);
   return {nation:i,weight:(r.border?3:0)+(r.attitude==='畏惧'?2:0)+random(s)*4}
  });
  if(choices.length){
   const {nation}=choices.sort((a,b)=>b.weight-a.weight)[0];
   const offer={nation,price:0};s.offers.push(offer);
   offer.price=relations(s,nation).price;
   round.news.push(flag(nation)+'遣使议和，今季签约仅需'+offer.price+'银')
  }
 }
}
function advance(s,stipend=0){
 const p=s.player,inc=states.map(i=>budget(s,i));
 const prev=inc[p],lost=collect(s,p,prev);
 const extra=prev.cities?money(stipend):0;
 s.silver=money(s.silver+extra);
 const grace=[3,3,1][s.scenario]+1-s.difficulty;
 const allow=s.turn<=grace?0:Math.min(1+Math.floor((s.turn-grace-1)/5),
  1+s.difficulty,Math.max(1,Math.ceil(prev.cities/4)));
 const ranks=states.slice().sort((a,b)=>inc[b].cities-inc[a].cities);
 const round={allow,pacts:s.pacts.slice(),hits:new Set(),news:[],foreign:[],
   leader:inc[ranks[0]].cities>=11?ranks[0]:-2};
 const ai=shuffle(s,states.filter(i=>i!==p&&inc[i].cities));
 for(const i of ai)collect(s,i,inc[i]);
 for(const i of ai)campaign(s,i,inc[i],round);
 s.turn++;
 diplomacy(s,round);
 s.orders=income(s).orders;
 const season=Math.ceil((s.turn-1)/4)+' 年 · '+'春夏秋冬'[(s.turn-2)%4];
 const summary=season+'　军银+'+(prev.silver+extra)+'，粮'+(prev.food>=0?'+':'')+prev.food+
  (prev.shortage?'，缺粮折兵'+lost:'，驻军+'+prev.growth)+(prev.relief?'，赈粮+'+prev.relief:'');
 const reports=[summary,...round.news,...round.foreign];
 s.log=[...reports,...s.log].slice(0,60);
 return reports
}
globalThis.ShanWorld113={create,income,advance,relations,defense,battle,truce,traits,support};
})();
