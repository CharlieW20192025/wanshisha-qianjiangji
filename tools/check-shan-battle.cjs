/* Run with node tools/check-shan-battle.cjs */
'use strict';
const assert=require('node:assert/strict');
require('../shan-battle113.js');
const b=globalThis.ShanBattle113;
const roles=['猛将','军师','都督','守将'];
const terrain=['平原','草原','水乡','关隘','山地'];
const copy=x=>JSON.parse(JSON.stringify(x));
function fight(seed,troops,enemy,wall=1,bonus=0) {
  const spec={city:'江陵',from:'襄阳',attacker:'蜀汉',defender:'东吴',general:'诸葛亮',
    portrait:'',role:roles[seed%4],terrain:terrain[seed%5],troops,enemy,wall,bonus,seed};
  assert.deepEqual(b.start(spec),b.start(copy(spec)));
  return b.start(spec);
}
function audit(s) {
  const {win,left,enemy}=s.result;
  assert.equal(s.troops,left);
  assert.equal(s.enemy,enemy);
  assert.equal(s.round,s.log.length);
  assert(s.round>=1&&s.round<=5);
  assert(win?left>=1&&enemy===0:left>=0&&enemy>=1);
  assert.equal(s.wins,s.log.filter(l=>l.won).length);
  assert.equal(s.hand.length+s.log.filter(l=>l.card).length,3);
  assert.equal(left+s.log.reduce((t,l)=>t+l.loss,0),s.spec.troops);
  assert.equal(enemy+s.log.reduce((t,l)=>t+l.kills+l.surrender,0),s.spec.enemy);
  for(const r of s.log) for(const n of [r.loss,r.kills,r.surrender]) assert(Number.isInteger(n)&&n>=0);
  assert.equal(b.auto(s),s);
  assert.equal(b.play(s),s);
}
const orders=[[0,1,2],[0,2,1],[1,0,2],[1,2,0],[2,0,1],[2,1,0]];
function manual(s) {
  // Simulate a one-round lookahead using only information visible before attacking.
  while(!s.result) {
    let best, score=-Infinity;
    for(const order of orders) for(const focus of [-1,0,1,2]) for(const card of ['',...s.hand]){
      const n=b.play(s,{order,focus,card}), last=n.log[n.log.length-1];
      const rank=Number(last.won)*1e3+2*last.kills-3*last.loss-Number(!!card)*.2-n.wall;
      if(rank>score){score=rank;best=n}
    }
    s=best;
  }
  return s;
}
const s=fight(35,52,50,2);
const before=copy(s);
assert.equal(b.play(s,{order:[2,2,1]}),s);
assert.equal(b.play(s,{focus:3}),s);
assert.equal(b.play(s,{card:'??'}),s);
assert.equal(b.play(s,'exit'),s);
const first=b.play(s,{order:[2,1,0],focus:2,card:'ram'});
assert.equal(first.wall,1);
assert.equal(first.hand.length,2);
assert.equal(b.play(first,{card:'ram'}),first);
const saved=copy(first);
assert.deepEqual(b.auto(first),b.play(copy(saved),'auto'));
assert.deepEqual(first,saved);
assert.deepEqual(s,before);
for(let i=1;i<=2400;i++) {
  const input=fight(i,i%130+1,(i*37)%129+1,i%4,i%31);
  const a=b.auto(input), resumed=b.auto(copy(b.play(input,{card:'fire',order:orders[i%6],focus:i%4-1})));
  audit(a);audit(resumed);
  assert.deepEqual(a,b.auto(copy(input)));
}
const compare=ratio=>{
  let autoWins=0,manualWins=0,autoLeft=0,manualLeft=0;
  for(let i=1;i<=100;i++) {
    const enemy=6+i%76, troops=Math.round(ratio*enemy);
    const input=fight(i,troops,enemy);
    const a=b.auto(input), m=manual(input);
    audit(a);audit(m);
    autoWins+=Number(a.result.win);manualWins+=Number(m.result.win);
    autoLeft+=a.troops/troops;manualLeft+=m.troops/troops;
  }
  return {ratio,autoWins,manualWins,autoLeft:Math.round(autoLeft),manualLeft:Math.round(manualLeft)};
};
const equal=compare(1),big=compare(1.6);
console.table([equal,big]);
assert(big.autoWins>=85);
assert(equal.manualWins>equal.autoWins);
assert(big.manualLeft>big.autoLeft);
console.log('PASS · siege, replay, conservation, 2400 scenarios and two 100-seed comparisons');
