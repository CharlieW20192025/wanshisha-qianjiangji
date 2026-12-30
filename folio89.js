/* 过卷 · navigation is independent of combat, scroll and input clocks. */
(()=>{
 'use strict';
 const D=document,by=id=>D.getElementById(id),fx=window.Motion136;
 const reduced=matchMedia('(prefers-reduced-motion: reduce)');
 const quiet=()=>D.hidden||reduced.matches||fx?.still()||fx?.fast();
 const running=new Set(),pages=new WeakMap(),live=new WeakMap(),bound=new WeakSet(),shadows=new WeakSet();
 const inks={sea:['#5aeafb','#ffe5a3'],crane:['#ee7866','#ffdf90'],sky:['#958aff','#8aeaff'],fire:['#ffa15d','#ffedbb'],jade:['#64e8bd','#f4db97'],court:['#cab2ff','#ffe1b4']};
 const theme=id=>({'crane-edge':'crane',seaGate:'sea',twins83:'sea',ferry110:'sea',arc104:'sky',star93:'sky',show89:'fire',lampGarden:'fire',shan113:'jade',pavilion67:'jade','saga-panel129':'crane'})[id]||'court';
 function clear(el){
  const v=live.get(el);
  if(v){live.delete(el);running.delete(v);for(const a of v.moves)a.cancel();v.brush?.remove();if(v.host?._folio===el)delete v.host._folio}
 }
 function stop(){for(const v of running)clear(v.el)}
 fx?.onClear(stop);
 D.addEventListener('visibilitychange',()=>{if(D.hidden)stop()});
 window.addEventListener('pagehide',stop);
 reduced.addEventListener?.('change',stop);
 function ribbon(host,colors,back,play,short,touch){
  const wrap=D.createElement('span'),[tint,gold]=colors;
  wrap.setAttribute('aria-hidden','true');wrap.dataset.folio='ink';wrap.inert=true;
  wrap.style.cssText='position:fixed!important;inset:0!important;z-index:2147483000!important;display:block!important;pointer-events:none!important;overflow:hidden!important;contain:strict;background:none!important;'+(back?'transform:scaleX(-1);':'');
  // Two small strips keep the texture budget independent of document height.
  const rows=short?[0]:[0,1];
  for(const row of rows){
   const band=D.createElement('span');
   band.style.cssText='display:block;position:absolute;left:0;width:min(58vw,720px);height:clamp(34px,10vh,100px);pointer-events:none;'+(row?'bottom:-1px;rotate:180deg;':'top:-1px;');
   band.innerHTML='<svg style="width:100%;height:100%;display:block;pointer-events:none;overflow:visible" viewBox="0 0 700 90" preserveAspectRatio="none" fill="none" aria-hidden="true">'+
    '<path fill="#081725" fill-opacity=".63" d="M0 0H675Q343 2 194 42L210 32Q94 66 0 69Z"/>'+
    '<path fill="'+tint+'" fill-opacity=".63" d="M0 53Q128 57 355 15L253 25Q565 -6 690 4Q523 2 354 20L370 15Q82 79 0 62Z"/>'+
    '<path d="M0 76C223 49 263 16 585 9M144 62Q313 14 526 16" stroke="'+gold+'" stroke-width="1.6"/>'+
    '<path fill="'+gold+'" d="M520 16l37 -3 10 -9 10 8 83 -5 -82 10 -12 10 -9 -8Z M361 29l17 -8 8 3 -8 4Z M185 63l9 -7 14 -1 -10 5Z"/>'+
    '<path d="M558 15l9 -7 8 7 -8 8Z" fill="#15324a" stroke="#fff9db"/><path d="M567 3l2 10 15 2 -15 2 -2 10 -2 -10 -15 -2 15 -2Z" fill="white"/></svg>';
   wrap.append(band);
   play(band,[{translate:row?'140vw 0':'-70vw 0',opacity:0},{translate:row?'56vw 0':'-6vw 0',opacity:.91,offset:.33},{translate:row?'-68vw 0':'113vw 0',opacity:0}],touch?720:short?435:545,'cubic-bezier(.32,.06,.32,1)')
  }
  host.append(wrap);return wrap
 }
 function enter(el,back=false,style,playfield=false){
  if(!el?.isConnected||!el.animate||quiet()||el.matches('dialog:not([open]),.hidden,[hidden],#title-splash-screen.title-exiting')||
     el.closest('#ritual90,#show89.cinema89,#pv-film,main.still'))return;
  const cached=live.get(el);
  if(cached&&performance.now()-cached.time<35)return;
  // A page change supersedes animations belonging to the previous screen.
  if(el.matches('main>section[id^="view-"]')){
   for(const v of running)if(v.el!==el&&v.el.closest('main>section[id^="view-"]'))clear(v.el)
  }
  clear(el);
  const root=el.getRootNode(),dlg=el.closest('dialog')||root.host?.closest('dialog');
  const touch=matchMedia('(pointer:coarse),(max-width:760px)').matches;
  const low=touch||!!window.__WSS_PERF_ECO||fx?.tier()<2;
  const light=fx?.small(),sign=back?-1:1;
  if(!light&&window.Folio89)window.Folio89.settleUntil=performance.now()+(touch?520:310);
  const colors=inks[style]||inks[theme(dlg?.id)];
  const board=playfield||el.matches('#battle-screen,.desk,.field,.fight,.sm-map,.p78-table,#title-splash-screen,#view-play,#lobby-screen,dialog')||el.querySelector(':scope > .p78-table');
  const modal=el.matches('[role=dialog],.panel,.box,.sm-pane,.lgPanel,#pop,.modal,.modal>*');
  const v={el,moves:[],time:performance.now()};live.set(el,v);running.add(v);
  const play=(e,keys,duration,easing='cubic-bezier(.18,.75,.24,1)')=>{
   const a=e.animate(keys,{duration,easing});a.id='wss-folio';v.moves.push(a);return a
  };
  const distance=sign*(touch?Math.min(42,Math.max(25,innerWidth*.078)):low?19:29);
  const ease='cubic-bezier(.24,.08,.25,1)';
  if(touch&&!light){
   if(board)play(el,[{opacity:.38},{opacity:.79,offset:.54},{opacity:1}],535,ease);
   else play(el,[
     {opacity:.32,translate:modal?'0 23px':distance+'px 0'},
     {opacity:.82,translate:modal?'0 6px':distance*.29+'px 0',offset:.56},
     {opacity:1,translate:'0 0'}
   ],modal?490:625,ease)
  }
  else 
  if(light||board)play(el,[{opacity:light?.84:.57},{opacity:1}],light?145:low?300:370,ease);
  else play(el,[{opacity:.41,translate:modal?'0 14px':distance+'px 4px'},
    {opacity:.97,translate:modal?'0 -1px':-sign*1.2+'px 0',offset:.81},
    {opacity:1,translate:'0 0'}],low?365:455,ease);
  if(!light&&!low&&!board){
   const leading=el.querySelector(':scope > header,:scope > h1,:scope > .bar,:scope > nav,:scope > .hero,:scope > .lgHead,:scope > .sm-cap');
   if(leading)play(leading,[{translate:-sign*22+'px 0',opacity:.47},{translate:'0 0',opacity:1}],330)
  }
  if(!light&&!modal){
   const host=root.host?root:(dlg||D.body);
   // Replacing a page while the old sweep is still playing never queues another sweep.
   if(host._folio&&host._folio!==el)clear(host._folio);
   host._folio=el;v.host=host;
   v.brush=ribbon(host,colors,back,play,low||!!board,touch)
  }
  const last=v.moves.reduce((a,b)=>a.effect.getTiming().duration>b.effect.getTiming().duration?a:b);
  last.oncancel=last.onfinish=()=>{if(live.get(el)===v)clear(el)}
 }
 function route(owner,key,el,style,board=false,silent=false){
  if(!owner)return;
  const prev=pages.get(owner);if(key===prev?.key)return;
  if(prev?.el)clear(prev.el);
  const history=prev?.history||[],idx=history.lastIndexOf(key);
  const back=idx>=0;
  if(back)history.length=idx;
  history.push(key);if(history.length>14)history.shift();
  pages.set(owner,{key,history,el});
  if(!silent&&el)enter(el,back,style,board)
 }
 window.Folio89=Object.assign(enter,{route});
 const observe=(el,fn,attrs=[],children=false)=>{
  if(!el)return;
  const opts={childList:children};
  if(attrs.length)opts.attributeFilter=attrs;
  new MutationObserver(fn).observe(el,opts)
 };

 // Observe only scene containers. Each observer lives with its own host, never a
 // subtree of a combat screen. A different host can be created on every voyage.
 function shadow(dlg,host){
  const r=host?.shadowRoot;
  if(!r||shadows.has(r))return;
  shadows.add(r);
  const $=s=>r.querySelector(s),id=dlg.id,style=theme(id);
  function hook(owner,read,attrs,children){
   if(!owner)return;
   const check=()=>{
    if(!dlg.open||!host.isConnected||host.style.display==='none')return;
    const [key,el,board]=read();
    route(owner,key,el,style,board)
   };
   observe(owner,check,attrs,children);check()
  }
  if(id==='star93'&&$('#app')){
   const page=$('#page'),app=$('#app'),pop=$('#pop'),shade=$('#shade');
   hook(page,()=>[app.className+' '+(page.querySelector('header h2')?.textContent||''),page,app.className==='battle'],[],true);
   hook(pop,()=>[shade.hidden?'':$('#popTitle')?.textContent,shade.hidden?null:pop],[],true)
  }else if(id==='star93'){
   const panel=$('.panel');
   hook(panel,()=>[$('#veil').hidden?'game':panel.dataset.view,$('#veil').hidden?$('main'):panel,$('#veil').hidden],['data-view'],true)
  }else if(id==='ferry110'){
   const page=$('#page'),main=$('main');
   hook(main,()=>[main.dataset.view,page],['data-view']);
   hook(page,()=>[page.querySelector('.scrim')?.className||'',page.querySelector('.scrim>.box,.scrim>.outcome')],[],true)
  }else if(id==='arc104'){
   const sky=$('#sky');
   hook(sky,()=>[sky.hidden?'list':'sky',sky.hidden?$('.finder'):sky],['hidden']);
   const detail=$('#detail');
   hook(detail,()=>[detail.querySelector('h2,h3,strong')?.textContent,detail],[],true)
  }
 }
 const local=new Set(['seaGate','crane-edge','arc104','ferry110','star93','twins83','pavilion67','show89','lampGarden','shan113']);
 const top=()=>[...D.querySelectorAll('dialog[open]')].pop()||D.querySelector('main>section:not(.hidden)');
 function bind(el){
  if(bound.has(el))return;
  bound.add(el);
  const id=el.id,style=theme(id),isDialog=el.matches('dialog'),own=local.has(id);
  const $=s=>el.querySelector(s);
  let showing=false;
  const visible=()=>isDialog?el.open:!el.matches('.hidden,.title-hidden,[hidden]');
  function scan(){
   const open=visible();if(!open)return;
   let key,view,board=false;
   if(['star93','arc104','ferry110'].includes(id)){
    for(const host of el.children)shadow(el,host);
    return
   }
   if(id==='show89'&&el.classList.contains('lampArcade')){
    key=el.dataset.game+'/'+el.dataset.state;view=$('section');board=el.dataset.state==='run'
   }else if(id==='twins83'){
    view=$(':scope > .veil > .panel,:scope > .field,:scope > .desk,:scope > .wrap');
    const sheet=$(':scope > .veil > .panel');
    if(sheet)view=sheet;
    key=el.className+' '+(sheet?'panel '+(sheet.querySelector('h2,h3')?.textContent||''):view?.classList[0]);board=!!view?.matches('.field,.desk')
   }else if(id==='pavilion67'){
    key=el.dataset.scene85+'/'+($('.p67tabs .on')?.textContent||'');view=$('section')||el;board=el.dataset.scene85==='table'
   }else if(id==='lampGarden'){
    const pane=$('.lgPanel');key=el.dataset.lgmode+(pane?'/sheet':'');view=pane||$('.lgSheet');board=!pane&&el.dataset.lgmode!=='home'
   }else if(id==='shan113'){
    const pane=$('.sm-pane'),page=$('.sm-page'),open=pane&&!$('.sm-shade')?.hidden;
    if(!page)return;
    view=open?pane:page;key=page.className+(open?'/'+pane.getAttribute('aria-label'):'');board=!open&&!!page.querySelector('canvas');
    const shade=$('.sm-shade');
    if(shade&&!bound.has(shade)){bound.add(shade);observe(shade,scan,['hidden'],true)}
   }else if(id==='cal-pane-arcade'){
    view=el.firstElementChild;key=view?.className+'/'+(view?.querySelector('h2')?.textContent||'')
   }else if(id==='festival-stage'){
    view=$('.arena110')||el;key=[el.dataset.key,el.dataset.kind,el.dataset.status].join('/')
   }else if(id==='saga-panel129'){
    key=el.dataset.rite+'/'+($('h1,h2,h3')?.textContent||'');view=el.firstElementChild
   }else return;
   if(view)route(el,key,view,style,board)
  }
  function change(){
   const now=visible();
   if(showing===now)return;
   showing=now;
   if(now){
    if(id.startsWith('view-')&&live.has(el))return;
    if(own||id==='festival-stage'||id==='cal-pane-arcade')scan();
    else enter(el)
   }else{
    clear(el);
    for(const v of running)if(v.host===el||v.host?.host?.closest('dialog')===el)clear(v.el);
    if(pages.has(el)){clear(pages.get(el).el);pages.delete(el)}
    if(!isDialog&&!id.endsWith('-modal'))return;
    queueMicrotask(()=>{
     const behind=top();
     if(behind&&!D.body.classList.contains('wss-in-battle')&&!local.has(behind.id)&&!behind.matches('dialog'))enter(behind,true)
    })
   }
  }
  showing=visible();
  observe(el,change,isDialog?['open']:['class','hidden']);
  if(id==='show89')observe(el,scan,['data-game','data-state']);
  if(id==='lampGarden'){
   observe(el,scan,['data-lgmode']);observe($('.lgMask'),scan,['hidden'],true)
  }
  if(id==='festival-stage')observe(el,scan,['data-status','data-kind','data-key']);
  if(['twins83','pavilion67','star93','cal-pane-arcade','shan113','saga-panel129'].includes(id)){
   observe(el,records=>{
    if(records.some(r=>[...r.addedNodes,...r.removedNodes].some(n=>n.nodeType===1&&!n.dataset?.folio)))scan()
   },[],true)
  }
  if(showing&&isDialog){if(own)scan();else enter(el)}
 }
 const screens='dialog,main>section[id^="view-"],[id$="-screen"],[id$="-modal"],[id^="cal-pane-"],[role="tabpanel"],#festival-stage,#wss-battle-drawer';
 D.querySelectorAll(screens).forEach(bind);
 observe(D.body,batch=>{for(const rec of batch)for(const el of rec.addedNodes)if(el.matches?.(screens))bind(el)},[],true);
 D.addEventListener('click',ev=>{
  const tab=ev.target.closest?.('[data-tab82],[role=tab],[data-act^="group:"],[data-act^="choose:"],[data-page],.wss-bag-tab,[data-do="mode"],[data-do="book"],[data-do="scene"],[data-do="fighter"],[data-v89="skin"],[data-pick89],.p67tabs button');
  if(!tab||tab.disabled)return;
  const layer=tab.closest('dialog,[id$="-modal"],main>section');if(!layer)return;
  queueMicrotask(()=>{if(!layer.matches('dialog:not([open]),.hidden'))enter(layer.querySelector('.vault89,.p67split,#go83,.wrap,.bag-body')||layer)})
 },true)
})();
