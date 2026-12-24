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
const scenes=[
 ['停钟之夜','金克丝','race',0,[[.5,'数到十一就停？谁把最后一响偷走了？'],[3.6,'要不……我给它补一声大的？'],[7.34,'咦？有个会飞的小东西。'],[9.66,'抓到你了。']]],
 ['桥上追影','凯特琳','race',1,[[.35,'屋脊上有新划痕。它来过两次。'],[2.82,'金克丝，别踩那片瓦！'],[5.21,'它在往桥下引我们。'],[8.5,'让开！当心脚下！']]],
 ['桥下的门','金克丝','race',2,[[.23,'抱歉，橘子先生！'],[2.7,'三张牌。还缺个黑桃。'],[5.43,'小蛋糕，瞧瞧我这把万能钥匙。'],[8.66,'咔哒。'],[10.36,'哦，今晚有人要输钱喽。']]],
 ['群英扑克馆','莎弥拉','poker',0,[[.23,'站那么远，怕输？'],[2.65,'我怕你们玩得太小。','金克丝'],[4.68,'赌一条街，够不够？'],[7.14,'昨晚，北街在我眼前消失了。'],[9.53,'只剩这枚钱。接好！']]],
 ['消失的街','厄运小姐','poker',1,[[.14,'慢着。这是我船上的信物。'],[2.34,'北街的孩子拿它换了张船票。'],[4.69,'航道还在，码头却没了。'],[7.39,'谁敢动我的乘客，先问问我的枪。'],[10.19,'哈，我开始喜欢这桌了。','金克丝']]],
 ['第五个影子','格雷福斯','poker',2,[[.18,'崔斯特，你又给我发了个烂对子。'],[3.67,'等等。四把椅子，五个影子。'],[6.25,'第五个会飞？'],[8,'把你袖子里的牌掏出来！']]],
 ['最后一墩','崔斯特','poker',3,[[.2,'老兄，我可没藏牌。'],[2.88,'藏了条街，倒是真的。'],[5.08,'瞧好了。'],[6.42,'把牌翻过来，顺着水路走。'],[9.58,'那只鹤知道回家的路。']]],
 ['一纸风云','凯特琳','table',0,[[.2,'四条水路，四块身份令。'],[2.93,'哪位是主公？站出来让我猜猜。','金克丝'],[6.27,'牌可以换，脚印换不了。'],[8.83,'回桥上去。那里还有个证人。']]],
 ['千将纪 · 八方','凯特琳','table',1,[[.12,'昨晚钟停之前，桥上有八个人。'],[2.8,'只有一双靴子，鞋里还在往外淌水。'],[6.25,'没事了，老人家。吃点东西。'],[9.88,'你是从哪儿上岸的？']]],
 ['十境战局','守桥人','table',2,[[.17,'第十道桥洞底下。'],[3.82,'钟响了十一下，水就开始往天上流。'],[7.95,'再不敲最后一下，城也得折进去。'],[10.42,'那就从这儿下去。','金克丝']]],
 ['鹤引三境','德莱厄斯','squad',0,[[.18,'守住桥头。后退一步，军法处置。'],[2.85,'跟着我的脚步。','艾瑞莉娅'],[4.6,'转身，起刃！','艾瑞莉娅'],[6.02,'绳子拴好了。谁有办法把它送过去？','金克丝'],[8.95,'交给我。对岸的人，接住！','艾希']]],
 ['千关行','亚索','squad',1,[[.23,'水声太响。'],[2.2,'让风来。'],[4.82,'绳子动了。'],[6.55,'别怕。手慢慢松开。'],[9.24,'这只纸鹤……是你折的？']]],
 ['九州钱庄','金克丝','gold',0,[[.31,'嘿，纸鹤是张存单。'],[4.09,'北街，全街的人，存了一样东西。'],[6.77,'明天？谁会把明天存起来？'],[9.13,'账簿最后一页，有道锁。','凯特琳']]],
 ['凌霄金库','凯特琳','gold',1,[[.22,'卡上的数字，对应锁盘的齿。'],[3.76,'第十一齿有磨损。有人故意卡住了钟。'],[6.3,'他想让今晚永远过不完。'],[8.78,'糟糕。永远得有多无聊啊。','金克丝']]],
 ['天机阁 · 四印','金克丝','gold',2,[[.15,'缺了四个小零件。'],[2.32,'绿的，蓝的……'],[4.99,'紫的。还有个亮闪闪的！'],[7.66,'把手拿开。','凯特琳'],[9.25,'我就拧了半圈！']]],
 ['万史历 · 赴约','凯特琳','table',3,[[.24,'都是写给城外的信。'],[3.53,'一千封，落款却是同一天。'],[6.65,'那孩子每天都折一只纸鹤。','亚索'],[9.7,'她还在等人来接她。']]],
 ['丹青画坊 · 点将','阿狸','squad',2,[[.21,'这段记忆里，有人在灯下等船。'],[3.14,'名册上有她的名字吗？','凯特琳'],[5.29,'有。她还记得回家的路。'],[7.74,'让光照亮台阶！','拉克丝'],[10.32,'左边那个，已经倒下了。','卡特琳娜']]],
 ['鹤影潮生 · 破阵','斯维因','squad',3,[[.19,'鸦群带回了一个秘密。'],[3.7,'他们的影子，归我。','劫'],[5.72,'我走屋顶。别跟来。','阿卡丽'],[7.94,'看城门。敌军一直在等人开门。'],[10.43,'金克丝！是你吗？','蔚']]],
 ['城门口的姐妹','蔚','squad',4,[[.05,'金克丝！这边！'],[1.84,'姐？你也在这儿啊。','金克丝'],[4.28,'少来。你又炸了什么？'],[6.83,'还没呢。那扇门，给你留的。','金克丝'],[9.29,'算你有良心。走！']]],
 ['百兵谱 · 破门','蔚','squad',5,[[.08,'往后站。'],[2.64,'等一下。刚才那拳，早了半秒。','艾克'],[5.05,'那就再来一拳。'],[6.38,'倒回去……现在！','艾克'],[8.58,'给我开！'],[10.51,'哈！这才像我姐。','金克丝']]],
 ['旗卫 · 远征','烬','squad',6,[[.02,'第四拍，落幕。'],[2.52,'守住旗！让百姓先过！','盖伦'],[5.22,'听风。它在你右侧。','李青'],[7.68,'我的剑断了。照样能守住这里。','锐雯'],[10.22,'水里有东西。','凯特琳']]],
 ['龙影 · 首领','乐芙兰','race',3,[[.16,'你们看见的，究竟是哪一条？'],[2.68,'锁链只能困住一个倒影。'],[5.98,'那就让我把海举起来！','娜美'],[9.29,'钟舌断了。得找个东西撞它。','凯特琳']]],
 ['第十二响','凯特琳','race',4,[[.11,'金克丝，手里那枚钱！'],[2.29,'你瞄准，我加点火力。','金克丝'],[4.2,'抬高三寸。'],[6.57,'开火！'],[8.48,'听。'],[10.17,'第十二响。','金克丝']]],
 ['北街的清晨','金克丝','end',0,[[.17,'北街回来了。'],[2.59,'所以，那声巨响是你干的？','蔚'],[5.4,'姐，这回我可有证人。'],[7.46,'准确地说，我们各负一半责任。','凯特琳'],[10,'那你付一半早饭钱！']]]
];

