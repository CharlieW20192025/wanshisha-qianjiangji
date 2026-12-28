/* 双城追逐 & 追鹤令 · use the existing full-screen stage without running the film clock. */
window.LanternPlay=(()=>{
'use strict';
const K=LanternKit,{R,clamp,icon,token,button:btn,ib,$}=K,A=LanternArt;
const el=$('show89'),cv=el.querySelector('canvas'),ui=el.querySelector('section'),c=cv.getContext('2d');
const touch=matchMedia('(pointer: coarse)'),isOpen=()=>el.open&&el.classList.contains('lampArcade');
let type='chase',opts={},mode='',owner='',s=null,w=0,h=0,raf=0,prev=0,debt=0,hudAt=-1;
let daily=false,lastEvent=null,cache={},playback=null,speed=1,idx=0,resume=0,tap=null,afterClose=null,asked=false,modal=null;
const race=()=>type==='chase',name=()=>race()?'双城追逐':'追鹤令',key=()=> 'wss_lantern_replay1_'+owner+'_'+type;
const num=(a,b)=>Number.isInteger(a)&&a>=0&&a<=b;
window.Credit89?.watch?.('chase relay',()=>{
 if(!isOpen()||!s||mode==='menu')return null;
 return mode==='run'&&!playback&&owner===K.profile()?type:''
});
function getReplay(){
 const p=K.read(key());if(!p.opts||!num(p.step,120*86400)||!Array.isArray(p.actions)||!p.actions.length||p.actions.length>6000)return null;
 let last=-1;for(const row of p.actions){
  if(!Array.isArray(row)||!num(row[0],p.step)||row[0]<last||typeof row[1]!=='string')return null;last=row[0]
 }
 return p
}
// Simulation still advances at 120 Hz. Only the backing store and decorative effects adapt.
const precise=matchMedia('(pointer: fine)');
const mobile=()=>touch.matches||!precise.matches&&navigator.maxTouchPoints>0&&Math.min(innerWidth,innerHeight)<=800;
let quality=0,windowMs=0,samples=0,bad=0,stable=0,lastAdjust=-Infinity,until=0,lastEco=false;
function tune(reset=false){
 windowMs=samples=bad=stable=until=0;
 if(reset){quality=0;lastAdjust=-Infinity}
}
function pace(ms,now,eco){
 if(!mobile()||ms<=0||ms>350)return;
 windowMs+=ms;samples++;if(ms>(eco?42:24))bad++;
 if(windowMs<1250)return;
 const slow=bad>samples*.21||windowMs/samples>(eco?37:22);
 stable=bad<=samples*.06&&windowMs/samples<=(eco?34:18.2)?stable+windowMs:0;
 const next=slow?Math.min(3,quality+1):stable>11500?Math.max(0,quality-1):quality;
 if(next!==quality&&now-lastAdjust>2400){
  quality=next;lastAdjust=now;stable=0;resize(false)
 }
 windowMs=samples=bad=0
}
function resize(paint=true){
 if(!isOpen())return;
 w=Math.max(1,el.clientWidth);h=Math.max(1,el.clientHeight);
 const eco=lastEco=K.lean(),phone=mobile(),level=phone?quality:0;
 const cap=phone?(eco?[1.15,1.08,1,.94]:[1.75,1.48,1.24,1])[level]:(eco?1.15:2.5);
 const pixels=phone?(eco?510000:890000)*[1,.79,.62,.51][level]:(eco?1520000:3600000);
 const length=phone?(eco?1220:1660):(eco?1550:2400);
 const d=Math.min(devicePixelRatio||1,cap,length/Math.max(w,h),Math.sqrt(pixels/(w*h)));
 const cw=Math.max(1,Math.round(w*d)),ch=Math.max(1,Math.round(h*d));
 if(cv.width!==cw)cv.width=cw;
 if(cv.height!==ch)cv.height=ch;
 c.setTransform(cw/w,0,0,ch/h,0,0);
 c.imageSmoothingEnabled=true;c.imageSmoothingQuality='low';
 A.viewport?.(phone,level,eco);
 until=0;
 if(paint&&s&&mode!=='menu')A.frame(c,w,h,s)
}
function stop(){
 clearMouse();
 (globalThis.Motion136?.cancel||cancelAnimationFrame)(raf);raf=0;prev=0;tap=null;modal=null;
}
function close(next=null){
 if(!isOpen())return;stop();afterClose=next;el.close()
}
function garden(){close(()=>window.LanternGarden?.open())}
function film(){close(()=>$('epic89').click())}
function open(which='chase',index){
 if(which==='garden'){if(isOpen())garden();else window.LanternGarden?.open();return}
 if(el.open||!$('title-splash-screen').matches('.classic-open:not(.title-hidden,.title-exiting)'))return;
 type=which==='relay'?'relay':'chase';owner=K.profile();opts=race()?{...K.book().race,seed:0}:{track:K.book().mode};
 if(num(index,3))opts.track=index;
 el.classList.remove('stopped89','chrome89','cinema89');
 el.classList.add('lampArcade');el.dataset.game=type;el.setAttribute('aria-label',name());
 el.showModal();window.syncChase89?.();resize();menu()
}
function menu(){
 stop();s=null;mode='menu';playback=null;resume=0;A.release?.();
 el.dataset.state=mode;ui.innerHTML='';cache={};
 if(owner!==K.profile())return close();
 K.preload(type,opts.track);
 LanternMenu.render({ui,type,opts,onStart:(o,d)=>start(o||opts,!!d),onExit:()=>close(),onGarden:garden,onFilm:film,
  onReplay:getReplay()?replay:null});
}
function replay(){
 const p=getReplay();if(p)start(p.opts,false,p)
}
function start(o=opts,day=false,p=null){
 if(!isOpen()||owner!==K.profile())return close();
 stop();playback=p;idx=0;speed=1;daily=day;resume=0;debt=0;prev=0;hudAt=-1;lastEvent=null;cache={};asked=false;tune(true);
 s=race()?R.initRace(o):R.initRelay(o);mode='run';el.dataset.state=mode;
 if(!p&&!day&&(!race()||!s.opts.seed)){
  opts={...s.opts};
  if(race())K.book().race={...opts};else K.book().mode=opts.track;
  K.commit()
 }
 K.preload(type,s.track);
 el.style.setProperty('--lampColor',R.routes[s.track].color);
 hud();cv.tabIndex=-1;cv.focus({preventScroll:true});resize();refresh(true);K.sfx('click');raf=(globalThis.Motion136?.frame||requestAnimationFrame)(loop)
}
function actionButton(cmd,svg,title,key,sub){
 return btn(cmd,icon(svg)+'<span><b>'+title+'</b><small id="la-'+cmd+'">'+sub+'</small></span><kbd>'+key+'</kbd>','lampAct','aria-label="'+title+'"')
}
function keyLabel(k){
 const raw=window.Keys90?.binding?.(type,k)||k;
 return ({Space:'空格',ArrowRight:'→',ArrowUp:'↑',ArrowDown:'↓',ArrowLeft:'←'})[raw]||raw.replace(/^(Digit|Key)/,'')
}
function hud(){
 const title=race()?R.routes[s.track].name:R.courses[s.track].name;
 const header='<div class="lampHud"><header>'+
   '<div class="laLeading">'+ib('leave','back','返回封面')+'<div class="laScore"><span id="la-life"></span><b id="la-score">0</b><small>分</small></div></div>'+
   '<div class="laWhere"><b id="la-title">'+title+'</b><span id="la-target"></span><div><i id="la-route"></i></div></div>'+
   '<div class="laTrailing"><div class="laTime">'+icon('time')+'<b id="la-time"></b></div>'+ib('pause','pause','暂停')+'</div></header>'+
   '<div class="laSide"><span id="la-streak"></span><span id="la-wards"></span></div>'+
   '<div class="laBoss" data-lamp-off id="la-boss"><b id="la-beast"></b><div><i id="la-hp"></i></div></div>'+
   '<div class="laCoach" id="la-coach" data-lamp-off></div><div class="laPulse" id="la-pulse" role="status"></div>';
 let controls;
 if(playback)controls='<div class="laView"><b>'+icon('replay')+' 上一局回放</b>'+btn('rate','1 倍')+btn('menu','退出回放')+'</div>';
 else if(race())controls='<div class="laPads">'+
  actionButton('up','up','跳跃',keyLabel('KeyW'),touch.matches?'再按二跳':'左键 · 可二跳')+actionButton('down','down','下滑',keyLabel('KeyS'),touch.matches?'空中速降':'右键 · 速降')+
  actionButton('swap','swap','换位',keyLabel('KeyE'),'突进破门')+actionButton('power','power','合击',keyLabel('Space'),'0 / 4')+'</div>';
 else controls='<div class="laPads laRelay">'+actionButton('jump','up','跃起',keyLabel('KeyA'),touch.matches?'金鹤 · 地障':'左键 · '+keyLabel('ArrowLeft'))+
  actionButton('pair','power','合击',keyLabel('Space'),'紫阵双人')+actionButton('shot','aim','射击',keyLabel('KeyD'),touch.matches?'赤印 · 双靶':'右键 · '+keyLabel('ArrowRight'))+'</div>';
 ui.innerHTML=(header+controls+'<div class="laCash" id="la-cash" data-lamp-off>'+btn('cash',icon('check')+' 达标结算')+'</div></div>').replace(/<button /g,mobile()?'<button data-no-art ':'<button ');
 for(const item of ui.querySelectorAll('[id^="la-"]'))cache[item.id.slice(3)]=item;
 for(const item of ui.querySelectorAll('button[data-scene]'))cache['btn'+item.dataset.scene]=item;
 // Keep the HUD tree stable. The main game observes inserted nodes and [hidden] on its panels.
 for(const k of ['streak','wards','target','coach','pulse','beast']){
  if(cache[k]&&!cache[k].firstChild)cache[k].append(document.createTextNode(''))
 }
 cache.life.innerHTML=(token(5)+'<i class="laEmpty">'+icon('heart')+'</i>').repeat(race()?4:3)+token(6);
 cache.hearts=Array.from(cache.life.children);
}
// Reassigning hidden/class on the same nodes invalidated the lobby's :has() selectors.
function str(id,value){
 const target=cache[id],text=String(value);
 if(!target||target.textContent===text)return;
 const node=target.firstChild;
 if(node?.nodeType===3&&!node.nextSibling)node.data=text;
 else target.textContent=text
}
function visible(target,on){
 if(target&&target.hasAttribute('data-lamp-off')===!!on)target.toggleAttribute('data-lamp-off',!on)
}
function progress(id,x){
 const node=cache[id],scale=clamp(x);
 if(!node||node._value===scale)return;
 // The bar spans about 200 CSS px. Only repaint for a visible change.
 if(id==='route'&&scale!==1&&Math.abs(node._value-scale)<.0025)return;
 node._value=scale;node.style.transform='scaleX('+scale.toFixed(4)+')'
}
function life(){
 const shield=!!s.shield,key=s.life+'-'+shield;
 if(cache.life.dataset.status===key)return;
 cache.life.dataset.status=key;
 const list=cache.hearts;
 for(let i=0;i<list.length-1;i+=2){visible(list[i],i/2<s.life);visible(list[i+1],i/2>=s.life)}
 visible(list.at(-1),shield)
}
function coaching(){
 const obj=race()?s.obstacles.find(o=>!o.done):s.notes[0];
 const kind=obj?.kind,t=s.t,d=obj?obj.time-t:5;
 let msg='',ready=false,aim='',sub='';
 if(s.done)return;
 if(race()){
  if(kind==='f'&&d<2.45)msg='跃起走高路得双倍 · 下滑走低路拿补给';
  else if(d<1.57&&kind){
   let key=(kind==='m'&&s.swapReady>obj.time)?'x':kind;
   aim=({u:'up',d:'down',m:'swap',x:'up'})[key];
   const isDouble=key==='x'&&R.isFlying(s);
   const timing=key==='u'?.41:key==='d'?.29:key==='m'?.27:isDouble?.255:.61;
   ready=d<timing+.174&&d>timing-.19;
   msg=(key==='x'&&isDouble?'再跳一次':R.cues[key]);
   sub=key==='m'?'可用二跳':ready?'现在':d>timing+.174?'准备':'';
   const enough=key==='d'?s.slideTo>obj.time:R.height(s,obj.time)>(key==='u'?.31:1.33);
   if(enough||s.swapAt+.76>obj.time){
    msg=s.swapAt+.76>obj.time?'换位突进':key==='d'?'滑行中':key==='u'?'跃起中':'二段跳';
    sub='';ready=false;aim=''
   }else if(isDouble&&s.boostAt>=s.jumpAt){
    msg=s.swapReady<=t?'换位补救':s.power===4?'合击补救':'等待落地';
    sub='';ready=d<.6&&s.swapReady<=t;aim='swap'
   }
  }else if(t<1.32)msg=touch.matches?'上滑跳跃 · 下滑闪避 · 右滑换位':'左键跳跃 · 右键下滑 · '+keyLabel('KeyE')+' 换位破门';
  else if(s.power===4&&!R.isPowered(s)&&!aim)msg='合击已就绪'
 }else if(obj){
  const list=R.relayWindows(obj);
  const i=list.findIndex((_,j)=>obj.inputs[j]===undefined);
  if(i<0){msg='锁定';ready=true}
  else{
   const part=list[i];aim=kind==='b'?'pair':part[0];ready=Math.abs(d-part[1])<=part[2];
   msg=R.relayCues[kind];sub=kind==='r'?(i?'再射一次':'第一发'):aim==='pair'?'合击':aim==='jump'?'跃起':'射击'
  }
 }
 const show=msg&&(!race()||K.book().showHints||['f','m','x'].includes(kind));
 visible(cache.coach,show);
 if(show){cache.coach.classList.toggle('hot',ready);str('coach',msg+(sub?'  ·  '+sub:''))}
 for(const cmd of ['up','down','swap','jump','pair','shot'])cache['btn'+cmd]?.classList.toggle('aim',ready&&cmd===aim)
}
function eventUpdate(){
 if(!s.events.length)return;
 const start=lastEvent?s.events.lastIndexOf(lastEvent)+1:0;
 for(let j=start;j<s.events.length;j++){
  const e=s.events[j];
  if(!playback||speed===1)K.sfx(e.perfect?'perfect':e.type,e.type==='star'?.76:1);
  if(['fork','miss','guard','swap','warn','perk','power','victory','boss','charged','route'].includes(e.type)){
   cache.pulse.dataset.kind=e.type;cache.pulse.dataset.at=e.t;
   str('pulse',e.msg);if(!cache.pulse.classList.contains('visible'))cache.pulse.classList.add('visible')
  }
 }
 lastEvent=s.events.at(-1);
 if(cache.pulse.classList.contains('visible')&&s.t-Number(cache.pulse.dataset.at)>(['victory','boss','fork'].includes(cache.pulse.dataset.kind)?1.28:.79))cache.pulse.classList.remove('visible')
}
function refresh(force=false){
 if(!s||!cache.life)return;
 eventUpdate();if(!force&&s.t-hudAt<.04)return;
 const t=hudAt=s.t,q=race(),b=s.boss,city=R.routes[s.track];
 life();str('score',s.score.toLocaleString('zh-CN'));
 str('title',(daily?'今日 · ':'')+(q?s.zone:R.courses[s.track].name));
 str('time',q&&s.opts.goal!==5?Math.max(0,Math.ceil(60-t))+'″':Math.floor(t)+'″');
 if(q){
  str('streak',s.combo>1?s.combo+' 连击':'星印 '+s.seals);
  str('wards',s.bonus>t?'双倍 '+Math.ceil(s.bonus-t)+'″':s.magnet>t?'引星':s.streak?'连续完美 '+s.streak:'');
  str('target',R.goals[s.opts.goal]+'  ·  '+R.goalValue(s));
  progress('route',s.opts.goal===5?Math.min(1,t/90):t/60);
  str('swap',s.swapReady>t?(s.swapReady-t).toFixed(1)+' 秒':'突进破门');
  str('power',R.isPowered(s)?(s.powerTo-t).toFixed(1)+' 秒':s.power===4?'释放':s.power+' / 4');
  cache.btnpower?.classList.toggle('aim',s.power===4);
  cache.btnswap?.classList.toggle('waiting',s.swapReady>t);
  if(b&&b.hp>0){visible(cache.boss,true);str('beast',city.boss+'  '+b.hp+'/'+b.max);progress('hp',b.hp/b.max)}
  else visible(cache.boss,false)
 }else{
  str('streak','连击 '+s.combo);str('wards',s.glow>t?'双倍 '+Math.ceil(s.glow-t)+'″':'完美 '+s.perfect);
  str('target',s.track===3?'命中 '+s.hits+' / 10':'接力 '+s.index+' / '+s.total+'  ·  命中 '+s.hits);
  progress('route',s.track===3?s.hits/10:s.index/s.total)
 }
 visible(cache.cash,!playback&&R.canCash(s));coaching()
}
function toggle(){
 if(!isOpen()||!s||s.done)return;
 if(mode==='run'){
  stop();mode='paused';el.dataset.state=mode;
  if(resume){resume=0;ui.querySelector('.laContinue')?.remove()}
  const mouseHelp=touch.matches?'':race()?'<p>左键跳跃，右键下滑，'+keyLabel('KeyE')+' 换位，'+keyLabel('Space')+' 合击。</p>':'<p>左键或 '+keyLabel('ArrowLeft')+' 跃起，右键或 '+keyLabel('ArrowRight')+' 射击，'+keyLabel('Space')+' 合击。</p>';
  const hint=race()?'<p>按跳跃跨地障，空中再按一次越过叠障。下滑能避开悬锁，也能从空中速降。换位有短暂无敌，可冲破兽门。用四枚星印发动合击。</p><p>分岔口跃起得限时双倍，下滑可补给。守关兽出现后，躲过攻击就能反击。</p>':'<p>等目标靠近金圈再按键。金鹤和地障用跃起，赤印用射击。双靶要分两次射击。紫阵可同时按跃起与射击，或单点合击。</p><p>每连续四次完美可获得五秒双倍。长夜行命中十次后可交令结算。</p>';
  ui.insertAdjacentHTML('beforeend','<div class="lampVeil"><div class="lampSheet"><small>'+name()+' · '+Math.floor(s.t)+' 秒</small><h2>稍作休整</h2>'+mouseHelp+hint+
   '<div class="laChecks">'+btn('audio',icon(K.book().sound?'sound':'mute')+(K.book().sound?' 音效开':' 音效关'))+
   (race()?btn('hint',icon('help')+(K.book().showHints?' 动作提示开':' 动作提示关')):'')+
   btn('model',K.book().guestView?'切到原画':'切到 Q 版')+'</div>'+
   '<footer>'+btn('leave','返回封面')+btn('menu','换路线')+btn('go',playback?'从头回放':'重来')+
   btn('resume',icon('play')+' 继续','laGold')+'</footer></div></div>');
  modal=ui.querySelector('.lampVeil');ui.querySelector('.lampHud').inert=true;modal.querySelector('[data-scene=resume]').focus({preventScroll:true})
 }else if(mode==='paused'&&!document.hidden){
  modal?.remove();modal=null;ui.querySelector('.lampHud').inert=false;cv.focus({preventScroll:true});
  mode='run';el.dataset.state=mode;resume=performance.now()+960;prev=0;tune();raf=(globalThis.Motion136?.frame||requestAnimationFrame)(loop);
  ui.insertAdjacentHTML('beforeend','<div class="laContinue">准备</div>')
 }
}
function result(){
 if(mode==='result')return;
 stop();mode='result';window.Credit89?.sync?.();el.dataset.state=mode;A.release?.();
 if(owner!==K.profile())return close();
 const q=race(),i=s.opts.track,city=R.routes[i],earned=playback?null:K.earn(s,owner,daily);
 const grade=s.win?(s.miss===0&&s.perfect>=s.hits*.6?'S':s.miss<2?'A':'B'):'';
 const heading=playback?'回放结束':s.win?q?'飞鹤留印':'传令成功':s.life<=0?'再赴一程':'抵达终点';
 const expl=q?R.goals[s.opts.goal]+'  ·  '+R.goalValue(s):'命中 '+s.hits+' 次  ·  完美 '+s.perfect+' 次';
 const facts=q?[[s.best,'连续完美'],[s.seals,'星印'],[s.duos,'合击'],[s.trophy,'破阵']]:
  [[s.best,'最高连击'],[s.perfect,'完美'],[s.miss,'失误'],[Math.floor(s.t)+'″','用时']];
 let bonus='';
 if(playback)bonus='仅回放，不重复结算';
 else if(earned&&!earned.saved)bonus='本机空间不足，成绩仅本次会话有效';
 else if(earned?.relic||earned?.pet)bonus=(earned.relic?'获得'+city.keepsake+'　':'')+(earned.pet?'解锁灵兽「'+city.pet+'」':'');
 else if(s.win)bonus=(earned&&s.score>earned.best?'新纪录　':'')+'两位搭档默契 +3';
 else{
  const miss=s.events.slice().reverse().find(e=>e.type==='miss');
  bonus=s.life>0?'尚未达成路线目标':q?R.tips[miss?.kind]||'提前半拍起跳，别忘了下滑。':miss?.kind==='r'?'双靶要连射两次':miss?.kind==='b'?'紫阵可以直接按合击':'等目标进入判定圈再行动'
 }
 const proof=getReplay();
 ui.innerHTML='<div class="lampVeil"><div class="lampSheet laResult"><div class="laBadge">'+token(q?(s.trophy?12+i:4):3)+'</div>'+
  '<small>'+(daily?'今日同图　':'')+(q?city.name:R.courses[i].name)+'　·　'+name()+'</small><h2>'+heading+(grade?' <em>'+grade+'</em>':'')+'</h2>'+
  '<b class="laPoints">'+s.score.toLocaleString('zh-CN')+' <small>分</small></b><p>'+expl+'</p>'+
  '<div class="laStats">'+facts.map(([a,b])=>'<div><b>'+a+'</b><small>'+b+'</small></div>').join('')+'</div>'+
  '<p class="laPrize">'+bonus+'</p><footer>'+btn('leave','返回封面')+btn('menu','换路线')+(proof?btn('replay',icon('replay')+' 回放'):'')+
  btn('go','再来一场','laGold')+'</footer>'+btn('garden',token(8+K.book().pet)+' 去游园看搭档','laToGarden')+'</div></div>';
 ui.querySelector('[data-scene=go]').focus({preventScroll:true});K.sfx(s.win?'won':'lost')
}
function simulate(n){
 if(!playback){R.tick(s,n);return}
 for(let k=0;k<n&&!s.done;k++){
  while(idx<playback.actions.length&&playback.actions[idx][0]<=s.step)R.action(s,playback.actions[idx++][1]);
  if(s.step>=playback.step){if(!R.cash(s))s.done=true;break}
  R.tick(s)
 }
}
function loop(now){
 raf=0;if(!isOpen()||mode!=='run')return;
 if(document.hidden||otherPanel()||owner!==K.profile()){
  if(owner!==K.profile())return close();
  toggle();return
 }
 if(resume){
  if(now<resume){raf=(globalThis.Motion136?.frame||requestAnimationFrame)(loop);return}
  ui.querySelector('.laContinue')?.remove();resume=0;prev=0
 }
 const ms=prev?Math.max(0,now-prev):0;prev=now;
 // The first paint may await a cold image decode. Keep the pre-roll at the starting line.
 if(ms>700){if(s.t>.25)return toggle();raf=(globalThis.Motion136?.frame||requestAnimationFrame)(loop);return}
 debt+=Math.min(ms,120)*.12*speed;
 const ticks=Math.floor(debt);debt-=ticks;
 simulate(ticks);
 const eco=K.lean();
 if(lastEco!==eco){tune(true);resize(false)}
 pace(ms,now,eco);
 // Carry any fractional phase forward. A 90 / 120 Hz display should not lose a frame to rounding.
 const span=1000/(eco?30:60);
 if(now+.8>=until||s.done){
  const goal=until||now;
  A.frame(c,w,h,s);refresh();
  until=goal+span;if(until<=now+.8)until=now+span
 }
 if(s.done)return result();
 raf=(globalThis.Motion136?.frame||requestAnimationFrame)(loop)
}
function act(cmd){
 if(mode!=='run'||playback||resume||!s||s.done)return;
 R.action(s,cmd);refresh(true)
}
function command(cmd,b){
 if(mode==='menu')return;
 if(cmd==='leave')return close();
 if(cmd==='menu')return menu();
 if(cmd==='go')return playback&&mode==='paused'?replay():start(s.opts,daily||!!(playback&&race()&&s.opts.seed===K.daily().seed));
 if(cmd==='pause'||cmd==='resume')return toggle();
 if(cmd==='replay')return replay();
 if(cmd==='garden')return garden();
 if(cmd==='cash'&&!playback&&R.cash(s))return result();
 if(cmd==='rate'){speed=speed===1?2:speed===2?4:1;b.textContent=speed+' 倍';return}
 if(cmd==='audio'){const a=K.book();a.sound=!a.sound;K.commit();b.innerHTML=icon(a.sound?'sound':'mute')+(a.sound?' 音效开':' 音效关');K.sfx('click');return}
 if(cmd==='hint'){const a=K.book();a.showHints=!a.showHints;K.commit();b.innerHTML=icon('help')+(a.showHints?' 动作提示开':' 动作提示关');return}
 if(cmd==='model'){const a=K.book();a.guestView=!a.guestView;K.commit();b.textContent=a.guestView?'切到原画':'切到 Q 版';A.frame(c,w,h,s);return}
 act(cmd)
}
const playing=()=>isOpen()&&mode==='run'&&!playback;
Keys90.field(el,playing);
// 鼠标两键在场地任何位置都能即时出招。手机继续按左右半屏和滑动方向判定。
const clearMouse=Keys90.mousePair(el,e=>playing()&&(e.target===cv||!!e.target.closest('.lampAct')),(e,bit,on)=>{
 if(!on||!playing())return;
 const cmd=bit===1&&e.target.closest('.lampAct')?.dataset.scene;
 act(cmd||(race()?(bit===1?'up':'down'):(bit===1?'jump':'shot')))
});
// 短按暂停在松手时处理。长按看锦囊不暂停，跳跃、滑行等即时动作仍在按下时生效。
let pauseTap=null;
ui.addEventListener('pointerup',e=>{
 const tap=pauseTap;if(!tap||tap.id!==e.pointerId)return;pauseTap=null;
 if(mode==='run'&&!window.WssInkTips?.held(e)&&Math.hypot(tap.x-e.clientX,tap.y-e.clientY)<11){
  if(e.cancelable)e.preventDefault();toggle()
 }
});
ui.addEventListener('pointercancel',()=>{pauseTap=null});
ui.addEventListener('pointerdown',e=>{
 if(e.pointerType==='mouse'||e.button!==0||!isOpen()||mode!=='run')return;
 // WebView can suppress a compatibility click immediately after a swipe.
 if(e.target.closest('[data-scene="pause"]')){e.preventDefault();pauseTap={id:e.pointerId,x:e.clientX,y:e.clientY};return}
 if(!playing())return;
 const b=e.target.closest('.lampAct');if(!b)return;e.preventDefault();act(b.dataset.scene)
});
ui.addEventListener('click',e=>{
 if(!isOpen()||mode==='menu')return;
 const b=e.target.closest('[data-scene]');if(!b||b.matches('.lampAct')&&e.detail)return;
 if(b.dataset.scene==='pause'&&mode!=='run')return;
 command(b.dataset.scene,b)
});
cv.addEventListener('pointerdown',e=>{
 if(!playing()||e.pointerType==='mouse'||e.button!==0)return;
 e.preventDefault();
 if(!race())return act(e.clientX<w*.5?'jump':'shot');
 if(tap)return;
 tap={id:e.pointerId,x:e.clientX,y:e.clientY};try{cv.setPointerCapture(e.pointerId)}catch{}
});
function swipe(e,up=false){
 if(!tap||tap.id!==e.pointerId||!playing())return;
 const dx=e.clientX-tap.x,dy=e.clientY-tap.y;
 if(Math.max(Math.abs(dy),Math.abs(dx))>Math.min(24,w*.05)){
  act(Math.abs(dx)>Math.abs(dy)*1.23?(dx>0?'swap':'power'):dy<0?'up':'down');tap=null
 }else if(up){act(tap.x<w*.5?'up':'down');tap=null}
}
cv.addEventListener('pointermove',e=>swipe(e));cv.addEventListener('pointerup',e=>swipe(e,true));
for(const type of ['lostpointercapture','pointercancel'])cv.addEventListener(type,e=>{if(tap?.id===e.pointerId)tap=null});
window.addEventListener('keydown',e=>{
 if(!isOpen()||e.defaultPrevented||e.ctrlKey||e.metaKey||e.altKey||e.isComposing||
  e.target.closest('select,input,textarea,[contenteditable=true]')||document.querySelector('dialog[open]:not(#show89)'))return;
 const code=Keys90.translate(type,e.code);
 let cmd=race()?({KeyW:'up',ArrowUp:'up',ArrowLeft:'up',KeyS:'down',ArrowDown:'down',KeyE:'swap',ArrowRight:'swap',Space:'power',KeyP:'pause'})[code]:
  ({KeyA:'jump',KeyD:'shot',ArrowLeft:'jump',ArrowRight:'shot',ArrowUp:'jump',Space:'pair',KeyP:'pause',KeyR:'go'})[code];
 if(!cmd&&playing()&&(!code||/^Arrow/.test(e.code))){e.preventDefault();e.stopImmediatePropagation();return}
 if(!cmd||mode==='menu'||(mode!=='run'&&!['pause','go'].includes(cmd)))return;
 e.preventDefault();e.stopImmediatePropagation();if(!e.repeat)command(cmd,null)
},true);
el.addEventListener('cancel',e=>{
 if(!isOpen())return;
 if(mode==='run'){e.preventDefault();toggle()}else if(mode==='paused'){e.preventDefault();menu()}
});
el.addEventListener('close',()=>{
 if(!el.classList.contains('lampArcade')||el.open)return;
 stop();s=null;mode='';ui.innerHTML='';cache={};playback=null;A.release?.();
 el.classList.remove('lampArcade');delete el.dataset.game;delete el.dataset.state;el.removeAttribute('aria-label');
 el.style.removeProperty('--lampColor');window.syncChase89?.();
 const next=afterClose;afterClose=null;if(next)next()
});
document.addEventListener('visibilitychange',()=>{if(document.hidden&&isOpen()&&mode==='run')toggle()});
window.addEventListener('blur',()=>{if(isOpen()&&mode==='run'&&!document.hidden)toggle()});
const panels=document.getElementsByTagName('dialog');
function otherPanel(){
 for(let i=0;i<panels.length;i++)if(panels[i]!==el&&panels[i].open)return true;
 return false
}
window.addEventListener('resize',()=>{
 if(!isOpen())return;
 if(mode==='run'&&(Math.abs(w-innerWidth)>30||Math.abs(h-innerHeight)>100))toggle();
 tune();resize()
 if(mode==='result'||mode==='menu')A.release?.()
});
return {open,close,get running(){return isOpen()&&mode==='run'}}
})();
