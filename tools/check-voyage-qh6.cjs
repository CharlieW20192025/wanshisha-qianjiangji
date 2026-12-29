'use strict';
const assert=require('node:assert/strict');
for(const file of ["cards","atlas","world","realms","lore","chart","omens","omen-roll","sorcery","battle","marshal","oracle","council","run","trade","harbor","fleet","pursuit","chronicle","retake","cases","riddles","garrison","outpost","watch","trade-ui","pursuit-ui","ink-tips","ink-guides","ink-voyage"])require('../shanhai/'+file+'.js');
const S=globalThis.ShanhaiLib;
const legacyDrill=v=>S.drill(v,true,false);
const list=S.foes.filter(d=>d.sigil);
assert.equal(list.length,528);assert.equal(new Set(S.foes.map(d=>d.name)).size,769);
assert.equal(new Set(list.map(d=>[d.sigil.rule,d.sigil.desc].join('/'))).size,528);
let found=new Set(),spent=0,met=0,seen=new Set(),rolls=0;
for(let i=0;i<24;i++){
 for(let kind of ['寻常','精英','首领']){
  const a=S.regional(i,kind,{gale:1});assert.equal(a.filter(k=>S.foes[k].sigil).length,kind==='寻常'?16:kind==='精英'?4:2);
  assert.equal(S.regional(i,kind,{}).some(k=>!!S.foes[k].sigil),false)
 }
 for(let seed=1;seed<=50;seed++){
  const r=S.newRun({mode:1,seed,diff:seed%10});
  let v=S.makeChart(r,i);for(let q of v.map.flat())for(const id of q.team)seen.add(id)
 }
}
assert(list.every(d=>seen.has(d.id)));console.log('maps',seen.size,'new',list.length);
for(const d of list){
 const r=legacyDrill({team:[d.id],diff:9,seed:80313});
 assert.equal(r.b.enemies[0].id,d.id);
 r.hp=r.max=500;
 const e=r.b.enemies[0];
 for(let i=0;i<4;i++){
  const before=JSON.stringify(r),v=S.incomingForecast(r);
  assert.equal(JSON.stringify(r),before);assert(S.act(r,'end'));
  assert.equal(r.hp,v.hp,d.name);rolls++;
  if(!r.b)break;
  const z=S.sealState(r,e);if(!z)throw Error('absent');
  if(z.due){
   r.b.p.armor=0;r.b.qi=3;
   const clear=S.sealState(r,e);
   if(!clear.met&&!clear.halted)found.add(d.sigil.slot);
  }
 }
 if(r.log.some(x=>x.includes(' · '+d.sigil.title+'，')))spent++;
}
assert.equal(spent,528);assert.equal(found.size,22);
console.log('preview checks',rolls,'triggered on pass',spent,'tests',found.size);
for(let d of list.slice(0,22)){
 const r=legacyDrill({team:[d.id],seed:2026247});S.act(r,'end');
 const b=r.b,e=b.enemies[0];b.p.armor=7;b.heavyCast=true;b.qi=1;b.queued=true;e.startLife=e.hp+22;
 b.sequence=['锋御','御锋','术锋','锋术','锋锋','御御','锋御术','锋御锋','御','御术','术','术','锋御','御','锋','御','锋御','御锋','锋术','御锋','锋御术','御御锋'][d.sigil.slot];
 assert(S.sealState(r,e).met,d.name);S.act(r,'end');
 assert(r.log.some(x=>x.includes('破印「')),d.name);met++
}
console.log('counter cases',met);
for(let d=0;d<10;d++){
 const r=legacyDrill({team:[0],diff:d}),e=r.b.enemies[0],z=S.level(r);
 const omen=S.omens.chance(d,'boss');assert(omen>=360);
 if(d){const a=legacyDrill({team:[0],diff:d-1}).b.enemies[0];assert(e.max>a.max&&e.atk>a.atk)}
 assert.equal(S.rank(r),9);
}
function testHand(hand,link=0){
 const r=legacyDrill({team:[0],diff:9});r.b.hand=hand.map(id=>({id}));r.b.qi=12;r.b.link=link;return r
}
const play=r=>assert(S.act(r,'play',0));
let r=testHand([0,0,1,4]);play(r);play(r);assert.equal(r.b.link,1);
play(r);assert(S.braceReady(r.b));play(r);assert(!S.braceReady(r.b));assert.equal(r.b.link,2);
r=testHand([2,0]);play(r);assert.equal(r.b.link,0);assert(S.act(r,'delay',0,1));assert(S.act(r,'end'));assert.equal(r.b.link,0);
r=testHand([0,1]);play(r);play(r);assert(S.braceReady(r.b));r.b.p.vanish=1;
const untouched=r.b.enemies[0].hp;assert(S.act(r,'end'));assert.equal(r.b.enemies[0].hp,untouched);
r=testHand([1,0],3);assert(S.act(r,'assist',0));assert(!S.act(r,'assist',0));play(r);play(r);assert.equal(r.b.link,0);
r=testHand([0],6);r.talents=[2];const e=r.b.enemies[0],sum=e.hp+e.armor;
assert(S.act(r,'assist',2));assert.equal(r.b.p.armor,4);assert.equal(sum-e.hp-e.armor,6);assert.equal(r.b.qi,12);assert.equal(r.b.hand.length,2);
let solved=0;
for(const q of S.retake.cases){
 const job=S.retake.selected(q);let h;do{h=job.next()}while(!h.done);
 assert(h.value,q.key);solved++
}
console.log('puzzles',solved);