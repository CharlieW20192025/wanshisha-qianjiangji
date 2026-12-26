/* node tools/check-shan-time.cjs
 * 直接加载正式舆图、世界、攻城和双卷脚本。只使用内存中的虚拟战册。 */
'use strict';
const assert=require('node:assert/strict');
for(const name of ['map','world','battle','rule','time'])require('../shan-'+name+'113.js');
const R=ShanRule113,W=ShanWorld113,T=ShanTime113,{sites}=ShanMap113;
const heroes=new Map([
 [31,{id:31,n:'校尉',a:'general',hp:5}],
 [32,{id:32,n:'谋士',a:'strategist',hp:4}],
 [33,{id:33,n:'都督',a:'monarch',hp:5}],
 [34,{id:34,n:'先锋',a:'fighter',hp:8}]
]);
const today='2026-12-26';
const copy=v=>JSON.parse(JSON.stringify(v));
const fresh=(scene=0,p=4,seed=802,difficulty=1)=>R.fresh(p,scene,difficulty,seed,heroes);
const newBook=s=>({slots:[T.split(s)],medals:{},cards:[0,1],seals:0});
const merge=(book,keep=0,take=-1)=>T.bind(book,0,keep,take,heroes,today);
const empty=a=>assert.deepEqual(a,{gold:0,rep:0,pick:0,swap:0,titles:[]});
const snap=s=>JSON.stringify(s);
const blocked=(s,cb)=>{
 const before=snap(s);assert.throws(cb);assert.equal(snap(s),before,'拒绝操作不得改变本局')
};
const portrait=()=>'';let groups=0,errors=0;
function check(name,fn){
 try{fn();console.log('通过',name);groups++}
 catch(err){errors++;console.error('失败',name,err.stack)}
}
function targets(s){
 return R.targets(s,s.player*7,true).filter(id=>s.cities[id].owner===-1)
  .sort((a,b)=>s.cities[a].troops-s.cities[b].troops)
}
function attack(c,k,j){
 c.active=k;const s=c.lines[k],from=s.player*7,n=30,orders=s.orders;
 T.withGift(c,0,()=>R.move(s,from,j,n,heroes,portrait));
 assert.equal(s.orders,orders-(k?1:0));
 assert.equal(s.battle.data.spec.city,sites[j].name);
 assert.equal(s.battle.data.spec.bonus,R.bonuses(s,heroes).attack);
 blocked(c,()=>T.forecast(c,heroes));
 const mid=copy(s);
 // 先手动走一阵，再托管，另从序列化副本复走，同阵结果应完全相同。
 const finish=x=>R.fight(x,{order:[1,2,0],focus:1,card:'ward'})||R.fight(x,'auto');
 const result=finish(s);
 assert.deepEqual(result,finish(mid));assert.deepEqual(mid,s);assert(result.win);
 assert.equal(s.battle,null);assert.equal(s.focus,j);assert(R.held(s,j));
 assert.equal(s.wins,1);blocked(s,()=>R.fight(s,'auto'))
}
function resolve(c){
 for(const s of c.lines)if(s.edict!==null){
  const choice=R.options(s.edict).findIndex(v=>!v.troops&&s.silver+v.silver>=0&&s.food+v.food>=0);
  assert(choice>=0);R.resolve(s,choice)
 }
}
check('九势力 × 三剧本 × 三难度，首季两卷同源、预演可重现',()=>{
 for(let p=0;p<9;p++)for(let scene=0;scene<3;scene++)for(let d=0;d<3;d++){
  const s=fresh(scene,p,811+p,d),camp=T.split(s),old=copy(camp);
  const pair=T.forecast(camp,heroes);
  assert.deepEqual(camp,old);assert.deepEqual(pair[0],pair[1]);
  assert.deepEqual(pair,T.forecast(copy(camp),heroes));
  assert.equal(pair[0].s.silver,s.silver+R.income(s,heroes).silver);
  assert.equal(pair[0].s.turn,2);assert.notEqual(pair[0].s.edict,null);
  assert.equal(pair[0].s.orders,W.income(pair[0].s).orders);
  assert.notEqual(camp.lines[0].cities[0],camp.lines[1].cities[0]);
  assert.notEqual(camp.lines[0].cities[0],camp.base.cities[0])
 }
});
check('官职互换、建设、招募、调兵、劣势撤军和命令拒绝',()=>{
 const s=fresh(),id=s.focus,c=s.cities[id],init=copy(s);
 assert.equal(new Set(s.officers).size,3);
 R.assign(s,1,init.officers[0],heroes);
 assert.deepEqual(s.officers,[init.officers[1],init.officers[0],init.officers[2]]);
 blocked(s,()=>R.assign(s,0,999,heroes));
 const dst=R.targets(s,id,false)[0];
 const send=7,received=s.cities[dst].troops;
 assert.equal(R.march(s,id,dst,send).hops,1);
 blocked(s,()=>R.move(s,id,dst,c.troops,heroes,portrait));
 blocked(s,()=>R.move(s,id,62,1,heroes,portrait));
 R.move(s,id,dst,send,heroes,portrait);
 assert.equal(s.cities[dst].troops,received+send);assert.equal(c.troops,36-send);
 R.develop(s,id,'levy',heroes);assert.equal(c.troops,41);
 assert.equal(s.food,init.food-22-Math.ceil(send*.11));
 R.develop(s,id,'farm',heroes);assert.equal(c.farm,3);assert.equal(s.built,1);
 blocked(s,()=>R.develop(s,id,'farm',heroes));blocked(s,()=>R.develop(s,62,'wall',heroes));
 const target=targets(s).at(-1);R.move(s,id,target,1,heroes,portrait);
 assert.equal(R.fight(s,'auto').win,false);assert(!R.held(s,target));
 assert.equal(s.orders,0);blocked(s,()=>R.develop(s,id,'levy',heroes));
 const noFunds=fresh();noFunds.silver=0;blocked(noFunds,()=>R.develop(noFunds,id,0,heroes))
});
check('一季一次军需、两种补给互斥、下一季重新开放',()=>{
 const s=fresh(),t=copy(s);
 R.support(s,s.focus,0);assert.equal(s.silver,t.silver+80);assert.equal(s.food,t.food+80);
 blocked(s,()=>R.support(s,s.focus,1));blocked(s,()=>R.support(s,s.focus,0));
 R.support(t,t.focus,1);assert.equal(t.orders,s.orders+1);assert.equal(t.cities[t.focus].troops,54);
 R.next(s,heroes);R.support(s,s.focus,1);assert.equal(s.supplied,2)
});
check('两卷各有专属免令，截取军府当季生效，旧城不能复制',()=>{
 const b=newBook(fresh()),c=b.slots[0],old=copy(c.base),s=c.lines[1];
 assert(T.free(c,0));assert(!T.free(c,1));c.active=1;
 const cost=R.cost(s,2,heroes);
 T.withGift(c,1,()=>R.develop(s,s.focus,2,heroes));assert.equal(s.silver,old.silver-cost.silver);
 assert.equal(s.orders,old.orders);assert(!T.free(c,1));
 T.withGift(c,1,()=>R.develop(s,s.focus,0,heroes));assert.equal(s.orders,old.orders-1);
 assert.deepEqual(c.base,old);assert.equal(c.lines[0].tech[2],0);
 const opts=T.echoes(c,T.forecast(c,heroes),0);assert.equal(opts.length,2);
 blocked(b,()=>merge(b,0,99));blocked(b,()=>merge(b,4,-1));
 const res=merge(b,0,opts.findIndex(v=>v.k===2));empty(res.award);
 const q=b.slots[0].base;assert.deepEqual(q.tech,[0,0,1,0,0,0]);
 assert.equal(q.orders,W.income(q).orders);assert.equal(q.rifts.length,1);
 assert.equal(q.rifts[0].due,q.turn+2);assert.equal(q.rifts[0].need,28);
 assert(!b.cards.includes(4));assert.equal(q.built,0);
 for(const x of b.slots[0].lines){assert.equal(x.card,-1);assert.equal(x.gift,false)}
 const legacy=T.split(fresh());legacy.lines[0].cities[28].owner=-1;
 assert(!T.echoes(legacy,T.forecast(legacy,heroes),0).some(x=>x.id===28))
});
check('两次营建只在保留该卷后解锁无中生有，十二种事件均可结算',()=>{
 const book=newBook(fresh()),s=book.slots[0].lines[1];
 R.develop(s,s.focus,'camp',heroes);R.develop(s,s.focus,'wall',heroes);
 const result=merge(book,1);assert(book.cards.includes(4));assert(result.newCards.includes(T.tactics[4][0]));
 blocked(book,()=>merge(book,1));
 const c=book.slots[0];R.resolve(c.lines[0],0);blocked(book,()=>merge(book));
 R.resolve(c.lines[1],0);empty(merge(book).award);
 for(let j=0;j<R.events.length;j++)for(const k of [0,1]){
  const x=fresh(),z=copy(x);x.edict=j;const opt=R.options(j)[k];
  assert(opt.label);R.resolve(x,k);assert.equal(x.edict,null);
  for(const key of ['silver','food','orders'])assert.equal(x[key],z[key]+opt[key]);
  assert.equal(x.cities[x.focus].troops,z.cities[x.focus].troops+opt.troops)
 }
});
check('各线独立出将牌，拒绝重复出牌、未收录与错误目标，十种效果逐一核对',()=>{
 const all=T.tactics.map((_,i)=>i);
 for(const i of all){
  const c=T.split(fresh()),s=c.lines[0],from=s.focus;
  const enemy=targets(s).find(j=>sites[j].links.filter(k=>R.held(s,k)).length>=2);
  const id=[1,6,8].includes(i)?enemy:from;
  s.cities[enemy].troops=12;s.cities[enemy].wall=1;
  const before=copy(s),origin=s.cities[from],target=s.cities[enemy];
  assert.equal(T.aim(s,id,i),'');
  blocked(s,()=>T.use(s,id,i,[]));
  blocked(s,()=>T.use(s,id===from?enemy:from,i,all));
  T.use(s,id,i,all);assert.equal(s.card,i);
  blocked(s,()=>T.use(s,from,0,all));assert.deepEqual(c.lines[1],T.split(c.base).lines[1]);
  const total=x=>x.cities.reduce((sum,q)=>q.troops+sum,0);
  if(i===0)assert.equal(origin.troops,44);
  if(i===1)assert.equal(target.troops,6);
  if(i===2){
   assert.equal(origin.troops,Math.max(...R.ours(before).filter(t=>t.id!==from).map(t=>before.cities[t.id].troops)));
   assert.equal(total(s),total(before))
  }
  if(i===3)assert.equal(target.troops,7);
  if(i===4){assert.equal(s.silver,before.silver+55);assert.equal(s.food,before.food+55)}
  if(i===5){assert.equal(total(s),total(before)+9);assert.equal(s.food,before.food+30)}
  if(i===6){assert(R.held(s,id));assert.equal(s.silver,before.silver-45);assert.equal(s.focus,id)}
  if(i===7){assert.equal(target.troops,9);assert.equal(target.wall,0)}
  if(i===8){assert.equal(total(s),total(before));assert.equal(target.troops,6)}
  if(i===9){assert.equal(total(s),total(before)+30);assert.equal(s.orders,before.orders+1)}
 }
});

