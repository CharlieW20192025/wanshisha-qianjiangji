// 星轨联灯 • 一题一棵连通树。以活动编号为固定种子，只保存玩家转动的格号。
(()=>{
'use strict';
const spin=x=>(x<<1&15)|(x>>3);
function turns(x,y){
 let n=0;while(x!==y&&n<4){x=spin(x);n++}
 return n
}
function neighbor(i,k,n){
 const x=i%n;
 return k===0?i-n:k===1?x===n-1?-1:i+1:k===2?i+n:x?i-1:-1
}
function power(tiles,n,source){
 const lit=Array(n*n).fill(false),bad=Array(n*n).fill(0),links=Array(n*n).fill(0);
 for(let i=0;i<tiles.length;i++)for(let k=0;k<4;k++)if(tiles[i]&(1<<k)){
  if(tiles[neighbor(i,k,n)]&(1<<(k^2)))links[i]|=1<<k;
  else bad[i]|=1<<k
 }
 const queue=[source];lit[source]=true;
 for(let j=0;j<queue.length;j++){
  const i=queue[j];
  for(let k=0;k<4;k++)if(links[i]&(1<<k)){
   const z=neighbor(i,k,n);if(!lit[z]){queue.push(z);lit[z]=true}
  }
 }
 return {lit,bad,count:queue.length,win:queue.length===tiles.length&&!bad.some(Boolean)}
}
function make(id){
 if(!Number.isInteger(id)||id<1||id>10000)throw RangeError('星轨编号应为 1 至 10000');
 let state=Math.imul(id,0x9e3779b1)>>>0;
 const rand=limit=>{
  state^=state<<13;state^=state>>>17;state^=state<<5;
  return (state>>>0)%limit
 };
 const tier=id<=2000?0:id<=5000?1:id<=8000?2:3,n=[4,5,5,6][tier];
 const source=Math.floor((n-1)/2)*(n+1);
 const answer=Array(n*n).fill(0),fringe=[source];
 let edges=0;
 // 将未访问的相邻星体逐个接入。每个新节点只有一个父节点，不产生闭环。
 while(edges<n*n-1){
  const j=rand(4)>=tier?rand(fringe.length):fringe.length-1;
  const i=fringe[j],adj=[];
  for(let k=0;k<4;k++){
   const z=neighbor(i,k,n);
   if(z>=0&&z<n*n&&z!==source&&!answer[z])adj.push([k,z])
  }
  if(!adj.length){fringe.splice(j,1);continue}
  const [k,z]=adj[rand(adj.length)];
  answer[i]|=1<<k;answer[z]|=1<<(k^2);fringe.push(z);edges++
 }
 const lock=answer.map(m=>m===15);
 let start,cost;
 do{
  cost=0;
  start=answer.map((m,i)=>{
   let a=m;
   if(!lock[i])for(let k=rand(4);k>0;k--)a=spin(a);
   cost+=turns(a,m);return a
  })
 }while(cost<n*2||power(start,n,source).win);
 return {id,n,tier,source,start,answer,lock,limit:cost+[15,12,8,5][tier]}
}
// 提示始终沿同一棵目标树推进，优先纠正光源边缘。
function hint(game,tiles){
 const {n,source,answer}=game,{lit,bad}=power(tiles,n,source);
 let best=-1,weight=-1;
 for(let i=0;i<tiles.length;i++)if(tiles[i]!==answer[i]){
  let w=(lit[i]?7:0)+(bad[i]?2:0)+(i===source?10:0);
  for(let k=0;k<4;k++)if((answer[i]&(1<<k))&&lit[neighbor(i,k,n)])w+=4;
  if(w>weight){best=i;weight=w}
 }
 return best
}
if(typeof document==='undefined'){module.exports={make,spin,power,hint,turns};return}
const css=`
.sk104{display:grid!important;position:relative;isolation:isolate;box-sizing:border-box;container:sky104/size;contain-intrinsic-height:clamp(340px,calc(100dvh - 115px),650px);color:#ecf6ff;font:14px/1.45 "Microsoft YaHei UI","PingFang SC",system-ui,sans-serif;letter-spacing:.03em;min-width:0;min-height:0;width:100%;height:100%;overflow:auto;overscroll-behavior:contain;scrollbar-width:thin;scrollbar-color:#446582 transparent;background:radial-gradient(ellipse at 16% 26%,#1759777d,transparent 54%),radial-gradient(ellipse at 88% 72%,#55297177,transparent 50%),linear-gradient(137deg,#07172d,#0c1931 60%,#080f23);border-radius:12px;text-align:left;user-select:none}
.sk104 *{box-sizing:border-box}
.sk104::before{content:'';position:absolute;inset:0;z-index:-1;opacity:.58;background:radial-gradient(circle at 13px 12px,#d0f8ff 0 .7px,transparent 1px) 0 0/59px 71px,radial-gradient(circle at 24px 40px,#efcf9a 0 .6px,transparent 1px) 0 0/113px 103px,radial-gradient(circle at 20px 20px,#8ed6ff99 0 .8px,transparent 1px) 0 0/31px 37px}
.sk104 .sk-wrap{width:100%;max-width:990px;align-self:center;justify-self:center;display:grid;grid-template-columns:minmax(0,1fr) clamp(220px,31cqw,295px);align-items:center;gap:clamp(12px,3cqw,28px);padding:clamp(13px,2.5cqw,32px)}
.sk104 .sk-deck{position:relative;display:grid;gap:0;isolation:isolate;aspect-ratio:1;width:min(100%,max(224px,calc(100cqh - 68px)),580px);margin:auto;outline:1px solid #2c516b;border:1px solid #9cc2d575;outline-offset:4px;background:radial-gradient(ellipse at center,#15496077,#0c1935cc 68%);box-shadow:0 0 36px #39c9ea1a,inset 0 0 24px #6ad6ec20;border-radius:9px}
.sk104 .sk-deck::before{content:'';position:absolute;inset:-5px;border:1px solid #f0c17f;border-radius:13px;clip-path:polygon(0 0,9% 0,9% 91%,91% 91%,91% 9%,0 9%,0 0,100% 0,100% 100%,0 100%,0 91%,91% 91%,91% 9%,9% 9%,9% 91%,0 91%);pointer-events:none}
.sk104 button{cursor:pointer;touch-action:manipulation;appearance:none;-webkit-tap-highlight-color:transparent;font:inherit;line-height:1.15;font-weight:650;text-shadow:none;letter-spacing:inherit;min-width:0;min-height:0;margin:0;box-shadow:none;transition:none}
.sk104 .sk-node{display:grid;position:relative;align-items:stretch;width:100%;height:100%;padding:0;border:0;border-radius:6px;background:transparent;overflow:visible}
.sk104 .sk-node svg{position:absolute;inset:0;display:block;width:100%;height:100%;overflow:visible}
.sk104 .sk-node:before{content:'';position:absolute;inset:2%;background:radial-gradient(ellipse at 45% 45%,#356b8925,#12274b55);border:1px solid #83cde71c;border-radius:10%;pointer-events:none}
.sk104 .sk-node.hot:before{background:radial-gradient(ellipse at center,#3ebcc946,#0f4a654d 64%);border-color:#48ebff38}
.sk104 .sk-node.lamp:before{background:radial-gradient(ellipse at center,#feb73866,#623b3750);border-color:#fdce84ad}
.sk104 .sk-node.tip:before{border:2px solid #ffdb8c;background:#ffbe511f;box-shadow:inset 0 0 20px #f4b8443d;animation:sk104-pulse 1s infinite alternate}
.sk104 .sk-node.tip:after{content:'↻';position:absolute;top:-3%;right:-3%;display:grid;place-items:center;background:#ffdf95;color:#54401b;width:1.25em;height:1.25em;border-radius:50%;font-size:15px;z-index:3}
.sk104 button:focus-visible{outline:2px solid #ffd589;outline-offset:-2px;z-index:3}
.sk104 .sk-info{display:grid;gap:clamp(10px,2.2cqw,18px);min-width:0}
.sk104 .sk-serial{display:flex;align-items:center;gap:.5em;font-size:12px;letter-spacing:.1em;color:#a7c7df}
.sk104 .sk-serial:before{content:'';width:8px;height:8px;background:#8be8ff;transform:rotate(45deg);box-shadow:0 0 10px #75dfff}
.sk104 .sk-serial b{font-size:12px;color:#ffd885;margin-left:auto;letter-spacing:.08em}
.sk104 .sk-stat{display:grid;gap:6px;grid-template-columns:1fr 1fr}
.sk104 .sk-stat div{display:flex;align-items:center;justify-content:space-between;gap:.3em;background:#08152aac;border:1px solid #a1dbfa33;padding:9px 10px;border-radius:6px;color:#b8ccdb;font-size:12px}
.sk104 .sk-stat strong{font-size:18px;line-height:1.2;font-weight:750;color:#79efe3;font-variant-numeric:tabular-nums;letter-spacing:0}
.sk104 .sk-stat div+div strong{color:#ffda84}
.sk104 .sk-track{height:4px;margin-top:-6px;position:relative;border-radius:9px;background:#6d9db938;overflow:hidden}
.sk104 .sk-track span{height:100%;background:linear-gradient(90deg,#4bcce1,#a5ffdf);display:block;transition:width .24s}
.sk104 .sk-rule,.sk104 .sk-note{font-size:13px;line-height:1.65;color:#d9ebfe}
.sk104 .sk-rule b{color:#ffd681}.sk104 .sk-rule em{color:#ff9b86;font-style:normal}
.sk104 .sk-note{padding:10px 12px;background:#071627ab;border-left:2px solid #80e1f8;color:#97e9fd;border-radius:3px;min-height:63px}
.sk104 .sk-actions{display:grid;gap:6px;grid-template-columns:1fr 1fr 1fr}
.sk104 .sk-actions button{border:1px solid #85bee753;background:linear-gradient(#213f5e,#122846);font-size:13px;padding:0 3px;color:#d4efff;height:40px;border-radius:6px;white-space:nowrap}
.sk104 .sk-actions button:first-child{border-color:#ffe6ad99;background:linear-gradient(#ffe2a1,#eab765);color:#382411}
.sk104 .sk-actions button:disabled{opacity:.44;cursor:default}
.sk104 .sk-node:disabled{cursor:default;opacity:1}
.sk104 .sk-actions button:active:not(:disabled){transform:translateY(1px)}
.sk104 .sk-deck[data-end=win]{outline-color:#91fadb;box-shadow:0 0 38px #36d7ce66}
.sk104 .sk-deck[data-end=loss]{outline-color:#ff897c}
@media(hover:hover){.sk104 .sk-node:hover:not(:disabled):before{border-color:#a3eefa;background:#37798a45}.sk104 .sk-actions button:hover:not(:disabled){filter:brightness(1.15)}}
@keyframes sk104-pulse{to{box-shadow:inset 0 0 18px #ffbd564d,0 0 12px #fed47867}}
@container sky104 (max-width:560px){
 .sk104 .sk-wrap{grid-template-columns:minmax(0,1fr);gap:13px;padding:12px}
 .sk104 .sk-deck{width:min(100%,max(221px,calc(100cqh - 243px)),430px)}
 .sk104 .sk-info{display:contents}
 .sk104 .sk-serial{grid-row:1}
 .sk104 .sk-rule{grid-row:2;margin-top:-8px;line-height:1.45}
 .sk104 .sk-stat{grid-row:4}
 .sk104 .sk-stat div{padding:5px 9px}
 .sk104 .sk-stat strong{font-size:16px}
 .sk104 .sk-track{margin-top:-11px}
 .sk104 .sk-note{padding:4px 7px;min-height:0;line-height:1.45;margin-top:-6px}
 .sk104 .sk-actions{margin-top:-7px}
}
@container sky104 (max-height:500px) and (min-width:436px){
 .sk104 .sk-wrap{padding:9px;gap:14px;grid-template-columns:minmax(0,1fr) clamp(190px,37cqw,286px)}
 .sk104 .sk-info{display:grid;gap:6px}
 .sk104 .sk-deck{width:min(100%,max(196px,calc(100cqh - 22px)))}
 .sk104 .sk-info>*{grid-row:auto;margin:0}
 .sk104 .sk-actions button{height:33px;font-size:12px}
 .sk104 .sk-stat div{padding:5px;font-size:11px}
 .sk104 .sk-stat strong{font-size:15px}
 .sk104 .sk-rule,.sk104 .sk-note{font-size:12px;line-height:1.45}
 .sk104 .sk-note{padding:5px 7px;min-height:45px}
}
@container sky104 (min-width:436px) and (max-height:500px){
 .sk104 .sk-wrap{max-width:calc(100cqh + 337px)}
 .sk104 .sk-serial,.sk104 .sk-serial b{font-size:11px;letter-spacing:.02em;white-space:nowrap}
 .sk104 .sk-serial{gap:5px}
 .sk104 .sk-info{gap:5px}
 .sk104 .sk-note{min-height:0}
}
@container sky104 (max-width:435px) and (max-height:505px){
 .sk104 .sk-wrap{padding:9px;gap:10px}
 .sk104 .sk-rule{font-size:11px;line-height:1.3;margin-top:-5px}
 .sk104 .sk-deck{width:min(100%,max(205px,calc(100cqh - 200px)))}
 .sk104 .sk-actions button{height:34px}
 .sk104 .sk-note{font-size:12px}
 .sk104 .sk-track{margin-top:-8px}
}
.sk104{background:radial-gradient(ellipse at 44% 45%,#03132b66,#06172dce),url(ink/scene92-34.webp) 50% 50%/cover,url(ink/scene92-34-s.webp) 50% 50%/cover}
.sk104 .sk-deck{background:linear-gradient(125deg,#05162cef,#081736ef);box-shadow:0 10px 60px #010e1ddd}
.sk104 .sk-info{padding:21px;border:1px solid #97d9f85e;background:linear-gradient(130deg,#0c2b3be8,#071729f7);border-radius:10px}
.sk104 .sk-node.tip:before{animation-iteration-count:3}
@container sky104 (max-height:500px) and (min-width:436px){.sk104 .sk-info{padding:9px}}
@media(prefers-reduced-motion:reduce){.sk104 *,.sk104 *:before{animation:none!important;transition:none!important}}
`;
const ends=[[50,0],[100,50],[50,100],[0,50]];
function plate(mask,hot,bad,lamp,fixed,variant){
 const accent=lamp?'#ffda7e':hot?'#68ffea':'#98bedb',color=lamp?'#ffeeb4':hot?'#defffe':'#bdd2ed';
 let guide='',fail='',arc='';
 for(let k=0;k<4;k++){
  if(mask&(1<<k))guide+='M50 50L'+ends[k].join(' ');
  if(bad&(1<<k))fail+='<g transform="rotate('+k*90+' 50 50)"><path d="M44 5L50 2 56 5 50 9Z" fill="#ff836b" stroke="#5a2630" stroke-width="1.5"/></g>'
 }
 const d=variant%3===0?32:variant%3===1?23:13;
 arc='<g transform="rotate('+d+' 50 50)" fill="none" stroke="'+accent+'">'+
  '<circle cx="50" cy="50" r="32" stroke-opacity=".24" stroke-width=".85" stroke-dasharray="32 6 4 8"/>'+
  '<circle cx="50" cy="50" r="38" stroke-opacity=".4" stroke-width="2.1" stroke-dasharray="1 14"/>'+
  '<circle cx="18" cy="50" r="1.8" fill="'+accent+'" stroke="none"/></g>';
 if(hot)arc+='<g transform="rotate('+d+' 50 50)"><circle cx="50" cy="50" r="28" fill="none" stroke="'+accent+'" stroke-width="1.1" stroke-dasharray="13 9" opacity=".5"/><path d="M80 45L81 49 85 50 81 51 80 55 79 51 75 50 79 49Z" fill="'+accent+'"/></g>';
 const star=lamp?
  '<circle cx="50" cy="50" r="22" fill="#583919" stroke="#f9cc71" stroke-width="1.6"/><path fill="#fff0b2" stroke="#ffbe59" stroke-width="2" d="M50 26 54 41 66 34 60 46 74 50 60 54 66 66 54 60 50 74 46 60 34 66 40 54 26 50 40 46 34 34 46 41Z"/><circle cx="50" cy="50" r="6" fill="white"/>':
  '<circle cx="50" cy="50" r="14" fill="#0b263d" stroke="'+accent+'" stroke-width="2"/>'+
  (hot?'<path fill="#defffe" d="M50 36 54 46 64 50 54 54 50 64 46 54 36 50 46 46Z"/>':'<circle cx="50" cy="50" r="5.5" fill="#b2c8eb"/>');
 return '<svg aria-hidden="true" viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg">'+arc+
  '<g fill="none" stroke-linejoin="round" stroke-linecap="butt"><path d="'+guide+'" stroke="#06172e" stroke-width="14"/>'+
  '<path d="'+guide+'" stroke="'+accent+'" stroke-width="'+(hot?12:8)+'" opacity="'+(hot ? .49 : .43)+'"/>'+
  '<path d="'+guide+'" stroke="'+color+'" stroke-width="'+(hot?4.1:2.7)+'"/></g>'+fail+star+
  (fixed?'<path d="M76 80V76a5 5 0 0 1 10 0v4 M74 80h14v10H74Z" stroke="#f4c47d" fill="#0a1934" stroke-width="2.4"/>':'')+'</svg>'
}
function mount(container,id,done,cache={}){
 const game=make(id),{source,n,limit,lock,answer,start,tier}=game;
 const size=n*n,title=['引星','巡天','星海','天穹'][tier];
 let moves=[],tiles=start.slice(),last=[],tip=-1;
 // Resume by replay only. Neither an invalid move nor a pre-solved import can settle a reward.
 const old=cache.moves;
 if(Array.isArray(old)&&old.length<=limit){
  for(const i of old){
   if(!Number.isInteger(i)||i<0||i>=size||lock[i]){moves=[];tiles=start.slice();break}
   moves.push(i);tiles[i]=spin(tiles[i]);
   if(power(tiles,n,source).win){moves=[];tiles=start.slice();break}
  }
 }
 const shell=document.createElement('div');shell.className='sk104';
 shell.innerHTML='<style>'+css+'</style><div class="sk-wrap">'+
 '<div class="sk-deck" role="group" aria-label="星轨联灯，按方向键选择，回车旋转" style="grid-template-columns:repeat('+n+',minmax(0,1fr));grid-template-rows:repeat('+n+',minmax(0,1fr))"></div>'+
 '<div class="sk-info"><div class="sk-serial">星轨联灯 '+String(id).padStart(5,'0')+'<b>'+title+' · '+n+' 行 '+n+' 列'+'</b></div>'+
 '<div class="sk-rule">点按方格顺时针转 90°，让<b>金色恒星</b>的光点亮所有星星。<em>红点</em>是尚未接通的轨道。</div>'+
 '<div class="sk-stat"><div>点亮<strong></strong></div><div>剩余步数<strong></strong></div></div>'+
 '<div class="sk-track"><span></span></div>'+
 '<div class="sk-note" role="status" aria-live="polite"></div>'+
 '<div class="sk-actions"><button type="button">提示</button><button type="button">撤销</button><button type="button">重开</button></div>'+
 '</div></div>';
 const select=q=>shell.querySelector(q),board=select('.sk-deck'),note=select('.sk-note'),meter=select('.sk-track span');
 const [light,left]=shell.querySelectorAll('.sk-stat strong'),[give,undo,reset]=shell.querySelectorAll('.sk-actions button');
 const cells=tiles.map((_,i)=>{
  const b=document.createElement('button');b.type='button';b.className='sk-node';b.dataset.tile=i;
  b.onclick=()=>rotate(i);board.appendChild(b);return b
 });
 function coord(i){return '第 '+(Math.floor(i/n)+1)+' 行第 '+(i%n+1)+' 列'}
 function paint(message){
  const {lit,bad,count,win}=power(tiles,n,source),remaining=limit-moves.length;
  const lost=!win&&remaining<=0;
  board.dataset.end=win?'win':lost?'loss':'';
  give.disabled=win||lost;undo.disabled=win||!moves.length;
  light.textContent=count+' / '+size;left.textContent=remaining;meter.style.width=(count/size*100)+'%';
  for(let i=0;i<size;i++){
   const b=cells[i],hot=lit[i],sig=tiles[i]+':'+bad[i]+':'+hot;
   if(last[i]!==sig){
    b.innerHTML=plate(tiles[i],hot,bad[i],i===source,lock[i],i+id);
    const directions=['上','右','下','左'].filter((_,k)=>tiles[i]&(1<<k)).join('、');
    b.setAttribute('aria-label',coord(i)+'，'+(i===source?'恒星，':'')+(hot?'已亮':'未亮')+'，朝'+directions+(lock[i]?'，固定':''));
    last[i]=sig
   }
   b.className='sk-node'+(hot?' hot':'')+(i===source?' lamp':'')+(i===tip?' tip':'');
   b.disabled=win||lost||lock[i]
  }
  if(win){
   note.textContent='星网贯通！用了 '+moves.length+' 步，全部 '+size+' 颗星已点亮。';

  }else if(lost)note.textContent='步数已尽。可以撤销上一步，或重开同一张星图。';
  else if(message)note.textContent=message;
  else if(tip>=0){
   const a=turns(tiles[tip],answer[tip]);
   note.textContent=coord(tip)+'，再转 '+a+' 次。'
  }else{
   let debt=0;
   for(let i=0;i<size;i++)debt+=turns(tiles[i],answer[i]);
   note.textContent=debt>remaining?'参考路线还要 '+debt+' 步。可撤销或重开，再按提示推进。':
    moves.length?'还差 '+(size-count)+' 颗星。可以从发亮的端口向外接。':'先接通恒星周围的星轨，卡住时点「提示」。'
  }
 }
 function write(next,end=false){
  try{
   if(end?done?.(next.length)!==false:cache.save?.(next)!==false)return true
  }catch(e){console.warn('星图保存失败',e)}
  note.textContent='未保存这一步，请确认账号及剩余空间后重试。';
  return false
 }
 function rotate(i){
  if(cells[i].disabled)return;
  const next=[...moves,i],out=tiles.slice();
  out[i]=spin(out[i]);
  const end=power(out,n,source).win;
  if(!write(next,end))return;
  moves=next;tiles=out;
  if(i!==tip||tiles[i]===answer[i])tip=-1;
  paint();
  if(!cells[i].isConnected||!(window.Atlas110?.motion()??!matchMedia('(prefers-reduced-motion:reduce)').matches))return;
  cells[i].firstElementChild?.animate?.([{transform:'rotate(-90deg)'},{transform:'rotate(0deg)'}],{duration:155,easing:'ease-out'});
  if(end)board.animate?.([{boxShadow:'0 0 0 transparent'},{boxShadow:'0 0 48px 7px #a0fcd690'},{boxShadow:'0 0 38px #36d7ce66'}],{duration:850})
 }
 give.onclick=()=>{tip=hint(game,tiles);paint()};
 undo.onclick=()=>{
  if(undo.disabled||!write(moves.slice(0,-1)))return;
  const i=moves.at(-1);moves=moves.slice(0,-1);tiles[i]=spin(spin(spin(tiles[i])));tip=-1;paint()
 };
 reset.onclick=()=>{
  if(!write([]))return;
  moves=[];tiles=start.slice();tip=-1;
  paint('星图已重置，提示和撤销均不扣步数。')
 };
 board.onkeydown=e=>{
  const k=['ArrowUp','ArrowRight','ArrowDown','ArrowLeft'].indexOf(e.key);if(k<0||!e.target.matches('button'))return;
  e.preventDefault();e.stopPropagation();
  let z=Number(e.target.dataset.tile);
  do{z=neighbor(z,k,n)}while(z>=0&&z<size&&lock[z]);
  if(z>=0&&z<size)cells[z].focus()
 };
 container.replaceChildren(shell);paint(moves.length?'从第 '+moves.length+' 步继续。每次旋转都会自动保存。':'')
}
window.Sky104=Object.freeze({mount});
})();
