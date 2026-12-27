/* 双城灯会 · 逻辑坐标以画面像素为单位，物件位置按距判定时刻的时间计算。 */
window.LanternArt=(()=>{
'use strict';
const K=LanternKit,{R,clamp,art}=K,pi=Math.PI,tau=pi*2,{sin,cos,min,max,abs}=Math;
const quiet=()=>K.reduced.matches,focus=[.64,.68,.77,.54];
const grid={beasts:[2,2],gifts:[4,4],traps:[4,3],fair:[3,3]};
// Transient phone-only surfaces. The rules and hit windows always use the original simulation coordinates.
let phone=false,level=0,savePower=false,scene=null;
const shades=new Map(),steps=new Map(),gestures=new Map();
function sheet(w,h=w){
 const el=document.createElement('canvas');el.width=w;el.height=h;return el
}
function drop(el){if(el)el.width=el.height=0}
function release(){
 drop(scene?.tile);scene=null;
 for(const pool of [shades,steps,gestures]){
  for(const entry of pool.values())drop(entry.tile);
  pool.clear()
 }
 phone=savePower=false;level=0
}
function viewport(on,tier,eco){
 if(phone!==on||level!==tier||savePower!==eco)release();
 phone=on;level=tier;savePower=eco
}
function scenery(c,w,h,id,time){
 const im=art(R.routes[id].art),iw=im.naturalWidth,ih=im.naturalHeight;
 if(!iw||!ih)return false;
 const k=c.canvas.width+'x'+c.canvas.height+'-'+id+'-'+w+'x'+h;
 if(scene?.key!==k){
  drop(scene?.tile);
  const z=max(w/iw,h/ih)*1.037,d=c.canvas.width/w,sw=w/z,sh=h/z;
  // Crop just enough overscan to preserve the original slow horizontal and vertical drift.
  const dx=min((iw-sw)*.075,sw*.15),dy=min((ih-sh)*.075,sh*.15);
  const x=(iw-sw)*focus[id],y=(ih-sh)*.3;
  const W=Math.ceil((w+2*dx*z)*d),H=Math.ceil((h+2*dy*z)*d);
  const tile=sheet(W,H),ctx=tile.getContext('2d',{alpha:false});
  ctx.drawImage(im,x-dx,y-dy,sw+2*dx,sh+2*dy,0,0,W,H);
  shade(ctx,W,H,[[0,'#050d29a0'],[.2,'#08173115'],[.38,'#07152808'],[.73,'#02113291'],[1,'#000921d0']]);
  scene={key:k,tile,dx:(W-c.canvas.width)/2,dy:(H-c.canvas.height)/2}
 }
 // One 1:1 blit instead of rescaling and blending multiple full-screen layers on every draw.
 c.save();c.setTransform(1,0,0,1,0,0);
 c.drawImage(scene.tile,-Math.round(scene.dx*(1+sin(time*.16))),-Math.round(scene.dy*(1+cos(time*.15))));
 c.restore();return true
}
function actor(c,id,x,y,u,p,phase,state){
 const atlas=WSSMotion84.load(id);
 if(!atlas?.naturalWidth)return false;
 const running=p===1,n=level>=2||savePower?12:16;
 const frame=running?Math.round(state.walk*n/tau)%n:Math.round(phase*32);
 const key=running?id*32+frame:id;
 const pool=running?steps:gestures;
 let entry=pool.get(key);
 if(!entry){
  const px=savePower||level>=2?192:256;
  entry={tile:sheet(px),pose:-1,frame:-1};
  pool.set(key,entry)
 }
 const tile=entry.tile,d=tile.width;
 if(entry.pose!==p||frame!==entry.frame){
  const g=tile.getContext('2d');
  g.clearRect(0,0,d,d);g.lineJoin='round';g.lineCap='round';
  if(running)state.walk=(frame||n)*tau/n;
  state.lite=savePower||level>=2;
  WSSMotion84.draw(g,id,d/2,d/2,d/2,state,1);
  entry.pose=p;entry.frame=frame
 }
 // Only the local pose is reused. Position, collision height and effects move every frame.
 c.drawImage(tile,x-u,y-u,u*2,u*2);return true
}
function sprite(c,id,n,x,y,w,h=w,a=0,flip=false){
 const im=art(id);if(!im.naturalWidth)return;
 const [cols,rows]=grid[id],sw=im.naturalWidth/cols,sh=im.naturalHeight/rows;
 let sx=Math.floor((n%cols)*sw),sy=Math.floor(n/cols)*sh,hh=sh;
 if(id==='traps'&&n>=4&&n<8){sy=405;hh=294}
 c.save();c.translate(x,y);if(a)c.rotate(a);if(flip)c.scale(-1,1);
 c.drawImage(im,sx,Math.round(sy),Math.floor(sw),Math.floor(hh),-w*.5,-h*.5,w,h);c.restore()
}
function cover(c,im,w,h,fx=.5,fy=.5,z=1){
 if(!im.naturalWidth){c.fillStyle='#0b1a37';c.fillRect(0,0,w,h);return}
 const scale=max(w/im.naturalWidth,h/im.naturalHeight)*z,sw=w/scale,sh=h/scale;
 c.drawImage(im,(im.naturalWidth-sw)*clamp(fx),(im.naturalHeight-sh)*clamp(fy),sw,sh,0,0,w,h)
}
function ring(c,x,y,r,col,pen=1,start=0,end=tau){
 if(r<=0)return;c.beginPath();c.arc(x,y,r,start,end);c.strokeStyle=col;c.lineWidth=pen;c.stroke()
}
function light(c,x,y,r,col,a=1){
 if(a<=0||r<=0)return;
 if(phone){
  let cached=shades.get(col);
  if(!cached&&shades.size<24){
   const tile=sheet(96),ctx=tile.getContext('2d'),g=ctx.createRadialGradient(48,48,0,48,48,48);
   g.addColorStop(0,col);g.addColorStop(1,col+'00');ctx.fillStyle=g;ctx.fillRect(0,0,96,96);
   shades.set(col,cached={tile})
  }
  if(cached){
   const base=c.globalAlpha;c.globalAlpha=base*a;
   c.drawImage(cached.tile,x-r,y-r,r*2,r*2);c.globalAlpha=base;return
  }
 }
 const g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,col);g.addColorStop(1,col+'00');
 c.save();c.globalAlpha*=a;c.fillStyle=g;c.fillRect(x-r,y-r,r*2,r*2);c.restore()
}
function star(c,x,y,r,col,ang=0){
 c.beginPath();c.fillStyle=col;
 for(let j=0;j<8;j++){let a=ang+j*pi/4,d=j%2?r*.245:r;c.lineTo(x+cos(a)*d,y+sin(a)*d)}
 c.closePath();c.fill()
}
function label(c,str,x,y,px,col='#fff6cc',wid=980,brush=false){
 c.save();c.font=px+'px '+window.WssLetter.face;
 c.textBaseline='middle';c.textAlign='center';c.fillStyle=col;c.strokeStyle='#07132bec';c.lineJoin='round';
 c.lineWidth=max(2,px*.18);c.strokeText(str,x,y,wid);c.fillText(str,x,y,wid);c.restore()
}
function burst(c,x,y,u,age,col='#ffe38a',count=18,life=.7){
 if(age<0||age>=life)return;
 const f=age/life,d=1-(1-f)**3;
 c.save();c.globalAlpha*=1-f;
 if(!quiet()){
  ring(c,x,y,(.09+d*.53)*u,col,u*.018);
  const n=(phone?savePower||level>=2:K.lean())?min(8,count):count;
  for(let i=0;i<n;i++){
   const a=i*2.4,l=u*d*(.27+(i*7%11)*.068),xx=x+cos(a)*l,yy=y+sin(a)*l+u*.37*f*f;
   c.strokeStyle=i%3?col:'#fffacb';c.lineWidth=max(1,u*.012);c.beginPath();c.moveTo(xx-.17*l*cos(a),yy-.17*l*sin(a));c.lineTo(xx,yy);c.stroke();
   if(i%3===1)star(c,xx,yy,u*(.045+(i%5)*.008),i%2?'#fff9df':col,a+f*3)
  }
 }
 light(c,x,y,(1-f)*u*.57,col,.6);star(c,x,y,(1-f)*u*.24,'#fffdf5',f);c.restore()
}
function beam(c,x,y,X,Y,width,col,t,amp=1){
 c.save();c.lineCap='round';
 for(let j=0;j<3;j++){
  c.strokeStyle=[col+'40',col,'#fffbd4'][j];c.lineWidth=max(1,width*[2.6,1,.29][j]);c.beginPath();c.moveTo(x,y);
  const dx=X-x,drift=amp*width*8*sin(t*8);
  c.bezierCurveTo(x+dx*.3,y-drift,x+dx*.55,Y+drift,X,Y);c.stroke()
 }
 c.restore()
}
function shade(c,w,h,stops){
 const g=c.createLinearGradient(0,0,0,h);for(const [p,col] of stops)g.addColorStop(p,col);
 c.fillStyle=g;c.fillRect(0,0,w,h)
}
function background(c,w,h,id,t){
 const time=quiet()?0:t;
 if(!phone||!scenery(c,w,h,id,time)){
  cover(c,art(R.routes[id].art),w,h,focus[id]+.075*sin(time*.16),.3+.075*cos(time*.15),1.037);
  shade(c,w,h,[[0,'#050d29a0'],[.2,'#08173115'],[.38,'#07152808'],[.73,'#02113291'],[1,'#000921d0']]);
 }
 if(quiet())return;
 const n=phone?(savePower?10:[30,24,16,10][level]):K.lean()?10:min(52,w/25+14);
 c.save();
 if(id===0&&!(phone?savePower||level>=2:K.lean())){
  c.globalAlpha=.55;burst(c,w*(.12+.071*(Math.floor(t/3.9)%4)),h*.26,h*.17,t%3.9,'#ffcf93',31,1.23)
 }
 for(let k=0;k<n;k++){
  const z=(k*7%13)/13,step=t*(.85+z)+k*5.11,x=w-((w*3+k*137.99+step*(12+z*48))%(w+40));
  let y=(h*3+k*87+t*(14+z*22)*(id===3?-1:1))%(h*.8+40)-18;if(y<0)y+=h*.8+40;
  const r=(.6+z)*clamp(h/194,1.7,5);c.globalAlpha=.25+z*.55;
  if(id===0||id===2){
   c.fillStyle=id===0?(k%2?'#ffd4cb':'#ff7894'):(k%2?'#ffdb85':'#ff7739');
   c.beginPath();c.ellipse(x+sin(step)*18,y,r,r*(.12+.4*abs(sin(step*1.4))),step,0,tau);c.fill()
  }else if(id===1){c.strokeStyle='#b9fff7';c.lineWidth=1;c.beginPath();c.moveTo(x,y);c.lineTo(x-6,y+13);c.stroke()}
  else star(c,x,y,r*(1+.55*cos(step*3)),'#ffe0ff',step)
 }
 c.restore()
}
function platform(c,w,h,id,t,floor,u,speed){
 const col=R.routes[id].color,move=quiet()?0:t*speed,sz=max(u,58);
 c.save();
 const fh=sz*.44,bar=floor-sz*.24;
 c.fillStyle='#07162cab';c.fillRect(0,bar,w,sz*.25);c.fillStyle=col+'ad';c.fillRect(0,bar,w,max(1,sz*.012));
 for(let x=-(move*.52%(sz*1.8));x<w+sz;x+=sz*1.8){
  c.fillStyle='#142137';c.fillRect(x-sz*.042,floor-fh,sz*.084,fh);
  c.fillStyle=col;c.fillRect(x-sz*.065,floor-fh,sz*.13,sz*.034);light(c,x,floor-fh,sz*.18,col,.51)
 }
 if(!quiet())for(let j=0;j<3;j++){
  const x=w+sz-((3500+j*711+move*.159)%(w+sz*2)),y=floor-sz*(1.33+(j%3)*.53)-9*cos(t+j*6);
  c.save();c.globalAlpha=.43;sprite(c,'gifts',12+id,x,y,sz*.35,sz*.35,.09*sin(t+j));c.restore()
 }
 const im=art('platform'),dh=max(h-floor+5,u*1.11),dw=dh*4,top=floor-dh*.042;
 c.fillStyle='#0d1a2c';c.fillRect(0,top,w,h-top);
 if(im.naturalWidth)for(let i=0,x=-(move%dw);x<w+1;i++,x+=dw){
  const mirror=(i+Math.floor(move/dw))%2;
  c.save();c.translate(x+(mirror?dw:0),top);if(mirror)c.scale(-1,1);
  c.drawImage(im,1,[9,323,636,949][id],im.naturalWidth-2,294,0,0,dw+1,dh);c.restore()
 }
 c.fillStyle='#fff3c58c';c.fillRect(0,top+1,w,1.8);c.restore();
 if(phone){
  const g=c.createLinearGradient(0,floor,0,h);
  g.addColorStop(0,'#05132c05');g.addColorStop(1,'#030f27ed');
  c.fillStyle=g;c.fillRect(0,floor,w,h-floor)
 }else shade(c,w,h,[[0,'#000b2400'],[floor/h,'#05132c05'],[1,'#030f27ed']])
}
function layout(w,h,s){
 const portrait=w<h*.91,relay=s.type==='relay',heat=s.opts.heat??1;
 const u=min(224,w*(portrait?.244:.19),h*(portrait?.184:.188));
 const floor=h*(portrait?.70:.756);
 const px=w*(portrait?.318:.27),speed=w*((portrait?.393:.36)+heat*.047+min(.045,(s.leg||0)*.012));
 return {w,h,u,px,speed,floor,portrait,relay,heat,icon:clamp(u*.24,20,43)}
}
function shadow(c,x,floor,u,fade=1){
 c.save();c.globalAlpha*=fade;c.fillStyle='#040824ad';c.beginPath();c.ellipse(x,floor+1,u*.41,u*.06,0,0,tau);c.fill();c.restore()
}
function runner(c,id,x,y,u,pose,phase,t,q=false){
 const name=(id?'cait-':'jinx-')+(id&&pose==='slide'?'fire':pose),im=K.image('ink/'+name+'.webp');
 let frame=clamp(Math.floor(phase*8),0,7);
 if(id&&pose==='slide')frame=clamp(2+Math.floor(phase*4),2,5);
 const f=window.InkFrames89?.[name]?.[frame];
 if(q||!im.naturalWidth||!f){
  const p={leap:9,slide:10,fire:2,kiss:8,run:1}[pose]??0;
  const qId=K.roster()[id===1?0:1],st=WSSMotion84.sample(p,p===1?t:phase);c.save();
  if(pose==='slide'){c.translate(x,y);c.rotate(.36);c.scale(.94,.65);x=0;y=-u*.06}
  Object.assign(st,{t,lite:K.lean(),walk:t*13});
  if(!phone||!actor(c,qId,x,y-u*.436,u,p,phase,st))WSSMotion84.draw(c,qId,x,y-u*.436,u,st,1);
  c.restore();return
 }
 const [sx,sy,sw,sh,base]=f,fx=im.naturalWidth/(name==='cait-leap'?1660:1659),fy=im.naturalHeight/948;
 const run=pose==='run',anchor=run?[.51,.585,.565,.56,.51,.585,.55,.56][frame]:.54,r=u/base;
 c.save();c.translate(x,y-(run?max(0,base-sh-10)*r:0));
 if(pose==='slide'&&id){c.translate(-.19*u,-.07*u);c.rotate(.63);c.scale(1,.62)}
 else if(pose==='slide')c.scale(1,.85);
 c.drawImage(im,sx*fx,sy*fy,sw*fx,sh*fy,-sw*anchor*r,-sh*r,sw*r,sh*r);c.restore()
}
function trail(c,x,y,u,t,col,power=false){
 if(quiet())return;
 c.save();c.lineCap='round';
 for(let i=0;i<(power?9:4);i++){
  const d=(t*1.8+.236*i)%1,tail=x-u*(.17+d*.68),yy=y+u*.14*sin(t*11+i*31);
  c.globalAlpha=(power?.92:.51)*(1-d);c.strokeStyle=i%2?'#fff2bc':col;
  c.lineWidth=max(1,u*(power?.035:.016));c.beginPath();c.moveTo(tail,yy);
  c.quadraticCurveTo(tail-u*.3,yy-.04*u,tail-u*(.23+d*.79),yy+u*.1*sin(t*11+i));c.stroke()
 }
 c.restore()
}
function arrow(c,k,x,y,r,hot){
 const col={u:'#ffda79',x:'#ffda79',d:'#7fedff',m:'#ff95be'}[k];
 c.save();c.translate(x,y);if(hot)light(c,0,0,r*1.8,col,.62);
 c.rotate(pi*.25);c.beginPath();c.roundRect(-r*.69,-r*.69,1.38*r,1.38*r,r*.2);
 c.fillStyle='#091529ef';c.fill();c.strokeStyle=col;c.lineWidth=max(1.3,r*.093);c.stroke();c.rotate(-pi*.25);
 c.lineWidth=max(2,r*.16);c.lineCap='round';c.lineJoin='round';
 if(k==='m')c.rotate(pi/2);
 if(k==='d')c.rotate(pi);
 for(const a of k==='x'||k==='m'?[-.18,.16]:[0]){
  c.beginPath();c.moveTo(-.36*r,(a+.16)*r);c.lineTo(0,(a-.18)*r);c.lineTo(.36*r,(a+.16)*r);c.stroke()
 }
 c.restore()
}
function boss(c,s,l){
 const {u,w,h,floor,portrait}=l,b=s.boss,t=s.t;
 if(!b||b.down>0&&t-b.down>1)return;
 const size=min(w*(portrait?.37:.265),h*.30),x=w*.794,y=floor-u*1.58+sin(t*3)*u*.08;
 c.save();const end=b.down<0?0:clamp(t-b.down);
 c.globalAlpha=1-end;
 c.translate(x+size*(1-clamp((t-b.born)*1.46))**3,y-end*size*.87);
 c.rotate((quiet()?0:sin(t*2.4)*.041)-end*.43);
 const tint=R.routes[s.track].color;
 light(c,0,0,size*.74,tint,.66);
 ring(c,0,0,size*.45,tint+'be',1.6,t,t+4.83);ring(c,0,0,size*.49,'#fff5b89b',1.4,1-t,4-t);
 sprite(c,'beasts',s.track,0,0,size);
 if(t-b.hit<.25)burst(c,-size*.13,-.1*size,size*.56,t-b.hit,tint,12,.25);
 c.restore();
 if(end>0)burst(c,x,y,size,end,tint,26,1)
}
function road(c,s,l){
 const {px,speed,floor:g,u,w,icon}=l,t=s.t;
 const first=s.obstacles.find(o=>!o.done);
 if(first&&first.kind!=='f'){
  const window=first.kind==='x'?.62:first.kind==='m'?.28:first.kind==='d'?.32:.42;
  const mark=px+window*speed;
  c.save();c.globalAlpha=first.time-t<window+.29?.93:.54;
  c.fillStyle='#ffdc78';c.fillRect(px,g+u*.08,mark-px,3);
  for(const x of [px,mark]){c.beginPath();c.moveTo(x,g+u*.062);c.lineTo(x-5,g+u*.16);c.lineTo(x+5,g+u*.16);c.fill()}
  c.restore()
 }
 for(const p of s.pickups){
  const x=px+(p.time-t)*speed,y=g-u*p.y;
  if(p.done||x>w+u*.24)continue;
  const z=u*(p.festival?.32:.235);
  light(c,x,y,z*.86,'#ffcc44',.64);sprite(c,'gifts',4,x,y,z,z,.22*sin(t*5+p.time))
 }
 for(const o of s.obstacles){
  const d=o.time-t,x=px+d*speed,k=o.kind;
  if(x>w+u||x< -u||o.pass||o.done&&k==='f')continue;
  if(k==='f'){
   for(let j=0;j<2;j++){
    const y=g-u*(j?.41:1.63),color=j?'#7feecb':'#ffda88';
    light(c,x,y,u*.52,color,.7);ring(c,x,y,u*.33,color,u*.018);
    sprite(c,'gifts',j?7:3,x,y,u*.52);
    label(c,j?'下滑补给':'跃起双倍',x,y-u*.48,clamp(u*.19,13,25),color,1.55*u)
   }
   continue
  }
  const bottom=k==='u'||k==='x',down=k==='d',high=k==='x';
  const top=bottom?(high?1.36:.65):down?1.21:1.18;
  c.save();if(o.done)c.globalAlpha=.45;
  if(bottom){
   shadow(c,x,g,u,.74);sprite(c,'traps',s.track,x,g-u*.328,u*.68);
   if(high)sprite(c,'traps',s.track,x,g-u*.969,u*.68)
  }else if(down){
   const y=g-u*(.966+.036*sin(t*6));
   trail(c,x+.2*u,y,u*.54,t,'#ff9483');light(c,x,y,u*.57,'#ec405e',.44);
   sprite(c,'traps',4+s.track,x,y,u*.965,u*.625);
   c.fillStyle='#ff9785';c.fillRect(x-u*.38,g-u*.68,u*.76,2)
  }else{
   shadow(c,x,g,u,.9);light(c,x,g-u*.584,u*.81,'#ff4f64',.5);
   sprite(c,'traps',8+s.track,x,g-u*.574,u*1.02,u*1.17)
  }
  if(!o.done){
   const y=g-u*(top+.26);
   if(K.book().showHints||k==='m'||k==='x')arrow(c,k,x,y,icon*(.73+.12*clamp(1.11-d)),d<.65);
   if(o===first&&d<1.74&&(k==='m'||high)){
    const txt=high||s.swapReady>o.time?'二段跳':'换位';
    label(c,txt,x,y-icon*1.21,clamp(u*.165,12,22),'#fff1c2',u*1.75)
   }
  }
  c.restore()
 }
}
function runners(c,s,l){
 const {px,u,floor,portrait,w}=l,t=s.t;
 const air=R.height(s),sliding=R.isSliding(s),power=R.isPowered(s),swap=R.isSwapping(s);
 const age=t-s.swapAt,d=clamp(age/.43),oldX=px-min(px*.67,u*1.23);
 const near=clamp(t-s.ouch,0,.32);
 const x=oldX+(px-oldX)*(1-(1-d)**3)+u*.16*sin(pi*d),y=floor-air*u-u*.36*sin(pi*d);
 const otherX=px-(px-oldX)*d,otherY=floor-.06*u-.025*u*sin(12*t)-air*u*.78;
 const phase=t*(1.83+s.opts.heat*.15)%1,q=K.book().guestView;
 const tint=s.hero?'#76eeff':'#ff70ad';
 c.save();c.globalAlpha=swap?.98:.84;
 shadow(c,otherX,floor,u*.72,.59);trail(c,otherX,otherY-u*.37,u*.68,t,'#90dfef',power);
 runner(c,1-s.hero,otherX,otherY,u*.768,power?(s.hero?'kiss':'fire'):air>.01?'leap':sliding?'slide':'run',power?(t-s.powerAt)%1:air>.01?clamp((t-max(s.jumpAt,s.boostAt))/.86):sliding?.57:phase,t+.21,q);c.restore();
 if(swap||power){
  light(c,x,y-u*.52,u,swap?tint:'#fff19a',.68);beam(c,oldX,otherY-u*.32,x,y-u*.44,u*.047,tint,t);
  if(power){
   for(let i=0;i<2;i++)beam(c,x,y-u*.49,w,floor-u*(.55+.52*i+.21*sin(t*6)),u*.039,i?'#ff60aa':'#76eaff',t+.4*i,.68);
   ring(c,x,y-u*.44,u*.69,'#ffe3a9',u*.03,-t*7,-t*7+4.73)
  }
 }
 shadow(c,x,floor,u,1-air*.25);trail(c,x,y-u*.43,u,t,tint,swap||power);
 if(s.shield){
  const g=c.createRadialGradient(x,y-u*.51,u*.26,x,y-u*.51,u*.705);
  g.addColorStop(0,'#49e9ff00');g.addColorStop(1,'#48dfff51');c.beginPath();c.arc(x,y-u*.51,u*.666,0,tau);c.fillStyle=g;c.fill();
  ring(c,x,y-u*.51,u*.664,'#76faffbd',max(1,u*.015));ring(c,x,y-u*.51,u*.624,'#e4fffd',2,t,t+.83)
 }
 c.save();if(near<.32)c.globalAlpha=.52+abs(sin(near*22))*.48;
 const pose=sliding?'slide':air>.01?'leap':'run',frac=sliding?.28+.42*clamp((t-s.slideAt)/.82):air>.01?clamp((t-max(s.jumpAt,s.boostAt))/.87):phase;
 runner(c,s.hero,x,y,u,pose,frac,t,q);c.restore();
 if(!K.lean()&&!portrait&&!power)sprite(c,'gifts',8+K.book().pet,oldX-u*.46,floor-u*(1.32+.082*sin(t*4)),u*.36,u*.36,.06*cos(t*6),true)
}
function relay(c,s,l){
 const {px,u,w,floor,speed,icon}=l,t=s.t,x2=px-min(u*1.22,px*.65),qy=floor-u*.82;
 const air=sin(pi*clamp((t-s.jump)/.76)),shot=t-s.shot;
 const q=K.book().guestView,phase=(t*1.93)%1;
 shadow(c,x2,floor,u*.89);shadow(c,px,floor,u);
 runner(c,1,x2,floor-u*.04,u*.88,shot<.41?'fire':'run',shot<.41?clamp(shot/.44):phase,t,q);
 runner(c,0,px,floor-air*u*.97,u,air>.02?'leap':'run',air>.02?clamp((t-s.jump)/.76):phase,t,q);
 for(let i=s.notes.length-1;i>=0;i--){
  const o=s.notes[i],d=o.time-t,k=o.kind,checks=R.relayWindows(o);
  for(let j=0;j<(k==='r'?2:1);j++){
   const time=k==='r'?checks[j][1]:(k==='b'?.208:checks[0][1]),gap=d-time;
   const x=px+u*.68+speed*gap,y=floor-u*({j:1.52,h:.38,f:.86,b:1.12,r:j?.72:1.21}[k]);
   if(x>w+u*.6)continue;
   const color=k==='b'?'#dca0ff':k==='r'||k==='f'?'#ff8f8f':'#ffdb7d',radius=u*.336;
   const hit=k==='b'?Object.keys(o.inputs).length===2:o.inputs[j]!==undefined,good=abs(gap)<checks[j][2];
   if(i===0){
    const tx=px+u*.68;
    ring(c,tx,y,radius*1.22,good?'#fff5bd':color+'b8',good?3:2);
    for(let a=0;a<4;a++)star(c,tx+cos(a*pi*.5)*radius*1.22,y+sin(a*pi*.5)*radius*1.22,u*.073,color);
    if(shot<=.245&&(k==='f'||k==='r'||k==='b')&&(!j||d<.25)){
     beam(c,x2+u*.22,qy+.14*u,x,y,.035*u,'#5aefff',t,.17);light(c,x,y,radius,'#bcfaff')
    }
   }
   c.save();if(i>0)c.globalAlpha=.8;if(hit)c.globalAlpha=.44;
   light(c,x,y,radius*1.52,color,good?.77:.43);
   if(k==='j')sprite(c,'gifts',3,x,y,u*.746,u*.746,sin(9*t)*.16);
   else if(k==='h')sprite(c,'traps',s.track,x,y,u*.657);
   else{
    sprite(c,'traps',8+s.track,x,y,u*.644);
    c.fillStyle=k==='b'?'#823bd6':'#c8273d';c.beginPath();c.arc(x,y+u*.089,u*.192,0,tau);c.fill();
    ring(c,x,y+u*.089,u*.177,'#fff2a9',2);star(c,x,y+u*.089,u*.139,'#fff8dc',t)
   }
   if(i===0&&good&&!hit)ring(c,x,y,radius*1.12,'#ffffff',3);
   if(hit)label(c,'✓',x,y,u*.42,'#a0fff0');
   if(k==='r')label(c,String(j+1),x,y-u*.43,icon*.81,'#fff1bd');
   if(k==='b')for(let z=0;z<2;z++)ring(c,x+(z?1:-1)*u*.11,y-u*.405,u*.07,o.inputs[z]!==undefined?'#84ffc6':'#ffd0ff',u*.039);
   c.restore()
  }
 }
}
function fx(c,s,l){
 const {u,px,floor,w,h,relay}=l,t=s.t;
 for(let i=s.events.length-1;i>=0;i--){
  const e=s.events[i],a=t-e.t;if(a>1.45)break;
  const x=px+u*(relay?.69:.22),y=floor-u*(e.kind==='d'||e.kind==='j'?1.2:.58);
  switch(e.type){
   case 'jump':case 'land':case 'boost':case 'slide':
    burst(c,px,floor-(e.type==='boost'?.9:0)*u,u*.41,a,'#a7efff',9,.4);break;
   case 'star':burst(c,px+u*.1,floor-e.y*u,u*.37,a,'#ffdf75',6,.32);break;
   case 'good':case 'guard':case 'miss':case 'power':case 'lock':case 'swap':{
    const color=e.type==='miss'?'#ff695e':e.type==='guard'?'#77faff':e.type==='power'?'#ff79b5':'#ffd46d';
    burst(c,x,y,u*(e.type==='power'?1.65:.97),a,color,16,.5);
    if(e.type==='good'&&a<.64){
     c.save();c.globalAlpha=clamp((.64-a)*4);
     label(c,e.msg+'  +'+e.score,px,max(h*.26,floor-u*(1.61+.58*a)),clamp(u*.266,19,45),e.perfect?'#fff2a8':'#d2fbff',w*.5,true);c.restore()
    }
    break
   }
   case 'counter':if(a<.36){
    const p=a/.36,toX=w*.788,toY=floor-u*1.58;
    const point=z=>[px+(toX-px)*z,y+(toY-y)*z-sin(pi*z)*u*.65];
    const [ax,ay]=point(max(0,p-.21)),[bx,by]=point(p);
    beam(c,ax,ay,bx,by,u*.035,'#84ecff',t,.13);star(c,bx,by,u*.126,'#fff8c0',a*11)
   }break
  }
 }
}
function frame(c,w,h,s){
 const l=layout(w,h,s),{u,floor,speed}=l;
 c.save();c.lineJoin='round';c.lineCap='round';
 background(c,w,h,s.track,s.t);platform(c,w,h,s.track,s.t,floor,u,speed);
 if(s.type==='chase'){boss(c,s,l);road(c,s,l);runners(c,s,l)}
 else relay(c,s,l);
 fx(c,s,l);c.restore();return l
}
return {viewport,release,sprite,cover,ring,light,star,label,burst,beam,shade,background,platform,layout,runner,shadow,frame}
})();
