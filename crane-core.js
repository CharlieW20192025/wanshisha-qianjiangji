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
const JOBS129=[
 ['无职业','保留现有打法'],
 ['游侠','与目标相距至少 240 时，伤害提高 35%'],
 ['拳宗','贴身 95 范围内，普通攻击破势提高 80%'],
 ['狂刀客','气血不足一半时，伤害提高 45%'],
 ['影师','影子命中时额外造成 60% 伤害'],
 ['医仙','每次击败敌人回复 4 点气血'],
 ['铁衣卫','每阵前两次受伤减免 40%'],
 ['雷符师','施放绝技时立即回气 25 点'],
 ['墨客','普通攻击每次有效命中额外蓄墨 5 点'],
 ['剑心使','招架成功时回复 6 点气血'],
 ['踏雪客','极限闪避时额外回气 25 点'],
 ['破阵师','击破敌人架势时回复 8 点气血'],
 ['双鹤使','打出合璧时追加 60 伤害并回气 12 点'],
 ['斩将使','对首领和高阶敌人增伤 28%'],
 ['连锋客','连续命中满 5 次后，后续攻击增伤 30%'],
 ['镇岳僧','气血低于三成时减伤 45%']
];
const armPack=typeof module==='object'&&module.exports?require('./crane-arms.js'):globalThis.CraneArms;
const WEAPONS=[
  {id:'blade',name:'照雪刀',kind:'近战 · 横斩',art:'月满长川',reach:121,arc:1.21,
   note:'连斩第三刀横扫一圈。闪身贴近后，出刀可追击。',fin:'回旋斩击两次，斩落周围飞矢。'},
  {id:'pike',name:'惊鸿枪',kind:'中距 · 贯穿',art:'白虹贯日',reach:207,arc:.37,
   note:'枪尖命中伤害提高 55%，让敌人留在白线末端。',fin:'朝前突进一段，沿枪路连续贯穿，重创敌人架势。'},
  {id:'bow',name:'听风弓',kind:'远程 · 蓄射',art:'万羽归林',reach:530,arc:.1,
   note:'满弦穿透。招架成功或极限闪避后 2 秒内，下一箭从半弦起蓄。',fin:'锁定前方落点，四轮箭雨压制范围内的敌人。'},
  {id:'powder',name:'祝焰',kind:'火器师 · 连爆',art:'千灯破阵',reach:375,arc:.2,
   note:'按住普攻连发，第三炮命中后引爆周围。主动闪身或走位抵消后坐力。',fin:'沿瞄准方向依次爆开五枚火雷，压住敌人的进攻路线。'},
  {id:'marshal',name:'沈砚秋',kind:'女巡捕 · 穿射',art:'一线天',reach:710,arc:.08,
   note:'按住瞄准，蓄力到 70% 至 90% 之间松开，打出贯穿会心。过早或过晚只会普通射击。',fin:'一击贯穿整条直线，反弹沿途飞矢，随后后撤。'}
,...armPack.weapons];
const DIFFICULTY=[
  {name:'初行',hp:1.05,damage:.90,speed:1.04,tell:1.10,parry:17,pace:1,limit:2,desc:'分批合围，满条可架。中场起提防朱印精锐。'},
  {name:'侠客',hp:1.19,damage:1.08,speed:1.13,tell:.99,parry:14,pace:.90,limit:3,desc:'鸣金令 · 招架金线可破阵。箭手会预判，守将怒后追击。'},
  {name:'修罗',hp:1.36,damage:1.29,speed:1.22,tell:.92,parry:12,pace:.79,limit:3,desc:'合围令 · 铁角先登，阵主护卫。第二章起先红后金，守将残血出两招。'},
  {name:'绝境',hp:1.54,damage:1.49,speed:1.32,tell:.85,parry:10,pace:.70,limit:4,desc:'锁阵令 · 每阵多一波。横扫后进青圈，守将残血三连。破势可截招。'}
];
const MODES=[
  {name:'闯三关',note:'踏过九阵，夺回三枚鹤印。每局敌阵和武诀都会变化。'},
  {name:'每日一战',note:'今日敌阵与武诀固定，使用侠客难度。可反复挑战。'},
  {name:'连战三将',note:'旧版短局。直面三位守将，每胜一将，连续选两本武诀。'},
  {name:'问影塔',note:'层数无尽。敌影会复演你的招式，金色轨迹可招架。'},
  {name:'逐关闯关',note:'六关十八阵。每关先破两阵，再战一位首领。击败第六将司夜人才能通关。'},
  {name:'连战六将',note:'跳过小怪，连续挑战六位越来越强的首领。每胜一将，连选两次武诀或灯诀。'},
  {name:'无尽模式',note:'逐层变强，每五层大幅强化，每三层迎战一将。六将轮换，难度继续累计。'},
  {name:'逆潮远征',note:'十二章四十八战。每章首战后选救渡或断援。紫纹亮「避」须走开或闪身，踏入青印可打断潮令。'}
];
const SETS=[
  {name:'丹凤',effect:'普攻和绝技伤害提高 18%',ink:'#ff9c71'},
  {name:'金虎',effect:'招架反击额外削去 40 点架势',ink:'#ffd474'},
  {name:'游龙',effect:'每次闪身后 1.5 秒内伤害提高 35%',ink:'#75efcf'},
  {name:'青莲',effect:'每阵开始时回复 12 点气血',ink:'#8ed8ff'}
];
// Order is stable for saved games. Two different pages from a school activate its set.
const BOOKS=[
  ['燎原','普攻附带灼烧，每半秒灼伤 8 点，持续 2 秒，连击刷新时长。'],
  ['借火','对灼烧中的敌人伤害提高 40%。绝技与普攻终结击都能点燃。'],
  ['折锋','第三击或满弦伤害提高 55%。'],
  ['余烬','击败敌人时爆开火环，对周围更大范围造成 72 点伤害。'],
  ['逐鹿','敌人气血低于 45% 时，对其伤害提高 55%。'],
  ['破军','每第 4 次普攻命中追加一道 58 伤害的穿透剑气。'],
  ['回刃','招架成功后，打出一道回旋刃，对周围敌人造成 78 点伤害并削减 48 点架势。'],
  ['金鸣','招架窗口延长 0.1 秒，失手冷却缩短 0.25 秒。'],
  ['震骨','普攻削减的架势提高 65%，破防更快。'],
  ['乘隙','敌人架势崩溃时，受到的伤害从 1.45 倍变为 2 倍。'],
  ['饮泉','每阵前 5 次招架各回复 8 点或气血上限的 5%，取较高值。'],
  ['飞星','招架额外获得 32 点气，反弹的飞矢伤害翻倍。'],
  ['轻燕','闪身上限增加到 3 次，立即补满次数。'],
  ['乘风','移速提高 18%，闪身冷却缩短约 33%。'],
  ['留影','每次闪身在起点留下残影，更快炸开，造成 65 点伤害。'],
  ['穿林','闪身穿过敌人时造成 52 点伤害，并削去 45 点架势。'],
  ['流霞','极限闪避后，周围缓速 3 秒，立即回气 18。'],
  ['惊雷','极限闪避后，下一次普攻追加 110 点伤害。'],
  ['长生','气血上限增加 32，立即回复 50 点。'],
  ['息壤','每阵前两次受伤，伤害减半。'],
  ['清露','每阵前 6 次击杀各回复 6 点或气血上限的 3%，取较高值。'],
  ['归元','普攻命中额外获得 6 点气。'],
  ['潮生','绝技伤害提高 38%，释放后返还 30 点气。'],
  ['涅槃','本局首次气血耗尽时复起，回复 50 点或气血上限的 35%，取较高值。']
].map(([name,text],id)=>({name,text,id,set:Math.floor(id/6)}));
const has=(s,id)=>s.books.includes(id);
const countSet=(s,k)=>s.books.reduce((n,id)=>n+(BOOKS[id].set===k),0);
const pair=(s,k)=>countSet(s,k)>=2;
// The last 8 ticks before the bright cue are forgiving too. Do not advertise
// a full bar until K can actually cover the strike. A missed tap can buffer
// into the last part of a dodge or a nearly finished guard cooldown.
const guardTime=s=>DIFFICULTY[s.diff].parry+14+Smith.get(s,'guard')+(has(s,7)?6:0)+[0,9,18,36][((s.build127?.mask||0)>>4)&3];
const guardCd=s=>has(s,7)?29:38;
const guardWindow=s=>guardTime(s)-8;
const canBuffer=p=>p.guardCd<=8&&p.evading<=8;
function arrowEta(b,p){
  const x=p.x-b.x,y=p.y-b.y,d=x*Math.cos(b.a)+y*Math.sin(b.a);
  const side=x*x+y*y-d*d,r=b.r+p.r;
  if(d<0||side>=r*r)return Infinity;
  const t=Math.max(1,Math.ceil((d-Math.sqrt(r*r-side))/b.speed));
  return t<=b.life&&(!b.turn||t<=b.turn)?t:Infinity;
}
// A projectile cue follows its flight until impact. A long-distance shot
// must not tell the player to parry while the bow is still being drawn.
function moveDelay(s,e,z){
  // The bamboo lamp refreshes slow while the enemy stands inside it.
  // Count the next even ticks that the actual enemy step will skip.
  const lamp=s.road?.rune===1&&s.road.room.lamp;
  const spanSlow=lamp&&distance(e,lamp)<140?Math.max(e.slow,lamp.life+3):e.slow;
  const odd=s.tick&1;
  const slow=Math.max(0,Math.min(z.life-1+odd,Math.floor(((spanSlow||0)-1+odd)/2)));
  return slow+flightDelay(z,s.p);
}
function flightDelay(z,p){
  return z.kind==='shoot'?Math.max(0,Math.ceil((distance(z,p)-p.r-8)/z.speed)-1):0;
}
function parryCue(s,e){
  const p=s.p;
  let z=e.move,eta=Infinity,span=0;
  if(z){
    const extra=moveDelay(s,e,z);
    eta=z.life+extra;span=z.max+extra;
  }
  for(const v of s.zones){
    if(v.owner!==e.id||v.good||v.cancelled||v.life>=eta)continue;
    const fly=v.kind==='shoot'?Math.max(0,Math.ceil((distance(v,p)-p.r-8)/v.speed)):0;
    if(v.life+fly>=eta||(!fly&&!inside(v,p)&&z))continue;
    eta=v.life+fly;span=v.max+fly;z=v;
  }
  for(const b of s.shots)if(b.owner===e.id&&!b.friendly){
    const t=arrowEta(b,p);
    if(t<eta){z=b;eta=t;span=Math.max(eta,b.cueSpan||56)}
  }
  if(!z||!Number.isFinite(eta))return null;
  return cueState(s,z,eta,span);
}
function cueState(s,z,eta,span){
  if(z.dodgeOnly){
    const ready=eta<=14;
    return {z,eta,fill:ready?1:clamp((span-eta)/Math.max(1,span-14),0,.985),
      ready,available:false,held:false,shot:false,dodgeOnly:true};
  }
  const p=s.p,win=guardWindow(s);
  const queued=Math.max(p.guardCd,p.evading);
  const held=p.guard>eta||p.immune>eta&&p.volley133>eta&&z.projectile;
  const ready=eta<=win;
  const available=held||p.guardCd<=1&&!p.evading||canBuffer(p)&&queued<=eta;
  const fill=ready?1:clamp((span-eta)/Math.max(1,span-win),0,.985);
  return {z,eta,fill,ready,available,held,shot:!!z.projectile||z.kind==='shoot'};
}
// The upper bar belongs to each opponent. The action button is a local
// prompt, so an attacker in another lane must not spend the player's guard.
function guardPrompt(s,avoid=dodgePrompt(s)){
  const p=s.p;
  // If a violet area overlaps a strike, standing still to block also
  // takes the area hit. Give the player one unambiguous local prompt.
  if(avoid||p.guard||p.guardQueue||!canBuffer(p)||s.practice===true&&s.step<2)return false;
  const within=guardWindow(s);
  // A later parryable attack mustn't light the button while an earlier one
  // will land before a queued guard can take effect.
  const buffered=Math.max(p.guardCd||0,p.evading||0);
  let ready=false;
  for(const e of s.enemies){
    const z=e.move;
    if(!z||e.hp<=0||z.cancelled||z.life>within)continue;
    const eta=z.life+moveDelay(s,e,z);
    if(eta<=within&&(z.kind==='shoot'?aimed(z,p,8):inside(z,p))){
      if(eta<buffered&&p.immune<=eta)return false;
      if(cueState(s,z,eta,z.max).available)ready=true;
    }
  }
  for(const z of s.zones){
    if(z.good||z.cancelled||z.life>within)continue;
    const eta=z.life+(z.kind==='shoot'?Math.max(0,Math.ceil((distance(z,p)-p.r-8)/z.speed)):0);
    if(eta<=within&&(z.kind==='shoot'?aimed(z,p,8):inside(z,p))){
      if(eta<buffered&&p.immune<=eta)return false;
      if(cueState(s,z,eta,z.max).available)ready=true;
    }
  }
  for(const b of s.shots){
    if(b.friendly)continue;
    const eta=arrowEta(b,p);
    if(eta>within)continue;
    const cue=cueState(s,b,eta,b.cueSpan||56);
    if(!cue.held&&eta<buffered&&p.immune<=eta)return false;
    if(cue.available&&!cue.held)ready=true;
  }
  const v=s.road?.room?.volley;
  if(v&&v.life<=within&&aimed(v,p,11)){
    const eta=v.life+flightDelay(v,p);
    if(eta<buffered&&p.immune<=eta)return false;
    if(eta<=within&&cueState(s,v,eta,v.max).available)ready=true;
  }
  return ready;
}
function aimed(z,p,r){
  const x=p.x-z.x,y=p.y-z.y,n=z.count||1;
  for(let i=0;i<n;i++){
    const a=z.a+(i-(n-1)/2)*(z.spread||0),u=Math.cos(a),v=Math.sin(a);
    if(x*u+y*v>=0&&Math.abs(x*v-y*u)<p.r+r)return true;
  }
  return false;
}
const mix133=[
 [0,1,'裂甲','普攻削势 +25%'],[0,2,'风火','闪后 1.5 秒普攻 +18%'],[0,3,'燃心','普攻回气 +3'],
 [1,2,'回风','招架补一次闪身'],[1,3,'金露','每阵前五次招架回血 5'],[2,3,'踏莲','极闪回气 +15']
];
function tones133(s){
 const n=SETS.map((_,k)=>countSet(s,k)),m=n.filter(Boolean).length,a=[];
 n.forEach((v,k)=>{if(v>=2)a.push([SETS[k].name+'·'+v,['普攻及绝技 +'+(18+5*(v-2))+'%','反击削势 +'+(40+16*(v-2)),'闪后 1.5 秒增伤 '+(35+7*(v-2))+'%','入阵回血 '+(12+6*(v-2))][k]])});
 for(const [i,j,name,desc] of mix133)if(n[i]&&n[j])a.push([name,desc]);
 if(m>=3)a.push(['三才','绝技返气 15']);
 if(m===4)a.push(['四象','每阵首次受伤减半']);
 return a
}
const breadth133=s=>SETS.reduce((m,_,k)=>m+(countSet(s,k)>0),0);
const maxDash=s=>has(s,12)?3:2;
const dashCd=s=>Math.round((has(s,13)?51:76)*(1-Smith.get(s,'dash')/100));
// The original four mode numbers are part of the save format.
const expedition=mode=>mode===4||mode===5||mode===6||mode===7;
const maxStages=s=>s.mode===3||s.mode===6?Infinity:s.mode===5?6:s.mode===4?18:s.road?s.road.steps.length:s.mode===2?3:9;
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
  ['绯刃',85,84,17,84,70,'横刀近斩，横条满时招架。'],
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
  const sizes=COLUMNS[stage].map(n=>Math.min(7,n+diff));
  if(diff===2&&(stage===3||stage===6))sizes.push(stage===3?6:7);
  if(diff===3)sizes.push(7);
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
    // 变阵替换末位援军，不挤掉原领兵。只在首阵与强攻波引入下一类对手。
    if(s.diff>=2&&(i===0||i===plan.length-1)){
      if(s.stage===0)row[n-1]=2;
      if(s.stage===3&&!row.includes(4))row[n-1]=4;
      if(s.stage===6&&!row.includes(3))row[n-1]=3;
      if(s.diff===3&&s.stage===0)row[n-2]=i===0?0:5;
    }
    return row;
  });
}
function isElite(s,i){
  if(s.practice||isBoss(s.stage)||i!==0)return false;
  const leg=s.road?.room?.leg;
  // Every five floors an extra wave can be led by an elite, with no extra
  // simultaneous attackers. The bonus persists through area changes.
  return (s.diff>0||s.stage>=3||leg?.rank>=1)&&
    (s.wave>=s.waves.length-1-(s.mode===6?leg?.tier||0:0)||s.diff>=2&&s.wave===0||s.diff===3&&s.wave%2===0);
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
  ['招架','站进扇面，头顶横条蓄满亮出「架」时按招架。'],
  ['闪身','留在红圈内，等边线亮起再闪身穿过。'],
  ['绝技','气已蓄满，朝陪练释放绝技。'],
  ['唤影','按下唤影，刚才的走位和进攻会重现。'],
  ['易位','影子消散前，再按同一个键，与影子换位。']
];
const events=(s,type,data={})=>{s.events.push({type,...data})};
const effect=(s,type,o,data={})=>events(s,type,{...pos(o),...data});
const pop=(s,o,text,color='#ffe097')=>effect(s,'text',o,{text,color});
function create({weapon=0,diff=0,mode=0,seed=1,practice=false,deck=[],rival=null,seal=0}={}){
  const s={rev:1,tideRules:1,deck:practice?[]:clone(deck.filter(validClip).slice(0,3)),slot:0,rival:validClip(rival)?clone(rival):null,
    seal:practice||mode===1?0:seal,used:null,echo:null,mirror:null,track:[],moves:[],highlight:null,weapon,diff:practice?0:mode===1?1:diff,mode:practice?0:mode,
    seed:(seed>>>0)||1,rng:1,practice,phase:'fight',step:0,tick:0,elapsed:0,serial:1,stage:0,cleared:0,
    p:{hp:120,max:120,qi:25,r:13,dir:0},books:[],rolls:2,choices:[],draft:0,bounty:false,revived:false,
    stats:{echoes:0,swaps:0,links:0,mirrorBreaks:0,kills:0,parries:0,evades:0,breaks:0,streak:0,combo:0,damage:0,arts:0,hits:0,attacks:0,noHit:0,wagers:0,score:0},
    events:[],cause:'',freeze:0};
  if(expedition(s.mode))s.road=Road.expedition(s);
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
  if(s.road)Road.hitObj(s,z);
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
  s.formedAt=0;s.order121=null;s.observe121=null;
  if(s.bounty)s.waves[0].push(isBoss(s.stage)?1:[0,1,5][chapter(s.stage)]);
  s.enemies=[];s.shots=[];s.zones=[];s.events=[];s.freeze=0;s.wave=-1;
  s.next=15;s.phase='fight';s.roomTime=0;s.roomHits=0;s.roomKills=0;s.roomParry=0;s.choices=[];
  const p=s.p;
  Object.assign(p,{ink:Math.max(45,p.ink??100),swap:0,x:isBoss(s.stage)?294:W*.5,y:342,vx:0,vy:0,dir:0,face:1,walk:0,
    dash:maxDash(s),dashClock:0,evading:0,immune:0,exposed:0,guard:0,guardCd:0,guardQueue:0,
    attack:null,lock:0,chain:0,link:0,streak:0,draw121:0,qi:clamp(p.qi,0,100),charge:0,shotHeld:false,
    bastion:0,volley133:0,bonus:0,perfect:false,perfectDash:false,dashHit:[],combo:0,queued:null,hit:0,lastHit:0});
  if(pair(s,3))heal(s,12+6*(countSet(s,3)-2));
  if(!s.cleared&&s.seal===3){p.qi=100;p.max=96;p.hp=Math.min(p.max,p.hp)}
  if(s.practice){s.goal=at(738,328);s.next=-1}
  if(s.road)Road.setup(s);
  if(s.smith)Smith.prep(s);
}
// 对练从正式模拟器建立临时战局，不进入正式档案、战绩或结算。
function spar121({type=0,diff=1,weapon=0,form=0,seed=1}={}){
  if(!FOES[type]||!DIFFICULTY[diff]||!WEAPONS[weapon]||![0,1,2].includes(form)||
    form===2&&(type<6||diff<2))throw Error('请选择有效的对练配置');
  const s=create({weapon,diff,seed});
  s.cleared=[0,0,1,3,4,6,2,5,8][type];
  enter(s);
  const allies=[[1,2],[0,4],[0,1],[5,4],[1,3],[3,0],[0,1],[3,4],[4,5]];
  s.spar121={type,form,names:[]};s.field=0;s.objects=[];s.p.ink=100;s.p.qi=55;
  s.waves=[form===1?[type,...allies[type]]:[type]];
  return s
}
function addFoe(s,type,x,y,index=0) {
  const f=FOES[type],dif=DIFFICULTY[s.diff];
  const elite=isElite(s,index),posture=s.practice?f.poise:Math.round(f.poise*(1.09+s.diff*.105)*(elite?1.24:1));
  const leg=s.road?.room?.leg;
  const hp=s.practice?9999:Math.round(f.hp*dif.hp*(elite?1.32:1)*(s.mode===3?1+s.cleared*.061:1)*(leg?leg.hp:f.boss?(s.diff===0?.94:1):(1+s.stage*.078)));
  const e={type,x,y,r:f.r,id:s.serial++,hp,max:hp,elite,posture,poise:posture,dir:angle({x,y},s.p),face:1,
    cd:(s.practice?24:18)+index*(11-s.diff),spawn:s.practice?0:24,hit:0,stun:0,break:0,slow:0,burn:0,recover:0,
    step:0,enraged:false,move:null,last:null,flash:0,walk:0,speed:0,blink:0};
  if(leg)e.poise=e.posture=Math.round(posture*leg.guard);
  bound(e);s.enemies.push(e);return e;
}
function spawn(s){
  s.wave++;s.next=-1;s.formedAt=s.roomTime;
  const list=s.waves[s.wave],start=rnd(s)*TAU;
  const old=s.enemies.length;
  for(let i=0;i<list.length;i++){
    const type=list[i];
    let a=start+TAU*i/list.length,o;
    for(let n=0;n<24;n++,a+=.62){
      o=type>5?at(798,335):at(560+414*Math.cos(a),330+185*Math.sin(a));
      if(distance(o,s.p)>195&&s.enemies.every(e=>distance(o,e)>99))break;
    }
    if(distance(o,s.p)<120)o=at(s.p.x<560?959:161,334);
    const e=addFoe(s,type,o.x,o.y,i);
    if(s.road)Road.tag(s,e,i);
    if(s.smith)Smith.enemy(s,e);
    if(s.field===2&&i===0&&s.mark==null)s.mark=e.id;
    if(e.elite)pop(s,e,'精锐','#ffc29d');
    if(type>5)events(s,'boss',{id:type});
    effect(s,'spawn',e,{r:e.r+12});
  }
  if(s.spar121?.form===2){
    const lord=s.enemies[old];lord.hp=Math.floor(lord.max/3);lord.enraged=true
  }
  if(!s.practice&&s.diff>0&&(!s.road||s.road.room.m==='b')&&s.enemies[old]&&(!s.spar121||s.spar121.form===1)){
    // 一波只有一位阵主。标记存 ID，断线续战不需要重建对象引用。
    if(s.order121)for(const z of s.zones)if(z.order121===s.order121.id)z.cancelled=true;
    const e=s.enemies[old];
    s.order121={id:e.id,beat:0,wait:e.spawn+4,axis:angle(e,s.p)};
  }
  if(!isBoss(s.stage))events(s,'wave',{current:s.wave+1,total:s.waves.length});
}
const ORDER121=['','鸣金','合围','锁阵'];
function captain121(s){
  const a=s.order121;
  return a&&s.enemies.find(e=>e.id===a.id&&e.hp>0&&!e.break);
}
function breakOrder121(s,e){
  if(!s.order121||s.order121.id!==e.id)return;
  s.order121=null;
  for(const z of s.zones)if(z.order121===e.id)z.cancelled=true;
  s.stats.ordersBroken=(s.stats.ordersBroken||0)+1;
  // 成功打断给短暂窗口，不能靠阵法无限攒气，也不会打断独立的首领护印。
  for(const ally of s.enemies)if(ally!==e&&ally.hp>0&&ally.type<6){
    ally.routed121=64;
    if(!ally.move)ally.cd=Math.max(ally.cd,22);
  }
  if(Number.isFinite(e.x)){effect(s,'break',e,{r:41});pop(s,e,'阵破','#9cffe0')}
}
// 三位守将最后三分之一血各有一次专属连招。须等当前招式收势才会发动。
function lastStand121(s){
  if(s.road||s.diff<2||!isBoss(s.stage))return;
  const e=s.enemies.find(v=>v.type>=6&&v.hp>0&&v.hp*3<=v.max&&!v.last121);
  if(!e||e.spawn||e.stun||e.break||e.recover||e.move)return;
  e.last121=true;
  const a=angle(e,s.p);
  s.order121={id:e.id,final:e.type,beat:0,wait:1,axis:a,x:e.x,y:e.y};
  s.stats.finals=(s.stats.finals||0)+1;
  effect(s,'warn',e,{parryable:false,kind:'rage'})
}
function finishMove121(s,cmd,e,phase){
  const p=s.p,t=s.diff===3?0:7;
  const pulse=(z,time,n,can,name,tip,extra={})=>{
    const q=hostile(s,z,time+t,n,e,can,name,extra);
    q.tip121=tip;return q
  };
  if(cmd.final===6){
    if(phase===0){
      const aim=aimAhead(p,7);
      const to=bound({...offset(aim,angle(e,aim),94),r:e.r});
      return pulse(lane(e,to,61),52,22,false,'越涧扑','横移让扑',{kind:'rush'})
    }
    if(phase===1)return pulse(lane(e,pos(cmd),60),45,22,true,'折返爪','回扑可架',{kind:'rush'});
    return pulse(disc(e,172),49,23,false,'震岳','离开虎身')
  }
  if(cmd.final===7){
    if(phase===0){
      cmd.x=p.x;cmd.y=p.y;
      return pulse(disc(cmd,119),59,19,false,'霜心','先出红圈')
    }
    if(phase===1)return pulse(ring(cmd,119,1280),58,22,false,'逆霜','再回青圈');
    return pulse(sector(e,angle(e,p),530,1.1),47,20,true,'霜刃','招架霜刃')
  }
  if(phase<2){
    const a=cmd.axis+(phase===0?1:-1)*PI*.25,o=aimAhead(p,phase?5:0);
    return pulse(lane(offset(o,a,-822),offset(o,a,822),55),phase===0?52:43,21,false,
      phase===0?'断影':'分焰',phase===0?'横切过线':'换向避斩')
  }
  return pulse(lane(e,offset(e,angle(e,p),1060),69),44,25,true,'收戟','招架收戟')
}
function advanceOrder121(s){
  if(!s.order121)lastStand121(s);
  const cmd=s.order121;
  if(!cmd)return;
  const e=captain121(s);
  if(!e){breakOrder121(s,cmd);return}
  if(--cmd.wait>0)return;
  if(cmd.beat>=s.diff){
    if(cmd.final)e.recover=Math.max(e.recover,35);
    s.order121=null;return
  }
  const p=s.p,phase=cmd.beat++,chapterNo=chapter(s.stage);
  const aim=aimAhead(p,phase===0?Math.min(13,4*s.diff):9);
  // 每次亮招后位置锁定。第二章起先封路再出金线，弹反会终结尚未出手的追招。
  let z;
  if(cmd.final)z=finishMove121(s,cmd,e,phase);
  else if(chapterNo>0&&s.diff>=2&&phase===0){
    if(chapterNo===1){
      z=hostile(s,disc(aim,112),63,18,e,false,'踏霜令');
      z.tip121='先出霜圈'
    }else{
      const a=angle(e,aim)+PI*.25;
      z=hostile(s,lane(offset(aim,a,-750),offset(aim,a,750),56),55,20,e,false,'断路令');
      z.tip121='先避斜斩'
    }
  }else if(phase===0||phase===1&&chapterNo>0){
    cmd.axis=angle(e,aim);
    z=hostile(s,lane(e,offset(e,cmd.axis,Math.max(286,distance(e,aim)+136)),43),
      [0,76,67,58][s.diff]-chapterNo*3,16,e,true,'鸣金令');
    effect(s,'warn',e,{parryable:true,kind:'hit'});
  }else if(phase===1){
    const a=cmd.axis+PI*.5;
    z=hostile(s,lane(offset(aim,a,-480),offset(aim,a,480),53),55-3*chapterNo,19,e,false,'合围令');
  }else{
    // 安全眼放在角色前方一小段，近战或远程都能步行进圈；边缘向场内移。
    let eye=bound({...offset(p,angle(p,e),146),r:88});
    if(distance(p,eye)<119)eye=bound({...offset(p,angle(p,at(W/2,H/2)),139),r:88});
    z=hostile(s,ring(eye,104,1280),57-2*chapterNo,21,e,false,'锁阵令');
  }
  if(s.spar121&&!s.spar121.names.includes(z.name))s.spar121.names.push(z.name);
  z.order121=e.id;z.ordinal121=phase+1;
  cmd.wait=z.life-(!cmd.final&&cmd.beat<s.diff?11:0);
  s.stats.ordersCast=(s.stats.ordersCast||0)+1;
}
function orderHint121(s){
  if(!s.order121)return '';
  const z=s.zones.find(q=>q.order121===s.order121.id&&!q.cancelled&&q.life>0);
  if(s.order121.final)return ['山君','寒螭','烬侯'][s.order121.final-6]+' · '+(z?.tip121||'破势截招');
  const cue=z?z.tip121||(z.parryable?'招架金线':z.shape==='ring'?'进入青圈':'避开红线'):'击破阵主';
  return ORDER121[s.diff]+' · '+cue;
}
function offer(s,reroll=false){
  const last=s.choices, t={rng:seedFor(s.seed,137+s.cleared*37+s.draft*7+s.rolls)};
  let pool=BOOKS.filter(b=>!(b.id===23&&s.revived)&&!has(s,b.id)&&(!reroll||!last.includes(b.id))).map(b=>b.id);
  const take=arr=>arr[Math.floor(rnd(t)*arr.length)];
  const add=id=>{s.choices.push(id);pool=pool.filter(i=>i!==id)};
  s.choices=[];
  const synergies=pool.filter(id=>countSet(s,BOOKS[id].set)===1);
  if(synergies.length)add(take(synergies));
  const direct=[0,2,4,5,8,12,13,18,19,21,22];
  if(!s.choices.some(id=>direct.includes(id))&&pool.some(id=>direct.includes(id)))add(take(pool.filter(id=>direct.includes(id))));
  while(s.choices.length<3){
    const diverse=pool.filter(id=>!s.choices.some(j=>BOOKS[j].set===BOOKS[id].set));
    add(take(diverse.length?diverse:pool))
  }
  if(s.road)Road.choices(s,t);
}
function reroll(s){
  if(s.phase!=='pick'||!s.rolls)return false;
  s.rolls--;offer(s,true);return true;
}
function pick(s,id,bounty=false){
  if(s.phase!=='pick')return false;
  if(s.road&&id<-1){
    if(!Road.take(s,id))return false;
  }else if(id===-1){
    if(s.p.hp>=s.p.max)return false;
    heal(s,Math.max(60,Math.ceil(s.p.max*.4)));
  }else{
    if(!s.choices.includes(id)||has(s,id))return false;
    if(s.books.length===8){
      if(s.books.shift()===18){s.p.max-=32;s.p.hp=Math.min(s.p.hp,s.p.max)}
    }
    s.books.push(id);
    if(id===18){s.p.max+=32;heal(s,50)}
    if(id===12){s.p.dash=maxDash(s);s.p.dashClock=0}else s.p.dash=Math.min(s.p.dash,maxDash(s));
  }
  if(--s.draft>0)offer(s);
  else{s.bounty=!!bounty;enter(s)}
  return true;
}
function retire(s){
  if(![6,7].includes(s.mode)||s.phase!=='pick'||!s.cleared||s.recorded||s.build127?.mask)return false;
  s.retired=true;s.phase='lost';return true;
}
function clearRoom(s){
  if(s.spar121){s.phase='won';events(s,'won');return}
  s.cleared++;s.p.charge=0;s.p.shotHeld=false;s.p.queued=null;
  if(!s.roomHits)s.stats.noHit++;
  if(s.bounty){s.rolls++;s.stats.wagers++;heal(s,25)}
  s.stats.score+=500+(s.roomHits?0:350)+(s.bounty?450:0)+Math.max(0,360-Math.floor(s.roomTime/10));
  s.shots=[];s.zones=[];s.freeze=0;
  if(s.cleared===maxStages(s)){s.phase='won';events(s,'won');return}
  const regained=s.road?Road.repairs(s):isBoss(s.stage)?22:8;
  heal(s,regained+Smith.get(s,'medicine'));
  s.phase='pick';s.draft=s.mode===2||s.mode===5?2:1;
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
    case 'sweep':return d>=z.inner-r&&d<=z.r+r&&delta(angle(z,o),z.a)<=z.arc+Math.asin(Math.min(1,r/(d||1)));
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
    if([2,3,4].includes(s.weapon))return a.art?10:a.age<=3?6:a.age<=8?7:4;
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
  // Fast qi recovery can fire four or more arts in three seconds.
  // Bound the replay, never the player's attacks or the save validator.
  let arts=0;
  const moves=s.moves.filter(a=>a[0]>=start&&a[0]<=end&&(a[1]!==3||++arts<=3)).slice(0,36);
  if(!moves.some(a=>a[1]===0||a[1]===3))return null;
  const poses=s.track.filter(p=>p[0]>=start-2&&p[0]<=end);
  if(!poses.length)return null;
  const shifted=a=>[Math.max(0,a[0]-start),...a.slice(1)];
  const clip={v:1,w:s.weapon,path:poses.map(shifted),moves:moves.map(shifted)};
  return validClip(clip)?clip:null;
}
function validClip(c){
  if(!c||c.v!==1||!Number.isInteger(c.w)||!WEAPONS[c.w]||!Array.isArray(c.path)||!Array.isArray(c.moves)||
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
  return {name:(q?'天翔':g?'回澜':d?'掠影':n>=6?'连星':'听雨')+['刀','枪','弓','炮','铳','刺','锤','镰','扇','轮','琴','盾'][c.w],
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
    s.stats.swaps++;if(s.smith)Smith.proc(s,5);
    if(s.practice===true&&s.step===6){s.phase='taught';events(s,'won')}
    return;
  }
  if(p.ink<100){pop(s,p,'墨未满');return}
  const c=currentClip(s);
  if(!c){pop(s,p,'先出招，再唤影');return}
  let a=choose(s,aim),o=offset(p,a+PI/2,48),target=nearest(s,a);
  if(target&&s.seal!==1){
    a=angle(target,p)+PI;
    o=bound(offset(target,a,[81,148,194,179,235,74,98,174,159,219,168,79][c.w]));
    a=angle(o,target);
  }
  s.echo=makeGhost(c,o,a);s.used=clone(c);
  if(s.slot<s.deck.length)s.slot=(s.slot+1)%s.deck.length;
  p.ink=0;s.stats.echoes++;if(s.smith)Smith.proc(s,4,target);
  effect(s,'summon',ghostAt(s.echo));
  if(s.practice===true&&s.step===5)s.step=6;
}
function ghostFire(s,g,m){
  const o=transform(g,m[2],m[3]),a=m[4]/100+g.rotate,w=g.clip.w;
  if(m[1]===1){g.guard=16;effect(s,'ward',o);return}
  if(m[1]===2){effect(s,'trail',o,{a,ghost:true});return}
  const fin=m[5]===2,power=m[6]/40;
  if(w>=5)return Arms.arc(s,w,o,a,m[5],m[6],true,m[1]===3);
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
  const anchor=bound(offset(p,a,[92,140,228,197,266,81,120,167,186,211,165,74][c.w]));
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
      const z=w>=5?Arms.mirror(o,a,w,m[1]===3,m[5]):m[1]===3?disc(o,172):w===0?sector(o,a,136,1.33):lane(o,offset(o,a,w===1?232:552),w===1?38:19);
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
  if(e.hp<=0||e.spawn>0||e.shift)return false;
  const p=s.p,stats=s.stats,own=source==='basic',echo=source==='echo';
  if(s.road?.room?.plan&&Tactics.shield(s,e,source,impact))return true;
  if(e.patrol!=null&&Road.patrolStrike(s,e,source,impact))return true;
  if(e.type>=6&&s.road?.room?.current){
    dmg*=.28;poise*=.56;
  }
  if(e.type>=6&&s.road?.room?.edict&&!e.break){
    dmg*=source==='counter'||source==='thread'?.82:.46;
  }
  if(s.spar121?.focus===7&&e.type>=6)return true;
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
    if(p.perfect){dmg+=110;p.perfect=false}
    if(s.seal===3&&p.fervor>0)dmg*=1.3;
  }
  if(s.diff>=2&&s.order121&&s.order121.id!==e.id){
    const chief=captain121(s);
    if(chief&&distance(chief,e)<=272){dmg*=.76;poise*=.66}
  }
  if(e.routed121>0){dmg*=1.16;poise*=1.4}
  if(e.break)dmg*=has(s,9)?2:1.45;
  if(has(s,1)&&e.burn>0)dmg*=1.40;
  if(has(s,4)&&e.hp/e.max<.45)dmg*=1.55;
  if(source==='art'&&has(s,22))dmg*=1.38;
  const fire=countSet(s,0),wind=countSet(s,2);
  if(fire>=2&&(own||source==='art'))dmg*=1.18+.05*(fire-2);
  if(wind>=2&&p.bonus>0)dmg*=1.35+.07*(wind-2);
  if(own&&fire){
    if(countSet(s,1))poise*=1.25;
    if(wind&&p.bonus>0)dmg*=1.18;
    if(countSet(s,3))qi(s,3)
  }
  if(s.field===2&&s.mark!=null&&e.id!==s.mark)dmg*=.5;
  if((own&&has(s,0))||((source==='art'||own&&impact.fin)&&has(s,1)))e.burn=120;
  if(own||echo||source==='art'||source==='counter'){
    const last=echo?e.lastPlayer:e.lastShade;
    if(last!=null&&s.tick-last<=(s.seal===1?25:13)&&s.tick>=(e.linkCd||0)){
      dmg+=47;poise+=38;stats.links++;if(s.build127?.job===12){dmg+=60;qi(s,12)}stats.score+=45;
      if(s.smith)Smith.proc(s,6,e);e.linkCd=s.tick+16;effect(s,'link',e);pop(s,e,'合璧','#92ffe1');ink(s,12);
      if(e.type===8)crack(s,8);
    }
    if(echo)e.lastShade=s.tick;else e.lastPlayer=s.tick;
  }
  if(comboHit||echo){
    if(++p.streak>stats.streak)stats.streak=p.streak;
    p.combo=105;
  }
  if(e.type>=6&&s.ward){dmg*=.25;poise*=.34}
  switch(s.build127?.job){
    case 1:if(distance(p,e)>=240)dmg*=1.35;break;
    case 2:if(own&&distance(p,e)<=95)poise*=1.8;break;
    case 3:if(p.hp<p.max*.5)dmg*=1.45;break;
    case 4:if(echo)dmg*=1.6;break;
    case 13:if(e.type>=6)dmg*=1.28;break;
    case 14:if(p.streak>5)dmg*=1.3;break
  }
  if(s.build127){const b=s.build127;dmg*=(1+b.v[1]/100)*(b.mask&2?10:1);poise*=1+b.v[4]/100}
  if(s.smith)[dmg,poise]=Smith.strike(s,e,source,impact,dmg,poise);
  const n=Road.woundLimit(e,Math.max(1,Math.round(dmg)));
  if(!n)return false;
  stats.damage+=Math.min(n,e.hp);
  e.hp-=n;e.hit=6;
  if((own||source==='counter')&&!blocked){
    if(own){
      stats.hits++;
      if(s.smith){
        ink(s,Smith.get(s,'ink'));
        if(impact.fin&&s.smith.lastFin!==s.tick){s.smith.lastFin=s.tick;Smith.proc(s,8,e)}
        if(stats.hits%6===0)Smith.proc(s,11,e);
      }
      if(s.build127?.job===8){ink(s,5)}
      qi(s,(impact.fin?10:6)+(has(s,21)?6:0));ink(s,impact.fin?8:5);
      if(has(s,5)&&stats.hits%4===0)shoot(s,p,angle(p,e),12,58,0,'wave',16,32,true);
    }
    if(!s.practice)s.freeze=Math.max(s.freeze,impact.fin?3:1);
  }
  if(!e.break){
    e.poise-=poise;
    if(e.poise<=0&&e.hp>0){
      e.break=s.practice?76:Math.max(44,(e.type>=6?86:e.elite?62:71)-s.diff*6);e.move=null;e.recover=0;e.stun=e.break;e.poise=0;
      if(s.smith){e.break+=Smith.get(s,'heavy');e.stun=e.break;Smith.interrupt(s,e);Smith.proc(s,2,e)}
      e.cd=14;stats.breaks++;if(s.build127?.job===11){heal(s,8)}stats.score+=55;ink(s,9);
      pop(s,e,'破势','#ffe595');effect(s,'break',e,{r:e.r});
    }
  }
  if((e.break||e.shift||e.hp<=0)&&s.road?.room?.plan)Tactics.broken(s,e);
  if((e.break||e.hp<=0)&&s.order121?.id===e.id)breakOrder121(s,e);
  if((e.break||e.hp<=0)&&(e.roadSkin!=null||e.duel))Road.interrupt(s,e);
  if(source!=='burn'||!s.practice)effect(s,'impact',e,{n,source,fin:!!impact.fin,blocked,tip:!!impact.tip});
  if(s.practice===true&&s.step===1&&stats.hits>=3){
    s.step=2;e.stun=0;e.break=0;e.cd=34;e.move=null;e.poise=e.posture||FOES[e.type].poise;
    p.attack=null;p.lock=0;
  }
  if(s.road?.room?.plan)Tactics.remember(s,e,source,impact);
  else if(s.road&&e.type>=6)Tactics.rally(s,e,source);
  if(s.practice)e.hp=e.max;
  if(e.hp<=0){
    if(s.road)Road.defeated(s,e);
    if(s.smith){Smith.interrupt(s,e);Smith.proc(s,9)}
    e.move=null;stats.kills++;if(s.build127?.job===5){heal(s,4)}s.roomKills++;stats.score+=e.type>5?800:100;
    if(s.mark===e.id){s.mark=null;events(s,'warning',{text:e.rider?'驿使已截':'令旗已破'})}
    effect(s,'defeat',e,{kind:e.type,face:e.face,r:e.r,skin:e.roadSkin});
    if(has(s,20)&&s.roomKills<=6)heal(s,Math.max(6,Math.ceil(p.max*.03)));
    if(has(s,3))delayHit(s,disc(e,154),7,72,42,'fire');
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
  if(s.road)Road.reflected(s,b);
  const foe=s.enemies.find(e=>e.id===b.owner&&e.hp>0);
  const a=foe?angle(b,foe):b.a+PI;
  b.a=a;b.speed=10;b.damage=48*(has(s,11)?2:1);b.r=10;b.life=100;
  b.friendly=true;b.source='return';b.poise=48;b.pass=false;b.struck=[];
}
function preserveDraw121(s){
  if(s.weapon!==2||s.practice)return;
  s.p.draw121=s.tick+120;pop(s,s.p,'半弦','#8effea')
}
function deflect(s,e,obj){
  const p=s.p;
  if(s.weapon===11){p.bastion=Math.min(3,(p.bastion||0)+1);pop(s,p,'盾印 ×'+p.bastion,'#ffe19b')}
  p.immune=18;p.guard=0;p.guardCd=0;p.guardQueue=0;p.hit=0;p.lock=0;
  p.attack={age:0,wind:0,n:1,sent:true,end:11};p.dir=e?angle(p,e):p.dir;
  preserveDraw121(s);
  if(s.observe121)s.observe121.parry=Math.min(2,s.observe121.parry+1);
  s.stats.parries++;if(s.smith){Smith.interrupt(s,e);Smith.proc(s,0,e)}if(s.build127?.job===9){heal(s,6)}s.stats.score+=60;s.roomParry++;
  if(s.mode===6)Road.dispel(s);
  if(s.mode===7)Road.leaveSigil(s,1);
  if(countSet(s,1)){
    if(countSet(s,2)&&p.dash<maxDash(s)){p.dash++;if(p.dash===maxDash(s))p.dashClock=0;pop(s,p,'回风','#75efcf')}
    if(countSet(s,3)&&s.roomParry<=5)heal(s,5)
  }
  qi(s,24+(has(s,11)?32:0));ink(s,28);
  s.freeze=4;effect(s,'clash',p);pop(s,p,'弹反','#ffecac');
  if(e){
    e.follow121=0;
    if(e.roadSkin!=null||e.duel)Road.interrupt(s,e);
    if(e.duel&&obj.moveName121==='照壁反矢'){e.duel.screen=0;e.stun=Math.max(e.stun,38);e.move=null;pop(s,e,'镜破')}
    if(obj.projectile&&e.move?.reply121){e.move=null;e.cd=20}
  }
  if(obj.order121&&e)breakOrder121(s,e);
  if(obj.ghost){
    s.mirror=null;s.stats.mirrorBreaks++;s.stats.score+=200;crack(s,8,2);
    s.zones.forEach(z=>{if(z.ghost)z.cancelled=true});
    ink(s,30);events(s,'warning',{text:'镜招已破'});
  }
  crack(s,6);
  if(has(s,10)&&s.roomParry<=5)heal(s,Math.max(8,Math.ceil(s.p.max*.05)));
  if(has(s,6))friendly(s,disc(p,194),78,48,'counter');
  if(e&&e.hp>0&&!obj.projectile&&!obj.placed){
    e.stun=Math.max(e.stun,e.type>5?19:34);e.move=null;
    strike(s,e,53,68+(pair(s,1)?40+16*(countSet(s,1)-2):0),'counter',{fin:true});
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
      preserveDraw121(s);
      if(s.observe121)s.observe121.evade=Math.min(2,s.observe121.evade+1);
      p.perfectDash=true;s.stats.evades++;if(s.smith)Smith.proc(s,1,e);if(s.road)Road.perfect(s);if(s.build127?.job===10){qi(s,25)}s.stats.score+=52;crack(s,6);
      qi(s,20+(countSet(s,2)&&countSet(s,3)?15:0));ink(s,22);p.immune=Math.max(p.immune,16);s.freeze=2;
      effect(s,'perfect',p);pop(s,p,'掠影','#a4fffc');
      if(has(s,16)){qi(s,18);for(const f of s.enemies)if(distance(f,p)<370)f.slow=Math.max(180,f.slow||0)}
      if(has(s,17))p.perfect=true;
    }
    return false;
  }
  if(p.guard>0&&!obj.dodgeOnly){deflect(s,e,obj);p.volley133=18;return true}
  if(p.volley133>0&&obj.projectile)return true
  if(p.immune>0)return false;
  if(!obj.dodgeOnly&&s.echo?.guard&&distance(ghostAt(s.echo),p)<125){
    s.echo.guard=0;effect(s,'clash',p);p.immune=10;return true;
  }
  if(s.practice){
    pop(s,p,s.practice===true?(s.step===2?'横条满时按架':'本课练习闪身'):'受击','#ffb89b');
    p.immune=19;return false;
  }
  return suffer(s,damage,e,parryable,name,obj);
}
function suffer(s,damage,e,parryable,name,obj){
  const p=s.p;
  let n=damage*DIFFICULTY[s.diff].damage*(s.mode===3?Math.min(3,1+s.cleared*.04):s.road?.room?.leg?.damage||1);
  if(s.road){
    if(!s.roomHits&&Road.has(s.road,5))n*=.5;
    s.road.hits++;
  }
  if(!s.roomHits&&breadth133(s)===4){n*=.5;pop(s,p,'四象','#8ed8ff')}
  if(has(s,19)&&s.roomHits<2)n*=.5;
  if(s.build127?.mask&1)return false;
  if(s.build127?.job===6&&s.roomHits<2)n*=.6;
  if(s.build127?.job===15&&p.hp<p.max*.3)n*=.55;
  if(s.build127)n*=1-s.build127.v[2]/100;
  if(s.smith)n=Smith.block(s,n,e,obj);
  n=Math.round(n);s.stats.combo=0;p.streak=0;
  s.roomHits++;p.hp=Math.max(0,p.hp-n);p.immune=37;p.hit=13;p.guard=0;cancel(p);
  s.freeze=3;effect(s,'wound',p,{n});s.cause=name;
  if(n&&s.smith)Smith.proc(s,10,e);
  if(s.spar121){
    const a=s.spar121;
    a.last={name,type:e?.type,shape:obj.shape,projectile:!!obj.projectile,parryable,
      floor:!!obj.floor,reply:!!obj.reply121,follow:!!obj.link121,hp:n};
    if(!a.names.includes(name))a.names.push(name)
  }
  if(p.hp<=0&&s.spar121?.focus===7)p.hp=1;
  if(p.hp<=0){
    if(has(s,23)&&!s.revived){
      s.revived=true;heal(s,Math.max(50,Math.ceil(p.max*.35)));p.immune=130;events(s,'warning',{text:'涅槃 · 复起'});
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
  if(b.kind===9&&Arms.fly(s,b))return;
  if(s.road||b.turn||b.split||b.seek)Road.flight(s,b);
  const old=pos(b);b.x+=Math.cos(b.a)*b.speed;b.y+=Math.sin(b.a)*b.speed;
  b.life--;
  if(b.friendly){
    if(isBoss(s.stage)&&Road.screen(s,b,old))return;
    trigger(s,lane(old,b,b.r));
    for(const e of s.enemies){
      if(e.spawn||e.hp<=0||b.struck.includes(e.id)||lineDist(old,b,e)>e.r+b.r)continue;
      if(strike(s,e,b.damage,b.poise,b.source,{fin:b.fin,origin:old}))b.struck.push(e.id);
      if(!b.pass){b.life=0;break}
    }
  }else if(lineDist(old,b,s.p)<s.p.r+b.r){
    const e=s.enemies.find(e=>e.id===b.owner);
    if(hurt(s,b.damage,e,true,b.moveName121||'飞矢',b))reflect(s,b);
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
  const p=s.p,w=s.weapon;let chain=w===4?(charge>=28&&charge<=36?2:0):w===2?(charge>=39?2:0):p.link>0?(p.chain+1)%3:0;
  let wind=w>=2?0:w===1?[5,6,9][chain]:[4,5,8][chain];
  let end=w===3?(chain===2?25:12):w===4?19:w===2?13:w===1?[20,21,29][chain]:[17,18,26][chain];
  if(w>=5)[chain,wind,end]=armPack.rhythm(w,charge,chain);
  p.chain=chain;p.dir=choose(s,dir);p.link=end+26;p.lock=end;p.queued=null;p.charge=0;
  p.attack={age:0,wind,end,n:chain,sent:false,charge,a:p.dir};
  s.stats.attacks++;
}
function release(s,a){
  const p=s.p,w=s.weapon,n=a.n,fin=n===2;
  a.sent=true;
  if(w<2)nudge(p,a.a,w===1?(fin?24:9):(fin?19:12));
  remember(s,0,a.a,n,a.charge);
  if(w>=5)return Arms.arc(s,w,p,a.a,n,a.charge);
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
  p.dir=choose(s,aim);p.immune=32;p.qi=(has(s,22)?30:0)+Math.floor(Math.max(0,(s.build127?.v[3]||0)-75)/5);p.lock=23;p.fervor=180;
  p.attack={age:0,end:23,art:true,sent:true};
  if(breadth133(s)>=3)qi(s,15);
  s.stats.arts++;if(s.smith)Smith.proc(s,3);if(s.build127?.job===7){qi(s,25)}s.freeze=4;remember(s,3,p.dir);
  effect(s,'ultimate',p,{a:p.dir,w});const a=p.dir;
  if(w>=5)Arms.arc(s,w,p,a,2,40,false,true);
  else if(w===0){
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
  if(s.smith?.feather)s.smith.feather=0;else p.dash--;p.dashDir=a;p.perfectDash=false;p.dashHit=[];p.bonus=90;
  p.dir=a;remember(s,2,a);effect(s,'trail',p,{a});
  if(has(s,14))delayHit(s,disc(p,132),16,65,36,'echo');
  if(!s.practice&&[...s.zones,...s.enemies.map(e=>e.move)].some(z=>z&&!z.good&&z.life<=11&&inside(z,p)))hurt(s,0,null,false,'');
  if(s.practice===true&&s.step===3&&s.zones.some(z=>z.lesson&&z.life<=19&&inside(z,p,18))){
    s.step=4;s.zones=[];p.qi=100;
  }
}
// 红招预警只作提示，招架不消耗闪身。
function redAlert(s){
  if(s.p.dash<=0||s.p.evading)return false;
  const imminent=z=>z&&!z.good&&!z.cancelled&&z.parryable===false&&z.life>0&&z.life<=14&&inside(z,s.p);
  return s.zones.some(imminent)||s.enemies.some(e=>e.hp>0&&imminent(e.move));
}
function controls(s,c){
  const p=s.p,school=s.practice===true;
  for(const key of ['volley133','hit','swap','immune','bonus','guard','guardCd','lock','link','combo','fervor'])
    if(p[key]>0)p[key]--;
  if(!p.combo)p.streak=0;
  if(p.dash<maxDash(s)&&++p.dashClock>=dashCd(s)){p.dash++;p.dashClock=0}
  if(s.build127?.mask&4){p.qi=100;p.ink=100}
  if(s.build127?.mask&8)p.dash=maxDash(s);
  if(s.practice==='dojo'){p.qi=100;p.ink=100;p.dash=maxDash(s)}
  if(p.queued&&--p.queued.life<=0)p.queued=null;
  if(c.cycle)nextCard(s);
  if(c.echo&&(!school||s.step>=5))callGhost(s,c.aim);
  if(p.guardQueue>0)p.guardQueue--;
  if((c.guard||c.defend)&&(!school||s.step>=2)&&canBuffer(p))p.guardQueue=9;
  if(c.dash&&(!school||s.step>=3)){dodge(s,c);p.guardQueue=0}
  else if(p.guardQueue>0&&p.guardCd===0&&!p.evading&&(!school||s.step>=2)){
    cancel(p);p.guardQueue=0;p.guard=guardTime(s);p.guardCd=guardCd(s);
    p.dir=choose(s,c.aim);remember(s,1,p.dir);effect(s,'ward',p);
  }else if(c.art&&!p.evading&&(!school||s.step>=4))ultimate(s,c.aim);
  if(p.evading){
    nudge(p,p.dashDir,p.evading>3?13.5:8);
    if(has(s,15))for(const e of s.enemies)if(!p.dashHit.includes(e.id)&&distance(p,e)<e.r+30){
      strike(s,e,52,45,'step');p.dashHit.push(e.id);
    }
    p.evading--;p.walking=false;p.vx=p.vy=0;
  }else{
    const repeat=c.held&&(s.weapon===3||c.simple&&!p.lock&&!p.guard&&!p.shotHeld&&s.weapon!==4&&s.weapon!==10);
    if((c.attack||repeat)&&(!school||s.step===1||s.step>=5))p.queued={life:9,dir:c.aim??null};
    if(p.queued&&!p.guard&&!p.lock&&p.hit<8){
      if(s.weapon===2||s.weapon===4||s.weapon===6||s.weapon===10){
        if(s.weapon===2&&!p.shotHeld&&p.draw121>s.tick){p.charge=20;p.draw121=0}
        p.shotHeld=true;p.queued=null
      }
      else beginAttack(s,p.queued.dir);
    }
    if(p.shotHeld){
      p.charge=Math.min(40,p.charge+1);p.dir=choose(s,c.aim);
      if(!c.held||c.simple&&(s.weapon===2||s.weapon===6)&&p.charge===40){p.shotHeld=false;beginAttack(s,p.dir,p.charge)}
    }
    const a=p.attack,x=c.x||0,y=c.y||0,magnitude=Math.hypot(x,y);
    if(a){
      if(!a.sent&&a.age>=a.wind)release(s,a);
      if(++a.age>=a.end)p.attack=null;
    }
    const speed=4.16*(s.road?.law===6?1.18:1)*(1+((s.build127?.v[5]||0)+Smith.get(s,'step'))/100)*(has(s,13)?1.18:1)*(p.guard?.32:p.charge?.7:a?(a.art?.16:.59):1);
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
  let time=Math.max(24,Math.round(frames*(s.practice?1.22:DIFFICULTY[s.diff].tell)*(e.enraged?.88:e.elite?.96:1)));
  if(e.standardLife>0&&Math.abs(e.standardLife-time)<32)time=e.standardLife+32;
  if(e.elite)damage=Math.round(damage*1.18);
  if(s.spar121&&!s.spar121.names.includes(name))s.spar121.names.push(name);
  e.move={...zone,name,life:time,max:time,damage,parryable,kind,...extra};
  if(strictTide(s)&&!parryable&&kind!=='shoot'&&time>=34&&
    (e.type>=6||s.diff>=2&&e.elite||s.mode===7&&e.elite)&&
    !s.road?.room?.edict&&!s.zones.some(v=>v.dodgeOnly&&!v.cancelled)){
    e.move.dodgeOnly=true;
  }
  const v=s.observe121;
  if(s.diff>=2&&v&&v.vx*v.vx+v.vy*v.vy>1.44&&['shoot','rush','leap','rune'].includes(kind))
    e.move.track121={x:s.p.x,y:s.p.y,vx:v.vx,vy:v.vy,swaps:s.stats.swaps};
  // 可连携的起手亮出双箭头。打空的玩家会引来补刀，招架和破势可以截断。
  if(!s.practice&&s.diff>=2&&!extra.reply121){
    const r=s.observe121;
    e.move.link121=!!(r&&(r.miss>0||s.diff===3&&r.press>0||
      e.elite&&e.step%2===1||e.type>=6&&e.enraged&&e.step%2===1))
  }
  e.speed=0;
  effect(s,'warn',e,{parryable,kind});
}
// 只记录已经发生过的位移与招架。战术选招不读取按键、玩家冷却或将来输入。
function observe121(s){
  const p=s.p;
  const r=s.observe121||(s.observe121={x:p.x,y:p.y,vx:0,vy:0,still:0,parry:0,evade:0,arc:0,focus:0});
  let x=p.x-r.x,y=p.y-r.y;
  r.x=p.x;r.y=p.y;
  // 易位、大幅突进不能算作匀速。追击者得重新观察。
  if(x*x+y*y>49){r.vx=r.vy=r.still=0;x=y=0}
  r.vx=.89*r.vx+.11*x;r.vy=.89*r.vy+.11*y;
  r.still=x*x+y*y<.4?Math.min(240,r.still+1):Math.max(0,r.still-4);
  r.parry=Math.max(0,r.parry-.006);r.evade=Math.max(0,r.evade-.006);
  // 错开大范围压制，保留读招的空隙。
  if(r.arc>0)r.arc--;
  if(r.press>0)r.press--;
  if(r.miss>0)r.miss--;
  if(r.check&&s.tick>=r.check){
    if(r.hits===s.stats.hits)r.miss=64;
    r.check=0
  }
  if(s.stats.attacks>(r.attacks||0)){
    if(!r.check){r.check=s.tick+([0,1,5,6,7,11].includes(s.weapon)?14:32);r.hits=s.stats.hits}
    if(s.tick-r.swing<28)r.press=53;
    r.swing=s.tick;r.attacks=s.stats.attacks
  }
  // 只每 10 帧重选一次护卫目标，护住最接近玩家的弓手或狐祝。
  if(s.roomTime%10===0){
    let focus=null,best=Infinity;
    for(const q of s.enemies)if(q.hp>0&&!q.break&&(q.type===1||q.type===3)){
      const d=distance(q,p);
      if(d<best){best=d;focus=q}
    }
    r.focus=focus?.id||0
  }
}
// 记住上一招亮起后目标是否急停、折返。只影响下一次瞄准，不修正飞行中的箭或已画出的招式。
function readStep121(s,n,e=null){
  const r=s.observe121,p=s.p;
  if(e&&e.watch121>s.tick&&s.diff>=2&&r.vx*r.vx+r.vy*r.vy>1.44){
    const reverse=s.diff===3&&e.turn121===2;
    n*=reverse?-.55:.15;
    if(s.spar121)s.spar121.adjust={type:e.type,reverse}
  }
  return bound(at(p.x+r.vx*n,p.y+r.vy*n))
}
function remember121(s,e,z){
  const o=z.track121;
  if(!o||s.practice||s.diff<2)return;
  const x=s.p.x-o.x,y=s.p.y-o.y;
  // 换位与长距离闪身不参与推断。普通变向与原先方向的位移投影分开计算。
  if(x*x+y*y>Math.pow(z.max*5.3,2)||s.p.evading||o.swaps!==s.stats.swaps)return;
  const projection=(x*o.vx+y*o.vy)/(o.vx*o.vx+o.vy*o.vy);
  e.turn121=projection< -4?2:projection<z.max*.18?1:0;
  e.watch121=e.turn121?s.tick+228:0
}
// 绝境的交叉掩护。另一方已经亮招且夹角足够时才出手，约四秒内全队仅能配合一次。
function crossfire121(s,e,d){
  if(s.diff!==3||s.practice||s.order121||e.type>=6||e.routed121>0||e.previous121==='交叉掩护')return false;
  const r=s.observe121,p=s.p;
  if(!r||r.cover121>s.tick||d<96||s.enemies.length<2)return false;
  const rear=e.type===1||e.type===3;
  if(!rear&&d>275)return false;
  const a=angle(p,e),other=s.enemies.find(q=>q!==e&&q.hp>0&&!q.stun&&q.move&&q.move.life>=12&&
    q.move.max-q.move.life>=6&&q.move.kind!=='ring'&&!q.move.reply121&&
    (q.type===1||q.type===3||q.type===7)!==rear&&delta(a,angle(p,q))>.86);
  if(!other)return false;
  const aim=readStep121(s,rear?29:17,e),b=angle(e,aim);
  e.dir=b;
  // 金招可弹反。双环追击和另一轮配合不会叠在这次攻击上。
  if(rear)wind(s,e,{...pos(e),shape:'rays',a:b,count:3,spread:.21,speed:6.1},'交叉箭',49,13,true,'shoot',{smart121:true,cover121:true});
  else wind(s,e,lane(e,bound({...offset(e,b,d+57),r:e.r}),34),'夹锋刺',48,16,true,'rush',{smart121:true,cover121:true});
  e.move.link121=false;
  r.cover121=s.tick+226;
  e.older121=e.previous121||'';e.previous121='交叉掩护';
  s.stats.flanks=(s.stats.flanks||0)+1;
  if(s.spar121)s.spar121.flank=[other.type,e.type];
  return true
}
// 同一局、同一时机必得同一招。与选书、下一波阵型的随机流分开。
function plan121(s,e,n,d){
  const r=s.observe121,p=s.p,t=e.type;
  if(!r||s.practice)return '';
  const grade=s.diff;
  const roll=seedFor((s.seed^Math.imul(2654435761,e.id))>>>0,19*s.stage+n+13*t);
  const boss=t>=6;
  if(!boss&&roll%100>=[35,57,78,94][grade])return '';
  // 固定保留招牌招式。绝式、护印和炎狱不能被常规变招覆盖。
  if(boss&&(n===0||n%3===2&&n<5||
     t===6&&n%(e.enraged?6:5)===(e.enraged?5:4)||
     t===7&&(n%5===1&&n>1||n%5===4)||
     t===8&&(n%(e.enraged?7:6)===3||n%(e.enraged?7:6)===5)))return '';
  const a=angle(e,p),along=r.vx*Math.cos(a)+r.vy*Math.sin(a),across=r.vy*Math.cos(a)-r.vx*Math.sin(a);
  const strafe=Math.abs(across)>1.2,flee=along>1,still=r.still>=23;
  const block=r.parry>.68,evade=r.evade>.6;
  let best='',score=boss?2.9:1.9,i=0;
  const offer=(name,weight,wide=false)=>{
    i++;
    if(weight<=0||name===e.previous121||wide&&r.arc>0)return;
    const value=weight+((roll>>>(i*4))&15)*.092-(name===e.older121?1.4:0);
    if(value>score){best=name;score=value}
  };
  switch(t){
    case 0: // 绯刃：追赶逃跑的目标。玩家频繁弹反时改用扫腿，有意延迟第二刀。
      offer('截步刺',d>91||flee?5:0);
      offer('绊马扫',d<112&&(block||still)?6:0,true);
      offer('藏锋斩',d<=135?(evade?5:2):0);
      break;
    case 1: // 鹰弓：受压反冲，预判横走，落箭逼开长期停留的人。
      offer('崩弦退',d<151?8:0);
      offer('落雁',still||block?6:0,true);
      offer('追星矢',strafe||flee?6:d>260?3:1);
      offer('剪翼箭',strafe?4:2);
      break;
    case 2:
      offer('回身踏',d<=152?7:0,true);
      offer('横江撞',d>120&&(strafe||block)?7:0,true);
      offer('贯阵',d>135?(flee?6:3):0);
      break;
    case 3:
      offer('离魂环',evade||strafe?6:2,true);
      offer('断桥符',flee||still?7:2,true);
      offer('散萤',d<215?7:2);
      break;
    case 4:
      offer('震盾',d<=123&&(block||still)?7:0,true);
      offer('拦锋',d>89||r.focus?6:0);
      offer('旋盾',d<148?3:0);
      break;
    case 5:
      offer('回身月',d<125?7:0);
      offer('斜影袭',d>89&&(strafe||flee)?7:0,true);
      offer('断后镰',d>92?(evade?6:3):0);
      break;
    case 6:
      offer('裂地吼',d<167&&block?7:0,true);
      offer('吞山',d>151||flee?6:0,true);
      offer('猛虎回头',d<207?(strafe||evade?7:3):0);
      break;
    case 7:
      offer('冰河断',strafe||flee?7:0,true);
      offer('碎玉',d<175||still?6:0,true);
      offer('霜羽',d>188?4:2);
      break;
    case 8:
      offer('截影',s.echo&&distance(ghostAt(s.echo),p)<401?9:0,true);
      offer('焚心斩',d<215&&(block||still)?8:0,true);
      offer('掠阵戟',flee||strafe?7:0);
      offer('旋戟',d<225?4:0);
      break
  }
  return best
}
function tactical121(s,e,n,d){
  const name=plan121(s,e,n,d);
  if(!name)return false;
  const p=s.p,r=s.observe121;
  const lead=['截步刺','追星矢','剪翼箭','贯阵','横江撞','断桥符','散萤','拦锋','斜影袭','断后镰','吞山','冰河断','碎玉','霜羽','掠阵戟'].includes(name);
  const aim=readStep121(s,[5,12,21,28][s.diff],lead?e:null),a=angle(e,aim),here=angle(e,p);
  const mark=(zone,time,dmg,can,kind='hit',opts={})=>{
    wind(s,e,zone,name,time,dmg,can,kind,{smart121:true,...opts});
    if(!can)r.arc=[59,44,32,23][s.diff]
  };
  const strike=(radius,arc,time,dmg,can=true)=>mark(sector(e,here,radius,arc),time,dmg,can);
  const dash=(width,reach,time,dmg,can=true)=>{
    const to=bound({...offset(e,a,Math.min(reach,distance(e,aim)+98)),r:e.r});
    mark(lane(e,to,width),time,dmg,can,'rush')
  };
  const fire=(count,spread,speed,time,dmg)=>{
    const dir=angle(e,readStep121(s,Math.min(43,[8,19,30,41][s.diff]+d/68),e));
    mark({...pos(e),shape:'rays',a:dir,count,spread,speed},time,dmg,true,'shoot')
  };
  const wall=(size,width,time,dmg)=>{
    const b=Math.atan2(r.vy,r.vx)+PI/2;
    mark(lane(offset(aim,b,-size),offset(aim,b,size),width),time,dmg,false,'rune')
  };
  e.dir=a;
  switch(name){
    case '截步刺':dash(31,276,37,16);break;
    case '绊马扫':strike(118,1.69,48,15,false);break;
    case '藏锋斩':strike(144,1.55,52,18);break;
    case '崩弦退':mark(disc(e,128),43,13,true,'hit',{retreat121:here+PI});break;
    case '落雁':mark(disc(p,78),52,14,false,'rune');break;
    case '追星矢':fire(1,0,8.9,35,16);break;
    case '剪翼箭':fire(4,.168,5.6,43,11);break;
    case '回身踏':mark(disc(e,151),54,21,false,'slam');break;
    case '横江撞':dash(45,466,55,20,false);break;
    case '贯阵':dash(39,478,37,19);break;
    case '离魂环':mark(ring(p,85,228),61,17,false,'ring');break;
    case '断桥符':wall(174,45,57,16);break;
    case '散萤':fire(5,.32,4.8,46,12);break;
    case '震盾':mark(disc(e,131),49,17,false,'slam');break;
    case '拦锋':dash(43,232,44,17);break;
    case '旋盾':strike(150,2.04,46,18);break;
    case '回身月':strike(138,2.28,35,16);break;
    case '斜影袭':mark(disc(aim,84),41,16,false,'leap');break;
    case '断后镰':dash(31,269,33,17);break;
    case '裂地吼':mark(disc(e,176),52,21,false,'slam');break;
    case '吞山':mark(disc(aim,132),51,22,false,'leap');break;
    case '猛虎回头':strike(201,2.19,41,21);break;
    case '冰河断':wall(277,59,54,22);break;
    case '碎玉':mark(disc(aim,117),55,22,false,'rune');break;
    case '霜羽':fire(e.enraged?8:6,.176,6.54,44,15);break;
    case '截影':mark(lane(p,ghostAt(s.echo),55),59,21,false,'rune');break;
    case '焚心斩':strike(186,1.73,49,22,false);break;
    case '掠阵戟':dash(45,546,36,22);break;
    case '旋戟':strike(226,2.42,36,21);break;
    default:return false
  }
  e.older121=e.previous121||'';e.previous121=name;
  return true
}
function prepare(s,e){
  if(e.roadSkin!=null)return Road.prepare(s,e);
  const p=s.p,d=distance(e,p),n=e.step++,rage=e.enraged;
  if(crossfire121(s,e,d)||tactical121(s,e,n,d))return;
  // 预测只取亮招前一帧的移动方向。出招后绝不修正预警位置。
  const lead=s.practice?0:e.type===1?Math.min(18,s.diff*5+(e.elite?5:0)):
    (e.type===2||FOES[e.type].boss)&&s.diff>=2?Math.min(11,s.diff*3):0;
  const a=angle(e,lead?(e.watch121>s.tick?readStep121(s,lead,e):aimAhead(p,lead)):p);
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
    if(!e||e.hp<=0)return;
    for(let i=0;i<z.count;i++){
      shoot(s,z,z.a+(i-(z.count-1)/2)*z.spread,z.speed,z.damage,e.id,'hostile',8);
      const arrow=s.shots[s.shots.length-1];
      arrow.moveName121=z.name;
      arrow.cueSpan=z.max+Math.ceil(distance(z,s.p)/z.speed);
      if(z.reply121)arrow.reply121=true;
      if(z.turn)arrow.turn=z.turn;
      if(z.split)arrow.split=z.split;
    }
    effect(s,'loose',z,{a:z.a,enemy:true});
    if(z.after)Road.after(s,z,e,false);
    if(e.duel)Road.resolveCounter(s,e,z,false);
    return;
  }
  effect(s,'area',z,{zone:z,source:z.parryable?'enemy':'danger'});
  const parry=inside(z,s.p)&&hurt(s,z.damage,e,z.parryable,z.name,z);
  if(e&&!parry&&Number.isFinite(z.retreat121)){
    e.back121=17;e.retreat121=z.retreat121;
  }
  if(e&&!parry&&(z.kind==='rush'||z.kind==='leap')){
    if(z.to){e.x=z.to.x;e.y=z.to.y}
    else{e.x=z.x;e.y=z.y}
    bound(e);
  }
  if(z.residue)Tactics.counterseal(s,parry);
  if(z.retainer)Tactics.pursuit(s,z,e,parry);
  if(z.scheme!=null)Tactics.release(s,z,e,parry);
  if(z.after)Road.after(s,z,e,parry);
  if(e?.duel&&z.scheme==null)Road.resolveCounter(s,e,z,parry);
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
function pursuit121(s,e){
  // 第二拍重新观察走位，仍须排队占用一个攻击位，并给出完整预警。
  const p=s.p,d=distance(e,p),a=angle(e,p);
  const next=(z,name,frames,dmg,can,kind='hit')=>{
    e.dir=z.a??a;wind(s,e,z,name,frames,dmg,can,kind,{reply121:true,smart121:true});
    e.follow121=0
  };
  if(e.type===1||e.type===3||e.type===7){
    if(d>510)return false;
    const b=angle(e,readStep121(s,s.diff===3?27:16,e));
    next({...pos(e),shape:'rays',a:b,count:e.type===7?5:3,spread:.19,speed:6.3},'截行箭',37,13,true,'shoot')
  }else if(d<=145){
    if(e.type===2||e.type===4)next(disc(e,135),'余震',46,17,false,'slam');
    else next(sector(e,a,e.type>=6?194:148,1.77),'追身斩',37,17,true)
  }else{
    if(d>324)return false;
    const q=readStep121(s,s.diff===3?18:11,e),b=angle(e,q);
    next(lane(e,bound({...offset(e,b,d+53),r:e.r}),35),'追缝刺',42,17,true,'rush')
  }
  return true
}
function enemyStep(s,e){
  const p=s.p,dif=DIFFICULTY[s.diff],f=FOES[e.type],d=distance(e,p);
  e.speed=0;
  if(e.spawn>0){e.spawn--;return}
  if(e.routed121>0)e.routed121--;
  if(e.burn>0){e.burn--;e.ember131=(e.ember131||0)+1;if(e.ember131>=30){e.ember131=0;strike(s,e,has(s,0)?8:5,0,'burn')}if(!e.burn)e.ember131=0}
  if(e.hp<=0)return;
  for(const key of ['hit','recover','flash','slow','stun','blink'])if(e[key]>0)e[key]--;
  if(e.break>0&&--e.break===0)e.poise=e.posture||f.poise;
  if(s.spar121?.focus===7&&e.type>=6||s.road?.room?.plan&&Tactics.busy(s,e))return;
  if(f.boss){
    if(e.shift)return;
    if(e.roadSkin==null&&!e.enraged&&e.hp<=e.max*.64)activateWard(s,e);
    Road.challenge(s,e);
  }
  if(e.stun||e.recover){if(e.stun)e.follow121=0;return}
  if(e.rider){Road.ride(s,e);return}
  if(s.order121?.final&&s.order121.id===e.id)return;
  if(e.firstCall&&Tactics.retainer(s,e))return;
  if(e.back121>0){
    e.back121--;let dir=e.retreat121;
    const pos=offset(e,dir,21);
    if(pos.x<=left+e.r||pos.x>=right-e.r||pos.y<=top+e.r||pos.y>=bottom-e.r)
      dir=angle(e,at(W/2,H/2))+(e.id%2?1:-1)*.86;
    nudge(e,dir,4.5);e.speed=4.5;e.walk+=1.5;return
  }
  if(e.slow&&s.tick%2===0)return;
  if(e.move){
    if(--e.move.life<=0){
      const z=e.move;e.move=null;e.last=z.kind;e.flash=15;
      remember121(s,e,z);
      zoneHit(s,z,e);
      e.recover=s.practice?19:Math.round((f.boss?10:e.elite?11:15)*dif.pace);
      e.cd=s.practice?36:Math.round((f.boss?(e.enraged?18:28):[26,42,41,43,34,19][e.type])*dif.pace*(e.elite?.81:1)/(s.smith?.env.pace||1));
      // Escalate recovery rhythm without reducing the readable parry wind-up.
      if(s.road?.room?.leg)e.cd=Math.max(1,Math.round(e.cd/s.road.room.leg.pace));
      if(e.type===0&&z.kind==='rush')e.cd=4;
      if(f.boss&&((e.type===6&&e.enraged&&e.step%6===1)||(e.type===8&&z.kind==='hit')))e.cd=5;
      if(e.type===5&&z.kind==='leap')e.cd=2;
      if(z.link121&&e.hp>0&&!e.break&&!e.stun){
        e.follow121=s.tick+54;e.cd=5;
      }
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
  if(e.follow121>s.tick&&!e.cd&&attackSlot(s,e)&&pursuit121(s,e))return;
  const melee=e.type===0||e.type===4;
  let range=s.practice?140:f.range+[7,27,20,22,6,13,16,24,18][e.type];
  // 开阔处的绯刃截击撤退路线。先验证这次确实会突刺，以免近战在射程外空挥。
  if(e.roadSkin!=null)range=[261,491,402,503,213,323,458,552,485,546,463,528][e.roadSkin];
  if(e.patrol!=null&&e.attackIndex%3!==1)range=[375,552,481,484][e.patrol];
  if(!s.practice&&e.type===4&&s.observe121?.focus&&d>range&&d<=177&&
      plan121(s,e,e.step,d)==='拦锋')range=d;
  if(!s.practice&&e.type===0&&d>range&&d<174+18*s.diff&&!e.cd&&plan121(s,e,e.step,d)==='截步刺')range=d;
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
    const read=s.observe121;
    if(e.type===4&&read?.focus&&d>132){
      const ally=s.enemies.find(b=>b.id===read.focus&&b.hp>0);
      if(ally&&distance(ally,p)>108&&distance(ally,p)<413){
        const cover=offset(ally,angle(ally,p),Math.min(114,distance(ally,p)*.47));
        const gap=distance(e,cover);
        dir=angle(e,cover);rate=gap>40?1.35:gap>10?.78:.16
      }
    }else if(e.type===5&&d>range){
      const prey=readStep121(s,16+6*s.diff);
      const flank=bound(offset(prey,a+side*PI/2,117));
      dir=angle(e,flank);rate=1.3
    }else if(ranged&&e.cd>0&&d>=237&&d<=413){
      // 后排分开角度，避免挤成同一条箭道。边线处朝场内展开。
      const twin=s.enemies.find(b=>b!==e&&b.hp>0&&(b.type===1||b.type===3)&&distance(b,e)<151);
      if(twin){
        const center=e.x<left+93||e.x>right-93||e.y<top+77||e.y>bottom-77;
        dir=center?angle(e,at(W/2,H/2))+side*.74:angle(twin,e);rate=1.24
      }
    }
    if(d>420&&!ranged)rate*=1.23;
    if(e.elite)rate*=1.13;
  }
  if(s.practice&&d<113)rate=0;
  if(e.type===5&&d>200&&e.step%2===0)e.blink=12;
  e.speed=f.speed*dif.speed*rate*(s.smith?.env.speed||1)*(s.road?.law===6?1.18:s.road?.room?.leg?.speed||1)*(e.enraged?1.13:1)/60;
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
// The old red guard rule stands unless the painter displays the violet 避
// cue. Delay and size are fixed at cast time; no input or cooldown reading.
function strictTide(s){
  return s.tideRules===1&&!s.practice&&!s.spar121&&s.mode!==1&&s.road?.kind!==1&&
    (s.mode===7||s.diff>0||s.mode===6&&s.cleared>=5);
}
function dodgePrompt(s){
  const horizon=Math.max(23,Math.min(34,guardWindow(s)+3));
  const urgent=z=>z?.dodgeOnly&&!z.cancelled&&z.life<=horizon&&z.life>0&&inside(z,s.p);
  return s.zones.some(urgent)||s.enemies.some(e=>e.hp>0&&urgent(e.move)&&
    e.move.life+moveDelay(s,e,e.move)<=horizon);
}
function pressureTide(s){
  if(!strictTide(s)||s.roomTime<68)return;
  const v=s.observe121,p=s.p,q=s.road?.room;
  if(v.orderCd>0){v.orderCd--;return}
  if(q?.plan||q?.call||q?.edict||q?.current||q?.guardian||q?.armed||s.smith?.sig||s.order121||
     q&&!['b','k','q','t'].includes(q.m))return;
  const e=s.enemies.find(e=>e.hp>0&&!e.spawn&&(e.type>=6||e.elite));
  if(!e||e.stun||e.break||e.shift)return;
  const boss=e.type>=6,d=distance(p,e),rank=q?.leg?.rank??s.road?.area??chapter(s.stage);
  // Punish repeated patterns instead of weapon classes. Attack from range
  // with any weapon, and the sentry will close a predicted escape lane.
  v.keepAway=d>282?Math.min(240,(v.keepAway||0)+1):Math.max(0,(v.keepAway||0)-3);
  const chase=v.keepAway>=48,brace=v.parry>=1.04,rooted=v.still>=39;
  if(!chase&&!brace&&!rooted&&(!boss||s.diff<2&&s.mode!==7||s.roomTime<156))return;
  if(s.zones.some(z=>!z.cancelled&&!z.good&&(z.dodgeOnly||z.surge||z.weather))||
     s.enemies.some(o=>o.move?.dodgeOnly))return;
  const dly=(s.diff===0?68:s.diff===1?59:53),str=17+2*s.diff+(boss?4:0);
  const mark=(z,t,name,avoid=true)=>hostile(s,z,t,str,e,!avoid,name,
    {dodgeOnly:avoid,placed:true,orderTide:true});
  const a=angle(e,p),to=aimAhead(p,Math.min(21,11+3*s.diff));
  const hard=s.diff>=2||s.mode===7&&rank>=3||s.mode===6&&s.cleared>=10;
  if(chase){
    // The player can reverse, change lanes, cut towards the boss or dash
    // across. A second, gold line rewards a precisely timed parry.
    const lineA=angle(e,to);
    mark(lane(e,offset(e,lineA,1050),65),dly,'截流');
    if(hard)mark(lane(p,offset(p,a+PI,580),48),dly+39,'回马枪',false);
    v.keepAway=0;
  }else if(brace){
    mark(disc(p,124),dly,'裂地印');
    if(hard)mark(ring(p,127,271),dly+48,'回震');
  }else if(rooted){
    mark(disc(p,129),dly,'踏破');
    if(hard)mark(sector(e,a,296,1.27),dly+42,'割席',false);
  }else if((v.calls||0)%2){
    mark(ring(e,148,477),dly,'拒马');
    if(hard)mark(disc(e,148),dly+44,'合门',false);
  }else{
    const u=angle(p,to)+(distance(p,to)<3?PI*.5:0);
    mark(lane(offset(to,u+PI,175),offset(to,u,176),74),dly,'封步');
  }
  v.calls=(v.calls||0)+1;
  v.orderCd=Math.max(137,293-30*s.diff-Math.min(63,8*rank)-(boss?15:0));
  s.stats.pressure=(s.stats.pressure||0)+1;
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
    for(const k of ['attack','guard','defend','art','echo','cycle','dash','lamp'])if(c[k])(s.pending||={})[k]=true;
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
  if(!s.practice){observe121(s);roomMechanic(s);advanceOrder121(s);pressureTide(s)}
  if(s.road){
    Road.tick(s,c);
    if(s.phase==='lost'){bookmark(s);return}
    Tactics.tick(s)
  }
  if(s.smith)Smith.tick(s);
  stepGhost(s,s.echo);stepGhost(s,s.mirror);
  for(const e of s.enemies)if(e.hp>0)enemyStep(s,e);
  separate(s);
  for(const b of s.shots)if(b.life>0)fly(s,b);
  s.shots=s.shots.filter(b=>b.life>0);
  if(isBoss(s.stage)&&s.zones.length)Road.standards(s);
  for(const z of s.zones)if(--z.life===0&&!z.cancelled)
    zoneHit(s,z,z.owner?s.enemies.find(e=>e.id===z.owner):null);
  s.zones=s.zones.filter(z=>!z.cancelled&&z.life>0);
  s.enemies=s.enemies.filter(e=>e.hp>0);
  if(s.phase==='lost'){bookmark(s);return}
  if(s.road){Road.finishCheck(s);return}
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
  if(s?.tideRules!=null&&s.tideRules!==1||s?.mode===7&&s.tideRules!==1)return false;
  if(s?.build127&&(s.mode===1||s.build127.mask!==0||!Array.isArray(s.build127.v)||s.build127.v.length!==6||s.build127.v.some((x,i)=>!Number.isInteger(x)||x<0||x>[810,270,78,230,540,70][i])))return false;
  if(s?.objects!==undefined&&(!Array.isArray(s.objects)||s.objects.length>2||
     !s.objects.every(o=>o&&[1,3,7,10].includes(o.id)&&Number.isFinite(o.x)&&Number.isFinite(o.y)&&typeof o.spent==='boolean')))return false;
  if(!s||s.rev!==1||s.practice||s.spar121||!['pick','fight'].includes(s.phase)||
     !WEAPONS[s.weapon]||!DIFFICULTY[s.diff]||!MODES[s.mode]||!STAGES[s.stage]||
     !Number.isInteger(s.mode)||expedition(s.mode)!==(s.road?.kind===4)||
     !Number.isInteger(s.stage)||!Number.isSafeInteger(s.cleared)||s.cleared<0||s.cleared>=maxStages(s)||
     !(s.p?.hp>0&&s.p.hp<=s.p.max)||!Number.isFinite(s.p.x)||!Number.isFinite(s.p.y)||
     !s.stats||!Array.isArray(s.deck)||!s.deck.every(validClip)||!Array.isArray(s.books)||
     !s.books.every(i=>Number.isInteger(i)&&BOOKS[i])||!Array.isArray(s.choices)||
     !s.choices.every(i=>Number.isInteger(i)&&(BOOKS[i]||s.road&&i<=-2&&i>=-11))||!Array.isArray(s.enemies)||
     !s.enemies.every(e=>e&&Number.isInteger(e.type)&&FOES[e.type]&&
        (e.duel==null||Number.isFinite(e.duel.pressure)&&Number.isFinite(e.duel.wait)&&
          (!e.duel.window||Number.isFinite(e.duel.spot?.x)&&Number.isFinite(e.duel.spot?.y)))&&
        (e.patrol==null&&e.rider==null||s.road?.kind===4&&(!e.rider||s.mode===7&&s.road.room?.m==='u'&&s.road.room.runner===e.id)))||
     ![s.moves,s.track,s.shots,s.zones,s.waves].every(Array.isArray))return false;
  if(s.road&&(!Road.validity(s)||!Tactics.valid(s)))return false;
  if(s.smith&&!Smith.valid(s))return false;
  const observation=s.observe121;
  if(observation!=null&&![observation.x,observation.y,observation.vx,observation.vy,observation.still,
      observation.parry,observation.evade,observation.arc,observation.focus].every(Number.isFinite))return false;
  if(observation!=null&&['cover121','miss','press','check','hits','attacks','swing'].some(k=>
      observation[k]!=null&&!Number.isFinite(observation[k])))return false;
  for(const e of s.enemies){
    if(e.watch121!=null&&!Number.isFinite(e.watch121)||e.turn121!=null&&![0,1,2].includes(e.turn121))return false;
    const t=e.move?.track121;
    if(t!=null&&(![t.x,t.y,t.vx,t.vy,t.swaps].every(Number.isFinite)||t.vx*t.vx+t.vy*t.vy<1))return false
  }
  const order=s.order121;
  if(order!=null&&(!Number.isInteger(order.id)||order.id<1||!Number.isInteger(order.beat)||
    order.beat<0||order.beat>s.diff||!Number.isFinite(order.axis)||!Number.isInteger(order.wait)||
    order.wait<1||order.wait>120||!s.enemies.some(e=>e.id===order.id)||
    (order.final!=null&&(![6,7,8].includes(order.final)||!Number.isFinite(order.x)||!Number.isFinite(order.y)||
      !s.enemies.some(e=>e.id===order.id&&e.type===order.final)))))return false;
  if(s.echo&&!validClip(s.echo.clip)||s.mirror&&!validClip(s.mirror.clip)||s.rival&&!validClip(s.rival))return false;
  return true;
}
const score=s=>s.stats.score+Math.max(0,s.stats.streak*4);
function readyMove131(s,c,dt){
  const p=s.p,x=c.x,y=c.y,m=Math.hypot(x,y);
  if(m<=.12){const was=p.walking;p.walking=false;return was}
  const v=4.16*(1+((s.build127?.v[5]||0)+Smith.get(s,'step'))/100)*(has(s,13)?1.18:1)*Math.min(dt,60)*.06/Math.max(1,m);
  p.x+=v*x;p.y+=v*y;bound(p);
  p.walking=true;p.walk+=v*m*.31;p.dir=Math.atan2(y,x);
  if(Math.abs(x)>.07)p.face=x>0?1:-1;
  return true
}
const Arms=armPack.bind({pos,bound,nudge,offset,angle,distance,disc,sector,lane,ring,inside,shoot,friendly,delayHit,strike,trigger,effect,pop,reflect,qi});
const Smith=(typeof module==='object'&&module.exports?require('./crane-smith.js'):globalThis.CraneSmith).bind({
 distance,angle,offset,pos,disc,lane,ring,sector,shoot,delayHit,hostile,heal,ink,qi,pop,maxDash,reflect,bound,aimAhead,ghostAt,delta,events,effect
});
const Tactics=(typeof module==='object'&&module.exports?require('./crane-tactics.js'):globalThis.CraneTactics).bind({
  pos,at,offset,distance,angle,delta,clamp,bound,inside,lineDist,disc,lane,ring,sector,
  hostile,effect,events,pop,qi,ink,ghostAt,suffer,addFoe,Smith,wind,maxDash
});
const Road=(typeof module==='object'&&module.exports?require('./crane-road.js'):globalThis.CraneRoad).bind({
  Tactics,Smith,create,enter,objectsFor,addFoe,rnd,clamp,heal,qi,ink,pos,at,offset,angle,delta,distance,bound,inside,disc,lane,ring,sector,
  lineDist,aimAhead,effect,events,pop,delayHit,friendly,shoot,reflect,strike,maxDash,wind,hostile,ghostAt,suffer,
  enemyGhost,makeGhost,cut,drillClip,bookmark,clearRoom,DIFFICULTY,WEAPONS,MODES
});
return {Road,Smith,Arms,Tactics,mix133,tones133,readyMove131,JOBS129,W,H,LEN,WEAPONS,DIFFICULTY,MODES,BOOKS,SETS,SEALS,FIELDS,FOES,STAGES,LESSON,
  create,spar121,step,redAlert,dodgePrompt,troops,orderHint121,captain121,pick,reroll,retire,validRun,cut,describe,sample,validClip,ghostAt,currentClip,nextCard,fieldFor,WARD_TEXT,
  seedFor,inside,pose,score,chapter,isBoss,expedition,maxStages,maxDash,dashCd,guardTime,guardWindow,guardCd,parryCue,guardPrompt,cueState,arrowEta,countSet,pair,choose,
  at,offset,angle,distance,delta,clamp};
});
