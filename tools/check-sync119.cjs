'use strict';
// Deterministic, offline tests. All profiles and player IDs are synthetic.
const assert=require('node:assert/strict'),path=require('node:path');
const basePath=process.argv[2]?path.resolve(process.argv[2]):path.join(__dirname,'..');
const {combine}=require(path.join(basePath,'union119.js')),S=require(path.join(basePath,'scholar119.js')),Side=require(path.join(basePath,'companion119.js'));
const key='1234000012340000';
const bundle=(p={},s=null,t=1)=>({pid96:key,ts:t,profile:{unlockedIds:[1,2],level:1,exp:0,...p},matches:[],plays:[],star93:s});
{
 const x=bundle({credit89:{issued:true,balance:45,earned:{edge:2},remainders:{edge:1200,relay:40500},timeFraction:1700}});
 const y=bundle({credit89:{issued:true,balance:37,earned:{edge:1,sea:3},remainders:{edge:58400,sea:10230},timeFraction:58480}});
 for(const [l,r] of [[x,y],[y,x]]){
  const q=combine(null,l,r),c=q.profile.credit89;
  assert.deepEqual(c.earned,{edge:2,sea:3});assert.deepEqual(c.remainders,{edge:1200,relay:40500,sea:10230});
  assert.equal(c.balance,45);assert.equal(c.timeFraction,1700);
  assert.deepEqual(combine(null,q,l).profile.credit89,c)
 }
}
const a=bundle({yuanbao:1000,diamonds:9,deposit:0,reputation:10,level:12,exp:800,unlockedIds:[1,2,4],bag:{items:{1:5,2:13}},achievements:{claimed:{a:true,b:false}},arc104:{flags:{a:9}},guide89:[0,1],school119:['first'],twins83:{relay100:{pages:[{key:'a',depth109:1,body:'qa1',token:'qa1'}]}},mail81:{x:{read:true,claimed:'test-day'}}},{deck:[0,1,2,3,4,5],fav:[[],[],[]],stars:{1:3},run:{wave:5,level:0,seed:15},tech:[0,2,1],best:3,coins:109});
const b=bundle({yuanbao:600,diamonds:19,deposit:120000,reputation:18,level:13,exp:20,unlockedIds:[1,2,3],bag:{items:{1:14,3:11}},achievements:{claimed:{a:false,b:true}},arc104:{flags:{a:14}},guide89:[1,2],school119:['hand'],twins83:{relay100:{pages:[{key:'b',depth109:3,body:'qa2',token:'qa2'}]}},mail81:{x:{read:false,claimed:false}}},{deck:[0,1,2,3,4,5],fav:[[],[],[]],stars:{2:2},run:{wave:2,level:0,seed:9},tech:[1,0,2],best:10,coins:60});
a.matches=[{at:5},{at:4}];b.matches=[{at:4},{at:3}];
const copy=structuredClone([a,b]);
for(const [l,r] of [[a,b],[b,a]]){
 const c=combine(null,l,r),p=c.profile;
 assert.deepEqual([p.yuanbao,p.diamonds,p.deposit,p.reputation,p.level,p.exp],[1000,19,120000,18,13,20]);
 assert.deepEqual(p.bag.items,{1:14,2:13,3:11});
 assert.deepEqual(p.unlockedIds.slice().sort(),[1,2,3,4]);
 assert.deepEqual(p.achievements.claimed,{a:true,b:true});
 assert.deepEqual(p.arc104.flags,{a:15});assert.equal(p.mail81.x.claimed,'test-day');
 assert.equal(p.guide89.length,3);assert.equal(p.school119.length,2);
 assert.equal(p.twins83.relay100.pages.length,2);assert.equal(c.star93.run.wave,5);
 assert.equal(c.star93.run.seed,15);assert.equal(c.star93.best,10);assert.equal(c.star93.coins,109);
 assert.deepEqual(c.star93.tech,[1,2,2]);assert.deepEqual(c.star93.stars,{1:3,2:2});
 assert.equal(c.matches.length,3);
 const repeated=combine(null,c,c);
 assert.deepEqual(repeated.profile,p);
 assert.deepEqual(repeated.star93,c.star93);
 const spent=structuredClone(c);spent.profile.yuanbao-=318;spent.profile.diamonds-=4;delete spent.profile.bag.items[2];spent.profile.bag.items[1]--;
 const remote=structuredClone(c);remote.profile.bag.items[3]=34;remote.profile.deposit=0;
 const fresh=combine(c,spent,remote).profile;
 assert.equal(fresh.yuanbao,682);assert.equal(fresh.diamonds,15);assert.equal(fresh.deposit,0);assert.deepEqual(fresh.bag.items,{1:13,3:34})
}
assert.deepEqual([a,b],copy);assert.throws(()=>combine(null,a,{...b,pid96:'5555555512340000'}));assert.throws(()=>combine(null,a,{...b,pid96:null}));assert.throws(()=>combine({...a,pid96:'1234'},a,b));
assert.notEqual(Side.keys('guest').lantern,'wss_lantern1_guest');assert.notEqual(Side.keys('local').chase,'wss_chase89_local');
const cash=(keys,spent=0)=>{
 const v=S.total(keys);
 return bundle({schoolPaid119:keys,yuanbao:10000+v.gold-spent,diamonds:5+v.gems,reputation:v.rep,reputationTotalEarned:v.rep,bag:{items:{10275:v.gpu,10282:v.pick,10283:v.swap}}})
};
const first='lesson:first',other='lesson:hand',pathKey='path',grid='grid:42:4';
for(const base of [null,cash([])]){
 const c=combine(base,cash([first,pathKey]),cash([other,pathKey,grid]));
 assert.deepEqual(c.profile,cash([other,pathKey,grid,first]).profile);
 const again=combine(null,cash([first,pathKey]),c);
 assert.deepEqual(again.profile,c.profile);
 const same=combine(base,cash([first]),cash([first]));assert.equal(same.profile.yuanbao,18888)
}
assert.equal(combine(cash([]),cash([first]),cash([],200)).profile.yuanbao,18688);
assert.equal(combine(cash([first]),cash([first],8888),cash([first,other])).profile.yuanbao,18888);
assert.equal(S.total([first,first,'invalid','grid:50:1']).gold,8888);
let seed=137,roll=()=>((seed=(Math.imul(1664525,seed)+1013904223)>>>0)>>>5)%1000000;
for(let i=0;i<900;i++){
 const left=bundle({yuanbao:roll(),diamonds:roll(),bag:{items:{1:roll(),2:roll()}},unlockedIds:[1,roll()]}),right=bundle({yuanbao:roll(),diamonds:roll(),bag:{items:{2:roll(),3:roll()}},unlockedIds:[1,roll()]});
 const merged=combine(null,left,right);
 const p=merged.profile;assert.equal(p.yuanbao,Math.max(left.profile.yuanbao,right.profile.yuanbao));assert.equal(p.diamonds,Math.max(left.profile.diamonds,right.profile.diamonds));assert.equal(p.bag.items[2],Math.max(left.profile.bag.items[2],right.profile.bag.items[2]));
 for(const k of [...left.profile.unlockedIds,...right.profile.unlockedIds])assert(p.unlockedIds.includes(k));
 assert.deepEqual(combine(null,left,merged).profile,p)
}
console.log('PASS union, account isolation, spending, progress, reward deduplication and 900 randomized merges');
