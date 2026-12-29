/* 猎航 · 宿敌海图博弈。只用已经走过的路和当前可见的海图。
 * 当船抵达岔口时封存部署。预览、标记、投票、转动罗盘均不重算。
 * 本模式的随机抽样与地图、战斗、掉落互相独立。 */
'use strict';
(function(S){
 const {min,max,round,exp,log}=Math;
 const scale=a=>{const total=a.reduce((s,x)=>s+x,0);return a.map(x=>x/total)};
 const soft=(a,t=1)=>{const v=max(...a);return scale(a.map(x=>exp((x-v)*t)))};
 const trim=x=>round(x*10000)/10000;
 const policies=['权衡补给','追逐奇珍','避战养伤','迎战强敌','追星路','择路宽处','习惯靠左','习惯靠右','趋中','避开显眼航线','专访商铺','偏爱锻造'];
 const limit=3;
 const styles=['夺宝','养伤','寻战','追星','择路'];
 const missing=r=>max(0,1-r.hp/max(1,r.max));
 function odds(values){
  const xs=scale(values).map(x=>x*100),result=xs.map(Math.floor),extra=100-result.reduce((s,v)=>s+v,0);
  const by=xs.map((x,i)=>[x-result[i],i]).sort((a,b)=>b[0]-a[0]||a[1]-b[1]);
  for(let k=0;k<extra;k++)result[by[k][1]]++;
  return result
 }
 function beacon(r,y,i){
  const pair=S.beaconAt(r,y,i);
  if(!pair||pair.lit)return 0;
  if(pair.from[0]===y)return 1;
  return pair.from[0]<r.row&&r.route[pair.from[0]]===pair.from[1]?3:0
 }
 function features(r,y,i){
  const v=r.map[y][i],k=v.kind,h=missing(r);
  const need=max(0,min(1,(h-.08)*1.85));
  const danger=k==='elite'?1.35:k==='battle'?.7:0;
  const priced=min(1,r.gold/(112*max(.7,(v.price||100)/100)));
  const pick={
   battle:.36-need*.93,elite:.82-need*2,shop:priced*1.7-.52,forge:1.4,
   rest:.48+need*2.45,shrine:1.05,contract:.8,fleet:1.18,chest:1.87,
   event:.87,rift:1.35-need*.51,boss:0
  }[k]??.5;
  const near=beacon(r,y,i);
  const spoils=k==='chest'?2:k==='rift'?1.62:k==='forge'?1.35:k==='fleet'?1.05:k==='elite'?1:.25;
  const safe=k==='rest'?1.9+need:k==='shop'?priced*1.3:k==='chest'?1.2:.21-danger;
  const duel=k==='elite'?2.4:k==='battle'?1.32:k==='contract'?1:.24;
  return [pick+.54*near,spoils,safe,duel,near,pick*.22]
 }
 // 逐层合并后继。每种走法兼顾下游最佳收益和剩余的选择余地。
 function routes(r,choices){
  const last=r.map.length-1;
  let next=[[0,0,0,0,0,0]],count=1;
  for(let y=last-1;y>=r.row;y--){
   next=r.map[y].map((_,i)=>{
    const f=features(r,y,i),roads=S.exits(r,y,i),N=max(1,roads.length);
    count++;
    for(let k=0;k<f.length;k++){
     let best=-Infinity,total=0;
     for(const j of roads){const a=next[j]?.[k]||0;best=max(best,a);total+=a}
     const flex=(k===5?1.25:k===0?.16:.04)*Math.log2(N);
     f[k]=f[k]+flex+.64*(.79*(roads.length?best:0)+.21*total/N)
    }
    return f
   })
  }
  return {values:choices.map(i=>next[i]),count}
 }
 function prior(r){
  const j=S.harbor.rivals.indexOf(r.charter.rival);
  const w=[3.8,1.45,1.15,.75,1,.75,.49,.49,.44,1,.63,.78];
  w[1+j%5]+=2.2;
  return w
 }
 function place(r){
  const h=r.hunt,choices=r.map[r.row].map((_,i)=>i).filter(i=>S.reachable(r,i));
  if(choices.length<2||h.results.length>=limit||r.row>=r.map.length-1)return null;
  const {values,count}=routes(r,choices),n=choices.length;
  const loc=choices.map((_,i)=>i/(n-1));
  const models=Array.from({length:6},(_,k)=>soft(values.map(a=>a[k]),k===4?1.46:1.95));
  models.push(soft(loc.map(x=>-x),4.2),soft(loc,4.2),soft(loc.map(x=>-Math.abs(x-.5)),6));
  // 有的船长会故意放弃对手眼中最有价值的一站。
  models.push(soft(values.map(z=>-z[0]),2.1));
  for(const kind of ['shop','forge'])models.push(soft(choices.map((i,j)=>values[j][0]*.26+1.85*(r.map[r.row][i].kind===kind)),1.87));
  const weight=scale(prior(r).map((w,i)=>w*exp(h.skill[i]))),leader=weight.indexOf(max(...weight));
  const pred=choices.map((_,j)=>weight.reduce((s,x,k)=>s+x*models[k][j],0));
  // 聪明的船长会利用公布的布防强度。保持混合策略，让每条航道都留有风险。
  const sharp=.79+S.rank(r)*.227,cover=soft(pred.map(v=>log(max(.0001,v))),sharp);
  const risk=odds(cover.map(x=>x*.83+.17/n));
  const slots=S.branch(r.seed,5941+r.act*71+r.row,r.charter.rival);
  const roll=S.int(slots,100);
  let sum=0;const chosen=choices.find((_,k)=>(sum+=risk[k])>roll);
  return {row:r.row,choices,risk,chosen,leader,count,models:models.map(a=>a.map(trim)),
   need:h.turns,clues:choices.map((i,k)=>{
    const p=r.map[r.row][i];let label='';
    if(beacon(r,r.row,i)>1)label='星路即将连成';
    else if(p.kind==='rest'&&missing(r)>.27)label='可停靠养伤';
    else if(p.kind==='chest')label='有奇珍可取';
    else if(p.kind==='shop')label=r.gold>=100?'钱袋充足':'补给受限';
    else if(p.kind==='forge')label='可改造牌组';
    else if(p.hunter!=null)label='宿敌亲自把守';
    else if(p.kind==='elite')label='迎战精英';
    else if(values[k][0]===max(...values.map(v=>v[0])))label='后续补给较好';
    else label=S.exits(r,r.row,i).length>1?'后路可变':'后路单一';
    return label
   }),revealed:false,reverse:false}
 }
 function train(h,z,index){
  // 用走过的路更新每种预测的似然。已侦察或开反伏时避免把诱敌误作日常偏好。
  const rate=z.revealed?.08:z.reverse?.27:.95;
  const raw=h.skill.map((old,k)=>old*.89+rate*log(max(.015,z.models[k][index])*z.choices.length));
  const hi=max(...raw);h.skill=raw.map(v=>trim(max(-4.4,v-hi)));h.turns++
 }
 function cross(r,i){
  const h=r.hunt,z=h.lock;
  if(!z||r.row!==z.row)return;
  const idx=z.choices.indexOf(i);if(idx<0)return;
  const hit=z.chosen===i,win=z.reverse?hit:!hit;
  if(z.reverse)h.reversed=true;
  const money=win?(z.reverse?18:10):0;
  if(win){h.own++;h.wins++;r.gold+=money;if(z.reverse)h.tricks++}
  else h.enemy++;
  const message=(z.reverse?(win?'反伏得手':'反伏落空'):(win?'避开伏兵':'遭到拦截'))+' · '+(win?'我方':'宿敌')+'夺旗'+(money?'，+'+money+' 钱':'');
  h.results.push({row:r.row,chosen:z.chosen,route:i,win,method:z.reverse?2:z.revealed?1:0,money,prob:z.risk[idx],leader:z.leader});
  h.last=message+'。伏兵在第 '+(z.chosen+1)+' 道。';
  S.note(r,h.last);
  train(h,z,idx);h.lock=null
 }
 function deploy(r,first=false){
  if(!r.charter?.hunt)return;
  const h=r.hunt??={turns:0,wins:0,tricks:0,seas:0,orders:0,skill:policies.map(()=>0)};
  if(first)Object.assign(h,{own:0,enemy:0,reversed:false,scouted:false,results:[],last:'',final:null,lock:null});
  if(r.row===r.map.length-1){
   if(!h.final)decide(r,h);
   h.lock=null;return
  }
  h.lock=place(r)
 }
 // 只投影已公开的远航信息，用独立空手牌沙盘推演守将开局。原始牌库、药囊和随机状态不读入。
 function opening(r){
  const node=r.map.at(-1)[0],id=node.team[0],m=S.foes[id];
  const q=S.newRun({mode:r.mode,seed:7,hero:r.hero,diff:r.diff,sail:r.sail},undefined,r.storm===1,r.gale===1,r.surge===1);
  for(const k of ['sea','act','depth','row','max','gold','compass','tactics','tells','trapMemory','rules','relics','equip','talents','torch','revived','chart']){
   if(r[k]!=null)q[k]=structuredClone(r[k])
  }
  q.hp=max(4,r.hp);q.map=Array.from({length:r.map.length},()=>[]);q.node=structuredClone(node);
  q.node.variation[0].step=0;
  q.charter={perks:r.charter.perks.slice()};q.deck=[];q.bag=[];
  if(r.fleet)S.fleet.init(q,r.fleet.seats.map(s=>s.hero));
  S.combat(q,[id],'boss');
  const e=q.b.enemies[0],lane=q.tactics?.lanes?.[3],guard=lane?.g/max(1,lane?.n||0),hurt=lane?.d/max(1,lane?.n||0);
  q.b.read={guard:guard||5,attack:1.5,utility:1,poison:0,marks:0,pain:hurt||14,tempo:3,uses:0,delay:0,turn:0};
  const job=S.commander.choose(S.commander.snapshot(q)),best=job.line[0];
  const moves=m.moves.map((_,k)=>S.intent(q,e,k).text);
  const stats=r.tells,available=S.commander.traps.map((_,i)=>{
   const history=stats?.counts[i]||0,frequency=history/max(1,stats?.rounds||0);
   return {i,weight:frequency*.45+(stats?.recent[i]||0)*.55+S.admiral.ambush(q,i)}
  }).sort((a,b)=>b.weight-a.weight);
  return {id,moves,choice:best.step%m.moves.length,why:best.why,trap:available[0].i}
 }
 function decide(r,h){
  const q=opening(r),v=r.map.at(-1)[0].variation[0],side=Math.sign(h.own-h.enemy);
  const base=v.step;
  if(side<0)v.step=q.choice;
  h.final={...q,side,base,step:v.step};
  h.seas++;
  if(side>0)h.orders++;
  S.note(r,'争旗 '+h.own+' 比 '+h.enemy+' · '+(side>0?'获得调令，可指定首领起手。':side<0?'首领将按宿敌军令起手并在第一轮设伏。':'平局，首领仍按原招式起手。'))
 }
 function active(r){
  return r?.screen==='map'&&r.hunt?.lock?.row===r.row?r.hunt.lock:null
 }
 function act(r,i){
  const h=r.hunt;if(!h||r.screen!=='map'||!Number.isInteger(i)||i<0)return false;
  const z=active(r);
  if(i===0){
   if(!z||z.revealed||z.reverse||h.scouted||r.compass<1)return false;
   r.compass--;z.revealed=h.scouted=true;
   S.note(r,'探旗 · 伏兵已在第 '+(z.chosen+1)+' 道。');return true
  }
  if(i===1){
   if(!z||z.revealed||h.reversed)return false;
   z.reverse=!z.reverse;return true
  }
  const d=h.final;
  if(!d||d.side!==1||r.row!==r.map.length-1||!S.harbor.valid(i-2,d.moves.length)||i-2===d.step)return false;
  d.step=i-2;r.map.at(-1)[0].variation[0].step=d.step;
  S.note(r,'调令 · '+S.foes[d.id].name+'起手改为 '+d.moves[d.step]);return true
 }
 function trap(r){
  const d=r.hunt?.final,b=r.b;
  if(d?.side!==-1||r.berth||b.kind!=='boss'||b.turn!==1||b.enemies[0]?.id!==d.id)return false;
  const id=d.trap,t=r.tells;b.lastTrap=id;
  b.ambush={id,i:0,cases:t?.counts?.[id]||0,rounds:t?.rounds||0,order:true};
  S.note(r,'宿敌发令 · '+S.commander.traps[id][0]+'，当心'+S.commander.traps[id][1]+'。');return true
 }
 function record(book,r,entry){
  if(!r.hunt||r.testBranch)return;
  const {turns,wins,tricks,seas,orders}=r.hunt;
  entry.pursuit={turns,wins,tricks,seas,orders};
  if(!turns)return;
  const key=r.charter.rival,records=book.hunters??={},s=records[key]??={attempts:0,won:0,order:0,flags:0,tricks:0,best:0};
  s.attempts++;s.flags+=wins;s.tricks+=tricks;s.order+=orders;
  if(r.won&&orders){s.won++;s.best=max(s.best,r.diff+1)}
 }
 S.pursuit={policies,styles,limit,place,cross,deploy,active,opening,act,record,trap}
})(globalThis.ShanhaiLib);
