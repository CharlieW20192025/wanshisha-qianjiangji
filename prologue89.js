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
const sets=[0,1,3,4,4,4,4,6,8,9,6,9,7,7,7,8,8,9,2,9,9,10,10,11];
function plate(n,q,zoom=1,focus=.5){
 const im=art('act'+(1+Math.floor(n/6))+'89');if(!im.naturalWidth)return;
 const a=im.naturalWidth/2,b=im.naturalHeight/3;
 c.save();c.translate(.5*w,.5*h);c.scale(zoom,zoom);
 imageRect(im,-w/2,-h/2,w,h,clamp(focus+.18*Math.sin(q)),.45,[n%2*a+4,Math.floor(n%6/2)*b+4,a-8,b-8]);c.restore()
}
function burst(x,y,amount,ink='#fff8c8'){
 if(amount<=0)return;c.save();style(x,y);c.globalAlpha=clamp(amount);
 const rad=Math.hypot(w,h);
 for(let i=0;i<49;i++){
  c.rotate(2.39996);const start=(.09+(i*37%31)*.006)*rad;
  c.fillStyle=i%4?ink:'#090d2b';c.beginPath();c.moveTo(start,0);c.lineTo(rad*.83,(-6-i%8)*u);c.lineTo(rad*.9,10*u);c.fill()
 }
 c.restore()
}
function sprite(name,row,col,x,foot,size){
 const im=art(name);if(!im.naturalWidth)return;
 const xx=[0,315,627,941,1254],yy=[0,312,626,938,1254];
 const a=xx[col]+3,b=yy[row]+3,sw=xx[col+1]-a-4,sh=yy[row+1]-b-4;
 c.drawImage(im,a,b,sw,sh,x-size*.5,foot-size,size,size)
}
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
// Shots use a separate timebase from gameplay. Focus points are in the original frame.
function lens(n,v,x0,y0,x1,y1,z0,z1,roll=0){
 const im=art('act'+(1+Math.floor(n/6))+'89');if(!im.naturalWidth)return;
 const a=im.naturalWidth/2,b=im.naturalHeight/3,f=v*v*(3-2*v);
 const x=x0+(x1-x0)*f,y=y0+(y1-y0)*f,z=z0+(z1-z0)*f,rot=roll*(1-2*f);
 const sw=a-10,sh=b-10,scale=Math.max((w+h*Math.abs(rot))/sw,(h+w*Math.abs(rot))/sh)*z;
 const pw=sw*scale,ph=sh*scale,cx=clamp(x*pw,(w+h*Math.abs(rot))/2,pw-(w+h*Math.abs(rot))/2),cy=clamp(y*ph,(h+w*Math.abs(rot))/2,ph-(h+w*Math.abs(rot))/2);
 c.save();style(w*.5,h*.5);c.rotate(rot);c.drawImage(im,n%2*a+5,Math.floor(n%6/2)*b+5,sw,sh,-cx,-cy,pw,ph);c.restore()
}
const reel={
 0:[[0,0,.18,.65,.65,.32,1.06,1.38],[3.4,12,.77,.4,.39,.45,1.39,1.01,.028],[7.26,1,.36,.47,.84,.32,1.13,1.47],[9.38,13,.62,.4,.59,.45,1,1.62,-.04]],
 1:[[0,1,.3,.43,.78,.43,1.55,1.04],[2.78,14,.41,.4,.62,.53,1.04,1.32,.094],[5.16,15,.9,.21,.49,.33,1.5,1.01,-.078],[8.48,2,.32,.43,.58,.56,1,1.42],[10.2,16,.72,.34,.4,.38,1.26,1.11,.036]],
 2:[[0,16,.26,.33,.76,.45,1.38,1.08,.02],[2.63,3,.82,.5,.49,.55,1.3,1.02],[5.42,17,.61,.35,.81,.71,1.13,1.6,-.035],[8.58,3,.52,.6,.52,.38,1.05,1.72],[10.13,4,.51,.07,.5,.79,1.36,1.02]],
 21:[[0,24,.89,.22,.38,.62,1.35,1.01,.021],[4.23,25,.87,.46,.45,.34,1.45,1,-.055],[7.3,26,.62,.27,.47,.49,1.16,1.65],[10.6,27,.27,.43,.57,.39,1.41,1.01]],
 22:[[0,26,.37,.51,.63,.32,1.31,1.13],[2.9,27,.28,.36,.66,.4,1.06,1.51],[5.23,26,.39,.52,.39,.52,1.38,1.87],[6.52,27,.41,.35,.83,.23,1,1.29,.029],[7.9,28,.36,.44,.4,.55,1.69,1,-.062],[10.1,11,.45,.52,.66,.37,1.3,1.03]],
 23:[[0,11,.2,.45,.61,.52,1.28,1.01],[2.51,65,.29,.36,.69,.34,1.23,1.08],[7.38,29,.67,.36,.43,.51,1.22,1.03],[10,11,.35,.53,.55,.44,1.12,1]]
};
// 24 sequences, coordinates are normalized to each camera's source matte.
Object.assign(reel,{
 7:[[0,6,.72,.31,.22,.7,1.48,1.06],[2.8,30,.78,.4,.28,.35,1.41,1.11,-.02],[6.17,31,.24,.4,.45,.72,1.09,1.56],[8.75,30,.22,.41,.55,.34,1.67,1.05]],
 8:[[0,9,.8,.56,.18,.34,1.03,1.36],[2.71,32,.78,.5,.38,.72,1.02,1.51],[6.06,33,.82,.52,.52,.52,1.44,1.03],[9.8,33,.62,.58,.42,.27,1.72,1.43]],
 9:[[0,33,.88,.42,.72,.48,1.72,1.31],[3.7,34,.15,.62,.81,.21,1.23,1,-.043],[7.93,0,.48,.47,.75,.24,1.04,1.7],[10.41,35,.68,.54,.42,.65,1,1.36]],
 10:[[0,38,.68,.74,.49,.41,1.16,1.39,.065],[2.81,36,.46,.48,.52,.3,1.03,1.46],[4.56,37,.56,.37,.38,.67,1.17,1.37,.048],[5.92,35,.31,.34,.39,.63,1.21,1.57],[8.84,39,.14,.38,.77,.32,1.38,1.01,-.048]],
 11:[[0,34,.73,.18,.43,.72,1.14,1.38],[2.12,40,.58,.41,.79,.59,1.37,1.07,.047],[4.73,39,.7,.4,.91,.48,1.13,1.71],[6.48,41,.3,.25,.58,.73,1.36,1.02],[9.16,41,.56,.57,.72,.73,1.42,1.74]],
 12:[[0,42,.11,.44,.67,.39,1.17,1.32],[4.03,6,.3,.71,.69,.26,1.02,1.41],[6.72,42,.76,.47,.61,.36,1.7,1.4],[9,7,.23,.59,.5,.51,1,1.56]],
 13:[[0,43,.33,.27,.78,.47,1.27,1.48],[3.7,7,.22,.51,.62,.5,1.22,1.49,.026],[6.25,44,.54,.73,.49,.35,1.31,1,-.058],[8.62,23,.31,.38,.66,.26,1.12,1.53]],
 14:[[0,44,.24,.64,.65,.31,1.44,1],[2.28,7,.5,.5,.48,.56,1.38,1.02,.08],[7.63,43,.8,.5,.35,.25,1.32,1.09],[9.2,44,.52,.47,.42,.51,1.01,1.67,-.06]],
 15:[[0,45,.57,.39,.42,.58,1.4,1.02,-.054],[3.43,8,.33,.7,.62,.35,1.19,1.03],[6.51,41,.64,.68,.53,.5,1.73,1.04],[9.61,45,.59,.57,.47,.29,1.07,1.34]],
 16:[[0,46,.72,.73,.49,.41,1.33,1.06],[3.04,8,.83,.46,.39,.46,1.34,1.11],[5.23,46,.46,.42,.69,.54,1.41,1.72],[7.67,47,.82,.42,.45,.47,1.56,1.03,.034],[10.31,9,.71,.67,.45,.46,1.48,1.11]],
 17:[[0,48,.66,.38,.36,.53,1.36,1.09],[3.64,49,.42,.33,.69,.6,1.51,1.02,-.072],[5.65,50,.69,.45,.45,.6,1.12,1.44,.065],[7.8,48,.56,.37,.83,.37,1.2,1.51],[10.33,9,.33,.5,.72,.67,1.01,1.56]],
 18:[[0,60,.21,.36,.74,.49,1.11,1.32],[1.79,61,.39,.36,.59,.29,1.33,1.03],[4.23,62,.68,.48,.38,.33,1.07,1.25],[6.78,63,.82,.3,.49,.43,1.41,1.04],[9.22,64,.35,.67,.56,.28,1.23,1.04,-.025]],
 19:[[0,51,.48,.22,.21,.58,1.53,1.04,.049],[2.58,52,.8,.42,.43,.39,1.22,1.33,-.082],[5,51,.81,.68,.52,.31,1.43,1.31],[6.3,52,.5,.47,.21,.72,1.41,1.02],[8.44,53,.69,.66,.23,.38,1.11,1.77,-.085],[9.75,53,.28,.38,.55,.54,1.65,1,.054]],
 20:[[0,54,.37,.31,.83,.24,1.49,1.09],[2.42,55,.83,.4,.42,.62,1.44,1.08],[5.13,56,.26,.27,.71,.37,1.04,1.41,-.074],[7.61,57,.48,.32,.34,.69,1.21,1.45],[10.21,35,.49,.62,.78,.46,1.38,1.02]],
 21:[[0,10,.57,.4,.79,.54,1.6,1.01],[2.61,58,.27,.33,.8,.42,1.36,1.08,.042],[5.91,59,.54,.37,.74,.62,1.34,1.02,-.04],[8.48,24,.12,.46,.59,.23,1.48,1.06],[10.18,25,.43,.3,.86,.58,1.02,1.34]]
});
function streak(x,y,r,a,col,thick=1){
 c.save();style(x,y);c.rotate(a);c.fillStyle=col;c.beginPath();c.moveTo(0,0);c.lineTo(-r,-thick*u);c.lineTo(-r*.32,2*thick*u);c.fill();c.restore()
}
function blade(x,y,a,s,col){
 c.save();style(x,y);c.rotate(a);c.scale(s,s);c.fillStyle=col;c.beginPath();c.moveTo(57,0);c.lineTo(-17,-8);c.lineTo(-33,0);c.lineTo(-18,7);c.closePath();c.fill();c.fillStyle='white';c.beginPath();c.moveTo(57,0);c.lineTo(-21,0);c.lineTo(-17,-8);c.fill();box(-34,-3,22,6,'#efbf66');c.restore()
}
function motion(n,v,idx,s){
 const len=Math.min(h,w),angle=v*TAU;
 const wave=(n===34||n===38||n===40||n===59||n===55);
 if([32,33,34,35,38,39,40,48,50,51,54,55,56,57,58,59].includes(n)){
  for(let i=0;i<93;i++){
   const y=(t*(340+i*2)+i*239)%(h+60)-30,x=(w+((i*157)%w)-y*.29)%w;
   streak(x,y,len*(i%5? .02:.076),1.85,'#cceaff66',.47)
  }
 }
 if(wave){
  for(let i=0;i<39;i++){
   const f=(t*.96+i*.173)%1,vy=4*f*(1-f),k=i%2?-1:1;
   const x=w*(.5+k*((i*71%21)*.021+.18*f)),y=h*(.91-.38*vy*(.2+.8*(i%9)/9));
   streak(x,y,(3+i%9)*u,Math.atan2(2*f-1,k*.19),'#e7ffffb0',1.44)
  }
 }
 if(n===31||n===44||n===7||n===28){
  const count=n===31?12:54;for(let i=0;i<count;i++){
   const f=(t*(.53+i%3*.19)+i*.71)%1,x=w*(.5+.6*f*Math.cos(i*3.8)),y=h*(.6+.55*f*Math.sin(i*3.8)+f*f*.26);
   streak(x,y,u*(8+f*32),i*3.8,'#ffce698a',1.18)
  }
 }
 if(n===35||n===39){
  const q=n===39?ease(v):v,x=w*(.17+q*.86),y=h*(.43-.12*Math.sin(Math.PI*q));c.beginPath();c.moveTo(-10,h*.68);
  c.bezierCurveTo(w*.45,h*(.35+.43*Math.sin(t*3)),w*.36,h*(.47+.29*Math.cos(t*2)),x,y);
  c.strokeStyle='#ce2b32';c.lineWidth=2.35*u;c.stroke();
  if(n===39){streak(x,y,len*.32,-.13,'#e3ffff',2);blade(x,y,-.13,u*.55,'#61cffa');flare(x,y,len*.089,.62)}
 }
 if(n===36||n===37||n===49||n===50){
  for(let i=0;i<(n===49?3:6);i++){
   const a=i*TAU/6+t*2.9,r=n===36?.37:.49;
   const x=n===36?w*(.5+r*Math.cos(a)):w*((v*1.88+i*.11)%1.56-.3),y=h*(.48+.31*Math.sin(a));
   if(n!==36&&Math.abs(x/w-.5)<.23&&Math.abs(y/h-.4)<.17)continue;
   if(n===49){for(let j=0;j<3;j++)blade(x,y,t*17+j*TAU/3,u*.64,'#7289a4')}
   else{const tilt=n===36?a+1.45:-.21;streak(x,y,h*.24,tilt,'#a1ffff8b',2);blade(x,y,tilt,u*(.68+.31*Math.sin(a)),'#65d2fc')}
  }
 }
 if(n===40||n===47||n===56){
  const q=clamp((v-.26)*2.2),a=-2.9+q*4.25;
  c.save();style(w*.5,h*.57);c.scale(1,.56);c.rotate(-.29);
  for(let i=0;i<8;i++){c.globalAlpha=Math.sin(q*Math.PI)*(.8-i*.086);c.beginPath();c.arc(0,0,w*.32+4*i*u,a-q*2.9,a);c.strokeStyle=i?(n===47?'#ff4635':'#78eaff'):'#ffffff';c.lineWidth=(6-i*.5)*u;c.stroke()}
  c.restore()
 }
 if(n===45||n===8||n===48){
  for(let i=0;i<21;i++){
   const f=(t*.23+i*.109)%1,a=i*2.4+t*1.5,x=w*(.5+.49*Math.sin(a)),y=h*(1.12-f*1.26),r=u*(7+13*f);
   c.save();style(x,y);c.rotate(Math.cos(a)*.91);
   if(n===48){const wing=Math.cos(i+t*12);c.fillStyle='#0d1321';c.beginPath();c.moveTo(-r,r*wing);c.lineTo(0,0);c.lineTo(r,r*wing);c.lineTo(0,r*.39);c.fill()}
   else{c.scale(1,.2+.8*Math.abs(Math.sin(a)));box(-r,-r*.6,2*r,1.2*r,'#fff1c9cf');box(-r,0,r*1.4,1,'#7b5133')}
   c.restore()
  }
 }
 if(n===46||n===52){
  const x=w*(n===46?.69:.49),y=h*.55;
  c.save();style(x,y);c.rotate(t*-1.7);c.scale(1,.85);
  const r=len*(n===46?.145:.43)*(.82+.2*Math.sin(t*6));
  for(let i=0;i<3;i++)ring(0,0,r-i*3*u,'#75ffff6b');
  for(let i=0;i<32;i++){c.rotate(TAU/32);box(-1,r-6*u,u,16*u,i%4?'#8cffffa9':'white')}
  c.restore();flare(x,y,r,.24+.15*Math.cos(v*TAU))
 }
 if(n===52||n===53||n===51){
  const q=n===52?1-v:n===53?clamp((s-9.56)*.83):ease(v)*.48;
  for(let j=0;j<48;j++){
   const a=j*2.4,x=w*(.29+q*(.37+j%7*.058)*Math.cos(a)),y=h*(.38+q*.55*Math.sin(a)+q*q*.44);
   c.save();style(x,y);c.rotate(q*13+j);c.fillStyle=j%3?'#442339cc':'#ffb756ca';c.beginPath();c.moveTo(0,0);c.lineTo(u*(7+j%14),-u*5);c.lineTo(-u*j%8,4*u);c.fill();c.restore()
  }
  if(n===53)flare(w*.31,h*.41,w*.48,1-clamp(Math.abs(s-9.76)*4))
 }
 if(n===54){const f=clamp((v-.39)*4);flare(w*.89,h*.27,len*.36,Math.sin(f*Math.PI));for(let j=0;j<22;j++){c.save();style(w*((v+j*.171)%1),h*(.38+.33*Math.sin(j+angle)));c.rotate(t*4+j);c.fillStyle='#b62642';c.beginPath();c.ellipse(0,0,8*u,3*u,0,0,TAU);c.fill();c.restore()}}
 if(n===58){for(let i=0;i<44;i++){const q=i/44,a=q*TAU+t*2;c.save();style(w*(.14+.78*q),h*(.54+.18*Math.sin(a)));c.rotate(Math.cos(a)*.92);c.beginPath();c.ellipse(0,0,w*.017,3*u,0,0,TAU);c.strokeStyle='#ffdd84';c.lineWidth=2*u;c.stroke();c.restore()}}
 if(idx===14&&s>=2.3&&s<7.63){
  const im=art('gpu89'),q=(s-2.3)/1.333,j=Math.min(3,Math.floor(q)),v=q-j,z=Math.min(w*.63,h*.88),x=w*.5,y=h*.48;
  c.save();style(x,y);c.rotate(.05*Math.sin(v*TAU));c.scale(Math.max(.01,Math.sin(Math.PI*clamp(v)*.99)**.33),1);imageRect(im,-z*.5,-z*.25,z,z*.5,.5,.5,[j%2*im.naturalWidth*.5,Math.floor(j/2)*im.naturalHeight*.5,im.naturalWidth*.5,im.naturalHeight*.5]);c.restore();flare(x-z*.45+z*v,y,z*.24,.4)
 }
}


