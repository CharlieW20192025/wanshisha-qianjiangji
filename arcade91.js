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
  const pair=g.filter(j=>j>i&&g.includes(2*i-j));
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
 if(k===44)return "按从左到右、从上到下将格子依次标为 1、2、3，循环标记。同色格都加上所点位置的标记";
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
window.Credit89?.watch?.('arcade',()=>{
 const pane=document.getElementById('cal-pane-arcade'),modal=document.getElementById('wss-calendar-modal');
 if(!pane||!modal||pane.classList.contains('hidden')||modal.classList.contains('hidden')||modal.classList.contains('playing-festival')||modal.classList.contains('sailing110'))return null;
 return pane.dataset.arcClock==='play'?'arcade':pane.dataset.arcClock==='end'?'':null
});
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
const paintings=[2,3,71,18,31,63,53,49,64,34],icons=['lamp','boat','money','fire','point','leaf','compass','clock','book','map'];
function clean110(db,id){
 const g=game(id),moves=db.runs?.[id];
 if(!Array.isArray(moves)||moves.length>g.limit)return [];
 const s=replay(g,moves);
 return s&&!s.won?moves.slice():[]
}

 const fold121=s=>String(s||'').toLowerCase().normalize('NFKD').replace(/[\u0300-\u036f]/g,'').normalize('NFC');