const CH=12;
const M=window.Motion93,R=window.Reel93;
let extended=false,buffering=false,epoch=0,loaded=-1;
const duration=()=>extended?M.total/60:CH*scenes.length;
const currentFrame=()=>clamp(Math.floor(t*60+.0001),0,Math.round(duration()*60)-1);
const chapterAt=()=>extended?Math.floor(M.indexAt(currentFrame())/100):Math.floor(currentFrame()/(60*CH));
function chip(x,y,z,q){
 c.save();style(x,y);c.scale(.12+.88*Math.abs(Math.cos(q*9)),1);c.fillStyle='#feae3d';c.beginPath();c.arc(0,0,z,0,TAU);c.fill();ring(0,0,z,'#ffeda0',3);ring(0,0,z*.79,'#9c481b');shine(0,0,z*.7,'#ffefbe');c.restore()
}
function flare(x,y,z,a){
 c.save();c.globalCompositeOperation='lighter';let g=c.createRadialGradient(x,y,0,x,y,z);g.addColorStop(0,'#fff6c9');g.addColorStop(.26,'#ffb34e91');g.addColorStop(1,'#ea242000');c.globalAlpha=clamp(a);c.fillStyle=g;c.fillRect(x-z,y-z,z*2,z*2);c.restore()
}
function crane(x,y,z,phase){
 c.save();style(x,y);c.rotate(.23*Math.cos(phase*2));const wing=Math.sin(phase*6);
 for(const [pts,col] of [[[0,0,.85,-.66,.55,.1],'#ffdd80'],[[0,0,-1,-.23,-.28,.32],'#ff9931'],[[0,0,.34,.28,-.68,-.86*wing],'#fff1bc'],[[0,0,.34,.28,.78,-.69],'#ffc647'],[[.78,-.69,.75,-.44,1,-.53],'#fff1ce']]){
  c.beginPath();for(let i=0;i<pts.length;i+=2)c.lineTo(pts[i]*z,pts[i+1]*z);c.closePath();c.fillStyle=col;c.fill();c.strokeStyle='#fff7cf';c.lineWidth=u;c.stroke()
 }
 flare(0,0,z*1.45,.55);c.restore()
}
function streak(x,y,r,a,col,thick=1){
 c.save();style(x,y);c.rotate(a);c.fillStyle=col;c.beginPath();c.moveTo(0,0);c.lineTo(-r,-thick*u);c.lineTo(-r*.32,2*thick*u);c.fill();c.restore()
}
// 剧情版由连续片段组成。章节仍按 12 秒定位，片内换章不重建解码器。
const chapters=[[0,7,'lantern'],[7,9,'chase'],[9,10,'arches'],[10,18,'flood'],[18,19,'sisters'],[19,24,'return']]
 .map(([first,end,key])=>({first,end,start:first*CH,stop:end*CH,src:key+'90.mp4'}));
