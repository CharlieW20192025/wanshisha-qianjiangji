'use strict';
const C=require('../crane-core.js'),R=C.Road;
const j=R.journal();j.stars.fill(7);
function scene(a,weapon=0,seed=71,room='k'){
 const s=R.start({id:a*6+5,diff:1,weapon,seed},j);
 s.road.bonus=0;
 s.cleared=s.road.steps.length-1;
 if(room!=='k')s.road.steps=s.road.steps.slice(0,-1)+room;
 R.setup(s);return s;
}
const {pilot}=require('./road-pilot.cjs');
for(let a=0;a<6;a++){
 let wins=0,secs=0,hits=0,parries=0,wTime=0;
 for(let i=0;i<24;i++){
  const s=scene(a,0,60+i);
  for(let n=0;n<17400&&s.phase==='fight';n++){
   const c=pilot(C,s);
   C.step(s,c);
  }
  const win=s.phase==='won';wins+=Number(win);secs+=s.elapsed/60;
  hits+=s.roomHits;parries+=s.stats.parries;
  if(win)wTime+=s.elapsed/60;
 }
 console.log(R.REGIONS[a].name,'wins',wins,'mean sec',+(secs/24).toFixed(1),'win time',+(wTime/wins).toFixed(1),'hits',hits,'parries',parries)
}
