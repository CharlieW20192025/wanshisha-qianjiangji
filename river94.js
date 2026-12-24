/* 石桥逆流。画面均按章内时间定位，暂停、跳转与逐格检查使用同一条时间线。 */
window.River94=(()=>{
'use strict';
const stages=window.FilmStage892;
const cast={8:['keeper','watch'],9:['keeper','watch','turn','leap'],10:['sweep']};
const views={8:['ledge'],9:['ledge','undertow','water'],10:['evac','knot','flight'],11:['cutwind']};
const scene=new Map(),pi=Math.PI,sin=Math.sin,cos=Math.cos;
const clamp=t=>Math.max(0,Math.min(t,1)),sCurve=t=>clamp(t)**2*(3-2*clamp(t));
function preload(ch,load){
 const keys=views[ch]||[];
 for(const id of scene.keys())if(!keys.includes(id))scene.delete(id);
 const tasks=keys.map(id=>{
  if(!scene.has(id)){
   const im=new Image();im.decoding='async';im.src='ink/river94/'+id+'.webp';
   const ready=im.decode().catch(e=>{if(scene.get(id)?.im===im)scene.delete(id);throw e});
   scene.set(id,{im,ready})
  }
  return scene.get(id).ready
 });
 return Promise.all([...tasks,...(cast[ch]||[]).map(load)])
}
function draw(c,w,h,ch,s,fx,plate){
 const t=ch*12+s,m=Math.min(w,h),portrait=w<h*1.18;
 const beat=(a,b)=>clamp((s-a)/(b-a));
 const image=(name,focus,depth=1,focalY=.5)=>{
  const {im}=scene.get(name);
  const k=Math.max(w/im.naturalWidth,h/im.naturalHeight)*depth;
  const dw=im.naturalWidth*k,dh=im.naturalHeight*k;
  c.drawImage(im,(w-dw)*focus,(h-dh)*focalY,dw,dh)
 };
 const stroke=(pts,col,weight)=>{
  c.beginPath();for(const p of pts)c.lineTo(...p);c.lineWidth=weight;c.strokeStyle=col;c.stroke()
 };
 function rain(rate=1){
  c.save();c.lineCap='round';
  for(let layer=0;layer<2;layer++){
   c.beginPath();
   const speed=layer?.97:1.53;
   for(let i=0;i<(layer?103:35)*rate;i++){
    const a=(i*.618+t*(speed+(i%9)*.029))%1;
    const x=w*((i*.382+.35)%1.4-.33*a),y=h*(a*1.25-.1),r=(layer?.014:.029)*h;
    c.moveTo(x,y);c.lineTo(x-r*.38,y+r)
   }
   c.lineWidth=m*(layer?.0012:.0023);c.strokeStyle=layer?'#c2ecff70':'#e0faff51';c.stroke()
  }
  c.restore()
 }
 function water(up,amount=80){
  c.save();
  for(let i=0;i<amount;i++){
   const p=(t*(.33+.095*(i%6))+i*.394)%1;
   const x=w*(.5+(.6-.41*p)*sin(8*p+i*1.19)+.16*p),y=h*(1.04-1.17*p);
   const r=m*(.0018+.00099*(i%8));
   if(up){
    const a=.038+.12*p;
    stroke([[x,y],[x-m*.012*cos(8*p+i*1.19),y+m*a*.2]],i%2?'#c7fffc98':'#efffff67',r*.56)
   }else{
    c.beginPath();c.ellipse(x,y,r,r*1.19,0,0,2*pi);c.strokeStyle='#a3f7ff8d';c.lineWidth=r*.2;c.stroke();
    c.beginPath();c.arc(x,y,r*.81,3.8,5.1);c.lineWidth=r*.3;c.strokeStyle='#e8ffffca';c.stroke()
   }
  }
  c.restore()
 }
 function live(id,no,x,scale,flip=false,base=1.012){
  const hh=Math.min(w*1.12,h*scale);
  const center=portrait?.5+(x-.5)*.35:x;
  const anchor=h*base;
  const g=c.createRadialGradient(w*center,anchor-hh*.47,0,w*center,anchor-hh*.47,hh*.67);
  g.addColorStop(0,'#031429ca');g.addColorStop(1,'#04132600');
  c.fillStyle=g;c.fillRect(0,0,w,h);
  plate(c,id,no,w*center,anchor,hh,flip);
  if(base<1){
   const shadow=c.createLinearGradient(0,anchor-.09*h,0,h);
   shadow.addColorStop(0,'#09192b00');shadow.addColorStop(.6,'#051121');shadow.addColorStop(1,'#061024');
   c.fillStyle=shadow;c.fillRect(0,anchor-.09*h,w,h-anchor+.09*h)
  }
 }
 function blades(cx,back,q){
  for(let j=0;j<7;j++){
   const a=j*pi*2/7+q*5.6-.32,u=sin(a);
   if((u<0)!==back)continue;
   c.save();
   const shoot=clamp((q-.72)*4-.07*(j%4))**2;
   const x=w*cx+cos(a)*m*(portrait?.39:.51)+shoot*w*.88;
   const y=h*(.55+.227*u-.12*cos(a))-.13*m*shoot;
   c.translate(x,y);c.rotate(-.45+.72*cos(a)*(1-shoot));
   const z=m*(.084+.021*u);c.scale(z,z);
   const path=[[-1.4,0],[-.42,-.19],[-.34,-.28],[.94,0],[-.34,.28],[-.42,.19],[-1.4,0]];
   stroke(path,'#0a2144',.055);c.fillStyle='#b2feff';c.fill();
   c.beginPath();c.moveTo(-1.3,0);c.lineTo(.9,0);c.lineTo(-.45,.2);c.fillStyle='#3f8cb4';c.fill();
   stroke([[-.6,0],[.86,0]],'#fff',.032);c.restore()
  }
 }
 c.save();c.imageSmoothingEnabled=true;c.imageSmoothingQuality='high';
 try{
  if(ch===8){
   if(stages.insert(c,w,h,ch,s))return;
   if(s<5.85){
    stages.behind(c,w,h,ch,s);
    live('watch',s<1.43?0:s<2.6?1:3,.32,.846);
   }else if(s<8.77){
    stages.behind(c,w,h,ch,s);
    live('watch',s<6.34?0:s<6.58?1:2,.68,.82,true);
    if(!portrait)live('keeper',s<7.15?0:1,.255,.638)
   }else{
    image('ledge',.55,1.12);
    live('keeper',s<9.4?1:s<10.28?0:s<11?1:2,.37,.832)
   }
   rain(.5);return
  }
  if(ch===9){
   if(s<1.68){
    image('ledge',.65,1.05);
    live('keeper',s<.28?2:s<.53?3:s<.78?4:5,.343,.869);rain(.62)
   }else if(s<2.97){
    stages.insert(c,w,h,9,(s-1.68)*2.8)
   }else if(s<3.83){
    image('ledge',.61,1.14);
    live('watch',s<3.18?3:s<3.5?4:5,.42,.873);rain()
   }else if(s<6.82){
    const q=beat(3.83,6.82);
    image('undertow',.54,1.03+.084*q,1-sCurve(q));water(true);rain(.4);
    if(q<.047)fx.flare(w*.55,h*.48,w*.85,.43*(1-q/.047))
   }else if(s<8.21){
    image('ledge',.63,1.08);
    live('keeper',s<7.25?2:s<7.49?3:s<7.68?4:5,.33,.87);
    rain(1.42);water(true,26)
   }else if(s<9.26){
    image('undertow',.69,1.14);
    const no=s<8.35?0:s<8.51?1:s<8.61?2:s<8.95?3:s<9.11?4:5;
    live('turn',no,.58,.93);rain(.85)
   }else if(s<11.16){
    const q=beat(9.26,11.16),d=beat(10.08,11.16);
    image('ledge',q,1.074,1);
    if(s<10.08)window.Blocking892.draw(c,w,h,9,s,fx);
    else{
     const no=d<.12?0:d<.26?1:d<.42?2:d<.59?3:d<.79?4:5;
     const apex=clamp((d-.14)/.86);
     const x=w*(.44+(portrait?.31:.426)*d),y=h*(.832-.306*sin(apex*pi)+.51*apex**5);
     plate(c,'leap',no,x,y,m*(.47+.065*d))
    }
    rain(1.2);
    if(d>.85)water(true,46)
   }else{
    const q=beat(11.16,12);
    image('water',portrait?.39:.49,1+.084*sCurve(q),.52);water(false,112);
    if(q<.13)fx.flare(w*.74,h*.29,w,.68*(1-q/.13))
   }
   return
  }
  if(ch===10){
   if(s<2.85){
    image('evac',portrait?.225:.36,1.086-.074*sCurve(beat(0,2.85)));rain(1.4);
    if(s>.55&&s<.83)fx.flare(w*.27,h*.77,w*.32,sin((s-.55)/.28*pi))
   }else if(s<6.02){
    const q=beat(2.85,6.02);
    stages.behind(c,w,h,ch,s);
    const no=s<3.57?0:s<4.17?1:s<4.48?2:s<4.76?3:s<5.04?4:5;
    const x=portrait?.5:.435;
    blades(x,true,q);live('sweep',no,x,.845);blades(x,false,q);rain(.78)
   }else if(s<8.94){
    image('knot',.5,1+.077*sCurve(beat(6.02,8.94)),.45);rain(.51)
   }else{
    image('flight',portrait?.854:.628,1.096-.091*sCurve(beat(8.94,12)),.51);rain(1.45);
    if(s>10.7){
     const q=beat(10.7,11.29);
     stroke([[w*.6,h*.48],[w*(.6-q),h*(.48-.22*q)]],'#c9ffffd9',h*.005*(1-q)+.1);
     if(q<.72)fx.flare(w*(.6-q),h*(.48-.22*q),m*.31,.64*(1-q))
    }
   }
   return
  }
  if(stages.insert(c,w,h,ch,s))return;
  if(s<2.44){
   stages.behind(c,w,h,ch,s);
   live(11,s<.8?0:s<1.82?1:s<2.2?2:3,.65,.81);rain(.85)
  }else if(s<4.64){
   image('cutwind',portrait?.817:.62,1.12-.1*sCurve(beat(2.44,4.64)));water(true,41);rain()
  }else{
   stages.behind(c,w,h,ch,s);
   live(11,s<7.6?3:s<8.82?2:s<9.5?1:0,.69,.773);
   const q=beat(7.6,10.77);
   fx.crane(w*(.08+.45*q),h*(.41+.09*sin(7.21*q)),m*.086,t);rain(.47)
  }
 }finally{c.restore()}
}
return {preload,draw,clear:()=>scene.clear()}
})();
