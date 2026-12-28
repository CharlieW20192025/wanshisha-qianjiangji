/* 双城灯会 · 双人游园。三个独立的同游挑战，收藏与封面共用本机记录。 */
window.LanternGarden=(()=>{
'use strict';
const K=window.LanternKit,R=K.R,{icon,token,clamp,sfx,book}=K;
const root=document.createElement('dialog');
root.id='lampGarden';root.setAttribute('aria-label','双人游园');
root.innerHTML='<div class="lgSheet"><header class="lgHead"></header><div class="lgStage"><canvas tabindex="0" aria-label="游园互动区"></canvas><div class="lgInfo"></div><div class="lgPlay"></div></div><div class="lgFoot"></div><div class="lgMask" hidden></div></div>';
document.body.append(root);
const $=s=>root.querySelector(s),cv=$('canvas'),c=cv.getContext('2d'),head=$('.lgHead'),foot=$('.lgFoot'),info=$('.lgInfo'),stage=$('.lgStage'),play=$('.lgPlay'),mask=$('.lgMask');
const games=[
 {title:'捞花灯',icon:1,tag:'身手',brief:'左右拖动提篮，接灯笼，躲炸弹。',guide:'拖动或按左右键移动提篮。灯笼 20 分，金星 60 分。五连击触发吸星，炸弹会炸掉一颗心。30 秒内达到 240 分得星。',marks:[240,460,700]},
 {title:'心有灵犀',icon:6,tag:'记忆',brief:'看搭档演示，按顺序回应。',guide:'记住两位搭档和灵兽的出场顺序。轮到你时点亮相同的角色，也可按 A、S、D。错一次扣一颗心并重放，过两轮得星。',marks:[2,4,6]},
 {title:'缀珠成花',icon:7,tag:'解谜',brief:'连起同色花珠，长链得高分。',guide:'上下左右或斜向相邻都能相连。拖过至少三颗相同花珠后松开。凑齐六颗会清掉全盘同色。共十步，达到 420 分得星。',marks:[420,820,1500]}
];
const {min,max,abs,sin,cos,PI,hypot}=Math,ta=PI*2;
const btn=(a,h,cl='',extra='')=>'<button type="button" data-lg="'+a+'" class="'+cl+'" '+extra+'>'+h+'</button>';
const ib=(a,i,t)=>btn(a,icon(i),'lgIcon','title="'+t+'" aria-label="'+t+'"');
const fair=(n,cl='')=>token(n,cl,'fair',3);
const glow=['#ffab84','#ffe18a','#d4a5ff'];
const stars=n=>'<span class="lgRating" aria-label="'+n+' 星">'+[0,1,2].map(i=>'<i class="'+(i<n?'lit':'')+'">'+icon('star')+'</i>').join('')+'</span>';
let mode='home',p=null,owner='',clock=0,w=0,h=0,ratio=1,frame=0,last=0,paused=false,focus=0,press=null,visual=[],hits=[],chosen=0,keys=new Set(),stat='',pose=[null,null],sparks=0,toast=null,help=0;
let chosenSlot=0,drawer='',backFocus=null;
const still=()=>K.reduced.matches||book().quiet;
const alive=()=>root.open&&owner===K.profile();
window.Credit89?.watch?.('garden',()=>!root.open||!p||mode==='home'?null:ready()&&!p.done?'garden':'');
const face=(i,action=7)=>pose[i]={action,t:clock};
function hint(msg,x=.5,y=.16){
 if(mode==='gem'){
  const g=grid();y=h-g.top-g.size>96?(g.top+g.size+27)/h:g.x>135?.28:.12;
  if(g.x>135)x=(g.x*.5)/w
 }
 toast={msg,x,y,t:clock}
}
function fx(x,y,col,n=12){
 if(still())return;
 for(let i=0;i<(K.lean()?Math.ceil(n*.6):n);i++){
  const a=i*2.4,d=50+Math.random()*min(w,h)*.42;
  visual.push({x,y,vx:d*cos(a),vy:d*sin(a)-44,t:clock,life:.46+Math.random()*.37,col:i%3?col:'#fff4d3'})
 }
 if(visual.length>110)visual.splice(0,visual.length-110)
}
function sprite(sheet,id,x,y,size,angle=0,flip=false){
 const im=K.art(sheet);if(!im.naturalWidth)return;
 const n=sheet==='fair'?3:4,sz=im.naturalWidth/n;
 c.save();c.translate(x,y);if(angle)c.rotate(angle);if(flip)c.scale(-1,1);
 c.drawImage(im,sz*(id%n),sz*Math.floor(id/n),sz,sz,-size*.5,-size*.5,size,size);c.restore()
}
function circle(x,y,r,color,width=0){
 c.beginPath();c.arc(x,y,r,0,ta);if(width){c.strokeStyle=color;c.lineWidth=width;c.stroke()}else{c.fillStyle=color;c.fill()}
}
function box(x,y,a,b,r,color,edge){
 c.beginPath();c.roundRect(x,y,a,b,r);c.fillStyle=color;c.fill();
 if(edge){c.strokeStyle=edge;c.lineWidth=1;c.stroke()}
}
function txt(text,x,y,sz,col='#fff7e2',width=w*.93){
 c.font='700 '+sz+'px '+window.WssLetter.face;c.textAlign='center';c.textBaseline='middle';c.fillStyle=col;
 c.strokeStyle='#08142e';c.lineWidth=3;c.strokeText(text,x,y,width);c.fillText(text,x,y,width)
}
function glowAt(x,y,r,col,a=.65){
 const g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,col);g.addColorStop(1,col+'00');
 c.save();c.globalAlpha*=a;c.fillStyle=g;c.fillRect(x-r,y-r,r*2,r*2);c.restore()
}
function actor(i,x,y,size,forced=false){
 const API=window.WSSMotion84,id=book().hero[i],col=K.tone(i),a=pose[i],age=a?clock-a.t:5,on=forced||mode!=='echo'&&age<1.04;
 if(!API)return;
 const current=still()?0:clock;
 const st=API.sample(on?(a?.action||7):0,on?max(.02,age%1):current);
 st.t=current;st.lite=K.lean();if(size>180)st.coverHD=K.lean()?448:576;
 c.save();c.translate(x,y);c.scale(1,.154);glowAt(0,0,size*.61,col,on?.96:.64);circle(0,0,size*.38,'#0a1a2aa0');circle(0,0,size*.4,col,2);c.restore();
 if(on)glowAt(x,y-size*.52,size*.74,col,.64);
 API.draw(c,id,x,y-size*.436,size,st,i?-1:1)
}
function drawVfx(){
 visual=visual.filter(b=>clock-b.t<b.life);
 for(const b of visual){
  const dt=clock-b.t,z=1-dt/b.life;
  c.save();c.globalAlpha=z;c.translate(b.x+b.vx*dt,b.y+b.vy*dt+162*dt*dt);c.rotate(dt*5);c.fillStyle=b.col;
  c.beginPath();for(let j=0;j<8;j++){const a=j*PI*.25,r=(j%2?2:8)*z;c.lineTo(cos(a)*r,sin(a)*r)}c.closePath();c.fill();c.restore()
 }
 if(toast&&clock-toast.t<1.35){
  const len=min(w*.92,toast.msg.length*16+35),cx=clamp(toast.x*w,len*.5+2,w-len*.5-2),cy=clamp(h*toast.y,20,h-20);
  c.save();c.globalAlpha=clamp((1.35-clock+toast.t)*4);
  box(cx-len/2,cy-17,len,34,17,'#071d35ed','#ebc389b8');txt(toast.msg,cx,cy,14,'#fff2cc',len-16);c.restore()
 }
}
function resize(){
 if(!root.open)return;
 const a=stage.clientWidth,b=stage.clientHeight;
 if(!a||!b)return;
 const r=min(window.devicePixelRatio||1,K.lean()?1.25:2,Math.sqrt(2800000/(a*b)));
 if(a===w&&b===h&&r===ratio)return;
 w=a;h=b;ratio=r;cv.width=Math.round(a*r);cv.height=Math.round(b*r);
 c.setTransform(r,0,0,r,0,0);c.lineCap='round';c.lineJoin='round';press=null;visual=[];paint()
}
function header(title='双人游园'){
 head.innerHTML=btn(mode==='home'?'leave':'home',icon('back')+(mode==='home'?'封面':'游园'),'lgBack')+
 '<div class="lgTitle">'+title+'</div><div>'+ib('sound',book().sound?'sound':'mute',book().sound?'静音':'开启音效')+(mode==='home'?'':ib('pause','pause','暂停'))+'</div>'
}
function reset(){
 p=null;paused=false;press=null;head.inert=stage.inert=foot.inert=false;mask.hidden=true;mask.innerHTML='';drawer='';visual=[];toast=null;hits=[];keys.clear();
 info.innerHTML=play.innerHTML=foot.innerHTML='';last=0;stat='';pose=[null,null];focus=0
}
function home(){
 cv.setAttribute('aria-label','点搭档展示招式，点灵兽互动');
 reset();mode='home';root.dataset.lgmode=mode;header();
 const b=book();
 info.innerHTML='<div class="lgWelcome"><b>花灯夜游</b><span>双人同游 · 点搭档，看招式</span></div>';
 play.innerHTML='<div class="lgTools">'+btn('team',icon('heart')+'换搭档')+btn('pets',token(8+b.pet)+'灵兽')+btn('book',icon('chart')+'收藏 '+b.found.reduce((a,b)=>a+b,0)+'/16')+'</div>';
 foot.innerHTML='<div class="lgTiles">'+games.map((g,i)=>btn('choose'+i,fair(g.icon)+'<span><b>'+g.title+'</b><small>'+g.brief+'</small>'+stars(b.medals[i])+'</span>'+icon('next'),'lgTile','style="--hue:'+glow[i]+'"')).join('')+'</div>';
 resize();paint();head.querySelector('button').focus({preventScroll:true})
}
function drawHome(){
 const wide=w>1.62*h,small=h<305;
 const tall=h>w*1.21,u=min(w*(tall?.415:.34),h*(small?.56:.54),351),floor=h-(small?53:68);
 const y=max(u*.86,floor-(small?1:h*.016)),g=min(w*(tall?.253:.28),u*(wide?1.1:.765)),d=still()?0:clock;
 hits=[];
 for(let i=0;i<2;i++){
  const x=w*.5+(i?g:-g);
  actor(i,x,y,u);
  const b=book(),a=K.labels[K.lv(b.bond[i])],font=clamp(u*.105,11,16),txtY=y+font*.68;
  const rw=min(u,242);
  box(x-rw*.5,txtY-font*.77,rw,font*1.52,10,'#081b33db',K.tone(i)+'91');
  txt(K.name(i)+(u>142?' · '+a:''),x,txtY,font,'#fff9d4',rw*.94);
  hits.push({x,y:y-u*.47,r:u*.54})
 }
 const py=y-u*((tall?1.27:.49)+.049*sin(d*2.8)),size=tall?u*.59:min(g*.66,u*.5);
 glowAt(w*.5,py,size*.88,'#ffe795',.52);
 sprite('gifts',8+book().pet,w*.5,py,size,.055*sin(d*2.4));
 hits.push({x:w*.5,y:py,r:max(22,size*.66)});
 if(!still()&&!K.lean()){
  c.save();for(let j=0;j<28;j++){
   const xx=(977*j+d*(3+j%3*2))%(w+30)-15,yy=h-((j*61+d*15)%(h+20));
   c.globalAlpha=.45+.32*sin(d+j);circle(xx,yy,1+j%3*.53,'#ffe9a2')
  }c.restore()
 }
}
function showPanel(name,title,html){
 if(!drawer)backFocus=document.activeElement;
 drawer=name;keys.clear();press=null;
 head.inert=stage.inert=foot.inert=true;mask.hidden=false;mask.innerHTML='<div class="lgPanel" role="group" aria-label="'+title+'"><div class="lgPanelHead"><b>'+title+'</b>'+ib('dismiss','close','关闭')+'</div>'+html+'</div>';
 mask.querySelector('button')?.focus({preventScroll:true})
}
function dismiss(){
 if(drawer==='result')return home();
 drawer='';head.inert=stage.inert=foot.inert=false;mask.hidden=true;mask.innerHTML='';paused=false;last=0;press=null;keys.clear();(backFocus?.isConnected&&root.contains(backFocus)?backFocus:cv).focus({preventScroll:true});paint()
}
function team(){
 const b=book(),names=WSSMotion84.names;
 showPanel('team','挑选同游搭档','<div class="lgSlots">'+b.hero.map((id,i)=>btn('seat'+i,(i?'右侧':'左侧')+' · '+names[id],i===chosenSlot?'lgGold':'')).join('')+'</div><div class="lgRoster">'+names.map((n,i)=>btn('hero'+i,'<img data-lg-img="'+i+'" decoding="sync" alt=""><span>'+n+'</span>',b.hero.includes(i)?'lgOn':'','aria-pressed="'+b.hero.includes(i)+'"')).join('')+'</div><div class="lgActions">'+btn('default','还原双人')+btn('dismiss','选好了','lgGold')+'</div>')
 for(const el of mask.querySelectorAll('img[data-lg-img]')){
  const i=Number(el.dataset.lgImg);
  el.src=WSSMotion84.load(i).src;
  if(!el.complete)el.classList.add('lgPending');
  el.onload=()=>el.classList.remove('lgPending')
 }
}
function petRoom(){
 const b=book();
 showPanel('pets','灵兽作伴','<div class="lgPets">'+R.routes.map((r,i)=>btn('pet'+i,token(i+8)+'<span><b>'+r.pet+'</b><small>'+(i===b.pet?'正在同游':K.petOpen(i)?'点选同行':'在「'+games[i-1]?.title+'」获一星，或通过第 '+(i+1)+' 条路线')+'</small></span>'+(i===b.pet?icon('check'):K.petOpen(i)?icon('next'):icon('lock')),i===b.pet?'lgOn':'',K.petOpen(i)?'':'disabled')).join('')+'</div>')
}
function journal(){
 const b=book();
 showPanel('book','同游手记','<div class="lgBook"><h3>游园佳绩 · '+b.games+' 场</h3>'+games.map((g,i)=>'<div class="lgRecord">'+fair(g.icon)+'<b>'+g.title+'</b><span>'+b.garden[i]+' 分</span>'+stars(b.medals[i])+'</div>').join('')+
 '<h3>双城纪念物 · 击退守关兽可得</h3><div class="lgRelics">'+R.routes.map((r,i)=>'<div class="'+(b.relics[i]?'':'lgLocked')+'">'+token(i+12)+'<b>'+r.keepsake+'</b><small>'+(b.relics[i]?'已珍藏':r.boss)+'</small></div>').join('')+'</div><h3>封面互动 · '+b.found.reduce((a,t)=>a+t,0)+' / 16</h3><div class="lgTricks">'+K.tricks.map((s,i)=>'<span class="'+(b.found[i]?'lgFound':'')+'">'+(b.found[i]?'✓ ':'◇ ')+s+'</span>').join('')+'</div></div>')
}
function preview(i){
 chosen=i;const g=games[i];
 showPanel('preview',g.title,'<div class="lgExplain">'+fair(g.icon)+'<p>'+g.guide+'</p></div>'+
 '<div class="lgGoals">'+g.marks.map((t,j)=>'<div>'+stars(j+1)+'<b>'+t+(i===1?' 轮':' 分')+'</b></div>').join('')+'</div>'+
 '<div class="lgActions">'+btn('start','开始挑战 '+icon('play'),'lgGold')+'</div>')
}
function start(i){
 reset();chosen=i;mode=['catch','echo','gem'][i];root.dataset.lgmode=mode;
 p={t:0,score:0,life:3,combo:0,best:0,done:false,count:0};
 header(games[i].title);
 if(i===0){
  Object.assign(p,{x:.5,target:.5,live:false,next:.1,seq:0,drops:[],magnet:0,stun:-4,catchAt:-4});
  foot.innerHTML='<div class="lgInstr">'+fair(1)+' +20 '+fair(6)+' +60 '+fair(2)+' 避开　·　左右拖动或按 ← →</div>'
 }else if(i===1){
  Object.assign(p,{seq:[],round:0,wait:0,index:0,lit:-1,blink:0,show:true});
  foot.innerHTML='<div class="lgEcho">'+['A','S','D'].map((key,j)=>btn('tap'+j,'<kbd>'+key+'</kbd> '+(j===1?R.routes[book().pet].pet:K.name(j===0?0:1)),'','aria-label="'+key+' '+(j===1?'灵兽':j?'右侧':'左侧')+'"')).join('')+'</div>';
  nextPhrase()
 }else{
  Object.assign(p,{board:[],path:[],moves:10,falls:[],shine:0,lastMove:0,suggestion:null});
  for(let i=0;i<36;i++)p.board.push(jewel());
  ensureMove();
  foot.innerHTML='<div class="lgInstr">'+btn('guide',icon('help')+' 提示')+'拖过相邻同色珠 · 3 颗起消 · 6 颗全消</div>'
 }
 cv.setAttribute('aria-label',games[i].guide+(i===2?' 键盘方向键移动，空格连珠，退格撤回，回车结算。':''));
 stat='';status();resize();paint();cv.focus({preventScroll:true})
}
function status(){
 if(!p)return;
 const life='<strong class="lgLife" aria-label="'+p.life+' 颗心">'+'♥'.repeat(p.life)+'<i>'+'♥'.repeat(3-p.life)+'</i></strong>';
 const col=mode==='catch'?(p.magnet>p.t?'吸星 '+Math.ceil(p.magnet-p.t)+' 秒':Math.ceil(max(0,30-p.t))+' 秒'):mode==='echo'?'第 '+min(6,p.round+1)+' / 6 轮':'余 '+p.moves+' 步';
 const middle=mode==='echo'?(p.show?'看演示':'轮到你'):(mode==='gem'?p.score+' / '+(games[2].marks.find(n=>n>p.score)||1500)+' 分':p.score+' 分');
 const line='<span>'+col+'</span><b>'+middle+'</b>'+(mode==='gem'?stars(games[2].marks.filter(n=>p.score>=n).length):life);
 if(stat!==line){info.innerHTML='<div class="lgStats">'+line+'</div>';stat=line}
}
function pause(){
 if(!p||p.done||paused)return;
 paused=true;keys.clear();press=null;
 if(mode==='gem')p.path=[];
 showPanel('pause','已暂停','<p class="lgPause">'+games[chosen].guide+'</p><div class="lgActions">'+btn('home','回游园')+btn('restart','重新开始')+btn('resume','继续','lgGold')+'</div>')
}
function finish(){
 if(!p||p.done)return;
 p.done=true;window.Credit89?.sync?.();keys.clear();press=null;status();
 const b=book(),best=b.garden[chosen],medal=games[chosen].marks.filter(v=>(mode==='echo'?p.round:p.score)>=v).length;
 const first=medal>0&&!K.petOpen(chosen+1),extra=mode==='echo'?'完整通过 '+p.round+' 轮':mode==='catch'?'接住 '+p.count+' 个 · 最长 '+p.best+' 连击':'最长 '+p.best+' 颗 · 全消 '+p.count+' 次';
 let saved=false;
 if(alive()){
  b.games++;b.medals[chosen]=max(b.medals[chosen],medal);b.garden[chosen]=max(best,p.score);
  if(medal)K.bond(2,medal+1,14);
  saved=K.commit()
 }
 sfx(medal?'won':'lost');
 showPanel('result',medal?'同游留念':'再试一次','<div class="lgResult">'+
  '<div>'+token(9+chosen)+'<div>'+stars(medal)+'<strong>'+p.score+' 分</strong><small>'+extra+'</small></div></div>'+
  '<p>'+(p.score>best?'刷新纪录':'最佳 '+best+' 分')+(medal?' · 双人默契 +'+(medal+1):' · 距一星还差 '+(games[chosen].marks[0]-(mode==='echo'?p.round:p.score))+(mode==='echo'?' 轮':' 分'))+'</p>'+
  (first?'<b>灵兽「'+R.routes[chosen+1].pet+'」愿与你同游</b>':'')+(!saved?'<small>记录仅保留在本次游戏</small>':'')+'</div>'+
  '<div class="lgActions">'+btn('home','回游园')+(first?btn('equip','带上灵兽'):'')+btn('restart','再来一局','lgGold')+'</div>')
}
function addScore(v){p.score+=v;p.combo++;p.best=max(p.combo,p.best)}
// 捞花灯。物件在篮口越过判定线的时刻结算一次，磁吸只作用于花灯和金星。
function basket(){
 const u=min(h*.205,w*.19,120),a=min(w,h*1.78,1220);
 return {u,a,x:(w-a)/2,base:h-u*.57-8}
}
function updateCatch(dt){
 const {u,a,x,base}=basket(),edge=u*.42/a;
 const dir=(keys.has('ArrowRight')||keys.has('KeyD')?1:0)-(keys.has('ArrowLeft')||keys.has('KeyA')?1:0);
 if(dir)p.target=p.x+dir*dt*1.1;
 p.target=clamp(p.target,edge,1-edge);
 p.x+=clamp(p.target-p.x,-dt*1.8,dt*1.8);p.x=clamp(p.x,edge,1-edge);
 if(p.t>=p.next&&p.t<28.1){
  const count=p.seq++,kind=count%8===5?6:count>2&&(count%6===3||count%11===10)?2:1;
  const dx=.12+Math.random()*.76;
  p.drops.push({x:dx,y:-.09,kind,v:(.37+.18*p.t/30)*(.92+Math.random()*.17),phase:Math.random()*ta,wave:.025+.025*Math.random(),crossed:false});
  p.next+=.69-.285*p.t/30
 }
 for(const o of p.drops){
  const prev=o.y;
  o.y+=o.v*dt;
  if(o.kind!==2&&p.magnet>p.t&&o.y>.63)o.x+=clamp(p.x-o.x,-1.45*dt,1.45*dt);
  o.cx=clamp(o.x+o.wave*sin(o.y*5+o.phase),.035,.965);
  if(prev<1&&o.y>=1&&!o.crossed){
   o.crossed=true;
   if(abs(o.cx-p.x)*a<u*(o.kind===2?.4:.58)){
    o.got=true;
    const cx=x+p.x*a;
    if(o.kind===2){
     face(0,4);face(1,4);
     if(p.t-p.stun>.6){
      p.life--;p.stun=p.t;p.combo=0;p.magnet=0;
      fx(cx,base,'#ff6650',25);hint('炸弹！  −1',.5,.27);sfx('miss')
     }
    }else{
     const v=(o.kind===6?60:20)+(p.combo>=2?5:0);
     p.count++;addScore(v);p.catchAt=p.t;
     if(p.combo%5===0){face(0,7);face(1,7)}else if(o.kind===6)face(p.count%2,9);
     fx(cx,base,o.kind===1?'#ff8c48':'#ffde51',15);sfx(o.kind===6?'perfect':'star');
     if(p.combo%5===0){p.magnet=p.t+3;hint('五连击 · 吸星三秒',.5,.28);sfx('perk')}
     else hint('+'+v+(p.combo>=2?'　连续 '+p.combo+' 次':''),cx/w,.62)
    }
   }else if(o.kind!==2)p.combo=0
  }
 }
 p.drops=p.drops.filter(o=>!o.got&&o.y<1.2);
 if(p.life<=0||p.t>=30)finish()
}
function drawCatch(){
 const {u,a,x,base}=basket(),cx=x+p.x*a,top=42,end=base-u*.24,mag=p.magnet>p.t;
 c.save();c.beginPath();c.rect(x,0,a,h);c.clip();
 const filter=c.createLinearGradient(0,0,0,h);filter.addColorStop(0,'#0b142c9c');filter.addColorStop(.8,'#0a1c32a1');filter.addColorStop(1,'#0b182de0');
 c.fillStyle=filter;c.fillRect(x,0,a,h);c.lineWidth=1;c.strokeStyle='#ecd6ab77';c.beginPath();c.moveTo(x,end);c.lineTo(x+a,end);c.stroke();
 if(!p.live){
  const b=min(a*.85,305),y=h*.51;
  box(w*.5-b*.5,y-26,b,52,26,'#071a33ed','#ffe89a94');
  txt('左右拖动提篮，开始计时',w/2,y,clamp(b*.062,13,18),'#fff4c5',b-18);
  sprite('fair',1,w*.5,h*.247,u*.67);
 }
 for(const o of p.drops){
  const fx=x+o.cx*a,fy=top+o.y*(end-top),d=u*(o.kind===2?.58:.62);
  if(!K.lean())glowAt(fx,fy,d*.79,o.kind===2?'#ff4534':'#ffe484',.58);
  if(o.kind===2)circle(fx,fy,d*.57,'#ff8371',1.9);
  sprite('fair',o.kind,fx,fy,d,.12*sin(o.phase+p.t*3))
 }
 if(mag){glowAt(cx,base,u*1.53,'#ffdf77',.62);circle(cx,base,u*(.78+.15*sin(clock*6)),'#ffe480b9',2)}
 const flash=clamp(1-(p.t-p.stun)*3),bump=clamp(1-(p.t-p.catchAt)*5);
 if(flash>0){c.save();c.globalAlpha=.24*flash;c.fillStyle='#ff4145';c.fillRect(x,0,a,h);c.restore()}
 sprite('fair',0,cx,base+6*bump,u,.15*flash*sin(p.t*48));
 sprite('gifts',8+book().pet,cx+(p.x>.5?-.68:.68)*u,base-u*.1,u*.47,0,p.x<.5);
 c.restore();
 if(x>64){
  actor(0,x*.5,h*.83,min(x*.83,h*.34));actor(1,w-x*.5,h*.83,min(x*.83,h*.34))
 }
 const z=clamp(p.t/30);
 box(w*.08,h-5,w*.84,3,2,'#fff5');box(w*.08,h-5,w*.84*(1-z),3,2,z>.8?'#ff737b':'#ffde90')
}
// 心有灵犀。用按键或点角色复现一串动作，错误时重放当前题。
function nextPhrase(){
 const n=p.round+3;p.seq=Array.from({length:n},()=>Math.floor(Math.random()*3));
 if(p.seq.every(i=>i===p.seq[0]))p.seq[1]=(p.seq[0]+1)%3;
 replayPhrase()
}
function replayPhrase(){
 p.index=0;p.show=true;p.wait=p.t+.73;p.blink=0;p.lit=-1;
 for(const b of foot.querySelectorAll('button'))b.disabled=true;
 status()
}
function lightEcho(id){
 p.lit=id;p.blink=p.t+.38;
 if(id!==1)face(id===0?0:1,2);
 const t=hits[id];if(t)fx(t.x,t.y,'#ffde7d',12);
 sfx(['jump','pet','shot'][id])
}
function updateEcho(){
 if(p.t>=p.blink)p.lit=-1;
 if(p.show&&p.t>=p.wait){
  if(p.index===p.seq.length){
   p.show=false;p.index=0;p.lit=-1;
   for(const b of foot.querySelectorAll('button'))b.disabled=false;
  }else{
   lightEcho(p.seq[p.index++]);p.wait=p.t+.81-p.round*.048
  }
 }
}
function tapEcho(id){
 if(p.show||p.done||paused||id<0||id>2)return;
 if(id!==p.seq[p.index]){
  p.life--;p.combo=0;sfx('miss');
  if(p.life===0)return finish();
  hint('差一步，重新看',.5,.38);replayPhrase();return
 }
 lightEcho(id);p.index++;addScore(30+p.round*5);
 if(p.index===p.seq.length){
  p.score+=p.seq.length*10;p.round++;
  if(p.round===6)return finish();
  hint('合拍！ 第 '+p.round+' 轮通过',.5,.38);sfx('perfect');nextPhrase()
 }
 status()
}
function drawEcho(){
 const tall=h>w*1.1,u=min(w*(tall?.351:.296),h*.41,272),y=h*(tall?.79:.87),d=min(w*.312,u*1.69);
 hits=[];
 for(let j=0;j<3;j++){
  const x=w*.5+(j-1)*d,cy=y-u*(tall&&j===1?1.5:.51),lit=p.lit===j,col=j===1?'#ffde78':K.tone(j===0?0:1),r=clamp(u*.57,26,w*.159);
  if(lit){glowAt(x,cy,u*.93,col,.93);circle(x,cy,r,col,3.4);circle(x,cy,r+5,'#fff4ba',1.5)}
  else circle(x,cy,r,'#fff5',1.2);
  if(j===1)sprite('gifts',8+book().pet,x,cy,u*(lit?.98:.78),lit?-.15:.054*sin(clock*4));
  else actor(j===0?0:1,x,y,u,lit);
  hits.push({x,y:cy,r:r*1.15});
  if(lit)txt(j===1?'中':j===0?'左':'右',x,cy-r-15,clamp(u*.155,13,23),col)
 }
 const sz=clamp(min(w*.89/p.seq.length,h*.077),16,47),y0=clamp(h*.246,49,h*.32);
 for(let i=0;i<p.seq.length;i++){
  const x=w*.5+(i-(p.seq.length-1)*.5)*sz,seen=i<p.index,now=p.show&&p.lit>=0&&i===p.index-1;
  const tone=seen?['#8fe8ff','#ffe187','#ff9ece'][p.seq[i]]:'#bfcfde';
  circle(x,y0,sz*.385,now?'#85542c':'#0c223cd9');
  circle(x,y0,sz*.37,tone,now?2.4:1);
  txt(!seen?'·':p.show&&!now?'✓':['左','中','右'][p.seq[i]],x,y0,sz*.43,tone)
 }
}
// 缀珠成花。支持手势连续划过格子，撤回一步，键盘选取和没有可走路线时重排。
function jewel(){return 3+Math.floor(Math.random()*5)}
const adjacent=(a,b)=>a!==b&&abs(a%6-b%6)<=1&&abs(Math.floor(a/6)-Math.floor(b/6))<=1;
function possible(){
 for(let i=0;i<36;i++){
  const near=[];
  for(let j=0;j<36;j++)if(adjacent(i,j)&&p.board[i]===p.board[j])near.push(j);
  if(near.length>1)return [near[0],i,near[1]]
 }
 return null
}
function ensureMove(){
 if(possible())return;
 const start=(Math.random()*6|0)*6+(Math.random()*4|0);
 p.board[start+1]=p.board[start+2]=p.board[start];hint('新花珠已补齐',.5,.15)
}
function grid(){
 const top=clamp(h*.117,40,57),size=min(w*.953,h-top-13,612);
 return {top,x:(w-size)/2,z:size/6,size}
}
function center(id){const {top,x,z}=grid();return [x+(id%6+.5)*z,top+(Math.floor(id/6)+.5)*z]}
function tile(x,y){
 const b=grid(),i=Math.floor((x-b.x)/b.z),j=Math.floor((y-b.top)/b.z);
 if(i<0||j<0||i>=6||j>=6)return -1;
 const id=j*6+i,[cx,cy]=center(id);return hypot(cx-x,cy-y)<b.z*.47?id:-1
}
function extend(id){
 if(id<0)return;
 const a=p.path,n=a.length,k=a.at(-1);
 if(id===k)return;
 if(n>1&&id===a[n-2]){a.pop();sfx('star');return}
 if(!n||(!a.includes(id)&&adjacent(k,id)&&p.board[id]===p.board[k])){
  a.push(id);p.suggestion=null;p.lastMove=p.t;focus=id;sfx('star')
 }
}
function clearPath(){
 const a=p.path,n=a.length;
 if(n<3){
  if(n&&p.t>.1)hint('连上三颗同色珠',.5,.18);
  p.path=[];return
 }
 const big=n>=6,type=p.board[a[0]],gone=new Set(a);
 if(big)for(let i=0;i<36;i++)if(p.board[i]===type)gone.add(i);
 const gain=gone.size*10+(n-3)*18+(big?90:0);
 if(big){p.count++;face(0,7);face(1,7)}else face(p.moves%2,n>=4?2:9);
 p.score+=gain;p.moves--;p.best=max(n,p.best);p.lastMove=p.t;p.suggestion=null;
 for(const i of gone){const [x,y]=center(i);fx(x,y,'#ffe385',6)}
 p.path=[];p.falls=[];p.shine=p.t+.26;
 for(let col=0;col<6;col++){
  let to=30+col;
  for(let k=to;k>=0;k-=6)if(!gone.has(k)){p.board[to]=p.board[k];p.falls[to]=(to-k)/6;to-=6}
  const count=Math.floor(to/6)+1;
  for(;to>=0;to-=6){p.board[to]=jewel();p.falls[to]=count}
 }
 hint((big?'同色全消  ':'连珠  ')+'+'+gain,.5,.19);
 sfx(big?'power':'good');ensureMove();status();if(!p.moves)finish()
}
function drawGem(){
 const {top,x,z,size}=grid(),target=p.suggestion,fall=still()?0:clamp((p.shine-p.t)/.26)**2;
 const count=p.path.length;
 const spare=h-top-size;
 if(spare>113){
  const u=min((spare-42)*.8,w*.34,180),floor=top+size+spare*.6+u*.34;
  for(let i=0;i<2;i++)actor(i,w*(i?.756:.244),floor,u,count>=6);
  const py=floor-u*(.52+.05*sin(clock*3));
  sprite('gifts',8+book().pet,w*.5,py,u*.51);
  if(!toast||clock-toast.t>=1.35){
   const text=count>=6?'同色全消！':count?'已经连上 '+count+' 颗':target?'顺着青线划过同色花珠':p.best?'本局最长 '+p.best+' 连　·　全消 '+p.count+' 次':'一次连六颗，我们来帮你全消！';
   txt(text,w*.5,top+size+25,clamp(u*.108,12,17),'#fff1c7')
  }
 }else if(x>80){
  for(let i=0;i<2;i++){
   const xx=i?w-x*.5:x*.5,sz=min(x*.72,h*.35);
   actor(i,xx,h*.79,sz,count>=6);if(x>111)txt(K.name(i),xx,h*.79+15,14,K.tone(i))
  }
 }
 box(x-4,top-4,size+8,size+8,12,'#06162ee6','#d4b270db');
 c.save();c.beginPath();c.rect(x,top,size,size);c.clip();
 for(let i=0;i<36;i++){
  const [xx,yy]=center(i),on=p.path.includes(i),show=target&&target.includes(i);
  box(xx-z*.462,yy-z*.462,z*.924,z*.924,min(z*.14,10),on?'#967534a8':show?'#167669c4':(i+(i/6|0))%2?'#2a4b62bc':'#243d58b7',on?'#ffdb87':show?'#6fffdb':'#fff1');
  if(i===focus&&document.activeElement===cv&&!press)circle(xx,yy,z*.441,'#ffda8f',1.7)
 }
 const path=p.path.length?p.path:target;
 if(path?.length){
  c.beginPath();for(const k of path)c.lineTo(...center(k));
  c.strokeStyle=p.path.length?'#ffda72':'#7dffcf';c.lineWidth=z*.112;c.stroke()
 }
 for(let i=0;i<36;i++){
  const [xx,yy]=center(i),on=p.path.includes(i),shift=(p.falls[i]||0)*fall*z;
  sprite('fair',p.board[i],xx,yy-shift,z*(on?.87:.765),0)
 }
 c.restore();
 if(count>0&&spare<=113&&x>75)txt((count>=6?'同色全消 · ':'')+count+' 连',w-x*.5,h*.245,clamp(x*.097,12,18),'#ffe08d',x*.91)
}
function paint(){
 if(!root.open||!w||!h)return;
 c.clearRect(0,0,w,h);
 if(mode==='home')drawHome();
 else if(p){
  if(mode==='catch')drawCatch();
  else if(mode==='echo')drawEcho();
  else drawGem()
 }
 drawVfx()
}
function tick(now){
 frame=0;
 if(!root.open)return;
 if(!alive()){root.close();return}
 if(document.hidden||paused||p?.done||drawer)return;
 frame=(globalThis.Motion136?.frame||requestAnimationFrame)(tick);
 const budget=mode==='home'?(still()?85:K.lean()?55:33):K.lean()?31:15;
 if(now-last<budget)return;
 const dt=last?min(.085,(now-last)/1000):0;last=now;clock+=dt;
 if(p&&!(mode==='catch'&&!p.live)){
  p.t+=dt;
  if(mode==='catch')updateCatch(dt);
  if(mode==='echo')updateEcho();
  if(mode==='gem'&&p.t-p.lastMove>6&&!p.path.length&&!p.suggestion)p.suggestion=possible();
  status()
 }
 paint()
}
function wake(){if(!frame&&root.open&&!document.hidden)frame=(globalThis.Motion136?.frame||requestAnimationFrame)(tick)}
function sound(){
 const b=book();b.sound=!b.sound;K.commit();header(mode==='home'?'双人游园':games[chosen].title);
 if(b.sound)sfx('pet')
}
function ready(){return root.open&&!drawer&&!paused&&!document.hidden&&alive()}
function act(cmd){
 if(!cmd||!alive())return;
 if(cmd==='sound')return sound();
 if(cmd==='leave')return root.close();
 if(cmd==='home'){home();return}
 if(cmd==='pause')return pause();
 if(cmd==='resume'||cmd==='dismiss')return dismiss();
 if(cmd==='team')return team();
 if(cmd==='pets')return petRoom();
 if(cmd==='book')return journal();
 if(cmd==='start'||cmd==='restart'){start(chosen);return}
 if(cmd==='equip'){
  const b=book();if(K.petOpen(chosen+1))b.pet=chosen+1;
  K.commit();home();sfx('pet');return
 }
 if(cmd==='default'){book().hero=[1,0];K.commit();team();paint();return}
 if(cmd.startsWith('choose')){preview(+cmd.slice(6));return}
 if(cmd.startsWith('seat')){chosenSlot=+cmd.slice(4);return team()}
 if(cmd.startsWith('hero')){
  const id=+cmd.slice(4),b=book(),other=1-chosenSlot,sc=$('.lgRoster').scrollTop;
  if(b.hero[other]===id)b.hero[other]=b.hero[chosenSlot];
  b.hero[chosenSlot]=id;K.commit();face(chosenSlot,7);sfx('pet');team();$('.lgRoster').scrollTop=sc;paint();return
 }
 if(cmd.startsWith('pet')){
  const id=+cmd.slice(3);if(!K.petOpen(id))return;
  book().pet=id;K.commit();home();sfx('pet');return
 }
 if(!ready())return;
 if(mode==='echo'&&cmd.startsWith('tap'))tapEcho(+cmd.slice(3));
 if(mode==='gem'&&cmd==='guide'){p.path=[];p.suggestion=possible();p.lastMove=p.t;hint('顺着青线划过去',.5,.16)}
}
function pressButton(b){
 if(!b||b.disabled||!root.contains(b)||b.closest('[inert]'))return;
 const cmd=b.dataset.lg;
 if(!cmd.startsWith('tap')&&cmd!=='sound')sfx('click',.6);
 act(cmd);wake()
}
// A drag can suppress the next emulated mouse click in a mobile WebView.
// Resolve a short, stationary touch on its original button. Scrolling and
// swipes are left native, keyboard and mouse continue through click.
let touchButton=null,consumed=null;
root.addEventListener('touchstart',e=>{
 consumed=null;
 const b=e.target.closest('button[data-lg]'),t=e.touches[0];
 touchButton=b&&e.touches.length===1?{b,x:t.clientX,y:t.clientY,id:t.identifier}:null
},{passive:true,capture:true});
root.addEventListener('touchcancel',()=>touchButton=null,{passive:true,capture:true});
root.addEventListener('touchend',e=>{
 const down=touchButton,t=e.changedTouches[0];touchButton=null;
 if(window.WssInkTips?.held(e))return;
 if(!down||!t||t.identifier!==down.id||e.touches.length||hypot(t.clientX-down.x,t.clientY-down.y)>14)return;
 if(e.cancelable)e.preventDefault();
 consumed={b:down.b,t:performance.now()};
 pressButton(down.b)
},{passive:false,capture:true});
root.addEventListener('click',e=>{
 const b=e.target.closest('button[data-lg]');
 if(e.detail&&consumed?.b===b&&performance.now()-consumed.t<450)return;
 pressButton(b)
});
function cancel(){
 if(drawer)dismiss();
 else if(p)pause();else root.close();
 wake()
}
root.addEventListener('cancel',e=>{e.preventDefault();cancel()});
root.addEventListener('close',()=>{
 (globalThis.Motion136?.cancel||cancelAnimationFrame)(frame);frame=0;keys.clear();press=null;p=null;last=0;
 cv.width=1;cv.height=1;w=h=0;mask.innerHTML=play.innerHTML=info.innerHTML=foot.innerHTML='';
 window.syncChase89?.()
});
function point(e){
 const a=cv.getBoundingClientRect();return {x:(e.clientX-a.left)*w/a.width,y:(e.clientY-a.top)*h/a.height}
}
function movePointer(e){
 if(ready()&&mode==='catch'&&e.pointerType==='mouse'&&!press&&!keys.size&&!e.buttons&&e.button===-1&&!p.done){const {x}=point(e),g=basket();p.target=clamp((x-g.x)/g.a);if(abs(p.target-p.x)>.02)p.live=true;return}
 if(!ready()||!press||press.id!==e.pointerId)return;
 const {x,y}=point(e);
 if(mode==='catch'){
  const g=basket();p.target=clamp((x-g.x)/g.a);p.live=true
 }else if(mode==='gem'){
  const n=max(1,Math.ceil(hypot(x-press.x,y-press.y)/max(4,grid().z*.24)));
  for(let i=1;i<=n;i++)extend(tile(press.x+(x-press.x)*i/n,press.y+(y-press.y)*i/n));
 }
 press.x=x;press.y=y
}
cv.addEventListener('pointerdown',e=>{
 if(!ready()||press||e.button!==0||p?.done)return;
 e.preventDefault();cv.focus({preventScroll:true});
  const {x,y}=point(e);press={x,y,id:e.pointerId};try{cv.setPointerCapture(e.pointerId)}catch{}
 if(mode==='home'||mode==='echo'){
  const ranked=hits.map((o,i)=>({id:i,d:hypot(o.x-x,o.y-y)/o.r})).sort((a,b)=>a.d-b.d);
  const id=ranked[0]?.d<=1.2?ranked[0].id:-1;
  if(mode==='echo'){if(id>=0)tapEcho(id);return}
  if(id<0){fx(x,y,'#ffca77');return}
  if(id===2){sfx('pet');hint(R.routes[book().pet].pet+' 也想一起玩！');K.bond(2,1,12)}
  else{
   const action=[2,7,8,9,10,11][sparks++%6];face(id,action);
   hint(K.name(id)+' · '+(action===2?WSSMotion84.actionNames[book().hero[id]]:K.poseNames[action]),.5,.37);K.bond(id,1,15);sfx('good')
  }
  fx(x,y,id===2?'#ffe079':K.tone(id),26)
 }else if(mode==='gem'){p.path=[];extend(tile(x,y))}
 else movePointer(e)
});
cv.addEventListener('pointermove',movePointer);
cv.addEventListener('pointerup',e=>{
 if(!press||press.id!==e.pointerId)return;
 movePointer(e);press=null;if(mode==='gem'&&ready()&&!p.done)clearPath()
});
function release(e){
 if(press&&e.pointerId===press.id){press=null;if(mode==='gem'&&p)p.path=[]}
}
cv.addEventListener('pointercancel',release);
cv.addEventListener('lostpointercapture',release);
Keys90.field(root,()=>!!p&&!p.done&&!drawer&&!paused&&root.open);
function keydown(e){
 if(!root.open||e.defaultPrevented||e.target.closest?.('input,textarea,select,[contenteditable=true]')||e.ctrlKey||e.altKey||e.metaKey||e.isComposing||e.key==='Tab')return;
 if(document.querySelector('dialog[open]:not(#lampGarden)')&&document.activeElement?.closest('dialog')!==root)return;
 if(e.key==='Escape'){
  e.stopImmediatePropagation();e.preventDefault();if(!e.repeat)cancel();return
 }
 if(drawer){
  if(e.code==='KeyP'&&drawer==='pause'&&!e.repeat){e.preventDefault();dismiss();wake()}
  return
 }
 if(!ready())return;
 const key=e.code;
 if(!p||p.done)return;
 if(/^Arrow/.test(key)||key==='Space'&&e.target===cv){e.preventDefault();e.stopImmediatePropagation()}
 if(key==='KeyP'){e.preventDefault();if(!e.repeat)pause();return}
 if(mode==='catch'&&['ArrowLeft','ArrowRight','KeyA','KeyD'].includes(key)){
  if(e.repeat&&!keys.has(key))return;
  p.live=true;p.target=p.x;keys.add(key);e.preventDefault()
 }
 if(mode==='echo'&&['KeyA','KeyS','KeyD','Digit1','Digit2','Digit3'].includes(key)){
  if(!e.repeat)tapEcho(['KeyA','KeyS','KeyD','Digit1','Digit2','Digit3'].indexOf(key)%3);e.preventDefault()
 }
 if(mode==='gem'){
  const dir={ArrowUp:[0,-1],ArrowDown:[0,1],ArrowLeft:[-1,0],ArrowRight:[1,0]}[key];
  if(dir){focus=clamp(focus%6+dir[0],0,5)+6*clamp(Math.floor(focus/6)+dir[1],0,5);cv.focus({preventScroll:true});e.preventDefault()}
  if((key==='Space'||key==='Enter'||key==='Backspace')&&e.target===cv){
   e.preventDefault();if(!e.repeat){if(key==='Space')extend(focus);else if(key==='Backspace')p.path.pop();else clearPath()}
  }
 }
}
window.addEventListener('keydown',keydown,true);
window.addEventListener('keyup',e=>keys.delete(e.code),true);
window.addEventListener('blur',()=>{if(root.open&&p&&!p.done)pause()});
document.addEventListener('visibilitychange',()=>{
 if(!root.open)return;
 if(document.hidden){pause();(globalThis.Motion136?.cancel||cancelAnimationFrame)(frame);frame=0}
 else{last=0;wake()}
});
if(window.ResizeObserver)new ResizeObserver(resize).observe(stage);
window.addEventListener('resize',resize);
function open(){
 if(root.open)return;
 owner=K.profile();clock=0;chosenSlot=0;sparks=0;
 root.showModal();window.syncChase89?.();K.preload('garden');home();wake()
}
return {open,get running(){return root.open}}
})();
