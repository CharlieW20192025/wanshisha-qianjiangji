/* All times are local media seconds. UI must not integrate RAF deltas to estimate a movie frame. */
window.Director90=(()=>{
 'use strict';
 const watches=new WeakMap(),stages=new Set();
 function focus(host,on){
  if(on)stages.add(host);else stages.delete(host);
  document.documentElement.toggleAttribute('data-screening',stages.size>0);
 }
 function stop(m){watches.get(m)?.()}
 function watch(m,paint){
  stop(m);
  const ctrl=new AbortController(),signal=ctrl.signal;
  let job=null,last=-1;
  const native=typeof m.requestVideoFrameCallback==='function'&&typeof m.cancelVideoFrameCallback==='function';
  function cancel(){
   if(job===null)return;
   if(native)m.cancelVideoFrameCallback(job);else cancelAnimationFrame(job);
   job=null
  }
  function notify(time,force=false){
   if(signal.aborted||m.seeking||m.readyState<2||!Number.isFinite(time))return;
   if(!force&&last===time)return;
   last=time;paint(time)
  }
  function schedule(){
   if(signal.aborted||job!==null||m.paused||m.ended||document.hidden||m.seeking)return;
   job=native?m.requestVideoFrameCallback(next):requestAnimationFrame(next)
  }
  function next(_,meta){job=null;notify(meta?.mediaTime??m.currentTime);schedule()}
  function refresh(){cancel();notify(m.currentTime,true);schedule()}
  for(const name of ['loadeddata','playing','seeked','pause','ended'])m.addEventListener(name,refresh,{signal});
  for(const name of ['seeking','emptied','error'])m.addEventListener(name,cancel,{signal});
  document.addEventListener('visibilitychange',refresh,{signal});
  const dispose=()=>{cancel();ctrl.abort();watches.delete(m)};
  watches.set(m,dispose);refresh();return dispose
 }
 function stream(m,source,preload='auto'){
  m.muted=m.defaultMuted=m.playsInline=true;
  m.setAttribute('webkit-playsinline','');m.disablePictureInPicture=true;
  m.setAttribute('aria-hidden','true');m.preload=preload;m.src=source;return m
 }
 function release(m){
  if(!m)return;
  stop(m);m.pause();m.remove();m.removeAttribute('src');m.load()
 }
 // Keep the outgoing decoded surface until the incoming frame has reached compositing.
 function handoff(host){
  let outgoing=null,id=0;
  function clear(){cancelAnimationFrame(id);release(outgoing);outgoing=null}
  function hold(movie){
   if(!movie?.isConnected||movie.readyState<2)return false;
   clear();stop(movie);movie.pause();outgoing=movie;movie.classList.add('hold90');return true
  }
  function painted(movie){
   if(!outgoing||movie.parentNode!==host||id)return;
   id=requestAnimationFrame(()=>{id=requestAnimationFrame(()=>{id=0;if(movie.parentNode===host)clear()})})
  }
  return {clear(){clear();id=0},hold(movie){const ok=hold(movie);if(ok)id=0;return ok},painted}
 }
 function subtitle(node,entry){
  const line=entry?.text||'',speaker=entry?.speaker||'';
  if(node.textContent!==line)node.textContent=line;
  if(node.dataset.speaker!==speaker)node.dataset.speaker=speaker;
  const label=line?speaker+'，'+line:'';
  if(node.getAttribute('aria-label')!==label)node.setAttribute('aria-label',label)
 }
 const drawings=[["inkRun","追过石桥"],["inkHand","藏在指尖"],["wink","数到三"],["inkWake","少了个二"],["scrollReturn","落款"],["tower","停在十一"],["snare","破翅"],["room","灯下开局"],["wager","赌一枚"],["match","跟注"],["slam","又是这对"],["ripple","杯中急浪"],["peek","红桃尖"],["realize","破绽"],["grasp","人赃俱获"],["which","哪只袖子"],["other","第二只鹤"],["hands","两手空空"],["scoop","收下了"],["origin","渡钱的来历"],["window","越过窗棂"],["keeper","第十个桥洞"],["sisters","接住你了"],["tease","留给你的门"],["chime","最后一响"],["reunion","到岸"],["coinEnd","纸鹤归来"],["white2","竹影裁春"],["glassA","霓城跃迁"],["thunder2","紫霄龙啸"],["gold1","丹凤朝阳"]];
 function gallery(key,done,portraits){
  const dialog=document.createElement('dialog');
  dialog.id='art93';dialog.dataset.ink='true';
  dialog.setAttribute('aria-label','电影原画');
  dialog.innerHTML='<header><select aria-label="选择分镜"></select><button type="button" data-h>角色原画</button><button type="button" data-x>返回</button></header><div><img decoding="async" draggable="false" alt=""><span role="status"></span></div><footer><button type="button" data-p>上一幅</button><output></output><button type="button" data-z>放大</button><button type="button" data-n>下一幅</button></footer>';
  const find=s=>dialog.querySelector(s),image=find('img'),select=find('select'),viewport=find('div'),status=find('span');
  const zoomButton=find('[data-z]'),hero=find('[data-h]');
  let serial=0,zoomed=false,legacy=false,index=0;
  drawings.forEach(([k,label],i)=>select.add(new Option((i<5?'鹤引三境':i<27?'第十二响':'天机阁')+' · '+label,i)));
  function zoom(next){
   zoomed=next;viewport.classList.toggle('zoomed',next);
   zoomButton.textContent=next?'适屏':'放大';
   if(next){viewport.scrollLeft=(viewport.scrollWidth-viewport.clientWidth)/2;viewport.scrollTop=(viewport.scrollHeight-viewport.clientHeight)/2}
  }
  async function choose(i){
   index=(i+drawings.length)%drawings.length;
   select.selectedIndex=index;
   const [id,title]=drawings[index],ticket=++serial;
   find('output').value=(index+1)+' / '+drawings.length;
   status.textContent='展卷中…';image.style.visibility='hidden';zoom(false);
   try{
    image.src='ink/stills90/'+id+'.webp';image.alt=title;
    await image.decode();
    if(ticket!==serial||!dialog.open)return;
    image.style.visibility='visible';status.textContent=''
   }catch{if(ticket===serial)status.textContent='点击重试'}
  }
  const step=n=>choose(index+n);
  find('[data-p]').onclick=()=>step(-1);find('[data-n]').onclick=()=>step(1);
  select.onchange=()=>choose(select.selectedIndex);
  find('[data-x]').onclick=()=>dialog.close();
  hero.hidden=!portraits;
  hero.onclick=()=>{legacy=true;dialog.close()};
  zoomButton.onclick=image.onclick=()=>zoom(!zoomed);
  status.onclick=()=>choose(index);
  dialog.onkeydown=e=>{
   if(e.target!==select&&['ArrowLeft','ArrowRight'].includes(e.key)){e.preventDefault();step(e.key==='ArrowLeft'?-1:1)}
  };
  let down=null;
  viewport.onpointerdown=e=>{down=zoomed?null:{x:e.clientX,y:e.clientY}};
  viewport.onpointerup=e=>{
   if(!down)return;
   const dx=e.clientX-down.x;
   if(Math.abs(dx)>65&&Math.abs(dx)>Math.abs(e.clientY-down.y)*1.5)step(dx<0?1:-1);
   down=null
  };
  dialog.onclose=()=>{serial++;image.removeAttribute('src');dialog.remove();if(legacy)portraits();else done()};
  document.body.append(dialog);dialog.showModal();
  let at=drawings.findIndex(d=>d[0]===key);
  if(at<0){
   const cuts=FilmCut90.feature.cuts,target=cuts.find(s=>s.key===key);
   let best=Infinity;
   if(target)drawings.forEach(([id],i)=>{const x=cuts.find(c=>c.key===id);if(!x)return;const diff=Math.abs(x.first-target.first);if(diff<best){best=diff;at=i}})
  }
  choose(Math.max(0,at))
 }
 return {watch,stop,stream,release,focus,handoff,subtitle,gallery}
})();