function travelling(idx,s){
 const list=reel[idx];let j=0;while(j+1<list.length&&s>=list[j+1][0])j++;
 const [start,n,...keys]=list[j],v=(s-start)/((list[j+1]?.[0]||12)-start);
 lens(n,v,...keys);motion(n,v,idx,s);
 if(n===0&&idx===0){c.save();c.globalAlpha=clamp(Math.sin(v*Math.PI)*1.5);text('第十二响',w*.5,h*.47,Math.min(w*.146,h*.17));text('万 史 杀   ·   千 将 纪',w*.5,h*.62,Math.min(w*.047,h*.048));c.restore()}
 if(n===12||n===2||n===4)crane(w*(.14+.78*v),h*(.44+.125*Math.sin(t*2)),Math.min(w,h)*(.08+.03*Math.sin(v*Math.PI)),t);
 if(n===14||n===15||n===16){
  const dist=Math.max(w,h);
  for(let i=0;i<24;i++){c.save();style(w*1.2-((v*dist*1.89*(1+i%3)+i*987)%(w*1.48)),h*(.12+(i*19%38)/50)+h*.04*Math.sin(i+v*9));
   c.rotate(i+v*7);c.fillStyle=i%3?'#ff9d9bdf':'#7c2532cc';c.beginPath();c.ellipse(0,0,u*(5+i%7),u*3,0,0,TAU);c.fill();c.restore()}
 }
 if(n===3&&idx===2&&s>9)flare(w*.5,h*.45,w,clamp(1-Math.abs(10.1-s)*2));
 if(n===26){const a=Math.min(w,h)*(.39-v*.17);ring(w*.5,h*.47,a,'#a8f9ff66');for(let j=0;j<4;j++){c.save();style(w*.5,h*.47);c.rotate(j*TAU/4);box(-1,a*.28,2,a,'#92f8ff90');c.restore()}}
 if(n===27&&s>7&&idx===22){
  const f=(s-7)/.9;
  box(w*(.56+.45*f),h*(.36-.15*f),w*.164,u*4,'#fffcd3');flare(w*.71,h*.33,w*.68,Math.sin(f*Math.PI))
 }
 if(n===28){
  const f=ease(v*.82),x=w*.39,y=h*.48;flare(x,y,w,1-v);
  for(let k=0;k<64;k++){const a=k*2.4,d=f*w*(.09+(k%17)*.045);shine(x+Math.sin(a)*d,y+Math.cos(a)*d,u*(3+k%9)*(1-v),'#ffe380')}
  ring(x,y,f*w*.6,'#fff6c4aa',4)
 }
 if(n===11){for(let i=0;i<6;i++)crane(w*((t*.097+i*.22)%1.4-.16),h*(.34+.2*Math.sin(i+t)),h*(.034+i*.007),t+i)}
 if(idx===23&&s>=10)text('万史杀 · 千将纪',w*.5,h*.48,Math.min(w*.103,h*.135));
 if(idx===21||idx===22&&s<7.9){
  for(let i=0;i<97;i++){const a=(i*53+t*492)%(h+60)-30,b=(w*5+i*239-a*.35)%w;c.strokeStyle='#bbf6ff7a';c.beginPath();c.moveTo(b,a);c.lineTo(b-6*u,a+16*u);c.stroke()}
 }
}
function poker(k,p){
 const s=p*12,size=Math.min(h*.85,w*.88),floor=h*.855;
 const pose=(i,n,x,z=1,tip=0)=>{
  c.save();style(x*w,floor);c.rotate(tip);
  sprite(n<4?'players89':'chip89',i,n%4,0,Math.sin(3*t+i)*size*.009,size*z);c.restore()
 };
 const pitch=(x,y,v,a)=>{if(v>=0&&v<=1)chip(x*w,y*h,size*a*(1+.37*Math.sin(v*Math.PI)),v*2.6)};
 const draw=(n,v,x,z=1.26)=>lens(n,v,.5,.48,x,.43,1.02,z,.017);
 const room=(a,b)=>lens(4,p,a,.42,b,.63,1.35,1.08);
 if(k===0){
  if(s<2.6){lens(18,s/2.6,.15,.53,.69,.43,1.08,1.4);return}
  if(s<4.58){draw(20,(s-2.6)/1.98,.68,1.42);return}
  if(s<8.12){room(.22,.73);const q=(s-4.58)/3.54;
   pose(1,0,.87,.63);pose(0,q<.21?0:q<.47?1:q<.65?6:5,.34+q*.07,.88+.16*q,-q*.05);
   if(q>.66)shine(w*.32,h*.35,Math.sin(q*32)*4*u+14*u,'white')
  }else if(s<10.4){draw(19,(s-8.12)/2.28,.25,1.68);flare(w*.35,h*.54,h*.42,Math.sin((s-8.12)*1.44))}
  else{const v=(s-10.4)/1.6;room(.7,.31);pose(0,7,.34,.93);pitch(.57+.54*v,.27-.19*Math.sin(v*Math.PI),v,.065)}
 }else if(k===1){
  if(s<4.52){
   const v=clamp(s/1.16);room(.68,.24);
   pose(1,s<.94?0:s<1.89?4:5,.62-.17*p,.78+.34*ease(s/4.52),.047*Math.cos(s));
   if(s<.94)pitch(.39*v,.28-.21*Math.sin(v*Math.PI)+.23*v,v,.066)
  }else if(s<7.3){
   const f=(s-4.52)/2.78;draw(6,f,.84,1.59);chip(w*(.23+.46*f),h*(.69-.36*f),size*.095,.75*f);flare(.72*w,.34*h,h*.38,f)
  }else if(s<10.15){
   const f=(s-7.3)/2.85;room(.44,.66);pose(1,f<.26?6:f<.5?1:f<.82?2:0,.47,.99+.17*f,.04-.08*f);
   if(f>.59){const v=clamp((f-.59)*3);deal('K♥',w*(.44+.2*v),h*(.68+.09*v),size*(.18+.11*v),.5-v*.9,true)}
  }else draw(20,(s-10.15)/1.85,.55,1.16)
 }else if(k===2){
  if(s<3.6){room(.65,.23);pose(3,0,.225,.65);pose(2,s<.69?3:s<1.74?4:0,.66,1+.14*p,-.04)}
  else if(s<7.85){
   const v=(s-3.6)/4.25;draw(5,v,.36,1.51);
   for(let i=0;i<5;i++){const a=i*TAU/5+v*.46;c.save();style(w*.5,h*.47);c.rotate(a);c.fillStyle='#04101ab8';c.beginPath();c.ellipse(0,h*(i===4?.62-v*.22:.656),h*.119,h*.38,0,0,TAU);c.fill();c.restore()}
   crane(w*(.27+.42*v),h*.46,size*.12,t)
  }else{
   const q=(s-7.85)/4.15;room(.18,.84);pose(2,q<.26?5:q<.7?6:1,.41-q*.17,1.08-q*.32);pose(3,q<.7?0:4,1.2-ease(q)*.5,.93)
  }
 }else{
  if(s<2.77){draw(22,s/2.77,.66,1.61);shine(w*(.1+s*.12),h*.48,25*u,'#ffdf72')}
  else if(s<6.23){
   const q=(s-2.77)/3.46;room(.2,.8);pose(3,q<.18?0:q<.54?1:q<.82?2:3,.49,.87+q*.18,.078-.12*q);
   if(q>.55){const f=(q-.55)/.45;burst(w*.48,h*.59,.48*Math.sin(f*Math.PI));deal('A♦',w*.48,h*(.63-.16*f),size*(.11+f*1.18),f*TAU,true)}
  }else if(s<9.55){
   const q=(s-6.23)/3.32;lens(21,q,.46,.45,.61,.62,1.06,1.46,-.04);flare(w*.58,h*.55,w*.72,clamp((q-.67)*3))
  }else{draw(6,(s-9.55)/2.45,.72,1.31);crane(w*(.28+(s-9.55)*.24),h*(.72-(s-9.55)*.185),size*.122,t)}
 }
}
function theatre(idx,type,k,p){
 const stage=window.FilmStage892,s=p*CH;
 window.Cels89?.anticipate(idx,s);
 if(stage?.insert(c,w,h,idx,s))return;
 const hd=stage?.behind(c,w,h,idx,s);
 const scene=hd&&window.Blocking892?.draw(c,w,h,idx,s,{crane,flare,shot:streak});
 if(scene){
  if(scene!=='close')stage.front(c,w,h,idx,s);return
 }
 const live=window.Cels89?.cinema(c,w,h,idx,s,hd);
 const wide=idx===0&&s<3.4||idx===1&&s>9.6||idx===2&&s>10.3||
   idx===4&&s>=4.42&&s<6.48||idx===5&&s>=4.33&&s<7.64||
   idx===6&&s>=9||idx===9&&s>3.7||idx===11&&s<.92||
   idx===13&&s>=9.7||idx===15&&s>9.8||idx===19&&s>9.7||
   idx===20&&s>10.21||idx===22&&s>=8.48||idx===23&&s>=9.96;
 if(hd&&(live||wide||idx===13&&s>7.35||idx===14&&s>9.28)){
  stage.front(c,w,h,idx,s);
  if(idx===0&&s<3.4||idx===23&&s>10){
   c.save();c.globalAlpha=idx===0?clamp(Math.sin(s/3.4*Math.PI)*1.7):ease(s-10);
   box(0,0,w,h,'#09102568');c.shadowColor='#060821';c.shadowBlur=18*u;
   text(idx?'万史杀 · 千将纪':'第十二响',w*.5,h*.46,Math.min(w*.138,h*.17));
   if(!idx)text('万 史 杀   ·   千 将 纪',w*.5,h*.62,Math.min(w*.047,h*.048));
   c.restore()
  }
  if(idx===0&&s>5.5||idx===1&&s<6.3||idx===6&&s>=9||idx===11||idx===15||idx===23){
   const k=(s/4+.26)%1;
   crane(w*(1.18*k-.08),h*(.31+.124*Math.sin(t*2.1)),Math.min(w,h)*(.032+.033*Math.sin(k*Math.PI)),t)
  }
  if(idx===22&&s<3.67)chip(w*(.23+.56*s/3.67),h*(.54-.32*Math.sin(s*.865)),h*.043,s);
  if(idx===19&&s>9.7&&s<10.2)flare(w*.5,h*.54,w*.75,1-(s-9.7)*2);
  return
 }
 if(live)return;
 if(reel[idx])travelling(idx,p*CH);
 else if(type==='poker')poker(k,p);
 else plate(sets[idx],idx+p*2.6,1+.114*p);
 mist(t)
}

