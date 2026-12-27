'use strict';
const assert=require('node:assert/strict'),C=require('../crane-core.js');
function duel(w,d=100,type=0){
 const s=C.spar121({weapon:w,type,diff:1});
 for(let i=0;i<70;i++)C.step(s,{});
 const e=s.enemies[0],p=s.p;
 Object.assign(p,{x:365,y:315,qi:0,dir:0,immune:0});
 Object.assign(e,{x:365+d,y:315,hp:100000,max:100000,cd:900,stun:700,move:null,spawn:0,poise:5000,posture:5000});
 const tick=(c={},n=1)=>{for(let i=0;i<n;i++){while(s.freeze)C.step(s,{});C.step(s,c)}};
 const strike=(n=0,charge=0)=>{
  p.lock=0;p.chain=(n+2)%3;p.link=40;
  const i=s.moves.length;tick({attack:true,aim:0,held:charge>1});
  if(charge>1)tick({held:true,aim:0},charge-2);
  for(let j=0;j<20&&s.moves.length===i;j++)tick({aim:0});
  assert(s.moves.length>i,'strike '+w);return s.moves.at(-1)
 };
 const shot=x=>{let b={x:p.x+x,y:p.y,a:Math.PI,speed:1,r:6,life:80,damage:15,poise:12,projectile:true,friendly:false,owner:e.id,source:'foe',struck:[]};s.shots.push(b);return b};
 return {s,p,e,tick,strike,shot}
}
{
 const {p,e,strike,tick}=duel(5,106);
 strike();assert.equal(e.swallow,1);tick({},13);strike(1);assert.equal(e.swallow,2);
 const hp=e.hp;tick({},14);strike(2);assert.equal(e.swallow,0);assert(p.x>e.x&&hp-e.hp>=70,'back finisher');
}
{
 const a=duel(6,90),b=duel(6,90);
 a.strike();b.strike(0,36);a.tick({},15);b.tick({},15);
 assert(b.e.hp<a.e.hp&&b.e.poise<a.e.poise&&b.s.stats.hits>=2);
 const c=duel(6);c.tick({attack:true,held:true});c.tick({held:true},13);c.tick({guard:true});assert(!c.p.shotHeld&&!c.p.charge&&c.p.guard>0);
}
{
 const a=duel(7,224),b=duel(7,224,6);
 a.strike();b.strike();assert(a.e.x<500&&a.p.x<373);assert(b.p.x>461&&b.e.x>570);
}
{
 const a=duel(8,280),b=duel(8,280);
 const arrow=b.shot(92);a.strike();b.strike(2);assert.equal(a.s.shots.length,3);assert.equal(b.s.shots.length,6);assert(arrow.friendly&&arrow.source==='return');
}
{
 const a=duel(9,175),b=duel(9,175);
 a.strike();a.tick({},58);assert.equal(a.s.stats.hits,2);assert.equal(a.s.shots.length,0);
 b.strike();b.tick({y:1},27);const ring=b.s.shots[0];assert(ring.back&&Math.sin(ring.a)>.18);
 b.tick({},44);assert.equal(b.s.shots.length,0);assert(a.p.qi>0&&b.p.qi>0);
}
{
 for(const n of [18,19,22,28,29,40]){
  const {e,s,strike,tick}=duel(10,156);const move=strike(0,n);tick({},18);
  const inBand=n>=19&&n<=28;assert.equal(move[6],n);assert.equal(move[5]===2,inBand);
  assert.equal(e.slow>0,inBand);assert.equal(s.stats.hits,inBand?2:1);
 }
}
{
 const a=duel(11,124);
 for(let i=0;i<4;i++){a.shot(8);a.tick({guard:true});a.tick({},21);assert.equal(a.p.bastion,Math.min(i+1,3))}
 const hits=a.s.stats.hits;a.strike(2);assert.equal(a.p.bastion,0);a.tick({},28);assert(a.s.stats.hits>hits+1);
}
console.log('PASS marks and crossing, hammer charge and cancel, two hook directions, fan deflection, guided return, timing boundaries, shield accumulation and discharge');
