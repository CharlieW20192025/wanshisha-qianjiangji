'use strict';
const assert=require('node:assert/strict');
for(const file of ["cards","atlas","world","realms","lore","chart","omens","omen-roll","sorcery","battle","marshal","oracle","council","run","trade","harbor","fleet","pursuit","chronicle","retake","cases","riddles","garrison","outpost","watch","trade-ui","pursuit-ui","ink-tips","ink-guides","ink-voyage"])require('../shanhai/'+file+'.js');
const S=globalThis.ShanhaiLib,M=S.sorcery,C=S.chronicle;
assert.equal(M.arts.length,528);
assert.equal(new Set(M.arts.map(d=>Array.from(d.code).sort().join(''))).size,528);
assert.equal(new Set(M.arts.map(d=>d.name)).size,528);
assert.equal(M.bans.length,24);assert.equal(S.coreCards().length,1000);
const codes=new Set(M.arts.flatMap(d=>Array.from(d.code)));
assert.equal(codes.size,88);
const assertFinite=v=>{
 if(typeof v==='number')assert(Number.isFinite(v));
 else if(v&&typeof v==='object')Object.values(v).forEach(assertFinite)
};
function end(r){
 const before=JSON.stringify(r),forecast=S.incomingForecast(r);
 assert.equal(JSON.stringify(r),before);
 assert(S.act(r,'end'));assert.equal(r.hp,forecast.hp);
 assertFinite(r.b);
 if(r.b)assert(M.load(r.b)<=M.stages[r.diff].limit)
}
let pure=0,triggered=0,cancelled=0;
for(const d of M.arts){
 const r=S.drill({team:[d.actor],diff:9,seed:87341}),b=r.b;
 assert.equal(S.foes[d.actor].artId,d.id);assert.equal(M.current(r).art.id,d.id);
 assert(S.intent(r,b.enemies[0]).hits>0);assert(M.ambush(r,b.enemies[0])>0);
 if(d.id%5===1){
  const q=structuredClone(r);q.b.opening=null;delete q.b.enemies[0].artSeen;
  M.plan(q);
  assert(M.current(q).pure);assert.equal(S.intent(q,q.b.enemies[0]).hits,0);end(q);assert.equal(q.stat.sorcery,1);pure++
 }
 assert.equal(M.load(b),2);
 const q=structuredClone(r),t=q.b;
 const id=S.coreCards().find(c=>c.type===d.key).id;
 t.hand.unshift({id});
 const a=t.p.armor,qi=t.qi;
 assert(S.act(q,'interrupt',0));
 assert.equal(t.qi,qi);assert.equal(t.p.armor,a+8);
 assert.equal(M.payment(q,0),null);assert(!S.act(q,'interrupt',0));
 assert.equal(t.bound.length,1);assert.equal(t.bound[0].until,3);
 end(q);assert(!q.stat.sorcery);cancelled++;
 end(r);
 if(r.stat.sorcery===1)triggered++;
 else assert.equal(r.hp,0,d.name+' failed to cast');
}
assert.equal(triggered,528);
console.log({triggered,cancelled,pure,tokens:codes.size});
for(const d of M.bans){
 const r=S.drill({team:[241],diff:0}),b=r.b,c={id:d.id,by:0};
 assert(!S.validCard(c));assert(!S.collectable(c));
 assert.equal(S.tryDeck(S.cleanLab({cards:[c]})).some(k=>k.id===d.id),false);
 assert(S.desc(c,true,r).includes(d.desc));assert.equal(M.load(b),0);
 b.hand.push(c);const i=b.hand.length-1,n=b.hand.length;
 const qi=b.qi;b.qi=0;assert(!S.act(r,'play',i));assert(!S.act(r,'interrupt',i));b.qi=qi;
 assert(!S.act(r,'delay',i,1));assert(S.act(r,'play',i));
 assert.equal(b.hand.length,n);assert.equal(b.qi,qi-1);assert.equal(M.load(b),0);
 assert.equal(b.ashes.at(-1).id,d.id);assert(!r.deck.some(k=>k.id===d.id));
 assert.equal(b.played,0);assert.equal(b.pairedCount,0);
}
for(const diff of M.stages.map(x=>x.id)){
 const r=S.drill({team:[241],diff}),e=r.b.enemies[0];
 assert.equal(S.level(r),M.stages[diff]);
 if(diff){const a=S.drill({team:[241],diff:diff-1}).b.enemies[0];assert(e.max>a.max&&e.atk>a.atk)}
 const q=S.drill({team:[241],diff},true,false);
 assert(!M.current(q));assert.equal(S.level(q),S.galeLevels[diff]);
 assert.equal(M.load(r.b),diff===9?2:diff>0?1:0);
 const t=S.drill({team:[241,312,288],diff,seed:321});
 t.hp=t.max=1200;
 for(let j=1;j<=9&&t.b;j++){
  assert.equal(!!M.current(t),(j-1)%M.stages[diff].interval===0||diff>=5&&j%3===0);
  end(t)
 }
}
{
 let r=S.drill({team:[241],diff:0}),b=r.b;
 const c=S.coreCards().find(d=>d.type==='御');
 b.hand.push({id:c.id});const i=b.hand.length-1,u=b.qi;
 b.qi=0;assert(!S.act(r,'interrupt',i));b.qi=u;
 assert(S.act(r,'interrupt',i));assert.equal(b.qi,u-1);
 end(r);assert.equal(b.bound.length,1);
 r=JSON.parse(JSON.stringify(r));end(r);assert.equal(r.b.bound.length,0);
 r=S.drill({team:[241],diff:0});assert(S.act(r,'clock'));assert(M.current(r).off);
 end(r);assert(!r.stat.sorcery);
 r=S.drill({team:[241],diff:0});r.b.enemies[0].seal=true;end(r);assert(!r.stat.sorcery);
 r=S.drill({team:[241],diff:0});r.b.enemies[0].skip=1;end(r);assert(!r.stat.sorcery)
}
{
 const r=S.drill({team:[241],diff:0}),b=r.b;
 const id=M.bans[0].id;
 b.hand=[{id,by:0}];b.p.armor=99;b.enemies[0].seal=true;
 end(r);assert.equal(M.load(b),1);assert.equal(r.max-r.hp,3);
 const c=b.dis.find(v=>v.id===id);
 assert(c.spentBane);b.dis=b.dis.filter(v=>v.id!==id);b.hand=[c];
 end(r);assert.equal(M.load(b),0);
 const q=S.drill({team:[241],diff:0});q.b.hand=[{id}];q.b.types.御=1;q.b.enemies[0].seal=true;
 end(q);assert.equal(M.load(q.b),0)
}
assert.deepEqual(C.parse(C.action('interrupt',4)),[['interrupt',4]]);
assert.equal(C.version,'QH7');
console.log('PASS deck, cleansing, sealed cards, normal/shifted/cancelled, 10 levels and forecast');

