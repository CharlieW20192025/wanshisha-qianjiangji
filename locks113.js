/* 秘境机关。以道具编号固定局面，提示只标记一步，不替玩家落子。 */
window.Locks113=(()=>{
'use strict';
const B=BG113,range=n=>Array.from({length:n},(_,i)=>i);
const directions=[[-1,0],[0,1],[1,0],[0,-1]];
function step(i,d,w){
 const y=Math.floor(i/w)+directions[d][0],x=i%w+directions[d][1];
 return x<0||x>=w||y<0||y>=w?-1:y*w+x
}
const adj=(i,w)=>directions.map((_,d)=>step(i,d,w)).filter(j=>j>=0);
const rot=m=>(m<<1&15)|(m>>3);
function flood(a){
 const out=new Set([0]);
 for(const i of out)directions.forEach((_,d)=>{
  if(a[i]&(1<<d)){const j=step(i,d,4);if(j>=0&&(a[j]&(1<<((d+2)%4))))out.add(j)}
 });
 return [...out]
}
function tubes(p,r){
 let i=0;p.a=range(16).map(()=>[3,5,9,6,12,10][r(6)]);p.path=[i];
 while(i!==15){
  const d=i%4===3?2:i>11?1:1+r(2),j=step(i,d,4);
  if(i===0)p.a[i]=1<<d;else p.a[i]|=1<<d;
  p.a[j]=1<<((d+2)%4);i=j;p.path.push(i)
 }
 p.goal=p.a.slice();
 p.a=p.a.map(m=>{for(let j=r(4);j>0;--j)m=rot(m);return m});
 if(flood(p.a).includes(15))p.a[0]=1
}
function twist(a,x){
 const v=a.slice();
 for(let j=0;j<3;j++){
  const u=x<3?x*3+j:j*3+x-3;
  v[u]=a[x<3?x*3+(j+2)%3:((j+2)%3)*3+x-3]
 }
 return v
}
function leap(a,rev=false){
 const out=[];
 for(let i=0;i<a.length;i++)if(a[i]){
  for(let d=0;d<4;d++){
   const j=step(i,d,5),k=j<0?-1:step(j,d,5);
   if(k>=0&&a[j]===+!rev&&!a[k]){
    const v=a.slice();v[k]=1;v[i]=0;v[j]=+rev;out.push([[i,k],v])
   }
  }
 }
 return out
}
function slides(a){
 const i=a.indexOf(0);return adj(i,3).map(j=>{
  const v=a.slice();v[i]=v[j];v[j]=0;return [j,v]
 })
}
function shifts(a){return range(6).map(i=>[i,twist(a,i)])}
function boxes(a,rocks){
 const [me,box]=a,out=[];
 for(let d=0;d<4;d++){
  const i=step(me,d,5);
  if(i<0||rocks.includes(i))continue;
  const j=i===box?step(i,d,5):box;
  if(j>=0&&!rocks.includes(j))out.push([i,[i,j]])
 }
 return out
}
function hanoi(a){
 const next=[];
 for(let i=0;i<3;i++){
  const k=a.indexOf(i);if(k<0)continue;
  for(let j=0;j<3;j++)if(j!==i&&(a.indexOf(j)===-1||a.indexOf(j)>k)){
   const v=a.slice();v[k]=j;next.push([[i,j],v])
  }
 }
 return next
}
function toggled(a,i,w){const v=a.slice();for(const j of [i,...adj(i,w)])v[j]=1-v[j];return v}
function search(a,gen,ok,max=20000){
 const encode=a=>a.join(','),q=[[a,null]],visited=new Set([encode(a)]);
 for(let j=0;j<Math.min(max,q.length);j++){
  const [state,first]=q[j];
  for(const [cmd,v] of gen(state)){
   const k=encode(v);if(visited.has(k))continue;
   if(ok(v))return first??cmd;
   visited.add(k);q.push([v,first??cmd])
  }
 }
 return null
}
const instances=new WeakSet();
function start(id){
 const {c,n,e}=B.parts(id);
 if(c!==3||!B.kind(id))throw Error('请选择秘境钥匙');
 const k=B.lockKinds[n],r=B.seed(id*419+139),p={id,k,w:[3,4,3,4,5,3,5,3][k],a:[],moves:0,selected:-1,tip:null,undo:[],trail:[],note:''};
 instances.add(p);
 switch(k){
  case 0:{
   p.a=Array(9).fill(1);
   for(const i of B.shuffle(range(9),r).slice(0,3+r(4)))p.a=toggled(p.a,i,3);
   break
  }
  case 1:tubes(p,r);break;
  case 2:case 7:{
   p.goal=k===2?[1,2,3,4,5,6,7,8,0]:B.shuffle([1,1,1,2,2,2,3,3,3],r);
   p.a=p.goal.slice();
   const count=8+r(8);let last='';
   for(let j=0;j<count;j++){
    const choices=(k===2?slides:shifts)(p.a).filter(t=>String(t[1])!==last&&String(t[1])!==String(p.a));
    const [cmd,v]=choices[r(choices.length)];
    if(k===2)p.trail.push(p.a.indexOf(0));else p.trail.push(cmd,cmd);
    last=String(p.a);p.a=v
   }
   if(String(p.a)===String(p.goal)){
    if(k===2){p.a=slides(p.a)[0][1];p.trail.push(8)}
    else{const [cmd,v]=shifts(p.a).find(t=>String(t[1])!==String(p.a));p.a=v;p.trail.push(cmd,cmd)}
   }
   break
  }
  case 3:p.symbols=B.shuffle(range(40),r).slice(0,6).map(j=>B.idOf(e,6,j));p.deck=B.shuffle([...p.symbols,...p.symbols],r);p.a=Array(12).fill(0);p.revealed=[];break;
  case 4:{
   const interior=[6,7,8,11,12,13,16,17,18];
   for(let attempt=0;attempt<150;attempt++){
    const [me,box,goal,...more]=B.shuffle(range(25),r);
    if(!interior.includes(box)||adj(box,5).includes(goal))continue;
    p.a=[me,box];p.goal=goal;p.rocks=more.slice(0,4);
    if(search(p.a,a=>boxes(a,p.rocks),v=>v[1]===goal)!==null)break;
    p.goal=null
   }
   if(p.goal==null){p.a=[0,12];p.goal=24;p.rocks=[4,6,15,21]}
   break
  }
  case 5:{
   const rings=3+r(3);p.a=range(rings).map(()=>r(3));p.a[rings-1]=r(2);
   break
  }
  case 6:{
   p.a=Array(25).fill(0);p.a[6+r(12)]=1;
   const count=4+r(5);
   for(let j=0;j<count;j++){const back=leap(p.a,true);if(!back.length)break;p.a=back[r(back.length)][1]}
   break
  }
 }
 return p
}
function solved(p){
 switch(p.k){
  case 0:case 3:return p.a.every(Boolean);
  case 1:return flood(p.a).includes(15);
  case 2:case 7:return String(p.a)===String(p.goal);
  case 4:return p.a[1]===p.goal;
  case 5:return p.a.every(j=>j===2);
  case 6:return p.a.reduce((s,v)=>v+s,0)===1
 }
 return false
}
function valid(p,id){return instances.has(p)&&p.id===id&&p.moves>0&&solved(p)&&!p.claimed}
const next=(p,cmd,a)=>{
 p.undo.push({a:p.a,trail:p.trail.slice(),revealed:p.revealed?.slice()});
 if(p.undo.length>60)p.undo.shift();
 if(p.k===2||p.k===7){
  if(p.trail.at(-1)===cmd)p.trail.pop();
  else if(p.k===2)p.trail.push(p.a.indexOf(0));
  else p.trail.push(cmd,cmd)
 }
 p.a=a;p.moves++;p.selected=-1;p.tip=null;p.note=''
};
function undo(p){
 const last=p.undo.pop();
 if(last){Object.assign(p,last);p.moves--}
 if(p.k===3)p.revealed=[];
 p.tip=null;p.note='';p.selected=-1
}
function move(p,i){
 if(!instances.has(p)||!Number.isInteger(i)||i<0||i>=[9,16,9,12,25,3,25,6][p.k]||solved(p))return;
 p.note='';p.tip=null;
 if(p.k===0)return next(p,i,toggled(p.a,i,3));
 if(p.k===1){const a=p.a.slice();a[i]=rot(a[i]);return next(p,i,a)}
 if(p.k===2){
  const v=slides(p.a).find(v=>v[0]===i);
  if(v)next(p,i,v[1]);else p.note='只能移动空位旁边的印片。'
 }else if(p.k===3){
  if(p.a[i])return;
  if(p.revealed.length===2)p.revealed=[];
  if(!p.revealed.length){p.revealed.push(i);return}
  const j=p.revealed[0];if(i===j)return;
  const match=p.deck[i]===p.deck[j],v=p.a.slice();
  if(match)v[i]=v[j]=1;
  next(p,i,v);p.revealed=match?[]:[j,i];
  if(!match)p.note='图案不同。点下一张时将盖回这两张。'
 }else if(p.k===4){
  const v=boxes(p.a,p.rocks).find(t=>t[0]===i);
  if(v)next(p,i,v[1]);else p.note='点角色上下左右的空地，或面向铜箱将它推开一格。'
 }else if(p.k===5||p.k===6){
  const select=p.k===5?p.a.includes(i):!!p.a[i];
  if(i===p.selected){p.selected=-1;return}
  if(p.selected<0){if(select)p.selected=i;else p.note='先选起点。';return}
  const v=(p.k===5?hanoi:leap)(p.a).find(v=>v[0][0]===p.selected&&v[0][1]===i);
  if(v)next(p,v[0],v[1]);else{
   p.note=p.k===5?'大环不能压在小环上。':'只能沿直线跳过一颗珠，落到空位。';
   if(select)p.selected=i
  }
 }else if(p.k===7)next(p,i,twist(p.a,i))
}
// 从实际局面搜索，不在背包保存答案。移印和排阵深局面可沿可逆操作回到已知解。
function hint(p){
 if(solved(p))return null;
 const a=p.a,goal=v=>solved({...p,a:v});
 switch(p.k){
  case 0:return search(a,v=>range(9).map(i=>[i,toggled(v,i,3)]),goal);
  case 1:return p.path.find(i=>p.goal[i]!==a[i]);
  case 2:return search(a,slides,goal,3500)??p.trail.at(-1);
  case 3:{
   const i=p.revealed.length===1?p.revealed[0]:a.indexOf(0);
   return p.revealed.length===1?p.deck.findIndex((n,j)=>n===p.deck[i]&&j!==i):i
  }
  case 4:return search(a,v=>boxes(v,p.rocks),goal);
  case 5:return search(a,hanoi,goal);
  case 6:return search(a,leap,goal);
  case 7:return search(a,shifts,goal)
 }
}
function showHint(p){
 const h=hint(p);p.selected=-1;
 if(h==null){p.tip=null;p.note='当前走法没有出路，撤销上一步或重置即可。';return}
 p.tip=Array.isArray(h)?h:[h];
 p.note=Array.isArray(h)?'先点金色，再点青色。':'试试标金的位置。'
}
return {start,valid,solved,move,hint,showHint,undo,flood,adj,step}
})();
