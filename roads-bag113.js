/* 百宝行旅。每行对应 5 种实体，展开后顺序与旧版 320 个物名相同。招式不依赖品阶。 */
window.RoadBag113=(()=>{
'use strict';
const B=BG113,T=Treasury113;
const moves=B.words(
'甲2资1 行2明1 造1图1 疗2净1 刃2资1 '+
'图1眼1 破2净1 眼1明3 疗1资3 宝1甲1 '+
'甲2破1 刃2跃2 火1疗1 眼1跃2 造1刃1 '+
'疗2渡1 护1甲2 资5 渡2息1 隐1图1 '+
'明3净1 轻2疗1 渡1宝1 造1甲2 宝1图1 '+
'疗2护1 破1刃2 净1跃3 刃2行1 资4甲1 '+
'息2明2 行2疗1 渡2疗1 资3图1 甲2息1 '+
'火1刃1 眼1行2 耗1资7 护1资2 造1宝1 '+
'火1甲1 甲2眼1 火1渡2 资3行1 资2明3 '+
'隐1跃2 疗2行1 甲3 渡3图1 破2行1 '+
'造1息1 疗1隐1 刃3 护1明2 净2渡1 '+
'明4 祭1旗1 轻3 渡2行1 明2行2 '+
'泉1渡1 隐1明2 图1跃2 疗1眼1 跃3资1 '+
'跃3刃1 资2造1 净1眼1 火1资1 旗1耗2 '+
'刃2甲1 窥1资3 明2眼1 疗2资1 息1跃2 '+
'护1行1 甲1刃1眼1 换1资2 轻2资2 祭1火2 '+
'祭1刃4 火1破1 窥1眼1 跃3轻1 甲2隐1 '+
'刃2窥1 明3轻1 眼1息1 破2火1 行3 '+
'火1耗1行3 甲3资1 眼1净2 护1图1 轻2刃2 '+
'隐1资2 明2泉1 造1破1 轻2图1 祭1宝2 '+
'破1甲2渡1 刃2渡2 窥1火1 甲1资3 净2明2 '+
'造1窥1 甲1图1 隐1护1 渡1跃3 破2资1 '+
'眼1造1 护1疗1隐1 火1刃2 刃1甲2 息2甲1 '+
'资3渡2 隐2 跃2疗2 泉1明3 缴2旗1 '+
'破1火1资1 眼1甲1 渡4 火1行1 轻2渡1 '+
'净1资3 破1明3 护1破2 图1明2 造2 '+
'破1跃3 隐1疗2 破3 眼1护1 息2渡1 '+
'宝1明2 跃4 轻2眼1 渡2隐1 净2行1 '+
'明3泉1资1 换1隐1 图1行2 明2甲2 火1跃2 '+
'破2刃1 宝1资2 泉1行1 眼1轻1渡1 造1资2净1 '+
'护1息2 眼1窥1明2 造1净2 甲2刃1疗1 耗2旗1资1 '+
'眼1行1资2 火1护1 隐1净1 火1破1刃1 缴1旗1 '+
'资4行1 眼1轻2明1 资2甲2 宝1疗1 刃2火1甲1 '+
'护2 资4图1 渡2明3 眼1隐1 护1刃2 '+
'疗3 火2耗1 资5耗1行1 息3 轻2明2 '+
'火1窥1刃1 资3眼1 造1行2 甲3护1 行2跃2 '+
'隐1刃2 火1疗1刃1 疗2造1 净3 资3轻2 '+
'行4耗1 图1宝1眼1 窥1明3 泉1护1 明2隐1资1 '+
'换1宝1 甲4耗1 破2净2 眼1图1刃1 跃3甲1 '+
'渡3净1 疗2息1 造1明2 跃3行1 护1疗2资1 '+
'资3甲1渡1 资6耗1 轻2资1眼1 图1资2 资2刃2 '+
'泉1资1 耗1行4甲1 缴1火1资3 资3破1 宝1窥1 '+
'渡1轻2资1 行2刃1资1 渡2资2 甲1破2 护1渡2 '+
'资3隐1 耗2资8 甲2资1疗1 造1资3 换1行2 '+
'破1图1资1 疗1资2眼1 宝1渡2 行1资2明2 渡1甲1资2 '+
'图1护1资1 轻1泉1 破1行2 图1资4缴1 缴2宝2 '+
'行2疗1资1 火1资2 图1资3息1 甲2资2渡1 造1轻2 '+
'眼1资2 宝1净1 资4窥1 刃1资4 祭1资8 '+
'甲3明1 刃3破1 眼1疗2 明4行1 火1刃1跃2 '+
'隐1窥1 轻2明3 渡3宝1 眼1图1甲1 疗2资2 '+
'护1甲1窥1 泉1净1 造1眼1资1 明3图1 火1造1 '+
'疗1渡2息1 甲2火1 护1泉1资1 净2息1 息2资2 '+
'眼1跃3 疗2轻2 渡2图1明2 疗1明2护1 造1渡2 '+
'甲4 行2隐1 图1泉1 破2造1 轻3眼1 '+
'跃3图1 隐1行2刃1 图1窥1明2 甲1净2 渡3疗1 '+
'泉1渡2 火1资2刃1 护1净2 火1息1 眼1甲2资1 '+
'破2甲1资1 资2破1刃1 甲1疗2 疗2窥1 轻2息1 '+
'火1破2资1 甲2渡1 隐1跃3 破1甲1疗1 护1资2明1 '+
'造1火1行1 泉1疗1 破1刃1甲1 净2刃1 息2净1 '+
'渡2破1 隐1造1 窥1净2 图1轻1资1 眼1破1 '+
'疗1净2 造1明3 换1跃3 刃2破2 渡1图1资2 '+
'资3净1甲1 轻2渡2 疗1甲1眼1 眼1资1渡1 刃2净1 '+
'泉1明2疗1 明3渡2窥1 刃2息1 护1甲1渡2 跃2行1图1 '+
'造1甲1跃2 破1净1眼1 疗2明2 祭1跃5 宝1轻2');
const names={甲:'护甲+',行:'行力+',疗:'体力+',刃:'刀劲+',资:'旅钱+',明:'照亮周围#格',眼:'标出近处路印',净:'拆除#处陷阱',破:'凿开#处岩石',火:'击退#队守军',隐:'避战#次',图:'标出宝箱和泉水',跃:'下次可跨#格',息:'免风暴#次',渡:'免涉水#次',轻:'免费行走#步',护:'免陷阱#次',宝:'收取#个宝箱',旗:'取路印1枚',造:'点石成金#处',泉:'饮用远处泉水',窥:'标出守军与陷阱',换:'化近处守军为泉',祭:'消耗体力#',耗:'消耗行力#',缴:'花费旅钱#'};
const parse=t=>Array.from(t.matchAll(/(.)(\d+)/gu),m=>[m[1],+m[2]]);
const describe=t=>parse(t).map(([k,n])=>names[k].includes('#')?names[k].replace('#',n):names[k].endsWith('+')?names[k]+n:names[k]).join('、');
const spell=id=>moves[(id-1)%320];
const span=(a,b)=>Math.abs(a%6-b%6)+Math.abs(Math.floor(a/6)-Math.floor(b/6)),tiles='路印石军险水泉箱关';
const laws=['走满 5 步遭遇风暴','守军伤害 +1','涉水多耗 1 步','陷阱伤害 +1','宝箱多得 2 钱','泉水额外加 1 甲','入段多 1 块岩石','走满 4 步遭遇风暴'];
function near(r,k){return r.map.map((v,i)=>v===k?i:-1).filter(i=>i>=0).sort((a,b)=>span(a,r.pos)-span(b,r.pos)||a-b)}
function light(r,n){r.map.forEach((_,i)=>{if(span(i,r.pos)<=n)r.lit[i]=1})}
function act(r,t){
 const before=JSON.stringify(r);
 for(const [k,n] of parse(t)){
  if(['祭','耗','缴'].includes(k)){
   const key={祭:'hp',耗:'steps',缴:'cash'}[k];
   T.demand(r[key]>=n+(key==='cash'?0:1),'不足以支付招式消耗')
  }
 }
 for(const [k,n] of parse(t)){
  const key={甲:'armor',刃:'atk',资:'cash',行:'steps',隐:'hide',轻:'free',护:'guard',息:'calm',渡:'sail'}[k];
  if(key){r[key]=(r[key]||0)+n;continue}
  if(k==='祭')r.hp-=n;
  if(k==='耗')r.steps-=n;
  if(k==='缴')r.cash-=n;
  if(k==='疗')r.hp=Math.min(10,r.hp+n);
  if(k==='跃')r.jump=Math.max(r.jump||0,n);
  if(k==='明')light(r,n);
  if(k==='图'||k==='窥')r.map.forEach((v,i)=>{if((k==='图'?'箱泉':'军险').includes(v))r.lit[i]=1});
  const type={眼:'印',净:'险',破:'石',火:'军',宝:'箱',旗:'印',造:'石',泉:'泉',换:'军'}[k];
  if(type)for(const i of near(r,type).filter(i=>k!=='眼'||!r.lit[i]).slice(0,n)){
   if(k==='旗'&&(r.auto||r.seals>=2))break;
   if(k==='旗'){r.seals++;r.auto=true}
   if(k==='泉'||k==='宝')pickup(r,type);
   if(k==='火')r.cash++;
   if(k!=='眼')r.map[i]=k==='换'?'泉':k==='造'?'箱':'路';
   r.lit[i]=1
  }
 }
 T.demand(before!==JSON.stringify(r),'目前没有适用目标，招式保留。')
}
function hurt(r,n){const a=Math.min(n,r.armor);r.armor-=a;r.hp-=n-a}
function pickup(r,k){
 if(k==='箱'){r.cash+=r.law===4?5:3;r.score+=3}
 if(k==='泉'){r.hp=Math.min(10,r.hp+3);r.steps+=2;if(r.law===5)r.armor++}
 if(k==='印'){r.seals++;r.score+=4}
}
function floor(a){
 const rand=B.seed((a.era+1)*111323+a.leg*977+a.level*1333),law=(a.era+a.leg*3)%8;
 const r={...a,law,pos:0,used:[],map:Array(36).fill('路'),lit:{},seals:0,steps:18-a.level*2+(a.leg===0&&a.pack?3:0),auto:false,
 free:0,sail:0,guard:0,hide:0,calm:0,jump:0,turn:0,phase:'walk',msg:'寻两枚路印，再入右下关口。'};
 r.map[35]='关';r.lit[35]=1;
 // 留出至少一条可步行并经过两枚路印的连通路线。
 let i=0;const path=[0];while(i<35){i+=i%6===5?6:i>=30?1:rand(2)?6:1;path.push(i)}
 r.map[path[2+rand(3)]]='印';r.map[path[6+rand(3)]]='印';
 const cells=B.shuffle(Array.from({length:34},(_,j)=>j+1).filter(j=>!path.includes(j)),rand);
 for(let j=0;j<4+(law===6);j++)r.map[cells.pop()]='石';
 const open=B.shuffle(r.map.map((v,i)=>i>0&&v==='路'?i:-1).filter(i=>i>0),rand);
 for(const c of '印险险险水水水军军军泉泉箱箱箱'+'军险'.repeat(a.level))r.map[open.pop()]=c;
 if(!a.level){
  // 入门路线始终保留一条基础补给足够的通道。
  const hard=path.filter(j=>'军险'.includes(r.map[j]));
  for(const j of hard.slice(1)){const dest=near(r,'路').find(v=>!path.includes(v));if(dest!=null)[r.map[dest],r.map[j]]=[r.map[j],'路']}
  if(!path.some(j=>r.map[j]==='泉')){
   const f=near(r,'泉')[0],d=path.find(j=>j>=1&&r.map[j]==='路');
   if(f!=null&&d!=null)[r.map[d],r.map[f]]=['泉','路']
  }
 }
 light(r,2);
 const boons=new Set(a.gear.map(id=>B.parts(id).e));
 r.boons=[...boons].filter(e=>e===a.era||a.gear.filter(id=>B.parts(id).e===e).length>=2);
 for(const m of [...r.boons.map(e=>B.blessings[e]),['甲1','明3','资1','行1','眼1','净1','疗1','刃1'][a.wing]].filter(Boolean)){
  try{act(r,m)}catch{}
 }
 return r
}
function walk(r,i){
 const d=span(r.pos,i),v=r.map[i];T.demand(v&&d&&d<=Math.max(1,r.jump),'请点相邻的格子。');
 T.demand(v!=='关'||r.seals>=2,'尚缺 '+(2-r.seals)+' 枚路印');
 T.demand(v!=='石'||r.jump>1||r.atk>0,'岩石挡路，需刀劲、跳跃或凿石。');
 const old=[r.hp,r.steps,r.cash,r.armor];
 if(v==='石'&&!r.jump)r.atk--;
 r.jump=0;
 if(r.free)r.free--;else r.steps--;
 r.turn++;r.pos=i;light(r,1);
 if(v==='水'){if(r.sail)r.sail--;else r.steps-=1+(r.law===2)}
 if(v==='险'){if(r.guard)r.guard--;else hurt(r,2+(r.law===3))}
 if(v==='军'||v==='关'){
  if(r.hide&&v==='军')r.hide--;
  else{const n=v==='关'?r.leg+r.level+1:2+(r.law===1),a=Math.min(r.atk,n);r.atk-=a;hurt(r,n-a);if(v==='军')r.cash++}
 }
 pickup(r,v);r.map[i]='路';
 if(r.turn%(r.law===7?4:5)===0){if(r.calm)r.calm--;else hurt(r,1)}
 r.msg=v+' · '+[r.hp,r.steps,r.cash,r.armor].map((k,j)=>k===old[j]?'':['体力','行力','旅钱','护甲'][j]+(k>old[j]?'+':'')+(k-old[j])).filter(Boolean).join('，');
 if(r.hp<=0||r.steps<0)r.phase='lost';
 else if(v==='关')r.phase='camp';
 else if(!r.steps&&!r.free&&!r.gear.some((v,j)=>!r.used.includes(j)&&/[行轻泉]/.test(spell(v))))r.phase='lost'
}
function update(o,owner){
 const s=T.read(),patch={},key=o.key;let r=s.run?T.copy(s.run):null;
 if(key==='start'){
  T.demand(!r&&B.eras[o.era]&&[0,1,2].includes(o.level));
  const gear=s.gear.filter(i=>T.count(i)>0&&B.kind(i)).slice(0,4);
  if(!gear.length)gear.push(...Object.keys(PROFILE.bag.items).map(Number).filter(i=>B.kind(i)&&T.count(i)>0).slice(0,4));
  T.demand(gear.length,'可先领取百工行囊。');
  const pack=!!(s.supply&&o.pack);if(pack)s.supply--;
  r=floor({era:o.era,level:o.level,leg:0,gear,pack,wing:s.activeWing,score:0,hp:10,atk:0,armor:o.level===0?3:1,cash:0})
 }else if(key==='abandon'){r=null}
 else{
  T.demand(r);
  if(key==='walk'||key==='use'){
   T.demand(r.phase==='walk');
   if(key==='walk')walk(r,o.i);
   else{
    const id=r.gear[o.i];T.demand(id&&!r.used.includes(o.i));
    act(r,spell(id));r.used.push(o.i);r.msg=B.item(id).name+' · '+describe(spell(id))
   }
   if(r.phase==='camp')T.signal(s,'trip')
  }else if(key==='next'){
   T.demand(r.phase==='camp'&&r.leg<2);
   if(o.i===1){T.demand(r.cash>=2,'旅钱不足');r.cash-=2;r.hp=Math.min(10,r.hp+4)}
   else if(o.i===2){T.demand(r.cash>=3,'旅钱不足');r.cash-=3;r.armor+=3}
   else r.atk++;
   if(!r.level){r.hp=Math.min(10,r.hp+3);r.armor=Math.max(2,r.armor)}r.leg++;r=floor(r)
  }else if(key==='claim'){
   T.demand(r.phase==='camp'&&r.leg===2);
   const k=r.era*3+r.level,first=!s.best[k],score=r.score+r.cash+r.hp+r.steps+10;
   s.best[k]=Math.max(score,s.best[k]||0);
   const c=[1,3,6,7][o.i];T.demand(c);
   const base=B.item(B.idOf(r.era,c,(r.score+r.level)%40)),id=T.local(base,c,r.score,r.level+1);
   const a={...PROFILE.bag.items},n=first?2:1;
   a[id]=(a[id]||0)+n;T.demand(T.check(a[id]));
   const gold=r.cash*6+40*(r.level+1);
   patch.bag={...PROFILE.bag,items:a};patch.yuanbao=PROFILE.yuanbao+gold;
   s.last=B.places[r.era]+' · '+score+' 分 · '+B.item(id).name+' ×'+n+' · '+gold+' 元宝';
   T.signal(s,'fullTrip');T.record(s,s.last);T.advance(s,'trip');r=null
  }else throw Error('未找到行旅操作')
 }
 s.run=r;T.persist({...patch,...T.patchState(s)},owner,true);return r
}
return {moves,describe,spell,parse,names,span,tiles,laws,near,act,floor,walk,update}
})();
