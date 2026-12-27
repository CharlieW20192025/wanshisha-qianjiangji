'use strict';
// Public regression for the six-gate routes. No HP changes or debug combat flags.
const assert=require('node:assert/strict'),C=require('../crane-core.js'),S=require('../crane-vault.js');
const {pilot}=require('./road-pilot.cjs'),{combine}=require('../union119.js');
const copy=v=>JSON.parse(JSON.stringify(v)),R=C.Road;
const profile=data=>({ts:1,pid96:'1234000012340000',profile:{unlockedIds:[0,2,4],level:1,exp:0,modes119:{edge:copy(data)}},matches:[],plays:[]});
const merge=(a,b)=>S.normalize(combine(null,profile(a),profile(b)).profile.modes119.edge);
const setup=mode=>C.create({mode,diff:1,weapon:0,seed:73});
function legacy(){
 for(let mode=0;mode<=3;mode++){
  const old=S.blank();delete old.journeys;delete old.endless;
  old.mode=mode;old.run=setup(mode);
  let d=S.normalize(copy(old));assert.equal(S.saved(d).seed,73);
  assert.equal(C.maxStages(d.run),[9,9,3,Infinity][mode]);
  const story=R.start({id:0},d.journal);S.hold(d,story);
  for(const n of [4,5,6])S.hold(d,setup(n));
  d=S.normalize(copy(d));assert.equal(d.run.mode,mode);assert.equal(d.journal.run.road.id,0);
  for(let i=4;i<=6;i++)assert.equal(S.saved(d,i).mode,i);
  const left=copy(d),right=copy(d);
  delete left.journeys[4];delete right.journeys[5];
  for(const x of [merge(left,right),merge(right,left)]){
   for(let i=4;i<=6;i++)assert.equal(S.saved(x,i).mode,i);
   assert.equal(x.run.mode,mode);assert(x.journal.run);
  }
 }
 const malformed=setup(6);malformed.road.room.leg.damage=.001;
 assert(!C.validRun(malformed));assert(!C.validRun({...setup(5),mode:4}));
 const prior=setup(6);delete prior.road.room.leg.surge;delete prior.road.room.leg.tier;
 assert(C.validRun(prior));const edited=copy(prior);edited.road.room.leg.surge=true;assert(!C.validRun(edited));
 const old=S.blank();old.mode=0;delete old.journeys;
 assert.equal(S.normalize(old).mode,4);assert.equal(S.blank().mode,4);
 const s=setup(4);
 s.track=[[1,400,220,0,5,1]];s.roomTime=160;
 s.moves=[10,55,95,145].map(t=>[t,3,400,220,0,0,0]);
 assert.equal(C.cut(s).moves.length,3);assert.equal(s.moves.length,4);
 assert(!C.validClip({...C.cut(s),moves:s.moves}));
}
function pressure(){
 for(let i=1;i<500;i++){
  const p=R.leg(6,i-1),q=R.leg(6,i);
  assert(q.damage>p.damage&&q.hp>p.hp&&q.guard>p.guard);
  const n=i+1,jump=n%5===0,step=jump?6:1;
  assert.equal(q.surge,jump);assert.equal(q.tier,Math.floor(n/5));
  for(const [key,delta] of [['hp',.03],['damage',.02],['guard',.015]])
   assert(Math.abs(q[key]-p[key]-delta*step)<1e-10,'floor '+n+' '+key);
  assert.equal(q.boss,n%3===0);
  if(q.boss&&q.surge)assert(q.lordHP-R.leg(6,i-3).lordHP>=8*91);
  assert(q.pace>=p.pace&&q.speed>=p.speed);
  if(q.boss&&i>=5)assert(q.lordHP>R.leg(6,i-3).lordHP);
 }
 for(let n=0;n<6;n++)assert.deepEqual(R.leg(4,n*3+2),R.leg(5,n));
}
function play(mode,end,weapon=0,seed=73,fixture){
 const store=new Map(),storage={setItem:(k,v)=>store.set(k,v),getItem:k=>store.get(k)??null};
 let vault=S.open(storage,'test'),d=vault.d,s=C.create({mode,diff:1,weapon,seed});
 const start=copy(d.journal);
 d.mode=mode;
 const old=setup(0);S.hold(d,old);
 S.Forge.equip(d,s);let tick=0,offered=0,echoes=0,largest=0;
 const bosses=[],forms=[],draft=[],savedPhases=new Set();
 function checkpoint(){
  S.hold(d,s);assert.equal(vault.write(),'');
  largest=Math.max(largest,store.get(vault.k).length);
  const before=[s.tick,s.cleared,s.road.area,s.phase,s.draft,s.p.hp,s.rng];
  vault=S.open(storage,'test');assert(!vault.warning);d=vault.d;s=S.saved(d);
  assert(s,'rejected checkpoint '+before);
  assert.deepEqual([s.tick,s.cleared,s.road.area,s.phase,s.draft,s.p.hp,s.rng],before);
  assert.equal(S.open(storage,'other').d.journeys?.[mode],undefined);
  savedPhases.add(s.phase);
 }
 while(tick++<170000){
  if(s.phase==='pick'){
   checkpoint();
   if(mode===6&&s.cleared===end)break;
   assert(s.cleared<end);
   if(fixture)fixture(d,s);
   offered++;draft.push(s.draft);
   const pref=[10,8,2,5,9,0,1,20,23,18,21,22,4,12,7,16,19,3,6,17,11,15,14,13];
   const order=x=>x<0?35:pref.indexOf(x);
   const choice=s.p.hp<s.p.max*.42?-1:s.choices.slice().sort((a,b)=>order(a)-order(b))[0];
   assert(C.pick(s,choice));continue;
  }
  if(s.phase!=='fight')break;
  if(s.tick%257===0)checkpoint();
  const q=s.road.room,L=q.leg;
  assert.equal(L.boss,mode===5||s.cleared%3===2);
  if(mode===6){
   const n=s.cleared+1;assert.equal(L.surge,n%5===0);
   assert.equal(L.tier,Math.floor(n/5));
   if(s.roomTime===0)assert.deepEqual(L,R.leg(6,s.cleared));
  }else assert.strictEqual(L.tier,undefined);
  assert.equal(s.road.area,(mode===5?s.cleared:Math.floor(s.cleared/3))%6);
  const boss=s.enemies.find(e=>e.type>=6);
  if(boss){
   if(bosses.length===L.rank){
    assert.equal(boss.roadSkin,L.area+6);
    if(bosses.length)assert(boss.max>bosses.at(-1).max);
    bosses.push({area:L.area,max:boss.max});forms.push(new Set());
   }
   forms[L.rank].add(boss.fury);
  }
  if(s.zones.some(z=>z.inherited&&!z.cancelled))echoes++;
  if(fixture&&s.phase==='fight')fixture(d,s);
  C.step(s,pilot(C,s));
 }
 assert.deepEqual([...savedPhases].sort(),['fight','pick']);
 assert.equal(s.cleared,end);assert.equal(bosses.length,mode===5?6:end/3);
 assert.deepEqual(bosses.slice(0,6).map(x=>x.area),[0,1,2,3,4,5]);
 for(const stages of forms)assert.deepEqual([...stages],[0,1,2]);
 const snapshot=copy(d);
 if(mode===6){
  assert.equal(C.maxStages(s),Infinity);assert.equal(s.phase,'pick');assert(!!echoes&&s.stats.dispelled>0);
  assert.equal(d.endless,end);assert.equal(R.leg(mode,18).area,0);assert(bosses[6].max>bosses[5].max);
  assert(C.retire(s));assert(!C.retire(s));
 }else{
  assert.equal(s.phase,'won');assert.equal(C.maxStages(s),end);
  assert.equal(offered,mode===5?10:17);
  assert(draft.every((n,i)=>n===(mode===5&&i%2===0?2:1)));
 }
 S.finish(d,s);assert(s.found);assert.equal(S.saved(d),null);
 assert.equal(d.run.seed,73);assert.deepEqual(copy(d.journal),start);
 assert.equal(d.recent[0].stage,end);assert.equal(d.recent[0].win,mode!==6);
 const done=copy(d);S.finish(d,s);assert.deepEqual(copy(d),done);
 for(const x of [merge(snapshot,done),merge(done,snapshot)]){
  assert.equal(S.saved(x,mode),null);assert.equal(x.best[mode+'-'+weapon+'-1'].stage,end);
  assert.equal(x.endless,mode===6?end:0);
 }
 console.log(C.MODES[mode].name,end,'rooms,',bosses.map(b=>b.max).join(' > '),'checkpoint chars',largest);
}
if(require.main===module){
 legacy();pressure();
 play(4,18);play(5,6);play(6,39);play(4,18,8,82);
 const d=S.blank(),s=setup(6);S.hold(d,s);
 for(let i=0;i<9000&&s.phase==='fight';i++)C.step(s,{});
 assert.equal(s.phase,'lost');S.finish(d,s);assert(!S.saved(d,6));assert(!d.endless);
 console.log('Passed six-gate journeys, endless, retirement, defeat, save isolation and legacy modes');
}
module.exports={play};
