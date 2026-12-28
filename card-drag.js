/* 牌面只负责提出一次动作，仍由各牌局检查和结算。
 * plan(source) -> {hint, skin?, zones, valid?, hover?, clear?}。
 * zones 按优先级排列，run 为空表示禁用。拖动过程中不修改已选牌或目标。 */
const CardDrag=(()=>{
  'use strict';
  const bindings=[],clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
  let grip=null,ending=null,blockClick=0;
  const bind=(selector,plan)=>bindings.push({selector,plan});
  const zone=(el,title,run,mark='',box=null)=>({el,title,run,mark,box});
  const visible=el=>el?.isConnected&&el.getClientRects().length>0&&getComputedStyle(el).visibility!=='hidden';
  const bounds=z=>z.box||z.el.getBoundingClientRect();
  const contains=(r,x,y)=>x>=r.left&&y>=r.top&&x<=r.right&&y<=r.bottom;
  const node=(name,parent,tag='div')=>{
    const el=document.createElement(tag);el.className=name;parent.append(el);return el
  };
  // 只复刻眼前显示的图文。副本没有按钮、ID、牌值属性、事件或私有游戏状态。
  const props=('display position top left bottom right width height max-width max-height min-width min-height '+
    'margin padding border border-radius box-shadow background color font-family font-size font-weight font-style text-shadow text-align white-space '+
    'line-height letter-spacing overflow overflow-wrap text-overflow z-index object-fit object-position '+
    'align-self align-items justify-content gap flex flex-flow grid-template-columns grid-template-rows '+
    'grid-column grid-row place-items transform transform-origin opacity filter clip-path mask-image mask-size '+
    'isolation align-content box-sizing vertical-align writing-mode -webkit-line-clamp -webkit-box-orient').split(' ');
  function copyFace(src,pseudo=''){
    const style=getComputedStyle(src,pseudo||null);
    if(style.display==='none'||style.visibility==='hidden'||pseudo&&(style.content==='none'||style.content==='normal'))return;
    const image=!pseudo&&src.tagName==='IMG',out=document.createElement(image?'img':'div');
    for(const key of props)out.style.setProperty(key,style.getPropertyValue(key));
    if(image){out.src=src.currentSrc||src.src;out.alt=''}
    else if(pseudo)out.textContent=style.content.replace(/^["']|["']$/g,'');
    else{
      const before=copyFace(src,'::before');if(before)out.append(before);
      for(const child of src.childNodes){
        if(child.nodeType===3)out.append(child.data);
        else if(child.nodeType===1){
          const c=copyFace(child);if(c)out.append(c)
        }
      }
      const after=copyFace(src,'::after');if(after)out.append(after);
    }
    return out
  }
  function find(e){
    const path=e.composedPath(),first=path[0];
    if(!first?.closest)return;
    for(const entry of bindings){
      const source=first.closest(entry.selector);
      if(source)return {source,plan:entry.plan}
    }
  }
  function makeFlight(d){
    const {source,plan}=d,rect=source.getBoundingClientRect(),face=copyFace(plan.face||source);
    if(!face||!rect.width||!rect.height)return false;
    const width=source.offsetWidth||rect.width,height=source.offsetHeight||rect.height;
    const layer=document.createElement('div');
    layer.id='card-flight';layer.setAttribute('aria-hidden','true');
    const brush=CardShow.dragBrush(plan.skin);
    layer.style.setProperty('--brush',brush?.style.f||'#efd6a1');
    layer.classList.toggle('calm',!brush);
    layer.dataset.back=String(brush?.skin.id??'off');
    const paper=node('flight-paper',layer);
    Object.assign(paper.style,{width:width+'px',height:height+'px',borderRadius:face.style.borderRadius||'9px'});
    Object.assign(face.style,{position:'relative',inset:'auto',margin:'0',transform:'none',filter:'none',
      opacity:'1',width:'100%',height:'100%',maxWidth:'none',maxHeight:'none',boxSizing:'border-box'});
    node('flight-grip',paper).append(face);
    const caption=node('flight-caption',layer),aim=node('flight-aim',layer);
    const scale=Math.min(2.4,Math.max(1.06,86/width),innerWidth*.38/width,innerHeight*.31/height,190/height);
    const zones=plan.zones.filter(z=>z?.el&&visible(z.el));
    for(const z of zones){
      z.frame=node('flight-frame'+(!z.run||z.quiet?' off':''),layer);
      if(z.mark)node('flight-mark',z.frame,'span').textContent=z.mark;
    }
    const ratio=brush?Math.min(devicePixelRatio,brush.lite?1:1.5,Math.sqrt(2500000/(innerWidth*innerHeight))):1;
    let ctx;
    if(brush){
      const canvas=node('',layer,'canvas');
      canvas.width=Math.round(innerWidth*ratio);canvas.height=Math.round(innerHeight*ratio);
      ctx=canvas.getContext('2d');ctx?.scale(ratio,ratio);
    }
    // 原生 dialog 有自己的顶层。用不可命中的手动浮层跨过裁剪、缩放和 Shadow DOM。
    const parent=layer.showPopover?document.body:d.dialog||document.body;
    if(layer.showPopover)layer.popover='manual';
    parent.append(layer);
    try{layer.showPopover?.()}catch{layer.removeAttribute('popover')}
    Object.assign(d,{layer,paper,caption,aim,brush,ctx,zones,scale,width,height,rect,born:performance.now(),
      x0:rect.left+rect.width/2,y0:rect.top+rect.height/2,rx:d.x,ry:d.y,tilt:0,nod:0});
    source.classList.add('flight-source');document.body.classList.add('wss-dragging');
    return true
  }
  function point(d,boxes){
    const root=d.source.getRootNode();
    const hit=root.elementFromPoint(d.x,d.y);
    if(d.dialog&&!d.dialog.open)return;
    const alternate=d.plan.hover?.(d,hit);
    for(const z of d.zones){
      if(!z.el.isConnected)continue;
      const r=boxes?.get(z)||bounds(z);
      if(!contains(r,d.x,d.y))continue;
      if(z.box||z.el.contains(hit)||z.el===hit||z.geometric)return z
    }
    return alternate
  }
  function focus(d){
    // Read geometry once before changing the overlay. Release still checks live positions.
    const boxes=d.boxes||(d.boxes=new Map());
    for(const z of d.zones)boxes.set(z,bounds(z));
    const choice=point(d,boxes),status=choice?(choice.run?'hot':'blocked'):'';
    if(d.choice!==choice){
      d.choice?.frame?.classList.remove('hot','blocked');
      if(status)choice.frame?.classList.add(status);
      d.choice=choice
    }
    const title=choice?.title||d.plan.hint;
    if(d.caption.textContent!==title){
      d.caption.textContent=title;d.caption.className='flight-caption '+status;
      d.aim.className='flight-aim '+status;d.captionHalf=d.caption.offsetWidth*.5+6;
    }
    for(const z of d.zones){
      const r=boxes.get(z);
      const css='left:'+r.left+'px;top:'+r.top+'px;width:'+r.width+'px;height:'+r.height+'px';
      if(css!==z.css){z.css=css;z.frame.style.cssText=css}
    }
  }
  function draw(d,now,landing=0){
    if(!d.ctx)return;
    // 将代表纹样置于牌缘外侧。中心跟随实际触点，缩放后仍能辨认。
    const x=d.cx+d.flank*d.width*d.scale*.62;
    d.brush.repaint(d.ctx,x,d.cy+d.height*d.scale*.24,now,clamp(d.height*d.scale/118,.65,1.19),landing)
  }
  function transform(d,x,y,k,a,n){
    d.paper.style.transform='translate3d('+(x-d.width/2)+'px,'+(y-d.height/2)+'px,0) perspective(600px) rotateZ('+a+'deg) rotateX('+n+'deg) scale('+k+')';
  }
  function follow(d,now){
    if(grip!==d)return;
    if(!live(d)){cancel();return}
    focus(d);
    const t=clamp((now-d.born)/185,0,1),rise=d.brush?1+.06*Math.sin(t*Math.PI):1;
    const w=d.width*d.scale/2,h=d.height*d.scale/2;
    const lift=h+(d.touch?25:14);
    // 到达屏幕上沿时向空旷一侧让位，保留触点和武将姓名。
    const space=clamp((h+lift+9-d.y)/(h+24),0,1);
    const side=d.sx<innerWidth/2?1:-1,offset=(w+27)*space;
    const x=clamp(d.x+side*offset,w+6,innerWidth-w-6),y=clamp(d.y-lift,h+6,innerHeight-h-6);
    if(!d.flank||x>innerWidth-w-55||x<w+55)d.flank=x<innerWidth/2?1:-1;
    const style=d.brush?.style;
    const drift=style?Math.sin((now-d.born)*3.7/style.duration)*style.spin:0;
    d.tilt=style?d.tilt*.65+clamp((d.x-d.rx)*(.29+style.wave*.49),-4,4)+drift*.6:0;
    d.nod=style?d.nod*.68+clamp((d.ry-d.y)*(.1+style.lift*.46),-4,4):0;
    d.rx=d.x;d.ry=d.y;d.cx=x;d.cy=y;
    transform(d,x,y,d.scale*rise,d.tilt,d.nod);
    const labelY=y-h>39?y-h-22:Math.min(innerHeight-23,Math.max(d.y+29,y+h+21));
    d.caption.style.transform='translate3d('+clamp(x,d.captionHalf,innerWidth-d.captionHalf)+'px,'+labelY+'px,0) translate(-50%,-50%)';
    d.aim.style.transform='translate3d('+(d.x-7)+'px,'+(d.y-7)+'px,0)';
    draw(d,now);
    d.frame=(globalThis.Motion136?.frame||requestAnimationFrame)(t=>follow(d,t))
  }
  function live(d){
    return d.source.isConnected&&(!d.dialog||d.dialog.open)&&!document.hidden&&
      (d.source.getClientRects().length||d.source.classList.contains('phone-away'))&&
      (!d.plan?.valid||d.plan.valid())
  }
  function remove(d){
    (globalThis.Motion136?.cancel||cancelAnimationFrame)(d.frame);d.layer?.remove();d.source.classList.remove('flight-source');
    if(ending===d)ending=null
  }
  function finish(release=false,instant=false){
    const d=grip;if(!d)return;
    grip=null;(globalThis.Motion136?.cancel||cancelAnimationFrame)(d.frame);
    if(!d.layer){if(d.scroll)blockClick=performance.now()+560;return}
    const z=release&&live(d)?point(d):null;
    const action=z?.run&&visible(z.el)?z.run:null;
    blockClick=performance.now()+560;
    if(d.capture.hasPointerCapture(d.id))d.capture.releasePointerCapture(d.id);
    document.body.classList.remove('wss-dragging');
    d.plan.clear?.();
    d.layer.classList.add('settling');
    let ok=false;
    try{if(action)ok=action(d)!==false}
    finally{
      if(instant||!d.brush||!d.layer.isConnected||!Number.isFinite(d.cx))remove(d);
      else{
        const start=performance.now(),duration=ok?215:198;
        ending=d;
        const step=now=>{
          const t=clamp((now-start)/duration,0,1),k=1-(1-t)**3;
          if(t>=1||!d.layer.isConnected||document.hidden||d.dialog&&!d.dialog.open)return remove(d);
          const x=d.cx+((ok?d.x:d.x0)-d.cx)*k,y=d.cy+((ok?d.y:d.y0)-d.cy)*k;
          transform(d,x,y,d.scale+((ok?.61:1)-d.scale)*k,d.tilt*(1-k),0);
          d.paper.style.opacity=ok?1-k:1-t**4;
          if(ok)draw(d,now,t);else if(d.ctx){d.ctx.clearRect(0,0,innerWidth,innerHeight);d.ctx=null}
          d.frame=(globalThis.Motion136?.frame||requestAnimationFrame)(step)
        };
        d.frame=(globalThis.Motion136?.frame||requestAnimationFrame)(step);
      }
    }
  }
  function cancel(scope){
    if(!scope||grip&&scope.contains(grip.source))finish(false,true);
    if(!scope&&ending)remove(ending)
  }
  function begin(e){
    if(!e.isPrimary){cancel();return}
    if(e.button!==0)return;
    blockClick=0;cancel();
    const match=find(e);if(!match)return;
    const {source,plan}=match;
    grip={id:e.pointerId,source,factory:plan,dialog:e.composedPath().find(el=>el.tagName==='DIALOG'),
      x:e.clientX,y:e.clientY,sx:e.clientX,sy:e.clientY,touch:e.pointerType!=='mouse',pressed:e.timeStamp}
  }
  // 手牌区保留横滑翻牌。长按起拖或斜向出牌优先，不把横屏左缘的斜拖送给浏览器后退。
  function scrollGesture(d,e){
    if(d.source.matches('.sea-drag-card[data-a^="hand:"]')&&e.timeStamp-d.pressed>100)return false;
    if(!d.touch||d.source.closest('.sea-drag-card[data-a^="hand:"],#player-hand,.p78-preview,#cinema110,.sb-card,#deck821,.pairs110'))return false;
    const dx=d.sx-d.x,dy=d.sy-d.y;
    if(!d.scroll&&e.timeStamp-d.pressed<185){
      const horizontal=Math.abs(dx)>Math.abs(dy)*4;
      if(!horizontal&&(Math.abs(dy)<Math.abs(dx)*3||d.source.closest('.hand,.p78-hand,.sb-card,.demo110')))return false;
      const prop=horizontal?'scrollLeft':'scrollTop',delta=horizontal?dx:dy;
      for(let el=d.source.parentElement;el;el=el.parentElement){
        const max=horizontal?el.scrollWidth-el.clientWidth:el.scrollHeight-el.clientHeight;
        if(max<3||delta<0&&el[prop]<1||delta>0&&el[prop]>=max-1)continue;
        if(!/auto|scroll/.test(getComputedStyle(el)[horizontal?'overflowX':'overflowY']))continue;
        d.scroll={el,prop,start:el[prop],horizontal};break
      }
    }
    if(!d.scroll)return false;
    const {el,prop,start,horizontal}=d.scroll;
    if(horizontal&&Math.abs(dy)>32&&Math.abs(dy)>.26*Math.abs(dx)){d.scroll=null;return false}
    el[prop]=start+(horizontal?dx:dy);return true
  }
  function move(e){
    const d=grip;if(!d||d.id!==e.pointerId)return;
    d.x=e.clientX;d.y=e.clientY;
    // 同时按住右键时，松开左键产生 pointermove。立刻结算，避免右键松开时才执行落点。
    if(!d.touch&&!(e.buttons&1))return e.button===0?finish(true):cancel();
    if(d.layer)return;
    if(Math.hypot(d.x-d.sx,d.y-d.sy)<(d.touch?10:5))return;
    if(scrollGesture(d,e))return;
    if(!live(d))return cancel();
    d.plan=d.factory(d.source);
    if(!d.plan)return cancel();
    d.capture=d.plan.capture||d.source;
    try{d.capture.setPointerCapture(d.id)}catch{cancel();return}
    QuickCard.clear();document.getElementById('player-hand').dispatchEvent(new Event('handdragstart'));
    if(!makeFlight(d))return cancel();
    follow(d,d.born)
  }
  window.addEventListener('pointerdown',begin,true);
  window.addEventListener('pointermove',move,{capture:true,passive:true});
  window.addEventListener('pointerup',e=>{
    const d=grip;if(!d||d.id!==e.pointerId)return;
    d.x=e.clientX;d.y=e.clientY;finish(true)
  },true);
  for(const type of ['pointercancel','lostpointercapture'])window.addEventListener(type,e=>{
    if(grip?.id===e.pointerId&&(type==='pointercancel'||e.composedPath()[0]===grip.capture))cancel()
  },true);
  window.addEventListener('dragstart',e=>{if(grip||find(e))e.preventDefault()},true);
  window.addEventListener('click',e=>{
    if(blockClick>performance.now()&&e.isTrusted&&e.detail!==0){
      blockClick=0;e.preventDefault();e.stopImmediatePropagation()
    }
  },true);
  window.addEventListener('keydown',e=>{
    if(e.key==='Escape'&&grip?.layer){e.preventDefault();e.stopImmediatePropagation();finish()}
  },true);
  for(const type of ['resize','blur','pagehide','wss-match'])window.addEventListener(type,()=>cancel());
  document.addEventListener('visibilitychange',()=>cancel());
  document.addEventListener('contextmenu',e=>{if(grip?.layer||e.pointerType==='touch'&&find(e))e.preventDefault()},true);
  function trail(parent){
    const brush=CardShow.dragBrush();if(!brush)return;
    const canvas=node('',parent,'canvas'),ctx=canvas.getContext('2d');
    canvas.style.cssText='position:absolute;inset:0;pointer-events:none;width:100%;height:100%;z-index:4';
    canvas.width=parent.clientWidth;canvas.height=parent.clientHeight;
    let frame=0,x,y;
    function tick(time){
      if(!canvas.isConnected)return;
      ctx.clearRect(0,0,canvas.width,canvas.height);
      brush.paint(ctx,x,y,time,.73);
      frame=(globalThis.Motion136?.frame||requestAnimationFrame)(tick)
    }
    return {
      move(a,b){x=a;y=b;if(!frame)frame=(globalThis.Motion136?.frame||requestAnimationFrame)(tick)},
      stop(){(globalThis.Motion136?.cancel||cancelAnimationFrame)(frame);canvas.remove()}
    }
  }
  return {bind,zone,cancel,visible,trail};
})();


// 弹窗复用牌本身的选择事件，暗置牌始终只带牌背。观赏和试演绝不消耗牌。
(()=>{
  const {bind,zone,visible}=CardDrag;
  bind('#deck821 .tile821',source=>{
    const modal=source.closest('#summon821');
    if(modal.dataset.phase==='wash')return;
    const revealed=source.classList.contains('up821'),text=revealed?'查看奖品':'翻开';
    const face=source.querySelector(revealed?'.foil821':'.reverse821');
    const valid=()=>source.classList.contains('up821')===revealed;
    return {face,valid,hint:'拖至上方'+text,zones:[
      zone(modal.querySelector('#heading821'),'松手'+text,()=>source.click(),text),
      zone(modal.querySelector('#result821'),'松手'+text,()=>source.click(),text)
    ]}
  });
  bind('#festival-stage .pairs110 [data-act="turn"]',el=>{
    if(el.disabled)return {hint:'已翻开 · 松手归位',zones:[]};
    const panel=el.closest('#festival-stage');
    return {hint:'拖到上方翻牌',zones:[zone(panel.querySelector('.stat110'),'松手翻开',()=>el.click(),'翻牌')],
      valid:()=>!el.disabled&&visible(panel)}
  });
  bind('#rows81 article>div:first-child',source=>{
    const entry=source.closest('article');
    const zones=[...entry.querySelectorAll('button[data-step]')].map(el=>
      zone(el,Number(el.dataset.step)>0?'松手增加 1':'松手减少 1',el.disabled?null:()=>el.click()));
    return {zones,hint:'拖到本行加减按钮调整'}
  });
  bind('#response-cards button,#tcp-zones button',source=>{
    const pick=source.closest('#tcp-zones'),modal=source.closest('#response-modal,#target-card-picker-modal');
    const host=modal.firstElementChild,box=host.getBoundingClientRect(),r=source.getBoundingClientRect();
    const title=modal.querySelector(pick?'#tcp-title':'#response-title');
    const text=pick||!/打出|响应|抵消|求桃|救援/.test(title.textContent)?'选取':'打出';
    const zoneY=clampTop(Math.min(box.top+6,r.top-58));
    function clampTop(n){return Math.max(3,Math.min(innerHeight-55,n))}
    const width=Math.min(innerWidth-12,Math.max(box.width-24,132));
    const top=new DOMRect((innerWidth-width)/2,zoneY,width,50);
    const submit=()=>source.click(),game=G;
    const zones=[zone(host,'松手'+text,submit,'松手'+text,top)];
    // 屏幕上方留白和标题均可松手，放弃按钮与相邻牌永不提交。
    if(zoneY>4)zones.push({...zone(host,'松手'+text,submit,'',new DOMRect(0,0,innerWidth,zoneY)),quiet:true});
    if(box.width+48<innerWidth){
      for(const x of [0,box.right])zones.push({...zone(host,'松手'+text,submit,'',new DOMRect(x,box.top,box.left,box.height)),quiet:true})
    }
    if(zoneY+50>r.top)zones.push(zone(host,'松手'+text,submit,'松手'+text,
      new DOMRect(top.left,innerHeight-54,top.width,48)));
    return {zones,hint:'拖到提示区'+text,valid:()=>G===game&&visible(modal)&&!source.disabled}
  });
  bind('#shan113 [data-sm^="card:"]',el=>{
    const root=el.closest('.sm-pane'),zones=[];
    if(!el.disabled){
      const bar=root.querySelector('.sm-cap strong');
      zones.push(zone(bar,'松手打出 · '+el.querySelector('strong').textContent,()=>el.click(),'打出'));
    }
    return {zones,hint:el.disabled?el.querySelector('small').textContent:'拖到上方打出'}
  });
  bind('#sb113 .sb-card',el=>{
    const front=el.closest('#sb113').querySelector('.sb-front');
    const remove=el.getAttribute('aria-pressed')==='true',text=remove?'取消锦囊':'选用锦囊';
    return {zones:[zone(front,el.disabled?'锦囊已用':'松手'+text,el.disabled?null:()=>el.click())],hint:el.disabled?'锦囊已用':'拖向军阵'+text}
  });
  bind('#cinema110 .demoPile110,#cinema110 .sheet110,#cinema110 .tableCard110',el=>{
    const room=el.closest('#cinema110'),skin=PokerWardrobe.collection[+room.dataset.brush];
    const deck=el.classList.contains('demoPile110'),zones=[];
    const act=name=>()=>room.querySelector('.showBar110 [data-act="'+name+'"]').click();
    if(!CardShow.disabled(skin)){
      if(!deck)zones.push(zone(room.querySelector('.dust110'),'松手演示弃牌',act('drop')));
      zones.push(zone(room.querySelector('.mat110'),deck?'松手摸牌':'松手出牌',act(deck?'draw':'play')))
    }
    return {zones,skin,hint:CardShow.description(skin),valid:()=>+room.dataset.brush===skin.id}
  });
  bind('.codexBtn110',el=>({hint:'拖到提示区试演',zones:[
    zone(el.closest('#view-cards'),'松手试演',()=>el.click(),'试演',
      new DOMRect(innerWidth*.28,el.getBoundingClientRect().top<105?innerHeight-64:12,innerWidth*.44,52))
  ]}));
  bind('#table-played-cards .tp-card,#battle-deck-cover,#table-center-card .stub110',()=>({hint:'查看牌面 · 松手归位',zones:[]}));
})();
