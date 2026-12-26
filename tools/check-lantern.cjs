'use strict';
const assert=require('node:assert/strict'),R=require('../lantern-rules.js');
const summary=s=>[s.type,s.life,s.miss,s.win,s.score,s.perfect,s.combo,s.best,s.duos,s.swaps,s.leg,s.hits,s.track,s.seals,s.stars,s.trophy,s.step];
function replay(s){
 const p=(s.type==='relay'?R.initRelay:R.initRace)(s.opts);
 for(const [frame,cmd] of s.actions){
  R.tick(p,frame-p.step);assert(R.action(p,cmd),cmd+' @ '+frame);
 }
 R.tick(p,s.step-p.step);if(!p.done)R.cash(p);
 assert.deepEqual(summary(p),summary(s));
}
function demo(s,high,boost=true,lag=0){
 const o=s.obstacles.find(e=>!e.done);if(!o)return;
 const gap=o.time-s.t;
 if(o.kind==='f'){
  if(gap<=.39+lag&&!o.clicked){o.clicked=true;R.action(s,high?'up':'down')}
 }else if(o.kind==='x'||o.kind==='m'&&(!boost||s.swapReady>o.time-.24)){
  if(gap<=.62+lag&&!o.p1){o.p1=1;R.action(s,'up')}
  if(gap<=.255+lag&&!o.p2){o.p2=1;R.action(s,'up')}
 }else{
  if(gap<=(o.kind==='u'?.405:o.kind==='m'?.245:.29)+lag&&!o.clicked){
   o.clicked=true;R.action(s,o.kind==='m'?'swap':o.kind==='u'?'up':'down')
  }
 }
 if(boost&&s.power===4&&!R.isPowered(s))R.action(s,'power')
}
function race(opts,high=false,boost=true,lag=0){
 const s=R.initRace(opts);
 while(!s.done&&s.t<91){
  demo(s,high,boost,lag);R.tick(s,3);
  if(s.opts.goal===5&&s.t>90.25)R.cash(s)
 }
 return s
}
function relay(track,pair,lag=0){
 let s=R.initRelay({track,seed:327});
 while(!s.done&&s.t<44){
  const o=s.notes[0],windows=R.relayWindows(o);
  for(const [i,[k,t]] of windows.entries()){
   if(o.time-s.t<=t+lag&&o.inputs[i]===undefined)R.action(s,pair&&o.kind==='b'?'pair':k)
  }
  R.tick(s,2);if(s.hits===20)R.cash(s)
 }
 return s
}
let wins=0,loose=0;const unique=new Set();
for(let track=0;track<4;track++)for(let hero=0;hero<2;hero++)for(let heat=0;heat<3;heat++)for(let goal=0;goal<6;goal++){
 const opts={track,hero,heat,goal,charm:(track+hero+heat+goal)%4};
 unique.add(R.stamp(opts));
 for(const high of [true,false]){
  const s=race(opts,high);
  assert(s.done&&s.win&&s.life===4&&s.miss===0,JSON.stringify([opts,high,summary(s)]));
  assert(s.best>=6&&s.duos>=3&&s.seals>=16&&s.trophy>0,JSON.stringify(summary(s)));wins++;
  replay(s);
 }
}
assert.equal(unique.size,144);
for(let track=0;track<4;track++){
 for(const lag of [-.125,.125])for(const high of [true,false])for(let heat=0;heat<3;heat++){
  const s=race({track,heat,seed:574803,charm:2},high,false,lag);
  assert(s.win&&s.miss===0,JSON.stringify([track,heat,high,lag,summary(s)]));loose++
 }
 for(const pair of [true,false]){
  const s=relay(track,pair);assert(s.win&&s.life===3);assert.equal(s.perfect,s.hits);replay(s)
 }
 for(const s of [R.initRelay({track}),R.initRace({track}),R.initRace({track,goal:5})]){
  assert.equal(R.cash(s),false);R.tick(s,20000);assert(s.done&&!s.win&&s.life===0);replay(s);
  const before=summary(s);R.tick(s,300);R.action(s,'jump');assert.deepEqual(summary(s),before)
 }
}
const s=R.initRace({goal:5,heat:2,charm:2,seed:4917});
while(s.t<650&&!s.done){demo(s,true);R.tick(s,5)}
assert.equal(s.life,4);assert(s.obstacles.length<40&&s.events.length<=72&&s.pickups.length<130);assert(R.cash(s));replay(s);
console.log({stamps:unique.size,cleanRoads:wins,withoutDashOrPower:loose,endless:s.t,bosses:s.trophy,relays:8,noInputLosses:12})
