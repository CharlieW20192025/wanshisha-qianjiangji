/* 鹤影潮生 · 飞刃绘卷。弹体烘焙一次，轨迹、受击、蓄力逐帧绘制。 */
window.WSSVolley=(()=>{
'use strict';
const T=Math.PI*2,ice='#82fcff',white='#fff',indigo='#13204c',hot='#ff372c',ink='#430926',sun='#ffeb87';
const path=(c,s,color,line,width=1)=>{
 const p=new Path2D(s);if(line){c.lineJoin='round';c.lineWidth=width;c.strokeStyle=line;c.stroke(p)}
 if(color){c.fillStyle=color;c.fill(p)}
};
function ring(c,x,y,r,color,w=0,a=0,b=T){
 c.beginPath();c.arc(x,y,r,a,b);
 if(w){c.lineWidth=w;c.strokeStyle=color;c.stroke()}else{c.fillStyle=color;c.fill()}
}
function star(c,x,y,s,tint){
 c.save();c.translate(x,y);c.scale(s,s);path(c,'M0 -1 Q.1 -.08 .74 0 Q.1 .08 0 1 Q-.1 .08 -.74 0 Q-.1 -.08 0 -1',tint);c.restore()
}
const atlas=new Map();
const hostile=[
 'M16 0L-12 -9L-7 0L-12 9Z',
 'M-7 -15Q24 0 -7 15Q6 0 -7 -15Z',
 'M20 0L-5 -7L-11 -3L-6 0L-11 3L-5 7Z',
 'M-14 -6Q-6 -3 0 -9Q13 -8 11 3Q8 12 -3 8L-17 2L-8 1Z',
 'M0 -14L4 -8L13 -9L8 -3L15 3L7 4L6 13L0 8L-8 14L-7 6L-15 2L-8 -3L-11 -11L-3 -7Z',
 'M0 -15L5 -7L14 -5L9 2L10 12L0 8L-10 12L-9 2L-14 -5L-5 -7Z',
 'M15 0L7 -8L-5 -8L-13 0L-6 8L7 8L3 4L-6 2L-6 -2L3 -4Z',
 'M18 0L2 -9L-13 -7L-8 -3L-14 0L-8 3L-13 7L2 9Z'
];
const weapons={
 0:'M15 0L6 -6L-8 -6L-13 -3V3L-8 6L6 6Z',
 2:'M-12 -18Q22 0 -12 18L-5 5L-9 8L-4 0L-9 -8L-5 -5Z',
 3:'M24 0L-7 -8L-16 -4L-8 -3L-14 0L-8 3L-16 4L-7 8Z',
 7:'M26 0L3 -10L8 -3L-10 -2L-14 -6L-22 -6L-17 0L-22 6L-14 6L-10 2L8 3L3 10Z',
 8:'M22 -6Q14 7 -5 5L-9 11L-10 4L-20 0L-17 -4L-8 -2L-6 -8L-4 -3Q9 1 22 -6Z',
 12:'M0 -18Q-3 -5 5 -6L18 0Q5 -3 6 5L0 18Q3 5 -5 6L-18 0Q-5 3 -6 -5Z',
 13:'M18 0L-2 -7L-8 -2L-16 -2L-16 2L-8 2L-2 7Z',
 16:'M-17 -27L-2 -18L-5 -23L6 -13L12 0L6 13L-5 23L-2 18L-17 27Q3 0 -17 -27Z',
 17:'M22 0L6 -7L-8 -5L-14 -11L-10 0L-14 11L-8 5L6 7Z',
 19:'M-18 -20Q12 -23 13 -5Q18 12 0 16Q-16 18 -13 5Q-4 -4 0 5Q12 -6 -18 -20Z',
 20:'M25 0Q12 -14 -8 -9L-22 -16L-18 -5L-23 0L-18 5L-22 16L-8 9Q12 14 25 0Z'
};
const hues=['#729cff','#83dfff','#62fff3','#bc98ff','#9c86ff','#b278ff','#f9abff','#7ceaff','#c894ff','#a3edff','#7d9bff','#69ffdf','#af7aff','#69ffd7','#91adff','#67e3ff','#65ffb7','#d889ff','#fcafff','#54f5fd','#ff90ec'];
function sprite(i,bad){
 const key=bad?100+i:i;if(atlas.has(key))return atlas.get(key);
 const im=document.createElement('canvas');im.width=im.height=160;
 const c=im.getContext('2d');c.translate(80,80);c.scale(2.5,2.5);
 const edge=bad?ink:indigo,glow=bad?sun:ice,hue=bad?hot:hues[i]||ice;
 const fog=c.createRadialGradient(0,0,3,0,0,31);
 fog.addColorStop(0,hue);fog.addColorStop(1,hue+'00');ring(c,0,0,31,fog);
 const grad=c.createLinearGradient(0,-10,3,9);
 [glow,hue,bad?'#e61435':'#5354cd',hue].forEach((col,n)=>grad.addColorStop(n/3,col));
 const shape=bad?hostile[i]:weapons[i];
 if(!shape){
  ring(c,0,0,15,edge);ring(c,0,0,13,grad);ring(c,0,0,9,'#fff2ff');
  for(let j=0;j<3;j++){c.rotate(T/3);path(c,'M-22 0Q-13 -25 10 -15Q-10 -16 -22 0',ice)}
  star(c,0,0,12,'#fb94e0');star(c,-9,-8,7,white)
 }else{
  path(c,shape,null,bad?'#ffcb69':ice,bad?5:4);
  path(c,shape,grad,edge,bad?3.4:2.8);
  if(bad){
   if(i===1)path(c,'M-3 -12Q14 0 -3 12Q9 0 -3 -12',sun);
   else if(i===4||i===5||i===3){ring(c,1,0,6,ink);ring(c,1,0,4.6,sun);path(c,'M1 -4L3 0L1 4L-1 0Z',ink)}
   else {path(c,'M-6 -4L8 0L-6 4L-3 0Z',sun);path(c,'M-2 -2L9 0L-2 2Z',white)}
  }else if(i===12){ring(c,0,0,5,indigo);ring(c,0,0,3,ice);for(let j=0;j<4;j++){c.rotate(T/4);path(c,'M-1 -14L0 -6L3 -7Z',white)}}
  else if(i===19){path(c,'M-14 -19Q14 -18 10 3Q7 14 -6 10Q4 9 4 4Q7 -9 -14 -19',white);ring(c,-18,0,3,ice)}
  else if(i===16||i===2){path(c,'M-8 -17Q13 0 -8 17L8 0Z',white);star(c,6,0,8,ice)}
  else if(i===20){
   path(c,'M-13 -6L0 -6L19 0L-7 6Z',indigo);path(c,'M1 1L5 -1L8 1L11 -1L15 0L-6 5Z',white);
   ring(c,4,-5,3,indigo);ring(c,5,-5,1.6,white);path(c,'M-18 -4L-30 0L-18 4',ice)
  }else if(i===8)path(c,'M-4 2L20 -5Q12 3 -4 2',white);
  else{
   path(c,i===7?'M-18 0L21 0L7 -6L10 -1Z':'M-9 -2L3 -4L15 0L-6 1Z',white);
   if(i!==7){path(c,'M-7 0L-3 -3L2 0L-3 3Z',ice,indigo,1.6);star(c,-3,0,3,white)}
  }
 }
 atlas.set(key,im);return im
}
function shot(c,s,t,lite){
 let i=s.w.i;if(i===0&&s.rad>=11)i=20;
 const hue=hues[i]||ice,a=s.dir92??s.a,tail=s.tail92;
 c.save();c.translate(s.x,s.y);
 if(!lite&&tail?.length>3){
  c.lineCap='round';c.beginPath();c.moveTo(0,0);
  for(let j=0;j<tail.length;j+=2)c.lineTo(tail[j]-s.x,tail[j+1]-s.y);
  c.lineWidth=Math.min(s.rad,12);c.strokeStyle=hue+'61';c.stroke();
  c.lineWidth=2;c.strokeStyle=ice+'b5';c.stroke();
 }
 c.rotate(a);
 if(!lite){
  const l=25+Math.sin(t*28)*8;
  c.scale(l/28,1);path(c,'M0 -4L-43 -1L-21 1L-52 5L0 3Z',hue+'9c');path(c,'M0 -2L-34 0L0 1Z',white);c.scale(28/l,1);
  star(c,-21,Math.sin(t*20)*8,4,white)
 }
 if(s.wind){c.rotate(t*9);for(let j=0;j<3;j++){c.rotate(T/3);path(c,'M-32 0C-18 -39 7 -32 16 -22Q-6 -27 -12 -12L-8 -21Q-25 -12 -32 0',ice,indigo,1);ring(c,0,0,23,white,2,-2.92,-1.5)}}
 if(i===8||i===12||i===6)c.rotate(t*(i===6?5:19));
 if(i===19&&s.off<0)c.scale(1,-1);
 const scale=i===17&&s.rad>15?1.6:i===16?s.rad/16:1;
 c.scale(scale,scale);c.drawImage(sprite(i,false),-32,-32,64,64);c.restore()
}
function enemies(c,r,w,h,lite){
 for(const b of r.bullets){
  if(Math.abs(b.x-r.x)>w/2+80||Math.abs(b.y-r.y)>h/2+80)continue;
  const k=b.k||0;c.save();c.translate(b.x,b.y);c.rotate(b.dir92??b.a);
  if(b.delay>0){
   const q=1-b.delay/b.cue;
   c.globalAlpha=.45+.55*q;c.translate(12+q*14,0);
   path(c,'M-7 -5L2 0L-7 5L6 0Z',sun,hot,2);
   c.fillStyle='#ff744b88';c.fillRect(7,-1,34+q*40,2);
   if(b.dmg>9){c.fillStyle='#ff5a464f';c.fillRect(13,-1.5,168,3)}
  }else{
   path(c,'M-3 -5L-31 0L-3 5Z','#ff442caa');
   if(k===4||k===5)c.rotate((k===4?6:-4)*r.t);
   const size=k===5?70+8*Math.sin(r.t*16):60;c.drawImage(sprite(k,true),-size/2,-size/2,size,size)
  }
  c.restore()
 }
 ring(c,r.x,r.y,4,white);ring(c,r.x,r.y,5,indigo,2);
 ring(c,r.x,r.y,12,r.inv>0?'#ffef8f':ice,1.6)
}
function zone(c,p,t){
 const hue=p.w?ice:hot,q=1-p.life/(p.max||p.life||1);
 c.save();c.translate(p.x,p.y);c.rotate(t*(p.w?2:-1));
 if(p.hole92){ring(c,0,0,(p.size+p.hole92)/2,'#ff382a59',p.size-p.hole92);ring(c,0,0,p.hole92,sun,3)}else ring(c,0,0,p.size,hue+'30');ring(c,0,0,p.size, p.w?indigo:ink,5);ring(c,0,0,p.size,hue,2.7);
 ring(c,0,0,(p.hole92||0)+(p.size-(p.hole92||0))*q,p.w?white:sun,2);
 const clock=p.w?.i===11;
 if(clock)path(c,'M0 -66V0L33 20',null,ice,5);
 for(let i=0;i<(clock?12:8);i++){
  c.rotate(T/(clock?12:8));c.save();c.translate(p.size,0);path(c,'M0 -6L-13 0L0 6Z',p.w?ice:sun,hue,2);c.restore()
 }
 c.restore()
}
function effect(c,f,hero,lite){
 const k=f.kind,i=f.weapon??hero,d=f.size,v=f.life/f.max,u=1-v,h=hues[i]||ice;
 if(!['beam','ray','drain','spark','muzzle92','impact92','rocket88','crystal88','arc','fist','spin','wave'].includes(k)||k==='wave'&&f.weapon==null&&i!==19)return false;
 c.save();c.translate(f.x,f.y);c.rotate(f.a);c.globalAlpha=Math.min(1,v*2.1);
 if(k==='muzzle92'||k==='impact92'){
  c.rotate(.2+u*.43);
  for(let j=0;j<7;j++){
   c.rotate(T/7);const x=d*(1-v*.8)*(j%2?.78:1.2);
   c.save();c.translate(x,0);c.scale(v+.2,v+.2);path(c,'M-9 0L1 -3L13 0L1 3Z',j%2?ice:white,h,1.6);c.restore()
  }
  star(c,0,0,v*d,h);star(c,0,0,v*d*.71,white)
 }else if(k==='rocket88'||k==='crystal88'){
  c.translate(d*u,0);c.scale(1.65,1.65);path(c,'M-6 -8L-62 0L-5 7',ice+'af');
  c.drawImage(sprite(k==='rocket88'?20:7,false),-32,-32,64,64)
 }else if(['beam','ray','spark','drain'].includes(k)){
  const width=(f.width92||(k==='beam'?34:6))*(.14+v*.86);
  c.fillStyle=indigo+'78';c.fillRect(0,-width-2,d,width*2+4);
  c.fillStyle=h+'ce';c.fillRect(0,-width,d,2*width);
  c.fillStyle=white;c.fillRect(0,-width*.34,d,width*.68);
  if(!lite)for(const sign of [-1,1]){
   c.beginPath();c.moveTo(0,sign*width);
   for(let j=0;j<=d;j+=12)c.lineTo(j,sign*(width+4+Math.sin(u*14+j*.062)*(i===5?10:4)));
   c.lineWidth=2;c.strokeStyle=ice;c.stroke()
  }
  if(i===18||i===5||i===8){
   for(let j=0;j<d;j+=32){
    const x=(j+u*64)%d;
    if(i===18){c.beginPath();c.ellipse(x,0,13,6,0,0,T);c.lineWidth=3;c.strokeStyle=indigo;c.stroke();c.strokeStyle='#fcd0ff';c.lineWidth=1.8;c.stroke()}
    else star(c,i===5?d-x:x,0,9,h)
   }
  }else{
   for(let x=27+u*71;x<d;x+=92){
    const z=width+8;c.lineWidth=2;c.strokeStyle=ice;c.beginPath();c.ellipse(x,0,z*.36,z,0,0,T);c.stroke();star(c,x,-z,9,white)
   }
   if(i===9){c.rotate(u*3);for(let j=0;j<6;j++){c.rotate(T/6);star(c,42,0,11,ice)}}
  }
  star(c,d*(i===5?v:u),0,width*1.65+10,white)
 }else{
  const spread=f.spread||Math.PI,R=d*(1-.43*v*v),total=spread>=3?3:1;
  c.rotate(total===3?u*2.7:0);
  for(let j=0;j<total;j++){
   c.rotate(T/total);
   const half=spread/total;
   c.beginPath();c.arc(0,0,R,-half,half);
   c.arc(0,0,Math.max(2,R-(k==='fist'?35:15)*v),half,0,true);c.closePath();
   c.lineWidth=3;c.strokeStyle=indigo;c.stroke();c.fillStyle=h;c.fill();
   ring(c,0,0,R+1,white,3,-half,half);ring(c,0,0,R-7,ice,3,-half*.27,half);
   if(!lite)ring(c,0,0,R+9,h,1.5,-half*.67,half*.61);
   star(c,R*Math.cos(half*.85),R*Math.sin(half*.85),16,white);
   if(i===4||i===14||i===15||i===10){
    c.save();c.translate(R,0);
    if(i===4)path(c,'M-26 -19Q-22 6 -32 22Q4 27 9 -24Q-3 -9 -26 -19Z',ice,indigo,3);
    if(i===14)path(c,'M-14 -44L0 -19L8 34L-4 12Z',white,h,3);
    if(i===15)ring(c,-R,0,R*.74,ice,3,-half,half);
    if(i===10)for(let l=-2;l<=1;l++){c.fillStyle=ice;c.fillRect(-13,l*13,22,11);c.fillStyle=white;c.fillRect(-3,l*13,9,6)}
    c.restore()
   }
  }
 }
 c.restore();return true
}
return {shot,enemies,zone,effect}
})();
