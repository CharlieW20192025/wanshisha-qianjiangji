'use strict';
const assert=require('node:assert/strict');
for(const file of ['cards','atlas','world','realms','lore','chart','omens','omen-roll','sorcery','battle','marshal','oracle','council','run','trade','harbor','fleet','pursuit','chronicle','retake','cases','riddles','garrison','outpost','watch','trade-ui','pursuit-ui','ink-tips','ink-guides','ink-voyage'])require('../shanhai/'+file+'.js');
const S=globalThis.ShanhaiLib;
let chosen=0,checked=0,interrupted=0,formed=0,wins=0;
for(let h=0;h<24;h++)for(let j=0;j<10;j++){
 const ids=[(h*21+j*13)%769,241+(h*22+j+9)%528,h*10+j];
 const r=S.drill({hero:h,team:ids,seed:12083+h*53+j,diff:j});
 const orig=JSON.stringify(r),line=[],q=structuredClone(r),b=q.b,initial=b.hand.slice();
 let c=S.rehearse(r);
 assert(c&&c.after===S.incomingForecast(r).hp);
 assert.equal(S.rehearse(r,[{kind:'aim',i:99,to:0}]),null);
 assert.equal(S.rehearse(r,[{kind:'aim',i:0,to:99}]),null);
 assert.equal(S.rehearse(r,[{kind:'reserve',i:-1}]),null);
 for(let i=0;i<6;i++){
  if(!c.active)break;
  const form=c.forms.filter(x=>x.ok),possible=c.hand.filter(x=>!x.why),counter=c.hand.filter(x=>x.payment&&x.payment.cost<=c.qi);
  let step;
  if(i===0&&j%3===1&&counter.length){interrupted++;step={kind:'interrupt',i:counter[0].i}}
  else if(i<2&&j%3!==2&&form.length){formed++;step={kind:'reserve',i:form[(h+j)%form.length].i}}
  else if(possible.length){
   const targets=S.alive(q);
   step={kind:'aim',i:possible[(i+h+j)%possible.length].i,to:targets[(h+i+j)%targets.length].i}
  }else break;
  const at=step.kind==='reserve'?step.i:b.hand.indexOf(initial[step.i]);
  assert(S.fightAction(q,step.kind,at,step.to));
  line.push(step);c=S.rehearse(r,line);assert(c);
  assert.deepEqual(c.foes.map(n=>n.hp),b.enemies.map(e=>e.hp));
  assert.deepEqual(c.foes.map(n=>n.armor),b.enemies.map(e=>e.armor));
  assert.equal(c.qi,b.qi);assert.equal(c.armor,b.p.armor);assert.equal(c.hp,b.endLife??q.hp);
  if(c.active)assert.equal(c.after,S.incomingForecast(q).hp);
  else if(c.won)wins++;
  assert(!c.hand.some(n=>line.some(a=>a.kind!=='reserve'&&a.i===n.i)));
  assert.equal(line.length,c.summary.length);
  if(step.kind!=='reserve')assert.equal(S.rehearse(r,line.concat(step)),null);
  assert.equal(JSON.stringify(r),orig);chosen++
 }
 checked++
}
console.log({checked,chosen,interrupted,formed,wins})
