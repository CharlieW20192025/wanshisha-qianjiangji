/* 追鹤令。复用封面的绘制循环，对局、弹窗、切后台时同停。 */
window.CoverRelay=(()=>{
'use strict';
const $=s=>document.getElementById(s),splash=$('title-splash-screen'),frame=splash.querySelector('.wss-cover-frame');
const root=document.createElement('div');root.id='relay93';frame.append(root);
const courses=[
 ['花灯桥','金鹤与木栏',1.85,'jhjhjjhjhj'],
 ['机巧巷','瞄准赤印',1.57,'fjfhfjhfjjff'],
 ['双城夜','双人破阵',1.42,'jfbhjfbhfjbhjf'],
 ['长夜行','无尽接力',1.48,'jhfb']
];
const legend={j:'接金鹤',h:'跃过木栏',f:'射赤印',b:'双人合击'},buttons=(id,label)=>'<button id="'+id+'" type="button">'+label+'</button>';
let record={},state=null,track=0;
try{record=JSON.parse(localStorage.getItem('wss-relay93'))||{}}catch{}
root.innerHTML=buttons('relayStart','<i>新</i> 追鹤令　<span>接力挑战 ›</span>')+
 '<div class="relayBoard"><div class="relayTop">'+buttons('rrPrev','‹')+'<b id="rrCourse"></b>'+buttons('rrNext','›')+'<output id="rrScore"></output>'+buttons('rrExit','收起')+'</div><div id="rrTask" aria-live="polite"></div></div>';
const end=frame.querySelector('.classic-end');
end.insertAdjacentHTML('beforeend',buttons('rrJump','跃起')+buttons('rrShot','射击'));
const hints=frame.querySelector('.chase-hint'),old=hints.textContent;
function ready(){
 return splash.classList.contains('classic-open')&&!splash.matches('.title-hidden,.title-exiting')&&!frame.classList.contains('chase-paused')&&!document.querySelector('dialog[open]')
}
function start(n){
 frame.classList.remove('decks93');cards.setAttribute('aria-expanded','false');
 track=(n+4)%4;
 const course=courses[track];
 state={owner:String(window.__WSS_CURRENT_USER||'guest'),clock:0,index:0,hit:2.9,hearts:3,combo:0,best:0,score:0,jump:-50,shot:-50,fx:-50,tip:'',done:false,pattern:Array.from(course[3]),marks:new Set()};
 frame.classList.add('relay-on');
 hints.textContent='金鹤、木栏按跃起 · 赤印按射击 · 紫阵两键齐出';
 arrange();$('rrCourse').textContent=course[0];
 $('rrPrev').ariaLabel='上一条路线';$('rrNext').ariaLabel='下一条路线';
 refresh()
}
function refresh(){
 const r=state,k=r.pattern[r.index%r.pattern.length],goal=track===3?'∞':r.pattern.length;
 $('rrScore').textContent='♥'.repeat(r.hearts)+'　'+r.score+' 分 · '+r.index+'/'+goal;
 const task=$('rrTask');
 if(r.done){
  task.innerHTML='<strong>'+(r.hearts?'传令成功':'接力中断')+'</strong>　最高连击 '+r.best+' · 纪录 '+(record[track]||0)+' '+buttons('rrAgain','再来');
  $('rrAgain').onclick=()=>start(track)
 }else task.textContent=r.clock<1.4?'接金鹤，避木栏，射赤印　·　纪录 '+(record[track]||0):r.tip||legend[k]+'　'+(k==='f'?'射击':k==='b'?'跃起＋射击':'跃起')
}
function exit(){
 state=null;frame.classList.remove('relay-on');hints.textContent=old;arrange();
 if(ready())$('relayStart').focus({preventScroll:true})
}
function act(key){
 const r=state;if(!r||!ready()||r.done||r.clock-r[key]<.42)return;
 r[key]=r.clock;
 const k=r.pattern[r.index%r.pattern.length],gap=r.hit-r.clock;
 if(gap<=(key==='jump'?.61:.47)&&gap>=-.16){
  r.marks.add(key);r.accuracy=Math.min(r.accuracy??1,Math.abs(gap-(key==='jump'?.29:.17)))
 }
}
function score(){
 const r=state,k=r.pattern[r.index%r.pattern.length];
 const ok=k==='b'?r.marks.size===2:r.marks.has(k==='f'?'shot':'jump');
 r.fx=r.clock;r.success=ok;r.kind=k;
 if(ok){
  r.combo++;r.best=Math.max(r.best,r.combo);
  const points=(r.accuracy<.12?150:90)+Math.min(180,r.combo*15)+(k==='b'?150:0);
  r.score+=points;r.tip=(k==='b'?'双城合击':r.accuracy<.12?'完美':'漂亮')+' +'+points+'　'+r.combo+' 连击'
 }else{r.hearts--;r.combo=0;r.tip='失手了　♥ −1'}
 r.index++;r.marks.clear();r.accuracy=undefined;
 // 无尽接力只需记住接下来的四个目标，回填刚刚结算的位置。
 if(track===3)r.pattern[(r.index-1)%r.pattern.length]='jhfb'[Math.floor(Math.random()*4)];
 if(!r.hearts||(track!==3&&r.index===r.pattern.length)){
  r.done=true;record[track]=Math.max(record[track]||0,r.score);
  // Long Night ends at the third miss, so index - 3 counts successful actions.
  if((r.hearts>0||track===3&&r.index-3>=10)&&r.owner===String(window.__WSS_CURRENT_USER||'guest')){
   window.SuperArc?.report('relay',{win:true,owner:r.owner,mode:track+1,score:r.score,combo:r.best})
  }
  try{localStorage.setItem('wss-relay93',JSON.stringify(record))}catch{}
 }
 r.hit+=Math.max(.98,courses[track][2]-(track===3?.012*r.index:0));refresh()
}
function paint(c,w,h,dt,actor){
 const r=state;if(!r)return;
 if(!r.done){
  const prev=r.clock;r.clock+=dt;
  if(r.clock>r.hit+.16)score();
  else if(prev<1.4&&r.clock>=1.4||r.tip&&r.clock-r.fx>.5){r.tip='';refresh()}
 }
 const t=r.clock,ground=h-Math.min(34,Math.max(15,innerHeight*.033)),sz=Math.min(w/655,h/395,1.75);
 const a=Math.min(1,(t-r.jump)/.75),b=t-r.shot,air=Math.sin(a*Math.PI);
 const x=w*.414,xc=w*.156,rad=Math.max(14,Math.min(30,sz*25)),k=r.pattern[r.index%r.pattern.length],gap=r.hit-t;
 c.save();c.clearRect(0,0,w,h);
 const circle=(x,y,r,fill,stroke,width=2)=>{c.beginPath();c.arc(x,y,r,0,Math.PI*2);if(fill){c.fillStyle=fill;c.fill()}if(stroke){c.strokeStyle=stroke;c.lineWidth=width;c.stroke()}};
 const line=(x,y,X,Y,col,l)=>{c.beginPath();c.moveTo(x,y);c.lineTo(X,Y);c.lineWidth=l;c.strokeStyle=col;c.stroke()};
 const rx=x+w*.41*gap,ry=k==='j'?ground-sz*221:k==='h'?ground-28*sz:ground-sz*121;
 if(!r.done){
  const hot=gap<(k==='f'?.47:.61);
  const color=k==='b'?'#e29bff':k==='f'?'#ff796a':'#ffda67';
  c.save();c.translate(rx,ry);c.shadowColor=color;c.shadowBlur=hot?14:4;
  if(k==='h'){
   for(const d of [-1,1]){c.fillStyle='#63262c';c.fillRect(rad*d-6,-rad,12,rad*2.2)}
   for(let i=0;i<2;i++)line(-rad*1.38,rad*(i-.5),rad*1.38,rad*(i-.5),'#ffcf64',6)
  }else if(k==='j'){
   const flap=Math.sin(t*11);
   for(const [col,pts] of [['#ffd24e',[-1,-.56,-.6,-.52,0,.36,.96,-.14]],['#fff4bd',[0,.36,-.42,-1.18*flap,.66,-.19]],['#fca03b',[-.3,.05,.8,.78,.33,-.17]]]){
    c.beginPath();for(let i=0;i<pts.length;i+=2)c.lineTo(pts[i]*rad*1.55,pts[i+1]*rad*1.55);
    c.closePath();c.fillStyle=col;c.fill();c.strokeStyle='#ffe8b1';c.lineWidth=1;c.stroke()
   }
  }else{
   c.rotate(t*3);circle(0,0,rad,k==='f'?'#8d1931':'#612590',color,3);
   circle(0,0,.69*rad,null,'#fff6bc');
   for(let i=0;i<4;i++){c.rotate(Math.PI*.5);line(rad*.48,0,rad*1.3,0,'#fff3d7',3)}
   circle(0,0,.25*rad,'#fff9de')
  }
  c.restore();
  c.setLineDash([6,6]);line(x,ground-6,x+w*.41*(k==='f'?.47:.61),ground-6,color,4);c.setLineDash([]);
  for(const u of [0,k==='f'?.47:.61])line(x+w*.41*u,ground-18,x+w*.41*u,ground+2,color,3);
  if(hot)circle(rx,ry,rad*(1.63+gap),null,'#fffbda',2);
  const aimX=xc+sz*95,aimY=ground-sz*140;
  if(b<.26){line(aimX,aimY,rx,ry,'#1eb8ffbb',9);line(aimX,aimY,rx,ry,'#ebffff',3);circle(rx,ry,rad*(.75+b*4),null,'#88edff',4)}
 }
 actor(false,xc,ground,1,sz*.92,{air:0,uPhase:t*1.67,aim:b<.36?1:0,recoil:b<.17?1:0});
 actor(true,x,ground,1,sz,{air,airVel:.5-a,uPhase:t*1.82});
 const age=t-r.fx;
 if(age<.6){
  const success=r.success,col=success?'#ffe581':'#ff6047';
  for(let i=0;i<24;i++){const angle=i*2.4,d=age*(112+(i%7)*41);circle(x+Math.cos(angle)*d,ground-h*.32+Math.sin(angle)*d,Math.max(.2,4-age*6),i%2?col:'#fff')}
  if(success&&r.kind==='b')for(let j=0;j<4;j++)circle(x,ground-h*.32,age*w*.71+j*8,null,j%2?'#ffe481':'#a694ff',2)
 }
 c.restore()
}
$('relayStart').onclick=()=>start(track);$('rrExit').onclick=exit;
$('rrPrev').onclick=()=>start(track-1);$('rrNext').onclick=()=>start(track+1);
for(const [id,key] of [['rrJump','jump'],['rrShot','shot']]){
 $(id).onpointerdown=e=>{if(e.button===0)act(key)};
 $(id).onclick=e=>{if(!e.detail)act(key)}
}
splash.addEventListener('pointerdown',e=>{
 if(!state||!ready()||e.target.closest('button,input,select'))return;
 const b=$('wss-chase-vfx-canvas').getBoundingClientRect();
 if(e.clientY>=b.top&&e.clientY<=b.bottom)act(e.clientX<b.left+b.width*.5?'jump':'shot')
});
addEventListener('keydown',e=>{
 if(!state||!ready()||e.repeat||e.altKey||e.ctrlKey||e.metaKey||e.target.matches('input,textarea,select'))return;
 const key={KeyA:'jump',KeyD:'shot',ArrowUp:'jump',Escape:'exit',KeyR:'retry'}[Keys90.translate('relay',e.code)];
 if(!key)return;
 e.preventDefault();e.stopImmediatePropagation();
 if(key==='exit')exit();else if(key==='retry')start(track);else act(key)
},true);
addEventListener('wss-entered',exit);

/* Move the actual controls, retaining all original handlers and tab stops. */
const top=splash.querySelector('.pv-top'),startButton=$('btn-start-game-hero');
const main=document.createElement('div'),cards=document.createElement('button');
main.id='coverMenu93';cards.type='button';cards.id='deck93';cards.textContent='将牌';
cards.setAttribute('aria-expanded','false');
cards.onclick=()=>cards.setAttribute('aria-expanded',String(frame.classList.toggle('decks93')));
top.prepend(main);top.querySelector('nav').prepend(cards);
function arrange(){
 const classic=splash.classList.contains('classic-open');
 const compact=classic&&!state;
 if(compact){
  main.append($('pv-mode'),$('epic89'),startButton,$('chase89'),$('relayStart'));
  top.querySelector('nav').append($('sakura81'));
 }else{
  if(classic)frame.querySelector('.classic-center').append(startButton);
  const left=top.querySelector('.pv-left');
  left.append($('pv-mode'),$('sakura81'));end.prepend($('chase89'),$('epic89'));root.prepend($('relayStart'))
 }
 top.classList.toggle('compact93',compact)
}
new MutationObserver(arrange).observe(splash,{attributes:true,attributeFilter:['class']});arrange();

window.ArcCover=(id,mode)=>{
 if(id!=='relay'&&id!=='chase')return false;
 const n=Number(mode)||1;if(!Number.isInteger(n)||n<1||n>4)return false;
 if(splash.classList.contains('title-hidden'))$('btn-back-to-title').click();
 if(!splash.classList.contains('classic-open'))$('pv-mode').click();
 if(id==='relay')start(n-1);
 else{
  if(state)exit();
  $('chase89').click();
  document.querySelector('#show89 [data-scene="path'+(n-1)+'"]')?.click()
 }
 return true
};
return {get running(){return !!state},paint}
})();
