/* 山海劫 · 确定性战斗。一次指令完成后才允许结算或保存，无计时器参与规则。 */
'use strict';
(function(S){
const {cards,foes,items,heroes,chants,flag,value,label,cost,seas}=S;
const clip=(n,max)=>Math.min(max,Math.max(0,Math.floor(n)));
const owns=(r,id)=>(!r.equip||S.freeRelic(id)?r.relics:r.equip).includes(id)?1:0;
const hazard=(r,id)=>r.rules.includes(id)?1:0;
function random(r){
 let t=r.rng=(r.rng+0x6D2B79F5)>>>0;
 t=Math.imul(t^t>>>15,t|1);t^=t+Math.imul(t^t>>>7,t|61);
 return ((t^t>>>14)>>>0)/4294967296
}
const int=(r,n)=>Math.floor(random(r)*n);
function shuffle(r,v){
 const a=v.slice();
 for(let i=a.length-1;i>0;i--){const j=int(r,i+1);[a[i],a[j]]=[a[j],a[i]]}
 return a
}
function track(a,id){if(!a.includes(id))a.push(id)}
function note(r,s){r.log.push(s);if(r.log.length>36)r.log.shift()}
function fx(r,type,index,n){if(r.b.fx.length<48)r.b.fx.push({type,index,n})}
function thread(r,n=1){
 if(r.surge&&r.b&&!r.b.unleashed)r.b.renown=Math.min(ultimates[r.hero].need,(r.b.renown||0)+n);
 const s=r.stat;s.thread=(s.thread||0)+n;
 if(s.thread>=S.stories[r.hero][2]&&s.thread-n<S.stories[r.hero][2]){
  const title=S.stories[r.hero][0];fx(r,'word',-1,'家书 · '+title);note(r,'家书「'+title+'」已写完，通关后可选择专属结局。')
 }
}
function heal(r,n){
 if(r.hp<=0||n<=0)return;
 const amt=Math.max(0,Math.min(n,r.max-r.hp));r.hp+=amt;
 if(amt&&r.b)fx(r,'heal',-1,amt)
}
function lose(r,n){
 if(r.hp<=0||n<=0)return;
 const b=r.b,p=b.p;
 n=Math.min(r.hp,n);r.hp-=n;b.loss+=n;b.scars++;b.hurt++;
 fx(r,'hit',-1,n);
 if(r.hero===4&&b.hurt===1){adjust(p,'str',1);thread(r)}
 if(r.hp>0)fire(r,'hurt');
 if(owns(r,19)&&b.scars===1)p.str+=2;
 if(r.hp===0&&owns(r,32)&&!r.revived){
  r.revived=true;r.hp=Math.min(r.max,25);fx(r,'heal',-1,r.hp);note(r,'返魂香复苏。')
 }
}
function guard(r,n,card=false){
 if(n<=0)return;
 const p=r.b.p,v=Math.min(99-p.armor,n+(card?p.dex+p.brace:0));
 p.armor+=v;fx(r,'shield',-1,v)
}
function debuff(r,key,n){
 const p=r.b.p;
 if(p.ward){p.ward--;note(r,'净障抵消了一次负面。')}
 else{adjust(p,key,n);fire(r,'debuff')}
}
function junk(r,id,n){
 for(let i=0;i<n;i++)r.b.dis.push({id});
 note(r,'弃牌堆加入 '+n+' 张'+cards[id].name)
}
function fillHand(r,c){
 if(r.b.hand.length>=10){r.b.dis.push(c);return false}
 r.b.hand.push(c);return true
}
function onShuffle(r){
 const b=r.b;b.shuffles++;b.mixes=(b.mixes||0)+1;
 const extra=owns(r,26)&&b.mixes===1;
 if(extra)b.qi++;
 fire(r,'shuffle');note(r,'弃牌洗回牌堆'+(extra?' · 锦囊回 1 气':''))
}
function draw(r,n,opening=false){
 const b=r.b;
 for(let i=0;i<n&&b.hand.length<10;i++){
  if(!b.draw.length){
   if(!b.dis.length)return;
   b.draw=shuffle(r,b.dis);b.dis=[];onShuffle(r)
  }
  // 洗牌触发的连锁可能抽清新堆、重新换牌或占满手牌。
  if(!b.draw.length||b.hand.length>=10)return;
  fillHand(r,b.draw.pop());
  if(!opening)fire(r,'draw');
  if(!opening&&++b.extra===2&&r.hero===3){thread(r);adjust(b.p,'charge',1);fx(r,'word',-1,'余音 蓄气1')}
 }
}
const omenOps={debuff,junk,fx};
const alive=r=>r.b.enemies.filter(e=>e.hp>0);
const target=(r,k=r.b.target)=>r.b.enemies.find(x=>x.i===k&&x.hp>0)||alive(r)[0];
function setTarget(r,k){const e=target(r,k);r.b.target=e?e.i:-1;return e}
// 每个系数均作用于个体，和独立的队伍人数修正相乘。保留旧档、谜题和守军的原规则。
const physique={single:.55,duo:.40,pack:.45,elite:.20,boss:.10};
function bodyFactor(r,m,group,depth){
 if(r.storm!==1)return 1;
 const z=m.rank==='首领'?physique.boss:m.rank==='精英'?physique.elite:
  group===1?physique.single:group===2?physique.duo:physique.pack;
 return 1+z/(1+.24*depth)
}
function specimen(r,id,kind,group,i,detail,overrides){
 const level=S.level(r),m=foes[id],hard=kind!=='battle',a=detail||{},peak=m.rank!=='寻常'?1+level.elite/100:1;
 const hpScale=overrides?.[0]??(hard?i===0?1:.56:[1,1,.78,.66][group]);
 const powerScale=overrides?.[1]??(hard?i===0?1:.58:[1,1,.77,.62][group]);
 const life=a.life??100,trait=a.trait??-1,edge=a.edge||0;
 const depth=r.depth+(r.mode===1?(r.row||0)/Math.max(1,(r.map?.length||7)-1)*(.95+Math.min(.84,S.rank(r)*.25)):0);
 const max=Math.max(1,Math.round(m.hp*bodyFactor(r,m,group,depth)*hpScale*level.hp*peak*(1+.44*depth+.021*depth*depth)*(m.rank==='首领'?1.2:1.1)*life/100*(trait===8?.88:1)));
 const atk=1.12*powerScale*level.atk*peak*(1+.2*depth+.007*depth*depth);
 const scale=r.fleet?S.fleet.multiplier(r):null;
 return {max:scale?Math.max(1,Math.round(max*scale[0])):max,atk:scale?atk*scale[1]:atk,trait,life,edge,step:a.step||0}
}
function enemy(r,id,hpScale=1,powerScale=1,summoned=false){
 const b=r.b,m=foes[id],area=r.sea,h=(i)=>hazard(r,i);
 const i=b.enemies.length,cfg=!summoned&&r.node?.team?.[i]===id?r.node.variation?.[i]:null;
 const stats=specimen(r,id,b.kind,b.size,i,cfg,[hpScale,powerScale]),v=stats.trait;
 const e={...stats,id,i,hp:stats.max,roll:S.branch(r.node?.seed??r.seed,id,i).rng,
  armor:h(0)*7+S.level(r).guard*(m.rank!=='寻常')+4*(area===3)+4*(b.sky===1)+6*(b.sky===9)+5*(v===0)+3*(v===9),
  str:+(area===8)+1*(area===9)+h(3)*2+Number([7,8].includes(v))+(b.sky===5),
  open:owns(r,43)+2*(v===7),weak:+(r.sail===5),poison:3*owns(r,9)+3*(area===5)+4*h(4)+2*(b.sky===11),mark:2*owns(r,8),skip:0,thorns:h(13)+(v===1),phase:false,summoned,ward:+(v===4),regrow:v===3?3:0
 };
 if(!summoned&&r.storm===1)S.omens.assign(r,e);
 e.minion=summoned;b.enemies.push(e);track(r.seen.foes,id);
 return e
}
function phase(r,e){
 if(r.surge)magic.phase(r,e);
 const data=foes[e.id];
 if(e.hp>0&&e.hp*2<=e.max&&e.trait===2&&!e.frenzy){e.frenzy=true;e.str+=2;fx(r,'word',e.i,'怒涛')}
 if(data.rank!=='首领'||e.phase)return;
 const id=e.id-48;
 if(id===9?e.hp>0:e.hp<=0||e.hp*2>e.max)return;
 e.phase=true;
 if(data.transform){
  for(const [key,n] of data.transform){
   if(key==='护')e.armor+=n;
   if(key==='力')e.str+=n;
   if(key==='毒')debuff(r,'poison',n);
   if(key==='弱')debuff(r,'weak',n);
   if(key==='惧')debuff(r,'open',n);
   if(key==='援')summon(r,e);
   if(key==='净')e.weak=e.poison=e.open=e.mark=0;
   if(key==='刺')e.thorns+=n;
   if(key==='障')e.ward=(e.ward||0)+n;
   if(key==='灼')junk(r,194,n);
   if(key==='溺')junk(r,195,n);
   if(key==='锚')junk(r,193,n);
   if(key==='疗')e.hp=Math.min(e.max,e.hp+n);
   if(key==='噤')r.b.combo.splice(-n);
   if(key==='迷')debuff(r,'strain',n);
   if(key==='逆')flip(r,!r.b.high,false);
   if(key==='变'){e.step=n;e.thought={role:S.commander.traits[e.id],label:'变招',why:'半血变招改变了原有意图。'};}
   if(key==='散')r.b.link=Math.max(0,r.b.link-n);
   if(key==='冰')r.b.p.ice=Math.min(2,r.b.p.ice+n)
  }
 }else switch(id){
  case 0:case 8:if(alive(r).length<3&&r.b.enemies.length<7)enemy(r,id===0?2:32,.6,.65,true);e.armor+=id===0?6:8;break;
  case 1:e.armor+=12;e.poison=0;break;
  case 2:junk(r,194,2);e.str+=2;break;
  case 3:e.armor+=15;e.thorns+=1;break;
  case 4:debuff(r,'weak',2);e.armor+=10;break;
  case 5:debuff(r,'poison',4);e.poison=0;break;
  case 6:debuff(r,'open',2);e.str+=2;break;
  case 7:for(const a of alive(r))a.str+=2;break;
  case 9:e.hp=Math.ceil(e.max*.3);e.str+=2;break;
  case 10:e.armor+=18;e.weak=e.open=e.poison=0;break;
  case 11:e.weak=e.open=e.poison=0;junk(r,193,1);e.str+=2;break
 }
 fx(r,'word',e.i,'变招');note(r,data.name+'变招 · '+(data.phase||seas[id].phase))
}
function damage(r,e,n,pierce=false,hit=null){
 if(!e||e.hp<=0||n<=0||r.hp<=0)return 0;
 n=Math.floor(n);
 if(e.veil&&!pierce){e.veil=false;n=Math.max(0,n-6);fx(r,'word',e.i,'蜃壁')}
 const stop=pierce?0:Math.min(n,e.armor);e.armor-=stop;
 const loss=Math.min(e.hp,n-stop);e.hp-=loss;r.stat.damage+=loss;
 if(r.b.strikes)(r.b.strikes[e.i]??=[]).push({n,stop,loss,hit});
 if(e.trait===5&&!e.reacted&&e.hp&&!pierce&&(loss||stop)){e.reacted=true;e.armor++}
 fx(r,loss?'hit':'block',e.i,loss||stop);
 phase(r,e);
 if(e.hp<=0&&e.soul===1){
  e.soul=2;e.hp=Math.min(8,e.max);fx(r,'word',e.i,'还魂');note(r,foes[e.id].name+' · 还魂，以 '+e.hp+' 生命复苏。')
 }
 if(e.hp<=0){
  r.b.kills++;r.stat.kills++;
  r.gold+=e.stolen||0;if(e.trait===9)r.b.gift+=8;
  fire(r,'kill',e);note(r,'击破 '+foes[e.id].name);if(owns(r,51))guard(r,5)}
 return loss
}
function wave(r,n){for(const e of alive(r))damage(r,e,n)}
function hit(r,e,n,pierce=false){
 if(!e||e.hp<=0||n<=0||r.hp<=0)return 0;
 const b=r.b,p=b.p,t=e.thorns;
 const hits=(b.hits??={}); const idx=hits[e.i]||0;hits[e.i]=idx+1;
 if(!idx&&r.hero===6&&e.mark>0)thread(r);
 const base=n+(idx===0?p.str+p.feint+e.mark+b.boost:Math.min(2,Math.floor((p.str+p.feint+e.mark)/2)));
 const v=Math.floor(base*(e.open>0?1.35:1)*(p.weak>0?.75:1));
 const dealt=damage(r,e,v,pierce,b.strikes?{start:n,add:base-n,vuln:e.open>0,weak:p.weak>0}:null);
 if(t&&!b.shed)receive(r,t,false);
 return dealt
}
function receive(r,n,attack=true){
 const p=r.b.p;
 if(n<=0)return;
 if(attack&&p.vanish>0){p.vanish--;fx(r,'word',-1,'闪避');return}
 if(attack)r.b.wasHit=true;
 const stop=Math.min(n,p.armor);p.armor-=stop;
 if(stop)fx(r,'block',-1,stop);
 lose(r,n-stop)
}
function drone(r,times,automatic=false){
 const b=r.b;
 if(!b.p.forge)return;
 for(let i=0;i<times;i++){
  const list=alive(r);if(!list.length)break;
  damage(r,b.aim==null?list[int(r,list.length)]:target(r,b.aim),b.p.forge+(automatic?2*owns(r,31):0));
  if(b.p.turret)wave(r,b.p.turret);
  if(r.hero===5){thread(r);if(!b.volley){b.volley=true;guard(r,2)}}fire(r,'gear')
 }
}
function venom(r,e,n){
 if(!e||!e.hp||!n)return;
 const first=r.hero===2&&!r.b.herb;
 const v=e.poison;
 applyEnemy(r,e,'poison',n+Number(first)+owns(r,24));
 if(v===e.poison)return;
 if(first){thread(r);r.b.herb=true;guard(r,3)}
 fire(r,'poison',e)
}
function burn(r,c){
 const b=r.b;
 b.ashes.push(c);b.burns++;r.stat.burned++;
 if(r.hero===7){thread(r);if(b.burns===1)guard(r,3)}
 if(r.hero===7&&b.burns<=2){draw(r,1);wave(r,1)}
 if(r.hero===11&&b.burns===1){adjust(b.p,'butterfly',1);draw(r,1)}
 if(b.sky===10&&b.burns===1)wave(r,2);
 for(const e of alive(r))if(e.trait===11)e.armor=Math.max(0,e.armor-3);
 fire(r,'burn')
 if(owns(r,23)&&b.burns===1)guard(r,5);if(r.sea===16&&b.burns===1)draw(r,1)
}
const statusDefaults={chip:0,butterfly:0,soldier:0,air:0,strain:0,ice:0,debt:0,vanish:0,shield:0,harden:0,oil:0,feint:0,brace:0,fade:0,turret:0,brew:0,rally:0,cocoon:0,arrow:0,interest:0};
function modernize(b){
 if(!b)return;
 if(!b.hits)b.hits={};
 b.size??=b.enemies.length;
 b.mixes??=0;b.fusions??=0;b.freeCount??=0;b.carryArmor??=b.p.armor;
 if(b.schema===2)return;
 for(const [key,val] of Object.entries(statusDefaults))b.p[key]??=val;
 Object.assign(b,{schema:2,high:b.turn%2!==0||b.turn===0,front:true,powers:[],pikes:[],tides:0,expenses:0,kills:0,spent:0,tossed:0,surged:0,changes:0,awoke:0,paid:0,signals:0,siphoned:0,sky:b.sky??-1});
 for(const e of b.enemies){e.trait??=-1;e.ward??=0;e.regrow??=0;e.cut??=0;e.bait??=0;e.riposte??=0;e.decay??=0}
}
function adjust(p,k,n){p[k]=clip((p[k]||0)+n,S.limits[k]??99)}
function condition(r,key,e){
 const b=r.b,p=b.p,x=e||{},u=b.types;
 const plan=()=>x.hp?intent(r,x):null;
 switch(key){
 case 'lead':return b.played===1;
 case 'late':return b.played>=3;
 case 'swift':return u.锋>+(b.playing==='锋');
 case 'bunker':return u.御>+(b.playing==='御');
 case 'spell':return u.术>+(b.playing==='术');
 case 'chain':return u.锋>=2;
 case 'doubleguard':return u.御>=2;
 case 'ritual':return u.术>=2;
 case 'mixed':return u.御&&u.锋&&u.术;
 case 'still':return !b.extra;
 case 'drew':return b.extra>0;
 case 'cadence':return b.tossed>0;
 case 'last':return b.hand.length<=1;
 case 'full':return b.hand.length>=4;
 case 'bare':return !p.armor;
 case 'safe':return p.armor>0;
 case 'wall':return p.armor>=8;
 case 'gasp':return b.qi===0;
 case 'spare':return b.qi>=2;
 case 'crisis':return r.hp*2<=r.max;
 case 'wound':return b.hurt>0;
 case 'scars':return b.scars>=3;
 case 'healthy':return r.hp*4>=3*r.max;
 case 'clean':case 'sick':return !!(p.poison+p.weak+p.open+p.ice+p.air+p.strain)===(key==='sick');
 case 'hitback':return b.lastLoss>0;
 case 'perfect':return b.turn>1&&b.lastLoss<=0;
 case 'dusk':return b.turn%2===0;
 case 'dawn':return b.turn%2===1;
 case 'early':return b.turn<=2;
 case 'deep':return b.turn>=4;
 case 'swing':return plan()?.dmg>0;
 case 'chanting':return x.hp&&!plan().dmg;
 case 'flurry':{const a=plan();return a&&a.dmg&&a.hits>1}
 case 'heavy':{const a=plan();return a&&a.dmg*a.hits>=10}
 case 'plated':return x.armor>0;
 case 'naked':return x.hp&&!x.armor;
 case 'frail':return x.weak>0;
 case 'split':return x.open>0;
 case 'marked':return x.mark>0;
 case 'fated':return x.mark>=3;
 case 'venomed':return x.poison>0;
 case 'toxic':return x.poison>=5;
 case 'exposed':return x.weak+x.open+x.mark+x.poison>0;
 case 'giant':return e&&foes[x.id].rank!=='寻常';
 case 'near':return x.hp&&x.hp*2<=x.max;
 case 'fresh':return x.hp&&x.hp===x.max;
 case 'group':return alive(r).length>=2;
 case 'alone':return alive(r).length===1;
 case 'fallen':return b.kills>0;
 case 'wiped':return e&&e.hp<=0;
 case 'built':return p.forge>0;
 case 'plant':return p.forge>=3;
 case 'kindled':return b.burns>0;
 case 'embers':return b.ashes.length>=3;
 case 'curse':return b.hand.some(v=>flag(v,'bad'));
 case 'drift':return b.draw.length<=3;
 case 'salvaged':return b.dis.length>=4;
 case 'cycle':return b.shuffles>0;
 case 'bound':return b.pending.length>0;
 case 'later':return b.delayed;
 case 'start':return !b.combo.length;
 case 'bridge':return b.combo.length===2;
 case 'ready':return b.link>=4;
 case 'echoed':return b.help;
 case 'drunk':return b.itemsUsed>0;
 case 'primed':return b.shift;
 case 'held':return b.hand.some(v=>flag(v,'retain'));
 case 'blade':return b.hand.some(v=>v.id===192);
 case 'refined':return b.hand.some(v=>v.up);
 case 'power':return p.str>=2;
 case 'retort':return p.thorns>0;
 case 'pulse':return p.regen>0;
 case 'high':return b.high;
 case 'ebb':return !b.high;
 case 'surge':return b.surged>0;
 case 'rich':return p.chip>=3;
 case 'poor':return p.chip===0;
 case 'owed':return p.debt>0;
 case 'paid':return b.paid>0;
 case 'line':return p.soldier>0;
 case 'army':return p.soldier>=3;
 case 'front':return b.front;
 case 'rear':return !b.front;
 case 'march':return b.changes>0;
 case 'soul':return p.butterfly>0;
 case 'choir':return p.butterfly>=3;
 case 'wake':return b.awoke>0;
 case 'twins':return p.butterfly>0&&b.ashes.length;
 case 'cheer':return b.signals>0;
 case 'retained':return b.retained;
 case 'incoming':return b.wasHit;
 case 'minion':return e?.summoned||e?.minion;
 default:throw Error('未知条件 '+key)
 }
}
// 触发前标记消耗次数，允许不同能力互相触发，禁止同一能力在一次调用栈内回环。
function fire(r,event,e){
 const b=r.b;if(!b?.powers?.length||r.hp<=0)return;
 const active=b.powers.filter(z=>z.event===event&&z.ready<=b.turn);
 for(const z of active){
  if(!b.powers.includes(z)||z.ready>b.turn||r.hp<=0)continue;
  if(z.repeat)z.ready=b.turn+1;
  else b.powers.splice(b.powers.indexOf(z),1);
  fx(r,'word',-1,z.name);note(r,z.name+' · '+S.triggers[event]);
  for(const [key,n] of z.effects)op(r,key,n,e?.hp?e:target(r))
 }
}
function applyOp(r,c,o,e){
 const [key,k,t]=o,b=r.b;
 if(key==='if'){
  if(condition(r,k,e))for(const v of t){if(r.hp>0)op(r,v[0],value(c,v,r),e)}
 }else if(key==='each'||key==='once'){
  if(b.powers.length>=32){note(r,'阵法已满');return}
  b.powers.push({name:cards[c.id].name,id:c.id,event:k,ready:b.turn,repeat:key==='each',effects:t.map(v=>[v[0],value(c,v,r)]),desc:S.say(c,o,false,r)})
 }else op(r,key,value(c,o,r),e)
}
function flip(r,direction,manual=true){
 const b=r.b;if(b.high===direction)return;
 b.high=direction;b.tides++;
 if(!manual)return;
 if(r.hero===8)thread(r);
 if(++b.surged===1&&r.hero===8){if(direction)damage(r,target(r),3);else guard(r,3)}
 fx(r,'word',-1,direction?'涨潮':'退潮');fire(r,'change')
}
function formation(r,front){
 const b=r.b;if(b.front===front)return;
 b.front=front;
 if(r.hero===10)thread(r);
 if(++b.changes===1&&r.hero===10){op(r,'soldier',1);guard(r,2)}
 fx(r,'word',-1,front?'锋阵':'守阵');fire(r,'march')
}
function pay(r,n){
 const b=r.b,k=Math.min(n,b.p.chip);
 if(k>0){
  b.p.chip-=k;b.expenses+=k;if(r.hero===9)thread(r,k);
  if(++b.paid===1&&r.hero===9){guard(r,3);b.qi++}
  fire(r,'pay')
 }
 return k
}
function applyEnemy(r,e,key,n){
 if(!e?.hp||!n)return;
 if(e.ward>0){e.ward--;fx(r,'word',e.i,'净障');return}
 adjust(e,key,n);
 if(key==='mark')fire(r,'star',e)
}
function leech(r,e,n){
 const b=r.b,amt=Math.min(12-b.siphoned,hit(r,e,n),r.max-r.hp);
 if(amt>0){b.siphoned+=amt;heal(r,amt)}
}
function imprint(r,k){
 const b=r.b;b.combo.push(k);
 if(b.combo.length===3)chant(r)
}
function fish(r,arr,pred,rev=true,n=1){
 for(let i=0;i<n&&r.b.hand.length<10;i++){
  const idx=rev?arr.findLastIndex(pred):arr.findIndex(pred);
  if(idx<0)break;
  fillHand(r,arr.splice(idx,1)[0])
 }
}
function scatter(r,n,all=false){
 const b=r.b,toss=b.hand.splice(0,all?b.hand.length:n);
 b.dis.push(...toss);
 if(toss.length){b.tossed+=toss.length;fire(r,'discard')}
 draw(r,toss.length+(all?n:0))
}
function stripGear(p,n){
 const spent=Math.min(p.forge,n);p.forge-=spent;
 p.oil=Math.max(0,p.oil-spent);return spent
}
function op(r,key,n,e){
 const b=r.b,p=b.p;
 switch(key){
  case 'ward':case 'air':case 'strain':case 'brace':case 'feint':case 'fade':case 'shield':case 'harden':case 'brew':case 'turret':case 'arrow':case 'chip':case 'rally':case 'cocoon':case 'butterfly':case 'vanish':adjust(p,key,n);break;
  case 'cut':case 'chill':case 'bait':case 'riposte':if(e?.hp)adjust(e,key,n);break;
  case 'push':if(e?.hp&&!e.skip)S.commander.displace(e,'出牌改变了原招式。');break;
  case 'snare':if(e?.hp&&intent(r,e).dmg)p.parry+=n;break;
  case 'seal':case 'lock':if(e)e[key]=true;break;
  case 'disarm':if(e)e.str=Math.max(-4,e.str-n);break;
  case 'break':case 'steal':if(e?.hp){const k=Math.min(n,e.armor);e.armor-=k;if(key==='break')damage(r,e,k,true);else guard(r,k)}break;
  case 'bolt':damage(r,e,n);break;
  case 'splash':for(const other of alive(r))if(other!==e)damage(r,other,n);break;
  case 'execute':if(e?.hp&&e.hp<=n&&foes[e.id].rank!=='首领')damage(r,e,e.hp,true);break;
  case 'missing':if(e)damage(r,e,Math.min(12,Math.floor((e.max-e.hp)*n/100)));break;
  case 'twin':hit(r,alive(r).sort((a,b)=>a.hp-b.hp)[0],n);break;
  case 'wild':{const list=alive(r);if(list.length)hit(r,list[int(r,list.length)],n);break}
  case 'returnfire':if(e?.hp){const a=intent(r,e);damage(r,e,Math.min(12,Math.floor(a.dmg*a.hits*n/100)))}break;
  case 'pike':if(e)b.pikes.push([e.i,n]);break;
  case 'health':{const k=Math.min(n,r.hp-1);lose(r,k);damage(r,e,k,true);break}
  case 'truce':heal(r,n);if(e?.hp)e.hp=Math.min(e.max,e.hp+n);break;
  case 'shatter':{const k=Math.floor(Math.min(30,p.armor)*n/100);p.armor=0;for(const x of alive(r))hit(r,x,k);break}
  case 'spend':{const k=Math.min(n,p.armor);p.armor-=k;damage(r,e,k,true);break}
  case 'plate':guard(r,b.types.御*n);break;
  case 'shell':hit(r,e,p.thorns*n);break;
  case 'mirror':if(e?.hp){for(const k of ['weak','open','poison']){applyEnemy(r,e,k,p[k]);p[k]=0}}break;
  case 'cleanse':for(let i=0;i<n;i++){const j=b.hand.findIndex(c=>flag(c,'bad'));if(j===-1)break;burn(r,b.hand.splice(j,1)[0])}break;
  case 'bewitch':case 'cinder':junk(r,key==='cinder'?194:193,n);break;
  case 'sap':debuff(r,'poison',n);break;
  case 'spray':if(e?.poison)for(const x of alive(r))if(x!==e)applyEnemy(r,x,'poison',Math.min(n,e.poison));break;
  case 'serum':case 'spike':if(e?.hp){const k=Math.min(n,e.poison);e.poison-=k;if(key==='spike')damage(r,e,k*2);else heal(r,k)}break;
  case 'decay':if(e)e.decay=(e.decay||0)+n;break;
  case 'graft':if(e)guard(r,Math.min(8,Math.floor(e.poison/2)*n));break;
  case 'treat':hit(r,e,p.regen*n);break;
  case 'weaken':if(e)hit(r,e,e.weak*n);break;
  case 'thorn':if(e)e.thorns+=n;break;
  case 'shed':b.shed=true;break;
  case 'tuck':b.draw.push(...b.hand.splice(0,n).reverse());break;
  case 'bank':case 'light':case 'polish':{
   let j=0;
   for(const v of b.hand){
    if(!S.collectable(v)&&key!=='bank'||key==='polish'&&v.up)continue;
    if(key==='bank')v.held=true;
    if(key==='light')v.light=Math.min(3,(v.light||0)+1);
    if(key==='polish')v.up=true;
    if(++j>=n)break
   }
   break
  }
  case 'finddef':case 'findspell':fish(r,b.draw,v=>cards[v.id].type===(key==='finddef'?'御':'术'));break;
  case 'back':fish(r,b.dis,()=>true,false,n);break;
  case 'fish':fish(r,b.dis,v=>cards[v.id].type==='锋',true,n);break;
  case 'exile':case 'sink':case 'bury':{
   const pile=key==='exile'?b.dis:b.draw;
   for(const c of pile.splice(-n).reverse())if(key==='bury')b.dis.push(c);else burn(r,c);
   break
  }
  case 'revive':fish(r,b.ashes,()=>true,true,n);break;
  case 'cycle':if(b.dis.length){b.draw=shuffle(r,b.draw.concat(b.dis));b.dis=[];onShuffle(r)}break;
  case 'replace':scatter(r,n,true);break;
  case 'hand':hit(r,e,b.hand.length*n);break;
  case 'haul':hit(r,e,Math.floor(b.dis.length/3)*n);break;
  case 'outcast':wave(r,b.hand.filter(v=>flag(v,'bad')).length*n);break;
  case 'burned':b.qi+=Math.min(2,b.burns*n);break;
  case 'fates':if(b.pending.length&&b.hand.length<10)fillHand(r,b.pending.pop().c);break;
  case 'hurry':for(const z of b.pending)z.turn=Math.max(b.turn+1,z.turn-1);break;
  case 'post':{
   const j=b.hand.findIndex(v=>!flag(v,'bad'));
   if(j>=0&&b.pending.length<2&&!b.pending.some(x=>x.turn===b.turn+1)){
    b.pending.push({turn:b.turn+1,c:b.hand.splice(j,1)[0],target:b.target});r.stat.future++
   }else{draw(r,1);note(r,'潮位已占或无可寄手牌，改为抽 1 张。')}
   break
  }
  case 'together':b.link=clip(b.link+n,6);break;
  case 'meter':b.qi+=b.combo.length*n;b.combo=[];break;
  case 'sealblade':case 'sealward':case 'sealspell':imprint(r,{sealblade:'锋',sealward:'御',sealspell:'术'}[key]);break;
  case 'reset':b.combo.pop();break;
  case 'dial':r.compass=Math.min(6,r.compass+n);break;
  case 'coin':{const k=Math.min(n,r.gold);r.gold-=k;damage(r,e,k);break}
  case 'echohit':hit(r,e,b.spent*n);break;
  case 'surplus':{const k=b.qi;b.qi=0;for(const x of alive(r))hit(r,x,k*n);break}
  case 'oil':{const k=Math.min(8-p.forge,n);p.oil+=k;p.forge+=k;break}
  case 'rebuild':{const k=stripGear(p,n);guard(r,k*4);break}
  case 'motor':guard(r,Math.min(10,p.forge*n));break;
  case 'aim':b.aim=e?.i??null;break;
  case 'scrap':case 'spark':if(p.forge){stripGear(p,1);if(key==='scrap')draw(r,n);else b.qi+=n}break;
  case 'arc':if(e?.mark)for(const x of alive(r))if(x!==e)applyEnemy(r,x,'mark',Math.min(n,e.mark));break;
  case 'catch':if(e)guard(r,Math.min(10,e.mark*n));break;
  case 'orbit':draw(r,Math.min(3,alive(r).filter(x=>x.mark>0).length*n));break;
  case 'mapstar':if(e?.hp)for(const x of alive(r))if(x!==e){const k=Math.min(x.mark,8-e.mark);x.mark-=k;adjust(e,'mark',k)}break;
  case 'meteor':for(const x of alive(r)){const k=x.mark;x.mark=0;damage(r,x,k*n)}break;
  case 'trail':b.trail=true;break;
  case 'flip':case 'flood':case 'drain':flip(r,key==='flip'?!b.high:key==='flood');break;
  case 'surflock':b.fixed=true;break;
  case 'foam':hit(r,e,Math.min(12,b.tides*n));break;
  case 'springs':guard(r,Math.min(10,b.tides*n));break;
  case 'debt':{const k=Math.min(7-p.chip,n);p.debt+=k;p.chip+=k;break}
  case 'payoff':p.debt=Math.max(0,p.debt-n);break;
  case 'cash':damage(r,e,pay(r,n)*3);break;
  case 'fund':guard(r,pay(r,n)*3);break;
  case 'invest':if(pay(r,1))p.interest+=n;break;
  case 'bid':if(pay(r,1))draw(r,n);break;
  case 'buy':if(pay(r,1))b.qi+=n;break;
  case 'trade':if(pay(r,1))heal(r,n);break;
  case 'profit':hit(r,e,p.chip*n);break;
  case 'labor':damage(r,e,Math.min(12,b.expenses*n));break;
  case 'soldier':if(p.soldier<5){adjust(p,key,n);fire(r,'soldier')}break;
  case 'stance':case 'vanguard':case 'guardline':formation(r,key==='stance'?!b.front:key==='vanguard');break;
  case 'muster':damage(r,e,p.soldier*n);break;
  case 'cover':guard(r,p.soldier*n);break;
  case 'send':{const k=Math.min(n,p.soldier);p.soldier-=k;damage(r,e,k*4,true);break}
  case 'retire':if(p.soldier){p.soldier--;draw(r,n)}break;
  case 'awaken':case 'sleep':{
   const k=Math.min(n,p.butterfly);p.butterfly-=k;
   if(key==='sleep')guard(r,k*3);
   else if(k){if(r.hero===11&&b.awoke===0)guard(r,4);b.awoke+=k;if(r.hero===11)thread(r,k);damage(r,e,k*3,true);fire(r,'wake',e)}
   break
  }
  case 'dust':if(p.butterfly)venom(r,e,p.butterfly*n);break;
  case 'dream':if(p.butterfly&&b.ashes.length&&b.hand.length<10){p.butterfly--;op(r,'revive',n,e)}break;
  case 'phantom':damage(r,e,p.butterfly*n);break;
  case 'veil':if(p.butterfly){p.butterfly--;adjust(p,'ward',n)}break;
  case 'phantomdraw':if(p.butterfly){p.butterfly--;draw(r,n)}break;
  case 'dice':case 'diceguard':case 'dicegift':{
   const result=S.roll(r,2,n);
   if(key==='dice')hit(r,e,result);
   if(key==='diceguard')guard(r,result,true);
   if(key==='dicegift')b.gift+=result;
   note(r,'掷贝 · 2 至 '+n+' → '+result);fx(r,'word',-1,'掷出 '+result);break
  }
  case 'hit':hit(r,e,n);break;
  case 'twice':case 'triple':case 'five':for(let j=0;j<({twice:2,triple:3,five:5})[key];j++)hit(r,e,n);break;
  case 'all':case 'pair':for(let j=0;j<(key==='all'?1:2);j++)for(const a of alive(r))hit(r,a,n);break;
  case 'pierce':hit(r,e,n,true);break;
  case 'leech':leech(r,e,n);break;
  case 'armor':guard(r,n,true);break;
  case 'draw':draw(r,n);break;
  case 'qi':b.qi+=n;break;
  case 'hurt':lose(r,n);break;
  case 'heal':heal(r,n);break;
  case 'strength':adjust(p,'str',n);break;
  case 'dex':case 'regen':case 'thorns':case 'forge':case 'charge':case 'reserve':case 'echo':case 'barrier':case 'flow':case 'storm':case 'blood':case 'discount':case 'parry':case 'focus':adjust(p,key,n);break;
  case 'weak':case 'open':case 'mark':applyEnemy(r,e,key,n);break;
  case 'slow':for(const a of alive(r))applyEnemy(r,a,'weak',n);break;
  case 'expose':for(const a of alive(r))applyEnemy(r,a,'open',n);break;
  case 'sky':for(const a of alive(r))applyEnemy(r,a,'mark',n);break;
  case 'poison':venom(r,e,n);break;
  case 'venom':for(const a of alive(r))venom(r,a,n);break;
  case 'repair':p.poison=p.weak=p.open=p.air=p.strain=p.ice=0;break;
  case 'keep':p.keep=true;break;
  case 'bash':hit(r,e,Math.min(18,Math.floor(p.armor*n/100)));break;
  case 'spent':hit(r,e,b.played*n);break;
  case 'rush':for(let j=1;j<Math.min(b.types.锋,4);j++)hit(r,e,n);break;
  case 'low':if(r.hp*2<=r.max)hit(r,e,n);break;
  case 'shred':if(e)e.armor=0;break;
  case 'rage':hit(r,e,Math.min(12,b.scars*n));break;
  case 'fury':hit(r,e,Math.min(12,Math.floor((r.max-r.hp)/5)*n));break;
  case 'siphon':if(e?.poison)leech(r,e,n);break;
  case 'sprout':if(e)hit(r,e,Math.min(10,e.poison*n));break;
  case 'double':if(e)e.poison=Math.min(24,e.poison+Math.min(8,e.poison));break;
  case 'burst':if(e)for(let i=0;i<n;i++)damage(r,e,e.poison,true);break;
  case 'drone':drone(r,n);break;
  case 'salvage':wave(r,p.forge*n);p.forge=p.oil=0;break;
  case 'stars':if(e)hit(r,e,e.mark*n);break;
  case 'detonate':if(e){const a=e.mark;e.mark=0;hit(r,e,a*n,true)}break;
  case 'recall':for(let j=0;j<n&&b.dis.length&&b.hand.length<10;j++)fillHand(r,b.dis.pop());break;
  case 'seek':{
   const k=b.draw.findLastIndex(v=>cards[v.id].type==='锋');
   if(k>=0)fillHand(r,b.draw.splice(k,1)[0]);break
  }
  case 'toss':scatter(r,n);break;
  case 'purge':for(const c of b.hand.splice(0,n))burn(r,c);break;
  case 'ash':hit(r,e,Math.min(12,b.ashes.length*n));break;
  case 'after':guard(r,Math.min(10,b.ashes.length*n),true);break;
  case 'blade':for(let j=0;j<n;j++)fillHand(r,{id:192});break;
  case 'drawhit':hit(r,e,Math.min(10,b.extra*n));break;
  case 'empty':if(b.hand.length<=2)b.qi+=n;break;
  case 'stun':if(e)e.skip=1;break;
  case 'gift':b.gift+=n;break;
  case 'clamp':p.clamp=Math.min(p.clamp,n);break;
  case 'fire':damage(r,e,n);break;
  case 'blast':wave(r,n);break;
  case 'exhaust':case 'retain':case 'first':break;
  default:throw Error('未知牌效 '+key)
 }
}
function castGlyph(r,g,e){
 switch(g){
  case 1:guard(r,3);break;
  case 2:draw(r,1);break;
  case 3:venom(r,e,2);break;
  case 5:op(r,'sky',1);break;
  case 7:adjust(r.b.p,'forge',1);break
 }
}
function chant(r){
 const b=r.b,p=b.p,key=S.chant(b.combo),e=target(r);
 b.last=key;b.combo=[];r.stat.chants++;
 track(r.seen.chants,key);b.signals++;
 switch(key){
  case '锋锋锋':wave(r,5);break;
  case '御御御':guard(r,7);p.keep=true;break;
  case '术术术':b.qi+=1;draw(r,1);break;
  case '锋锋御':wave(r,3);guard(r,3);break;
  case '锋锋术':damage(r,e,5);applyEnemy(r,e,'mark',1);break;
  case '锋御御':guard(r,5);p.parry+=2;break;
  case '御御术':guard(r,3);p.charge++;break;
  case '锋术术':op(r,'venom',2);break;
  case '御术术':guard(r,3);draw(r,1);break;
  case '锋御术':wave(r,3);guard(r,3);b.link=Math.min(6,b.link+1);break
 }
 if(r.sea===21)guard(r,2);
 if(r.sea===11||owns(r,27))wave(r,4*(r.sea===11)+3*owns(r,27));
 if(owns(r,28))guard(r,4);
 fire(r,'chant',e);fx(r,'chant',-1,chants[key][0]);note(r,'船令「'+chants[key][0]+'」'+chants[key][1])
}
const cardType=c=>cards[c.id].type;
function ghost(r){
 const b=r.b;
 if(r.memoryMode!==2||!r.memory?.length||b.turn>3)return null;
 const c=r.memory[b.turn-1];
 return {type:cardType(c),name:label(c),n:4+cost(c)*2,broken:b.broken}
}
// 拆招谱独立于三张一结的船令，保留所有可继续匹配的尾段，寄潮自动牌为通配符。
const techniques=[
 ['卸潮掌','目标力量 −2，获得 5 甲。',['disarm',2],['armor',5]],
 ['渡厄灯','转移自身虚弱、破绽和毒给目标，获得 1 净障。',['mirror',1],['ward',1]],
 ['截浪诀','目标破绽 2，追击 5。',['open',2],['hit',5]],
 ['玄甲阵','获得 7 甲，下轮预盾 5。',['armor',7],['shield',5]],
 ['啖月','吸血攻击 6，获得 1 回春。',['leech',6],['regen',1]],
 ['折星弩','全敌星痕 +2，全体攻击 4。',['sky',2],['all',4]],
 ['赤玉蛊','目标中毒 5，虚弱 1。',['poison',5],['weak',1]],
 ['穿云步','抵挡下一次攻击伤害，抽 1。',['vanish',1],['draw',1]],
 ['引雷钉','破坏目标至多 10 甲并造成等量穿甲伤害，再埋伏 6 点穿甲。',['break',10],['pike',6]],
 ['流霞引','复刻下一张锋，蓄锋 3。',['echo',1],['focus',3]],
 ['百川归','回 1 气，抽 2。',['qi',1],['draw',2]],
 ['无声刃','封住目标当轮附效，每段攻击削减 3。',['seal',1],['cut',3]]
];
const cipher=['锋御锋','御锋御','术锋御','御御锋','锋锋术','御术锋','术御御','锋御术','御锋锋','术锋锋','锋术御','御术御'];
function syllabus(id){
 const m=foes[id],a=m.moves;
 const type=a.find(x=>x.effect&&['逆','破','隐','毒','蚀','饮','噤','群甲','群疗','援','刺','迷','耀','焦','烧','断','摧','惧','断刃','蝶','篡'].includes(x.effect))?.effect;
 const technique=({逆:10,破:8,隐:7,毒:6,蚀:1,饮:4,噤:11,群甲:3,群疗:4,援:5,刺:3,迷:10,耀:5,焦:9,烧:9,断:0,摧:0,惧:2,断刃:11,蝶:1,篡:7})[type]??(id%12);
 const order=cipher[(id*7+Math.floor(id/12)+technique)%cipher.length];
 return {id,technique,order:m.rank==='首领'?order:order.slice(0,2)}
}
function pattern(order,s){
 for(let i=Math.min(s.length,order.length);i>0;i--){
  let match=true;
  for(let j=0;j<i;j++){const t=s[s.length-i+j];if(t!=='潮'&&order[j]!==t){match=false;break}}
  if(match)return i
 }
 return 0
}
function recordStep(r,t,delayed){
 const b=r.b;
 if(b.mirror&&b.mirror.need===t&&!b.answered){
  b.answered=true;fx(r,'word',-1,'照破');note(r,'照破「'+b.mirror.name+'」 · 镜咒消散，获得 4 甲');guard(r,4)
 }
 if(!b.order||b.decided||b.ready)return;
 b.notes=(b.notes+(delayed?'潮':t)).slice(-b.order.length);
 if(pattern(b.order,b.notes)===b.order.length){
  b.ready=true;fx(r,'word',-1,'拆招成功');note(r,'已拆招 · 花一枚罗盘打断，或偷师一式。胜利时若没有存招则自动偷师。')
 }
}
function steal(r,mode){
 const b=r.b,e=b.enemies[0],name=foes[e.id].name;
 if(mode===2){
  if(!r.lesson||b.usedLesson)return false;
  const m=techniques[r.lesson.technique],aim=target(r);
  b.usedLesson=true;r.lesson=null;r.stat.imitated=(r.stat.imitated||0)+1;
  note(r,'施展「'+m[0]+'」');fx(r,'word',-1,m[0]);
  for(const [key,n] of m.slice(2))op(r,key,n,aim);
  return true
 }
 if(!b.ready||b.decided||![0,1].includes(mode))return false;
 if(mode===0){
  if(!r.compass||!e.hp||e.skip||e.summoned)return false;
  r.compass--;e.skip=1;note(r,'截招 · '+name+'本轮行动中止');fx(r,'word',0,'截招')
 }else{
  const {id,technique}=syllabus(e.id);
  r.lesson={id,technique};track(r.seen.lessons??=[],technique);
  note(r,'偷师 · '+name+'的「'+techniques[technique][0]+'」已存入招匣');fx(r,'word',-1,'偷师')
 }
 b.decided=true;r.stat.decoded=(r.stat.decoded||0)+1;
 return true
}
function mirrored(r){
 const b=r.b;if((!r.berth&&!r.practice)||!r.reflected?.length)return;
 const m=r.reflected,i=(b.turn-1)%3,c=m[b.enemies[0].phase?2-i:i];
 const type=cardType(c),need=({锋:'御',御:'术',术:'锋'})[type];
 const n={锋:4+Math.min(4,cost(c)),御:10+2*Math.min(4,cost(c)),术:2}[type];
 b.mirror={name:label(c),type,need,n,text:type==='锋'?'额外受击 '+n:type==='御'?'镜主得 '+n+' 甲':'中毒 2'};
 b.answered=false
}
function mirrorCast(r,queue){
 const b=r.b,a=b.mirror,e=b.enemies[0];
 if(!a||b.answered||!e.hp||!r.hp||e.skip)return;
 if(a.type==='锋')receive(r,a.n);
 if(a.type==='御')e.armor+=a.n;
 if(a.type==='术')queue.push(['poison',a.n]);
 note(r,'镜咒 · '+a.name+' · '+a.text)
}

function cast(r,c,delayed=false,paid=0){
 const b=r.b,p=b.p,t=cardType(c),e=target(r);
 const armored=p.armor>0;
 b.hits={};b.delayed=delayed;b.playing=t;
 delete c.light;delete c.held;
 c.visits=(c.castAt===b.turn?c.visits||0:0)+1;c.castAt=b.turn;
 const blade=t==='锋',def=t==='御',flair=t==='术',v=++b.types[t];
 if(b.press?.turn===b.turn&&b.press.route[b.press.done]===t)b.press={...b.press,done:b.press.done+1};
 recordStep(r,t,delayed);
 if(r.fleet&&!delayed)S.fleet.resonate(r,t,op);
 if(blade)b.blades=(b.blades||0)+1;
 b.played++;if(typeof WssRoom!=='undefined')WssRoom.hit('sea');if(c.link&&!delayed)b.fusions=(b.fusions||0)+1;r.stat.plays++;
 if(!r.gale)b.link=Math.min(6,b.link+1);
 else{
  // 实付气力才计入自然默契。每类只记一次，牌面、船令和反读独立结算。
  const bit={锋:1,御:2,术:4}[t];
  if(bit&&paid>0&&!delayed&&!b.help&&!(b.paired&bit)&&b.pairedCount<2){
   b.paired|=bit;b.pairedCount++;b.link=Math.min(6,b.link+1)
  }
  if(!delayed){
   b.sequence+=t;
   if(paid>=2)b.heavyCast=true
  }
 }
 b.last3.push({...c});if(b.last3.length>3)b.last3.shift();
 if(!c.memory&&b.last3.length===3&&!b.last3.some(x=>x.memory||x.reserveForm)){
  const list=b.last3.map(x=>{const {castAt,visits,held,light,...card}=x;return card});
  const score=list.reduce((s,x)=>s+cost(x)+(x.up?1:0)+(x.link?2:0),0);
  const signature=list.map(label).join('/');
  if(!r.memories.some(m=>m.signature===signature)){
   r.memories.push({score,signature,list});
   if(r.memories.length>10){const old=r.memories.slice(0,9).sort((x,y)=>x.score-y.score)[0];r.memories.splice(r.memories.indexOf(old),1)}
  }
 }
 const shade=ghost(r);
 if(shade&&!shade.broken&&shade.type===t){
  b.broken=true;b.parried++;guard(r,3);fx(r,'word',-1,'破影');r.stat.parried++;
  if(b.parried===3){b.gift+=18;p.str++;note(r,'三次破影 · 本战力量 +1，战利品 +18 钱')}
 }
 const heavy=blade&&cost(c)>=2&&!b.heavy;
 if(heavy)b.heavy=true;
 const extra=(blade?p.focus:0)+2*(blade&&v===1)*owns(r,13)+4*heavy*owns(r,59);
 if(blade)p.focus=0;
 if(blade&&v===1&&owns(r,25)&&e)applyEnemy(r,e,'mark',2);
 if(def&&v===1)guard(r,4*owns(r,14)+3*(r.sea===1));
 if(flair&&v===1&&r.sea===6)op(r,'sky',2);
 if(flair&&v===1&&owns(r,15)||blade&&v===2&&owns(r,48))draw(r,1);
 if(def&&v===2&&owns(r,49)||flair&&v===2&&owns(r,50))b.qi++;
 if(cost(c)===0)b.freeCount=(b.freeCount||0)+1;
 if(cost(c)===0&&!b.free){b.free=true;if(owns(r,54))guard(r,3)}
 const repeats=blade?1+(p.echo>0)+(!b.fired?owns(r,30)+(r.sea===8):0):1;
 if(blade){if(p.echo)p.echo--;b.fired=true}
 for(let rep=0;rep<repeats&&r.hp>0;rep++){
  for(const part of S.parts(c)){
   const aim=target(r);
   b.boost=extra+(part.g===0?2:0)+(part.id===192?2*owns(r,22):0);
   if(!rep)castGlyph(r,part.g,aim);
   for(const o of cards[part.id].ops){if(r.hp<=0)break;applyOp(r,part,o,aim)}
  }
 }
 b.boost=0;
 if(!c.reserveForm){if(c.memory||flag(c,'exhaust'))burn(r,c);else b.dis.push(c)}
 if(r.hero>=12&&r.hero<16&&!delayed&&r.hp>0&&['锋','御','术'].includes(t)){
  if(b.songTurn!==b.turn){b.songTurn=b.turn;b.songChain='';b.sung=false}
  if(!b.sung){
   const last=b.songChain.slice(-1);b.songChain+=t;
   let sing=false;
   if(r.hero===12&&last==='御'&&blade&&e?.hp>0){
    damage(r,e,3,true);op(r,'cut',1,e);sing=true
   }else if(r.hero===13&&last==='锋'&&blade){
    wave(r,2);guard(r,2);sing=true
   }else if(r.hero===14&&['锋','御','术'].every(v=>b.songChain.includes(v))){
    guard(r,4);adjust(p,'charge',1);sing=true
   }else if(r.hero===15&&last==='术'&&(def||blade&&e?.hp>0)){
    if(def){draw(r,1);guard(r,2)}else venom(r,e,3);
    sing=true
   }
   if(sing){
    b.sung=true;thread(r);fx(r,'word',-1,S.heroes[r.hero].skill);
    note(r,S.heroes[r.hero].skill+' · '+(r.hero===12?'穿甲 3，每段减伤 1':r.hero===13?'全敌各 2，得 2 甲':r.hero===14?'得 4 甲，下轮多 1 气':def?'抽 1 张，得 2 甲':'施毒 3'))
   }
  }
 }
 // 每轮以实际支付、出牌前护甲与原锁定目标判定。延迟兑现不重复计数。
 if(r.hero>=16&&!delayed&&r.hp>0&&['锋','御','术'].includes(t)){
  let triggered=false,word='';
  if(r.hero===16){
   if(b.beatTurn===b.turn&&b.beatCost===paid&&paid>0&&b.beatDone!==b.turn){
    b.beatDone=b.turn;guard(r,3);op(r,'cut',1,e);triggered=true;word='得 3 甲'+(e?.hp?'，目标每段减伤 1':'')
   }
   b.beatCost=paid;b.beatTurn=b.turn
  }else if(r.hero===17){
   if(flair&&b.threadRound!==b.turn){b.threadRound=b.turn;b.threadMark=e?.i;b.pulled=false}
   if(def&&b.threadRound===b.turn&&!b.pulled){
    const tied=b.enemies[b.threadMark];
    if(tied?.hp>0){b.pulled=true;damage(r,tied,4,true);word='牵动'+foes[tied.id].name+'，穿甲 4';triggered=true}
   }
  }else if(r.hero===18&&blade&&paid>=2&&b.spearTurn!==b.turn){
   b.spearTurn=b.turn;
   if(armored){wave(r,3);word='横扫全敌各 3 点'}else{guard(r,5);word='得 5 甲'}
   triggered=true
  }else if(r.hero===19){
   if(def)b.powder=Math.min(2,(b.powder||0)+1);
   if(blade&&b.powder&&e?.hp>0){
    const n=b.powder;b.powder=0;let hitCount=0;
    while(hitCount<n&&e.hp>0){damage(r,e,2,true);hitCount++}
    triggered=true;word='发射 '+hitCount+' 发，每发穿甲 2'
   }
  }else if(r.hero===20&&paid&&blade&&e){
   if(b.hookTurn!==b.turn){
    b.hookTurn=b.turn;b.hook=e.i;b.reeled=false
   }else if(!b.reeled){
    const first=b.enemies[b.hook];
    b.reeled=true;triggered=true;
    if(first===e){damage(r,e,4,true);word='收钩，穿甲 4 点'}
    else{for(const other of [first,e])op(r,'cut',2,other);word='交锁，钩住的存活目标本轮每击少打 2'}
   }
  }else if(r.hero===21&&paid){
   if(b.mirrorOpen!==b.turn){
    b.oldGlass=b.mirrorOpen===b.turn-1?b.glass:'';
    b.glass=t;b.mirrorOpen=b.turn;b.reflected=false
   }
   if(!b.reflected&&b.oldGlass===t){
    b.reflected=true;triggered=true;
    if(def){guard(r,4);word='御影，得 4 甲'}
    else if(blade){damage(r,e,4,true);word='锋影，穿甲 4 点'}
    else{adjust(p,'ward',1);draw(r,1);word='术影，抽 1 张并得 1 净障'}
   }
  }else if(r.hero===22&&paid){
   if(def&&b.submerged!==b.turn){
    b.submerged=b.turn;b.wake=Math.min(3,(b.wake||0)+1)
   }
   if(paid>=2&&b.wake){
    const n=2*b.wake;b.wake=0;wave(r,n);
    word='浮鲸，全敌各受 '+n+' 点攻击';triggered=true
   }
  }else if(r.hero===23&&paid&&b.rainTurn!==b.turn&&(b.folded?blade:def)){
   b.rainTurn=b.turn;b.folded=!b.folded;triggered=true;
   if(def){op(r,'cut',2,e);word='收伞，目标本轮每击少打 2'}
   else{damage(r,e,3,true);draw(r,1);word='开伞，穿甲 3 点并抽 1 张'}
  }
  if(triggered){
   thread(r);fx(r,'word',-1,S.heroes[r.hero].skill);
   note(r,S.heroes[r.hero].skill+' · '+word)
  }
 }
 if(r.hero===0&&blade&&v===3){thread(r);damage(r,target(r),2);if(b.played===3)draw(r,1)}
 if(b.played===1&&hazard(r,6))lose(r,1);
 if(b.played===3&&owns(r,18))wave(r,5);
 note(r,(delayed?'寄潮兑现 · ':'')+label(c)+(repeats>1?' · 结算 '+repeats+' 次':''));
 fire(r,blade?'attack':def?'defend':'magic',e);
 if(cost(c)===0)fire(r,'free',e);
 if(cost(c)>=2)fire(r,'heavy',e);
 if(delayed){
  if(b.sky===8&&!b.tideBonus){b.tideBonus=true;draw(r,2)}
  fire(r,'delay',e)
 }
 imprint(r,t);if(r.storm===1)S.omens.react(r,t,omenOps);b.delayed=false;b.playing='';
 if(b.hexes?.slow&&b.played===3){note(r,'迟钝 · 第三张牌，失去 3 生命。');lose(r,3)}
 setTarget(r,b.target)
}
const moves={弱:'虚弱',毒:'中毒',惧:'破绽',锚:'朽锚',烧:'烧痕',强:'力量',群强:'全体力量',群疗:'全体治疗',净疗:'净化回血',群甲:'全体加甲',刺:'反刺',阻:'封气',迷:'失抽',破:'削甲',掠:'劫财',溺:'瘴气',援:'呼援',篡:'洗乱',蚀:'噬毒',隐:'净障',饮:'吸血',逆:'逆潮',摧:'拆机',蝶:'噬蝶',散:'乱阵',断:'封援',噤:'抹印',冰:'封锋',断刃:'折锋',焦:'焚本',耀:'星落'};
function moveExplain(a,e){
 if(a.sealed)return '附效已封住。';
 const n=a.n;
 return ({弱:'下轮起攻击降低25%，持续 '+n+' 轮。',毒:'施加 '+n+' 层毒，每轮末穿甲并减 1 层。',惧:'受到攻击增加35%，持续 '+n+' 轮。',锚:'向弃堆塞入 '+n+' 张不能打出的朽锚。',烧:'加入 '+n+' 张烧痕，留在手中每张损血 2。',强:'本战每段攻击提高 '+n+'。',群强:'所有敌人每段攻击提高 '+n+'。',群疗:'每个存活敌人回复 '+n+' 生命。',净疗:'解除虚弱、破绽和中毒并回复 '+n+' 生命。',群甲:'每个敌人获得 '+n+' 护甲。',刺:'本战反刺增加 '+n+'，每次被攻击反伤。',阻:'下轮起手少 '+n+' 气。',迷:'下轮少抽 '+n+' 张牌。',破:'本次攻击前先移除 '+n+' 护甲。',掠:'抢走至多 '+n+' 钱，击破可追回。',溺:'弃堆加入 '+n+' 张瘴气，留手时损血。',援:'召来一名本海域随从，最多同时 3 敌。',篡:'打乱抽牌堆并向其中塞入 '+n+' 张朽锚。',蚀:'把自身至多 '+n+' 层毒转给你。',隐:'获得 '+n+' 层净障，抵消负面。',饮:'回复不超过 '+n+' 点本次造成的生命损失。',逆:'强制换潮，额外获得 '+n+' 甲。',摧:'损坏最多 '+n+' 个机巧。',蝶:'吃掉最多 '+n+' 只梦蝶，每只回复 3 生命。',散:'撤掉 '+n+' 名军卒并使你进入守阵。',断:'扣减 '+n+' 点默契。',噤:'移除最近的 '+n+' 枚船印。',冰:'你的下一张锋牌加费 '+n+'。',断刃:'清空蓄锋，施加 '+n+' 回合虚弱。',焦:'本战焚掉你抽堆顶 '+n+' 张牌。',耀:'自身每层星痕变为 '+n+' 护甲，然后清除星痕。'})[a.effect]||''
}
// 敌人只用潮鉴已公开的预判布置一次压制。锁定施策者与招式，拨针后不会转嫁给同伴。
const breaks=[['扼锋','御锋'],['裂盾','锋术'],['乱流','锋御'],['围猎','术锋']];
function pressOrder(r){
 const b=r.b,n=S.level(r).press;
 if(!n)return;
 delete b.press;
 if(b.turn<3||b.turn%2!==1||b.mirror||b.ambush)return;
 const team=S.admiral.order(r);
 if(!r.gale&&(r.diff<3&&b.kind!=='boss'||r.diff<5&&!b.hard||r.diff<7&&!b.hard&&team.length<2))return;
 const source=team.find(e=>!e.summoned&&!e.skip&&!magic.warn(r,e)&&foes[e.id].moves[e.step%foes[e.id].moves.length].attack);
 if(!source)return;
 const kind=b.brief?.dominant??0;
 b.press={turn:b.turn,i:source.i,step:source.step,kind,n,route:breaks[kind][1],done:0};
 S.admiral.lock(r);
 const v=pressure(r);
 note(r,foes[source.id].name+' · '+v.name+'，每击基础伤害增加 '+n+'，'+v.rule+'可化解。')
}
function pressure(r){
 const b=r.b,z=b?.press;
 if(!z||z.turn!==b.turn)return null;
 const source=b.enemies[z.i],name=breaks[z.kind][0],short=z.done?'再出'+z.route[1]:z.route[0]+'→'+z.route[1];
 const rule=z.done?'再出一张'+z.route[1]+'牌':'先出'+z.route[0]+'，再出'+z.route[1]+'，中间可穿插其他牌';
 const broken=!!(!source?.hp||source.step!==z.step||source.skip||source.seal||source.summoned||z.done===2);
 return {...z,source,name,short,rule,broken}
}
// 只拿上轮已经发生的伤害与出牌类型选护阵者、追击者。锁定之后不读手牌。
function lineUp(r){
 if(r.storm!==1)return;
 const b=r.b,team=alive(r);b.lineGuard=null;b.pounce=null;
 if(team.length>=2){
  const lead=b.turn===1?team.reduce((a,c)=>a.hp>=c.hp?a:c):team.find(e=>e.i===b.read?.marked);
  if(lead){
   const n=r.gale?7+Math.floor(r.diff/4):4+Math.floor(r.diff/3);
   lead.armor+=n;b.lineGuard={i:lead.i,n};
   note(r,foes[lead.id].name+' · 护阵，获得 '+n+' 甲。')
  }
 }
 for(const e of team)e.startLife=e.hp
}
function pursue(r){
 const b=r.b;if(!b.read?.reckless||b.press||b.ambush||b.mirror)return;
 const priority=e=>foes[e.id].moves[e.step%foes[e.id].moves.length].hits*2+Number(e.i!==b.lineGuard?.i)*10;
 const list=alive(r).filter(e=>!e.skip&&!e.summoned&&!magic.warn(r,e)&&foes[e.id].moves[e.step%foes[e.id].moves.length].attack).sort((a,c)=>priority(c)-priority(a));
 if(!list.length)return;
 const a=list[0],n=r.gale?3+Math.floor(r.diff/5):2+Number(r.diff>=6);
 b.pounce={i:a.i,turn:b.turn,step:a.step,n};
 S.admiral.lock(r);
 note(r,foes[a.id].name+'乘隙追击，每击多 '+n+'，出一张御牌可破。')
}
function pursuitHit(r){
 const b=r.b,z=b?.pounce;if(!z||z.turn!==b.turn)return null;
 const e=b.enemies[z.i];
 return {...z,broken:!!(b.types.御||!e?.hp||e.step!==z.step||e.seal||e.skip||e.summoned)}
}
function intent(r,e,offset=0){
 const b=r.b,p=b.p,m=foes[e.id].moves;
 const step=e.step+offset,z=!offset&&r.surge?magic.current(r,e):null;
 const a=z?.pure?{attack:0,guard:0,hits:0,n:0,effect:""}:m[step%m.length];
 const spread=a.attack&&a.attack>=5?S.roll(S.branch(e.roll||0,step,55),-1,1):0;
 const sealed=!!(e.seal&&a.effect&&!offset);
 const scaled=Math.round(a.attack*e.atk),edge=e.edge||0,raw=Math.max(1,scaled+edge+spread);
 const add=e.str+(offset?0:(e.bait||0)+(e.spark||0)-(e.cut||0)-(e.chill||0));
 const press=!offset&&b.press?.i===e.i?pressure(r):null;
 const bonus=press&&!press.broken?press.n:0;
 const chase=!offset&&b.pounce?.i===e.i?pursuitHit(r):null;
 const extra=chase&&!chase.broken?chase.n:0;
 const opening=!offset&&r.surge?magic.ambush(r,e):0;
 const base=Math.max(0,raw+add+bonus+extra+opening);
 const weak=e.weak>0?.75:1,vuln=p.open>0?1.35:1;
 const n=a.attack?Math.min(p.clamp,Math.floor(base*weak*vuln)):0;
 const skip=!!((e.skip>0||e.summoned)&&!offset);
 const sides=[a.guard?'护甲 +'+a.guard:'',a.effect?(moves[a.effect]||a.effect)+' '+a.n+(sealed?'（封）':''):''].filter(Boolean);
 if(z&&!z.shifted)sides.push(z.off?"咒已断":(z.pure?"吟唱":"附术")+z.art.name+" · "+z.art.key+"可截");
 const text=[a.attack?S.hitWords(n,a.hits):'',...sides].filter(Boolean).join(' · ');
 const short=[a.attack?(a.hits>1?a.hits+'击共'+n*a.hits+'点':'攻击 '+n):'',...sides].filter(Boolean).join(' · ');
 const terms=['基础 '+scaled,opening?'迎头阵 +'+opening:'',edge?'个体 '+(edge>0?'+':'')+edge:'',a.attack>=5?'波动 '+(spread>0?'+':'')+spread:'',e.str?'力量 '+(e.str>0?'+':'')+e.str:'',add!==e.str?'其他修正 '+(add>e.str?'+':'')+(add-e.str):'',extra?'追击 +'+extra:'',bonus?press.name+' +'+bonus:'',weak<1?'虚弱减伤 25%':'',vuln>1?'破绽增伤 35%':'',p.clamp<99?'单击上限 '+p.clamp:''].filter(Boolean);
 const halt=e.summoned?'刚入场':'行动中止';
 return {...a,raw,spread,scaled,sealed,dmg:skip?0:n,skip,text:skip?halt:text+(opening?' · 迎头阵每击加 '+opening+'，出两类牌可破':''),short:skip?halt:short,formula:a.attack?terms.join(' · ')+' → 每击 '+n+' 点':''}
}
function summon(r,e){
 if(alive(r).length>=3||r.b.enemies.length>=7)return;
 const list=S.regional(foes[e.id].area,'寻常',r);
 const a=enemy(r,list[int(r,list.length)],.53,.64,true);
 fx(r,'word',a.i,'入阵')
}
function foeAct(r,e,a,queue,hitLog){
 if(e.hp<=0||r.hp<=0)return;
 const b=r.b,p=b.p;
 if(e.summoned){e.summoned=false;return}
 S.commander.remember(e,e.step);
 if(e.skip){e.skip--;e.step++;return}
 const spells=r.surge&&magic.current(r,e)?.off===false;
 if(spells)b.ritual={...b.ritual,cast:true};
 if((a.hits||spells||a.guard||a.effect&&!a.sealed)&&b.fx.length<48){
  b.fx.push({type:'swing',index:e.i,n:a.hits,guard:a.guard,effect:a.sealed?'':a.effect,spell:spells?b.ritual.id:null})
 }
 e.step++;e.armor+=a.guard;
 const hp=r.hp;
  if(hitLog&&!a.sealed&&a.effect==='破')hitLog.cut=Math.min(a.n,p.armor);
 if(!a.sealed&&a.effect==='破')p.armor=Math.max(0,p.armor-a.n);
 if(a.hits)fire(r,'impact',e);
 for(let i=0;i<a.hits&&e.hp&&r.hp;i++){
  const v=Math.max(0,a.dmg-(!b.deflected?3*owns(r,20):0));
  const dodged=p.vanish>0,covered=v<=p.armor||p.vanish;
  const lost=hitLog?b.loss:0;
  if(hitLog){
   hitLog.hits++;hitLog.reduced+=a.dmg-v;
   if(p.vanish>0&&v>0)hitLog.dodged+=v;
   else hitLog.blocked+=Math.min(v,p.armor)
  }
  b.deflected=true;receive(r,v);
  if(hitLog)hitLog.lost+=b.loss-lost;
  if(b.counter&&e.hp&&r.hp&&v>0&&covered&&!dodged){
    const back=Math.min(v,b.counter);b.counter-=back;
    note(r,'借力 · 完全抵挡，反击 '+back+' 点穿甲伤害。');damage(r,e,back,true)
   }
   if(covered&&r.hp){if(r.hero===1&&v>0&&!p.vanish)thread(r);fire(r,'block',e)}
  if(p.thorns+p.parry+(covered?e.riposte||0:0))damage(r,e,p.thorns+p.parry+(covered?e.riposte||0:0))
 }
 if(a.hits){e.chill=0;e.spark=0;
  if(e.feast&&e.hp){e.feast=false;mendSeal(e,Math.min(10,Math.max(0,hp-r.hp)))}
 }
 if(!e.hp||!r.hp)return;
 const n=a.n;
 if(!a.sealed)switch(a.effect){
  case '弱':queue.push(['weak',n]);break;
  case '惧':queue.push(['open',n]);break;
  case '毒':queue.push(['poison',n]);break;
  case '锚':junk(r,193,n);break;
  case '烧':junk(r,194,n);break;
  case '强':e.str+=n;break;
  case '群强':for(const x of alive(r))x.str+=n;break;
  case '群甲':for(const x of alive(r))x.armor+=n;break;
  case '群疗':for(const x of alive(r))x.hp=Math.min(x.max,x.hp+n);break;
  case '净疗':e.weak=e.open=e.poison=0;e.hp=Math.min(e.max,e.hp+n);break;
  case '刺':e.thorns=Math.min(4,e.thorns+n);break;
  case '阻':queue.push(['air',n]);break;
  case '迷':queue.push(['strain',n]);break;
  case '掠':{const lost=Math.min(r.gold,n);e.stolen=(e.stolen||0)+lost;r.gold-=lost;break}
  case '溺':junk(r,195,n);break;
  case '援':summon(r,e);break;
  case '篡':for(let i=0;i<n;i++)b.draw.push({id:193});b.draw=shuffle(r,b.draw);break;
  case '蚀':{const stolen=Math.min(n,e.poison);if(stolen){e.poison-=stolen;queue.push(['poison',stolen])}break}
  case '隐':e.ward=Math.min(3,e.ward+n);break;
  case '饮':e.hp=Math.min(e.max,e.hp+Math.max(0,Math.min(n,hp-r.hp)));break;
  case '逆':flip(r,!b.high,false);e.armor+=n;break;
  case '摧':stripGear(p,n);break;
  case '蝶':e.hp=Math.min(e.max,e.hp+3*Math.min(n,p.butterfly));p.butterfly=Math.max(0,p.butterfly-n);break;
  case '散':p.soldier=Math.max(0,p.soldier-n);b.front=false;break;
  case '断':b.link=Math.max(0,b.link-n);break;
  case '噤':b.combo.splice(-n);break;
  case '冰':p.ice=Math.min(2,p.ice+n);break;
  case '断刃':p.focus=0;queue.push(['weak',n]);break;
  case '焦':if(b.hand.length+b.draw.length+b.dis.length>4)op(r,'sink',n,e);break;
  case '耀':e.armor+=e.mark*n;e.mark=0;break
 }
 if(e.trait===3&&e.regrow>0){e.hp=Math.min(e.max,e.hp+2);e.regrow--}
 if(e.trait===6&&b.turn%2===0)for(const other of alive(r))if(other!==e)other.armor+=3;
 if(e.trait===10&&b.turn%3===0)e.spark=r.storm===1?Math.max(2,e.spark||0):2;
 if(e.trait===11)e.armor+=4;
 note(r,foes[e.id].name+' · '+a.text)
}
function tideHit(r){
 return (r.b.sky===6&&r.b.turn%3===0?3:0)+(r.sea===7&&r.b.turn%3===0?6:0)+(hazard(r,8)&&r.b.turn%2===0?5:0)
}
// 绝技由家书进度蓄势。只读取当前战斗的进度，不改变出牌序列或影响旧局的随机流。
// 伤害走 damage / status 结算，所有额外消耗和收益都在 preview 的副本中同步演算。
const ultimates=[
 ['燕分沧浪',1,1,'同一轮出第 3 张锋','向目标打 3 次，每次 3 点。目标提前倒下时，余下的刀会追击下一名敌人。',
  r=>{for(let i=0;i<3;i++)damage(r,target(r),3)}],
 ['海上长城',1,2,'完全挡下攻击','先获 6 甲，再令目标受到现有护甲一半的伤害，向下取整，最多 9 点。',
  (r,e,p)=>{guard(r,6);damage(r,e,Math.min(9,Math.floor(p.armor/2)))}],
 ['百蕊回春',1,2,'每轮首次施毒','取目标现有毒层数，至多 6 层，造成等量穿甲伤害并回复等量生命。毒层不消耗。',
  (r,e)=>{const v=Math.min(6,e.poison||0);damage(r,e,v,true);heal(r,v)},(r,e)=>!e.poison?'目标尚未中毒':''],
 ['潮声入梦',1,1,'同轮额外抽到第 2 张牌','抽 2 张。下一轮额外获得 1 气和 4 甲。',
  (r,e,p)=>{draw(r,2);adjust(p,'charge',1);adjust(p,'shield',4)}],
 ['浴火金莲',1,2,'每轮首次失血','每损失 5 生命提升 1 点火势，至多 4 点。对全体造成 4 点加火势的伤害。回复 3 生命。',
  r=>{wave(r,4+Math.min(4,Math.floor((r.max-r.hp)/5)));heal(r,3)}],
 ['弩雨归巢',1,2,'机巧齐射','以机巧值加 1 为每箭威力，最多 5 点，瞄准目标连射 3 箭。目标倒下时停射。',
  (r,e,p)=>{const n=Math.min(5,p.forge+1);for(let i=0;i<3;i++)damage(r,e,n)}],
 ['星垂四野',1,2,'对带星痕的敌人首击','全敌各添 1 星痕，再按各自星痕层数的 3 倍受到穿甲伤害，每名最多 9 点。',
  r=>{for(const e of alive(r)){applyEnemy(r,e,'mark',1);damage(r,e,Math.min(9,3*e.mark),true)}}],
 ['焚字成城',1,2,'焚去牌','每有一张焚牌便获得 2 甲，最多 10 甲。把焚牌堆顶的 1 张牌取回手中。',
  (r,e,p,b)=>{guard(r,Math.min(10,b.ashes.length*2));fillHand(r,b.ashes.pop())},
  (r,e,p,b)=>!b.ashes.length?'焚牌堆为空':b.hand.length>=10?'手牌已满':''],
 ['望舒照海',1,1,'主动换潮','依当前潮位出招。涨潮时造成 10 点穿甲伤害，退潮时获得 9 甲。随后自动翻转潮位。',
  (r,e,p,b)=>{if(b.high)damage(r,e,10,true);else guard(r,9);flip(r,!b.high,false)}],
 ['千金一掷',1,2,'花费筹码','清除至多 3 点欠据。获得 2 筹码，再对目标造成 5 点伤害。每消去 1 点欠据，追加 2 点。',
  (r,e,p)=>{const paid=Math.min(3,p.debt||0);p.debt-=paid;adjust(p,'chip',2);damage(r,e,5+paid*2)}],
 ['雁门合围',1,1,'改变军阵','锋阵时每名军卒对全敌造成 2 点伤害。守阵时每人提供 2 甲，再补充 1 名军卒。',
  (r,e,p,b)=>{if(b.front)wave(r,2*p.soldier);else{guard(r,2*p.soldier);op(r,'soldier',1,e)}}],
 ['蝶渡三更',1,2,'唤醒梦蝶','获得 2 梦蝶，随即唤醒至多 3 只。每只穿甲 3 点，最后抽 1 张。',
  (r,e,p)=>{adjust(p,'butterfly',2);op(r,'awaken',3,e);draw(r,1)}],
 ['霜刃照夜',1,1,'御后紧接锋','双刀各穿甲 4 点。若目标本轮已有减攻，再使其每段少打 2。',
  (r,e)=>{if(e.cut>0)adjust(e,'cut',2);damage(r,e,4,true);damage(r,e,4,true)}],
 ['日轮西返',1,2,'连打两张锋','飞轮去回各打全体 3 点。若只剩一个敌人，回收时再得 4 甲。',
  r=>{wave(r,3);wave(r,3);if(alive(r).length===1)guard(r,4)}],
 ['一曲江南',1,1,'打齐锋、御、术','按本轮已打出的牌型结算。出过锋，穿甲 4 点。出过御，得 4 甲。出过术，抽 1 张。',
  (r,e,p,b)=>{if(b.types.锋)damage(r,e,4,true);if(b.types.御)guard(r,4);if(b.types.术)draw(r,1)},
  (r,e,p,b)=>!b.played?'本轮还没出牌':''],
 ['鸦引归途',1,1,'术后接锋或御','目标有毒时，传播最多 3 层毒给其余敌人，对目标穿甲 6 点。无毒时获得 6 甲与 1 净障。',
  (r,e,p)=>{if(e.poison){for(const other of alive(r))if(e!==other)venom(r,other,Math.min(3,e.poison));damage(r,e,6,true)}else{guard(r,6);adjust(p,'ward',1)}}],
 ['九霄擂阵',1,2,'打出同费连拍','为全敌敲下震雷，各打 4 点。接着将每个敌人本轮的每段伤害减少 2。',
  r=>{wave(r,4);for(const e of alive(r))adjust(e,'cut',2)}],
 ['红线换命',1,1,'牵动丝线','令目标与本轮系线者各受 5 点穿甲伤害。若为同一名敌人则打两次。线已断时只命中目标。',
  (r,e,p,b)=>{const tied=b.enemies[b.threadMark];damage(r,e,5,true);if(b.threadRound===b.turn)damage(r,tied,5,true)}],
 ['鹤过孤峰',2,1,'实付至少 2 气出锋','对目标穿甲 11 点。若击破，获得 8 甲。若目标仍存活，施加 2 层破绽。',
  (r,e)=>{damage(r,e,11,true);if(e.hp>0)applyEnemy(r,e,'open',2);else guard(r,8)}],
 ['绯帆齐射',1,2,'用锋牌点炮','消耗全部炮弹，每发对全敌造成 4 点伤害。若空膛，则装满 2 发并获得 4 甲。',
  (r,e,p,b)=>{if(!b.powder){b.powder=2;guard(r,4)}else{const n=b.powder;b.powder=0;for(let i=0;i<n;i++)wave(r,4)}}],
 ['金锁断江',1,2,'收紧双钩','目标承受 6 点穿甲。若目标本轮已被减攻，再封住其本轮附效。否则令其每击少打 2。',
  (r,e)=>{op(r,e.cut?'seal':'cut',2,e);damage(r,e,6,true)}],
 ['照影成双',1,1,'兑现上轮留影','照出本轮记下的新影。锋穿甲 8 点，御得 8 甲，术抽 2 张并得 1 净障。还没留影则抽 1 张、得 4 甲。',
  (r,e,p,b)=>{const g=b.mirrorOpen===b.turn?b.glass:'';
   if(g==='锋')damage(r,e,8,true);else if(g==='御')guard(r,8);
   else if(g==='术'){draw(r,2);adjust(p,'ward',1)}else{guard(r,4);draw(r,1)}}],
 ['万里归潮',1,1,'唤起潜流','获得 5 甲。若有潜流，消耗全部，每道再得 3 甲。没有潜流则蓄 2 道。',
  (r,e,p,b)=>{guard(r,5+3*(b.wake||0));b.wake=b.wake?0:2}],
 ['半步听澜',1,2,'变换伞势','立即换势，重置本轮被动。原本收伞则开伞，得 6 甲。原本开伞则收伞，穿甲 6 点。',
  (r,e,p,b)=>{if(b.folded)guard(r,6);else damage(r,e,6,true);b.folded=!b.folded;b.rainTurn=0}]
].map(([name,cost,need,goal,desc,execute,lock])=>({name,cost,need,goal,desc,execute,lock}));
function technique(r){
 const b=r.b,d=ultimates[r.hero],e=b&&target(r);
 if(!d||!r.surge||!b||r.screen!=='fight'||!e||r.hp<=0)return null;
 const count=Math.min(d.need,b.renown||0);
 const why=b.unleashed?'本战已用':count<d.need?'蓄势 '+count+' / '+d.need:b.formUsed!=null?'本轮已用备式':b.qi<d.cost?'气力不足':d.lock?.(r,e,b.p,b)||'';
 return {d,count,why}
}
function releaseArt(r){
 const state=technique(r);
 if(!state||state.why)return false;
 const {d}=state,b=r.b,e=target(r);
 b.unleashed=true;b.formUsed=3;b.qi-=d.cost;b.spent+=d.cost;
 fx(r,'word',-1,d.name);note(r,S.heroes[r.hero].name+' · '+d.name+'　消耗 '+d.cost+' 气');
 d.execute(r,e,b.p,b);return true
}
S.ultimates=ultimates;S.technique=technique;
function finish(r){
 const b=r.b;
 if(r.hp<=0){S.gameOver(r,false,foes[alive(r)[0]?.id]?.name||'潮劫');return true}
 if(!alive(r).length){S.victory(r,b);return true}
 setTarget(r,b.target);
 return false
}
function advance(r){
 const b=r.b,p=b.p;
 b.turn++;r.stat.turns++;b.volley=false;
 if(r.surge)magic.refresh(r);
 if(r.gale){b.paired=0;b.pairedCount=0;b.sequence='';b.heavyCast=false}
 const first=b.turn===1;
 Object.assign(b,{fusions:0,mixes:0,freeCount:0,spent:0,tossed:0,paid:0,awoke:0,surged:0,changes:0,signals:0,kills:0,retained:b.hand.length>0,wasHit:false,aim:null,shed:false,fixed:false,trail:false,hits:{}});
 p.vanish=0;p.turret=0;p.brace=0;p.feint=p.harden;p.harden=0;
 for(const e of alive(r)){
  e.reacted=false;e.lock=false;e.cut=0;e.bait=0;e.riposte=0;e.seal=false;e.decay=0
 }
 Object.assign(b,{types:{锋:0,御:0,术:0},played:0,extra:0,hurt:0,herb:false,heavy:false,burns:0,broken:false,free:false,deflected:false,queued:false,shift:false,help:false});
 if(!first&&!p.keep)p.armor=Math.min(p.armor,(r.hero===1?5:0)+6*owns(r,17)+5*(r.sea===4));
 p.keep=false;p.clamp=999;p.parry=0;
 const cap=3+owns(r,60)+Number(b.kind==='boss'&&b.turn<=2&&S.lit(r,8))+(first?owns(r,3)+(r.sea===0)+(r.sail===2)+owns(r,41)*b.hard-owns(r,62)-hazard(r,2):0);
 b.cap=cap+Number(first&&b.torch);b.qi=Math.max(1,b.cap+p.charge+(owns(r,16)?Math.min(2,b.qi):0)-p.air);p.charge=0;p.air=0;
 if(p.interest)adjust(p,'chip',p.interest);p.interest=0;
 if(p.debt){const n=Math.min(p.debt,p.chip);p.chip-=n;const due=p.debt-n;p.debt=0;if(due)lose(r,due);note(r,'还清欠据 · '+n+' 筹码，损失 '+due+' 生命')}
 if(p.shield)guard(r,p.shield);p.shield=0;
 if(p.rally)op(r,'soldier',p.rally);p.rally=0;
 if(p.cocoon)adjust(p,'butterfly',p.cocoon);p.cocoon=0;
 if(p.brew)op(r,'venom',p.brew);p.brew=0;
 for(const [i,n] of b.pikes)damage(r,target(r,i),n,true);
 b.pikes=[];
 if(!first&&p.blood){lose(r,1);adjust(p,'str',p.blood)}
 if(b.turn===3&&owns(r,44))p.str+=2;
 guard(r,p.barrier+6*owns(r,63));
 if(r.hero===6||p.arrow){const aim=alive(r).sort((a,c)=>c.hp-a.hp)[0];applyEnemy(r,aim,'mark',p.arrow+Number(r.hero===6));p.arrow=0}
 for(const e of alive(r)){
  e.armor+=3*(r.sea===4)+4*(r.sea===10)+5*hazard(r,10);
  if(b.turn%3===0)e.str+=hazard(r,14)*2;
  if(b.turn>9)e.str+=1;
 }
 const bonus=Number(b.kind==='boss'&&b.turn===2&&S.lit(r,4))+(first?Number(b.sky===0)-Number(b.sky===3):0)+(r.sea===17&&b.turn%2===0?1:0);
 draw(r,Math.max(1,5+bonus-p.strain+p.flow+p.reserve+(first?2*owns(r,4)+(r.sail===2)+2*(r.sea===10):0)+owns(r,45)*(b.turn%2===0)-hazard(r,9)),true);
 p.reserve=p.strain=0;
 if(r.sea===12&&b.high)guard(r,2);
 if(r.sea===14&&b.turn===2)op(r,'soldier',1);
 if(r.sea===15&&b.turn%2===1)adjust(p,'butterfly',1);
 if(r.sea===18)p.focus+=2;
 if(r.sea===19&&b.turn%2===0)guard(r,3);
 if(r.sea===21&&first)op(r,'blade',1);
 if(r.sea===22&&b.turn%3===0)b.qi++;
 if(r.sea===23&&b.turn%3===1)p.ward++;
 if(r.charter)S.harbor.firstTurn(r,draw,guard);
 fire(r,'turn');
 if(first&&owns(r,11))op(r,'blade',2);
 if(owns(r,56)&&b.turn%3===0)wave(r,8);
 if(finish(r))return;
 if(r.fleet)S.fleet.next(r);
 b.carryArmor=p.armor;b.damageAtStart=r.stat.damage;
 lineUp(r);S.commander.plan(r);S.commander.prepare(r);mirrored(r);
 if(r.surge)magic.plan(r);
 pressOrder(r);
 if(r.storm===1)pursue(r);
 if(r.gale)openSigils(r);
 if(r.storm===1)S.omens.open(r);
 const ready=b.pending.filter(v=>v.turn<=b.turn);
 b.pending=b.pending.filter(v=>v.turn>b.turn);
 for(const parcel of ready){
  setTarget(r,parcel.target);
  cast(r,parcel.c,true);if(r.talents.includes(4))b.qi++;
  if(r.charter)S.harbor.parcel(r,guard);
  if(finish(r))return
 }
 note(r,'第 '+b.turn+' 回合 · '+b.qi+' 气')
}
// 破印在玩家收势时锁定。先一次性判断所有敌人，再发奖励，防止群战连锁误判。
// 读取的全是公开战况，战前预览、战报、回放与真实战斗共用同一套函数。
const sealTests=[
 s=>/锋.*御/.test(s),s=>/御.*锋/.test(s),s=>/术.*锋/.test(s),s=>/锋.*术/.test(s),
 s=>/锋.*锋/.test(s),s=>/御.*御/.test(s),
 s=>s.length>=3&&new Set(s).size>=2,s=>s.length>=3&&!/(.)\1/.test(s),
 (s,b)=>b.p.armor>=6,s=>s.length===2&&s[0]!==s[1],
 (s,b)=>b.heavyCast||b.spent>=3&&!b.qi,(s,b)=>s.length>0&&b.qi>=1,
 (s,b)=>!b.help&&new Set(s).size>=2,(s,b)=>b.types.术||b.queued,
 (s,b,e)=>e.startLife-e.hp>=10,(s,b,e)=>e.poison||e.weak||e.mark||e.open||e.startLife-e.hp>=15,
 s=>/^锋.*[御术]$/.test(s),s=>/^御.*[锋术]$/.test(s),
 s=>s.length>=2&&/[御术]$/.test(s),s=>s.length>=2&&s.endsWith('锋'),
 (s,b,e)=>new Set(s).size>=3||e.startLife-e.hp>=18,s=>/(锋锋[术御]|御御[锋术]|术术[锋御])/.test(s)
];
const mendSeal=(e,n)=>e.hp=Math.min(e.max,e.hp+n);
const chargeSeal=(e,n)=>e.spark=Math.max(e.spark||0,n);
const sealPenalties=[
 (e,b)=>{e.armor+=8;b.link=Math.max(0,b.link-1)},
 e=>mendSeal(e,Math.min(12,Math.ceil((e.max-e.hp)/4))),
 (e,b,r)=>{junk(r,194,1);e.armor+=3},
 e=>{e.armor+=8;e.str++},
 (e,b)=>b.p.ice=Math.min(2,b.p.ice+1),
 (e,b,r)=>{debuff(r,'poison',2);e.poison=0},
 e=>{e.armor+=Math.max(5,e.mark*3);e.mark=0},
 e=>chargeSeal(e,3),
 e=>{e.ward++;e.open=e.weak=0},
 (e,b,r)=>{debuff(r,'open',1);e.open++},
 (e,b)=>b.draw.push({id:193}),
 (e,b)=>{if(b.combo.length<2)e.armor+=6;b.combo.splice(-2)},
 (e,b,r)=>{flip(r,!b.high,false);if(b.high)e.armor+=9;else mendSeal(e,7)},
 (e,b,r)=>{const n=Math.min(8,r.gold);e.stolen=(e.stolen||0)+n;r.gold-=n;e.armor+=6},
 (e,b,r)=>{for(const x of alive(r)){x.str++;x.armor+=4}},
 (e,b,r)=>{debuff(r,'strain',1);mendSeal(e,4)},
 e=>{if(e.soul)e.armor+=6;else e.soul=1},
 e=>e.veil=true,
 e=>e.thorns=Math.max(e.thorns,Math.min(3,e.thorns+1)),
 (e,b,r)=>{junk(r,193,1);debuff(r,'weak',1)},
 e=>e.feast=true,
 (e,b,r)=>{const others=alive(r).filter(x=>x!==e);if(!others.length)chargeSeal(e,2);for(const x of others)x.armor+=7},
 (e,b,r)=>{debuff(r,'air',1);e.open++},
 e=>{e.weak=e.open=e.poison=e.mark=0;e.armor+=5}
];
function openSigils(r){
 for(const e of alive(r))if(foes[e.id].sigil)e.sealStep=e.step
}
function sealState(r,e){
 const d=foes[e.id].sigil,b=r.b;
 if(!d||!r.gale)return null;
 const due=b.turn%2===0,halted=!!(e.seal||e.skip||e.summoned||e.sealStep!==e.step);
 const met=due&&!!sealTests[d.slot](b.sequence,b,e);
 const state=!due?'下轮起印':met?'已破印':halted?'已阻止':'待破印';
 const n=Math.min(36,Math.ceil(e.max*.10));
 return {state,met,due,halted,n,rule:d.rule,desc:d.desc,title:d.title}
}
function closeSigils(r){
 const b=r.b;
 b.counter=0;
 if(braceReady(b)){
  const n=6+(r.surge?r.diff:0);guard(r,n);b.counter=3*n;note(r,'借力 · 获得 '+n+' 甲，本轮由护甲完全挡下的攻击逐击反弹，合计最多 '+b.counter+' 点。')
 }
 const plan=alive(r).map(e=>[e,sealState(r,e)]);
 const press=pressure(r);
 if(r.surge)magic.reversal(r,plan,press);
 if(press?.done===2&&press.source?.hp){
  const n=Math.min(48,Math.ceil(press.source.max*.14));
  guard(r,9);damage(r,press.source,n,true);fx(r,'word',press.i,'逆击');
  note(r,'逆击「'+press.name+'」 · 获得 9 甲，反击 '+n+' 点穿甲伤害。')
 }
 for(const [e,z] of plan){
  if(!z||!z.due||!e.hp)continue;
  e.sealDue=!z.met&&!z.halted;
  if(z.met){
   note(r,'破印「'+z.title+'」 · 获得 7 甲，反击 '+z.n+' 点穿甲伤害。');
   fx(r,'word',e.i,'破印');guard(r,7);damage(r,e,z.n,true)
  }
 }
}
function settleSigils(r){
 for(const e of alive(r)){
  if(e.veil)e.veil=false;
  if(!e.sealDue)continue;
  e.sealDue=false;
  const d=foes[e.id];
  sealPenalties[d.area](e,r.b,r);
  fx(r,'word',e.i,d.sigil.title);note(r,d.name+' · '+d.sigil.title+'，'+d.sigil.desc+'。')
 }
}
function braceReady(b){return b.pairedCount===2&&b.sequence.endsWith('御')&&!b.help}
Object.assign(S,{sealState,braceReady});

function endRound(r,onUnit){
 const b=r.b,p=b.p,queue=[],shade=ghost(r);
 const oldHp=r.hp;
 if(r.gale)closeSigils(r);
 if(r.storm===1)S.omens.close(r);
 S.admiral?.settle(r);
 S.commander.observe(r);S.commander.monitor(r);
 fire(r,'close');
 if(p.soldier){if(b.front)damage(r,target(r),p.soldier);else guard(r,p.soldier)}
 if(p.fade){p.armor=Math.max(0,p.armor-p.fade);p.fade=0}
 if(r.sea===20){damage(r,target(r),3);receive(r,2,false)}
 if(!b.fixed)flip(r,!b.high,false);
 if(r.surge)magic.checkHand(r);
 for(const c of b.hand){const o=cards[c.id].ops.find(o=>o[0]==='rust');if(o)lose(r,value(c,o,r))}
 b.dis.push(...b.hand.filter(c=>!flag(c,'retain')));b.hand=b.hand.filter(c=>flag(c,'retain'));for(const c of b.hand)delete c.held;
 if(!p.armor&&owns(r,52))guard(r,5);
 if(p.regen){heal(r,p.regen);p.regen--}
 if(p.poison){lose(r,p.poison);p.poison--}
 if(shade&&!shade.broken){receive(r,shade.n);note(r,'旧我 · '+shade.name+' 攻 '+shade.n)}
 if(p.storm)wave(r,p.storm);
 drone(r,1,true);
 p.forge=Math.max(0,p.forge-p.oil);p.oil=0;
 const thunder=tideHit(r);
 if(thunder){wave(r,thunder);receive(r,thunder);note(r,'雷击 · '+thunder)}
 for(const e of alive(r)){
  if(e.poison){const n=e.poison;e.poison=Math.max(0,e.poison-(e.lock?0:1)-(e.decay||0));damage(r,e,n,true)}
 }
 if(finish(r))return;
 for(const e of alive(r))e.armor=0;
 const order=(S.admiral?.order(r)||alive(r)).map(e=>[e,intent(r,e)]);
 const evade=S.commander.trapInfo(b)?.cancelled;
 mirrorCast(r,queue);if(finish(r))return;
 for(const [e,action] of order){
  // 同一条结算路径用于战报和敌情预演，真实对局无需逐击分配追踪对象。
  const trace=onUnit&&e.hp>0;
  const hitLog=trace?{hits:0,blocked:0,lost:0,dodged:0,cut:0,reduced:0}:null;
  if(trace)onUnit(e,action,true);
  foeAct(r,e,action,queue,hitLog);
  if(trace)onUnit(e,action,false,hitLog);
  if(!r.hp)break
 }
 for(const e of alive(r)){
  if(!e.lock){e.weak=Math.max(0,e.weak-1);e.open=Math.max(0,e.open-1);if(!b.trail)e.mark=Math.max(0,e.mark-1)}
  if(e.trait===1&&b.turn===1)e.thorns=Math.max(0,e.thorns-1);
  // 回合末反刺触发的增援，须在下一次行动前进入可攻击状态。
  e.summoned=false;
  if(e.ambushGain){e.str-=e.ambushGain;e.ambushGain=0}
 }
 S.commander.resolve(r,queue,evade);
 p.weak=Math.max(0,p.weak-1);p.open=Math.max(0,p.open-1);
 if(b.turn===1)p.str-=2*owns(r,29);
 for(const [key,n] of queue)debuff(r,key,n);
 if(r.gale&&r.hp>0)settleSigils(r);
 if(r.storm===1&&r.hp>0)S.omens.resolve(r,omenOps);
 if(r.surge&&r.hp>0)magic.resolve(r);
 b.lastLoss=oldHp-r.hp;
 if(!finish(r))advance(r)
}
function combat(r,ids,kind){
 const hard=+(kind!=='battle'),p={str:owns(r,1)+2*owns(r,29)+1*(r.sea===9)+(r.sail===0),dex:owns(r,2),weak:0,open:0,poison:0,armor:9*owns(r,0)+7*(r.sail===1)+4*(r.hero===1)+7*hard*owns(r,40),thorns:3*owns(r,10),regen:3*owns(r,21),forge:2*owns(r,12)+2*(r.hero===5)+(r.sea===3),ward:2*owns(r,57),charge:0,reserve:0,keep:false,echo:0,barrier:0,flow:owns(r,62),storm:0,blood:0,discount:0,parry:0,focus:0,clamp:999};
 const b=r.b={kind,hard,p,fx:[],enemies:[],turn:0,qi:0,target:0,hand:[],draw:shuffle(r,structuredClone(r.deck)).sort((a,c)=>+flag(a,'first')-flag(c,'first')),dis:[],ashes:[],loss:0,scars:0,hurt:0,shuffles:0,link:r.talents.includes(3)?(r.gale?1:2):0,pending:[],combo:owns(r,58)?['锋']:[],last3:[],gift:0,boost:0,itemsUsed:0,parried:0};
 r.screen='fight';
 const group=b.size=ids.length;
 b.sky=r.node?.sky??-1;b.torch=!!r.torch;r.torch=0;modernize(b);
 if(kind==='boss'){
  if(S.lit(r,3))b.link=Math.min(6,b.link+3);
  if(S.lit(r,4))p.armor+=10
 }
 if(r.hero===9)p.chip=2;if(r.hero===10)p.soldier=3;if(r.hero===11)p.butterfly=1;
 if(b.sky===2||r.sea===13)p.chip++;
 if(b.sky===4)p.butterfly++;
 if(b.sky===5)p.soldier++;
 if(b.sky===9)p.armor+=6;
 if(b.sky===11)debuff(r,'weak',1);
 for(const [i,id] of ids.entries())enemy(r,id,hard?i===0?1:.56:[1,1,.78,.66][group],hard?i===0?1:.58:[1,1,.77,.62][group]);
 if(hazard(r,15)&&hard&&group===1)enemy(r,S.regional(r.sea,'寻常')[1],.55,.55);
 if(hard&&!r.berth){b.order=syllabus(ids[0]).order;b.notes=''}
 if(kind==='boss')for(const x of alive(r)){
  if(S.lit(r,6))adjust(x,'mark',3);
  if(S.lit(r,9))adjust(x,'weak',2)
 }
 if(hazard(r,4)||r.sea===5)debuff(r,'poison',4*hazard(r,4)+3*(r.sea===5));
 if(owns(r,61)||hazard(r,12))debuff(r,'weak',owns(r,61)+hazard(r,12));
 if(hazard(r,1))junk(r,194,2);if(r.sea===16)junk(r,195,1);
 if(owns(r,60)||S.level(r).junk||r.sea===11)junk(r,193,2*owns(r,60)+S.level(r).junk+(r.sea===11));
 if(owns(r,63))lose(r,3);
 if(r.surge)magic.start(r);
 note(r,b.enemies.map(e=>foes[e.id].name).join('、')+' 来袭。');
 advance(r)
}
const stormTalents=[['焰火连珠','火铳追加一次 3 点群攻。'],['听弦辨位','护卫多给 3 甲，并净除负面。'],['双璧','合击额外抽 2 张，回 1 气。'],['并肩','开战自带 2 点默契。'],['潮生','打出寄潮牌时额外回 1 气。'],['万象','拨针改招后抽 2 张并获得 4 甲。']];
const stormDuo=[['岚雀','花火','群攻 4，目标再受 3 伤害。'],['白鹭','掩护','获得 5 甲，目标星痕 +1。'],['双星','合击','群攻 9，护甲 +6，目标破绽 +1。']];
const duo=[['岚雀','花火','全敌各受 2 点伤害，目标再受 2 点。'],['白鹭','掩护','获得 3 甲，目标星痕 +1。'],['双星','合击','全敌各受 6 点伤害，获得 4 甲，目标破绽 +1。']];
const talents=[['焰火连珠','花火追加 2 点群攻。'],['听弦辨位','掩护多给 2 甲，并净除负面。'],['双璧','合击额外抽 1 张。'],['并肩','开战自带 1 点默契。'],...stormTalents.slice(4)];
const partners=r=>r&&!r.gale?stormDuo:duo;
const training=r=>r&&!r.gale?stormTalents:talents;
function linkRule(r){
 return r&&!r.gale?'每打出一张牌获得 1 点默契。':'每轮手动花气打出锋、御、术，同类只加 1 点默契，合计最多 2 点。零费、寄潮和支援后的出牌不再自然积累。牌面与船令额外加成照常。'
}
Object.assign(S,{partners,training,linkRule});
function assist(r,i){
 const b=r.b,e=target(r);
 b.link-=i===2?6:3;b.help=true;r.stat.help++;
 if(i===0){
  wave(r,r.gale?2:4);damage(r,e,r.gale?2:3);if(r.talents.includes(0))wave(r,r.gale?2:3)
 }else if(i===1){
  guard(r,r.gale?3:5);applyEnemy(r,e,'mark',1);if(r.talents.includes(1)){guard(r,r.gale?2:3);op(r,'repair',1)}
 }else{
  wave(r,r.gale?6:9);guard(r,r.gale?4:6);applyEnemy(r,e,'open',1);r.stat.joint++;
  if(r.talents.includes(2)){draw(r,r.gale?1:2);if(!r.gale)b.qi++}
 }
 fire(r,'ally',e);fx(r,'duo',i,duo[i][1]);note(r,duo[i][0]+' · '+duo[i][1])
}
const handLimit=r=>r.b?.hexes?.limit?4:hazard(r,7)?5:24;
// 对同一张实体牌的重复回收计费，同名副本、寄潮及复刻不相互牵连。
function fatigue(r,c){return c.castAt===r.b.turn?Math.min(4,Math.max(0,(c.visits||0)-1)):0}
function playCost(r,c,delay=0){
 if(r.surge&&magic.residue(c))return 1;
 const second=c.link&&r.b.fusions>0&&!delay&&S.cost(c)<4&&S.parts(c).some(v=>cost({id:v.id,g:v.g,up:v.up})>0);
 return Number(!!second)+cost(c,r.b.p.discount+delay-(cardType(c)==='锋'?(r.b.p.ice||0):0))+(delay?0:fatigue(r,c))+(r.surge?magic.penalty(r.b,c):0)+Number(!!c.reserveForm&&magic.forms[r.b.lastForm]?.id===c.id)
}
function blocked(r,i,delay=0){
 const b=r.b,c=b.hand[i];if(!c)return '请选择手牌';
 if(r.surge&&magic.residue(c))return delay?'污染牌不能寄潮':b.qi<1?'净除需要 1 气':'';
 if(flag(c,'bad'))return '劫厄无法打出';
 if(delay&&b.hexes?.moor)return '本轮禁止寄潮';
 if(delay){
  if(![1,2].includes(delay))return '无效回合';
  if(b.queued)return '每回合只能寄一张';
  if(b.pending.length>=2||b.pending.some(v=>v.turn===b.turn+delay))return '这个潮位已经占用'
 }else if(b.played>=handLimit(r))return '本回合出牌已达上限';
 if(b.qi<playCost(r,c,delay))return '气力不足';
 return ''
}
// 未通过校验的点击或远程操作不得清空上一条战斗表现。
function rejectAction(b,previous){b.fx=previous;return false}
function fightAction(r,action,i,j,onUnit){
 const b=r.b;if(!b||r.screen!=='fight')return false;
 modernize(b);
 if(['play','target','assist','potion','delay','steal'].includes(action)&&!Number.isSafeInteger(i))return false;
 // 拖向另一名敌人时，目标和出牌是同一条操作。先确认合法，再改变锁定目标。
 if(action==='aim'){
  if(!Number.isSafeInteger(j)||!(b.enemies[j]?.hp>0)||!Number.isSafeInteger(i)||blocked(r,i))return false;
  b.target=j;action='play'
 }
 if(action==='left'){
  if(!Number.isInteger(i)||!b.hand[i]||i===0)return false;
  b.hand.unshift(b.hand.splice(i,1)[0]);b.fx=[];return true
 }
 if(action==='target'){
  if(!(b.enemies[i]?.hp>0))return false;
  b.target=i;return true
 }
 const previousFX=b.fx;b.fx=[];
 if(action==='play'||action==='delay'){
  const wait=action==='delay'?j:0;
  if(action==='delay'&&![1,2].includes(wait)||blocked(r,i,wait))return rejectAction(b,previousFX);
  const c=b.hand.splice(i,1)[0];
  if(r.surge&&magic.residue(c)){magic.purge(r,c);finish(r);return true}
  const amount=playCost(r,c,wait);if(r.surge)magic.pay(b,c);b.qi-=amount;b.spent+=amount;b.p.discount=0;
  if(cardType(c)==='锋')b.p.ice=0;delete c.light;delete c.held;
  if(wait){
   b.queued=true;b.pending.push({turn:b.turn+wait,c,target:b.target});r.stat.future++;
   note(r,'寄潮 · '+label(c)+' 将在第 '+(b.turn+wait)+' 回合打出')
  }else cast(r,c,false,amount)
 }else if(action==='signal'){
  if(!S.fleet?.signal(r,i,j,op))return rejectAction(b,previousFX)
 }else if(action==='wager'){
  if(!S.admiral?.commit(r))return rejectAction(b,previousFX)
 }else if(action==='steal'){
  if(!steal(r,i))return rejectAction(b,previousFX)
 }else if(action==='surpass'){
  if(!releaseArt(r))return rejectAction(b,previousFX)
 }else if(action==='reserve'){
  if(!r.surge||!Number.isSafeInteger(i)||!magic.canForm(r,i))return rejectAction(b,previousFX);
  const c={...magic.forms[i]},amount=playCost(r,c);
  b.formUsed=i;magic.pay(b,c);b.qi-=amount;b.spent+=amount;b.p.discount=0;
  if(cardType(c)==='锋')b.p.ice=0;
  r.stat.forms=(r.stat.forms||0)+1;cast(r,c,false,amount)
 }else if(action==='interrupt'){
  if(!r.surge||!Number.isSafeInteger(i)||!magic.interrupt(r,i))return rejectAction(b,previousFX)
 }else if(action==='assist'){
  if(b.hexes?.alone||b.help||!duo[i]||b.link<(i===2?6:3))return rejectAction(b,previousFX);
  assist(r,i)
 }else if(action==='clock'){
  if(r.compass<1||b.shift||target(r).skip||target(r).summoned)return rejectAction(b,previousFX);
  b.shift=true;r.compass--;const shifted=target(r);S.commander.displace(shifted,'罗盘已改变这一轮的行动。');r.stat.shift++;fire(r,'needle');
  if(r.talents.includes(5)){draw(r,2);guard(r,4)}
  note(r,'消耗 1 罗盘 · '+foes[shifted.id].name+' 改招')
 }else if(action==='echo'){
  if(r.memoryMode!==1||!r.memory?.length||b.inherited||b.hand.length>7)return rejectAction(b,previousFX);
  b.inherited=true;for(const c of r.memory)fillHand(r,{...c,memory:1});
  note(r,'回响 · 取回上次航行的三张牌，用后焚去')
 }else if(action==='potion'){
  const item=items[r.bag[i]];if(b.hexes?.flask||!item)return rejectAction(b,previousFX);
  r.bag.splice(i,1);op(r,item.op,item.n,target(r));
  fire(r,'brew');if(item.op==='repair')heal(r,6);
  if(owns(r,46))heal(r,4);
  if(owns(r,55)&&b.itemsUsed===0)draw(r,2);
  b.itemsUsed++;r.stat.potions++;note(r,'使用 '+item.name)
 }else if(action==='end'){
  endRound(r,r.practice&&typeof onUnit==='function'?onUnit:null);return true
 }else return rejectAction(b,previousFX);
 finish(r);return true
}
// 演算永远在副本上进行，包括随机序列、半血变招、牌堆和奖励。
function preview(r,action,i,j,closing=false){
 const q=structuredClone(r),b=q.b;
 if(action==='play'||action==='aim')b.strikes=[];
 if(!fightAction(q,action,i,j))return null;
 const strikes=b.strikes;delete b.strikes;
 const hp=b.endLife??q.hp;
 const ending=closing&&q.screen==='fight'?incomingForecast(q):null;
 return {battle:b,strikes,hp,ending,round:b.turn,screen:q.screen,won:q.screen!=='fight'&&hp>0&&q.reflection!=='lost',damage:b.enemies.map((x,k)=>(r.b.enemies[k]?.hp||0)-x.hp),loss:r.hp-hp,shield:b.p.armor-r.b.p.armor,energy:b.qi-r.b.qi,charge:b.link,combo:b.combo}
}
// 使用结算本身读取护甲、闪避、减伤与反刺造成的中断。绝不推进原局的随机数或记录。
function incomingForecast(r){
 if(!r?.b||r.screen!=='fight')return null;
 const q=structuredClone(r),b=q.b,units=[];
 modernize(b);b.fx=[];
 endRound(q,(e,a,before,hit)=>{
  if(before)units[e.i]={a};
  else if(hit)Object.assign(units[e.i],hit)
 });
 const hp=b.endLife??q.hp;
 const awake=[];
 for(const e of b.enemies)if(e.omens){
  const used=e.awake&~(r.b.enemies[e.i]?.awake||0);
  for(let i=0;i<e.omens.length;i++)if(used&(1<<i))awake.push(S.omens.catalog[e.omens[i]].name)
 }
 return {units,awake,hp,loss:r.hp-hp,round:b.turn,won:q.screen!=='fight'&&hp>0&&q.reflection!=='lost'}
}
// 可反复试排本轮已经看见的牌。索引来自玩家手中那一份；中途新抽的牌不会出现在候选或结果里。
// 战况、破印、附术与首领变招都走实战结算，预演绝不调用存档、发奖和航迹记录。
function rehearse(r,line=[]){
 if(!r?.b||r.screen!=='fight'||!Array.isArray(line)||line.length>6)return null;
 const q=structuredClone(r),b=q.b,start=b.hand.slice(),spent=new Set(),summary=[];
 const index=i=>Number.isInteger(i)&&i>=0&&i<start.length&&!spent.has(i)?b.hand.indexOf(start[i]):-1;
 const closed=()=>q.screen!=='fight'||!q.b;
 for(const op of line){
  if(!op||closed()||!Number.isSafeInteger(op.i))return null;
  const {kind,i,to}=op,form=kind==='reserve',at=form?i:index(i);
  if(at<0||!['aim','interrupt','reserve'].includes(kind))return null;
  if(form&&(!q.surge||!magic.forms[at]||!magic.canForm(q,at)))return null;
  if(kind==='interrupt'&&!q.surge)return null;
  const card=form?magic.forms[i]:start[i],name=label(card),id=card.id;
  const targetId=kind==='aim'?b.enemies[to]?.id:kind==='interrupt'?b.enemies[b.ritual?.i]?.id:target(q)?.id;
  const beforeHP=b.enemies.map(e=>e.hp),armor=b.p.armor,qi=b.qi;
  if(!fightAction(q,kind,at,to))return null;
  if(!form)spent.add(i);
  const damage=beforeHP.reduce((sum,n,k)=>sum+Math.max(0,n-(b.enemies[k]?.hp??0)),0);
  summary.push({kind,name,id,targetId,damage,shield:b.p.armor-armor,paid:qi-b.qi})
 }
 const hp=b.endLife??q.hp,active=!closed(),after=active?incomingForecast(q):{hp,won:hp>0&&q.reflection!=='lost'};
 const seen=[];
 if(active&&line.length<6){
  for(let i=0;i<start.length;i++){
   const at=index(i);if(at<0)continue;
   const c=start[i],payment=q.surge?magic.payment(q,at):null;
   seen.push({i,id:c.id,name:label(c),text:S.desc(c,true,q),cost:playCost(q,c),why:blocked(q,at),payment})
  }
 }
 const ritual=active&&q.surge?magic.current(q):null;
 const forms=active&&q.surge&&b.formUsed==null&&line.length<6?magic.forms.map((c,i)=>({
  i,id:c.id,name:label(c),text:S.desc(c,true,q),cost:playCost(q,c),ok:magic.canForm(q,i)
 })):[];
 return {summary,hand:seen,forms,qi:b.qi,armor:b.p.armor,hp,after:after.hp,won:!!after.won,
  active,ritual:ritual&&!ritual.off?{name:ritual.art.name,key:ritual.art.key}:null,
  target:active?target(q)?.i:null,foes:b.enemies.map(e=>({id:e.id,i:e.i,hp:e.hp,armor:e.armor})),
  damage:r.b.enemies.reduce((sum,e,i)=>sum+Math.max(0,e.hp-(b.enemies[i]?.hp??0)),0)}
}

const magic=S.sorcery=S.bindSorcery({guard,note,fx,lose,damage,receive,alive,flip,summon,debuff,burn,shuffle,draw});
Object.assign(S,{rehearse,pursuitHit,physique,bodyFactor,pressure,incomingForecast,techniques,syllabus,pattern,steal,modernize,condition,specimen,moveExplain,clip,owns,hazard,random,int,shuffle,track,note,heal,alive,target,intent,tideHit,ghost,combat,fightAction,handLimit,blocked,fatigue,playCost,preview,talents,duo});
})(globalThis.ShanhaiLib);