const chapterFiles=scenes.map((_,i)=>chapters.find(a=>i>=a.first&&i<a.end));
let sequence=null,standby=null;
function freeFilm(m){
 if(!m)return;
 m.cancelLoad?.();m.onerror=m.onloadeddata=m.onseeked=null;
 m.pause();m.removeAttribute('src');m.load()
}
function unmountSequence(next){
 const m=sequence;sequence=null;freeFilm(m);
 if(standby&&standby.reel!==next){freeFilm(standby);standby=null}
}
function newFilm(reel){
 const m=document.createElement('video');
 m.reel=reel;m.muted=m.defaultMuted=m.playsInline=true;
 m.preload='auto';m.setAttribute('webkit-playsinline','');m.disablePictureInPicture=true;
 m.src=reel.src;return m
}
function resumeSequence(){
 const m=sequence;
 if(!m||pause||document.hidden||buffering)return;
 m.dataset.progress=String(performance.now());
 m.play().catch(err=>{if(sequence===m&&err.name!=='AbortError')fallbackSequence(m)})
}
function fallbackSequence(m){
 if(sequence!==m||kind!=='film'||!el.open)return;
 const ch=chapterAt();
 unmountSequence();seek(t,ch)
}
function prepareSequence(reel){
 return new Promise((resolve,reject)=>{
  const m=sequence=standby?.reel===reel&&!standby.error?standby:newFilm(reel);
  if(m!==standby)freeFilm(standby);standby=null;
  let ready=false;
  const deadline=setTimeout(()=>{if(!ready)reject()},9600);
  m.cancelLoad=()=>{clearTimeout(deadline);resolve()};
  m.onerror=()=>{clearTimeout(deadline);if(!ready)reject();else fallbackSequence(m)};
  m.onloadeddata=()=>{
   clearTimeout(deadline);
   if(ready||m!==sequence)return resolve();
   ready=true;
   m.onseeked=()=>{if(m===sequence&&pause)film()};
   if(t-reel.start>.0001)m.currentTime=clamp(t-reel.start,0,reel.stop-reel.start-1/60);
   resolve()
  };
  if(m.readyState>=2)m.onloadeddata()
 })
}
const ambient=document.createElement('canvas');ambient.width=8;ambient.height=4;
const ambientContext=ambient.getContext('2d',{alpha:false});
let litAt=-1;
function playSequence(){
 const m=sequence;
 if(!m?.videoWidth||m.readyState<2)return;
 const scale=Math.min(w/m.videoWidth,h/m.videoHeight);
 const vw=m.videoWidth*scale,vh=m.videoHeight*scale;
 if(w<h&&ambientContext&&!window.__WSS_PERF_ECO){
  if(Math.abs(t-litAt)>.15){ambientContext.drawImage(m,0,0,8,4);litAt=t}
  c.save();c.globalAlpha=.36;c.drawImage(ambient,-w*.125,0,w*1.25,h);c.restore()
 }
 c.drawImage(m,(w-vw)/2,(h-vh)/2,vw,vh);
 if(t<3.4||t>duration()-2){
  const start=t<3.4;
  c.save();c.globalAlpha=start?clamp(Math.sin(t/3.4*Math.PI)*1.5):ease(t-duration()+2);
  box(0,0,w,h,'#09102546');c.shadowColor='#060821';c.shadowBlur=18*u;
  text(start?'第十二响':'万史杀 · 千将纪',w*.5,h*.44,Math.min(w*.125,h*.14));
  c.restore()
 }
}
function theatre(idx,type,k,p){
 if(sequence)return playSequence();
 R.short(c,w,h,idx,p*CH,{crane,flare,chip,card:deal,shot:streak,title(ch,s){
  c.save();c.globalAlpha=ch===0?clamp(Math.sin(s/3.4*Math.PI)*1.7):ease(s-10);
  box(0,0,w,h,'#09102568');c.shadowColor='#060821';c.shadowBlur=18*u;
  text(ch?'万史杀 · 千将纪':'第十二响',w*.5,h*.46,Math.min(w*.138,h*.17));
  if(!ch)text('万 史 杀   ·   千 将 纪',w*.5,h*.62,Math.min(w*.047,h*.048));
  c.restore()
 }})
}
function deal(label,x,y,size,rot=0,red=false){
 c.save();style(x,y);c.rotate(rot);box(-size/2,-size*.69,size,size*1.38,'#fff1c8',size*.09,'#a26232');box(-size*.43,-size*.61,size*.86,size*1.22,'#fffaeb',size*.05,'#cdae6c');c.fillStyle=red?'#b12137':'#09244d';c.font='bold '+size*.49+'px Chiling,serif';c.textBaseline='middle';c.textAlign='center';c.fillText(label,0,0,size*.92);c.restore()
}
function film(){
 if(buffering||!el.open||kind!=="film")return;
 const outer=h; c.save();
 if(h>w*1.22){
  box(0,0,w,h,'#060d19');mist(t);
  h=w*1.18;c.translate(0,(outer-h)*.47);c.beginPath();c.rect(0,0,w,h);c.clip()
 }
 if(extended){R.extended(c,w,h,currentFrame());c.restore();h=outer;return}
 c.save();frames89();c.restore();
 const hh=Math.max(0,Math.min(h*.068,(h-w/2.05)*.5));
 if(w>h){box(0,0,w,hh,'#03040a');box(0,h-hh,w,hh,'#03040a')}
 const glow=c.createLinearGradient(0,h*.73,0,h);glow.addColorStop(0,'#03071100');glow.addColorStop(1,'#030711cc');c.fillStyle=glow;c.fillRect(0,h*.73,w,h*.27);
 const line=$('dialogue89').textContent;
 const fs=Math.min(44,Math.max(16,h*.046)),m=Math.max(12,Math.floor(w*.92/fs));
 const rows=Math.max(1,Math.ceil(line.length/m)),n=Math.ceil(line.length/rows);
 for(let i=0;i<rows;i++)text(line.slice(i*n,(i+1)*n),w*.5,h*.905-(rows-1-i)*fs*1.31,fs,'#fff8e5',w*.92,true)
 h=outer;c.restore()
}
function currentLine(idx,sec){
 const list=scenes[idx][4];let i=list.length-1;while(i>0&&list[i][0]>sec)i--;
 const [start,words,role]=list[i],until=list[i+1]?.[0]||CH;
 return [role||scenes[idx][1],sec<start||sec>until-.12?'':words,i]
}
function frames89(){
 const idx=chapterAt(),[name,who,type,k]=scenes[idx],p=(t-idx*CH)/CH;
 const [speaker,words]=currentLine(idx,p*CH);
 if(prev!==idx){prev=idx;$('filmPick89').value=idx}
 const sub=$('dialogue89');
 if(sub.textContent!==words){sub.textContent=words;$('speaker89').textContent=speaker}
 box(0,0,w,h,'#051427');
 theatre(idx,type,k,p);
}
const record=()=>[track,hero,heat,goal].join('-');
function pick(labels,id,n){return '<select aria-label="'+id+'" data-pick="'+id+'">'+labels.map((s,i)=>'<option value="'+i+'" '+(i===n?'selected':'')+'>'+s+'</option>').join('')+'</select>'}
function panel(){
 epoch++;buffering=false;loaded=-1;ensure();
 clearTimeout(hideControls);el.classList.remove('cinema89','chrome89','stopped89');kind='select';resize();pause=false;t=0;last=0;
 const best=save[record()]||{};
 ui.innerHTML='<div class="story89">'+btn('leave','返回封面')+btn('film','绘卷长篇')+'</div><div class="routes89"><h2>双城追逐</h2><div>飞越木栅，滑过光锁，完美闪避为合击蓄力。</div><div class="paths89">'+tracks.map((s,i)=>btn('path'+i,s,track===i?'sel89':'')).join('')+'</div><div class="paths89">'+pick(['金克丝','凯特琳'],'领跑',hero)+pick(['漫游','疾风','绝影'],'速度',heat)+pick(feats,'目标',goal)+'</div><div id="best89">'+(best.won?'✦ 已达成 · ':'')+'最高 '+(best.score||0)+' 分　藏印 '+Object.values(save).filter(s=>s.won).length+' / 144</div>'+btn('go',goal===5?'无尽出发':'出发 · 60 秒','sel89')+'</div>'
}
const bar=()=>'<div class="story89">'+btn('leave','返回封面')+(kind==='film'?btn('edition',extended?'剧情版':'百式长篇')+btn('art','原画'):btn('menu','选关'))+btn('pause','暂停')+'</div>';
let hideControls;
function reveal(on=true){
 clearTimeout(hideControls);el.classList.toggle('chrome89',on);
 if(on&&!pause)hideControls=setTimeout(()=>{if(!pause)el.classList.remove('chrome89')},3400)
}
function showFilm(index=0,long=false){
 unmountSequence();kind='film';extended=long;loaded=-1;resize();el.classList.remove('stopped89');el.classList.add('cinema89');prev=-1;pause=false;
 const titles=extended?M.names:scenes.map(row=>row[0]);
 ui.innerHTML=bar()+'<div class="seats89"><select aria-label="绘卷选章" id="filmPick89">'+titles.map((s,i)=>'<option value="'+i+'">'+(i+1)+'　'+s+'</option>').join('')+'</select></div><div class="storyline89"><b id="speaker89"></b><p id="dialogue89"></p><div>'+btn('back','↶ 5 秒')+btn('prevFrame','上一格','frame93')+btn('nextFrame','下一格','frame93')+btn('next','5 秒 ↷')+'</div></div><div class="buffer93" role="status"></div>';
 PvGifts90.begin('epic',extended?'long':'story',duration(),seek);
 reveal();seek(extended?M.chapter(index)/60:index*CH)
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
  if(!standby&&t>stop-4&&chapterFiles[end])standby=newFilm(chapterFiles[end]);
  if(!sequence.seeking){
   t=sequence.ended?stop:Math.max(t,Math.min(stop,start+sequence.currentTime));
   if(t<stop&&chapterFiles[chapterAt()]===sequence.reel)loaded=chapterAt();
   if(t>before)sequence.dataset.progress=String(now);
  }
  if(now-Number(sequence.dataset.progress)>7000)return fallbackSequence(sequence)
 }else t+=last?Math.min(kind==='film'?.35:.09,(now-last)/1000):0;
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
 if(kind==='film'){if(t>=duration())el.close();else if(chapterAt()!==loaded)seek(t);else film()}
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
el.onclose=()=>{unmountSequence();if(kind==='film')PvGifts90.finish();epoch++;buffering=false;loaded=-1;R.clear();clearTimeout(hideControls);el.classList.remove('chrome89','cinema89','stopped89');cancelAnimationFrame(frame);press=null;kind='';window.syncChase89?.()};
function jump(step){reveal();if(t+step>=duration()&&!pause)toggle();seek(t+step)}
function stepFrame(n){if(!pause)toggle();reveal();seek((currentFrame()+n)/60)}
function seek(n,skipMovie=-1){
 if(kind!=='film')return;
 last=0;t=clamp(n,0,duration()-1/60);
 const ch=chapterAt();$('filmPick89').value=ch;
 const reel=!extended&&skipMovie!==ch&&chapterFiles[ch];
 if(!buffering&&skipMovie!==ch&&(loaded===ch||sequence&&sequence.reel===reel)){
  if(sequence){loaded=ch;sequence.currentTime=t-reel.start;sequence.dataset.progress=String(performance.now())}
  film();return
 }
 unmountSequence(reel);
 const token=++epoch,status=ui.querySelector('.buffer93');
 loaded=-1;buffering=true;status.textContent=standby?.readyState>=2?'':'绘卷载入中…';
 const task=reel?prepareSequence(reel).catch(()=>{
  if(token!==epoch||!el.open)return;
  unmountSequence();return R.preload(ch,extended)
 }):R.preload(ch,extended);
 task.then(()=>{
  if(token!==epoch||!el.open)return;
  loaded=ch;last=0;buffering=false;status.textContent='';if(sequence){sequence.dataset.progress=String(performance.now());resumeSequence()}film();if(el.classList.contains('chrome89'))reveal()
 },()=>{
  if(token!==epoch||!el.open)return;
  status.innerHTML='画面加载失败　'+btn('retry','重试');if(!pause)toggle();reveal()
 })
}
ui.onclick=e=>{
 if(kind==='film')reveal();const cmd=e.target.closest('[data-scene]')?.dataset.scene;if(!cmd)return;
 if(kind==='film'){
  if(cmd==='art'){
   const resume=!pause;if(resume)toggle();
   R.gallery(extended?chapterAt():R.shotCast[chapterAt()][0],()=>{
    if(!el.open||kind!=='film')return;
    if(resume&&pause&&!document.hidden)toggle();
    reveal()
   });return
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
  reveal();a.blur();return seek(extended?M.chapter(+a.value)/60:+a.value*CH)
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
