'use strict';
// Exercise the actual animation planner with a deterministic clock. This smoke
// test checks geometry and missing actions. Browser runs verify pixels and timing.
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
for(const file of ['cards','atlas','world','realms','lore','chart','omens','omen-roll','sorcery','battle','marshal','oracle','council','run','trade','harbor','fleet','pursuit','chronicle','retake','cases','riddles','garrison','outpost','watch','trade-ui','pursuit-ui','ink-tips','ink-guides','ink-voyage'])require('../shanhai/'+file+'.js');
const S=globalThis.ShanhaiLib;
const C=S.chronicle;
for(const [hero,list] of [[12,[1,0]],[13,[0,0]],[14,[0,4,1]],[15,[4,1]],[15,[4,0]]]){
 const r=S.drill({hero,diff:0,seed:2357,team:[48]});
 assert.equal(r.hero,hero);
 const b=r.b,e=b.enemies[0];b.qi=31;
 for(const [i,id] of [...list,...list].entries()){
  b.hand=[{id}];
  assert(S.act(r,'play',0),id+' play failed');
  assert.equal(r.stat.thread||0,i<list.length-1?0:1,S.heroes[hero].name+' '+i)
 }
 if(hero===12)assert.equal(e.cut,1);
 if(hero===13)assert(b.p.armor>=2);
 if(hero===14)assert(b.p.charge>=1);
 if(hero===15)assert(list[1]===1?b.p.armor>=2:e.poison>=3);
 const hp=r.hp;
 S.act(r,'end');
 assert(r.hp>0);b.qi=12;
 for(const id of list){b.hand=[{id}];assert(S.act(r,'play',0))}
 assert.equal(r.stat.thread,2);
 console.log(S.heroes[hero].name,'twice over two rounds',hp,r.hp)
}
for(let hero=0;hero<16;hero++){
 assert.equal(S.endings[S.letterId(hero)][0],S.stories[hero][0]);
 for(let school=-1;school<=3;school++)for(let seed=1;seed<=25;seed++){
  const opts={hero,school,seed,diff:seed%10,mode:1,crew:[hero,12,13,15],open:seed%3};
  const r=C.begin(opts,true);assert.equal(r.hero,hero);
  if(opts.open)assert.equal(new Set(r.pool.packs.flat()).size,24);
  for(const seat of r.fleet.seats){
   assert.equal(seat.deck[0],seat.hero*3+(seat.hero>=12?12:0));
   assert(seat.deck.every(n=>!!S.fleet.list[n]))
  }
  const x=C.resume(C.readCode(C.share(r.tape)));
  assert.deepEqual(x.fleet,r.fleet);
  assert.equal(x.hero,r.hero);
  assert.deepEqual(x.deck,r.deck);
  const crew=S.starters(hero,school);assert.equal(crew.length,10);
  for(const tag of ['boss','normal','rare','fleet']){
   const pack=S.draft(r,3,tag);assert.equal(new Set(pack.map(p=>p.id)).size,3)
  }
 }
}
console.log('PASS 2000 seeded starters, fleets, drafts, replay and 8000 offers');