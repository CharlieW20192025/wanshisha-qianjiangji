/* V136. One native presentation callback, with the same clock as HTML media and WAAPI.
   Never own an input timeout, a network deadline or a combat promise here. */
window.Motion136=(()=>{
 'use strict';
 const doc=document,html=doc.documentElement;
 const levels=['full','balanced','minimal','fast'],label=['完整','均衡','极简','快速结算'];
 const weak=(navigator.hardwareConcurrency||8)<=4||(navigator.deviceMemory||8)<=3;
 let mode='balanced',pressure=weak?1:0,previous=0,late=0,good=0,serial=0,native=0,inFrame=false,frames=0;
 try{const s=localStorage.getItem('wss_motion136');if(levels.includes(s))mode=s}catch{}
 let pending=new Map(),batch=new Map();
 const release=new Set(),media=matchMedia('(prefers-reduced-motion: reduce)');
 const now=()=>performance.now();
 const still=()=>media.matches||html.classList.contains('wss-still');
 const fast=()=>mode==='fast',small=()=>fast()||mode==='minimal'||still();
 const tier=()=>small()?0:Math.max(0,Math.min(window.__WSS_PERF_ECO?1:3,(mode==='full'?3:2)-pressure));
 function mark(){
   if(html.dataset.motion136!==mode)html.dataset.motion136=mode;
   if(html.dataset.load136!==String(tier()))html.dataset.load136=String(tier());
 }
 // Count sustained pressure only. A decode, an idle pause or changing
 // panels should never downgrade a whole effect or discard a card in flight.
 let sampleMs=0,sampleCount=0;
 function observe(dt){
   if(dt<1||dt>180){sampleMs=sampleCount=late=good=0;return}
   sampleMs+=dt;sampleCount++;
   if(dt>=24)late++;
   if(sampleMs<410)return;
   const slow=late>=4&&late>sampleCount*.24;
   const smooth=sampleCount*18.8>sampleMs&&late<=1;
   good=smooth?good+1:0;
   if(slow&&pressure<2){pressure++;mark()}
   else if(good>=3&&pressure>(weak?1:0)){pressure--;good=0;mark()}
   sampleCount=sampleMs=late=0
 }
 function wake(){if(!native&&!doc.hidden&&!inFrame&&pending.size)native=requestAnimationFrame(step)}
 function step(t){
   native=0;if(doc.hidden)return;
   inFrame=true;frames++;
   if(previous)observe(t-previous);previous=t;
   const temp=batch;batch=pending;pending=temp;
   for(const [key,fn] of batch){
     batch.delete(key);
     try{fn(t)}catch(error){if(typeof reportError==='function')reportError(error);else console.error(error)}
   }
   inFrame=false;
   if(!pending.size)previous=0;
   wake()
 }
 function frame(fn){
   const key=++serial;pending.set(key,fn);wake();return key
 }
 function cancel(id){
   if(!id)return;
   pending.delete(id);batch.delete(id);
   if(native&&!pending.size){cancelAnimationFrame(native);native=previous=0}
 }
 function purge(reason){
   for(const fn of release)try{fn(reason)}catch(e){console.error(e)}
 }
 function visibility(){
   previous=late=good=sampleMs=sampleCount=0;
   if(doc.hidden){
     if(native)cancelAnimationFrame(native);native=0;
     purge('hide')
   }else wake()
 }
 function set(name){
   if(!levels.includes(name))return;
   mode=name;pressure=weak?1:0;good=late=sampleMs=sampleCount=0;mark();
   try{localStorage.setItem('wss_motion136',mode)}catch{}
   purge('prefs');ui();
   if(typeof WssMotion!=='undefined')WssMotion.prefs();
 }
 function ui(){
   const row=doc.getElementById('motion136');
   if(!row)return;
   if(!row.childElementCount){
     levels.forEach((k,i)=>{
       const b=doc.createElement('button');b.type='button';b.dataset.fx136=k;b.textContent=label[i];
       b.addEventListener('click',()=>set(k));row.append(b)
     })
   }
   for(const b of row.children)b.setAttribute('aria-pressed',String(b.dataset.fx136===mode))
 }
 function duration(key){
   const a=mode==='full'?1:0;
   return ({gain:[150,150],normal:[440,520],twin:[760,860],blue:[780,880],stars:[1340,1520],dawn:[1680,1920]})[key][a]
 }
 // Keep a bounded off-DOM stash. Clearing a canvas only on size change avoids
 // re-creating the graphics context for every hit or flight.
 function pool(create,reset,cap,discard=()=>{}){
   const free=[],pooled=new WeakSet();
   const drop=()=>{while(free.length){const item=free.pop();pooled.delete(item);discard(item)}};
   release.add(why=>{if(why==='hide'||why==='page')drop()});
   return {
     take(){const a=free.pop();if(a){pooled.delete(a);return a}return create()},
     give(a){if(!a||pooled.has(a))return;reset(a);if(doc.hidden||free.length>=cap){discard(a);return}pooled.add(a);free.push(a)},
     drop,get size(){return free.length}
   }
 }
 function surfaces(cap){
   return pool(()=>doc.createElement('canvas'),el=>{
     el.remove();el.style.cssText='';el.className='';
     el.removeAttribute('data-hit110');el.removeAttribute('data-motion-events');
     const g=el.getContext('2d');if(g&&!g.isContextLost?.()){g.resetTransform();g.globalAlpha=1;g.globalCompositeOperation='source-over';g.clearRect(0,0,el.width,el.height)}
   },cap,el=>{el.width=el.height=1})
 }
 function fit(c,w,h){if(c.width!==w)c.width=w;if(c.height!==h)c.height=h}
 function until(task,ms=500){
   if(window.requestIdleCallback)return requestIdleCallback(task,{timeout:ms});
   return setTimeout(task,Math.min(100,ms))
 }
 const textures=new Map();
 function texture(src,ready){
   let item=textures.get(src);
   if(item){
     textures.delete(src);textures.set(src,item);
     if(ready){if(item.loaded)ready(item.im);else item.listeners.add(ready)}
     return item.im
   }
   const im=new Image();im.decoding='async';item={im,listeners:new Set(),loaded:false};
   if(ready)item.listeners.add(ready);
   textures.set(src,item);
   if(textures.size>(weak?4:8))textures.delete(textures.keys().next().value);
   im.onload=async()=>{
     if(im.decode)try{await im.decode()}catch{}
     if(textures.get(src)!==item&&!item.listeners.size)return;
     item.loaded=true;for(const cb of item.listeners)cb(im);item.listeners.clear()
   };
   im.onerror=()=>{if(textures.get(src)===item)textures.delete(src);for(const cb of item.listeners)cb(null);item.listeners.clear()};
   im.src=src;return im
 }
 release.add(reason=>{if(reason==='hide'||reason==='page')textures.clear()});
 doc.addEventListener('visibilitychange',visibility);
 addEventListener('pagehide',()=>purge('page'));
 addEventListener('pageshow',visibility);
 addEventListener('wss-match',()=>purge('match'));
 addEventListener('w66prefs',mark);
 doc.addEventListener('DOMContentLoaded',()=>{mark();ui()});
 mark();
 return Object.freeze({frame,cancel,tier,fast,small,still,set,now,until,pool,surfaces,fit,texture,duration,
   onClear:fn=>release.add(fn),get mode(){return mode},
   stats:()=>({frames,mode,pressure,tier:tier(),pending:pending.size,textures:textures.size})})
})();
