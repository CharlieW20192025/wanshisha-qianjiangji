'use strict';
function pilot(C,s,strategy='smart'){
  const p=s.p,r=s.road,q=r?.room,m=q?.m,dist=C.distance,ang=C.angle;
  const moveTo=(o,threshold=15)=>{
    if(!o||dist(o,p)<threshold)return;
    const a=ang(p,o);c.x=Math.cos(a);c.y=Math.sin(a);
  };
  const point=(x,y)=>({x,y}),by=(a,b)=>dist(p,a)-dist(p,b);
  const near=s.enemies.filter(e=>e.hp>0).sort(by);
  const tgt=near.find(e=>e.id===s.mark)||near[0],boss=near.find(e=>e.type>=6);
  const c={x:0,y:0,simple:true};
  let aim=tgt,reach=[85,153,315,230,340,68,99,174,142,213,171,74][s.weapon];
  if(!s.freeze&&s.phase==='fight'&&s.roomTime>=3){
    if(strategy==='range'||strategy==='melee'||strategy==='idle'){
      if(strategy!=='idle'&&boss){
        const a=ang(boss,p)+Math.PI*.5,d=dist(p,boss);
        const v=strategy==='range'?Math.max(-1,Math.min(1,(400-d)/90)):-Number(d>99);
        c.x=(strategy==='range'?Math.cos(a):0)+v*Math.cos(a-Math.PI*.5);
        c.y=(strategy==='range'?Math.sin(a):0)+v*Math.sin(a-Math.PI*.5);
        if(p.x>994&&c.x>0||p.x<126&&c.x<0)c.x*=-.5;
        if(p.y>491&&c.y>0||p.y<173&&c.y<0)c.y*=-.5;
      }
    }else if(m==='w'||m==='l')moveTo(q.objs[q.n]);
    else if(m==='p'){
      const a=q.objs[2*q.n],b=q.objs[2*q.n+1];
      if(!a)return c;
      if(!q.lamp||dist(q.lamp,a)>60){
        moveTo(a,30);
        if(dist(a,p)<36&&!q.cd)c.lamp=true;
      }else moveTo(b,35);
    }else if(m==='v'){
      moveTo(point(560,330),45);
    }else if(m==='c'){
      moveTo(q.objs[q.n],24);
      if(q.contest)aim=near.sort((a,b)=>dist(a,q.objs[q.n])-dist(b,q.objs[q.n]))[0]||tgt;
    }else if(m==='x'){
      moveTo(q.objs.filter(o=>!o.sent).sort(by)[0],10);
    }else if(m==='f'){
      const coin=q.objs.filter(o=>o.hp)[0];
      if(coin){
        const d=dist(coin,p);
        if(!q.lamp){
          if(d<75)moveTo(point(coin.x>780?166:949,300),15);
          else if(!q.cd)c.lamp=true;
        }else if(q.objs.some(o=>o.hp&&C.Road.through(q.lamp,p,o)))c.lamp=true;
        else if(dist(q.lamp,coin)<50)c.lamp=true;
        else moveTo(C.offset(coin,ang(q.lamp,coin),96),8);
      }
    }else if(m==='d'){
      const lock=q.objs.filter(o=>o.hp).sort(by)[0];
      if(lock){
        aim=lock;moveTo(lock,58);
        if(q.lamp&&dist(lock,p)<55||!q.lamp&&!q.cd)c.lamp=true;
      }
    }else if(m==='o')moveTo(q.carry>=0?q.home:q.objs.filter(v=>!v.sent).sort(by)[0]);
    else if(m==='a'){
      moveTo(q.boat,32);
      if(q.block)aim=near.sort((a,b)=>dist(a,q.boat)-dist(b,q.boat))[0]||tgt;
    }else if(m==='g'){
      moveTo(q.home,38);
      if(tgt&&dist(p,q.home)<73&&dist(tgt,p)>reach&&q.fire>620)moveTo(tgt,reach);
    }else if(tgt){
      if(boss?.duel?.window&&dist(p,boss.duel.spot)<232)moveTo(boss.duel.spot,21);
      else if(boss?.duel?.screen&&dist(p,boss)>128)moveTo(boss,85);
      else if(dist(tgt,p)>reach)moveTo(tgt,reach);
      else if(tgt.type===4||boss&&s.weapon>1){
        const a=ang(tgt,p)+Math.PI/2;c.x=Math.cos(a);c.y=Math.sin(a);
      }
    }
    if(strategy!=='idle'){
      if(aim){
        c.aim=ang(p,aim);
        const d=dist(aim,p);
        if(d<([136,222,1050,405,1030,126,183,285,325,313,303,150][s.weapon])&&!(m==='f'||m==='p')){
          c.held=s.weapon===4?p.charge<30:s.weapon===10?p.charge<22:true;
          c.attack=!p.lock&&!p.shotHeld&&!p.guard;
        }
        if(p.qi===100&&d<([205,422,710,488,1050,235,347,257,312,278,319,267][s.weapon])&&!p.guard)c.art=true;
        if(p.ink===100&&!s.echo&&s.moves.length>3&&s.roomTime>129)c.echo=true;
      }
      if(q&&!['p','d','f'].includes(m)){
        if(!q.lamp&&!q.cd&&tgt)c.lamp=true;
        if(q.lamp&&s.roomTime%37===0&&tgt)c.lamp=true;
      }
    }
    if(strategy==='smart'||strategy==='melee'){
      const hit=s.enemies.some(e=>{
        const v=C.parryCue(s,e);return v&&v.eta<13&&(v.shot||C.inside(v.z,p));
      })||s.zones.some(z=>!z.good&&!z.cancelled&&z.life<=13&&C.inside(z,p))||
         s.shots.some(b=>!b.friendly&&C.arrowEta(b,p)<12);
      if(hit&&!p.guard&&p.immune<5){
        if(!p.guardCd){c.guard=true;c.held=c.attack=c.art=false}
        else if(p.dash&&p.guardCd>7&&m!=='p')c.dash=true;
      }
    }
  }
  // Hold a course for every leg, then react to the visible glyphs.
  // No future random events or direct writes to the combat state.
  if(s.mode===7&&strategy==='smart'){
    const o=q.objs[q.n];
    if(q.edict)moveTo(q.edict.node,12);
    if(m==='h'||m==='y'){
      const a=q.towers?.[q.n];
      const marker=a?C.offset(o,ang(a,o),119):o;
      c.x=c.y=0;
      if(q.armed){
        if(m==='h')moveTo(point(p.x<560?970:155,330));
        else moveTo(C.offset(marker,ang(a,o)+(marker.y<330?1:-1)*Math.sign(o.x-a.x)*Math.PI/2,147));
      }else moveTo(marker,14);
    }else if(m==='z'){
      moveTo(o,0);
      if(o&&p.dash&&!p.evading&&dist(o,p)<167)c.dash=true;
    }else if(m==='j'){
      c.x=c.y=0;moveTo(o,21);
      if(o&&dist(o,p)>218&&p.dash&&q.timer<60)c.dash=true;
    }else if(m==='n'){
      const v=q.objs.filter(e=>e.heat).sort(by)[0];c.x=c.y=0;
      if(v){moveTo(v,34);c.lamp=dist(v,p)<60&&!q.lamp&&!q.cd}
    }else if(m==='u'){
      const v=near.find(e=>e.rider);
      if(v){
        const d=dist(p,v);
        moveTo(point(v.x+55*v.rider.dir,v.y),18);
        c.lamp=!q.lamp&&d<85&&!q.cd;
        if(d>257&&p.dash>=2)c.dash=true;
      }
    }
  }
  if(q?.current&&strategy==='smart'){
    const f=q.current,o=f.pts[f.id];c.x=c.y=0;moveTo(o,31);
    if(dist(p,o)>205&&p.dash&&f.age>=9)c.dash=true;
    if(dist(p,o)>84){c.attack=c.held=c.art=false}
    c.lamp=!!(q.lamp&&C.Road.through(q.lamp,p,o));
  }
  if((strategy==='smart'||strategy==='melee')&&!s.freeze&&!p.evading){
    const hit=[...s.zones,...s.enemies.map(e=>e.move)].find(z=>z&&z.dodgeOnly&&!z.cancelled&&z.life<=10&&z.life>0&&C.inside(z,p));
    if(hit&&p.dash&&p.immune<3){
      c.guard=false;c.held=c.attack=c.art=false;c.dash=true;
      if(!c.x&&!c.y)moveTo(point(560,330),3);
    }
  }

  return c;
}
function play(C,R,S,opts={},d=S.blank(),extra={}){
  const s=R.start(opts,d.journal);
  if(extra.growth)S.Forge.equip(d,s);
  let retries=0,stop=0,clear=[],pick=[],heard=new Set,history=[];
  for(let i=0;i<138000;i++){
    if(s.phase==='pick'){
      clear.push(s.roomTime);history.push(s.road.room.m);
      const choice=[-2,-11,-3,-10,0,7,2,5,6].find(v=>s.choices.includes(v))??s.choices[0];
      if(!C.validRun(s))throw Error('bad pick save '+[s.road.id,s.cleared]);
      if(!C.pick(s,choice))throw Error('no pick '+choice);
      pick.push(choice);
    }else if(s.phase==='lost'&&retries<3&&R.retry(s)){retries++}
    if(s.phase!=='fight')break;
    if((s.roomTime%197===0)&&!C.validRun(s))throw Error('bad fight '+[s.road.id,s.cleared,s.roomTime]);
    if(s.roomTime>13600){stop=1;break}
    for(const e of s.enemies)if(e.move)heard.add(e.move.name);
    C.step(s,pilot(C,s,extra.strategy));
  }
  const summary={id:s.road.id,w:s.weapon,t:Math.round(s.elapsed/60),phase:s.phase,clear:s.cleared,task:s.road.room.m,retries,hits:s.road.hits,
   counter:s.stats.counters||0,hp:s.p.hp,def:s.stats.parries,kills:s.stats.kills,seen:heard.size,moves:[...heard],pick,stop};
  if(extra.detail)Object.assign(summary,{times:[...clear,s.roomTime].map(x=>Math.round(x/60)),q:s.road.room});
  if(extra.save&&s.phase==='won')S.finish(d,s);
  return summary;
}
module.exports={pilot,play};
