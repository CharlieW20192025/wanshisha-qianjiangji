/* 十六渡 · 归信。与今日行旅、跨馆星途共用一次结算，文字和动画不参与结果判定。 */
window.Ferry110=(()=>{
'use strict';
const R=RiverTales,A=Atlas110,icon=A.glyph,stars=A.stars,doc=document;
const paths=['heron','pass','tiger','midnight','storm','letters','atlas','orrery','morning','bazaar'];
const art=(tag,size='')=>'ink/delta110/'+tag+size+'.webp';
const photo=(name,cls='')=>`<picture class="art ${cls}" aria-hidden="true" style="background-image:url('${art(name,'-s')}')"><img alt="" src="${art(name)}" decoding="async" draggable="false" onerror="this.hidden=true"></picture>`;
const land=n=>Voyage110.ports[n][3],act=n=>n>>2,ord=i=>'一二三四'[i],num=n=>String(n).padStart(2,'0');
const week=()=>R.weekly(getTodayKey()),defaultWeek=k=>({key:k,wins:{},ports:{},paid:0});
const read=()=>PROFILE.tales110||{},key=n=>'s'+n,wkey=n=>'w'+n;
const id=()=>String(window.__WSS_CURRENT_USER||'guest');
const hallKeys=Object.freeze(Object.keys(A.hallName));
function weekData(s=read(),k=week().key){return s.week?.key===k?s.week:defaultWeek(k)}
function value(s,k){return Number(s?.[k])||0}
function count(o){return hallKeys.filter(k=>o?.[k]).length}
function stats(s=read(),w=weekData(s)){
 const all=R.chapters.map((_,i)=>value(s.scores,i)),n=all.filter(Boolean).length;
 const journal=R.chapters.reduce((c,_,i)=>c+Number(!!(s.choices?.[i]&1))+Number(!!(s.choices?.[i]&2)),0);
 const dock=Object.values(w.ports||{}),stars=all.reduce((a,b)=>a+b,0),focus=all.findIndex(x=>!x);
 const unique=count(s.stamps),hits=count(w.wins),weeklyStars=dock.reduce((a,b)=>a+b,0);
 return {n,stars,journal,focus:focus<0?15:focus,all,hits,unique,dock:dock.length,weeklyStars}
}
function prizes(s=read(),w=weekData(s)){
 const t=stats(s,w);
 return [
  [true,'百戏相逢','本周赢得两个不同场馆',t.hits,2,120,20],
  [true,'两岸点灯','本周通过两幅变阵图',t.dock,2,180,30],
  [true,'长风满帆','本周通过全部三图，跨两馆，共得 7 星',t.weeklyStars,7,280,40,t.dock===3&&t.hits>=2],
  [false,'初识江湖','累计在 3 个场馆获胜',t.unique,3,160,25],
  [false,'千里来信','累计在 6 个场馆获胜',t.unique,6,220,35],
  [false,'九城同游','累计在 9 个场馆获胜',t.unique,9,300,45],
  [false,'十二馆印','集齐十二个场馆的首胜章',t.unique,12,600,100],
  [false,'长路见星','十六渡剧情累计获得 24 星',t.stars,24,320,60],
  [false,'江海无缺','十六渡剧情全三星',t.stars,48,660,120],
  [false,'两种答案','以两种选择分别通过每一章',t.journal,32,520,80]
 ].map(([weekly,name,note,cur,goal,gold,pts,extra=true],i)=>{
   const flag=1<<i,paid=!!((weekly?w.paid:s.paid)&flag);
   return {weekly,name,note,cur:Math.min(cur,goal),goal,gold,pts,paid,flag,ready:!paid&&cur>=goal&&extra}
 })
}
function available(s=read()){
 const st=stats(s);return [true,st.n>=1||st.unique>=3,st.n>=5||st.unique>=6,st.n>=9||st.unique>=9,st.n>=13||st.unique>=12,st.n>=16,true,true,true,true]
}
function wallpaper(){
 const s=read(),i=paths.indexOf(s.wall);
 return i>0&&available(s)[i]?s.wall:'heron'
}
function record(patch,k){
 if(!hallKeys.includes(k))return '';
 const s=patch.tales110||read(),q=week();
 if(s.week?.key>q.key)return '';
 const w=weekData(s,q.key);
 if(w.wins?.[k])return '';
 const first=!s.stamps?.[k],wins={...w.wins,[k]:1},stamps={...s.stamps,[k]:1};
 const next={...s,week:{...w,wins},stamps};
 if(w.key!==s.week?.key)next.runs=stripWeek(s.runs);
 patch.tales110=next;
 const hits=count(wins);
 return [first?'收集 '+A.hallName[k]+' 馆印':'',hits===1?'周挑战获得护甲':hits===2?'周挑战获得飞跃':''].filter(Boolean).join(' · ')
}
function stripWeek(runs){return Object.fromEntries(Object.entries(runs||{}).filter(([k])=>k[0]!=='w'))}
function merge(a={},b={}){
 const f=(x={},y={},op=Math.max)=>{
  const v={...x};for(const [k,n]of Object.entries(y))v[k]=v[k]?op(v[k],n):n;return v
 };
 const l=a.week||{},r=b.week||{},same=l.key===r.key;
 const w=same?{...r,...l,paid:l.paid|r.paid,ports:f(l.ports,r.ports),wins:f(l.wins,r.wins)}:l.key>=(r.key??-Infinity)?l:r;
 return {...b,...a,paid:a.paid|b.paid,stamps:f(a.stamps,b.stamps),choices:f(a.choices,b.choices,(x,y)=>x|y),scores:f(a.scores,b.scores),
  best:f(a.best,b.best,Math.min),finals:a.finals|b.finals,week:w.key!==undefined?w:undefined,
  runs:{...(r.key===w.key?b.runs:stripWeek(b.runs)),...(l.key===w.key?a.runs:stripWeek(a.runs))}}
}
function report(s=read()){
 const t=stats(s),ready=prizes(s).filter(x=>x.ready).length;
 return {n:t.n,stars:t.stars,next:R.chapters[t.focus].title,ready,weekly:t.dock,halls:t.unique}
}
let host,root,slot,user,baseDay,chapter=0,weekly=false,view='map',run=null,arm='',tip=-1,preview=null,guide=false,confirm='',page=0,delay=0,routeMap=null;
const $=s=>root.querySelector(s),el=s=>doc.getElementById(s);
const ok=()=>host?.open&&slot===PROFILE&&user===id();
window.Credit89?.watch?.('ferry',()=>{
 if(!host?.open||view!=='board'||!run)return null;
 return ok()&&!run.won&&!R.grade(run.g,run.state)&&!guide&&!confirm&&!$('.history')?'ferry':''
});
const motion=()=>A.motion();
const say=(text,ms=2700)=>{
 const box=$('output');if(!box)return;
 box.hidden=false;box.textContent=text;clearTimeout(delay);delay=setTimeout(()=>box.hidden=true,ms)
};
function reset(){
 if(host?.open)host.close();slot=null;user=null;run=null;confirm='';baseDay=null;routeMap=null;
 clearTimeout(delay)
}
function save(patch,defer=false){
 if(!ok()||!A.commit(patch,defer)){
  say('本次未写入。请检查存储空间与当前账号，原进度保留。',4200);
  return false
 }
 return true
}
function payment(s,gold,pts){
 const v=PROFILE.events||{points:200};
 return {tales110:s,yuanbao:(Number(PROFILE.yuanbao)||0)+gold,events:{...v,points:(Number(v.points)||0)+pts}}
}
function claim(all=true,weeklyOnly=false){
 const s=read(),w=weekData(s),v=prizes(s,w).filter(x=>x.ready&&(all||x.weekly===weeklyOnly));
 if(!v.length||s.week?.key>week().key)return;
 let gold=0,pts=0,paid=s.paid||0,bits=w.paid||0;
 for(const x of v){gold+=x.gold;pts+=x.pts;if(x.weekly)bits|=x.flag;else paid|=x.flag}
 const next={...s,paid,week:{...w,paid:bits},runs:s.week?.key===w.key?s.runs:stripWeek(s.runs)};
 if(!save(payment(next,gold,pts)))return;
 A.sync();draw(true);A.sound('win');say('领取 '+v.length+' 项 · 元宝 +'+gold+'　积分 +'+pts)
}
function availableChapter(i,s=read()){return i===0||!!s.scores?.[i-1]}
function info(i,w=false,s=read()){
 if(!Number.isInteger(i)||i<0||i>=16)return null;
 const q=week(),data=weekData(s,q.key),idx=q.set.indexOf(i);
 if(w?(idx<0||s.week?.key>q.key):!availableChapter(i,s))return null;
 const k=w?wkey(i):key(i);
 const opts=w?{mirror:q.variant,phase:q.phase,bonus:Math.min(count(data.wins),2)}:{};
 return {k,i,w,opts,q,s,r:w&&q.key!==s.week?.key?null:s.runs?.[k],stars:w?value(data.ports,i):value(s.scores,i)}
}
function restore(meta){
 const v=meta?.r;
 if(!v||![0,1].includes(v.pick)||!Array.isArray(v.path)||!v.path.length)return null;
 const g=R.build(meta.i,v.pick,meta.opts),p=R.replay(g,v.path);
 if(!p||R.grade(g,p)>0)return null;
 return {...meta,g,path:v.path.slice(),state:p,won:0,effect:''}
}
function begin(pick,force=false){
 const m=info(chapter,weekly);if(!m)return;
 const resume=restore(m);
 if(pick===-1&&resume)run=resume;
 else{
  if(![0,1].includes(pick))return;
  if(resume&&!force){confirm='start '+pick;renderIntro();return}
  const g=R.build(m.i,pick,m.opts);
  run={...m,g,path:[],state:g.base,won:0,effect:''};
  if(resume&&!write(run,[],g.base))return
 }
 view='board';arm='';tip=-1;preview=null;guide=false;confirm='';draw()
}
function ending(s){
 let n=0;
 for(let i=0;i<16;i++)n+=Number(s.route?.[i]===1);
 return n<=5?0:n>=11?1:2
}
function write(b,path,z){
 if(b.w&&b.q.key!==week().key)return roll();
 const s=read(),w=weekData(s),v={...s,runs:s.week?.key===w.key?{...s.runs}:stripWeek(s.runs)},score=R.grade(b.g,z);
 if(b.w)v.week=w;
 if(path.length&&score<=0)v.runs[b.k]={pick:b.g.pick,path};else delete v.runs[b.k];
 let effect='',gold=0,pts=0;
 if(score>0){
  if(b.w){
   if(!w.ports[b.i])effect='已计入本周变阵';
   else effect=score>w.ports[b.i]?'刷新本周星数':'本周已通关';
   v.week={...w,ports:{...w.ports,[b.i]:Math.max(score,w.ports[b.i]||0)}}
  }else{
   const first=!s.scores?.[b.i],branch=1<<b.g.pick,old=value(s.choices,b.i);
   v.scores={...s.scores,[b.i]:Math.max(score,value(s.scores,b.i))};
   v.route={...s.route,[b.i]:b.g.pick};
   v.choices={...s.choices,[b.i]:old|branch};
   v.best={...s.best,[b.i]:Math.min(path.length,s.best?.[b.i]||Infinity)};
   if(b.i===15)v.finals=(s.finals||0)|(1<<ending(v));
   if(first){gold=80;pts=15;effect='首通 · 元宝 +80　积分 +15'}
   else effect=!(old&branch)?'第二条分支已收入信笺':score>s.scores[b.i]?'星级提升':'重游完成 · 首奖已领'
  }
 }
 if(!save(gold?payment(v,gold,pts):{tales110:v},score<=0))return false;
 b.path=path;b.state=z;b.won=Math.max(0,score);b.effect=effect;
 if(score>0){A.sync();A.sound('win')}
 return true
}
function roll(){
 const next=week().key;
 if(!ok()||next===baseDay)return false;
 baseDay=next;
 if(weekly||view==='weekly'||view==='album'){
  confirm='';run=null;weekly=false;view='weekly';draw();say('新一周的地图已到港，请重新选关。')
 }
 return false
}
function travel(a){
 const b=run;if(!b||view!=='board'||guide||b.won||confirm)return;
 const old=b.state,next=R.play(b.g,old,a);if(!next)return;
 const path=[...b.path,a],before=R.forecast(b.g,old,a>=9);
 if(!write(b,path,next))return;
 b.note=R.describe(b.g,old,next);
 arm='';tip=-1;preview=null;board(old,before);
 if(b.won)showResult();
 else if(next.hp<old.hp||R.grade(b.g,next)<0)A.sound('cancel')
}
function backstep(restart=false){
 const b=run;if(!b||b.won&&!restart||!b.path.length)return;
 const path=restart?[]:b.path.slice(0,-1),after=R.replay(b.g,path);
 if(!after||!write(b,path,after))return;
 arm='';tip=-1;confirm='';guide=false;preview=null;b.note=restart?'已回到出发点。':'撤回一步，巡守也已归位。';draw()
}
function actionName(a){
 const d=a>=9?a-9:a>=5?a-5:a;
 return (a>=9?'定时 · ':a>=5?'飞跃 · ':'')+['向上','向右','向下','向左','等待'][d]
}
function hint(){
 const {g,state:z,path}=run;
 const route=[...TrailHints[g.id][2*g.offset+g.pick]].map(x=>parseInt(x,16)).map(a=>{
  const d=a>=9?a-9:a>=5?a-5:a;
  return d===4?a:a-d+Number(['0123','0321','2103','2301'][g.mirror][d])
 });
 // If the player diverged but later rejoined the demonstrated route, give a valid suffix.
 let a=-1;
 for(let i=route.length-1;i>=0;i--){
  let cur=z;
  for(let j=i;j<route.length&&cur;j++)cur=R.play(g,cur,route[j]);
  if(cur&&R.grade(g,cur)===3){a=route[i];break}
 }
 if(a<0){
  let n=0;while(path[n]===route[n]&&n<path.length)n++;
  return say('可先撤回 '+Math.max(path.length-n,1)+' 步，接回三星示范路线。')
 }
 tip=a;arm=a>=9?'freeze':a>=5?'jump':'';preview=null;
 run.note='指路 · '+actionName(a)+'，到 '+R.coord(R.play(g,z,a).p)+'。';board()
}

// Map, letters and board share a focus boundary. The saved path is the only source of board state.
const btn=(op,t,cl='',disabled=false,attr='')=>`<button type="button" data-t="${op}" class="${cl}" ${disabled?'disabled':''} ${attr}>${t}</button>`;
const pr=(op,key,name,c='')=>btn(op,icon(key),c+' round',false,'aria-label="'+name+'" title="'+name+'"');
const piece=(i,cl='')=>`<i class="piece ${cl}" aria-hidden="true" style="--a:${(i%4)*100/3}%;--b:${(i>>2)*100/3}%"></i>`;
const stamp=(i)=>`<span class="seal"><i>${R.chapters[i].stamp}</i></span>`;
const paidTag=(x)=>`<em class="tag ${x?'lit':''}">${x?'已送达':'待送'}</em>`;
const splash=i=>i===3?'bazaar':i===11?'morning':i===15?'letters':R.paint[act(i)];
const place=(i)=>`<span class="number">第 ${num(i+1)} 渡</span>${R.ports[i]}`;
const label=(t,n)=>`<div class="eyebrow"><i>${t}</i>${n}</div>`;
const cb=()=>week().set.indexOf(chapter);
const plates=['江上来信','险关索桥','雪轮初醒','缺了一齿','万流归海','寄往今天','十六渡全图','金鱼巡星','窗前家书','上元灯会'];
let zoom=false,memo='',scrollPos=0,photoAt=0,backTo='',prevMap='',boardAt=0;
function mount(){
 host=doc.createElement('dialog');host.id='ferry110';host.setAttribute('aria-label','十六渡 · 归信');
 host.style.cssText='border:0;padding:0;inset:0;margin:auto;max-width:100vw;max-height:100dvh;width:min(1640px,100vw);height:min(1060px,100dvh);background:#071921;color:#fff1cc;box-shadow:0 25px 120px #000d;overflow:hidden;';
 const frame=doc.createElement('div');frame.style.height='100%';host.append(frame);doc.body.append(host);
 root=frame.attachShadow({mode:'open'});
 root.innerHTML=(window.WssLetter?.shadow||'')+`<link rel="stylesheet" href="ferry110.css?v=river110"><main><header></header><section id="page"></section><output role="status" aria-live="polite" hidden></output></main>`;
 root.addEventListener('click',event);
 root.addEventListener('keydown',e=>{
  if(!ok()||e.ctrlKey||e.altKey||e.metaKey||e.repeat)return;
  if(view==='board'&&!guide&&!confirm&&!run.won){
   const d=['ArrowUp','ArrowRight','ArrowDown','ArrowLeft'].indexOf(e.key);
   if(d>=0){e.preventDefault();e.stopPropagation();cell(action(d))}
   else if(e.code==='KeyZ'){e.preventDefault();backstep()}
   else if(e.code==='KeyH'){e.preventDefault();hint()}
  }
  if(view==='gallery'&&['ArrowRight','ArrowLeft'].includes(e.key)){e.preventDefault();flip(e.key==='ArrowRight'?1:-1)}
 });
 host.addEventListener('cancel',e=>{e.preventDefault();back()});
 host.addEventListener('close',()=>{if(!host.open){run=null;user=null;slot=null;clearTimeout(delay)}});
 doc.addEventListener('visibilitychange',()=>{if(!doc.hidden&&ok())roll()});
}
function open(mode='map'){
 if(!host)mount();
 slot=PROFILE;user=id();baseDay=week().key;run=null;weekly=false;confirm='';page=0;memo='';
 const t=stats();chapter=t.focus;
 view=['map','weekly','album'].includes(mode)?mode:'map';
 $('output').hidden=true;
 if(!host.open)host.showModal();draw()
}
function back(){
 if(confirm||guide){confirm='';guide=false;draw(true);return}
 if($('.history')){$('.history').parentElement.remove();return}
 if(view==='gallery'){view=backTo||'album';draw(true);return}
 if(view==='board'){run=null;view=weekly?'weekly':'map';weekly=false;draw();return}
 if(view==='intro'){view=weekly?'weekly':'map';weekly=false;draw();return}
 if(view==='map'){leave();return}
 view='map';weekly=false;draw()
}
function leave(){
 reset();openWssCalendar('home')
}
function bar(){
 const onBoard=view==='board',tabs=['map','weekly','album'],s=read(),p=prizes(s);
 const nav=tabs.map((k,i)=>btn('nav '+k,['渡口图','周挑战','信笺集'][i]+(p.some(x=>x.ready&&(i===1?x.weekly:i===2&&!x.weekly))?'<i class="alert"></i>':''),k===view?'on':'')).join('');
 $('header').innerHTML=`<div class="brand">${pr('back','back','返回上一页')}<b>${onBoard?R.chapters[chapter].title:'十六渡'}</b><small>${onBoard?(weekly?'本周变阵':'第 '+num(chapter+1)+' 渡')+'　·　'+R.ports[chapter]:'归信'}</small></div>
  <nav>${onBoard?btn('guide',icon('book')+'图例')+btn('retry',icon('refresh')+'重开','',!run.path.length):view==='gallery'?btn('back','收起原画'):view==='intro'?btn('back',weekly?'本周变阵':'渡口图'):nav}${pr('leave','close','返回今日行旅','exit')}</nav>`
}
function draw(keep=false){
 const box=$('#page'),scroll=keep?box.scrollTop:0;
 $('main').classList.toggle('eco',!motion());
 $('main').dataset.view=view;
 bar();box.scrollTop=0;
 if(view==='map')mapView();
 if(view==='intro')renderIntro();
 if(view==='board'){board();if(run.won)showResult()}
 if(view==='weekly')weekView();
 if(view==='album')album();
 if(view==='gallery')gallery();
 if(keep)box.scrollTop=scroll
}
function mapView(){
 const t=stats(),w=weekData(),i=chapter;
 const id=i=>R.pos[i].join(' ');
 const lines=R.pos.slice(1).map(([x,y],i)=>{
  const [a,b]=R.pos[i];
  return `<path d="M${id(i)} Q${(x+a)/2+(i%2?2:-2)} ${(y+b)/2+3} ${x} ${y}" class="${i<t.n?'done':''}" />`
 }).join('');
 const pins=R.pos.map(([x,y],j)=>{
  const name=R.ports[j],v=t.all[j],lock=!availableChapter(j);
  return btn('pin '+j,`<b>${v===3?icon('star'):num(j+1)}</b><span>${name}</span>`,'port '+(lock?'locked':v?'visited':'next'),false,'data-id="'+j+'" style="left:'+x+'%;top:'+y+'%" aria-label="第 '+(j+1)+' 渡 '+name+(lock?' 未开放':v?' '+v+' 星':' 可挑战')+'"')
 }).join('');
 $('#page').innerHTML=`<div class="atlas">
 <div class="world">
  <div class="mapTop"><div><h2>一封迟到的信</h2><span>${t.n} / 16 渡　${icon('star')} ${t.stars} / 48</span></div>
   <div>${btn('locate',icon('compass')+'定位','')}${pr('zoom','case','放大或缩小地图')}</div></div>
  <div class="mapFrame"><div class="mapScroll"><div class="mapPlate ${zoom?'zoom':''}">
   ${photo('atlas')}
   <svg class="line" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">${lines}</svg>
   ${pins}</div></div></div>
  <div class="acts">${R.acts.map((x,i)=>btn('act '+i,`<small>第${ord(i)}幕</small> ${x} ${t.all[4*i+3]?icon('check'):''}`)).join('')}</div>
 </div><aside id="story"></aside></div>`;
 const area=$('.mapScroll');
 let from;
 area.onpointerdown=e=>{
  if(e.pointerType!=='mouse'||e.target.closest('button')||e.button!==0)return;
  from=[e.clientX,e.clientY,area.scrollLeft,area.scrollTop];area.setPointerCapture(e.pointerId)
 };
 area.onpointermove=e=>{
  if(!from)return;
  area.scrollLeft=from[2]+from[0]-e.clientX;area.scrollTop=from[3]+from[1]-e.clientY
 };
 area.onlostpointercapture=()=>from=null;
 mapDetail(true)
}
function locate(first=false){
 const node=$('.port.active'),area=$('.mapScroll');if(!node||!area)return;
 area.scrollTo({left:node.offsetLeft-area.clientWidth/2,top:node.offsetTop-area.clientHeight/2,behavior:first||!motion()?'instant':'smooth'})
}
function mapDetail(first=false){
 const c=R.chapters[chapter],a=act(chapter),t=stats(),s=read(),lock=!availableChapter(chapter),m=info(chapter),pending=restore(m),done=t.all[chapter];
 for(const b of root.querySelectorAll('.port'))b.classList.toggle('active',+b.dataset.id===chapter);
 for(const b of root.querySelectorAll('.acts button'))b.classList.toggle('on',b.dataset.t==='act '+a);
 const box=$('#story');
 box.innerHTML=`<div class="jacket">
  ${photo(lock?'atlas':splash(chapter))}${!lock&&available(s)[paths.indexOf(splash(chapter))]?pr('photo '+paths.indexOf(splash(chapter)),'case','查看原画','enlarge'):''}
  <div>${label('第'+ord(a)+'幕',place(chapter))}<h2>${c.title}</h2></div>
 </div>
 <div class="synopsis">
  <div class="progress">${lock?icon('lock'):stars(done)}<small>${lock?'前一章通关后开放':done?'最佳 '+s.best[chapter]+' 步 · 选项 '+((s.choices[chapter]===3)?2:1)+'/2':'首通 +80 元宝 · +15 积分'}</small></div>
  <p class="lead">${lock?'前往'+R.ports[chapter-1]+'，完成「'+R.chapters[chapter-1].title+'」后继续送信。':c.scene}</p>
  <div class="guideText">${icon('flag')}<span>${c.aim}</span></div>
  <div class="storyBtns">${lock?btn('locate','去第 '+num(t.focus+1)+' 渡 '+icon('arrow'),'primary'):pending?btn('intro '+chapter,'换行装','')+btn('begin -1','接着走 · '+pending.path.length+' 步','primary'):btn('intro '+chapter,(done?'重读此章':'拆开信笺')+icon('arrow'),'primary')}</div>
 </div>`;
 box.scrollTop=0;
 if(first){(globalThis.Motion136?.frame||requestAnimationFrame)(()=>locate(true));root.querySelector('link').onload=()=>locate(true)}
 else locate()
}
function renderIntro(){
 const m=info(chapter,weekly);if(!m)return;
 const c=R.chapters[chapter],resume=restore(m),x=c.lines,v=m.s;
 $('#page').innerHTML=`<div class="reading">
  <div class="illust">${photo(splash(chapter))}
   <div>${label(weekly?'本周变阵':'第'+ord(act(chapter))+'幕',place(chapter))}
    <h1>${c.title}</h1>
    <p>${c.scene}</p></div>
  </div>
  <div class="letter">
   <div class="dialog"><p><b>${x[0]}</b>${x[1]}</p><p><b>${x[2]}</b>${x[3]}</p></div>
   <div class="mission">
    <h3>${icon('flag')} ${c.aim}</h3><p>${c.rule}</p>
    <small>${weekly?'本周跨馆加成　护甲 +'+Number(!!m.opts.bonus)+'　飞跃 +'+Number(m.opts.bonus>=2):'通关一星 · 全程不失体力再加一星 · 拾取宝箱再加一星'}</small>
   </div>
   ${resume?btn('begin -1','继续 · '+c.choice[resume.g.pick][0]+'　已行 '+resume.path.length+' 步 '+icon('arrow'),'primary wide'):''}
   <div class="pickTitle">选择出发方式 <small>基础携带 1 次飞跃</small></div>
   <div class="loadout">${c.choice.map(([t,k],i)=>{
    const [name,copy,glyph]=R.tools[k],done=!weekly&&(v.choices?.[chapter]&(1<<i));
    return btn('begin '+i,`<i>${icon(glyph)}</i><div><strong>${t} ${done?icon('check'):''}</strong><small>${name} · ${copy}</small></div>${icon('arrow')}`)
   }).join('')}</div>
  </div></div>${confirmation()}`
}
function confirmation(){
 if(!confirm)return '';
 return `<div class="scrim"><div class="box" role="alertdialog"><h3>${confirm==='restart'?'重新出发？':'重新选择行装？'}</h3><p>本关未完成的步数将重置。已获得的星级与奖励会保留。</p><div class="row">${btn('cancel','保留进度')}${btn('ok','重新开始','primary')}</div></div></div>`
}

const enemies={guard:[1,'巡守'],bow:[2,'弩手'],tiger:[3,'机关虎']},things={
 '#':[4,'山石'],E:[5,'城门'],o:[6,'潮门'],l:[7,'引航灯'],b:[8,'纸舟'],m:[9,'信卷'],'?':[10,'宝箱'],C:[11,'木车'],k:[14,'晶钥'],g:[15,'竹丛']
};
function action(d){return arm==='freeze'?9+d:arm==='jump'&&d!==4?5+d:d}
function selections(g,z){
 const legal=new Map();
 if(R.grade(g,z))return legal;
 for(let d=0;d<5;d++){
  const a=action(d),s=R.play(g,z,a);
  if(!s)continue;
  let i=R.next(z.p,d);if(arm==='jump'&&d!==4)i=R.next(i,d);
  legal.set(i,{a,s})
 }
 return legal
}
function meaning(g,z,f,i){
 const u=f.units.find(x=>x.p===i),tile=g.cells[i],claimed=!!(g.bit[i]&z.taken);
 if(z.cart===i)return R.cartOK(g,z)?'木车已到位':'木车 · 从相邻格走向它即可推动';
 if(u)return enemies[u.kind][1]+(u.off?' · 已停火':u.d>=0?' · 向'+['上','右','下','左'][u.d]+'攻击':' · 本步休息')+(u.n!==i?'，将去 '+R.coord(u.n):'');
 if(f.block[i])return '巡守将占用此格，本步不可落脚';
 if(tile==='=')return z.cracked&g.slot[i]?'薄冰已塌陷':'薄冰 · 离开后会塌陷';
 if(tile==='x')return R.locked(g,z,i)?'闸锁 · 取齐晶钥解锁':'闸锁已解开';
 if(tile==='X')return '车位 · 将木车推入蓝框';
 if(tile==='~')return f.hit[i]&8?'潮水正在上涨':'本步退潮';
 if(tile==='o')return '潮门 · 连通 '+R.coord(g.gates.find(n=>n!==i));
 if(tile==='g')return '竹丛 · 不受敌人攻击';
 if(tile==='l')return claimed?'引航灯已点亮':g.c.order?'引航灯 · 顺序 '+(g.lanterns.indexOf(i)+1):'引航灯';
 if(tile==='E')return R.complete(g,z)?'任务完成，可离开':'先完成任务，再进城门';
 return claimed?'已拾取':things[tile]?.[1]||'平地'
}
function token(g,z,f,i,u){
 const tile=g.cells[i],claimed=g.bit[i]&z.taken;
 let part='';
 if(tile==='=')part=`<i class="bridge ${z.cracked&g.slot[i]?'pit':''}"></i>`;
 else if(tile==='~')part=`<i class="tide ${f.hit[i]&8?'surge':''}">${icon('wind')}</i>`;
 else if(tile==='x'&&R.locked(g,z,i))part=`<i class="barrier">${icon('lock')}</i>`;
 else if(tile==='X')part=`<span class="bay">车位</span>`;
 else if(tile==='l')part=piece(7,claimed?'glow':'cold')+(g.c.order&&!claimed?'<span class="order">'+(g.lanterns.indexOf(i)+1)+'</span>':'');
 else if(things[tile]&&tile!=='C'&&!claimed)part=piece(things[tile][0],tile==='E'&&R.complete(g,z)?'glow':tile==='g'?'hideout':'');
 if(i===z.cart)part+=piece(11,R.cartOK(g,z)?'glow cart':'cart');
 if(u)part+=piece(enemies[u.kind][0],'enemy'+(u.off?' cold':''))+
  `<i class="arrow ${u.d<0?'rest':''}">${['↑','→','↓','←'][u.d]||'休'}</i>`;
 else if(f.block[i]&2)part+='<i class="incoming" aria-hidden="true">◇</i>';
 if(i===z.p)part+='<span class="ring"></span>'+piece(0,'heroPiece');
 return part
}
function objectives(g,z){
 const task=(name,type,count,total)=>`<div class="need ${count===total?'met':''}">${piece(type)}<span>${name}</span><b>${count===total?icon('check'):count+'/'+total}</b></div>`;
 let str='';
 for(const k of ['m','b','k','l']){
  const seq=g.goals.filter(i=>g.cells[i]===k);
  if(!seq.length)continue;
  str+=task(things[k][1],things[k][0],seq.filter(i=>z.taken&g.bit[i]).length,seq.length)
 }
 if(z.cart>=0)str+=task('推车',11,+R.cartOK(g,z),1);
 return str+task('城门',5,Number(R.complete(g,z)&&z.p===g.end),1)+task('额外',10,Number(!!(z.taken&g.chest)),1)
}
function board(before,oldThreat){
 const b=run;if(!b)return;
 const g=b.g,s=b.state,c=g.c,f=R.forecast(g,s,arm==='freeze'),legal=selections(g,s),lost=R.grade(g,s)===-1,live=!b.won&&!lost,part=$('#page');
 const later=preview!=null?legal.get(preview)?.s:null;
 const upcoming=later?R.forecast(g,later):null;
 const notes=later?'预演　'+R.describe(g,s,later):b.note||'走向金边格。红格受击，空心菱形将被占用。';
 const steps=`<div class="vitals">
  <span class="life" aria-label="体力 ${s.hp}">${[0,1,2].map(i=>'<i class="'+(i<s.hp?'full':'')+'">'+icon('heart')+'</i>').join('')}</span>
  <span>${icon('hull')} 护甲 ${s.ward}</span><b>余 ${g.limit-s.round} 步</b></div>`;
 const grid=g.cells.map((tile,i)=>{
  const u=f.units.find(q=>q.p===i),move=legal.get(i),hit=f.hit[i],danger=!!(move&&move.s.hp<s.hp);
  const what=meaning(g,s,f,i);
  const cls=['sq',i===s.p?'here':'',hit?'under':'',move?'legal':'',move&&tip===move.a?'showHint':'',
   preview===i?'ghost':'',upcoming?.hit[i]?'forecast':'',later?.p===i?'land':'',tile==='#'?'rock':'',danger?'risk':''].join(' ');
  const nm=R.coord(i)+' · '+what+(hit?' · 本步危险':'')+(move?'，'+actionName(move.a)+'，'+R.describe(g,s,move.s):'');
  return btn('sq '+i,token(g,s,f,i,u)+(hit?'<small class="warn">!</small>':'')+(move?'<span class="mark"></span>':''),
   cls,!live,`data-cell="${i}" title="${nm}" aria-label="${nm}"`)
 }).join('');
 const msg=`<div class="note ${later&&later.hp<s.hp?'bad':''}" role="status">${notes}</div>`;
 const skills=`<div class="skills">
  ${btn('mode jump',icon('wind')+'飞跃 '+s.dash,arm==='jump'?'chosen':'',!s.dash||!live)}
  ${g.ability===2?btn('mode freeze',icon('clock')+'停云 '+s.slow,arm==='freeze'?'chosen':'',!s.slow||!live):''}
  ${btn('wait','等待',tip===action(4)?'chosen':'',!legal.has(s.p))}
  ${btn('undo',icon('undo')+'撤回','',!b.path.length||!!b.won)}
  ${btn('hint',icon('compass')+'指路','',!live)}
 </div>`;
 const bottom=later?`<div class="decision">${btn('cancelPreview','取消预演')}${btn('move '+preview,actionName(legal.get(preview).a)+' · 确认','primary')}</div>`:
  `<div class="controls">${btn('preview',icon('case')+(arm==='peek'?'退出预演':'预演'),arm==='peek'?'chosen':'',!live)}<small>${arm==='freeze'?'定住时序，红区仍会攻击':arm==='jump'?'跨越中间一格，只判定落点':arm==='peek'?'选一格预演，蓝框显示敌人下一步的攻击范围。':'危险落点会先提示。点角色可等待。'}</small></div>`;
 const region=`<div class="field" data-act="${act(chapter)}">
   <div class="stageArt">${photo(splash(chapter))}</div>
   <div class="playfield">
    <div class="controlsTop">${steps}<div class="objectives">${objectives(g,s)}</div></div>
    <div class="ground">
     <div class="grid" aria-label="七列六行战场">${grid}</div>
    </div>
    <div class="controlMini">${msg}${skills}${bottom}</div>
   </div>
   <aside class="orders">
    <div class="artWindow">${A.img(land(chapter))}<b>${R.ports[chapter]}</b></div>
    <div class="orderBody">
     ${steps}
     <div class="objectives">${objectives(g,s)}</div>
     <div class="tactics">
      <h3>${c.aim}</h3><p>${c.rule}</p>
      <small>${icon(R.tools[g.ability][2])} ${R.tools[g.ability][0]}　·　${c.choice[g.pick][0]}</small>
     </div>
     ${msg}${skills}${bottom}
    </div>
   </aside>
   ${lost?loss(g,s):guide?manual(g):confirmation()}
  </div>`;
 const top=$('.orders')?.scrollTop||0;
 part.innerHTML=region;bar();
 $('.orders').scrollTop=top;
 if(before&&motion()){
  const move=(a,z,sel)=>{
   if(a===z||z<0||a<0)return;
   const source=$('[data-cell="'+a+'"]'),dest=$('[data-cell="'+z+'"]'),node=dest.querySelector(sel);
   if(!node)return;
   const x=source.offsetLeft-dest.offsetLeft,y=source.offsetTop-dest.offsetTop;
   if(Math.abs(R.col(a)-R.col(z))+Math.abs(R.row(a)-R.row(z))>2){
    node.animate([{opacity:.05,scale:.6},{scale:1.08,offset:.7},{opacity:1,scale:1}],{duration:300});
    return
   }
   node.animate([{translate:x+'px '+y+'px'},{translate:x*.45+'px '+(y*.45-5)+'px',offset:.54},{translate:'0 0'}],{duration:226,easing:'ease-out'})
  };
  move(before.p,s.p,'.heroPiece');move(before.cart,s.cart,'.cart');
  if(oldThreat)for(const u of oldThreat.units)move(u.p,u.n,'.enemy');
  if(s.hp<before.hp)$('.ground').animate([{transform:'translateX(0)'},{transform:'translateX(-4px)'},{transform:'translateX(3px)'},{transform:'none'}],{duration:165})
 }
}
function cell(a){
 const x=[...selections(run.g,run.state)].find(([i,v])=>v.a===a);
 if(!x)return say('这里不可落脚，试试其他方向或等待。');
 const [i,o]=x;
 if(preview===i)return travel(a);
 if(arm==='peek'||o.s.hp<run.state.hp||o.s.ward<run.state.ward||R.grade(run.g,o.s)<0){preview=i;board();return}
 travel(a)
}
function loss(g,s){
 const x=s.hp?'更鼓已响':'体力耗尽';
 return `<div class="scrim"><div class="box">
 <h2>${x}</h2><p>${s.hp?'尚未带齐目标到达城门。点指路可以查看下一步。':'试着躲进竹丛，或等红格移开再走。'}</p>
 <div class="row">${btn('undo','撤回一步','primary')}${btn('retry','重试')}${btn('back','返回')}</div></div></div>`
}
function manual(g){
 const list=[
  [0,'信使','上下左右移动。金边标出可选落点，点击角色原地等待。'],
  [1,'巡守','箭头方向一格。脚边的空心菱形是下一占位，不能落脚。'],
  [2,'弩手','沿箭头射击，山石挡箭。若本关有引航灯，点亮全部即可停火。'],
  [3,'机关虎','正前三格及近身两翼。拿齐本关晶钥可让它撤离。'],
  [15,'竹丛与山石','竹丛可避敌，山石不可落脚。飞跃能越过一格，包括山石和敌人。'],
  [5,'城门','带齐所有目标后到这里。拿宝箱与保全体力各多一星。'],
  [6,'潮门','踏入后传至另一扇门。薄冰离开就塌，潮滩亮红时有伤害。'],
  [11,'木车','站在相邻格向车走一步，推向车位。入位后锁定，车不能堵住巡逻路线。']
 ];
 return `<div class="scrim"><div class="box help">
 <div class="row"><h2>战术图例</h2>${pr('guide','close','关闭图例')}</div>
 <h3>${g.c.aim}</h3><p>${g.c.rule}</p>
 <p>落点先结算当前红区，再处理拾取和敌人换位。每步最多受一次伤，先消耗护甲。停云只冻结时序，不会取消当前红区。预演时，蓝框表示下一步敌人将攻击的格子。</p>
 <div class="guideList">${list.map(([t,title,text])=>`<div>${piece(t)}<span><b>${title}</b>${text}</span></div>`).join('')}</div>
 <small>方向键移动，Z 撤回，H 指路。每一步会自动保存。</small>${btn('guide','回到战场','primary wide')}</div></div>`
}
const endings=[['第一班邮船','天色初亮，阿汀站到了第一班邮船的船头。她知道每封信都该有一次趁风出发的机会。'],
 ['守灯人','她留下了一夜，把灯芯一盏盏剪好。远方的船要看见哪一窗亮着，才认得自己的家。'],
 ['两岸之间','她把钟拨准，又解开缆绳。从此每一次出航都有人守灯，每一回靠岸都有人等信。']];
function showResult(){
 const b=run,g=b.g,c=g.c,t=read(),isFinal=!b.w&&b.i===15;
 const [title,last]=endings[ending(t)];
 const xx=b.w?'变阵告捷':isFinal?title:'书信送达';
 const text=b.w?'已将本图的最高星数计入周挑战。挑战其他渡口或跨馆赢取本周奖励。':c.choice[g.pick][2]+c.found;
 const next=b.w?btn('returnWeek','查看周挑战','primary'):isFinal?btn('nav album','翻阅信笺','primary'):btn('intro '+(b.i+1),'下一渡 '+icon('arrow'),'primary');
 const result=doc.createElement('div');result.className='scrim receipt';
 result.innerHTML=`<div class="outcome"><div class="reveal">${photo(isFinal?'letters':splash(b.i))}${stamp(b.i)}</div>
 <div class="after"><div class="row"><h2>${xx}</h2>${stars(b.won)}</div><strong>${b.path.length} 步　·　${b.effect}</strong>
 <p>${text}</p>${isFinal?'<p>'+last+'</p>':''}
 <div class="row">${btn('back','返回')}${btn('retry','再走一次')}${next}</div></div></div>`;
 $('#page').append(result)
}

const prizeList=(isWeek,s=read())=>{
 const v=prizes(s).filter(x=>x.weekly===isWeek),n=v.filter(x=>x.ready).length;
 return `<div class="prizeLine"><h3>${isWeek?'本周奖励':'珍藏奖励'}</h3>${btn('prizes',n?'一键领取 · '+n:'暂无可领','primary',!n)}</div>
 <div class="prizes">${v.map(x=>`<div class="prize ${x.ready?'ready':''}">
 <b>${x.name}<em>${x.paid?'已领取':x.ready?'可领取':x.cur+' / '+x.goal}</em></b>
 <small>${x.note}</small><span>${icon('money')} ${x.gold} 元宝　${icon('medal')} ${x.pts} 积分</span>
 </div>`).join('')}</div>`
};
const insignia=i=>`<i class="insig" aria-hidden="true" style="--a:${i%4*100/3}%;--b:${(i>>2)*100/3}%"></i>`;
function halls(weekly,s=read()){
 const done=weekly?weekData(s).wins:s.stamps;
 return `<div class="halls">${hallKeys.map((k,i)=>{
   const ok=!!done?.[k];
   return btn('hall '+k,insignia(i)+`<span>${A.hallName[k]}</span>${icon(ok?'check':'arrow')}`,ok?'etched':'','',`title="${SuperArc.label({hall:k,mode:null})}"`)
 }).join('')}</div>`
}
function weekView(){
 const s=read(),q=week(),t=stats(s),w=weekData(s),stale=s.week?.key>q.key;
 $('#page').innerHTML=`<div class="vault">
 <div class="splash">${photo('storm')}<div>${label('每周一更新',q.start+' 起')}<h1>${q.label}变阵</h1>
 <p>本周三图不受剧情进度限制。地图${['','左右对调','上下倒转','旋转半周'][q.variant]}，巡守提前 ${q.phase} 步行动。</p>
 <div class="badges">${icon('flag')} ${t.dock} / 3 关　${icon('star')} ${t.weeklyStars} / 9 星　${icon('medal')} ${t.hits} / 12 馆</div></div></div>
 <div class="inner">
  ${stale?'<p>存档日期晚于当前日期，请核对本机日期后再挑战。</p>':''}
  <div class="weekRows">${q.set.map(i=>{
    const c=R.chapters[i],run=restore(info(i,true)),n=value(w.ports,i);
    return btn('week '+i,`${A.img(land(i))}<div><span>${R.ports[i]}　${stars(n)}</span><b>${c.title}</b><small>${c.aim}</small></div><em>${run?'继续 · '+run.path.length+' 步':n?'刷新星数':'开始'} ${icon('arrow')}</em>`,'weekCard',stale)
  }).join('')}</div>
  ${prizeList(true)}
  <div class="prizeLine"><h3>跨馆备战</h3><small>一馆首胜得护甲，第二馆再得飞跃。本周三图均可使用。</small></div>
  ${halls(true)}
 </div></div>`
}
function album(){
 const s=read(),t=stats(s),unlocked=available(s);
 const tabs=['原画','馆印','回信','奖励'];
 const diary=R.chapters.map((c,j)=>{
  const mark=s.choices?.[j]||0;
  return btn('story '+j,`<div>${mark?stamp(j):icon('lock')}</div><div><b>${num(j+1)} · ${c.title}</b><small>${R.ports[j]}　${mark?mark===3?'两线已阅':'一线已阅':'待送达'}</small></div>${stars(t.all[j])}`,'memory',!mark)
 }).join('');
 $('#page').innerHTML=`<div class="vault">
 <div class="splash">${photo('morning')}<div>${label('信笺集','十六渡 · 归信')}<h1>纸上山河</h1>
 <p>通关剧情或收集馆印，解锁今日行旅的首页原画。</p>
 <div class="badges">${icon('medal')} ${t.unique} / 12 馆　${icon('clue')} ${t.journal} / 32 封　${icon('star')} ${t.stars} / 48 星</div></div></div>
 <div class="inner">
 <div class="tabs">${tabs.map((s,i)=>btn('shelf '+i,s,i===page?'on':'')).join('')}</div>
 ${page===0?`<div class="paintings">${paths.map((name,i)=>btn('photo '+i,`${photo(name)}<div><b>${plates[i]}</b><small>${unlocked[i]?wallpaper()===name?'正在使用':'查看原画':i===5?'完成十六渡':'通关第 '+(1+4*(i-1))+' 渡或集齐 '+i*3+' 馆印'}</small>${icon(unlocked[i]?'case':'lock')}</div>`,unlocked[i]?'':'sealed',!unlocked[i])).join('')}</div>`:page===1?
  `<p class="explain">各馆首次获胜可盖章。点馆印可直接前往，星轨联灯和纸牌等玩法也能解锁原画。</p>${halls(false)}`:page===2?
  `<div class="finalList">${endings.map(([name,txt],j)=>`<div><b>${s.finals&(1<<j)?name:'结局 · '+(j+1)}</b><small>${s.finals&(1<<j)?txt:['十六渡最新选择中，至少 11 次选上方。','十六渡最新选择中，至少 11 次选下方。','上下各选至少 6 次。'][j]+' 再完成尾章。'}</small></div>`).join('')}</div><div class="memoryRows">${diary}</div>`:prizeList(false)}
 </div></div>`
}
function letter(){
 const c=R.chapters[chapter],s=read(),mask=s.choices[chapter];
 const panel=doc.createElement('div');panel.className='scrim';panel.innerHTML=`<div class="box history">
  <div class="row"><h2>${c.title}</h2>${pr('dismiss','close','合上信笺')}</div>
  <p>${c.scene}</p>
  ${c.choice.map(([desc,_,pass],i)=>`<h3>${desc}</h3><p>${mask&(1<<i)?pass:'用此分支通关后方可阅读。'}</p>`).join('')}
  <p>${c.found}</p>${btn('intro '+chapter,'再走一程','primary wide')}</div>`;
 $('#page').append(panel);panel.querySelector('button').focus()
}
function gallery(){
 const title=plates[photoAt],pic=paths[photoAt],chosen=wallpaper()===pic;
 $('#page').innerHTML=`<div class="viewer">
  ${photo(pic)}<footer>
   ${pr('flip -1','back','上一幅')}
   <b>${title}</b>${btn('wall',chosen?'已设为首页':'设为行旅首页','primary',chosen)}
   ${pr('flip 1','arrow','下一幅')}
  </footer></div>`
}
function flip(n){
 const list=available();
 do{photoAt=(photoAt+n+paths.length)%paths.length}while(!list[photoAt]);
 gallery()
}
function event(e){
 const button=e.target.closest('[data-t]');if(!button||button.disabled||!root.contains(button)||!ok())return;
 const [op,arg]=button.dataset.t.split(' '),i=Number(arg);
 if(op==='leave')return leave();
 if(baseDay!==week().key){const block=weekly||view==='weekly'||view==='album';roll();if(block)return}
 if(op==='back')return back();
 if((confirm||guide||$('.history'))&&!['ok','cancel','guide','dismiss','intro'].includes(op))return;
 if(op==='nav'&&['map','weekly','album'].includes(arg)){
  page=arg==='album'&&prizes().some(x=>!x.weekly&&x.ready)?3:0;
  if(arg==='map')chapter=stats().focus;
  weekly=false;view=arg;run=null;guide=false;confirm='';return draw()
 }
 if(op==='pin'){chapter=i;return mapDetail()}
 if(op==='act'){chapter=4*i;return mapDetail()}
 if(op==='zoom'){zoom=!zoom;$('.mapPlate').classList.toggle('zoom',zoom);(globalThis.Motion136?.frame||requestAnimationFrame)(()=>locate(true));return}
 if(op==='locate'){chapter=stats().focus;return mapDetail()}
 if(op==='intro'||op==='week'){
  weekly=op==='week';if(!info(i,weekly))return;chapter=i;view='intro';run=null;confirm='';return draw()
 }
 if(op==='returnWeek'){view='weekly';run=null;weekly=false;return draw()}
 if(op==='begin')return begin(i);
 if(op==='ok'&&confirm){const v=confirm;confirm='';if(v==='restart')return backstep(true);return begin(+v.split(' ')[1],true)}
 if(op==='cancel'){confirm='';return draw(true)}
 if(op==='shelf'){page=i;return draw()}
 if(op==='prizes')return claim(false,view==='weekly');
 if(op==='story'){chapter=i;return letter()}
 if(op==='dismiss'){$('.history')?.parentElement.remove();return}
 if(op==='photo'&&available()[i]){photoAt=i;backTo=view;view='gallery';return draw()}
 if(op==='flip')return flip(i);
 if(op==='wall'&&available()[photoAt]){
  if(save({tales110:{...read(),wall:paths[photoAt]}})){A.sync();gallery();say('已换上「'+plates[photoAt]+'」')}
  return
 }
 if(op==='hall'&&hallKeys.includes(arg)){
  const mode=arg==='sky'?Voyage110.makeRoute(getTodayKey()).legs[1][0].mode:null;
  reset();SuperArc.play({hall:arg,mode});return
 }
 if(!run||view!=='board')return;
 if(op==='guide'){guide=!guide;board();return}
 if(op==='retry'){if(run.won||R.grade(run.g,run.state)===-1)return backstep(true);confirm='restart';return board()}
 if(op==='undo')return backstep();
 if(op==='mode'&&['jump','freeze'].includes(arg)||op==='preview'){
  const k=op==='preview'?'peek':arg;arm=arm===k?'':k;tip=-1;preview=null;run.note='';board();return
 }
 if(op==='hint')return hint();
 if(op==='cancelPreview'){preview=null;arm='';tip=-1;board();return}
 if(op==='wait')return cell(action(4));
 const s=run.state,g=run.g;
 if(op==='move'&&preview===i){const effect=selections(g,s).get(i);if(effect)return travel(effect.a)}
 if(op==='sq'){
  const option=selections(g,s).get(i);
  if(option)return cell(option.a);
  say(R.coord(i)+' · '+meaning(g,s,R.forecast(g,s,arm==='freeze'),i))
 }
}
window.addEventListener('resize',()=>{if(ok()&&view==='map')(globalThis.Motion136?.frame||requestAnimationFrame)(()=>locate(true))});
return Object.freeze({open,reset,merge,record,report,photo,wallpaper,prizes,insignia,weekData})
})();
