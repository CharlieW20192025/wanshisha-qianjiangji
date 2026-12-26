'use strict';
// 同一份序列化战局分岔，测试躲避、截断和放任蓄力的实战结果。
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const C=require('../crane-core.js'),T=require('../star93.js'),S=require('../rift-sim110.js');
const clone=x=>JSON.parse(JSON.stringify(x));
function blade(){
 for(let diff=0;diff<4;diff++){
  const s=C.create({diff,seed:314159});
  for(let f=0;f<31;f++)C.step(s,{});
  assert.equal(s.enemies.length,3+diff);
  if(!diff){assert(!s.order121);continue}
  const chief=C.captain121(s);assert(chief);
  for(const e of s.enemies)e.cd=600;
  s.p.hp=s.p.max=999;
  const phases=new Set();
  let parry=null,eye=null;
  for(let f=0;f<260;f++){
   C.step(s,{});
   for(const z of s.zones)if(z.order121){
    phases.add(z.shape+z.ordinal121);
    if(z.ordinal121===1&&z.life===3)parry=clone(s);
    if(z.ordinal121===3&&z.life===1)eye=clone(s)
   }
   assert(C.validRun(clone(s)))
  }
  assert.deepEqual([...phases],['lane1','lane2','ring3'].slice(0,diff));
  assert(parry&&C.orderHint121(parry).includes('金线'));
  assert.equal(parry.zones.filter(z=>z.order121).length,diff===1?1:2);
  C.step(parry,{guard:true});C.step(parry,{});C.step(parry,{});
  assert.equal(parry.stats.ordersBroken,1);assert(!parry.order121);
  assert(!parry.zones.some(z=>z.order121));
  assert(parry.enemies.some(e=>e.routed121>0));
  if(diff===3){
   assert(eye);const ring=eye.zones.find(z=>z.ordinal121===3);
   const safe=clone(eye),far=clone(eye);
   for(const q of [safe,far]){
    q.p.immune=q.p.evading=q.p.hit=0;
    q.p.y=ring.y;q.p.x=ring.x+(q===far?190:0)
   }
   C.step(safe,{});C.step(far,{});assert(safe.p.hp>far.p.hp)
  }
 }
 for(const practice of [true,'dojo']){
  const a=C.create({practice,diff:3});for(let j=0;j<160;j++)C.step(a,{});
  assert(!a.order121)
 }
}
function convoy(){
 const map=T.mapFor(0),m=T.newProfile();m.fleetTier=3;
 const g=T.game(m);g.phase='live';g.wave=1;g.queue=T.wavePlan(g,1);
 assert.deepEqual(g.queue.slice(0,3).map(e=>e.drill121),[2,1,3]);
 let jump;
 for(let i=0;i<1800;i++){
  T.tick(g,map,1/60);
  const ship=g.enemies.find(e=>e.jump121>0);
  if(ship){jump=ship;break}
 }
 assert(jump&&jump.to121>jump.d);assert(g.enemies.some(e=>e.escort121>0));
 const blocked=clone(g),go=clone(g),id=jump.uid;
 const ship=run=>run.enemies.find(e=>e.uid===id);
 ship(blocked).slow=1;ship(blocked).slowPower=.36;
 for(const a of [go,blocked])for(let i=0;i<122;i++)T.tick(a,map,1/60);
 assert(ship(blocked).done121&&ship(blocked).vuln>0);
 assert(ship(go).done121&&ship(go).d>=jump.to121&&ship(go).d>ship(blocked).d+100);
 const killed=clone(g);for(const a of killed.enemies)if(a.drill121===2)a.hp=0;
 killed.queue=[];T.tick(killed,map,1/60);assert(!killed.enemies.some(e=>e.escort121));
 for(let i=0;i<4;i++){
  m.fleetTier=i;const trial=T.game(m,0,2,123);
  assert(T.wavePlan(trial,1).every(e=>e.id===123&&!e.drill121));
  for(const level of [0,6,17,47])for(const w of [1,4,7,28,129]){
   const q=T.wavePlan(T.game(m,level),w);
   assert(q.every(e=>!(e.big&&e.drill121)&&(e.drill121||0)<=i));
   assert.equal(Math.max(...q.map(e=>e.drill121||0)),i)
  }
 }
}
function outpost(){
 const run=(g,steps=1)=>{for(let i=0;i<steps;i++)S.tick(g)};
 const valid=g=>assert(S.validate(clone({...S.meta(),run:g})));
 const g=S.game({difficulty:3,level:0}),h=g.buildings[0];
 let tower;
 for(let x=h.x-2;x<=h.x&&!tower;x++)for(let y=h.y-1;y<=h.y+1;y++){
  const p=S.ix(x,y);
  if(!S.errorAt(g,'pulse',p)){tower=S.deploy(g,'pulse',p);break}
 }
 assert(tower);S.launch(g);
 const alarm=(r,type)=>r.hazards.find(e=>e.type===type);
 for(let i=0;i<220&&!(alarm(g,'raid121')&&alarm(g,'siege121'));i++)run(g);
 const a=alarm(g,'siege121'),b=alarm(g,'raid121');
 assert(a&&a.source&&b);valid(g);
 assert(Math.hypot(b.x-h.x,b.y-h.y)>=5.5);
 const avoid=clone(g),shield=clone(g),ignore=clone(g);
 const leader=avoid.foes.find(e=>e.uid===a.source);
 assert(leader.gunner121);leader.hp=0;
 assert.equal(S.cast(avoid,2,{x:b.x,y:b.y}),'');
 assert.equal(S.cast(shield,1,{x:a.x,y:a.y}),'');
 run(avoid);assert(!alarm(avoid,'siege121')&&!alarm(avoid,'raid121'));
 for(const r of [ignore,avoid,shield]){run(r,Math.ceil(b.wait/S.STEP)+1);valid(r)}
 const hp=r=>r.buildings.find(u=>u.uid===tower.uid)?.hp||0;
 assert(hp(avoid)>hp(shield)&&hp(shield)>hp(ignore));
 assert(ignore.foes.filter(e=>e.air).length>=avoid.foes.filter(e=>e.air).length+2);
 for(let difficulty=0;difficulty<4;difficulty++){
  const q=S.game({difficulty,level:0});const f=S.wave(q);
  assert.equal(f.some(e=>e.k===3),difficulty>0);
  assert.equal(f.some(e=>e.gunner121),difficulty>=2);
  assert.equal(f.some(e=>e.beacon121),difficulty===3);
  const b=S.game({difficulty,mode:'versus',fog:false,style:0});S.launch(b);
  for(let i=0;i<1800&&b.phase==='live';i++){run(b);if(i%180===0)valid(b)}
  assert(b.duel.attacks>0);valid(b)
 }
}
function names(){
 const html=fs.readFileSync(path.join(__dirname,'../index.html'),'utf8');
 const data=JSON.parse(html.match(/"id":1174,"n":"孙宏祥".{0,140}?"s":(\[.*?\])/)[1]);
 assert(data.every(a=>!a.n.includes('\u6c5f\u5927')));assert.equal(data[2].n,'杏坛宗师');
 assert(html.includes('【杏坛宗师】')&&html.includes('宏学通贯、杏坛宗师与因材施教'));
}
// 用同一敌人复现不同的走位和交锋记录。这里只改战局初值，仍由正式帧循环决策与结算。
function scenario(type,rank=3,seed=42){
 const s=C.create({seed,diff:rank});
 s.waves=[[type]];s.next=1;s.stage=type>=6?(type-6)*3+2:0;
 C.step(s,{});s.order121=null;
 const e=s.enemies[0];
 Object.assign(e,{x:483,y:331,dir:0,step:1,cd:0,spawn:0});
 Object.assign(s.p,{x:565,y:331,hp:1000,max:1000});
 return s
}
function tactics(){
 const all=new Set();
 for(let type=0;type<9;type++){
  const names=new Set();
  for(const d of [70,99,124,151,191,278,362])for(const behavior of ['approach','camp','kite','feint','strafe','shadow'])for(let seed=1;seed<=12;seed++){
   const s=scenario(type,3,seed),e=s.enemies[0],p=s.p,r=s.observe121;
   p.x=e.x+d;r.x=p.x;r.y=p.y;
   if(behavior==='camp')r.still=56;
   if(behavior==='feint'){r.parry=1.1;r.evade=1}
   if(behavior==='strafe')r.vy=3;
   if(behavior==='kite')r.vx=3;
   if(behavior==='approach')r.vx=-3;
   if(behavior==='shadow')s.echo={clip:{v:1,w:0,path:[[0,400,320,0,0,1]],moves:[[74,0,400,320,0,0,0]]},
    time:1,rotate:0,ox:531,oy:320,baseX:400,baseY:320,cos:1,sin:0,guard:0};
   C.step(s,{});
   if(!e.move?.smart121)continue;
   const move=e.move;
   names.add(move.name);all.add(move.name);
   // 变向后，原先画出的预警几何和角度必须固定。
   const lock=({life,...area})=>area,original=clone(lock(move));
   for(let j=0;j<8;j++)C.step(s,{x:-1});
   assert.deepEqual(clone(lock(e.move)),original);
   assert(move.max>=24)
  }
  console.log(C.FOES[type].name,[...names].join('、'));assert(names.size>=3)
 }
 assert.equal(all.size,29);
 for(let type=6;type<=8;type++)for(const rank of [2,3]){
  const s=scenario(type,rank),boss=s.enemies[0];
  boss.hp=Math.floor(boss.max*.3);boss.enraged=true;boss.cd=999;
  const names=new Set();let frozen;
  for(let f=0;f<270;f++){
   C.step(s,{});
   if(s.order121?.final&&!frozen)frozen=clone(s);
   for(const z of s.zones)if(z.order121)names.add(z.name)
  }
  assert.equal(names.size,rank);assert.equal(s.stats.finals,1);
  assert(C.validRun(frozen));assert(!s.order121);
  const match=clone(frozen);
  for(let f=0;f<85;f++){C.step(frozen,{});C.step(match,{})}
  assert.deepEqual(clone(match),clone(frozen));match.order121.x=null;assert(!C.validRun(match))
 }
}


