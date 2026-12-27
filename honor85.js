// V85 • 各玩法独立记分，成就奖励统一由成就殿堂发放。
window.Honor85=(()=>{
'use strict';
const $=id=>document.getElementById(id);
const list=buildAchievementsCatalog(),base=list.slice(),index=new Map(),books=new Map();
const schools=FACTIONS.map(f=>[f.id,f.name.replace('(LOL)','')]);
const names=WSSMotion84.names;
const modes={'5p':'五人身份','8p':'八人身份','1v1':'单挑','3p':'三人乱斗',boss:'挑战首领',guozhan:'国战双将',doudizhu:'斗地主·武将',endless:'血战到底'};
const pledges=['本色','净手','快局','临机','封印'];
const seals=['常规','铁衣','伏兵','逆水','背水','孤军','坚城','夜袭','重围','绝境'];
const costs=[[0,0,0],[1,0,0],[0,1,0],[0,0,1],[0,1,1],[1,0,1],[2,0,0],[1,2,0],[2,2,1],[3,2,2]];
let stake=1,pledge=0,crane=0;
const mult=n=>[1,2,3].includes(+n)?+n:1;
const signed=n=>(n>=0?'+':'')+n;
function school(h){return h?.f}
function getVal(p){return p.honor85?.[this.id]||0}
function book(id,group,title,icon){
 books.set(id,{group,title,count:0});
 return (key,suffix,text,target=1,level=1)=>{
  const uid='v85_'+id+'_'+key;
  if(index.has(uid))throw Error('成就重复 '+uid);
  const a={id:uid,cat:'mini',book:id,icon,name:title+' · '+suffix,desc:text,target,getVal,level,rewardGold:[0,8,14,22][level],rewardExp:10*level,rewardRep:level*2};
  index.set(uid,a);list.push(a);books.get(id).count++;
 }
}
function patch(){return {...PROFILE.honor85}}
function earn(db,id,values){
 let newOnes=[];
 for(const [k,v] of Object.entries(values)){
  const key='v85_'+id+'_'+k,a=index.get(key);
  if(!v||!a||db[key]>=a.target)continue;
  db[key]=Math.min(a.target,(db[key]||0)+Number(v));
  if(db[key]>=a.target)newOnes.push(a.name)
 }
 return newOnes;
}
function award(a){return a.length?'　✦ '+a[0]+(a.length>1?' 等 '+a.length+' 项':'')+' 达成':''}
function active(){const h=PROFILE.honor85||{},forced=PROFILE.achievements?.forcedDone;
 if(forced&&Object.keys(forced).length)return list;
 const r=base.slice();for(const k in h){let a=index.get(k);if(a&&h[k]>=a.target)r.push(a)}return r
}

const missions85={
 land:['用连对、顺子或飞机出牌',s=>s.moves85.some(v=>v.cmd==='出牌'&&v.x.length>=5&&new Set(v.x.map(Poker67.rank)).size>=3&&v.x.every(c=>Poker67.rank(c)<15)&&Math.max(...v.x.map(Poker67.rank))-Math.min(...v.x.map(Poker67.rank))+1===new Set(v.x.map(Poker67.rank)).size&&new Set(v.x.map(c=>v.x.filter(w=>Poker67.rank(w)===Poker67.rank(c)).length)).size===1&&!v.x.some(c=>Poker67.rank(c)===2))],
 fast:['用多张牌收尾',s=>s.moves85.at(-1)?.x.length>=2],
 up:['以至少一组五张以上的牌出击',s=>s.moves85.some(v=>v.x.length>=5)],
 big:['打出五张组合',s=>s.moves85.some(v=>v.x.length===5)],
 stare:['打出对子或三条',s=>s.moves85.some(v=>v.x.length===2||v.x.length===3)],
 guan:['打出四张以上组合',s=>s.moves85.some(v=>v.x.length>=4)],
 ten:['打出五十 K',s=>s.moves85.some(v=>v.x.length===3&&[5,10,13].every(n=>v.x.some(c=>Poker67.rank(c)===n)))],
 red:['至少两次打出多张组合',s=>s.moves85.filter(v=>v.x.length>=2).length>=2],
 hearts:['本人全局不吃罚分',s=>s.info[0].endsWith(' 0分')&&!s.info[0].includes('-')],
 pig:['本人获得正分',s=>parseInt(s.info[0].split(' ').at(-1))>0],
 whist:['本人赢下至少四墩',s=>parseInt(s.info[0].replace(/^甲 /,''))>=4],
 spades:['叫数至少为三，准确叫中',s=>s.bids85>=3&&s.won85===s.bids85],
 exact:['叫数至少为两墩并准确叫中',s=>s.bids85>=2&&s.won85===s.bids85],
 avoid:['本人最多赢一墩',s=>s.won85<=1],
 points:['本人至少获得 40 分',s=>s.points85>=40],
 bridge:['选择三阶以上定约',s=>s.bids85>=3],
 lift:['队伍收满 110 分',s=>s.points85>=110],
 bj:['用至少三张牌达成 20 或 21 点',s=>s.h[0].length>=3&&/^你 2[01] /.test(s.msg)],
 water:['手动分墩且不重排',s=>!s.moves85.some(v=>v.cmd==='重排'||v.cmd==='自动分墩')],
 eight:['打出万能 8 并点花色指定',s=>s.moves85.some(v=>['♦','♣','♥','♠'].includes(v.cmd))],
 sevenline:['亲自接出 A 或 K',s=>s.moves85.some(v=>v.x.some(c=>[13,14].includes(Poker67.rank(c))))],
 fish:['收齐至少 8 组',s=>parseInt(s.msg)>=8],
 maid:['最多用 7 次抽取',s=>s.moves85.length<=7],
 ninety:['打出至少两张反转或跳过牌',s=>s.moves85.filter(v=>v.x.some(c=>[4,11].includes(Poker67.rank(c)))).length>=2],
 war:['终局领先至少 8 张',s=>parseInt(s.msg.slice(3))>=8],
 math:['不复原且用至少两种运算',s=>s.moves85.length===3&&new Set(s.moves85.map(v=>v.cmd)).size>=2],
 memory:['最多翻 15 对',s=>s.moves85.length<=15],
 golf:['保留至少一张待翻底牌',s=>s.d.length>=1],
 pyramid:['保留至少一张待翻牌',s=>s.d.length>=1],
 clock:['保留至少一次续时',s=>s.saves85>=1],
 aces:['至少移动一次到空列',s=>s.moves85.some(v=>v.cmd==='移空')],
 klon:['最多翻 48 次牌',s=>s.moves85.filter(v=>v.cmd==='翻牌').length<=48],
 free:['暂存不超过 12 次',s=>s.moves85.filter(v=>v.cmd==='暂存').length<=12],
 spider:['用不超过 180 步清盘',s=>s.moves85.length<=180],
 gin:['自己敲牌，散点不超过 6',s=>s.moves85.at(-1)?.cmd==='弃并敲牌'&&parseInt(s.msg.slice(3))<=6],
 hunt:['在第 3 击结束前屠龙',s=>s.moves85.filter(v=>['强袭','出击'].includes(v.cmd)).length<=3]
};
function specialty(g){return missions85[g.id]||['主动加压 3 分并赢下对局',s=>s.moves85.some(v=>v.cmd==='加 3')]}

const fastSeconds=g=>({clock:65,math:85,memory:75,klon:480,spider:660,free:540,aces:180,war:80,gin:180,land:110,water:120,pyramid:135,hunt:120,golf:95}[g.id]||({'争先':110,'吃墩':95,'比牌':46,'休闲':120,'独玩':240}[g.group]||110));
const contracts=g=>['公平桌，不用提示','零误操作，不用提示或撤销',fastSeconds(g)+' 秒内获胜，不用提示','每次决策不超过 '+(g.id==='math'?50:22)+' 秒，不用提示','将魂桌，禁用技能、提示和撤销'];
const pokerTime=s=>Math.max(0,Date.now()-s.started85)/1000;
function valid(s,spirit){
 const maxGap=Math.max(s.gap85,(Date.now()-s.last85)/1000);
 return !s.usedHint&&[!spirit,!s.errors85&&!s.undo85,pokerTime(s)<=fastSeconds(s.g),maxGap<=(s.id==='math'?50:22),spirit&&!s.used&&!s.undo85][s.pledge85]
}
function bet(s){return Math.min(8,mult(s.base85)*2**Math.min(3,s.bombs85||0))}
function delta(win,m){return win?12*m:-Math.min(Math.max(0,PROFILE.yuanbao||0),8*m)}
function poker(s,h,spirit){
 const db=patch(),won=s.result>0,win=won&&valid(s,spirit),id='p_'+s.id,scope=school(h)+'_'+s.pledge85+'_';
 const flags={},chain=id+'_'+scope+'streak';
 db[chain]=win?Math.min(3,(db[chain]||0)+1):0;
 if(win){
  flags[scope+0]=!s.errors85&&!s.undo85&&pokerTime(s)<=fastSeconds(s.g)*.8;
  flags[scope+1]=db[chain]>=3;
  flags[scope+2]=specialty(s.g)[1](s);
 }
 const amount=s.id==='land'&&s.result!==0?delta(won,bet(s)):won?6:0;
 const news=earn(db,id,flags);
 return {db,amount,line:'桌局 '+signed(amount)+' 元宝'+(s.id==='land'?' · ×'+bet(s):'')+(win?' · '+pledges[s.pledge85]+'合格，连胜 '+db[chain]+' / 3':won?' · 未达约定条件':'')+award(news)}
}
for(const g of Poker67.list){
 const add=book('p_'+g.id,'扑克馆',g.name,'♠');
 for(const [f,fn] of schools)contracts(g).forEach((text,j)=>{
  const scope=f+'_'+j+'_',title=fn+' · '+pledges[j]+' · ',desc='用'+fn+'武将，选「'+pledges[j]+'」并获胜，'+text+'。';
  add(scope+0,title+'闪击',desc+'零误操作、无撤销，限时 '+Number((fastSeconds(g)*.8).toFixed(1))+' 秒。',1,2);
  add(scope+1,title+'连庄',desc+'同阵营同约连续达标 3 局，败、平或离桌中断。',1,3);
  add(scope+2,title+'宗师',desc+specialty(g)[0]+'，达成 6 局。',6,3)
 })
}


// 十境与标准牌局
const combat=[
 ['快攻','4 轮内结束',x=>x.round<=4],
 ['留锋','存活且手里保留至少 4 张牌',x=>x.live&&x.hand>=4],
 ['无伤','存活且未受过体力伤害',x=>x.live&&!x.hits],
 ['险胜','存活且只剩 1 体力',x=>x.live&&x.hp===1],
 ['固守','存活且保有至少 2 甲',x=>x.live&&x.armor>=2],
 ['智取','存活且至少留下 4 谋略',x=>x.live&&x.strat>=4],
 ['四象','本人主动打齐 4 种花色',x=>x.suits>=4],
 ['斩将','本人造成至少 4 点伤害且存活',x=>x.live&&x.dmg>=4],
 ['节用','主动出牌不超过 6 张且本人造成至少 2 点伤害',x=>x.cards<=6&&x.dmg>=2],
 ['逆袭','至少受伤 2 次且最终体力过半',x=>x.hits>=2&&x.hp*2>x.max],
 ['破阵','第 3 轮结束前本人造成至少 3 伤并获胜',x=>x.round<=3&&x.dmg>=3],
 ['安如山','满血存活且至少留下 1 甲',x=>x.hp===x.max&&x.armor>=1],
 ['藏龙','存活，手牌和谋略都不少于 3',x=>x.live&&x.strat>=3&&x.hand>=3],
 ['奇谋','5 轮内打出 3 种以上花色且存活',x=>x.live&&x.round<=5&&x.suits>=3],
 ['锋芒','5 轮内本人造成 3 点以上伤害且体力过半',x=>x.round<=5&&x.dmg>=3&&x.hp*2>x.max]
];
for(const [id,group,title] of [...Trial67.list.map(g=>['t_'+g.id,'十境战局',g.name]),...Object.entries(modes).map(([k,v])=>['m_'+k,'常规战场',v])]){
 const add=book(id,group,title,'⚔');
 for(const [f,fn] of schools)combat.forEach(([name,desc],j)=>{
  let endless=id==='m_endless',d=3+j%5;
  add(f+'_'+j,fn+' · '+name,'用'+fn+'主将，'+(endless?'单局至少连胜 '+d+' 关，并且'+['累计造成 18 伤','主动打出 4 种花色','主动出牌不超过 30 张'][Math.floor(j/5)]+'。':'获胜且'+desc+'。')+' 限标准牌堆。',j<10?1:5,j<10?2:3)
 });
}
const craneInfo=i=>{const [a,b,c]=costs[i];return [a?'敌甲 +'+a:'',b?'敌起手 +'+b:'',c?'我方少摸 '+c+' 张':''].filter(Boolean).join('，')||'原始规则'};
for(let i=0;i<3;i++){
 const add=book('crane'+i,'鹤引三境',CRANE_PATH[i].title,'羽');
 seals.forEach((seal,n)=>combat.slice(0,10).forEach(([name,desc],j)=>{
  for(let k=0;k<3;k++)add(n+'_'+j+'_'+k,seal+' · '+name+['',' · 速',' · 极'][k],'选择「'+seal+'」，'+desc+'并获胜'+['。','，且 '+(j===0?2:5)+' 轮内结束。','，且主动打出至少 '+(j===6?4:3)+' 种花色'+(j===6?'并存活':'')+'。'][k],k===2?4:1,k+1)
 }))
}
function battle(g,won,h){
 if(!won||g.isTutorial||g.custom81||g.extraOpts?.festival||g.isOnlineMatch)return '';
 const db=patch(),s=g.extraOpts?.crane,flags={};
 const x={live:h.alive,hp:h.hp,max:h.maxHp,dmg:h.dmgDealt||0,hand:h.hand.length,armor:h.shield,strat:h.strat,round:g.round||1,hits:h.hits85||0,cards:h.play85||0,suits:Object.keys(h.suits85||{}).length};
 const id=s!=null?'crane'+s:g.trial67?'t_'+g.trial67.id:'m_'+g.mode;
 if(!books.has(id))return '';
 combat.forEach(([, ,test],j)=>{
  if(s!=null){
   if(j>=10||!test(x))return;
   const k=g.seal85+'_'+j+'_';
   flags[k+0]=true;flags[k+1]=x.round<=(j===0?2:5);flags[k+2]=j===6?x.live:x.suits>=3
  }else flags[school(h.hero)+'_'+j]=g.mode==='endless'?g.streak>=3+j%5&&[x.dmg>=18,x.suits>=4,x.cards<=30][Math.floor(j/5)]:test(x)
 });
 const news=earn(db,id,flags);PROFILE.honor85=db;return award(news)
}
function craneStart(g){
 g.seal85=crane;const [a,b,c]=costs[crane], [me,foe]=g.players;
 foe.shield+=a;if(b)drawCards(foe,b);
 if(c)g.deck.unshift(...me.hand.splice(0,c))
}
// 每组通关凭战斗表现独立判定
const roles=['主公','忠臣','反贼'],tiers=['epic','mythic','prestige'];
const inkGoals=[
 ['破军','亲自对敌造成至少 2 伤',m=>m.wounds>=2],['巧拆','对敌用拆桥且亲自造成伤害',m=>m.breaks&&m.wounds],
 ['孤勇','剩 1 体力存活',m=>m.hp===1],['持盾','存活且 2 层盾',m=>m.hp&&m.shield===2],
 ['医心','用桃后满血存活',m=>m.hp===m.max&&m.heals],['疾风','4 轮内对敌造成伤害',m=>m.wounds&&m.round<=4],
 ['先机','使用无中生有和拆桥',m=>m.breaks&&m.draws],['化险','成功闪避至少两次',m=>m.evades>=2],
 ['无瑕','未掉血，亲自对敌造成伤害',m=>!m.hits&&m.wounds],['收官','亲自击倒至少一名敌人',m=>m.downs],
 ['藏剑','至少保留 4 张牌且存活',m=>m.hand.length>=4&&m.hp],['妙手','主动打出至少 4 种牌',m=>Object.keys(m.types).length>=4]
];
{
const add=book('ink','简化身份','一纸风云','策');
roles.forEach((role,i)=>tiers.forEach((tier,t)=>inkGoals.forEach(([name,desc],j)=>{
 const label=role+' · '+['史诗','金将','至臻'][t];
 for(let k=0;k<3;k++)add([i,t,j,k].join('_'),label+' · '+name+['',' · 奇',' · 绝'][k],label+'，'+desc+'且本人至少出过一张牌，'+['取得胜利','在 '+(j===5?3:6)+' 轮内获胜','存活获胜且没有伤害同阵营武将'][k],k===2?8:1,k+1)
})))
}
function ink(s){
 const m=s.me,flags={},db=patch();if(!Object.keys(m.types).length)return '';
 m.round=s.round;
 inkGoals.forEach(([, ,test],j)=>{
 if(!test(m))return;
 let k=[roles.indexOf(m.role),tiers.indexOf(m.h.q==='universe'?'prestige':m.h.q),j].join('_')+'_';
 flags[k+0]=true;flags[k+1]=s.round<=(j===5?3:6);flags[k+2]=!!m.hp&&!m.friendly
 });
 const news=earn(db,'ink',flags);PROFILE.honor85=db;return award(news)
}


const tideGoals=[
 [['守阵','巡游','讨伐','连斩','寻宝','歼灭'].map((name,j)=>[name,'难度至少为中，完成'+name+'任务',x=>x.rank>0&&x.job===[1,5,3,4,2,0][j]]),
 [['断流','难度至少为中，不用绝技',x=>x.rank>0&&!x.ult],['无尘','难度至少为中，受击不超过 2 次',x=>x.rank>0&&x.hits<=2],['风雷','难度至少为中，至少 60 波在前 4 秒击败当波增援 15 名，分身不计',x=>x.rank>0&&x.swift89>=60],
 ['逆境','难度为难，满血完成',x=>x.rank===2&&x.hp===x.max],['猎魂','难度为难，最高连斩 100',x=>x.rank===2&&x.high>=100],['无踪','难度为难，不用闪身',x=>x.rank===2&&!x.dashes],
 ['勇决','难度为难，击败首领且等级至少 6',x=>x.rank===2&&x.bosses&&x.level>=6],['绝命','难度为难，烈焰流派完成',x=>x.rank===2&&x.route===3],['收集','难度为难，拾取 220 枚光玉',x=>x.rank===2&&x.gems>=220]]].flat(),
 ['常规','疾袭','孤锋','围城'].flatMap((name,v)=>[
 [name+' · 冲锋',name+'，第 10 关以后且生命过半',x=>x.vow===v&&x.scene>=10&&x.hp>x.max/2],
 [name+' · 绝影',name+'，受击不超过 3 次',x=>x.vow===v&&x.hits<=3],
 [name+' · 逆流',name+'，第 20 关以后不用绝技',x=>x.vow===v&&x.scene>=20&&!x.ult]
 ]).concat([['破天','第 30 关围城挑战',x=>x.scene===29&&x.vow===3],['追魂','第 15 关以后，最高连斩达 100',x=>x.scene>=15&&x.high>=100],['夜行','第 10 关以后，65 秒内通关且不闪身',x=>x.scene>=10&&x.t<=65&&!x.dashes]]),
 [2,3,4,6,8].flatMap((n,j)=>[
 ['第'+n+'阵 · 斩浪','击败 '+n+' 位首领且最高连斩 '+(80+j*40),x=>x.bosses>=n&&x.high>=80+j*40],
 ['第'+n+'阵 · 守心','击败 '+n+' 位首领，受击不超过 '+(n*3)+' 次',x=>x.bosses>=n&&x.hits<=n*3],
 ['第'+n+'阵 · 追风','击败 '+n+' 位首领，使用'+['风行','天机','聚宝','游侠','烈焰'][j]+'流派',x=>x.bosses>=n&&x.route===[1,5,4,0,3][j]]
 ])
];
tideGoals.forEach((arr,m)=>{
 const add=book('tide'+m,'鹤影潮生',['任务','闯关','无尽'][m],'✦');
 names.forEach((n,i)=>arr.forEach(([title,desc],j)=>add(i+'_'+j,n+' · '+title,'使用'+n+'，'+desc+(m===2?'，撤离或阵亡时结算。':'并通关。'),1,j>=9?3:2)))
});
function tide(x,m,i){
 const db=patch(),flags={};
 tideGoals[m].forEach(([, ,test],j)=>flags[i+'_'+j]=!!test(x));
 const news=earn(db,'tide'+m,flags);PROFILE.honor85=db;return award(news)
}
const limits=[25,240,36,24,49,40,52,28,42,480,24,135];
const eventRules=['走最省粮的路线','获胜时体力过半','达到当日最高收益','全程不用撤回','全程不用撤回','至少剩 1 步','至少剩 3 次','只查两项证据','全部答对','两场均以过半体力获胜','全程顺序正确','三场均满足各自的精通要求'];
function precise(s){
 switch(s.k){
 case 0:return s.food>=Math.max(0,3-s.d);
 case 1:case 9:return !!s.healthy85;
 case 2:return s.money>=s.best85;
 case 3:case 4:return !s.undo85;
 case 5:return s.limit>=1;
 case 6:return s.limit>=3;
 case 7:return s.found.length===2;
 case 8:case 10:return s.miss===0;
 default:return false
 }
}
for(let k=0;k<12;k++){
 const title=WSS_EVENTS.getById(k*96+1).actionLabel;
 const add=book('e'+k,'万史历',title,'历');
 for(let j=0;j<96;j++){
  let ev=WSS_EVENTS.getById(k*96+j+1);
  ['精通','竞速','无双'].forEach((tag,n)=>add(j+'_'+n,'#'+ev.id+' · '+tag,'第 '+ev.id+' 关 · '+ev.theme+'，'+[eventRules[k],limits[k]+' 秒内过关',eventRules[k]+'，且 '+Math.ceil(limits[k]*.7)+' 秒内通过'][n]+'。整关连续完成，重置重新计时。',1,n+1))
 }
 for(let j=0;j<12;j++)add('total'+j,'群星 · '+(j+1),'不同关卡的'+['精通','竞速','无双'][j%3]+'达成数。',[12,28,52,84][Math.floor(j/3)],1+Math.floor(j%3))
}
function festival(q,target=PROFILE){
 const s=q.s,k=q.ev.kind,j=(q.ev.id-1)%96;
 const good=precise(s)&&!s.fail85,dt=Math.max(0,(Date.now()-(s.at85||0))/1000);
 const db=patch(),key='e'+k,flags={};
 [good,dt<=limits[k],good&&dt<=Math.ceil(limits[k]*.7)].forEach((hit,n)=>{
 if(!hit||db['v85_'+key+'_'+j+'_'+n])return;
 flags[j+'_'+n]=1;
 for(let i=n;i<12;i+=3)flags['total'+i]=1
 });
 const news=earn(db,key,flags);
 target.honor85=db;
 return ' 用时 '+Math.ceil(dt)+' 秒。'+award(news)
}


function settings(g,h,spirit){
 return `<div class="oath85"><label>挑战约定 <select aria-label="本桌挑战" data-change85="pledge">${pledges.map((n,i)=>`<option value="${i}" ${i===pledge?'selected':''}>${n}</option>`).join('')}</select></label>
 <small>${contracts(g)[pledge]}。宗师 · ${specialty(g)[0]}，达成 6 局。闪击须零失误、无撤销并在 ${Number((fastSeconds(g)*.8).toFixed(1))} 秒内获胜。${spirit&&pledge===0||!spirit&&pledge===4?'请切换桌别。':''}</small>
 ${g.id==='land'?`<label>元宝倍率 ${[1,2,3].map(i=>`<button type="button" data-act="bet85:${i}" class="${i===stake?'on':''}" aria-pressed="${i===stake}">${i} 倍</button>`).join('')}</label><small>胜 +${12*stake} / 负 −${8*stake}，炸弹、王炸翻倍，最高 8 倍。离桌计负，最多扣 64，余额最低为零。</small>`:'<small>胜 +6 元宝，负局与和局不变。</small>'}</div>`
}
function status(s){
 const n=bet(s);
 return (s.id==='land'?`×${n}　胜 +${12*n} / 负 −${8*n}　`:'')+pledges[s.pledge85]+(s.done?'':` · ${Math.floor(pokerTime(s))}秒`)
}
function setUp(s){
 Object.assign(s,{moves85:[],base85:stake,pledge85:pledge,started85:Date.now(),last85:Date.now(),gap85:0,errors85:0});
}
function acted(s,cmd,error,x){
 if(error){s.errors85++;return}
 s.moves85.push({cmd,x:x.slice()});if(['撤销','重排','复原'].includes(cmd))s.undo85=true;if(cmd==='自动分墩')s.usedHint=true;
 s.gap85=Math.max(s.gap85,(Date.now()-s.last85)/1000);s.last85=Date.now()
}
function buildUI(){
 const f=$('ach-book85'),tab=$('ach-cat-tabs'),all=tab.querySelector('[data-ach-cat="all"]');
 all.textContent='全部('+list.length+')';$('ach-total85').textContent=list.length.toLocaleString();
 for(const button of tab.querySelectorAll('button:not([data-ach-cat=all])'))button.textContent=button.textContent.replace(/\(\d+\)/,'('+base.filter(a=>a.cat===button.dataset.achCat).length+')');
 const groups={};
 for(const [id,b] of books){
 if(!groups[b.group]){let group=document.createElement('optgroup');group.label=b.group;f.append(group);groups[b.group]=group}
 groups[b.group].append(new Option(`${b.title} · ${b.count}`,id))
 }
 f.onchange=()=>{achCatFilter='all';achPage=1;$('ach-search').value='';renderAchievementsView()};
 tab.addEventListener('click',e=>{if(e.target.closest('[data-ach-cat]'))f.value=''},true);
 const craneChoice=$('seal85');
 seals.forEach((s,i)=>craneChoice.append(new Option(s+' · '+craneInfo(i),i)));
 craneChoice.onchange=()=>crane=Number(craneChoice.value);
 $('open-crane').onclick=e=>{e.stopPropagation();$('crane85').showModal()};
 $('craneGo85').onclick=()=>{$('crane85').close();beginCranePath()};
 $('rate85').onchange=()=>{$('amount85').textContent='胜 +'+12*mainRate()+' / 负 −'+8*mainRate()+' 元宝，最低扣至 0'};
 const sync=()=>{$('mainBet85').hidden=lobbyMode!=='doudizhu'};
 for(const b of document.querySelectorAll('.mode-card'))b.addEventListener('click',()=>queueMicrotask(sync));
 setTimeout(sync,0)
}
function mainRate(){return mult($('rate85')?.value)}
buildUI();
return {active,books,base,index,battle,craneStart,ink,tide,festival,limits,eventRules,precise,mainRate,settings,poker,bet,delta,status,acted,setUp,
 set stake(n){stake=mult(n)},set pledge(j){pledge=Number.isInteger(+j)&&pledges[+j]?+j:0}};

})();

// 寰宇绝品 · 2177
