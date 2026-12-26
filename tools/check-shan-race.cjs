
'use strict';
const assert=require('node:assert/strict');
for(const name of ['map','world','battle','rule','time'])require('../shan-'+name+'113.js');
const T=ShanTime113,R=ShanRule113,H=new Map(),day='2026-12-26';
const make=()=>R.fresh(6,0,0,426,H);
const reset=s=>({slots:[T.race(s,81)],medals:{},cards:[0,1],seals:0});
const bind=b=>T.bind(b,0,0,-1,H,day);
const monday=T.week(new Date(2026,11,21));
assert.deepEqual(monday,T.week(new Date(2026,11,27)));
assert.notEqual(monday.id,T.week(new Date(2026,11,28)).id);
const basic=reset(make()),copies=basic.slots[0].lines;
const target=R.targets(copies[1],42,true)[0],discard=copies[1].cities[target];
discard.owner=6;copies[0].card=1;copies[1].card=0;
const prior=T.forecast(basic.slots[0],H)[0].s;
bind(basic);
const s=basic.slots[0].base;
assert.equal(s.orders,prior.orders+1);
assert.equal(s.cities[target].wall,Math.min(3,prior.cities[target].wall+1));
assert.equal(s.cities[target].troops,Math.min(99,prior.cities[target].troops+8));
for(const [cardA,cardB,effect] of [[1,3,'双锋'],[1,4,'奇正'],[0,4,'固本'],[3,3,undefined]]){
 const c=T.split(make());c.lines[0].card=cardA;c.lines[1].card=cardB;
 assert.equal(T.pairBonus(c)?.[0],effect);
}
function season(b){
 const c=b.slots[0];
 if(c.lines[0].edict!=null){R.resolve(c.lines[0],0);c.answer=0}
 const unchanged=JSON.stringify(c),pair=T.forecast(c,H);
 assert.equal(unchanged,JSON.stringify(c));assert.equal(pair[1].s.turn,pair[0].s.turn);
 return bind(b);
}
const b=reset(make());
for(let i=1;i<=8;i++){
 const c=b.slots[0];
 assert.equal(c.base.turn,i);assert(!c.base.ended);
 const clone=JSON.parse(JSON.stringify(b));
 assert.deepEqual(season(b),season(clone));assert.deepEqual(b,clone);
}
assert(b.slots[0].base.ended);assert.equal(b.records[81].track.length,8);
assert.throws(()=>bind(b));
const powerful=make();
powerful.turn=8;powerful.cities.forEach(v=>{v.owner=6});
b.slots[0]=T.race(powerful,81);
const first=bind(b);
assert(first.award.titles.includes('八季定局'));
const record=structuredClone(b.records[81]);
b.slots[0]=T.race(powerful,81);
assert(!bind(b).award.titles.length);
const weak=make();weak.turn=8;b.slots[0]=T.race(weak,81);
bind(b);assert.deepEqual(b.records[81],record);
console.log('PASS · weekly seed, divergent garrison, paired cards, 8-turn replay, personal best, one award per week');

const territory=make(),capital=territory.player*7;
const outpost=R.targets(territory,capital,true).sort((a,b)=>territory.cities[a].troops-territory.cities[b].troops)[0];
R.move(territory,capital,outpost,32,H,()=>'' );
assert(R.fight(territory,'auto').win);
const nextTarget=ShanMap113.sites[outpost].links.find(j=>!R.held(territory,j));
assert(nextTarget!==undefined);
assert.deepEqual(R.targets(territory,outpost,true),[]);
assert.throws(()=>R.move(territory,outpost,nextTarget,1,H,()=>''),/整备/);
assert(R.targets(territory,outpost,false).includes(capital));
R.next(territory,H);
assert(R.targets(territory,outpost,true).includes(nextTarget));
const world=ShanWorld113;
const district=R.fresh(2,2,1,97,H);
assert.equal(world.support(district,14),30);
for(const i of ShanMap113.sites[14].links)district.cities[i].troops=9;
assert.equal(world.support(district,14),12);
const wei=R.fresh(4,0,1,991,H);
wei.offers=[{nation:2,price:0}];
const quote=world.relations(wei,2).price;wei.offers[0].price=quote;
assert.equal(world.relations(wei,2).price,quote);
const start=wei.silver;R.exchange(wei,2);
assert.equal(start-wei.silver,quote);
console.log('PASS · occupied city mobilization, adjacent fort support, one-time treaty discount');
