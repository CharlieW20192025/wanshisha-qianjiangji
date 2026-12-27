'use strict';
const assert=require('node:assert/strict');
const C=require('../crane-core.js'),V=require('../crane-vault.js'),M=V.Smith;
const {pilot,play}=require('./road-pilot.cjs'),R=C.Road;
const clone=s=>JSON.parse(JSON.stringify(s));
const eq=(a,b)=>assert.deepEqual(clone(a),clone(b));
function checkArms(){
 assert.equal(C.WEAPONS.length,12);
 const d=V.blank(),report=[];
 for(let w=0;w<12;w++){
  const s=C.spar121({weapon:w,type:0,diff:1});
  for(let i=0;i<47;i++)C.step(s,{});
  const p=s.p,e=s.enemies[0];e.x=566;e.y=326;e.cd=10000;e.hp=e.max=100000;e.stun=1400;e.posture=e.poise=50000;
  p.x=469;p.y=326;p.ink=100;
  let start=0,hit=0;
  for(let i=0;i<229;i++){
   if(s.phase!=='fight')break;
   const near=C.distance(p,e);
   const aim=C.angle(p,e);
   const c={x:near>89?Math.cos(aim):0,y:near>89?Math.sin(aim):0,aim,simple:true,attack:!p.lock&&!p.shotHeld,held:w===4?p.charge<30:w===10?p.charge<22:true};
   C.step(s,c);
   if(!hit&&s.stats.hits)hit=i;
   if(s.roomTime>193&&s.moves.length&&!start)start=i;
  }
  const clip=C.cut(s);assert(clip&&C.validClip(clip),'cut '+w+' '+JSON.stringify(s.moves).slice(0,200));
  eq(clip,V.decode(V.encode(clip)));V.add(d,clip);
  assert(s.stats.hits>=2,'hit '+w);
  let duel=C.create({weapon:w,seed:728,deck:[clip],rival:clip,mode:3,diff:0});
  const data=V.blank();data.weapon=w;data.smith=M.adjust(data.smith,'gift',0,0).f;
  V.Forge.equip(data,duel);
  for(let i=0;i<60;i++)C.step(duel,pilot(C,duel));
  duel.p.ink=duel.p.qi=100;
  for(let i=0;i<255;i++){
   if(duel.phase==='pick'){C.pick(duel,duel.choices[0]);continue}
   if(duel.phase!=='fight')break;
   const c=pilot(C,duel);if(i<5)c.echo=true;
   if(i>16&&i<30)c.art=true;
   C.step(duel,c);
   if(duel.phase==='fight'&&duel.tick%15===0){
    assert(C.validRun(clone(duel)),'saved state '+w);
    assert(duel.enemies.every(e=>Number.isFinite(e.x)&&Number.isFinite(e.y)&&Number.isFinite(e.hp)));
    assert(duel.shots.every(e=>Number.isFinite(e.x)&&Number.isFinite(e.y)&&Number.isFinite(e.damage)));
   }
  }
  const sp=R.spar({weapon:w,foe:11,far:true});assert.equal(sp.weapon,w);
  const q=C.create({weapon:w,diff:2,mode:2});q.phase='won';q.cleared=3;V.finish(data,q);
  const loaded=V.normalize(clone(data));assert.equal(loaded.wins[w],1);assert(loaded.best['2-'+w+'-2']);
  report.push([w,C.WEAPONS[w].name,hit,s.stats.hits,C.describe(clip).name,duel.stats.echoes,duel.stats.arts]);
 }
 assert.equal(V.normalize(clone(d)).library.length,12);console.table(report);
}
checkArms();
if(process.argv.includes('--battle')){
 const report=[];
 for(let w=0;w<12;w++){
  const d=V.blank();d.smith.seed=77;d.smith=M.adjust(d.smith,'gift',0,[0,1,1,1,1,0,1,0,1,1,1,0][w]).f;
  d.journal.stars.fill(7);
  const timings=[];
  for(let id of [0,5,12,17,24,35]){
   const a=play(C,R,V,{id,weapon:w,diff:1},d,{growth:true});
   assert(!a.stop&&['lost','won'].includes(a.phase),'mission hang '+JSON.stringify(a));
   timings.push((a.phase==='won'?'W':'L')+a.t+'s/'+a.hits)
  }
  report.push([w,C.WEAPONS[w].name,...timings])
 }
 console.table(report);
}
console.log('PASS arsenal input and attack curves, 12 clip codecs, all modes, records, deck and hostile mirror');
