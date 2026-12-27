'use strict';
// Offline deterministic campaign, controller, parry and dual-profile tests.
// Run with node tools/check-road.cjs [--sweep] from the source folder.
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const C=require('../crane-core.js'),R=C.Road,S=require('../crane-vault.js');
const {pilot,play}=require('./road-pilot.cjs');
const copy=x=>JSON.parse(JSON.stringify(x));
const all=S.blank();all.journal.stars.fill(7);
const quick=(steps='lfb',area=0,diff=0,law=0)=>R.start({kind:2,code:R.code({steps,area,rival:area,diff,law})},all.journal);
const nextFrame=(s,c={})=>{while(s.freeze>0)C.step(s);C.step(s,c)};
const check=(n,fn)=>{try{fn();console.log('PASS',n)}catch(e){console.error('FAIL',n);throw e}};
const fixtures=[];
check('campaign topology, optional routes, week rollover, safe challenge codes',()=>{
  const j=R.journal();
  assert.equal(R.MISSIONS.length,36);assert.equal(new Set(R.MISSIONS.map(m=>m.steps)).size,36);
  assert.equal(R.MISSIONS.reduce((n,m)=>n+m.steps.length,0),274);
  for(const m of R.MISSIONS){
    assert(m.steps.length>=5&&m.steps.length<=10&&[...m.steps].every(k=>R.OBJECTIVES[k]));
    assert.equal(m.steps.endsWith('k'),m.node===5);
  }
  assert.equal(R.TASKS.length,14);
  assert(R.open(j,0));assert(!R.open(j,1));assert(!R.open(j,35));assert.throws(()=>R.start({id:35},j));
  j.stars[0]=1;assert(R.open(j,1)&&R.open(j,2)&&!R.open(j,3));
  j.stars[2]=5;assert(R.open(j,3));assert.equal(R.bonus(j,5),2);
  j.stars[1]=1;assert.equal(R.bonus(j,5),3);
  assert.equal(R.week(Date.UTC(2026,11,27,16)),R.week(Date.UTC(2026,11,27,15,59))+1);
  assert.deepEqual(R.weekly(2900),R.weekly(2900));
  for(const raw of ['','HR-0063-FF','HR-0063-FFKK','HR-6014-ABC','HR-0010-<SCRIPT>','HR-1161-TTKB','HR-0010-BBBBBBBBB','HR-7777-BVC','HR-1111-XX Z','HR-0000-ABFK?'])assert.equal(R.decode(raw),null);
  for(const k of R.TASKS){
    assert(R.decode('HR-5563-BB'+k));
    const r=R.decode('HR-5563-'+k+'qk');assert(r&&r.area===5&&r.steps[0]===k);
    assert.equal(R.code(r),'HR-5563-'+k.toUpperCase()+'QK');
  }
});
function drill(diff=0){
  const s=C.spar121({type:0,diff});s.next=1;C.step(s);
  const e=s.enemies[0];e.spawn=e.cd=e.hit=0;
  return [s,e];
}
check('four parry windows, early press, no-input hit, arrow travel, queue, interruption',()=>{
 for(let diff=0;diff<4;diff++){
  for(const ahead of [0,7,10,null]){
    const [s,e]=drill(diff),p=s.p,full=C.guardWindow(s);
    assert.equal(C.guardTime(s),[31,28,26,24][diff]);
    e.move={shape:'disc',x:p.x,y:p.y,r:120,damage:14,parryable:false,max:52,life:52,name:'重劈',kind:'hit'};
    let last=-1,called=false;
    while(e.move){
      const q=C.parryCue(s,e);
      assert(q.fill>=last&&q.fill<=1);
      assert.equal(q.fill===1,q.eta<=full);
      assert.equal(q.ready,q.fill===1);last=q.fill;
      const press=ahead!==null&&q.eta===full+ahead;
      called||=press;C.step(s,{guard:press});
    }
    assert.equal(called,ahead!==null);
    assert.equal(s.stats.parries,+(ahead!==null&&ahead<=7));
    assert.equal(s.roomHits,ahead===null||ahead>8?1:0);
  }
  const [s,e]=drill(diff);s.p.x=347;s.p.y=330;e.x=781;e.y=330;
  e.move={shape:'rays',x:781,y:330,a:Math.PI,speed:7,count:1,spread:0,max:49,life:49,damage:13,parryable:true,name:'箭',kind:'shoot'};
  let seen=false,progress=0;
  for(let i=0;i<118;i++){
    const z=C.parryCue(s,e);
    if(!seen&&z){
      assert(z.fill+.02>=progress,'flight cue jumped backwards');progress=z.fill;
      if(z.ready){seen=true;assert(z.z.projectile);assert(s.shots.length)}
    }
    C.step(s,{guard:seen&&!s.p.guard});
    if(s.stats.parries)break;
  }
  assert(seen&&s.stats.parries===1);assert(s.shots.some(b=>b.friendly));
  const [b]=drill(diff);b.p.guardCd=7;
  C.step(b,{guard:true});assert(b.p.guardQueue);for(let k=0;k<6;k++)C.step(b);
  assert(b.p.guard>0&&!b.p.guardQueue);
  const [a]=drill(diff);a.freeze=3;C.step(a,{guard:true});nextFrame(a);assert(a.p.guard>0);
 }
});
check('lamp cannot collect a coin underfoot, true crossing, reflection and double pad',()=>{
 const s=quick('fpb'),p=s.p,q=s.road.room;
 const coin=q.objs[0];Object.assign(p,{x:coin.x,y:coin.y});
 C.step(s,{lamp:true});C.step(s,{lamp:true});
 assert(coin.hp>0);
 p.x=coin.x-85;p.y=coin.y;q.cd=0;C.step(s,{lamp:true});
 p.x=coin.x+85;
 s.shots.push({x:coin.x,y:coin.y,a:0,r:6,life:100,damage:8,owner:987,struck:[],speed:5,projectile:true});
 C.step(s,{lamp:true});assert.equal(coin.hp,0);assert(s.shots[0].friendly);assert.equal(s.road.returnShots,1);
 const v=quick('plb'),pair=v.road.room;
 Object.assign(v.p,pair.objs[0]);C.step(v,{lamp:true});
 v.p.x=pair.objs[1].x;v.p.y=pair.objs[1].y;
 for(let t=0;t<14;t++)nextFrame(v);
 assert.equal(pair.n,1);assert.equal(pair.cd,0);
});
check('boss pressure follows play, screen only blocks front, counter / flank move breaks response',()=>{
 for(let k=0;k<6;k++){
   const [s,e]=drill();e.type=6;e.x=240;e.y=324;e.spawn=0;
   s.p.y=324;s.p.x=862;e.roadSkin=k+6;
   for(let i=0;i<150;i++)R.challenge(s,e);
   assert((e.move||s.zones.some(z=>z.peg))&&e.duel.casts===1);assert.equal(s.stats.counters,1);
   const z=copy(e.move||s.zones.find(v=>v.peg));s.p.x=520;s.p.y=180;assert.deepEqual(e.move||s.zones.find(v=>v.peg),z);
   e.duel.screen=90;e.duel.axis=0;
   const b={friendly:true,x:372,y:324,life:80,a:Math.PI,source:'basic'};
   assert.equal(R.screen(s,b,{x:385,y:324}),true);
   assert.equal(R.screen(s,{...b,life:5,x:110},{x:82,y:324}),false);
   assert.equal(R.screen(s,{...b,life:5,source:'return'},{x:385,y:324}),false);
   assert.equal(R.screen(s,{...b,life:5},{x:373,y:324}),false);
   e.duel.window=60;e.duel.spot={x:310,y:300};Object.assign(s.p,e.duel.spot);R.challenge(s,e);
   assert.equal(s.stats.flanks,1);assert(!e.duel.screen&&!e.move&&e.stun>0);
 }
 const [d,f]=drill();f.type=7;Object.assign(f,{x:d.p.x+77,y:d.p.y});
 for(let i=0;i<575;i++){d.stats.attacks++;R.challenge(d,f)}
 assert.equal(f.duel.casts,0);
});
check('tactical captains and each sovereign have distinct, locked tells',()=>{
 const names=new Set();
 for(let i=0;i<12;i++){
   const [s,e]=drill(1);e.roadSkin=i;e.type=i>=6?[6,7,6,7,8,8][i-6]:i;e.attackIndex=0;e.fury=0;e.step=0;
   s.observe121={still:0,vx:1,vy:0,miss:0};
   const own=new Set();
   for(let j=0;j<15;j++){
     e.x=s.p.x+(j%4<2?100:290);e.y=s.p.y;
     R.prepare(s,e);const z=e.move;
     assert(z?.name&&z.life>=24&&z.life===z.max);assert(z.shape);
     own.add(z.name);names.add(z.name);
   }
   assert(own.size>=(i>=6?5:3),'too few moves for '+i);
 }
 assert(names.size>=48);console.log('Distinct opening moves',names.size);
});
check('disposable bouts, both starts, seven remote lessons, close and pressure boundary',()=>{
 for(let i=0;i<12;i++)for(const far of [true,false]){
   const s=R.spar({foe:i,far,weapon:i%5,diff:i%4});
   assert(!C.validRun(s));
   for(let j=0;j<13;j++)C.step(s,{});
   assert.equal(s.enemies.length,1);const e=s.enemies[0];
   assert.equal(e.roadSkin,i);assert.equal(C.distance(s.p,e)>400,far);
   assert(R.status(s).includes(i>=6?R.LORDS[i-6][0]:R.CAPTAINS[i][0]));
 }
 for(let focus=0;focus<7;focus++){
   for(const weapon of [0,1,2,3,4]){
     const s=R.spar({foe:6+focus%6,far:true,focus,weapon});
     for(let j=0;j<50;j++)C.step(s,{});
     const e=s.enemies[0];assert.equal(e.duel.kind,focus);assert.equal((e.move||s.zones.find(z=>z.peg)).name,R.COUNTERS[focus][0]);
     for(let j=0;j<91;j++)C.step(s,{});
     if(focus===4)assert(s.enemies.length>1);
     if(focus===1)assert(e.duel.screen>0);
   }
 }
 const near=R.spar({foe:8,weapon:4,focus:1,far:false});
 for(let i=0;i<52;i++)C.step(near,{held:true,attack:true});
 assert.equal(near.stats.counters||0,0);
 assert.throws(()=>R.spar({foe:12}));assert.throws(()=>R.spar({foe:2,focus:1}));
 const t=quick('tbg');t.bounty=true;R.setup(t);
 for(let i=0;i<32;i++)C.step(t);
 assert.equal(t.road.room.tethers.length,2);assert.equal(t.enemies.length,3);
});
check('camped shots, circling, direction changes, standard escape, parry and lamp cuts',()=>{
 for(const focus of [2,6])for(const action of ['outside','inside','guard','disarm','lamp']){
   const s=R.spar({foe:9,far:true,focus,weapon:3});
   for(let k=0;k<45;k++)C.step(s,{});
   const e=s.enemies[0],z=s.zones.find(v=>v.peg);
   assert(z);assert(C.inside(z,s.p));assert(!C.inside(z,e));
   if(focus===6)assert(!C.inside(z,C.offset(z,z.a-z.arc-.19,350)));
   if(action==='inside')Object.assign(s.p,C.offset(z,z.axis,71));
   if(action==='disarm')Object.assign(s.p,z.peg);
   if(action==='lamp'){
     const p=C.offset(z.peg,z.axis+Math.PI/2,120);
     Object.assign(s.p,C.offset(z.peg,z.axis-Math.PI/2,120));
     s.road.room.lamp={x:p.x,y:p.y,life:230};
   }
   const original=copy(z.peg);
   for(let k=0;k<200&&!z.cancelled&&z.life>0;k++){
     const cue=C.parryCue(s,e);assert(cue);
     C.step(s,{guard:action==='guard'&&cue.ready&&!s.p.guard,lamp:action==='lamp'&&!k});
     assert.deepEqual(z.peg,original);
   }
   assert.equal(s.roomHits,action==='outside'?1:0);
   if(action==='guard')assert(s.stats.parries>0);
   if(action==='lamp'||action==='disarm'){assert(z.cancelled);assert.equal(s.stats.unpins,1)}
 }
 for(const dist of [0,1,2,3]){
   const [s,e]=drill(dist);s.road=R.start({id:0}).road;
   s.road.rune=1;s.road.room.lamp={x:e.x,y:e.y,life:400};e.slow=5;
   e.move={shape:'disc',x:s.p.x,y:s.p.y,r:105,damage:14,parryable:false,max:49,life:49,name:'重劈',kind:'hit'};
   const initial=C.parryCue(s,e).eta;
   let t=0,sent=false;
   while(e.move&&t<140){
     const q=C.parryCue(s,e);const use=q.fill===1&&!sent;
     C.step(s,{guard:use});sent||=use;t++;
   }
   assert.equal(t,initial);assert.equal(s.stats.parries,1);assert.equal(s.roomHits,0);
 }
 for(const way of ['orbit','reverse','stand','stream']){
   const s=R.spar({foe:6,far:true});s.next=1;C.step(s);const e=s.enemies[0];
   Object.assign(e,{x:290,y:330,cd:800,spawn:0});Object.assign(s.p,{x:648,y:330});
   s.observe121={vx:0,vy:0,still:0};
   for(let t=0;t<150&&!e.duel?.casts;t++){
     if(way==='orbit'||way==='reverse')s.observe121.vy=way==='reverse'&&t%20>9?-3:3;
     if(t===4||t===42||t===79)s.stats.attacks++;
     if(way==='stream'&&[13,26,39,52,65].includes(t)){
       s.tick=t;
       R.screen(s,{friendly:true,life:110,x:420,y:330,a:Math.PI,source:'basic'},{x:433,y:330});
     }
     R.challenge(s,e);
   }
   assert.equal(e.duel.kind,way==='orbit'?6:way==='stream'?1:2,way);
 }
});
check('defeat, checkpoint retries, fixed difficulty, separate records and exactly-once settlement',()=>{
 const d=S.blank();const old=d.run=C.create({mode:2,weapon:2,diff:1,seed:17});
 const s=d.journal.run=R.start({id:0,diff:1},d.journal);
 const v=quick('gbl');v.road.room.fire=1;v.p.x=120;v.p.y=180;
 v.next=1;C.step(v);Object.assign(v.enemies[0],v.road.room.home,{spawn:0});
 for(let t=0;t<6;t++)C.step(v);assert.equal(v.phase,'lost');assert.equal(v.cause,'灯火熄灭');
 for(let i=0;i<2;i++){
   s.phase='lost';s.p.hp=0;s.road.hits=20;s.elapsed+=99;
   assert(R.retry(s));assert.equal(s.phase,'fight');assert.equal(s.p.hp,s.p.max);
 }
 s.phase='lost';s.p.hp=0;assert(!R.retry(s));S.finish(d,s);
 assert(!d.journal.run);assert.deepEqual(d.run,old);assert.equal(s.road.used,2);
 assert.equal(s.elapsed,198);assert.equal(s.road.hits,20);
 const saved=JSON.stringify(d);S.finish(d,s);assert.equal(JSON.stringify(d),saved);
 const w=R.start({kind:1,week:2687,diff:3});assert.equal(w.diff,1);
 const a=S.normalize({...d,journal:{stars:[3,6,1001],edit:'<bad>',run:{road:{}}}});
 assert(!a.journal.run);assert.deepEqual(a.journal.stars.slice(0,3),[3,0,0]);assert(C.validRun(a.run));
});

