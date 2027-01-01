/* 鹤刃行 · 本篇直达和大厅入口共用同一套操作、战斗与本机记录。 */
(()=>{
'use strict';
const C=window.CraneCombat,V=window.CraneView,S=window.CraneVault,R=C.Road;
const {WEAPONS,MODES,DIFFICULTY,STAGES,BOOKS,SETS,SEALS,FIELDS,FOES}=C;
const cover=document.getElementById('edge-cover'),lobby=document.getElementById('gate-edge');
const audio=new V.Foley();
let dlg,root,$,layer,arena,notice,canvas,img={},painter,owner,account,vault,data,entry;
let s=null,screen='',subBack=null,clock=0,acc=0,anim=0,preview=null,lastSave=0,token=0;
let clearMouse=()=>{},pad=null,mouse=null,mouseFocus=false,touch=false,pressed={},held=new Set(),cursors=new Map(),aimStick=null;
let queue=[],nextAlert=0,timer=0,recording=0,loading=false,lastHud=0,duel=0,lockTill=0;
const profile=()=>window.__WSS_CURRENT_USER||'';
window.Credit89?.watch?.('edge',()=>{
 if(!dlg?.open||!s)return null;
 return screen==='fight'&&s.phase==='fight'&&!s.practice&&!s.spar121&&owner===profile()?'edge':''
});
const time=n=>String(Math.floor(n/3600)).padStart(2,'0')+':'+String(Math.floor(n/60)%60).padStart(2,'0');
const ico=n=>'<i class="icon" aria-hidden="true" style="--x:'+n%4*100/3+'%;--y:'+Math.floor(n/4)*100/3+'%"></i>';
const numbers=new Intl.NumberFormat('zh-CN'),sc=n=>numbers.format(Number(n||0));
const roleIcon=i=>i<3?ico(i):'<i class="rolepic role'+i+'"></i>';
const btn=(action,text,cl='',attrs='')=>'<button type="button" data-a="'+action+'" class="'+cl+'" '+attrs+'>'+text+'</button>';
const opt=(a,t,on,cl='',attrs='')=>btn(a,t,cl+(on?' on':''),'aria-pressed="'+!!on+'" '+attrs);
const tag=(t,cl='')=>'<span class="tag '+cl+'">'+t+'</span>';
const keyName=k=>window.Keys90?.name?.('edge',k)||({Space:'空格',Escape:'Esc',ArrowLeft:'←',ArrowRight:'→'}[k]||k.replace(/^(Key|Digit)/,''));
const key=k=>'<kbd>'+keyName(k)+'</kbd>';
const keys=()=>['KeyW','KeyA','KeyS','KeyD'].map(keyName).join('');
const title=n=>'<span class="seal">'+n+'</span>';
const bookName=id=>'<b style="color:'+SETS[BOOKS[id].set].ink+'">'+BOOKS[id].name+'</b>';
const modeTag=(g)=>MODES[g.mode].name+' · '+DIFFICULTY[g.diff].name;
const stageTitle=g=>g.spar121?.roadSkin!=null?'敌谱对练':C.expedition(g.mode)?progress(g):g.road?R.title(g.road)+' · 第 '+(g.cleared+1)+' 节':g.practice?(g.practice===true?'试刃教学':'演武场'):g.mode===3?'第 '+(g.cleared+1)+' 层':(g.cleared+1)+' / '+C.maxStages(g)+'　'+STAGES[g.stage][0];
const volume=()=>btn('sound','音效 '+(data.sound?'开':'关'),'quiet','aria-pressed="'+data.sound+'"');
const ForgeUI=window.CraneArmory({
 d:()=>data,root:()=>root,page,btn,toast:showToast,persist,confirmBox,home,
 cheat:()=>mask127!==0,clear:()=>{mask127=0},old:()=>workshop127(0),rush:back=>{
   const start=()=>launch(false,false,0,{mode:5,weapon:data.weapon,diff:data.diff});
   if(S.saved(data,5))return confirmBox('重新连战六将？','仅替换「连战六将」的续战，其他模式不受影响。',start,back,'出战');
   start()
 }
});
const Horizon=window.CraneHorizon({
  forge:ForgeUI,
  d:()=>data,root:()=>root,page,btn,opt,confirmBox,toast:showToast,home,persist,launch,time,sc,ico,keyName,
  preview:preview133,saveFight,fight,stats,leave:saveAndHome
});
function mount(){
  dlg=document.createElement('dialog');dlg.id='crane-edge';dlg.setAttribute('aria-label','鹤刃行 · 单机动作闯关');
  document.body.appendChild(dlg);
  const host=document.createElement('div');host.id='edge-root';dlg.appendChild(host);
  root=host.attachShadow({mode:'open'});$=sel=>root.querySelector(sel);
  root.innerHTML=(window.WssLetter?.shadow||'')+'<link rel="stylesheet" href="crane-edge.css?v=river27&perf=wing1"><link rel="stylesheet" href="crane-road.css?v=rise132"><link rel="stylesheet" href="crane-armory.css?v=smith27"><link rel="stylesheet" href="crane-selection.css?v=voyage1383"><div class="world" id="world">'+
    '<div id="match" hidden><div class="board"><canvas id="battle" data-ink-ignore width="1120" height="630" aria-label="鹤刃行战场"></canvas></div><div id="hud"></div><div id="inputs"></div></div>'+
    '<main id="page"></main><div id="toast" role="status" hidden></div><div id="badge" hidden></div></div>';
  canvas=$('#battle');arena=$('#match');layer=$('#page');notice=$('#toast');
  root.addEventListener('click',click);root.addEventListener('contextmenu',e=>e.preventDefault());
  Keys90.field(dlg,()=>screen==='fight');
  clearMouse=Keys90.mousePair(root,e=>screen==='fight'&&!e.target.closest('[data-a]'),mouseButton);
  root.addEventListener('pointerdown',down);root.addEventListener('pointermove',move);
  for(const ev of ['pointerup','pointercancel','lostpointercapture'])root.addEventListener(ev,up);
  root.addEventListener('input',e=>{
    if(e.target.id==='cutTime'&&preview){
      preview.auto=false;preview.end=+e.target.value;preview.t=0;preview.clip=C.cut(s,preview.end);
      updateCut();
    }
  });
  dlg.addEventListener('cancel',e=>{e.preventDefault();back()});
  dlg.addEventListener('close',shutdown);
  window.addEventListener('keydown',keyDown,true);
  window.addEventListener('keyup',keyUp,true);
  let resizeFrame=0;
  const resize=()=>{
    if(!dlg.open||resizeFrame)return;
    resizeFrame=requestAnimationFrame(()=>{resizeFrame=0;layout()});
  };
  window.addEventListener('resize',resize);
  window.visualViewport?.addEventListener('resize',resize);
  window.addEventListener('blur',loseFocus);
  window.addEventListener('pagehide',loseFocus);
  document.addEventListener('visibilitychange',()=>{if(document.hidden)loseFocus()});
  window.addEventListener('storage',e=>{if(dlg.open&&vault?.k===e.key){loseFocus();persist()}});
}
function showToast(text,ms=2450){
  clearTimeout(timer);notice.textContent=text;notice.hidden=false;
  if(ms)timer=setTimeout(()=>notice.hidden=true,ms);
}
// Coalesce menu preferences only. Checkpoints, inventory changes and rewards still write immediately.
let pendingChoice=0;
function queueChoice(){
  clearTimeout(pendingChoice);
  pendingChoice=setTimeout(flushChoice,240);
}
function flushChoice(){
  if(pendingChoice&&data)return writeVault();
}
function persist(){
  if(!data||!dlg?.open)return;
  return writeVault();
}
function writeVault(){
  clearTimeout(pendingChoice);pendingChoice=0;
  if(profile()!==owner||window.__wssCanWrite81?.()===false||window.Credit89?.stale){
    showToast('账号正在切换，已暂停写入本机记录。',0);return false;
  }
  const warn=vault.write();
  if(warn){showToast(warn,0);return false}
  return true;
}
function saveFight(){
  if(!s||s.build127?.mask||s.practice||s.spar121||!['fight','pick'].includes(s.phase))return;
  S.hold(data,s);lastSave=performance.now();return persist();
}
function stopInput(){
  clearMouse();
  if(pad&&$('#stick'))$('#stick').removeAttribute('style');
  for(const el of root.querySelectorAll('.held'))el.classList.remove('held');
  held.clear();cursors.clear();pressed={};pad=null;mouse=null;aimStick=null;mouseFocus=false;
}
function shutdown(){
  if(!data)return;
  flushChoice();stopWind();
  token++;(globalThis.Motion136?.cancel||cancelAnimationFrame)(anim);anim=0;stopInput();
  clearTimeout(timer);loading=false;
  if(s&&!s.build127?.mask&&!s.practice&&!s.spar121&&['fight','pick'].includes(s.phase)&&profile()===owner&&window.__wssCanWrite81?.()!==false&&!window.Credit89?.stale){
    S.hold(data,s);vault.write();
  }
  layer.replaceChildren();$('#inputs').replaceChildren();$('#hud').replaceChildren();arena.hidden=true;
  s=null;data=null;preview=null;screen='';painter=null;
  canvas.width=canvas.height=1;img={};V.releaseArt?.();
  document.dispatchEvent(new Event('wss-crane-visibility'));
  entry?.focus({preventScroll:true});
}
function exit(){
  if(screen==='fight'&&!s.practice){pause();return}
  if(!arena.hidden)saveFight();
  flushChoice();dlg.close();
}
function loseFocus(){
  if(!dlg?.open)return;
  flushChoice();stopInput();
  if(screen==='fight')pause();
}
function open(from){
  if(!dlg)mount();
  if(dlg.open)return;
  mask127=0;filter133=-1;page131=0;owned131=false;slot127=0;tab127=0;entry=from;owner=profile();
  let storage=null;try{storage=localStorage}catch{}
  vault=S.open(storage,owner);data=vault.d;audio.enabled=data.sound;audio.wake();
  touch=matchMedia('(pointer:coarse)').matches||navigator.maxTouchPoints>0&&innerWidth<1080;
  notice.hidden=true;$('#badge').hidden=true;
  dlg.showModal();document.dispatchEvent(new Event('wss-crane-visibility'));layout();home();
  if(vault.warning)showToast(vault.warning,0);
  const id=++token;
  V.preload([...V.common,WEAPONS[data.weapon].id]).then(all=>{if(token===id)Object.assign(img,all)}).catch(()=>{});
}
for(const el of [cover,lobby])if(el){
  el.addEventListener('click',e=>{e.preventDefault();e.stopPropagation();open(el)});
  el.addEventListener('keydown',e=>{if(e.code==='Enter'||e.code==='Space')e.stopPropagation()});
}
let loadoutScroll133=0;
function page(name,markup,backFn=null,over=false){
  // Restore scroll when returning from a subpage such as the forge or profession list.
  stopWind();
  if(screen==='loadout')loadoutScroll133=layer.querySelector('.scroll')?.scrollTop||0;
  if(name==='home')loadoutScroll133=0;
  stopInput();(globalThis.Motion136?.cancel||cancelAnimationFrame)(anim);anim=0;preview=null;subBack=backFn;
  screen=name;layer.hidden=false;layer.className=name;arena.hidden=!over;
  $('#world').dataset.screen=name;
  // Menus with their own artwork should keep it when the host decorates generic controls.
  layer.toggleAttribute('data-crane-panel',['pick','loadout','hrBrief','hrMap','hrPage','pause','spar','forge127','vault','dojo','armory','settings','confirm','help','records','cut','transfer'].includes(name));
  layer.innerHTML=markup;layer.scrollTop=0;
  window.Folio89?.route(dlg,name,layer,'crane',false,data.still);
  $('#badge').hidden=true;
  const first=$('[data-focus]')||$('#page button:not(:disabled)');
  first?.focus({preventScroll:true});
  if(name==='loadout'&&loadoutScroll133)layer.querySelector('.scroll').scrollTop=loadoutScroll133;
}
function heading(caption,extra='',action='back'){
  return '<header>'+btn(action,'<span class="arr">‹</span> '+(action==='exit'?(entry===cover?'封面':'大厅'):'返回'),'quiet back')+
    '<h2>'+caption+'</h2><div class="right">'+extra+'</div></header>';
}
function frame(caption,main,extra='',cls=''){
  return '<section class="sheet '+cls+'">'+heading(caption,extra)+'<div class="scroll">'+main+'</div></section>';
}
function confirmBox(caption,text,yes,no,accept='确定'){
  account=yes;
  page('confirm','<section class="ask">'+title('令')+'<h2>'+caption+'</h2><p>'+text+
    '</p><div class="line">'+btn('back','取消')+btn('accept',accept,'go')+'</div></section>',no,!arena.hidden);
}
let page131=0,owned131=false,step131=1;
const shapes131=[
 'M20 10L30 7Q36 19 42 7L52 10 65 29 53 36 49 30 54 59 36 66 18 59 23 30 19 36 7 29Z M27 12L45 33 36 58 27 33 45 12 M21 41H51',
 'M61 6L58 22 30 49 23 42Z M61 6L26 46 M15 36L36 57 40 51 21 32Z M22 45L9 58 14 63 27 50Z M7 59L13 65 9 69 3 63Z',
 'M19 8L53 8 58 19 48 55 36 65 24 55 14 19Z M16 18L36 27 56 18 M21 38L36 50 51 38 M19 29L36 40 53 29 M28 9L36 18 44 9',
 'M12 6Q13 22 36 30Q59 22 60 6 M36 22L54 40 36 61 18 40Z M36 31L45 40 36 51 27 40Z M36 61V69 M31 61L27 68 M41 61L45 68',
 'M8 19L23 30 36 7 49 30 64 19 55 53 36 60 17 53Z M14 42L36 48 58 42 M20 30L36 39 52 30 M36 8V26 M16 50H56',
 'M26 9H56L51 42 59 57 53 63 9 61 6 52 24 41Z M25 18L54 20 M25 27L53 29 M23 36L50 38 M8 54L57 55 M26 41L39 53'
];
function icon131(id){
 if(id<0)return '';
 const k=Math.floor(id/6),h=(k%10)*36+Math.floor(k/10)*11,j=id%6,t=Math.floor(k/10)%10,q=S.Forge.tier(id),color=colors133[q];
 const rays=Array.from({length:5+t},(_,i)=>'<path transform="rotate('+360*i/(5+t)+' 36 36)" d="M36 1L38 9 36 13 34 9Z"/>').join('');
 return '<svg class="gear131" aria-hidden="true" viewBox="0 0 72 72"><circle cx="36" cy="36" r="34" fill="hsl('+h+' 49% 16%)" stroke="'+color+'" stroke-width="3"/><g fill="hsl('+h+' 94% 78%)">'+rays+'</g><path d="'+shapes131[j]+'" fill="hsl('+h+' 62% 38%)" stroke="#231622" stroke-width="5" stroke-linejoin="round"/><path d="'+shapes131[j]+'" fill="hsl('+h+' 62% 38%)" stroke="#ffe1a0" stroke-width="2" stroke-linejoin="round"/><path d="M36 27L43 36 36 45 29 36Z" stroke-linejoin="round" transform="rotate('+((k*37)%90)+' 36 36)" fill="hsl('+((h+55)%360)+' 96% 65%)" stroke="#fff4ca" stroke-width="2"/><path d="M36 29L36 36 31 36Z" fill="#fff"/></svg>'
}

let filter133=-1;const colors133=["#d7e1e5","#68f5bb","#69caff","#e6a1ff","#ffcb63"];
let mask127=0,slot127=0,tab127=0;
const gearName=j=>j<0?'空置':S.Forge.clans[Math.floor(j/6)]+S.Forge.slots[j%6];
function workshop127(tab=tab127,keep=false){
 const y=keep?$('.scroll')?.scrollTop||0:0;
 tab127=tab;
 const g=data.growth,F=S.Forge,b=F.build(g),left=Math.min(2600,6+g.xp)-g.pts.reduce((a,n)=>a+n,0);
 const tag=data.mode===1?'每日同图 · 强制原始':!g.enabled?'原始属性':mask127?'秘籍局':'成长属性';
 const tabs=['修行配点','旧藏装备','秘籍','百炼'].map((n,i)=>opt('tab127:'+i,n,i===tab)).join('')+btn('sm-workshop','万锻阁 · 新装备 ›','secondary');
 const lines=F.stats.map((n,i)=>'<div class="row127"><strong>'+n+'</strong><span>'+g.pts[i]+' / '+F.caps[i]+'</span>'+btn('minus127:'+i,'−','',g.pts[i]?'':'disabled')+btn('plus127:'+i,'＋','',left&&g.pts[i]<F.caps[i]?'':'disabled')+'<b>+'+b.v[i]+([0,3].includes(i)?'':'%')+'</b></div>').join('');
 let body;
 if(!tab)body='<div class="line">每次 '+[1,10,50,100].map(n=>opt('step131:'+n,n+' 点',step131===n)).join('')+'</div><p>可分配 <b id="left133">'+left+'</b> 点　·　累计修行 '+g.xp+'　·　末列含装备与套装加成</p><div class="grid127">'+lines+'</div><div class="line">'+opt('auto127','自动分配 '+(g.auto?'开':'关'),g.auto)+btn('reset127','免费洗点')+btn('balance127','均匀分配')+'</div><p>初始 6 点。正式落败至少 +1，获胜至少 +6，每过两阵额外 +1，最多分配 2600 点。超过原上限后每点收益递减，初气溢出每 5 点转为 1 点绝技回气。自动分配只处理新获得的点数。原始模式仍能积累奖励。</p>';
 else if(tab===1){
 const j=slot127;
 const ids=[];
 for(let id=j;id<30000;id+=6)if((filter133<0||F.tier(id)===filter133)&&(!owned131||g.rank[id]))ids.push(id);
 const pages=Math.max(1,Math.ceil(ids.length/10));page131=Math.min(pages-1,page131);
 body='<div class="grid127 slots131">'+F.slots.map((n,i)=>opt('slot127:'+i,icon131(g.wear[i])+n+' · '+gearName(g.wear[i]),j===i)).join('')+'</div><div class="line">'+opt('grade127:0','全部',filter133===-1)+F.quality.map((name,k)=>opt('grade127:'+(k+1),'<span style="color:'+colors133[k]+';text-shadow:0 1px 3px #000">'+name+' '+F.rates[k]+'%</span>',filter133===k)).join('')+'</div><div class="line">'+btn('off127','卸下此位')+opt('owned131','只看已获得',owned131)+btn('prev131','‹','',page131?'':'disabled')+'<b>'+(page131+1)+' / '+pages+'</b>'+btn('next131','›','',page131+1<pages?'':'disabled')+'</div><p>已收集 '+Object.keys(g.rank).length+' / 30000　每档主属性多 2 点，同品质全满则该次不掉落。落败 1 件，胜利 4 件。同款升阶，最高十阶。</p><div class="grid127">'+(ids.length?ids.slice(page131*10,page131*10+10).map(id=>{
 const k=Math.floor(id/6),r=g.rank[id],n=b.sets[k]||0,m=Math.floor(k/10),a=k%6,c=(a+m+1)%6;
 return opt('wear127:'+id,icon131(id)+'<b><span style="color:'+colors133[F.tier(id)]+'">'+F.quality[F.tier(id)]+'</span> '+gearName(id)+' · '+(g.wear[j]===id?'已装备 ':'')+(r?r+' 阶':'未获得')+'</b><small>'+F.stats[j]+' +'+((r||1)+2*F.tier(id))+'　'+F.stats[a]+' +'+Math.ceil((r||1)/2)+(m?'　'+F.stats[c]+' +'+(1+m%3):'')+'</small><small>'+n+'/6 件 · 2 / 4 / 6 件强化 '+[0,1,2].map(t=>F.stats[(k+t+m)%6]).join('、')+'</small>',g.wear[j]===id,'item127 card131',r?'':'disabled')
 }).join(''):'<p>此部位尚无装备，完成正式对局即可收集。</p>')+'</div><p>装备数值为属性点，未获得展示一阶预览。每套凑齐 2 / 4 / 6 件时分别额外增加 3 / 6 / 9 点。</p>'

 }else if(tab===3){
  const levels=g.progress.map(F.level);
  body='<p>百炼录 · '+levels.reduce((a,n)=>a+n,0)+' / 100　每达成一阶，结算额外获得 2 点修行和 1 件装备。练习与秘籍局不计。</p><div class="grid127">'+F.goals.map(([name,key,step],i)=>{
   const t=levels[i],goal=step*(t+1)*(t+2)/2;
   return '<div class="item127" style="padding:12px"><b>'+name+' · '+t+' / 10 阶</b><progress style="width:100%;accent-color:#e0b771" value="'+(t===10?goal:g.progress[i])+'" max="'+goal+'"></progress><small>累计 '+g.progress[i]+(t===10?' · 已圆满':'　下一阶 '+goal)+'</small></div>'
  }).join('')+'</div>'
 }else body='<p>仅限本次打开鹤刃行。秘籍局不写战绩、不掉落、不占用续战。原始属性与每日同图禁用秘籍。</p><div class="grid127">'+['金钟罩 · 免伤','破军 · 十倍伤害','气墨无限','连续闪身'].map((n,i)=>opt('cheat127:'+i,n,mask127&(1<<i),'',g.enabled&&data.mode!==1?'':'disabled')).join('')+'</div><h3>招架窗口 · 额外延长</h3><div class="grid127">'+['标准','+0.15 秒','+0.30 秒','+0.60 秒'].map((n,i)=>opt('window127:'+i,n,(mask127>>4)===i,'',g.enabled&&data.mode!==1?'':'disabled')).join('')+'</div><div class="line">'+btn('clear127','全部关闭')+'</div>';
 page('forge127',frame('修行阁','<div class="line">'+tabs+'</div><div class="bar127">'+opt('enable127','使用属性加成 · '+(g.enabled?'开':'关'),g.enabled)+'<strong>'+tag+'</strong></div>'+body+'<p>下局生效，续战保留开局配置。关闭加成将停用配点、装备和秘籍，保留收藏。教学、拆招和演武不结算。</p>',btn('home','完成','go'),'wide'),home);
 if(y)$('.scroll').scrollTop=y
}
function edit127(a,i){
 const g=data.growth,F=S.Forge;
 let left=Math.min(2600,6+g.xp)-g.pts.reduce((a,n)=>a+n,0);
 switch(a){
 case 'tab127':return workshop127(i);
 case 'enable127':g.enabled=!g.enabled;mask127=0;break;
 case 'auto127':g.auto=!g.auto;break;
 case 'reset127':g.pts.fill(0);g.auto=false;break;
 case 'balance127':g.pts.fill(0);for(let n=0;n<Math.min(2600,6+g.xp);n++){let k=n%6;while(g.pts[k]>=F.caps[k])k=(k+1)%6;g.pts[k]++}break;
 case 'plus127':if(left&&g.pts[i]<F.caps[i])g.pts[i]+=Math.min(step131,left,F.caps[i]-g.pts[i]);break;
 case 'minus127':if(g.pts[i])g.pts[i]=Math.max(0,g.pts[i]-step131);break;
 case 'step131':step131=i;break;
 case 'prev131':page131=Math.max(0,page131-1);break;
 case 'next131':page131++;break;
 case 'grade127':filter133=i-1;page131=0;break;
 case 'owned131':owned131=!owned131;page131=0;break;
 case 'slot127':page131=0;slot127=i;break;
 case 'wear127':if(g.rank[i]&&i%6===slot127)g.wear[slot127]=i;break;
 case 'off127':g.wear[slot127]=-1;break;
 case 'cheat127':if(g.enabled&&data.mode!==1)mask127^=1<<i;break;
 case 'window127':if(g.enabled&&data.mode!==1&&i>=0&&i<=3)mask127=(mask127&15)|(i<<4);break;
 case 'clear127':mask127=0;break;
 }
 persist();
 if(!tab127&&$('#left133')&&['auto127','plus127','minus127','step131','balance127','reset127'].includes(a)){
   const b=F.build(g),put=(el,t)=>{if(el.textContent!==String(t))el.textContent=t};
   left=Math.min(2600,6+g.xp)-g.pts.reduce((a,n)=>a+n,0);
   put($('#left133'),left);
   root.querySelectorAll('.row127').forEach((row,k)=>{
     put(row.querySelector('span'),g.pts[k]+' / '+F.caps[k]);
     put(row.querySelector('b'),'+'+b.v[k]+([0,3].includes(k)?'':'%'));
     const [minus,plus]=row.querySelectorAll('button');
     minus.disabled=!g.pts[k];plus.disabled=!left||g.pts[k]>=F.caps[k]
   });
   for(const el of root.querySelectorAll('[data-a^="step131:"],[data-a="auto127"]')){
     const auto=el.dataset.a==='auto127',on=auto?g.auto:step131===Number(el.dataset.a.split(':')[1]);
     if(auto)put(el,'自动分配 '+(on?'开':'关'));
     el.classList.toggle('on',on);el.setAttribute('aria-pressed',String(on))
   }
   return
 }
 workshop127(tab127,true)
}

const menuOrder=[4,5,6,7,0,2,1,3];
function progress(g){
  const n=g.cleared;
  if(g.mode===7)return Math.min(n+1,48)+' / 48 阵';
  if(g.mode===6)return '第 '+(n+1)+' 层';
  if(g.mode===5)return '第 '+(n+1)+' / 6 将';
  if(g.mode===4)return '第 '+(Math.floor(n/3)+1)+' 关 · '+['前阵','后阵','首领'][n%3];
  return g.mode===3?'第 '+(n+1)+' 层':'第 '+(n+1)+' / '+C.maxStages(g)+' 阵';
}
function routes(){
  const subtitle=['六关 · 十八阵','直面六位首领',data.endless?'最高 '+sc(data.endless)+' 层':'每五层大幅强化','十二章 · 48 战'];
  const make=i=>{
    const run=S.saved(data,i),name=MODES[i].name;
    const head='<strong>'+name+'</strong>';
    const label=run?'续战可用 · '+progress(run):i>=4?subtitle[i-4]:name;
    return opt('route:'+i,(i>=4?head+'<small>'+(run?'续 · '+progress(run):label)+'</small>':name+(run?'<i>续</i>':'')),data.mode===i,
      'routeButton route'+i,'aria-label="'+name+'　'+label+'" title="'+MODES[i].note+'"');
  };
  return '<div class="routeMain" data-crane-panel role="group" aria-label="闯关、连战、无尽和远征">'+menuOrder.slice(0,4).map(make).join('')+'</div>'+
    '<div class="routeClassic" data-crane-panel role="group" aria-label="经典模式">'+menuOrder.slice(4).map(make).join('')+'</div>';
}
function pressedChoice(button,on){
  if(button.classList.contains('on')===on)return;
  button.classList.toggle('on',on);
  button.setAttribute('aria-pressed',String(on));
}
function selectChoice(group,index){
  const active=$('[data-a^="'+group+':"].on');
  const next=$('[data-a="'+group+':'+index+'"]');
  if(active===next||!next)return;
  if(active)pressedChoice(active,false);
  pressedChoice(next,true);
}
function homeInfo(){
  const run=S.saved(data),mode=MODES[data.mode];
  const best=data.best[data.mode+'-'+data.weapon+'-'+(data.mode===1?1:data.diff)];
  const source=data.mode===1?'每日同图 · '+S.day().slice(4,6)+' 月 '+S.day().slice(6)+' 日':data.mode===3?'已抵达 '+data.tower+' 层':data.mode===6?'无尽纪录 '+sc(data.endless)+' 层':best?'最高 '+sc(best.score)+' 分':mode.name;
  const build=mode.name+'　·　'+DIFFICULTY[data.mode===1?1:data.diff].name;
  const training=data.mode===1?'修行阁 · 每日':!data.growth.enabled?'修行阁 · 原始':mask127?'秘籍已开':'修行阁';
  return {run,source,build,training,again:run?'续战 · '+(run.phase==='pick'?'选取武诀':progress(run)):'',play:data.mode===7?'远征航图':run?'新开一局':'出战 · '+mode.name+' '};
}
function homeActions({run,again,play}){
  const resume=run?btn('resume',ico(12)+'<span>'+again+'</span>','go resume','data-focus'):'';
  const start=btn('start',play+(run?'':'<span class="arrow">›</span>'),run?'secondary':'go',run?'':'data-focus');
  return resume+start+(!run?btn('lesson','试刃教学','secondary'):'');
}
function switchRoute(i){
  if(screen!=='home'||!MODES[i]||data.mode===i)return;
  data.mode=i;queueChoice();
  // Keep the illustration, navigation, buttons and their focus in place.
  selectChoice('route',i);
  const info=homeInfo();
  change($('.build>span'),info.build);
  change($('.bottom>span:nth-of-type(2)'),info.source);
  change($('[data-a="tab127:0"]'),info.training);
  const resume=$('.begin .resume');
  if(!!resume!==!!info.run){
    $('.begin').innerHTML=homeActions(info);
    if(info.run)$('.entryset nav').insertAdjacentHTML('beforeend',btn('lesson','教学'));
    else $('.entryset nav [data-a="lesson"]')?.remove();
  }else if(resume){
    change(resume.querySelector('span'),info.again);
    change($('.begin [data-a="start"]'),info.play);
  }
  else $('.begin [data-a="start"]').firstChild.nodeValue=info.play;
}
let windTimer=0;
function stopWind(){
  if(windTimer)clearInterval(windTimer);
  windTimer=0;
}
function sampleWind(){
  const host=$('.motif');
  if(!host?.getAnimations||data.still||window.__WSS_PERF_ECO||windTimer)return;
  const style=root.querySelector('link[href^="crane-edge.css"]');
  if(style&&!style.sheet){
    style.addEventListener('load',()=>{if(host.isConnected&&dlg.open)sampleWind()},{once:true});return;
  }
  requestAnimationFrame(()=>{
    if(windTimer||!dlg.open||!host.isConnected||screen!=='home')return;
    const leaves=host.getAnimations({subtree:true}).filter(a=>a.animationName==='wind');
    if(!leaves.length)return;
    for(const a of leaves)a.pause();
    const start=performance.now();
    windTimer=setInterval(()=>{
      if(!dlg.open||!host.isConnected||screen!=='home'){stopWind();return}
      if(document.hidden)return;
      const t=performance.now()-start;
      for(const a of leaves)if(a.playState!=='idle')a.currentTime=t;
    },33);
  });
}
function home(){
  s=null;duel=0;loading=false;
  const info=homeInfo(),w=WEAPONS[data.weapon],medal=S.medals(data);
  const top=heading('',btn('sm-home','万锻阁','quiet sm-entry')+volume()+btn('help','招式谱','quiet')+btn('records','战绩','quiet'),'exit');
  const flowers=Array.from({length:10},(_,i)=>'<i style="--i:'+i+'"></i>').join('');
  page('home',top+'<div class="motif" aria-hidden="true">'+flowers+'</div><div class="hero routes">'+
    '<div class="mark"><i></i> 万界狂想曲　·　江湖异闻 <i></i></div>'+
    '<h1><span class="calligraphy">鹤刃行</span>'+title('独行')+'</h1>'+
    '<div class="entryset">'+routes()+
    btn('loadout',roleIcon(data.weapon)+'<strong>'+w.name+'</strong><span>'+info.build+'</span><b>兵器与难度 ›</b>','build')+
    '<div class="begin">'+homeActions(info)+'</div>'+Horizon.gate()+
    '<nav>'+btn('vault',ico(12)+'影谱阁')+btn('dojo',ico(4)+'演武场')+btn('spar',ico(8)+'拆招','sparGate121')+btn('tab127:0',info.training)+(info.run?btn('lesson','教学'):'')+'</nav></div></div>'+
    '<div class="bottom"><span>'+(owner?'当前账号':'访客')+' · 本机记录</span><i></i><span>'+info.source+'</span><i></i><span>印记 '+medal.filter(m=>m.won).length+' / '+medal.length+'</span></div>',exit);
  layout();
  if(touch)sampleWind();
}
const emblems132=[
'M11 33L17 45 32 51 47 45 53 33Q42 40 32 30Q22 40 11 33Z M32 30V13 M26 19L32 12 38 19',
'M15 12Q52 13 51 49L15 12 M15 47L48 14 M38 14H49V25 M14 39L14 48 24 48',
'M12 33L13 23Q15 17 22 21L23 15 32 16 34 13 43 16 43 22 51 23 50 37 43 44 43 51 21 51 21 44Z M22 21V30 M32 16V28 M43 22V31 M14 33L33 31 38 37 25 41 M21 45H43',
'M14 45Q36 38 47 10Q56 31 25 49L14 45Z M15 36L29 51 M20 44L12 52',
'M34 11Q12 34 43 48Q13 52 14 31Q16 16 34 11Z M42 17L45 25 53 28 45 31 42 39 39 31 31 28 39 25Z',
'M25 12H39V25H52V39H39V52H25V39H12V25H25Z M17 31L24 31 28 36 35 26 39 32H47',
'M32 9L51 18 48 38Q45 48 32 54Q19 48 16 38L13 18Z M32 15V46 M19 23L32 29 45 23 M20 33L32 39 44 33',
'M33 10H48L35 26H50L22 55 28 36H15Z',
'M45 9L54 18 34 39 25 30Z M26 31Q14 30 13 45L9 51Q34 51 33 38Z M38 17L46 25 M24 40L18 46',
'M32 8L40 21 35 37 29 37 24 21Z M15 34L32 39 49 34 M32 39V53 M26 50H38 M13 17L20 25 M51 17L44 25',
'M11 22Q19 28 35 18Q49 9 51 19Q54 27 42 26 M13 32Q23 36 40 30 M16 41Q27 45 43 37Q55 34 50 46Q46 52 36 48',
'M12 18L25 11 39 16 31 27 40 33 28 40 31 52 16 40Z M42 16L52 20 47 40 37 49 35 42 45 34 38 27Z',
'M32 45Q13 39 10 16L26 25 19 11Q36 22 32 45Q28 22 45 11L38 25 54 16Q51 39 32 45Z M32 45L25 52 M32 45L39 52',
'M12 14L28 20 44 46 M52 14L36 20 20 46 M14 36L28 47 M36 47L50 36 M16 51L23 44 M48 51L41 44',
'M11 39L25 25 35 35 51 18 M39 18H51V30 M12 48L25 36 35 46 51 31',
'M9 46L22 25 28 31 37 13 55 46Z M17 34L23 35 28 31 34 36 41 28 48 34 M16 51H48'];
function emblem132(i){
 const col=['#b7c9d5','#78efdc','#ffb374','#ff7659','#d5a4ff','#82ffb2','#86d7ff','#ffdc6d','#a2eced','#ff97ab','#9beaff','#ff986c','#f8e3a6','#ff9288','#96f2d0','#efc682'][i];
 return '<svg role="img" aria-label="'+C.JOBS129[i][0]+'" class="profession132" viewBox="0 0 64 64"><path d="M32 2L58 16V47L32 62 6 47V16Z" fill="#091d30" stroke="'+col+'" stroke-width="2"/><path d="M32 6L54 19V45L32 58 10 45V19Z" fill="'+col+'" opacity=".14"/><path d="'+emblems132[i]+'" fill="'+col+'" fill-opacity=".36" stroke="'+col+'" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></svg>'
}

function jobs129(){
 const g=data.growth;
 page('forge127',frame('江湖职业','<p>十二种兵器均可搭配。切换免费，下局生效。'+(data.mode===1||!g.enabled?'当前为原始属性，职业暂停生效。':'练习与每日同图不触发职业。')+'</p><div class="grid127">'+C.JOBS129.map(([name,desc],i)=>opt('job129:'+i,emblem132(i)+'<b>'+(g.job===i?'◆ ':'')+name+'</b><small>'+desc+'</small>',g.job===i,'item127 job132')).join('')+'</div>',btn('loadout','完成','go'),'wide'),loadout)
}
function weaponInfo(w){return w.note+'<br><b>'+w.art+'</b>　'+w.fin}
function levelHint(d,daily){
  return daily?'每日一战固定侠客':data.mode===2?'三将连战':data.mode===3?'层数越高，敌阵越密':data.mode===4?'每关两阵一将，强度逐关提升':data.mode===5?'六位首领依次变强':data.mode===7?'每章两条岔路，守将三式变招':data.mode===6?'层层变强，六将轮回后继续加难':C.troops(d)+' 名守军 · 六阵，不含首领与悬赏';
}
function jobNote(daily){
  return daily||!data.growth.enabled?'原始属性 · 职业暂停':C.JOBS129[data.growth.job][1];
}
function rackInfo(deck,daily){
  if(daily)return '<p>今日使用双鹤印与实录，所有人从空白影谱开始。</p>';
  return deck.length?deck.map((c,i)=>'<span>'+roleIcon(c.w)+'<b>'+(i+1)+'　'+C.describe(c).name+'</b></span>').join(''):'<p>空栏使用实录。出招后召唤，影子会复演你最近三秒的动作。</p>';
}
function loadout(){
  const daily=data.mode===1,d=daily?1:data.diff,seal=daily?0:data.seal;
  const deck=S.current(data),run=S.saved(data),unlocked=S.seals(data);
  const weaponButtons=WEAPONS.map((v,i)=>opt('weapon:'+i,'<i class="rolepic role'+i+'"></i><b>'+v.name+'</b><small>'+v.kind+'</small>',data.weapon===i,'arm')).join('');
  const modes=menuOrder.map(i=>opt('mode:'+i,MODES[i].name,data.mode===i)).join('');
  const groups=DIFFICULTY.map((m,i)=>opt('diff:'+i,m.name,d===i,'',daily?'disabled':'')).join('');
  const sp=SEALS.map(([n],i)=>opt('seal:'+i,(unlocked[i]?'':'◇ ')+n,seal===i,'',daily?'disabled':'')).join('');
  page('loadout',frame('点兵试刃','<div class="loadcols"><section><h3>角色与兵器 <small>十二式</small></h3><div class="arms">'+weaponButtons+
    '</div><p class="weaponinfo">'+weaponInfo(WEAPONS[data.weapon])+'</p><h3>出战模式</h3><div class="switch routeLoad">'+modes+'</div><p class="modeNote">'+MODES[data.mode].note+
    '</p><h3>难度 <small class="levelHint">'+levelHint(d,daily)+'</small></h3><div class="switch levels">'+groups+'</div><p class="levelNote">'+DIFFICULTY[d].desc+'</p></section><section>'+
    '<div class="sm-ready">'+btn('sm-loadout','万锻阁 · '+ForgeUI.brief(data,daily),'secondary')+btn('sm-challenge','百劫难度 ›','quiet',daily?'disabled':'')+'</div><div class="line">'+btn('jobs129',emblem132(data.growth.job)+'职业 · '+C.JOBS129[data.growth.job][0]+'　更换 ›','secondary')+'</div><p class="jobNote">'+jobNote(daily)+'</p><h3>随身印</h3><div class="switch">'+sp+'</div><p class="sealNote">'+SEALS[seal][1]+'</p><h3>出战影谱 <small class="deckCount">'+(!daily?deck.length:0)+' / 3</small></h3>'+
    '<div class="rack">'+rackInfo(deck,daily)+'</div>'+
    '<div class="line">'+btn('vault','装配影谱')+btn('dojo','去演武场')+btn('spar','拆招对练','secondary')+simpleOption()+'</div>'+
    '<p>选择当局生效，续战沿用原配置。</p></section></div>',
    btn('resume','续战','',run?'':'hidden')+btn('start',run?'新开一局':'出阵','go'),'wide'),home);
}
function chooseLoadout(group,i){
  if(screen!=='loadout'||data[group]===i)return;
  const wasDaily=data.mode===1;
  if(wasDaily&&(group==='diff'||group==='seal'))return;
  data[group]=i;queueChoice();
  selectChoice(group,i);
  if(group==='weapon'){$('.weaponinfo').innerHTML=weaponInfo(WEAPONS[i]);return}
  if(group==='seal'){change($('.sealNote'),SEALS[i][1]);return}
  const daily=data.mode===1,d=daily?1:data.diff;
  change($('.levelHint'),levelHint(d,daily));
  change($('.levelNote'),DIFFICULTY[d].desc);
  if(group==='diff')return;
  change($('.modeNote'),MODES[i].note);
  const run=S.saved(data);
  $('[data-a="resume"]').hidden=!run;
  change($('[data-a="start"]'),run?'新开一局':'出阵');
  if(wasDaily===daily)return;
  // Daily mode temporarily overrides the player's difficulty, seal and deck.
  const seal=daily?0:data.seal,deck=S.current(data);
  for(const el of layer.querySelectorAll('[data-a^="diff:"],[data-a^="seal:"],[data-a="sm-challenge"]'))el.disabled=daily;
  selectChoice('diff',d);selectChoice('seal',seal);
  change($('.sealNote'),SEALS[seal][1]);
  change($('[data-a="sm-loadout"]'),'万锻阁 · '+ForgeUI.brief(data,daily));
  change($('.jobNote'),jobNote(daily));
  change($('.deckCount'),(daily?0:deck.length)+' / 3');
  $('.rack').innerHTML=rackInfo(deck,daily);
}
let sparChoice121;
const sparIntel121=[
 ['截步刺 · 绊马扫 · 藏锋斩','后退容易被突刺追上。见金线可架，若刚弹反过，留意贴身的红色扫腿。'],
 ['崩弦退 · 落雁 · 追星矢 · 剪翼箭','横跑会被预判，站定会招来落箭。等箭道亮起再转向，贴身后防它后撤。'],
 ['回身踏 · 横江撞 · 贯阵','红金冲撞都能弹反，也可横移。擦身后别急着追，先看有没有余震。'],
 ['离魂环 · 断桥符 · 散萤','看到空心环先收步。断桥符会封住前路，亮招后折返再切近身。'],
 ['震盾 · 拦锋 · 旋盾','它会挡在后排身前。用影子夹击，绕背或招架金招，别一直砍盾面。'],
 ['回身月 · 斜影袭 · 断后镰','隐身时它会从侧翼追上来。斜影袭锁定后再转向，落地后的横扫可以架。'],
 ['裂地吼 · 吞山 · 猛虎回头','先横移避开山君的越涧扑，再架原路折返的金线。绝境还要退开躲震岳。'],
 ['冰河断 · 碎玉 · 霜羽','寒螭收招时先走出霜心，再回到同一个青圈。绝境提防第三段霜刃。'],
 ['截影 · 焚心斩 · 掠阵戟 · 旋戟','烬侯会封住你和影子之间的路线。两次斜斩分开锁定，连换两次方向，绝境最后一戟可架。']
];
function sparMenu121(){
  s=null;duel=0;
  const q=sparChoice121,f=FOES[q.type],last=q.type>=6&&q.diff>=2;
  if(!last&&q.form===2)q.form=0;
  const row=(a,arr,val)=>'<div class="switch">'+arr.map((label,i)=>opt(a+':'+i,label,i===val)).join('')+'</div>';
  const foes=FOES.map((m,i)=>opt('sparType:'+i,'<canvas data-bout="'+i+'" width="160" height="156" aria-hidden="true"></canvas><b>'+m.name+'</b>',i===q.type,i>=6?'leader121':'')).join('');
  const intro=q.form===2?'守将从三分之一气血起手。':q.form===1?'另有两名同伴。侠客起可练破阵。':'一对一，观察对手如何变招。';
  page('spar',frame('拆招对练',
    '<div class="sparLayout121"><div class="roster121">'+foes+'</div><section class="sparInfo121">'+
    '<h3>'+f.name+' <small>'+sparIntel121[q.type][0]+'</small></h3><p>'+sparIntel121[q.type][1]+'</p>'+
    row('sparRank',DIFFICULTY.map(x=>x.name),q.diff)+
    row('sparForm',last?['单挑','合阵','残血绝式']:['单挑','合阵'],q.form)+
    '<p class="sparTip121">'+intro+(q.type>=6&&q.diff<2?'修罗起可单练残血绝式。':'')+'</p>'+
    row('sparWeapon',WEAPONS.map(w=>w.name),q.weapon)+
    '<p>对练不计战绩，不替换正式续战。</p></section></div>',
    btn('sparStart','开练','go'),'wide'),home);
  V.preload(['guard','shadow','lords']).then(assets=>{
    for(const c of root.querySelectorAll('[data-bout]'))V.foe(c.getContext('2d'),assets,+c.dataset.bout,0,80,145,119,1)
  }).catch(()=>{});
}
function startSpar121(seed=0){
  launch('spar',false,0,{...sparChoice121,seed:seed||1+Math.floor(Math.random()*2147483646)})
}
function recap121(a){
  const z=a.last;
  let cue='';
  if(z){
    const who=FOES[z.type]?.name||'敌阵';
    const note=z.projectile?'等射手头顶条蓄满亮出「架」，可反射飞矢。':
      z.parryable?'头顶横条蓄满亮出「架」时招架。':z.shape==='ring'?'进入内圈，别停在红环上。':
      z.shape==='lane'?'横穿红线，别沿着线跑。':z.shape==='sector'?'绕到背后或向外闪身。':'先离开红圈，落招后再回身。';
    cue='上次受击　'+who+'「'+z.name+'」 −'+z.hp+' 气血。'+(z.reply?'这是追击，先破势或架住起手就能截断。':'')+note;
  }
  const learned=a.adjust?FOES[a.adjust.type].name+(a.adjust.reverse?'看你刚才折返，这次瞄向身后。继续往前走。':'见你在亮招后变速，下一招少算了提前量。试试匀速穿过。'):
    a.flank?FOES[a.flank[0]].name+'和'+FOES[a.flank[1]].name+'从两侧夹击。向一侧绕行，让他们站到同一边。':'';
  return '<p>'+(cue||sparIntel121[a.type][1])+'</p>'+(learned?'<p class="read121">'+learned+'</p>':'')
}
function endSpar121(){
  const a=s.spar121,win=s.phase==='won',title=FOES[a.type].name;
  page('sparEnd',frame(win?'切磋得胜':'再拆一招','<div class="result">'+
    '<div class="mark">'+DIFFICULTY[s.diff].name+' · '+title+' · '+WEAPONS[s.weapon].name+'</div>'+
    '<p>受击 '+s.roomHits+' 次　·　'+(a.names.length?'见招 '+a.names.length+' 式':'对手未及出招')+'</p>'+
    recap121(a)+stats(s)+'<div class="line">'+
    btn('sparAgain','再练一次','go','data-focus')+btn('sparBack','换对手')+btn('home','回到山门')+
    '</div>'+(a.names.length?'<p class="seen121">'+a.names.join('、')+'</p>':'')+'</div>',time(s.elapsed),'narrow'),sparMenu121,true);
  lockTill=performance.now()+240
}
function launch(practice=false,resume=false,seed=0,previous=null){
  if(loading)return;
  const mode=duel?3:data.mode,other=C.expedition(mode)?S.saved(data,mode):data.run;
  if(!practice&&!resume&&other&&!previous&&!(mask127&&mode!==1&&data.growth.enabled)){
    confirmBox('替换续战记录？','「'+MODES[other.mode].name+'」已到'+progress(other)+'。新开一局会替换这次续战，其他存档和影谱会保留。',()=>prepare(false,false,seed,null),home,'新开一局');
    return;
  }
  prepare(practice,resume,seed,previous);
}
async function prepare(practice,resume,seed,previous){
  const id=++token,drill=practice==='roadSpar',isRoad=practice==='road'||drill;
  loading=true;
  const spec=isRoad?(resume?data.journal.run?.road:previous):null;
  const where=drill?spec.foe%6:isRoad?(spec.kind===2&&!resume?R.decode(spec.code)?.area:spec.kind===1&&!resume?R.weekly(spec.week).area:spec.kind===3?0:R.MISSIONS[spec.id]?.area??spec.area):0;
  const saved=resume?(isRoad?data.journal.run:S.saved(data)):null;
  if(resume&&!saved){home();showToast('这次续战已经结束。');return}
  const path=!practice&&C.expedition(saved?.mode??previous?.mode??(duel?3:data.mode));
  const extra=path?['lampworks',...V.sheets,...R.REGIONS.map(v=>v.art)]:
    isRoad?['lampworks',...V.sheets,...(spec.kind===3?R.REGIONS.map(v=>v.art):[R.REGIONS[where].art])]:practice?[]:[...V.sheets.slice(0,2),'lampworks'];
  // Load every sprite sheet referenced by the saved build, even after changing weapons.
  const w=saved?.weapon??previous?.weapon??data.weapon;
  const clips=saved?[...saved.deck,saved.used,saved.highlight,saved.rival,saved.echo?.clip,saved.mirror?.clip]:
    isRoad?(previous?.deck||[]):practice?[]:[...S.current(data),data.library.find(v=>v.id===(duel||data.rival))?.clip];
  const fighters=new Set([w,...clips.filter(Boolean).map(v=>v.w)]);
  for(const k of fighters)if(WEAPONS[k])extra.push(WEAPONS[k].id);
  if(!img.maple||extra.some(k=>!img[k])){
    page('loading','<div class="ask"><h2>正在铺开武卷</h2><div class="loadbar"></div>'+btn('cancelLoad','返回')+'</div>',()=>{token++;home()});
    try{const [base,added]=await Promise.all([img.maple?{}:V.preload(V.common),V.preload(extra)]);if(id===token)img={...img,...base,...added}}
    catch(err){
      if(id!==token)return;
      loading=false;
      page('confirm','<div class="ask"><h2>战场尚未备齐</h2><p>'+err.message+'</p><div class="line">'+btn('home','返回')+btn('retry-load','重新载入','go')+'</div></div>',home);
      account=()=>prepare(practice,resume,seed,previous);return;
    }
  }
  if(id!==token||!dlg.open)return;
  loading=false;
  if(drill)s=R.spar(previous);
  else if(isRoad){
    if(resume)s=data.journal.run;
    else{
      try{s=R.start(previous,data.journal)}catch(e){home();showToast(e.message);return}
      if(s.road.kind!==1){S.Forge.equip(data,s,0);s.road.room.checkpoint.qi=s.p.qi}
      if(!s.build127?.mask){data.visits++;saveFight()}
    }
    if(!s){home();return}
  }
  else if(resume)s=saved;
  else if(practice==='spar')s=C.spar121(previous);
  else{
    const mode=previous?.mode??(duel?3:data.mode),daily=mode===1;
    const random=seed||(daily?+S.day():1+Math.floor(Math.random()*2147483646));
    const rival=data.library.find(c=>c.id===(duel||data.rival))?.clip;
    s=C.create({weapon:previous?.weapon??data.weapon,diff:previous?.diff??data.diff,mode,seed:random,practice,
      deck:daily&&!practice?[]:S.current(data),rival:mode===3?rival:null,seal:daily?0:data.seal});
    if(!practice){S.Forge.equip(data,s,mask127);if(!s.build127?.mask){data.mode=mode;data.visits++;saveFight()}}
  }
  grace132=remain132=0;readyLeft128=3000;
  painter=new V.Painter(canvas,img);
  if(s.phase==='pick'){layout();hud();pickPage()}
  else fight(!resume,!!resume);
}
let grace132=0,remain132=0;
let readyLeft128=0,readyUntil128=0,first128=false;
function countdown128(now){
 const left=Math.min(3,Math.max(0,Math.ceil((readyUntil128-now)/1000)));
 const badge=$('#ready128');
 if(!badge)return;
 if(!left){badge.remove();return}
 const digit=badge.firstElementChild;
 if(digit.textContent!==String(left)){
  digit.textContent=String(left);
  if(!data.still&&!matchMedia('(prefers-reduced-motion: reduce)').matches)digit.animate?.([{opacity:.65,transform:'scale(1.2)'},{opacity:1,transform:'scale(1)'}],{duration:210})
 }
}
function fight(newRoom=false,resuming=false){
  stopWind();stopInput();preview=null;screen='fight';subBack=null;layer.hidden=true;layer.replaceChildren();arena.hidden=false;
  $('#world').dataset.screen='fight';window.Folio89?.route(dlg,'fight',arena,'crane',true,data.still);notice.hidden=!vault.warning;queue=[];nextAlert=0;
  if(newRoom){
    painter.fx=[];painter.bits=[];
    if(s.spar121?.roadSkin!=null){
      const a=s.spar121,i=a.roadSkin;
      ping('对练 · '+(i>=6?R.LORDS[i-6]:R.CAPTAINS[i])[0]+'　'+(a.far?'远距':'近身'),1200);
      if(data.hints)ping(a.focus===7?'四次破两阵 · '+C.Tactics.PLANS[i-6][1]:R.COUNTERS[a.focus]?.[1]||'头顶横条亮出「架」时招架，青色「破」印出现时踩入。',2900);
    }else if(s.mode===7){
      const q=s.road.room,L=q.leg,c=R.TIDES[L.rank];
      ping('第'+R.SIGN[L.rank+1]+'章　'+Horizon.legName(s,L)+'　'+(L.boss?c.lord:R.OBJECTIVES[q.m][0]),1380);
      if(data.hints)ping(L.boss?c.art+' · 踩青印破令，紫纹亮「避」须闪开':R.OBJECTIVES[q.m][1],2880);
    }else if(C.expedition(s.mode)){
      const L=s.road.room.leg;
      ping((L.surge?'敌方大幅强化　':'')+Horizon.legName(s,L)+'　'+(L.boss?R.LORDS[L.area][0]:R.REGIONS[L.area].name),1550);
      if(data.hints)ping(L.boss?R.LORDS[L.area][4]:L.echo>=0?'架住敌招可消解「'+R.WEATHERS[L.echo][0]+'」':L.part?'先断阵主，再清余敌':'先破两阵，再战首领',2450);
    }else if(s.road){
      const r=s.road,q=r.room;
      ping('第 '+(s.cleared+1)+' / '+r.steps.length+' 节 · '+R.OBJECTIVES[q.m][0]+'　'+R.title(r),1450);
      if(data.hints)ping(R.OBJECTIVES[q.m][1],3600);
    }else if(s.spar121){
      ping('拆招 · '+FOES[s.spar121.type].name+'　'+DIFFICULTY[s.diff].name,1000)
    }else if(!s.practice){
      const [place,chapter,note]=STAGES[s.stage];
      ping((s.build127?.mask?'秘籍 · ':s.build127?'成长 · ':'原始 · ')+place+'　·　'+(s.build127?.job?C.JOBS129[s.build127.job][0]:chapter),1460);
      if(C.isBoss(s.stage)||s.stage!==0&&data.hints)ping(note,3100);
      if(s.field)ping(FIELDS[s.field].join(' · '),2700);
      if(s.stage===0&&!data.lesson&&data.hints)ping(data.simple?(touch?'按住「攻」出招 · 头顶横条满了按「架」':'按住左键出招 · 敌人头顶横条满了按右键招架'):'敌人头顶横条亮出「架」时招架。墨满后按'+(touch?'「影」':keyName('KeyE'))+'唤影。',4200);
    }
  }

  s.pending=null;s.p.queued=null;
  if(resuming&&s.p.shotHeld){s.p.shotHeld=false;s.p.charge=0}
  layout();hud();updateHud(true);
  clock=performance.now();acc=0;lockTill=clock;grace132=0;painter.elapsedMs=0;
  readyUntil128=0;
  if(readyLeft128>0){
    first128=true;readyUntil128=lockTill=clock+readyLeft128;readyLeft128=0;
    $('#hud').insertAdjacentHTML('beforeend','<div id="ready128" role="status" style="position:absolute;left:50%;top:34%;transform:translate(-50%,-50%);pointer-events:none;display:grid;justify-items:center;min-width:9em;padding:.38em 2em;background:linear-gradient(90deg,transparent,#061829ee 25%,#061829ee 75%,transparent);color:#ffe3a4;text-shadow:0 2px 6px #000"><b style="font:700 clamp(32px,8vmin,70px)/1 Georgia"></b><span style="letter-spacing:.23em">可移动</span></div>');
        const playerX130=painter.portrait?1-s.p.y/C.H:s.p.x/C.W;
    $('#ready128').style.left=playerX130<.485?'76%':'24%';
    countdown128(clock);
  }else if(resuming&&remain132>0){
    grace132=clock+remain132;remain132=0;
    $('#hud').insertAdjacentHTML('beforeend','<span id="grace132">敌招暂缓 · 可走位</span>')
  }
  animate();
}
function ping(msg,ms=1500){queue.push([msg,ms])}
function animate(){
  (globalThis.Motion136?.cancel||cancelAnimationFrame)(anim);
  if(screen==='fight'||preview)anim=(globalThis.Motion136?.frame||requestAnimationFrame)(tick);
}
// Run the original fixed 60 Hz simulation. Never present the same combat
// step a second time on a 90/120/144/165 Hz display.
const frameMs=1000/60;
function tuneSurface(dt){
  if(dt<=0||dt>110)return;
  const p=painter;
  p.frameTime+=dt;p.frames++;
  if(dt>21)p.late++;
  if(p.frameTime<1200)return;
  const slow=p.late>=p.frames*.34&&p.frameTime>p.frames*21;
  const smooth=p.late<=2&&p.frameTime<p.frames*18;
  p.frameTime=p.frames=p.late=0;
  p.smooth=smooth?p.smooth+1:0;
  let quality=p.quality;
  if(slow&&quality>.7&&p.nativeRatio*quality>1.02)quality=Math.max(.7,1/p.nativeRatio,quality-.15);
  else if(p.smooth>=6&&quality<1){quality=Math.min(1,quality+.15);p.smooth=0}
  if(quality!==p.quality){
    p.quality=quality;
    p.size(p.portrait,p.nativeRatio*quality);
  }
}
function tick(now){
  anim=0;
  if(!dlg?.open)return;
  const dt=Math.max(0,Math.min(115,now-clock));clock=now;
  if(preview&&screen!=='fight'){
    if(!preview.paused)preview.t=(preview.t+dt*.06)%C.LEN;
    const frame=Math.floor(preview.t);
    if(preview.frame!==frame||preview.drawn!==preview.clip){
      preview.frame=frame;preview.drawn=preview.clip;
      if(preview.clip)V.preview($('#clip'),img,preview.clip,preview.t,preview.enemy);
      const needle=$('#needle');
      if(needle)needle.style.left=preview.t/C.LEN*100+'%';
    }
    if(!preview.paused&&preview.clip)anim=(globalThis.Motion136?.frame||requestAnimationFrame)(tick);
    return;
  }
  if(screen!=='fight')return;
  if(profile()!==owner){pause();showToast('已切换账号，请退出后重进。',0);return}
  if(readyUntil128){
    if(first128){readyUntil128+=Math.max(0,performance.now()-clock+dt);lockTill=readyUntil128;first128=false}
    countdown128(now);
    if(now<readyUntil128){
      painter.elapsedMs+=dt;
      if(painter.elapsedMs<frameMs-.25){anim=(globalThis.Motion136?.frame||requestAnimationFrame)(tick);return}
      const step=painter.elapsedMs;painter.elapsedMs=0;
      const c=control();
      if(C.readyMove131(s,c,step)){
        const el=$('#ready128'),x=painter.portrait?1-s.p.y/C.H:s.p.x/C.W;
        if(el&&x<.4&&el.style.left!=='76%')el.style.left='76%';
        if(el&&x>.6&&el.style.left!=='24%')el.style.left='24%';
        painter.draw(s)
      }
      anim=(globalThis.Motion136?.frame||requestAnimationFrame)(tick);return
    }
    readyUntil128=0;pressed={};acc=0;painter.elapsedMs=0;anim=(globalThis.Motion136?.frame||requestAnimationFrame)(tick);return
  }
  if(grace132){
    if(now<grace132){
      painter.elapsedMs+=dt;
      if(painter.elapsedMs>=frameMs-.25){
        if(C.readyMove131(s,control(),painter.elapsedMs))painter.draw(s);
        painter.elapsedMs=0;
      }
      anim=(globalThis.Motion136?.frame||requestAnimationFrame)(tick);return
    }
    grace132=0;painter.elapsedMs=0;$('#grace132')?.remove();pressed={};acc=0;anim=(globalThis.Motion136?.frame||requestAnimationFrame)(tick);return
  }
  if(now>=lockTill)acc+=dt;
  painter.elapsedMs+=dt;
  tuneSurface(dt);
  if(acc<frameMs&&s.phase==='fight'){
    anim=(globalThis.Motion136?.frame||requestAnimationFrame)(tick);return;
  }
  while(acc>=frameMs&&s.phase==='fight'){
    const c=control();
    const beforeHits=s.stats.hits;
    C.step(s,c);acc-=1000/60;
    if(s.stats.hits>beforeHits)WssRoom.hit('edge',s.stats.hits-beforeHits);
    painter.consume(s,s.events);events(s.events);
  }
  painter.tick(painter.elapsedMs*.001);painter.elapsedMs=0;painter.draw(s,look());
  if(s.phase!=='fight'){
    if(s.spar121?.roadSkin!=null){lockTill=performance.now()+240;Horizon.sparEnd(s)}
    else if(s.spar121)endSpar121();
    else if(s.phase==='pick'){saveFight();pickPage()}
    else finishPage();
    return;
  }
  if(now-lastHud>=38)updateHud();
  if(!s.practice&&!s.spar121&&now-lastSave>8500)saveFight();
  anim=(globalThis.Motion136?.frame||requestAnimationFrame)(tick);
}
function events(items){
  for(const e of items){
    audio.play(e.type);
    if(e.tactical){queue.length=0;nextAlert=0;continue}
    if(e.type==='warning'||e.type==='ultimate'||e.type==='clash'&&s.practice){
      let text=e.type==='warning'?e.text:e.type==='ultimate'?WEAPONS[s.weapon].art:'招架成功';
      queue.length=0;nextAlert=0;ping(text,e.type==='warning'?1720:780);
    }
    if(e.type==='wave'&&e.current>1&&(!s.road||s.road.room.m==='b'))ping('第 '+e.current+' 波',810);
    if(e.type==='ready'&&s.practice!==true&&data.hints)ping('气满 · '+(touch?'绝技':keyName('KeyQ'))+' 可用',1100);
  }
}

const moves=[
  ['attack','KeyJ',4,'攻','普攻'],['guard','KeyK',5,'架','招架'],['dash','Space',6,'闪','闪身'],
  ['art','KeyQ',7,'绝','绝技'],['echo','KeyE',3,'影','唤影'],['lamp','KeyF',3,'灯','系灯']
];
function hud(){
  const w=WEAPONS[s.weapon];
  arena.classList.toggle('on-road',!!s.road);
  arena.classList.remove('hr-acting');
  $('#hud').innerHTML='<div class="upper"><div class="condition">'+roleIcon(s.weapon)+(s.build127?.job?emblem132(s.build127.job):'')+'<div class="health">'+
    '<div class="hpbar"><em></em><b id="hp"></b></div><div class="gauges"><div class="qibar"><em></em></div><div class="inkbar"><em></em></div></div></div></div>'+
    '<div class="centerhud"><div id="centerText"></div><div id="lord" hidden><div class="bossbar"><em></em></div><div class="stance"><em></em></div></div></div>'+
    '<div class="hudright"><span class="counter"><b id="score"></b><small id="timer"></small></span>'+
    btn('pause','<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M6 4h4v16H6zm8 0h4v16h-4z"/></svg>','pauseBtn','aria-label="暂停"')+'</div></div>'+
    '<div id="alert" hidden></div><div id="lesson" hidden></div><div id="chain" hidden></div>'+
    '<div id="stamp" hidden></div>'+(s.road?'<div id="hr-task"></div>':'')+'<div id="lower">'+btn('cycle',ico(12)+'<span></span>','cycle','title="轮换影谱"')+
    '<div class="footnote"></div></div>';
  $('#inputs').innerHTML='<div id="movefield"><div id="stick"><i></i></div></div><div class="actions">'+
    moves.filter(v=>v[0]!=='lamp'||s.road).map(([id,k,i,a,desc])=>'<button type="button" data-no-art data-pad="'+id+'" id="'+id+'" aria-label="'+desc+'" class="act">'+ico(i)+
    '<b>'+a+'</b><span></span><small>'+key(k)+desc+'</small></button>').join('')+'</div>';
  $('.footnote').innerHTML=s.practice==='dojo'?'演武场　气墨无限 · 暂停后截取影谱':
    key('KeyW')+key('KeyA')+key('KeyS')+key('KeyD')+' 走位　'+basicHint()+'　'+key('KeyP')+' 暂停';
  $('#pause')?.blur();canvas.tabIndex=-1;canvas.focus({preventScroll:true});
}
function change(el,value){if(el&&el.textContent!==String(value))el.textContent=value}
function fill(q,r){
  const el=$(q+' em'),v=Math.round(C.clamp(r,0,1)*1000);
  if(el.gauge!==v){el.gauge=v;el.style.transform='scaleX('+(v/1000)+')'}
}
function hideHud(el,hidden){if(el.hidden!==hidden)el.hidden=hidden}
function updateHud(){
  const p=s.p,now=performance.now();lastHud=now;
  change($('#hp'),p.hp+' / '+p.max);
  fill('.hpbar',p.hp/p.max);fill('.qibar',p.qi/100);fill('.inkbar',p.ink/100);
  $('.condition').classList.toggle('low',p.hp<=p.max*.3);
  change($('#score'),sc(C.score(s)));change($('#timer'),(s.smith?.env.t?s.smith.env.t+' 劫　':'')+time(s.elapsed));
  const boss=s.enemies.find(e=>e.type>=6),center=$('#centerText');
  hideHud($('#lord'),!boss);
  if(boss){
    change(center,C.orderHint121(s)||((s.road?R.orderName(s.road)+' · '+R.SIGN[1+boss.fury]+'式':FOES[boss.type].name)+'　'+(boss.break?'破势':s.road?.room.plan?C.Tactics.title(s.road.room.plan):boss.move?.name||Math.ceil(100*boss.hp/boss.max)+'%')));
    fill('.bossbar',boss.hp/boss.max);fill('.stance',boss.poise/(boss.posture||FOES[boss.type].poise));
  }else{
    const action=s.spar121&&s.enemies.find(e=>e.move);
    change(center,s.road?R.status(s):C.orderHint121(s)||(s.spar121?(FOES[action?action.type:s.spar121.type].name+' · '+(action?action.move.name:'拆招')):stageTitle(s))+(s.practice||s.spar121?'':('　'+Math.max(1,s.wave+1)+'/'+s.waves.length+' 波')));
  }
  if(s.road){
    const r=s.road,q=r.room,info=R.OBJECTIVES[q.m];
    const flag=s.zones.find(z=>z.peg&&!z.cancelled);
    const lesson=s.spar121?.focus===7;
    arena.classList.toggle('hr-acting',!!(q.plan||q.call));
    const plan=q.current?'抢滩 '+(q.current.id+1)+'/'+q.current.pts.length+' · 站稳青印或穿印收灯':q.edict?'潮令 · 踩破青印或收灯截断':R.tideText(s)|| (lesson?(s.stats.solved||0)+'/2 · 第 '+((s.spar121.tried||0)+1)+' 试　'+(q.plan?C.Tactics.hint(q.plan):C.Tactics.PLANS[r.area][1]):
      q.relay?C.Tactics.objective(s):q.call?R.status(s):q.plan?(q.plan.pair?'合击 · '+C.Tactics.hint(q.plan):R.status(s)):'');
    const label=s.mode===7?Horizon.legName(s,q.leg):q.leg?(s.mode===6?'无尽 '+(s.cleared+1)+' 层'+(q.leg.surge?' · 强化':''):s.mode===5?(s.cleared+1)+'/6 将':(q.leg.rank+1)+'/6 关 · '+['前阵','后阵','首领'][q.leg.part]):'';
    change($('#hr-task'),(label&&plan?label+'　':'')+(plan|| (flag?(flag.name+'　进青圈 · 踩旗或灯线拆阵'):(s.spar121?'对练':label||(s.cleared+1)+'/'+r.steps.length)+'　'+(q.guardian?'破阵 · ':'')+info[0]+'　'+(q.m==='f'&&!q.lamp?(touch?'点灯留灯，绕过铜钱再收线':keyName('KeyF')+' 留灯 · 绕到钱后再收线'):
      q.m==='p'?'一圈留灯，另一圈站人':q.m==='v'?'满条时架住金矢':q.m==='g'?'近灯修复':q.m==='t'?'七秒双杀或穿线断命':q.m==='k'?(s.smith?.sig?'踏入「解」印破阵':'侧后踩青印可打断'):q.m==='c'?'清敌后留在圈内':q.m==='x'?'冲向飞萤或收线拦截':q.m==='a'?'青圈护船，清船头':q.m==='o'?'拾火种，回中央':q.m==='d'?'攻击锁链或收线':q.m==='q'?'先杀令旗手':q.m==='l'||q.m==='w'?'走进发光处':q.leg?.echo>=0?'架敌招消余威':'击破来敌'))));
  }
  hideHud($('#stamp'),!s.ward);
  if(s.ward)change($('#stamp'),'护印　'+C.WARD_TEXT[s.ward.type-6]+'　'+(2-s.ward.left)+'/2');
  if(now>=nextAlert){
    const item=queue.shift();hideHud($('#alert'),!item||s.practice===true);
    if(item){change($('#alert'),item[0]);nextAlert=now+item[1]}
  }
  hideHud($('#lesson'),s.practice!==true);
  if(s.practice===true){
    const [a,b]=C.LESSON[s.step];
    const code=[keys(),keyName('KeyJ'),keyName('KeyK'),keyName('Space'),keyName('KeyQ'),keyName('KeyE'),keyName('KeyE')][s.step];
    const hand=['左摇杆','攻','架','闪','绝','影','换'][s.step];
    const msg=(s.step+1)+' / 7　'+a+' · '+(touch?hand:code)+'　'+b+(s.step===1?'　'+Math.min(3,s.stats.hits)+'/3':'');
    change($('#lesson'),msg);
  }
  const counter=$('#chain');hideHud(counter,p.streak<3);
  if(!counter.hidden)change(counter,p.streak+' 连击');
  const pack=s.deck[s.slot],live=!!(pack||p.ink<100||s.highlight||s.moves.some(m=>m[1]===0||m[1]===3));
  if(pack&&painter.clip!==pack){painter.clip=pack;painter.clipName=C.describe(pack).name}
  const slot=pack?painter.clipName:'实录';
  const card=$('.cycle');
  change(card.querySelector('span'),(s.deck.length&&!touch?keyName('KeyR')+' · ':'')+slot+(s.deck.length?' ⇄':''));
  if(card.disabled!==!s.deck.length)card.disabled=!s.deck.length;
  const avoid=C.dodgePrompt(s),catchNow=C.guardPrompt(s,avoid);
  $('#dash').classList.toggle('tideUrgent',avoid);
  change($('#dash b'),avoid?'避':'闪');
  const powers={
    attack:[Math.max(0,1-p.lock/25),p.charge?Math.round(p.charge*2.5)+'%':''],
    guard:[1-p.guardCd/C.guardCd(s),catchNow?'':p.guard?'守':p.guardQueue?'候':p.guardCd?(p.guardCd/60).toFixed(1):''],
    dash:[p.dash?1:p.dashClock/C.dashCd(s),p.dash+'/'+C.maxDash(s)],
    art:[p.qi/100,p.qi===100?'':Math.floor(p.qi)+'%'],
    echo:[s.echo?(s.echo.swapped?0:1):p.ink/100,s.echo?(s.echo.swapped?'':Math.max(0,(180-s.echo.time)/60).toFixed(1)):p.ink<100?Math.floor(p.ink)+'%':!pack&&!live?'出招':'']
  };
  if(s.road){
    const r=s.road,q=r.room,L=q.lamp;
    powers.lamp=[L?L.life/(r.gifts.includes(3)?660:420):q.cd?1-q.cd/(q.m==='p'||q.m==='f'?48:r.gifts.includes(0)?116:168):1,L?'收':q.cd?(q.cd/60).toFixed(1):''];
    $('#lamp').classList.toggle('armed',!!L);
    change($('#lamp b'),L?'收':'灯');
  }
  for(const [id,[power,label]] of Object.entries(powers)){
    const act=$('#'+id);if(id==='dash'&&act.dataset.stock!==label){
      act.dataset.stock=label;act.setAttribute('aria-label','闪身 '+label)
    }act.classList.toggle('ready',power>=1);act.classList.toggle('cool',power<1&&id!=='attack');
    const fill=Math.round(360*power)+'deg';
    if(act.style.getPropertyValue('--fill')!==fill)act.style.setProperty('--fill',fill);
    change(act.querySelector('span'),label);
  }
  $('#guard').classList.toggle('catch-now',catchNow);
  change($('#guard b'),catchNow?'可架':'架');
  $('#guard').classList.toggle('guarding',!!p.guard);
  change($('#echo b'),s.echo&&!s.echo.swapped?'换':'影');
  const behind=touch&&p.x>785&&p.y>360&&!painter.portrait;
  $('.actions').classList.toggle('clear',behind);
}
function layout(){
  if(!dlg?.open)return;
  const w=innerWidth,h=innerHeight,portrait=w<h*.91;
  const world=$('#world');
  world.classList.toggle('portrait',portrait);world.classList.toggle('touch',touch);
  world.classList.toggle('still',data.still||!!window.__WSS_PERF_ECO||document.documentElement.classList.contains('wss-still'));
  if(!painter||!s)return;
  painter.eco=!!window.__WSS_PERF_ECO;
  painter.reduced=data.still||matchMedia('(prefers-reduced-motion: reduce)').matches||document.documentElement.classList.contains('wss-still');
  const board=$('.board');
  let cw,ch;
  if(portrait){
    const safeH=h-(touch?Math.min(215,Math.max(152,h*.234)):94);
    cw=Math.min(w,safeH*9/16);ch=cw*16/9;
  }else{
    cw=Math.min(w,h*16/9);ch=cw*9/16;
  }
  board.style.width=cw+'px';board.style.height=ch+'px';
  board.style.top=portrait?Math.max(44,(h-ch-(touch?Math.min(161,h*.19):56))*.5)+'px':(h-ch)*.5+'px';
  // Leave the DOM and controls at full device resolution. Budget the two
  // large backing surfaces independently from the CSS input coordinates.
  const weak=(navigator.deviceMemory||8)<=3||(navigator.hardwareConcurrency||8)<=4;
  const cap=painter.eco?1.08:touch?(weak?1.15:1.45):weak?1.4:2;
  painter.nativeRatio=Math.min(cap,(devicePixelRatio||1)*cw/(portrait?C.H:C.W));
  const ratio=painter.nativeRatio*(painter.quality||1);
  arena.classList.toggle('covered',!portrait&&Math.abs(h-ch)<1&&Math.abs(w-cw)<1);
  painter.cueScale=C.clamp((portrait?C.H:C.W)*.73/cw,1,1.78);
  painter.size(portrait,ratio);
  painter.bounds={left:(w-cw)*.5,top:Number.parseFloat(board.style.top),width:cw,height:ch};
  const scale=(portrait?C.H:C.W)/cw,boardTop=Number.parseFloat(board.style.top)||0;
  painter.hudTop=portrait?78:Math.max(42,(touch?45:64)*scale-boardTop*scale);
  painter.footTask=touch&&!portrait?Math.max(18,(Math.max(49,h*.133)+14-boardTop)*scale):0;
  if(s) {
    arena.style.setProperty('--land',Horizon.asset(s.road?R.REGIONS[s.road.area].art:['maple','snow','ember'][C.chapter(s.stage)]));
    painter.draw(s);
  }
}
function worldPoint(x,y){
  const r=painter.bounds||canvas.getBoundingClientRect(),nx=(x-r.left)/r.width,ny=(y-r.top)/r.height;
  return painter.portrait?{x:ny*C.W,y:(1-nx)*C.H}:{x:nx*C.W,y:ny*C.H};
}
function look(){
  if(aimStick!=null)return aimStick;
  if(mouse&&mouseFocus){
    const target=worldPoint(mouse.x,mouse.y);
    if(C.distance(s.p,target)>8)return C.angle(s.p,target);
  }
}
function control(){
  const on=(a,b)=>Number(held.has(a)||held.has(b));
  let x=on('KeyD','ArrowRight')-on('KeyA','ArrowLeft')+(pad?.dx||0);
  let y=on('KeyS','ArrowDown')-on('KeyW','ArrowUp')+(pad?.dy||0);
  if(painter.portrait)[x,y]=[y,-x];
  const c={...pressed,x,y,held:holding('attack'),simple:data.simple,aim:look()};
  pressed={};return c;
}
function keyDown(e){
  if(!dlg?.open||document.querySelector('#keys90[open]')||e.defaultPrevented||e.altKey||e.ctrlKey||e.metaKey||e.isComposing)return;
  const typing=e.composedPath()[0]?.matches?.('input,textarea,select,[contenteditable=true]');
  const k=window.Keys90?.translate?.('edge',e.code)??e.code;
  if(k==='Escape'){e.preventDefault();e.stopImmediatePropagation();if(!e.repeat)back();return}
  if(typing||e.code==='Tab')return;
  if(!k){if(screen==='fight')e.preventDefault();return}
  if(screen==='fight'){
    e.stopImmediatePropagation();
    const a=moves.find(row=>row[1]===k&&(row[0]!=='lamp'||s.road));
    if(!a&&!['KeyW','KeyA','KeyS','KeyD','ArrowUp','ArrowDown','ArrowRight','ArrowLeft','KeyP','KeyR','Space'].includes(k))return;
    e.preventDefault();if(e.repeat||held.has(k))return;
    held.add(k);
    if(k==='KeyP'){pause();return}
    if(k==='KeyR')pressed.cycle=true;
    if(a){
      if(k==='KeyJ')mouseFocus=false;
      pressed[a[0]]=true;$('#'+a[0]).classList.add('held');
    }
  }else if(!e.repeat){
    let action;
    if(screen==='pause'&&k==='KeyP')action='unpause';
    if(screen==='pick'&&/^Digit[12345]$/.test(k)&&s.choices.length>=+k.slice(-1))action='choose:'+s.choices[+k.slice(-1)-1];
    if(screen==='pick'&&k==='KeyR')action='reroll';
    // Enter still starts the selected route after a click. Tab and Space can keep focus on the selector.
    if(screen==='home'&&k==='Enter'&&!root.activeElement?.matches('button:not([data-focus],.routeButton.on)'))action=S.saved(data)?'resume':'start';
    if(action){e.preventDefault();e.stopImmediatePropagation();act(action)}
  }
}
function keyUp(e){
  if(!dlg?.open)return;
  const k=window.Keys90?.translate?.('edge',e.code)??e.code;
  held.delete(k);const a=moves.find(row=>row[1]===k);
  if(a)showHeld(a[0]);
}
function holding(type){
  if(held.has(moves.find(a=>a[0]===type)?.[1]))return true;
  for(const point of cursors.values())if(point.type===type)return true;
  return false;
}
function showHeld(type){$('#'+type)?.classList.toggle('held',holding(type))}
function trigger(type){
  pressed[type==='guard'&&data.simple?'defend':type]=true;
  $('#'+type)?.classList.add('held');
}
function mouseButton(e,button,on,cancelled){
  const id=button===1?'left':'right';
  if(!on)return release(id,cancelled);
  const act=e.target.closest('[data-pad]'),x=e.clientX,y=e.clientY;
  const type=button===2?'guard':act?.dataset.pad||'attack';
  if(!act){mouse={x,y};mouseFocus=true}
  else if(type==='attack')mouseFocus=false;
  cursors.set(id,{type,x,y,pad:!!act});
  trigger(type);
}
function down(e){
  if(e.pointerType==='mouse'||screen!=='fight'||e.target.closest('[data-a]')||e.button!==0)return;
  const act=e.target.closest('[data-pad]'),x=e.clientX,y=e.clientY;
  if(!touch){touch=true;layout()}
  let type=act?.dataset.pad;
  if(!type&&!pad&&(e.target.closest('#movefield')||x<innerWidth*.46)){
    type='stick';pad={id:e.pointerId,x,y,dx:0,dy:0};
    const st=$('#stick');st.style.left=x+'px';st.style.top=y+'px';
  }
  if(!type&&e.target===canvas)type='attack';
  if(!type)return;
  e.preventDefault();e.stopPropagation();
  try{e.target.setPointerCapture(e.pointerId)}catch{}
  if(type==='attack'){
    mouseFocus=!act;
    if(!act)mouse={x,y};
  }
  cursors.set(e.pointerId,{type,x,y,pad:!!act});
  if(type!=='stick')trigger(type);
}
function move(e){
  if(screen!=='fight')return;
  const id=e.pointerType==='mouse'?'left':e.pointerId,x=e.clientX,y=e.clientY;
  const point=cursors.get(id);
  if(pad?.id===id){
    const dx=x-pad.x,dy=y-pad.y;
    const d=Math.max(30,Math.hypot(dx,dy));
    pad.dx=dx/d;pad.dy=dy/d;
    $('#stick').style.setProperty('--dx',pad.dx*28+'px');
    $('#stick').style.setProperty('--dy',pad.dy*28+'px');
  }else if(point?.pad&&point.type==='attack'){
    const dx=x-point.x,dy=y-point.y;
    aimStick=Math.hypot(dx,dy)>12?(painter.portrait?Math.atan2(-dx,dy):Math.atan2(dy,dx)):null;
  }else if(e.pointerType==='mouse'&&!e.target.closest('[data-pad],[data-a]')&&!held.has('KeyJ')||point?.type==='attack'){
    mouse={x,y};mouseFocus=true;
  }
}
function release(id,cancelled){
  const point=cursors.get(id);if(!point)return;
  cursors.delete(id);
  if(pad?.id===id){pad=null;$('#stick')?.removeAttribute('style')}
  if(point.type==='attack'){
    if(cancelled&&!holding('attack')){
      delete pressed.attack;
      if(s){
        s.p.charge=0;s.p.shotHeld=false;s.p.queued=null;
        if(s.pending)delete s.pending.attack;
      }
    }else if(aimStick!=null&&s?.p.shotHeld){
      const o=C.offset(s.p,aimStick,123),r=canvas.getBoundingClientRect();
      const x=painter.portrait?1-o.y/C.H:o.x/C.W,y=painter.portrait?o.x/C.W:o.y/C.H;
      mouse={x:r.left+x*r.width,y:r.top+y*r.height};mouseFocus=true;
    }
    aimStick=null;
  }
  if(point.type!=='stick')showHeld(point.type);
}
function up(e){if(e.pointerType!=='mouse')release(e.pointerId,e.type!=='pointerup')}

function preview133(id){
 const next={books:s.books.slice(-7).concat(id)},old=C.tones133(s),now=C.tones133(next);
 const added=now.filter(([a])=>!old.some(([b])=>a===b));
 const removed=old.filter(([a])=>!now.some(([b])=>a===b));
 const k=BOOKS[id].set;
 return (added.map(([a,b])=>a+' · '+b).join('　')||(C.countSet(next,k)<2?'同门两本 · '+SETS[k].effect:'组合不变'))+
 (removed.length?'　失去 '+removed.map(x=>x[0]).join('、'):'')
}
function pause(){
  if(!s||s.phase!=='fight')return;
  if(screen==='fight'){
    readyLeft128=Math.max(0,readyUntil128-performance.now());readyUntil128=0;
    if(grace132){remain132=Math.max(0,grace132-performance.now());grace132=0}
    else if(!readyLeft128){
      const allow=s.resumeTick132==null||s.elapsed-s.resumeTick132>=60;
      remain132=allow?500:0;if(allow)s.resumeTick132=s.elapsed
    }
  }
  saveFight();
  const w=WEAPONS[s.weapon],note=(s.practice||s.spar121)?'练习不计入战绩，也不会替换正式续战。':s.road?R.OBJECTIVES[s.road.room.m][1]:STAGES[s.stage][2];
  page('pause',frame('暂息片刻','<p class="eyebrow">'+(s.practice?'':DIFFICULTY[s.diff].name+' · ')+stageTitle(s)+'　'+w.name+'　'+time(s.elapsed)+'</p>'+
    '<h3>'+w.art+'</h3><p>'+w.fin+'</p>'+ForgeUI.runText(s)+(s.road?Horizon.hint(s):'<p>'+note+'</p>')+(s.order121?'<p>'+C.orderHint121(s)+'　·　破阵 '+(s.stats.ordersBroken||0)+' 次</p>':'')+'<p>'+(s.books.map(bookName).join('　')||'尚未取得武诀')+'</p><p>招架窗口 '+(C.guardTime(s)/60).toFixed(2)+' 秒</p>'+C.tones133(s).map(([n,t])=>'<div><b>'+n+'</b> · '+t+'</div>').join('')+
    '<div class="line">'+btn('unpause','继续','go','data-focus')+btn('cut','截取影谱')+simpleOption()+btn('settings','操作设置')+btn('help','招式谱')+
    (s.spar121?.roadSkin!=null?btn('hr-setup','重选对练'):s.spar121?btn('sparBack','换对手'):btn('leave',s.build127?.mask?'退出秘籍局':s.practice?'结束练习':'保存离开'))+'</div>',volume(),'narrow'),()=>fight(false,true),true);
}
function basicHint(){
  const shot=WEAPONS[s?.weapon??data.weapon];
  const action=shot.id==='zither'?'金区松手合拍':shot.id==='maul'?'左键蓄力砸地':shot.id==='marshal'?'左键蓄力松手':data.simple||shot.id==='powder'?'按住左键连攻':shot.id==='bow'?'左键蓄弓':'左键普攻';
  return action+'　'+(data.simple?'右键招架':'右键招架');
}
function simpleOption(){
  return opt('toggle:simple',data.simple?'简易操作 · 开':'简易操作 · 关',data.simple);
}
function settings(){
  page('settings',frame('操作设置','<div class="line">'+simpleOption()+volume()+opt('toggle:still','减少动效 '+(data.still?'开':'关'),data.still)+
    opt('toggle:hints','战斗提示 '+(data.hints?'开':'关'),data.hints)+btn('keys','修改按键')+
    '</div><p>简易操作 · 按住普攻可连续出招，听风弓满弦即射，撼山锤满蓄砸地，七弦琴和沈砚秋由你松手。按右键或点「架」可挡住亮条来招，不消耗闪身。遇到紫纹「避」请走开或闪身。战役中脚下出现红色斜纹时，走出斜纹区消除地险。'+key('KeyK')+' 始终招架，'+key('Space')+' 始终闪身。</p><p>沿用本篇音效总开关。减少动效会关闭震屏、飘叶和火花，保留攻击预警。</p><p>本机记录按当前账号区分。封面访客独立留档，切换账号后不混用。影谱可以用招式码带走。</p>',
    '','narrow'),s?pause:home,!!s);
}
function help(){
  const w=WEAPONS[s?.weapon??data.weapon];
  const items=[
    ['走位',keys()+' 或方向键','左手拖动。移动不出招，脚下白点是自己的判定位置。'],
    ['普攻',keyName('KeyJ')+' 或左键','键盘自动锁敌，鼠标朝指针攻击。手机点「攻」，按住拖动可瞄准。简易操作下，按住近战普攻可连段，听风弓满弦连射，七弦琴和沈砚秋需松手。'+w.note],
    ['招架',keyName('KeyK')+' 或右键','敌人头顶的横条蓄满亮出「架」时按下。飞矢的横条计入飞行时间。蓝色「守」表示已在防守，灰色「候」表示冷却。成功可反击、回气、蓄墨，并在 0.3 秒内连续弹回飞矢。红圈、弹幕与机关来招也可架。紫纹亮出「避」时必须走开或闪身。脚下红色斜纹会持续累积地险，离开即可清空。'],
    ['闪身',keyName('Space'),'沿移动方向闪避。最后一瞬躲开可触发极限闪避。次数会逐个恢复。'],
    ['抢滩','守住青印','守将转式可能发动涨潮。在金条消失前，依次走入青印，停留到青条蓄满。留灯或影子也能代守，收线穿过可直接完成。'],
    ['绝技',keyName('KeyQ'),'命中蓄气，金条满后可放「'+w.art+'」。'+w.fin],
    ['唤影与易位',keyName('KeyE'),'墨满后按「影」复演三秒招式，再按一次与影子交换位置。双方在 0.22 秒内命中同一名敌人会触发合璧。'],
    ['借景出招','击打发光物件','兵刃、飞箭或影子都能触发。击碎酒坛补 32 气和 22 墨，擂鼓削去全场敌人 62 点架势，撞钟反射飞矢并缓敌，打翻火盆可引燃附近敌人。每件每阵仅一次。'],
    ['换谱',keyName('KeyR'),'点击战场上的卷轴轮换已装备的影谱与实录。实录优先复演刚打出的招式，最近三秒无进攻时使用本阵精彩片段。'],
    ['留招','暂停或过阵','截取最近 20 秒内任意三秒，或直接取精彩片段。影谱只记录招式时机和走位，可跨兵器携带。'],
    ['破势','敌人下方金条','打空架势条，敌人会短暂停手并受到额外伤害。首领的护印持续最多 16 秒，提前击碎会造成重创。'],
    ['武诀','过阵三选一','同门两本起合鸣，每多一本加强一次，最多六本。混搭每两门各触发一组联动。可放弃武诀改为疗伤。签下悬赏，下一阵会增加一名敌人和机关，打赢再回 25 血并多一次重抽。'],
    ['援军与朱印','先断后排','清到最后一名时，若拖得太久，下一波会提前入阵。「锐」印敌人血厚、架势高，出手更快。留意箭手预判，等预警出现再转向。'],
    ['拆招','拉开再回头','绯刃会追刺，鹰弓受压会震退，铁角会横撞截路。持续横跑会引来预判，等对方亮招再转向。'],
    ['拆阵','绕盾切后排','玄盾会回援弓手和狐祝，影镰绕侧。狐祝的空心环可留在中间。连续招架后要提防红色扫击，留一次闪身。'],
    ['走位','急停和折返也会被识破','修罗起，敌人会根据上一招落下时的位置调整下一次预判。绝境的前后排会错开角度夹击。金色交叉箭能反射，绕向一侧可以把敌人引到同一边。'],
    ['连招','双箭头是追击信号','修罗起，空挥或连续强攻会引来追击。金招弹反、反射飞矢和击破架势能截断追击。第二击会重新判断方向，等亮招再换向。'],
    ['阵令','金环标记阵主','侠客起，阵主会下令攻击。架住金线，或先击杀、打空阵主架势，能中断后续阵令。修罗和绝境的蓝线会保护周围同伴，破阵后他们暂时更易受伤。'],
    ['合围与锁阵','留一手闪身','首章先架金线，再躲横扫。雪岭先出霜圈，烽火道先避斜斩，再架金线。绝境第三击向青圈内移动。'],
    ['守将绝式','修罗两段 · 绝境三段','守将最后三分之一气血时，山君会扑出再折返，寒螭先逼你出圈再回圈，烬侯会交错两次斜斩。绝境追加震岳、霜刃或收戟。破势可提前截断。'],
    ['逐关闯关','六关十八阵','每关两阵一将。六位首领会在气血降到约三分之二和三分之一时变招。拿下第六位司夜人通关。'],
    ['连战六将','每将两选','跳过小怪。每战后可连续选两份奖励，第二次可加签悬赏。'],
    ['无尽模式','每三层一将 · 每五层大幅强化','敌人每层变强。第 5、10、15 层起，每逢五的倍数，本层增幅为平时的六倍，后续保留。更多波次会有精锐领队。每三层一位首领，六将过后难度继续增长。架住敌招能化解余威。可在层间收刀结算，或保存离开。'],
    ['问影塔','影谱挑战','可指定一份影谱让敌方复演，未指定时取你本局的出招。看到紫边金线时招架，直接击碎敌影。'],
    ['暂息',keyName('KeyP')+' / Esc','离开页面自动暂停。正式战斗可保存续战。练习与本篇货币、胜场互不影响。']
  ];
  const prev=s?pause:home;
  page('help',frame('招式谱','<div class="rules">'+items.map(([a,b,c])=>'<article><h3>'+a+' <small>'+b+'</small></h3><p>'+c+'</p></article>').join('')+
    '</div><h3>破阵图鉴</h3><div class="bestiary">'+FOES.map((f,i)=>'<article><canvas data-enemy="'+i+'" width="160" height="156"></canvas><div><b>'+f.name+'</b><p>'+f.note+'</p></div></article>').join('')+'</div>'+
    '<h3>跨门合鸣</h3><p>每门至少一本即可，所有组合同时生效。三门绝技返气 15，四门每阵首次受伤减半。</p>'+C.mix133.map(([i,j,n,t])=>'<p>'+SETS[i].name+' × '+SETS[j].name+' · '+n+'　'+t+'</p>').join('')+'<h3>同门合鸣 · 两本起，每多一本追加下列增益</h3><div class="rules">'+SETS.map((set,i)=>'<article><h3 style="color:'+set.ink+'">'+set.name+'</h3><p>'+set.effect+'，每本再加 '+['5%','16 点','7%','6 点'][i]+'</p><p>'+BOOKS.filter(b=>b.set===i).map(b=>b.name).join(' · ')+'</p></article>').join('')+'</div>',btn('settings','设置'),'wide'),prev,!!s);
  V.preload(['guard','shadow','lords']).then(assets=>{
    for(const c of root.querySelectorAll('[data-enemy]'))V.foe(c.getContext('2d'),assets,+c.dataset.enemy,0,80,145,111,1);
  }).catch(()=>{});
}
function stats(g){
  const a=g.stats;
  return '<div class="stats">'+[[a.kills,'击破'],[a.parries,'招架'],[a.evades,'极闪'],[a.links,'合璧'],[a.swaps,'易位'],[a.streak,'最高连击']].map(([n,t])=>'<span><b>'+n+'</b>'+t+'</span>').join('')+'</div>';
}
let risk=false;
function pickPage(keep=false){
  if(!keep)risk=false;
  if(s.road){lockTill=performance.now()+200;return Horizon.pick(s,risk)}
  const next=s.mode===2?s.cleared*3+2:s.cleared%9;
  const h=s.p.hp+'/'+s.p.max;
  const f=FIELDS[C.fieldFor(s,s.cleared,risk)];
  const lead=s.mode===2&&s.draft===2?'连战可取两本 · 其一':'择一部武诀';
  const books=s.choices.map((id,i)=>{
    const b=BOOKS[id],set=SETS[b.set],n=C.countSet(s,b.set);
    return btn('choose:'+id,'<small>'+key('Digit'+(i+1))+' '+set.name+'</small><span class="crest133">'+ico(8+b.set)+'</span><strong>'+b.name+
      '</strong><p>'+b.text+'</p><em>'+preview133(id)+'</em>','book','data-school="'+b.set+'" style="--ink:'+set.ink+'"');
  }).join('');
  const route=s.draft===1?'<div class="contract">'+opt('risk',risk?'✓ 接下悬赏':'加签悬赏',risk)+
    '<span><b>'+STAGES[next][0]+' · '+f[0]+'</b>　'+f[1]+'<small>悬赏加一名敌人，胜后额外回 25 血、重抽 +1</small></span></div>':'';
  page('pick',frame(lead,'<div class="runline"><span>'+STAGES[s.stage][0]+' 已过　'+(s.roomHits?'受击 '+s.roomHits+' 次':'无伤')+'　气血 '+h+'</span>'+
    '<span>'+(s.books.length===8?'新诀将替换 '+bookName(s.books[0]):s.books.map(bookName).join('　'))+'</span></div>'+
    '<div class="books">'+books+'</div>'+route+'<div class="line">'+
    btn('reroll',ico(14)+'重抽 '+s.rolls,'',s.rolls?'':'disabled')+btn('choose:-1',ico(13)+(s.p.hp>=s.p.max?'气血已满':'弃选回血 '+Math.min(s.p.max-s.p.hp,Math.max(60,Math.ceil(s.p.max*.4)))),'',s.p.hp<s.p.max?'':'disabled')+
    btn('cut','截取影谱')+btn('leave','保存离开')+'</div>','第 '+s.cleared+' 阵','wide'),saveAndHome,true);
  lockTill=performance.now()+200;
}
function saveAndHome(){
  saveFight();
  if(s?.road&&!C.expedition(s.mode)){const r=s.road;s=null;return r.kind?Horizon.side():Horizon.map(r.id)}
  home();
}
function outcome(){
  if(s.mode===7)return s.phase==='won'?'十二渡 · 归舟':s.retired?'收舟 · 已过 '+s.cleared+' 阵':'折戟 · '+R.TIDES[s.road.room.leg.rank].name;
  if(s.mode===6)return s.retired?'收刀 · 已过 '+s.cleared+' 层':'止于第 '+(s.cleared+1)+' 层';
  if(s.mode===4||s.mode===5)return s.phase==='won'?(s.mode===4?'六关尽破':'六将尽破'):'折戟 · '+R.REGIONS[s.road.area].name;
  return s.practice?'试刃有成':s.phase==='won'?'三印归一':s.mode===3?'止于第 '+(s.cleared+1)+' 层':'折戟'+STAGES[s.stage][0];
}
function finishPage(){
  if(s.road&&!C.expedition(s.mode)){lockTill=performance.now()+280;return Horizon.end(s)}
  if(s.mode===7&&!s.retired&&s.phase==='lost'&&s.road.voyage.flames){
    const reason=s.cause;
    if(R.tideRetry(s)){
      // Save the consumed flame and fresh room together, even if the player
      // closes the application while deciding when to continue.
      saveFight();lockTill=performance.now()+280;
      return page('confirm','<section class="ask">'+title('渡')+'<h2>续灯再渡</h2><p>倒在「'+reason+'」。已用一盏续灯，重整本阵。还剩 '+s.road.voyage.flames+' 盏。</p><p>'+
        Horizon.legName(s,s.road.room.leg)+' · '+R.OBJECTIVES[s.road.room.m][1]+'</p><div class="line">'+
        btn('leave',s.build127?.mask?'退出秘籍局':'保存离开')+btn('tide-again','再战本阵','go','data-focus')+'</div></section>',saveAndHome,true);
    }
  }
  const won=s.phase==='won';
  if(s.practice===true)data.lesson=true;
  else S.finish(data,s);
  const saved=persist();
  const gift=saved&&s.practice===true?(window.__WSS_CURRENT_USER?window.WssScholar119?.settle({},true):{note:localStorage.getItem('wss_guest_edge_reward119')?'本机访客首通已登记，每个账号可登录后通关一次领取。':'访客首通礼已保留，登录后到「模式学堂 → 奖簿」即可领取。'}):null;
  const reward=s.build127?.mask?'秘籍局 · 无奖励与战绩':s.reward127?(saved?'':'仅本次有效 · ')+(s.reward127.medals?'百炼 +'+s.reward127.medals+' 阶 · ':'')+'修行 +'+s.reward127.gain+'　'+s.reward127.loot.map(j=>icon131(j)+S.Forge.quality[S.Forge.tier(j)]+' '+gearName(j)+' '+data.growth.rank[j]+'阶').join(' · '):'';
  const loots=s.reward127?.loot?.length||0;
  const legacy=!reward?'':loots>2?
    '<details class="sm-legacy"><summary>'+reward.split('　')[0]+'　旧藏 '+loots+' 件</summary><p>'+reward.slice(reward.indexOf('　')+1)+'</p></details>':
    '<p style="color:#ffdc91">'+reward+'</p>';
  const leg=s.road?.room?.leg;
  const report=s.mode===7?s.cleared+' / 48 阵 · 击败 '+Math.floor(s.cleared/4)+' 将 · 破潮令 '+(s.stats.sealsCut||0)+' 次 · 续灯 '+s.road.voyage.spent+' 次':!leg?'':s.mode===6?'通过 '+s.cleared+' 层 · 斩 '+Math.floor(s.cleared/3)+' 将 · 化解余威 '+(s.stats.dispelled||0)+' 次'+
      (s.build127?.mask?'':'　最高 '+sc(data.endless)+' 层'):
    (s.mode===4?s.cleared+' / 18 阵　':'')+'首领 '+(s.mode===5?s.cleared:Math.floor(s.cleared/3))+' / 6';
  const note=s.mode===7?(won?'你把最后一盏灯挂上船头。十二渡的钟声，终于在同一个黎明响起。':s.retired?'已收舟结算，航印和战利品保留。':'最后一击来自「'+s.cause+'」。'+(leg.boss?Horizon.forecast(leg):R.OBJECTIVES[s.road.room.m][1])):s.retired?'已收刀。下次挑战从第一层开始。':leg&&won?'六位守将已尽数击败。'+(s.mode===4?'十八阵走完，山门为你而开。':'一口气踏过六境，连战告捷。'):
    leg?'最后一击来自「'+s.cause+'」。'+Horizon.forecast(leg):s.practice?'招架与闪身都能蓄墨。来试试把刚才的连招刻成自己的第一份影谱。':
    won?'山河记得每一步。把这局最好的三秒，留给下一次相逢。':
    '最后一击来自「'+s.cause+'」。'+(s.order121?.final?'亮「架」时招架，紫纹亮「避」时闪开。守将残血时，击破架势能中断绝式。':s.order121?'优先攻击带金环的阵主。破势或招架金线能破阵。':STAGES[s.stage][2]);
  $('#world').style.setProperty('--end125',Horizon.asset(leg?R.REGIONS[leg.area].art:['maple','snow','ember'][C.chapter(s.stage)]));
  page('end',frame(outcome(),'<div class="result"><div class="mark">'+(s.practice?'试刃教学':modeTag(s)+'　'+WEAPONS[s.weapon].name)+'</div>'+
    '<strong>'+(s.practice?'七式皆通':sc(C.score(s))+' 分')+'</strong>'+(report?'<p class="hr-bless">'+report+'</p>':'')+ForgeUI.spoils(s)+ForgeUI.runText(s)+legacy+'<p>'+note+'</p>'+(s.stats.ordersCast?'<p>破阵 '+(s.stats.ordersBroken||0)+' 次　·　见招 '+s.stats.ordersCast+' 式</p>':'')+(gift?.note?'<p>'+gift.note+'</p>':'')+stats(s)+
    '<div class="line">'+btn(s.practice?'start':'again',s.practice?'正式出阵':'再战同图','go','data-focus')+(s.build127?.mask?'':btn('cut','截取影谱'))+
    (!s.practice?btn('newRun','另起一局'):'')+btn('home','回到山门')+'</div></div>',time(s.elapsed),'narrow'),home,true);
  lockTill=performance.now()+320;
}
function records(){
  const ms=S.medals(data),tot=ms.filter(m=>m.won).length;
  const recent=data.recent.map(m=>'<li><b>'+WEAPONS[m.w].name+'</b> '+MODES[m.mode].name+' · '+DIFFICULTY[m.d].name+
    '<span>'+(m.win?'通关':m.mode===6?(m.retired?'收刀 ':'通过 ')+m.stage+' 层':'过 '+m.stage+(m.mode===5?' 将':' 阵'))+'　'+time(m.time)+'　'+sc(m.score)+' 分</span></li>').join('');
  const day=data.daily&&String(data.daily.seed)===S.day()?data.daily:null;
  page('records',frame('行迹与印记','<p class="summary">闯阵 '+data.visits+' 局　最高 '+data.peak+' 连击　无尽最高 '+data.endless+' 层　问影塔 '+data.tower+' 层　今日同图 '+(day?sc(day.score)+' 分':'未挑战')+'</p>'+
    '<div class="medals">'+ms.map((m,i)=>'<article class="'+(m.won?'earned':'')+'">'+ico([3,12,7,6,5,1,11,8,0,10,12,9,5,2,4,8,4,12,6][i])+
    '<div><b>'+m.name+'</b> <small>'+Math.min(m.goal,m.n)+' / '+m.goal+'</small><p>'+m.desc+'</p></div></article>').join('')+'</div>'+
    '<h3>最近十战</h3><ol>'+(recent||'完成正式对局后会留下一笔战绩。')+'</ol>','已获 '+tot+' / '+ms.length,'wide'),home);
}
function clipBox(){
  return '<div class="viewClip"><canvas id="clip" width="800" height="340"></canvas><div id="needle"></div></div><div class="playline">'+
    btn('playclip','暂停演示')+'<span id="caption"></span></div>';
}
function playClip(clip,extra={}){
  preview={clip,t:0,paused:false,...extra};clock=performance.now();
  if(clip)change($('#caption'),C.describe(clip).label);
  const key=WEAPONS[clip?.w]?.id,request=preview;
  if(!key||img[key])animate();
  else V.preload([key]).then(a=>{
    if(preview===request){Object.assign(img,a);preview.frame=-1;animate()}
  }).catch(()=>{if(preview===request)showToast('未能载入动作图集')});
}
function cutPage(){
  const auto=s.highlight||C.cut(s);
  if(!auto){showToast('先用普攻或绝技出招，再来截取。');return}
  const from=screen==='pick'?()=>pickPage(true):screen==='end'?finishPage:pause;
  const earliest=s.track[0][0];
  page('cut',frame('一式成谱',clipBox()+
    '<div class="line"><span id="clipAt"></span><input type="range" aria-label="选择三秒片段的结束时间" id="cutTime" min="'+Math.min(earliest+179,s.roomTime)+'" max="'+s.roomTime+'" value="'+s.roomTime+'"></div>'+
    '<p>拖动滑块回看最近 20 秒，取所选时间之前的三秒。精彩片段会从整阵里挑选，供你随时回看。</p>'+
    '<div class="line">'+btn('highlight','精彩片段')+btn('last','最后三秒')+btn('keep','收入影谱阁','go')+'</div>',
    data.library.length+' / 12','narrow'),from,true);
  playClip(auto,{auto:true,end:s.roomTime});updateCut();
}
function updateCut(){
  if(!anim&&preview.clip){clock=performance.now();animate()}
  const clip=preview.clip;
  change($('#clipAt'),preview.auto?'精选':(preview.end/60).toFixed(1)+' 秒');
  change($('#caption'),clip?C.describe(clip).name+'　'+C.describe(clip).label:'这三秒内没有进攻');
  $('[data-a="keep"]').disabled=!clip;
  if(!clip)$('#clip').getContext('2d').clearRect(0,0,800,340);
}
let chosen=0;
function library(id=chosen){
  let item=data.library.find(c=>c.id===id)||data.library[0];
  chosen=item?.id||0;
  const rack=data.library.map(({id,clip,external})=>{
    const slot=data.deck.indexOf(id);
    return opt('select:'+id,roleIcon(clip.w)+'<span>'+C.describe(clip).name+' <small>#'+id+'</small></span>'+
      '<b>'+(slot>=0?'栏'+(slot+1):'')+(data.rival===id?' 敌':external?' 传':'')+'</b>',id===chosen,'clipbtn');
  }).join('');
  const equipped=data.deck.includes(chosen);
  const header='<p class="summary">出战时依次轮换三份影谱，也能切回实录。指定敌谱后，问影塔会复演这份连招。</p>';
  const body=item?'<div class="shelves"><section class="list">'+rack+'</section><section>'+clipBox()+
    '<div class="line">'+btn('equip',equipped?'卸下此谱':'装入影栏','go')+btn('rival',data.rival===chosen?'撤下敌谱':'设为敌谱')+btn('duel','挑战此影')+
    btn('export','传谱码')+btn('remove','移出')+'</div></section></div>':
    '<div class="empty">'+ico(12)+'<h3>第一式，由你来写。</h3><p>演武场气墨无限。连打几招，暂停并选择「截取影谱」。</p>'+btn('dojo','去演武场','go')+'</div>';
  page('vault',frame('影谱阁',header+body+'<div class="line">'+btn('import','导入传谱码')+
    (data.last?btn('lastSave','收入上次精彩片段'):'')+btn('loadout','出战配置')+'</div>',data.library.length+' / 12','wide'),home);
  if(item)playClip(item.clip,{enemy:data.rival===chosen});
}
function transfer(out){
  const item=data.library.find(c=>c.id===chosen);
  page('transfer',frame(out?'传授此式':'收录影谱','<p>'+(out?'复制整段传谱码，另一台设备可以在影谱阁导入，自己使用或设为对手。码中只包含兵器、动作与时机。':'请粘贴从 HE1- 开始的完整传谱码。导入后可先预览，再选择装备或挑战。')+'</p>'+
    '<textarea aria-label="传谱码" spellcheck="false" '+(out?'readonly':'')+'></textarea><div class="line">'+
    btn(out?'copy':'read',out?'复制传谱码':'导入并预览','go')+btn('back','返回')+'</div>','','narrow'),()=>library());
  if(out)$('textarea').value=S.encode(item.clip);
}

function click(e){
  const b=e.target.closest('[data-a]');if(!b||b.disabled)return;
  e.preventDefault();e.stopPropagation();
  audio.wake();audio.play('pick');act(b.dataset.a);
}
function act(text){
  const [a,t]=text.split(':'),i=Number(t);
  try{
    if(a.startsWith('sm-')){
      if(screen==='end'&&performance.now()<lockTill)return;
      if(a==='sm-home')return ForgeUI.open(0,home);
      if(a==='sm-workshop')return ForgeUI.open(0,()=>workshop127(tab127));
      if(a==='sm-loadout'||a==='sm-challenge')return ForgeUI.open(a==='sm-loadout'?0:5,loadout);
      if(a==='sm-loot')return ForgeUI.open(0,()=>finishPage(),s.found);
      if(screen==='armory')return ForgeUI.dispatch(text);
      return;
    }
    if(a.startsWith('hr-')){
      if(screen==='end'&&performance.now()<lockTill)return;
      return Horizon.dispatch(a,t,s,screen);
    }
    if(a.endsWith('127')||a.endsWith('131'))return edit127(a,i);
    switch(a){
      case 'back':return back();
      case 'exit':return exit();
      case 'accept':return account();
      case 'cancelLoad':token++;return home();
      case 'retry-load':return account();
      case 'home':return home();
      case 'start':return data.mode===7?Horizon.voyage(screen==='loadout'?loadout:home):launch();
      case 'tide-fork':
        if(screen==='pick'&&R.chooseTide(s,i)){
          selectChoice('tide-fork',i);Horizon.previewFork(s);saveFight();
        }return;
      case 'tide-seal':
        if(screen==='pick'&&R.chooseSeal(s,i)){selectChoice('tide-seal',i);saveFight()}
        return;
      case 'tide-again':
        if(screen==='confirm'&&s?.mode===7&&s.phase==='fight'&&performance.now()>=lockTill){
          readyLeft128=1800;return fight(true)
        }return;
      case 'resume':return launch(false,true);
      case 'lesson':return launch(true);
      case 'dojo':return launch('dojo');
      case 'spar':sparChoice121={weapon:data.weapon,diff:data.mode===1?1:data.diff,type:0,form:0};return sparMenu121();
      case 'sparBack':return sparMenu121();
      case 'sparType':sparChoice121.type=i;return sparMenu121();
      case 'sparRank':sparChoice121.diff=i;return sparMenu121();
      case 'sparForm':sparChoice121.form=i;return sparMenu121();
      case 'sparWeapon':sparChoice121.weapon=i;return sparMenu121();
      case 'sparStart':return startSpar121();
      case 'sparAgain':return startSpar121(s.seed);
      case 'leave':return saveAndHome();
      case 'pause':return pause();
      case 'unpause':return fight(false,true);
      case 'cycle':if(grace132||readyUntil128)return;C.nextCard(s);return updateHud();
      case 'jobs129':return jobs129();
      case 'job129':if(C.JOBS129[i]){data.growth.job=i;persist();return loadout()}return;
      case 'loadout':return loadout();
      case 'route':return switchRoute(i);
      case 'weapon':case 'diff':case 'mode':return chooseLoadout(a,i);
      case 'seal':
        if(!S.seals(data)[i])return showToast(SEALS[i][2]+'解锁。'+SEALS[i][1],3400);
        return chooseLoadout(a,i);
      case 'help':return help();
      case 'settings':return settings();
      case 'toggle':
        data[t]=!data[t];
        if(screen==='loadout'&&t==='simple'){
          const b=$('[data-a="toggle:simple"]');pressedChoice(b,data.simple);change(b,'简易操作 · '+(data.simple?'开':'关'));
          queueChoice();return;
        }
        persist();layout();return screen==='pause'?pause():settings();
      case 'keys':return window.Keys90?.open('edge');
      case 'records':return records();
      case 'sound':
        data.sound=!data.sound;audio.enabled=data.sound;persist();audio.wake();
        change($('[data-a="sound"]'),'音效 '+(data.sound?'开':'关'));$('[data-a="sound"]').setAttribute('aria-pressed',data.sound);return;
      case 'risk':risk=!risk;return pickPage(true);
      case 'reroll':if(C.reroll(s)){saveFight();pickPage(true)}return;
      case 'choose':
        if(performance.now()<lockTill||!C.pick(s,i,risk))return;
        saveFight();return s.phase==='pick'?pickPage():fight(true);
      case 'retire':
        if(screen!=='pick'||![6,7].includes(s.mode)||performance.now()<lockTill)return;
        if(s.mode===7)return confirmBox('收舟结算？','已通过 '+s.cleared+' 阵。结算后保留航印与战利品，下次从第一章开始。还想继续本局可以取消并选择「保存离开」。',
          ()=>{if(C.retire(s))finishPage()},()=>pickPage(true),'结算');
        return confirmBox('收刀结算？','已通过 '+s.cleared+' 层。结算后保留战绩和掉落，下次从第一层开始。要继续本局可取消后选择「保存离开」。',
          ()=>{if(C.retire(s))finishPage()},()=>pickPage(true),'结算');
      case 'again':case 'newRun':
        if(performance.now()<lockTill)return;
        return launch(false,false,a==='again'?s.seed:0,s);
      case 'vault':return library();
      case 'select':return library(i);
      case 'cut':return cutPage();
      case 'playclip':preview.paused=!preview.paused;clock=performance.now();animate();return change($('[data-a="playclip"]'),preview.paused?'继续演示':'暂停演示');
      case 'highlight':case 'last':
        preview.t=0;preview.auto=a==='highlight';preview.end=s.roomTime;$('#cutTime').value=s.roomTime;
        preview.clip=preview.auto?s.highlight||C.cut(s):C.cut(s);return updateCut();
      case 'keep':{
        const id=S.add(data,preview.clip);
        if(persist())showToast('已收入影谱阁 #'+id+(data.deck.includes(id)?' · 下局自动装备':' · 可在影谱阁装备'));
        return back();
      }
      case 'lastSave':chosen=S.add(data,data.last);persist();return library();
      case 'equip':
        if(data.deck.includes(chosen))data.deck=data.deck.filter(v=>v!==chosen);
        else if(data.deck.length<3)data.deck.push(chosen);
        else return showToast('三份已满，请先卸下其中一份。');
        persist();return library();
      case 'rival':data.rival=data.rival===chosen?0:chosen;persist();return library();
      case 'duel':duel=chosen;return launch();
      case 'remove':
        return confirmBox('移出这份影谱？','此操作无法撤销。你可以先复制传谱码留作备份。',()=>{
          S.remove(data,chosen);persist();library();
        },()=>library(),'移出');
      case 'export':return transfer(true);
      case 'import':return transfer(false);
      case 'copy':{
        const field=$('textarea');field.focus();field.select();
        let done=false;try{done=document.execCommand('copy')}catch{}
        if(done)showToast('传谱码已复制');
        else if(navigator.clipboard?.writeText)navigator.clipboard.writeText(field.value).then(()=>showToast('传谱码已复制'),()=>showToast('已选中传谱码，请复制'));
        else showToast('已选中传谱码，请复制');
        return;
      }
      case 'read':chosen=S.add(data,S.decode($('textarea').value),true);persist();return library();
    }
  }catch(e){showToast(e.message||'本次操作未完成')}
}
function back(){if(screen==='fight')pause();else if(subBack)subBack();else home()}
})();
