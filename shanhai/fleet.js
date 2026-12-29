/* 同舟 · 共用一条船、各自的号令牌。所有操作编码成已校验的席位、牌位和目标。 */
'use strict';
(function(S){
 const {min,max}=Math;
 // 名称、类型、号角耗费、效果说明和与主战共用的结算操作。
 const list=[
  ['追燕','锋',1,'造成 4 伤害，加 1 星痕。','bolt4 mark1'],
  ['穿云','锋',2,'造成 6 点穿甲攻击，蓄锋 2。','pierce6 focus2'],
  ['归鞘','御',1,'得 3 甲，生成一把飞刃。','armor3 blade1'],
  ['屏山','御',1,'获得 5 甲。','armor5'],
  ['拦江','御',2,'获得 6 甲，本轮反击 2。','armor6 parry2'],
  ['夺盾','术',1,'夺取目标至多 5 甲，再给 2 甲。','steal5 armor2'],
  ['青烟','术',1,'施毒 2。','poison2'],
  ['百草','御',2,'清除常见负面，获得 1 净障。','repair1 ward1'],
  ['入骨','锋',1,'造成 3 伤害，扩散目标至多 2 层毒。','bolt3 spray2'],
  ['留白','术',1,'抽 1，下轮多抽 1。','draw1 reserve1'],
  ['双弦','术',3,'复刻下张锋，抽 1。','echo1 draw1'],
  ['拨弦','锋',1,'造成 3 伤害，默契 +1。','bolt3 together1'],
  ['燃灯','术',1,'焚去 1 张劫厄，蓄锋 2。','cleanse1 focus2'],
  ['绯火','锋',2,'造成 5 伤害，其他敌人各受 3 伤害。','bolt5 splash3'],
  ['烘炉','御',1,'获得 2 甲，下轮获得 4 甲。','armor2 shield4'],
  ['校弦','御',1,'获得 3 甲，目标本轮每段少打 1。','armor3 cut1'],
  ['千机','术',2,'机巧 +1，立刻运转一次。','forge1 drone1'],
  ['连矢','锋',1,'造成 3 伤害，再埋 3 点穿甲。','bolt3 pike3'],
  ['花雨','锋',1,'给予全体敌人 1 星痕。','sky1'],
  ['落月','锋',2,'造成 5 伤害，破绽 1。','bolt5 open1'],
  ['星门','御',1,'获得 4 甲，下轮落星 1。','armor4 arrow1'],
  ['褪墨','术',1,'移除并焚去手中至多 2 张劫厄，抽 1。','cleanse2 draw1'],
  ['山河','御',2,'获得 5 甲，封住目标附效。','armor5 seal1'],
  ['截笔','锋',1,'本轮无视反刺，造成 3 点穿甲攻击。','shed1 pierce3'],
  ['潮音','术',1,'翻转潮汐，默契 +1。','flip1 together1'],
  ['听海','御',2,'闪避 1 次，蓄锋 2。','vanish1 focus2'],
  ['击水','锋',1,'造成 3 伤害，下轮多抽 1。','bolt3 reserve1'],
  ['散财','术',1,'筹码 +2，抽 1。','chip2 draw1'],
  ['通宝','术',2,'多 1 气，筹码 +1。','qi1 chip1'],
  ['藏金','御',1,'获得 3 甲，筹码 +1。','armor3 chip1'],
  ['短兵','锋',1,'军卒 +1，造成 2 伤害。','soldier1 bolt2'],
  ['列阵','御',2,'军卒 +1，获得 6 甲。','soldier1 armor6'],
  ['夜袭','术',1,'目标虚弱 1。','weak1'],
  ['化蝶','术',1,'梦蝶 +1，默契 +1。','butterfly1 together1'],
  ['归梦','御',2,'获得 4 甲，梦蝶 +2。','armor4 butterfly2'],
  ['清露','锋',1,'目标每段少打 1，造成 4 伤害。','cut1 bolt4'],
  ['渡潮','术',1,'默契 +2。','together2'],
  ['前哨','锋',1,'造成 5 伤害。','bolt5'],
  ['接防','御',1,'获得 4 甲，下轮获得 1 甲。','armor4 shield1'],
  ['蒙眼','御',1,'目标本轮每段少打 2。','cut2'],
  ['滑轮','术',1,'下轮多 1 气。','charge1'],
  ['齐射','锋',2,'对全体发动一次 3 点攻击。','all3'],
  ['补帆','御',2,'得 4 甲，净障 +1。','armor4 ward1'],
  ['逆帆','术',2,'令目标改招，抽 1。','push1 draw1'],
  ['放锚','锋',1,'埋下 5 点穿甲，下轮触发。','pike5'],
  ['冲角','锋',2,'破坏至多 6 甲并造成等量穿甲伤害，再打 3。','break6 bolt3'],
  ['警钟','御',1,'下轮获得 5 甲，多抽 1。','shield5 reserve1'],
  ['启封','术',2,'抽 2，第一张可构筑手牌临时精炼。','draw2 polish1'],
  ['霜痕','锋',1,'穿甲 3，目标本轮每段少打 1。','pierce3 cut1'],
  ['抱雪','御',1,'得 3 甲，蓄锋 1。','armor3 focus1'],
  ['双月','锋',2,'连续两次各造成 4 点攻击。','bolt4 bolt4'],
  ['逐光','锋',1,'全体各打 2 点。','all2'],
  ['轮回','御',1,'得 2 甲，下轮多抽 1。','armor2 reserve1'],
  ['日冕','术',2,'全体各打 3 点，获得 2 甲。','all3 armor2'],
  ['拢弦','御',1,'得 2 甲，净障 1。','armor2 ward1'],
  ['急雨','锋',1,'造成 3 伤害，下轮获得 2 甲。','bolt3 shield2'],
  ['弦外','术',2,'抽 1 张，下轮多 1 气。','draw1 charge1'],
  ['过隙','术',1,'施毒 1，目标本轮每段少打 1。','poison1 cut1'],
  ['鸦羽','锋',2,'穿甲 4，施毒 2。','pierce4 poison2'],
  ['留灯','御',1,'得 1 甲，抽 1 张。','armor1 draw1'],
  ['鸣鼓','御',1,'得 2 甲，蓄锋 2。','armor2 focus2'],
  ['两响','锋',1,'连续两次各打 2 点。','bolt2 bolt2'],
  ['震海','术',2,'全敌各打 2 点，目标本轮每段少打 1。','all2 cut1'],
  ['提线','术',1,'加 1 星痕，下轮多抽 1 张。','mark1 reserve1'],
  ['红偶','御',1,'得 3 甲，本轮反击 1。','armor3 parry1'],
  ['断线','锋',2,'穿甲 5，抽 1 张。','pierce5 draw1'],
  ['鹤唳','锋',1,'打 3 点，蓄锋 1。','bolt3 focus1'],
  ['青霄','御',2,'得 4 甲，下轮获得 4 甲。','armor4 shield4'],
  ['羽阵','术',1,'下轮多抽 1 张，蓄锋 2。','reserve1 focus2'],
  ['齐发','锋',2,'先打 4 点，再穿甲 3 点。','bolt4 pierce3'],
  ['铸炮','术',1,'埋下 4 点穿甲，下轮触发。蓄锋 1。','pike4 focus1'],
  ['船舷','御',1,'得 2 甲，下轮获得 3 甲。','armor2 shield3'],
  ['飞钩','锋',1,'穿甲 3 点。','pierce3'],
  ['绊索','御',1,'获得 2 甲，目标本轮每击少打 1。','armor2 cut1'],
  ['回链','术',2,'夺取目标至多 4 甲，蓄锋 2。','steal4 focus2'],
  ['折光','术',1,'本轮抽 1 张。','draw1'],
  ['花照','御',1,'净障 1，下轮得 3 甲。','ward1 shield3'],
  ['两生','锋',2,'连续两次各穿甲 3 点。','pierce3 pierce3'],
  ['鲸落','锋',2,'全敌各受 3 点伤害。','all3'],
  ['回湾','御',1,'获得 4 甲。','armor4'],
  ['长歌','术',2,'下轮多 1 气，获得 3 甲。','charge1 armor3'],
  ['斜雨','锋',1,'打 3 点，令目标本轮每击少打 1。','bolt3 cut1'],
  ['伞骨','御',1,'得 2 甲，本轮反击 1。','armor2 parry1'],
  ['听檐','术',2,'抽 1 张，封住目标本轮附效。','draw1 seal1']
 ].map(([name,type,cost,desc,ops],id)=>({id,name,type,cost,desc,ops:ops.split(' ').map(s=>[s.replace(/\d+$/,''),Number(s.match(/\d+$/)[0])])}));
 const common=list.slice(36,48).map(v=>v.id);
 const valid=(x,n)=>Number.isSafeInteger(x)&&x>=0&&x<n;
 function init(r,heroes){
  const seats=heroes.map((hero,i)=>{
   const start=hero*3+(hero>=12?12:0);
   const reserve=S.shuffle(S.branch(r.seed,hero,726+i),common);
   return {hero,deck:[start,start+1,start+2,...reserve.slice(0,3)],reserve:reserve.slice(3),voice:0,orders:0,saved:0,resonated:0,upgrades:0}
  });
  r.fleet={seats,lead:0,votes:{},last:[],voyages:0}
 }
 function crew(r){return r?.fleet?.seats||[]}
 function multiplier(r){
  const more=max(0,crew(r).length-1);
  return [1+more*.17,1+more*.068]
 }
 function next(r){
  if(!r.fleet||!r.b)return;
  const f=r.fleet,b=r.b;
  const row=b.signalsAtSea={turn:b.turn,hand:[],used:[],watch:[],combined:[]};
  f.lead=(r.stat.turns-1)%f.seats.length;
  for(const [i,s] of f.seats.entries()){
   if(b.turn===1)s.voice=0;
   row.used.push(i===f.lead?-2:-1);
   if(i===f.lead){row.hand.push([]);continue}
   s.voice=min(3,s.voice+1);
   const draw=S.branch(r.seed,i+310,r.stat.turns);
   const cards=S.shuffle(draw,s.deck);
   const j=cards.findIndex(k=>list[k].cost<=s.voice&&k!==s.last);
   if(j>0)cards.unshift(cards.splice(j,1)[0]);
   row.hand.push(cards.slice(0,2))
  }
  S.note(r,'同舟换舵 · '+(f.lead+1)+' 席 '+S.heroes[f.seats[f.lead].hero].name+' 主理本轮。')
 }
 function state(r,i){
  const s=crew(r)[i],a=r.b?.signalsAtSea;
  if(!s||!a)return null;
  return {s,i,cards:a.hand[i].map(id=>list[id]),lead:a.used[i]===-2,used:a.used[i]}
 }
 function waiting(r){
  const row=r.b?.signalsAtSea;return row?row.used.map((n,i)=>n===-1?i:-1).filter(i=>i>=0):[]
 }
 function canSignal(r,i,j){
  if(!r.fleet||!r.b||!valid(i,r.fleet.seats.length)||!valid(j,30))return false;
  const z=state(r,i);
  if(!z||z.used!==-1||r.b.signalsAtSea.turn!==r.b.turn)return false;
  if(j===20)return true;
  const slot=Math.floor(j/10),e=r.b.enemies[j%10];
  return !!(z.cards[slot]&&e?.hp>0&&z.s.voice>=z.cards[slot].cost)
 }
 function signal(r,i,j,op){
  if(!canSignal(r,i,j))return false;
  const b=r.b,z=state(r,i),s=z.s,v=b.signalsAtSea;
  const title=(i+1)+' 席 '+S.heroes[s.hero].name;
  if(j===20){
   s.voice=min(3,s.voice+1);s.saved++;v.used[i]=99;
   S.note(r,title+' 留守，储备 1 号角。');return true
  }
  const c=z.cards[Math.floor(j/10)],target=b.enemies[j%10];
  v.used[i]=s.last=c.id;s.voice-=c.cost;s.orders++;
  v.watch.push({seat:i,type:c.type});
  S.note(r,title+'「'+c.name+'」 → '+S.foes[target.id].name);
  for(const [key,n] of c.ops){if(!r.hp||!S.alive(r).length)break;op(r,key,n,target)}
  return true
 }
 function resonate(r,type,op){
  const b=r.b,row=b.signalsAtSea;
  if(!row)return;
  for(const x of row.watch){
   if(x.type!==type||row.combined.includes(x.seat))continue;
   row.combined.push(x.seat);
   r.fleet.seats[x.seat].resonated++;
   if(type==='锋')op(r,'focus',2);
   else if(type==='御')op(r,'armor',2);
   else op(r,'together',1);
   S.note(r,'号令呼应 · '+(x.seat+1)+' 席，'+({锋:'蓄锋 +2',御:'护甲 +2',术:'默契 +1'})[type])
  }
 }
 function vote(r,i,j){
  if(!r.fleet||r.screen!=='map'||!valid(i,crew(r).length)||!valid(j,r.map[r.row]?.length||0)||!S.reachable(r,j))return false;
  const votes=r.fleet.votes;
  if(votes[i]===j)delete votes[i];else votes[i]=j;
  return true
 }
 function winner(r){
  if(!r.fleet||r.screen!=='map')return -1;
  const counts={};
  for(const j of Object.values(r.fleet.votes))if(S.reachable(r,j))counts[j]=(counts[j]||0)+1;
  // 领先路线有过半数选票才锁定，其余情况由舵手决定。
  return Number(Object.keys(counts).find(k=>counts[k]*2>crew(r).length)??-1)
 }
 function captain(r,action,i){
  if(!r?.fleet)return 0;
  if(action==='signal'||action==='ballot'||action==='rig')return i;
  if(action==='quit')return 0;
  return r.fleet.lead
 }
 function permit(r,seat,action,i,j){
  if(!r?.fleet||!valid(seat,crew(r).length)||r.screen==='result')return false;
  if(seat!==captain(r,action,i))return false;
  if(action==='signal')return canSignal(r,i,j);
  if(action==='go'&&winner(r)!==-1&&winner(r)!==i)return false;
  if(action==='end'&&waiting(r).length)return false;
  if(action==='rotate'&&Object.keys(r.fleet.votes).length)return false;
  return true
 }
 function tune(r,i,j){
  if(!r.fleet||r.screen!=='chapter'||!valid(i,crew(r).length)||!valid(j,6))return false;
  const s=crew(r)[i];if(s.fitted===r.act)return false;
  const slot=j%3+3,k=Math.floor(j/3);
  const id=s.reserve[k];
  if(!list[id])return false;
  const old=s.deck[slot];
  s.deck[slot]=id;s.reserve.splice(k,1);s.reserve.push(old);
  s.upgrades++;s.fitted=r.act;
  S.note(r,(i+1)+' 席换令 · '+list[old].name+' → '+list[id].name);return true
 }
 function movement(r,a){
  if(!r.fleet)return;
  if(a==='go'||a==='area'||a==='rotate'||a==='forecast')r.fleet.votes={};
  if(a==='go')r.fleet.voyages++
 }
 S.fleet={init,crew,list,multiplier,next,state,waiting,canSignal,signal,resonate,vote,winner,captain,permit,tune,movement}
})(globalThis.ShanhaiLib);
