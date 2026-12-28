/* All times are local media seconds. UI must not integrate RAF deltas to estimate a movie frame. */
window.Director90=(()=>{
 'use strict';
 const watches=new WeakMap(),stages=new Set();
 // Keep source pixels on a desktop monitor. Alt+Enter toggles the full viewport.
 let fill=false
 function frameSize(){
   const w=innerWidth,h=innerHeight,pixel=Math.max(1,devicePixelRatio||1)
   for(const host of stages){
    const scale=host.id==='ritual90'&&!fill ? .773 : 1
    const width=Math.min(w*scale,h*16/9*scale,fill?Infinity:Math.max(1920/pixel,Math.min(w,h*16/9)*.60))
    host.style.setProperty('--film-width',width+'px')
    host.style.setProperty('--film-height',width*9/16+'px')
   }
 }
 addEventListener('resize',frameSize)
 addEventListener('keydown',ev=>{
   if(!stages.size||ev.repeat||ev.ctrlKey||ev.shiftKey||ev.metaKey||!ev.altKey||ev.code!=='Enter'||!matchMedia('(min-width:1100px) and (min-height:660px) and (orientation:landscape)').matches)return
   ev.preventDefault();ev.stopImmediatePropagation();fill=!fill;frameSize()
 },true)

 function focus(host,on){
  if(on)stages.add(host);else stages.delete(host);frameSize();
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
   if(native)m.cancelVideoFrameCallback(job);else Motion136.cancel(job);
   job=null
  }
  function notify(time,force=false){
   if(signal.aborted||m.seeking||m.readyState<2||!Number.isFinite(time))return;
   if(!force&&last===time)return;
   last=time;paint(time)
  }
  function schedule(){
   if(signal.aborted||job!==null||m.paused||m.ended||document.hidden||m.seeking)return;
   job=native?m.requestVideoFrameCallback(next):Motion136.frame(next)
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
  function clear(){Motion136.cancel(id);release(outgoing);outgoing=null}
  function hold(movie){
   if(!movie?.isConnected||movie.readyState<2)return false;
   clear();stop(movie);movie.pause();outgoing=movie;movie.classList.add('hold90');return true
  }
  function painted(movie){
   if(!outgoing||movie.parentNode!==host||id)return;
   // Keep the last decoded picture until the next movie can actually paint.
   let tries=0;
   function present(){
     id=0;if(movie.parentNode!==host||!outgoing)return;
     if((movie.readyState<2||movie.seeking)&&++tries<90){id=Motion136.frame(present);return}
     id=Motion136.frame(()=>{id=0;if(movie.parentNode===host)clear()})
   }
   id=Motion136.frame(present)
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
 const drawings=[["inkRun","1　追过石桥","鹤引三境","stills90/inkRun",0,""],["inkJump","1　飞跃","鹤引三境","cels90/inkJump",0,""],["inkHand","1　藏在指尖","鹤引三境","stills90/inkHand",0,""],["fling","1　脱手","鹤引三境","cels90/fling",0,""],["scrollBook","1　古卷","鹤引三境","cels90/scrollBook",0,""],["page","1　翻页","鹤引三境","cels90/page",0,""],["world","1　画里乾坤","鹤引三境","cels90/world",0,""],["scrollRiver","1　河畔","鹤引三境","cels90/scrollRiver",0,""],["scrollSlip","1　滑落","鹤引三境","cels90/scrollSlip",0,""],["inkCrane","2　鹤鸣","鹤引三境","cels90/inkCrane",0,""],["inkFly","2　踏翼","鹤引三境","cels90/inkFly",0,""],["scrollLift","2　扶稳","鹤引三境","cels90/scrollLift",0,""],["inkDeck","2　说书人","鹤引三境","cels90/inkDeck",0,""],["scrollDrop","3　入墨","鹤引三境","cels90/scrollDrop",0,""],["scrollLatch","3　封印","鹤引三境","cels90/scrollLatch",0,""],["inkDragon","3　墨龙","鹤引三境","cels90/inkDragon",0,""],["scrollLand","3　站稳","鹤引三境","cels90/scrollLand",0,""],["inkDodge","3　俯身","鹤引三境","cels90/inkDodge",0,""],["scrollRetrieve","3　取回","鹤引三境","cels90/scrollRetrieve",0,""],["wink","4　数到三","鹤引三境","stills90/wink",0,""],["inkWake","5　少了个二","鹤引三境","stills90/inkWake",0,""],["scrollReturn","5　落款","鹤引三境","stills90/scrollReturn",0,""],["prologue","1　母女","第十二响","cels90/prologue",30,"逐张绘制"],["release","1　小鹤离手","第十二响","cels90/release",30,"逐张绘制"],["snare","2　破翅","第十二响","stills90/snare",30,"逐张绘制"],["tiles","2　松瓦","第十二响","cels90/tiles",30,"逐张绘制"],["hear","2　驻足","第十二响","cels90/hear",30,"逐张绘制"],["turn","3　折返","第十二响","cels90/turn",30,"逐张绘制"],["give","3　听","第十二响","cels90/give",30,"逐张绘制"],["pry","3　纸牌为钥","第十二响","cels90/pry",30,"逐张绘制"],["grasp","4　人赃俱获","第十二响","stills90/grasp",30,"逐张绘制"],["origin","4　渡钱的来历","第十二响","stills90/origin",30,"逐张绘制"],["coinflip","5　抛钱","第十二响","cels90/coinflip",30,"逐张绘制"],["chime","5　最后一响","第十二响","stills90/chime",30,"逐张绘制"],["strike","5　钟心归位","第十二响","cels90/strike",30,"逐张绘制"],["reunion","5　到岸","第十二响","stills90/reunion",30,"逐张绘制"],["tower","1　停在十一","第十二响 · 长版画稿","stills90/tower",0,""],["foldPier","1　码头折起","第十二响 · 长版画稿","cels90/foldPier",0,""],["fuse","1　引信","第十二响 · 长版画稿","cels90/fuse",0,""],["escape","1　雨檐脱身","第十二响 · 长版画稿","cels90/escape",0,""],["clue","2　桥上追令","第十二响 · 长版画稿","cels90/clue",0,""],["ledge","2　伸手","第十二响 · 长版画稿","cels90/ledge",0,""],["catchHand","2　交握","第十二响 · 长版画稿","cels90/catchHand",0,""],["grip","2　扣紧","第十二响 · 长版画稿","cels90/grip",0,""],["awning","2　坠入雨棚","第十二响 · 长版画稿","cels90/awning",0,""],["orange","3　橘子雨","第十二响 · 长版画稿","cels90/orange",0,""],["stand","3　账算她的","第十二响 · 长版画稿","cels90/stand",0,""],["passage","3　回见啦","第十二响 · 长版画稿","cels90/passage",0,""],["shard","3　谁在喊娘","第十二响 · 长版画稿","cels90/shard",30,"分层绘制"],["cuffs","3　收铐","第十二响 · 长版画稿","cels90/cuffs",30,"分层绘制"],["terms","3　暂缓追捕","第十二响 · 长版画稿","cels90/terms",0,""],["smile","3　成交","第十二响 · 长版画稿","cels90/smile",0,""],["trail","3　金粉","第十二响 · 长版画稿","cels90/trail",0,""],["tavern","3　扑克馆","第十二响 · 长版画稿","cels90/tavern",0,""],["aisle","3　过堂","第十二响 · 长版画稿","cels90/aisle",0,""],["curtain","3　帘后","第十二响 · 长版画稿","cels90/curtain",0,""],["room","4　灯下开局","第十二响 · 长版画稿","stills90/room",0,""],["wager","4　赌一枚","第十二响 · 长版画稿","stills90/wager",0,""],["match","4　跟注","第十二响 · 长版画稿","stills90/match",0,""],["slam","4　又是这对","第十二响 · 长版画稿","stills90/slam",0,""],["ripple","4　杯中急浪","第十二响 · 长版画稿","stills90/ripple",30,"分层绘制"],["peek","5　红桃尖","第十二响 · 长版画稿","stills90/peek",30,"分层绘制"],["realize","5　破绽","第十二响 · 长版画稿","stills90/realize",30,"分层绘制"],["which","5　哪只袖子","第十二响 · 长版画稿","stills90/which",30,"分层绘制"],["other","5　第二只鹤","第十二响 · 长版画稿","stills90/other",30,"分层绘制"],["hands","6　两手空空","第十二响 · 长版画稿","stills90/hands",0,""],["scoop","6　收下了","第十二响 · 长版画稿","stills90/scoop",0,""],["uproar","6　哄堂","第十二响 · 长版画稿","cels90/uproar",0,""],["passenger","6　渡客","第十二响 · 长版画稿","cels90/passenger",0,""],["quay","6　雨埠","第十二响 · 长版画稿","cels90/quay",0,""],["deal","7　发牌","第十二响 · 长版画稿","cels90/deal",0,""],["streetPop","7　沿街","第十二响 · 长版画稿","cels90/streetPop",0,""],["audience","7　观众","第十二响 · 长版画稿","cels90/audience",0,""],["route","7　路标","第十二响 · 长版画稿","cels90/route",0,""],["stream","7　水巷","第十二响 · 长版画稿","cels90/stream",0,""],["window","7　越过窗棂","第十二响 · 长版画稿","stills90/window",0,""],["exitSteps","7　下台阶","第十二响 · 长版画稿","cels90/exitSteps",0,""],["shutter","8　掀帘","第十二响 · 长版画稿","cels90/shutter",0,""],["tokenMap","8　渡钱地图","第十二响 · 长版画稿","cels90/tokenMap",0,""],["cheat","8　障眼法","第十二响 · 长版画稿","cels90/cheat",0,""],["print","8　掌纹","第十二响 · 长版画稿","cels90/print",0,""],["crowd","9　人潮","第十二响 · 长版画稿","cels90/crowd",0,""],["boots","9　脚步","第十二响 · 长版画稿","cels90/boots",0,""],["bread","9　热饼","第十二响 · 长版画稿","cels90/bread",0,""],["keeper","10　第十个桥洞","第十二响 · 长版画稿","stills90/keeper",0,""],["water","10　涨水","第十二响 · 长版画稿","cels90/water",0,""],["fall","10　失足","第十二响 · 长版画稿","cels90/fall",0,""],["dive","10　入水","第十二响 · 长版画稿","cels90/dive",0,""],["guard","11　护航","第十二响 · 长版画稿","cels90/guard",0,""],["blade","11　刃光","第十二响 · 长版画稿","cels90/blade",0,""],["ropebow","11　弓弦","第十二响 · 长版画稿","cels90/ropebow",0,""],["gale","12　疾风","第十二响 · 长版画稿","cels90/gale",0,""],["catchRope","12　捉绳","第十二响 · 长版画稿","cels90/catchRope",0,""],["grabLine","12　抓紧","第十二响 · 长版画稿","cels90/grabLine",0,""],["fold","12　纸桥折叠","第十二响 · 长版画稿","cels90/fold",0,""],["carry","12　背负","第十二响 · 长版画稿","cels90/carry",0,""],["unfold","13　回展","第十二响 · 长版画稿","cels90/unfold",0,""],["bankDoor","13　钱庄门前","第十二响 · 长版画稿","cels90/bankDoor",0,""],["ledger","13　旧账","第十二响 · 长版画稿","cels90/ledger",0,""],["locked","13　封锁","第十二响 · 长版画稿","cels90/locked",0,""],["insert","14　锁孔","第十二响 · 长版画稿","cels90/insert",0,""],["tooth","14　锁齿","第十二响 · 长版画稿","cels90/tooth",0,""],["wheel","14　盘转","第十二响 · 长版画稿","cels90/wheel",0,""],["bored","14　候场","第十二响 · 长版画稿","cels90/bored",0,""],["four","15　四方","第十二响 · 长版画稿","cels90/four",0,""],["fill","15　满格","第十二响 · 长版画稿","cels90/fill",0,""],["amethyst","15　紫晶","第十二响 · 长版画稿","cels90/amethyst",0,""],["overwind","15　过载","第十二响 · 长版画稿","cels90/overwind",0,""],["archiveCut","16　档案","第十二响 · 长版画稿","cels90/archiveCut",0,""],["dates","16　旧日","第十二响 · 长版画稿","cels90/dates",0,""],["motherSeal","16　红印","第十二响 · 长版画稿","cels90/motherSeal",0,""],["waiting","16　守候","第十二响 · 长版画稿","cels90/waiting",0,""],["memory","17　回忆","第十二响 · 长版画稿","cels90/memory",0,""],["listNames","17　名单","第十二响 · 长版画稿","cels90/listNames",0,""],["path","17　归路","第十二响 · 长版画稿","cels90/path",0,""],["helm","17　掌舵","第十二响 · 长版画稿","cels90/helm",0,""],["stairs","17　石阶","第十二响 · 长版画稿","cels90/stairs",0,""],["ravens","18　乌鸦","第十二响 · 长版画稿","cels90/ravens",0,""],["rooftop","18　屋脊","第十二响 · 长版画稿","cels90/rooftop",0,""],["gate","18　闸口","第十二响 · 长版画稿","cels90/gate",0,""],["call","19　呼唤","第十二响 · 长版画稿","cels90/call",0,""],["landing","19　落地","第十二响 · 长版画稿","cels90/landing",0,""],["sisters","19　接住你了","第十二响 · 长版画稿","stills90/sisters",0,""],["tease","19　留给你的门","第十二响 · 长版画稿","stills90/tease",0,""],["brace","19　支撑","第十二响 · 长版画稿","cels90/brace",0,""],["knock","20　敲响","第十二响 · 长版画稿","cels90/knock",0,""],["rewind","20　回溯","第十二响 · 长版画稿","cels90/rewind",30,"分层绘制"],["bolt","20　锁栓","第十二响 · 长版画稿","cels90/bolt",0,""],["secondhit","20　再击","第十二响 · 长版画稿","cels90/secondhit",0,""],["punch","20　重拳","第十二响 · 长版画稿","cels90/punch",0,""],["dockGate","21　码头水闸","第十二响 · 长版画稿","cels90/dockGate",0,""],["flag","21　信号旗","第十二响 · 长版画稿","cels90/flag",0,""],["defend","21　守桥","第十二响 · 长版画稿","cels90/defend",0,""],["froth","21　浪涌","第十二响 · 长版画稿","cels90/froth",0,""],["chain","22　锁链","第十二响 · 长版画稿","cels90/chain",0,""],["undertow","22　暗流","第十二响 · 长版画稿","cels90/undertow",0,""],["belltown","22　城中钟楼","第十二响 · 长版画稿","cels90/belltown",0,""],["snag","22　缺口","第十二响 · 长版画稿","cels90/snag",0,""],["tether","23　系线","第十二响 · 长版画稿","cels90/tether",0,""],["impact","23　撞钟","第十二响 · 长版画稿","cels90/impact",30,"分层绘制"],["clapper","23　晨光","第十二响 · 长版画稿","cels90/clapper",0,""],["refold","24　归位","第十二响 · 长版画稿","cels90/refold",0,""],["dockFoot","24　走下船","第十二响 · 长版画稿","cels90/dockFoot",0,""],["home","24　回家","第十二响 · 长版画稿","cels90/home",0,""],["breakfast","24　证人","第十二响 · 长版画稿","cels90/breakfast",0,""],["receiptEnd","24　早餐钱","第十二响 · 长版画稿","cels90/receiptEnd",0,""],["coinEnd","24　纸鹤归来","第十二响 · 长版画稿","stills90/coinEnd",0,""],["white2","竹影裁春","天机阁 · 竹影","stills90/white2",0,""],["glassA","霓城跃迁","天机阁 · 霓城","stills90/glassA",0,""],["thunder2","紫霄龙啸","天机阁 · 雷霆","stills90/thunder2",0,""],["gold1","丹凤朝阳","天机阁 · 丹凤","stills90/gold1",0,""]];
 function gallery(key,done,portraits){
  const dialog=document.createElement('dialog');
  dialog.id='art93';dialog.dataset.ink='true';dialog.setAttribute('aria-label','电影原画');
  dialog.innerHTML='<header><select aria-label="选择分镜"></select><button type="button" data-h>角色原画</button><button type="button" data-x>返回</button></header><div><img decoding="async" draggable="false" alt=""><span role="status"></span></div><footer><button type="button" data-p>上一幅</button><output aria-live="polite"></output><button data-list type="button" hidden>逐张</button><button type="button" data-z>放大</button><button type="button" data-n>下一幅</button></footer>';
  const find=s=>dialog.querySelector(s),select=find('select'),viewport=find('div'),status=find('span'),count=find('output');
  const zoomButton=find('[data-z]'),hero=find('[data-h]'),frames=find('[data-list]');
  let serial=0,zoomed=false,legacy=false,index=0,cel=0,image=find('img'),group;
  drawings.forEach(([,label,category,,n,style],i)=>{
   if(group?.label!==category){
    group=document.createElement('optgroup');group.label=category;select.append(group)
   }
   group.append(new Option(label+(n?' · '+style+' '+n:''),String(i)));
  });
  function zoom(next){
   zoomed=next;viewport.classList.toggle('zoomed',next);
   zoomButton.textContent=next?'适屏':'放大';
   if(next){
    const css=Math.round(image.naturalWidth/Math.max(1,window.devicePixelRatio||1));
    image.style.setProperty('--native',css+'px');
    viewport.scrollLeft=(viewport.scrollWidth-viewport.clientWidth)/2;
    viewport.scrollTop=(viewport.scrollHeight-viewport.clientHeight)/2
   }
  }
  async function choose(i,num=0){
   index=(i+drawings.length)%drawings.length;select.selectedIndex=index;
   const [id,title,category,path,n,style]=drawings[index],ticket=++serial;
   cel=n&&num?((num+n-1)%n)+1:0;
   frames.hidden=!n;frames.textContent=cel?'分镜':'逐张';frames.setAttribute('aria-pressed',String(!!cel));
   frames.setAttribute('aria-label',cel?'回到整幅分镜':'逐张查看动作原画');
   count.value=cel?cel+' / '+n:index+1+' / '+drawings.length;
   status.textContent='展卷中…';
   const img=new Image();img.alt=category+' · '+title+(cel?' 第'+cel+'格':'');img.draggable=false;img.decoding='async';
   const remote92=location.hostname==='charliew20192025.github.io'&&(cel||path.startsWith('cels90/'));
   img.referrerPolicy='no-referrer';
   img.src=(remote92?'https://raw.githubusercontent.com/CharlieW20192025/wanshisha-qianjiangji/a0f141c7fde506737d91afb95aff1865d635112f/':'')+'ink/'+(cel?'cels90/'+id+'-'+String(cel).padStart(2,'0'):path)+'.webp';
   try{
    await img.decode();
    if(ticket!==serial||!dialog.open)return;
    image.replaceWith(img);image=img;image.onclick=()=>zoom(!zoomed);
    zoom(!!cel&&zoomed);
    image.style.visibility='visible';status.textContent='';
    count.title=(cel?style+' · ':'')+img.naturalWidth+' × '+img.naturalHeight;img.title=count.title;
   }catch{if(ticket===serial){image.style.visibility='hidden';status.textContent='原画未载入，点此重试'}}
  }
  const step=n=>cel?choose(index,cel+n||drawings[index][4]):choose(index+n);
  find('[data-p]').onclick=()=>step(-1);find('[data-n]').onclick=()=>step(1);
  select.onchange=()=>choose(select.selectedIndex);
  find('[data-x]').onclick=()=>dialog.close();
  hero.hidden=!portraits;hero.onclick=()=>{legacy=true;dialog.close()};
  frames.onclick=()=>choose(index,cel?0:1);zoomButton.onclick=()=>zoom(!zoomed);
  status.onclick=()=>choose(index,cel);
  dialog.onkeydown=e=>{
   if(e.target!==select&&['ArrowLeft','ArrowRight'].includes(e.key)){e.preventDefault();step(e.key==='ArrowLeft'?-1:1)}
  };
  let down=null,ignoreClick=0;
  viewport.addEventListener('click',e=>{if(performance.now()<ignoreClick){e.stopPropagation();e.preventDefault()}},true);
  viewport.onpointerdown=e=>{down=zoomed||!e.isPrimary?null:{x:e.clientX,y:e.clientY}};
  viewport.onpointercancel=()=>{down=null};
  viewport.onpointerup=e=>{
   if(!down)return;
   const dx=e.clientX-down.x;
   if(Math.abs(dx)>55&&Math.abs(dx)>Math.abs(e.clientY-down.y)*1.45){ignoreClick=performance.now()+300;step(dx<0?1:-1)}
   down=null
  };
  dialog.onclose=()=>{serial++;image.removeAttribute('src');dialog.remove();if(legacy)portraits();else done()};
  document.body.append(dialog);dialog.showModal();
  let at=drawings.findIndex(d=>d[0]===key);
  if(at<0){
   const cuts=FilmCut90.feature.cuts,target=cuts.find(s=>s.key===key);let best=Infinity;
   if(target)drawings.forEach(([id],i)=>{const x=cuts.find(c=>c.key===id);if(!x)return;const diff=Math.abs(x.first-target.first);if(diff<best){best=diff;at=i}})
  }
  choose(Math.max(0,at))
 }
 // 跨端（手机 Safari/Android + 电脑浏览器/离线版）游戏内视频直连下载引擎
 const busyDl=new WeakSet();
 function triggerNative(href,name){
  const a=document.createElement('a');a.href=href;a.download=name;a.rel='noopener';a.style.display='none';
  document.body.append(a);a.click();setTimeout(()=>a.remove(),400)
 }
 async function saveVideo(url,filename,el){
  if(el&&busyDl.has(el))return;
  const labelEl=el?.querySelector('span');
  const origText=labelEl?labelEl.textContent:(el?.textContent||'');
  const setStatus=txt=>{if(labelEl)labelEl.textContent=txt;else if(el)el.textContent=txt};
  // 本地 file:// 离线包直接触发浏览器原生下载（避免 file:// CORS 限制）
  if(location.protocol==='file:'){
   triggerNative(url,filename);
   if(el){el.classList.add('done100');setStatus('已开始保存');setTimeout(()=>{el.classList.remove('done100');setStatus(origText)},2200)}
   return
  }
  if(el){busyDl.add(el);el.classList.add('busy100');el.setAttribute('aria-busy','true');setStatus('准备下载…')}
  try{
   const res=await fetch(url,{credentials:'same-origin'});
   if(!res.ok)throw Error('HTTP '+res.status);
   const total=Number(res.headers.get('content-length'))||0;
   let blob;
   if(res.body&&typeof res.body.getReader==='function'){
    const reader=res.body.getReader(),chunks=[];let loaded=0;
    while(true){
     const {done,value}=await reader.read();
     if(done)break;
     chunks.push(value);loaded+=value.byteLength;
     if(total>0)setStatus(Math.min(99,Math.round(loaded*100/total))+'%');
     else setStatus((loaded/1048576).toFixed(1)+' MB');
    }
    blob=new Blob(chunks,{type:'video/mp4'})
   }else{
    blob=await res.blob()
   }
   // 移动端（如 iOS Safari）优先尝试系统保存/分享表，不支持则自动走标准 Blob 下载
   const isTouch=matchMedia('(pointer:coarse)').matches&&/iPhone|iPad|iPod|Android/i.test(navigator.userAgent);
   let shared=false;
   if(isTouch&&typeof File==='function'&&navigator.canShare){
    try{
     const file=new File([blob],filename,{type:'video/mp4'});
     if(navigator.canShare({files:[file]})){
      await navigator.share({files:[file],title:filename});
      shared=true
     }
    }catch(err){if(err?.name==='AbortError')shared=true}
   }
   if(!shared){
    const obj=URL.createObjectURL(blob);
    triggerNative(obj,filename);
    setTimeout(()=>URL.revokeObjectURL(obj),15000)
   }
   if(el){el.classList.add('done100');setStatus('✓ 已保存');setTimeout(()=>{el.classList.remove('done100');setStatus(origText)},2400)}
  }catch{
   // 回退至浏览器原生直链下载，保证任何环境下都能保存
   triggerNative(url,filename);
   if(el){setStatus('已唤起下载');setTimeout(()=>setStatus(origText),2200)}
  }finally{
   if(el){busyDl.delete(el);el.classList.remove('busy100');el.removeAttribute('aria-busy')}
  }
 }
 document.addEventListener('click',e=>{
  const a=e.target?.closest?.('a.pvSave8[download]');
  if(!a)return;
  e.preventDefault();e.stopPropagation();
  const url=a.getAttribute('href'),name=a.getAttribute('download')||'万界狂想曲-序章-1080p.mp4';
  saveVideo(url,name,a)
 },true);
 return {watch,stop,stream,release,focus,handoff,subtitle,gallery,saveVideo}
})();

// During a session only the foreground film owns its audio. Poster previews stay silent.
window.MeridianPV=(()=>{
 'use strict';
 const key='wss-film-size-meridian';
 let pref='auto',sound=false,owner=null;
 try{const a=localStorage.getItem(key);if(['auto','hd','eco'].includes(a))pref=a}catch{}
 const constrained=()=>!!(navigator.connection?.saveData||['slow-2g','2g','3g'].includes(navigator.connection?.effectiveType)||Motion136.tier()<=1||window.__WSS_PERF_ECO||matchMedia('(pointer:coarse)').matches);
 const lite=()=>pref==='eco'||pref==='auto'&&constrained();
 function file(name,low=lite()){
   return low?name.replace(/^(heyin-duet)\.mp4(?=\?|$)/,'$1-lite.mp4'):name
 }
 const quality=()=>lite()?'720p · 30 帧':'1080p · 60 帧';
 function select(el){
   if(!el)return;
   el.value=pref;el.onchange=()=>{
    pref=el.value;try{localStorage.setItem(key,pref)}catch{}
    document.dispatchEvent(new Event('wss-film-size'));
   }
 }
 function check(v){
  const playing=!v.muted&&v.volume>0&&!v.paused&&!v.ended&&v.isConnected&&!document.hidden;
  if(playing&&owner!==v){if(owner&&!owner.paused)owner.pause();owner=v}
  if(owner===v&&!playing)owner=null;
  document.dispatchEvent(new CustomEvent('wss-film-sound',{detail:!!owner}))
 }
 const mark=b=>{
  if(!b)return;
  b.setAttribute('aria-pressed',String(sound));
  b.setAttribute('aria-label',sound?'静音影片':'开启影片声音');
  b.title=sound?'静音影片':'开启影片声音';
  b.textContent=sound?'有声':'静音'
 };
 function attach(v,b){
  v.muted=!sound;
  mark(b);
  if(!v.hasAttribute('data-film-bound')){
   v.dataset.filmBound='1';
   for(const e of ['playing','volumechange','pause','ended','emptied','abort','error'])v.addEventListener(e,()=>check(v))
  }
  return v
 }
 function toggle(v,b){
   if(!v)return;
   sound=v.muted;v.muted=!sound;mark(b);check(v)
 }
 function fallback(v,b){sound=false;v.muted=true;mark(b);check(v)}
 function low(v){return /-lite\.mp4(?:\?|$)/.test(v.currentSrc||v.src)}
 function stride(v){return low(v)?2:1}
 document.addEventListener('visibilitychange',()=>{if(owner)check(owner)});
 return Object.freeze({file,select,quality,lite,constrained,attach,toggle,fallback,low,stride,mark,get pref(){return pref}})
})();
