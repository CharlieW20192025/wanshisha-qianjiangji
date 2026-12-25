/* 折页 · only navigation changes. Hand updates and HUD ticks are deliberately ignored. */
(()=>{
 const motion=matchMedia('(prefers-reduced-motion: reduce)'),live=new WeakMap();
 const reduce=()=>document.hidden||motion.matches||document.documentElement.classList.contains('wss-still');
 function enter(el,back=false){
  if(!el?.animate||!el.isConnected||reduce()||el.closest('#ritual90,#show89.cinema89,#pv-film,#twins83.live .field')||el.matches('#battle-screen,#title-splash-screen,#twins83.live'))return;
  const last=live.get(el);
  if(last?.playState==='running'&&last.currentTime<30)return;
  last?.cancel();
  const eco=!!window.__WSS_PERF_ECO||el.matches("#view-rules,#view-online"),angle=(back?-1:1)*(eco?0:innerWidth<680?4:6);
  const a=el.animate(eco?[{opacity:.8},{opacity:1}]:[
    {opacity:.70,rotate:'0.2 1 0 '+angle+'deg',scale:'.993'},
    {opacity:1,rotate:'0.2 1 0 '+angle*.14+'deg',scale:'.998',offset:.74},
    {opacity:1,rotate:'0.2 1 0 0deg',scale:'1'}
  ],{duration:eco?115:205,easing:'cubic-bezier(.23,.75,.32,1)'});
  live.set(el,a)
 }
 window.Folio89=enter;
 const parent=()=>document.querySelector('dialog[open]:last-of-type')||[...document.querySelectorAll('dialog[open]')].pop()||document.querySelector('main>section:not(.hidden)');
 const observer=new MutationObserver(records=>{
  let back=false,opening=false;
  for(const {target:el,oldValue,attributeName} of records){
   const modal=el.matches('dialog');
   const was=modal?oldValue!==null:!/(^|\s)(hidden|title-hidden)(\s|$)/.test(oldValue||'');
   const now=modal?el.open:!el.matches('.hidden,.title-hidden,[hidden]');
   if(was===now)continue;
   if(now){enter(el);opening=true}
   else if(modal||el.id.endsWith('-modal'))back=true;
  }
  if(back&&!opening&&!document.body.classList.contains('wss-in-battle')){
   const behind=parent();
   if(!behind?.querySelector('.field,.p78-table')&&behind?.id!=='show89')enter(behind,true)
  }
 });
 const watch=el=>observer.observe(el,{attributes:true,attributeOldValue:true,attributeFilter:el.matches('dialog')?['open']:['class']});
 const screens='dialog,[id$="-screen"],[id$="-modal"],[id^="cal-pane-"],[role="tabpanel"]';
 document.querySelectorAll(screens).forEach(watch);
 new MutationObserver(batch=>{for(const rec of batch)for(const el of rec.addedNodes)if(el.matches?.(screens)){watch(el);if(el.open)enter(el)}}).observe(document.body,{childList:true});
 // Mode home, battle and wardrobe replace their root contents in place.
 for(const [id,selector] of [['twins83',':scope > .field,:scope > .wrap'],['pavilion67',':scope > section'],['show89','section .routes89,section .actions89,section .storyline89']]){
  const dialog=document.getElementById(id);if(!dialog)continue;
  const container=id==='show89'?dialog.lastElementChild:dialog;
  let before='';
  new MutationObserver(batch=>{
   if(!dialog.open){before='';return}
   const veil=dialog.querySelector(':scope>.veil>.panel');
   if(veil&&batch.some(r=>[...r.addedNodes].includes(veil.parentNode))){enter(veil);return}
   const view=dialog.querySelector(selector);
   if(!view)return;
   const state=dialog.className+'|'+view.className+'|'+(dialog.querySelector('h1,h2,.p67tabs .on')?.textContent||'');
   if(before!==state)enter(view);before=state
  }).observe(container,{childList:true})
 }
 document.addEventListener('click',ev=>{
  const tab=ev.target.closest?.('[data-tab82],[role=tab],[data-act^="group:"],[data-act^="choose:"],[data-page],.wss-bag-tab,[data-do="mode"],[data-do="book"],[data-do="scene"],[data-do="fighter"],[data-v89="skin"],[data-pick89],.p67tabs button');
  if(!tab||tab.disabled)return;
  const layer=tab.closest('dialog,[id$="-modal"],main>section');if(!layer)return;
  queueMicrotask(()=>{if(!layer.matches('dialog:not([open]),.hidden'))enter(layer.querySelector('.vault89,.p67split,#go83,.wrap,.bag-body')||layer)})
 },true)
})();
