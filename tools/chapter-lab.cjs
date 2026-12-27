'use strict';
const C=require('../crane-core.js'),R=C.Road;
const j=R.journal();j.stars.fill(7);
const {pilot}=require('./road-pilot.cjs');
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

function sample(a,w,seed,style,diff=1){
 const s=R.start({id:a*6+5,diff,weapon:w,seed},j);
 s.road.bonus=0;s.cleared=s.road.steps.length-1;
 R.setup(s);
 const q=s.road.room;
 let start=null,phase1=null,first=null,was=false;
 for(let n=0;n<16400&&s.phase==='fight';n++){
  const e=s.enemies[0],p=s.p;
  let c;
  if(style==='strike'){
   if(q.m!=='k')break;
   if(!e||e.spawn||s.freeze){C.step(s,{});continue}
   const a=C.angle(p,e),d=C.distance(p,e),move=Number(d>85);
   c={aim:a,simple:true,held:true,x:Math.cos(a)*move,y:Math.sin(a)*move};
   if(s.tick%8===seed%8){const cue=C.parryCue(s,e);if(cue?.ready&&cue.available&&!cue.held)c.guard=true}
  }else if(style==='range'){
   if(q.m!=='k')break;c=pilot(C,s,'range');
  }else{
   c=pilot(C,s);
   if(style==='solve'&&q.plan&&!q.plan.pair){
    const f=q.plan,plan=coach(C,s);
    if(f.a===0&&c.guard)plan.guard=true;
    if(f.a===2&&f.lock&&c.guard)plan.guard=true;
    if(f.a===4&&!q.lamp&&q.cd){
      if(C.delta(f.axis,C.angle(e,p))>f.arc){plan.held=true;plan.attack=true;plan.aim=C.angle(p,e)}
      plan.lamp=false;
    }
    c=plan;
   }
  }
  C.step(s,c);
  if(phase1==null&&q.guardian){phase1=s.elapsed;first=s.roomHits}
 }
 return {phase:s.phase,first,phase1,t:s.elapsed,h:s.roomHits,solved:s.stats.solved||0,carried:s.stats.carried||0,plans:s.stats.formations||0,alert:s.stats.alarms||0,denied:s.stats.denied||0,rein:s.stats.retainers||0,ground:s.stats.scorched||0};
}
function compare(style,w,total=24,diff=1){
 const n=a=>Math.round(a*10)/10;
 const log=[];
 for(let a=0;a<6;a++){
  const all=Array.from({length:total},(_,i)=>sample(a,w,60+i,style,diff));
  const first=all.filter(e=>e.phase1!=null),wins=all.filter(e=>e.phase==='won');
  const sum=(g,k)=>g.reduce((r,x)=>r+x[k],0);
  log.push({a:a+1,first:first.length,clean:first.filter(x=>!x.first).length,sec:first.length?n(sum(first,'phase1')/(60*first.length)):null,hit1:sum(first,'first'),wins:wins.length,secFull:wins.length?n(sum(wins,'t')/(60*wins.length)):null,hits:sum(all,'h'),solved:sum(all,'solved'),traps:sum(all,'plans'),ground:sum(all,'ground'),carried:sum(all,'carried'),alert:sum(all,'alert'),guards:sum(all,'rein')});
 }
 return log;
}

const baseline=process.argv.includes('--baseline');
const result={};
for(const [style,w,key] of [['strike',0,'chase'],['smart',0,'blade'],['smart',4,'rifle'],['range',4,'orbit'],['solve',0,'solveBlade'],['solve',4,'solveRifle']]){
 if(baseline&&style==='solve')continue;
 result[key]=compare(style,w);
}
if(process.argv.includes('--json'))console.log(JSON.stringify(result));
else for(const [name,results] of Object.entries(result)){console.log(name);console.table(results)}