check('live JSON continuation in every kind of encounter and every boss transition',()=>{
 const seen=new Set();let interludes=0;
 for(const m of R.MISSIONS.filter(k=>k.id<4||k.node===5)){
   const s=R.start({id:m.id,weapon:m.area%5,law:m.id%7,seed:13},all.journal);
   let marker='',count=0;
   for(let i=0;i<66000;i++){
     if(s.phase==='pick'){
       assert(C.validRun(s));assert(C.reroll(s)||!s.rolls);
       assert(C.pick(s,s.choices[s.choices.length-1],false));continue;
     }
     if(s.phase==='lost'&&count++<2){assert(R.retry(s));continue}
     if(s.phase!=='fight')break;
     const q=s.road.room,mk=s.cleared+q.m+(q.guardian?.fury||0);
     if(s.roomTime>33&&mk!==marker){
       marker=mk;seen.add(q.m);if(q.guardian)interludes++;
       const clone=copy(s);assert(C.validRun(clone));
       const j=R.journal({...all.journal,run:clone},C.validRun);
       assert(j.run);const before=R.status(s);
       for(let t=0;t<77&&s.phase==='fight';t++){
         const c=pilot(C,s);C.step(s,c);C.step(j.run,copy(c));
       }
       assert.equal(JSON.stringify(s),JSON.stringify(j.run),before);
     }else C.step(s,pilot(C,s));
   }
   assert.equal(s.phase,'won',m.name+' '+s.road.room.m);
 }
 assert.equal(seen.size,15);assert.equal(interludes,12);
});
check('chapter progression and separate archive without using unlock shortcuts',()=>{
 const d=S.blank();const classic=d.run=C.create({seed:81,diff:1,weapon:2});
 const o=JSON.stringify(classic);
 for(const m of R.MISSIONS){
   assert(R.open(d.journal,m.id));const result=play(C,R,S,{id:m.id,weapon:m.id%5,rune:m.id?Math.min(5,Math.floor((m.id-1)/6)):0},d,{save:true});
   assert.equal(result.phase,'won',JSON.stringify(result));assert.equal(JSON.stringify(d.run),o);
   assert.equal(d.journal.wins,m.id+1);assert(R.beaten(d.journal,m.id));assert(!d.journal.run);
 }
 assert.equal(R.count(d.journal),36);assert.equal(R.bosses(d.journal),6);assert.equal(d.journal.ending,3);
 const full=S.normalize(copy(d));assert.equal(R.count(full.journal),36);assert.equal(full.conquests,0);
 for(const opts of [{kind:1,week:2941},{kind:2,code:'HR-3210-FDVCXPTK'},{kind:3}]){
   const result=play(C,R,S,opts,full,{save:true});
   assert.equal(result.phase,'won',JSON.stringify(result));assert.equal(R.count(full.journal),36);
 }
 assert.equal(full.journal.week,2941);assert(full.journal.night>0&&full.journal.best[0]>0);
 const s=R.start({id:0},full.journal);
 s.phase='won';s.cleared=5;s.road.hits=99;s.elapsed=80;assert.equal(R.merit(s),3);
 s.elapsed=1e6;s.road.hits=0;assert.equal(R.merit(s),5);
 s.road.used=1;assert.equal(R.merit(s),1);
});

