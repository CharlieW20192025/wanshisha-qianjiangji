/* 双城灯会 | fixed-time rules. No paint, DOM, account or random globals. */
((root,factory)=>{
 'use strict';
 const api=factory();
 if(typeof module==='object'&&module.exports)module.exports=api;
 else root.LanternRules=api
})(globalThis,()=>{
'use strict';
const limit=(x,min,max)=>Math.max(min,Math.min(max,x));
const routes=[
 {name:'灯市飞花',art:'lantern',color:'#ffb664',boss:'火绒狮',pet:'雪团',keepsake:'锦鲤灯',top:'花火长廊',low:'沿河夜市',perk:'烟花引星',desc:'连拿三次完美，烟花会把沿路的星芒吸过来。',intro:'uduumdu',sky:'uudxudmu',street:'dduudmdu',final:'udumdudx'},
 {name:'雾港潜行',art:'harbor',color:'#72ead6',boss:'碧潮蛟',pet:'青芽',keepsake:'月光螺',top:'风帆桅顶',low:'船底暗渠',perk:'潮汐护盾',desc:'连拿三次完美，海潮会为你挡下一次碰撞。',intro:'duudmddu',sky:'umduuxdu',street:'duddmudu',final:'ddumduud'},
 {name:'落日钟楼',art:'clock',color:'#ffdb86',boss:'司时鸮',pet:'发条',keepsake:'日轮表',top:'天轮云阶',low:'齿轮密室',perk:'发条回转',desc:'连拿三次完美，立即恢复换位，限时加分。',intro:'uudmuddu',sky:'xduudmdu',street:'dmdudduu',final:'uumdduxd'},
 {name:'霓虹极夜',art:'night',color:'#ef9bff',boss:'星海鳐',pet:'晚星',keepsake:'星月坠',top:'星河飞桥',low:'流光隧道',perk:'星潮共鸣',desc:'连拿三次完美，额外补充两格合击。',intro:'udmdudum',sky:'muxdudux',street:'mdudduud',final:'mdxduudm'}
];
const goals=['平安抵达','连续完美 6 次','收集 16 枚星印','施放 3 次合击','全程无伤','无尽竞速'];
const heats=['漫游','疾风','绝影'];
const charms=[
 ['护心','带一层护盾出发。',6],['引星','吸星范围扩大，星芒分数翻倍。',4],
 ['飞羽','换位冷却缩短一秒。',3],['同心','合击蓄满一半出发，持续更久。',5]
];
const cues={u:'跃起',d:'下滑',m:'换位',x:'二段跳',f:'选路'};
const tips={u:'跨过地障',d:'滑过悬锁',m:'换位或二段跳破门',x:'再跳一次，越过叠障',f:'跳上高路加分，下滑走水路补给'};
const relayCues={j:'接金鹤',h:'跨地障',f:'击赤印',b:'合击紫阵',r:'连射两次'};
const courses=[
 {name:'花灯桥',desc:'单键起跳，接鹤越障。',speed:1.85,notes:'jhjhjjhjhj'},
 {name:'机巧巷',desc:'跃起避障，射击赤印与双靶。',speed:1.57,notes:'fjfhjrfhjrff'},
 {name:'双城夜',desc:'紫阵合击，双靶连射。',speed:1.42,notes:'jfbhjrbhfjbrjf'},
 {name:'长夜行',desc:'无尽变奏，命中十次可交令。',speed:1.48,notes:'jhfbjrfh'}
];
function rng(seed){
 let n=seed|0;
 return ()=>{n=(Math.imul(n,1664525)+1013904223)>>>0;return n/4294967296}
}
function int(n,hi,otherwise=0){return Number.isInteger(n)&&n>=0&&n<=hi?n:otherwise}
function raceOptions(o={}){
 return {track:int(o.track,3),hero:int(o.hero,1),heat:int(o.heat,2,1),goal:int(o.goal,5),charm:int(o.charm,3),seed:int(o.seed,999999)}
}
function stamp(o){return [o.track,o.hero,o.heat,o.goal].join('-')}
function base(type,opts,life){
 return {type,opts,t:0,score:0,life,combo:0,best:0,perfect:0,hits:0,miss:0,done:false,win:false,track:opts.track,
  events:[],actions:[],sealed:false,step:0}
}
function emit(s,type,msg='',data={}){s.events.push({t:s.t,type,msg,...data});if(s.events.length>72)s.events.shift()}
function addScore(s,n){s.score=Math.min(999999999,s.score+Math.round(n))}
function log(s,what){if(s.actions.length<6000)s.actions.push([s.step,what]);else s.sealed=true}
const dt=1/120;
function initRace(o={}){
 const opts=raceOptions(o);
 const s={...base('chase',opts,4),rng:rng(opts.seed),hero:opts.hero,jumpAt:-4,boostAt:-4,jumpY:0,slideAt:-4,
  slideTo:-4,boostY:0,swapAt:-6,swapReady:0,powerAt:-5,powerTo:-4,ouch:-3,land:-3,
  shield:+(opts.charm===0),power:opts.charm===3?2:0,duos:0,swaps:0,seals:0,stars:0,
  streak:0,perfectRow:0,bests:0,pickups:[],obstacles:[],leg:-1,zone:'',sky:false,decisions:[],magnet:-1,
  bonus:-1,boss:null,deaths:[],milestones:[],trophy:0,early:0};
 buildLeg(s);return s
}
function buildLeg(s){
 const leg=++s.leg,offset=leg*60;
 s.track=(s.opts.track+leg)%4;
 const city=routes[s.track],heat=s.opts.heat,rank=Math.min(3,leg);
 s.zone=city.name;s.sky=false;s.boss=null;s.base=offset;
 // A complete phrase is built at each fork. A player's high/low choice changes the actual next obstacles.
 phrase(s,offset+2.65,offset+11.95,4+heat+(leg?1:0),city.intro,false);
 s.obstacles.push({time:offset+14.4,kind:'f',branch:1},{time:offset+30.55,kind:'f',branch:2});
 phrase(s,offset+47.3,offset+58.35,6+heat+Math.min(rank,2),city.final,true);
 if(leg)emit(s,'route',city.name)
}
function phrase(s,a,b,n,pattern,boss){
 const length=pattern.length,tier=s.opts.heat;
 let k=s.opts.seed||s.leg?Math.floor(s.rng()*length):0;
 let prev=-10;
 for(let j=0;j<n;j++){
  let kind=pattern[(k+j)%length];
  const time=a+(b-a)*j/(n-1)+((j===0||j===n-1)?0:(s.rng()-.5)*.12);
  if(time-s.base<6&&s.leg===0)kind=j%2?'d':'u';
  if(kind==='m'&&time-prev<4.3)kind='u';
  if(kind==='m')prev=time;
  // Main roads introduce the tall stack only after the first fork.
  if(kind==='x'&&tier===0&&j===0)kind='u';
  const o={kind,time,boss};
  s.obstacles.push(o);
  const crown=kind==='x'?2.09:kind==='u'?1.51:kind==='d'?.29:.63;
  const dx=Math.min(.315,(b-a)/(n-1)*.196);
  for(let side=-1;side<=1;side++){
   s.pickups.push({time:time+dx*side,y:crown-(kind==='x'||kind==='u'?.50:0)*Math.abs(side),group:o})
  }
 }
 s.obstacles.sort((x,y)=>x.time-y.time);
 s.pickups.sort((x,y)=>x.time-y.time)
}
function choose(s,o,high,slid){
 const city=routes[s.track],p=o.branch,at=o.time;
 s.sky=high;s.zone=high?city.top:city.low;
 if(s.decisions.length<50)s.decisions.push(s.zone);
 if(high){addScore(s,500);s.bonus=at+8}
 else if(slid){
  if(s.life<4)s.life++;else if(!s.shield)s.shield=1;else addScore(s,300)
 }
 const n=(p===1?7:6)+s.opts.heat+Number(high)+Math.min(1,s.leg);
 const pat=high?city.sky:city.street;
 const cut=p===1?0:3;
 phrase(s,at+2.45,s.base+(p===1?28.42:43.95),n,pat.slice(cut)+pat.slice(0,cut),false);
 emit(s,'fork',s.zone+(high?' · 双倍 8 秒':slid?' · 补给':' · 沿街前行'),{high});
 // Five stars bridge the two roads. The high set needs a second jump.
 for(let i=0;i<5;i++)s.pickups.push({time:at+.34+.28*i,y:high?.7+Math.sin(.7854*i)*1.08:.35,festival:true})
}
function height(s,t=s.t){
 if(s.boostAt>=s.jumpAt&&s.boostAt>=0){
  const age=t-s.boostAt,u=age/.82;
  return Math.max(0,s.boostY*(1-u)+4*u*(1-u)*1.32)
 }
 const a=(t-s.jumpAt)/.89;return Math.max(0,4*a*(1-a)*1.18)
}
const isSliding=s=>s.slideTo>s.t;
const isFlying=s=>height(s)>.015;
const isPowered=s=>s.powerTo>s.t;
const isSwapping=s=>s.t-s.swapAt<.76;
function attackBoss(s,amt){
 const b=s.boss;
 if(!b||b.hp<=0)return;
 b.hp=Math.max(0,b.hp-amt);b.hit=s.t;
 emit(s,'counter','',{amt});
 if(!b.hp){
  b.down=s.t;s.trophy++;addScore(s,1600*(1+s.opts.heat));
  if(!s.deaths.includes(s.track))s.deaths.push(s.track);
  emit(s,'victory',routes[s.track].boss+' · 破阵');
  s.magnet=s.t+3.8
 }
}
function raceAct(s,cmd){
 if(s.done)return false;
 const t=s.t;
 switch(cmd){
  case 'up':{
   if(t-Math.max(s.jumpAt,s.boostAt)<.105)return false;
   const y=height(s);s.slideTo=-1;
   if(y>.02){
    if(s.boostAt>=s.jumpAt)return false;
    s.boostY=y;s.boostAt=t;emit(s,'boost','二段跳')
   }else{s.jumpAt=t;emit(s,'jump')}
   break
  }
  case 'down':
   if(t-s.slideAt<.18)return false;
   if(isFlying(s))emit(s,'dive');
   s.slideAt=t;s.slideTo=t+.82;s.jumpAt=s.boostAt=-5;emit(s,'slide');break;
  case 'swap':
   if(t+.000001<s.swapReady){emit(s,'warn','换位还有 '+(s.swapReady-t).toFixed(1)+' 秒');return false}
   s.hero=1-s.hero;s.swaps++;s.swapAt=t;
   s.swapReady=t+4-(s.opts.charm===2?1:0)-(s.hero===0?.4:0);
   emit(s,'swap','换位突进');break;
  case 'power':
   if(s.power<4){emit(s,'warn','再攒 '+(4-s.power)+' 枚星印');return false}
   if(isPowered(s))return false;
   s.power=0;s.duos++;s.powerAt=t;s.powerTo=t+3.05+(s.opts.charm===3?.75:0);
   emit(s,'power','双星合击');attackBoss(s,2);break;
  default:return false
 }
 log(s,cmd);return true
}
function scorePickup(s,p){
 if(p.done)return;
 p.done=true;
 const y=height(s)+(isSliding(s)?.29:.5),pull=s.magnet>s.t||isPowered(s)||isSwapping(s);
 if(!pull&&Math.abs(p.y-y)>(s.opts.charm===1?.98:.54))return;
 s.stars++;
 const points=(s.opts.charm===1?24:12)*(s.bonus>s.t?2:1);
 addScore(s,points);
 if(s.stars%10===0)earnSeal(s);
 emit(s,'star','',{y:p.y,points})
}
function earnSeal(s){
 s.seals++;
 if(s.power<4){s.power++;if(s.power===4)emit(s,'charged','合击就绪')}
}
function lanePerk(s){
 if(s.track===0)s.magnet=s.t+6;
 if(s.track===1)s.shield=1;
 if(s.track===2){s.swapReady=s.t;s.bonus=Math.max(s.bonus,s.t+5)}
 if(s.track===3){const old=s.power;s.power=Math.min(4,s.power+2);if(old<4&&s.power===4)emit(s,'charged','合击就绪')}
 emit(s,'perk',routes[s.track].perk)
}
function checkObstacle(s,o){
 const k=o.kind,t=s.t,y=height(s),low=isSliding(s),a=t-s.jumpAt,d=t-s.slideAt,b=t-s.boostAt;
 o.done=true;
 if(k==='f')return choose(s,o,y>.34,low);
 const power=isPowered(s),swap=isSwapping(s),jump=k==='u',double=k==='m'||k==='x';
 const manual=jump?y>.31:double?y>1.33:low;
 const precise=Math.abs((k==='d'?d:double?b:a)-(k==='d'?.29:double?.26:.4))<(.173+(s.hero===1?.046:0));
 const perfect=(manual&&precise)||(swap&&Math.abs(t-s.swapAt-.245)<.19);
 if(!manual&&!power&&!swap){
  s.streak=s.combo=s.perfectRow=0;s.ouch=t;
  if(s.shield){s.shield=0;emit(s,'guard','护盾抵消',{kind:k})}
  else{s.life--;s.miss++;emit(s,'miss','失误  −1',{kind:k})}
  return
 }
 o.pass=true;s.hits++;s.combo++;s.bests=Math.max(s.bests,s.combo);
 s.streak=perfect?s.streak+1:0;s.best=Math.max(s.best,s.streak);
 if(perfect){s.perfect++;s.perfectRow++;if(s.perfectRow===3){s.perfectRow=0;lanePerk(s)}}else s.perfectRow=0;
 const score=(perfect?180:100)*(s.opts.heat+1)*(s.bonus>t?2:1)+Math.min(28,s.combo)*5+(double?80:0);
 addScore(s,score);earnSeal(s);
 emit(s,'good',perfect?'完美':swap?'破门':power?'合击':'漂亮',{perfect,score,kind:k});
 if(o.boss)attackBoss(s,perfect?2:1)
}
function goalValue(s){
 return [Math.min(60,Math.floor(s.t))+' / 60 秒',s.best+' / 6',s.seals+' / 16',s.duos+' / 3',
  s.miss?'已受伤':'无伤',Math.floor(s.t)+' / 90 秒'][s.opts.goal]
}
function settle(s){
 if(s.done)return;
 if(s.type==='chase'){
  const g=s.opts.goal;
  s.win=g===5?s.t>=90:s.life>0&&s.t>=60&&[true,s.best>=6,s.seals>=16,s.duos>=3,s.miss===0][g]
 }else s.win=s.track===3?s.hits>=10:s.life>0&&s.index>=s.total;
 s.done=true;emit(s,s.win?'won':'lost')
}
function raceStep(s){
 if(s.opts.goal===5&&s.t>=s.base+60)buildLeg(s);
 if(!s.boss&&s.t>=s.base+45.25){
  const max=8+s.opts.heat;
  s.boss={max,hp:max,hit:-1,down:-1,born:s.t};
  s.zone=routes[s.track].boss;emit(s,'boss',s.zone+' 现身')
 }
 const h=height(s);if(h<.01&&s.jumpY>.01){s.land=s.t;emit(s,'land')}s.jumpY=h;
 for(const o of s.obstacles)if(!o.done&&s.t>=o.time)checkObstacle(s,o);
 for(const p of s.pickups)if(!p.done&&s.t>=p.time)scorePickup(s,p);
 if(s.step%60===0){
  s.obstacles=s.obstacles.filter(o=>o.time>s.t-1.55);
  s.pickups=s.pickups.filter(o=>o.time>s.t-.32)
 }
 if(!s.life||s.opts.goal!==5&&s.t>=60)settle(s)
}
function initRelay(o={}){
 const track=int(o.track,3),course=courses[track],opts={track,seed:int(o.seed,999999)};
 const s={...base('relay',opts,3),rng:rng(opts.seed+137),index:0,total:track===3?Infinity:course.notes.length,notes:[],at:2.7,jump:-3,shot:-3,each:0,glow:-1};
 queueNotes(s);return s
}
function queueNotes(s){
 const c=courses[s.track];
 while(s.notes.length<5&&s.index+s.notes.length<s.total){
  const i=s.index+s.notes.length;
  const k=i<c.notes.length?c.notes[i]:'jhfbrrfj'[Math.floor(s.rng()*8)];
  s.notes.push({time:s.at,kind:k,inputs:{},bad:0});
  s.at+=Math.max(1.04,c.speed-(s.track===3?.011*i:0))+(k==='r'?.18:0)
 }
}
function relayWindows(o){
 if(o.kind==='r')return [['shot',.445,.255],['shot',.015,.185]];
 if(o.kind==='b')return [['jump',.245,.39],['shot',.185,.335]];
 if(o.kind==='f')return [['shot',.18,.34]];
 return [['jump',.245,.405]]
}
function relayAct(s,key){
 const o=s.notes[0];if(!o||s.done)return false;
 const t=s.t,gap=o.time-t;
 if(key==='pair'&&o.kind!=='b'){emit(s,'warn','紫阵才需要合击');return false}
 if(!['jump','shot','pair'].includes(key))return false;
 if(key!=='pair'&&t-s[key]<.115)return false;
 if(key==='jump'||key==='pair'){s.jump=t;emit(s,'jump')}
 if(key==='shot'||key==='pair'){s.shot=t;emit(s,'shot','',{kind:o.kind,gap})}
 log(s,key);
 const checks=relayWindows(o);
 let hit=false,matched=false;
 for(let i=0;i<checks.length;i++){
  if(o.inputs[i]!==undefined)continue;
  const [need,center,window]=checks[i];
  if(key!=='pair'&&key!==need)continue;
  matched=true;
  const error=Math.abs(gap-center);
  if(error<=window+.00001){o.inputs[i]=error;hit=true;emit(s,'lock','',{i,kind:o.kind,error})}
  if(key!=='pair')break
 }
 if(!hit&&Object.keys(o.inputs).length<checks.length){
  o.bad++;
  emit(s,'warn',!matched?(o.kind==='f'||o.kind==='r'?'用射击':'用跃起'):gap>0?'稍早，再等一拍':'慢了半拍')
 }
 return true
}
function relayStep(s){
 const o=s.notes[0];
 if(!o||s.t<o.time+.175)return;
 const parts=relayWindows(o),errors=Object.values(o.inputs);
 if(errors.length===parts.length){
  const perfect=Math.max(...errors)<.12&&o.bad===0;
  s.combo++;s.best=Math.max(s.best,s.combo);s.hits++;
  if(perfect)s.perfect++;
  s.each=perfect?s.each+1:0;
  if(s.each===4){s.glow=s.t+5;s.each=0;emit(s,'perk','流光 · 五秒双倍')}
  const score=((perfect?150:90)+Math.min(180,s.combo*15)+(parts.length>1?150:0))*(s.t<s.glow?2:1);
  addScore(s,score);emit(s,'good',perfect?'完美':'命中',{score,perfect,kind:o.kind})
 }else{
  s.life--;s.miss++;s.combo=s.each=0;
  emit(s,'miss',errors.length?'少了一击':'错过了',{kind:o.kind})
 }
 s.index++;s.notes.shift();
 if(!s.life||s.index>=s.total)return settle(s);
 queueNotes(s)
}
function action(s,cmd){return s.type==='chase'?raceAct(s,cmd):relayAct(s,cmd)}
// 120 Hz simulation, including deterministic replays. The wall clock only chooses how many steps to request.
function tick(s,n=1){
 for(let i=0;i<n&&!s.done;i++){
  s.t=++s.step/120;
  if(s.type==='chase')raceStep(s);else relayStep(s)
 }
}
function canCash(s){return !s.done&&(s.type==='relay'?s.track===3&&s.hits>=10:s.opts.goal===5&&s.t>=90)}
function cash(s){if(canCash(s)){settle(s);return true}return false}
return {routes,goals,heats,charms,cues,tips,relayCues,courses,rng,initRace,initRelay,raceOptions,action,stamp,dt,tick,
 height,isSliding,isFlying,isPowered,isSwapping,goalValue,relayWindows,canCash,cash}
});
