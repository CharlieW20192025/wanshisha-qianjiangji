'use strict';
const assert=require('node:assert/strict'),C=require('../crane-core.js'),S=require('../crane-vault.js'),M=require('../crane-smith.js'),{pilot,play}=require('./road-pilot.cjs');
const copy=x=>JSON.parse(JSON.stringify(x));
const check=(name,fn)=>{fn();console.log('PASS',name)};
function prepare(q=1,layer=0,w=0){
 let d=S.blank(),f=d.smith;
 f.seed=4721;d.weapon=w;
 if(q===1)d.smith=M.adjust(f,'gift',0,w<2?0:1).f;
 else if(q){
  for(let i=0;i<12;i++){
   let o=M.spawn(f,{q:4,slot:i,lv:q===2?40:100,mark:[0,3,6,9,11,12,18,22,25,32,44,46][i],power:q===2?2:5,bright:q===2?80:250,family:Math.floor(i/4)});
   o.rank=q===2?4:12;o.aff[0][2]=q===2?1:3;
   o.stones=[i+(q===2?0:48),(i+2)%12+(q===2?0:48)];
   f.wear[i]=o.id;
  }
  f.glyph.fill(1);f.runes=[0,5,11,9];
 }
 d.smith.layer=layer;
 return d;
}
function trial(d,w=0,diff=1,mode=2,seed=7263){
 let s=C.create({weapon:w,mode,diff,seed});S.Forge.equip(d,s);return s
}
check('96 bases, 12 slots, 7 grades, 60 affixes, 36 artifacts, 48 inscriptions',()=>{
 assert.equal(M.A.length,60);assert.equal(M.aspects.length,48);assert.equal(M.treasure.length,36);
 assert.equal(new Set(M.schools.flatMap(s=>s.base.map(n=>s.name+n))).size,96);
 const rand=M.random(751),found=new Set();
 for(let i=0;i<3200;i++){
  const o=M.generate(rand,i+1,{q:i%5,lv:1+rand(100),bright:90});
  assert.deepEqual(M.item(copy(o)),o);for(const a of o.aff)found.add(a[0]);
  assert(M.vals(o).every(v=>Number.isFinite(v.n)&&v.n>0))
 }
 for(let i=0;i<36;i++){
  const o=M.generate(rand,1,{relic:i});assert.deepEqual(M.item(copy(o)),o);
  assert(M.desc(o).length>5);assert.equal(o.q,i%6===5?6:5)
 }
 assert.equal(found.size,60);
});
check('legacy scaling, 100 levels monotone, fixed challenges and no bypass',()=>{
 for(const q of [0,1,2,3]){
  const d=prepare(q),f=d.smith,b=M.build(f);let before=0;
  for(let k=0;k<=100;k++){
   f.layer=k;
   const s=trial(d);assert(C.validRun(copy(s)));const h=s.smith.env;
   assert.equal(h.t,Math.max(k,h.floor));assert(h.hp>=before);before=h.hp;
   assert.equal(h.mods.length,h.t===0?0:h.t<21?1:h.t<51?2:h.t<81?3:4);
   for(let i=0;i<18;i++)C.step(s);assert(s.enemies.every(e=>e.tempered))
  }
  for(const s of [C.create({practice:true}),C.create({mode:1}),C.spar121(),C.Road.start({kind:1}),C.Road.spar({foe:9})]){
   S.Forge.equip(d,s);assert(!s.smith)
  }
  const cheat=C.create();S.Forge.equip(d,cheat,1);assert(!cheat.smith);
  d.growth.enabled=false;assert(!trial(d).smith)
 }
});
check('armory transactions, locks, presets, codex, gem conservation and replay',()=>{
 for(let i=0;i<3;i++){
  let f=prepare(1,0,i===1?3:0).smith;f.mats=[5000,5000,5000];f.stones.fill(6);
  const go=(a,id,k,j)=>{const out=M.adjust(f,a,id,k,j);f=out.f;assert.deepEqual(M.norm(copy(f)),f,a);return out.id};
  assert.throws(()=>go('gift',0,i));
  const id=go('cast',0,i,2);
  go('wear',id);go('save',id,0);go('off',id);assert.throws(()=>go('destroy',id));
  go('load',id,0);assert(f.wear.includes(id));go('forget',id,0);
  go('lock',id);assert.throws(()=>go('hammer',id,0));go('lock',id);
  for(let j=0;j<12;j++)go('hammer',id,0);
  assert.throws(()=>go('hammer',id,0));go('unbind',id,2);assert.equal(M.find(f,id).aff[2][2],3);
  go('reroll',id,0,1);assert.throws(()=>go('reroll',id,1,1));go('temper',id,0,1);
  if(M.find(f,id).q<4)go('raise',id);go('temper',id,1,0);
  go('setGem',id,0,1);go('setGem',id,0,2);go('takeGem',id,0);go('combine',id,1);go('setGem',id,1,13);
  const x=M.find(f,id);f.book[47]=5;if(x.mark!==47||x.power<5)go('etch',id,47);
  go('off',id);const prev=copy(f);go('destroy',id);assert.equal(f.book[47],5);
  assert.equal(f.stones[13],7);assert(!M.find(f,id));assert.throws(()=>go('destroy',id));
  assert.deepEqual(M.merge(prev,f),f);assert.deepEqual(M.merge(f,prev),f);
  f.floor=65;const gem=go('relic',0,35);assert.equal(M.find(f,gem).q,6);assert.throws(()=>go('etch',gem,0));
  go('rune',0,0,0);go('rune',0,1,6);assert.equal(M.build(f).pairs.length,1);
  const shallow=copy(f);shallow.mats=[0,0,0];const keep=copy(shallow);
  assert.throws(()=>M.adjust(shallow,'cast',0,5,1));assert.deepEqual(shallow,keep)
 }
});
check('actual trigger links, distinct gear effects and surge patterns',()=>{
 for(let i=0;i<48+36;i++){
  const d=prepare(0,100);const f=d.smith,o=M.spawn(f,i<48?{q:3,lv:28,mark:i}:{relic:i-48,lv:76});
  f.wear[o.slot]=o.id;
  const s=trial(d);for(let n=0;n<46;n++)C.step(s);
  assert(s.enemies.length);const evt=i<48?M.aspects[i].event:M.treasure[i-48].event;
  const before=s.smith.procs;C.Smith.proc(s,evt,s.enemies[0]);assert.equal(s.smith.procs,before+1);
  C.Smith.proc(s,evt,s.enemies[0]);assert.equal(s.smith.procs,before+1);
  assert(C.validRun(copy(s)),'valid '+i);
  for(let n=0;n<45;n++)C.step(s);
  assert(Number.isFinite(s.p.hp)&&s.enemies.every(e=>Number.isFinite(e.hp)));
 }
 for(let k=0;k<10;k++){
  const d=prepare(0,k*10+1),s=trial(d);for(let i=0;i<45;i++)C.step(s);
  const e=s.enemies[0];const start=s.zones.length;
  C.Smith.surge(s,e,k);const hits=s.zones.slice(start);
  assert(hits.length&&hits.every(z=>z.surge&&z.owner===e.id&&z.name===M.curses[k][0]&&z.life>=40));
  C.Smith.interrupt(s,e);assert(hits.every(z=>z.cancelled));
 }
});
check('reward curve, first clears and exactly-once settlement, capacity, export',()=>{
 const d=prepare(1),f=d.smith;
 for(let n=1;n<=100;n++){
  f.layer=n;let s=trial(d,0,2);
  s.cleared=3;s.phase='won';s.stage=8;
  S.finish(d,s);const keep=copy(d);S.finish(d,s);assert.deepEqual(copy(d),keep);assert(s.found);
  assert(f.bag.length<=432);
  if(!(n%10))assert.equal(f.bands[n/10-1],1);
 }
 assert.equal(f.floor,100);assert.equal(total(f.bands),10);assert.deepEqual(M.norm(copy(f)),f);
 assert.equal(f.glyph.filter(Boolean).length,24);assert(f.retired>0);assert(JSON.stringify(d).length<320000);
 for(const v of [null,[],{},true,{v:1,bag:[null,{}, {id:1},f.bag[0],f.bag[0]],runes:[-1,99],wear:[1e99]}])assert.doesNotThrow(()=>M.norm(v))
 function total(a){return a.reduce((n,x)=>n+x,0)}
});
check('targeting cannot downgrade a mythic and locking only protects the selected item',()=>{
 for(let quest=30;quest<=35;quest++){
  for(let seed=0;seed<16;seed++){
   const d=prepare(1,100);d.smith.quest=quest;
   const s=trial(d,0,2,2,seed+11);s.phase='won';s.stage=8;s.cleared=3;
   S.finish(d,s);assert.equal(M.find(d.smith,s.found.ids[0]).q,6);
  }
 }
 const f=prepare(1).smith,id=f.wear[0],lock=M.adjust(f,'lock',id).f;
 assert.throws(()=>M.adjust(lock,'hammer',id,0));
 assert.doesNotThrow(()=>M.adjust(lock,'cast',id,2,3));
 assert.doesNotThrow(()=>M.adjust(lock,'draw',id,2));
});
check('new runs retain snapshot and deterministic continuation',()=>{
 for(let w=0;w<12;w++){
  const d=prepare(2,42,w);let s=C.Road.start({weapon:w},d.journal);S.Forge.equip(d,s);
  for(let n=0;n<320;n++){if(s.phase!=='fight')break;C.step(s,pilot(C,s))}
  assert(C.validRun(s));d.journal.run=s;const t=S.normalize(copy(d)).journal.run;
  assert.deepEqual(copy(t),copy(s));d.smith.wear.fill(0);
  for(let n=0;n<220;n++){
   if(s.phase==='pick'){const k=s.choices[0];C.pick(s,k);C.pick(t,k)}
   if(s.phase!=='fight')break;
   const a=pilot(C,s);C.step(s,a);C.step(t,copy(a))
  }
  assert.deepEqual(copy(s),copy(t));
 }
});
if(process.argv.includes('--stress')){
 const results=[];
 for(const q of [0,1,2,3]){
  for(const t of [0,20,50,80,100]){
   const rec={q,t,wins:0,hits:0,dmg:0,procs:0,dur:0,surge:0};
   for(let w=0;w<5;w++)for(let seed=1;seed<=3;seed++){
    const d=prepare(q,t,w),s=trial(d,w,1,2,seed);
    rec.env=s.smith.env.t;
    for(let n=0;n<28000;n++){
     if(s.phase==='pick'){C.pick(s,s.choices[0]);continue}
     if(s.phase!=='fight')break;
     C.step(s,pilot(C,s));
     if(s.tick%271===0&&s.phase==='fight')assert(C.validRun(copy(s)));
    }
    assert(['won','lost'].includes(s.phase),'stuck '+[w,q,t,seed,s.phase,s.stage]);
    rec.wins+=Number(s.phase==='won');rec.procs+=s.smith.procs;rec.hits+=s.roomHits;
    rec.dmg+=s.stats.damage;rec.dur+=Math.round(s.elapsed/60);rec.surge+=s.smith.assaults;
   }
   results.push(rec)
  }
 }
 console.table(results);
}
module.exports={prepare,trial};