check('停战约束普攻、将牌和截取，通商、科研、跨季解锁按保留卷计算',()=>{
 const b=newBook(fresh(2,0)),camp=b.slots[0],s=camp.lines[0];
 const id=R.ours(s).find(site=>R.front(s,site.id)).id,j=R.targets(s,id,true)[0],other=s.cities[j].owner;
 const price=W.relations(s,other).price,cash=s.silver;
 R.exchange(s,other);assert.equal(s.silver,cash-price);assert.equal(s.pacts[other],4);
 blocked(s,()=>R.exchange(s,other));blocked(s,()=>R.move(s,id,j,2,heroes,portrait));
 blocked(s,()=>T.use(s,j,1,b.cards));
 R.exchange(s,[1,2,3].find(k=>k!==other));assert.equal(R.income(s,heroes).trade,20);
 // 对照卷征服同一座城，但保留卷对该国仍有和约。
 camp.lines[1].cities[j].owner=s.player;
 const list=T.echoes(camp,T.forecast(camp,heroes),0);
 assert(!list.some(v=>v.id===j));merge(b);
 assert(b.cards.includes(5));assert(!b.cards.includes(6));
 assert.equal(b.slots[0].base.pacts[other],3)
});
check('两线分别攻城，截一城、只计一次首胜，裂隙两季后有守成和失守两种结果',()=>{
 const b=newBook(fresh()),camp=b.slots[0],[a,j]=targets(camp.base);
 assert.notEqual(a,j);
 attack(camp,0,a);attack(camp,1,j);
 const old=copy(b),pair=T.forecast(camp,heroes),opts=T.echoes(camp,pair,0);
 assert.deepEqual(b,old);assert.deepEqual(opts.map(v=>v.id),[j]);
 const identical=copy(b);
 const result=merge(b,0,0);
 assert.deepEqual(result,merge(identical,0,0));assert.deepEqual(b,identical);
 assert.equal(result.award.gold,140);assert.equal(result.award.rep,28);assert.equal(result.award.swap,1);
 assert.equal(b.daily.count,1);assert(b.cards.includes(3)&&b.cards.includes(6));
 const q=b.slots[0].base;
 assert(R.held(q,a)&&R.held(q,j));assert.equal(q.wins,1);assert(q.cities[j].troops<=12);
 assert.equal(q.rifts[0].id,j);assert.equal(q.rifts[0].due,4);
 blocked(b,()=>merge(b,0,0));
 resolve(b.slots[0]);empty(merge(b).award);
 assert.equal(b.slots[0].base.turn,3);assert.equal(b.slots[0].base.rifts.length,1);
 const siege=b.slots[0],home=siege.lines[0],need=q.rifts[0].need;
 while(home.cities[j].troops<need)R.develop(home,j,'levy',heroes);
 const twin=copy(b),view=T.forecast(siege,heroes),preview=R.income(home,heroes);
 assert.equal(view[0].seals,1);assert.equal(view[1].seals,0);assert.equal(b.seals,0);
 assert.equal(view[0].s.silver,home.silver+preview.silver+90);
 assert.equal(view[0].s.food,home.food+preview.food+60);
 empty(merge(b).award);empty(merge(twin,1).award);
 assert.equal(b.seals,1);assert.equal(twin.seals,0);assert(b.cards.includes(2));
 assert(!twin.cards.includes(2));assert.equal(twin.slots[0].base.cities[j].owner,-1);
 assert(R.held(b.slots[0].base,j));assert.equal(b.slots[0].base.rifts.length,0);
 assert.equal(b.daily.count,1);assert.equal(b.slots[0].base.orders,W.income(b.slots[0].base).orders);
 resolve(b.slots[0]);empty(merge(b).award);assert.equal(b.seals,1)
});
check('未保留的胜局无奖励，双方取得同一座城不产生重复截取',()=>{
 const b=newBook(fresh()),camp=b.slots[0],j=targets(camp.base)[0];
 attack(camp,1,j);
 const other=copy(b);empty(merge(b,0).award);assert.equal(b.daily.count,0);
 assert(!R.held(b.slots[0].base,j));assert(!b.cards.includes(3));
 attack(other.slots[0],0,j);
 const c=other.slots[0];assert.equal(T.echoes(c,T.forecast(c,heroes),0).length,0);
 assert.equal(merge(other).award.gold,140);assert(other.cards.includes(3));assert(!other.cards.includes(6))
});
check('失败免令不残留，战报与银粮上限、裂隙累计及重复镇守',()=>{
 const b=newBook(fresh()),camp=b.slots[0],s=camp.lines[0];b.seals=4;
 blocked(camp,()=>T.withGift(camp,0,()=>R.move(s,s.focus,62,20,heroes,portrait)));
 s.log=Array(60).fill('往事');s.silver=s.food=99999;
 b.cards.push(4);T.use(s,s.focus,4,b.cards);assert.equal(s.log.length,60);
 assert.equal(s.food,99999);assert.equal(s.silver,99999);
 s.rifts=[{id:s.focus,need:20,due:2}];
 R.develop(camp.lines[1],s.focus,2,heroes);
 merge(b,0,0);const q=b.slots[0].base;assert.equal(q.log.length,60);
 assert.equal(q.silver,99999);assert.equal(q.food,99999);assert.equal(b.seals,5);
 assert(b.cards.includes(8));assert.equal(new Set(b.cards).size,b.cards.length);
 assert.equal(q.rifts.length,1);assert.equal(q.rifts[0].due,4);
 resolve(b.slots[0]);R.develop(b.slots[0].lines[1],q.focus,0,heroes);
 assert(!T.echoes(b.slots[0],T.forecast(b.slots[0],heroes),0).some(o=>o.k===0))
});
check('功业达到后只发一次，改写同一剧本不重发，每日三胜跨剧本合计，次日重置',()=>{
 const book=newBook(fresh());
 for(let scene=0;scene<3;scene++){
  const s=fresh(scene);s.built=5;s.wins=1;
  s.cities.forEach(c=>c.owner=s.player);
  const award=R.awards(book,s,today,true);
  assert.equal(award.titles.length,R.milestones.length+1);assert.equal(award.gold,4490);
  assert.equal(award.pick,15);assert.equal(award.swap,24);assert.equal(award.rep,773);
  assert.equal(book.daily.count,scene+1);
  empty(R.awards(book,copy(s),today,false));
 }
 assert.equal(Object.keys(book.medals).length,21);
 const s=fresh();s.wins=1;empty(R.awards(book,s,today,true));
 const next=R.awards(book,s,'2026-12-27',true);
 assert.equal(next.gold,40);assert.equal(next.rep,8);assert.equal(book.daily.count,1)
});
check('定鼎需同时控制三十二城和六都，定鼎后可继续，统一结局拒绝再合卷',()=>{
 const s=fresh();
 for(let j=0;j<63;j++)s.cities[j].owner=j<32?s.player:-1;
 assert.equal(R.caps(s),5);const b=newBook(s);R.awards(b,s,today,false);assert(!s.crowned);
 s.cities[35].owner=s.player;s.cities[31].owner=-1;
 assert.equal(R.caps(s),6);assert.equal(R.ours(s).length,32);
 b.slots[0]=T.split(s);assert(merge(b).crowned);assert(!b.slots[0].base.ended);
 assert(b.cards.includes(7)&&b.cards.includes(9));
 resolve(b.slots[0]);
 for(const line of b.slots[0].lines)line.cities.forEach(c=>c.owner=s.player);
 const final=merge(b);assert(!final.crowned);assert.equal(final.award.gold,2000);
 assert(b.slots[0].base.ended);assert.equal(b.slots[0].base.edict,null);
 blocked(b,()=>merge(b))
});
check('孤城因裂隙失守，焦点和军令归零且不能继续合卷',()=>{
 const s=fresh(1,0);s.cities[0].troops=3;s.rifts=[{id:0,need:22,due:2}];
 const b=newBook(s),pair=T.forecast(b.slots[0],heroes);
 assert.equal(pair[0].s.orders,0);assert.equal(pair[0].s.focus,-1);
 assert.deepEqual(T.echoes(b.slots[0],pair,0),[]);
 empty(merge(b).award);const q=b.slots[0].base;
 assert(q.ended);assert.equal(q.edict,null);assert.equal(q.orders,0);assert.equal(q.focus,-1);
 blocked(b,()=>merge(b))
});
console.log({groups,errors});
if(errors)process.exitCode=1;