const stageLookup121=new Map();
let lang121='';
function searchStage121(id,t){
 const label=stageName(id+1),aim=missions[id%20],group=groups[Math.floor(id/100)];
 if((label+aim+group).includes(t))return true;
 const tr=window.Locale97;
 if(!tr||tr.language==='zh-CN')return false;
 if(lang121!==tr.language){stageLookup121.clear();lang121=tr.language}
 if(!stageLookup121.has(id)){
  stageLookup121.set(id,fold121([label,aim,group].map(tr.text).join(' ')));
 }
 return stageLookup121.get(id).includes(t)
}
function mount(root,state){
 const art=Atlas110,ic=art.glyph,who=window.__WSS_CURRENT_USER,profile=PROFILE;
 let db=state.arcade91||{wins:{},runs:{}},selected=openIndex,topic=Math.floor((openIndex??0)/100),volume=Math.floor((openIndex??0)%100/20),only='all',message='',preview=false,pick=-1,tip=-1,query='',sheet=0,shelfTop=0;
 let moves=selected===null?[]:clean110(db,selected);
 const btn=(op,t,cls='',off=false,extra='')=>`<button data-op="${op}" type="button" class="${cls}" ${off?'disabled':''} ${extra}>${t}</button>`;
 const title=i=>titles[Math.floor(i/20)],roman=n=>String(n).padStart(2,'0');
 const st=x=>db.runs[x]?.length?'继续':db.wins[x]?db.wins[x]+' 步':'未过';
 function listing(){
  const heading=topic*100+volume*20;
  const needle121=fold121(query);
  const g=Array.from({length:query||only==='run'?1000:20},(_,j)=>query||only==='run'?j:j+heading).filter(id=>{
   if(only==='run'&&!db.runs?.[id]?.length||only==='new'&&db.wins[id])return false;
   if(query&&(/^[#]?\d+$/.test(query)?id+1!==+query.replace('#',''):!searchStage121(id,needle121)))return false;
   return true
  });
  const cap=20,num=Math.max(1,Math.ceil(g.length/cap));
  sheet=Math.min(num-1,Math.max(0,sheet));
  const choices=()=>g.slice(sheet*cap,(sheet+1)*cap).map(id=>btn('open'+id,`<i>${query||only==="run"?id+1:roman(id%20+1)}</i><span><b>${title(id)} · ${styles[id%20]}</b><small>${missions[id%20]}</small></span><em>${st(id)}</em>`,db.wins[id]?'passed110':db.runs[id]?.length?'saved110':'','',`aria-label="第 ${id+1} 场 ${stageName(id+1)}"`)).join('');
  const cards=`<div class="gameShelf110"><div class="shelfTitle110"><b>${query||only==='run'?'筛选结果':titles[topic*5+volume]+' · 第 '+(heading+1)+'–'+(heading+20)+' 场'}</b><small>${g.length} 场</small>${num>1?`<div class="pages91">${btn('prev',ic('back'),'',!sheet,'aria-label="上一页"')} ${sheet+1} / ${num} ${btn('more',ic('arrow'),'',sheet===num-1,'aria-label="下一页"')}</div>`:''}</div><div class="games110">${choices()||'<p>没有匹配的棋局，试试其他分类。</p>'}</div></div>`;
  if(root.querySelector('#find91')===document.activeElement){
   root.querySelector('.gameShelf110').outerHTML=cards;return
  }
  const book=Array.from({length:5},(_,i)=>topic*5+i);
  const solved=Array.from({length:100},(_,i)=>i+100*topic).filter(i=>db.wins[i]).length;
  const next=Object.keys(db.runs||{}).map(Number).filter(i=>db.runs[i]?.length).at(-1);
  root.innerHTML=`<div class="chessList110"><aside>
    ${art.img(paintings[topic])}
    <div class="chessTitle110"><small>千戏馆 · ${Object.keys(db.wins).length} / 1,000</small><h2>${groups[topic]}</h2>
    <p>第 ${roman(topic+1)} 卷　${solved} / 100 场</p></div>
    <div class="chessSpines110">${groups.map((s,i)=>btn('page'+i,ic(icons[i])+s,i===topic?'selected110':'')).join('')}</div>
    <div class="chessStart110">${btn('daily','今日推荐 '+ic('arrow'),'primary110')}${next!==undefined?btn('open'+next,'续玩 '+(next+1)+' 场'):''}</div>
   </aside><div class="books110">
    <div class="chessSearch110"><input id="find91" type="search" placeholder="编号或棋局名称" aria-label="搜索千戏馆棋局">
     ${btn('all','全部',only==='all'?'selected110':'')}${btn('new','未通关',only==='new'?'selected110':'')}${btn('run','续玩',only==='run'?'selected110':'')}</div>
    <nav>${book.map((b,i)=>btn('volume'+i,titles[b],volume===i?'selected110':'')).join('')}</nav>
    ${cards}</div></div>`;
  const search=root.querySelector('#find91');search.value=query;
  search.oninput=e=>{query=e.target.value.trim();sheet=0;shelfTop=0;listing()};
  root.scrollTop=0;
  root.querySelector('.games110').scrollTop=shelfTop
 }
 function board(B,play,goal,that,num=0){
  return `<div class="stones110 ${play?'here91':'there91'}" role="group" aria-label="${play?'当前棋盘':'目标棋盘'}">${B.map((v,i)=>{
   const marked=play&&goal?.[i]>=0,match=marked&&goal[i]===v;
   const c='stone'+v+(v<0?' free91':'')+(match?' correct91':marked?' target91':'')+(tip===i&&play?' hint91':'')+(that&&that[i]!==v?' predict91':'')+(pick===i&&play?' aiming91':'');
   const content=`<span>${v<0?'·':v}</span>${that&&that[i]!==v?'<b>'+that[i]+'</b>':''}`;
   return play?btn('tap'+i,content,c,num,`aria-label="第 ${row(i)+1} 行第 ${col(i)+1} 列，当前 ${v}${marked?'，目标 '+goal[i]:''}"`):`<div class="${c}">${content}</div>`
  }).join('')}</div>`
 }
 function render(){
  delete root.dataset.arcClock;
  if(selected===null){listing();return}
  const g=game(selected),now=replay(g,moves),{B,stage,won,lost}=now;
  root.dataset.arcClock=won||lost?'end':'play';
  const target=g.goals[won?stage-1:stage],n=moves.length;
  const projected=pick>=0?advance(B,g.k,g.m,pick,moves.at(-1)):null;
  const extra=g.m%5===3||g.m>=15?g.k===13&&g.m%5===3?'先在所选处加一，清列后保留一个 1。':'先给落点加一。':'';
  const rule=missions[g.m]+(g.m>=15?['','，禁连点','，每步后首行右移','，同时触发镜像格','，每步后全盘倒序'][g.m%5]:'');
  const position=g.m>=15?['从上到下的行和','从左到右的列和','四个象限的总和','两条对角线之和','数字 0 至 3 的数量'][g.m-15]:'';
  const compare=g.m>=15?`<div class="sum91"><div>${position}</div>${objective(B,g.m).map((v,i)=>`<span class="${v===target[i]?'correct91':''}"><em>${[i+1+' 行',i+1+' 列',['左上','右上','左下','右下'][i],['↘','↙'][i],'数字 '+i][g.m-15]}</em><b>${v}</b> → ${target[i]}${projected?'<i>预演 '+objective(projected,g.m)[i]+'</i>':''}</span>`).join('')}</div>`:board(target,false);
  const arc=PROFILE.arc104?.active;
  const result=won?`<strong>${ic('medal')} 已破局 · 最佳 ${db.wins[selected]} 步</strong>`:lost?'步数已尽':'还剩 '+(g.limit-n)+' 步';
  root.innerHTML=`<div class="chessPlay110">
   <div class="chessArt110">${art.img(paintings[topic])}<div>
    ${btn('list',ic('back')+' 千戏馆')}<span class="index91">第 ${selected+1} 场 · ${groups[topic]}</span>
    <h2>${stageName(selected+1)}</h2><p>${explain(g.k)}。数字按 0 到 3 循环。${extra}</p><b>${rule}。</b>
    <span class="merit110">${db.wins[selected]?'最佳 '+db.wins[selected]+' 步':'首通 +2 活动积分'}　·　自动记步</span>
   </div></div>
   <div class="chessArena110"><div class="chessRun110">
    <div class="progress91"><span>${result}</span><span>目标 ${Math.min(stage+1,g.goals.length)} / ${g.goals.length}</span></div>
    <div class="boards110"><div><small>${projected?'预演 · 右下数字为落子后':'当前棋盘'}</small>${board(B,true,g.m>=15?null:target,projected,won||lost)}</div><div><small>目标 · ${g.m>=15?'对照总数':'空点可忽略'}</small>${compare}</div></div>
    <p role="status" aria-live="polite">${message||(lost?'步数耗尽，撤回一步即可继续。':preview?'先点棋格预演变化，确认后落子。':'点左盘改变数字，青边表示此格符合目标。')}</p>
    <p hidden data-error110></p>
    <div class="chessButtons110">${won?btn('next','下一场','primary110')+btn('home','今日行旅')+(arc?btn('arc','返回星途'):''):btn('undo','撤回','',!n)+btn('hint','指路','',lost)+btn('preview',preview?'退出预演':'预演',preview?'selected110':'',lost)+(preview?btn('apply','落子','primary110',!projected):'')}${btn('retry','重玩')}</div>
   </div></div></div>`
 }
 function save(next,won=false){
  const runs={...db.runs},wins={...db.wins},first=won&&!wins[selected];
  if(!next.length||won)delete runs[selected];else runs[selected]=next;
  if(won)wins[selected]=Math.min(next.length,wins[selected]||Infinity);
  const events={...state,arcade91:{...db,wins,runs},points:state.points+(first?2:0)},patch={events};
  if(won){
   const arc=SuperArc.planWin('arcade',{win:true,owner:String(who||'guest'),mode:selected+1,moves:next.length},patch);
   const medal=window.League95?.won(7,patch);
   message=[first?'首通 · 活动积分 +2':'复练完成',arc,medal].filter(Boolean).join('　')
  }
  if(!art.commit(patch,!won)){message='';art.failIn(root);return false}
  state=events;db=events.arcade91;moves=next;
  if(won){art.sync();art.sound('win')}
  return true
 }
 root.onclick=e=>{
  const b=e.target.closest('button[data-op]');
  if(!b||b.disabled||!root.contains(b)||who!==window.__WSS_CURRENT_USER||state!==window.Arcade91.state()||profile!==PROFILE||root.classList.contains('hidden'))return;
  const [op,val]=b.dataset.op.match(/[a-z]+|\d+/g),v=op==='apply'?pick:Number(val);
  if(op==='home')return openWssCalendar();
  if(op==='arc'){document.getElementById('btn-close-calendar').click();return SuperArc.open()}
  const scroll=root.querySelector('.chessArena110')?.scrollTop||0;
  message='';tip=-1;
  if(op==='prev'||op==='more'){sheet+=op==='more'?1:-1;shelfTop=0}
  if(['all','new','run','page','volume'].includes(op)){shelfTop=0;sheet=0}
  if(['all','new','run'].includes(op)){only=op;if(op==='all')query=''}
  if(op==='page'||op==='volume'){if(op==='page'){topic=v;volume=0}else volume=v;query='';if(only==='run')only='all'}
  if(op==='list')selected=null;
  if(op==='daily'||op==='open'||op==='next'){
    if(selected===null)shelfTop=root.querySelector('.games110').scrollTop;
    selected=op==='daily'?Voyage110.makeRoute(getTodayKey()).legs[0].find(t=>t.hall==='arcade').mode-1:op==='next'?(selected+1)%1000:v;
    topic=Math.floor(selected/100);volume=Math.floor(selected%100/20);
    moves=clean110(db,selected);preview=false;pick=-1
  }
  let before,after;
  if(selected!==null){
   const g=game(selected),now=replay(g,moves);before=now.B;
   if(op==='preview'){preview=!preview;pick=-1}
   if(op==='retry'||op==='undo'){
    pick=-1;if(!save(op==='retry'?[]:moves.slice(0,-1)))return
   }
   if(op==='hint'){
    pick=-1;
    const j=moves.findIndex((x,i)=>g.path[i]!==x);
    const direct=j<0?g.path[moves.length]:cells.find(i=>replay(g,[...moves,i])?.won);
    if(direct!=null){tip=direct;message='点第 '+(row(tip)+1)+' 行、第 '+(col(tip)+1)+' 列。'}
    else message='先撤回 '+(moves.length-j)+' 步可回到示范路线。'
   }
   if((op==='tap'||op==='apply')&&!now.won&&!now.lost){
    const i=op==='apply'?pick:v,next=[...moves,i];
    after=replay(g,next);
    if(!after){pick=-1;message='这一步无变化或违反禁连点，请换一格。'}
    else if(preview&&op==='tap'){
     pick=i;message='会改变 '+after.B.filter((x,j)=>before[j]!==x).length+' 格。'+(after.won?'可以破局。':after.stage!==now.stage?'可以过印。':'')+'按「落子」确认。'
    }else{
     if(!save(next,after.won))return;
     pick=-1;
     if(!after.won&&after.lost)message='步数已用完，可撤回或重玩。';
     else if(!after.won&&after.stage!==now.stage)message='上一目标达成，目标已更新。'
    }
   }
  }
  render();
  if(!before)return;
  root.querySelector('.chessArena110').scrollTop=scroll;
  if(after&&pick<0&&art.motion())root.querySelectorAll('.here91 button').forEach((x,i)=>{
    if(before[i]===after.B[i])return;
    x.animate([{transform:'scale(.89)',boxShadow:'inset 0 0 0 3px #ffedbf'},{transform:'scale(1.045)'},{transform:'none'}],{duration:250,delay:(Math.abs(row(v)-row(i))+Math.abs(col(v)-col(i)))*22})
  });
  if(!e.detail)root.querySelector('[data-op="'+b.dataset.op+'"]:enabled')?.focus({preventScroll:true})
 };
 render()
}
function practice119(k,m=0){
 if(!Number.isInteger(k)||k<0||k>=titles.length||!Number.isInteger(m)||m<0||m>=styles.length)return null;
 let seed=437+k*7919+m*371;
 for(let z=0;z<18;z++){
  const board=cells.map(()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed>>>30});
  const outcomes=cells.map(i=>advance(board,k,m,i,-1));
  const hits=cells.filter(i=>outcomes[i]);if(!hits.length)continue;
  const goal=outcomes[hits[seed%hits.length]];
  const fits=cells.filter(i=>outcomes[i]?.every((v,t)=>v===goal[t]));
  if(fits.length<16)return {board,goal,outcomes,fits,rule:explain(k),aim:missions[m]+(m>=15?["","，禁连点","，每步后首行右移","，同时触发镜像格","，每步后全盘倒序"][m%5]:""),title:titles[k],family:groups[Math.floor(k/5)],variants:styles.slice()}
 }return null
}
return {mount,stageName,openStage,practice119}
})();
