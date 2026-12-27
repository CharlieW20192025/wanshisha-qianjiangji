'use strict';
// node tools/check-input120.cjs  在内存中重现浏览器的鼠标双键序列，并核对各档敌阵和存档。
const assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const C=require('../crane-core.js'),V=require('../crane-vault.js');
const T=require('../star93.js'),S=require('../rift-sim110.js');
const copy=x=>JSON.parse(JSON.stringify(x));
const read=file=>fs.readFileSync(path.join(__dirname,'..',file),'utf8');

function input(){
 const window=new EventTarget(),field=new EventTarget(),log=[];
 const ctx=vm.createContext({window,document:{},localStorage:{getItem:()=>null}});
 vm.runInContext(read('keys90.js'),ctx);
 const reset=window.Keys90.mousePair(field,e=>e.button<=2,(_,bit,down,aborted)=>log.push([bit,down,aborted]));
 function send(type,button,buttons,id=1,pointerType='mouse'){
  field.dispatchEvent(Object.assign(new Event('pointer'+type,{cancelable:true}),{button,buttons,pointerId:id,pointerType}))
 }
 for(const [a,b] of [[1,2],[2,1]]){
  const k=i=>i===1?0:2;
  send('down',k(a),a);
  send('move',k(b),3);
  send('move',-1,3);
  send('move',k(a),b);
  send('up',k(b),0);
  assert.deepEqual(log.splice(0),[[a,true,false],[b,true,false],[a,false,false],[b,false,false]]);
  send('down',k(a),a);
  send('move',k(b),3);
  send('cancel',-1,0,2,'touch');
  assert.equal(log.length,2);
  send('cancel',-1,0);reset();send('up',k(a),0);
  assert.deepEqual(log.splice(0),[[a,true,false],[b,true,false],[1,false,true],[2,false,true]])
 }
 send('down',0,1,2,'touch');send('up',0,0,2,'touch');assert.equal(log.length,0);
 const tag=read('index.html').match(/<script id="game-input-120">([\s\S]*?)<\/script>/);
 assert(tag);
 const surface=new EventTarget();vm.runInNewContext(tag[1],{window:surface});
 const intercepted=(type,props={})=>!surface.dispatchEvent(Object.assign(new Event(type,{cancelable:true,bubbles:true,composed:true}),{composedPath:()=>[surface]},props));
 for(const code of ['F1','F10','F12','BrowserBack','ContextMenu','PageDown','Backspace'])assert(intercepted('keydown',{code}),code);
 for(const code of ['KeyS','KeyF','KeyO','KeyP','Equal','Minus'])assert(intercepted('keydown',{code,ctrlKey:true}),code);
 for(const code of ['ArrowLeft','ArrowRight'])assert(intercepted('keydown',{code,altKey:true}));
 for(const e of [{code:'F5'},{code:'BrowserRefresh'},{code:'F5',ctrlKey:true},{code:'KeyR',ctrlKey:true},{code:'KeyR',metaKey:true,shiftKey:true}])assert(!intercepted('keydown',e));
 for(const type of ['contextmenu','auxclick','dragstart','selectstart','drop','gesturestart'])assert(intercepted(type,{button:2}));
 assert(intercepted('wheel',{ctrlKey:true}));assert(!intercepted('wheel'));
 surface.matches=()=>true;
 for(const code of ['ArrowLeft','Backspace','KeyC','KeyV','KeyA'])assert(!intercepted('keydown',{code,ctrlKey:true}),code);
 assert(!intercepted('selectstart'))
}
function crane(){
 const blank=V.blank();assert.equal(blank.diff,1);assert.equal(blank.mode,4);assert.equal(blank.simple,true);
 const old=copy(blank);delete old.simple;old.diff=2;old.tower=26;
 const restored=V.normalize(old);
 assert.equal(restored.diff,2);assert(restored.simple&&restored.tower===26);
 assert.equal(V.normalize({...old,simple:false}).simple,false);
 assert.deepEqual(C.DIFFICULTY.map((_,i)=>C.troops(i)),[81,100,132,171]);
 assert.equal(C.create({mode:1,diff:3}).diff,1);
 for(const diff of [0,1,2,3]){
  const s=C.create({diff,seed:314159});
  assert(C.validRun(copy(s)));assert.equal(s.waves.length,diff===3?4:3);
  for(let i=0;i<450&&s.phase==='fight';i++){
   C.step(s,{});assert(s.enemies.filter(e=>e.move).length<=C.DIFFICULTY[diff].limit);
   if(i%90===0&&s.phase==='fight')assert(C.validRun(copy(s)))
  }
 }
 const s=C.create({seed:3}),p=s.p;
 const z={shape:'disc',x:p.x,y:p.y,r:20,life:14,max:40,parryable:false};
 s.zones.push(z);assert(C.redAlert(s));
 for(const override of [{parryable:true},{life:15},{good:true},{cancelled:true},{x:p.x+50}]){
  s.zones[0]={...z,...override};assert(!C.redAlert(s))
 }
 s.zones[0]=z;C.step(s,{defend:true});assert(s.p.guard>0&&!s.p.evading);
 const safe=C.create({seed:3});C.step(safe,{defend:true});assert(safe.p.guard>0&&!safe.p.evading);
 for(let weapon=0;weapon<5;weapon++){
  const a=C.create({weapon,practice:'dojo'});
  for(let i=0;i<90;i++)C.step(a,{attack:i===0,held:true,simple:true});
  if(weapon===4){assert(a.p.shotHeld&&a.stats.attacks===0);C.step(a,{});assert(!a.p.shotHeld)}
  else assert(a.stats.attacks>=1)
 }
 const move=(t,f)=>[t,f,400,320,0,0,0];
 const clip={v:1,w:0,path:[[0,400,320,0,0,1]],moves:[move(0,0),move(2,1),move(4,0)]};
 assert(C.validClip(clip));clip.moves.splice(1,1);assert(!C.validClip(clip))
}
function fleets(){
 const old=T.newProfile();delete old.fleetTier;assert.equal(T.game(old).fleetTier,0);
 let hp=0,speed=0,hull=0;
 for(let tier=0;tier<4;tier++){
  const m=T.newProfile();m.fleetTier=tier;
  for(let level=0;level<48;level++){
   const g=T.game(m,level),map=T.mapFor(level);
   for(let w=1;w<=map.waves;w++){
    const wave=T.wavePlan(g,w);assert(wave.length<=56);
    assert(wave.every(e=>Number.isInteger(e.id)&&e.id>=0&&e.id<T.COUNT));
    assert.equal(wave.filter(e=>e.big).length,Number(w===map.waves));
    if(w===map.waves)assert(wave.findIndex(e=>e.big)<wave.length-1)
   }
  }
  const g=T.game(m),map=T.mapFor(0);assert(T.build(g,map,0));T.launch(g);
  assert.equal(g.queue.length,[9,11,14,19][tier]);T.tick(g,map,1/60);
  const leader=g.enemies[0];assert(leader.max>hp&&leader.spd>speed);hp=leader.max;speed=leader.spd;
  assert.equal(T.wavePlan(T.game(m,0,2,7),1).length,7);
  for(let level=0;level<16;level++){
   const q=S.game({level,difficulty:tier});
   const meta={...S.meta(),difficulty:tier,run:q};
   assert(S.validate(copy(meta)));
   S.launch(q);for(let j=0;j<30;j++)S.tick(q);
   assert(S.validate(copy(meta)));
   if(!level){
    assert.equal(S.wave(q,1).length,[9,10,13,17][tier]);
    assert(q.foes[0].max>hull);hull=q.foes[0].max
   }
  }
 }
}
input();crane();fleets();console.log('PASS dual mouse, browser defaults, refresh, saves, combat and four ranks across 48 + 16 maps');
