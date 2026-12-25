/* 千将纪 · 双十英姿  |  动作控制，坐标与上传的双人立绘一致 */
window.WSSMotion84=(()=>{'use strict';

const bones=window.WSSBones84,images=[],tau=Math.PI*2;
const names='金克丝 凯特琳 亚索 艾瑞莉娅 德莱厄斯 斯维因 阿狸 艾希 卡特琳娜 拉克丝 蔚 艾克 劫 阿卡丽 盖伦 李青 锐雯 烬 乐芙兰 娜美'.split(' ');
const tones=['#ff6ca2','#66cdff','#a6f4ff','#60e4ff','#ff4d45','#ee3e59','#6deaff','#8fcaff','#ff4545','#ffe08c','#87dfff','#00ffde','#c8b5ff','#adff6c','#ffc469','#ffd376','#8affb8','#ff8556','#dc9aff','#69dcff'];
const poses=['待机','跑动','普攻','闪身','受击','绝技','倒地','胜利','秘技'];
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
 const cycle=p===-1?t%6.5:0;
 if(p===-1){
  if(cycle<.7)return sample(0,cycle);
  if(cycle<1.95)return sample(1,cycle-.7);
  if(cycle<2.95)return sample(2,cycle-1.95);
  if(cycle<3.45)return sample(3,cycle-2.95);
  if(cycle<4.55)return sample(5,cycle-3.45);
  if(cycle<6.05)return sample(8,cycle-4.55);return sample(7,cycle-6.05);
 }
 const a=t%[3,1.25,1,.85,1.1,1.5,2.25,2.2][p];
 return {t,walk:t*15,moving:p===1,attack:p===2?a:9,dash:p===3?a*0.58:9,hit:p===4?a:9,cast:p===5?a:9,fall:p===6?a:0,win:p===7?a:0};
}

// Weighted skeletal mesh. The same CPU rasterizer runs in mobile WebViews and the offline preview.
const textures=new Map(),buffers=new Map(),meshes100=new WeakMap();
function raster(c,img,rig,M,res){
 const w=img.naturalWidth,h=img.naturalHeight,g=rig.grid,nx=Math.ceil(w/g)+1,ny=h/g+1;
 let tex=textures.get(img);
 if(!tex){
  let el=document.createElement('canvas');el.width=w;el.height=h;
  let context=el.getContext('2d',{willReadFrequently:true});context.drawImage(img,0,0);
  tex=new Uint32Array(context.getImageData(0,0,w,h).data.buffer);textures.set(img,tex);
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

function draw(c,i,x,y,height,s,dir=0,glint=false){
 const img=load(i);if(!img.naturalWidth){window.WSSLand88?.ghost(c,x,y,height*.245,tones[i],true,s.t);return}
 const {cx,hip,neck,floor,parts,facing}=bones[i],col=glint?'#ffdb87':tones[i];
 const t=s.t,step=s.walk||0,run=s.stride??(s.moving?1:0);
 const pulse=(age,start,duration)=>sin(Math.PI*clamp(((age??5)-start)/duration))**2;
 const pivoting=pulse(s.turn,0,.23),brake=pulse(s.brake,0,.29);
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
 const lean=(.058*settle-.079*brake+.06*pivoting+run*.092+strideLean+.095*snap-.083*coil-.046*recover+dash*.25-hit*.19+(melee?.15*force-.104*prep:-recoil*.055)+breath*.009)*facing;
 const lift=hop*27-5*run*cos(2*step)-23*coil+snap*(style===2?42:16)-17*recover-landing*22-brake*14-pivoting*12+(float?12+9*sin(t*4):0)+power*(melee?62:38)+cheer*(20+win*19)+dash*28;
 const bx=(melee?force*29-prep*13:gun?-recoil*17:0)*facing+(snap*(style===0?-20:22)-13*coil)*facing;
 const scale=height/678;
 c.save();c.translate(x,y);c.scale(scale*(dir&&dir!==facing?-1:1),scale);c.lineJoin='round';c.lineCap='round';
 c.save();c.fillStyle='#0810215c';c.beginPath();c.ellipse(0,301,166-lift*.46,19,0,0,tau);c.fill();c.restore();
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
  const thigh=-facing*(.09*landing+.13*brake+.1*pivoting+.395*forward+.19*fold+.12*coil+.095*sign*snap+.16*dash+.12*power)+(kick?.2*prep-.22*force:0);
  const shin=facing*(.18*landing+.2*brake+.14*pivoting+.54*fold+.18*coil+.085*recover+.15*dash+.15*power)+(kick?.3*prep-.26*force:0);
  c.save();pivot(p[0],p[1],thigh,sign*run*5*cos(step),-8*fold+4*run*max(0,sign*cos(step)));part(key);part(key+'2',shin);c.restore()
 }
 function upper(){
  const a=sin(step-.18)*run*.226,wind=.041*run*sin(step*2-.8)-.09*echo+.074*recover+sin(t*4)*.028-.078*run-.17*dash+.081*settle-.10*pivoting+.048*sin(step-.46)*run;
  part('D',wind+power*.09,0,breath*4);part('E',-wind*.9+cos(t*3)*.02,0,-breath*3);
  if(i===19)part('T',sin(t*(run?9:4))*.17+.22*power-.2*dash,6*sin(t*4),4*breath);
  part('body');
  const nod=.04*coil-.058*echo+.033*recover+breath*.025+.064*idle-.069*landing-.042*brake+.032*follow-lean*.5+hit*.14-facing*(cheer*.09+power*.09)+hop*.06;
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
 const px94=height<150&&c.canvas.width>=1280?Math.abs(c.getTransform().a)*1010:0;
 raster(c,img,bones[i],m,px94>245?(px94>390&&!s.lite?456:320):s.detail?528:s.film?(s.lite?220:360):height<150?(s.lite?164:220):height<380?(c.canvas.height<=320?(s.lite?288:402):528):(s.lite?420:692));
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