{
 const root=S.drill({team:[241],diff:0}),b=root.b;
 assert.equal(S.level(root).hp,2.14);assert.equal(S.level(root).atk,1.81);
 const pass=S.incomingForecast(root);
 const r=structuredClone(root);
 const i=r.b.hand.findIndex(c=>S.cards[c.id].type==='锋');
 assert(S.act(r,'play',i));assert(S.act(r,'reserve',1));
 assert(!S.act(r,'reserve',0));assert.equal(M.ambush(r,r.b.enemies[0]),0);assert(S.braceReady(r.b));
 const guard=S.incomingForecast(r);
 assert(guard.loss<pass.loss);end(r);
 assert.equal(S.playCost(r,M.forms[1]),2);assert.equal(S.playCost(r,M.forms[0]),1);
 assert(!r.deck.some(c=>c.reserveForm));
 assert(!r.b.draw.concat(r.b.hand,r.b.dis,r.b.ashes).some(c=>c.reserveForm));
 assert(!S.act(r,'reserve',-1));assert(!S.act(r,'reserve',3));assert(!S.act(S.drill({team:[241]},true,false),'reserve',0));
 assert.deepEqual(C.parse(C.action('reserve',2)),[['reserve',2]]);
 console.log('Same opening, HP loss',pass.loss,'vs',guard.loss,'after one attack and reserve guard')
}