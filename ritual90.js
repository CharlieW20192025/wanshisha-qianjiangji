/* V90 · 四景。入账和回放分离，所有退出路径均归还抽奖控制权。 */
window.Ritual90=(()=>{
'use strict';
const titles=['竹影裁春','霓城跃迁','紫霄龙啸','丹凤朝阳'];
const films=['crane90.mp4','pursuit90.mp4','tempest90.mp4','phoenix90.mp4'];
const tones=['#a8ffe5','#69eaff','#daa7ff','#ffe398'];
let cancel=null,prepared=null;
function release(movie){
 if(!movie)return;
 movie.pause();movie.removeAttribute('src');movie.load();movie.remove()
}
function warm(i){
 if(!films[i]||cancel||document.hidden||WssMotion.reduced()||prepared?.dataset.index===String(i))return;
 release(prepared);
 const movie=prepared=document.createElement('video');
 movie.playsInline=true;movie.setAttribute('webkit-playsinline','');
 movie.preload='metadata';movie.dataset.index=i;movie.muted=movie.defaultMuted=true;
 movie.disablePictureInPicture=true;movie.src=films[i];
}
function play(i,count=0){
 if(cancel||!films[i]||WssMotion.reduced()||document.hidden)return Promise.resolve(true);
 warm(i);
 const movie=prepared,owner=PROFILE;prepared=null;
 return new Promise(resolve=>{
  const box=document.createElement('dialog');
  box.id='ritual90';box.dataset.style=i;box.style.setProperty('--tone',tones[i]);box.setAttribute('aria-label',titles[i]);
  box.innerHTML='<header><strong>'+Draw89.model(i).name+'</strong><button type="button">跳过</button></header><div class="turn90" aria-hidden="true">'+Draw89.art(i)+'</div><footer><small>'+['史诗','传说','神话','至臻'][i]+'　·　'+(count?count+' 抽':'演出预览')+'</small><strong>'+titles[i]+'</strong><span>'+(count?'奖励已入账':'免费预览 · 不抽取奖励')+'</span></footer>';
  const light=document.createElement('canvas');
  light.width=8;light.height=5;light.setAttribute('aria-hidden','true');
  const context=light.getContext('2d',{alpha:false});
  box.prepend(light,movie);document.body.append(box);
  function reflect(){
   if(!context||box.clientWidth>box.clientHeight||movie.readyState<2||WssMotion.eco())return;
   context.drawImage(movie,0,0,8,5)
  }
  let settled=false,last=0,progress=performance.now(),watch;
  const ctl=new AbortController(),signal=ctl.signal;
  function finish(fast=true){
   if(settled)return;
   settled=true;cancel=null;clearInterval(watch);ctl.abort();
   if(box.open)box.close();box.remove();release(movie);resolve(fast)
  }
  const skip=()=>finish(),fail=()=>{
   if(settled)return;
   finish();if(typeof showToast==='function')showToast(count?'演出加载中断，奖励已保存':'演出暂时无法加载，请稍后再试')
  };
  cancel=skip;
  document.addEventListener('visibilitychange',()=>{if(document.hidden)skip()},{signal});
  window.addEventListener('pagehide',skip,{signal});
  box.querySelector('button').onclick=skip;
  box.oncancel=e=>{e.preventDefault();skip()};
  box.onclose=skip;
  movie.addEventListener('error',fail,{signal});
  movie.addEventListener('ended',()=>finish(false),{signal});
  movie.addEventListener('playing',()=>{reflect();box.classList.add('running90')},{signal});
  movie.addEventListener('timeupdate',()=>{
   if(movie.duration-movie.currentTime<1.55)box.classList.add('out90');
  },{signal});
  // Some embedded browsers interrupt inline playback without emitting an ended event.
  watch=setInterval(()=>{
   if(!box.open||PROFILE!==owner||WssMotion.reduced()||(count&&currentTab!=='gacha'))return skip();
   if(movie.ended)return finish(false);
   if(movie.currentTime!==last){last=movie.currentTime;progress=performance.now();reflect()}
   if(performance.now()-progress>6500)fail()
  },240);
  try{
   box.showModal();
   if(movie.error)movie.load();
   movie.play().catch(fail)
  }catch{fail()}
 })
}
return {titles,play,warm,stop(){cancel?.();release(prepared);prepared=null}}
})();
