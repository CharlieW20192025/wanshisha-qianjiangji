/* premiere109 · All shot and cue times use the same 60 Hz clock as the game. */
(()=>{
'use strict';
const launch=document.querySelector('#premiere109');
if(!launch||!window.FilmCut90)return;
const {short,feature,fps}=window.FilmCut90,media=window.MeridianPV;
// Keep the two original film IDs. Slot 0 belonged to the old duplicate recap.
const titles=[null,
 {name:'鹤引三境',tag:'序章',src:'heyin-duet.mp4',cn:'heyin-duet-cn.mp4',poster:'heyin109',note:'一局杀与闪，凯特琳猜中了金克丝的牌。金克丝不服输，顺手抽走了画册里的羽封。',time:short,thumb:0},
 {name:'第十二响',tag:'剧场版',src:'crossing90.mp4',cn:'crossing-film.mp4',poster:'crossing109',note:'第十一声钟响后，渡船越过小镇。阿禾把一句话，折进了一只纸鹤。',time:feature,thumb:short.scenes.length}
];
const sceneCount=short.scenes.length+feature.scenes.length;
function moment(id,key,part){
 const z=titles[id].time.cuts.find(c=>c.key===key);
 if(!z)throw Error('找不到镜头 '+key);
 return z.first+Math.round((z.end-z.first-1)*part)
}
const lineUp=[1,2];
const questions=[
 [1,moment(1,'watch',.89),'亮牌之前，凯特琳猜的是什么？',['桃','杀','闪'],1,'她先看了金克丝的表情，才报出牌名。'],
 [1,moment(1,'parry',.85),'哪张牌挡住了红色的杀？',['蓝色的闪','黑色的杀','金色的桃'],0,'蓝牌从右侧飞过来，两张牌在桌上方相撞。'],
 [1,moment(1,'laugh',.86),'金克丝哪里露了馅？',['她把牌举反了','她偷偷看了牌堆','她忍不住笑了'],2,'凯特琳看的是她的嘴角。'],
 [1,moment(1,'flight_rescue',.79),'是谁接住了掉进画里的两人？',['孙宏祥和仙鹤','桥上的船家','墨龙'],0,'鹤背接住两人，羽封也被尾羽托住。'],
 [1,moment(1,'flight_pair',.95),'金克丝松手时，漏算了什么？',['桥下的船','墨龙的尾巴','河上的风'],1,'龙头已经过桥，尾巴还在桥边。'],
 [2,moment(2,'release',.86),'阿禾让谁替她找回母亲？',['纸鹤','船夫','警官'],0,'她朝着河面放飞了纸鹤。'],
 [2,moment(2,'terms',.93),'凯特琳答应的条件是什么？',['销毁案卷','暂缓追捕','交出徽章'],1,'只是暂缓。拿到渡钱后还要回警局。'],
 [2,moment(2,'strike',.9),'敲钟的时候，什么代替了钟舌？',['一枚子弹','一块石头','渡钱'],2,'渡钱被打向了铜钟。']
];
// Tied to the picture edit, not to an earlier trailer's running time.
const beats109=[
 ['smirk',.75,73,57,'看牌'],['parry',.44,50,52,'碰牌'],['sealTake',.32,46,47,'羽封'],
 ['flight_toss',.34,78,40,'出手'],['flight_book',.61,50,57,'落墨'],['flight_rescue',.48,75,45,'展翅'],
 ['flight_jump',.43,39,51,'起跳'],['flight_duck',.64,39,56,'低头'],
 ['flight_join',.65,49,75,'合印'],['flight_shoot',.09,83,42,'过桥'],
 ['flight_hit',.52,73,65,'水花'],['flight_give',.54,50,48,'归还']
].map(([key,t,x,y,word])=>[moment(1,key,t),x,y,word]);


function playBells109(v,stage,finished){
 let number=0,score=0,perfect=0,chain=0,best=0,seen=-1,hit=false;
 const zone=document.createElement('div');zone.className='mark109';
 zone.innerHTML='<div class="count109"><b></b><span></span></div><button type="button" class="gong109" aria-label="击中光圈"><i></i><em></em></button><strong role="status"></strong>';
 stage.append(zone);
 const aim=zone.querySelector('button'),ink=zone.querySelector('strong'),tail=zone.querySelector('span'),counter=zone.querySelector('b');
 function fit(){
  if(!v.videoWidth)return;
  const w=Math.min(stage.clientWidth,stage.clientHeight*16/9),h=w*9/16;
  zone.style.width=w+'px';zone.style.height=h+'px'
 }
 const resize=typeof ResizeObserver==='function'?new ResizeObserver(fit):null;
 resize?.observe(stage);v.addEventListener('loadedmetadata',fit,{once:true});
 window.addEventListener('resize',fit);
 const detach=()=>{resize?.disconnect();window.removeEventListener('resize',fit);v.removeEventListener('loadedmetadata',fit)};
 function tally(){counter.textContent=two(Math.min(12,number+1))+' / 12　'+score+' 分';tail.textContent=chain?'连续命中 × '+chain:'等外环缩至金圈，点击金圈'}
 function hitNow(e){
  e?.preventDefault();e?.stopPropagation();
  if(v.paused||v.seeking||v.readyState<2||number>=beats109.length||hit||aim.hidden)return;
  const delta=Math.abs(v.currentTime*fps-beats109[number][0]);
  if(delta>26){ink.textContent='再等一下';ink.classList.add('miss109');return}
  hit=true;chain++;best=Math.max(chain,best);
  const great=delta<=7;
  score+=great?100:delta<=15?75:50;
  if(great)perfect++;
  aim.hidden=true;
  ink.textContent=(great?'完美  +100':delta<=15?'精准  +75':'命中  +50');
  ink.classList.remove('miss109');tally();
  if(typeof aim.animate==='function'&&!matchMedia('(prefers-reduced-motion:reduce)').matches){
    const flash=document.createElement('i');flash.className='flash109';flash.style.left=aim.style.left;flash.style.top=aim.style.top;
    zone.append(flash);const a=flash.animate([{transform:'translate(-50%,-50%) scale(.25)',opacity:1},{transform:'translate(-50%,-50%) scale(2.4)',opacity:0}],{duration:350,easing:'ease-out'});a.onfinish=()=>flash.remove()
  }
 }
 aim.onpointerdown=hitNow;aim.onclick=hitNow;
 aim.hidden=true;tally();
 return {hitNow,dispose:detach,sample(f){
  if(f<seen-3||v.seeking)return;
  seen=f;
  while(number<beats109.length&&f>beats109[number][0]+26){
   if(!hit){chain=0;ink.textContent='错过 · '+beats109[number][3];ink.classList.add('miss109')}
   number++;hit=false;aim.hidden=true;tally()
  }
  if(number>=beats109.length){
   if(f>=short.frames-2){detach();finished(score,perfect,best);return}
   return
  }
  const [at,x,y,title]=beats109[number],left=at-f;
  if(left>44||hit)return;
  if(left<25&&ink.textContent==='再等一下')ink.textContent='';
  if(aim.hidden){
   aim.setAttribute('aria-label','点按 · '+title);
   ink.textContent='';aim.hidden=false;aim.style.left=Math.max(10,Math.min(90,x))+'%';aim.style.top=Math.max(17,Math.min(83,y))+'%';
   aim.querySelector('em').textContent=title;
   tail.textContent=title+(chain?'　×'+chain:'')
  }
  aim.style.setProperty('--ring',String(Math.max(.67,1+left*.018)));
  aim.style.setProperty('--tone',Math.abs(left)<8?'#d1fffc':'#ffdd92')
 }}
}
const storageKey=()=> 'film109:'+encodeURIComponent(window.__WSS_CURRENT_USER||'guest');
let bells109=null;
let store,film,choice=1,index=1,token=0,timer=0,mode='browse',ask=null,mutedCover=false,focused,activeKey,keyAtOpen;
const read=()=>{try{return JSON.parse(localStorage.getItem(keyAtOpen))||{}}catch{return {}}};
// Only explicit achievements and stills go into the profile. Resume times stay on this device.
function remember109(){
 if(!here())return;
 put();
 if(!window.__WSS_CURRENT_USER||typeof PROFILE==='undefined'||!window.W81?.persist)return;
 const rec=PROFILE.cinema109||{},achieved={...rec.wins};
 const next={...rec,record:Math.max(store.record||0,rec.record||0),wins:achieved,
   meridianWins:{...rec.meridianWins,...store.wins},stills:frameMarks().slice(0,24).map(x=>[x[0],x[1],'meridian1'])};
 if(Array.isArray(rec.stills)&&!rec.previousStills){
  const old=rec.stills.filter(x=>Array.isArray(x)&&!x[2]).slice(0,24);
  if(old.length)next.previousStills=old
 }
 if(JSON.stringify(rec)===JSON.stringify(next))return;
 if(!W81.persist({cinema109:next},true))find('header small').textContent='本机已保存，请核对账号存档'
}
const put=()=>{
 if(keyAtOpen!==storageKey())return;
 try{localStorage.setItem(keyAtOpen,JSON.stringify(store))}
 catch{find('header small').textContent='本机存储已满，收藏仅在本次有效'}
};
const timecode=t=>Math.floor(t/60)+':'+String(Math.floor(t%60)).padStart(2,'0');
const node=document.createElement('dialog');node.id='screen109';node.setAttribute('aria-label','光影剧场');
const marks={back:'M20 12H4m7-7-7 7 7 7',close:'M6 6l12 12M6 18 18 6',frame:'M8 5H4v4m12-4h4v4M4 15v4h4m12-4v4h-4M8 12h8',play:'M7 4v16l13-8z',pause:'M8 5v14m8-14v14',save:'M12 3v12m-5-5 5 5 5-5M4 16v5h16v-5',left:'M6 6v12m12-12-9 6 9 6z',right:'M18 6v12M6 6l9 6-9 6z',next:'M4 12h16m-7-7 7 7-7 7',star:'M12 3l3 6 6 1-4.5 4.4 1 6.3L12 18l-5.5 2.7 1-6.3L3 10l6-1z'};
const icon=k=>'<svg width="19" height="19" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="'+marks[k]+'"/></svg>';
const button=(act,label,body,css='')=>'<button type="button" class="'+css+'" data-cine="'+act+'" title="'+label+'" aria-label="'+label+'">'+body+'</button>';
node.innerHTML='<div class="shell109"><header><div><b>光影剧场</b><small>万界狂想曲</small></div><div>'+button('shelf','我的收藏',icon('star')+'<span>我的收藏</span>')+button('exit','关闭影院',icon('close'))+'</div></header><main></main></div>';
document.body.append(node);
node.addEventListener('close',()=>{launch.focus({preventScroll:true})});
const find=k=>node.querySelector(k),main=find('main');
const here=()=>node.open&&keyAtOpen===storageKey();
const position=()=>Math.min(film.time.frames-1,Math.max(0,Math.floor((main.querySelector('video')?.currentTime||0)*fps+.001)));
const stamp=f=>timecode(f/fps)+'.'+String(Math.floor((f%fps)*100/fps)).padStart(2,'0');
const two=n=>String(n).padStart(2,'0');
const frames=i=>titles[i].time.frames;
const frameMarks=()=>store.stills.filter(x=>Array.isArray(x)&&Number.isInteger(x[0])&&titles[x[0]]&&Number.isInteger(x[1])&&x[1]>=0&&x[1]<frames(x[0]));
const offscreen109=new Set();
function release(){
 for(const dispose of offscreen109)dispose();
 offscreen109.clear();
 bells109?.dispose();bells109=null;
 node.classList.remove('wide109');
 token++;clearTimeout(timer);activeKey=null;
 const clip=find('.preview109');
 if(clip){clip.pause();clip.removeAttribute('src');clip.load()}
 const v=find('video');
 if(v&&mode==='play'&&!v.dataset.special&&!v.error&&v.currentTime>2&&v.currentTime<v.duration-1.5&&ask===null&&keyAtOpen===storageKey()){store.resume[index]=position();put()}
 if(v){Director90.stop(v);v.leaveFilm?.();v.leaveFilm=null;v.onpause=v.onplay=v.onerror=v.onwaiting=v.onended=v.onplaying=v.onseeked=v.onloadedmetadata=null;v.pause();v.removeAttribute('src');v.load()}
 ask=null
}
function makeTicket109(){
 const can=document.createElement('canvas');can.width=1080;can.height=1920;
 const g=can.getContext('2d');
 g.fillStyle='#06111b';g.fillRect(0,0,1080,1920);
 const photos=['heyin109','crossing109'].map(k=>{
  const im=new Image();im.src='ink/'+k+'.webp?v=meridian1';return im
 });
 Promise.all(photos.map(im=>im.decode())).then(()=>{
  const draw=(txt,x,y,px,col='#f8daa2',font='KaiTi,serif')=>{g.font='bold '+px+'px '+window.WssLetter.face;g.textAlign='center';g.fillStyle=col;g.fillText(txt,x,y,995)};
  const crop=(im,y,h,bias)=>{
   g.save();g.beginPath();g.moveTo(0,y+120);g.lineTo(1080,y);g.lineTo(1080,y+h-120);g.lineTo(0,y+h);g.closePath();g.clip();
   const sc=Math.max(h/im.height,1080/im.width);g.drawImage(im,(1080-im.width*sc)*bias,y,im.width*sc,im.height*sc);g.restore()
  };
  crop(photos[0],105,760,.55);crop(photos[1],697,737,.43);
  g.strokeStyle='#ffc76d';g.lineWidth=3;
  for(const y of [124,720,1415]){g.beginPath();g.moveTo(0,y+120);g.lineTo(1080,y);g.stroke()}
  draw('万 界 狂 想 曲',540,87,46);
  draw('光 影 剧 场',540,1589,122,'#ffeec9');
  draw('鹤引三境     /     第十二响',540,1681,41,'#dfebf0');
  g.setLineDash([16,12]);g.beginPath();g.moveTo(52,1744);g.lineTo(1028,1744);g.stroke();
  draw('踏墨合拍   ·   '+(store.record||0)+' 分       剧情寻物   ·   '+Object.keys(store.wins).length+' / 8',540,1845,39);
  const a=document.createElement('a');a.download='光影剧场-纪念票根.png';a.href=can.toDataURL('image/png');node.append(a);a.click();a.remove()
 }).catch(()=>{if(find('header small'))find('header small').textContent='请在海报载入后重试'})
}
function sceneStrip(id,active=-1){
 const book=titles[id];
 return book.time.scenes.map((sc,i)=>'<button data-cine="cue" data-frame="'+sc.first+'" class="cell109" aria-pressed="'+(active===sc.id)+'"><i style="background-image:url(ink/strip109.webp?v=meridian1);background-size:100% '+(sceneCount*100)+'%;background-position:50% '+((book.thumb+i)*100/(sceneCount-1))+'%"></i><span>'+sc.title+'</span><time>'+timecode(sc.first/fps)+'</time></button>').join('')
}
// 第十二响 · 独立的 45 秒剪辑。沿用剧场弹窗，不读写电影进度或剧情寻物记录。
function openShort45(){
 if(mode!=='browse'||choice!==2||!here())return;
 release();
 mode='short45';node.dataset.mode=mode;node.classList.add('wide109');
 const frame=document.createElement('iframe'), shell=node.querySelector('.shell109');
 frame.title='第十二响 · 45 秒版';
 frame.allow='autoplay; fullscreen';frame.allowFullscreen=true;
 frame.style.cssText='border:0;display:block;position:absolute;inset:0;margin:0;width:100%;height:100%;max-width:none;max-height:none;background:#080c14;z-index:5';
 frame.src='pv45/index.html?v=bell45a#play';
 function receive(e){
  if(e.source!==frame.contentWindow||e.data!=='pv45.close'||mode!=='short45')return;
  if(!here()){release();if(node.open)node.close();return}
  browse(2);find('[data-cine="short45"]')?.focus({preventScroll:true})
 }
 function cleanup(){
  window.removeEventListener('message',receive);
  frame.remove();shell.inert=false;offscreen109.delete(cleanup)
 }
 offscreen109.add(cleanup);window.addEventListener('message',receive);
 shell.inert=true;node.append(frame);frame.focus({preventScroll:true})
}
function browse(i=choice){
 release();mode='browse';choice=i;film=titles[i];node.dataset.mode=mode;
 const saved=store.resume[i],canContinue=saved>120&&saved<frames(i)-90;
 main.innerHTML='<div class="menu109">'+lineUp.map(k=>'<button data-cine="pick" data-i="'+k+'" aria-pressed="'+(i===k)+'">'+titles[k].name+'</button>').join('')+'</div>'+
 '<section class="feature109" style="background-image:linear-gradient(90deg,#060e18f7 0%,#061320b5 33%,#09111c13 78%),linear-gradient(0deg,#040b18b5,transparent 46%),url(ink/'+film.poster+'.webp?v=meridian1)">'+
 '<div><small>'+film.tag+'　 /　'+timecode(Math.round(film.time.duration))+'　 /　'+(i===1?media.quality():'1080p · 60 帧')+'</small><h2>'+film.name+'</h2><p>'+film.note+'</p><footer>'+
 button('watch','播放'+film.name,icon('play')+(canContinue?'继续 '+timecode(saved/fps):'播放影片'),'gold109')+
 (i===2?button('short45','播放第十二响 45 秒版',icon('play')+'45 秒版'):'')+
 (canContinue?button('start','从头开始','从头开始'):'')+(i===1?button('bells','跟随鹤引三境挑战十二次合拍','踏墨合拍'+(store.record?' · '+store.record+' 分':'')):'')+button('tour','双片连映','双片连映')+'</footer></div></section>'+
  '<div class="rail109"><h3>选场</h3><span>'+film.time.scenes.length+' 场</span>'+button('quest','剧情寻物','剧情寻物　'+Object.keys(store.wins).length+' / 8')+'</div><div class="cells109">'+sceneStrip(i)+'</div>'+
  '<div class="info109"><span>'+(i===2?film.time.cuts.length+' 镜　·　'+film.time.scenes.reduce((n,c)=>n+c.lines.length,0)+' 句对白':'41 镜　·　踏墨合拍时点按或按空格。')+'</span>'+
  '<select aria-label="影片画质" class="qualityPV" '+(i===2?'hidden':'')+'><option value="auto">自动画质</option><option value="hd">高清 60 帧</option><option value="eco">省流 30 帧</option></select>'+
  button('lines','从台词选片段','对白索引')+
  '<a href="'+film.cn+'?v=meridian1" download="'+film.name+'-中字版.mp4">'+icon('save')+'中字版</a>'+
  '<a href="'+film.src+'?v=meridian1" download="'+film.name+'.mp4">'+icon('save')+'无字版</a></div>'+
  '<div class="cue109" hidden></div>';
  media.select(find('.qualityPV'));const words=find('.cue109');
  film.time.scenes.forEach(scene=>scene.lines?.forEach(l=>{
   const row=document.createElement('button');row.dataset.cine='cue';row.dataset.frame=Math.max(0,l.frame-18);
   for(const [tag,txt] of [['time',timecode(l.frame/fps)],['b',l.speaker],['span',l.text]]){const e=document.createElement(tag);e.textContent=txt;row.append(e)}
   words.append(row)
  }))
 const cover=find('.feature109');
 if(cover&&!media.constrained()&&!matchMedia('(prefers-reduced-motion:reduce)').matches&&!navigator.connection?.saveData&&!['slow-2g','2g','3g'].includes(navigator.connection?.effectiveType)){
   const preview=document.createElement('video');
   preview.className='preview109';preview.muted=true;preview.autoplay=true;preview.loop=true;preview.playsInline=true;preview.setAttribute('aria-hidden','true');
   preview.onplaying=()=>preview.classList.add('roll109');
   preview.src='ink/'+film.poster+'.mp4?v=meridian1';
   cover.prepend(preview);preview.play().catch(()=>{})
 }
 main.scrollTop=0
}
function shelf(){
 release();mode='shelf';node.dataset.mode=mode;
 const shots=frameMarks();
 main.innerHTML='<div class="rail109">'+button('home','返回选片',icon('back')+'选片')+'<h3>我的收藏</h3><span>本机 · '+shots.length+' / 24</span></div><div class="shelf109"></div>';
 const shelf=find('.shelf109');
 const reel=document.createElement('section');reel.className='pass109';
 reel.innerHTML='<div><small>踏墨合拍　·　最佳 '+(store.record||0)+' 分</small><h3>光影剧场</h3><p>剧情寻物　'+Object.keys(store.wins).length+' / 8</p></div>'+button('ticket','下载竖版纪念票根','保存票根','gold109');
 shelf.before(reel);main.scrollTop=0;
 for(const [i,f] of shots){
  const card=document.createElement('div');
  card.innerHTML='<button data-cine="recall" data-i="'+i+'" data-frame="'+f+'">'+titles[i].name+'　'+stamp(f)+'</button>'+button('remove','移除收藏','移除');
  card.lastElementChild.dataset.id=i+'-'+f;
  const still=document.createElement('i');still.style.backgroundImage='url(ink/'+titles[i].poster+'.webp?v=meridian1)';
  card.firstChild.prepend(still);shelf.append(card)
 }
 if(!shots.length)shelf.textContent='播放时点星标，将喜欢的画面保存在这里。';
 if(media.constrained())return;
 const top=new Map();
 for(const [i,f] of shots){if(!top.has(i))top.set(i,[]);top.get(i).push(f)}
 for(const [id,indices] of top){
  const v=document.createElement('video');v.preload='metadata';v.playsInline=true;v.muted=true;
  const ticket=token;
  const dispose=()=>{offscreen109.delete(dispose);v.onloadedmetadata=v.onseeked=null;v.removeAttribute('src');v.load()};
  offscreen109.add(dispose);
  const next=()=>{if(ticket!==token||!indices.length)return dispose();v.currentTime=(indices[0]+.1)/fps};
  v.onloadedmetadata=next;v.onseeked=()=>{
   if(ticket!==token)return dispose();
   const n=indices.shift(),pic=shelf.querySelector('[data-id="'+id+'-'+n+'"]')?.previousElementSibling?.firstChild;
   if(pic)try{const can=document.createElement('canvas');can.width=288;can.height=162;can.getContext('2d').drawImage(v,0,0,288,162);pic.style.backgroundImage='url('+can.toDataURL('image/jpeg',.88)+')'}catch{}
   next()
  };
  v.src=media.file(titles[id].src)+'?v=meridian1'
 }
}
function askQuestion(id){
 const [i,at,title,answers,ok,reason]=questions[id];const v=find('video');
 v.pause();ask=id;
 const panel=find('.puzzle109');panel.hidden=false;
 panel.innerHTML='<small>剧情寻物　'+(id+1)+' / 8</small><h3>'+title+'</h3><div>'+answers.map((a,j)=>'<button data-cine="answer" data-answer="'+j+'">'+a+'</button>').join('')+'</div><p role="status"></p>'+button('carry','继续观看','继续观看　→','gold109');
 panel.querySelector('[data-cine=carry]').hidden=true;panel.querySelector('button').focus({preventScroll:true})
}
function respond(btn){
 if(!Number.isInteger(ask))return;
 const [filmId,frame,prompt,items,answer,desc]=questions[ask],panel=find('.puzzle109');
 if(+btn.dataset.answer!==answer){btn.disabled=true;panel.querySelector('p').textContent='再看看画面，换个答案试试。';return}
 store.wins[ask]=true;remember109();
 panel.querySelector('p').textContent=desc;
 panel.querySelectorAll('[data-answer]').forEach(b=>b.disabled=true);
 btn.classList.add('solved109');
 const cont=panel.querySelector('[data-cine=carry]');cont.hidden=false;cont.focus({preventScroll:true})
}
function start(i,frame=0,kind='single',paused=false){
 release();index=choice=i;film=titles[i];mode='play';node.dataset.mode=mode;
 const ticket=token;
 main.innerHTML='<div class="watch109"><div class="bar109">'+button('home','返回选片',icon('back')+'选片')+'<strong>'+film.name+'</strong><span>'+(kind==='tour'?'双片连映':kind==='quiz'?'剧情寻物':'')+'</span>'+
 button('sound','开启影片声音','静音')+button('star','收藏此帧',icon('star'))+button('snap','保存高清剧照',icon('save'))+button('fit','全屏观看',icon('frame'))+'</div>'+
 '<div class="project109"><video muted playsinline webkit-playsinline preload="auto" poster="ink/'+film.poster+'.webp?v=meridian1"></video><span class="line109"></span><div class="puzzle109" hidden></div><span class="notice109" role="status"></span></div>'+
 '<input type="range" class="seek109" min="0" max="'+(film.time.frames-1)+'" value="'+frame+'" aria-label="影片进度">'+
 '<div class="tools109">'+button('play','播放或暂停',icon('play'))+button('prev','上一帧',icon('left'))+button('next','下一帧',icon('right'))+
 '<time></time><select aria-label="播放速度">'+[.25,.5,.75,1,1.25,1.5,2].map(q=>'<option value="'+q+'" '+(q===1?'selected':'')+'>'+q+'×</option>').join('')+'</select>'+
 button('cc','字幕','字幕')+button('stops','显示选场','选场')+button('repeat','循环本场','循环')+'</div><div class="cells109" hidden>'+sceneStrip(i)+'</div></div>';
 const v=find('video'),seek=find('input'),subtitle=find('.line109'),msg=find('.notice109');
 const control=cmd=>find('[data-cine="'+cmd+'"]');
 let last=-1,repeat=null,metadata=false,done=false;
 main.scrollTop=0;if(i===1)media.attach(v,control('sound'));else control('sound').hidden=true;if(kind==='quiz'){
  v.dataset.special=kind;
  for(const key of ['stops','repeat','next'])control(key).hidden=true
 }v.playsInline=true;
 function hint(txt,delay=2200){clearTimeout(timer);msg.textContent=txt;if(delay)timer=setTimeout(()=>{msg.textContent=''},delay)}
 function resume(){
  if(ask!==null||!here()||document.hidden)return;
  v.play().catch(e=>{
   if(ticket!==token||e.name==='AbortError')return;
   if(!v.muted&&e.name==='NotAllowedError'){
    media.fallback(v,control('sound'));v.play().catch(()=>hint('点击画面继续播放'));return
   }
   hint('点击画面继续播放')
  })
 }
 function go(n,stop=false){
  if(!metadata||ask!==null)return;
  if(stop)v.pause();
  last=-1;done=false;
  v.currentTime=(Math.min(film.time.frames-1,Math.max(0,n))+.01)/fps
 }
 function paint(time){
  if(ticket!==token||!node.open)return;
  if(!here()){release();if(node.open)node.close();return}
  const f=typeof time==='number'?Math.min(film.time.frames-1,Math.max(0,Math.floor(time*fps+.001))):position();
  if(bells109&&!v.paused&&metadata&&!v.seeking)bells109.sample(f);
  if(f!==last&&!v.seeking&&metadata){
   if(repeat&&(f>=repeat.end||f<repeat.first)){go(repeat.first);resume();return}
   if(kind==='quiz'&&!v.paused&&ask===null){
    const id=questions.findIndex(([id,at],j)=>id===i&&at<=f&&!store.wins[j]);
    if(id>=0)askQuestion(id)
   }
   const tick=last<0||v.paused||Math.abs(f-last)>8||Math.floor(last/6)!==Math.floor(f/6);
   last=f;
   if(tick){seek.value=f;seek.style.setProperty('--pct',100*f/(film.time.frames-1)+'%')}
   const sc=film.time.at(f),line=film.time.cue(f,sc);
   const text=line&&store.cc?line.speaker+'　'+line.text:'';
   if(subtitle.textContent!==text)subtitle.textContent=text;
   if(tick)find('time').textContent=(v.paused?stamp(f):timecode(f/fps))+' / '+timecode(Math.round(film.time.duration));
   const buttons=find('.cells109');
   if(!buttons.hidden&&buttons.dataset.selected!==String(sc.id)){
    buttons.dataset.selected=sc.id;buttons.querySelectorAll('button').forEach((b,j)=>b.setAttribute('aria-pressed',j===sc.id))
   }
   const marked=store.stills.some(x=>x[0]===i&&x[1]===f);if(control('star').getAttribute('aria-pressed')!==String(marked))control('star').setAttribute('aria-pressed',marked);
   if(!['quiz','bells'].includes(kind)&&!done&&f>0&&Math.abs((store.resume[i]||0)-f)>=120){store.resume[i]=f;put()}
  }
 }
 function status(){
  if(ticket!==token)return;
  control('play').innerHTML=icon(v.paused?'play':'pause');
  if(v.paused){last=-1;paint()}
 }
 v.onloadedmetadata=()=>{if(ticket!==token)return;metadata=true;if(frame)go(frame);if(!paused)resume();else paint()};
 v.onseeked=()=>{if(ticket===token)paint()};
 v.onpause=v.onplay=status;
 if(kind==='single'&&matchMedia('(orientation:portrait) and (max-width:680px)').matches){
  find('.cells109').hidden=false
 }
 v.onwaiting=()=>hint('正在载入…',0);v.onplaying=()=>hint('');
 v.onerror=()=>{
  if(ticket!==token||!here())return;
  if(i===1&&!v.dataset.retried){
   v.dataset.retried='1';frame=position()||frame;
   metadata=false;v.src=media.file(film.src,!media.low(v))+'?v=meridian1';
   hint('正在切换可用画质…',0);v.load();return
  }
  hint('影片读取失败，点击此处重试',0)
 };
 msg.onclick=()=>{if(v.error)start(i,position(),kind)};
 v.onended=()=>{
  if(ticket!==token)return;
  if(repeat){go(repeat.first);resume();return}
  if(kind==='bells'){bells109?.sample(film.time.frames-1);return}
  done=true;if(kind!=='quiz'&&kind!=='bells'){store.resume[i]=0;put()}
  if(kind==='tour'||kind==='quiz'){
   const next=lineUp[lineUp.indexOf(i)+1];
   if(next!==undefined){start(next,0,kind);return}
  }
  if(kind==='quiz'){
   ask='finish';const panel=find('.puzzle109');panel.hidden=false;panel.innerHTML='<small>剧情寻物</small><h3>八段回忆　'+Object.keys(store.wins).length+' / 8</h3><p>「我看的是你。」　「尾巴也算啊！」　「钟响了。」</p>'+button('ticket','保存票根','保存票根')+' '+button('home','回到影院','回到影院','gold109');return
  }
  hint('放映结束 · 点击画面重播',0);
  if(kind==='tour'&&i===lineUp.at(-1))hint('连映结束 · 点击画面重看剧场版',0)
 };
 function save(){
  if(v.seeking||v.readyState<2)return hint('画面载入后再保存');
  const can=document.createElement('canvas');can.width=v.videoWidth;can.height=v.videoHeight;
  const f=position();can.getContext('2d').drawImage(v,0,0);
  try{can.toBlob(blob=>{
   if(ticket!==token)return;if(!blob)return hint('此浏览器无法保存图片');
   const a=document.createElement('a');a.download=film.name+'-'+f+'.png';a.href=URL.createObjectURL(blob);
   node.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),45000)
  },'image/png')}catch{hint('浏览器限制了本地剧照导出，可使用系统截图')}
 }
 if(kind==='quiz')seek.disabled=true;
 if(kind==='bells'){
  const label=find('.tools109 time');label.textContent='等光圈收拢';
 }
 if(kind==='bells'){
   v.dataset.special='bells';seek.disabled=true;
   for(const k of ['prev','next','repeat','stops','snap','star'])control(k).hidden=true;
   find('select').hidden=true;
   find('.bar109 span').textContent='踏墨合拍';
   bells109=playBells109(v,find('.project109'),(points,perfect,chain)=>{
    if(ticket!==token||done)return;
    done=true;v.pause();bells109=null;ask='finish';
    find('.mark109')?.remove();store.record=Math.max(store.record||0,points);remember109();
    const panel=find('.puzzle109');panel.hidden=false;
    panel.innerHTML='<small>踏墨合拍　/　最佳 '+store.record+' 分</small><h3>'+points+' 分　'+(points===1200?'十二次全准':points>=900?'御风领航':points>=600?'守桥人':'初试羽封')+'</h3><p>完美 '+perfect+' 次　最长连击 '+chain+' 次</p>'+button('bells','再试一次','再试一次','gold109')+' '+button('ticket','保存票根','保存票根')+' '+button('home','回到影院','回到影院')
   });
  }
 control('cc').hidden=kind==='bells';control('cc').setAttribute('aria-pressed',store.cc);
 v.onclick=()=>{if(ask===null)v.paused?resume():v.pause()};
 find('select').onchange=e=>v.playbackRate=Number(e.target.value);
 seek.oninput=()=>{repeat=null;control('repeat').setAttribute('aria-pressed',false);go(+seek.value)};
 activeKey=(cmd,b)=>{
  if(kind==='bells'&&!['play','sound'].includes(cmd)||kind==='quiz'&&['cue','repeat','stops','more5','next'].includes(cmd))return;
  if(ask!==null&&!['carry','answer','sound'].includes(cmd))return;
  switch(cmd){
   case 'play':v.onclick();break;
   case 'sound':if(i===1)media.toggle(v,control('sound'));break;
   case 'prev':case 'next':repeat=null;control('repeat').setAttribute('aria-pressed',false);go(position()+media.stride(v)*(cmd==='prev'?-1:1),true);break;
   case 'back5':case 'more5':repeat=null;control('repeat').setAttribute('aria-pressed',false);go(position()+(cmd==='back5'?-300:300));break;
   case 'cc':store.cc=!store.cc;put();control(cmd).setAttribute('aria-pressed',store.cc);last=-1;paint();break;
   case 'repeat':repeat=repeat?null:film.time.at(position());control(cmd).setAttribute('aria-pressed',!!repeat);hint(repeat?'循环 · '+repeat.title:'已恢复连续播放');break;
   case 'stops':{const menu=find('.cells109');menu.hidden=!menu.hidden;menu.dataset.selected='';last=-1;paint();if(!menu.hidden)menu.scrollIntoView({block:'nearest'});break}
   case 'cue':repeat=null;control('repeat').setAttribute('aria-pressed',false);go(+b.dataset.frame);find('.cells109').hidden=true;main.scrollTop=0;resume();break;
   case 'snap':save();break;
   case 'star':{
    const f=position(),match=store.stills.findIndex(x=>x[0]===i&&x[1]===f);
    if(match>=0){store.stills.splice(match,1);hint('已移除收藏')}
    else{if(store.stills.length>=24)return hint('收藏已满，请先移除一张');store.stills.unshift([i,f]);hint('已收藏 '+stamp(f))}
    remember109();last=-1;paint();break
   }
   case 'answer':respond(b);break;
   case 'carry':ask=null;find('.puzzle109').hidden=true;resume();break
  }
 };
 if(i===1)v.leaveFilm=PvGifts90.bind(v);
 Director90.watch(v,paint);
 v.src=media.file(film.src)+'?v=meridian1';
 if(!paused)resume()
}
node.addEventListener('click',e=>{
 const b=e.target.closest('button[data-cine]');if(!b)return;if(!here()){node.close();return}
 const cmd=b.dataset.cine;
 if(cmd==='exit'){release();node.close();return}
 if(cmd==='fit'){
  node.classList.toggle('wide109');
  if(node.classList.contains('wide109'))main.scrollTop=0;
  return
 }
 if(cmd==='pick'&&lineUp.includes(+b.dataset.i))return browse(+b.dataset.i);
 if(cmd==='short45')return openShort45();
 if(cmd==='home')return browse();
 if(cmd==='shelf')return shelf();
 if(cmd==='ticket')return makeTicket109();
 if(cmd==='lines'){
  const sheet=find('.cue109');sheet.hidden=!sheet.hidden;
  if(!sheet.hidden)sheet.scrollIntoView({block:'nearest'});return
 }
 if(cmd==='remove'){store.stills=frameMarks().filter(x=>x.join('-')!==b.dataset.id);remember109();return shelf()}
 if(cmd==='recall')return start(+b.dataset.i,+b.dataset.frame,'single',true);
 if(cmd==='watch'||cmd==='start'){
  const f=store.resume[choice];
  return start(choice,cmd==='watch'&&f>120&&f<frames(choice)-90?f:0)
 }
 if(cmd==='bells')return start(1,0,'bells');
 if(cmd==='tour')return start(lineUp[0],0,'tour');
 if(cmd==='quest'){
  let j=questions.findIndex((_,n)=>!store.wins[n]);
  if(j<0){store.wins={};put();j=0}
  const id=questions[j][0];return start(id,j?Math.max(0,questions[j][1]-245):0,'quiz')
 }
 if(cmd==='cue'&&mode==='browse')return start(choice,+b.dataset.frame);
 if(mode==='play')activeKey(cmd,b)
});
node.addEventListener('keydown',e=>{
 e.stopPropagation();
 if(e.isComposing||!here())return;
 if(e.key==='Escape'){e.preventDefault();if(node.classList.contains('wide109'))node.classList.remove('wide109');else if(mode==='browse')node.close();else browse();return}
 if(bells109&&[' ','Enter'].includes(e.key)&&!e.repeat&&!e.target.matches('select,input,[data-cine=home],[data-cine=fit],[data-cine=shelf],[data-cine=exit]')){
  e.preventDefault();if(find('video').paused)activeKey('play');else bells109.hitNow();return
 }
 if(mode!=='play'||e.target.matches('input,select')||e.ctrlKey||e.metaKey||e.altKey)return;
 if(e.key===' '&&e.target.matches('button'))return;
  if(e.repeat&&['m','s','f',' '].includes(e.key)){e.preventDefault();return}
 const cmd=({' ':'play',ArrowLeft:'back5',ArrowRight:'more5',',':'prev','.':'next',s:'snap',f:'fit',m:'sound'})[e.key];
 if(cmd){e.preventDefault();if(cmd==='fit')find('[data-cine=fit]').click();else activeKey(cmd)}
});
node.onclose=()=>{
 if(node.open)return;
 release();main.replaceChildren();node.classList.remove('wide109');
 if(mutedCover&&!document.hidden&&focused?.isConnected&&focused.closest('section')?.classList.contains('classic-open'))focused.play().catch(()=>{});
};
document.addEventListener('wss-film-size',()=>{if(here()&&mode==='browse')browse(choice)});
 document.addEventListener('visibilitychange',()=>{if(node.open&&document.hidden)find('video')?.pause();else if(node.open)find('.preview109')?.play().catch(()=>{})});
