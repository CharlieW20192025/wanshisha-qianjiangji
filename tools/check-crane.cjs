'use strict';
// Run with node tools/check-crane.cjs. Pure simulation, no login or browser.
const assert=require('node:assert/strict');
const C=require('../crane-core.js'),V=require('../crane-vault.js');
const {distance:D,angle:A,inside}=C;
const copy=s=>JSON.parse(JSON.stringify(s));
function drive(s,d='good'){
 const p=s.p,t=s.tick,c={};if(d==='idle')return c
 const live=s.enemies.filter(e=>!e.spawn);
 const e=live.sort((a,b)=>D(p,a)-D(p,b))[0];
 if(d==='spam')return {attack:t%10===0}
 const mastery=d==='good'||d==='perfect',accuracy=d==='perfect'?1:.8;
 if(!e)return c;
 let dist=D(p,e),alpha=A(p,e),reach=[93,170,314][s.weapon],move=dist>reach?1:dist<reach-58?-1:0;
 if(s.weapon!==2)c.attack=!p.lock;
 else{c.attack=!p.charge&&!p.lock;c.held=p.charge<40}
 if(d==='mash'){c.attack=t%10===0;c.held=false}
 if(mastery||d==='chase'){
   c.aim=alpha;
   if(s.weapon===2&&dist<220)move=-1;
   c.art=(!p.evading&&p.qi>=100&&dist<([172,456,545][s.weapon]));
   if(mastery&&p.ink===100&&!s.echo&&dist<394&&s.roomTime>140&&s.highlight)c.echo=true;
   if(mastery&&s.echo&&!s.echo.swapped&&s.echo.time===113&&dist>200)c.echo=true;
 }
 if(mastery){
  const threats=[...live.map(e=>e.move),...s.zones].filter(z=>z&&!z.good&&inside(z,p)).sort((a,b)=>a.life-b.life);
  const z=threats[0];
  if(z&&z.life<=(z.parryable?8:11)&&!p.immune&&!p.guard&&!p.evading&&(s.tick*13+s.serial*31)%100<accuracy*100){
    if(z.parryable&&!p.guardCd)c.guard=true;
    else if(p.dash){c.dash=true;alpha+=Math.PI/2;move=1}
  }
  for(const b of s.shots)if(!b.friendly&&D(b,p)<54&&C.delta(A(b,p),b.a)<.63&&!p.guard&&!p.immune)c.guard=true;
  if(e.type===4&&!e.break&&!e.move&&dist<140&&C.delta(e.dir,A(e,p))<1.34&&p.dash>0&&p.evading===0){c.dash=true;move=1}
 }
 c.x=Math.cos(alpha)*move;c.y=Math.sin(alpha)*move;
 return c
}
function run(d,weapon,seed,mode=0,diff=1,cb=()=>{}){
 const s=C.create({mode,diff,weapon,seed});let frames=0;let trace=[];
 while(frames<70000&&s.cleared<20){
  if(s.phase==='pick'){
   trace.push([s.stage,s.p.hp,s.roomTime,s.stats.parries]);cb(s)
   const pref=[10,8,2,5,9,0,1,20,23,18,21,22,4,12,7,16,19,3,6,17,11,15,14,13]
   C.pick(s,s.choices.slice().sort((a,b)=>pref.indexOf(a)-pref.indexOf(b))[0],false);continue;
  }else if(s.phase!=='fight')break;
  C.step(s,drive(s,d));frames++;
  if(!Number.isFinite(s.p.hp))throw Error("nan")
 }
 cb(s);return {s,frames,trace}
}
let cnt=0;
for(const w of [0,1,2]){
 for(const seed of [7,23,51]){
   const a=run('good',w,seed);
   assert.equal(a.s.phase,'won',w+'/'+seed);
   assert.equal(a.s.cleared,9);
   assert(a.s.stats.links>0);
   const b=run('spam',w,seed);assert.notEqual(b.s.phase,'won');
   const d=run('good',w,seed,1);
   assert.equal(d.s.phase,'won');
   const x=run('good',w,seed,2);assert.equal(x.s.phase,'won');
   cnt+=4;
 }
}
const tower=run('good',0,81,3);
assert(tower.s.cleared>1);assert(tower.s.mode===3);
const a=C.create({weapon:0,seed:4,mode:1});
for(let i=0;i<176;i++)C.step(a,drive(a));
assert(C.validRun(a));
const b=copy(a);
for(let i=0;i<450;i++){
 if(a.phase==='pick'&&a.choices.length){C.pick(a,a.choices[0]);C.pick(b,b.choices[0])}
 const cmd=drive(a);C.step(a,cmd);C.step(b,cmd);
}
assert.deepEqual(copy(a),copy(b),'save / resume must preserve deterministic battle');
const clip=a.highlight||C.cut(a);
assert(C.validClip(clip));
assert.deepEqual(V.decode(V.encode(clip)),clip);
for(const junk of ['','123','HE1-e30=','HE1-'+btoa('{"w":1}'),'HE1-'+'X'.repeat(7200)])assert.throws(()=>V.decode(junk));
const broken=copy(clip);broken.moves[0][2]=999999;assert(!C.validClip(broken));
const storage=new Map();storage.getItem=k=>storage.get(k)??null;storage.setItem=(k,v)=>storage.set(k,v);
const one=V.open(storage,'one'),two=V.open(storage,'one');
const card=V.add(one.d,clip);assert.equal(card,V.add(one.d,clip));one.d.run=a;
assert(!one.write());assert(two.write());assert.equal(V.open(storage,'one').d.library.length,1);assert(!V.open(storage,'two').d.library.length);
assert.deepEqual(copy(V.open(storage,'one').d.run),copy(a));
const used=new Set();
for(let i=0;i<9;i++){
 for(let w=0;w<3;w++)for(let n=0;n<2;n++){
  const s=C.create({seed:8,weapon:w});s.phase='pick';s.choices=[0,2,4];s.cleared=i;C.pick(s,0);
  assert.equal(s.stage,i);assert.equal(s.objects.length,2);
  const o=s.objects[n];s.p.x=o.x-74;s.p.y=o.y;
  const qi=s.p.qi;
  for(let k=0;k<14;k++)C.step(s,{attack:k===0,aim:0});
  assert(o.spent,'prop '+o.id+' w'+w+' stage'+i);
  assert(!s.objects[1-n].spent);
  assert(C.validRun(copy(s)));
  if(o.id===3)assert(s.p.qi>qi);
  used.add(o.id);
 }
}
assert.equal(used.size,4);
console.log('PASS',cnt,'seeded runs + tower, continue, sharing, account isolation, 54 interactive object cases');