blade();convoy();outpost();names();tactics();
console.log('PASS 四境阵令、金线弹反与安全区、护航及跃迁打断、炮击与空降反制、对抗存档、技能名');

function replies(){
 const one=scenario(0,3,4);one.weapon=2;one.observe121.miss=40;
 C.step(one,{});
 const e=one.enemies[0];assert(e.move.parryable&&e.move.link121,'double ring');
 while(e.move.life>2)C.step(one,{});
 const a=clone(one),b=clone(one);
 C.step(a,{guard:true});C.step(a,{});
 assert.equal(a.stats.parries,1);assert(!a.enemies[0].follow121);
 assert.equal(a.p.draw121-a.tick,120);
 while(a.freeze)C.step(a,{});
 C.step(a,{attack:true,held:true});assert.equal(a.p.charge,21);
 assert.equal(a.p.draw121,0);
 // 不招架会受伤并招致一次追击。第二招必须重新锁定，不能无限递归。
 C.step(b,{});C.step(b,{});
 assert.equal(b.roomHits,1);assert(b.enemies[0].follow121>b.tick);
 for(let i=0;i<35&&!b.enemies[0].move;i++)C.step(b,{y:1});
 const f=b.enemies[0],z=f.move;
 assert(z.reply121&&!z.link121&&!f.follow121);
 assert.equal(z.name,'追身斩');assert(z.max>=24);
 let bursts=0;
 for(let i=0;i<z.max;i++){C.step(b,{});if(!f.move)bursts++}
 assert.equal(bursts,1);assert(!f.follow121);
 for(const q of [a,b])assert(C.validRun(clone(q)));
 const arrow=scenario(1,3,3);Object.assign(arrow.p,{x:821,y:331});
 arrow.observe121.x=821;arrow.observe121.miss=40;
 C.step(arrow,{});const who=arrow.enemies[0];
 assert(who.move.kind==='shoot'&&who.move.link121);
 const name=who.move.name;
 for(let f=0;f<110&&!arrow.shots.length;f++)C.step(arrow,{});
 assert(arrow.shots.length&&arrow.shots.every(t=>t.moveName121===name));
 const second=clone(arrow);
 for(let f=0;f<60&&!arrow.stats.parries;f++){
  C.step(arrow,{guard:arrow.shots.some(b=>C.distance(arrow.p,b)<49)});
  C.step(second,{})
 }
 assert(arrow.stats.parries>0);assert(!who.move?.reply121&&!who.follow121);
 assert.equal(second.cause,name);
}
function readBack(){
 // 水平站位相同，鹰弓先看到玩家向下跑。对比随后折返与匀速通过。
 for(const rank of [2,3]){
  const s=scenario(1,rank,3),p=s.p,r=s.observe121;
  Object.assign(p,{x:739,y:326});Object.assign(r,{x:p.x,y:p.y,vy:3});
  C.step(s,{y:1});const e=s.enemies[0];
  assert(e.move.track121);assert(C.validRun(clone(s)));
  const line=clone(s);
  const guide=e.move.a;
  assert(guide>0);
  while(e.move){
   assert.equal(e.move.a,guide);
   C.step(s,{y:-1});C.step(line,{y:1})
  }
  assert.equal(e.turn121,2);assert(e.watch121>s.tick);
  assert.equal(line.enemies[0].turn121,0);
  // 下一次瞄准只差观察记录。
  const again=scenario(1,rank,3);
  Object.assign(again.p,{x:739,y:326});
  Object.assign(again.observe121,{x:739,y:326,vy:3});
  const ordinary=clone(again);
  Object.assign(again.enemies[0],{watch121:e.watch121,turn121:e.turn121});
  C.step(ordinary,{y:1});C.step(again,{y:1});
  const angle=q=>q.enemies[0].move.a;
  assert(angle(ordinary)>0);assert(angle(again)<angle(ordinary));
  assert.equal(angle(again)<0,rank===3);
  const bad=clone(again);bad.enemies[0].move.track121.vx=null;assert(!C.validRun(bad))
 }
}
function cross(){
 const pair=C.spar121({type:0,diff:3,form:1,seed:98});
 for(let i=0;i<15;i++)C.step(pair,{});
 pair.order121=null;const [a,b,c]=pair.enemies;
 c.cd=300;
 Object.assign(pair.p,{x:600,y:336});
 Object.assign(a,{x:527,y:336,spawn:0,cd:0});
 Object.assign(b,{x:790,y:336,spawn:0,cd:8});
 const same=clone(pair),low=clone(pair);
 same.enemies[1].x=400;low.diff=2;
 for(const q of [pair,same,low])for(let i=0;i<12;i++)C.step(q,{});
 assert.equal(pair.stats.flanks,1);
 assert(!same.stats.flanks&&!low.stats.flanks);
 assert.equal(b.move.name,'交叉箭');assert(!b.move.link121&&b.move.parryable);
 assert.deepEqual(pair.spar121.flank,[0,1]);
 for(let i=0;i<220;i++)C.step(pair,{});
 assert.equal(pair.stats.flanks,1)
}
function sparring(){
 let trials=0;
 for(let type=0;type<9;type++)for(let diff=0;diff<4;diff++)for(let weapon=0;weapon<5;weapon++)for(let form=0;form<3;form++){
   const params={seed:42,type,diff,weapon,form};
   if(form===2&&(diff<2||type<6)){assert.throws(()=>C.spar121(params));continue}
   const s=C.spar121(params);trials++;
   for(let j=0;j<15;j++)C.step(s,{});
   assert.equal(s.enemies.length,form===1?3:1);
   assert.equal(s.enemies[0].type,type);assert.equal(s.weapon,weapon);
   assert.equal(!!s.order121,form===1&&diff>0);
   assert(!C.validRun(clone(s)));
   for(let i=0;i<4800&&s.phase==='fight';i++)C.step(s,{});
   assert.equal(s.phase,'lost',JSON.stringify(params));
   assert(s.roomHits&&s.spar121.names.includes(s.cause)&&s.spar121.last.name===s.cause);
   if(form===2){assert.equal(s.stats.finals,1);assert(s.spar121.names.length>=diff)}
   assert(!C.validRun(clone(s)));
 }
 assert.equal(trials,390);
 const a=C.spar121({weapon:0,diff:0,type:0,form:0});
 for(let i=0;i<17;i++)C.step(a,{});
 a.enemies[0].x=a.p.x+60;a.enemies[0].y=a.p.y;
 for(let i=0;i<200;i++)C.step(a,{simple:true,held:true,attack:true});
 assert.equal(a.phase,'won');assert(!C.validRun(a))
}
replies();readBack();cross();sparring();
console.log('PASS 390 种对练配置、胜败与存档隔离、半弦、反射、打断追击、交叉掩护与预判折返');
