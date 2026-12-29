'use strict';
// Run from the project root with node tools/check-tide.cjs.
// Full runs use ordinary controls. Fault injection and adversarial saves
// always use independent copies, never the snapshot that is being played.
const assert=require('node:assert/strict'),C=require('../crane-core.js'),R=C.Road;
const S=require('../crane-vault.js'),{combine}=require('../union119.js'),{pilot}=require('./road-pilot.cjs');
const copy=x=>JSON.parse(JSON.stringify(x));
const profile=data=>({ts:1,pid96:'1234000012340000',profile:{unlockedIds:[0,2,4],level:1,exp:0,modes119:{edge:copy(data)}},matches:[],plays:[]});
const merge=(l,r)=>S.normalize(combine(null,profile(l),profile(r)).profile.modes119.edge);
const fresh=(diff=1,weapon=0)=>C.create({mode:7,diff,weapon,seed:73});
const prefer=[10,8,2,5,9,0,1,20,23,18,21,22,4,12,7,16,19,3,6,17,11,15,14,13];
const seen=new Set(),guards=new Set(),fields=new Set(),powers=new Set(),camps={},enemies=new Set();
let restores=0;
function preserve(d,s){
 assert(C.validRun(copy(s)),[s.cleared,s.tick,s.phase,s.road.room.m].join('/'));
 S.hold(d,s);
 const t=S.saved(S.normalize(copy(d)),7);
 assert(t);assert.equal(t.tick,s.tick);assert.deepEqual(t.road.voyage,s.road.voyage);
 restores++;
 return t
}
function crossing(side,diff,weapon){
 let s=fresh(diff,weapon),d=S.blank(),turns=0,marks=0,last=0,prior,lastLordHP=0,checkpoints=0;
 d.mode=7;S.Forge.equip(d,s);
 while(++turns<500000){
  if(s.phase==='lost'&&R.tideRetry(s))continue;
  if(s.phase!=='fight'&&s.phase!=='pick')break;
  const q=s.road.room,L=q.leg,k=L.rank,t=s.roomTime;
  if(s.phase==='pick'){
   if(R.isTideFork(s)){
     assert(!R.chooseTide(s,-1)&&!R.chooseTide(s,2));
     const value=side===2?k%2:side;
     assert(R.chooseTide(s,value^1));assert(R.chooseTide(s,value));marks++;
     assert.equal(s.road.steps.slice(k*4+1,k*4+3),value?R.TIDES[k].raid:R.TIDES[k].rescue);
   }else assert(!R.chooseTide(s,1));
   if(R.isTideSeal(s)){
     assert(!R.chooseSeal(s,2));
     const value=side===2?k%2:side;
     assert(R.chooseSeal(s,value^1));assert(R.chooseSeal(s,value));
     assert.equal(R.sealAt(s,(s.cleared/12)-1),value);
     powers.add(s.cleared+'-'+value);
   }else assert(!R.chooseSeal(s,0));
   s=preserve(d,s);
   if(!side&&[1,8,12,24,36,47].includes(s.cleared))camps[s.cleared]=copy(d);
   const priority=i=>i<0?35:prefer.indexOf(i);
   const choice=s.p.hp<s.p.max*.5?-1:s.choices.slice().sort((a,b)=>priority(a)-priority(b))[0];
   assert(C.pick(s,choice));s=preserve(d,s);continue;
  }
  assert(t<10000,'stalled at '+[s.cleared,q.m,s.tick]);
  seen.add(q.m);
  if(s.cleared!==last){last=s.cleared;checkpoints++}
  for(const e of s.enemies){
   if(e.patrol!=null)enemies.add(e.patrol);
   if(e.type>=6){
    guards.add(R.orderName(s.road));
    if(!e.spawn&&prior!==k){
     prior=k;assert(L.lordHP>lastLordHP);lastLordHP=L.lordHP;
     assert.equal(L.turn,3);
    }
   }
  }
  if(q.current&&q.current.age===10||q.edict&&q.edict.age===15||q.armed===21||q.runner&&t===103||t%1201===149){
   s=preserve(d,s);fields.add(q.current?'current':q.edict?'edict':q.m);
  }
  C.step(s,pilot(C,s));
 }
 assert.equal(s.phase,'won',[s.cleared,s.cause,s.road.room.m]);assert.equal(s.cleared,48);
 assert.equal(marks,12);assert.equal(checkpoints,47);assert.equal(s.road.voyage.clears,4095);
 assert(s.stats.decrees>=12&&s.stats.sealsCut>0&&s.stats.crossings>0);
 const old=copy(d);
 S.finish(d,s);assert.equal(S.saved(d,7),null);
 const after=copy(d);S.finish(d,s);assert.deepEqual(copy(d),after);
 assert.equal(s.found.ids.length+s.found.auto,16);assert(d.smith.seen.some(Boolean));
 if(side<2)assert.equal(d.tidal[side?'raid':'rescue'],4095);
 for(const merged of [merge(old,d),merge(d,old)])assert.equal(S.saved(merged,7),null);
 console.log('PASS 48 battles', {weapon,side,diff,cues:s.stats.decrees,cut:s.stats.sealsCut,patrols:s.stats.patrols});
 return d;
}
function checks(){
 const profiles=[crossing(0,1,0),crossing(1,2,4),crossing(2,3,9)];
 assert.equal(guards.size,12);assert.equal(enemies.size,4);assert.equal(powers.size,6);
 for(const m of 'hyzjnu')assert(seen.has(m));
 assert(fields.has('current')&&fields.has('edict'));
 for(const m of [merge(profiles[0],profiles[1]),merge(profiles[1],profiles[0])]){
  assert.equal(m.tidal.rescue,4095);assert.equal(m.tidal.raid,4095);
 }
 const d=S.blank();delete d.tidal;
 for(const mode of [0,4,5,6]){
  const prev=C.create({mode,seed:73,diff:1,weapon:2});delete prev.tideRules;
  assert(C.validRun(copy(prev)));S.hold(d,prev);
 }
 S.hold(d,R.start({id:0},d.journal));
 const data=S.normalize(copy(d));S.hold(data,fresh());
 const again=S.normalize(copy(data));
 for(const mode of [0,4,5,6,7])assert.equal(S.saved(again,mode).mode,mode);
 assert.equal(again.journal.run.road.id,0);
 for(const change of [
  s=>delete s.road.voyage,s=>s.road.voyage.signs=1,s=>s.road.voyage.flames=3,
  s=>s.road.room.sigil={kind:0,left:2},s=>s.road.voyage.routes[10]=1,s=>s.road.steps='b'.repeat(48),
  s=>s.road.room.leg.rank=10,s=>s.road.voyage.routes=[],s=>s.road.voyage.routes=null,
  s=>s.road.room.current={pts:[{}]},s=>s.road.room.edict={node:null},s=>delete s.tideRules
 ]){
   const invalid=copy(again);change(S.saved(invalid,7));const out=S.normalize(invalid);
   assert.equal(S.saved(out,7),null);assert(S.saved(out,4)&&S.saved(out,6));
 }
 for(const n of [1,8,12,24,36,47]){
   const save=copy(camps[n]),run=S.saved(save,7);assert(C.retire(run));assert(!R.tideRetry(run));
   S.finish(save,run);assert(save.recent[0].retired);assert.equal(save.recent[0].stage,n);
   assert.equal(S.saved(save,7),null);assert.equal(run.found.ids.length+run.found.auto,1+Math.floor(n/4));
   if(n>=24)assert(save.smith.seen.some(Boolean));
 }
 const battle=fresh(2);assert(!C.retire(battle));let deaths=0;
 for(let n=0;n<8000;n++){
   if(battle.phase==='lost'){
     deaths++;
     if(!R.tideRetry(battle))break;
     assert(C.validRun(copy(battle)));assert.equal(battle.p.hp,battle.p.max);assert.equal(battle.road.voyage.spent,1);
   }
   C.step(battle,{});
 }
 assert.equal(deaths,2);assert.equal(battle.phase,'lost');assert(!R.tideRetry(battle));
 const fail=S.blank();S.finish(fail,battle);assert.equal(fail.recent[0].win,false);assert(!battle.found);
 console.log('PASS checkpoint round trips',restores,'old saves, invalid data, two-way merge, retirement, retry, settlement and no-input losses');
}
checks();