check('portable progress merges equipment and milestones without replacing live saves',()=>{
 const code=fs.readFileSync(path.join(__dirname,'../crane-solo.js'),'utf8');
 const marker=code.indexOf('window.CraneTravel=');
 assert(marker>0);
 const travel=new Function('window',code.slice(marker)+';return window.CraneTravel;')({CraneVault:S,CraneCombat:C});
 const d=S.blank(),t=S.blank();
 d.journal.run=R.start({id:0});d.run=C.create({seed:317});t.run=C.create({seed:681});
 d.journal.stars[0]=3;d.journal.times[0]=852;t.journal.stars[0]=5;t.journal.times[0]=713;
 d.journal.oaths[0]=4;t.journal.oaths[0]=8;t.journal.stars[1]=7;
 t.journal.stars[2]=7;t.journal.stars[3]=7;t.growth.rank[29999]=7;d.growth.rank[29891]=6;
 t.growth.xp=39;t.journal.seen=48;d.journal.seen=5;
 const x=copy(travel.portable(t)),src=copy(d);
 assert(!x.run&&!x.journal.run&&x.format==='HELU1');
 const {out}=travel.merge(d,x);
 assert.equal(out.journal.stars[0],7);assert.equal(out.journal.oaths[0],12);
 assert.equal(out.journal.times[0],713);assert.equal(out.journal.seen,53);assert(out.journal.pages&1);
 assert.equal(out.growth.rank[29999],7);assert.equal(out.growth.rank[29891],6);
 assert.equal(out.run,d.run);assert.equal(out.journal.run,d.journal.run);assert.equal(out.growth.xp,39);
 assert.deepEqual(copy(d),src);
 assert.throws(()=>travel.merge(d,{...x,run:{}}));assert.throws(()=>travel.merge(d,{...x,format:'..'}));
 assert.throws(()=>travel.merge(d,{...x,journal:{...x.journal,stars:[1]}}));
 const q=travel.merge(out,x);
 assert.equal(q.out.growth.rank[29999],7);assert.equal(q.out.growth.xp,39);
 const spar=R.spar({foe:7});spar.phase='won';S.tally(d,spar);S.finish(d,spar);assert.deepEqual(copy(d),src);
});
if(fs.existsSync(path.join(__dirname,'../union119.js')))check('two-way profile merge, campaign and classic isolation, terminal save and sparse gear',()=>{
 const {combine}=require('../union119.js');
 const profile=v=>({ts:1,pid96:'1234000012340000',profile:{unlockedIds:[0,2,4],level:1,exp:0,modes119:{edge:v}},matches:[],plays:[]});
 const a=S.blank(),b=S.blank();a.journal.updated=139;b.journal.updated=170;
 a.journal.stars[0]=3;b.journal.stars[0]=5;
 a.journal.stars[1]=3;b.journal.stars[2]=7;
 a.journal.scores[0]=560;b.journal.scores[0]=661;
 a.journal.times[0]=930;b.journal.times[0]=724;a.journal.times[1]=754;
 a.journal.oaths[0]=1;b.journal.oaths[0]=8;
 a.journal.week=154;b.journal.week=155;a.journal.night=995;b.journal.night=500;
 a.journal.seen=1;b.journal.seen=16;a.growth.rank=[2,3];b.growth.rank={1:1,29999:4};
 const classic=C.create({seed:289});a.run=classic;
 a.journal.run=R.start({id:0});b.journal.run=null;
 const verify=(x,y)=>{
   const d=combine(null,profile(x),profile(y)).profile.modes119.edge;
   const j=d.journal;
   assert.equal(d.run.seed,289);assert.equal(j.seen,17);assert.equal(j.oaths[0],9);
   assert.deepEqual(j.stars.slice(0,3),[7,3,7]);assert.equal(j.times[0],724);assert.equal(j.times[1],754);
   assert.equal(j.scores[0],661);assert.equal(j.night,500);assert.equal(j.week,155);
   assert.equal(d.growth.rank[1],3);assert.equal(d.growth.rank[29999],4);return j;
 };
 assert.equal(verify(a,b).run,null);assert.equal(verify(b,a).run,null);
 b.journal.run=R.start({id:2},b.journal);assert.equal(verify(b,a).run.road.id,2);assert.equal(verify(a,b).run.road.id,2);
 const legacy=copy(a);delete legacy.journal;
 const g=combine(null,profile(b),profile(legacy)).profile.modes119.edge;
 assert.equal(g.journal.run.road.id,2);assert.equal(g.run.seed,289);
});
if(process.argv.includes('--sweep'))check('five starting weapons × 36 campaign levels on 初行',()=>{
 for(let weapon=0;weapon<5;weapon++){
   let ticks=0,kills=0,counters=0,hit=0,retry=0;
   for(const m of R.MISSIONS){
     const v=play(C,R,S,{id:m.id,weapon},all);
     assert.equal(v.phase,'won',JSON.stringify(v));
     ticks+=v.t;kills+=v.kills;counters+=v.counter;hit+=v.hits;retry+=v.retries;
   }
   console.log(C.WEAPONS[weapon].name,{missions:36,simulationSeconds:ticks,kills,counters,hit,retry});
 }
});

