'use strict';
const assert=require('node:assert/strict');
const C=require('../crane-core.js'),R=C.Road,T=C.Tactics;
const {pilot}=require('./road-pilot.cjs');
const j=R.journal();j.stars.fill(7);
function scene(a,diff=1,weapon=0,seed=71,m='k'){
 const spec=R.MISSIONS.slice(6*a,6*a+6).find(v=>v.steps.includes(m));
 const s=R.start({id:spec.id,diff,weapon,seed},j);
 s.road.bonus=0;s.cleared=spec.steps.indexOf(m);R.setup(s);return s;
}
function play(s,n,choose,stop=()=>false){
 for(let i=0;i<n&&s.phase==='fight'&&!stop(s);i++)C.step(s,choose(C,s));
 return s;
}
function copy(s){return JSON.parse(JSON.stringify(s))}
function coach(C,s){
 const q=s.road.room,f=q.plan,p=s.p;
 if(!f||s.freeze)return {};
 const to=(o,max=10)=>{
  if(C.distance(o,p)<=max)return {};
  const a=C.angle(p,o);return {x:Math.cos(a),y:Math.sin(a),aim:a};
 };
 const go=o=>to(o,4);
 if(f.a===0||f.a===1)return go(f.pin);
 if(f.a===2){
  const e=s.enemies.find(v=>v.id===q.boss),u=C.angle(e,f.pin);
  if(!f.lock)return f.lined?{}:go(C.offset(f.pin,u,21));
  const v=u+(p.y>330?1:-1)*Math.PI/2;
  return {x:Math.cos(v),y:Math.sin(v)};
 }
 if(f.a===3){
  if(f.ready)return go(f.pin);
  if(!f.away)return to({x:f.pin.x<560?1008:112,y:330});
  return {};
 }
 if(f.a===4){
  const move=go(f.pin);
  if(!q.lamp||C.distance(p,f.pin)<24)move.lamp=true;
  return move;
 }
 return go(f.n?f.other:f.pin);
}

function drill(){
 let attempts=0,negative=0;
 for(let a=0;a<6;a++)for(let diff=0;diff<=3;diff++)for(let far of [false,true]){
  for(let weapon=0;weapon<12;weapon++){
   const s=R.spar({focus:7,foe:a+6,diff,weapon,far});
   play(s,2100,coach);
   assert.equal(s.phase,'won','drill '+[a,weapon,diff,far,s.cause]);
   assert.equal(s.spar121.tried,2);
   assert.equal(s.stats.solved,2);
   assert.equal(s.stats.damage,0);
   assert.equal(C.validRun(s),false);
   attempts++;
  }
  const n=R.spar({focus:7,foe:a+6,diff,weapon:0,far});
  play(n,2400,()=>({}));
  assert.equal(n.phase,'lost');
  assert.equal(n.spar121.tried,4,'four attempts');
  assert.equal(n.stats.solved||0,0);negative++;
 }
 console.log('PASS field lessons: '+attempts+' solutions (6 lords, 4 difficulties, both starts, all 12 weapons), '+negative+' no-input losses')
}
function live(s){return s.phase==='fight'&&s.road.room.plan}
function saves(){
 let restored=0;
 for(let a=0;a<6;a++)for(const diff of [0,1,2,3]){
  const s=scene(a,diff);
  play(s,1100,(C,s)=>{
   const e=s.enemies[0],p=s.p;
   if(!e||e.spawn)return {};
   const v=C.angle(p,e),d=C.distance(p,e);
   const cue=C.parryCue(s,e);
   return {x:d>96?Math.cos(v):0,y:d>96?Math.sin(v):0,guard:!!cue&&cue.eta<10&&cue.available&&!cue.held};
  },live);
  const q=s.road.room;
  if(!q.plan)throw Error('no encounter '+[a,diff,s.tick,s.phase]);
  assert(C.validRun(s),'plan valid '+[a,diff]);
  const bad=copy(s);bad.road.room.plan.pin.x='bad';assert.equal(C.validRun(bad),false);
  const missing=copy(s);missing.road.room.plan.lead=9401;assert.equal(C.validRun(missing),false);
  let t=copy(s);
  for(let k=0;k<259&&s.phase==='fight';k++){
   let input=coach(C,s);
   C.step(s,{...input});C.step(t,{...input});
   if(k%23===0){
     assert.equal(JSON.stringify(t),JSON.stringify(s),'deterministic plan after reload');
     if(t.phase==='fight')assert(C.validRun(t),'continued '+[a,diff,k]);
     t=copy(t);restored++;
   }
  }
  const old=scene(a,diff);
  assert(C.validRun(old),'old run without tactics keys');
  const before=copy(old);
  for(let k=0;k<15;k++)C.step(before,{});
  assert(C.validRun(before),'transition from old run');
 }
 console.log('PASS save, invalid data, replay, '+restored+' mid-round reloads');
}
function pairs(){
 let cases=0,casts=0;
 for(let a=0;a<6;a++)for(let m of ['b','q'])for(let diff=0;diff<=3;diff++){
  const s=scene(a,diff,0,36+a,m);
  let had=false;
  for(let i=0;i<8400&&s.phase==='fight';i++){
   C.step(s,pilot(C,s));
   const f=live(s);
   if(s.phase==='fight'&&(i%59===0||f&&!had))assert(C.validRun(s),'wave save '+[a,m,diff,s.tick]);
   if(!f)continue;
   assert(f.pair&&f.lead!==f.mate&&a>=2&&!s.order121,'one order at a time');
   had=true;
  }
  if(a<2)assert(!had);
  if(a>=2&&m==='q')assert(had,'missing pair '+[a,diff]);
  if(had)cases++;
  casts+=s.stats.pairs||0;
 }
 console.log('PASS '+casts+' two-person attacks across '+cases+' squad encounters, introduction protected')
}

