/* 千帆海图。地图、战斗、掉落、装饰各有独立的随机流，浏览信息不推进任何一条。 */
'use strict';
(function(S){
const forms=[
 ['星罗群岛','横渡路线多，驿站之间可以临时变道。'],
 ['扶桑神木','树干逐层分岔，越过冠顶后重聚。'],
 ['万木迷林','各林分头生长，倒数第二站才会相遇。选入口前留意补给。'],
 ['葫芦峡口','中途汇聚到一处，之后再分岔。'],
 ['双生回廊','左右两岸各有出路，桥口允许横渡。'],
 ['潮汐三角洲','宽窄航道交替，岔路多且变向频繁。']
];
const weather=[
 ['晴光','起手多抽 1 张。'],['逆浪','敌军初始 4 甲，胜利多 9 钱。'],['金雨','开场得 1 筹码，胜利多 5 钱。'],
 ['夜潮','少 1 张起手，胜利多一次选牌机会。'],['流萤','开场获得 1 梦蝶。'],['旧战场','开场额外招 1 名军卒，敌方初始力量 +1。'],
 ['余震','每 3 轮收势时全场受 3 直伤。'],['甘雨','战胜后回复 3 生命。'],['潮镜','本战首次寄潮兑现时，抽 2 张。'],
 ['霜林','双方起始护甲 +6。'],['烬羽','每轮首次焚牌时，对全敌造成 2 直伤。'],['宿沙','开场敌方中毒 2，自身虚弱 1 轮。']
];
const traits=[
 ['铁鳞','登场时获得 5 护甲。'],['伏刺','第一轮有 1 点反刺。'],['怒涛','首度跌到半血时获得 2 力量。'],
 ['回光','每轮出手后回复 2 生命，至多 3 次。'],['蜃影','开场获得 1 层净障。'],['战意','每回合第一次挨打获得 1 甲。'],
 ['守望','每两轮结束时给其余敌人 3 甲。'],['鲁莽','力量 +1，初始有 2 回合破绽。'],['薄翼','生命降低 12%，每次攻击提高 1。'],
 ['贪财','护甲 +3。击破获得额外 8 钱。'],['蓄雷','每 3 轮后下一次攻击每段伤害 +2。'],['畏火','出手后获得 4 甲，玩家每次焚牌时失去 3 甲。']
];
function branch(seed,channel=0,salt=0){
 let n=(seed^Math.imul(0x9e3779b9,channel+123)^Math.imul(salt+591,0x21f0aaad))>>>0;
 n=Math.imul(n^(n>>>16),0x7feb352d);n=Math.imul(n^(n>>>15),0x846ca68b);
 return {rng:(n^(n>>>16))>>>0}
}
const roll=(r,min,max)=>min+S.int(r,max-min+1);
const pick=(r,list)=>list[S.int(r,list.length)];
const regional=(area,rank,r)=>S.foes.filter(e=>(!e.sigil||r?.gale===1)&&!e.secret&&e.area===area&&e.rank===rank).map(e=>e.id);
function forecast(r,area){
 const c=branch(r.seed,101+r.act,area);
 const form=S.int(c,forms.length),boss=pick(c,regional(area,'首领',r));
 const count=r.mode===4?7:roll(c,7,10)+(r.mode===5?1:0);
 return {form,boss,count,style:c.rng}
}
// 树先分枝后收冠，森林始终保留独立树根，双岸只有一座桥。
// cuts[y] 表示该层每棵树分别占多少相邻站点；不依赖视觉坐标判定可走路线。
function terrain(meta){
 const c=branch(meta.style,148),{count:n,form}=meta,last=n-1,w=[],roads=[],cuts=[];
 const roots=form===2?roll(c,2,3):form===4?2:1;
 const peak=roll(c,Math.max(2,last-5),last-3),neck=roll(c,2,last-3),bridge=roll(c,2,last-3);
 let fork=roll(c,2,3),crown=roll(c,4,5);
 const start=S.int(c,roots);
 function split(size,y){
  const a=Array(roots).fill(1);
  let k=0;
  while(k<size-roots){
   const i=k===0?(start+y-1+roots)%roots:S.int(c,roots);
   if(a[i]>=3)continue;
   a[i]++;k++
  }
  return a
 }
 for(let y=0;y<last;y++){
  let size=roll(c,2,4);
  if(form===1){
   size=y===0?1:y===1?fork:y<=peak?roll(c,w[y-1],crown):roll(c,2,Math.min(5,w[y-1]+1));
   if(y===peak)size=crown
  }else if(form===2)size=y===0?roots:roll(c,roots+1,5);
  else if(form===3)size=y===neck?1:roll(c,2,4);
  else if(form===4)size=roll(c,3,5);
  else if(form===5)size=y%2?roll(c,4,5):roll(c,2,3);
  if(y===last-1)size=roll(c,2,4);
  w.push(size);
  cuts.push(roots>1&&y<last-1?split(size,y):[size])
 }
 w.push(1);cuts.push([1]);
 for(let y=0;y<last;y++){
  const a=w[y],b=w[y+1],row=Array.from({length:a},()=>[]);
  const link=(i,j)=>{if(!row[i].includes(j))row[i].push(j)};
  function grow(start,A,end,B,density){
   const extras=Array(Math.min(A,B)).fill(1);
   for(let k=0;k<Math.abs(B-A);k++)extras[S.int(c,extras.length)]++;
   let next=0;
   for(const [i,n] of extras.entries())for(let j=0;j<n;j++){
    if(A<=B)link(start+i,end+next++);else link(start+next++,end+i)
   }
   for(let i=0;i<A&&density;i++){
    const x=row[start+i],lo=x[0]-1,hi=x.at(-1)+1;
    for(const dest of S.shuffle(c,[lo,hi]))if(dest>=end&&dest<end+B&&x.length<3&&S.random(c)<density)link(start+i,dest)
   }
  }
  if(roots>1&&y<last-2){
   let i=0,j=0;
   for(let k=0;k<roots;k++){
    const A=cuts[y][k],B=cuts[y+1][k];
    grow(i,A,j,B,form===4?.52:.18);i+=A;j+=B
   }
   if(form===4&&y===bridge){
    const edge=cuts[y][0],dst=cuts[y+1][0],side=S.int(c,3);
    if(side!==1)link(edge-1,dst);
    if(side!==0)link(edge,dst-1)
   }
  }else{
   const ordered=form===1&&y<peak;
   grow(0,a,0,b,ordered?0:[.54,.29,.85,.42,.55,.55][form]);
   if(!ordered&&b>1&&a>1&&!row.some(p=>p.length>1)){
    const i=S.int(c,a),k=row[i][0];link(i,k===b-1?k-1:k+1)
   }
  }
  roads.push(row.map(p=>p.sort((i,j)=>i-j)))
 }
 return {roads,w,roots,cuts,peak,neck,bridge}
}
const beacons=[
 ['泉','甘泉','马上回复 9 生命。'],['羽','白羽','获得 2 罗盘和 15 钱。'],
 ['金','金桂','获得 48 钱。'],['璧','合璧','本章首领战初始默契 +3。'],
 ['舟','灵舟','本章首领战起手 10 甲，第 2 回合抽 1 张。'],
 ['火','薪火','精炼 1 张未升级的牌，全满时改领 30 钱。'],
 ['辰','星辰','本章首领战开局给全敌 3 星痕。'],
 ['竹','青竹','获得一瓶药，另回复 4 生命。药满折 20 钱。'],
 ['灵','灵石','本章首领战前两轮多 1 气。'],
 ['霜','霜角','本章首领战，敌方起始虚弱 2。']
];
function starLines(meta,grid){
 const {roots,w,roads}=grid,c=branch(meta.style,181),last=w.length-1;
 const order=S.shuffle(c,beacons.map((_,i)=>i)),pairs=[],marked=new Set();
 const begin=roots>1||w[0]===1?1:S.int(c,2);
 const seeds=S.shuffle(c,Array.from({length:w[begin]},(_,i)=>i));
 for(let k=0;k<Math.max(2,roots);k++){
  const root=roots>1?grid.cuts[begin].slice(0,k).reduce((a,b)=>a+b,0)+S.int(c,grid.cuts[begin][k]):seeds[k];
  if(root==null)continue;
  let goals=[root],options=[];
  for(let j=begin+1;j<last;j++){
   goals=Array.from(new Set(goals.flatMap(i=>roads[j-1][i])));
   if(j<begin+2||j<last-4)continue;
   for(const i of goals)if(w[j]>1&&!marked.has(j+'-'+i))options.push([j,i])
  }
  if(!options.length)continue;
  const goal=pick(c,options);
  pairs.push({id:order.pop(),from:[begin,root],to:goal});marked.add(goal.join('-'))
 }
 return pairs
}
const beaconAt=(r,j,i)=>(r.chart?.pairs||[]).find(v=>(v.from[0]===j&&v.from[1]===i)||(v.to[0]===j&&v.to[1]===i));
function lit(r,id){return !!r.chart?.pairs?.some(v=>v.id===id&&v.lit)}
function wayCounts(r){
 const a=r.map.map(row=>Array(row.length).fill(0));
 if(!a[r.row])return a;
 for(let i=0;i<a[r.row].length;i++)a[r.row][i]=+reachable(r,i);
 for(let y=r.row;y<a.length-1;y++)for(const [i,total] of a[y].entries())if(total)for(const k of exits(r,y,i))a[y+1][k]+=total;
 return a
}
// 穿过选定站点的路径，用动态规划计算；预览与标记不推进任何随机流。
function trace(r,y,i,start=wayCounts(r)){
 if(!start[y]?.[i])return null;
 const reach=start.map(a=>a.map(()=>0));
 reach[y][i]=1;
 for(let j=y-1;j>=r.row;j--)for(let k=0;k<reach[j].length;k++)if(start[j][k]){
  reach[j][k]=exits(r,j,k).reduce((sum,l)=>sum+reach[j+1][l],0)
 }
 for(let j=y;j<reach.length-1;j++)for(const [k,n] of reach[j].entries())if(n)for(const l of exits(r,j,k))reach[j+1][l]+=n;
 return {count:start[y][i]*reach.at(-1)[0],reach}
}
function contents(c,y,n,w,trial){
 if(y===0)return Array(n).fill('battle');
 if(y===w-1)return ['boss'];
 if(y===w-2)return S.shuffle(c,['rest',pick(c,['forge','shrine','shop','rest']),pick(c,['rest','forge','shrine','chest']),'rest','shop'].slice(0,n));
 const pool=y<2?['event','battle','shop','battle','fleet','event','rift']:['battle','event','elite','fleet','shop','battle','chest','elite','event','forge','shrine','rift','contract'];
 const a=S.shuffle(c,pool).slice(0,n);
 if(y===1&&n>1)a[0]=pick(c,['shop','event']);
 if(y===2)a[0]='elite';
 if(y===w-3&&n>1)a[0]='shop';
 if(y===Math.floor(w/2)&&n>1)a[1]=pick(c,['chest','fleet','rift','forge']);
 if(trial&&y===3)a[0]='event';
 if(n===1)a[0]=pick(c,['chest','rift','battle','shop','event']);
 if(n>1&&!a.includes('battle')&&!a.includes('elite'))a[n-1]='battle';
 if(n>2&&new Set(a).size===1)a[1]='event';
 return S.shuffle(c,a)
}
function makeChart(r,sea){
 const meta=forecast(r,sea),grid=terrain(meta),{w,roads}=grid,n=meta.count,c=branch(meta.style,225);
 Object.assign(meta,{roots:grid.roots,pairs:starLines(meta,grid),cross:meta.form===4?grid.bridge:meta.form===3?grid.neck:meta.form===1?grid.peak:null});
 let activities=S.shuffle(c,S.events.filter(x=>x.sea==null).map(x=>x.id).filter(id=>!r.seen.events.includes(id)));
 const book=branch(meta.style,616);
 const locals=S.shuffle(book,S.events.filter(x=>x.sea===sea&&!r.seen.events.includes(x.id)).map(x=>x.id));
 const rest=S.shuffle(book,S.events.filter(x=>!r.seen.events.includes(x.id)).map(x=>x.id));
 let visits=0;
 function eventID(){
  visits++;
  if(locals.length&&(visits===1||visits===3||!activities.length))return locals.pop();
  if(activities.length)return activities.pop();
  return rest.pop()??S.int(book,S.events.length)
 }
 const normals=regional(sea,'寻常',r),elites=regional(sea,'精英',r),lineup=S.shuffle(c,normals),commanders=S.shuffle(c,elites);
 const flows=S.shuffle(c,weather.map((_,i)=>i)),map=[];
 for(let j=0;j<n;j++){
  const line=contents(c,j,w[j],n,r.mode===4);
  map.push(line.map((kind,k)=>{
   const members=S.shuffle(c,normals);
   let team=[];
   if(kind==='boss')team=[meta.boss];
   if(kind==='elite')team=[commanders.pop()??pick(c,elites),...(j>=4&&r.act>0||r.act>=3?[members[0]]:[])];
   if(kind==='battle')team=!j?[lineup[k]]:members.slice(0,j<3?roll(c,1,2):2+Number(r.act>0&&S.random(c)<.33));
   const sky=team.length&&S.random(c)<(j===0?.48:.7)?(flows.pop()??S.int(c,weather.length)):-1;
   const seed=branch(meta.style,j,k).rng,cr=branch(seed,42);
   const variation=team.map((id,i)=>({
    life:roll(cr,91,110),edge:pick(cr,[-1,0,0,0,1]),
    step:j===0||kind==='boss'&&i===0?0:S.int(cr,S.foes[id].moves.length),
    trait:S.random(cr)<(kind==='elite'?.8:kind==='boss'?.48:j?.34:.18)?S.int(cr,traits.length):-1
   }));
   const event=kind==='event'?eventID():-1;
   return {kind,team,event,sky,variation,seed,price:roll(c,88,115),xtra:roll(c,0,11)}
  }))
 }
 // 每条可选支路均可通往首领，确保劫令中的精英与酿药目标有途径完成。
 if(r.mode===4&&r.trial%10===1&&!map[2].some(k=>k.kind==='elite')){
  const v=map[2][0];Object.assign(v,{kind:'elite',team:[elites[0]],variation:[{life:100,edge:0,step:0,trait:-1}]})
 }
 return {map,roads,chart:meta}
}
function exits(r,y,i){
 if(!r.map[y+1])return [];
 return r.roads?.[y]?.[i]||r.map[y+1].map((_,k)=>k).filter(k=>r.map[y+1].length===1||Math.abs(k-i)<=1)
}
function reachable(r,i){
 if(!Number.isInteger(i)||i<0||!r.map?.[r.row]?.[i])return false;
 return !r.row||exits(r,r.row-1,r.lane).includes(i)
}
function routes(r){
 const path=r.map.map(a=>Array(a.length).fill(0));path[path.length-1].fill(1);
 for(let j=path.length-2;j>=0;j--)path[j]=path[j].map((_,i)=>exits(r,j,i).reduce((sum,k)=>sum+path[j+1][k],0));
 return path
}
Object.assign(S,{beacons,beaconAt,lit,wayCounts,trace,terrain,branch,roll,pick,forms,weather,traits,regional,forecast,makeChart,exits,reachable,routes});
})(globalThis.ShanhaiLib);