if(process.argv.includes('--pressure'))check('paired boss encounters at four distances with one controller per comparison',()=>{
 // Compare identical controllers and boss fixtures. Only the response routine
// is disabled for the control arm. Interludes use the objective pilot for both.
function duelStats(C,R,S,strategy,w,type,diff=0,seed=1732,defend=false,maxFrames=4900){
  const plus=type>=9,entry=type-9;
  const d=S.blank();d.journal.stars.fill(7);
  const s=plus?R.start({kind:3,weapon:w,diff,seed},d.journal):C.spar121({weapon:w,diff,seed,type});
  if(plus){s.cleared=entry;R.setup(s);s.rng=C.seedFor(seed,entry)}
  else {delete s.spar121;s.objects=[]}
  let outside=0,frames=0,farFire=0,count=0,impact=0;
  const cast=new Set(),newMoves=new Set();
  for(let i=0;i<maxFrames&&s.phase==='fight';i++){
    const boss=s.enemies.find(e=>e.type>=6);
    if(boss){
      frames++;
      if(boss.duel?.kind>=0)cast.add(boss.duel.kind);
      if(boss.move)newMoves.add(boss.move.name);
      if(C.distance(boss,s.p)>269)outside++;
    }
    const c=pilot(C,s,s.road?.room.guardian?'smart':strategy);
    if(strategy==='range'&&boss&&!s.road?.room.guardian){
      const p=s.p,d=C.distance(boss,p),theta=C.angle(boss,p);
      const aim=[303,344,381,445][Math.floor(seed/797)%4],side=seed%2?1:-1;
      if(w!==3||aim<410){
        const v=Math.max(-1,Math.min(1,(aim-d)/90));
        c.x=side*-Math.sin(theta)+v*Math.cos(theta);c.y=side*Math.cos(theta)+v*Math.sin(theta);
        if(p.x>992&&c.x>0||p.x<128&&c.x<0)c.x*=-.46;
        if(p.y>488&&c.y>0||p.y<176&&c.y<0)c.y*=-.46;
      }
    }
    if(defend&&s.phase==='fight'&&!s.freeze&&!s.p.guard&&s.p.immune<=4){
      const threat=s.enemies.some(e=>{const v=C.parryCue(s,e);return v&&v.eta<=10&&(v.shot||C.inside(v.z,s.p))})||
        s.zones.some(v=>!v.cancelled&&!v.good&&v.life<=10&&C.inside(v,s.p))||s.shots.some(b=>!b.friendly&&C.arrowEta(b,s.p)<11);
      if(threat&&!s.p.guardCd){c.guard=true;c.attack=c.held=false;c.art=false}
    }
    const old=s.p.hp;C.step(s,c);
    if(s.p.hp<old){impact++;if(boss&&C.distance(boss,s.p)>269)farFire++}
  }
  return {type,w,phase:s.phase,kinds:[...cast],sweeps:s.stats.sweeps||0,pressure:s.stats.counters||0,marks:s.stats.flanks||0,far:Math.round(100*outside/Math.max(frames,1)),hp:s.p.hp,t:Math.round(s.elapsed/60),impact,farFire,guard:s.stats.parries,moves:newMoves.size};
}
function pressureStudy(C,R,S,rounds=4){
 const response=R.challenge,rows=[];
 for(const mode of ['free','active','guard']){
   try{
     if(mode==='free')R.challenge=()=>{};
     const row={mode,tests:0,clears:0,impact:0,longHits:0,pressure:0,parries:0,openings:0,sweeps:0};
     const perWeapon=[0,0,0],perBoss=Array.from({length:9},()=>0);
     for(let n=0;n<rounds;n++)for(let w=2;w<5;w++)for(let type=6;type<=14;type++){
       const st=duelStats(C,R,S,'range',w,type,0,1732+797*n,mode==='guard');
       row.tests++;row.impact+=st.impact;row.longHits+=st.farFire;row.pressure+=st.pressure;row.sweeps+=st.sweeps;row.parries+=st.guard;row.openings+=st.marks;
       if(st.phase==='won'||st.phase==='pick'){row.clears++;perWeapon[w-2]++;perBoss[type-6]++}
     }
     rows.push({...row,perWeapon,perBoss});
   }finally{R.challenge=response}
 }
 return rows;
}
 const rows=pressureStudy(C,R,S,4);
 console.log(JSON.stringify(rows));
 const [control,active,guard]=rows;
 assert.equal(control.tests,108);assert.equal(active.tests,108);assert.equal(guard.tests,108);
 assert.equal(control.pressure,0);assert(active.sweeps>0&&active.pressure>active.sweeps);
 assert(active.longHits>control.longHits);assert(active.clears<control.clears);assert(guard.clears>active.clears);
});