function phase(a,n,taken){
 const s=scene(a),q=s.road.room;
 play(s,85,()=>({}),x=>x.enemies[0]?.spawn===0);
 const e=s.enemies[0];
 // Enter through the real phase transition. Only the completed part of the
 // previous duel is supplied, no objective counts or future inputs.
 e.fury=n;e.shift=true;q.casts=1;q.claimed=taken;
 C.step(s,{});
 assert.equal(q.m,R.seals[a][n]);
 assert.equal(q.relay?.good,taken);
 assert(C.validRun(s),'valid entry '+[a,n,taken]);
 return s;
}
function relays(){
 let captured=0,crushed=0,passed=0,parried=0;
 for(let a=0;a<6;a++)for(let round=0;round<2;round++){
  for(let route=0;route<3;route++){
   const s=phase(a,round,route===0),q=s.road.room,u=q.relay;
   if(route===1){
    // The shortest legal route: lay a lamp, walk directly through the
    // marker, then pull the string without the stepping action eating it.
    s.p.x=u.x-90;s.p.y=u.y;
    C.step(s,{lamp:true});
    for(let i=0;i<41;i++)C.step(s,{x:1});
    assert(q.relay&&!q.relay.good,'lamp protects line');
    C.step(s,{lamp:true});
    assert.equal(s.stats.reclaimed,1,'lamp takeover '+[a,round]);
    assert(!q.relay||q.relay.good,'still hostile after crossing');
    captured++;
   }
   if(route===2){
    s.p.x=u.x;s.p.y=u.y;
    C.step(s,{});
    assert(!q.relay,'stamp');
    assert.equal(s.stats.doused,1);
    crushed++;
   }
   for(let i=0;i<4400&&s.phase==='fight'&&q.guardian;i++){
    C.step(s,pilot(C,s));
    if(i%51===0&&s.phase==='fight')assert(C.validRun(s),'valid intermission '+[a,round,route,i]);
   }
   assert(!q.guardian&&q.m==='k','intermission finish '+[a,round,route,s.phase,q.m,q.n,s.cause]);
   assert(!q.relay&&!q.plan&&!s.zones.some(z=>z.residue),'no stale terrain');
   if(route<2)assert(s.stats.borrowed===1||q.broken,'unspent gift '+[a,round,route,JSON.stringify(s.stats)]);
   passed++;
  }
  // Never stepping on the sigil must remain playable. A full meter lets
  // the player counter the residual attack without using F.
  const s=phase(a,round,false),q=s.road.room;
  play(s,540,(C,s)=>{
   const z=s.zones.find(z=>!z.good&&z.life<13&&C.inside(z,s.p));
   return {guard:!!z};
  },s=>s.zones.some(v=>v.residue));
  let z=s.zones.find(v=>v.residue);
  assert(z,'residual attack '+[a,round,s.phase,s.cause]);
  assert(C.validRun(s),'saved hostile relay');
  const restored=copy(s);
  assert(C.validRun(restored),'restored seal');
  // Isolate the seal's hitbox from the already covered mob/tower tests.
  s.zones=[z];for(const e of s.enemies){e.stun=200;e.move=null} s.shots=[];s.next=-1;s.mirror=null;
  if(z.shape==='ring'){s.p.x=z.x+(z.x<560?156:-156);s.p.y=z.y}
  if(z.shape==='lane'){s.p.x=clampX(z.x+.64*(z.to.x-z.x));s.p.y=z.y+.64*(z.to.y-z.y)}
  if(z.shape==='disc'){s.p.x=z.x;s.p.y=z.y}
  s.p.guard=s.p.guardCd=s.p.hit=s.p.immune=s.p.evading=0;
  s.p.x=clampX(s.p.x);s.p.y=C.clamp(s.p.y,125,535);
  assert(C.inside(z,s.p),'reachable residual');
  if(C.distance(q.relay,s.p)<47)s.road.room.lamp={x:900,y:216,life:200};
  for(let k=0;k<100&&q.relay;k++){
    const cue=C.cueState(s,z,z.life,z.max);
    C.step(s,{guard:cue.ready&&!cue.held&&cue.available});
  }
  assert(s.stats.doused>0,'parried residue '+[a,round,s.phase,s.cause,z.life]);
  parried++;
 }
 console.log('PASS '+passed+' transitions, '+captured+' line reversals, '+crushed+' stamps and '+parried+' guarded remnants');
}
const clampX=x=>C.clamp(x,72,1048);

