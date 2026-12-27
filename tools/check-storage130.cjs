'use strict';
const assert=require('node:assert/strict');
const Disk=require('../storage130.js');
const slot='wss_acct_save_v27::alpha',second='wss_acct_save_v27::beta',backup='wss_before_restore::alpha',m='wanshisha_market_v5';
class Box{
 constructor(data={},limit=5242880){this.items=new Map(Object.entries(data));this.limit=limit;this.log=[]}
 get length(){return this.items.size}
 get size(){let n=0;for(const [k,v] of this.items)n+=k.length+v.length;return n}
 key(i){return [...this.items.keys()][i]??null}
 getItem(k){return this.items.get(k)??null}
 setItem(k,v){
  const n=this.size-(this.items.has(k)?k.length+this.items.get(k).length:0);
  if(n+k.length+v.length>this.limit)throw Object.assign(new Error('full'),{name:'QuotaExceededError'});
  if(k===this.fail)throw Object.assign(Error('no permission'),{name:'SecurityError'});
  this.items.set(k,v);this.log.push(k)
 }
 removeItem(k){this.items.delete(k);this.log.push(k)}
}
let state=777;
const rnd=n=>(state=(Math.imul(state,1664525)+1013904223)>>>0)%n;
const market={market:Object.fromEntries(Array.from({length:1950},(_,i)=>['goods-'+i,[3400,3112,rnd(100000)/10000,7991,73,Array.from({length:48},()=>2000+rnd(600))]])),selectedGoodId:'goods-1',meta:{event:'六章守将 · 🏮'}};
const b={v:96,ts:99,profile:{unlockedIds:[18,819],yuanbao:19,nick:'测试玩家',modes119:{edge:{growth:{rank:{29999:7}},journal:{stars:[1,2,7]}}}},market,star93:{wave:2},matches:[2],plays:[]};
const raw=JSON.stringify(b),a=new Box({[slot]:raw,[m]:JSON.stringify(market),[backup]:raw,[second]:raw,'unrelated':'a'.repeat(2000),'wss_accounts_v8':'{}'});
const before=a.size;
const gain=Disk.organize(a);assert(gain>0);assert.equal(gain,before-a.size);
for(const k of [slot,backup,second])assert.equal(JSON.stringify(Disk.read(a,k)),raw);
assert.deepEqual(Disk.read(a,m),market);assert.equal(a.getItem('unrelated'),'a'.repeat(2000));assert.equal(Disk.organize(a),0);
console.log('PASS round trip, market, legacy profile and backup',before,a.size);
const small=new Box({[slot]:raw,'unrelated':'kept'},raw.length+100);
Disk.commit(small,{[slot]:b,wss_device_session_v8:{username:'alpha'},wss_accounts_v8:{extra:'z'.repeat(3400)}});
assert.deepEqual(Disk.read(small,slot),b);assert.equal(small.getItem('unrelated'),'kept');assert.equal(small.log.at(-1),'wss_device_session_v8');
const reserve=new Box({[second]:raw},raw.length+50);
Disk.commit(reserve,{wss_accounts_v8:{history:'u'.repeat(1500)}});assert.deepEqual(Disk.read(reserve,second),b);
const normal=new Box({[slot]:raw});
Disk.commit(normal,{[slot]:b});assert.equal(normal.log.length,0);
const swap=new Box({a:'1',b:'0'.repeat(100)},105);
Disk.commit(swap,{a:'5'.repeat(94),b:null});assert.equal(swap.log[0],'b');
let broken=new Box({a:'alpha',b:'beta',[second]:raw});const snapshot=Object.fromEntries(broken.items);broken.fail='oops';
assert.throws(()=>Disk.commit(broken,{a:null,b:[9],oops:'q'.repeat(18)}),/禁止/);
assert.deepEqual(Object.fromEntries(broken.items),snapshot);
broken.fail='';broken.limit=broken.size;assert.throws(()=>Disk.commit(broken,{a:null,b:'q'.repeat(1500000)}),/额度/);
assert.deepEqual(Object.fromEntries(broken.items),snapshot);
let cyclic={};cyclic.x=cyclic;assert.throws(()=>Disk.commit(broken,{a:1,b:cyclic}),/序列化/);assert.deepEqual(Object.fromEntries(broken.items),snapshot);
let damaged=JSON.parse(a.getItem(slot));damaged.data=damaged.data.slice(2);const bad=new Box({[slot]:JSON.stringify(damaged)});
assert.throws(()=>Disk.read(bad,slot),/校验/);assert.throws(()=>Disk.commit(bad,{[slot]:b}),/校验/);assert.equal(bad.getItem(slot),JSON.stringify(damaged));
console.log('PASS quota fallback, ordering, rollback, denied storage, serialization, damaged records');
for(let k=0;k<60;k++){
 const obj={profile:{text:['甲乙丙😄〰','\u0000"\\\n','a','ababab','🀄️\uD800'][k%5].repeat(1690),vary:Array.from({length:700},()=>String.fromCharCode(rnd(65536))).join('')}};
 const store=new Box({[slot]:JSON.stringify(obj)});Disk.organize(store);assert.deepEqual(Disk.read(store,slot),obj);
}
console.log('PASS 60 Unicode round trips');
