/* 运行 node tools/check-shan-world.cjs。加 --full 会在每个开局重复四个种子。 */
'use strict';
const assert=require('node:assert/strict');
require('../shan-map113.js');
require('../shan-world113.js');
const {sites,nations}=globalThis.ShanMap113;
const W=globalThis.ShanWorld113;
const copy=x=>JSON.parse(JSON.stringify(x));
const count=(s,i)=>s.cities.filter(c=>c.owner===i).length;
const owners=s=>nations.map((_,i)=>count(s,i));
const checkInt=(n,min,max)=>assert(Number.isInteger(n)&&n>=min&&n<=max,`${n} 超出 ${min}…${max}`);
assert.equal(sites.length,63);
assert.equal(nations.length,9);
for(const [id,site] of sites.entries()){
 assert.equal(site.id,id);
 assert.equal(site.zone,Math.floor(id/7));
 for(const j of site.links)assert(sites[j].links.includes(id))
}
function valid(s){
 assert.equal(s.cities.length,63);
 assert(s.log.length<=60&&s.log.every(line=>typeof line==='string'));
 for(const c of s.cities){
  checkInt(c.owner,-1,8);checkInt(c.troops,1,99);
  for(const key of ['farm','market','camp','wall'])checkInt(c[key],0,3)
 }
 for(const purse of [s,...s.ai]){
  checkInt(purse.silver,0,99999);checkInt(purse.food,0,99999)
 }
 assert.equal(s.orders,W.income(s).orders);
 for(let i=0;i<9;i++){
  checkInt(s.pacts[i],0,4);
  for(let j=0;j<9;j++){
   assert.equal(s.treaties[i][j],s.treaties[j][i]);checkInt(s.treaties[i][j],0,5);
   if(i===j||i===s.player)assert.equal(s.treaties[i][j],0)
  }
 }
 for(const o of s.offers){
  const mate=W.relations(s,o.nation);assert(mate.offer);assert.equal(mate.price,o.price);
  assert.equal(mate.turns,0);assert(mate.price>0);assert(mate.cities>0)
 }
}
// 纯读预览可重复调用，不能消耗随机数。科技和太守津贴分别只计算一次。
{
 const s=W.create(4,0,1,72),old=copy(s),base=W.income(s);
 W.relations(s,1);assert.deepEqual(old,s);
 const defense=W.defense(s,28);
 s.tech=[2,1,3,0,2,3];
 const rich=W.income(s);
 assert.equal(rich.tax,Math.floor(base.tax*115/100));
 assert.equal(rich.harvest,Math.floor(base.harvest*130/100));
 assert.equal(rich.orders,base.orders+3);assert.equal(rich.growth,base.growth+3);
 assert(Math.abs(W.defense(s,28)-defense-.16)<1e-8);
 const report=W.advance(s,18);
 assert.equal(s.silver,old.silver+rich.silver+18);
 assert.equal(s.food,old.food+rich.food);
 assert.equal(W.income(s).troops,rich.troops+rich.growth);
 assert.equal(s.log[0],report[0]);
 s.silver=s.food=99999;W.advance(s,20);assert.equal(s.silver,99999);assert.equal(s.food,99999)
}
// 缺粮时保底赈济、停补兵、驻军不归零。撤掉田地，构造极端单城。
{
 const s=W.create(0,1,1,54);
 s.food=0;s.cities[0].farm=0;s.cities[0].troops=99;
 const v=W.income(s);assert(v.shortage>0&&v.relief>0);assert.equal(v.growth,0);
 W.advance(s);assert.equal(s.food,12);
 checkInt(s.cities[0].troops,80,98);assert(s.orders>0)
}
// 互不侵犯与四季通商；校验战损守恒、留守兵力、败退和邻接限制。
{
 const s=W.create(0,2,1,75);
 const src=sites.find(t=>!t.zone&&t.links.some(j=>sites[j].zone!==t.zone)).id;
 const dst=sites[src].links.find(j=>sites[j].zone!==0),b=s.cities[dst].owner;
 s.pacts[b]=4;
 const snap=copy(s);
 assert.equal(W.battle(s,dst,src,10),null);
 assert.equal(W.battle(s,src,dst,10),null);
 assert.deepEqual(s,snap);
 for(let k=0;k<4;k++){
  assert.equal(W.income(s).trade,10);
  W.advance(s);assert.equal(s.pacts[b],3-k)
 }
 assert.equal(W.income(s).trade,0);
 for(const win of [true,false]){
  const x=copy(snap);x.pacts[b]=0;x.cities[src].troops=win?80:10;x.cities[dst].troops=win?6:80;
  const total=()=>x.cities[src].troops+x.cities[dst].troops;
  const before=total(),r=W.battle(x,src,dst,x.cities[src].troops-1);
  assert.equal(r.win,win);assert.equal(total(),before-r.lost-r.killed);
  assert.equal(x.cities[dst].owner,win?0:b);assert(x.cities[src].troops>=1);
  assert.equal(W.battle(x,src,dst,x.cities[src].troops),null)
 }
 assert.equal(W.battle(snap,0,62,9),null)
}
// 中途序列化后继续，与未离开时的兵力、和约、战报一致。
{
 const live=W.create(4,2,2,0xfda73122);
 for(let j=0;j<6;j++)W.advance(live);
 const restored=copy(live);
 for(let j=0;j<16;j++)assert.deepEqual(W.advance(live),W.advance(restored));
 assert.deepEqual(live,restored)
}
// 旁观模拟不会代替玩家操作或用于推算真人胜率。
const runs=process.argv.includes('--full')?4:1;
let seasons=0,offers=0,conquests=0,wars=0,alliances=0;
const rows=[];
for(let scene=0;scene<3;scene++)for(let difficulty=0;difficulty<3;difficulty++){
 let hold6=0,strong20=0,alive48=0;
 for(let r=0;r<9*runs;r++){
  const p=r%9,s=W.create(p,scene,difficulty,800+r);
  const totals=owners(s);
  assert.equal(s.turn,1);valid(s);
  assert.equal(s.silver,[220,310,420][scene]);assert.equal(s.food,s.silver);
  for(let i=0;i<9;i++){
   assert.equal(totals[i],scene===0?3:scene===1?(p===i?1:4):7);
   assert.equal(s.cities[i*7].owner,i)
  }
  if(scene<2)assert(sites[p*7].links.some(j=>s.cities[j].owner===-1&&s.cities[j].troops<=11));
  else assert.equal(s.treaties.flat().filter(Boolean).length,8);
  for(let t=1;t<=48;t++){
   const old=s.cities.map(c=>c.owner),v=W.income(s),cash=s.silver,grain=s.food;
   const report=W.advance(s);seasons++;valid(s);
   assert.equal(s.turn,t+1);assert.deepEqual(s.log.slice(0,report.length),report);
   assert.equal(s.silver,Math.min(99999,cash+v.silver));
   assert.equal(s.food,Math.min(99999,grain+v.food+v.relief));
   offers+=s.offers.length;alliances+=report.filter(line=>line.includes('结盟')).length;
   s.cities.forEach(({owner},j)=>{
    if(old[j]===owner)return;
    if(old[j]===-1)conquests++;else wars++;
    if(t<=[3,3,1][scene]+1-difficulty)assert.notEqual(old[j],p)
   });
   if(t===6)hold6+=count(s,p);
   if(t===20)strong20+=Math.max(...owners(s));
   if(t===48)alive48+=owners(s).filter(Boolean).length
  }
 }
 const avg=n=>+(n/(9*runs)).toFixed(2);
 rows.push({剧本:scene,难度:difficulty,六季我方城池:avg(hold6),二十季最大疆域:avg(strong20),四十八季存续国:avg(alive48)})
}
assert(offers>0&&conquests>0&&wars>0&&alliances>0);
console.table(rows);
console.log({games:81*runs,seasons,offers,conquests,wars,alliances});
