/* 双城灯会 · 封面的角色动作、拖放和随身礼物。所有坐标使用封面自己的逻辑像素。 */
window.LanternFoyer=(()=>{
'use strict';
const K=window.LanternKit,api=window.WSSMotion84,$=K.$,splash=$('title-splash-screen'),
 frame=splash.querySelector('.wss-cover-frame'),cv=$('wss-chase-vfx-canvas'),
 ui=document.createElement('div'),{clamp}=K,{sin,cos,PI,min,max,abs}=Math;
const TAU=PI*2,gold='#ffe5a1',canvasButton=(n,t)=>'<button type="button" class="lfTouchable" data-lftouch="'+n+'" aria-label="'+t+'"></button>';
ui.id='lanternFoyer';
ui.innerHTML=canvasButton(0,'左侧搭档')+canvasButton(1,'右侧搭档')+canvasButton(2,'双人合击与送鹤')+canvasButton(3,'招呼灵兽')+
 '<div class="lfChat" aria-live="polite" role="status" hidden></div>'+
 '<div class="lfDock"><button type="button" data-lf="gifts" aria-expanded="false" aria-controls="lfGive">'+K.icon('gift')+'送礼</button>'+
 '<button type="button" data-lf="garden" aria-haspopup="dialog">'+K.token(12)+'游园'+K.icon('next')+'</button>'+
 '<button type="button" data-lf="bond" aria-expanded="false" aria-controls="lfGive">'+K.icon('heart')+'默契</button></div>'+
 '<aside id="lfGive" aria-label="搭档互动" hidden></aside><div class="lfHint" hidden></div>';
splash.appendChild(ui);
const query=s=>ui.querySelector(s),touches=Array.from(ui.querySelectorAll('.lfTouchable')),
 panel=query('#lfGive'),chat=query('.lfChat'),hint=query('.lfHint'),dock=query('.lfDock');
K.preload('cover');
const allowed=()=>splash.matches('.classic-open:not(.title-hidden,.title-exiting)')&&!frame.matches('.relay-on,.oldLantern,.chase-paused,.decks93')&&!document.hidden&&!document.querySelector('dialog[open]');
let W=0,H=0,h=0,gap=0,floor=0,focus=0,center=0,clock=0,who=0,held=null,tab='',current='',layoutId='',phrase=-1,chatUntil=-1,lastTap=-10,lastActor=-1,seq=0,comboAt=-4,flight=null,sparkles=[],lastEvent=-5,auto=4,quiet=false;
let past=null,ambientAt=18,lastQuietFrame="",hand=null;
const actor=()=>({action:0,age:0,dur:0,x:0,y:0,vx:0,vy:0,tilt:0,tap:0,aim:0,head:0});
let duo=[actor(),actor()];
const lines=[
 ['帽子歪了吗？','这里，还有一片花瓣。','嗯，轻一点就好。','轮到我替你整理头发。'],
 ['来，再摸一下！','嘿，别弄乱啦！','再挠一下我就要笑了。','猜猜我的发梢藏了什么？'],
 ['目标确认。','看见那颗星了吗？','这次瞄得很准。','瞧，靶心亮了。'],
 ['砰！接住这束烟花！','我来点火，你来数数！','要不要再来一发？','我们把月亮也点亮吧！']
];
const how=['点脸或发梢','轻点衣服','快速连点同一人','按住蓄满再放手','往上拖起松手','依次点两位搭档','轻点中间的纸鹤','把纸鹤拖给一人','在头上来回轻揉','把搭档拖到一起','从礼物栏送点心','送出心愿中的礼物','轻点浮游灵兽','送出守关兽纪念物','在游园赢一局','切换招式演练'];
const presentReply=['一人一半，好不好？','好香！还冒着热气呢。','酸酸甜甜，刚刚好！','写上心愿，放它去旅行。'];
const total=a=>a.reduce((x,y)=>x+y,0);
function checkReturn(b){
 const old=past;
 const logs={owner:K.profile(),runs:b.races,fair:b.games,wins:total(b.wins),relays:total(b.relayWins),medals:total(b.medals),boss:total(b.boss),pet:b.pet,hero:b.hero.join(',')};
 past=logs;
 if(quiet||!old||logs.owner!==old.owner)return;
 let msg='';
 if(logs.boss>old.boss)msg='守关兽的信物，别忘了送我看！';
 else if(logs.wins>old.wins)msg='漂亮！刚才的配合我记住啦。';
 else if(logs.relays>old.relays)msg='接到金鹤了，这枚令牌归你！';
 else if(logs.medals>old.medals)msg='星星又多了，我们去选灵兽吧！';
 else if(logs.pet!==old.pet)msg='快看，'+K.R.routes[b.pet].pet+'也跟来啦！';
 else if(logs.hero!==old.hero)msg='搭档就位，一起去跑一圈？';
 else if(logs.runs>old.runs)msg='下次遇到高障碍，试试再跳一下。';
 else if(logs.fair>old.fair)msg='我记住你的节奏了。再玩一局？';
 if(!msg)return;
 const i=(b.games+b.races+logs.relays)%2;
 speak(i,msg,2.78);trigger(i,7,1.42);trigger(1-i,11,1.55);
 localBurst(X(i),floor-h*.72,K.tone(i),'heart',7,.51)
}
function invite(b){
 const i=seq%2,m=K.lv(b.bond[i]);
 const wish='想尝一点'+K.presentNames[b.wish[i]]+'。';
 const word=['把中间的纸鹤拖给我试试。','两只手都准备好，一起击掌！',wish,'刚才那招，换你来教我。','下次跑酷，我替你开路！','老搭档，今夜还追鹤吗？'];
 speak(i,b.wish[i]===3&&m===2?'能帮我折只小纸鹤吗？':word[m],2.64);
 trigger(i,11,1.73)
}
const cycled=group=>lines[group][(duo[group%2].tap++)%lines[group].length];
const X=i=>center+(i?gap:-gap);
const zone=(x,y)=>[0,1].find(i=>abs(x-X(i))<min(gap*.89,h*.48)&&y>floor-h*1.07&&y<floor+6);
const cardPos=()=>[center,focus+sin(quiet?0:clock*2.1)*h*.026];
const petPos=()=>[center+cos(quiet?0:clock*1.16)*h*.042,floor-h*.166+sin(quiet?0:clock*3.7)*h*.024];
const sizeCard=()=>min(h*.17,gap*.28);
function place(el,x,y,w,v){
 Object.assign(el.style,{left:Math.round(x-w/2)+'px',bottom:Math.round(H-y-v/2)+'px',width:Math.round(w)+'px',height:Math.round(v)+'px'})
}
function layout(w,v){
 W=w;H=v;center=w*.5;const low=v<288,phone=w<560;
 const reserve=max(40,dock.offsetHeight+max(7,innerHeight*.011)+3);
 floor=v-(phone?reserve:low?max(16,v*.09):min(44,v*.084));
 h=min(w*.48,(floor-4)*(low?.76:.747),428);gap=min(w*.25,v*(low?.641:.615));focus=floor-h*(phone?.642:.56);
 for(const i of [0,1])place(touches[i],X(i),floor-.51*h,min(.86*h,1.53*gap),h*1.04);
 place(touches[2],center,focus,max(45,min(h*.36,gap*.39)),max(46,h*.39));
 place(touches[3],center,petPos()[1],max(42,h*.31),max(33,h*.258));
 ui.style.setProperty('--lf-floor',(v-floor)+'px');
 ui.style.setProperty('--lf-bubble',(v-floor+h*.975)+'px');
 ui.style.setProperty('--lf-h',h+'px');
 ui.style.setProperty('--lf-side',gap+'px');
 ui.style.setProperty('--lf-center',(v-focus)+'px');
 const theater=$('premiere109')?.getBoundingClientRect();
 const room=theater?.width?innerHeight-theater.bottom:innerHeight;
 ui.style.setProperty('--lf-room',max(0,room-7)+'px');
 ui.classList.toggle('lfTight',room<((v-focus)+h*.216+35));
 if(tab)shelfTop();
 if(chat.hidden===false)positionChat();
 if(held)cancelGrip()
}
function positionChat(){
 const i=Number(chat.dataset.who),a=i===2?(ui.classList.contains('lfTight')&&W>H*1.5?W*.2:center):X(i);
 const safe=chat.offsetWidth/2+6;
 let y=H-floor+h*.96;
 {
  y=H-floor+h*.955;
  const cinema=$('premiere109')?.getBoundingClientRect();
  if(cinema?.width&&cinema.bottom>innerHeight-y-chat.offsetHeight-4&&a+safe>cinema.left&&a-safe<cinema.right){
   y=max(42,innerHeight-cinema.bottom-chat.offsetHeight-8)
  }
 }
 chat.style.left=clamp(a,safe,W-safe)+'px';chat.style.bottom=y+'px'
}
function speak(i,msg,seconds=2.18){
 chat.dataset.who=i;chat.style.setProperty('--talk',i===2?gold:K.tone(i));
 chat.textContent=msg;chat.hidden=false;chatUntil=clock+seconds;hint.hidden=true;
 chat.classList.remove('say');positionChat();chat.classList.add('say');
 lastEvent=clock;auto=clock+4.8
}
function selectHero(i){
 who=i;
 if(tab)renderShelf()
}
function trigger(i,pose,dur=1.22){
 const a=duo[i];a.action=pose;a.dur=dur;a.age=0;a.aim=0
}
function localBurst(x,y,col,form='spark',count=15,amount=1){
 if(quiet)count=3;
 if(K.lean())count=min(8,count);
 for(let k=0;k<count;k++){
  const a=(k*.618+.2)*TAU,spd=(.14+(k*7%11)*.039)*amount;
  sparkles.push({x,y,dx:cos(a)*spd,dy:sin(a)*spd-(form==='heart'?.47:.14),t:0,r:.018+(k%4)*.006,life:.66+(k%5)*.1,col:k%4===3?gold:col,form})
 }
 if(sparkles.length>76)sparkles.splice(0,sparkles.length-76)
}
function mark(i,task,msg,points=1){
 const first=!K.book().found[task],lv=i===2?-1:K.lv(K.book().bond[i]);
 K.bond(i,points,task);
 const up=i!==2&&K.lv(K.book().bond[i])>lv;
 speak(i,up?'默契提升 · '+K.labels[K.lv(K.book().bond[i])]:msg,up?2.42:2.08);
 if(task!==0&&task!==1&&task!==2)lastTap=-10;
 if(first||up)localBurst(i===2?center:X(i),floor-h*.82,gold,'spark',10,.68);
 K.sfx(up?'charged':first?'perfect':task===12?'pet':'star')
}
function joint(task=6){
 comboAt=clock;seq++;lastTap=-10;lastActor=-1;
 for(const i of [0,1])trigger(i,seq%2?8:5,1.54);
 mark(2,task,task===9?'接住啦！':task===5?'击掌，轮到我们了！':['双星合璧！','一起点亮这片夜空！','三、二、一，出招！'][seq%3],2);
 K.sfx('power',.72)
}
function tap(i,head=false){
 if(i===2){joint();return}
 if(i===3){mark(2,12,K.R.routes[K.book().pet].pet+'听见你叫它啦。');localBurst(...petPos(),gold,'heart',7,.68);return}
 who=i;

 const now=performance.now()/1000;
 if(lastActor!==i&&lastActor!==-1&&now-lastTap<1.65){joint(5);return}
 if(lastActor===i&&now-lastTap<.48){
  trigger(i,7,1.75);mark(i,2,i?'哈哈，轮到你跳舞啦！':'这下有精神了！',2);
  localBurst(X(i),floor-h*.69,K.tone(i),'heart',10);lastTap=-10;return
 }
 lastActor=i;lastTap=now;
 if(head){
  trigger(i,7,1.2);duo[i].head=1;
  mark(i,0,cycled(i));localBurst(X(i),floor-h*.83,K.tone(i),'heart',7,.77);K.sfx('pet')
 }else{
  trigger(i,2,.98);duo[i].aim=.81;trigger(1-i,10,1.23);
  mark(i,1,cycled(i+2));K.sfx('shot',.51)
 }
}
function give(i,n){
 const b=K.book();
 if(n>3&&!b.relics[n-4])return;
 const isWish=n===b.wish[i];who=i;showTab('');
 const [x,y]=cardPos();
 flight={start:clock,i,n:n<4?n:12+n-4,x,y:y+h*.12};
 if(n<4)b.gifts[n]++;
 if(isWish)b.wish[i]=(n+1+(b.gifts[n]+i)%3)%4;
 if(n<4)b.found[10]=1;
 mark(i,n>3?13:isWish?11:10,n>3?'是'+K.R.routes[n-4].keepsake+'！我会好好收着。':isWish?'太好了，正想要'+K.presentNames[n]+'！':presentReply[n],isWish?4:n>3?3:2);
 trigger(i,isWish?7:11,1.78);K.sfx('pet')
}
function renderShelf(){
 const b=K.book(),m=K.lv(b.bond[who]),idx=b.wish[who];
 const list=K.presentNames.concat(K.R.routes.map(r=>r.keepsake));
 const names=[0,1].map(i=>'<button type="button" data-lfhero="'+i+'" aria-pressed="'+(who===i)+'" style="--tone:'+K.tone(i)+'">'+K.name(i)+' <b>♥ '+b.bond[i]+'</b></button>').join('');
 let body='';
 if(tab==='gifts'){
  body='<p>心愿 '+K.token(idx)+' <b>'+K.presentNames[idx]+'</b><span>点按送出 · 也可拖给搭档</span></p><div class="lfGifts">'+list.map((name,j)=>j<4||b.relics[j-4]?'<button type="button" data-give="'+j+'" aria-label="送出'+name+'" '+(j===idx?'class="match"':'')+'>'+K.token(j<4?j:j+8)+'<span>'+name+'</span></button>':'').join('')+'</div>'
 }else{
  const a=K.levels[m],next=K.levels[m+1],rows=how.map((v,j)=>'<li class="'+(b.found[j]?'lit':'')+'">'+K.icon(b.found[j]?'check':'star')+'<span>'+v+'</span></li>');
  body='<p><b>'+K.labels[m]+'</b> '+b.bond[who]+(next?' / '+next:'')+' <span>互动 '+b.found.reduce((x,y)=>x+y,0)+' / '+how.length+'</span></p><div class="lfMeter"><i style="width:'+(next?100*clamp((b.bond[who]-a)/(next-a)):100)+'%"></i></div><ul>'+rows.join('')+'</ul><div class="lfActions"><button type="button" data-lf="demo">'+K.icon('power')+'换招演练</button><button type="button" data-lf="still">'+(b.quiet?'恢复自动演出':'暂停自动演出')+'</button></div>'
 }
 panel.innerHTML='<div class="lfPersons">'+names+'<button type="button" data-lf="close" aria-label="关闭互动面板">'+K.icon('close')+'</button></div>'+body
}
function shelfTop(){
 const buttons=splash.querySelectorAll('.pv-top button');
 const bottom=Math.max(0,...Array.from(buttons,b=>{const r=b.getBoundingClientRect();return r.top<innerHeight*.27?r.bottom:0}));
 ui.style.setProperty('--lf-top-safe',Math.ceil(bottom+6)+'px')
}
function showTab(next){
 tab=next;panel.dataset.tab=tab;panel.hidden=!tab;ui.classList.toggle('lfExpanded',!!tab);
 for(const n of ['gifts','bond'])query('[data-lf="'+n+'"]').setAttribute('aria-expanded',String(tab===n));
 if(next){shelfTop();hint.hidden=chat.hidden=true;renderShelf()}
}

let demo=0;
ui.addEventListener('click',e=>{
 if(!allowed())return;
 const el=e.target.closest('button');if(!el)return;
 if(el.hasAttribute('data-lftouch')){
  if(!e.detail)tap(+el.dataset.lftouch);
  return
 }
 if(el.hasAttribute('data-give')){
  if(!e.detail)give(who,+el.dataset.give);
  return
 }
 if(el.hasAttribute('data-lfhero')){selectHero(+el.dataset.lfhero);return}
 const cmd=el.dataset.lf;
 if(!cmd)return;
 K.sfx('tap',.62);
 if(cmd==='garden'){showTab('');if(window.LanternPlay)window.LanternPlay.open('garden');else window.LanternGarden?.open()}
 else if(cmd==='gifts'||cmd==='bond')showTab(tab===cmd?'':cmd);
 else if(cmd==='close')showTab('');
 else if(cmd==='still'){const b=K.book();b.quiet=!b.quiet;K.commit();renderShelf()}
 else if(cmd==='demo'){
  const pose=[11,8,3,9,5,10,1,7,2][demo++%9];showTab('');
  trigger(who,pose,1.78);mark(who,15,K.name(who)+' · '+K.poseNames[pose])
 }
});
function point(e){
 const r=cv.getBoundingClientRect();
 return [(e.clientX-r.left)*W/max(1,r.width),(e.clientY-r.top)*H/max(1,r.height)]
}
function cancelGrip(){
 if(!held)return;
 const q=held;held=null;
 if(q.el.hasPointerCapture?.(q.pid))q.el.releasePointerCapture(q.pid);
 ui.classList.remove('lfGripping');panel.style.visibility='';ui.removeAttribute('data-drop');
 if(q.idx<2&&q.idx>=0)duo[q.idx].tilt=0
}
ui.addEventListener('pointerdown',e=>{
 if(!allowed()||e.button!==0||held||!W)return;
 const el=e.target.closest('[data-lftouch],[data-give]');if(!el)return;
 e.preventDefault();e.stopPropagation();const [x,y]=point(e);
 const n=el.hasAttribute('data-give')?+el.dataset.give:-1;
 const i=n>=0?4:+el.dataset.lftouch;
 if(i<4&&tab)showTab('');
 if(i<2)who=i;
 held={idx:i,n,pid:e.pointerId,el,x,y,x0:x,y0:y,dx:0,dy:0,vy:0,vx:0,path:0,move:0,time:performance.now(),last:performance.now(),start:clock,isHead:y<floor-h*.578,turns:0,dir:0};
 el.setPointerCapture(e.pointerId);
 hint.hidden=true
});
ui.addEventListener('pointermove',e=>{
 if(!held||e.pointerId!==held.pid)return;
 if(!allowed())return cancelGrip();
 e.preventDefault();
 const [x,y]=point(e),g=held,now=performance.now(),dt=clamp((now-g.last)/1000,.01,.13);
 const dx=x-g.x,dy=y-g.y;
 g.vx=dx/dt;g.vy=dy/dt;g.last=now;
 g.x=x;g.y=y;g.dx=x-g.x0;g.dy=y-g.y0;g.move=max(g.move,Math.hypot(g.dx,g.dy));g.path+=Math.hypot(dx,dy);
 if(abs(dx)>2.5){const sign=Math.sign(dx);if(g.dir&&sign!==g.dir)g.turns++;g.dir=sign}
 if(g.move>8){
  ui.classList.add('lfGripping');
  if(g.idx===4)panel.style.visibility='hidden';
  const z=zone(x,y);
  if(z!==undefined)ui.dataset.drop=z;else ui.removeAttribute('data-drop');
  if(g.path-(g.lastSpark||0)>max(h*.052,10)){
   g.lastSpark=g.path;localBurst(x,y,g.idx<2?K.tone(g.idx):gold,'spark',2,.19)
  }
 }
});
ui.addEventListener('pointerup',e=>{
 if(!held||held.pid!==e.pointerId)return;
 const g=held,i=g.idx,[x,y]=point(e),target=zone(x,y),duration=(performance.now()-g.time)/1000;
 cancelGrip();
 if(!allowed())return;
 const moved=g.move>10,heldFor=max(duration,clock-g.start);
 if(i===4){
  if(window.WssInkTips?.held(e))return;
  if(!moved||target!==undefined)give(moved?target:who,g.n);
  else speak(who,'拖到我身边再松手。');return
 }
 if(i===2&&target!==undefined&&moved){
  trigger(target,11,1.65);flight={i:target,n:-1,start:clock,x:center,y:focus};
  mark(target,7,target?'接住啦，轮到我放飞！':'收到了，这只我留着。',2);return
 }
 if(i>=2){tap(i);return}
 const a=duo[i];
 if(target===1-i&&moved){joint(9);return}
 if(g.isHead&&g.path>max(22,h*.13)&&g.turns>=1&&abs(g.dy)<h*.26){
  a.head=1.26;trigger(i,7,1.4);mark(i,8,i?'咿，好痒啊！':'嗯，再揉一下。',2);
  localBurst(X(i),floor-h*.87,K.tone(i),'heart',11);K.sfx('pet');return
 }
 if(g.dy< -max(21,h*.125)||g.vy< -450&&moved){
  a.vy=clamp(g.vy,-h*2.45,-h*1.33);a.vx=clamp(g.vx,-h*1.57,h*1.57);
  trigger(i,9,1.1);mark(i,4,i?'看我翻上云端！':'着陆点确认。',2);K.sfx('jump');return
 }
 if(heldFor>=.59&&!moved){
  a.aim=1.17;trigger(i,5,1.35);trigger(1-i,10,1.18);
  mark(i,3,heldFor>=1.18?'蓄满了，烟花齐放！':'这把火候正好！',heldFor>=1.18?3:2);
  K.sfx('power',.68);return
 }
 if(moved){trigger(i,3,.85);mark(i,15,i?'哎，你把我放到哪儿啦？':'好，站稳。');return}
 tap(i,g.isHead)
});
for(const event of ['pointercancel','lostpointercapture'])ui.addEventListener(event,e=>{if(held?.pid===e.pointerId)cancelGrip()});
function closeAll(){lastQuietFrame='';hand=null;cancelGrip();showTab('');chat.hidden=hint.hidden=true;lastTap=-10;chatUntil=-1}
document.addEventListener('pointerdown',e=>{if(tab&&!ui.contains(e.target))showTab('')},true);
document.addEventListener('keydown',e=>{
 if(!allowed()||e.key!=='Escape'||!tab&&!held)return;
 e.stopPropagation();e.preventDefault();closeAll()
},true);
for(const [node,attr] of [[splash,'class'],[frame,'class']])new MutationObserver(()=>{if(!allowed())closeAll()}).observe(node,{attributes:true,attributeFilter:[attr]});
window.addEventListener('blur',cancelGrip);
window.addEventListener('resize',()=>layoutId='');
document.addEventListener('visibilitychange',()=>{if(document.hidden)cancelGrip()});
function star(c,x,y,r,col,a=0){
 c.save();c.translate(x,y);c.rotate(a);c.fillStyle=col;c.beginPath();
 for(let j=0;j<8;j++){const d=j%2?r*.238:r;c.lineTo(d*cos(j*PI*.25),d*sin(j*PI*.25))}
 c.closePath();c.fill();c.restore()
}
function glow(c,x,y,r,col,alpha=1){
 if(r<=0)return;
 c.save();c.globalAlpha*=alpha;
 const g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,col);g.addColorStop(.26,col+'8a');g.addColorStop(1,col+'00');
 c.fillStyle=g;c.fillRect(x-r,y-r,2*r,2*r);c.restore()
}
function heart(c,x,y,r,col,angle){
 c.save();c.translate(x,y);c.rotate(angle);c.scale(r/10,r/10);c.fillStyle=col;
 c.beginPath();c.moveTo(0,9);c.bezierCurveTo(-16,-1,-7,-13,0,-6);c.bezierCurveTo(7,-13,16,-1,0,9);
 c.fill();c.strokeStyle='#fff6dc';c.lineWidth=1.5;c.stroke();c.restore()
}
function drawGift(c,n,x,y,r,rot=0){
 const im=K.art('gifts');
 if(!im.naturalWidth)return;
 const w=im.naturalWidth/4,v=im.naturalHeight/4;
 c.save();c.translate(x,y);c.rotate(rot);c.drawImage(im,w*(n%4),v*Math.floor(n/4),w,v,-r*.5,-r*.5,r,r);c.restore()
}
function card(c,x,y,a=1){
 const n=sizeCard(),f=clamp((clock-comboAt-.44)/.8);
 c.save();c.translate(x,y);c.scale(a,a);
 glow(c,0,0,n*2,gold,.44);
// 折纸鹤的两翼以折线为轴转动。保留原有的交火中心和命中反馈。
    {
      const u=n*1.22,t=quiet?0:clock,pi=PI,turn=TAU,lift=sin(PI*f);
      const wing=(quiet?.12:.22+.24*Math.sin(3.3*t))+lift*.52;
      c.save();c.scale(u,u);c.rotate(-.09+.054*Math.sin(t*2));
      const edge=(fill,...points)=>{
        c.beginPath();for(const [x,y] of points)c.lineTo(x,y);c.closePath();
        c.fillStyle=fill;c.fill();c.lineWidth=.015;c.strokeStyle='#ffe79c';c.lineJoin='round';c.stroke()
      };
      const arc=(shade,a,b)=>{
        c.beginPath();c.ellipse(0,.02,1.19,.32,-.22,a,b);
        c.lineWidth=.036;c.strokeStyle=shade;c.stroke()
      };
      arc('#68e9ff',pi,turn-.45);arc('#ff6ac3',.09,pi-.46);
      const cusp=[-.06,-.28], fold=[.03,.31],tail=[-1.00,-.05];
      const near=[-.99+.21*wing,-.52-.56*wing],far=[.98-.22*wing,-.16-.50*wing];
      edge('#f8a420',[-.2,.01],far,[.19,.25],fold);
      edge('#fff3ac',cusp,far,[-.04,.07]);
      edge('#de6807',tail,fold,cusp);
      edge('#ffd257',tail,[-.09,.05],fold);
      edge('#ffcc48',[.09,.20],[.59,-.65],[.54,-.45],fold);
      edge('#fff8b4',[.59,-.65],[.86,-.45],[.54,-.48]);
      edge('#ec7c0c',fold,[.54,-.48],[.19,.23]);
      edge('#ffdc70',near,[-.35,.16],fold);
      edge('#ffb329',near,fold,[.06,-.07]);
      edge('#fff0a2',near,[.06,-.07],[-.09,-.28]);
      edge('#ffc73d',near,cusp,[-.07,-.09]);
      edge('#d86513',[-.09,-.09],fold,[.06,-.07]);
      c.beginPath();c.arc(-.40,-.17-wing*.15,.073,0,turn);c.fillStyle='#bb2035';c.fill();c.stroke();
      star(c,.87,-.5,.085,'#ffe999',.1);star(c,-.87,.29,.06,'#fff5be',t*.6);
      c.restore()
    }
 c.restore()
}
function aura(c,i,x,ground,t,col){
 c.save();c.translate(x,ground);c.scale(1,.15);
 glow(c,0,0,h*.595,col,.82);c.fillStyle='#070d27bd';c.beginPath();c.ellipse(0,0,h*.35,h*.38,0,0,TAU);c.fill();
 c.strokeStyle=col;c.lineWidth=1.6;
 for(let j=0;j<4;j++){const a=j*PI*.5+(i?1:-1)*t*.82;c.beginPath();c.arc(0,0,h*.47,a,a+1.22);c.stroke()}
 c.restore();
 c.save();c.globalCompositeOperation='lighter';glow(c,x,ground-h*.53,h*.627,col,.31);
 c.translate(x,ground-h*.536);c.rotate((i?1:-1)*t*.18);
 c.lineWidth=1;c.strokeStyle=col+'73';
 for(let j=0;j<3;j++){
  const a=j*TAU/3,r=h*.484;c.beginPath();c.arc(0,0,r,a,a+1.52);c.stroke();
  star(c,r*cos(a),r*sin(a),h*(.012+.007*sin(t+j)),gold,a)
 }
 c.restore()
}
function bolt(c,x,y,tx,ty,elapsed,col){
 const t=clamp(elapsed/.43);
 if(t<=0||elapsed>.68)return;
 const arc=n=>[x+(tx-x)*n,y+(ty-y)*n-h*.12*sin(PI*n)];
 c.save();c.globalCompositeOperation='lighter';c.globalAlpha=clamp((.68-elapsed)/.24);
 for(let m=0;m<3;m++){
  c.lineWidth=h*[.064,.021,.007][m];c.strokeStyle=[col+'36',col,'#ffffef'][m];
  c.beginPath();for(let j=0;j<=11;j++)c.lineTo(...arc(max(0,t-(11-j)*.057)));c.stroke()
 }
 const p=arc(t);glow(c,...p,h*.133,col);star(c,...p,h*.054,'#fffced',clock*6);c.restore()
}
function particles(c,dt){
 for(const p of sparkles){
  p.t+=dt;
  if(p.t>p.life)continue;
  const u=p.t/p.life,g=u*(1.65-.72*u),x=p.x+p.dx*h*g,y=p.y+(p.dy*g+(p.form==='heart'?-.06:.23)*u*u)*h;
  c.save();c.globalAlpha=clamp((1-u)*2.6);const r=h*p.r*(1-u*.5);
  if(p.form==='heart')heart(c,x,y,r*1.34,p.col,.31*sin(8*u));else star(c,x,y,r,p.col,u*5);c.restore()
 }
 if(sparkles.length)sparkles=sparkles.filter(p=>p.t<p.life)
}

ui.addEventListener('pointerover',e=>{
 const el=e.target.closest('[data-lftouch]');
 if(e.pointerType==='mouse'&&el&&!held)hand=Number(el.dataset.lftouch)
});
ui.addEventListener('pointerout',()=>{hand=null});
function drawOne(c,i,dt,t,lite,dpr){
 const a=duo[i],dir=i?-1:1,col=K.tone(i),id=K.roster()[i],g=held?.idx===i?held:null;
 const duration=g?max(clock-g.start,(performance.now()-g.time)/1000):0;
 a.age+=dt;a.head=max(0,a.head-dt);
 if(g&&g.move>8){
  const rub=g.isHead&&g.turns>0&&abs(g.dy)<h*.26;
  a.x=clamp(g.dx*(rub?.12:1),h*.328-X(i),W-h*.328-X(i));a.y=clamp(g.dy*(rub?.14:1),h*.877-floor,8);
  a.vy=a.vx=0;a.tilt=.12*clamp(g.dx/(h*.55),-1,1)
 }else{
  for(let left=dt;left>0;left-=.016){
   const step=min(.016,left);
   a.vx+=(-a.x*108-a.vx*16)*step;a.x+=a.vx*step;
   a.vy+=h*7.7*step;a.y+=a.vy*step;
   if(a.y>0){
    if(a.vy>h*1.33){a.vy*=-.218;localBurst(X(i)+a.x,floor-8,col,'spark',6,.57)}
    else a.vy=0;
    a.y=0
   }
   if(a.y<min(0,.905*h-floor)){a.y=.905*h-floor;a.vy=max(0,a.vy)}
  }
  if(abs(a.x)<.15&&abs(a.vx)<.5)a.x=a.vx=0
 }
 const combo=clock-comboAt,step=combo<1.06&&combo>=0?sin(PI*combo/1.06):0;
 const x=X(i)+a.x+(quiet?0:dir*min(gap*.28,h*.26)*step),y=floor+a.y;
 aura(c,i,x,floor,t,col);
 const mouseUp=g&&g.move<9,charge=mouseUp?clamp((duration-.12)/1):0;
 const pose=a.age<a.dur?a.action:g?.move>8?(a.y< -h*.12?9:3):charge>.23?10:0;
 const phase=a.age<a.dur?a.age:g&&pose?duration:t;
 const st=api.sample(pose,phase);
 st.t=t;st.lite=lite;st.coverHD=lite?432:h*dpr>361?704:h*dpr>272?576:448;
 const lean=(a.head>0?.087*sin(a.head*PI*3):0)+a.tilt;
 if(hand===i&&!held&&!tab&&!quiet){
  const y0=y-h*.86;
  heart(c,x-dir*h*.23,y0-sin(t*3)*h*.017,h*.051,col,-dir*.22);
  star(c,x-dir*h*.291,y0-h*.045,h*.023,gold,t)
 }
 c.save();c.translate(x,y);c.rotate(lean);
 const z=quiet?1:1+charge*.03+.014*sin(clamp(1-a.age*2)*PI);
 api.draw(c,id,0,-h*.436*z,h*z,st,dir);c.restore();
 if(charge>0){
  const pct=clamp(charge);
  c.save();c.lineWidth=3.8;c.strokeStyle=charge>.95?gold:col;c.beginPath();c.arc(x,y-h*.51,h*.478,-PI/2,-PI/2+pct*TAU);c.stroke();
  star(c,x+h*.478*sin(pct*TAU),y-h*.51-h*.478*cos(pct*TAU),h*.056,gold,pct*7);c.restore()
 }
 if(a.aim>0){
  const since=a.age-.115;
  if(since<.69)bolt(c,x+dir*h*.225,y-h*.482,center,focus,since,col);
  if(a.aim>.73&&since>=.429){localBurst(center,focus,col,'spark',a.action===5?22:12,a.action===5?1.33:.83);a.aim=.63}
  if(since>=.69)a.aim=0
 }
 if(combo>.047&&combo<.91)bolt(c,x+dir*h*.217,y-h*.458,center,focus,combo-.105,col);
 if(flight?.i===i){
  const f=clamp((clock-flight.start)/.59),q=1-(1-f)**2;
  const xx=flight.x+(x-flight.x)*q,yy=flight.y+(y-h*.64-flight.y)*q-sin(PI*f)*h*.334;
  if(flight.n>=0)drawGift(c,flight.n,xx,yy,h*(.32-.14*f),dir*f*.43);
  else card(c,xx,yy,1-f*.5);
  if(f>=1){flight=null;localBurst(xx,yy,col,'heart',12,.96);K.sfx('star')}
 }
}
function paint(c,w,v,rawDt,lite,dpr){
 if(!w||!v)return;
 const b=K.book(),stamp=K.profile()+'|'+b.hero[0]+'|'+b.hero[1]+'|'+b.pet;
 if(stamp!==current){
  current=stamp;duo=[actor(),actor()];closeAll();auto=clock+4;lastEvent=clock;flight=null;sparkles=[];comboAt=-5;
  for(const i of [0,1]){
   const n=K.name(i);touches[i].ariaLabel='和'+n+'互动';touches[i].title='轻点'+n+' · 揉头、按住蓄力或拖动';
   api.load(b.hero[i])
  }
  touches[2].title='轻点合击，拖给搭档送鹤';
  touches[3].title='招呼'+K.R.routes[b.pet].pet;

  layoutId=''
 }
 if(layoutId!==w+'x'+v){layoutId=w+'x'+v;layout(w,v)}
 const dt=clamp(rawDt,.001,.085);
 quiet=K.reduced.matches||b.quiet;clock+=dt;
 if(held&&!allowed())cancelGrip();
 const t=quiet?0:clock;
 if(!chat.hidden&&clock>chatUntil)chat.hidden=true;
 if(!past||past.owner!==K.profile()||past.runs!==b.races||past.fair!==b.games||past.relays!==total(b.relayWins)||past.pet!==b.pet||past.hero!==b.hero[0]+','+b.hero[1])checkReturn(b);
 if(quiet&&!held&&clock-lastEvent>2.9&&chat.hidden&&!flight&&!duo.some(a=>a.age<a.dur||a.y<0||a.x!==0)&&sparkles.length===0){
  // Let quiet frames retain their last pixels. Repaint on image decode and resize.
  const key=[stamp,w,v,dpr,api.load(b.hero[0]).naturalWidth,api.load(b.hero[1]).naturalWidth,K.art('gifts').naturalWidth].join('|');
  if(lastQuietFrame===key)return;
  lastQuietFrame=key
 }else lastQuietFrame='';
 if(!quiet&&!held&&!tab&&chat.hidden&&clock>ambientAt&&clock-lastEvent>8){
  ambientAt=clock+48;invite(b)
 }
 if(!held&&!tab&&clock>auto){
  if(!quiet){
   const mode=(++seq)%4;
   if(mode===3){comboAt=clock;for(const i of [0,1])trigger(i,8,1.55)}
   else{
    const i=seq%2;
    trigger(i,[2,9,2][mode],1.28);
    if(mode!==1){duo[i].aim=.81;trigger(1-i,10,1.2)}
   }
  }
  auto=clock+6.75
 }
 if(b.showHints&&!quiet&&!tab&&chat.hidden&&!held&&clock-lastEvent>3){
  const elapsed=clock-lastEvent-3;
  const next=Math.floor(elapsed/13)%6;
  if(next!==phrase||hint.hidden&&elapsed%13<4.35){
   phrase=next;
   hint.textContent=['点搭档 · 揉揉头','拖动纸鹤送给搭档','按住搭档再松手','试试把搭档抛起来','左右各点一次','轻点灵兽打招呼'][next]
  }
  const visible=elapsed%13<4.35;
  if(hint.hidden===visible)hint.hidden=!visible
 }else if(!hint.hidden)hint.hidden=true;
 c.save();c.clearRect(0,0,w,v);c.lineCap='round';c.lineJoin='round';c.imageSmoothingEnabled=true;
 const age=clock-comboAt;
 if(age>.28&&age<1.35){
  const p=clamp((age-.28)/1.07);
  c.save();c.globalAlpha=sin(p*PI)*.63;c.globalCompositeOperation='lighter';
  for(let i=0;i<3;i++){
   c.beginPath();c.strokeStyle=[K.tone(1),K.tone(0),gold][i];
   c.lineWidth=h*.018;c.ellipse(center,focus,h*(.22+p*.82),h*(.14+p*.27),i*.78+t*.62,0,TAU);c.stroke()
  }
  c.restore()
 }
 drawOne(c,held?.idx===0?1:0,dt,t,lite||K.lean(),dpr);
 drawOne(c,held?.idx===0?0:1,dt,t,lite||K.lean(),dpr);
 if(age>=.531&&age<.531+dt){
  localBurst(center,focus,gold,'spark',lite?12:26,1.26);
  localBurst(center,focus,K.tone(0),'heart',7,.78)
 }
 const cp=cardPos(),drag=held?.move>8;
 if(held?.idx===2&&drag){
   if(!quiet&&typeof CardShow!=='undefined'){
     if(!('brush' in held))held.brush=CardShow.dragBrush();
     held.brush?.paint(c,held.x,held.y,performance.now(),clamp(h/310,.52,.93))
   }
   card(c,held.x,held.y,1.12)
 }
 else card(c,...cp,age<1.18?1+.2*sin(clamp(age/1.18)*PI):1);
 const pp=petPos(),petSize=max(29,h*.218);
 glow(c,...pp,petSize*.76,gold,.41);
 drawGift(c,8+b.pet,...pp,petSize*(1+.046*sin(t*3.7)),.08*sin(t*3));
 if(held?.idx===4&&drag)drawGift(c,held.n<4?held.n:held.n+8,held.x,held.y,max(55,h*.31),.16*sin(t*6));
 particles(c,dt);c.restore();
 const boot=document.getElementById('wss-boot');
 if(boot&&[api.load(b.hero[0]),api.load(b.hero[1]),K.art('gifts')].every(img=>img.complete&&img.naturalWidth)){
  boot.coverPaint1181?.(b.hero.join(','),w,v)
 }
}
return {paint,get active(){return !!held||clock-lastEvent<2.95||!chat.hidden||sparkles.length>0}};
})();
