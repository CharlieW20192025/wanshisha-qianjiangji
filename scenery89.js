/* 千姿入画 · paint only visible panels. No changes to combat coordinates. */
(()=>{
 'use strict';
 const A=window.Cels89,$=sel=>document.querySelector(sel);
 const reduced=matchMedia('(prefers-reduced-motion:reduce)');
 const entries=new Map();
 const visible=new IntersectionObserver(changes=>{
  for(const e of changes){const actor=entries.get(e.target);if(actor)actor.visible=e.isIntersecting}
  schedule()
 });
 let running=0,lastDraw=-100;
 function schedule(){if(!running&&!document.hidden)running=(globalThis.Motion136?.frame||requestAnimationFrame)(draw)}
 function attach(el,slot,id){
  if(!el||!A.sheets[id])return;
  let tile=el.querySelector('canvas.'+slot);
  if(!tile){
   tile=document.createElement('canvas');tile.className='cameo891 '+slot;
   const small=slot==='teller891'||slot==='spark891';
   // The two lobby portraits occupy 28–40 CSS px. Keep at least 2x their display
   // size on a normal desktop, and leave all larger scene/settlement cels intact.
   const height=small?Math.max(100,Math.min(200,Math.ceil((devicePixelRatio||1)*10)*5)):200;
   tile.width=Math.round(height*1.4);tile.height=height;tile.setAttribute('aria-hidden','true');el.append(tile);
   if(small)tile.getContext('2d').setTransform(tile.width/280,0,0,height/200,0,0)
   entries.set(tile,{visible:false});visible.observe(tile)
  }
  const state=entries.get(tile);
  if(state.id!==id)Object.assign(state,{id,start:0,prev:-1,dormant:false});
 }
 function refresh(){
  for(const node of entries.keys())if(!node.isConnected){visible.unobserve(node);entries.delete(node)}
  attach($('#btn-stair-finance .stair-art891'),'teller891',34);
  attach($('#btn-stair-gacha .stair-art891'),'spark891',15);
  const tide=$('#twins83 .cast .on'),lead=$('#twins83 .lead');
  if(lead)attach(lead,'leader891',tide?A.idFor(+tide.dataset.do.split(':')[1]):45);
  const banner=$('#pavilion67 .vista85');
  if(banner)attach(banner,'player891',banner.querySelector('.club821')?9:11);
  attach($('#gameover-icon'),'result891',$('#gameover-icon')?.textContent.includes('🏆')?23:31);
  schedule()
 }
 const dialogs137=document.getElementsByTagName('dialog');
 function draw(now){
  running=0;if(document.hidden||document.getElementById('show89')?.hasAttribute('open')||document.getElementById('album891')?.hasAttribute('open'))return;
  if(window.Origin136?.covers137?.()){schedule();return}
  // Lobby miniatures use 76 ms cels. Keep the contact motion interpolated and
  // preserve the original full cadence for victory and game actors.
  const front=window.StellarMotion?.front;
  const step=window.__WSS_PERF_ECO?64:front?1000/30:16;
  const elapsed=now-lastDraw;
  if(elapsed<step-.6){schedule();return}
  lastDraw=now-(elapsed<step*2?Math.max(0,elapsed-step):0);
  // Resolve screen visibility once, without querying every node for each actor.
  let again=false,covered137=null,battle137=false;
  for(const [node,state] of entries){
   if(!state.visible||!node.isConnected)continue;
   if(front===false&&node.classList.contains('cameo891')&&(node.classList.contains('teller891')||node.classList.contains('spark891')))continue;
   const dialog=node.closest('dialog');
   if(!dialog){
    if(covered137===null){
     const title=document.getElementById('title-splash-screen'),battle=document.getElementById('battle-screen');
     covered137=!!title&&!title.classList.contains('title-hidden');
     battle137=!!battle&&!battle.classList.contains('hidden');
     for(let i=0;!covered137&&i<dialogs137.length;i++)covered137=dialogs137[i].open;
    }
    if(covered137||battle137&&!node.closest('#gameover-icon'))continue
   }
   if(dialog&&!dialog.open)continue;
   const still=reduced.matches||window.__WSS_PERF_ECO;
   if(still&&state.prev>=0)continue;
   if(state.dormant)continue;
   if(!A.get(state.id)){
    if(!state.fetching){
     state.fetching=true;const req=state.id;
     A.load(req).then(s=>{if(req===state.id)state.dormant=!s;state.fetching=false;schedule()})
    }
    continue
   }
   if(!state.start)state.start=now;
   const cycle=now-state.start,n=A.sheets[state.id][2].length;
   const i=still?Math.floor(n*.42):Math.min(n-1,Math.floor(cycle/76));
   if(i!==state.prev||!still&&i<n-1){
    const ctx=node.getContext('2d');ctx.clearRect(0,0,280,200);
    // Retain the exact cel pose. Smooth only the character root and its contact shadow.
    const phase=Math.min(1,cycle/(76*Math.max(1,n-1))),envelope=still?0:Math.sin(Math.PI*phase)**2;
    const ground=202-2.2*envelope,amount=2*envelope*Math.sin(phase*2*Math.PI);
    ctx.save();ctx.translate(140+amount,ground-6);ctx.scale(1,.16);
    const ink=ctx.createRadialGradient(0,0,0,0,0,72);
    ink.addColorStop(0,'#0a0f1b72');ink.addColorStop(1,'#0a0f1b00');ctx.fillStyle=ink;ctx.fillRect(-72,-72,144,144);ctx.restore();
    if(A.paint(ctx,state.id,i,140+amount,ground,199)&&state.prev<0)node.classList.add('ink-ready891');
    state.prev=i
   }
   if(!still){
    again=true;
    if(cycle>(n+20)*76){
     if(node.classList.contains('player891')&&state.id!==11){
      const seq=[9,6,7,8,43,44,41,42].filter(k=>A.sheets[k]);state.id=seq[(seq.indexOf(state.id)+1)%seq.length]
     }
     state.start=now;state.prev=-1
    }
   }
  }
  if(again)running=(globalThis.Motion136?.frame||requestAnimationFrame)(draw)
 }
 let task;
 function queue(){clearTimeout(task);task=setTimeout(refresh,50)}
 const watch=new MutationObserver(queue);
 for(const id of ['title-splash-screen','twins83','pavilion67','gameover-icon','gameover-modal','show89','battle-screen','lobby-screen']){
  const el=document.getElementById(id);
  if(el)watch.observe(el,{childList:true,attributes:true,attributeFilter:['class','open']})
 }
 window.addEventListener('wss-hall-visibility',schedule);
 window.addEventListener('w66prefs',schedule);
 reduced.addEventListener?.('change',schedule);
 document.addEventListener('close',queue,true);document.addEventListener('visibilitychange',schedule);
 document.addEventListener('click',e=>{
  if(e.target.closest('#twins83 [data-do],#open-poker67,#open-trial67,#gate-ink,#gate-tide,#pavilion67 button'))queue()
 },true);
 reduced.addEventListener?.('change',schedule);refresh();
})();