function deal(label,x,y,size,rot=0,red=false){
 c.save();style(x,y);c.rotate(rot);box(-size/2,-size*.69,size,size*1.38,'#fff1c8',size*.09,'#a26232');box(-size*.43,-size*.61,size*.86,size*1.22,'#fffaeb',size*.05,'#cdae6c');c.fillStyle=red?'#b12137':'#09244d';c.font='bold '+size*.49+'px Chiling,serif';c.textBaseline='middle';c.textAlign='center';c.fillText(label,0,0,size*.92);c.restore()
}
function film(){
 const outer=h; c.save();
 if(h>w*1.22){
  const idx=Math.min(scenes.length-1,Math.floor(t/CH));box(0,0,w,h,'#060d19');
  plate(sets[idx],t*.04,1.23);box(0,0,w,h,'#030817cf');mist(t);
  h=w*1.18;c.translate(0,(outer-h)*.47);c.beginPath();c.rect(0,0,w,h);c.clip()
 }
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
 const idx=Math.min(scenes.length-1,Math.floor(t/CH)),[name,who,type,k]=scenes[idx],p=(t-idx*CH)/CH;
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
 clearTimeout(hideControls);el.classList.remove('cinema89','chrome89','stopped89');kind='select';resize();pause=false;t=0;last=0;
 const best=save[record()]||{};
 ui.innerHTML='<div class="story89">'+btn('leave','返回封面')+btn('film','绘卷长篇')+'</div><div class="routes89"><h2>双城追逐</h2><div>飞越木栅，滑过光锁，完美闪避为合击蓄力。</div><div class="paths89">'+tracks.map((s,i)=>btn('path'+i,s,track===i?'sel89':'')).join('')+'</div><div class="paths89">'+pick(['金克丝','凯特琳'],'领跑',hero)+pick(['漫游','疾风','绝影'],'速度',heat)+pick(feats,'目标',goal)+'</div><div id="best89">'+(best.won?'✦ 已达成 · ':'')+'最高 '+(best.score||0)+' 分　藏印 '+Object.values(save).filter(s=>s.won).length+' / 144</div>'+btn('go',goal===5?'无尽出发':'出发 · 60 秒','sel89')+'</div>'
}
const bar=()=>'<div class="story89">'+btn('leave','返回封面')+btn('menu','选关')+btn('pause','暂停')+(kind==='film'&&window.actingGallery89?btn('art','原画'):'')+'</div>';
let hideControls;
function reveal(on=true){
 clearTimeout(hideControls);el.classList.toggle('chrome89',on);
 if(on&&!pause)hideControls=setTimeout(()=>{if(!pause)el.classList.remove('chrome89')},3400)
}
function showFilm(index=0){
 window.Cels89?.preload(index).then(()=>{if(kind==='film'&&pause&&el.open)film()});
 [...Array.from({length:11},(_,j)=>'act'+(j+1)+'89'),'players89','chip89','gpu89'].forEach(art);kind='film';resize();el.classList.add('cinema89');prev=-1;pause=false;last=0;t=index*CH;
 ui.innerHTML=bar()+'<div class="seats89"><select aria-label="绘卷选章" id="filmPick89">'+scenes.map(([s],i)=>'<option value="'+i+'">'+(i+1)+'　'+s+'</option>').join('')+'<option value="intro">序章　旧版预告</option></select></div><div class="storyline89"><b id="speaker89"></b><p id="dialogue89"></p><div>'+btn('back','↶ 后退 5 秒')+btn('next','前进 5 秒 ↷')+'</div></div>';film()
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
 ui.querySelector('[data-scene="pause"]').textContent=pause?'继续':'暂停';
 el.classList.toggle('stopped89',pause);if(kind==='film')reveal(pause)
}
function tick(now){
 if(!el.open)return;
 frame=requestAnimationFrame(tick);
 if(document.hidden||pause||kind==='result')return;
 if(last&&now-last<(window.__WSS_PERF_ECO||kind==='select'?32:14))return;
 t+=last?Math.min(kind==='film'?.35:.09,(now-last)/1000):0;last=now;
 if(kind==='select'){street(track,t,h*.86);for(let i=0;i<2;i++)actor(i,w*(.30+i*.4),h*.86,Math.min(142*u,w*.28,h*.19),'run',t*1.58%1)}
 if(kind==='run')race();
 if(kind==='film'){if(t>=CH*scenes.length)panel();else film()}
}
function open(movie){
 if(el.open)return;
 key='wss_chase89_'+(window.__WSS_CURRENT_USER||'local');try{save=JSON.parse(localStorage.getItem(key))||{}}catch{save={}}
 ensure();el.showModal();window.syncChase89?.();resize();el.classList.remove('stopped89');movie?showFilm():panel();
 cancelAnimationFrame(frame);frame=requestAnimationFrame(tick)
}
$('chase89').onclick=()=>open(false);$('epic89').onclick=()=>open(true);
if(new URL(location.href).searchParams.get('pv')==='12')window.addEventListener('load',()=>{if(!$('title-splash-screen')?.classList.contains('title-hidden'))open(true)},{once:true});
el.onclose=()=>{window.Blocking892?.clear();window.FilmStage892?.clear();clearTimeout(hideControls);el.classList.remove('chrome89','cinema89');cancelAnimationFrame(frame);press=null;kind='';window.syncChase89?.()};
function jump(step){reveal();if(t+step>=CH*scenes.length&&!pause)toggle();seek(t+step)}
function seek(n){last=0;t=clamp(n,0,CH*scenes.length-.01);if(kind==='film'){
 film();window.Cels89?.preload(Math.floor(t/CH),t%CH).then(()=>{if(pause&&kind==='film'&&el.open)film()})
}}
ui.onclick=e=>{
 if(kind==='film')reveal();const cmd=e.target.closest('[data-scene]')?.dataset.scene;if(!cmd)return;
 if(cmd==='art'&&kind==='film'){
  const resume=!pause;if(resume)toggle();
  window.actingGallery89.open(Math.floor(t/CH),t%CH,point=>{
   if(kind!=='film'||!el.open)return;
   if(point!=null)seek(point);
   if(pause&&(resume||point!=null))toggle();reveal()
  });return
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
  if(a.value==='intro'){el.close();document.dispatchEvent(new Event('wss-intro'));return}
  reveal();return seek(+a.value*CH)
 }
 if(!a.dataset.pick)return;
 if(a.dataset.pick==='领跑')hero=+a.value;else if(a.dataset.pick==='目标')goal=+a.value;else heat=+a.value;panel()
};
cv.onpointerdown=e=>{press=[e.clientX,e.clientY];cv.setPointerCapture(e.pointerId)};
cv.onpointerup=e=>{if(!press)return;if(kind==='film'){press=null;reveal(pause||!el.classList.contains('chrome89'));return}const dy=e.clientY-press[1];press=null;act(Math.abs(dy)>16?(dy>0?'down':'up'):(e.clientX<w*.5?'up':'down'))};
cv.onpointercancel=()=>press=null;
window.addEventListener('keydown',e=>{
 if(!el.open||document.getElementById('album891')?.open)return;e.stopImmediatePropagation();if(kind==='film'&&e.key==='Tab')reveal();
 if(e.target.matches('select,input')||e.key==='Escape'||e.key==='Tab'||e.key==='Enter')return;
 if(kind==='film'&&['ArrowLeft','ArrowRight'].includes(e.code)){e.preventDefault();if(!e.repeat)jump(e.code==='ArrowLeft'?-5:5);return}
 const cmd=({ArrowUp:'up',KeyW:'up',KeyS:'down',ArrowDown:'down',Space:'power',KeyP:'pause'})[e.code];
 if(cmd){e.preventDefault();if(!e.repeat){if(cmd==='pause'||kind==='film'&&cmd==='power')toggle();else act(cmd)}}
},true);
document.addEventListener('visibilitychange',()=>{if(el.open&&document.hidden&&!pause)toggle()});
window.addEventListener('resize',()=>{if(el.open){resize();if(kind==='run'&&!pause)toggle();if(kind==='film')film();if(kind==='result'||kind==='run')street(track,t,h*.66)}});
})();
