/* 原有原画的轮廓、碎片和前后景分别合成。不会在帧回调里发起任何游戏动作。 */
window.Origin136=(()=>{
 'use strict';
 const M=Motion136,D=document,by=id=>D.getElementById(id),pi=Math.PI,tau=2*pi,{sin,cos,min,max,abs,sqrt}=Math;
 const unit=x=>min(1,max(0,x)),ease=x=>1-(1-unit(x))**3,smooth=x=>(x=unit(x),x*x*(3-2*x));
 const seed=i=>(Math.imul((i*1117+951)|0,0x8da6b343)>>>0)/4294967296;
 const ice='#9defff',gold='#ffe5a5',pink='#ffb2db',purple='#c3a2ff',white='#fffcf4';
 const titles={dream:'流萤织梦',moon:'月下花信',fall:'落花',sleep:'眠花',bury:'葬花',ember:'花烬',stars:'星海长明',dawn:'花开如初',bloom:'花开如初',blue:'浮光永生',twin:'双绽'};
 const colors={dream:gold,moon:pink,fall:pink,sleep:ice,bury:purple,ember:ice,stars:gold,dawn:gold,bloom:purple,blue:ice,twin:pink};
 const subs={dream:'流萤 · 梦羽',moon:'雷霆 · 花信',fall:'听雨眠花',sleep:'听雨眠花',bury:'听雨眠花',ember:'听雨眠花',stars:'终极技',dawn:'限定 · 新生',bloom:'限定 · 绝绽',blue:'蔚蓝失重',twin:'听雨眠花 · 月下花信'};
 const artURL='portraits/jinx_origin_card.webp',fullURL='portraits/jinx_origin_hd.jpg';
 function surface(w,h=w){
   const c=D.createElement('canvas');c.width=w;c.height=h;return c
 }
 function grad(c,x,y,a,b,stops){
   const g=c.createLinearGradient(x,y,a,b);
   for(let i=0;i<stops.length;i++)g.addColorStop(i/(stops.length-1),stops[i]);return g
 }
 const paths=new Map();
 function shape(c,d,f,s,w=1){
   let p=paths.get(d);if(!p){p=new Path2D(d);paths.set(d,p)}
   if(f){c.fillStyle=f;c.fill(p)}
   if(s){c.lineWidth=w;c.strokeStyle=s;c.stroke(p)}
 }
 function line(c,x,y,a,b,s,w){c.beginPath();c.moveTo(x,y);c.lineTo(a,b);c.strokeStyle=s;c.lineWidth=w;c.stroke()}
 // The silhouette is traced in 964 × 1024 card coordinates, including the braid,
 // shoulder tattoo and bent arm. No generative replacement of the face.
 const outline='M222 -3 L211 24 Q202 48 235 65 L231 81 L248 90 L233 106 L227 132 Q202 134 197 171 L207 194 L200 195 L216 219 L214 245 L220 254 Q191 266 182 300 L179 322 L167 302 L176 258 Q120 361 196 356 L209 352 L185 388 Q172 423 187 419 L206 403 L216 430 L209 433 L225 492 L232 500 Q213 505 239 532 L258 541 L285 554 L310 594 Q273 643 308 674 Q320 687 356 681 Q382 681 416 718 Q478 784 509 762 L529 781 L558 795 L600 784 L647 772 L730 754 Q853 700 965 730 L965 490 Q845 518 799 529 L769 548 L751 599 L706 618 Q727 548 718 504 Q690 489 666 496 L604 512 L539 527 L453 539 L384 533 L376 514 L382 488 Q414 482 395 444 L397 427 L399 385 L388 354 L386 319 L374 302 L381 334 L368 333 L345 290 L344 273 L331 269 L343 259 L312 218 L324 198 L335 196 L356 156 L388 128 L375 95 L385 80 L369 57 L382 31 L363 -3 L339 18 L351 57 L342 72 L362 102 L346 110 L343 132 L315 173 L313 196 L304 224 L320 243 L304 295 L265 310 L243 272 L243 260 Q264 239 247 198 L235 183 L241 151 L261 128 L265 101 L274 92 L253 66 L237 60 L245 34 L251 -3Z M582 597 L639 579 L636 613 Q609 612 582 597Z';
 let portrait=null,atlas=null,requested=false;
 function trace(im){
   if(!im?.naturalWidth||portrait||D.hidden)return;
   const c=surface(964,1024),g=c.getContext('2d');
   g.save();g.clip(new Path2D(outline),'evenodd');g.drawImage(im,0,0,964,1024);g.restore();
   g.globalCompositeOperation='destination-in';g.fillStyle=grad(g,712,0,964,0,['white','#fffb','#fff0']);g.fillRect(0,0,964,1024);
   portrait=c
 }
 function sprite(draw,size=128){
   const c=surface(size),g=c.getContext('2d');g.translate(size/2,size/2);g.scale(size/128,size/128);draw(g);return c
 }
 function prepare(){
   if(atlas)return;
   atlas={};
   for(const [name,tint] of [['cold',ice],['lilac','#9976ff'],['rose',pink],['sun',gold],['blue','#367fff']]){
     atlas[name]=sprite(g=>{const f=g.createRadialGradient(0,0,0,0,0,63);f.addColorStop(0,tint);f.addColorStop(.18,tint+'80');f.addColorStop(.52,tint+'23');f.addColorStop(1,tint+'00');g.fillStyle=f;g.fillRect(-64,-64,128,128)},96)
   }
   atlas.star=sprite(g=>shape(g,'M0 -63 C3 -6 4 -5 42 0 C4 5 3 6 0 63 C-3 6 -4 5 -42 0 C-4 -5 -3 -6 0 -63',white));
   atlas.feather=sprite(g=>{
     const c=grad(g,-39,-20,43,11,['#549efd66','#bdfcffff','#fff2e9','#cbacffbb']);
     shape(g,'M-48 45 Q-36 31 -34 4 L-27 9 L-31 -4 Q-26 -20 -6 -27 L-9 -18 L0 -30 Q26 -37 54 -54 Q36 -23 24 -11 L11 -8 L22 -7 Q12 6 -3 9 L-14 9 L-9 13 Q-25 17 -48 45Z',c,ice,1.2);
     shape(g,'M-57 56 Q-20 -2 1 -11 Q37 -33 51 -51',null,white,2);
     for(let i=0;i<10;i++){const x=-33+i*7,y=-.84*x-10;line(g,x,y,x-1,y-19+i,'#597bcb8c',.9);line(g,x,y,x+12,y-2,'#f9fcffc9',1)}
   },160);
   for(const [k,base,tip] of [['petal','#7637bd',pink],['night','#10082a','#732bae'],['ivory','#efa85f',white],['water','#2c42ac',ice]]){
     atlas[k]=sprite(g=>{
       shape(g,'M0 58 C-5 24 -59 -25 -13 -55 L0 -43 L10 -57 C52 -42 23 -3 0 58Z',grad(g,0,52,8,-50,[base+'83',base,tip]),tip,1.1);
       shape(g,'M0 53 Q5 -1 -2 -36 Q19 -22 0 53',tip+'8c');
       shape(g,'M-1 47 Q-3 12 -19 -14 M3 38 Q9 4 23 -19',null,tip+'ae',1)
     },96)
   }
   atlas.ice=sprite(g=>{
     shape(g,'M0 -61 L27 -19 L19 26 L0 61 L-23 12 L-25 -22Z',grad(g,0,-61,10,53,[white,ice,'#487df8bb','#363cba77']),white,1.1);
     shape(g,'M0 -61 L5 -8 L-25 -22 L-23 12 L0 61Z','#4260e4aa');
     shape(g,'M0 -61 L27 -19 L5 -8 L0 61 L19 26 L16 1Z','#caffffee');
     shape(g,'M0 -61 L5 -8 L-25 -22 M5 -8 L0 61 M5 -8 L27 -19 M-23 12 L5 -8 L19 26',null,'#f5ffffcf',1.35)
   },192);
   atlas.flame=sprite(g=>{
     shape(g,'M0 62 C-46 31 -11 14 -24 -24 Q-10 -17 -10 -1 C-4 -15 14 -30 5 -63 Q35 -22 19 8 L31 -6 Q39 32 0 62',grad(g,0,-58,0,60,['#3039ff00','#254aff','#4ce7ff',white]));
     shape(g,'M0 51 Q-14 38 2 12 L11 -17 Q8 17 15 22 Q11 44 0 51',ice)
   });
   atlas.halo=sprite(g=>{
     for(let i=0;i<96;i++){
       const n=i%12===0?8:i%3===0?4:1.4;
       line(g,0,-61,0,-61+n,i%3?'#b4e9ff8c':gold,.4);
       if(i%12===0)shape(g,'M0 -62L1.7 -58L0 -55L-1.7 -58Z',white);
       g.rotate(tau/96)
     }
   },512)
 }
 const particles=new Float32Array(280*6);
 for(let i=0;i<particles.length;i++)particles[i]=seed(i*i+i+13);
 function warm(){
   if(D.hidden||portrait||requested)return;
   requested=true;M.texture(artURL,im=>{requested=false;if(im&&!D.hidden)trace(im)});M.until(()=>{if(!D.hidden)prepare()})
 }
 let c,W,H,T,S,L;
 function blit(k,x,y,w,h=w,r=0,a=1){
   if(a<=.002||!w||!h)return;
   c.save();c.globalAlpha*=min(1,a);c.translate(x,y);if(r)c.rotate(r);
   c.drawImage(atlas[k],-w/2,-h/2,w,h);c.restore()
 }
 function glow(k,x,y,w,v,h=w){
   if(v<=0)return;c.save();c.globalCompositeOperation='lighter';c.globalAlpha*=min(1,v);
   c.drawImage(atlas[k],x-w/2,y-h/2,w,h);c.restore()
 }
 function star(x,y,r,a=1,k='cold',rot=0){
   if(r>9)glow(k,x,y,r*3,a*.75);
   blit('star',x,y,r*.78,r,rot,a)
 }
 function ellipse(x,y,r,h,rot,s,w,a=0,b=tau){
   c.beginPath();c.ellipse(x,y,max(.01,r),max(.01,h),rot,a,b);c.lineWidth=w;c.strokeStyle=s;c.stroke()
 }
 function orbit(x,y,r,theta,tint=ice,tilt=-.24){
   const height=r*.32,turn=theta+pi*.15;
   ellipse(x,y,r,height,tilt,tint+'62',1);
   ellipse(x,y,r,height,tilt,tint,1.7,turn-1.6,turn);
   for(let j=0;j<3;j++){
     const a=turn+j*tau/3,ax=r*cos(a),ay=height*sin(a);
     star(x+ax*cos(tilt)-ay*sin(tilt),y+ax*sin(tilt)+ay*cos(tilt),j===0?39:17,1,'sun',tilt)
   }
 }
 function lightning(x,y,X,Y,offset,col){
   const dx=X-x,dy=Y-y,d=sqrt(dx*dx+dy*dy)||1;
   c.beginPath();c.moveTo(x,y);
   for(let i=1;i<19;i++){
     const t=i/19,amp=sin(pi*t)*(sin(offset*7+i*13.2)*.48+cos(i*7.3+offset)*.52)*d*.13;
     const u=x+t*dx-amp*dy/d,v=y+t*dy+amp*dx/d;
     c.lineTo(u,v);
     if(i===6||i===11){c.lineTo(u+.06*dx-.11*dy,v+.06*dy+.11*dx);c.lineTo(u+.17*dx-.16*dy,v+.17*dy+.16*dx);c.moveTo(u,v)}
   }
   c.lineTo(X,Y);c.strokeStyle=col+'4c';c.lineWidth=9;c.stroke();c.lineWidth=3.1;c.strokeStyle=col;c.stroke();c.lineWidth=1.1;c.strokeStyle=white;c.stroke()
 }
 function flower(x,y,r,k,grow,turn,layers=2){
   if(grow<=0)return;
   const crystal=k==='ice',dark=k==='night';
   c.save();c.translate(x,y);c.rotate(turn);
   const n=crystal?8:6;
   for(let j=0;j<layers;j++){
     const f=ease(grow*1.45-j*.17);if(!f)break;
     const d=r*(1-j*.235)*f;
     for(let i=0;i<n;i++){
       const angle=tau*(i+.5*j)/n+(1-f)*.46;
       const b=angle+(crystal?0:sin(T*3+i)*.09);
       const h=d*(1.04+.1*sin(i*5)),w=d*(crystal?.82:1.31)*(.48+.52*f);
       blit(k,sin(angle)*d*.435,-cos(angle)*d*.435,w,h,b,crystal?.96:.9);
       if(!j&&r>63)star(sin(angle)*d,-cos(angle)*d,i%2?12:22,.8)
     }
   }
   c.restore();glow(dark?'lilac':k==='ivory'?'sun':'cold',x,y,r*1.5,.92);star(x,y,r*.54,.88,'sun',turn*.5)
 }
 function shards(x,y,r,spread){
   for(let i=0;i<16;i++){
     const a=i*tau/16+.04*sin(i*417),b=a+tau/16,gap=r*(.2+.4*seed(i+67))*spread;
     c.save();c.translate(x+cos(a)*gap,y+sin(a)*gap);c.rotate((seed(i)-.5)*spread*.51);
     c.beginPath();c.moveTo(0,0);c.lineTo(cos(a)*r*.63,sin(a)*r*.63);c.lineTo(cos(a+.03)*r*1.72,sin(a+.03)*r*1.72);c.lineTo(cos(b)*r*1.55,sin(b)*r*1.55);c.closePath();
     c.fillStyle=i%2?'#5823a16b':'#13083080';c.fill();c.strokeStyle=purple+'bc';c.lineWidth=.85;c.stroke();c.restore()
   }
 }
 function body(x,y,size,phase){
   if(!portrait)return;
   const dw=size,dh=size*1024/964,l=x-size*.323,top=y-dh*.447;
   if(phase<.004){c.drawImage(portrait,l,top,dw,dh);return}
   const cols=L>=2?22:14,rows=L>=2?25:16,sw=964/cols,sh=1024/rows;
   for(let j=0;j<rows*.8;j++){
     for(let i=0;i<cols;i++){
       const q=i/cols,v=j/rows,idx=(j*cols+i)%280*6;
       if(v<.32&&(q>.42||q<.12)||q<.12||q>.49&&v<.46)continue;
       const u=smooth((phase-(.82-v)*.63-.18*particles[idx])*3.6);
       const dx=l+q*dw,dy=top+v*dh;
       if(u<.005){c.drawImage(portrait,i*sw,j*sh,sw,sh,dx,dy,dw/cols+.44,dh/rows+.45);continue}
       const off=size*u*(particles[idx+1]-.35);
       const px=dx+off*(.27+u*.53),py=dy-size*u*(.15+.5*particles[idx+2]);
       if(u<.84){
         c.save();c.globalAlpha*=(1-u)**1.3;c.translate(px,py);c.rotate(u*(particles[idx+3]-.5)*2.3);
         c.drawImage(portrait,i*sw,j*sh,sw,sh,0,0,dw/cols*(1-u),dh/rows*(1-u));c.restore()
       }
       blit(i%3?'star':'ice',px,py,4+6*particles[idx],12+8*particles[idx+1],off*.04,.96*sin(u*2.5))
     }
   }
 }
 function rain(x,y,r,k,f,n,style){
   for(let i=0;i<n;i++){
     const j=i*6,u=(particles[j]+f*.8)%1,a=particles[j+1]*tau,V=sin(u*pi),d=r*(.24+.86*u);
     const orbiting=style==='orbit',fall=style==='fall';
     const q=a+f*tau,xx=orbiting?cos(q)*r:fall?(particles[j+1]-.5)*r*2+sin(6*u+i)*34:cos(a)*d;
     const yy=orbiting?sin(q)*r*.34-xx*.27:fall?(u-.49)*r*1.45:sin(a)*d+u*u*r*.23;
     const size=(k==='feather'?38:23)*(particles[j+2]*1.5+.34)*(.75+.25*V);
     blit(k,x+xx,y+yy,size*(.3+.7*abs(cos(u*5+i))),size,orbiting?q*.69:a+u*2.3,V)
   }
 }
 function moon(x,y,r,u){
   const f=ease(u*2.4),v=r*f;
   c.save();c.translate(x,y);c.rotate(.3+.7*f);
   glow('sun',0,0,2.5*v,.44);
   c.beginPath();c.arc(0,0,v,.24*pi,1.76*pi);c.bezierCurveTo(-v*.68,-v*.82,-v*.6,.81*v,v*.73,.685*v);
   c.fillStyle=grad(c,-v,0,v,0,[gold,white,'#e9eaff44']);c.fill();
   ellipse(0,0,v*1.08,v*1.08,0,gold,1.2,.4,6*f+.4);
   blit('halo',0,0,2.4*v,2.4*v,u*.75,.96);c.restore()
 }
 function iceGuard(x,y,r,u){
   const e=ease(u*2.1);
   for(let i=0;i<6;i++){
     const a=i*pi/3+(1-e)*.6;
     const nr=r*(1.55-.55*e);
     c.save();c.translate(x,y);c.rotate(a);c.translate(0,-nr);c.scale(r/100,r/100);
     shape(c,'M-57 -3 L0 -17 L57 -3 L39 19 L0 34 L-39 19Z',grad(c,0,-17,0,32,[ice,'#78edff50','#4073ea18']),ice,1.25);
     shape(c,'M-57 -3L0 34L57 -3M0 34V-17L39 19L-57 -3',null,'#caffffad',.9);
     c.restore();star(x+sin(a)*nr,y-cos(a)*nr,38*e)
   }
   ellipse(x,y,r*.99,r*.99,0,ice+'99',1);
   orbit(x,y,r*1.4,u*3,ice,.22)
 }
 function beam(x,y,r,u){
   const f=ease(u*2.4);
   c.save();c.translate(x,y);c.rotate(-.33);
   for(let i=0;i<9+L*2;i++){
     const v=i*.71+u*4,rise=r*(.1+(1-f)*.98)*cos(v);
     c.beginPath();c.moveTo(-r*1.6,sin(v)*r*.81);
     c.bezierCurveTo(-r*.8,rise*1.5,-r*.34,-rise,0,0);
     c.strokeStyle=i%2?ice+'af':purple+'ce';c.lineWidth=1+.85*cos(v);c.stroke();
     star(-r*(1-f)*1.65,rise,15+24*sin(u*pi)**2,.93)
   }
   const hit=unit((u-.29)*5),w=(.6+.4*cos(u*12))*r*.48*hit*(1-smooth((u-.8)*5));
   if(w>.25){
     const len=max(W,H)*ease((u-.29)*3.8);
     c.globalCompositeOperation='lighter';
     c.fillStyle=grad(c,0,-w,0,w,['#336dff00','#496aff72','#65d4ffbd','#fffafd','#e2b7ffc2','#8442ff57','#305bff00']);
     c.fillRect(-r*.45,-w,len,2*w);
     for(let j=-3;j<=3;j++)line(c,-r*.65,j*w*.34,len,j*w*(.35+.1*sin(u*5+j)),j?ice+'7a':white,j?1.2:3);
     for(let j=0;j<23;j++){const i=j*6;const x=len*((particles[i]+u*1.9)%1),y=(particles[i+1]-.5)*w*3;line(c,x,y,x+41+particles[i+2]*62,y,j%2?gold:ice,1.2)}
   }
   c.restore();star(x,y,130*f);glow('lilac',x,y,r*2,.72)
 }
 function scene(job,u){
   const k=job.key,night=k==='bloom'||k==='bury',solar=k==='dawn',blue=k==='blue',big=solar||blue||k==='bloom'||k==='stars';
   const narrow=W/H<1.22,mid=narrow?H*.34:H*.46;
   const x=narrow?W*.34:W*.29,y=mid,r=min(H*(narrow?.22:.336),W*.211),fx=narrow?W*.646:W*.672,fy=narrow?H*.538:H*.43;
   const tint=colors[k],f=ease(u*2.6),gl=night?'lilac':solar?'sun':job.look==='garden'?'rose':'cold';
   const n=12+L*9,showParticles=window.__WSS_PARTICLES!==false;
   const size=min(H*(narrow?.87:blue?1.22:k==='fall'?1.17:k==='stars'?.99:1.11),W*(narrow?1.02:.64)),v=job.twin?unit(u*1.48):u;
   const phase=blue?(job.fail?smooth(u*1.4):smooth(u/.44)*(1-smooth((u-.44)/.48))):0;
   c.lineCap='round';c.lineJoin='round';
   glow(gl,x,y,r*4,.43);glow(night?'lilac':'blue',fx,fy,r*3.7,.66);
   if(solar)glow('sun',W*.43,mid,r*5,.86,r*2.3);
   if(night)shards(fx,fy,r*1.4,smooth(u*1.64));
   if((k==='stars'||k==='dream'||k==='bloom')&&showParticles){
     const drift=k==='bloom'?smooth(u*1.48):k==='stars'?-smooth(u*3):.06*sin(u*pi);
     c.save();c.globalAlpha*=.75-.54*smooth((u-.58)*2.2);
     for(let i=0;i<4;i++){
       let ax=0,ay=0;
       for(let j=0;j<7;j++){
         const id=6*(i*7+j),v=i*pi*.5+j*.21-.63+u*.18;
         const rad=r*(1.42+.49*particles[id+1])*(1+drift*(.55+.41*particles[id]));
         const X=fx+cos(v)*rad,Y=fy+sin(v)*rad*.71;
         if(j)line(c,ax,ay,X,Y,j%2?ice+'68':gold+'6b',.9);
         star(X,Y,j%3===0?24:10,.95,j%2?'sun':'cold');ax=X;ay=Y
       }
     }
     c.restore()
   }
   for(let j=0;j<(showParticles?65+L*31:20);j++){
     const i=j*6,q=particles[i],z=particles[i+1],X=(q*W+u*26*(1+particles[i+3]))%W,Y=z*H-11*u;
     if(j%11===0)star(X,Y,8+19*particles[i+2],.4+.6*sin(4*u+j)**2,j%2?'sun':gl);
     else{c.fillStyle=j%2?ice+'92':gold+'be';c.fillRect(X,Y,1+particles[i+2]*1.6,1+particles[i+2]*1.6)}
   }
   for(let j=0;j<3;j++){
     c.beginPath();c.moveTo(-12,H*(.65+.03*j));
     c.bezierCurveTo(W*.4,H*(.18+.09*j+sin(u*3)*.08),W*.54,H*(1.02-.01*j),W+10,H*(.2+.045*j));
     c.lineWidth=j===2?1.4:.75;c.strokeStyle=(j===0?gold:tint)+'87';c.stroke()
   }
   if(job.look==='glass')blit('halo',fx,fy,r*2.77,r*2.77,-u*.65,.6);
   if(k==='dream'||blue||k==='stars'||solar){
     blit('halo',x,y,r*2.39,r*2.39,u*.74,.85);
     ellipse(x,y,r*1.06,r*1.06,0,gold+'af',1.15);
     orbit(x,y,r*1.7,u*3.6,ice,-.54)
   }
   if(k==='moon'||job.twin)moon(fx,fy,r*.92,job.twin?unit((u-.32)*1.7):u);
   if(k==='ember'){
     c.save();c.globalCompositeOperation='lighter';
     for(let i=0;i<n;i++){
       const t=(particles[i]+u*1.52)%1,ang=i*2.4+sin(u*4)*.2;
       const rad=r*(.38+t*.9);
       blit('flame',fx+cos(ang)*rad,fy+sin(ang)*rad-r*.24*t,r*.54,r*(.7+t),ang+pi*.5+.23*sin(5*u+i),sin(t*pi)*.88)
     }c.restore()
   }
   if(k==='dawn'||job.look==='garden'){
     for(let i=0;i<(solar?14:7);i++){
       const tx=(i+.5)*W/(solar?14:7),ty=H*(.67+.13*sin(i*2.28)-.1*f);
       flower(tx,ty,(.12+particles[i*6]*.33)*r,solar?'ivory':'petal',u*1.55-i*.024,i+u*.2,1)
     }
   }
   const wake=blue?1-phase:1;
   const dx=x+(f-.7)*size*.035,dy=y-sin(u*pi)*size*.025;
   body(dx,dy,size*(.96+.045*f),phase);
   // The leading edge of the near orbit travels over the arm, never over the eyes.
   if(k==='dream'||blue||k==='fall'||solar||job.twin){
     orbit(dx,dy+r*.69,r*1.5,pi+u*3.8,solar?gold:ice,-.16);
     if(showParticles)rain(dx,dy+r*.45,r*1.45,k==='dawn'?'ivory':'feather',u,k==='dream'?13:7,'orbit')
   }
   if(k==='dream'){
     orbit(fx,fy,r,u*4.6,gold,.61);orbit(fx,fy,r*1.31,pi+u*4.6,ice,-.7);
     blit('feather',fx,fy,r*.93,r*1.15,-.3+u*.7);star(fx-.2*r,fy+.25*r,70)
   }else if(k==='blue'){
     if(showParticles)rain(x+r*.71,y,r*1.39,'ice',phase*.9,n*2,'burst');
     for(let j=0;j<3;j++)orbit(x+.28*r,y+r*(.25+j*.3-.51*phase),r*(1.2-.14*j),j+u*6,ice,.12*j);
     glow('cold',x,y,r*2,phase*.6);
     if(!job.fail)star(x+size*.12,y+r*.69,135*smooth((u-.52)*4),wake)
   }else if(k==='stars'){beam(fx-r*.43,fy+r*.17,r,u)}
   else if(k==='dawn'||k==='bloom'){
     flower(fx,fy,r*1.02,solar?'ivory':'night',u*1.54,.17+u*.56,3);
     if(solar){for(let j=0;j<7;j++){const tx=j*W/6;glow('sun',tx,H*.55,r*.32,.28,r*4)}}
     else{for(let j=0;j<5;j++)lightning(fx,fy,fx+r*1.56*cos(j*1.24+u*.07),fy+r*1.56*sin(j*1.24+u*.07),j, purple)}
     if(showParticles)rain(fx,fy,r*1.83,solar?'ivory':'night',u*.72,n,'burst')
   }else {
     if(k==='fall'&&showParticles){rain(W*.5,H*.41,W*.56,'feather',v,n,'fall');rain(fx,fy,r*1.36,'petal',v,n,'burst')}
     if(k==='sleep'){iceGuard(x,y,r*1.12,v);iceGuard(fx,fy,r*.79,v);blit('ice',fx,fy,r*.54,r*.97,.12*sin(v*4))}
     if(k==='ember')flower(fx,fy,r*1.1,'ice',v,.4*sin(v*3),3);
     if(k==='bury'||k==='moon'||job.twin&&u>.35){
       const purpleStrike=k==='bury'&&(!job.twin||u<.64);
       const t=job.twin&&!purpleStrike?unit((u-.35)/.65):v;
       const X=fx+r*(k==='moon'?.21:0);
       c.save();c.globalAlpha*=smooth(t*4)*(.82+.18*sin(10*t));
       for(let i=0;i<3;i++)lightning(X,fy,X+r*(i-1.15)*1.2,i===2?H:0,i+sin(t*7)*.21,purpleStrike?purple:ice);c.restore();
       flower(X,fy,r*(purpleStrike?.93:.7),purpleStrike?'night':'petal',t*1.54,.5*t,3);
       if(showParticles)rain(X,fy,r*1.49,purpleStrike?'night':'petal',t,n,'burst')
     }
   }
   if(job.hp<4){
     const tint=job.hp===3?ice:job.hp===2?purple:job.hp===1?pink:gold;
     ellipse(x,y,r*1.09,r*1.09,0,tint,2,-pi*.9,u*1.3+.4);
     for(let i=0;i<4-job.hp;i++)star(x+r*1.09*cos(i*.25+.1),y+r*1.09*sin(i*.25+.1),20+i*8,1,job.hp===1?'rose':'cold')
   }
 }
 let stage,canvas,head,cap,meta,rail,bar,running=null,ticket=0,finishTimer=0,gainTimer=0,gainNode=null,returnTo=null;
 const view=()=>typeof G!=='undefined'?G:null;
 const timeFor=k=>['stars','blue','dawn'].includes(k)?k:k==='bloom'?'dawn':k==='twin'?'twin':'normal';
 function init(){
   if(stage)return;
   stage=D.createElement('div');stage.id='origin-stage136';stage.setAttribute('data-ink-off','');stage.setAttribute('data-no-org-sign','');
   stage.innerHTML='<div class="curtain136"><canvas aria-hidden="true"></canvas><section><small></small><h2></h2><p></p></section></div><div class="control136"><button type="button" aria-label="重播">重播</button><input type="range" min="0" max="1000" step="1" value="0" aria-label="查看演出进度"><button type="button" aria-label="关闭演出">返回 ×</button></div>';
   canvas=stage.querySelector('canvas');c=canvas.getContext('2d',{alpha:true});
   head=stage.querySelector('h2');meta=stage.querySelector('small');cap=stage.querySelector('p');
   bar=stage.querySelector('.control136');rail=bar.querySelector('input');
   bar.firstElementChild.onclick=()=>{if(running){clearTimeout(finishTimer);running.start=null;M.cancel(ticket);ticket=M.frame(tick)}};
   bar.lastElementChild.onclick=()=>stop();
   rail.oninput=()=>{if(!running)return;M.cancel(ticket);ticket=0;clearTimeout(finishTimer);paint(+rail.value/1000,true)};
   stage.onclick=e=>{if(running?.demo&&!bar.contains(e.target))stop()};
   canvas.addEventListener('contextlost',()=>stop())
 }
 // The combat scheduler never awaits this visual lane. Stretch the bloom
 // around its midpoint, with one coalesced follow-up even during bursts.
 const spans136={normal:[1200,1600],twin:[1750,2250],blue:[1600,2100],stars:[2400,3000],dawn:[2800,3500]};
 const span136=key=>spans136[timeFor(key)][M.mode==='full'?1:0];
 let pending136=null;
 function finish136(job){
   if(running!==job)return;
   const next=pending136;
   stop(false);
   if(next&&view()===job.game&&!job.game?.over&&!D.hidden&&!by('battle-screen')?.classList.contains('hidden'))show(next.key,next.caption,next.opts)
 }
 function stop(restore=true){
   pending136=null;
   M.cancel(ticket);ticket=0;clearTimeout(finishTimer);
   if(!running)return;
   stage.remove();running=null;bar.hidden=true;
   if(c){c.resetTransform();c.clearRect(0,0,canvas.width,canvas.height)}
   if(restore&&returnTo?.isConnected)returnTo.focus({preventScroll:true});returnTo=null
 }
 function paint(u,hold=false){
   const j=running;if(!j)return;
   if(j.demo)rail.value=String(Math.round(u*1000));
   const alpha=(j.enter+(1-j.enter)*unit(u*12))*unit((1-u)*7);
   stage.firstElementChild.style.opacity=String(hold?1:alpha);
   if(!c||j.still)return;
   c.resetTransform();c.clearRect(0,0,canvas.width,canvas.height);
   c.setTransform(canvas.width/W,0,0,canvas.height/H,0,0);
   T=u;L=j.level;
   c.save();try{scene(j,u)}finally{c.restore()}
 }
 function tick(t){
   ticket=0;const j=running;
   if(!j)return;
   if(D.hidden||!stage.isConnected||!j.demo&&(view()!==j.game||by('battle-screen')?.classList.contains('hidden')))return stop(false);
   if(j.start===null)j.start=t;
   const u=unit((t-j.start)/j.len);
   if(u>=1){
     if(!j.demo)return finish136(j);
     paint(.72,true);return
   }
   try{paint(j.still?.63:u+.078*Math.sin(2*Math.PI*u),j.still)}catch(e){stop(false);throw e}
   ticket=M.frame(tick)
 }
 function show(key,caption,opts={}){
   const demo=!!opts.demo;
   if(D.hidden||!demo&&M.fast())return;
   const weight=key==='bloom'||key==='dawn'?5:key==='blue'?4:key==='stars'?3:opts.twin?2:1;
   if(!demo&&running){
     if(running.demo)return;
     if(running.game===view()){
       if(weight>=4&&running.weight<weight){
         pending136=null // A fatal hit or limited resurrection takes priority.
       }else if(!M.small()){
         if(!pending136||weight>=pending136.weight)pending136={key,caption,opts,weight};
         return
       }else if(running.weight>weight)return;
     }
   }
   const same=running?.game===view()&&!demo&&!running?.demo;
   if(same){M.cancel(ticket);clearTimeout(finishTimer)}else stop(false);
   init();
   const still=!demo&&(M.small()||!!PROFILE?.lowFx);
   if(!still){prepare();if(!portrait)warm()}
   const w=innerWidth,h=innerHeight,portraitMode=w/h<.83;
   const cw=min(w,Math.round(h*2.95)),ch=min(Math.round(h*(demo?.88:portraitMode?.64:weight>=3?.67:.5)),Math.round(cw*(portraitMode?1.43:.55)));
   const ratio=min(devicePixelRatio||1,sqrt((M.tier()>=2?1250000:635000)/max(1,cw*ch)),1.6);
   W=portraitMode?670:1200;H=W*ch/cw;
   M.fit(canvas,still?1:Math.round(cw*ratio),still?1:Math.round(ch*ratio));
   const name=opts.twin?'twin':key;
   const len=still?M.duration(timeFor(name)):span136(name);
   const job=running={level:M.tier(),enter:same?Number(stage.firstElementChild.style.opacity)||0:0,game:view(),key,weight,len,look:opts.look,fail:opts.fail,still,demo,twin:!!opts.twin,hp:opts.hp??4,start:null};
   stage.dataset.demo=demo?'1':'0';stage.dataset.still=still?'1':'0';stage.dataset.skill=key;
   stage.style.setProperty('--tint',colors[key]);stage.style.setProperty('--cw',cw+'px');stage.style.setProperty('--ch',ch+'px');
   stage.firstElementChild.style.opacity=String(job.enter);bar.hidden=!demo;
   meta.textContent=(opts.twin?'双绽  /  ': 'JINX   /   ')+subs[name];
   head.textContent=titles[key];cap.textContent=caption||'';
   const parent=opts.button?.closest('dialog[open]')||D.body;
   if(stage.parentNode!==parent)parent.append(stage);
   if(demo){
     returnTo=opts.button;bar.firstElementChild.focus({preventScroll:true});
     if(M.still()){paint(.64,true);return}
   }else finishTimer=setTimeout(()=>{if(running===job)finish136(job)},len+180);
   ticket=M.frame(tick)
 }
 function play(k,a,t,o,look){
   if(k==='gain'){
     if(M.fast()||D.hidden)return;
     const gain=by('dream136');
     if(!gain||view()?.players?.[getHumanViewIdx()]!==a)return;
     const tag=gain.querySelector('.plume136');if(!tag)return;
     clearTimeout(gainTimer);gainNode=tag;
     tag.textContent='+'+o.n+' 羽';tag.hidden=false;
     if(!M.small())tag.animate([{opacity:.6,transform:'translateY(3px)'},{opacity:1,offset:.32},{opacity:0,transform:'translateY(-12px)'}],150);
     gainTimer=setTimeout(()=>{tag.hidden=true;gainNode=null},150);return
   }
   const key=k==='rain'?o.mode:k==='dawn'&&o.formName==='绝绽'?'bloom':k;
   const txt=k==='rain'?o.modeName+(o.inTwin?'  ·  月下花信':''):k==='dream'?o.n+' 羽  ·  摸 '+o.draw+' 牌':
      k==='moon'?o.n+' 雷伤  ·  摸 '+o.draw+' 牌':k==='stars'?o.petals+' 羽  ·  '+o.n+' 穿甲伤  ·  '+o.bonusLabel:
      k==='dawn'?o.formName+'  ·  回至 '+o.n+' 血':o.ok?(o.selfLoss?'主动失重  ·  复归 1 血':'复归 1 血'):'判定未通过  ·  濒死';
   if(o.mode==='fall'&&a.hp<=0)return;
   show(key,txt,{twin:o.inTwin||o.mode==='bury',look,hp:k==='blue'?0:max(0,a.hp),fail:k==='blue'&&!o.ok})
 }
 function gallery(root,wardrobe,look){
   warm();
   const box=D.createElement('section');box.className='org-gallery gallery136';
   box.innerHTML='<header>初梦浮光 · 招式预览</header><div></div>';
   for(const k of ['dream','moon','fall','sleep','bury','ember','stars','dawn','bloom','blue','twin']){
     const b=D.createElement('button');b.type='button';b.dataset.origin=k;
     b.style.setProperty('--accent',colors[k]);
     b.textContent=k==='bloom'?'花开 · 绝绽':k==='dawn'?'花开 · 新生':titles[k];
     b.setAttribute('aria-label','预览'+b.textContent);
     b.onclick=()=>{
       const len=span136(k);
       show(k==='twin'?'ember':k,(k==='twin'?'花烬  ×  月下花信  ·  ':'')+(len/1000).toFixed(2)+' 秒',{demo:true,look:look(),button:b,twin:k==='twin',hp:k==='blue'?0:2})
     };
     box.lastElementChild.append(b)
   }
   wardrobe(box);root.firstElementChild.after(box)
 }
 function details(h,root){
   root.dataset.hero136=String(h.id);
   const art=root.querySelector('.wss-detail-portrait');
   if(!art)return;
   const el=art.querySelector('img');
   art.setAttribute('role','button');art.setAttribute('tabindex','0');art.setAttribute('aria-label','放大'+h.n+'原画');
   art.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();art.click()}};
   art.replaceChildren(el);el.loading='eager';
   if(h.id===2177&&!h.customPortraitUrl){
     M.texture(fullURL,im=>{if(im&&el.isConnected&&root.dataset.hero136==='2177')el.src=im.src})
   }
 }
 let own=null,stamp='';
 function hud(p){
   let node=by('dream136');
   const isOrigin=p?.hero?.id===2177||p?.subHero?.id===2177;
   if(!isOrigin||!p?.alive||view()?.over){
     node?.remove();own=null;stamp='';return
   }
   if(!node){
     node=D.createElement('button');node.id='dream136';node.type='button';node.setAttribute('data-ink-off','');
     node.innerHTML='<b></b><span></span><strong></strong><em></em><i></i><small hidden class="plume136"></small>';
     by('player-hand-label').after(node);
     node.onclick=()=>{if(own)openHeroModal(2177)};
     stamp='';warm()
   }
   own=p;const h=min(4,max(0,p.hp)),m=p.customMarks?.origin_dream||0,u=p.ultState?.origin_stars,q=u?.charge||0,cd=u?.cd||0;
   const lost=max(0,p.maxHp-max(0,p.hp));
   const bonus=p.hp<=0?'濒死':lost>=5?'孤光 · 双技独立':lost>=4?'星轨 · 无限距':lost>=3?'萤火 · 首羽 +1':'已损 '+lost;
   const twin=p.twin134?'双绽就绪':'双绽未就绪',sig=[h,m,q,cd,bonus,twin].join('/');
   if(stamp===sig)return;
   stamp=sig;node.dataset.hp136=h;
   node.children[0].textContent='梦羽 '+m+'/8';
   node.children[1].textContent=bonus;
   node.children[2].textContent=twin;
   node.children[3].textContent=q+'%'+(cd?' · 冷却 '+cd:'');
   node.children[4].style.transform='scaleX('+unit(q/100)+')';
   const info='梦羽 '+m+'/8　'+bonus+'　'+twin+'　充能 '+q+'/100　冷却 '+cd+'　点按查看技能';
   node.setAttribute('aria-label',info)
 }
 function reset(why){
   stop(false);clearTimeout(gainTimer);if(gainNode)gainNode.hidden=true;gainNode=null;
   if(why==='match'){own=null;by('dream136')?.remove();stamp=''}
   if(why==='page'||why==='hide'){
     if(canvas)canvas.width=canvas.height=1;
     atlas=portrait=null;requested=false
   }
 }
 D.addEventListener('keydown',e=>{if(running?.demo&&e.key==='Escape'){e.stopImmediatePropagation();e.preventDefault();stop()}},true);
 addEventListener('resize',()=>stop(false));M.onClear(reset);
 D.addEventListener('visibilitychange',()=>{if(!D.hidden&&(by('dream136')||by('hero-modal-body')?.dataset.hero136==='2177'))warm()});
 return Object.freeze({details,gallery,play,warm,hud,stop,stats:()=>({skill:running?.key||'',waiting:pending136?.key||'',duration:running?.len||0,ready:!!portrait,frame:!!ticket,paths:paths.size})})
})();
