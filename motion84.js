/* 万界狂想曲 · 双十英姿  |  动作控制，坐标与上传的双人立绘一致 */
window.WSSMotion84=(()=>{'use strict';

const bones=window.WSSBones84,images=[],tau=Math.PI*2;
const names='金克丝 凯特琳 亚索 艾瑞莉娅 德莱厄斯 斯维因 阿狸 艾希 卡特琳娜 拉克丝 蔚 艾克 劫 阿卡丽 盖伦 李青 锐雯 烬 乐芙兰 娜美'.split(' ');
const tones=['#ff6ca2','#66cdff','#a6f4ff','#60e4ff','#ff4d45','#ee3e59','#6deaff','#8fcaff','#ff4545','#ffe08c','#87dfff','#00ffde','#c8b5ff','#adff6c','#ffc469','#ffd376','#8affb8','#ff8556','#dc9aff','#69dcff'];
const poses=['待机','跑动','普攻','闪身','受击','绝技','倒地','胜利','秘技','凌空','格挡','流辉'];
const actionNames='双枪齐鸣 瞄准狙击 疾风斩 六刃回环 巨斧重劈 鸦群汲魂 灵珠回旋 寒冰射击 双刃交叉 星杖聚光 双拳连击 时光回摆 影镖飞旋 苦无突刺 大剑横扫 旋身踢 断剑斩击 终幕射击 魔链绽放 潮汐涌动'.split(' ');
const sin=Math.sin,cos=Math.cos,min=Math.min,max=Math.max;
const clamp=x=>max(0,min(1,x));
function load(i){
 if(!images[i]){const im=images[i]=new Image();im.src=window.WSSOffline84?.[i]||'ink/puppet84-'+i+'.webp'}
 return images[i];
}
async function ready(i){await load(i).decode()}
function arc(c,x,y,r,a,b,col,w){
 c.beginPath();c.arc(x,y,r,a,b);c.strokeStyle=col;c.lineWidth=w;c.stroke()
}
function star(c,x,y,r,col,n=4){
 c.save();c.translate(x,y);c.fillStyle=col;c.beginPath();
 for(let j=0;j<n*2;j++){const a=j*Math.PI/n,s=j%2?r*.29:r;c.lineTo(cos(a)*s,sin(a)*s)}
 c.closePath();c.fill();c.restore();
}
function sample(p,t){
 if(p===8){const age=t%1.75;return {...sample(0,t),special:age,cast:age}}
 if(p>=9&&p<=11){
  const age=t%[1.27,1.35,1.84][p-9],pose=sample(0,t);
  if(p===9)pose.air101=age;
  if(p===10)pose.parry101=age;
  if(p===11)pose.echo101=age;
  return pose
 }
 const cycle=p===-1?t%10.96:0;
 if(p===-1){
  if(cycle<.7)return sample(0,cycle);
  if(cycle<1.95)return sample(1,cycle-.7);
  if(cycle<2.95)return sample(2,cycle-1.95);
  if(cycle<3.45)return sample(3,cycle-2.95);
  if(cycle<4.55)return sample(5,cycle-3.45);
  if(cycle<6.05)return sample(8,cycle-4.55);
  if(cycle<7.32)return sample(9,cycle-6.05);
  if(cycle<8.67)return sample(10,cycle-7.32);
  if(cycle<10.51)return sample(11,cycle-8.67);
  return sample(7,cycle-10.51);
 }
 const a=t%[3,1.25,1,.85,1.1,1.5,2.25,2.2][p];
 return {t,walk:t*15,moving:p===1,attack:p===2?a:9,dash:p===3?a*0.58:9,hit:p===4?a:9,cast:p===5?a:9,fall:p===6?a:0,win:p===7?a:0};
}

// Weighted skeletal mesh. The same CPU rasterizer runs in mobile WebViews and the offline preview.
const textures=new Map(),buffers=new Map(),meshes100=new WeakMap();
// Fixed backing sizes share the mesh, texture and typed arrays for both lead actors.
const guardedHD101=new WeakSet();
function resHD101(request){
 if(!Number.isFinite(request)||request<=0)return 0;
 return request<416?384:request<464?448:request<504?480:request<552?528:request<608?576:request<666?640:request<706?692:720
}
function raster(c,img,rig,M,res,hd=false){
 const w=img.naturalWidth,h=img.naturalHeight,g=rig.grid,nx=Math.ceil(w/g)+1,ny=h/g+1;
 let tex=textures.get(img);
 if(!tex){
  // file: normally uses the already bundled offline84 textures. Never read a local file URL.
  if(hd&&(guardedHD101.has(img)||img.src.startsWith('file:'))){
   c.drawImage(img,rig.minX,0);return
  }
  let el=document.createElement('canvas');el.width=w;el.height=h;
  let context=el.getContext('2d',{willReadFrequently:true});context.drawImage(img,0,0);
  try{tex=new Uint32Array(context.getImageData(0,0,w,h).data.buffer)}
  catch(err){
   if(!hd||err.name!=='SecurityError')throw err;
   guardedHD101.add(img);c.drawImage(img,rig.minX,0);return
  }
  textures.set(img,tex);
  if(textures.size>4)textures.delete(textures.keys().next().value)
 }
 let store=buffers.get(res);
 if(!store){
  const el=document.createElement('canvas');el.width=el.height=res;
  const context=el.getContext('2d'),data=context.createImageData(res,res);
  store={context,data,pix:new Uint32Array(data.data.buffer),X:new Float32Array(4400),Y:new Float32Array(4400)};
  buffers.set(res,store)
 }
 const {context,data,pix,X,Y}=store;
 const k=res/1010,srcX=rig.minX-146,srcY=-121;
 // Cache occupied cells once per puppet, including a one-pixel border for bilinear sampling.
 let mesh=meshes100.get(img);
 if(!mesh){
  const cells=[],mask=new Uint8Array(nx*ny),active=[];
  for(let j=0;j<ny-1;j++)for(let l=0;l<nx-1;l++){
   const x0=max(0,l*g-1),y0=max(0,j*g-1),x1=min(w,(l+1)*g+2),y1=min(h,(j+1)*g+2);
   let ink=false;
   for(let yy=y0;!ink&&yy<y1;yy++)for(let xx=x0;xx<x1;xx++)if(tex[yy*w+xx]>>>24){ink=true;break}
   if(ink){
    const n=j*nx+l;cells.push(n,l*g,j*g);
    mask[n]=mask[n+1]=mask[n+nx]=mask[n+nx+1]=1
   }
  }
  for(let n=0;n<mask.length;n++)if(mask[n])active.push(n);
  mesh={cells,active};meshes100.set(img,mesh)
 }
 pix.fill(0);
 for(const n of mesh.active){const ix=n%nx,iy=(n/nx)|0;
  const x=ix*g+rig.minX,y=iy*g,row=rig.verts[n];
  let dx=0,dy=0,sum=0;
  for(let a=0;a<row.length;a+=2){
   const m=M[row[a]],f=row[a+1];sum+=f;
   dx+=f*(x*m.a+y*m.c+m.e);dy+=f*(x*m.b+y*m.d+m.f)
  }
  X[n]=(dx/sum-srcX)*k;Y[n]=(dy/sum-srcY)*k;
 }
 function tri(a,b,d,u,v,sgn){
  let x=X[a],y=Y[a],bx=X[b]-x,by=Y[b]-y,dx=X[d]-x,dy=Y[d]-y;
  const det=bx*dy-by*dx;if(det<.001)return;
  let x0=max(0,Math.ceil(min(x,X[b],X[d]))),x1=min(res-1,Math.floor(max(x,X[b],X[d])));
  let y0=max(0,Math.ceil(min(y,Y[b],Y[d]))),y1=min(res-1,Math.floor(max(y,Y[b],Y[d])));
  const du=dy/det,dv=-by/det,s=g*sgn;
  for(let j=y0;j<=y1;j++){
   let U=(x0-x)*du-(j-y)*dx/det,V=(x0-x)*dv+(j-y)*bx/det;
   for(let l=x0;l<=x1;l++,U+=du,V+=dv){
    if(U<-.0005||V<-.0005||U+V>1.0005)continue;
    const tx=u+U*s,ty=v+V*s;
    if(tx<0||ty<0||tx>=w-1||ty>=h-1)continue;
    let p=(ty|0)*w+(tx|0);
    if(res<180){pix[j*res+l]=tex[p];continue}
    let tl=tex[p],tr=tex[p+1],bl=tex[p+w],br=tex[p+w+1];
    if(!(tl|tr|bl|br))continue;
    const fx=tx-(tx|0),fy=ty-(ty|0),aa=(1-fx)*(1-fy),bb=fx*(1-fy),cc=fy*(1-fx),dd=fx*fy;
    const r=(tl&255)*aa+(tr&255)*bb+(bl&255)*cc+(br&255)*dd;
    const green=((tl>>8)&255)*aa+((tr>>8)&255)*bb+((bl>>8)&255)*cc+((br>>8)&255)*dd;
    const blue=((tl>>16)&255)*aa+((tr>>16)&255)*bb+((bl>>16)&255)*cc+((br>>16)&255)*dd;
    const alpha=(tl>>>24)*aa+(tr>>>24)*bb+(bl>>>24)*cc+(br>>>24)*dd;
    pix[j*res+l]=r|(green<<8)|(blue<<16)|(alpha<<24);
   }
  }
 }
 for(let j=0;j<mesh.cells.length;j+=3){
  const n=mesh.cells[j],u=mesh.cells[j+1],v=mesh.cells[j+2];
  tri(n,n+1,n+nx,u,v,1);
  tri(n+nx+1,n+nx,n+1,u+g,v+g,-1)
 }
 context.putImageData(data,0,0);c.drawImage(context.canvas,srcX,srcY,1010,1010)
}

// Individual follow-through, dominant side and inlaid heraldry.
const fling101=[1,-1,1,-1,-1,1,-1,1,-1,1,1,1,-1,1,-1,1,-1,-1,1,-1];
const crests101=[
 'M-18 -7L-6 -6L-1 -18L3 -6L16 -9L8 2L15 15L0 7L-15 13L-9 0Z',
 'M-12 0A12 12 0 1 0 12 0A12 12 0 1 0 -12 0M-18 0H-4M18 0H4M0 -18V-4M0 18V4',
 'M-18 1Q4 -17 17 -7Q20 2 6 -1Q-21 2 -10 10Q-3 16 15 4',
 'M0 15L-17 -10L-8 -5ZM0 15L17 -10L8 -5ZM0 -17L4 -4L0 7L-4 -4Z',
 'M-12 15L8 -14M-13 -14Q-4 -6 9 -13L17 -7Q3 3 -6 0Z',
 'M0 16L-17 -10L-6 -4L-9 -16L0 -7L10 -16L6 -4L17 -10Z',
 'M-8 -11Q-24 13 0 14Q22 14 10 -9Q9 6 0 7Q-6 1 0 -15Q-11 -12 -10 2',
 'M0 -17V17M-15 -8L15 8M-15 8L15 -8M-6 -13L0 -8L6 -13M-6 13L0 8L6 13',
 'M-16 -15L5 2L14 15L-3 3ZM16 -15L3 4L-15 15L-4 3Z',
 'M0 -17L4 -5L18 0L4 5L0 17L-4 5L-18 0L-4 -5Z',
 'M-16 -6L-7 -14H8L16 -6L10 11L0 16L-12 10ZM-6 -10V0M0 -10V0M6 -10V0M-8 5H6',
 'M-10 -15H10L2 0L10 15H-10L-2 0ZM-7 -10H7M-6 10H6',
 'M-15 -15L0 -7L15 -15L7 0L15 15L0 7L-15 15L-7 0ZM0 -6L6 0L0 6L-6 0Z',
 'M-16 14L-6 -5L16 -15L3 6ZM-9 -7L7 9',
 'M0 -17L5 -9V3H12V8H2V15H-2V8H-12V3H-5V-9Z',
 'M-17 -7L-7 -5L1 -15L5 -7L15 -10L9 -1L16 6L3 4L-3 15L-6 2Z',
 'M-11 16L-6 2L-14 -3H-2L7 -16L12 -12L8 1H2L5 9Z',
 'M0 0C-22 -20 19 -23 0 0C20 -22 23 19 0 0C22 20 -19 23 0 0C-20 22 -23 -19 0 0',
 'M0 -16L11 -2L0 12L-11 -2ZM-16 -8L-10 9L0 16L10 9L16 -8',
 'M-17 7Q-3 -16 10 -10Q19 -4 13 2Q9 -11 1 2Q-3 9 15 9Q2 17 -17 7Z'
].map(d=>new Path2D(d));
function crest101(c,i,x,y,r,col){
 c.save();c.translate(x,y);c.scale(r,r);
 const shape=crests101[i];
 c.fillStyle='#061529b3';c.fill(shape);
 c.strokeStyle=col;c.lineWidth=5;c.stroke(shape);
 c.strokeStyle='#fffae3';c.lineWidth=1.8;c.stroke(shape);c.restore()
}
// Split the orbit around the animated body, with near and far ribbons on opposite planes.
function ribbon101(c,t,side,bright,near,col,lite,i){
 c.save();c.scale(side,1);c.rotate(-.25);
 const phase=t*5.1,base=near?0:Math.PI,r=225+80*bright;
 c.globalAlpha*=bright*(near?.84:.58);
 c.beginPath();
 for(let k=0;k<=12;k++){
  const a=base+k*Math.PI/12;
  c.lineTo(r*cos(a),sin(a)*(100+32*bright)+20*sin(3*a+phase))
 }
 const hue=near?col:'#fff0b8';
 c.strokeStyle=hue+'76';c.lineWidth=19;c.stroke();
 c.strokeStyle=hue;c.lineWidth=6;c.stroke();
 c.strokeStyle='#fff9e2';c.lineWidth=2;c.stroke();
 const count=lite?2:5;
 for(let j=0;j<count;j++){
  const a=(phase+j*tau/count)%tau;
  if((sin(a)>0)!==near)continue;
  const x=r*cos(a),y=sin(a)*(100+32*bright)+20*sin(3*a+phase);
  if(!lite&&j===0)crest101(c,i,x,y,1.4,col);
  else star(c,x,y,11+8*bright,j%2?col:'#fffbda')
 }
 c.restore()
}
function draw(c,i,x,y,height,s,dir=0,glint=false){
 const img=load(i);if(!img.naturalWidth){window.WSSLand88?.ghost(c,x,y,height*.245,tones[i],true,s.t);return}
 const {cx,hip,neck,floor,parts,facing}=bones[i],col=glint?'#ffdb87':tones[i];
 const t=s.t,step=s.walk||0,run=s.stride??(s.moving?1:0);
 const pulse=(age,start,duration)=>sin(Math.PI*clamp(((age??5)-start)/duration))**2;
 const pivoting=pulse(s.turn,0,.23),brake=pulse(s.brake,0,.29);
 // Explicit preview tracks or live game cues only. Film cuts keep their authored timing.
 const game101=!s.film&&s.stride!==undefined&&s.special!==undefined;
 const hand101=fling101[i],side101=hand101*facing;
 const airAge=s.air101??(game101?s.dash*1.58:5);
 const blockAge=s.parry101??(game101?s.hit*1.42:5);
 const echoAge=s.echo101??(game101?s.cast-.22:5);
 const block=pulse(blockAge,.01,.67),counter=pulse(blockAge,.44,.44);
 const crouch=pulse(airAge,0,.25),jump=pulse(airAge,.115,.62)*(1-block);
 const land=pulse(airAge,.62,.32),fan=pulse(echoAge,.04,1.43)*(1-block)*(1-jump);
 const drift=pulse(echoAge,.32,.48),returning=pulse(echoAge,.77,.53);
 const landing=pulse(s.dash,.14,.28)+pulse(s.cast,.67,.4);
 const settle=pulse(s.attack,.31,.245),follow=pulse(s.attack,.10,.28)*(s.combo?-1:1);
 const gesture=1-clamp(run+Math.max(0,1-s.attack)+Math.max(0,1-s.cast));
 const idle=gesture*pulse((t+i*.67)%5.8,3.7,1.48);
 const swing=(sin(step)+.068*sin(3*step))*run,hop=(1-cos(2*step-.26))*.5*run;
 const coil=pulse(s.special,0,.27),snap=pulse(s.special,.17,.34),recover=pulse(s.special,.42,.39);
 const echo=pulse(s.special,.32,.34),strideLean=.021*sin(step-.45)*run;
 const style=[0,0,1,2,1,2,2,0,1,2,3,1,3,3,1,3,1,0,2,2][i];
 const attack=clamp(s.attack/.46),hit=sin(Math.PI*clamp(s.hit/.28)),dash=sin(Math.PI*clamp(s.dash/.22));
 const cast=clamp(s.cast/.94),power=sin(Math.PI*cast),impact=sin(Math.PI*clamp((cast-.24)/.58));
 const win=s.win?sin(s.win*8):0,cheer=s.win?min(1,s.win*5):0;
 const down=clamp((s.fall||0)*1.9),breath=sin(t*3.4+i*.6);
 const u=sin(Math.PI*clamp(attack/.32)),v=sin(Math.PI*clamp((attack-.22)/.78));
 const force=v+.96*impact,prep=u+power*.54;
 const recoil=sin(Math.PI*clamp(s.attack/.18))+impact;
 const melee=[2,4,8,11,14,15,16].includes(i),gun=[0,1,17].includes(i),float=[3,6,18,19].includes(i);
 const lean=(.136*crouch-.093*jump+.106*land-.125*block+.123*counter+hand101*(.107*drift-.09*returning)+.058*settle-.079*brake+.06*pivoting+run*.092+strideLean+.095*snap-.083*coil-.046*recover+dash*.25-hit*.19+(melee?.15*force-.104*prep:-recoil*.055)+breath*.009)*facing;
 const lift=jump*(game101?56:94)-26*crouch-24*land-19*block+20*counter+fan*24+hop*27-5*run*cos(2*step)-23*coil+snap*(style===2?42:16)-17*recover-landing*22-brake*14-pivoting*12+(float?12+9*sin(t*4):0)+power*(melee?62:38)+cheer*(20+win*19)+dash*28;
 const bx=facing*(-18*crouch+33*jump+13*land-24*block+25*counter)+side101*18*(returning-drift)+(melee?force*29-prep*13:gun?-recoil*17:0)*facing+(snap*(style===0?-20:22)-13*coil)*facing;
 const scale=height/678;
 c.save();c.translate(x,y);c.scale(scale*(dir&&dir!==facing?-1:1),scale);c.lineJoin='round';c.lineCap='round';
 c.save();c.fillStyle='#0810215c';c.beginPath();c.ellipse(0,301,166-lift*.46,19,0,0,tau);c.fill();c.restore();
 if(jump+land>.03){
  c.save();c.globalAlpha*=clamp(jump+land);c.scale(facing,1);
  for(let j=0;j<(s.lite?1:3);j++){
   c.beginPath();c.moveTo(-296-j*18,273-j*9);
   c.quadraticCurveTo(-129,237-j*26,-19+j*15,268-154*jump);
   c.strokeStyle=j===1?'#ffe9bc':col;c.lineWidth=10-j*3;c.stroke()
  }
  if(land>.02){
   c.globalAlpha=land*.82;c.scale(1,.15);
   arc(c,0,1980,154+132*clamp((airAge-.62)/.32),0,tau,col,8)
  }
  c.restore()
 }
 if(power>.005||glint){
  c.save();c.scale(1,.35);c.globalAlpha=.52*(power+Number(glint)*.4);
  arc(c,0,805,226+power*71,t*tau,t*tau+tau*.8,col,8);
  arc(c,0,805,239+power*76,-t*tau,-t*tau+tau*.8,'#fff2be',4);c.restore()
 }
 if(dash>.02){
  for(let j=0;j<11;j++){c.fillStyle=col;c.globalAlpha=dash*(j%3+1)*.2;c.fillRect(-facing*(220+27*(j%5)),j*34-168,facing*(177+117*dash),5)}
  c.globalAlpha=1
 }
 c.translate(0,down*64);c.rotate(-facing*down*1.38);
 if(down>0){c.scale(1-.12*down,1-.12*down);c.globalAlpha=1-.47*down}
 c.translate(-cx+bx,296-floor-lift);
 function pivot(ax,ay,angle,dx=0,dy=0){c.translate(ax+dx,ay+dy);c.rotate(angle);c.translate(-ax,-ay)}
 const rootInv=c.getTransform().inverse(),transforms={};
 function part(key,angle=0,dx=0,dy=0){
  if(!parts[key])return;
  const [ax,ay]=parts[key];
  c.save();pivot(ax,ay,angle,dx,dy);transforms[key]=rootInv.multiply(c.getTransform());c.restore();
 }
 function leg(key,sign){
  const p=parts[key];if(!p)return;
  const forward=sign*swing,fold=run*(.15+.85*max(0,-sign*cos(step-.25))**1.35),kick=i===15&&key==='R';
  const lead=sign===hand101;
  const thigh=-facing*(jump*(lead?.57:-.26)+.21*(crouch+land)+block*(lead?.24:-.06)+.09*counter*sign+.1*fan*sign+.09*landing+.13*brake+.1*pivoting+.395*forward+.19*fold+.12*coil+.095*sign*snap+.16*dash+.12*power)+(kick?.2*prep-.22*force:0);
  const shin=facing*(jump*(lead?.37:.51)+.36*(crouch+land)+.24*block+.08*fan+.18*landing+.2*brake+.14*pivoting+.54*fold+.18*coil+.085*recover+.15*dash+.15*power)+(kick?.3*prep-.26*force:0);
  c.save();pivot(p[0],p[1],thigh,sign*run*5*cos(step),-(lead?22:14)*jump-8*fold+4*run*max(0,sign*cos(step)));part(key);part(key+'2',shin);c.restore()
 }
 function upper(){
  const a=sin(step-.18)*run*.226,wind=-.12*jump+.076*land-.08*counter+.1*side101*(returning-drift)+.041*run*sin(step*2-.8)-.09*echo+.074*recover+sin(t*4)*.028-.078*run-.17*dash+.081*settle-.10*pivoting+.048*sin(step-.46)*run;
  part('D',wind+power*.09,0,breath*4);part('E',-wind*.9+cos(t*3)*.02,0,-breath*3);
  if(i===19)part('T',.17*jump-.1*land+.13*drift-.09*block+sin(t*(run?9:4))*.17+.22*power-.2*dash,6*sin(t*4),4*breath);
  part('body');
  const nod=facing*(.072*block-.067*counter+.058*jump+.05*land)+side101*(.08*returning-.064*drift)+.04*coil-.058*echo+.033*recover+breath*.025+.064*idle-.069*landing-.042*brake+.032*follow-lean*.5+hit*.14-facing*(cheer*.09+power*.09)+hop*.06;
  part('H',nod,0,breath*3+hit*3);
  const arm=i===10?.032:i===6?.064:.02;
  let A=sin(3*t+i)*arm+a*.66,B=-cos(t*3+i)*arm-a*.66,W=0;
  let ax=0,ay=0,bx=0,by=0,wx=0,wy=0;
  switch(i){
   case 0:A-=recoil*.18;B-=recoil*.17;bx=-17*recoil;ay=-12*recoil;A+=power*.14;break;
   case 1:A=-.038*breath-.073*recoil-.12*power+hop*.045;ax=-24*recoil;break;
   case 2:W=-.37*prep+.52*force;A+=W*.22;B-=W*.17;wx=force*17;break;
   case 3:A+=.25*prep-.23*force;B-=.24*prep-.16*force;ay=by=-power*19;break;
   case 4:W=-.49*force+.24*prep;A+=.16*force;wy=16*force;wx=-20*force;break;
   case 5:B-=.26*prep;bx=force*21;by=-20*power;A+=power*.12;break;
   case 6:A+=.23*prep-.08*force;B-=power*.24;ax=-15*force;break;
   case 7:B=-.042*breath-.12*force;A=-.06*prep;ax=-23*prep+9*force;bx=7*prep;break;
   case 8:A+=.59*force-.27*prep;B+=.55*force-.4*prep;break;
   case 9:B-=.26*prep-.38*force;by=-16*power;A+=.22*power;break;
   case 10:bx=43*force-19*prep;by=-12*force;ax=-24*prep;ay=-17*prep;A+=.14*prep;B-=.13*force;break;
   case 11:W=.52*force-.28*prep;A+=W*.35;wx=14*force;break;
   case 12:B-=.21*prep-.14*force;A+=.3*power;bx=21*force;break;
   case 13:A+=.44*force-.32*prep;B-=.17*prep;bx=24*force;break;
   case 14:W=.63*force-.38*prep;A+=W*.11;B+=W*.15;wy=11*force;break;
   case 15:A+=.25*prep;B-=.23*force;break;
   case 16:W=.62*force-.32*prep;A+=W*.12;wx=-18*force;break;
   case 17:B=-.13*recoil-.085*power+.031*breath;bx=-16*recoil;A+=.22*power;break;
   case 18:W=-.31*force+.24*prep;A+=W*.4;B-=.27*power;break;
   case 19:W=-.32*force+.19*prep;A+=W*.3;B-=.18*power;break;
  }
  // Alternate follow-through, reset the guard and settle the weapon.
  A+=.078*follow+.065*idle-.08*brake;B-=.074*follow+.055*idle-.061*pivoting;
  W+=.095*follow+.062*settle-.09*landing;
  ay+=13*landing-15*idle-8*settle;by+=12*landing+10*idle-9*settle;
  if(style===0){ax-=21*snap;bx-=16*echo;A+=.12*coil-.11*snap;B-=.105*echo;W-=.19*snap}
  if(style===1){W+=.27*coil-.36*snap+.19*echo;A+=.18*coil-.16*snap;B-=.15*echo;wy-=15*coil}
  if(style===2){A+=.17*coil-.31*snap;B-=.19*coil-.29*echo;ay-=29*snap;by-=24*echo;W+=.19*snap}
  if(style===3){ax+=23*snap-13*coil;bx+=32*echo;A+=.21*snap-.12*recover;B-=.23*echo}
  const guard=block*.27-counter*.17,spread=jump*.19-land*.11;
  A+=guard+spread;B-=guard+spread;
  ay-=block*21+jump*14;by-=block*24+jump*17;
  W+=side101*(guard*1.1-.21*jump+.16*land);
  wx+=facing*(counter*22-block*14);
  const cross=drift-returning,flare=fan*.155;
  switch(style){
   case 0:A+=flare+.15*cross;B-=flare-.17*cross;ax-=16*drift;bx+=16*returning;break;
   case 1:W+=hand101*(.33*cross-.11*fan);A+=.12*cross;wy-=fan*24;B-=flare;break;
   case 2:A+=flare+.13*cross;B-=flare+.13*cross;ay-=drift*25;by-=returning*25;W-=.2*cross;break;
   case 3:ax+=29*drift;bx+=29*returning;A+=.15*drift;B-=.16*returning;break
  }
  if(i===15){ax+=12*jump;A+=.17*jump}
  if(i===1){ay-=fan*15;A-=.06*block}
  if(i===6)by-=21*counter;
  if(i===17)B+=.135*returning;
  part('B',B*.76-.095*cheer,bx*.68,by*.75);part('A',A*.76+.095*cheer,ax*.72,ay*.75);part('W',W*.45+.074*cheer+.018*breath,wx,wy);
  const fade=gun?.08+.92*recoil:.38+.12*breath+.61*force+.5*power;
  if(i===3){
   for(let k of ['f','g','v'])part(k,sin(t*2.5)*.065+.083*force,0,0,.94)
  }else if(i===5){part('f',sin(t*3)*.15,-13*sin(3*t),cos(t*4)*23);part('g',cos(t*3)*.15,17*sin(t*4),sin(t*4)*22)}
  else if(i===12){part('f',sin(t*5)*.25,16*force,-7*prep,1);part('g',.07*breath,0,0,fade)}
  else if(i===6){part('f',sin(t*2.7)*.17,-14*force,-7*breath-17*power)}
  else if(gun){part('f',0,i===0?ax:bx+ax,-8*recoil,fade);part('g',0,bx,-10*recoil,fade)}
  else {part('f',.027*breath+(melee?.06:.04)*force,0,-7*power,fade);part('g',-.029*breath-.046*force,0,4*sin(t*4),fade)}
 }
 if(i===19){c.save();pivot(cx,hip,lean);upper();c.restore()}
 else{
  leg('L',1);leg('R',-1);
  c.save();pivot(cx,hip,lean);upper();c.restore()
 }
 const m=bones[i].codes.map(key=>transforms[key]||transforms.body);
 if(fan>.025){
  c.save();c.translate(cx,hip-79);ribbon101(c,echoAge,side101,fan,false,col,s.lite,i);c.restore()
 }
 const px94=height<150&&c.canvas.width>=1280?Math.abs(c.getTransform().a)*1010:0;
 const hd101=resHD101(s.coverHD);
 if(hd101){
  c.imageSmoothingEnabled=true;
  raster(c,img,bones[i],m,hd101,true)
 }else raster(c,img,bones[i],m,px94>245?(px94>390&&!s.lite?456:320):s.detail?528:s.film?(s.lite?220:360):height<150?(s.lite?164:220):height<380?(c.canvas.height<=320?(s.lite?288:402):528):(s.lite?420:692));
 if(fan>.025){
  c.save();c.translate(cx,hip-79);ribbon101(c,echoAge,side101,fan,true,col,s.lite,i);c.restore()
 }
 if(block+counter>.02){
  c.save();c.translate(cx,hip-68);c.scale(facing,1);
  c.globalAlpha*=clamp(block+counter);
  const d=184+41*counter+15*block;
  c.beginPath();c.moveTo(d,-150);c.quadraticCurveTo(d+118,-42,d,141);c.lineTo(d-28,37);c.closePath();
  c.fillStyle=col+'3a';c.fill();c.strokeStyle=col;c.lineWidth=6;c.stroke();
  arc(c,d-92,-15,166,-.84,.88,'#fff5bd',4);
  crest101(c,i,d+35,-21,1.3+block*.36,col);
  if(!s.lite)for(let j=-2;j<=2;j++)star(c,d+70+49*counter-8*j*j,j*47,9+counter*8,j%2?col:'#fff')
  c.restore()
 }
 if(snap+echo>.01){
  c.save();c.translate(cx,hip-80);c.scale(facing,1);c.globalAlpha=clamp(snap+echo);
  if(style===0){for(let j=0;j<3;j++)arc(c,226,-82,25+j*39+echo*54,-1.37,1.37,j===1?'#fff':col,8)}
  if(style===1){for(let j=0;j<3;j++){const a=snap*2.1-2.9+j*.135;arc(c,0,0,285+j*13,a,a+2.3,j===1?'#fff':col,9-j)}}
  if(style===2){for(let j=0;j<6;j++){const a=t*4+j*tau/6;star(c,cos(a)*275,sin(a)*172-63,18+snap*17,j%2?col:'#fff')}}
  if(style===3){for(let j=0;j<6;j++)star(c,153+j*29,-76+sin(j*15)*81,13+snap*23,j%2?col:'#fff')}
  c.restore()
 }
 if(hit>.02){c.save();c.globalAlpha=hit;star(c,cx-134,neck-126,65,'#ffdb6d',7);star(c,cx+90,neck-158,33,'#fff');c.restore()}
 if(force>.02||recoil>.02){
  c.save();c.globalAlpha*=clamp(force+recoil);c.translate(cx,neck+55);c.scale(facing,1);
  if(gun){
   const l=i===1?302:246,y=i===0?-138:i===17?-68:-28;
   star(c,l,y,47+recoil*41,col,8);star(c,l,y,38,'white');
   c.fillStyle='#fff2c7';c.fillRect(l+6,y-4,92*force,6);
  }else if(melee||[10,13].includes(i)){
   const a=-2.35+force*1.92;
   arc(c,0,0,258,a,a+1.9,col,16);arc(c,0,0,267,a+.15,a+1.78,'white',4);
   star(c,cos(a+1.9)*258,sin(a+1.9)*258,33,'white');
  }else{
   for(let k=0;k<5;k++){const a=k*tau/5+3*force;star(c,149+cos(a)*119,106*sin(a),13+23*force,col)}
  }
  c.restore()
 }
 if(power>.02||cheer>0||glint){
  c.save();c.translate(cx,hip-118);
  for(let k=0;k<17;k++){
   const a=t*2.9+k*tau/17,l=208+(k%4)*21+power*57;
   const xx=cos(a)*l,yy=cheer?300-((t*280+k*200)%650):sin(a)*l;
   c.globalAlpha=clamp((power+cheer+Number(glint)*.35)*(.65+.35*sin(k+t*9)));
   star(c,xx,yy,9+(k%4)*4,k%2?'#fff5ba':col,4);
  }
  c.restore()
 }
 c.restore()
}
return {poses,load,ready,draw,sample,names,tones,actionNames};

})();
