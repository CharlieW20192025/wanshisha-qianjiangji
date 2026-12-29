'use strict';
// Exercise the actual animation planner with a deterministic clock. This smoke
// test checks geometry and missing actions. Browser runs verify pixels and timing.
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
for(const file of ['cards','atlas','world','realms','lore','chart','omens','omen-roll','sorcery','battle','marshal','oracle','council','run','trade','harbor','fleet','pursuit','chronicle','retake','cases','riddles','garrison','outpost','watch','trade-ui','pursuit-ui','ink-tips','ink-guides','ink-voyage'])require('../shanhai/'+file+'.js');
const S=globalThis.ShanhaiLib;
const C=S.chronicle;
const id=k=>S.drill({hero:k,diff:0,team:[48,1],seed:42569});
function play(r,k,arg={}){
 r.b.hand=[{id:k,...arg}];r.b.qi=20;assert(S.act(r,'play',0),'cannot play '+k)
}
assert.deepEqual(C.parse(C.action('surpass')),[['surpass']]);
for(let i=0;i<S.heroes.length;i++){
 const r=id(i),b=r.b,t=S.technique(r);assert(t&&t.why);
 assert.equal(S.act(r,'surpass'),false);
 b.enemies[0].poison=5;b.ashes=[{id:0}];b.types.锋=1;b.played=1;b.qi=4;b.renown=3;
 assert.equal(S.technique(r).why,'');
 const snapshot=structuredClone(r),p=S.preview(r,'surpass');
 assert.deepEqual(snapshot,r);
 assert(S.act(r,'surpass'));
 assert.equal(b.unleashed,true);assert.equal(b.formUsed,3);assert.equal(b.played,1);
 assert.equal(p.hp,r.hp);assert.equal(p.battle.p.armor,b.p.armor);
 assert.deepEqual(p.battle.enemies,b.enemies);
 assert.equal(S.act(r,'surpass'),false);
 for(let n=0;n<3;n++)assert.equal(S.act(r,'reserve',n),false);
 assert(S.act(r,'end'));assert.equal(S.act(r,'surpass'),false);
 const s=id(i);s.b.renown=3;s.b.qi=0;assert.equal(S.act(s,'surpass'),false);
 s.b.qi=6;assert(S.act(s,'reserve',0));assert.equal(S.act(s,'surpass'),false)
}
{
 const r=id(16);play(r,0);play(r,1,{light:true});
 assert(!r.b.renown);play(r,1);assert(!r.b.renown);play(r,0);
 assert.equal(r.b.renown,1);play(r,0);assert.equal(r.b.renown,1);
 assert.equal(S.act(r,'surpass'),false);assert(S.act(r,'end'));play(r,1);play(r,0);
 assert.equal(r.b.renown,2);assert(S.act(r,'surpass'));
 assert(r.b.enemies.every(e=>e.cut>=2))
}
{
 const r=id(17),[a,b]=r.b.enemies;
 assert(S.act(r,'target',1));play(r,4);assert.equal(r.b.threadMark,1);
 assert(S.act(r,'target',0));const hp=b.hp;play(r,1);
 assert.equal(b.hp,hp-4);const hp0=a.hp;
 assert(S.act(r,'surpass'));assert.equal(a.hp,hp0-5);assert.equal(b.hp,hp-9);
 const s=id(17);play(s,4);s.b.enemies[0].hp=0;
 play(s,1);assert(!s.b.renown)
}
{
 const r=id(18);r.b.p.armor=0;play(r,22);
 assert.equal(r.b.p.armor,5);assert.equal(r.b.renown,1);
 const s=id(18);s.b.p.armor=1;play(s,22);assert.equal(s.b.p.armor,1);
 s.b.enemies[0].hp=1;s.b.enemies[0].soul=0;
 assert(S.act(s,'surpass'));assert.equal(s.b.p.armor,9)
}
{
 const r=id(19);play(r,1);play(r,1);play(r,1);assert.equal(r.b.powder,2);
 assert(S.act(r,'end'));assert.equal(r.b.powder,2);
 const e=r.b.enemies[0];e.hp=1;e.soul=0;e.armor=0;e.veil=false;play(r,0);assert.equal(e.hp,0);assert.equal(r.b.powder,2);
 play(r,0);assert.equal(r.b.powder,0);assert.equal(r.b.renown,1);play(r,1);play(r,0);
 assert.equal(r.b.renown,2);assert(S.act(r,'surpass'));assert.equal(r.b.powder,2)
}
{
 const r=id(20),b=r.b,[a,c]=b.enemies;
 play(r,0,{light:true});assert.equal(b.hook,undefined);
 play(r,0);assert.equal(b.hook,0);assert(S.act(r,'target',1));
 play(r,0);assert.equal(a.cut,2);assert.equal(c.cut,2);
 play(r,0);assert.equal(b.renown,1);
 assert(S.act(r,'end'));play(r,0);play(r,0);assert.equal(b.renown,2);
 assert(S.act(r,'surpass'));assert.equal(S.target(r).cut,2);
 const t=id(20),e=t.b.enemies[0];e.armor=60;e.veil=false;
 play(t,0);const v=e.hp;play(t,0);assert.equal(e.hp,v-4)
}
{
 const glass=()=>S.drill({hero:21,diff:0,seed:2357,team:[48]});
 const r=glass(),b=r.b;
 play(r,2);assert.equal(b.glass,undefined);play(r,1);play(r,0);
 assert.equal(b.glass,'御');assert(!b.renown);assert(S.act(r,'end'));
 play(r,4);assert.equal(b.glass,'术');assert.equal(b.oldGlass,'御');
 const p=b.p.armor;play(r,1);assert(b.p.armor>=p+9);assert.equal(b.renown,1);
 const w=b.p.ward;assert(S.act(r,'surpass'));assert.equal(b.p.ward,w+1);
 assert(S.act(r,'end'));play(r,4);assert.equal(r.stat.thread,2);
 const t=glass();play(t,0);assert(S.act(t,'end'));assert(S.act(t,'end'));play(t,0);assert(!t.b.renown)
}
{
 const r=id(22),b=r.b;
 play(r,38);assert(!b.wake);play(r,1);play(r,1);assert.equal(b.wake,1);
 assert(S.act(r,'end'));play(r,1);assert.equal(b.wake,2);
 play(r,22);assert.equal(b.wake,0);assert.equal(b.renown,1);
 assert(S.act(r,'surpass'));assert.equal(b.wake,2);
 const t=id(22);play(t,10);assert.equal(t.b.renown,1);assert.equal(t.b.wake,0);
 play(t,1);assert(!t.b.wake)
}
{
 const r=id(23),b=r.b;
 play(r,0);assert(!b.folded);play(r,1);assert.equal(b.folded,true);assert.equal(b.enemies[0].cut,2);
 play(r,0);assert.equal(b.renown,1);assert(S.act(r,'end'));
 play(r,0);assert.equal(b.folded,false);assert.equal(b.renown,2);
 assert(S.act(r,'surpass'));assert.equal(b.folded,true);play(r,0);
 assert.equal(b.folded,false);assert.equal(r.stat.thread,3)
}
console.log('PASS all optional finishers, predictions and locks, charge conditions, redirects, dead targets, ammo carry');
for(const [hero,list] of [[12,[1,0]],[13,[0,0]],[14,[0,4,1]],[15,[4,1]],[15,[4,0]],[16,[1,0]],[17,[4,1]],[18,[1,22]]]){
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
for(let hero=0;hero<S.heroes.length;hero++){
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
console.log('PASS 3000 seeded starters, fleets, drafts, replay and 12000 offers');