function response(){
 const along=(C,s)=>pilot(C,s,'range');
 for(let a=2;a<6;a++){
   const s=scene(a,1,4,60);
   play(s,500,along,s=>!!s.road.room.call);
   assert(s.road.room.call,'missing intercept '+a);
   while(s.freeze)C.step(s,{});
   const byFoot=copy(s),byLine=copy(s),byHit=copy(s);
   const p=byFoot.p,t=byFoot.road.room.call;p.x=t.x;p.y=t.y;
   C.step(byFoot,{});assert.equal(byFoot.stats.denied,1);
   byLine.p.x=t.x+(t.x>560?-90:90);byLine.p.y=t.y;
   byLine.road.room.lamp={x:t.x+(t.x>560?56:-56),y:t.y,life:260};
   C.step(byLine,{lamp:true});assert.equal(byLine.stats.denied,1);
   const e=byHit.enemies[0];byHit.p.x=e.x-99;byHit.p.y=e.y;
   T.rally(byHit,e,'basic');assert.equal(byHit.stats.denied,1);
   play(s,210,along,s=>s.enemies.some(b=>b.retainer===a));
   assert.equal(s.stats.retainers,1);
   const guard=s.enemies.find(v=>v.retainer===a);
   assert(guard,'no retainer');
   play(s,60,()=>({}),()=>guard.move);
   assert.equal(guard.move?.name,T.GUARD[a-2][2]);
   assert(C.validRun(s),'retainer save');
 }
 const s=scene(5,1,4,60);
 const sweep=s=>s.zones.find(z=>z.scheme&&z.shape==='sweep');
 play(s,700,along,sweep);
 const z=sweep(s);assert(z&&z.spin,'orbit response');
 const frozen=[z.x,z.y,z.a,z.r,z.arc,z.inner];
 for(let i=0;i<23;i++){
   C.step(s,{x:-1,y:-1});
   assert.equal(JSON.stringify([z.x,z.y,z.a,z.r,z.arc,z.inner]),JSON.stringify(frozen));
 }
 assert(!C.inside(z,C.offset(z,z.entry,z.inner-22)),'safe inside');
 const v=scene(5,1,0,60);
 play(v,560,(C,s)=>pilot(C,s,'melee'),s=>s.road.room.m!=='k');
 assert.equal(v.stats.alarms||0,0);
 assert.equal(v.stats.starSweeps||0,0);
 console.log('PASS four retainers with flag, line and melee denials, immutable sweep, safe core and close approach')
}
function field(){
 const sample=R.spar({foe:9,diff:1,weapon:0,focus:7});
 play(sample,120,()=>({}),live);
 const f=sample.road.room.plan;
 assert.equal(f.floor.r,sample.zones.find(v=>v.scheme).r,'ice hitbox and exit match');
 for(let i=0;i<32;i++)C.step(sample,{});
 assert(f.floor.dose>0);
 sample.p.x=f.floor.x+f.floor.r+1;
 C.step(sample,{});
 assert.equal(f.floor.dose,0,'leaving terrain clears exposure');
 const p=sample.p;
 p.x=f.floor.x;p.y=f.floor.y;
 f.floor.dose=f.floor.need-1;p.guard=5;
 C.step(sample,{});
 assert.equal(sample.stats.scorched||0,0,'the floor cannot consume guard');
 assert(p.guard>0);
 const steel=R.spar({foe:10,diff:1,weapon:0,focus:7});
 play(steel,120,()=>({}),live);
 const e=steel.enemies[0],u=steel.road.room.plan;
 assert(T.shield(steel,e,'basic',{origin:steel.p}),'plate covers front');
 assert(!T.shield(steel,e,'art',{origin:steel.p}),'arts still work');
 assert(!T.shield(steel,e,'counter',{origin:steel.p}),'counters still work');
 const o=C.offset(e,u.axis+Math.PI,86);
 assert(!T.shield(steel,e,'basic',{origin:o}));
 assert.equal(steel.stats.solved,1,'back hit breaks armor');
 for(let a=0;a<6;a++)for(let [x,y] of [[67,121],[1053,121],[67,539],[1053,539]]){
   const s=R.spar({foe:a+6,focus:7,far:true,diff:3,weapon:0});
   s.p.x=x;s.p.y=y;
   play(s,145,()=>({}),live);
   const f=s.road.room.plan;assert(f,'corner lesson');
   for(const o of [f.pin,f.other,f.perch].filter(Boolean)){
     assert(o.x>=67&&o.x<=1053&&o.y>=121&&o.y<=539,'accessible marker '+[a,x,y]);
   }
   if(a===5)assert(C.distance(f.pin,f.other)>101,'distinct stars');
   play(s,1760,coach);
   assert.equal(s.phase,'won','reachable at corner '+[a,x,y,s.tick]);
 }
 console.log('PASS floor exposure, guard priority, copper plate, 24 playfield corners')
}
function layered(){
 const Smith=require('../crane-smith.js');
 let overt=0,commands=0,surges=0,active=0,forms=0,calls=0,plans=0,seal=0;
 for(let a=0;a<6;a++)for(let t of [20,31,50,80,100])for(let w of [0,2,4,8]){
  const s=scene(a,1,w,77+t),f=Smith.fresh();
  s.build127={mask:0,job:0,v:[0,0,0,0,0,0]};f.layer=t;C.Smith.depart({smith:f,growth:{enabled:true}},s);
  for(let i=0;i<3800&&s.phase==='fight'&&s.road.room.m==='k';i++){
   const c=pilot(C,s),z=s.smith.sig;
   if(z&&w!==4){const a=C.angle(s.p,z);c.x=Math.cos(a);c.y=Math.sin(a)}
   C.step(s,c);const q=s.road.room,e=s.enemies.find(e=>e.id===q.boss);
   if(q.plan||q.call){
    if(s.smith.sig)commands++;
    if(e?.duel?.window>0||e?.standardLife>0)overt++;
    if(s.zones.some(z=>z.surge&&!z.cancelled))surges++;
    active++
   }
   if(i%79===0&&s.phase==='fight')assert(C.validRun(s),[a,t,w,i]);
  }
  if(s.stats.formations)forms++;
  plans+=s.stats.formations||0;calls+=s.stats.alarms||0;seal+=s.smith.unsealed+s.smith.missed;
 }
 assert(forms>=72&&plans&&calls&&seal&&active,'exercise all layers');
 assert.equal(commands+overt+surges,0,'conflicting instructions');
 console.log('PASS 120 encounters with 5 gear levels '+JSON.stringify({forms,plans,calls,seal,active,commands,overt,surges}));
}
function localPrompt(){
 const s=scene(5),p=s.p;Object.assign(p,{x:518,y:312,guard:0,guardCd:0,guardQueue:0,evading:0,immune:0});
 const eta=C.guardWindow(s),tick=()=>C.guardPrompt(s),e={id:28,hp:240,slow:0};s.enemies=[e];s.shots=[];s.zones=[];
 const z=e.move={shape:'disc',x:p.x-190,y:p.y,r:99,life:eta,max:55,kind:'hit'};e.slow=0;
 assert(C.parryCue(s,e).ready);assert(!tick(),'wrong lane');
 z.x=p.x;assert(tick());z.life=eta+1;assert(!tick());z.life=eta;
 p.guardCd=7;assert(tick());z.life=5;assert(!tick());
 p.guardCd=0;p.guardQueue=3;assert(!tick());p.guardQueue=0;p.guard=5;assert(!tick());p.guard=0;
 e.move=null;s.zones.push({...z,x:p.x,owner:0});assert(tick());s.zones[0].cancelled=true;assert(!tick());s.zones=[];
 const v=s.road.room.volley={x:p.x-62,y:p.y,shape:'rays',a:0,life:5,max:52,count:1,speed:8,kind:'shoot'};
 assert(tick(),'tower');v.a=Math.PI;assert(!tick());s.road.room.volley=0;
 const b={x:p.x-91,y:p.y,r:9,a:0,speed:8,life:100,owner:-15,projectile:true};s.shots.push(b);
 assert(tick());b.a=Math.PI/2;assert(!tick());b.a=0;
 p.immune=18;p.volley133=18;assert(!tick(),'arrow already covered');
 p.immune=0;p.volley133=0;b.friendly=true;assert(!tick());
 console.log('PASS guard prompt timing, lane, buffered block, tower, projectile and miss');
}
function guardSamples(){
 // At the rising edge of a prompt, run two identical snapshots through the
 // same impact window. The second copy issues exactly one block input.
 let prompts=0,threats=0,parries=0,protectedCount=0,arrows=0,returned=0,after=0;
 for(let a=0;a<6;a++)for(let weapon of [0,4,8,11])for(let diff=0;diff<4;diff++){
  const s=scene(a,diff,weapon,61+weapon+diff);
  let prev=false;
  for(let i=0;i<6500&&s.phase==='fight';i++){
   const ok=C.guardPrompt(s);
   if(ok&&!prev&&!s.freeze){
    const block=copy(s),idle=copy(s),room=block.road.room,goal=room.n;
    const incoming=room.m==='v'&&block.shots.some(b=>b.returnTrial&&C.arrowEta(b,block.p)<=C.guardWindow(block));
    const end=s.tick+C.guardWindow(s)+3;
    for(let n=0;n<90&&idle.phase==='fight'&&idle.tick<end;n++)C.step(idle,{});
    for(let n=0;n<90&&block.phase==='fight'&&block.tick<end;n++)C.step(block,{guard:n===0});
    const stopped=block.stats.parries>(s.stats.parries||0);
    prompts++;if(stopped)parries++;
    if(incoming){
     arrows++;
     if(room.n>goal||room.m!=='v')returned++;
    }
    if(idle.roomHits>s.roomHits&&!C.Tactics.FLOORS.includes(idle.cause)){
     threats++;
     if(stopped)protectedCount++;
     if(block.roomHits>s.roomHits){
      // Ground hazards and follow-ups can connect after a successful parry.
      assert.notEqual(block.cause,idle.cause,'same attack got through at '+[a,diff,weapon,s.tick]);
      after++;
     }
    }
   }
   prev=ok;C.step(s,pilot(C,s));
  }
 }
 assert(threats>800&&arrows>70&&parries>900);
 assert.equal(protectedCount,threats);assert.equal(returned,arrows);
 console.log('PASS paired guard prompts '+JSON.stringify({prompts,threats,protectedCount,arrows,returned,parries,after}));
}
drill();saves();pairs();response();field();relays();layered();localPrompt();guardSamples();
