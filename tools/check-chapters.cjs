'use strict';
const C=require('../crane-core.js'),R=C.Road;
const j=R.journal();j.stars.fill(7);
function scene(a,weapon=0,seed=71,room='k'){
 const s=R.start({id:a*6+5,diff:1,weapon,seed},j);
 s.road.bonus=0;
 s.cleared=s.road.steps.length-1;
 if(room!=='k')s.road.steps=s.road.steps.slice(0,-1)+room;
 R.setup(s);return s;
}
function fight(a,weapon,seed,tactic,period=8){
 const s=scene(a,weapon,seed);
 let hp,poise,casts=0,firstHits=null,at=0;
 for(let n=0;n<5400&&s.phase==='fight';n++){
  const e=s.enemies[0],p=s.p;
  if(!e||e.spawn||s.freeze){C.step(s,{});continue}
  if(!hp){hp=e.max;poise=e.posture}
  const v=C.angle(p,e),dist=C.distance(p,e);
  const chase=dist>85?1:0;
  const c={aim:v,simple:true,held:true,x:chase*Math.cos(v),y:chase*Math.sin(v)};
  if(tactic&&s.tick%period===seed%period){
   const cue=C.parryCue(s,e);
   if(cue?.ready&&cue.available&&!cue.held)c.guard=true;
   if(tactic>=2&&s.zones.some(q=>!q.good&&!q.cancelled&&q.life<14&&C.inside(q,p)))c.guard=true;
   if(tactic>=2&&p.qi>=100&&dist<144&&!p.lock)c.art=true;
  }
  C.step(s,c);if(firstHits==null&&s.road.room.m!=='k'){firstHits=s.roomHits;at=s.elapsed}casts=Math.max(casts,e.attackIndex||0);
 }
 return {hp,poise,phase:s.phase,firstHits,at,last:s.road.room.m,damage:s.stats.damage}
}
const assert=require('node:assert/strict');
let last=0;
for(let a=0;a<6;a++){
 const base=scene(a,0,71,'b');
 const log=Array.from({length:24},(_,i)=>fight(a,0,60+i,1,8));
 const faster=log.filter(x=>x.firstHits!=null);
 const tally={};
 for(const x of log){const k=x.phase+' / '+R.OBJECTIVES[x.last][0];tally[k]=(tally[k]||0)+1}
 assert(log[0].hp>last);last=log[0].hp;
 console.log(R.REGIONS[a].name,R.LORDS[a][0],log[0].hp,log[0].poise,'standard wave total',base.waves.flat().length,
  'first break',faster.length,'won',log.filter(v=>v.phase==='won').length,tally,R.seals[a].map(k=>R.OBJECTIVES[k][0]))
}
