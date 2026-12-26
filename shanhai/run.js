'use strict';
(function(S){
const {int,shuffle,random,owns,hazard,track,heal,note,heroes,relics,cards,items,trials,events,foes}=S;
const modes=[['四海行',4,'四章远航 · 每章自选一片海'],['一叶舟',1,'任选一境 · 七站短途'],['十二劫',12,'踏遍所有海域 · 深海长征'],['今日同航',4,'北京时间每日换图 · 固定配置'],['百劫令',1,'百道试炼 · 带目标通关']];
const today=()=>Number(new Date(Date.now()+28800000).toISOString().slice(0,10).replace(/-/g,''));
const emptySeen=()=>({cards:[],foes:[],relics:[],events:[],seas:[],chants:[],pairs:[],ends:[],wins:[],trials:[]});
const book=()=>({v:1,run:null,seen:emptySeen(),history:[],best:0,clears:0,memories:[],options:{fx:true,sound:true,guide:true}});
const capacity=r=>3+owns(r,36);
const validCard=c=>c&&Number.isInteger(c.id)&&cards[c.id]&&(!c.link||!c.link.link&&validCard(c.link));
const asCard=id=>({id});
function add(r,c){r.deck.push(c);track(r.seen.cards,c.id);note(r,'获得 '+S.label(c))}
function gainMax(r,n){r.max+=n;heal(r,n)}
function upgrade(r,n){
 for(const c of shuffle(r,r.deck.filter(c=>c.id<192&&!c.up)).slice(0,n)){c.up=true;note(r,'精炼 '+S.label(c))}
}
function relic(r,id){
 if(id==null||owns(r,id)){r.gold+=45;return}
 r.relics.push(id);track(r.seen.relics,id);note(r,'获珍 · '+relics[id].name);
 if(id===7)gainMax(r,13);
 if(id===37)r.gold+=80;
 if(id===38)upgrade(r,2)
}
function treasure(r,n,boss=false){
 return shuffle(r,relics.filter(c=>!owns(r,c.id)&&(boss?c.id>=36:c.id<60))).slice(0,n).map(x=>x.id)
}
function draft(r,n,kind='normal'){
 const result=[];
 for(let j=0;j<n;j++){
  const roll=int(r,100),high=kind==='boss'||kind==='rare'||roll<(kind==='elite'?30:8),mid=!high&&roll<44;
  const rarity=high?'传说':mid?'珍奇':'寻常';
  const pool=cards.filter(v=>v.id>=2&&v.id<192&&v.rarity===rarity&&!result.some(c=>c.id===v.id));
  const classes=pool.filter(v=>kind==='fleet'?v.pool>0&&v.pool<9&&v.pool!==r.hero+1:randomClass(v,r));
  const other=pool.filter(v=>v.pool===0||v.pool>=9);
  let bag=classes.length&&(kind==='fleet'||int(r,10)<6)?classes:other;
  if(!bag.length)bag=pool;
  result.push({id:bag[int(r,bag.length)].id,up:int(r,100)<(kind==='boss'?25:5)+r.depth*3})
 }
 return result
}
function randomClass(v,r){return v.pool===r.hero+1}
function options(r){
 const list=Array.from({length:12},(_,i)=>i);
 if(r.mode===4)return [trials[r.trial].sea];
 if(r.mode===1)return list;
 if(r.mode===2)return shuffle(r,list.filter(i=>!r.seen.seas.includes(i))).slice(0,3);
 const a=list.slice(3*r.act,3*r.act+3);
 return r.mode===3?[a[int(r,3)]]:a
}
function newRun(o={}){
 const mode=modes[o.mode]?o.mode:0,trial=trials[o.trial]?o.trial:0,t=trials[trial];
 const seed=mode===3?today():mode===4?t.seed:(Number(o.seed)>>>0)||1;
 const hero=mode===3?seed%8:heroes[o.hero]?o.hero:0,diff=mode===3?1:mode===4?t.diff:S.winds[o.diff]?o.diff:1;
 const hp=heroes[hero].hp,start=16*(hero+1),seen=emptySeen();
 const deck=[0,0,0,0,1,1,1,start,start+1,start+2].map(asCard);
 const memory=mode!==3&&mode!==4&&o.memory?.length===3&&o.memory.every(validCard)?structuredClone(o.memory):null;
 const r={v:1,seed,rng:seed,hero,diff,mode,trial,sail:mode>=3?0:(o.sail||0),act:0,depth:0,sea:0,screen:'gift',deck,bag:diff===0?[0,1]:[1],relics:[],talents:[],max:hp,hp,gold:85,compass:2,b:null,log:[],seen,memory,memoryMode:memory?o.memoryMode:0,memories:[],rules:mode===4?t.rules.slice():mode===3?[seed%16]:[],letters:[],steps:0,path:[],stat:{damage:0,kills:0,plays:0,turns:0,chants:0,parried:0,future:0,shift:0,help:0,joint:0,elites:0,bosses:0,battles:0,fused:0,perfect:0,potions:0,burned:0,variety:0}};
 if(mode===4){add(r,{id:t.card});relic(r,t.relic);if(trial%10===7)r.bag.push(0)}
 if(hazard(r,11))r.hp=Math.round(r.hp*.6);
 for(const c of deck)track(seen.cards,c.id);
 r.offers=treasure(r,3);r.areas=options(r);
 return r
}
function enterSea(r,sea){
 r.sea=sea;r.row=0;r.lane=1;r.route=[];r.screen='map';
 r.depth=r.mode===2?Math.min(6,r.act*.58):r.act;
 track(r.seen.seas,sea);
 const layout=[['battle','battle','battle'],['shop','event','battle'],['elite','battle','fleet'],['chest','battle','event'],['elite','shop','battle'],['rest','forge','shrine'],['boss']];
 const chart={rng:(r.seed+sea*19993+r.act*91337)>>>0};
 const seen=shuffle(chart,events.filter(x=>!r.seen.events.includes(x.id)).map(x=>x.id));
 const ord=shuffle(chart,[0,1,2]);
 r.map=layout.map((line,y)=>shuffle(chart,line).map((kind,k)=>{
  const base=sea*4,ids=shuffle(chart,[base,base+1,base+2]);
  const team=kind==='boss'?[48+sea]:kind==='elite'?[base+3,...(y>=4||r.act>1?[ids[0]]:[])]:kind!=='battle'?[]:y===0?[base+ord[k]]:ids.slice(0,y>=4&&r.act>0?3:2);
  return {kind,team,event:kind==='event'?(seen.pop()??int(chart,events.length)):-1}
 }));
 r.banner=S.seas[sea].story;note(r,'驶入 '+S.seas[sea].name)
}
const reachable=(r,i)=>!!r.map?.[r.row]?.[i]&&(r.row===6||Math.abs(r.lane-i)<=1);
function tradeCost(r,n){return Math.floor(n*(owns(r,34)?.8:1))}
function shop(r){
 r.screen='shop';r.stock=[
 ...draft(r,4).map(c=>({c,price:tradeCost(r,({寻常:32,珍奇:50,传说:74})[cards[c.id].rarity]+(c.up?10:0))})),
 ...treasure(r,2).map(id=>({relic:id,price:tradeCost(r,78)})),
 ...shuffle(r,items).slice(0,2).map(v=>({item:v.id,price:tradeCost(r,22)}))];r.usedService=false
}
function enter(r,i){
 const node=r.map[r.row][i],kind=node.kind;
 r.lane=i;r.route.push(i);r.path.push(kind);r.place=kind;r.banner='';r.steps++;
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
 r.row++;r.screen='map';r.banner='';
 const due=r.steps+(r.row===6?1:0);
 for(const l of r.letters.filter(l=>l.at<=due)){r.banner+=l.message+' '+explain(l.pay);apply(r,l.pay)}
 r.letters=r.letters.filter(l=>l.at>due);
 delete r.stock;delete r.loot;delete r.sacred
}
function victory(r,b){
 const k=b.kind,isBoss=k==='boss';
 r.stat.battles++;r.stat.perfect+=+(b.loss===0);r.stat.elites+=+(k==='elite');r.stat.bosses+=+isBoss;r.stat.variety=r.seen.chants.length;
 if(k!=='battle')r.compass=Math.min(6,r.compass+1);
 if(isBoss&&owns(r,53))gainMax(r,8);
 const gold=((isBoss?70:k==='elite'?38:22)+int(r,10)+b.gift+15*owns(r,6)+12*(r.sea===2)+12*(r.sail===4))*(1+owns(r,61));
 const old=r.hp;r.gold+=gold;
 heal(r,4*owns(r,5)+3*(r.hero===4)+3*(r.sail===3));
 r.loot={choices:draft(r,3+owns(r,35),k),gold,healed:r.hp-old,item:owns(r,42)||int(r,100)<40?int(r,16):null,loss:b.loss,turns:b.turn};
 r.screen='loot';r.b=null;note(r,'胜战 · +'+gold+' 钱')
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
  return
 }
 heal(r,Math.ceil(r.max*(r.diff>=2?.14:.25)));r.screen='chapter';
 r.training=shuffle(r,S.talents.map((_,i)=>i).filter(i=>!r.talents.includes(i))).slice(0,3)
}
function trialMet(r){const t=trials[r.trial];return r.stat[t.stat]>=t.n}
function gameOver(r,won,reason=''){
 r.screen='result';r.b=null;r.won=won;r.reason=reason;
 if(won){track(r.seen.wins,r.hero);if(r.mode===4)track(r.seen.trials,r.trial);track(r.seen.ends,r.end)}
 r.score=Math.floor((r.stat.damage+r.stat.battles*60+r.stat.perfect*90+r.stat.elites*140+r.stat.bosses*350+r.stat.fused*45+r.stat.parried*15+(won?500+r.hp*3:0))*(.8+r.diff*.2));
 r.payout=won?Math.round((r.mode===4?14:8*modes[r.mode][1])*(1+r.diff*.25)):0
}
const effectList=s=>s.split(' ').map(k=>{const [,name,n]=k.match(/^([a-z]+)(-?\d+)$/);return [name,+n]});
function explain(s){
 return effectList(s).map(([k,n])=>({hp:'失去 '+(-n)+' 生命',heal:'回复 '+n+' 生命',max:'生命上限与当前值 +'+n,gold:(n>0?'+':'')+n+' 钱',compass:'罗盘 +'+n,remove:'随机移除一张牌',upgrade:'随机精炼 '+n+' 张',rare:'随机传说牌',potion:'随机药品一瓶',relic:'随机奇珍一件',curse:'加入'+cards[n]?.name})[k]).join('，')
}
function canApply(r,s){return effectList(s).every(([k,n])=>k==='hp'?r.hp+n>0:k==='gold'?r.gold+n>=0:k==='remove'?r.deck.length>5:k==='potion'?r.bag.length<capacity(r):true)}
function apply(r,s){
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
  case 'curse':add(r,{id:n});break
 }
}
const services={up:'精炼',remove:'删牌',copy:'复制',fuse:'合契',gem:'镶嵌'};
function canCraft(r,op,i,j){
 const c=r.deck[i],d=r.deck[j];if(!c)return false;
 if(op==='remove')return r.deck.length>5;
 if(c.id>=192)return false;
 if(op==='up')return !c.up;
 if(op==='copy')return true;
 if(op==='gem')return c.g==null&&r.runes?.includes(j)&&(j!==4||S.cost(c)>0)&&(j!==0||cards[c.id].type==='锋');
 return op==='fuse'&&d&&i!==j&&d.id<192&&!c.link&&!d.link&&r.deck.length>5
}
function act(r,a,i,j){
 if(!r||r.screen==='result')return false;
 if(a==='quit'){gameOver(r,false,'主动返航');return true}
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
  if(op==='fuse'){c.link=r.deck.splice(y,1)[0];r.stat.fused++;track(r.seen.pairs,c.id*200+c.link.id)}
  note(r,services[op]+' · '+S.label(c));if(page!=='shop')progress(r);return true
 }
 switch(page){
 case 'gift':case 'treasure':
  if(a!=='take'||(r.offers[i]==null&&i!==-1))return false;
  if(i===-1)r.gold+=35;else relic(r,r.offers[i]);
  if(page==='gift')r.screen='area';else afterTreasure(r);break;
 case 'area':if(a!=='area'||!r.areas.includes(i))return false;enterSea(r,i);break;
 case 'map':
  if(a==='rotate'&&r.compass>0&&i>=r.row&&i<6&&Number.isInteger(i)){
   const line=r.map[i];line.unshift(line.pop());r.compass--;r.stat.shift++;r.banner='第 '+(i+1)+' 站的航路已顺移。';break
  }
  if(a!=='go'||!reachable(r,i))return false;enter(r,i);break;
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
  if(a!=='train'||(i!==-1&&!r.training.includes(i)))return false;
  if(i===-1)gainMax(r,9);else r.talents.push(i);
  r.act++;r.areas=options(r);r.screen='area';break;
 case 'ending':
  if(a!=='ending'||!r.ends.includes(i))return false;r.end=i;gameOver(r,true);break;
 default:return false
 }
 return true
}
function record(book,r){
 for(const key of Object.keys(book.seen))for(const id of r.seen[key]||[])track(book.seen[key],id);
 if(r.screen!=='result'||r.reported)return 0;
 r.reported=true;
 book.clears+=+r.won;book.best=Math.max(r.score,book.best);
 const {hero,seed,mode,diff,score,won,trial,end,stat,sail}=r;
 book.history.unshift({hero,seed,mode,diff,score,won,trial,end,stat:{...stat},sail,at:Date.now(),cards:r.deck.map(S.label).slice(0,40),seas:r.seen.seas});
 book.history.length=Math.min(24,book.history.length);
 const m=r.memories.slice().sort((a,b)=>b.score-a.score)[0];
 if(m)remember(book,m);
 return r.payout
}
function remember(book,m){book.memories=[m,...book.memories.filter(v=>v.signature!==m.signature)].slice(0,6)}
Object.assign(S,{modes,today,book,newRun,act,gameOver,victory,record,remember,canCraft,services,canApply,explain,tradeCost,reachable,capacity,trialMet,validCard});
})(globalThis.ShanhaiLib);
