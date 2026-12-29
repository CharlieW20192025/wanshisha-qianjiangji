/* 原有原画的轮廓、碎片和前后景分别合成。不会在帧回调里发起任何游戏动作。 */
globalThis.Origin136=(()=>{
 'use strict';
 const M=globalThis.Motion136,D=globalThis.document,by=id=>D.getElementById(id),pi=Math.PI,tau=2*pi,{sin,cos,min,max,abs,sqrt}=Math;
 const unit=x=>min(1,max(0,x)),ease=x=>1-(1-unit(x))**3,smooth=x=>(x=unit(x),x*x*(3-2*x));
 const seed=i=>{let n=Math.imul(i|0,0x21f0aaad);n=Math.imul(n^(n>>>16),0x735a2d97);return ((n^(n>>>15))>>>0)/4294967296};
 const ice='#9defff',gold='#ffe5a5',pink='#ffb2db',purple='#c3a2ff',white='#fffcf4';
 const titles={dream:'流萤织梦',moon:'月下花信',fall:'落花',sleep:'眠花',bury:'葬花',ember:'花烬',stars:'星海长明',dawn:'花开如初',bloom:'花开如初',blue:'浮光永生',twin:'双绽'};
 const colors={dream:gold,moon:pink,fall:pink,sleep:ice,bury:purple,ember:ice,stars:gold,dawn:gold,bloom:purple,blue:ice,twin:pink};
 const subs={dream:'流萤 · 梦羽',moon:'雷霆 · 花信',fall:'听雨眠花',sleep:'听雨眠花',bury:'听雨眠花',ember:'听雨眠花',stars:'终极技',dawn:'限定 · 新生',bloom:'限定 · 绝绽',blue:'蔚蓝失重',twin:'听雨眠花 · 月下花信'};
 const artURL='portraits/jinx_origin_card.webp',fullURL='portraits/jinx_origin_hd.jpg';
 function surface(w,h=w){
   if(!D)return new OffscreenCanvas(w,h);
   const c=D.createElement('canvas');c.width=w;c.height=h;return c
 }
 function grad(c,x,y,a,b,stops){
   const g=c.createLinearGradient(x,y,a,b);
   for(let i=0;i<stops.length;i++)g.addColorStop(i/(stops.length-1),stops[i]);return g
 }
 const paths=new Map();
 function shape(c,d,f,s,w=1){
   let p=paths.get(d);if(!p){p=new Path2D(d);paths.set(d,p)}
   if(f){c.fillStyle=f;c.fill(p)}
   if(s){c.lineWidth=w;c.strokeStyle=s;c.stroke(p)}
 }
 function line(c,x,y,a,b,s,w){c.beginPath();c.moveTo(x,y);c.lineTo(a,b);c.strokeStyle=s;c.lineWidth=w;c.stroke()}
 // The silhouette is traced in 964 × 1024 card coordinates, including the braid,
 // shoulder tattoo and bent arm. No generative replacement of the face.
 const outline='M222 -3 L211 24 Q202 48 235 65 L231 81 L248 90 L233 106 L227 132 Q202 134 197 171 L207 194 L200 195 L216 219 L214 245 L220 254 Q191 266 182 300 L179 322 L167 302 L176 258 Q120 361 196 356 L209 352 L185 388 Q172 423 187 419 L206 403 L216 430 L209 433 L225 492 L232 500 Q213 505 239 532 L258 541 L285 554 L310 594 Q273 643 308 674 Q320 687 356 681 Q382 681 416 718 Q478 784 509 762 L529 781 L558 795 L600 784 L647 772 L730 754 Q853 700 965 730 L965 490 Q845 518 799 529 L769 548 L751 599 L706 618 Q727 548 718 504 Q690 489 666 496 L604 512 L539 527 L453 539 L384 533 L376 514 L382 488 Q414 482 395 444 L397 427 L399 385 L388 354 L386 319 L374 302 L381 334 L368 333 L345 290 L344 273 L331 269 L343 259 L312 218 L324 198 L335 196 L356 156 L388 128 L375 95 L385 80 L369 57 L382 31 L363 -3 L339 18 L351 57 L342 72 L362 102 L346 110 L343 132 L315 173 L313 196 L304 224 L320 243 L304 295 L265 310 L243 272 L243 260 Q264 239 247 198 L235 183 L241 151 L261 128 L265 101 L274 92 L253 66 L237 60 L245 34 L251 -3Z M582 597 L639 579 L636 613 Q609 612 582 597Z';
 let portrait=null,atlas=null,requested=false;
 function trace(im){
   if(!(im?.naturalWidth||im?.width)||portrait||D?.hidden)return;
   const c=surface(964,1024),g=c.getContext('2d',{willReadFrequently:true});
   g.save();g.clip(new Path2D(outline),'evenodd');g.drawImage(im,0,0,964,1024);g.restore();
   g.globalCompositeOperation='destination-in';g.fillStyle=grad(g,445,475,895,375,['white','#fffd','#fff7','#fff0']);g.fillRect(0,0,964,1024);
   g.globalCompositeOperation="source-atop";g.fillStyle=grad(g,87,276,323,817,["#1d64bb17","#50d9ff06","#7772ee2b","#073887a1"]);g.fillRect(0,0,964,1024);
   portrait=c;rig=puppet(im)
 }
 function sprite(draw,size=128){
   const c=surface(size),g=c.getContext('2d');g.translate(size/2,size/2);g.scale(size/128,size/128);draw(g);return c
 }
 function prepare(){
   if(atlas)return;
   atlas={};
   for(const [name,tint] of [['cold',ice],['lilac','#9976ff'],['rose',pink],['sun',gold],['blue','#367fff']]){
     atlas[name]=sprite(g=>{const f=g.createRadialGradient(0,0,0,0,0,63);f.addColorStop(0,tint);f.addColorStop(.18,tint+'80');f.addColorStop(.52,tint+'23');f.addColorStop(1,tint+'00');g.fillStyle=f;g.fillRect(-64,-64,128,128)},96)
   }
   atlas.star=sprite(g=>shape(g,'M0 -63 C3 -6 4 -5 42 0 C4 5 3 6 0 63 C-3 6 -4 5 -42 0 C-4 -5 -3 -6 0 -63',white));
   atlas.feather=sprite(g=>{
     const c=grad(g,-39,-20,43,11,['#549efd66','#bdfcffff','#fff2e9','#cbacffbb']);
     shape(g,'M-48 45 Q-36 31 -34 4 L-27 9 L-31 -4 Q-26 -20 -6 -27 L-9 -18 L0 -30 Q26 -37 54 -54 Q36 -23 24 -11 L11 -8 L22 -7 Q12 6 -3 9 L-14 9 L-9 13 Q-25 17 -48 45Z',c,ice,1.2);
     shape(g,'M-57 56 Q-20 -2 1 -11 Q37 -33 51 -51',null,white,2);
     for(let i=0;i<10;i++){const x=-33+i*7,y=-.84*x-10;line(g,x,y,x-1,y-19+i,'#597bcb8c',.9);line(g,x,y,x+12,y-2,'#f9fcffc9',1)}
   },160);
   for(const [k,base,tip] of [['petal','#7637bd',pink],['night','#10082a','#732bae'],['ivory','#efa85f',white],['water','#2c42ac',ice]]){
     atlas[k]=sprite(g=>{
       shape(g,'M0 58 C-5 24 -59 -25 -13 -55 L0 -43 L10 -57 C52 -42 23 -3 0 58Z',grad(g,0,52,8,-50,[base+'83',base,tip]),tip,1.1);
       shape(g,'M0 53 Q5 -1 -2 -36 Q19 -22 0 53',tip+'8c');
       shape(g,'M-1 47 Q-3 12 -19 -14 M3 38 Q9 4 23 -19',null,tip+'ae',1)
     },96)
   }
   atlas.ice=sprite(g=>{
     shape(g,'M0 -61 L27 -19 L19 26 L0 61 L-23 12 L-25 -22Z',grad(g,0,-61,10,53,[white,ice,'#487df8bb','#363cba77']),white,1.1);
     shape(g,'M0 -61 L5 -8 L-25 -22 L-23 12 L0 61Z','#4260e4aa');
     shape(g,'M0 -61 L27 -19 L5 -8 L0 61 L19 26 L16 1Z','#caffffee');
     shape(g,'M0 -61 L5 -8 L-25 -22 M5 -8 L0 61 M5 -8 L27 -19 M-23 12 L5 -8 L19 26',null,'#f5ffffcf',1.35)
   },192);
   atlas.halo=sprite(g=>{
     for(let i=0;i<96;i++){
       const n=i%12===0?8:i%3===0?4:1.4;
       line(g,0,-61,0,-61+n,i%3?'#b4e9ff8c':gold,.4);
       if(i%12===0)shape(g,'M0 -62L1.7 -58L0 -55L-1.7 -58Z',white);
       g.rotate(tau/96)
     }
   },512);
   tideAtlas();flowerAtlas();
   // One deep layer and one surface layer. The near caustics and the
   // two star spirals keep their own apparent depth and motion.
   const field=surface(1152,768),sky=field.getContext('2d');
   sky.drawImage(atlas.deep,0,0,1152,768);
   sky.globalCompositeOperation='lighter';sky.globalAlpha=.9;
   sky.drawImage(atlas.ether,0,0,1152,768);
   sky.globalAlpha=.25;sky.drawImage(atlas.shaft,-240,0,1210,735);
   sky.globalAlpha=.24;sky.drawImage(atlas.surf,0,0,1152,200);
   atlas.deep=field;delete atlas.ether;delete atlas.shaft;
   for(const k of ['cold','rose','sun','lilac','blue']){
     const a=surface(112,112),g=a.getContext('2d');
     g.globalAlpha=.76;g.drawImage(atlas[k],0,0,112,112);
     g.globalAlpha=1;g.drawImage(atlas.star,38,33,36,46);atlas['glint'+k]=a
   }

 }
 const particles=new Float32Array(280*6);
 for(let i=0;i<particles.length;i++)particles[i]=seed(i*i+i+13);
 // Generate the sky, flowers, flecks and water once off the UI thread.
 // The worker runs this same script, without any game state or DOM listeners.
 const script136=D?.currentScript?.src;
 let generator=null,preparing=false,epoch=0;
 function clearAtlas136(){
   epoch++;clearTimeout(workerTimer);workerTimer=0;loadAfter=0;generator?.terminate();generator=null;preparing=false;
   if(atlas)for(const entry of Object.values(atlas)){
     if(Array.isArray(entry)){for(const tile of entry)tile.close?.()}
     else entry.close?.()
   }
   if(rig)for(const v of [portrait,rig.torso.v,rig.head.v,rig.upper.v,rig.fore.v,rig.back,rig.shimmer,...rig.tails.map(x=>x.v)])v?.close?.();
   atlas=null
 }
 // A missing image must not block the sea, stars or flowers. File views use
 // the same contour as the worker, without ever reading pixels from user art.
 let workerTimer=0,loadAfter=0;
 function refresh136(){
   const j=running;
   if(j?.demo&&!ticket&&j.lastFrame!=null&&stage.isConnected)paint(j.lastFrame,true)
 }
 function warm(){
   if(D.hidden)return;
   const id=epoch;
   if(!rig&&!requested&&performance.now()>=loadAfter){
     requested=true;
     const finish=im=>{
       if(id!==epoch||D.hidden)return;
       requested=false;
       if(!im){loadAfter=performance.now()+5000;return}
       try{trace(im)}catch(e){portrait=null;loadAfter=performance.now()+5000;console.warn('原画分层不可用',e)}
       refresh136()
     };
     M.texture(artURL,im=>{
       if(id!==epoch||D.hidden)return;
       if(im)finish(im);else M.texture(fullURL,finish)
     })
   }
   if(atlas||preparing)return;
   preparing=true;
   const done=()=>{
     clearTimeout(workerTimer);workerTimer=0;
     generator?.terminate();generator=null;preparing=false;
     refresh136()
   };
   const fallback=()=>{
     if(epoch!==id||!preparing)return;
     clearTimeout(workerTimer);workerTimer=0;
     generator?.terminate();generator=null;
     M.until(()=>{
       if(epoch!==id||D.hidden||!preparing)return;
       try{prepare()}catch(e){atlas=null;console.warn('场景纹理不可用',e)}
       done()
     },85)
   };
   if(script136&&globalThis.Worker&&globalThis.OffscreenCanvas&&location.protocol!=='file:'){
     try{
       const worker=generator=new Worker(script136,{name:'origin136-atlas'});
       worker.onmessage=event=>{
         if(id!==epoch||worker!==generator)return;
         const v=event.data?.atlas;
         if(!v?.deep?.width||!v?.frost0?.width||!v?.sparks?.length)return fallback();
         atlas=v;done()
       };
       worker.onerror=e=>{e.preventDefault();if(worker===generator)fallback()};
       worker.onmessageerror=()=>{if(worker===generator)fallback()};
       workerTimer=setTimeout(fallback,490);
       return
     }catch{}
   }
   fallback()
 }
 let c,W,H,T,S,L;
 function blit(k,x,y,w,h=w,r=0,a=1){
   if(a<=.002||!w||!h)return;
   if(!r){const opacity=c.globalAlpha;c.globalAlpha*=min(1,a);c.drawImage(atlas[k],x-w/2,y-h/2,w,h);c.globalAlpha=opacity;return}
   const co=cos(r),si=sin(r);c.save();c.globalAlpha*=min(1,a);c.transform(co,si,-si,co,x,y);
   c.drawImage(atlas[k],-w/2,-h/2,w,h);c.restore()
 }
 function glow(k,x,y,w,v,h=w){
   if(v<=0)return;c.save();c.globalCompositeOperation='lighter';c.globalAlpha*=min(1,v);
   c.drawImage(atlas[k],x-w/2,y-h/2,w,h);c.restore()
 }
 function star(x,y,r,a=1,k='cold',rot=0){
   if(r>9&&atlas['glint'+k]){blit('glint'+k,x,y,r*2.46,r*2.46,rot,a);return}
   blit('star',x,y,r*.78,r,rot,a)
 }
 function ellipse(x,y,r,h,rot,s,w,a=0,b=tau){
   c.beginPath();c.ellipse(x,y,max(.01,r),max(.01,h),rot,a,b);c.lineWidth=w;c.strokeStyle=s;c.stroke()
 }
 function orbit(x,y,r,theta,tint=ice,tilt=-.24){
   const height=r*.32,turn=theta+pi*.15;
   ellipse(x,y,r,height,tilt,tint+'62',1);
   ellipse(x,y,r,height,tilt,tint,1.7,turn-1.6,turn);
   for(let j=0;j<3;j++){
     const a=turn+j*tau/3,ax=r*cos(a),ay=height*sin(a);
     star(x+ax*cos(tilt)-ay*sin(tilt),y+ax*sin(tilt)+ay*cos(tilt),j===0?39:17,1,'sun',tilt)
   }
 }
 function lightning(x,y,X,Y,offset,col){
   const dx=X-x,dy=Y-y,d=sqrt(dx*dx+dy*dy)||1;
   c.beginPath();c.moveTo(x,y);
   for(let i=1;i<19;i++){
     const t=i/19,amp=sin(pi*t)*(sin(offset*7+i*13.2)*.48+cos(i*7.3+offset)*.52)*d*.13;
     const u=x+t*dx-amp*dy/d,v=y+t*dy+amp*dx/d;
     c.lineTo(u,v);
     if(i===6||i===11){c.lineTo(u+.06*dx-.11*dy,v+.06*dy+.11*dx);c.lineTo(u+.17*dx-.16*dy,v+.17*dy+.16*dx);c.moveTo(u,v)}
   }
   c.lineTo(X,Y);c.strokeStyle=col+'4c';c.lineWidth=9;c.stroke();c.lineWidth=3.1;c.strokeStyle=col;c.stroke();c.lineWidth=1.1;c.strokeStyle=white;c.stroke()
 }

 // Cut the original painting along the hairline, clavicle, arm and wrist.
 // Local-space joints share an anchor. Gameplay never reads the pose.
 let rig=null;
 function puppet(original){
   const cut=(x,y,w,h,d,src=portrait)=>{
     const v=surface(w,h),g=v.getContext('2d');
     g.translate(-x,-y);if(d)g.clip(new Path2D(d));g.drawImage(src,0,0,964,1024);
     return {v,x,y}
   };
   const torso=cut(270,482,696,328,'M300 575L368 501L392 534L443 544L514 564L566 589L634 600L654 644L742 615L787 493L966 490V820H270V604Z');
   const head=cut(133,240,281,404,'M130 246L201 254L222 259L239 253L263 267L282 285L302 267L346 264L418 268V530L377 517Q369 556 406 602Q421 683 290 568H130Z');
   const upper=cut(388,477,341,169,'M408 556L452 535L527 516L672 482L723 499L719 535L687 558L642 579L613 597L471 631Q371 652 408 556Z');
   const fore=cut(488,491,243,311,'M639 562Q664 529 678 497L722 495L730 571L715 613L666 718L628 783L565 800L513 785L506 767L518 756L530 753L548 746L575 739L589 731Q619 694 634 622Z');
   const tails=[cut(180,0,100,271,'M180 0H280V230L244 258L199 269Z'),cut(297,0,103,284,'M296 0H400V276L347 274L315 267L296 275Z')];
   const back=surface(846,618),bg=back.getContext('2d');
   bg.drawImage(original,0,0,846,899);
   // The luminous surface may drift behind the face, but never carry
   // the original eyes, tattoos or hair along with it.
   bg.save();bg.scale(846/964,846/964);bg.globalCompositeOperation='destination-out';
   const mask=new Path2D(outline);
   bg.fill(mask,'evenodd');bg.lineJoin='round';bg.strokeStyle='#000';bg.lineWidth=21;bg.shadowColor='#000';bg.shadowBlur=22;bg.stroke(mask);
   bg.restore();
   bg.globalCompositeOperation='destination-in';bg.fillStyle=grad(bg,0,40,0,605,['white','#fffe','#fffa','#fff0']);bg.fillRect(0,0,846,618);
   bg.fillStyle=grad(bg,0,0,846,0,['#fff0','#fff8','white','#fffd','#fff0']);bg.fillRect(0,0,846,618);
   const stage=D?surface(1100,898):null,g=stage?.getContext('2d');
   const shimmer=surface(740,610),a=shimmer.getContext('2d');
   for(let i=0;i<18;i++){
     const b=seed(i*11+29)*590;
     a.beginPath();a.moveTo(0,b+85);a.bezierCurveTo(245,b-120,284,b+166,750,b-136);
     a.bezierCurveTo(286,b+152,246,b-135,0,b+85);
     a.fillStyle=i%3?'#9cf9ff59':'#fff7da82';a.fill()
   }
   // Use the vector silhouette even when the original image is drawn from file:.
   const dust=[],geometry=portrait.getContext('2d');
   for(let i=0;i<2400;i++){
     const x=seed(i*7)*915|0,y=seed(i*7+1)*797|0;
     if(geometry.isPointInPath(mask,x,y,'evenodd'))dust.push([x,y,seed(i*7+2),seed(i*7+3),seed(i*7+4),y>420&&seed(7*i+5)>.38])
   }
   return {torso,head,upper,fore,tails,stage,g,shimmer,dust,back}
 }
 function limb(g,layer,x,y,q,dx=0,dy=0){
   g.save();g.translate(x+dx,y+dy);g.rotate(q);g.drawImage(layer.v,layer.x-x,layer.y-y);g.restore()
 }
 // The portrait preference is independent of skill duration, wardrobe and battle state.
 const faceKey='wss_jinx_face136';
 let faceMode='still';
 const moving=()=>faceMode==='live'&&!M.still();
 function reflectFace(root){
   for(const b of root.querySelectorAll('[data-face-option136]')){
     b.setAttribute('aria-pressed',String(b.dataset.faceOption136===faceMode))
   }
   const b=by('face-toggle136');
   if(b){
     const live=faceMode==='live';
     b.textContent=live?'动态 ⇄':'静态 ⇄';
     b.title='头像 · 切换为'+(live?'静态原画':'动态立绘');
     b.setAttribute('aria-label',b.title);b.setAttribute('aria-pressed',String(live));
   }
 }
 function chooseFace(mode,persist=true){
   const next=mode==='live'?'live':'still',change=next!==faceMode;
   faceMode=next;
   D.documentElement.dataset.face136=next;
   if(persist)try{localStorage.setItem(faceKey,next)}catch{}
   reflectFace(D);
   if(change&&!idleCanvas){
     const host=idleHost||D.querySelector('#hero-modal-body[data-hero136="2177"] .wss-detail-portrait[data-rest136],figure[data-rest136]');
     if(host?.isConnected)rest136(host);
   }
 }
 function facePicker(){
   const bar=D.createElement('section');bar.className='face-pick136';
   bar.setAttribute('role','group');bar.setAttribute('aria-label','Jinx（origin）头像形态');
   bar.innerHTML='<span>Jinx 头像</span><button type="button" data-face-option136="still">静态头像</button><button type="button" data-face-option136="live">动态头像</button>';
   for(const b of bar.querySelectorAll('button')){
     b.setAttribute('data-ink-off','');b.onclick=()=>chooseFace(b.dataset.faceOption136)
   }
   reflectFace(bar);return bar
 }
 function attachFace(){
   const motion=by('motion136');
   if(motion&&!by('face-settings136')){
     const bar=facePicker();bar.id='face-settings136';
     (motion.nextElementSibling||motion).after(bar)
   }
 }
 function pose(t,phase,rise,direct){
   const {stage,head,torso,upper,fore,tails}=rig;
   const g=direct||rig.g;
   const air=sin(t),tilt=.046*sin(t-.9)-.025*rise,shoulder=-.042*sin(t-.65)-.017*rise,
         lift=-6.5*air,elbowX=437+245*cos(shoulder)+52*sin(shoulder),elbowY=587+245*sin(shoulder)-52*cos(shoulder)+lift,
         bend=.76*shoulder+.093*sin(t-1.95)+.04*rise;
   if(direct)g.save();else{g.resetTransform();g.clearRect(0,0,1100,898);g.translate(84,52)}
   if(!moving()){g.drawImage(portrait,0,0)}else{
   g.save();g.translate(487,735);g.scale(1+.009*air,1+.033*air);g.drawImage(torso.v,torso.x-487,torso.y-735);
   // Narrow overlap hidden under the arm, allowing room for elbow travel.
   g.translate(-487,-735);
   g.save();g.globalAlpha*=.28;shape(g,'M540 736Q611 728 620 658L625 616L645 598L649 629L697 613L686 696L645 743L588 777Z',grad(g,600,663,676,718,['#b28591','#c2989e','#e9d8e6','#ede4f1']));g.restore();
   g.restore();
   g.save();g.translate(345,532+lift*.75);g.rotate(tilt);g.translate(-345,-532);
   for(let b=0;b<2;b++){
     const {v,x}=tails[b],base=b?273:263,step=base/10,angle=t*.91+2*b;
     let last=0;
     for(let i=0;i<10;i++){
       const f=(i+1)/10,top=base-step*(i+1),dx=f*(57*sin(angle-f*1.62)+26*sin(f*3.9+angle*.8))+f*f*(b?36:-29);
       g.save();g.translate(x+dx,top);g.transform(1,0,(last-dx)/step,1,0,0);
       g.drawImage(v,0,top,v.width,step+1,0,0,v.width,step+1);
       if(i===9){g.save();g.scale(1,-1);g.drawImage(v,0,0,v.width,41,0,-1,v.width,51);g.restore()}g.restore();last=dx
     }
   }
   g.drawImage(head.v,head.x,head.y);
   for(let j=0;j<8;j++){
     const dx=sin(t*.89+j*.5)*(16+j*1.8);
     g.beginPath();g.moveTo(242+j*4,371);
     g.bezierCurveTo(167+dx,414,116+dx,317-j*10,172+dx,285-j*9);
     g.bezierCurveTo(218+dx,239-j*8,114+dx,174,142+dx,129-j*9);
     g.strokeStyle=j%3===0?'#81e7ffbf':j%2?'#353777e6':'#2468b5cc';g.lineWidth=j%3?.85:1.7;g.stroke()
   }
   g.restore();
   limb(g,upper,437,587,shoulder,0,lift);
   limb(g,fore,682,535,bend,elbowX-682,elbowY-535);
   g.save();g.translate(437,587+lift);g.rotate(shoulder);g.translate(-437,-587);
   g.globalAlpha=.38+.28*air;
   shape(g,'M481 547C462 534 442 567 461 567Q497 574 483 553M461 569C426 575 459 628 500 592C512 582 508 576 518 575Q517 608 543 588L533 566M571 536Q568 574 603 549Q622 544 605 531M611 522Q608 509 642 530Q663 547 678 510Q661 492 652 515',null,'#5adfff',2.6);
   g.restore();
   }
   if(direct){g.restore();return}
   if(phase>0){
     const z=1060-1380*phase;
     g.save();g.globalCompositeOperation='source-atop';g.fillStyle=grad(g,z-84,335,z+46,310,['#96faff00','#fffcdfed','#5bdfffba']);g.fillRect(-84,-52,1100,898);
     g.globalCompositeOperation='destination-in';g.fillStyle=grad(g,z-58,330,z+90,301,['white','#fff8','#fff0']);g.fillRect(-84,-52,1100,898);g.restore()
   }
   return stage
 }
 function actor(x,y,size,t,rise,phase=0,sway=0){
   if(!rig)return;
   c.save();c.translate(x,y);if(moving())c.rotate(.032*sin(.79*t)-.031*rise+sway);
   c.scale(size/964,size/964);c.translate(-304,-450);
   if(phase>.04){
     c.save();c.globalAlpha*=phase*.24;c.globalCompositeOperation='lighter';
     c.drawImage(portrait,0,0);c.restore()
   }
   if(phase<=0)pose(t,0,rise,c);
   else if(phase<.998)c.drawImage(pose(t,phase,rise),-84,-52);
   if(phase<.85&&moving()){c.save();c.globalCompositeOperation='lighter';c.globalAlpha*=.112+.048*sin(t);c.drawImage(rig.shimmer,24+60*sin(t*.7),255+46*cos(t*.7));c.restore()}
   if(phase>0){
     const n=rig.dust.length;
     c.save();c.globalCompositeOperation='lighter';
     const step=L===0?9:L===1?6:L===2?4:2;
     const oldAlpha=c.globalAlpha;
     for(let j=0;j<n;j+=step){
       const [x,y,p,q,k,bright]=rig.dust[j];
       const z=unit((phase-(1020-x+(y-320)*.19)/1410+.15)*2.96);
       if(!z)continue;
       const v=7+18*k,d=(.55+q)*z;
       const xx=x+(sin(p*6.28+t*.48)*170+34)*d,yy=y-(168+283*p)*d+96*cos(q*7+t)*z;
       c.globalAlpha=oldAlpha*(.84-.39*z);
       const sz=v*(step>2?1.28:1);
       c.drawImage(atlas.sparks[(bright?0:8)+((p*8+t*d*2)&7)],xx-sz*.5,yy-sz*.5,sz,sz);
       if(j%(step*7)===0)c.drawImage(atlas.star,xx-v*.56,yy-v*.81,v*1.12,v*1.62)
     }
     c.restore()
   }
   c.restore()
 }


 // A star nursery under a caustic water surface. Bake the turbulent cloud
 // and the individual glints only once, then pan at separate depths.
 function tideAtlas(){
   let a=atlas;
   a.sparks=Array.from({length:16},(_,i)=>sprite(g=>{
     g.rotate(i*pi/4);g.drawImage(i<8?a.ice:a.water,-28,-59,56,118)
   },48));
   const noise=new Float32Array(65536);
   for(let i=0;i<65536;i++)noise[i]=seed(i+411);
   function wave(x,y){
     const a=Math.floor(x),b=Math.floor(y),d=smooth(x-a),e=smooth(y-b),n=(a+b*256)&65535;
     return (noise[n]*(1-d)+noise[(n+1)&65535]*d)*(1-e)+(noise[(n+256)&65535]*(1-d)+noise[(n+257)&65535]*d)*e
   }
   const w=384,h=256;
   a.deep=surface(w,h);
   const g=a.deep.getContext('2d'),im=g.createImageData(w,h),d=im.data;
   for(let i=0;i<w*h;i++){
     const x=(i%w)/w,y=(i/w|0)/h,n=wave(4*x,4*y),z=7*y+x*3+1.72*n;
     const b=.53*wave(x*6,z)+.27*wave(x*15,3*z)+.13*wave(x*29,z*7)+.07*wave(68*x,z*15);
     const q=abs(2.5*b-1.14),v=Math.exp(-abs(y-.83+.49*x+.4*(n-.5))*6.5),e=v*(q+.12),r=unit(1-y*2.7)*(.23+.77*b);
     const p=unit(1-abs(x-.28)*1.7)*(.21+.83*b),m=unit(2*y-.54)*p;
     d[i*4]=3+14*p+98*e+32*r;d[i*4+1]=8+43*p+36*e+175*r+34*m;d[i*4+2]=30+73*p+146*e+165*r+30*m;d[i*4+3]=255
   }
   g.putImageData(im,0,0);
   a.ether=surface(1400,960);
   const s=a.ether.getContext('2d');
   for(let i=0;i<6100;i++){
     const j=7*i,x=seed(j)*1400,y=i>2500?seed(j+1)*960:855-.45*x+Math.sin(x/104)*68+(seed(j+2)+seed(j+1)-1)*180,r=seed(j+3)**7*1.95+.28;
     s.fillStyle=['#bae8ff','#ffffda','#83d6ff','#ffbbf6'][i%4];s.globalAlpha=.17+.73*seed(j+4);
     if(r>1.9&&i%2)s.drawImage(a.lilac,x-9,y-9,18,18);
     s.fillRect(x,y,r,r)
   }

   a.spiral=surface(960,736);
   const m=a.spiral.getContext('2d');m.translate(480,368);m.rotate(-.61);m.scale(1,.67);
   for(let i=0;i<3750;i++){
     const j=i*7,q=seed(j+4),radius=489*q**.7,angle=4.7*q+pi*(i%2)+.9*(seed(j)+seed(j+1)-1);
     const x=radius*cos(angle)+72*(seed(j+2)-.5),y=radius*sin(angle)+59*(seed(j+3)-.5),f=seed(j+5);
     if(i<450){
       const s=46+142*f;
       m.globalAlpha=.024+.08*(1-q);
       m.drawImage(i%9===0?a.rose:i%3?a.lilac:a.blue,x-s*.5,y-s*.5,s,s)
     }else{
       const s=.48+f**6*1.8;
       m.globalAlpha=(.36+.63*f)*(1-q*.6);m.fillStyle=i%2?'#fbdfef':'#b9fffe';m.fillRect(x,y,s,s);
       if(f>.981)m.drawImage(a.star,x-6,y-14,12,28)
     }
   }
   a.spray=surface(377,345);
   const v1=a.spray.getContext('2d');
   for(let j=0;j<16;j++){
     const x=seed(47*j)*380,y=seed(j*3)*212+11;
     v1.save();v1.translate(75+seed(j*9)*164,344);
     v1.strokeStyle=j%2?'#d7be8dba':'#7beefc91';v1.lineWidth=1.17;
     const end=x-152;
     v1.beginPath();v1.moveTo(0,0);v1.bezierCurveTo(-21,-110,end-20,y-214,end,y-337);v1.stroke();
     for(let q=0;q<7;q++){
       const p=q/7,w=8+seed(42*j+q)*17;
       v1.save();v1.translate(end-(1-p)*8,y-338+q*12);v1.rotate((q%2?1:-1)*(.23+p));
       v1.beginPath();v1.moveTo(0,0);v1.quadraticCurveTo(-10,-w*.45,0,-w);v1.quadraticCurveTo(7,-w*.6,0,0);
       v1.fillStyle=grad(v1,0,0,0,-w,['#151b59df',j%2?'#eb94ccbc':'#2cc3edef','#f2f6e7f0']);v1.fill();v1.restore()
     }
     v1.drawImage(j%2?a.sun:a.cold,end-16,y-356,32,32);
     v1.drawImage(a.star,end-6,y-350,12,23);v1.restore()
   }
   a.surf=surface(1360,440);
   const f=a.surf.getContext('2d');
   for(let i=0;i<4500;i++){
     const j=i*6,x=seed(j+59)*1400-20,t=seed(j+60)**1.96,y=t*420;
     const w=seed(j+61)*(.4+t)*93+2,k=y+18*sin(x/63+t*8)+12*sin(x/43-t*12);
     f.globalAlpha=(1-t)**2*seed(j+62)*.88;
     f.fillStyle=i%5===0?'#c7edff':i%4?'#2591d1':'#e1fff7';
     f.beginPath();f.moveTo(x,k);f.quadraticCurveTo(x+.53*w,k-3-4*t,x+w,k+(sin(x/90)*10-4)*t);
     f.quadraticCurveTo(x+.5*w,k+seed(j+63)*12*t,x,k);f.fill()
   }
   a.shaft=surface(1080,748);
   const l=a.shaft.getContext('2d');
   for(let i=0;i<66;i++){
     const x=810*seed(i*2+91)+50,d=99*seed(i*2+92)**3+2;
     l.globalAlpha=seed(i*5+95)*.34+.05;
     l.fillStyle=grad(l,x,0,x,690,['#a2ffff','#4dcdff6c','#55ceff00']);
     l.beginPath();l.moveTo(x,0);l.lineTo(x+d,0);l.lineTo(x+d*2.34+262,748);l.lineTo(x+256,748);l.fill()
   }
   a.bubble=sprite(g=>{
     const r=g.createRadialGradient(0,0,9,0,0,58);
     r.addColorStop(0,'#08194133');r.addColorStop(.77,'#49b7d317');r.addColorStop(.97,'#84edff5f');r.addColorStop(1,'#b6f3fd9e');
     g.beginPath();g.arc(0,0,58,0,tau);g.fillStyle=r;g.fill();
     shape(g,'M-50 -20Q-37 -55 7 -54Q-30 -47 -37 -22Z M21 50Q38 47 48 22Q29 45 21 40Z','#d8fdff');
     shape(g,'M-46 22Q-29 67 30 44Q-22 51 -46 22Z','#d3a3ffbb');
     g.fillStyle='white';g.beginPath();g.arc(-20,-33,5,0,tau);g.fill()
   });
   a.medusa=sprite(g=>{
     const path='M-58 11C-55 -63 33 -85 59 3Q47 21 40 9Q30 31 13 17Q2 34 -15 17Q-24 32 -38 12Q-47 20 -58 11Z';
     shape(g,path,grad(g,0,-52,4,22,['#97f8ffbf','#4897e05e','#7f57cf86','#ffcae4cc']),'#ddffffbc',1.7);
     for(let i=0;i<9;i++){
       const x=-55+i*14;
       g.beginPath();g.moveTo(-8,-47);g.bezierCurveTo(x*.77,-44,x,-26,x,12-abs(x)*.12);g.strokeStyle='#e8f5ffd6';g.lineWidth=.85;g.stroke()
     }
     for(let i=-1;i<2;i++)g.drawImage(i?a.rose:a.cold,-22+i*21,-25,43,43);
     shape(g,'M-44 -20Q-35 -42 -10 -43Q-33 -35 -38 -19Z','#f6fffb95')
   },192);
   a.fish=sprite(g=>shape(g,'M-61 -29Q-39 -17 -29 -6Q19 -29 61 1Q15 27 -30 9Q-48 17 -60 25Q-48 4 -61 -29Z',grad(g,0,-18,0,17,['#081e52ff','#4ca2ccaa','#b6f6ffe7'])),64);
   a.frond=surface(460,350);
   const v=a.frond.getContext('2d');v.translate(159,360);
   for(let i=0;i<34;i++){
     const x=330*seed(i+1)-139,y=-301*seed(i+5)-26;
     v.save();v.translate(x,0);v.rotate((seed(i+9)-.4)*1.25);
     v.beginPath();v.moveTo(-12,0);v.bezierCurveTo(-59,y*.31,46,y*.7,-12,y);v.bezierCurveTo(84,y*.65,-17,y*.39,12,0);
     v.fillStyle=grad(v,0,0,0,y,['#040719','#0a194c','#176092ba','#60cefcb2']);v.fill();v.strokeStyle='#68faff56';v.lineWidth=.84;v.stroke();
     v.restore()
   }
 }
 const medusaStrands137=[[0,4,8],[2,6],[1,3,5,7,9]];
 function medusa(x,y,r,t,alpha){
   const f=sin(t);
   c.save();c.translate(x,y-14*f);c.scale(r/60,r/60);c.rotate(-.21+sin(.7*t)*.14);
   c.globalAlpha*=alpha;glow('cold',0,0,206,.4);
   for(const seq of medusaStrands137){
     const first=seq[0];c.beginPath();
     for(let j=0;j<seq.length;j++){
       const i=seq[j],q=i*7-30,h=93+seed(i+82)*109,z=23*sin(t+q);
       c.moveTo(q,6);c.bezierCurveTo(q-z,78,q+z*2,h*.66,q+z*.6-14,h)
     }
     c.strokeStyle=first%2?'#9df2ffb0':'#d5a9ffb0';c.lineWidth=first%4?.8:2.4;c.stroke()
   }
   blit('medusa',0,0,126+10*f,124-12*f);c.restore()
 }
 function ocean(t,night,sun){
   const a=sin(t*.47),b=cos(t*.36),size=min(W,H);
   c.drawImage(atlas.deep,-W*(.09+a*.035),-H*(.038-b*.028),1.18*W,1.09*H);
   c.save();c.globalCompositeOperation='lighter';
   c.globalAlpha=.44+.064*a;
   c.drawImage(atlas.surf,-W*(.10-.092*b),-H*.012,W*1.21,size*.42);
   c.globalAlpha=.75;const d=max(W*.68,H*.69);
   c.drawImage(atlas.spiral,W*(.47-.042*a),H*.045-b*.094*H,d,d*.766);
   c.globalAlpha=.62;if(L>0)c.drawImage(atlas.spiral,-.45*d,H*.46+b*.08*H,d*.83,d*.56);
   c.restore();
   if(night||sun){
     c.fillStyle=night?'#1b013c87':'#91476452';c.fillRect(0,0,W,H);
     glow(night?'lilac':'sun',W*.65,H*.47,.93*W,night?.4:.68,H*1.57)
   }
   {
     for(let i=0;i<(L?6+L*4:3);i++){
       const x=W*(.59+.41*seed(i+10))-(t*.035)*W,y=H*(.11+seed(i+108)*.11)+sin(i+t*2)*6+x*.035;
       blit('fish',x,y,11+seed(i*3)*23,12+12*abs(sin(i+t*2)),.09,.52)
     }
     medusa(.91*W+a*28,.17*H,.069*size,t*1.57,.68);
     if(L>0)medusa(.06*W+b*21,.41*H,.045*size,1+t*1.61,.57);
     if(L>=2)medusa(.83*W-b*24,.09*H,.03*size,t*1.42,.63)
   }
   const count=16+L*14;
   for(let i=0;i<count;i++){
     const j=i*6,p=particles[j],q=particles[j+1],h=particles[j+2],x=W*p+20*sin(i+t),y=H*((q+3-t*.029*h)%1);
     if(i%3)star(x,y,5+20*h,.58+.38*sin(i+t*1.7),'cold',.29);
     else blit('bubble',x,y,5+23*h,5+24*h,0,.63)
   }
 }


 // Ruffled outer petals, cupped inner petals and crystalline sepals are
 // independent textures. The folds and veins follow the grain of each petal.
 const varieties={
   pearl:['#633579','#b383a3','#ffdfa8','#fff9eb','#fffdf9','#ffa96e'],
   frost:['#0d1558','#3837ae','#1a95e9','#94f4ff','#f6fffe','#89ffff'],
   orchid:['#2f165b','#a02e91','#fc7bb9','#ffbddb','#fff2db','#ffa8da'],
   abyss:['#050621','#150a38','#3c187c','#9141d7','#facaff','#fa57c8']
 };
 function flowerAtlas(){
   for(const [name,p] of Object.entries(varieties)){
     for(let v=0;v<3;v++){
       const leaf=surface(228,340),g=leaf.getContext('2d');atlas[name+v]=leaf;g.translate(114,333);
       const d=v===2?'M0 1C-19 -44 -117 -140 -62 -223Q-54 -247 5 -326Q8 -287 39 -257C104 -186 76 -114 41 -73Z':
         v===1?'M-4 -1C-15 -61 -103 -103 -96 -204C-89 -237 -73 -269 -25 -296Q-7 -311 8 -325C13 -293 71 -282 90 -236C109 -179 65 -107 51 -85Q44 -66 2 -1Z':
         'M-2 2C-17 -77 -116 -111 -109 -202Q-111 -248 -67 -281Q-32 -315 -13 -304Q0 -299 7 -318C34 -300 64 -303 83 -258C116 -199 62 -142 55 -97Q24 -63 2 -1Z';
       const s=new Path2D(d);
       g.fillStyle=grad(g,-38,-30,41,-310,[p[0],p[1],p[2],p[3],p[4]]);g.fill(s);
       g.save();g.clip(s);
       g.fillStyle=grad(g,-90,0,77,3,[p[0]+'b6',p[2]+'33',p[4]+'8a',p[1]+'80',p[4]+'32']);
       g.fillRect(-114,-340,228,340);
       shape(g,'M-4 0 Q77 -119 6 -314C34 -216 -44 -141 -4 0',grad(g,0,0,0,-310,[p[1],p[3]+'70',p[4]+'a5']));
       shape(g,'M-1 -5Q-12 -94 -63 -163Q-109 -221 -76 -290C-72 -222 -25 -219 -18 -142Z',grad(g,-89,-271,-27,-69,[p[4],p[1]+'92',p[0]+'20']));
       shape(g,'M-4 -5Q18 -114 64 -184Q99 -241 33 -317Q101 -275 132 -168L32 -51Z',grad(g,54,-286,101,-101,[p[4]+'aa',p[1]+'40',p[2]+'c0']));
       if(v===2||name==='frost'){
         shape(g,'M5 -324L-43 -184L-2 -3L11 -138L43 -184Z',p[4]+'48');
         shape(g,'M5 -324L-7 -143L-57 -220L-43 -184L6 -115L0 -5M6 -115L63 -201L33 -135',null,p[4]+'af',1.4);
         shape(g,'M-7 -143L5 -324L34 -174L11 -138L6 -115Z',p[0]+'38')
       }
       for(let i=0;i<43;i++){
         const t=i/42,x=(t-.5)*220,q=seed(i+41);
         g.beginPath();g.moveTo(x*.028,0);
         g.bezierCurveTo(x*.42+19,-89,x*1.3+22,-147-q*48,x*.87-18,-338+q*43);
         g.strokeStyle=i%4?p[4]+'40':p[1]+'5c';g.lineWidth=i%6?.63:1.3;g.stroke()
       }
       for(let i=0;i<67;i++){
         const x=174*seed(i+127)-87,y=-310+seed(i)*216,z=.7+seed(i*5)**4*3.3;
         g.fillStyle=i%4?p[4]+'c5':p[2]+'99';g.beginPath();g.arc(x,y,z,0,tau);g.fill()
       }
       g.restore();g.lineWidth=2.1;g.strokeStyle=grad(g,0,0,0,-279,[p[2]+'44',p[4]+'d6',p[4]]);g.stroke(s);
       g.save();g.clip(s);g.translate(2,5);g.strokeStyle=p[4]+'92';g.lineWidth=4;g.stroke(s);g.restore()
     }
     atlas[name+'core']=sprite(g=>{
       const tone=g.createRadialGradient(0,0,1,0,0,49);
       tone.addColorStop(0,p[4]);tone.addColorStop(.29,p[2]);tone.addColorStop(.65,p[1]);tone.addColorStop(1,p[0]+'00');
       g.fillStyle=tone;g.fillRect(-50,-50,100,100);
       for(let j=0;j<68;j++){
         const z=59-.65*j+seed(j)*4;
         g.rotate(2.39996);g.beginPath();g.moveTo(0,0);g.quadraticCurveTo(13,-15,1,-z);
         g.strokeStyle=j%2?gold:p[4];g.lineWidth=.55;g.stroke();
         g.beginPath();g.ellipse(1,-z,1.3,2.1,.35,0,tau);g.fillStyle=j%3?gold:p[4];g.fill()
       }
     },224);
     // Flatten distant flowers once. Main blossoms retain their separate joints.
     const imp=surface(244);const save=c;c=imp.getContext('2d');lotus(name,122,117,119,1,.14,0,true);atlas[name+'bud']=imp;
     const bell=surface(210);c=bell.getContext('2d');lotus(name,105,143,124,.27,.16,0,true);
     atlas[name+'bell']=bell;c=save
   }
   atlas.luna=sprite(g=>{
     const r=g.createRadialGradient(-29,-31,2,0,5,64);
     r.addColorStop(0,'#fbfffe');r.addColorStop(.61,'#fbdec2');r.addColorStop(1,'#d490ae');
     g.beginPath();g.arc(0,0,60,0,tau);g.fillStyle=r;g.fill();g.clip();
     for(let i=0;i<750;i++){
       const x=128*seed(3*i)-64,y=128*seed(3*i+1)-64;
       g.beginPath();g.arc(x,y,.1+seed(3*i+2)**5*10,0,tau);g.fillStyle=i%2?'#b58ca919':'#ffd9b733';g.fill()
     }
     shape(g,'M-3 -60C-84 -23 -19 78 46 40C-96 151 -104 -83 -3 -60Z','#fffddc');
   },480)
 }
 function lotus(name,x,y,r,bloom,tilt,turn,flat=false){
   const dark=name==='abyss',cold=name==='frost';
   const dx=cos(tilt)*r/320,dy=sin(tilt)*r/320;
   c.save();c.transform(dx,dy,-dy,dx,x,y);
   if(!flat)glow(dark?'rose':cold?'cold':'sun',0,0,930,.38,673);
   const rot=turn*.16+.09*sin(turn*2),levels=flat?3:4;
   for(let layer=0;layer<levels;layer++){
     const open=smooth((bloom-layer*.115)*1.66),count=[13,11,8,6][layer],
       radius=[1,.85,.66,.42][layer],v=layer===0?2:layer%2?0:1,
       len=radius*(.59+.41*open),w=radius*(.32+.80*open)*(layer===1?1.15:1);
     const petal=atlas[name+v];
     if(!flat&&L===0&&layer===2)continue;
     for(let j=0;j<count;j++){
       const i=count-1-j,a=(i%2?1:-1)*Math.ceil(i/2)*tau/count+rot+.17*layer+.07*sin(i*67);
       const h=cos(a),wind=sin(11*i+turn*3+layer);
       const angle=a*(.218+.782*open)+.03*wind;
       const width=w*(.92+.15*sin(i+layer)+.09*wind),stretch=len*(.94+.074*wind);
       // Compose the petal's scale, shear, rotation and foreshortening before one canvas call.
       const ca=cos(angle),sa=sin(angle),bend=.054*wind,fy=.83+.034*layer,sy=stretch*(1+.078*h);
       c.save();c.transform(width*ca,width*sa*fy,sy*(ca*bend-sa),sy*(sa*bend+ca)*fy,0,-5*layer);
       c.drawImage(petal,-114,-333);c.restore()
     }
   }
   const z=ease((bloom-.32)*2.35);
   if(z>0){
     glow(dark?'rose':'sun',0,-14,140,.47*z);
     blit(name+'core',0,-12,187*z,162*z,rot);
     star(0,-15,77*z,.8,dark?'rose':'sun',-.16);
     if(!flat)for(let j=0;j<9;j++){
       const a=j*tau/9+rot,d=136+103*seed(j+28);
       star(cos(a)*d,sin(a)*d*.8,9+34*(.5+.5*sin(turn*5+j)),.85)
     }
   }
   c.restore()
 }
 function garden(x,y,r,k,t,n){
   for(let i=0;i<n;i++){
     const a=i*2.39996+t*.126,d=r*(.7+seed(5*i)*1.6),s=r*(.17+seed(i+20)*.49);
     blit(k+(i%2?'bud':'bell'),x+d*cos(a),y+d*sin(a)*.73,s,s*(.81+.17*sin(a+t)),.4*sin(a)+t*.09,.74)
   }
 }


 const suits136={'♥':['红桃','M0 44C-84 -10 -34 -68 0 -28C34 -68 84 -10 0 44Z'],'♦':['方块','M0 -48Q13 -25 38 0Q12 26 0 48Q-16 22 -38 0Q-12 -25 0 -48Z'],'♠':['黑桃','M0 -46C13 -25 45 -12 43 11C42 30 21 37 5 18Q6 33 20 44H-20Q-6 33 -5 18C-20 37 -43 29 -43 11C-45 -12 -12 -25 0 -46Z'],'♣':['梅花','M-13 -9C-37 -58 37 -58 13 -9C63 -22 47 56 5 19Q6 35 20 44H-20Q-7 34 -5 19C-46 56 -62 -23 -13 -9Z']};
 const takes136=[
   {card:'♥',judge:'♠',label:'异花色'},
   {card:'♦',judge:'♦',label:'同花色',fail:true},
   {auto:true,selfLoss:true,label:'主动失血'},
   {auto:true,label:'非牌来源'}
 ];
 function verdict(o){
   return o.auto?(o.selfLoss?'主动失血':'非牌来源')+' · 免判定':!o.card||!o.judge?'花色不全 · 判定未通过':o.fail?'同花色 · 判定未通过':'异花色 · 复归 1 血'
 }
 function decorateLimit(dlg,txt){
   if(!txt)return;
   const m=txt.match(/致命牌\s*([♥♦♠♣]|无花色)，判定牌\s*([♥♦♠♣]|无可用花色)/);if(!m)return;
   const wrap=D.createElement('div');wrap.className='suits136';
   for(let i=1;i<=2;i++){
     const k=m[i],tag=D.createElement('span'),big=D.createElement('b');
     big.textContent=suits136[k]?k:'—';big.style.color='♥♦'.includes(k)?'#ff9db7':'#abefff';
     tag.append(i===1?'致命牌 ':'判定牌 ',big,' '+(suits136[k]?.[0]||'无花色'));wrap.append(tag)
   }
   dlg.querySelector('h3').after(wrap)
 }
 function seal136(x,y,s,label,k,flip,tilt){
   const q=cos(flip*pi),face=q<=0,red=k==='♥'||k==='♦',tint=red?'#fd8bac':'#7deaff';
   c.save();c.translate(x,y);c.scale(s,s);c.rotate(tilt);c.scale(max(.025,abs(q)),1);
   glow(red&&face?'rose':'cold',0,0,282,.47,352);
   shape(c,'M-60 -112H60L76 -96V96L60 112H-60L-76 96V-96Z',grad(c,0,-112,4,111,face&&red?['#432048','#160f29','#58243f']:['#143a6b','#070f29','#192551']),gold,2.5);
   shape(c,'M-57 -105H57L69 -93V93L57 105H-57L-69 93V-93Z M-69 -65H69M-69 66H69',null,face?tint:gold,1);
   for(let j=0;j<4;j++){
     c.save();c.scale(j%2?1:-1,j>>1?1:-1);
     shape(c,'M28 -105Q69 -100 69 -65M54 -92Q66 -92 65 -79Q51 -84 54 -92M29 -65Q45 -70 51 -81',null,gold,1.3);
     c.restore()
   }
   c.textAlign='center';c.textBaseline='middle';c.fillStyle=gold;c.font='bold 21px "Microsoft YaHei", sans-serif';
   c.fillText(label,0,-83);
   if(face&&suits136[k]){
     const d=suits136[k][1];
     glow(red?'rose':'cold',0,0,152,.47);
     shape(c,d,grad(c,-28,-42,22,39,red?['#ffe9d5','#ff9eb9','#ed3b6c','#ffabc3']:['#eaffff','#81ebff','#559afa','#a2eaff']),white,1.45);
     c.fillStyle=tint;c.fillText(suits136[k][0],0,86);
     for(let j=0;j<2;j++){c.save();c.translate(j?54:-54,j?50:-50);c.scale(.19,.19);shape(c,d,tint);c.restore()}
   }else{
     blit('halo',0,2,109,109,flip);blit('feather',0,0,69,69);star(0,-13,45);
     c.fillStyle=white;c.fillText(face?'无花色':'待揭示',0,86)
   }
   c.restore()
 }
 function reveal136(job,x,y,r,u){
   const s=r/177,open=smooth((u-.105)/.185),sep=s*(49+47*ease(u*4.4));
   if(job.auto){
     blit('halo',x,y,2.05*r,2.05*r,u*1.37);
     orbit(x,y,r*1.08,4.25*u,ice,-.52);
     for(let j=0;j<2;j++){
       c.save();c.translate(x,y);c.scale(j?-1:1,1);
       const spread=.55+.45*ease(u*3.8);
       for(let n=0;n<6;n++){
         const q=(n-2.5)*.228+.13*cos(5*u)-.23;
         c.save();c.rotate(q);blit('feather',r*.57*spread,-r*.142,r*(1.06-.075*n)*spread,r*(.77-.045*n),.47,.92);c.restore()
       }
       c.restore()
     }
     blit('ice',x,y,r*.44,r*1.02,.04*sin(5*u));star(x,y,r*.64)
   }else{
     seal136(x-sep,y+8*s*cos(u*tau),s,'致命牌',job.card,1,-.108);
     seal136(x+sep,y-8*s*cos(u*tau),s,'判定牌',job.judge,open,.108);
     star(x,y,s*(28+91*sin(open*pi)),1,'sun',.18)
   }
   if(open<.87&&!job.auto)return;
   c.save();c.globalAlpha*=job.auto?1:unit((open-.87)/.13);c.translate(x,y+(job.auto?165:156)*s);c.scale(s,s);
   c.fillStyle=grad(c,-216,0,216,0,['#03082300','#060c27f0','#03082300']);c.fillRect(-218,-27,436,54);
   c.textBaseline='middle';c.textAlign='center';c.fillStyle=job.fail?pink:gold;c.font='bold 24px "Microsoft YaHei",sans-serif';
   c.fillText(verdict(job),0,0);c.restore()
 }

 function shards(x,y,r,spread){
   for(let i=0;i<16;i++){
     const a=i*tau/16+.04*sin(i*417),b=a+tau/16,gap=r*(.2+.4*seed(i+67))*spread;
     c.save();c.translate(x+cos(a)*gap,y+sin(a)*gap);c.rotate((seed(i)-.5)*spread*.51);
     c.beginPath();c.moveTo(0,0);c.lineTo(cos(a)*r*.63,sin(a)*r*.63);c.lineTo(cos(a+.03)*r*1.72,sin(a+.03)*r*1.72);c.lineTo(cos(b)*r*1.55,sin(b)*r*1.55);c.closePath();
     c.fillStyle=i%2?'#5823a16b':'#13083080';c.fill();c.strokeStyle=purple+'bc';c.lineWidth=.85;c.stroke();c.restore()
   }
 }
 function rain(x,y,r,k,f,n,style){
   for(let i=0;i<n;i++){
     const j=i*6,u=(particles[j]+f*.8)%1,a=particles[j+1]*tau,V=sin(u*pi),d=r*(.24+.86*u);
     const orbiting=style==='orbit',fall=style==='fall';
     const q=a+f*tau,xx=orbiting?cos(q)*r:fall?(particles[j+1]-.5)*r*2+sin(6*u+i)*34:cos(a)*d;
     const yy=orbiting?sin(q)*r*.34-xx*.27:fall?(u-.49)*r*1.45:sin(a)*d+u*u*r*.23;
     const size=(k==='feather'?38:23)*(particles[j+2]*1.5+.34)*(.75+.25*V);
     blit(k,x+xx,y+yy,size*(.3+.7*abs(cos(u*5+i))),size,orbiting?q*.69:a+u*2.3,V)
   }
 }
 function iceGuard(x,y,r,u){
   const e=ease(u*2.1);
   for(let i=0;i<6;i++){
     const a=i*pi/3+(1-e)*.6;
     const nr=r*(1.55-.55*e);
     c.save();c.translate(x,y);c.rotate(a);c.translate(0,-nr);c.scale(r/100,r/100);
     shape(c,'M-57 -3 L0 -17 L57 -3 L39 19 L0 34 L-39 19Z',grad(c,0,-17,0,32,[ice,'#78edff50','#4073ea18']),ice,1.25);
     shape(c,'M-57 -3L0 34L57 -3M0 34V-17L39 19L-57 -3',null,'#caffffad',.9);
     c.restore();star(x+sin(a)*nr,y-cos(a)*nr,38*e)
   }
   ellipse(x,y,r*.99,r*.99,0,ice+'99',1);
   orbit(x,y,r*1.4,u*3,ice,.22)
 }
 function beam(x,y,r,u){
   const f=ease(u*2.4);
   c.save();c.translate(x,y);c.rotate(-.33);
   for(let i=0;i<9+L*2;i++){
     const v=i*.71+u*4,rise=r*(.1+(1-f)*.98)*cos(v);
     c.beginPath();c.moveTo(-r*1.6,sin(v)*r*.81);
     c.bezierCurveTo(-r*.8,rise*1.5,-r*.34,-rise,0,0);
     c.strokeStyle=i%2?ice+'af':purple+'ce';c.lineWidth=1+.85*cos(v);c.stroke();
     star(-r*(1-f)*1.65,rise,15+24*sin(u*pi)**2,.93)
   }
   const hit=unit((u-.29)*5),w=(.6+.4*cos(u*12))*r*.48*hit*(1-smooth((u-.8)*5));
   if(w>.25){
     const len=max(W,H)*ease((u-.29)*3.8);
     c.globalCompositeOperation='lighter';
     c.fillStyle=grad(c,0,-w,0,w,['#336dff00','#496aff72','#65d4ffbd','#fffafd','#e2b7ffc2','#8442ff57','#305bff00']);
     c.fillRect(-r*.45,-w,len,2*w);
     for(let j=-3;j<=3;j++)line(c,-r*.65,j*w*.34,len,j*w*(.35+.1*sin(u*5+j)),j?ice+'7a':white,j?1.2:3);
     for(let j=0;j<23;j++){const i=j*6;const x=len*((particles[i]+u*1.9)%1),y=(particles[i+1]-.5)*w*3;line(c,x,y,x+41+particles[i+2]*62,y,j%2?gold:ice,1.2)}
   }
   c.restore();star(x,y,130*f);glow('lilac',x,y,r*2,.72)
 }

 function comet(x,y,r,t){
   c.save();c.translate(x,y);c.rotate(-.66);c.scale(1,.55);
   for(let j=0;j<5;j++){
     c.beginPath();
     for(let i=0;i<=72;i++){
       const a=i/72,d=(1.31-1.27*a)*r,q=a*5.1+j*tau/5+t;
       c.lineTo(cos(q)*d,sin(q)*d);
       if(i%12===0)blit('star',cos(q)*d,sin(q)*d,27,59,.58)
     }
     c.lineWidth=j%2?1.9:1.1;c.strokeStyle=j%2?'#9cfcffca':'#ffecb6aa';c.stroke()
   }
   c.restore()
 }
 function corona(x,y,r,t,k){
   const n=k==='dream'?7:11;
   for(let i=0;i<n;i++){
     const q=t*.59+i*tau/n,d=r*(.74+.3*seed(i+13)),z=r*(.11+.22*seed(i+18));
     const xx=x+sin(q)*d,yy=y+cos(q)*d*.8-.22*d*sin(q);
     blit('feather',xx,yy,z*.73,z,q+.71,.8);
     star(xx,yy,.26*z,.95,'sun')
   }
 }
 function inferno(x,y,r,t){
   c.save();c.translate(x,y);c.globalCompositeOperation='lighter';
   for(let j=0;j<26;j+=L?1:2){
     const a=(j/26)*tau,dx=.74*r*cos(a),dy=r*.41*sin(a);
     const q=sin(t*4+3*j),h=r*(.38+.33*seed(5*j)+.2*q),w=r*(.07+.15*seed(j+5));
     c.save();c.translate(dx,dy);c.rotate(.57*cos(a)+.18*sin(3*t+j));
     c.scale(w,h);c.beginPath();c.moveTo(0,0);
     c.bezierCurveTo(-.96,-.27,.31,-.44,-.21*q,-1.3);
     c.bezierCurveTo(.95*q,-.68,.13,-.66,.43,-.43);
     c.bezierCurveTo(.72,-.23,.4,-.12,0,0);
     c.fillStyle=grad(c,0,-1.32,0,0,['#2f40ff00','#1028f6a8','#008dffb8','#aaffffed']);c.fill();c.restore()
   }
   c.restore()
 }
 function current(x,y,r,t,detail){
   c.save();c.translate(x,y);c.rotate(-.32);
   for(let i=0;i<7;i++){
     const phase=t*.78+i*.14,w=r*(1.04+.044*i);
     const a=cos(phase),b=sin(phase);
     c.beginPath();c.moveTo(-w*1.51,-w*.25);
     c.bezierCurveTo(-w*.62,w*(.25+.12*b),w*.69,w*(.09-.14*a),w*1.87,-w*.32);
     c.strokeStyle=i===0?'#c7fdffca':i%2?'#a2efff57':'#ffdbfc52';c.lineWidth=i===0?1.7:i===3?5:.8;c.stroke()
   }
   c.restore();
   if(detail)for(let i=0;i<9;i++){
     const a=(t*.1+seed(i+3))%1,dx=(a-.5)*2.55*r,d=.22*r*sin(a*pi*2+t);
     blit('feather',x+dx,y-.27*dx+d,r*.23,r*.24,.36*cos(a*6.28),.82)
   }
 }
 // Start the tide immediately, even before the first texture upload.
 function tideLines(t,tint=ice){
   const tall=H>W,base=min(W,H),x=W*(tall?.5:.691),y=H*(tall?.607:.465),r=base*.304;
   c.save();c.translate(x,y);c.rotate(-.38);
   for(let i=0;i<3;i++){
     const a=t*(i%2?-1:1)+i*2.1,rx=r*(1.43+i*.24),ry=r*(.57+.13*i);
     ellipse(0,0,rx,ry,0,i===1?gold+'bf':tint+'9c',1.7,a-3.9,a);
     const X=rx*cos(a),Y=ry*sin(a);
     c.save();c.translate(X,Y);c.scale(.19,.25);shape(c,'M0-63Q4-3 43 0Q3 5 0 63Q-4 3-43 0Q-4-4 0-63Z',white);c.restore();
   }
   c.rotate(t*.3);
   for(let j=0;j<12;j++){
     c.rotate(pi/6);c.save();c.scale(r/105,r/105*(.62+.24*sin(t*1.46+j*.74)));
     shape(c,'M0 0 Q-29-68 0-120 Q24-83 0 0Z',tint+'40',tint+'cc',1.2);
     c.restore()
   }
   c.restore();
   for(let n=0;n<22;n++){
     const v=(seed(n+95)+4-t*.08)%1;
     ellipse(seed(n+240)*W+cos(n+t)*16,v*H,4+seed(n)*8,4+seed(n)*8,0,ice+'80',1.1)
   }
 }
 let entry=null,entryTick=0,entryTimeout=0,entryCanvas=null;
 function endEntry(){
   if(entryTick)M.cancel(entryTick);entryTick=0;
   clearTimeout(entryTimeout);entryTimeout=0;
   entry?.remove();entry=null;entryCanvas?.remove()
 }
 function arrive(host){
   endEntry();entry=host;warm();
   const el=entryCanvas||(entryCanvas=surface(1));
   el.className='sea-entry136';el.setAttribute('aria-hidden','true');host.prepend(el);
   const width=min(1280,Math.round(host.clientWidth*min(1.45,devicePixelRatio||1)));
   M.fit(el,width,Math.round(width/2.56));
   const ctx=el.getContext('2d'),begin=performance.now();
   const game=view();
   let last=0;
   function draw(now){
     entryTick=0;
     if(!host.isConnected||game!==view()||D.hidden||M.small()||running)return endEntry();
     if(now-last>=11){
       last=now;
       const old=[c,W,H,T,L];
       c=ctx;W=1200;H=469;L=M.tier();
       const u=T=unit((now-begin)/2340),t=u*5.6;
       try{
         c.setTransform(el.width/W,0,0,el.height/H,0,0);c.clearRect(0,0,W,H);
         if(!atlas)tideLines(t);
         else{
           ocean(t,false,false);
           const x=291+13*sin(t*.89),y=214+11*cos(t*.91);
           orbit(x,y,272,t,ice,-.59);orbit(x,y,355,-t*.82,gold,.21);
           if(rig){
             host.dataset.living='';
             if(!moving())actor(291,214,805,t,0);else actor(x,y,784+137*(1-smooth(u*2.3))+14*sin(t),t*.81,sin(pi*u),0,-.025)
           }
           current(426,340,436,t,true);
           const d=216;
           for(let i=0;i<2;i++){
             const dx=i?W-59:38;
             blit('frond',dx,417,d*1.87,d*1.21,.06*sin(t+i),.8);
             blit('spray',dx,402,d*1.47,d,-.19+.12*cos(t+i),.92)
           }
           lotus('orchid',93,391,138,.13+1.51*u,-.12,t);
           lotus('frost',1082,382,149,.06+1.47*u,.24,t);
           rain(x,y,337,'feather',u,10+3*L,'orbit');
           c.fillStyle=grad(c,520,0,1140,0,['#02071b00','#02071b9e','#14133986','#03071800']);c.fillRect(520,0,620,H)
         }
       }finally{[c,W,H,T,L]=old}
     }
     entryTick=M.frame(draw)
   }
   entryTick=M.frame(draw);entryTimeout=setTimeout(endEntry,2370)
 }

 function scene(job,u){
   const k=job.key,night=k==='bloom'||k==='bury',solar=k==='dawn',blue=k==='blue',stars=k==='stars',twin=job.twin;
   const tall=H>W*1.12,mid=H>W*.86&&!tall,easeIn=ease(u*2.2),t=u*(blue||stars||solar||k==='bloom'?6.6:5.2)-.4;
   const rise=sin(pi*u),crest=smooth(u*1.91),hero=min(W*(tall?1.39:.86),H*(tall?.865:1.43));
   const shot=stars?.87:k==='dream'?1.054:night?.967:solar?1.032:blue?.96:1;
   // First hold a large, softly masked close-up on the left. The same
   // articulated head then settles into the wider shot, with no duplicate face.
   const inhale=u*(blue?3.35:stars||solar||k==='bloom'?4.06:2.83)-.53;
   const settle=smooth((u-.12)/.34);
   const focus=(tall?1.93:min(1.38,2.57*H/W))*W;
   const wideSize=hero*(.944+.109*rise+.039*crest)*shot;
   const fixed=!moving(),size=fixed?hero*shot:focus+(wideSize-focus)*settle;
   const x=fixed?W*(tall?.358:mid?.29:stars?.215:.246):W*((tall?.334:mid?.266:.207)*(1-settle)+(tall?.358:mid?.29:stars?.215:night?.232:.246)*settle-.068*(1-smooth(u/.221)))+hero*(.009*sin(inhale)+settle*.024*sin(t*.94));
   const y=fixed?H*(tall?.271:mid?.336:.433):H*((tall?.271:mid?.336:.433)+(night?-.025:solar?.024:0)*settle)+hero*(.009*cos(inhale)+settle*.024*cos(t));
   const fx=W*(tall?.52:mid?.694:stars?.63:.702),fy=H*(tall?.603:mid?.493:.374)+sin(t+.5)*H*.013;
   const r=min(H*(tall?.174:.339),W*(tall?.375:mid?.241:.209)),scale=(.39+.61*easeIn)*r;
   const tint=colors[k],gl=night?'lilac':solar?'sun':job.look==='garden'?'rose':'cold',intensity=job.hp===1?.82:job.hp===2?.59:job.hp===3?.42:.25;
   const key=night?'abyss':solar?'pearl':k==='moon'||k==='fall'||job.look==='garden'?'orchid':'frost',petal=night?'night':solar?'ivory':key==='orchid'?'petal':'water';
   const n=10+8*L,detail=window.__WSS_PARTICLES!==false;
   const phase=blue?smooth((u-.236)*4.92)*(job.fail?1:1-smooth((u-.54)*3.29)):0;
   c.lineCap='round';c.lineJoin='round';ocean(t,night,solar);
   if(rig){
     const w=hero*(1.32+.05*rise);
     c.save();c.globalCompositeOperation='lighter';c.globalAlpha=(night?.08:.14)*(.82+.18*cos(t));
     c.translate(x+18*cos(t*.56),y+23*sin(t*.6));c.rotate(-.17+sin(t*.51)*.09);
     c.drawImage(rig.back,-w*.36,-w*.52,w,w*.73);c.restore()
   }
   glow(gl,fx,fy,r*3.1,.34);
   if(job.hp===1||job.hp===2||job.hp===3){
     const count=4-job.hp,rad=min(H,W)*.32;
     const color=job.hp===1?'rose':job.hp===2?'lilac':'cold';
     for(let i=0;i<count;i++){
       const a=2.92+.43*i+sin(t*.62+i)*.12,q=x+cos(a)*rad*.82,p=y+sin(a)*rad;
       glow(color,q,p,.51*rad,.92);star(q,p,rad*.17,.86,color,.12);
       if(job.hp===1)blit('petal',q-17,p+24,18,31,i+t*.29)
     }
   }
   if(job.hp<4)glow(job.hp===1?'rose':job.hp===2?'lilac':job.hp===3?'blue':'cold',x,y,size*1.08,intensity);
   c.save();
   if(night)shards(fx,fy,r*1.16,crest);
   if(solar||k==='bloom')garden(fx,fy,r,key,t,14+8*L);
   if(stars||k==='dream'||blue)comet(fx,fy,r*1.25,t*.83);
   if(k==='moon'||twin){
     const mx=twin?fx-r*.46:fx-r*.21,my=fy-r*.135,z=r*(.12+ease(u*(twin?1.82:2.7)))*.93;
     glow('sun',mx,my,z*3.7,.62);blit('luna',mx,my,z*2,z*2,-.25+.13*t);
     ellipse(mx,my,z*1.036,z*1.036,0,gold,1.6,-2,tau*easeIn-2);
     blit('halo',mx,my,z*2.3,z*2.3,-.13*t)
   }
   if(k==='sleep'||blue){
     const z=min(size*.399,H*.39);
     const q=blue?1:1.28-crest*.28;
     blit('bubble',x,y,z*2.21*q,z*2.21*q,t*.17,.76);
     blit('halo',x,y,z*2.25*q,z*2.25*q,t*.21,.93);
     if(k==='sleep')iceGuard(x,y,z,u)
   }
   if(k==='dream'||job.look==='astral'&&stars){
     const z=scale*1.02;
     blit('halo',fx,fy,z*2.1,z*2.1,-t*.35);
     orbit(fx,fy,z*1.29,t,ice,-.67);orbit(fx,fy,z*1.14,t*.9,gold,.64)
   }
   if(blue&&phase>0){
     const z=min(size*.35,H*.34);
     c.save();c.globalAlpha*=phase;comet(x,y,z*1.16,-t);
     garden(x,y,z,'frost',t,12);lotus('frost',x,y,z*.82,phase,-.18,t);c.restore()
   }
   c.restore();
   c.save();
   c.globalAlpha=.12+.88*smooth(u/.159);
   actor(x,y,size,inhale+settle*.79*rise,rise,phase,(tall?.066:0)+(night?-.056*rise:stars?.06*rise:solar?.047*cos(t*.66):0));
   c.restore();
   c.save();
   if(job.look==='glass'){
     for(let i=0;i<9;i++){
       const a=t*.18+i*2.4;blit('ice',x+cos(a)*r*1.38,y+sin(a)*r*1.22,14+i,32+3*i,a,.7)
     }
   }
   const z=min(H,W);
   current(W*.37,y+size*.304,z*.72,t,k==='fall'||k==='dream');
   if(k==='dream'){
     corona(fx,fy,r,t,k);corona(x,y,r*1.55,-t*.7,k);
     glow('sun',fx,fy,r*1.28,.79);blit('feather',fx,fy,r*1.31,r*1.42,-.26+sin(t)*.32);star(fx,fy,r*.37)
   }else if(k==='fall'){
     if(detail)rain(W*.54,H*.52,max(W,H)*.75,'feather',u*.84,n+6,'fall');
     garden(fx,fy,r,'orchid',t,9+4*L);lotus('orchid',fx,fy,scale*.78,.6+u*.4,.22,t);
     for(let j=0;j<6;j++){
       const a=j*5+u*1.9,d=r*(.51+.34*sin(a)+.47*u);
       blit('feather',fx+cos(a)*d,fy+sin(a)*d+u*u*r*.3,r*.42,r*.52,a*.32)
     }
   }else if(k==='sleep'){
     blit('bubble',fx,fy,scale*2.11,scale*2.11,t*.13,.87);
     iceGuard(fx,fy,r*.79,u);
     for(let i=0;i<7;i++){
       const q=i*tau/7+t*.34;
       blit('ice',fx+sin(q)*scale*.69,fy+cos(q)*scale*.69,r*.15,r*.43,-q)
     }
     lotus('frost',fx,fy,r*.59,crest,.12,t)
   }else if(stars){
     for(let j=0;j<4;j++)orbit(fx,fy,r*(1.38-.68*crest+.24*j),t+j*.35,j%2?ice:gold,-1.3+j*.73);
     corona(fx,fy,r*(1.38-.72*crest),t,k);beam(fx,fy,r*1.21,u);
     blit('halo',fx,fy,1.5*r,1.5*r,-t*.58)
   }else if(!blue){
     const fire=k==='ember',moon=k==='moon',storm=night||moon||twin;
     if(storm&&u>.085){
       const strike=unit((u-.085)*4.5)*(.8+.2*sin(t*4));
       c.save();c.globalAlpha*=strike;
       for(let j=0;j<(night?6:4);j++){
         const a=-2.14+j*1.06;
         lightning(fx,fy,fx+cos(a)*r*1.57,fy+sin(a)*r*1.78,t*.38+j,night?'#b76bff':twin?'#9defff':'#fd94ff')
       }
       c.restore()
     }
     if(fire)inferno(fx,fy,scale*1.23,t);
     const fk=fire?'frost':key,rad=moon?.83:solar?1.24:k==='bloom'?1.15:1.06;
     const cx=moon?fx+scale*.28:fx,cy=moon?fy+scale*.33:fy;
     lotus(fk,cx,cy,r*rad*(.69+.31*easeIn),u*(twin?2.25:1.57),-.16+.076*sin(t),t);
     if(twin&&u>.238){
       const open=smooth((u-.238)*3.2);
       lotus('orchid',fx-.77*r,fy+.47*r,r*.57*open,open,.31,t+.75)
     }
     if(night&&u>.33)lightning(fx,fy-r*1.64,fx,fy,t*.55,'#ce98ff');
     if(solar)corona(fx,fy,r*1.37,-t,k)
   }
   if(detail)rain(fx,fy,r*1.68,petal,u*.85,n,'burst');
   // A moving reef frames both lower corners. Keep the face and the
   // judge/result band free from foreground petals.
   const ground=tall?H*.94:H*.955,d=min(H,W)*.62;
   blit('frond',d*.16,ground,d*1.44,d*1.13,-.06+.05*sin(t),.9);
   blit('frond',W,ground,d*1.32,d,-.37+.07*sin(t),.74);
   const decor=stars||k==='dream'||k==='sleep';
   blit('spray',d*.154,ground-d*.225,d*.96,d*.89,-.21+.075*sin(t),.86);
   blit('spray',W-d*.14,ground-d*.075,d*.62,d*.71,-.37+.07*cos(t),.67);
   const count=solar?13:decor?2:night?4:5;
   for(let i=0;i<count;i++){
     const q=seed(i*7+5),s=d*(i===0?(decor?.43:.61):.145+.242*seed(i*5+3)),side=i%3===2;
     const xx=i===0?W*.057:side?W*(1-q*.19):W*.06+d*q*.69,yy=H-(i===0?.118:i===1?.056:.12*seed(i+12))*H+sin(t+i)*10;
     const v=i%2?(solar||night?key:decor?'pearl':'orchid'):key;
     blit(v+(i%3===0?'bud':'bell'),xx,yy,s,s*(.77+.22*q),-.46+.88*q+.13*sin(t+i),i===0?.92:.81)
   }
   for(let i=0;i<11;i++){
     const h=(seed(i+5)+2-t*.081)%1,v=z*(.018+seed(i*2+5)**3*.089);
     blit('bubble',W*(i%2?.88:.015)+W*seed(i+2)*.10+12*sin(i+t),h*H,v,v,.22*sin(t+i),.74)
   }
   if(blue)reveal136(job,fx,fy,r*(tall?1.11:1.04),unit((u-.137)/.863));
   c.restore()
 }


 let idleTicket=0,idleHost=null,idleCanvas=null;
 function rest136(host){
   M.cancel(idleTicket);idleTicket=0;
   if(idleCanvas){idleCanvas.remove();idleCanvas.width=idleCanvas.height=1}
   idleHost=host;idleCanvas=null;
   if(!host)return;
   host.dataset.rest136="";
   if(M.small()||D.hidden)return;
   warm();
   const el=idleCanvas=D.createElement('canvas');el.className='drift136';el.setAttribute('aria-hidden','true');
   if(host.querySelector('figcaption'))host.querySelector('figcaption').before(el);else host.append(el);
   let last=0;
   function draw(now){
     idleTicket=0;
     if(!host.isConnected||!el.isConnected||M.fast()||M.small()||M.still()||D.hidden){rest136(null);return}
     if(!running&&now-last>=(M.tier()?32:55)&&rig&&atlas){
       const w=el.clientWidth,h=el.clientHeight;
       if(!w||!h){rest136(null);return}
       const scale=min(1.65,devicePixelRatio||1,690/max(w,h));
       M.fit(el,Math.round(w*scale),Math.round(h*scale));
       const saved=[c,W,H,T,L];last=now;
       try{
         c=el.getContext('2d');c.resetTransform();W=el.width;H=el.height;L=0;
         const t=now*.00132,wide=W/H>1.48;
         // The scene has its own clock. Only the subject can hold a fixed pose.
         ocean(t,false,false);
         const size=max(W*1.16,H*1.08),x=W*(wide?.31:.369),y=H*(wide?.41:.448);
         orbit(W*.48,H*.483,W*.437,t*.69,ice,-.46);
         orbit(W*.5,H*.522,W*.473,-t*.42,gold,.31);
         if(moving())actor(x+sin(t)*W*.018,y+cos(t)*H*.03,size,t,0,0,-.04);
         else actor(x,y,size,0,0);
         for(let j=0;j<9;j++){
           const z=(seed(j+47)+t*.073)%1;
           blit('petal',W*(.72+.25*seed(j)+.052*sin(t+j)),H*z,12+6*seed(j),22+9*seed(j),t+j,.8)
         }
         for(let i=0;i<10;i++){
           const s=4+W*.059*seed(i+82);
           blit('bubble',W*seed(i)+sin(i+t)*W*.024,((seed(i+29)+1-(t%tau)/tau)%1)*H,s,s,0,.65)
         }
         blit('frostbud',W*.08,H*.965,W*.53,W*.4,-.25+.15*sin(t));
         blit('orchidbud',W*.33,H*.982,W*.34,W*.24,.28+.12*sin(t))
       }finally{[c,W,H,T,L]=saved}
     }
     idleTicket=M.frame(draw)
   }
   idleTicket=M.frame(draw)
 }

 let stage,canvas,head,cap,meta,rail,bar,running=null,ticket=0,finishTimer=0,gainTimer=0,gainNode=null,returnTo=null;
 const view=()=>typeof G!=='undefined'?G:null;
 const timeFor=k=>['stars','blue','dawn'].includes(k)?k:k==='bloom'?'dawn':k==='twin'?'twin':'normal';
 function init(){
   if(stage)return;
   stage=D.createElement('div');stage.id='origin-stage136';stage.setAttribute('data-ink-off','');stage.setAttribute('data-no-org-sign','');
   stage.innerHTML='<div class="curtain136"><canvas aria-hidden="true"></canvas><section><small></small><h2></h2><p></p></section></div><div class="control136"><button type="button" aria-label="重播">重播</button><input type="range" min="0" max="1000" step="1" value="0" aria-label="查看演出进度"><button type="button" aria-label="关闭演出">返回 ×</button></div>';
   canvas=stage.querySelector('canvas');c=canvas.getContext('2d',{alpha:true});
   head=stage.querySelector('h2');meta=stage.querySelector('small');cap=stage.querySelector('p');
   bar=stage.querySelector('.control136');rail=bar.querySelector('input');
   const choice=D.createElement('select');choice.setAttribute('aria-label','预览复活判定');
   for(const [i,t] of takes136.entries())choice.add(new Option(t.label,String(i)));
   choice.onchange=()=>{if(!running?.demo)return;Object.assign(running,{card:'',judge:'',selfLoss:false,fail:false,auto:false},takes136[+choice.value]);bar.firstElementChild.click()};
   rail.before(choice);
   const slow=D.createElement('button');slow.type='button';slow.textContent='1×';slow.title='切换慢放';slow.setAttribute('aria-label','切换慢放');slow.className='slow136';rail.before(slow);
   slow.onclick=()=>{if(!running?.demo)return;running.slow=!running.slow;slow.textContent=running.slow?'½×':'1×';slow.setAttribute('aria-pressed',String(running.slow));bar.firstElementChild.click()};
   bar.firstElementChild.onclick=()=>{if(running){clearTimeout(finishTimer);running.start=null;M.cancel(ticket);ticket=M.frame(tick)}};
   bar.lastElementChild.onclick=()=>stop();
   rail.oninput=()=>{if(!running)return;M.cancel(ticket);ticket=0;clearTimeout(finishTimer);paint(+rail.value/1000,true)};
   stage.onclick=e=>{if(running?.demo&&!bar.contains(e.target))stop()};
   canvas.addEventListener('contextlost',()=>stop())
 }
 // The combat scheduler never awaits this visual lane. Stretch the bloom
 // around its midpoint, with one coalesced follow-up even during bursts.
 const spans136={normal:[1200,1600],twin:[1750,2250],blue:[1600,2100],stars:[2400,3000],dawn:[2800,3500]};
 const span136=key=>spans136[timeFor(key)][M.mode==='full'?1:0];
 let pending136=null;
 function finish136(job){
   if(running!==job)return;
   const next=pending136;
   stop(false);
   if(next&&view()===job.game&&!job.game?.over&&!D.hidden&&!by('battle-screen')?.classList.contains('hidden'))show(next.key,next.caption,next.opts)
 }
 function stop(restore=true){
   pending136=null;
   M.cancel(ticket);ticket=0;clearTimeout(finishTimer);
   if(!running)return;
   const paused=running.paused137;
   stage.remove();running=null;bar.hidden=true;
   if(paused)for(const a of paused)if(a.playState==='paused'&&a.effect?.target?.isConnected)a.play();
   if(c){c.resetTransform();c.clearRect(0,0,canvas.width,canvas.height)}
   if(restore&&returnTo?.isConnected)returnTo.focus({preventScroll:true});returnTo=null
 }
 function paint(u,hold=false){
   const j=running;if(!j)return;
   if(j.demo&&(hold||!j.lastRail||Math.abs(u-j.lastRail)*j.len>55||u===0)){j.lastRail=u;rail.value=String(Math.round(u*1000))}
   const alpha=(j.enter+(1-j.enter)*unit(u*12))*unit((1-u)*7);
   const opacity=hold?1:alpha;
   if(opacity!==j.alpha){stage.firstElementChild.style.opacity=String(opacity);j.alpha=opacity}
   j.lastFrame=u;
   if(!c)return;
   if(atlas&&rig&&stage.hasAttribute('data-waiting'))stage.removeAttribute('data-waiting');
   c.resetTransform();c.clearRect(0,0,canvas.width,canvas.height);
   c.setTransform(canvas.width/W,0,0,canvas.height/H,0,0);
   T=u;L=j.level=min(j.level,M.tier());
   c.save();try{if(atlas)scene(j,u);else tideLines(u*6,colors[j.key])}finally{c.restore()}
 }
 function tick(t){
   ticket=0;const j=running;
   if(!j)return;
   if(D.hidden||!stage.isConnected||!j.demo&&(view()!==j.game||by('battle-screen')?.classList.contains('hidden')))return stop(false);
   if(j.start===null){j.start=t;j.painted=0}
   const u=unit((t-j.start)/j.len/(j.slow?2:1));
   if(j.demo&&u>=1){paint(.875,true);return}
   if(u>=1)return finish136(j);
   if(j.still&&j.frozen===!!atlas&&j.fixed===!!rig){ticket=M.frame(tick);return}
   j.frozen=!!atlas;j.fixed=!!rig;
   if(j.painted&&t-j.painted<9.5){ticket=M.frame(tick);return}
   // Under sustained stalls reduce secondary particles. Keep the portrait, flower, suit and timeline intact.
   if(j.painted&&!j.still){
     const dt=t-j.painted;
     j.lag137=dt>32.5?Math.min(5,(j.lag137||0)+1):Math.max(0,(j.lag137||0)-1);
     if(j.lag137>=3)j.level=0
   }
   j.painted=t;
   try{paint(j.still?.63:j.demo?.875*u:u+.078*Math.sin(2*Math.PI*u),j.still)}catch(e){stop(false);throw e}
   ticket=M.frame(tick)
 }
 function show(key,caption,opts={}){
   const demo=!!opts.demo;
   if(D.hidden||!demo&&M.fast())return;
   endEntry();
   const weight=key==='bloom'||key==='dawn'?5:key==='blue'?4:key==='stars'?3:opts.twin?2:1;
   if(!demo&&running){
     if(running.demo)return;
     if(running.game===view()){
       if(weight>=4&&running.weight<weight){
         pending136=null // A fatal hit or limited resurrection takes priority.
       }else if(!M.small()){
         if(!pending136||weight>=pending136.weight)pending136={key,caption,opts,weight};
         return
       }else if(running.weight>weight)return;
     }
   }
   const same=running?.game===view()&&!demo&&!running?.demo;
   if(same){M.cancel(ticket);clearTimeout(finishTimer)}else stop(false);
   init();
   const still=!demo&&M.small();
   warm();
   const w=innerWidth,h=innerHeight,portraitMode=w/h<.89;
   const cw=demo?w:min(w,Math.round(h*2.22)),ch=demo?h:Math.round(h*(portraitMode?.726:weight>=3?.788:.704));
   const pixels=still?354000:M.tier()>=3?1340000:M.tier()>=2?1036800:806400;
   const ratio=min(devicePixelRatio||1,sqrt(pixels/max(1,cw*ch)),1.6);
   W=portraitMode?670:1200;H=W*ch/cw;
   M.fit(canvas,Math.round(cw*ratio),Math.round(ch*ratio));
   const name=opts.twin?'twin':key;
   const len=still?M.duration(timeFor(name)):span136(name);
   const job=running={card:opts.card||'',judge:opts.judge||'',auto:!!opts.auto,selfLoss:!!opts.selfLoss,level:M.tier(),enter:same?Number(stage.firstElementChild.style.opacity)||0:0,game:view(),key,weight,len,look:opts.look,fail:opts.fail,still,demo,twin:!!opts.twin,hp:opts.hp??4,start:demo?null:performance.now()};
   const choice=bar.querySelector('select');choice.hidden=!demo||key!=='blue';choice.value='0';bar.querySelector('.slow136').textContent='1×';bar.querySelector('.slow136').setAttribute('aria-pressed','false');
   if(demo&&key==='blue')Object.assign(job,takes136[0]);
   stage.toggleAttribute('data-waiting',!atlas||!rig);
   stage.dataset.demo=demo?'1':'0';stage.dataset.still=still?'1':'0';stage.dataset.skill=key;
   stage.style.setProperty('--tint',colors[key]);stage.style.setProperty('--cw',cw+'px');stage.style.setProperty('--ch',ch+'px');
   stage.firstElementChild.style.opacity=String(job.enter);bar.hidden=!demo;
   meta.textContent=(opts.twin?'双绽  /  ': 'JINX   /   ')+subs[name];
   head.textContent=titles[key];cap.textContent=key==='blue'&&still?(job.auto?'':(job.card||'—')+' → '+(job.judge||'—')+'　')+verdict(job):caption||'';
   const parent=opts.button?.closest('dialog[open]')||D.body;
   if(stage.parentNode!==parent)parent.append(stage);
   if(demo){
     returnTo=opts.button;bar.firstElementChild.focus({preventScroll:true});
     // Only suspend infinite cosmetic loops hidden behind a full-screen preview.
     const behind=opts.button?.closest('#hero-modal-body');
     if(behind?.getAnimations&&!behind.contains(stage)){
       const list=job.paused137=[];
       for(const a of behind.getAnimations({subtree:true})){
         if(a.playState==='running'&&a.animationName?.startsWith('uni')&&a.effect?.getTiming().iterations===Infinity){list.push(a);a.pause()}
       }
     }
     if(M.still()){paint(key==='blue'?.87:.64,true);return}
   }else finishTimer=setTimeout(()=>{if(running===job)finish136(job)},len+55);
   ticket=M.frame(tick)
 }
 function play(k,a,t,o,look){
   if(k==='gain'){
     if(M.fast()||D.hidden)return;
     const gain=by('dream136');
     if(!gain||view()?.players?.[getHumanViewIdx()]!==a)return;
     const tag=gain.querySelector('.plume136');if(!tag)return;
     clearTimeout(gainTimer);gainNode=tag;
     tag.textContent='+'+o.n+' 羽';tag.hidden=false;
     if(!M.small())tag.animate([{opacity:.6,transform:'translateY(3px)'},{opacity:1,offset:.32},{opacity:0,transform:'translateY(-12px)'}],150);
     gainTimer=setTimeout(()=>{tag.hidden=true;gainNode=null},150);return
   }
   const key=k==='rain'?o.mode:k==='dawn'&&o.formName==='绝绽'?'bloom':k;
   const txt=k==='rain'?o.modeName+(o.inTwin?'  ·  月下花信':''):k==='dream'?o.n+' 羽  ·  摸 '+o.draw+' 牌':
      k==='moon'?o.n+' 雷伤  ·  摸 '+o.draw+' 牌':k==='stars'?o.petals+' 羽  ·  '+o.n+' 穿甲伤  ·  '+o.bonusLabel:
      k==='dawn'?o.formName+'  ·  回至 '+o.n+' 血':o.ok?(o.selfLoss?'主动失重  ·  复归 1 血':'复归 1 血'):'判定未通过  ·  濒死';
   if(o.mode==='fall'&&a.hp<=0)return;
   show(key,txt,{twin:o.inTwin||o.mode==='bury',look,card:o.card,judge:o.judge,auto:o.auto,selfLoss:o.selfLoss,hp:k==='blue'?0:max(0,a.hp),fail:k==='blue'&&!o.ok})
 }
 function gallery(root,wardrobe,look){
   warm();
   const box=D.createElement('section');box.className='org-gallery gallery136';
   box.innerHTML='<header>初梦浮光 · 招式预览</header><div></div>';
   for(const k of ['dream','moon','fall','sleep','bury','ember','stars','dawn','bloom','blue','twin']){
     const b=D.createElement('button');b.type='button';b.dataset.origin=k;
     b.style.setProperty('--accent',colors[k]);
     b.textContent=k==='bloom'?'花开 · 绝绽':k==='dawn'?'花开 · 新生':titles[k];
     b.setAttribute('aria-label','预览'+b.textContent);
     b.onclick=()=>{
       const len=span136(k);
       show(k==='twin'?'ember':k,(k==='twin'?'花烬  ×  月下花信  ·  ':'')+(len/1000).toFixed(2)+' 秒',{demo:true,look:look(),button:b,twin:k==='twin',hp:k==='blue'?0:2})
     };
     box.lastElementChild.append(b)
   }
   wardrobe(box);box.querySelector('header').after(facePicker());root.firstElementChild.after(box)
 }
 function details(h,root){
   root.dataset.hero136=String(h.id);
   rest136(null);
   const art=root.querySelector('.wss-detail-portrait');
   if(!art)return;
   const el=art.querySelector('img');
   art.setAttribute('role','button');art.setAttribute('tabindex','0');art.setAttribute('aria-label','放大'+h.n+'原画');
   art.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();art.click()}};
   art.replaceChildren(el);el.loading='eager';
   if(h.id===2177&&!h.customPortraitUrl){
     art.dataset.rest136='';rest136(art);
     M.texture(fullURL,im=>{if(im&&el.isConnected&&root.dataset.hero136==='2177')el.src=im.src})
   }
 }
 let own=null,stamp='';
 function hud(p){
   let node=by('dream136');
   const isOrigin=p?.hero?.id===2177||p?.subHero?.id===2177;
   if(!isOrigin||!p?.alive||view()?.over){
     node?.remove();by('battle-screen')?.removeAttribute('data-cast136');own=null;stamp='';return
   }
   if(!node){
     node=D.createElement('div');node.id='dream136';node.setAttribute('data-ink-off','');
     node.innerHTML='<button type="button" data-ink-off><b></b><span></span><strong></strong><em></em><i></i></button><button id="face-toggle136" type="button" data-ink-off></button><small hidden class="plume136"></small>';
     by('player-hand-label').after(node);
     node.onclick=()=>{if(own)openHeroModal(2177)};
     by('face-toggle136').onclick=e=>{e.stopPropagation();chooseFace(faceMode==='live'?'still':'live')};
     reflectFace(node);
     stamp='';warm()
   }
   own=p;const h=min(4,max(0,p.hp)),m=p.customMarks?.origin_dream||0,u=p.ultState?.origin_stars,q=u?.charge||0,cd=u?.cd||0;
   const lost=max(0,p.maxHp-max(0,p.hp));
   const bonus=p.hp<=0?'濒死':lost>=5?'孤光 · 双技独立':lost>=4?'星轨 · 无限距':lost>=3?'萤火 · 首羽 +1':'已损 '+lost;
   const twin=p.twin134?'双绽就绪':'双绽未就绪',sig=[h,m,q,cd,bonus,twin].join('/');
   if(stamp===sig)return;
   stamp=sig;node.dataset.hp136=h;
   const grid=by('battle-screen');if(grid&&grid.dataset.cast136!==String(h))grid.dataset.cast136=String(h);
   node.firstElementChild.children[0].textContent='梦羽 '+m+'/8';
   node.firstElementChild.children[1].textContent=bonus;
   node.firstElementChild.children[2].textContent=twin;
   node.firstElementChild.children[3].textContent=q+'%'+(cd?' · 冷却 '+cd:'');
   node.firstElementChild.children[4].style.transform='scaleX('+unit(q/100)+')';
   const info='梦羽 '+m+'/8　'+bonus+'　'+twin+'　充能 '+q+'/100　冷却 '+cd+'　点按查看技能';
   node.firstElementChild.setAttribute('aria-label',info)
 }
 function reset(why){
   stop(false);clearTimeout(gainTimer);if(gainNode)gainNode.hidden=true;gainNode=null;
   endEntry();
   if(why==='prefs'){const art=D.querySelector('#hero-modal-body[data-hero136="2177"] .wss-detail-portrait[data-rest136],figure[data-rest136]');if(art?.clientWidth)rest136(art)}
   if(why==='match'){own=null;by('dream136')?.remove();by('battle-screen')?.removeAttribute('data-cast136');stamp=''}
   if(why==='page'||why==='hide'){
     if(canvas)canvas.width=canvas.height=1;
     rest136(null);clearAtlas136();portrait=rig=null;requested=false
   }
 }
 if(!D){
   (async()=>{
     prepare();
     const sprites=[];
     const convert=v=>{const image=v.transferToImageBitmap();sprites.push(image);return image};
     for(const [key,value] of Object.entries(atlas))atlas[key]=Array.isArray(value)?value.map(convert):convert(value);
     globalThis.postMessage({atlas},sprites);
   })().catch(()=>globalThis.postMessage(null));
   return
 }
 try{chooseFace(localStorage.getItem(faceKey),false)}catch{chooseFace('still',false)}
 addEventListener('storage',e=>{if(e.key===faceKey||e.key===null)chooseFace(e.newValue,false)});
 if(D.readyState==='loading')D.addEventListener('DOMContentLoaded',attachFace,{once:true});else attachFace();
 function anticipate136(e){
   if(!M.small()&&!atlas&&e.target.closest?.('[data-comp-id="2177"],[data-zoom-hero="2177"],[data-pick-sc="2177"],[data-slip-hid="2177"]'))warm()
 }
 D.addEventListener('pointerover',anticipate136,{passive:true});
 D.addEventListener('focusin',anticipate136,{passive:true});
 D.addEventListener('keydown',e=>{if(running?.demo&&e.key==='Escape'){e.stopImmediatePropagation();e.preventDefault();stop()}},true);
 addEventListener('resize',()=>stop(false));M.onClear(reset);
 D.addEventListener('visibilitychange',()=>{if(!D.hidden){const art=D.querySelector('#hero-modal-body[data-hero136="2177"] .wss-detail-portrait[data-rest136],figure[data-rest136]');if(by('dream136')||art)warm();if(art?.clientWidth)rest136(art)}});
 return Object.freeze({covers137:()=>!!running?.demo&&stage.isConnected,arrive,details,rest136,decorateLimit,gallery,play,warm,hud,stop,stats:()=>({face:faceMode,skill:running?.key||'',suits:running?.key==='blue'?[running.card,running.judge,verdict(running)]:null,rig:!!rig,waiting:pending136?.key||'',duration:running?.len||0,ready:!!rig&&!!atlas,sea:!!atlas,entering:!!entry,worker:!!atlas?.deep?.close,frame:!!ticket,paths:paths.size})})
})();