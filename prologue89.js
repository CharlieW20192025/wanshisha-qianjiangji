/* 鹊桥追令 · 本机封面挑战与可跳章动画 */
(()=>{
'use strict';
const $=s=>document.getElementById(s),el=document.createElement('dialog');el.id='show89';
el.innerHTML='<canvas aria-label="双城画卷"></canvas><section></section>';document.body.append(el);
const cv=el.firstChild,c=cv.getContext('2d',{alpha:false}),ui=el.lastChild,TAU=Math.PI*2;
let w,h,u,dpr,t=0,last=0,frame=0,kind='',pause=false,prev=-1,press=null;
const btn=(cmd,name,cl='')=>'<button type="button" data-scene="'+cmd+'" class="'+cl+'">'+name+'</button>';
const clamp=(a,l=0,b=1)=>Math.max(l,Math.min(b,a));
function resize(){w=el.clientWidth;h=el.clientHeight;u=Math.min(w/660,h/430,1.8);const movie=kind==='film',mobile=matchMedia('(pointer:coarse)').matches;
 const limit=movie?(mobile||window.__WSS_PERF_ECO?2160:3840):1840;
 dpr=Math.min(devicePixelRatio,movie?3:1.75,limit/Math.max(w,h),Math.sqrt(8294400/Math.max(1,w*h)));cv.width=Math.round(w*dpr);cv.height=Math.round(h*dpr);c.setTransform(dpr,0,0,dpr,0,0)}
const {feature,reels:chapters,fps}=window.FilmCut90,scenes=feature.scenes;
const M=window.Motion93,R=window.Reel93;
let extended=false,buffering=false,epoch=0,loaded=-1;
const duration=()=>extended?M.total/60:feature.duration;
const currentFrame=()=>clamp(Math.floor(t*fps+.0001),0,Math.round(duration()*fps)-1);
const chapterAt=()=>extended?Math.floor(M.indexAt(currentFrame())/100):feature.at(currentFrame()).id;
// 影片直接交给浏览器合成。画布保留给互动追逐、百式版和分卷交接。
const subtitles=document.createElement('div');
subtitles.className='movieLine90';subtitles.setAttribute('aria-live','off');
el.insertBefore(subtitles,ui);
// Keep a single decoder clock across chapter boundaries on broadband.
const fullMovie109={first:0,end:scenes.length,src:'crossing90.mp4?v=pv112',start:0,stop:feature.duration};
let continuous109=false;
const chapterFiles=scenes.map((_,i)=>chapters.find(a=>i>=a.first&&i<a.end));
const transfer=Director90.handoff(el);
let sequence=null,standby=null;
function releaseHooks(m){
 m.cancelLoad?.();m.onseeked=m.onerror=m.onloadeddata=m.oncanplay=null;m.cancelLoad=null
}
function freeFilm(m){
 if(!m)return;
 releaseHooks(m);Director90.release(m)
}
function unmountSequence(next){
 const m=sequence;sequence=null;
 if(m){
  releaseHooks(m);
  if(!next||!transfer.hold(m))Director90.release(m)
 }
 if(!next)transfer.clear();
 if(standby&&standby.reel!==next){freeFilm(standby);standby=null}
}
function newFilm(reel){
 const m=document.createElement('video');
 m.reel=reel;m.className='river90';
 return Director90.stream(m,reel.src)
}
function resumeSequence(){
 const m=sequence;
 if(!m||pause||document.hidden||buffering)return;
 m.lastProgress=performance.now();
 m.play().catch(err=>{if(sequence===m&&err.name!=='AbortError')fallbackSequence(m)})
}
function fallbackSequence(m){
 if(sequence!==m||kind!=='film'||!el.open)return;
 if(m.reel===fullMovie109){continuous109=false;unmountSequence();seek(t);return}
 unmountSequence();
 loaded=-1;buffering=true;
 ui.querySelector('.buffer93').innerHTML='影片载入中断　'+btn('retry','从这里继续');
 if(!pause)toggle();reveal()
}
function prepareSequence(reel){
 return new Promise((resolve,reject)=>{
  const m=sequence=standby?.reel===reel&&!standby.error?standby:newFilm(reel);
  if(m!==standby)freeFilm(standby);standby=null;
  let ready=false;
  const deadline=setTimeout(()=>{if(!ready)reject()},18000);
  m.cancelLoad=()=>{clearTimeout(deadline);resolve()};
  m.onerror=()=>{clearTimeout(deadline);if(!ready)reject();else fallbackSequence(m)};
  let positioned=false;
  function decoded(){
   if(ready||m!==sequence||m.seeking||m.readyState<2)return;
   if(!positioned){
    positioned=true;
    const offset=clamp(t-reel.start,0,reel.stop-reel.start-1/fps);
    if(Math.abs(m.currentTime-offset)>.002){m.currentTime=offset;return}
   }
   ready=true;clearTimeout(deadline);m.onloadeddata=m.onseeked=m.oncanplay=null;
   Director90.watch(m,time=>{if(m===sequence)film(reel.start+time)});
   resolve()
  }
  m.onloadeddata=m.onseeked=m.oncanplay=decoded;
  if(m.readyState>=2)m.onloadeddata()
 })
}
function film(time=t){
 if(buffering||!el.open||kind!=='film')return;
 if(extended){
  c.save();R.extended(c,w,h,currentFrame());c.restore();return
 }
 if(!sequence||sequence.seeking||sequence.readyState<2)return;
 if(sequence.parentNode!==el)el.insertBefore(sequence,subtitles);
 transfer.painted(sequence);
 const fr=clamp(Math.floor(time*fps+.0001),0,feature.frames-1),scene=feature.at(fr);
 if(prev!==scene.id){prev=scene.id;$('filmPick89').value=prev}
 const line=feature.cue(fr,scene);
 if(subtitles.textContent!==(line?.text||'')||subtitles.dataset.speaker!==(line?.speaker||'')){
  Director90.subtitle(subtitles,line);
  $('dialogue89').textContent=line?.text||'';$('speaker89').textContent=line?.speaker||''
 }
}
const bar=()=>'<div class="story89">'+btn('leave','返回封面')+(kind==='film'?btn('edition',extended?'剧情版':'百式长篇')+btn('art','原画')+(extended?'':'<a class="pvSave8" href="crossing-film.mp4?v=pv112" download="万界狂想曲·第十二响-2分42秒完整剧场版1080p.mp4" title="下载《第十二响》2分42秒完整剧场版 · 1080p 中文字幕 MP4" aria-label="下载《第十二响》到本地"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3v12m-5-5 5 5 5-5M4 15v5h16v-5"/></svg><span>下载本地</span></a>'):btn('menu','选关'))+btn('pause','暂停')+'</div>';
let hideControls;
function reveal(on=true){
 clearTimeout(hideControls);el.classList.toggle('chrome89',on);
 if(on&&!pause)hideControls=setTimeout(()=>{if(!pause)el.classList.remove('chrome89')},3400)
}
function showFilm(index=0,long=false){
 const net=navigator.connection;
 continuous109=!long&&navigator.onLine&&!net?.saveData&&!matchMedia('(pointer:coarse)').matches&&(!net?.effectiveType||net.effectiveType==='4g');
 unmountSequence();Director90.focus(el,true);Director90.subtitle(subtitles,null);kind='film';extended=long;loaded=-1;resize();el.classList.remove('stopped89');el.classList.add('cinema89');prev=-1;pause=false;
 const titles=extended?M.names:scenes.map(row=>row.title);
 ui.innerHTML=bar()+'<div class="seats89"><select aria-label="绘卷选章" id="filmPick89">'+titles.map((s,i)=>'<option value="'+i+'">'+(i+1)+'　'+s+'</option>').join('')+'</select></div><div class="storyline89"><b id="speaker89"></b><p id="dialogue89"></p><div>'+btn('back','↶ 5 秒')+btn('prevFrame','上一格','frame93')+btn('nextFrame','下一格','frame93')+btn('next','5 秒 ↷')+'</div></div><div class="buffer93" role="status"></div>';
 PvGifts90.begin('epic',extended?'long':'cut8',duration(),seek);
 reveal();seek(extended?M.chapter(index)/60:scenes[index].first/fps)
}
function toggle(){
 if(!['film','run'].includes(kind))return;pause=!pause;last=0;
 if(sequence){if(pause)sequence.pause();else resumeSequence()}
 if(!pause&&!frame)frame=Motion136.frame(tick);
 ui.querySelector('[data-scene="pause"]').textContent=pause?'继续':'暂停';
 el.classList.toggle('stopped89',pause);if(kind==='film')reveal(pause)
}
function tick(now){
 frame=0;if(!el.open||pause||kind==='result')return;
 frame=Motion136.frame(tick);
 if(document.hidden||buffering)return;
 if(last&&now-last<(window.__WSS_PERF_ECO||Motion136.tier()===0||kind==='select'?31:12))return;
 const before=t;
 if(sequence){
  const {start,stop,end}=sequence.reel;
  if(!standby&&t>stop-(navigator.connection?.saveData?3:Motion136.tier()<2?5:12)&&chapterFiles[end])standby=newFilm(chapterFiles[end]);
  if(!sequence.seeking){
   t=sequence.ended?stop:Math.max(t,Math.min(stop,start+sequence.currentTime));
   if(t<stop&&(sequence.reel===fullMovie109||chapterFiles[chapterAt()]===sequence.reel))loaded=chapterAt();
   if(t>before)sequence.lastProgress=now;
  }
  if(now-(sequence.lastProgress??now)>12000)return fallbackSequence(sequence)
 }else t+=last?(kind==='film'?(now-last)/1000:Math.min(.09,(now-last)/1000)):0;
 last=now;
 if(kind==='film'){
  // A phone may decode an entire stretch while the rendering thread is busy.
  // Only credit a long interval when the decoder actually played it without seeking.
  if(sequence&&t-before>.351){
   const spans=sequence.played,offset=sequence.reel.start;
   for(let i=0;i<spans.length;i++){
    let a=Math.max(before,offset+spans.start(i)),b=Math.min(t,offset+spans.end(i));
    for(;a<b;a+=.3)PvGifts90.advance(a,Math.min(b,a+.3))
   }
  }else PvGifts90.advance(before,t)
 }
 if(kind==='film'){if(t>=duration()-.000001)el.close();else if(chapterAt()!==loaded)seek(t);else if(!sequence)film()}
}
function open(movie){
 if(el.open||!$('title-splash-screen')?.matches('.classic-open:not(.title-hidden,.title-exiting)'))return;
 el.showModal();window.syncChase89?.();resize();el.classList.remove('stopped89');showFilm(0,movie==='long');
 Motion136.cancel(frame);frame=Motion136.frame(tick)
}
$('chase89').onclick=()=>window.LanternPlay?.open('chase');$('epic89').onclick=()=>open(true);
const deepLink=new URL(location.href).searchParams.get('pv');
if(['12','100'].includes(deepLink))window.addEventListener('load',()=>{if(!$('title-splash-screen')?.classList.contains('title-hidden'))open(deepLink==='100'?'long':true)},{once:true});
el.onclose=()=>{if(el.classList.contains('lampArcade')||!kind)return;Director90.focus(el,false);Director90.subtitle(subtitles,null);unmountSequence();if(kind==='film')PvGifts90.finish();epoch++;buffering=false;loaded=-1;R.clear();clearTimeout(hideControls);el.classList.remove('chrome89','cinema89','stopped89');Motion136.cancel(frame);press=null;kind='';window.syncChase89?.()};
function jump(step){reveal();if(t+step>=duration()&&!pause)toggle();seek(t+step)}
function stepFrame(n){if(!pause)toggle();reveal();seek((currentFrame()+n+.15)/fps)}
function seek(n){
 if(kind!=='film')return;
 last=0;t=clamp(n,0,duration()-1/60);
 const ch=chapterAt();$('filmPick89').value=ch;
 const reel=!extended&&(continuous109?fullMovie109:chapterFiles[ch]);
 if(!buffering&&(loaded===ch||sequence&&sequence.reel===reel)){
  if(sequence){loaded=ch;sequence.currentTime=t-reel.start;sequence.lastProgress=performance.now()}
  film();return
 }
 unmountSequence(reel);
 const token=++epoch,status=ui.querySelector('.buffer93');
 loaded=-1;buffering=true;status.textContent='';
 const hint=setTimeout(()=>{if(token===epoch&&buffering)status.textContent='绘卷载入中…'},420);
 const task=reel?prepareSequence(reel):R.preload(ch,extended);
 task.finally(()=>clearTimeout(hint)).then(()=>{
  if(token!==epoch||!el.open)return;
  loaded=ch;last=0;buffering=false;status.textContent='';if(sequence){sequence.lastProgress=performance.now();resumeSequence()}film();if(el.classList.contains('chrome89'))reveal()
 },()=>{
  if(token!==epoch||!el.open)return;
  if(reel===fullMovie109){continuous109=false;unmountSequence();seek(t);return}
  unmountSequence();status.innerHTML='画面加载失败　'+btn('retry','重试');if(!pause)toggle();reveal()
 })
}
ui.onclick=e=>{
 if(kind!=='film')return;
 if(kind==='film')reveal();const cmd=e.target.closest('[data-scene]')?.dataset.scene;if(!cmd)return;
 if(kind==='film'){
  if(cmd==='art'){
   const resume=!pause;if(resume)toggle();
   const done=()=>{
    if(!el.open||kind!=='film')return;
    if(resume&&pause&&!document.hidden)toggle();
    reveal()
   };
   const actors=()=>R.gallery(extended?chapterAt():R.shotCast[chapterAt()][0],done);
   if(extended)actors();else Director90.gallery(feature.shotAt(currentFrame()).key,done,actors);
   return
  }
  if(cmd==='edition')return showFilm(0,!extended);
  if(cmd==='retry')return seek(t);
  if(cmd==='prevFrame'||cmd==='nextFrame')return stepFrame(cmd==='prevFrame'?-1:1)
 }
 if(cmd==='pause')return toggle();

 if(cmd==='next'||cmd==='back')return jump(cmd==='next'?5:-5);
 el.classList.remove('stopped89');
 if(cmd==='leave')return el.close();
};
ui.onchange=e=>{
 const a=e.target;if(a.id==='filmPick89'){
  reveal();a.blur();return seek(extended?M.chapter(+a.value)/60:scenes[+a.value].first/fps)
 }
};
cv.onpointerdown=e=>{if(kind!=="film")return;press=true;cv.setPointerCapture(e.pointerId)};
cv.onpointerup=e=>{if(press&&kind==="film"){press=null;reveal(!el.classList.contains("chrome89"))}};
cv.onpointercancel=()=>press=null;
window.addEventListener('keydown',e=>{
 if(kind!=='film'||!el.open||document.getElementById('album891')?.open||document.getElementById('art93')?.open)return;e.stopImmediatePropagation();if(kind==='film'&&e.key==='Tab')reveal();
 if(e.target.matches('select,input')||e.key==='Escape'||e.key==='Tab'||e.isComposing||e.ctrlKey||e.altKey||e.metaKey)return;
 const code=Keys90.translate(kind==='film'?'pv':'chase',e.code);
 if(kind==='film'&&['Comma','Period'].includes(code)){e.preventDefault();stepFrame(code==='Comma'?-1:1);return}
 if(kind==='film'&&['ArrowLeft','ArrowRight'].includes(code)){e.preventDefault();if(!e.repeat)jump(code==='ArrowLeft'?-5:5);return}
 if(code==='Space'||code==='KeyP'){e.preventDefault();if(!e.repeat)toggle()}
},true);
document.addEventListener('visibilitychange',()=>{if(el.open&&document.hidden&&!pause)toggle()});
window.addEventListener('resize',()=>{if(el.open&&kind==='film'){resize();film()}});
})();