window.addEventListener('pagehide',()=>{if(node.open){mutedCover=false;release();node.close()}});
node.addEventListener('cancel',e=>{if(mode!=='browse'){e.preventDefault();browse()}});
document.addEventListener('keydown',e=>{
 if(!node.open||e.key!=='Escape')return;
 if(e.repeat){e.stopImmediatePropagation();e.preventDefault();return}
 e.stopImmediatePropagation();e.preventDefault();
 if(node.classList.contains('wide109'))node.classList.remove('wide109');
 else if(mode!=='browse')browse();
 else node.close()
},true);
launch.onclick=e=>{
 e.preventDefault();e.stopPropagation();
 if(node.open)return;
 keyAtOpen=storageKey();const saved=read(),savedProfile=window.__WSS_CURRENT_USER&&typeof PROFILE!=='undefined'?PROFILE.cinema109:null;
 store={stills:[],resume:{},wins:{},cc:true,...saved};
 if(store.reelEdition!=='meridian1'){
   store.previousEdition={version:store.edition114||'classic',stills:store.stills,resume:store.resume,wins:store.wins};
   store.resume={2:store.resume?.[2]||0};
   store.stills=(Array.isArray(store.stills)?store.stills:[]).filter(a=>Array.isArray(a)&&a[0]===2);
   store.wins={};store.reelEdition='meridian1'
 }
 if(savedProfile){
   store.wins={...savedProfile.meridianWins,...store.wins};
   store.record=Math.max(Number.isInteger(savedProfile.record)?savedProfile.record:0,Number.isInteger(store.record)?store.record:0);
   if(Array.isArray(savedProfile.stills)){
    const local=Array.isArray(store.stills)?store.stills:[];
    const remote=savedProfile.stills.filter(a=>Array.isArray(a)&&(a[2]==='meridian1'||a[0]===2)).map(a=>a.slice(0,2));
    store.stills=[...local,...remote].filter((m,i,a)=>Array.isArray(m)&&a.findIndex(b=>Array.isArray(b)&&b[0]===m[0]&&b[1]===m[1])===i)
   }
 }
 if(!Array.isArray(store.stills))store.stills=[];
 store.stills=frameMarks().slice(0,24);
 if(!store.resume||typeof store.resume!=='object')store.resume={};
 if(!store.wins||typeof store.wins!=='object'||Array.isArray(store.wins))store.wins={};
 for(const k of Object.keys(store.wins))if(!/^[0-7]$/.test(k)||store.wins[k]!==true)delete store.wins[k];
 for(const k of lineUp)if(!Number.isSafeInteger(store.resume[k])||store.resume[k]<0||store.resume[k]>=frames(k))store.resume[k]=0;
 if(!Number.isInteger(store.record)||store.record<0||store.record>1200)store.record=0;
 focused=document.querySelector('#pv-film');mutedCover=!!focused&&!focused.paused;
 if(mutedCover)focused.pause();
 put();node.showModal();browse(1)
};
})();
