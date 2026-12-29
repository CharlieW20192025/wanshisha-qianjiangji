/* 万境锦囊。全局只观察一次指针和焦点，悬停稳定后才读取目标与画作。 */
'use strict';
(function(W){
 if(typeof document==='undefined'||W.WssInkTips)return;
 const A=new URL('.',document.currentScript.src).href;
 const skin=`@font-face{font-family:WssInkBrush;src:url("${A}ma89.woff2") format("woff2");font-display:swap}
wss-whisper[data-ink-ui]{
 --gilt:#f6d59a;--tint:#94e5de;--paper:#fff2d9;--safeLeft:env(safe-area-inset-left,0px);--safeTop:env(safe-area-inset-top,0px);--safeRight:env(safe-area-inset-right,0px);--safeBottom:env(safe-area-inset-bottom,0px);
 all:initial;display:block!important;position:fixed!important;inset:auto;margin:0!important;box-sizing:border-box!important;
 width:min(372px,calc(100vw - 22px));max-height:calc(100dvh - 20px);padding:4px!important;pointer-events:none!important;
 z-index:2147483645;isolation:isolate;overflow:hidden;border-radius:12px 3px 12px 3px;
 border:1px solid #e3bd78;background:linear-gradient(138deg,#fdedbf,#8e632b 23%,#302b27 41%,#8e6945 73%,#efcf8e 93%,#fff2bf) border-box;
 box-shadow:0 12px 37px #000b,0 2px 9px #0008,inset 0 0 0 3px #0d1e29,inset 0 0 0 4px #b49055;
 color:var(--paper);font:500 14px/1.52 "Microsoft YaHei","PingFang SC",system-ui,sans-serif;letter-spacing:.01em;white-space:normal;word-break:normal;overflow-wrap:anywhere;text-align:left;
 text-shadow:0 1px 2px #0009;user-select:none;-webkit-user-select:none;-webkit-touch-callout:none;color-scheme:dark;
}
wss-whisper[data-ink-ui]::backdrop{pointer-events:none;background:none}
wss-whisper[data-ink-ui] *{all:unset;box-sizing:border-box;display:block;pointer-events:none!important;white-space:normal}
wss-whisper[data-ink-ui] ink-leaf{position:relative;overflow:hidden;background:radial-gradient(ellipse at 96% 92%,#21555a75,transparent 64%),linear-gradient(122deg,#122d3a,#071620 54%,#0a1a27);border-radius:8px 1px 8px 1px}
wss-whisper[data-ink-ui] ink-leaf:before{content:"";position:absolute;inset:0;background-image:var(--scene);background-position:50% 65%;background-size:cover;opacity:.09;filter:saturate(.6)}
wss-whisper[data-ink-ui] ink-hero{
 position:relative;isolation:isolate;display:flex;align-items:center;gap:11px;min-height:83px;padding:11px 16px 13px 15px;
 background-image:linear-gradient(90deg,#05131ede,#081c2bc2 39%,#132e3b30 88%),linear-gradient(0deg,#061824e6,transparent 60%),var(--scene);
 background-size:cover;background-position:50% 44%}
wss-whisper[data-ink-ui] ink-face{display:grid;place-items:center;flex:none;width:60px;height:60px;background:radial-gradient(ellipse,#83b6b35c,#06212aee);border:1px solid #f1ce8d;box-shadow:inset 0 0 0 2px #102432,0 0 0 2px #0b1c2588,0 4px 10px #0006;border-radius:8px 2px;overflow:hidden}
wss-whisper[data-ink-ui] ink-mini{width:100%;height:100%;background-repeat:no-repeat;background-size:cover;background-position:center}
wss-whisper[data-ink-ui] ink-words{flex:1;min-width:0;display:flex;align-items:flex-start;justify-content:center;flex-direction:column;gap:3px}
wss-whisper[data-ink-ui] ink-kicker{font-size:12px;line-height:1.32;font-weight:650;letter-spacing:.09em;color:#ffe1a2;text-shadow:0 1px 3px #000,0 0 6px #000}
wss-whisper[data-ink-ui] ink-heading{font:normal 26px/1.16 WssInkBrush,"STKaiti","KaiTi",serif;letter-spacing:.03em;color:#fff5d5;text-shadow:0 2px 2px #0a0a13,0 0 9px #000,0 0 4px #42210d}
wss-whisper[data-ink-ui] ink-heading[data-long]{font-size:20px}
wss-whisper[data-ink-ui] ink-stamp{flex:none;writing-mode:vertical-rl;text-orientation:upright;font:normal 15px/1 WssInkBrush,"KaiTi",serif;letter-spacing:2px;padding:6px 4px 4px;border:1px solid #f9c19c;outline:2px solid #8c2919;border-radius:3px;color:#fff2c9;background:linear-gradient(150deg,#bd492f,#81221c);box-shadow:1px 4px 9px #0007;transform:rotate(4deg);text-shadow:none}
wss-whisper[data-ink-ui] ink-divider{position:absolute;bottom:0;left:10px;right:10px;height:1px;background:linear-gradient(90deg,transparent,#ddb268 8%,#fff0b8 41%,#ddb268 49%,transparent 49%,transparent 51%,#ddb268 51%,#fff0b8 59%,#ddb268 92%,transparent)}
wss-whisper[data-ink-ui] ink-divider:after,wss-whisper[data-ink-ui] ink-divider:before{content:"";position:absolute;width:6px;height:6px;top:-3px;left:calc(50% - 3px);transform:rotate(45deg);background-color:#ffdb92;box-shadow:-6px 6px 0 -2px #ffdb92,6px -6px 0 -2px #ffdb92}
wss-whisper[data-ink-ui] ink-divider:before{width:10px;height:10px;top:-5px;left:calc(50% - 5px);background:#85552b}
wss-whisper[data-ink-ui] ink-body{position:relative;padding:13px 16px 14px}
wss-whisper[data-ink-ui] ink-line{margin-top:6px;line-height:1.48;color:#e2e7e4}
wss-whisper[data-ink-ui] ink-line:first-child{margin-top:0;color:#fff0ca;font-size:15px;font-weight:680}
wss-whisper[data-ink-ui] ink-line[data-tone=bad]{color:#ffb296}
wss-whisper[data-ink-ui] ink-line[data-tone=good]{color:#9ee5d9}
wss-whisper[data-ink-ui] ink-line[data-tone=muted]{color:#bccdd0;font-size:13px}
wss-whisper[data-ink-ui] ink-num{display:inline;color:#ffd788;font-variant-numeric:tabular-nums;font-weight:750}
wss-whisper[data-ink-ui] ink-tail{position:relative;padding:8px 16px 10px 29px;background:linear-gradient(90deg,#25515b88,#10313a59);border-top:1px solid #aa925051;font:550 12px/1.45 "Microsoft YaHei","PingFang SC",sans-serif;color:#f3d6a4}
wss-whisper[data-ink-ui] ink-tail:before{content:"";position:absolute;top:13px;left:15px;width:6px;height:6px;transform:rotate(45deg);background:#efc47b;box-shadow:0 0 0 2px #183441,0 0 0 3px #efd49388}
wss-whisper[data-ink-ui] ink-filigree{position:absolute;inset:3px;z-index:3;opacity:.92;background:
 linear-gradient(#fcdfa4,#d6a35e) left top/20px 1px,linear-gradient(#fcdfa4,#d6a35e) left top/1px 20px,
 linear-gradient(#b4814e,#efc377) right bottom/20px 1px,linear-gradient(#b4814e,#efc377) right bottom/1px 20px;
 background-repeat:no-repeat}
wss-whisper[data-ink-ui] ink-filigree:before,wss-whisper[data-ink-ui] ink-filigree:after{content:"";height:7px;width:7px;position:absolute;top:3px;left:3px;border-left:1px solid #f8d693;border-top:1px solid #f8d693}
wss-whisper[data-ink-ui] ink-filigree:after{top:auto;left:auto;bottom:3px;right:3px;transform:rotate(180deg)}
@media(max-width:410px),(max-height:520px){
 wss-whisper[data-ink-ui]{width:min(338px,calc(100vw - 18px));font-size:13px}
 wss-whisper[data-ink-ui] ink-hero{min-height:63px;gap:9px;padding:8px 14px 9px}
 wss-whisper[data-ink-ui] ink-face{height:46px;width:46px}
 wss-whisper[data-ink-ui] ink-kicker{font-size:11px}
 wss-whisper[data-ink-ui] ink-heading{font-size:23px}
 wss-whisper[data-ink-ui] ink-heading[data-long]{font-size:18px}
 wss-whisper[data-ink-ui] ink-body{padding:10px 13px}
 wss-whisper[data-ink-ui] ink-line{margin-top:4px;line-height:1.42}
 wss-whisper[data-ink-ui] ink-line:first-child{font-size:14px}
 wss-whisper[data-ink-ui] ink-tail{padding:6px 11px 7px 26px}
 wss-whisper[data-ink-ui] ink-tail:before{top:11px;left:13px}
}
wss-whisper[data-ink-ui][data-tight] ink-hero{min-height:48px;padding:6px 14px 7px}
wss-whisper[data-ink-ui][data-tight] ink-face{height:39px;width:39px}
wss-whisper[data-ink-ui][data-tight] ink-heading{font-size:19px}
wss-whisper[data-ink-ui][data-tight] ink-body{padding:8px 13px}
wss-whisper[data-ink-ui][data-tight] ink-line{margin-top:2px;line-height:1.38;font-size:13px}
wss-whisper[data-ink-ui][data-tight] ink-line:first-child{margin:0;font-size:14px}
wss-whisper[data-ink-ui][data-tight] ink-tail{font-size:11.5px;padding:4px 12px 5px 26px}
wss-whisper[data-ink-ui][data-tight] ink-tail:before{top:9px}`;
 const roots=new WeakMap(),canvas=new WeakMap(),sheets=new WeakSet(),manual=new WeakMap();
 const listening=new WeakSet();
 function listen(root){
  // 同一影子树内的指针与焦点切换不会穿过宿主边界。
  if(!root?.host||listening.has(root))return;
  listening.add(root);
  for(const [type,handler] of [['pointerover',hover],['pointerout',leave],['focusin',focus],['focusout',unfocus]]){
   root.addEventListener(type,e=>{if(!e.composedPath().includes(W))handler(e)},true)
  }
  root.addEventListener('scroll',()=>{if(candidate||live)hide()},{capture:true,passive:true})
 }
 const register=(root,get)=>{roots.set(root,get);listen(root)};
 const mark=(el,probe)=>canvas.set(el,probe);
 const attach=(el,get)=>manual.set(el,get);
 let fallback=null,live=null,candidate=null,timer=0,inspectTimer=0,over=null,mute=null,quiet=null,swallow=null,lastTouch=-Infinity,pin=null;
 const hot='[data-ink-note],[data-ink-title],button,[role="button"],[role="tab"],[role="option"],[role="switch"],[role="menuitem"],[role="checkbox"],[role="radio"],summary,a[href],input[type="button"],input[type="submit"],label[for],[title],[onclick],[tabindex="0"],[data-act],[data-cmd],[data-a],[data-lm],[data-game],[data-sm],[data-bcmd],[data-s129],[data-lg],[data-lf],[data-op],[data-do],[data-purchase],[data-pad],[data-cell],[data-give],[data-lftouch],[data-saga-quick],[data-scene],[data-pick],[data-doc],[data-t][data-ferry],[data-unit],.sm113-city,.sb-card,.card,.tag,.energy,.metrics>b,.player-stat,.enemyRow,.unitRow,.tech88,.secret99,.entry,.p78-card,.poker-card,.skill-tag,.heroRecord,.p78-seat,.arcCell,.trial-item,.suit,.technique';
 const described='[aria-label]:not(dialog,section,article,main,nav,form,svg,[aria-hidden=true])';
 const ignore='[data-ink-off],[data-wss-tip-kind],.wss-card,.card-item,button[data-skill-eff],.skill-item,.hero-skill-row,[data-card-id],.tactic-cmd-btn,#wss-art-tooltip,wss-whisper,[contenteditable="true"],input:not([type=button],[type=submit],[type=checkbox],[type=radio]),textarea,select,option,audio,video,iframe';
 const action='[data-pad],[data-lftouch],.lampAct,.stickZone,.joyPad,.squad,[data-live-tip],.joystick,.ult,.dash,.tech88,.secret99';
 const norm=t=>String(t??'').replace(/[\t\n\r　 ]+/g,' ').trim();
 function add(p,name,t){
  const x=document.createElement('ink-'+name);if(t!=null)x.textContent=t;p.append(x);return x
 }
 function textLine(parent,t){
  const a=add(parent,'line');
  if(typeof t==='object'){if(t.tone)a.dataset.tone=t.tone;t=t.text}
  for(const s of norm(t).split(/([+−-]?\d+(?:[.,]\d+)*(?:%|血|甲|气)?)/g))if(s){
   if(/^[+−-]?\d/.test(s))add(a,'num',s);else a.append(document.createTextNode(s))
  }
 }
 const clip=(t,n)=>t.length<=n?t:t.slice(0,n-1)+'…';
 function picture(el,data){
  const src=data.portrait===false?null:data.portrait||el.querySelector('.art,.portrait,.card-art,.unit-art,.ico[style*="url("]');
  if(!src?.isConnected)return null;
  const style=getComputedStyle(src),image=style.backgroundImage;
  if(!image.startsWith('url(')||image.includes('gradient(')||image.length>850||image.includes('data:'))return null;
  return {backgroundImage:image,backgroundSize:style.backgroundSize==='auto'?'cover':style.backgroundSize,backgroundPosition:style.backgroundPosition}
 }
 function draw(el,data,root){
  if(!sheets.has(root)){
   const style=document.createElement('style');style.textContent=skin;
   (root===document?document.head:root).append(style);sheets.add(root)
  }
  const panel=document.createElement('wss-whisper');
  panel.setAttribute('role','tooltip');panel.setAttribute('data-no-art','');panel.setAttribute('data-ink-ui','');
  panel.id=data.id||'wss-ink-tooltip';panel.style.visibility='hidden';
  const scene=/^(?:sea\d{1,2}|voyage|duet|garrison|mirrorsea|horizon)$/.test(data.art)?data.art:'voyage';
  const backdrop=/^ink\/[a-z0-9_/-]+\.webp$/i.test(data.image)?new URL('../'+data.image,A).href:A+'art/'+scene+'.webp';
  panel.style.setProperty('--scene','url("'+backdrop+'")');
  const box=add(panel,'leaf'),hero=add(box,'hero'),art=picture(el,data);
  if(art)Object.assign(add(add(hero,'face'),'mini').style,art);
  const words=add(hero,'words');
  add(words,'kicker',clip(norm(data.meta||'万界狂想曲'),26));
  const heading=norm(data.title),title=add(words,'heading',clip(heading,23));
  if(heading.length>8)title.dataset.long='';
  add(hero,'stamp',clip(norm(data.seal||'锦囊'),3));
  add(hero,'divider');
  const body=add(box,'body');
  const rows=[data.lead,...(Array.isArray(data.body)?data.body:[data.body])].filter(t=>t&&norm(t.text??t));
  const seen=new Set();
  for(const t of rows){
   const q=norm(t.text??t);if(seen.has(q)||q===heading)continue;
   seen.add(q);textLine(body,t)
  }
  if(!seen.size)textLine(body,'查看此项的玩法和使用条件。');
  const tail=data.foot?add(box,'tail',norm(data.foot)):null;
  add(box,'filigree');
  if(typeof panel.showPopover==='function')panel.setAttribute('popover','manual');
  (root===document?(el.closest('dialog[open]')||document.body):root).append(panel);
  if(panel.showPopover)try{panel.showPopover()}catch{panel.removeAttribute('popover')}
  return {panel,body,tail}
 }
 function position(item){
  const {el,panel,body,tail,point}=item;
  const v=W.visualViewport,style=getComputedStyle(panel),safe=k=>parseFloat(style.getPropertyValue('--safe'+k))||0;
  const l=(v?.offsetLeft||0)+9+safe('Left'),t=(v?.offsetTop||0)+8+safe('Top');
  const r=(v?.offsetLeft||0)+(v?.width||innerWidth)-9-safe('Right'),b=(v?.offsetTop||0)+(v?.height||innerHeight)-8-safe('Bottom');
  panel.style.maxHeight=Math.max(84,b-t)+'px';
  panel.style.maxWidth=Math.max(100,r-l)+'px';
  const overflow=()=>panel.scrollHeight>panel.clientHeight+1;
  if(overflow())panel.dataset.tight='';
  if(overflow()&&tail)tail.remove();
  while(overflow()&&body.children.length>1)body.lastChild.remove();
  if(overflow()){
   const line=body.firstChild;
   const height=line.offsetHeight-(panel.scrollHeight-panel.clientHeight);
   line.style.display='-webkit-box';line.style.webkitBoxOrient='vertical';
   line.style.webkitLineClamp=Math.max(1,Math.floor(height/parseFloat(getComputedStyle(line).lineHeight)));
   line.style.overflow='hidden'
  }
  const q=point||el.getBoundingClientRect(),w=panel.offsetWidth,h=panel.offsetHeight;
  const hand=el.matches('.fight .hand [data-a^="hand:"]')&&q.top-h-12>=t;
  const side=!hand&&(q.right+w+15<=r||q.left-w-15>=l);
  let x=side?(q.left-w-15>=l?q.left-w-15:q.right+15):(q.left+q.right-w)/2;
  let y=side?(q.top+q.bottom-h)/2:q.top-t>b-q.bottom?q.top-h-13:q.bottom+13;
  if(!side&&q.top-h-13<t&&q.bottom+h+13>b&&item.xy){
   const [px,py]=item.xy;
   if(px+w+20<r||px-w-20>l)x=px+w+20<r?px+20:px-w-20;
   else y=py<(b+t)/2?py+21:py-21-h
  }
  panel.style.left=Math.round(Math.max(l,Math.min(x,r-w)))+'px';
  panel.style.top=Math.round(Math.max(t,Math.min(y,b-h)))+'px';
  panel.style.visibility='visible';
  if(!W.matchMedia('(prefers-reduced-motion: reduce)').matches&&panel.animate)panel.animate([{opacity:.48,transform:'translateY(3px)'},{opacity:1,transform:'none'}],{duration:105,easing:'ease-out'})
 }
 function restore(){
  if(mute)for(const [el,title] of mute)if(el.isConnected&&!el.hasAttribute('title'))el.setAttribute('title',title);
  mute=null
 }
 function hide(root){
  if(root&&root!==candidate?.root&&root!==live?.root)return;
  clearTimeout(timer);clearTimeout(inspectTimer);timer=0;candidate=null;over=null;restore();
  if(!live)return;
  const {el,panel,aria}=live;live=null;
  if((el.getAttribute('aria-describedby')||'').split(' ').includes(panel.id)){
   if(aria)el.setAttribute('aria-describedby',aria);else el.removeAttribute('aria-describedby')
  }
  panel.remove()
 }
 function valid(){
  if(!live)return;
  const {el,panel}=live;
  if(!el.isConnected||!panel.isConnected||!el.getClientRects().length||el.closest('dialog:not([open])'))return hide();
  inspectTimer=setTimeout(valid,300)
 }
 function find(e){
  const path=e.composedPath();
  const tree=path[0]?.getRootNode?.();listen(tree);
  if(tree?.host&&!path.includes(tree.host)){
   for(let a=tree.host;a&&a!==document.body;a=a.parentNode||a.host)path.push(a)
  }
  let el,caption,root,owner,course,probe,active=false,specific=null;const titles=[];
  for(const a of path){
   if(a===document.body)break;
   if(!a?.matches)continue;
   if(a.matches(ignore))return;
   if(a.hasAttribute('title')&&a.title&&typeof a.title==='string')titles.push([a,a.title]);
   if(!el){
    if(canvas.has(a)){
     probe=canvas.get(a)(e);
     if(!probe)return;
     el=a
    }else if(!a.matches('[aria-hidden=true]')){
     if(a.matches(hot))el=a;
     else if(!caption&&a.matches(described))caption=a
    }
   }
   if(!specific&&manual.has(a))specific=manual.get(a);
   if(!owner&&roots.has(a))owner=a;
   if(a.matches(action))active=true
  }
  el=el||caption;
  if(!el||el.matches('[role=dialog],[aria-hidden=true],[data-ink-ignore]'))return;
  root=el.getRootNode();
  course=roots.get(root)||roots.get(owner);
  if(!course&&!probe&&!specific&&!fallback)return;
  const x=e.clientX,y=e.clientY;
  return {el,root,path,titles,course,specific,probe,active,key:probe?.key,xy:Number.isFinite(x)?[x,y]:null,point:probe?{left:x-5,right:x+5,top:y-5,bottom:y+5}:null}
 }
 function show(o,kind){
  if(!o||candidate!==o||!o.el.isConnected||!o.el.getClientRects().length)return hide();
  const {el,root,titles,path,course,specific,probe}=o;
  const info={el,root,path,kind,note:norm(el.dataset.inkNote||titles[0]?.[1]),aria:norm(el.getAttribute('aria-label')),norm};
  let data=probe?.read?.()||specific?.(info)||course?.(info);
  if(data===false)return hide();
  if(!data&&fallback)data=fallback(info);
  if(!data?.title)return hide();
  if(kind==='mouse'&&data.wait>0){
   timer=setTimeout(()=>show(o,kind),Math.min(650,Math.ceil(data.wait)+12));return
  }
  if(kind==='touch'){
   pin={el,id:o.id,active:o.active,root};
   if(!o.active){
    if(typeof CardDrag!=='undefined')CardDrag.cancel(el);
    if(typeof QuickCard!=='undefined'&&typeof QuickCard.clear==='function')QuickCard.clear();
    data.onHold?.()
   }
  }
  const aria=el.getAttribute('aria-describedby');
  live={...o,...draw(el,data,root),aria,kind};
  el.setAttribute('aria-describedby',[aria,live.panel.id].filter(Boolean).join(' '));
  position(live);inspectTimer=setTimeout(valid,300)
 }
 function arm(o,kind){
  hide();if(!o)return;
  candidate=o;over=o.el;
  mute=o.titles;for(const [el] of mute)el.removeAttribute('title');
  if(kind==='touch')timer=setTimeout(()=>show(o,kind),340);
  else if(kind==='focus'||o.el.matches('.enemy[data-a^="do:target:"]'))show(o,kind);
  else timer=setTimeout(()=>show(o,kind),155)
 }
 const isTouch=e=>e.pointerType==='touch'||e.pointerType==='pen';
 const eat=e=>{if(e.cancelable)e.preventDefault();e.stopImmediatePropagation()};
 const held=e=>!!(pin&&(e.pointerId===pin.id||e.changedTouches)||swallow!==null&&(swallow===e.pointerId||e.changedTouches)||quiet&&(quiet.id===e.pointerId||e.changedTouches)&&performance.now()<quiet.until);
 function hover(e){
  if(e.pointerType!=='mouse'||e.buttons||pin||performance.now()-lastTouch<650||live?.kind==='touch')return;
  const o=find(e);
  if(over&&o?.el===over&&o?.key===candidate?.key)return;
  arm(o,'mouse')
 }
 // Under a stationary mouse a newly revealed screen also fires pointerover.
 // Arm its hint on actual movement, keeping touch holds and keyboard focus independent.
 let needsMove=false;
 W.addEventListener('pointerover',e=>{
  if(e.pointerType!=='mouse')return;
  needsMove=true;
  if(e.composedPath().some(n=>n.matches?.('.enemy[data-a^="do:target:"]')))hover(e)
 },true);
 function leave(e){
  if(e.pointerType==='mouse'&&over&&(!e.relatedTarget?.nodeType||!over.contains(e.relatedTarget))&&live?.kind!=='touch')hide()
 }
 W.addEventListener('pointerout',leave,true);
 W.addEventListener('pointerdown',e=>{
  quiet=null;
  if(!e.isPrimary){hide();return}
  const touch=isTouch(e);
  if(touch)lastTouch=performance.now();
  const close=live?.kind==='touch'&&!live.active&&touch;
  hide();pin=null;swallow=null;
  if(close&&!e.composedPath().some(n=>n.matches?.(action+',input,select,textarea'))){
   swallow=e.pointerId;eat(e);return
  }
  if(!touch||e.button!==0)return;
  const o=find(e);if(!o)return;
  arm({...o,id:e.pointerId},'touch')
 },true);
 W.addEventListener('pointermove',e=>{
  if(e.pointerType==='mouse'&&!e.buttons){
   if(needsMove||canvas.has(e.target)||e.target.shadowRoot&&canvas.has(e.composedPath()[0])){
    needsMove=false;hover(e)
   }
   return
  }
  if(!isTouch(e)||!candidate?.xy||candidate.id!==e.pointerId)return;
  const [x,y]=candidate.xy;
  if(Math.hypot(e.clientX-x,e.clientY-y)>9)hide()
 },{capture:true,passive:true});
 function finish(e){
  const id=e.pointerId;
  if(swallow===id){swallow=null;quiet={id,until:performance.now()+800};eat(e);return}
  if(!isTouch(e))return;
  lastTouch=performance.now();
  if(pin?.id===id){
   if(!pin.active)quiet={id,until:performance.now()+850};
   if(pin.active||e.type==='pointercancel')hide();
   pin=null
  }else if(id===candidate?.id)hide()
 }
 W.addEventListener('pointerup',finish,true);W.addEventListener('pointercancel',finish,true);
 W.addEventListener('click',e=>{
  if(quiet&&performance.now()<quiet.until&&e.detail!==0){quiet=null;eat(e);return}
  hide()
 },true);
 W.addEventListener('contextmenu',e=>{
  if(pin||live?.kind==='touch'||candidate?.id!=null||quiet&&performance.now()<quiet.until)e.preventDefault()
 },true);
 function focus(e){
  if(!pin&&performance.now()-lastTouch>650&&e.composedPath()[0]?.matches?.(':focus-visible'))arm(find(e),'focus')
 }
 function unfocus(){if(live?.kind==='focus')hide()}
 W.addEventListener('focusin',focus,true);
 W.addEventListener('focusout',unfocus,true);
 W.addEventListener('keydown',e=>{
  if(e.key==='Escape'&&live){hide();eat(e)}
  else if(e.key!=='Tab')hide()
 },true);
 function reset(){pin=null;quiet=null;swallow=null;hide()}
 for(const name of ['pagehide','blur','resize','orientationchange'])W.addEventListener(name,reset);
 document.addEventListener('visibilitychange',reset);
 W.addEventListener('scroll',()=>{if(candidate||live)hide()},{capture:true,passive:true});
 W.visualViewport?.addEventListener('resize',reset);
 W.WssInkTips=Object.freeze({register,mark,attach,hide,held,guide(fn){fallback=fn}})
})(globalThis);
