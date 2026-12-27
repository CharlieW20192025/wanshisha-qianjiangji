/* Run with node tools/check-saga129.cjs. Tests the real campaign rules without a browser. */
'use strict';
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),assert=require('node:assert/strict');
const {combine}=require('../union119.js'),root=path.join(__dirname,'..'),read=file=>fs.readFileSync(path.join(root,file),'utf8');
const nil=()=>{},ctx={
 G:null,PROFILE:{},ALL_HEROES:Array.from({length:40},(_,i)=>({id:i+1,n:'守将'+i,hp:6,f:'a',s:[]})),
 makePlayerObj:(idx,isHuman,hero,role,reveal,sub,hp)=>({idx,isHuman,hero,role,alive:true,hp,maxHp:hp,hand:[],strat:6,shield:0}),
 getHeroDisplayName:p=>p.hero.n,shuffle:a=>a,CARD_MAP:{foo:{name:'桃'}},
 Action67:{current:p=>!ctx.G.over&&ctx.G.players[ctx.G.turnIdx]===p&&p.alive&&ctx.G.phase==='play',busy:()=>false},
 drawCards:(p,n)=>p.drawn=(p.drawn||0)+n,healPlayerWithOverflow:(p,n)=>p.hp=Math.min(p.maxHp,p.hp+n),
 removeCardFromHand:(p,u)=>p.hand.splice(p.hand.findIndex(c=>c.uid===u),1)[0],addStrat:(p,n)=>p.strat+=n,
 dealDamage:async(a,b,d)=>{b.hp-=d;if(b.hp<=0)b.alive=false},renderAllBattle:nil,addLog:nil,spawnFloat:nil,
 runTurnStart:()=>ctx.G.phase='play',checkWinCondition:()=>S.result(),
 finishMatch:(won,why)=>{ctx.G.over=true;ctx.G.won=won;ctx.G.why=why;S.total(ctx.G)},
 window:{},document:{getElementById:nil,body:{classList:{remove:nil}}},
 SagaView129:{close:nil,camp:nil,signal:nil},TurnWait:{delay:nil,cancel:nil},Blessing891:{finish:nil}
};
const S=vm.runInNewContext(read('saga129.js')+'\nSaga129',ctx);
ctx.startMatch=(id,mode,extraOpts={})=>{
 const h=ctx.ALL_HEROES.find(x=>x.id===id),g=ctx.G={mode,players:S.roster(h,mode,extraOpts),phase:'rites',over:false,round:1,turnIdx:0,discard:[],extraOpts};
 S.init(g);return g;
};
const start=(mode,d=0,k=0)=>{const g=ctx.startMatch(1,mode);assert(!S.choose(-1,k)&&S.choose(d,k)&&!S.choose(d,k));return g};
const card=suit=>({suit,id:'foo',uid:suit,color:'♥♦'.includes(suit)?'red':'black'});
const hit=s=>card(S.need(s)==='朱'?'♥':'♠');
async function check(){
 for(const mode of ['tome','nian']){
   assert(read('index.html').includes('data-mode="'+mode+'"'));
   assert(read('index.html').includes('data-saga-quick="'+mode+'"'));
   assert(read('school-data119.js').includes('mode:'+mode+'|'));
 }
 for(const f of ['saga129.js','saga-view129.js','saga129.css'])assert(read('sw.js').includes("'"+f+"'"));
 const effects=new Set();
 for(let v=0;v<6;v++)for(let t=0;t<6;t++){
   const g=start('tome'),p=g.players[0],a=g.players[2],s=g.saga129;
   assert(S.ally(p,a)&&!S.ally(p,g.players[1]));s.pages=[{t,v}];
   const seq=S.trails[t][0];if(seq.length===2){g.turnIdx=2;S.card(a,card(seq[0]==='朱'?'♥':'♣'));g.turnIdx=0}
   await S.turn(p,false);const c=card(seq.at(-1)==='朱'?'♥':'♣');S.card(p,c);
   assert.equal(s.hits,1);S.card(p,c);assert.equal(s.hits,1);effects.add(S.pageName(s.pages[0]));
   assert(await S.use(p,'flip'));const ink=s.ink;assert(!await S.use(p,'pen0'));assert.equal(s.ink,ink);
 }
 assert.equal(effects.size,36);
 let g=start('tome',2),s=g.saga129;
 const buddy=g.players[2].hero.id;
 for(let i=1;i<=3;i++){
   g=ctx.G;s=g.saga129;
   assert.equal(s.stage,i);assert.equal(s.pages.length,i);assert.equal(g.players[2].hero.id,buddy);
   for(const e of [g.players[1],g.players[3]])e.alive=false;
   g.players[0].dmgDealt=4;g.humanKills=2;S.result();
   if(i!==3){assert(s.next&&!g.won);S.next();assert(S.choose(0,i));assert.equal(ctx.G.saga129.level,2)}
 }
 assert.equal(g.won,true);assert.equal(g.round,3);assert.equal(g.players[0].dmgDealt,12);assert.equal(g.humanKills,6);
 S.total(g);assert.equal(g.round,3);
 for(const d of [0,1,2]){
   g=start('tome',d);s=g.saga129;s.round=S.cap(s);await S.turn(g.players[0],false);assert.equal(g.won,false);
   g=start('nian',d);s=g.saga129;const [p,a,b,foe]=g.players;
   assert(S.ally(p,b)&&!S.ally(a,foe));assert(!S.ally(p,{...p,isDragon:true}));
   assert.equal(S.assign(p,1),!!d);assert(!S.assign(p,3));assert(!S.assign(a,0));
   const c=hit(s);p.hand=[c];assert(!await S.use(p,'burn:unknown'));assert(await S.use(p,'burn:'+c.uid));
   assert.equal(p.hand.length,0);assert.equal(g.discard[0],c);assert.equal(s.charge,1);assert.equal(s.humans,1);
   assert(!await S.use(p,'drum'));assert(S.stance(p,true));g.turnIdx=3;
   await S.turn(foe,true);assert.equal(s.attacks,0);
   s.wards=[];s.charge=s.pattern.length;await S.turn(foe,false);assert.equal(s.seals,0);assert.equal(s.exposed,3);
   g.turnIdx=0;assert(S.stance(p,false));
   s.lamp=3;p.hp=-1;assert(S.lastLight(p));assert.equal(s.lamp,1);assert(!S.lastLight(p));
   s.lamp=1;g.turnIdx=3;await S.turn(foe,false);assert(!g.won&&g.over);
   g=start('nian',d);s=g.saga129;
   for(let k=0;k<S.goal(s);k++){
     const front=S.gatekeeper(s);front.hp=front.maxHp;
     s.wards=[];s.charge=s.pattern.length;s.humans=1;g.turnIdx=3;await S.turn(g.players[3],false)
   }
   assert(g.won&&s.route==='封岁');
   g=start('nian',d);s=g.saga129;g.players[3].alive=false;S.result();assert(g.won&&s.route==='斩兽');
 }
 g=start('nian');s=g.saga129;s.charge=s.pattern.length-1;g.turnIdx=1;S.card(g.players[1],hit(s));
 assert.notEqual(S.need(s),undefined,'teammates cannot finish an idle seal');
 const save=(stats,hero)=>({pid96:'1234567890123456',ts:1,profile:{unlockedIds:[hero],level:1,exp:0,...stats&&{saga129:stats}}});
 const x=save({tome0:3,nian0:1,'封岁0':1},1),y=save({tome0:1,nian0:2,'斩兽0':1},2);
 for(const [a,b] of [[x,y],[y,x],[save(null,3),x]]){
   const q=combine(null,a,b).profile;
   assert.equal(q.saga129.tome0,3);assert.equal(q.unlockedIds.length,2);
   if(a.profile.saga129){assert.equal(q.saga129.nian0,2);assert(q.saga129['封岁0']&&q.saga129['斩兽0'])}
 }
 console.log('PASS 天书守岁 · 36 种残页、三卷、三档、双胜路、队友接笔、指令限次、续命、合档');
}
check().catch(e=>{console.error(e);process.exitCode=1});
