'use strict';
const assert=require('node:assert/strict'),V=require('../crane-vault.js'),M=V.Smith,C=require('../crane-core.js'),R=C.Road,{pilot,play}=require('./road-pilot.cjs');
const copy=s=>JSON.parse(JSON.stringify(s));
function init(w,equipped=true){
 const d=V.blank();d.weapon=w;d.journal.stars.fill(7);d.smith.seed=7753;d.diff=1;
 if(equipped)d.smith=M.adjust(d.smith,'gift',0,[0,1,1,1,1,0,1,0,1,1,2,0][w]).f;
 return d
}
function profile(){
 const w=11,d=init(w),v=init(0),f=d.smith;
 const loot=M.adjust(f,'cast',0,5,4),o=loot.id;
 d.smith=M.adjust(loot.f,'destroy',o).f;v.smith=loot.f;
 v.smith.book[39]=5;v.smith.glyph[7]=1;v.smith.peaks[11]=87;
 const expect=M.merge(d.smith,v.smith);
 assert(!M.find(expect,o)&&expect.peaks[11]===87&&expect.book[39]===5&&expect.glyph[7]===1);
 const fs=require('fs'),path=require('path');
 const src=fs.readFileSync(path.join(__dirname,'../crane-solo.js'),'utf8');
 const travel=new Function('window',src.slice(src.indexOf('window.CraneTravel='))+';return window.CraneTravel;')({CraneVault:V,CraneCombat:C});
 for(const [a,b] of [[d,v],[v,d]]){
  const c=travel.merge(a,copy(travel.portable(b))).out;
  assert.deepEqual(c.smith,expect);
  assert.deepEqual(travel.merge(c,copy(travel.portable(b))).out.smith,expect);
  if(fs.existsSync(path.join(__dirname,'../union119.js'))){
   const profile=data=>({ts:1,pid96:'1234000012340000',profile:{unlockedIds:[0,2,4],level:1,exp:0,modes119:{edge:data}},matches:[],plays:[]});
   const {combine}=require('../union119.js');
   const merged=combine(null,profile(copy(a)),profile(copy(b))).profile.modes119.edge;
   assert.deepEqual(M.norm(merged.smith),expect);
   global.CraneSmith=M;
   const live=combine(null,profile(copy(a)),profile(copy(b))).profile.modes119.edge;
   assert.deepEqual(M.norm(live.smith),expect);delete global.CraneSmith;
  }
 }
 const legacy=V.blank();delete legacy.smith;legacy.wins=[1,2,3,4,5];legacy.growth.rank={29999:10};
 const updated=V.normalize(copy(legacy));assert.equal(updated.wins[4],5);assert.equal(updated.wins.length,12);
 assert.equal(updated.growth.rank[29999],10);assert.equal(updated.smith.gift,-1);
 console.log('PASS old saves, archive merge, no resurrection, last weapon record, two-way inventory and codex')
}
function seals(){
 for(let touch=0;touch<4;touch++){
  const d=init(9);d.smith.layer=88;const s=C.create({weapon:9,mode:2,seed:27});V.Forge.equip(d,s);
  for(let t=0;t<210&&!s.smith.sig&&s.phase==='fight';t++)C.step(s,{});
  const e=s.enemies[0],p=s.p,b=s.smith,f=b.sig;
  assert(f);assert(C.validRun(copy(s)));
  const tag={x:f.x,y:f.y};if(touch===0)Object.assign(p,tag);
  if(touch===1){
   const clip={v:1,w:0,path:Array.from({length:60},(_,i)=>[i*3,460+i,320,0,4,1]),moves:[[14,0,474,320,0,0,0]]};
   assert(C.validClip(clip));
   s.echo={clip,rotate:0,baseX:460,baseY:320,sin:0,cos:1,ox:f.x,oy:f.y,time:0,swapped:false};
  }
  if(touch===2)s.road={room:{lamp:tag}};
  if(touch===3)f.life=1;
  C.Smith.tick(s);
  assert(!b.sig);assert.equal(b.unsealed,+!!(touch!==3));assert.equal(b.missed,+(touch===3));
  assert(touch===3?b.penalty>0:b.opened>0);
 }
 console.log('PASS high-tier seal, player, echo, lantern and missed-window followup')
}
function campaign(){
 const report=[];
 for(let w=0;w<12;w++){
  const d=init(w);let seconds=0,hits=0,retry=0,stage=0;
  for(let id=0;id<36;id++){
   const a=play(C,R,V,{id,weapon:w,diff:0},d,{growth:true});
   assert(!a.stop&&a.phase==='won',JSON.stringify(a));stage++;seconds+=a.t;hits+=a.hits;retry+=a.retries
  }
  report.push({w,name:C.WEAPONS[w].name,stage,seconds,hits,retry});
  console.log('PASS story',w,C.WEAPONS[w].name,stage,seconds,hits,retry)
 }
 console.log('PASS 432 campaign clears with starter gear')
}
function sample(){
 const log=[];
 for(const layer of [0,20,50,80,100]){
  for(const tactic of ['attack','read','move']){
   let success=0,sec=0,hits=0,miss=0,duels=0,seal=0;
   for(let w=0;w<12;w++)for(let seed=7;seed<=8;seed++){
    const d=init(w);d.smith.layer=layer;
    let s=C.create({mode:2,diff:1,weapon:w,seed});V.Forge.equip(d,s);
    for(let n=0;n<44000;n++){
     if(s.phase==='pick'){C.pick(s,s.choices[0]);continue}
     if(s.phase!=='fight')break;
     const c=pilot(C,s),z=s.smith.sig;
     if(tactic==='attack'||((s.tick*11+w*7+seed)%100)<58){c.dash=false;c.guard=false}
     if(tactic==='move'&&z){const a=C.angle(s.p,z);c.x=Math.cos(a);c.y=Math.sin(a)}
     if(tactic!=='attack'&&s.tick%4!==0&&s.tick%4!==1){c.guard=false;c.dash=false}
     C.step(s,c)
    }
    assert(['won','lost'].includes(s.phase));duels++;sec+=Math.round(s.elapsed/60);hits+=s.roomHits;
    success+=Number(s.phase==='won');miss+=s.smith.missed;seal+=s.smith.unsealed
   }
   log.push({layer,tactic,duels,success,sec,miss,seal})
  }
 }
 console.table(log)
}
profile();seals();if(process.argv.includes('--sample'))sample();if(process.argv.includes('--campaign'))campaign();
