/* 鹊桥追令 · 本机封面挑战与可跳章动画 */
(()=>{
'use strict';
const $=s=>document.getElementById(s),el=document.createElement('dialog');el.id='show89';
el.innerHTML='<canvas aria-label="双城画卷"></canvas><section></section>';document.body.append(el);
const cv=el.firstChild,c=cv.getContext('2d',{alpha:false}),ui=el.lastChild,TAU=Math.PI*2;
let w,h,u,dpr,t=0,last=0,frame=0,kind='',pause=false,track=0,goal=0,heat=1,hero=0,r,save={},key='',prev=-1,press=null;
const tracks=['灯市飞花','雾港潜行','落日钟楼','霓虹极夜'],tints=['#ffcd76','#76ffcd','#ffe8a5','#ff94db'];
const feats=['平安抵达','连续完美 6 次','收集 16 枚星印','施放 3 次合击','全程无伤','无尽竞速'];
const imgs={},image=path=>{if(!imgs[path]){const im=imgs[path]=new Image();im.src=path}return imgs[path]};
const art=s=>image('ink/'+s+'.webp'),ensure=()=>['channel89','jinx-run','cait-run','jinx-leap','cait-leap','jinx-slide','jinx-kiss','cait-fire'].map(art);
const btn=(cmd,name,cl='')=>'<button type="button" data-scene="'+cmd+'" class="'+cl+'">'+name+'</button>';
const style=(x,y)=>{c.translate(x,y);c.lineJoin='round';c.lineCap='round'};
const clamp=(a,l=0,b=1)=>Math.max(l,Math.min(b,a)),ease=x=>1-(1-clamp(x))**3;
function box(x,y,a,b,col,round=0,stroke=''){c.beginPath();c.roundRect(x,y,a,b,round);c.fillStyle=col;c.fill();if(stroke){c.strokeStyle=stroke;c.lineWidth=1.4*u;c.stroke()}}
function text(s,x,y,sz,col='#fff4c9',width=w,plain=false){c.font=sz+'px '+(plain?'system-ui':'Chiling,KaiTi,serif');c.textAlign='center';c.textBaseline='middle';c.fillStyle=col;c.lineWidth=Math.max(2,sz*.15);c.strokeStyle='#0a0c22de';c.strokeText(s,x,y,width);c.fillText(s,x,y,width)}
function ring(x,y,rad,col,weight=2){c.beginPath();c.arc(x,y,rad,0,TAU);c.strokeStyle=col;c.lineWidth=weight*u;c.stroke()}
function shine(x,y,sz,col){
 c.save();style(x,y);c.rotate(t*.75);c.beginPath();for(let k=0;k<8;k++){const a=k*TAU/8,s=k%2?sz*.23:sz;c.lineTo(Math.cos(a)*s,Math.sin(a)*s)}c.closePath();c.fillStyle=col;c.fill();c.restore()
}
function imageRect(im,x,y,a,b,fx=.5,fy=.5,src){
 if(!im?.naturalWidth)return;
 const [sx,sy,sw,sh]=src||[0,0,im.naturalWidth,im.naturalHeight],scale=Math.max(a/sw,b/sh);
 c.drawImage(im,sx+(sw-a/scale)*fx,sy+(sh-b/scale)*fy,a/scale,b/scale,x,y,a,b)
}
function city(i,position){
 const im=art('channel89');if(!im.naturalWidth)return;
 const hh=im.naturalHeight/4;imageRect(im,0,0,w,h,.5+.475*Math.sin(position),.52,[0,i*hh+3,im.naturalWidth,hh-6])
}
function mist(s){
 const g=c.createLinearGradient(0,0,0,h);g.addColorStop(0,'#030b20d9');g.addColorStop(.31,'#07112016');g.addColorStop(.66,'#04101b24');g.addColorStop(1,'#050819fa');c.fillStyle=g;c.fillRect(0,0,w,h);
 for(let k=0;k<54;k++){const x=((117*k+s*17*(k%5+1))%(w+50))-25,y=(h*2+73*k-(s*(14+k%11))%h)%h;
 if(k%7===0)shine(x,y,u*(4+Math.sin(s*4+k)*2),'#ffe9a7');else box(x,y,2*u,2*u,k%2?'#ffcc92bd':'#aaf0ffee')}
}
function street(id,clock,floor){
 city(id,clock*.121);mist(clock);
 box(0,floor,w,h-floor,'#07142ee9');
 const off=clock*215*u;for(let i=-1;i<=w/(74*u)+2;i++){const x=i*74*u-off%(74*u);box(x,floor+3*u,70*u,12*u,'#1e3754',2*u,'#597e98');box(x-32*u,floor+18*u,70*u,16*u,'#122441',2*u,'#30506a')}
 box(0,floor,w,3*u,tints[id]);box(0,floor+38*u,w,u,'#dfb36c');
 for(let k=0;k<8;k++){const x=(w*6+145*k*u-(clock*47*u)%(w+100))%(w+100)-50;box(x,floor-53*u,4*u,53*u,'#15304c');box(x-3*u,floor-56*u,11*u,5*u,tints[id]);}
}
function actor(i,x,y,size,pose='run',phase=0,dir=1){
 const name=(i?'cait-':'jinx-')+pose,p=art(name),frames=window.InkFrames89?.[name],no=Math.min(7,Math.floor(phase*8)%8);
 if(!frames?.[no]||!p.naturalWidth)return;
 const [sx,sy,sw,sh,base]=frames[no],f=p.naturalWidth/(name==='cait-leap'?1660:1659),fy=p.naturalHeight/948;
 const a=size/base;c.save();style(x,y);c.scale(dir,1);c.drawImage(p,sx*f,sy*fy,sw*f,sh*fy,-sw*a*.54,-sh*a,sw*a,sh*a);c.restore()
}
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
const record=()=>[track,hero,heat,goal].join('-');
function pick(labels,id,n){return '<select aria-label="'+id+'" data-pick="'+id+'">'+labels.map((s,i)=>'<option value="'+i+'" '+(i===n?'selected':'')+'>'+s+'</option>').join('')+'</select>'}
function panel(){
 epoch++;buffering=false;loaded=-1;ensure();
 clearTimeout(hideControls);el.classList.remove('cinema89','chrome89','stopped89');kind='select';resize();pause=false;t=0;last=0;
 const best=save[record()]||{};
 ui.innerHTML='<div class="story89">'+btn('leave','返回封面')+btn('film','绘卷长篇')+'</div><div class="routes89"><h2>双城追逐</h2><div>飞越木栅，滑过光锁，完美闪避为合击蓄力。</div><div class="paths89">'+tracks.map((s,i)=>btn('path'+i,s,track===i?'sel89':'')).join('')+'</div><div class="paths89">'+pick(['金克丝','凯特琳'],'领跑',hero)+pick(['漫游','疾风','绝影'],'速度',heat)+pick(feats,'目标',goal)+'</div><div id="best89">'+(best.won?'✦ 已达成 · ':'')+'最高 '+(best.score||0)+' 分　藏印 '+Object.values(save).filter(s=>s.won).length+' / 144</div>'+btn('go',goal===5?'无尽出发':'出发 · 60 秒','sel89')+'</div>'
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
function begin(){
 kind='run';pause=false;t=0;last=0;
 r={score:0,life:4,streak:0,best:0,seals:0,power:0,duos:0,until:0,at:-10,step:'',list:[],next:2,serial:0,label:'',pulse:-1};
 ui.innerHTML=bar()+'<div class="actions89">'+btn('up','跃起 ↑')+btn('power','合击 0/4','sel89')+btn('down','滑行 ↓')+'</div>';
}
function notice(s){r.label=s;r.pulse=t}
function act(cmd){
 if(kind!=='run'||pause)return;
 if(cmd==='power'){if(r.power===4){r.power=0;r.duos++;r.until=t+2.8;notice('合击 · 破阵')}else notice('还需 '+(4-r.power)+' 枚星印');return}
 if(t-r.at<.52)return;
 r.step=cmd;r.at=t
}
function result(){
 const won=r.life>0&&[true,r.best>=6,r.seals>=16,r.duos>=3,r.life===4][goal];
 const prev=save[record()]||{};
 save[record()]={score:Math.max(r.score,prev.score||0),won:won||prev.won||goal===5&&t>=90};
 try{localStorage.setItem(key,JSON.stringify(save))}catch{}
 kind='result';
 const winPose=won||goal===5&&t>=90;
 if(winPose&&key==='wss_chase89_'+(window.__WSS_CURRENT_USER||'local')){
  window.SuperArc?.report('chase',{win:true,owner:String(window.__WSS_CURRENT_USER||'guest'),mode:track+1,score:r.score,combo:r.best,seconds:Math.floor(t)})
 }
 ui.innerHTML=bar().replace(btn('pause','暂停'),'')+'<div class="routes89"><span class="cheer89" style="background-position:'+ (winPose?'100%':'0%')+' '+(hero?'100%':'33.333%')+'"></span><h2>'+(goal===5?'无尽 · '+Math.floor(t)+' 秒':won?'飞鹤留印':'再赴一程')+'</h2><p>'+feats[goal]+'　'+r.score+' 分</p><p>完美连击 '+r.best+'　星印 '+r.seals+'　合击 '+r.duos+'</p>'+btn('go','再来一场','sel89')+btn('menu','更换路线')+'</div>'
}
function race(){
 const ground=h*.66,px=w*.32,sz=Math.min(147*u,w*.21,h*.24),air=t-r.at,sliding=r.step==='down'&&air<.65,jumping=r.step==='up'&&air<.76;
 const jump=jumping?Math.sin(air*Math.PI/.76):0,power=t<r.until;
 const speed=.405+heat*.065+Math.min(t/720,.12);
 street(track,t*(1+heat*.25),ground);
 while(r.next<t+2.4){
  const no=r.serial++,type=((no*7+track*5+Math.floor(no/3)+Math.floor(no/11))%13)<6?'up':'down';
  r.list.push({when:r.next,type,seal:no%4!==3});
  r.next+=1.95-heat*.255-Math.min(.36,t*.006)+Math.sin(no*4+track)*.072
 }
 for(const a of r.list){
  const x=px+(a.when-t)*w*speed,up=a.type==='up',y=ground-sz*(up?.25:.68),col=up?'#ffcb75':'#ff6994';
  if(!a.checked&&t>=a.when){
   a.checked=true;const good=up?jump>.38:sliding,perfect=good&&Math.abs(a.when-r.at-(up?.38:.31))<.18;
   if(good||power){
    a.gone=true;r.score+=(perfect?180:100)*(heat+1);r.streak=perfect?r.streak+1:0;r.best=Math.max(r.best,r.streak);
    if(a.seal){r.seals++;r.power=Math.min(4,r.power+1)}
    notice(perfect?'完美 × '+r.streak:power?'破阵！':'漂亮！')
   }else{r.life--;r.streak=0;notice('命中 −1')}
  }
  if(a.gone){const f=(t-a.when)*2;if(f<1)for(let i=0;i<8;i++)shine(x+sz*f*Math.cos(i*TAU/8),y+sz*f*Math.sin(i*TAU/8),sz*.16*(1-f),col);continue}
  if(up){
   box(x-sz*.225,ground-sz*.46,sz*.45,sz*.46,'#82343b',5*u,col);
   for(const d of [-1,1]){c.save();style(x,y);c.rotate(d*.78);box(-sz*.25,-3*u,sz*.5,6*u,col);c.restore()}
  }else{box(x-sz*.36,y-6*u,sz*.72,12*u,col,4*u);box(x-sz*.36,y-u*2,sz*.72,4*u,'white');shine(x,y,sz*.24,'#fff7f2')}
  if(!a.checked){text(up?'↑':'↓',x,ground-sz*1.19,sz*.45,col,sz,true);
   if(a.seal)shine(x,ground-sz*(up?1.62:.24),sz*.15,'#fff395')}
 }
 r.list=r.list.filter(a=>a.when>t-1);
 const phase=(t*(2+heat*.16))%1;
 actor(1-hero,px-w*.206,ground,sz*.84,power?(hero?'kiss':'fire'):'run',phase);
 if(power){box(px,ground-sz*.54,w,sz*.09,'#80f6ffb2');ring(px,ground-sz*.51,sz*.72,'#ffe194',5)}
 actor(hero,px,ground-jump*sz*1.1,sliding&&hero?sz*.57:sz,sliding?(hero?'fire':'slide'):jumping?'leap':'run',jumping?air/.76:sliding?air/.65:phase);
 const top=Math.max(60,h*.159);
 text('♥'.repeat(Math.max(0,r.life))+'　'+r.score+' 分　✧ '+r.seals+'　'+(goal===5?Math.floor(t):Math.ceil(60-t))+' 秒',w*.5,top,Math.max(16,25*u),'#ffe9b9',w*.92);
 text(tracks[track]+'　'+(goal===5?'无尽 · 90 秒获印':feats[goal]),w*.5,ground+28*u,20*u,'#f6ddab');
 if(t-r.pulse<.62)text(r.label,w*.5,h*.39-(t-r.pulse)*35*u,34*u,'#fff2ae');
 const b=ui.querySelector('[data-scene="power"]'),s=r.power===4?'合击 ✦':'合击 '+r.power+'/4';if(b.textContent!==s)b.textContent=s;
 if(!r.life||goal!==5&&t>=60)result()
}
function toggle(){
 if(!['film','run'].includes(kind))return;pause=!pause;last=0;
 if(sequence){if(pause)sequence.pause();else resumeSequence()}
 ui.querySelector('[data-scene="pause"]').textContent=pause?'继续':'暂停';
 el.classList.toggle('stopped89',pause);if(kind==='film')reveal(pause)
}
function tick(now){
 if(!el.open)return;
 frame=requestAnimationFrame(tick);
 if(document.hidden||pause||buffering||kind==='result')return;
 if(last&&now-last<(window.__WSS_PERF_ECO||kind==='select'?32:14))return;
 const before=t;
 if(sequence){
  const {start,stop,end}=sequence.reel;
  if(!standby&&t>stop-(navigator.connection?.saveData?3:12)&&chapterFiles[end])standby=newFilm(chapterFiles[end]);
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
 if(kind==='select'){street(track,t,h*.86);for(let i=0;i<2;i++)actor(i,w*(.30+i*.4),h*.86,Math.min(142*u,w*.28,h*.19),'run',t*1.58%1)}
 if(kind==='run')race();
 if(kind==='film'){if(t>=duration()-.000001)el.close();else if(chapterAt()!==loaded)seek(t);else if(!sequence)film()}
}
function open(movie){
 if(el.open||!$('title-splash-screen')?.matches('.classic-open:not(.title-hidden,.title-exiting)'))return;
 key='wss_chase89_'+(window.__WSS_CURRENT_USER||'local');try{save=JSON.parse(localStorage.getItem(key))||{}}catch{save={}}
 el.showModal();window.syncChase89?.();resize();el.classList.remove('stopped89');movie?showFilm(0,movie==='long'):panel();
 cancelAnimationFrame(frame);frame=requestAnimationFrame(tick)
}
$('chase89').onclick=()=>open(false);$('epic89').onclick=()=>open(true);
const deepLink=new URL(location.href).searchParams.get('pv');
if(['12','100'].includes(deepLink))window.addEventListener('load',()=>{if(!$('title-splash-screen')?.classList.contains('title-hidden'))open(deepLink==='100'?'long':true)},{once:true});
el.onclose=()=>{Director90.focus(el,false);Director90.subtitle(subtitles,null);unmountSequence();if(kind==='film')PvGifts90.finish();epoch++;buffering=false;loaded=-1;R.clear();clearTimeout(hideControls);el.classList.remove('chrome89','cinema89','stopped89');cancelAnimationFrame(frame);press=null;kind='';window.syncChase89?.()};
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
 if(['up','down','power'].includes(cmd))return act(cmd);
 if(cmd==='next'||cmd==='back')return jump(cmd==='next'?5:-5);
 el.classList.remove('stopped89');
 if(cmd==='leave')return el.close();
 if(cmd==='film')return showFilm();
 if(cmd==='go')return begin();
 if(cmd.startsWith('path'))track=+cmd.slice(-1);
 panel()
};
ui.onchange=e=>{
 const a=e.target;if(a.id==='filmPick89'){
  reveal();a.blur();return seek(extended?M.chapter(+a.value)/60:scenes[+a.value].first/fps)
 }
 if(!a.dataset.pick)return;
 if(a.dataset.pick==='领跑')hero=+a.value;else if(a.dataset.pick==='目标')goal=+a.value;else heat=+a.value;panel()
};
cv.onpointerdown=e=>{press=[e.clientX,e.clientY];cv.setPointerCapture(e.pointerId)};
cv.onpointerup=e=>{if(!press)return;if(kind==='film'){press=null;reveal(!el.classList.contains('chrome89'));return}const dy=e.clientY-press[1];press=null;act(Math.abs(dy)>16?(dy>0?'down':'up'):(e.clientX<w*.5?'up':'down'))};
cv.onpointercancel=()=>press=null;
window.addEventListener('keydown',e=>{
 if(!el.open||document.getElementById('album891')?.open||document.getElementById('art93')?.open)return;e.stopImmediatePropagation();if(kind==='film'&&e.key==='Tab')reveal();
 if(e.target.matches('select,input')||e.key==='Escape'||e.key==='Tab'||e.isComposing||e.ctrlKey||e.altKey||e.metaKey)return;
 const code=Keys90.translate(kind==='film'?'pv':'chase',e.code);
 if(kind==='film'&&['Comma','Period'].includes(code)){e.preventDefault();stepFrame(code==='Comma'?-1:1);return}
 if(kind==='film'&&['ArrowLeft','ArrowRight'].includes(code)){e.preventDefault();if(!e.repeat)jump(code==='ArrowLeft'?-5:5);return}
 const cmd=kind==='film'?(code==='Space'||code==='KeyP'?'pause':null):({ArrowUp:'up',KeyW:'up',KeyS:'down',ArrowDown:'down',Space:'power',KeyP:'pause'})[code];
 if(cmd){e.preventDefault();if(!e.repeat){if(cmd==='pause'||kind==='film'&&cmd==='power')toggle();else act(cmd)}}
},true);
document.addEventListener('visibilitychange',()=>{if(el.open&&document.hidden&&!pause)toggle()});
window.addEventListener('resize',()=>{if(el.open){resize();if(kind==='run'&&!pause)toggle();if(kind==='film')film();if(kind==='result'||kind==='run')street(track,t,h*.66)}});
})();
