window.Arcade91=(()=>{
const titles=[
 '翻灯 点金 霜降 阴阳 双生','移山 引潮 回舟 反照 轮转','平仓 丰收 借粮 清田 赈济','烟花 星落 雷动 破阵 风眼','滚珠 扫雪 归巢 逐日 变色',
 '镜花 折扇 退潮 接力 传火','添筹 过河 砌塔 叠印 还珠','晨钟 暮鼓 合璧 双扣 伏龙','回文 飞梭 山岚 隐月 对影','探路 折桂 行军 狩猎 星桥'
].flatMap(x=>x.split(' '));
const groups='灯彩 舟行 商路 焰阵 珠盘 镜台 筹算 钟鼓 卷轴 棋道'.split(' ');
const styles='原谱 禁复 风轮 镜响 倒转 接力 连环 双城 偏锋 交替 摘印 追光 五彩 流转 对弈 横算 纵算 星宫 九曲 点兵'.split(' ');
const effects=['各加 2','各加 1','各减 1','取 3 减原数','最低位和最高位互换','循环右移','循环左移','倒序','首尾互换','相邻两两交换'];
const tracks=['十字含中心','本行','本列','主副斜线经过此点的格','周围八格','连同自己向右到边界','连同自己向下到边界','以此点为左上角的环绕方块','同色格','上下左右邻居'];
const missions=['复原全盘','相邻两步不得点同一格','每步后最上行右移','每步同时触发中心对称点','每步后全盘倒序','先复原金框，再复原全盘','先复原金框，再复原全盘，禁连点','先复原金框，再复原全盘，每步上行右移','先复原金框，再复原全盘，镜像触发','先复原金框，再复原全盘，每步倒序','依次完成三枚金印','集齐三印，禁连点','集齐三印，每步上行右移','集齐三印，镜像触发','集齐三印，每步倒序','每行之和符合目标','每列之和符合目标','四个分区之和符合目标','两条对角线之和符合目标','四种数字的数量符合目标'];
const cells=Array.from({length:16},(_,i)=>i),row=i=>i>>2,col=i=>i%4;
function area(k,i,B){
 const x=col(i),y=row(i);
 return cells.filter(j=>{
  const u=col(j),v=row(j),dx=Math.abs(u-x),dy=Math.abs(v-y);
  return [dx+dy<=1,!dy,!dx,dx===dy,Math.max(dx,dy)===1,!dy&&u>=x,!dx&&v>=y,(u-x+4)%4<2&&(v-y+4)%4<2,B[i]===B[j],dx+dy===1][k]
 })
}
function shift(B,group,amount){
 const old=group.map(j=>B[j]);
 group.forEach((j,i)=>B[j]=old[(i-amount+group.length)%group.length])
}
function action(B,k,i){
 const a=Math.floor(k/5),b=k%5,g=area(a,i,B);
 if(a===0||a===3||a===6||a===8){
  for(const j of g){
   const n=B[j];
   B[j]=a===8&&b===4?(n+1+i%3)%4:[(n+2)%4,(n+1)%4,(n+3)%4,3-n,(n%2)*2+(n>>1)][b]
  }
 }else if(a===1||a===5||a===7){
  if(b<2)shift(B,g,b?-1:1);
  else if(b===2)g.map(j=>B[j]).reverse().forEach((v,p)=>B[g[p]]=v);
  else if(b===3){const j=g.at(-1);[B[g[0]],B[j]]=[B[j],B[g[0]]]}
  else for(let p=1;p<g.length;p+=2){const u=g[p-1],v=g[p];[B[u],B[v]]=[B[v],B[u]]}
 }else if(a===2){
  const sum=g.reduce((n,j)=>n+B[j],0);
  g.forEach((j,h)=>{
   if(b===0)B[j]=Math.floor(sum/4)+(h<sum%4?1:0);
   if(b===1)B[j]=Math.min(3,B[j]+1);
   if(b===2&&j!==i&&B[j]&&B[i]<3){B[j]--;B[i]++}
   if(b===3)B[j]=0;
   if(b===4&&j!==i&&B[i]&&B[j]<3){B[i]--;B[j]++}
  })
 }else if(a===4){
  const pair=g.filter(j=>j>i);
  for(const j of pair){
   const u=2*i-j;
   if(b===0)[B[u],B[j]]=[B[j],B[u]];
   if(b===1)B[j]=B[u]=0;
   if(b===2)B[j]=B[u]=B[i];
   if(b===3)B[j]=B[u]=(B[j]+B[u])%4;
   if(b===4){B[j]=(B[j]+B[i])%4;B[u]=(B[u]+B[i])%4}
  }
 }else{
  const dirs=[[1,0],[0,1],[-1,0],[0,-1]],steps=[1,2,3,1,2][b];
  for(let j=0;j<steps;j++){
   const [dx,dy]=dirs[B[i]],next=((row(i)+dy+4)%4)*4+(col(i)+dx+4)%4;
   B[i]=(B[i]+(b===3?3:1))%4;i=next
  }
  B[i]=(B[i]+(b===4?3:2))%4
 }
}
function explain(k){
 const a=Math.floor(k/5),b=k%5;
 if(a===2)return '整列'+['总数均分，余数从上分','各加一，封顶 3','从同列各取一补至 3','全部清零','从此格依次分一给其余格'][b];
 if(a===4)return '周围对称格两两'+['交换','清零','复制中心值','改为两格之和','加上中心值'][b]+'，越界忽略';
 if(a===9)return '按 0右 1下 2左 3上 穿边行走 '+[1,2,3,1,2][b]+' 步，沿途'+(b===3?'减':'加')+'一，终点加'+(b===4?'三':'二');
 if(k===44)return "同色格依列分别加 1、2、3、1（按点击列）";
 return tracks[a]+'，按从左到右、从上到下'+effects[b+([1,5,7].includes(a)?5:0)]
}
function advance(B,k,m,i,last){
 if(!Number.isInteger(i)||i<0||i>15||m%5===1&&last===i)return null;
 const next=B.slice();
 const mark=m%5===3||m>=15;
 if(mark)next[i]=(next[i]+1)%4;
 action(next,k,i);
 // 清列会抹去先前的标记。镜响保留所点位置的一枚印记。
 if(k===13&&m%5===3)next[i]=1;
 if(m%5===2)shift(next,[0,1,2,3],1);
 if(m%5===3)action(next,k,15-i);
 if(m%5===4)next.reverse();
 return next.some((v,j)=>v!==B[j])?next:null
}
function objective(B,m){
 const sum=f=>cells.filter(f).reduce((n,j)=>n+B[j],0);
 if(m===15)return [0,1,2,3].map(i=>sum(j=>row(j)===i));
 if(m===16)return [0,1,2,3].map(i=>sum(j=>col(j)===i));
 if(m===17)return [0,1,2,3].map(i=>sum(j=>2*(row(j)>>1)+(col(j)>>1)===i));
 if(m===18)return [sum(j=>row(j)===col(j)),sum(j=>row(j)+col(j)===3)];
 if(m===19)return [0,1,2,3].map(i=>B.filter(x=>x===i).length);
 return B
}
function matches(B,g,m){return g.every((v,i)=>v<0||objective(B,m)[i]===v)}
const memo=new Map();
function game(id){
 if(memo.has(id))return memo.get(id);
 const k=Math.floor(id/20),m=id%20;
 let seed=id+1649;
 const roll=n=>{seed=(Math.imul(1664525,seed)+1013904223)>>>0;return Math.floor(seed/4294967296*n)};
 for(let attempt=0;attempt<180;attempt++){
  const start=cells.map(()=>roll(4)),path=[],goals=[];
  let B=start;
  const stages=m<5||m>=15?1:m<10?2:3;
  for(let u=0;u<stages;u++){
   const before=B;
   const len=stages===1?3+roll(3):stages===2?2:1+roll(2);
   for(let n=0;n<len;n++){
    const moves=cells.map(i=>advance(B,k,m,i,path.at(-1))).map((x,i)=>x?i:-1).filter(i=>i>=0);
    if(!moves.length)break;
    const i=moves[roll(moves.length)];
    B=advance(B,k,m,i,path.at(-1));path.push(i)
   }
   let goal=objective(B,m);
   if(m>=10&&m<15||stages===2&&!u){
    const diff=cells.filter(i=>before[i]!==B[i]);
    if(!diff.length)break;
    const pick=diff[roll(diff.length)];
    goal=B.map((v,i)=>i===pick||stages===2&&row(i)===row(pick)?v:-1)
   }
   if(matches(before,goal,m)||matches(start,goal,m))break;
   goals.push(goal)
  }
  if(goals.length!==stages||path.length<3)continue;
  const g={id,k,m,start,goals,path,limit:path.length+3};
  const end=replay(g,path);
  if(end?.won){memo.set(id,g);return g}
 }
 throw Error('无法构造 '+id)
}
function replay(g,moves){
 let B=g.start,stage=0,last=-1;
 for(const i of moves){
  if(stage===g.goals.length)return null;
  B=advance(B,g.k,g.m,i,last);if(!B)return null;
  last=i;if(matches(B,g.goals[stage],g.m))stage++
 }
 return {B,stage,won:stage===g.goals.length,lost:moves.length>=g.limit&&stage<g.goals.length}
}

let openIndex=null;
function stageName(id){
 const v=Number(id)-1;
 return Number.isInteger(v)&&v>=0&&v<1000?titles[Math.floor(v/20)]+' · '+styles[v%20]:''
}
function openStage(id){
 if(!stageName(id))return false;
 openIndex=Number(id)-1;
 try{window.openWssCalendar('arcade');return true}
 finally{openIndex=null}
}
function mount(root,state,save){
 let db=state.arcade91??={wins:{},runs:{}},selected=openIndex,page=Math.floor((openIndex??0)/100),mode=0,only=false,who=window.__WSS_CURRENT_USER;
 const name=id=>titles[Math.floor(id/20)]+' · '+styles[id%20];
 const btn=(op,t,css='',off=false)=>'<button type="button" data-op="'+op+'" class="'+css+'" '+(off?'disabled':'')+'>'+t+'</button>';
 const grid=(B,play,g)=>'<div class="board91">'+B.map((n,i)=>btn('tap'+i,n<0?'·':n,'tone'+n+(g?.[i]>=0?' goal91':''),!play)).join('')+'</div>';
 function render(){
  const total=Object.keys(db.wins).length;
  if(selected===null){
   const cards=Array.from({length:100},(_,j)=>page*100+j).filter(id=>!only||!db.wins[id]);
   root.innerHTML='<div class="top91"><strong>千戏馆　'+total+' / 1000</strong>'+btn('filter',only?'显示全部':'只看未通关')+btn('daily','今日推荐','gold91')+'</div><p>50 种棋盘玩法，每种 20 套赛制。首通得 2 活动积分。解开棋盘推进心愿与备战，重玩也计入。离开自动记步。</p><div class="top91">'+groups.map((s,i)=>btn('page'+i,s,page===i?'gold91':'')).join('')+'</div><div class="cards91">'+cards.map(id=>btn('open'+id,'<small>第 '+(id+1)+' 场 · '+(db.wins[id]?'✓ '+db.wins[id]+' 步':db.runs[id]?.length?'续玩':'未过')+'</small>'+name(id)+'<small>'+missions[id%20]+'</small>',db.wins[id]?'won91':'')).join('')+'</div>';
   root.scrollTop=0;return
  }
  const g=game(selected),moves=db.runs[selected]||[],{B,stage,won,lost}=replay(g,moves);
  const target=g.goals[won?stage-1:stage],n=moves.length;
  const extra=g.m%5===3||g.m>=15?g.k===13&&g.m%5===3?'清列后在落点留一个 1。':'先给落点加一，再操作。':'';
  const summary=g.m>=15;
  root.innerHTML='<div class="top91">'+btn('list','‹ 千戏馆')+'<strong>'+name(selected)+'</strong> '+(won?'过关':lost?'步数耗尽':'余 '+(g.limit-n)+' 步')+'</div>'+
   '<p>'+explain(g.k)+'。数字按 0 至 3 循环。'+extra+missions[g.m]+'。</p>'+
   '<div class="boards91"><div>当前棋盘'+grid(B,!won&&!lost,target)+'</div><div>目标 '+Math.min(stage+1,g.goals.length)+' / '+g.goals.length+
   (summary?'<p>'+['从上至下','从左至右','左上、右上、左下、右下','左上斜线、右上斜线','按 0 至 3 排列'][g.m-15]+'</p>当前 '+objective(B,g.m).join(' / ')+'<p style="color:#ffda88">目标 '+target.join(' / ')+'</p>':grid(target,false))+'</div></div>'+
   '<div class="top91">'+(won?'通关 · 最佳 '+db.wins[selected]+' 步 '+btn('next','下一场','gold91'):btn('undo','撤销','',!n)+btn('hint','指路'))+btn('retry','重玩')+'</div><p role="status">'+(mode||'依照目标点击左盘，· 可忽略。')+'</p>';
  root.scrollTop=0
 }
 root.onclick=e=>{
  const b=e.target.closest('button[data-op]');if(!b||!root.contains(b)||b.disabled||who!==window.__WSS_CURRENT_USER||state!==window.Arcade91.state())return;
  const before=[...root.querySelectorAll('.board91:first-of-type button[data-op^="tap"]')].slice(0,16).map(el=>el.textContent),top=root.scrollTop;
  const [op,val]=b.dataset.op.match(/[a-z]+|\d+/g),v=Number(val);mode='';
  if(op==='filter')only=!only;
  if(op==='page')page=v;
  if(op==='list')selected=null;
  if(op==='daily'||op==='open'||op==='next'){
   selected=op==='daily'?Math.floor(Date.now()/86400000)%1000:op==='next'?(selected+1)%1000:v;
   page=Math.floor(selected/100)
  }
  if(selected!==null){
   const g=game(selected),moves=db.runs[selected]??=[];
   if(op==='retry')moves.length=0;
   if(op==='undo'&&!replay(g,moves).won)moves.pop();
   const now=replay(g,moves);
   if(op==='hint'){
    const j=moves.findIndex((x,i)=>g.path[i]!==x);
    mode=j>=0?'先撤回 '+(moves.length-j)+' 步可回到示范路线。':'点第 '+(row(g.path[moves.length])+1)+' 行、第 '+(col(g.path[moves.length])+1)+' 列。'
   }
   if(op==='tap'&&!now.won&&!now.lost){
    const after=replay(g,[...moves,v]);
    if(!after)mode='这一步无变化或违反禁连点，请换一格。';
    else{
     moves.push(v);
     if(after.won){
      if(!db.wins[selected]){state.points+=2;mode='首通奖励已入账 · 活动积分 +2'}
      else mode='复练完成';
      const notice=window.SuperArc?.report('arcade',{win:true,owner:String(who||'guest'),mode:selected+1,moves:moves.length});
      if(notice)mode+=' · '+notice;
      const stamp95=window.League95?.won(7);if(stamp95)mode+=' · '+stamp95;
      db.wins[selected]=Math.min(moves.length,db.wins[selected]||Infinity)
     }else if(after.lost)mode='步数已用完，可撤销或重玩。';
     else if(after.stage!==now.stage)mode='已完成上一印，目标已更新。'
    }
   }
   if(['tap','undo','retry'].includes(op))save()
  }
  render()
  if(['tap','hint','undo','retry'].includes(op)){
   root.scrollTop=top;
   const cells=[...root.querySelectorAll('.board91 button[data-op^="tap"]')].slice(0,before.length)
   if(!WssMotion.reduced()&&!WssMotion.eco())cells.forEach((el,i)=>{
    if(el.textContent===before[i])return;
    const dist=op==='tap'?Math.abs(row(v)-row(i))+Math.abs(col(v)-col(i)):0
    el.animate([{scale:'.91',boxShadow:'inset 0 0 0 2px #fff9d9'},{scale:'1.035',boxShadow:'inset 0 0 12px #fbc77470',offset:.52},{scale:'1',boxShadow:'inset 0 0 0 transparent'}],{duration:280,delay:Math.min(105,23*dist),easing:'cubic-bezier(.23,.7,.3,1)'})
   })
   if(e.detail===0)root.querySelector('[data-op="'+b.dataset.op+'"]:not(:disabled)')?.focus({preventScroll:true})
  }
 };
 render()
}
return {mount,stageName,openStage}
})();
