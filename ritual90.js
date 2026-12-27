/* V90 · 四景。入账和回放分离，所有退出路径均归还抽奖控制权。 */
window.Ritual90=(()=>{
'use strict';
const titles=['竹影裁春','霓城跃迁','紫霄龙啸','丹凤朝阳'];
const films=['crane90.mp4','pursuit90.mp4','tempest90.mp4','phoenix90.mp4'];
const tones=['#a8ffe5','#69eaff','#daa7ff','#ffe398'];
// The four closing gestures follow the video clock, including pauses and seek.
function finale92(box,movie,index,ctl){
 const mark=document.createElement('canvas');
 mark.className='fan92';mark.setAttribute('aria-hidden','true');
 const g=mark.getContext('2d');if(!g)return ()=>{};
 box.querySelector('footer').prepend(mark);
 const grad=['#88f9d5','#62ebff','#d1aeff','#ffd76f'][index],alt=['#ffffe1','#f490ff','#7eafff','#ff866a'][index];
 const pi=Math.PI,TAU=pi*2,cs=Math.cos,sn=Math.sin;
 const pin=(v)=>Math.min(1,Math.max(0,v)),ease=v=>1-(1-pin(v))**3;
 const leaf=new Path2D('M0 0Q6 -12 25 -10L21 -7L26 -9Q17 5 0 0Z');
 const flare=new Path2D('M0 -6Q1 -1 5 0Q1 1 0 6Q-1 1 -5 0Q-1 -1 0 -6Z');
 let w=0,h=0,dpr=0,previous=-1;
 function fit(){
  const b=mark.getBoundingClientRect()
  w=b.width;h=b.height;dpr=Math.min(2,devicePixelRatio||1)
  mark.width=Math.round(w*dpr);mark.height=Math.round(h*dpr)
  previous=-1
 }
 const watch=new ResizeObserver(fit);watch.observe(mark);
 ctl.signal.addEventListener('abort',()=>watch.disconnect(),{once:true});
 function line(x,y,X,Y,color,weight){
  g.beginPath();g.moveTo(x,y);g.lineTo(X,Y);g.strokeStyle=color;g.lineWidth=weight;g.stroke()
 }
 return time=>{
  let u=pin(1-(movie.duration-time)/1.55);
  if(!u||!Number.isFinite(u)||!w||!h||previous===time||WssMotion.eco()||WssMotion.reduced())return
  previous=time;
  g.setTransform(dpr,0,0,dpr,0,0);g.clearRect(0,0,w,h);
  g.translate(w*.5,h*.64);
  let size=Math.min(1,w/590,h/120);
  g.scale(size,size);g.lineCap='round';
  let enter=ease(u*1.48),fade=pin(u*10)*(1-.4*pin((u-.76)*4))
  for(let d of [-1,1]){
   g.save();g.scale(d,1);g.translate(119,0);g.globalAlpha=fade;
   if(index===0){
    let x=155*enter;
    g.beginPath();g.moveTo(0,0);g.quadraticCurveTo(x*.5,15,x,-39*enter);g.strokeStyle=grad;g.lineWidth=1.25;g.stroke()
    for(let j=0;j<8;j++){
     let v=j/8,p=ease(3*u-v*1.6);
     g.save();g.translate(x*v,(30*(1-v)-39*enter*v)*v);
     g.rotate((j%2?-.74:1.18)*p-v*.6);g.scale(.77*p,.85*p);g.fillStyle=j%2?alt:grad;g.fill(leaf);g.restore()
    }
   }else if(index===1){
    for(let j=0;j<5;j++){
     let x=160*ease(u*1.8-j*.07),y=10*j-22;
     line(x,y,x*.18,y,x>60&&j%2?alt:grad,j===2?3:.9)
     line(x,y,x+12,y-12,grad,2)
    }
    g.globalAlpha=sn(pi*u)**2;
    for(let j=0;j<3;j++){let x=38+u*114+j*11;line(x,-26,x-20,24,'#fff',2)}
   }else if(index===2){
    for(let j=0;j<3;j++){
     g.save();g.translate(60,0);g.rotate((j%2?-1:1)*(u*3.2+j));
     g.strokeStyle=j===1?alt:grad;g.lineWidth=j===1?2:1
     g.beginPath();g.arc(0,0,enter*(26+j*8),0,pi*(1.2+.25*j));g.stroke();g.restore()
    }
    g.translate(60,0);
    for(let j=0;j<5;j++){
     const a=j*TAU/5+2.4*u,x=49*cs(a)*enter,y=49*sn(a)*enter;
     g.save();g.translate(x,y);g.fillStyle=alt;g.fill(flare);g.restore()
    }
   }else{
    for(let j=0;j<9;j++){
     const a=-1.22+.19*j+.32*(1-enter),len=(150-j*8)*ease(u*2.1-.04*j);
     g.save();g.rotate(a);g.scale(len/26,1.2-.05*j);g.fillStyle=j%2?alt:grad;g.globalAlpha=fade*(.76-j*.037);g.fill(leaf);
     line(0,0,22,-8,'#fff8cd',.55);g.restore()
    }
   }
   for(let j=0;j<10;j++){
    let v=pin(1.53*u-.045*j);
    g.globalAlpha=sn(v*pi)*fade;
    g.save();g.translate((27+j*14)*ease(v),-v*(13+j%4*20)+8*sn(j+v*TAU));g.scale(.72+.33*cs(j),1);
    g.fillStyle=j%2?alt:'#fffae0';g.fill(flare);g.restore()
   }
   g.restore()
  }
 }
}
// The video is ornamental. Every exit path resolves once so the committed result can open.
const reelVersion='race131a';
let cancel=null,prepared=null;
function release(movie){if(movie)Director90.release(movie)}
function warm(i){
 if(!films[i]||cancel||document.hidden||WssMotion.reduced()||prepared?.dataset.index===String(i)&&!prepared.error)return;
 const next=document.createElement('video');
 next.dataset.index=i;next.poster='ink/reel131-'+i+'.webp';
 release(prepared);prepared=null;
 try{Director90.stream(next,films[i]+'?v='+reelVersion,'metadata');prepared=next}
 catch{release(next)}
}
function play(i,count=0){
 if(cancel||!films[i]||document.hidden||WssMotion.reduced()){
  if(!count&&WssMotion.reduced())showToast('已启用减少动态效果，可在设置中恢复演出');
  return Promise.resolve(true)
 }
 warm(i);
 const movie=prepared,owner=PROFILE;prepared=null;
 if(!movie)return Promise.resolve(true);
 return new Promise(resolve=>{
  const box=document.createElement('dialog'),ctl=new AbortController(),signal=ctl.signal;
  let settled=false,watch,last=0,progress=performance.now(),lastGlow=-1,ever=false,retried=false;
  function finish(fast=true){
   if(settled)return;
   settled=true;clearInterval(watch);ctl.abort();cancel=null;
   try{Director90.focus(box,false);if(box.open)box.close()}catch{}
   box.remove();
   try{release(movie)}finally{resolve(fast)}
  }
  const skip=()=>finish(),fail=()=>{
   if(settled)return;
   finish();if(typeof showToast==='function')showToast(count?'演出中断，奖励已入账':'演出暂时无法加载，请稍后重试')
  };
  cancel=skip;
  try{
   box.id='ritual90';box.dataset.style=i;box.style.setProperty('--tone',tones[i]);
   box.setAttribute('aria-label',titles[i]);
   box.innerHTML='<header><strong>'+Draw89.model(i).name+'</strong><button type="button" data-no-art>跳过</button></header><div class="turn90" aria-hidden="true">'+Draw89.art(i)+'</div><footer><small>'+['史诗','传说','神话','至臻'][i]+'　·　'+(count?count+' 抽':'演出预览')+'</small><strong>'+titles[i]+'</strong><span>'+(count?'奖励已入账':'免费预览 · 不抽取奖励')+'</span></footer><div class="reel131" aria-hidden="true"></div>';
   const light=document.createElement('canvas'),meter=box.querySelector('.reel131');
   light.width=8;light.height=5;light.setAttribute('aria-hidden','true');
   const context=light.getContext('2d',{alpha:false});
   box.prepend(light,movie);document.body.append(box);
   let coda=null;
   // Embedded browsers may lack ResizeObserver or Path2D. The film must still play.
   if(window.ResizeObserver&&window.Path2D&&!WssMotion.eco()){
    try{coda=finale92(box,movie,i,ctl)}catch{}
   }
   let lastFrame=-1;
   function paint(time){
    if(settled||!box.open||movie.readyState<2||!Number.isFinite(time))return;
    if(!ever){ever=true;box.classList.add('running90')}
    if(time!==lastFrame){
     lastFrame=time;
     if(context&&Math.abs(time-lastGlow)>.25&&innerWidth<innerHeight&&!WssMotion.eco()){
      lastGlow=time;try{context.drawImage(movie,0,0,8,5)}catch{}
     }
     const dur=movie.duration;
     if(!(dur>0&&Number.isFinite(dur)))return;
     meter.style.transform='scaleX('+Math.min(1,time/dur)+')';
     const out=dur-time<1.22;
     box.classList.toggle('out90',out);
     if(out&&coda){try{coda(time)}catch{coda=null}}
    }
   }
   function attempt(){
    if(settled)return;
    const task=movie.play();if(task?.catch)task.catch(()=>{if(!settled&&movie.paused&&!movie.ended)fail()})
   }
   box.querySelector('button').addEventListener('click',skip,{signal});
   box.addEventListener('cancel',e=>{e.preventDefault();skip()},{signal});
   box.addEventListener('close',skip,{signal});
   document.addEventListener('visibilitychange',()=>{if(document.hidden)skip()},{signal});
   window.addEventListener('pagehide',skip,{signal});
   movie.addEventListener('error',fail,{signal});
   movie.addEventListener('ended',()=>finish(false),{signal});
   movie.addEventListener('playing',()=>{progress=performance.now();paint(movie.currentTime)},{signal});
   Director90.watch(movie,paint);
   box.showModal();Director90.focus(box,true);
   // Monitor the media clock, never rely on the declared length to unlock the draw.
   watch=setInterval(()=>{
    if(!box.open||PROFILE!==owner||WssMotion.reduced()||document.hidden||(count&&currentTab!=='gacha'))return skip();
    if(movie.ended)return finish(false);
    const t=movie.currentTime,now=performance.now();
    if(Math.abs(t-last)>.001){last=t;progress=now;retried=false}
    if(ever&&now-progress>400&&movie.duration>0&&movie.duration-t<.09)return finish(false);
    if(movie.paused&&ever&&now-progress>350&&!retried){retried=true;attempt()}
    if(now-progress>(ever?5000:6500))return fail();
    if(ever&&(!movie.requestVideoFrameCallback||movie.duration-t<1.32))paint(t)
   },180);
   if(movie.error)movie.load();
   attempt()
  }catch{fail()}
 })
}
return {titles,play,warm,busy:()=>!!cancel,stop(){cancel?.();release(prepared);prepared=null}}
})();
