/* 鹤刃行 · 60 Hz simulation. No browser, wall clock or rendering dependencies.
 * A save consists solely of JSON data. Identical seed + inputs give identical battles. */
(function(root, build) {
  'use strict';
  const api = build();
  if (typeof module==='object' && module.exports) module.exports=api;
  else root.CraneCombat=api;
})(globalThis, function(){
'use strict';
const W=1120, H=630, PI=Math.PI, TAU=2*PI;
const left=54, right=W-54, top=108, bottom=552;
const clamp=(v,lo,hi)=>Math.min(hi,Math.max(lo,v));
const dx=(a,b)=>b.x-a.x, dy=(a,b)=>b.y-a.y;
const distance=(a,b)=>Math.hypot(dx(a,b),dy(a,b));
const angle=(a,b)=>Math.atan2(dy(a,b),dx(a,b));
const delta=(a,b)=>Math.abs(Math.atan2(Math.sin(a-b),Math.cos(a-b)));
const offset=(o,a,d)=>({x:o.x+Math.cos(a)*d,y:o.y+Math.sin(a)*d});
const at=(x,y)=>({x,y});
const pos=o=>at(o.x,o.y);
const nudge=(o,a,d)=>{o.x+=Math.cos(a)*d;o.y+=Math.sin(a)*d;bound(o)};
function bound(o){
  const r=o.r||0;
  o.x=clamp(o.x,left+r,right-r);o.y=clamp(o.y,top+r,bottom-r);
  return o;
}
function rnd(s){
  let k=s.rng|0;
  k^=k<<13;k^=k>>>17;k^=k<<5;
  return (s.rng=k>>>0)/4294967296;
}
function seedFor(seed,k){
  let v=Math.imul(seed^0x61c88647,k*2+1);
  v=Math.imul(v^(v>>>16),0x21f0aaad);
  v=Math.imul(v^(v>>>15),0x735a2d97);
  return ((v^(v>>>15))>>>0)||1;
}
const clone=o=>JSON.parse(JSON.stringify(o));
const WEAPONS=[
  {id:'blade',name:'照雪刀',kind:'近战 · 横斩',art:'月满长川',reach:121,arc:1.21,
   note:'连斩第三刀横扫一圈。闪身贴近后，出刀可追击。',fin:'回旋斩击两次，斩落周围飞矢。'},
  {id:'pike',name:'惊鸿枪',kind:'中距 · 贯穿',art:'白虹贯日',reach:207,arc:.37,
   note:'枪尖命中伤害提高 55%，让敌人留在白线末端。',fin:'朝前突进一段，沿枪路连续贯穿，重创敌人架势。'},
  {id:'bow',name:'听风弓',kind:'远程 · 蓄射',art:'万羽归林',reach:530,arc:.1,
   note:'点按速射，按住蓄力，满弦松手可穿透敌人。',fin:'锁定前方落点，四轮箭雨压制范围内的敌人。'},
  {id:'powder',name:'祝焰',kind:'火器师 · 连爆',art:'千灯破阵',reach:375,arc:.2,
   note:'按住普攻连发，第三炮命中后引爆周围。主动闪身或走位抵消后坐力。',fin:'沿瞄准方向依次爆开五枚火雷，压住敌人的进攻路线。'},
  {id:'marshal',name:'沈砚秋',kind:'女巡捕 · 穿射',art:'一线天',reach:710,arc:.08,
   note:'按住瞄准，蓄力到 70% 至 90% 之间松开，打出贯穿会心。过早或过晚只会普通射击。',fin:'一击贯穿整条直线，反弹沿途飞矢，随后后撤。'}
];
const DIFFICULTY=[
  {name:'初行',hp:1.05,damage:.90,speed:1.04,tell:1.10,parry:17,pace:1,limit:2,desc:'分批合围，金招可架。中场起提防朱印精锐。'},
  {name:'侠客',hp:1.19,damage:1.08,speed:1.13,tell:.99,parry:14,pace:.90,limit:3,desc:'箭手预判走位，精锐提前登场，首领怒后追加追击。'},
  {name:'修罗',hp:1.36,damage:1.29,speed:1.22,tell:.92,parry:12,pace:.79,limit:3,desc:'侧翼夹击，铁角截路，首领从第一轮起就会追击。'},
  {name:'绝境',hp:1.54,damage:1.49,speed:1.32,tell:.85,parry:10,pace:.70,limit:4,desc:'每阵加一波。精锐轮番压阵，四路同时出手，守将变招更快。'}
];
const MODES=[
  {name:'闯三关',note:'踏过九阵，夺回三枚鹤印。每局敌阵和武诀都会变化。'},
  {name:'每日一战',note:'今日敌阵与武诀固定，使用侠客难度。可反复挑战。'},
  {name:'连战三将',note:'直面三位守将。每胜一将，连续选两本武诀。'}
  ,{name:'问影塔',note:'层数无尽。敌影会复演你的招式，金色轨迹可招架。'}
];
const SETS=[
  {name:'丹凤',effect:'普攻和绝技伤害提高 18%',ink:'#ff9c71'},
  {name:'金虎',effect:'招架反击额外削去 40 点架势',ink:'#ffd474'},
  {name:'游龙',effect:'每次闪身后 1.5 秒内伤害提高 35%',ink:'#75efcf'},
  {name:'青莲',effect:'每阵开始时回复 12 点气血',ink:'#8ed8ff'}
];
// Order is stable for saved games. Two different pages from a school activate its set.
const BOOKS=[
  ['燎原','普攻附带灼烧，2 秒内再造成 20 点伤害。'],
  ['借火','对灼烧中的敌人伤害提高 32%。绝技也能点燃。'],
  ['折锋','第三击或满弦伤害提高 55%。'],
  ['余烬','击败敌人时爆开火环，对附近敌人造成 42 点伤害。'],
  ['逐鹿','敌人气血低于 35% 时，对其伤害提高 45%。'],
  ['破军','普攻命中 4 次，下一击追加一道穿透剑气。'],
  ['回刃','招架成功后，打出一道回旋刃，波及身边的敌人。'],
  ['金鸣','招架窗口延长 0.07 秒，失手冷却缩短 0.18 秒。'],
  ['震骨','普攻削减的架势提高 65%，破防更快。'],
  ['乘隙','敌人架势崩溃时，受到的伤害从 1.45 倍变为 2 倍。'],
  ['饮泉','招架成功回复 5 点气血，每阵最多回复 25 点。'],
  ['飞星','招架额外获得 20 点气，反弹的飞矢伤害翻倍。'],
  ['轻燕','闪身上限增加到 3 次，立即补满次数。'],
  ['乘风','移速提高 14%，闪身恢复快 25%。'],
  ['留影','每次闪身在起点留下残影，稍后炸开，造成 36 点伤害。'],
  ['穿林','闪身穿过敌人时造成 28 点伤害，并削去 24 点架势。'],
  ['流霞','极限闪避后，附近敌人缓速 2 秒。'],
  ['惊雷','极限闪避后，下一击追加 60 点伤害。'],
  ['长生','气血上限增加 32，立即回复 32 点。'],
  ['息壤','每阵前两次受伤，伤害减半。'],
  ['清露','每阵击败前 4 名敌人，各回复 4 点气血。'],
  ['归元','普攻命中额外获得 4 点气。'],
  ['潮生','绝技伤害提高 38%，释放后返还 20 点气。'],
  ['涅槃','本局首次气血耗尽时复起，回复 35 点气血。']
].map(([name,text],id)=>({name,text,id,set:Math.floor(id/6)}));
const has=(s,id)=>s.books.includes(id);
const countSet=(s,k)=>s.books.reduce((n,id)=>n+(BOOKS[id].set===k),0);
const pair=(s,k)=>countSet(s,k)>=2;
const guardTime=s=>DIFFICULTY[s.diff].parry+(has(s,7)?4:0);
const maxDash=s=>has(s,12)?3:2;
const dashCd=s=>has(s,13)?57:76;
const maxStages=s=>s.mode===3?Infinity:s.mode===2?3:9;
const isBoss=i=>i%3===2;
const chapter=i=>Math.floor(i/3);
const STAGES=[
  ['照水台','枫林伏兵','先近身解决弓手，别让他隔岸放箭。'],
  ['栖霞关','铁骑惊秋','冲锋会锁定直线，向两侧闪开。'],
  ['落枫岭','山君 · 裂岳','金光护身后，招架或极限闪避两次，击碎虎印。'],
  ['听雪渡','风雪障目','紫衣祭司会封路，先找她的踪迹。'],
  ['寒梅庭','盾阵藏锋','绕到盾卫身后，或招架盾击击破正面防御。'],
  ['断流崖','寒螭 · 霜河','踏亮两座玉阵破冰。冰环中空，贴近龙身可以避开。'],
  ['烽烟道','追命夜行','刺客隐身后会从侧翼接近，小心红圈。'],
  ['焚天阙','金甲合围','用绝技打开缺口，别站在两条火线上。'],
  ['长明殿','烬侯 · 断羽','敌影会复演你的招式。弹反敌影或与己方影子合击破印。']
];
// Row order also indexes the hand-drawn atlases. Distances are simulation units.
const FOES=[
  ['绯刃',85,84,17,84,70,'横刀近斩，金光收拢时招架。'],
  ['鹰弓',67,74,16,400,58,'拉开距离射箭。招架可将箭反弹给射手。'],
  ['铁角',158,70,24,345,105,'蓄势后直线冲撞，向侧面移动。'],
  ['狐祝',88,66,18,405,68,'在脚下布阵，离开红圈后追击。'],
  ['玄盾',138,69,21,104,98,'正面格挡，绕背、招架或绝技都能破局。'],
  ['影镰',96,115,17,174,78,'短暂潜行后飞扑，再横扫身边。'],
  ['山君',2010,110,35,350,304,'扑击接近身爪扫。护印后会二段扑击。招架或极限闪避两次破印。'],
  ['寒螭',2720,90,34,438,348,'扇形冰矢、落冰与冰环交替。现身踩亮两处玉阵，影子也能代劳。'],
  ['烬侯',3440,115,35,364,385,'长戟连舞后降下火墙。弹反敌影，或和自己的影子打出两次合璧。']
].map(([name,hp,speed,r,range,poise,note],id)=>({name,hp,speed,r,range,poise,note,id,boss:id>5}));
const WAVES=[
  [[0,0],[1,0]],
  [[2,0],[0,1,2]],
  [[6]],
  [[3,1,0],[0,2,3]],
  [[4,1,3],[4,0,1,2]],
  [[7]],
  [[5,4,1],[5,2,3,0]],
  [[1,5,2,4],[2,3,0,5],[4,1,3,5]],
  [[8]]
];
const VARIANTS=[
  [[0,1],[0,1,0]],
  [[1,2],[2,2,0]],
  [[6]],
  [[3,2],[3,1,1,0]],
  [[4,2,0],[1,4,4,3]],
  [[7]],
  [[3,5,2],[5,4,5,1]],
  [[4,2,3,0],[3,3,1,5],[5,2,1,2]],
  [[8]]
];
// 一行一阵，每个数是一波在场战士的目标数量。两套种子阵型都保留原领兵兵种。
const COLUMNS=[[3,3,3],[3,4,4],[],[4,4,4],[4,5,5],[],[5,5,5],[5,5,5,5],[]];
const RESERVES=[[0,0,1],[2,0,1,0],[],[0,3,1,2],[0,4,1,2,3],[],[5,0,4,1,2,3],[2,5,4,3,1,0],[]];
function formation(stage,diff){
  if(isBoss(stage))return [];
  const sizes=COLUMNS[stage].map((n,i)=>n+(diff>0?1:0)+(diff>=2&&i%2===0?1:0));
  if(diff===3)sizes.push(sizes[0]);
  return sizes;
}
function troops(diff){
  return COLUMNS.reduce((n,_,i)=>n+formation(i,diff).reduce((a,b)=>a+b,0),0);
}
function reinforce(s){
  const plan=formation(s.stage,s.diff),pool=RESERVES[s.stage],seed=s.waves;
  if(s.mode===3){
    // 问影塔每轮九层后再加一组，限制单波和屏幕拥挤程度。
    plan.splice(0,Math.max(0,plan.length-1-Math.min(2,Math.floor(s.cleared/9))));
  }
  const rotation=Math.floor(rnd(s)*pool.length);
  s.waves=plan.map((n,i)=>{
    const row=seed[i%seed.length].slice(0,n);
    for(let j=rotation+i*2;row.length<n;j++){
      const type=pool[j%pool.length];
      if(type===3&&row.includes(3)||type===4&&row.includes(4))continue;
      row.push(type);
    }
    return row;
  });
}
function isElite(s,i){
  return !s.practice&&!isBoss(s.stage)&&i===0&&(s.diff>0||s.stage>=3)&&
    (s.wave===s.waves.length-1||s.diff>=2&&s.wave===0||s.diff===3&&s.wave%2===0);
}
// 已经起手的敌人优先。其余敌人继续走位，避免将整屏预警叠在同一帧。
function attackSlot(s,e){
  if(s.practice||e.type>=6)return true;
  const d=DIFFICULTY[s.diff];
  let active=0;
  for(const b of s.enemies){
    if(b.hp<=0||!b.move)continue;
    if(++active>=d.limit||b.move.max-b.move.life<12-s.diff*2)return false;
  }
  return true;
}
function aimAhead(p,frames){
  return bound(at(p.x+frames*(p.vx||0),p.y+frames*(p.vy||0)));
}

const LESSON=[
  ['走位','移动到青色光圈里。'],
  ['出手','用普攻命中三次。弓可以点按速射。'],
  ['招架','站进金色扇面，等金光收拢时招架。'],
  ['闪身','留在红圈内，等边线亮起再闪身穿过。'],
  ['绝技','气已蓄满，朝陪练释放绝技。'],
  ['唤影','按下唤影，刚才的走位和进攻会重现。'],
  ['易位','影子消散前，再按同一个键，与影子换位。']
];
const events=(s,type,data={})=>{s.events.push({type,...data})};
const effect=(s,type,o,data={})=>events(s,type,{...pos(o),...data});
const pop=(s,o,text,color='#ffe097')=>effect(s,'text',o,{text,color});
function create({weapon=0,diff=0,mode=0,seed=1,practice=false,deck=[],rival=null,seal=0}={}){
  const s={rev:1,deck:practice?[]:clone(deck.filter(validClip).slice(0,3)),slot:0,rival:validClip(rival)?clone(rival):null,
    seal:practice||mode===1?0:seal,used:null,echo:null,mirror:null,track:[],moves:[],highlight:null,weapon,diff:practice?0:mode===1?1:diff,mode:practice?0:mode,
    seed:(seed>>>0)||1,rng:1,practice,phase:'fight',step:0,tick:0,elapsed:0,serial:1,stage:0,cleared:0,
    p:{hp:120,max:120,qi:25,r:13,dir:0},books:[],rolls:2,choices:[],draft:0,bounty:false,revived:false,
    stats:{echoes:0,swaps:0,links:0,mirrorBreaks:0,kills:0,parries:0,evades:0,breaks:0,streak:0,combo:0,damage:0,arts:0,hits:0,attacks:0,noHit:0,wagers:0,score:0},
    events:[],cause:'',freeze:0};
  enter(s);
  return s;
}
// Props never intercept projectiles or block feet. Only a real strike can spend one.
function objectsFor(s){
  if(s.practice===true)return [];
  const k=chapter(s.stage),j=s.stage%3,flip=(s.seed+s.cleared)%2;
  const ids=[[3,1],[7,3],[10,10]][k];
  const coords=[[[296,213],[813,451]],[[192,413],[873,232]],[[173,224],[944,453]]][j];
  return coords.map(([x,y],n)=>({id:ids[n],x,y:flip?660-y:y,spent:false}));
}
function trigger(s,z){
  for(const o of s.objects||[]){
    if(o.spent||!inside(z,o,29))continue;
    o.spent=true;
    const drum=o.id===1,bell=o.id===7,fire=o.id===10;
    effect(s,drum?'drum':bell?'bell':'shatter',o);
    effect(s,'clash',o,{r:fire?124:bell?193:63});
    if(drum){
      for(const e of s.enemies)if(e.hp>0&&!e.spawn)strike(s,e,12,62,'prop',{origin:o});
      pop(s,o,'鼓震 · 削势');
    }else if(bell){
      for(const b of s.shots)if(!b.friendly)reflect(s,b);
      for(const e of s.enemies)e.slow=Math.max(144,e.slow);
      pop(s,o,'霜钟 · 反矢缓敌','#b6eaff');
    }else if(fire){
      for(const e of s.enemies)if(distance(e,o)<168+e.r&&!e.spawn){
        e.burn=120;strike(s,e,84,38,'prop',{origin:o});
      }
      effect(s,'area',o,{zone:disc(o,168),source:'fire'});pop(s,o,'燎原','#ffc382');
    }else{
      qi(s,32);ink(s,22);pop(s,o,'气 +32 · 墨 +22','#9effdc');
    }
  }
}
function enter(s){
  s.stage=s.mode===2?s.cleared*3+2:s.cleared%9;
    s.objects=objectsFor(s);
  s.rng=seedFor(s.seed,s.cleared);
  s.track=[];s.moves=[];s.highlight=null;s.highlightScore=-1;s.echo=null;s.mirror=null;s.mirrorWait=s.mode===3?156:0;
  s.field=fieldFor(s,s.cleared,s.bounty);s.relic=null;s.beacon=0;s.ward=null;s.mark=null;s.pending=null;
  s.waves=clone((rnd(s)<.5?WAVES:VARIANTS)[s.stage]);
  if(s.practice)s.waves=[[]];
  else if(!isBoss(s.stage))reinforce(s);
  s.formedAt=0;
  if(s.bounty)s.waves[0].push(isBoss(s.stage)?1:[0,1,5][chapter(s.stage)]);
  s.enemies=[];s.shots=[];s.zones=[];s.events=[];s.freeze=0;s.wave=-1;
  s.next=15;s.phase='fight';s.roomTime=0;s.roomHits=0;s.roomKills=0;s.roomParry=0;s.choices=[];
  const p=s.p;
  Object.assign(p,{ink:Math.max(45,p.ink??100),swap:0,x:isBoss(s.stage)?294:W*.5,y:342,vx:0,vy:0,dir:0,face:1,walk:0,
    dash:maxDash(s),dashClock:0,evading:0,immune:0,exposed:0,guard:0,guardCd:0,
    attack:null,lock:0,chain:0,link:0,streak:0,qi:clamp(p.qi,0,100),charge:0,shotHeld:false,
    bonus:0,perfect:false,perfectDash:false,dashHit:[],combo:0,queued:null,hit:0,lastHit:0});
  if(pair(s,3))heal(s,12);
  if(!s.cleared&&s.seal===3){p.qi=100;p.max=96;p.hp=Math.min(p.max,p.hp)}
  if(s.practice){s.goal=at(738,328);s.next=-1}
}
function addFoe(s,type,x,y,index=0) {
  const f=FOES[type],dif=DIFFICULTY[s.diff];
  const elite=isElite(s,index),posture=s.practice?f.poise:Math.round(f.poise*(1.09+s.diff*.105)*(elite?1.24:1));
  const hp=s.practice?9999:Math.round(f.hp*dif.hp*(elite?1.32:1)*(s.mode===3?1+s.cleared*.061:1)*(f.boss?(s.diff===0?.94:1):(1+s.stage*.078)));
  const e={type,x,y,r:f.r,id:s.serial++,hp,max:hp,elite,posture,poise:posture,dir:angle({x,y},s.p),face:1,
    cd:(s.practice?24:18)+index*(11-s.diff),spawn:s.practice?0:24,hit:0,stun:0,break:0,slow:0,burn:0,recover:0,
    step:0,enraged:false,move:null,last:null,flash:0,walk:0,speed:0,blink:0};
  bound(e);s.enemies.push(e);return e;
}
function spawn(s){
  s.wave++;s.next=-1;s.formedAt=s.roomTime;
  const list=s.waves[s.wave],start=rnd(s)*TAU;
  for(let i=0;i<list.length;i++){
    const type=list[i];
    let a=start+TAU*i/list.length,o;
    for(let n=0;n<24;n++,a+=.62){
      o=type>5?at(798,335):at(560+414*Math.cos(a),330+185*Math.sin(a));
      if(distance(o,s.p)>195&&s.enemies.every(e=>distance(o,e)>99))break;
    }
    if(distance(o,s.p)<120)o=at(s.p.x<560?959:161,334);
    const e=addFoe(s,type,o.x,o.y,i);
    if(s.field===2&&i===0&&s.mark==null)s.mark=e.id;
    if(e.elite)pop(s,e,'精锐','#ffc29d');
    if(type>5)events(s,'boss',{id:type});
    effect(s,'spawn',e,{r:e.r+12});
  }
  if(!isBoss(s.stage))events(s,'wave',{current:s.wave+1,total:s.waves.length});
}
function offer(s,reroll=false){
  const last=s.choices, t={rng:seedFor(s.seed,137+s.cleared*37+s.draft*7+s.rolls)};
  let pool=BOOKS.filter(b=>!has(s,b.id)&&(!reroll||!last.includes(b.id))).map(b=>b.id);
  const take=arr=>arr[Math.floor(rnd(t)*arr.length)];
  const add=id=>{s.choices.push(id);pool=pool.filter(i=>i!==id)};
  s.choices=[];
  const synergies=pool.filter(id=>countSet(s,BOOKS[id].set)===1);
  if(synergies.length)add(take(synergies));
  while(s.choices.length<3)add(take(pool));
}
function reroll(s){
  if(s.phase!=='pick'||!s.rolls)return false;
  s.rolls--;offer(s,true);return true;
}
function pick(s,id,bounty=false){
  if(s.phase!=='pick')return false;
  if(id===-1){
    if(s.p.hp>=s.p.max)return false;
    heal(s,40);
  }else{
    if(!s.choices.includes(id)||has(s,id))return false;
    if(s.books.length===8){
      if(s.books.shift()===18){s.p.max-=32;s.p.hp=Math.min(s.p.hp,s.p.max)}
    }
    s.books.push(id);
    if(id===18){s.p.max+=32;heal(s,32)}
    if(id===12)s.p.dash=maxDash(s);
  }
  if(--s.draft>0)offer(s);
  else{s.bounty=!!bounty;enter(s)}
  return true;
}
function clearRoom(s){
  s.cleared++;s.p.charge=0;s.p.shotHeld=false;s.p.queued=null;
  if(!s.roomHits)s.stats.noHit++;
  if(s.bounty){s.rolls++;s.stats.wagers++;heal(s,25)}
  s.stats.score+=500+(s.roomHits?0:350)+(s.bounty?450:0)+Math.max(0,360-Math.floor(s.roomTime/10));
  s.shots=[];s.zones=[];s.freeze=0;
  if(s.cleared===maxStages(s)){s.phase='won';events(s,'won');return}
  const regained=isBoss(s.stage)?22:8;
  heal(s,regained);
  s.phase='pick';s.draft=s.mode===2?2:1;
  offer(s);events(s,'cleared');
}
function heal(s,value){
  const p=s.p,n=Math.min(p.max-p.hp,value);
  if(n>0){p.hp+=n;pop(s,p,'+'+n,'#a1ffd4')}
}
function qi(s,n){const p=s.p,last=p.qi;p.qi=clamp(p.qi+n,0,100);if(last<100&&p.qi===100)events(s,'ready')}
function choose(s,dir){
  // Explicit mouse/stick direction wins. With keyboard or quick taps only, assist the nearest target.
  if(Number.isFinite(dir))return dir;
  let target,dist=Infinity;
  for(const e of s.enemies){
    if(e.hp<=0||e.spawn>8)continue;
    const d=distance(s.p,e);
    if(d<dist){dist=d;target=e}
  }
  return target?angle(s.p,target):s.p.dir;
}
function lineDist(a,b,o){
  const ux=dx(a,b),uy=dy(a,b);
  const t=clamp((ux*dx(a,o)+uy*dy(a,o))/(ux*ux+uy*uy||1),0,1);
  return Math.hypot(dx(a,o)-t*ux,dy(a,o)-t*uy);
}
// The same zone data is both drawn and hit-tested. The combat marker is the center of the player.
function inside(z,o,r=0){
  const d=distance(z,o);
  switch(z.shape){
    case 'sector':return d<=z.r+r&&(d<=r||delta(angle(z,o),z.a)<=z.arc+Math.asin(Math.min(1,r/(d||1))));
    case 'ring':return d>=z.inner-r&&d<=z.r+r;
    case 'lane':return lineDist(z,z.to,o)<=z.r+r;
    case 'disc':return d<=z.r+r;
  }
  return false;
}
const sector=(o,a,r,arc)=>({...pos(o),shape:'sector',a,r,arc});
const disc=(o,r)=>({...pos(o),shape:'disc',r});
const lane=(o,to,r)=>({...pos(o),shape:'lane',to,r});
const ring=(o,inner,r)=>({...pos(o),shape:'ring',inner,r});

// 影谱 stores poses at 20 Hz and the actual release frame of every move at 60 Hz.
// It carries no player stats, game objects, scripts, personal data or rewards.
const LEN=180, MEMORY=1200;
const SEALS=[
  ['双鹤','影子在目标背后出手。前后夹击，适合近战。','出师即得'],
  ['同袍','影子在身旁并肩出手，合击的时间窗口增加 0.2 秒。','打出 5 次合击'],
  ['移星','易位后旧位置爆出剑气，飞矢转向敌人。','成功易位 5 次'],
  ['赤心','开场满气，绝技耗尽气后 3 秒内普攻伤害提高 30%。生命上限减 24。','首次击败烬侯']
];
const FIELDS=[
  ['常阵','没有额外机关。'],
  ['飞火','脚下会落下火雨，离开红圈。'],
  ['夺令','先击破头顶有令旗的敌人，其他人受到的伤害减半。'],
  ['风墙','横穿战场的风墙留有缺口，也可迎面闪过。'],
  ['引泉','站进玉色泉眼 0.7 秒，回复 12 点气血和 20 点墨。']
];
function fieldFor(s,stage,bounty){
  if(s.practice||stage===0&&!bounty&&s.mode!==3)return 0;
  const boss=isBoss(s.mode===2?stage*3+2:stage%9);
  const pool=bounty?(boss?[1,3]:[1,2,3]):s.mode===3?[1,3,4]:[0,4];
  return pool[seedFor(s.seed,stage+70)%pool.length];
}
function ink(s,value){
  s.p.ink=clamp(s.p.ink+value,0,100);
}
function pose(s){
  const p=s.p;
  if(p.hit>7)return 15;
  if(p.evading>0)return 14;
  if(p.guard>0)return 12;
  if(p.charge>0)return p.charge>7?6:5;
  const a=p.attack;
  if(a){
    if(a.art)return a.age<5?10:a.age<14?9:11;
    if(s.weapon>=2)return a.art?10:a.age<=3?6:a.age<=8?7:4;
    if(a.n===0)return a.age<a.wind?5:a.age<a.wind+5?6:7;
    if(a.n===1)return a.age<a.wind?8:a.age<a.wind+5?9:13;
    return a.age<a.wind?10:a.age<a.wind+6?11:8;
  }
  return p.walking?[0,1,2,3][Math.floor(p.walk/7)%4]:4;
}
function remember(s,kind,a,n=0,k=0){
  const p=s.p;
  s.moves.push([s.roomTime,kind,Math.round(p.x),Math.round(p.y),Math.round(a*100),n,k]);
}
function record(s){
  const p=s.p, t=s.roomTime;
  if(t%3===1){
    s.track.push([t,Math.round(p.x),Math.round(p.y),Math.round(p.dir*100),pose(s),p.face]);
    while(s.track.length>MEMORY/3)s.track.shift();
    while(s.moves.length&&s.moves[0][0]<s.track[0][0])s.moves.shift();
  }
  if(t%15===0||s.phase!=='fight')bookmark(s);
}
function bookmark(s){
  const from=s.roomTime-LEN+1;
  let points=0,kinds=0;
  for(let i=s.moves.length-1;i>=0;i--){
    const m=s.moves[i];
    if(m[0]<from)break;
    points+=([2,4,1,7][m[1]]||0)+(m[1]===0&&m[5]===2?2:0);
    kinds|=1<<m[1];
  }
  points+=(kinds&2?2:0)+(kinds&4?1:0);
  if(points>s.highlightScore){
    const clip=cut(s);
    if(clip){s.highlight=clip;s.highlightScore=points}
  }
}
function cut(s,end=s.roomTime){
  if(!s.track.length)return null;
  const start=Math.max(s.track[0][0],Math.min(end,s.roomTime)-LEN+1);
  const moves=s.moves.filter(a=>a[0]>=start&&a[0]<=end);
  if(!moves.some(a=>a[1]===0||a[1]===3))return null;
  const poses=s.track.filter(p=>p[0]>=start-2&&p[0]<=end);
  if(!poses.length)return null;
  const shifted=a=>[Math.max(0,a[0]-start),...a.slice(1)];
  return {v:1,w:s.weapon,path:poses.map(shifted),moves:moves.map(shifted)};
}
function validClip(c){
  if(!c||c.v!==1||![0,1,2,3,4].includes(c.w)||!Array.isArray(c.path)||!Array.isArray(c.moves)||
     !c.path.length||c.path.length>61||!c.moves.length||c.moves.length>36)return false;
  let t=-1, strikes=-40, arts=0, dash=-16,guards=-12;
  for(const a of c.path){
    if(!Array.isArray(a)||a.length!==6||!a.every(Number.isInteger))return false;
    const [time,x,y,d,frame,face]=a;
    if(time<=t||time>=LEN||x<left||x>right||y<top||y>bottom||Math.abs(d)>320||
       frame<0||frame>15||Math.abs(face)!==1)return false;
    t=time;
  }
  t=-1;
  for(const m of c.moves){
    if(!Array.isArray(m)||m.length!==7||!m.every(Number.isInteger))return false;
    const [time,f,x,y,d,n,k]=m;
    if(time<t||time<0||time>=LEN||x<left||x>right||y<top||y>bottom||Math.abs(d)>320||
       f<0||f>3||n<0||n>2||k<0||k>40)return false;
    // 贴身弹反会消掉上一击的收招。保留真实的反击连段，仍拒绝无招架的高速重复攻击。
    if(f===0){if(time-strikes<5&&!(guards>strikes&&guards<time))return false;strikes=time}
    if(f===1){if(time-guards<1)return false;guards=time}
    if(f===2){if(time-dash<8)return false;dash=time}
    if(f===3&&++arts>3)return false;
    t=time;
  }
  return strikes>=0||arts>0;
}
function describe(c){
  const count=k=>c.moves.filter(m=>m[1]===k).length;
  const n=count(0),g=count(1),d=count(2),q=count(3);
  return {name:(q?'天翔':g?'回澜':d?'掠影':n>=6?'连星':'听雨')+['刀','枪','弓','炮','铳'][c.w],
    label:[[n,'击'],[g,'架'],[d,'闪'],[q,'绝']].filter(a=>a[0]).map(a=>a.join('')).join(' · ')};
}
function sample(c,t){
  const path=c.path;
  const i=clamp(Math.floor(t/3),0,path.length-1);
  const a=path[i],b=path[i+1]||a,f=clamp((t-a[0])/(b[0]-a[0]||1),0,1);
  return {x:a[1]+(b[1]-a[1])*f,y:a[2]+(b[2]-a[2])*f,dir:a[3]/100,pose:a[4],face:a[5]};
}
function transform(g,x,y){
  const u=x-g.baseX,v=y-g.baseY;
  return bound({x:g.ox+u*g.cos-v*g.sin,y:g.oy+v*g.cos+u*g.sin,r:13});
}
function ghostAt(g,time=g.time){
  const p=sample(g.clip,time),o=transform(g,p.x,p.y),dir=p.dir+g.rotate;
  return {...o,dir,pose:p.pose,face:Math.cos(dir)<0?-1:1};
}
function nearest(s,dir){
  let best=null,d=1e6;
  for(const e of s.enemies)if(e.hp>0){
    const k=distance(s.p,e)+210*delta(angle(s.p,e),dir);
    if(k<d){best=e;d=k}
  }
  return best;
}
function makeGhost(c,anchor,dir,hostile=false){
  const m=c.moves.find(m=>m[1]===0||m[1]===3);
  const rotate=dir-m[4]/100;
  // Trim long lead-ins, preserving a short anticipation before the opening attack.
    const start=Math.max(-60,Math.min(0,14-m[0]));
  return {clip:clone(c),time:-start-(hostile?42:0),rotate,ox:anchor.x,oy:anchor.y,
    baseX:m[2],baseY:m[3],cos:Math.cos(rotate),sin:Math.sin(rotate),
    hostile,swapped:false,blocked:0,guard:0,fade:0};
}
function currentClip(s){
  return s.deck[s.slot]||cut(s)||s.highlight;
}
function nextCard(s){
  if(s.deck.length)s.slot=(s.slot+1)%(s.deck.length+1);
}
function callGhost(s,aim){
  const p=s.p;
  if(s.echo){
    const g=s.echo;
    if(g.swapped)return;
    const o=ghostAt(g),old=pos(p);
    g.ox+=p.x-o.x;g.oy+=p.y-o.y;g.swapped=true;
    p.x=o.x;p.y=o.y;p.immune=Math.max(p.immune,15);p.swap=16;
    p.evading=0;p.hit=0;p.guard=0;cancel(p);
    effect(s,'warp',old,{to:pos(p)});pop(s,p,'易位','#95fdea');
    if(s.seal===2){
      friendly(s,disc(old,122),50,46,'echo');
      for(const b of s.shots)if(!b.friendly&&distance(old,b)<160)reflect(s,b);
    }
    s.stats.swaps++;
    if(s.practice===true&&s.step===6){s.phase='taught';events(s,'won')}
    return;
  }
  if(p.ink<100){pop(s,p,'墨未满');return}
  const c=currentClip(s);
  if(!c){pop(s,p,'先出招，再唤影');return}
  let a=choose(s,aim),o=offset(p,a+PI/2,48),target=nearest(s,a);
  if(target&&s.seal!==1){
    a=angle(target,p)+PI;
    o=bound(offset(target,a,[81,148,194,179,235][c.w]));
    a=angle(o,target);
  }
  s.echo=makeGhost(c,o,a);s.used=clone(c);
  if(s.slot<s.deck.length)s.slot=(s.slot+1)%s.deck.length;
  p.ink=0;s.stats.echoes++;
  effect(s,'summon',ghostAt(s.echo));
  if(s.practice===true&&s.step===5)s.step=6;
}
function ghostFire(s,g,m){
  const o=transform(g,m[2],m[3]),a=m[4]/100+g.rotate,w=g.clip.w;
  if(m[1]===1){g.guard=16;effect(s,'ward',o);return}
  if(m[1]===2){effect(s,'trail',o,{a,ghost:true});return}
  const fin=m[5]===2,power=m[6]/40;
  if(m[1]===3){
    const z=w===1||w===4?lane(o,offset(o,a,w===4?837:430),68):disc(w>=2?bound(offset(o,a,165)):o,193);
    friendly(s,z,74,52,'echo');return;
  }
  if(w===2){shoot(s,o,a,12,22+power*18,0,'echo',8,16,power>.95);return}
  if(w===3||w===4){firearm(s,o,a,w,fin,power,true);return}
  const z=w===1?lane(o,offset(o,a,212),39):fin?disc(o,140):sector(o,a,128,1.28);
  friendly(s,z,fin?33:22,20,'echo');
}
function enemyGhost(s,c){
  if(!c||s.mirror)return;
  const p=s.p,a=p.x<560?0:PI;
  const anchor=bound(offset(p,a,[92,140,228,197,266][c.w]));
  s.mirror=makeGhost(c,anchor,a+PI,true);
  effect(s,'phantom',anchor);events(s,'warning',{text:'敌影复招 · 招架可破'});
}
function stepGhost(s,g){
  if(!g)return;
  if(g.guard>0)g.guard--;
  for(const m of g.clip.moves){
    if(!g.hostile){
      if(m[0]===g.time)ghostFire(s,g,m);
    }else if(m[0]===g.time+36&&(m[1]===0||m[1]===3)){
      const o=transform(g,m[2],m[3]),a=m[4]/100+g.rotate,w=g.clip.w;
      const z=m[1]===3?disc(o,172):w===0?sector(o,a,136,1.33):lane(o,offset(o,a,w===1?232:552),w===1?38:19);
      hostile(s,z,36,m[1]===3?19:12,null,true,'镜中招',{ghost:true});
    }
  }
  g.time++;
  if(g.time>=LEN){
    if(g.hostile)s.mirror=null;
    else{
      s.echo=null;
      if(s.practice===true&&s.step===6){s.step=5;s.p.ink=100}
    }
  }
}
function drillClip(w){
  return {v:1,w,path:Array.from({length:60},(_,i)=>[3*i,460+Math.round(70*Math.sin(i/10)),320+Math.round(i*1.3),0,i%19<6?6:4,1]),
    moves:[[14,0,460,320,0,0,0],[42,0,508,334,0,1,0],[81,2,510,351,0,0,0],[112,0,421,366,0,2,40],[165,3,420,390,0,0,0]]};
}

// Damage, posture, and precise defense
function cancel(p){
  p.attack=null;p.lock=0;p.queued=null;p.charge=0;p.shotHeld=false;
}
function strike(s,e,dmg,poise,source,impact={}){
  if(e.hp<=0||e.spawn>0)return false;
  const p=s.p,stats=s.stats,own=source==='basic',echo=source==='echo';
  const blocked=e.type===4&&!e.break&&!e.stun&&delta(e.dir,angle(e,impact.origin||p))<1.43&&
     ['basic','echo','wave'].includes(source);
  const comboHit=own||source==='art'||source==='counter';
  if(blocked){
    dmg*=.22;poise*=.55;
    if(e.hit===0)pop(s,e,'挡','#afeeff');
  }
  if(own){
    if(has(s,8))poise*=1.65;
    if(has(s,2)&&impact.fin)dmg*=1.55;
    if(p.perfect){dmg+=60;p.perfect=false}
    if(s.seal===3&&p.fervor>0)dmg*=1.3;
  }
  if(e.break)dmg*=has(s,9)?2:1.45;
  if(has(s,1)&&e.burn>0)dmg*=1.32;
  if(has(s,4)&&e.hp/e.max<.35)dmg*=1.45;
  if(source==='art'&&has(s,22))dmg*=1.38;
  if(pair(s,0)&&(own||source==='art'))dmg*=1.18;
  if(pair(s,2)&&p.bonus>0)dmg*=1.35;
  if(s.field===2&&s.mark!=null&&e.id!==s.mark)dmg*=.5;
  if((own&&has(s,0))||(source==='art'&&has(s,1)))e.burn=120;
  if(own||echo||source==='art'||source==='counter'){
    const last=echo?e.lastPlayer:e.lastShade;
    if(last!=null&&s.tick-last<=(s.seal===1?25:13)&&s.tick>=(e.linkCd||0)){
      dmg+=47;poise+=38;stats.links++;stats.score+=45;
      e.linkCd=s.tick+16;effect(s,'link',e);pop(s,e,'合璧','#92ffe1');ink(s,12);
      if(e.type===8)crack(s,8);
    }
    if(echo)e.lastShade=s.tick;else e.lastPlayer=s.tick;
  }
  if(comboHit||echo){
    if(++p.streak>stats.streak)stats.streak=p.streak;
    p.combo=105;
  }
  if(e.type>=6&&s.ward){dmg*=.25;poise*=.34}
  const n=Math.max(1,Math.round(dmg));
  stats.damage+=Math.min(n,e.hp);
  e.hp-=n;e.hit=6;
  if((own||source==='counter')&&!blocked){
    if(own){
      stats.hits++;
      qi(s,(impact.fin?10:6)+(has(s,21)?4:0));ink(s,impact.fin?8:5);
      if(has(s,5)&&stats.hits%5===0)shoot(s,p,angle(p,e),12,43,0,'wave',16,32,true);
    }
    if(!s.practice)s.freeze=Math.max(s.freeze,impact.fin?3:1);
  }
  if(!e.break){
    e.poise-=poise;
    if(e.poise<=0&&e.hp>0){
      e.break=s.practice?76:Math.max(44,(e.type>=6?86:e.elite?62:71)-s.diff*6);e.move=null;e.recover=0;e.stun=e.break;e.poise=0;
      e.cd=14;stats.breaks++;stats.score+=55;ink(s,9);
      pop(s,e,'破势','#ffe595');effect(s,'break',e,{r:e.r});
    }
  }
  if(source!=='burn'||!s.practice)effect(s,'impact',e,{n,source,fin:!!impact.fin,blocked,tip:!!impact.tip});
  if(s.practice===true&&s.step===1&&stats.hits>=3){
    s.step=2;e.stun=0;e.break=0;e.cd=34;e.move=null;e.poise=e.posture||FOES[e.type].poise;
    p.attack=null;p.lock=0;
  }
  if(s.practice)e.hp=e.max;
  if(e.hp<=0){
    e.move=null;stats.kills++;s.roomKills++;stats.score+=e.type>5?800:100;
    if(s.mark===e.id){s.mark=null;events(s,'warning',{text:'令旗已破'})}
    effect(s,'defeat',e,{kind:e.type,face:e.face,r:e.r});
    if(has(s,20)&&s.roomKills<=4)heal(s,4);
    if(has(s,3))delayHit(s,disc(e,111),9,42,28,'fire');
    if(e.type>5)s.freeze=5;
  }
  return true;
}
function friendly(s,z,dmg,poise,source,fin=false){
  if(source==='art'||source==='echo'||source==='counter')trigger(s,z);
  effect(s,'area',z,{zone:z,source,fin});
  for(const e of s.enemies)if(inside(z,e,e.r))strike(s,e,dmg,poise,source,{fin,origin:z});
}
function delayHit(s,z,frames,damage,poise,source){
  s.zones.push({...z,life:frames,max:frames,damage,poise,source,good:true});
}
function reflect(s,b){
  const foe=s.enemies.find(e=>e.id===b.owner&&e.hp>0);
  const a=foe?angle(b,foe):b.a+PI;
  b.a=a;b.speed=10;b.damage=48*(has(s,11)?2:1);b.r=10;b.life=100;
  b.friendly=true;b.source='return';b.poise=48;b.pass=false;b.struck=[];
}
function deflect(s,e,obj){
  const p=s.p;
  p.immune=13;p.guard=0;p.guardCd=0;p.hit=0;p.lock=0;
  p.attack={age:0,wind:0,n:1,sent:true,end:11};p.dir=e?angle(p,e):p.dir;
  s.stats.parries++;s.stats.score+=60;s.roomParry++;
  qi(s,24+(has(s,11)?20:0));ink(s,28);
  s.freeze=4;effect(s,'clash',p);pop(s,p,'弹反','#ffecac');
  if(obj.ghost){
    s.mirror=null;s.stats.mirrorBreaks++;s.stats.score+=200;crack(s,8,2);
    s.zones.forEach(z=>{if(z.ghost)z.cancelled=true});
    ink(s,30);events(s,'warning',{text:'镜招已破'});
  }
  crack(s,6);
  if(has(s,10)&&s.roomParry<=5)heal(s,5);
  if(has(s,6))friendly(s,disc(p,158),46,24,'counter');
  if(e&&e.hp>0&&!obj.projectile){
    e.stun=Math.max(e.stun,e.type>5?19:34);e.move=null;
    strike(s,e,53,68+(pair(s,1)?40:0),'counter',{fin:true});
  }
  if(s.practice===true&&s.step===2){
    s.step=3;p.dash=maxDash(s);s.lessonDelay=48;
  }
}
function hurt(s,damage,e,parryable,name,obj={}){
  const p=s.p;
  if(s.phase!=='fight'||obj.cancelled)return false;
  if(p.evading>0){
    if(!p.perfectDash&&p.evading>=4){
      p.perfectDash=true;s.stats.evades++;s.stats.score+=52;crack(s,6);
      qi(s,20);ink(s,22);p.immune=Math.max(p.immune,16);s.freeze=2;
      effect(s,'perfect',p);pop(s,p,'掠影','#a4fffc');
      if(has(s,16))for(const f of s.enemies)if(distance(f,p)<285)f.slow=120;
      if(has(s,17))p.perfect=true;
    }
    return false;
  }
  if(p.guard>0&&parryable){deflect(s,e,obj);return true}
  if(p.immune>0)return false;
  if(parryable&&s.echo?.guard&&distance(ghostAt(s.echo),p)<125){
    s.echo.guard=0;effect(s,'clash',p);p.immune=10;return true;
  }
  if(s.practice){
    pop(s,p,s.practice===true?(s.step===2?'亮金时按招架':'红圈要闪'):'受击','#ffb89b');
    p.immune=19;return false;
  }
  let n=damage*DIFFICULTY[s.diff].damage*(s.mode===3?Math.min(3,1+s.cleared*.04):1);
  if(has(s,19)&&s.roomHits<2)n*=.5;
  n=Math.round(n);s.stats.combo=0;p.streak=0;
  s.roomHits++;p.hp=Math.max(0,p.hp-n);p.immune=37;p.hit=13;p.guard=0;cancel(p);
  s.freeze=3;effect(s,'wound',p,{n});s.cause=name;
  if(p.hp<=0){
    if(has(s,23)&&!s.revived){
      s.revived=true;heal(s,35);p.immune=130;events(s,'warning',{text:'涅槃 · 复起'});
    }else{s.phase='lost';events(s,'lost')}
  }
  return false;
}
function shoot(s,o,a,speed,damage,owner,source,r=7,poise=18,pass=false,fin=false){
  s.shots.push({...pos(o),a,speed,damage,owner,source,r,poise,pass,fin,
    friendly:owner===0,life:120,struck:[],projectile:true});
}
function firearm(s,o,a,w,fin,power,echo=false){
  const cannon=w===3;
  const dmg=cannon?(fin?36:21):fin?115:24+power*28;
  shoot(s,o,a,cannon?12:31,dmg*(echo?.55:1),0,echo?'echo':'basic',cannon?11:fin?14:8,cannon?17:fin?65:22,!cannon&&fin,fin);
  const b=s.shots[s.shots.length-1];
  b.kind=w;b.life=cannon?34:35;
  effect(s,cannon?'cannon':'rifle',o,{a,fin});
  if(!echo&&!cannon&&fin)pop(s,o,'会心','#92ffe1');
}
function fly(s,b){
  const old=pos(b);b.x+=Math.cos(b.a)*b.speed;b.y+=Math.sin(b.a)*b.speed;
  b.life--;
  if(b.friendly){
      trigger(s,lane(old,b,b.r));
    for(const e of s.enemies){
      if(e.spawn||e.hp<=0||b.struck.includes(e.id)||lineDist(old,b,e)>e.r+b.r)continue;
      if(strike(s,e,b.damage,b.poise,b.source,{fin:b.fin,origin:old}))b.struck.push(e.id);
      if(!b.pass){b.life=0;break}
    }
  }else if(lineDist(old,b,s.p)<s.p.r+b.r){
    const e=s.enemies.find(e=>e.id===b.owner);
    if(hurt(s,b.damage,e,true,'飞矢',b))reflect(s,b);
    else b.life=0;
  }
  if(b.x<left-28||b.x>right+28||b.y<top-25||b.y>bottom+25)b.life=0;
  if(b.kind===3&&b.fin&&b.life<=0){
    const z=disc(b,111);
    trigger(s,z);
    if(s.practice!==true)friendly(s,z,b.source==='echo'?20:39,27,'fire');
  }
}
// Tap timing matters. Buffered inputs expire after 8 frames, so no queued move plays late.
function beginAttack(s,dir,charge=0){
  const p=s.p,w=s.weapon,chain=w===4?(charge>=28&&charge<=36?2:0):w===2?(charge>=39?2:0):p.link>0?(p.chain+1)%3:0;
  const wind=w>=2?0:w===1?[5,6,9][chain]:[4,5,8][chain];
  const end=w===3?(chain===2?25:12):w===4?19:w===2?13:w===1?[20,21,29][chain]:[17,18,26][chain];
  p.chain=chain;p.dir=choose(s,dir);p.link=end+26;p.lock=end;p.queued=null;p.charge=0;
  p.attack={age:0,wind,end,n:chain,sent:false,charge,a:p.dir};
  s.stats.attacks++;
}
function release(s,a){
  const p=s.p,w=s.weapon,n=a.n,fin=n===2;
  a.sent=true;
  if(w<2)nudge(p,a.a,w===1?(fin?24:9):(fin?19:12));
  remember(s,0,a.a,n,a.charge);
  if(w===3||w===4){
    firearm(s,p,a.a,w,fin,a.charge/40);
    nudge(p,a.a+PI,w===3?(fin?26:8):fin?19:5);return;
  }
  if(w===2){
    const power=a.charge/40;
    effect(s,'loose',p,{a:a.a,fin});
    shoot(s,p,a.a,12+power*5,19+power*power*59,0,'basic',fin?13:8,fin?51:14,fin,fin);
    nudge(p,a.a+PI,fin?14:4);
    return;
  }
  const z=w===1?lane(p,offset(p,a.a,fin?219:201),fin?41:29):
    fin?disc(p,146):sector(p,a.a,123,1.24);
  effect(s,'swing',p,{zone:z,a:a.a,n,fin,w});
  trigger(s,z);
  for(const e of s.enemies){
    if(!inside(z,e,e.r))continue;
    const tip=w===1&&distance(p,e)>136;
    const dmg=(w===1?[27,29,45][n]:[33,35,58][n])*(tip?1.55:1);
    strike(s,e,dmg,(fin?36:17)+(tip?12:0),'basic',{fin,tip,origin:pos(p)});
  }
}
function ultimate(s,aim){
  const p=s.p,w=s.weapon;
  if(p.qi<100){pop(s,p,'气未满');return}
  cancel(p);p.guard=0;p.evading=0;
  p.dir=choose(s,aim);p.immune=32;p.qi=has(s,22)?20:0;p.lock=23;p.fervor=180;
  p.attack={age:0,end:23,art:true,sent:true};
  s.stats.arts++;s.freeze=4;remember(s,3,p.dir);
  effect(s,'ultimate',p,{a:p.dir,w});const a=p.dir;
  if(w===0){
    friendly(s,disc(p,201),93,52,'art',true);
    delayHit(s,disc(p,226),12,93,52,'art');
    for(const b of s.shots)if(!b.friendly&&distance(p,b)<238)b.life=0;
  }else if(w===1){
    const z=lane(p,offset(p,a,494),77);
    friendly(s,z,122,92,'art',true);
    delayHit(s,z,10,104,88,'art');nudge(p,a,240);
  }else if(w===3){
    for(let j=0;j<5;j++)delayHit(s,disc(offset(p,a,65+j*99),127),3+j*6,93,43,'art');
  }else if(w===4){
    const z=lane(p,offset(p,a,1100),61);
    for(const b of s.shots)if(!b.friendly&&inside(z,b,13))reflect(s,b);
    friendly(s,z,232,142,'art',true);nudge(p,a+PI,94);
    effect(s,'rifle',p,{a,fin:true});
  }else{
    const enemy=nearest(s,a);
    const target=bound(offset(p,a,enemy?Math.min(distance(p,enemy),595):225));
    for(let i=0;i<4;i++)delayHit(s,disc(target,150),3+i*9,53,27,'art');
  }
  if(s.practice===true&&s.step===4){s.step=5;p.ink=100}
}
function dodge(s,c){
  const p=s.p;
  if(p.dash<=0||p.evading)return;
  const move=Math.hypot(c.x||0,c.y||0)>.12;
  const a=move?Math.atan2(c.y,c.x):Number.isFinite(c.aim)?c.aim:p.dir;
  cancel(p);p.guard=0;p.evading=12;p.immune=Math.max(p.immune,14);
  p.dash--;p.dashDir=a;p.perfectDash=false;p.dashHit=[];p.bonus=90;
  p.dir=a;remember(s,2,a);effect(s,'trail',p,{a});
  if(has(s,14))delayHit(s,disc(p,107),25,36,21,'echo');
  if(!s.practice&&[...s.zones,...s.enemies.map(e=>e.move)].some(z=>z&&!z.good&&z.life<=11&&inside(z,p)))hurt(s,0,null,false,'');
  if(s.practice===true&&s.step===3&&s.zones.some(z=>z.lesson&&z.life<=19&&inside(z,p,18))){
    s.step=4;s.zones=[];p.qi=100;
  }
}
// 仍须玩家亲自按防御。只对已显示、即将命中自己的不可招架招式借用闪身。
function redAlert(s){
  if(s.p.dash<=0||s.p.evading)return false;
  const imminent=z=>z&&!z.good&&!z.cancelled&&z.parryable===false&&z.life>0&&z.life<=14&&inside(z,s.p);
  return s.zones.some(imminent)||s.enemies.some(e=>e.hp>0&&imminent(e.move));
}
function controls(s,c){
  const p=s.p,school=s.practice===true;
  for(const key of ['hit','swap','immune','bonus','guard','guardCd','lock','link','combo','fervor'])
    if(p[key]>0)p[key]--;
  if(!p.combo)p.streak=0;
  if(p.dash<maxDash(s)&&++p.dashClock>=dashCd(s)){p.dash++;p.dashClock=0}
  if(s.practice==='dojo'){p.qi=100;p.ink=100;p.dash=maxDash(s)}
  if(p.queued&&--p.queued.life<=0)p.queued=null;
  if(c.cycle)nextCard(s);
  if(c.echo&&(!school||s.step>=5))callGhost(s,c.aim);
  if((c.dash||c.defend&&redAlert(s))&&(!school||s.step>=3))dodge(s,c);
  else if((c.guard||c.defend)&&p.guardCd===0&&!p.evading&&(!school||s.step>=2)){
    cancel(p);p.guard=guardTime(s);p.guardCd=has(s,7)?32:43;
    p.dir=choose(s,c.aim);remember(s,1,p.dir);effect(s,'ward',p);
  }else if(c.art&&!p.evading&&(!school||s.step>=4))ultimate(s,c.aim);
  if(p.evading){
    nudge(p,p.dashDir,p.evading>3?13.5:8);
    if(has(s,15))for(const e of s.enemies)if(!p.dashHit.includes(e.id)&&distance(p,e)<e.r+30){
      strike(s,e,28,24,'step');p.dashHit.push(e.id);
    }
    p.evading--;p.walking=false;p.vx=p.vy=0;
  }else{
    const repeat=c.held&&(s.weapon===3||c.simple&&!p.lock&&!p.guard&&!p.shotHeld&&s.weapon!==4);
    if((c.attack||repeat)&&(!school||s.step===1||s.step>=5))p.queued={life:9,dir:c.aim??null};
    if(p.queued&&!p.guard&&!p.lock&&p.hit<8){
      if(s.weapon===2||s.weapon===4){p.shotHeld=true;p.queued=null}
      else beginAttack(s,p.queued.dir);
    }
    if(p.shotHeld){
      p.charge=Math.min(40,p.charge+1);p.dir=choose(s,c.aim);
      if(!c.held||c.simple&&s.weapon===2&&p.charge===40){p.shotHeld=false;beginAttack(s,p.dir,p.charge)}
    }
    const a=p.attack,x=c.x||0,y=c.y||0,magnitude=Math.hypot(x,y);
    if(a){
      if(!a.sent&&a.age>=a.wind)release(s,a);
      if(++a.age>=a.end)p.attack=null;
    }
    const speed=4.16*(has(s,13)?1.14:1)*(p.guard?.32:p.charge?.7:a?(a.art?.16:.59):1);
    p.walking=magnitude>.12;
    p.vx=p.vy=0;
    if(p.walking){
      const v=speed/Math.max(1,magnitude);
      const x0=p.x,y0=p.y;
      p.x+=x*v;p.y+=y*v;bound(p);p.walk+=speed*.31;
      p.vx=p.x-x0;p.vy=p.y-y0;
      if(!a&&!p.guard&&!p.charge&&!Number.isFinite(c.aim))p.dir=Math.atan2(y,x);
    }
    if(!a&&!p.guard&&Number.isFinite(c.aim))p.dir=c.aim;
  }
  if(Math.abs(Math.cos(p.dir))>.07)p.face=Math.cos(p.dir)<0?-1:1;
}

// All hostile attacks commit to their displayed area before damage.
function hostile(s,z,life,damage,owner,parryable,name,opts={}){
  const zone={...z,life,max:life,damage,owner:owner?.id||0,parryable,name,...opts};
  s.zones.push(zone);return zone;
}
function wind(s,e,zone,name,frames,damage,parryable,kind='hit',extra={}){
  const time=Math.max(24,Math.round(frames*(s.practice?1.22:DIFFICULTY[s.diff].tell)*(e.enraged?.88:e.elite?.96:1)));
  if(e.elite)damage=Math.round(damage*1.18);
  e.move={...zone,name,life:time,max:time,damage,parryable,kind,...extra};
  e.speed=0;
  effect(s,'warn',e,{parryable,kind});
}
function prepare(s,e){
  const p=s.p,d=distance(e,p),n=e.step++,rage=e.enraged;
  // 预测只取亮招前一帧的移动方向。出招后绝不修正预警位置。
  const lead=s.practice?0:e.type===1?Math.min(18,s.diff*5+(e.elite?5:0)):
    (e.type===2||FOES[e.type].boss)&&s.diff>=2?Math.min(11,s.diff*3):0;
  const a=angle(e,lead?aimAhead(p,lead):p);
  const pursuit=s.diff>=2||s.diff===1&&rage;
  const trail=(r,delay,name)=>{
    const aim=aimAhead(p,16+s.diff*4);
    hostile(s,disc(aim,r),e.move.max+delay,15+s.diff,e,false,name,{follow:true});
  };
  const swipe=(r,arc,time,dmg,name)=>wind(s,e,sector(e,a,r,arc),name,time,dmg,true);
  const charge=(r,length,time,dmg,name)=>{
    const to=bound({...offset(e,a,Math.min(length,d+106)),r:e.r});
    wind(s,e,lane(e,to,r),name,time,dmg,true,'rush');
  };
  const volley=(count,spread,speed,time,dmg,name)=>{
    wind(s,e,{...pos(e),shape:'rays',a,count,spread,speed},name,time,dmg,true,'shoot');
  };
  const land=(r,time,dmg,name,kind='leap')=>wind(s,e,disc(p,r),name,time,dmg,false,kind);
  const slam=(r,time,dmg,name)=>wind(s,e,disc(e,r),name,time,dmg,false,'slam');
  e.dir=a;
  switch(e.type){
    case 0:
      if(!s.practice&&(e.elite||s.diff>=2)&&n%3===1)charge(32,206,41,16,'追风刺');
      else swipe(s.practice?164:123,1.19,s.practice?59:38,15,'斩马');
      break;
    case 1:volley(e.elite||n%3===1||s.diff>=2&&n%2===0?3:1,.215,5.72+s.diff*.25,39,13,'鸣矢');break;
    case 2:
      if(d<110&&(e.elite||n%2===1))slam(123,48,20,'撼地');
      else charge(45,472,50,22,'裂石冲');
      break;
    case 3:
      if(n%3===2)volley(3,.29,4.8,39,12,'鬼灯');
      else{
        land(94,52,19,'狐火','rune');
        if(s.stage>3){
          const b=s.diff>=1&&p.walking?aimAhead(p,39):bound(offset(p,a+(e.id%2?1:-1)*PI/2,158));
          hostile(s,disc(b,74),e.move.max+12,15,e,false,'余焰');
        }
      }
      break;
    case 4:
      if((e.elite||s.diff>0)&&n%2===1)charge(42,216,40,18,'推山');
      else swipe(143,1.39,44,20,'盾震');
      break;
    case 5:
      if(n%2===0)land(93,35,17,'掠喉');
      else swipe(139,1.45,31,15,'回身镰');
      break;
    case 6:{
      const attack=(rage?[0,0,1,2,0,3]:[0,1,2,0,3])[n%(rage?6:5)];
      if(attack===0)charge(51,540,41,21,'白虎扑');
      if(attack===1){if(d>157)land(133,47,22,'震山');else swipe(171,1.42,34,19,'断岳爪')}
      if(attack===2){
        if(d>197)land(153,50,24,'震山');
        else slam(203,55,24,'踏地');
      }
      if(attack===3)volley(rage?9:5,.245,6.2,43,15,'啸林');
      if(pursuit&&attack===0&&n%2===0)trail(93,21,'追山印');
      break;
    }
    case 7:{
      const k=n%5;
      if(k===0||k===3)volley(rage?9:5,k===0?.21:.32,5.8,40,15,'霜鳞');
      if(k===1){
        land(104,54,21,'冰坠','rune');
        for(const sign of [-1,1]){
          const o=bound(offset(p,a+sign*PI/2,152));
          hostile(s,disc(o,83),e.move.max+11,17,e,false,'落冰');
        }
      }
      if(k===2)charge(56,568,44,22,'游龙');
      if(k===4)wind(s,e,ring(e,105,452),'冰环',65,25,false,'ring');
      if(pursuit&&k===3)trail(98,28,'凝霜');
      break;
    }
    case 8:{
      const k=n%(rage?7:6);
      if(k===0||k===6)charge(49,535,38,23,'裂空戟');
      if(k===1||k===2){
        if(d>186)land(137,42,22,'落日');
        else swipe(213,k===1?1.32:1.86,k===1?36:31,22,k===1?'横断':'回鸾');
      }
      if(k===3){
        const gap=Math.floor(rnd(s)*4)+1;
        const y=top+12;
        for(let i=0;i<6;i++)if(i!==gap){
          const x=left+85+168*i;
          hostile(s,lane(at(x,y),at(x,bottom-12),58),65,25,e,false,'炎狱');
        }
        volley(rage?7:3,.21,5.2,44,15,'翎火');
      }
      if(k===4)land(148,47,24,'焚天');
      if(k===5)wind(s,e,ring(e,113,373),'火环',53,26,false,'ring');
      if(pursuit&&k===5)trail(86,29,'燃心');
      break;
    }
  }
}
function zoneHit(s,z,e){
  if(z.cancelled)return;
  if(z.good){friendly(s,z,z.damage,z.poise,z.source,z.source==='art');return}
  if(z.kind==='shoot'){
    for(let i=0;i<z.count;i++)
      shoot(s,z,z.a+(i-(z.count-1)/2)*z.spread,z.speed,z.damage,e.id,'hostile',8);
    effect(s,'loose',e,{a:z.a,enemy:true});return;
  }
  effect(s,'area',z,{zone:z,source:z.parryable?'enemy':'danger'});
  const parry=inside(z,s.p)&&hurt(s,z.damage,e,z.parryable,z.name,z);
  if(e&&!parry&&(z.kind==='rush'||z.kind==='leap')){
    if(z.to){e.x=z.to.x;e.y=z.to.y}
    else{e.x=z.x;e.y=z.y}
    bound(e);
  }
}
const WARD_TEXT=['招架或极限闪避','本体或影子踏亮玉阵','合璧两次或弹反敌影'];
function activateWard(s,e){
  e.enraged=true;e.move=null;e.break=0;e.stun=0;e.recover=18;e.cd=8;e.step=0;
  e.poise=e.posture||FOES[e.type].poise;
  s.ward={type:e.type,left:2,life:960,stones:[]};
  if(e.type===7){
    const flip=rnd(s)>.5;
    s.ward.stones=[at(267,flip?412:230),at(847,flip?230:412)];
  }
  if(e.type===8){
    ink(s,100);
    if(!s.mirror)enemyGhost(s,s.used||s.highlight||cut(s)||drillClip(s.weapon));
  }
  effect(s,'rage',e);
  events(s,'warning',{text:fLabel(e)+' · '+WARD_TEXT[e.type-6]});
}
const fLabel=e=>FOES[e.type].name;
function crack(s,type,n=1){
  const w=s.ward;
  if(!w||w.type!==type)return;
  w.left-=n;
  if(w.left>0){events(s,'warning',{text:'印裂 · 再来一次'});return}
  s.ward=null;s.stats.score+=500;s.stats.seals=(s.stats.seals||0)+1;
  const e=s.enemies.find(b=>b.type===type&&b.hp>0);
  if(!e)return;
  e.move=null;e.stun=e.break=92;e.poise=0;e.cd=18;
  e.hp=Math.max(1,e.hp-Math.ceil(e.max*.075));
  ink(s,32);qi(s,30);effect(s,'break',e,{r:63});
  events(s,'warning',{text:'封印已破 · 追击！'});
}
function enemyStep(s,e){
  const p=s.p,dif=DIFFICULTY[s.diff],f=FOES[e.type],d=distance(e,p);
  e.speed=0;
  if(e.spawn>0){e.spawn--;return}
  if(e.burn>0&&--e.burn%30===0)strike(s,e,5,0,'burn');
  if(e.hp<=0)return;
  for(const key of ['hit','recover','flash','slow','stun','blink'])if(e[key]>0)e[key]--;
  if(e.break>0&&--e.break===0)e.poise=e.posture||f.poise;
  if(f.boss&&!e.enraged&&e.hp<=e.max*.64)activateWard(s,e);
  if(e.stun||e.recover)return;
  if(e.slow&&s.tick%2===0)return;
  if(e.move){
    if(--e.move.life<=0){
      const z=e.move;e.move=null;e.last=z.kind;e.flash=15;
      zoneHit(s,z,e);
      e.recover=s.practice?19:Math.round((f.boss?10:e.elite?11:15)*dif.pace);
      e.cd=s.practice?36:Math.round((f.boss?(e.enraged?18:28):[26,42,41,43,34,19][e.type])*dif.pace*(e.elite?.81:1));
      if(e.type===0&&z.kind==='rush')e.cd=4;
      if(f.boss&&((e.type===6&&e.enraged&&e.step%6===1)||(e.type===8&&z.kind==='hit')))e.cd=5;
      if(e.type===5&&z.kind==='leap')e.cd=2;
    }
    return;
  }
  if(s.practice==='dojo')return;
  if(s.practice===true&&s.step!==2)return;
  if(e.cd>0)e.cd--;
  const a=angle(e,p);
  if(e.type===4){
    const turn=clamp(Math.atan2(Math.sin(a-e.dir),Math.cos(a-e.dir)),-.032,.032);
    e.dir=Math.atan2(Math.sin(e.dir+turn),Math.cos(e.dir+turn));
  }else e.dir=a;
  if(Math.abs(Math.cos(e.dir))>.05)e.face=Math.cos(e.dir)<0?-1:1;
  const melee=e.type===0||e.type===4;
  const range=s.practice?140:f.range+[7,27,20,22,6,13,16,24,18][e.type];
  if(!e.cd&&d<=range&&(e.type!==4||delta(a,e.dir)<.7)&&attackSlot(s,e)){
    prepare(s,e);return;
  }
  let dir=a,rate=1;
  const ranged=e.type===1||e.type===3||e.type===7;
  if(ranged&&d<214&&e.cd>1){dir=a+PI;rate=.78}
  else if(d<range*(melee?.86:ranged?.79:.62)){
    dir=a+(e.id%2===0?-1:1)*PI/2;rate=melee?.1:.55;
  }
  if(!s.practice){
    const side=e.id%2?1:-1;
    if(melee&&d>135){
      // 双侧切入，避免前排与箭手全挤在一条线上。
      dir=angle(e,aimAhead(p,Math.min(30,d*.09)))+side*Math.min(.43,(d-135)/430);
      rate=1.19+s.diff*.045;
    }else if(ranged&&e.cd>0&&d<270){
      const wall=e.x<left+64||e.x>right-64||e.y<top+64||e.y>bottom-64;
      dir=wall?angle(e,at(W/2,H/2))+side*.88:a+side*2.31;
      rate=1.08;
    }else if(e.type===5&&d>range){
      dir=angle(e,aimAhead(p,21))-side*.24;rate=1.22;
    }
    if(d>420&&!ranged)rate*=1.23;
    if(e.elite)rate*=1.13;
  }
  if(s.practice&&d<113)rate=0;
  if(e.type===5&&d>200&&e.step%2===0)e.blink=12;
  e.speed=f.speed*dif.speed*rate*(e.enraged?1.13:1)/60;
  if(e.speed>.45)e.walk+=e.speed;
  nudge(e,dir,e.speed);
}
function separate(s){
  const es=s.enemies,p=s.p;
  for(let i=0;i<es.length;i++){
    const e=es[i];if(e.hp<=0||e.spawn)continue;
    if(!p.evading&&!e.move&&!e.stun){
      const d=distance(e,p),want=e.r+p.r+6;
      if(d<want)nudge(e,angle(p,e),want-d);
    }
    for(let j=0;j<i;j++){
      const b=es[j];if(b.hp<=0||b.spawn)continue;
      const m=e.r+b.r+9-distance(e,b);
      if(m>0){
        const a=angle(e,b);
        if(!e.move)nudge(e,a+PI,m*(b.move?1:.5));
        if(!b.move)nudge(b,a,m*(e.move?1:.5));
      }
    }
  }
}
function roomMechanic(s){
  const p=s.p,t=s.roomTime;
  const w=s.ward;
  if(w){
    if(--w.life===0){s.ward=null;events(s,'warning',{text:'护印消散'})}
    else if(w.type===7){
      for(const stone of w.stones)if(!stone.on&&(distance(stone,p)<60||s.echo&&distance(ghostAt(s.echo),stone)<60)){
        stone.on=true;effect(s,'link',stone);crack(s,7);
      }
    }else if(w.type===8&&w.life%292===0&&!s.mirror)enemyGhost(s,s.used||s.highlight||drillClip(s.weapon));
  }
  if(s.mirrorWait&&--s.mirrorWait===0){
    const c=s.rival||s.used||s.deck[0]||s.highlight||cut(s)||drillClip(s.weapon);
    enemyGhost(s,c);
    s.mirrorWait=Math.max(296,560-s.cleared*12);
  }
  if(s.field===1&&t%170===100){
    hostile(s,disc(p,88),57,16,null,false,'飞火');
    effect(s,'warn',p,{kind:'fire'});
  }
  if(s.field===3&&t%288===130){
    const y=top+70+Math.floor(rnd(s)*3)*143;
    for(let i=0;i<3;i++){
      const a=top+70+143*i;
      if(a!==y)hostile(s,lane(at(left,a),at(right,a),57),79,17,null,false,'风墙');
    }
    events(s,'warning',{text:'风墙 · 寻找缺口'});
  }
  if(s.field===4){
    if(t===50)s.relic=at(242+620*rnd(s),193+256*rnd(s));
    if(s.relic){
      s.beacon=distance(p,s.relic)<49?s.beacon+1:0;
      if(s.beacon>=42){
        heal(s,12);ink(s,20);effect(s,'link',s.relic);s.relic=null;
      }
    }
  }
}
function practiceStep(s){
  const p=s.p;
  if(s.practice==='dojo'){
    if(!s.enemies.length){
      addFoe(s,0,777,314);addFoe(s,2,350,216);addFoe(s,4,416,460);
    }
    return;
  }
  if(s.step===0&&distance(p,s.goal)<43){
    s.step=1;addFoe(s,0,Math.min(p.x+90,950),p.y);events(s,'lesson');
  }
  if(s.step===3){
    if(s.lessonDelay>0){s.lessonDelay--;return}
    if(!s.zones.length){
      hostile(s,disc(p,111),68,0,null,false,'试刃',{lesson:true});s.lessonDelay=99;p.dash=maxDash(s);
    }
  }
  if(s.step===4)p.qi=100;
  if(s.step===5){p.ink=100;if(!currentClip(s))s.highlight=drillClip(s.weapon)}
}
function step(s,c={}){
  s.events=[];
  if(s.phase!=='fight')return;
  if(s.freeze>0){
    s.freeze--;
    for(const k of ['attack','guard','defend','art','echo','cycle','dash'])if(c[k])(s.pending||={})[k]=true;
    return;
  }
  if(s.pending){c={...c,...s.pending};s.pending=null}
  s.elapsed++;s.tick++;s.roomTime++;
  if(s.practice)practiceStep(s);
  else if(s.next>0&&--s.next===0){
    spawn(s);
  }
  controls(s,c);
  if(s.phase!=='fight')return;
  record(s);
  if(!s.practice)roomMechanic(s);
  stepGhost(s,s.echo);stepGhost(s,s.mirror);
  for(const e of s.enemies)if(e.hp>0)enemyStep(s,e);
  separate(s);
  for(const b of s.shots)if(b.life>0)fly(s,b);
  s.shots=s.shots.filter(b=>b.life>0);
  for(const z of s.zones)if(--z.life===0&&!z.cancelled)
    zoneHit(s,z,z.owner?s.enemies.find(e=>e.id===z.owner):null);
  s.zones=s.zones.filter(z=>!z.cancelled&&z.life>0);
  s.enemies=s.enemies.filter(e=>e.hp>0);
  if(s.phase==='lost'){bookmark(s);return}
  // 残兵拖得过久会唤来下一队。最多只保留一名旧兵，空场时仍有喘息。
  if(!s.practice&&s.next===-1&&s.enemies.length===1&&s.wave+1<s.waves.length&&
    s.roomTime-(s.formedAt||0)>156-18*s.diff){
    s.next=63-8*s.diff;events(s,'warning',{text:'援军将至 · 第 '+(s.wave+2)+' 波'});
  }
  if(!s.practice&&s.next===-1&&!s.enemies.length){
    if(s.wave+1<s.waves.length)s.next=40-4*s.diff;
    else {bookmark(s);clearRoom(s)}
  }
}
function validRun(s){
  if(s?.objects!==undefined&&(!Array.isArray(s.objects)||s.objects.length>2||
     !s.objects.every(o=>o&&[1,3,7,10].includes(o.id)&&Number.isFinite(o.x)&&Number.isFinite(o.y)&&typeof o.spent==='boolean')))return false;
  if(!s||s.rev!==1||s.practice||!['pick','fight'].includes(s.phase)||
     !WEAPONS[s.weapon]||!DIFFICULTY[s.diff]||!MODES[s.mode]||!STAGES[s.stage]||
     !Number.isInteger(s.stage)||!Number.isInteger(s.cleared)||s.cleared<0||s.cleared>=maxStages(s)||
     !(s.p?.hp>0&&s.p.hp<=s.p.max)||!Number.isFinite(s.p.x)||!Number.isFinite(s.p.y)||
     !s.stats||!Array.isArray(s.deck)||!s.deck.every(validClip)||!Array.isArray(s.books)||
     !s.books.every(i=>Number.isInteger(i)&&BOOKS[i])||!Array.isArray(s.choices)||
     !s.choices.every(i=>Number.isInteger(i)&&BOOKS[i])||!Array.isArray(s.enemies)||
     !s.enemies.every(e=>Number.isInteger(e.type)&&FOES[e.type])||
     ![s.moves,s.track,s.shots,s.zones,s.waves].every(Array.isArray))return false;
  if(s.echo&&!validClip(s.echo.clip)||s.mirror&&!validClip(s.mirror.clip)||s.rival&&!validClip(s.rival))return false;
  return true;
}
const score=s=>s.stats.score+Math.max(0,s.stats.streak*4);
return {W,H,LEN,WEAPONS,DIFFICULTY,MODES,BOOKS,SETS,SEALS,FIELDS,FOES,STAGES,LESSON,
  create,step,redAlert,troops,pick,reroll,validRun,cut,describe,sample,validClip,ghostAt,currentClip,nextCard,fieldFor,WARD_TEXT,
  seedFor,inside,pose,score,chapter,isBoss,maxStages,maxDash,dashCd,guardTime,countSet,pair,choose,
  at,offset,angle,distance,delta,clamp};
});
