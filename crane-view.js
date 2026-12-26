/* 鹤刃行 · all gameplay geometry comes from CraneCombat.
 * Portrait rotates the playing field, not the phone, actors, text or controls. */
(function(){
'use strict';
const C=window.CraneCombat;
const {W,H,clamp,angle,distance,offset}=C;
const PI=Math.PI,TAU=2*PI;
const gold='#ffdc79',ice='#92ffe6',red='#ff6753',white='#fff8de';
const art='ink/crane-edge/';
const names=['maple','snow','ember','blade','pike','bow','guard','shadow','lords','seals','cover','relics','powder','marshal'];
const images=new Map();
function load(key){
  if(images.has(key))return images.get(key);
  const work=new Promise((resolve,reject)=>{
    const img=new Image();
    img.onload=()=>resolve(img);
    img.onerror=()=>{images.delete(key);reject(Error('暂时无法读取 '+key+'，请检查本地资源或网络。'))};
    img.src=art+key+'.webp';
  });
  images.set(key,work);return work;
}
async function preload(keys=names){
  const entries=await Promise.all(keys.map(async k=>[k,await load(k)]));
  return Object.fromEntries(entries);
}
const weapon=w=>C.WEAPONS[w].id;
const rect=(x,y,w,h,px=.5,py=.95)=>({x,y,w,h,px,py});
const anchors=[.63,.61,.61,.61,.59,.50,.42,.46,.55,.55,.55,.54,.61,.40,.53,.55];
const heroine=Array.from({length:16},(_,i)=>rect((i%4)*313.5,(i>>2)*313.5,313,313,anchors[i],i<4?.93:i<8?.93:i<12?.91:.91));
function heroFrame(w,i){
  if(i===6&&w!==2)return {...rect(600,326,350,293,.434,.92),cut:[950,482,931,590,-1]};
  if(i===7&&w!==2)return {...rect(935,335,318,282,.48,.936),cut:[951,482,935,510,1]};
  if(i===5)return rect(314,320,278,295,.5,.955);
  if(i===13&&w===0)return {...rect(312,950,338,295,.44,.927),cut:[650,1060,609,1087,-1]};
  if(i===10)return rect(627,624,309,304,.48,.91);
  if(i===14)return {...rect(622,1006,319,229,.52,.93),cut:[654,1064,622,1083,1]};
  if(i===12)return rect(2,939,292,301,.60,.95);
  return heroine[i];
}
const tile=(i,n,m,img)=>rect(Math.round(i%n*img.width/n),Math.round(Math.floor(i/n)*img.height/m),Math.floor(img.width/n),Math.floor(img.height/m));
const enemies=[
  [0,0,315,317],[323,0,314,317],[651,0,310,314],[973,0,372,320],[1346,0,273,317],
  [0,328,308,307],[315,328,327,311],[649,325,291,310],[955,323,323,313],[1303,323,315,315],
  [0,655,304,308],[315,655,308,305],[637,655,323,307],[968,655,343,310],[1315,655,301,313]
];
const masks=[
  [0,0,303,320],[315,0,317,317],[641,0,312,316],[960,0,371,314],[1332,0,287,325],
  [0,328,311,311],[315,328,315,311],[641,325,312,314],[977,323,340,316],[1322,330,296,309],
  [0,648,306,322],[314,649,304,321],[625,645,330,325],[963,650,365,315],[1329,645,289,325]
];
const bosses=[
  [0,0,320,285],[326,0,316,284],[644,0,320,282],[970,0,334,283],[1306,0,312,282],
  [0,295,301,314],[301,298,346,312],[616,284,322,321],[944,289,375,322],[1288,288,330,318],
  [0,626,314,331],[319,624,310,332],[629,613,298,340],[926,622,390,332],[1290,610,329,351]
];
function drawTile(ctx,img,t,x,y,h,face=1,alpha=1){
  ctx.save();ctx.translate(x,y);ctx.scale(face,1);ctx.globalAlpha*=alpha;
  const width=h*t.w/t.h;
  if(t.cut){
    // Some long weapons and trailing scarves share the same bounding rectangle.
    const [x0,y0,x1,y1,side]=t.cut,other=side>0?t.x+t.w:t.x;
    const point=(x,y)=>ctx.lineTo((x-t.x)*width/t.w-width*t.px,(y-t.y)*h/t.h-h*t.py);
    ctx.beginPath();point(other,t.y);point(x0,t.y);point(x0,y0);point(x1,y1);
    point(x1,t.y+t.h);point(other,t.y+t.h);ctx.closePath();ctx.clip();
  }
  ctx.drawImage(img,t.x,t.y,t.w,t.h,-width*t.px,-h*t.py,width,h);
  ctx.restore();
}
function hero(ctx,img,w,frame,x,y,size,face=1,alpha=1){
  if(w>=3){
    const sheet=img[weapon(w)],cell=tile(frame,4,4,sheet);
    cell.px=.42;cell.py=.91;
    drawTile(ctx,sheet,cell,x,y,size*1.18,face,alpha);return;
  }
  const crop=heroFrame(w,frame);
  drawTile(ctx,img[weapon(w)],crop,x,y,size*crop.h/258,face,alpha);
}
function foe(ctx,img,k,frame,x,y,size,face,alpha=1){
  const n=k%3*5+frame,t=rect(...[enemies,masks,bosses][Math.floor(k/3)][n]);
  if(k===7&&frame===1)t.cut=[647,451,605,487,-1];
  if(k===7&&frame===2)t.cut=[647,451,616,487,1];
  if(k===7&&frame===3)t.cut=[1317,432,1260,478,-1];
  if(k===7&&frame===4)t.cut=[1317,432,1289,478,1];
  if(k===8&&frame===3)t.cut=[1292,736,1316,776,-1];
  if(k===8&&frame===4)t.cut=[1292,736,1316,776,1];
  t.px=[.52,.48,.5,.44,.54][frame];
  if(k===6)t.py=.91;
  drawTile(ctx,img[['guard','shadow','lords'][Math.floor(k/3)]],t,x,y,size*t.h/(k===6?245:285),face,alpha);
}
function circle(c,x,y,r,fill,stroke,width=1,ratio=1){
  if(r<=0)return;
  c.beginPath();c.ellipse(x,y,r,r*ratio,0,0,TAU);
  if(fill){c.fillStyle=fill;c.fill()}
  if(stroke){c.strokeStyle=stroke;c.lineWidth=width;c.stroke()}
}
function line(c,x,y,xx,yy,color,width=1){
  c.beginPath();c.moveTo(x,y);c.lineTo(xx,yy);c.strokeStyle=color;c.lineWidth=width;c.stroke();
}
function glow(c,x,y,r,col,alpha=1,squash=1){
  if(r<=0||alpha<=0)return;
  c.save();c.translate(x,y);c.scale(1,squash);c.globalAlpha*=alpha;
  const g=c.createRadialGradient(0,0,0,0,0,r);
  g.addColorStop(0,col);g.addColorStop(1,col+'00');
  c.fillStyle=g;c.fillRect(-r,-r,r*2,r*2);c.restore();
}
function label(c,text,x,y,size=18,color=white,font='Chiling,"KaiTi",serif'){
  c.save();c.font='bold '+size+'px '+window.WssLetter.face;c.lineJoin='round';c.textAlign='center';c.textBaseline='middle';
  c.strokeStyle='#08131ef0';c.lineWidth=Math.max(3,size*.14);c.strokeText(text,x,y);c.fillStyle=color;c.fillText(text,x,y);c.restore();
}
function bar(c,x,y,w,h,t,col){
  c.fillStyle='#0d1520ed';c.fillRect(x-1,y-1,w+2,h+2);
  c.fillStyle=col;c.fillRect(x,y,w*clamp(t,0,1),h);
}
function badge(c,x,y,n,col){
  c.save();c.translate(x,y);c.rotate(PI/4);c.fillStyle='#0c1825ed';c.fillRect(-11,-11,22,22);c.strokeStyle=col;c.lineWidth=1.6;c.strokeRect(-11,-11,22,22);c.restore();
  label(c,n,x,y+1,15,col);
}
function trace(c,z){
  c.beginPath();
  if(z.shape==='sector'){
    c.moveTo(z.x,z.y);c.arc(z.x,z.y,z.r,z.a-z.arc,z.a+z.arc);c.closePath();
  }else if(z.shape==='lane'){
    const a=angle(z,z.to);c.arc(z.x,z.y,z.r,a+PI/2,a+3*PI/2);
    c.arc(z.to.x,z.to.y,z.r,a-PI/2,a+PI/2);c.closePath();
  }else if(z.shape==='ring'){
    c.arc(z.x,z.y,z.r,0,TAU);c.moveTo(z.x+z.inner,z.y);c.arc(z.x,z.y,z.inner,0,TAU,true);
  }else if(z.shape==='disc')c.arc(z.x,z.y,z.r,0,TAU);
}
function brush(c,x,y,r,a,arc,col,weight=10,reverse=false){
  const sign=reverse?-1:1;
  const n=35;
  c.save();c.translate(x,y);c.rotate(a);
  c.beginPath();
  for(let i=0;i<=n;i++){
    const k=i/n,b=(k*2-1)*arc*sign,rad=r*(.78+.22*Math.sin(k*PI))+(i%4)*.62;
    const x=Math.cos(b)*rad,y=Math.sin(b)*rad;
    if(i)c.lineTo(x,y);else c.moveTo(x,y);
  }
  for(let i=n;i>=0;i--){
    const k=i/n,b=(k*2-1)*arc*sign,rad=r*(.78+.22*Math.sin(k*PI))-Math.sin(k*PI)*weight*(.53+k);
    c.lineTo(Math.cos(b)*rad,Math.sin(b)*rad);
  }
  c.closePath();c.fillStyle=col;c.fill();
  c.restore();
}
function slash(c,z,a,w,t,col,fin){
  const fade=1-t,k=1-fade*fade;
  const r=w===1?distance(z,z.to):z.r;
  c.save();c.globalAlpha*=Math.min(1,fade*1.55);
  if(w===1){
    c.translate(z.x,z.y);c.rotate(a);
    const end=r*(.53+.54*k);
    for(let i=0;i<5;i++){
      const gap=(i-2)*11*(1-.15*t);
      const len=end*(1-Math.abs(i-2)*.12);
      line(c,14+Math.abs(gap)*2,gap,len,gap*.6,col+'7a',i===2?20:3);
    }
    c.fillStyle=white;c.beginPath();c.moveTo(0,0);c.lineTo(end-48,-6);c.lineTo(end,0);c.lineTo(end-48,6);c.fill();
    glow(c,end-15,0,60,col,.7,.35);
  }else{
    const half=fin?1.7:1.23;
    for(let n=0;n<=(fin?1:0);n++){
      const b=a+PI*n+(k-.58)*(fin?2.35:.85);
      const size=r*(.82+.21*k);
      brush(c,z.x,z.y,size,b,half,col+'66',43);
      brush(c,z.x,z.y,size,b,half,col,16);
      brush(c,z.x,z.y,size*.985,b+.1,half*.89,white,7);
      brush(c,z.x,z.y,size*1.074,b-.095,half*.72,col+'db',2.1);
      brush(c,z.x,z.y,size*.85,b+.2,half*.7,white+'81',2.2);
    }
  }
  c.restore();
}
function arrow(c,b){
  const col=b.kind===3?'#ffac50':b.kind===4?(b.fin?'#d2fff3':'#dfdeaf'):b.friendly?(b.source==='return'?gold:ice):'#ffad54';
  c.save();c.translate(b.x,b.y);c.rotate(b.a);
  glow(c,-5,0,28,col,.83,.55);
  if(b.kind===3){
    line(c,-26,0,0,0,'#ff853499',9);circle(c,0,0,b.fin?11:8,'#30181d',col,3);
    circle(c,-4,-4,3,white);c.restore();return;
  }
  const len=b.kind===4?90:b.friendly?43:32;
  line(c,-len,0,4,0,col+'68',8);
  line(c,-len,0,4,0,white,2);
  c.fillStyle=col;c.beginPath();c.moveTo(10,0);c.lineTo(-5,-7);c.lineTo(-1,0);c.lineTo(-5,7);c.fill();
  c.restore();
}
function telegraph(c,z){
  const k=1-clamp(z.life/z.max,0,1),urgent=z.life<=12,good=z.good,able=z.parryable;
  const color=good?ice:able?gold:red;
  c.save();
  if(z.shape==='rays'){
    for(let j=0;j<z.count;j++){
      const a=z.a+(j-(z.count-1)*.5)*z.spread,b=offset(z,a,1180);
      line(c,z.x,z.y,b.x,b.y,'#ff952f33',12);
      c.setLineDash([9,8]);line(c,z.x,z.y,b.x,b.y,urgent?white:'#ffdf9faa',urgent?2.3:1.4);c.setLineDash([]);
    }
  }else{
    trace(c,z);
    c.fillStyle=good?'#63efcf21':able?(urgent?'#ffac3a67':'#ffb44139'):(urgent?'#fa342d78':'#fc352a40');
    c.fill('evenodd');c.strokeStyle=urgent?white:color;c.lineWidth=urgent?3:2;c.stroke();
    if(!good){
      if(z.ghost){c.setLineDash([5,5]);c.strokeStyle='#e3b0ff';c.lineWidth=4;c.stroke();c.setLineDash([])}
      c.save();c.clip('evenodd');
      if(!able){
        c.strokeStyle='#ffcf9d34';c.lineWidth=1.4;c.beginPath();
        for(let i=-H;i<W+H;i+=19){c.moveTo(i,0);c.lineTo(i-H,H)}
        c.stroke();
      }
      c.globalAlpha*=.42;c.strokeStyle=color;c.lineWidth=2;
      if(z.shape==='lane'){
        const x=z.x+(z.to.x-z.x)*k,y=z.y+(z.to.y-z.y)*k;
        line(c,z.x,z.y,x,y,color+'85',2*z.r);
        const a=angle(z,z.to)+PI/2;
        line(c,x+z.r*Math.cos(a),y+z.r*Math.sin(a),x-z.r*Math.cos(a),y-z.r*Math.sin(a),white,4);
      }else{
        const r=(z.inner||0)+(z.r-(z.inner||0))*k;
        circle(c,z.x,z.y,r,color+'4d',white,3);
      }
      c.restore();
    }
  }
  c.restore();
}
// Off-line preview of a saved card, played directly from its pose and release timestamps.
function preview(canvas,imgs,clip,time,hostile=false){
  if(!canvas||!clip||!imgs[weapon(clip.w)])return;
  const c=canvas.getContext('2d'),w=canvas.width,h=canvas.height;
  c.clearRect(0,0,w,h);
  const t=time%C.LEN,col=hostile?'#ff9779':ice;
  const minX=Math.min(...clip.path.map(q=>q[1])),maxX=Math.max(...clip.path.map(q=>q[1]));
  const minY=Math.min(...clip.path.map(q=>q[2])),maxY=Math.max(...clip.path.map(q=>q[2]));
  const zoom=Math.min(w/(maxX-minX+296),h/(maxY-minY+208));
  c.save();c.translate(w/2,h/2);c.scale(zoom,zoom);
  c.translate(-(minX+maxX)/2,29-(minY+maxY)/2);
  c.strokeStyle=col+'aa';c.lineWidth=2;c.setLineDash([5,6]);c.beginPath();
  clip.path.forEach((q,i)=>i?c.lineTo(q[1],q[2]):c.moveTo(q[1],q[2]));c.stroke();c.setLineDash([]);
  for(let m of clip.moves){
    const age=t-m[0],x=m[2],y=m[3],a=m[4]/100;
    circle(c,x,y,3,col);
    if(age>=0&&age<18){
      if(m[1]===0){
        if(clip.w>=2)arrow(c,{...offset({x,y},a,age*10),friendly:true,a});
        else slash(c,{x,y,to:offset({x,y},a,165),r:99},a,clip.w,age/18,col,m[5]===2);
      }else circle(c,x,y,28+age*3,null,m[1]===3?gold:col,4-age/6);
    }
  }
  const q=C.sample(clip,t);
  glow(c,q.x,q.y,74,col,.53,.39);
  hero(c,imgs,clip.w,q.pose,q.x,q.y+7,94,q.face);
  c.restore();
}

class Painter{
  constructor(canvas,images){
    this.canvas=canvas;this.c=canvas.getContext('2d',{alpha:false});this.img=images;
    this.fx=[];this.bits=[];this.shock=0;this.danger=0;this.time=0;
    this.portrait=false;this.reduced=false;this.eco=false;
  }
  size(portrait,ratio){
    this.portrait=portrait;
    const w=portrait?H:W,h=portrait?W:H;
    const px=clamp(ratio,.75,2);
    if(this.canvas.width!==Math.round(w*px)||this.canvas.height!==Math.round(h*px)){
      this.canvas.width=Math.round(w*px);this.canvas.height=Math.round(h*px);
    }
  }
  upright(x,y,draw){
    const c=this.c;
    c.save();c.translate(x,y);if(this.portrait)c.rotate(-PI/2);
    draw(c);c.restore();
  }
  consume(s,ev,quiet=false){
    const p=s.p;
    for(const a of ev){
      const seconds={text:.77,impact:.45,area:.32,link:.48,break:.5,wound:.55,perfect:.48,trail:.29,
        ward:.22,clash:.51,summon:.54,phantom:.65,rage:.6,spawn:.48,defeat:.39,ultimate:.66,swing:.24,
        warp:.44,loose:.25,warn:.22,rifle:.18,cannon:.2}[a.type];
      if(!seconds||!Number.isFinite(a.x))continue;
      const fx={...a,age:0,duration:seconds,sign:Math.random()<.5?-1:1};
      this.fx.push(fx);
      if(a.type==='trail'){
        fx.w=s.weapon;fx.frame=14;fx.face=p.face;
      }
      if(a.type==='wound')this.danger=.45;
      const power=({wound:7,clash:6,rage:4,link:3,ultimate:8,break:5,impact:a.fin?3:1})[a.type];
      if(power&&!this.reduced&&!quiet){
        this.shock=Math.max(power,this.shock);
        if(!this.eco&&window.__WSS_PARTICLES!==false)for(let j=0;j<5+power*2;j++){
          const k=Math.random()*TAU,v=62+Math.random()*(135+power*21);
          this.bits.push({x:a.x,y:a.y,age:0,max:.14+Math.random()*.27,vx:Math.cos(k)*v,vy:Math.sin(k)*v,
            col:a.type==='wound'?red:a.type==='link'||a.type==='clash'?ice:j%2?gold:white});
        }
      }
    }
    if(this.fx.length>86)this.fx.splice(0,this.fx.length-86);
    if(this.bits.length>105)this.bits.splice(0,this.bits.length-105);
  }
  tick(dt){
    this.time+=dt;this.shock=Math.max(0,this.shock-43*dt);this.danger=Math.max(0,this.danger-dt);
    for(const f of this.fx)f.age+=dt;
    for(const b of this.bits){b.age+=dt;b.x+=b.vx*dt;b.y+=b.vy*dt;b.vy+=275*dt}
    this.fx=this.fx.filter(f=>f.age<f.duration);this.bits=this.bits.filter(b=>b.age<b.max);
  }
  // The camera turns in portrait. Props keep their own up direction like the actors.
  ornament(c,id,x,y,h,face=1,alpha=1){
    const img=this.img.relics;
    if(!img)return;
    c.save();c.translate(x,y);if(this.portrait)c.rotate(-PI/2);
    c.globalAlpha*=alpha;
    const t=tile(id,4,4,img);
    glow(c,h*.11,0,h*.87,'#030c1b',.78,.34);
    circle(c,0,0,h*.4,'#00102170',null,1,.33);
    if(id===10||id===5)glow(c,0,-3,h*1.17,'#ff9131',.4,.55);
    drawTile(c,img,t,0,0,h,face);
    if(id===5||id===10)glow(c,0,-h*(id===5?.51:.68),h*.54,'#ffbb4f',.4);
    c.restore();
  }
  // Bake all non-interactive structures, shadows and weathering once per room / resize.
  foundation(s){
    const k=C.chapter(s.stage),w=this.portrait?this.canvas.height:this.canvas.width,h=this.portrait?this.canvas.width:this.canvas.height;
    const key=[w,h,this.portrait,s.stage,s.cleared].join('.');
    if(this.base?.key===key)return this.base;
    const ground=this.base||document.createElement('canvas');this.base=ground;
    ground.key=key;ground.width=w;ground.height=h;
    const c=ground.getContext('2d',{alpha:false});c.setTransform(w/W,0,0,h/H,0,0);
    c.drawImage(this.img[names[k]],0,0,W,H);
    c.fillStyle=['#07172224','#09182d12','#1a0a1421'][k];c.fillRect(0,0,W,H);
    let u=1301+s.stage*513;
    const random=()=>((u=Math.imul(1664525,u)+1013904223>>>0)/4294967296);
    const sets=[
      [[0,113,154,111],[9,166,164,58],[2,298,114,80],[8,761,101,61],[14,848,119,76],[11,1037,171,135,-1],[0,974,182,78,-1],[14,38,375,83],[2,77,584,97],[8,152,593,54],[0,335,626,102],[9,401,618,61],[14,743,624,88],[8,1042,564,85],[15,985,587,65]],
      [[11,73,196,155],[0,144,155,100],[9,222,126,66],[11,392,110,99],[11,736,110,99,-1],[9,903,138,74],[12,1011,193,130,-1],[13,963,215,56],[0,1084,392,94,-1],[9,50,424,73],[12,180,608,116],[13,279,593,65],[9,850,615,91],[0,951,611,115],[11,1051,564,144,-1]],
      [[8,96,171,106],[14,172,146,81],[11,332,124,115],[0,402,121,73],[11,788,124,115,-1],[8,1024,171,106,-1],[14,946,146,81],[13,78,385,74],[13,1042,385,74,-1],[0,152,567,93],[9,214,590,69],[14,408,617,83],[14,712,617,83],[15,888,577,68],[0,970,567,93,-1]],
      [[6,126,176,127],[5,213,148,76],[12,358,112,98],[4,832,124,97,-1],[5,913,152,75],[6,1041,215,94,-1],[9,1067,377,73],[5,38,348,91],[4,104,577,112],[5,302,597,98],[6,370,609,71],[5,823,597,98],[12,988,601,130,-1],[13,909,617,56]],
      [[4,108,189,144],[5,201,167,81],[6,361,135,115],[8,744,99,75],[6,862,136,104,-1],[4,1011,189,144,-1],[5,934,167,78],[6,40,376,94],[6,1080,408,84],[8,143,565,85],[6,269,607,99],[5,409,617,87],[5,711,617,87],[6,881,607,96],[8,992,565,85]],
      [[6,95,168,128],[8,161,174,68],[5,273,131,110],[4,360,114,96],[4,760,114,96,-1],[5,847,131,110],[6,1025,168,128,-1],[8,955,174,68],[5,47,359,95],[5,1073,359,95],[4,189,579,133],[13,270,586,60],[5,387,615,103],[5,733,615,103],[13,850,586,60,-1],[4,931,579,133,-1]],
      [[12,144,172,141],[9,234,148,79],[13,209,201,61],[0,377,110,93],[11,834,161,139],[13,805,166,61],[9,996,129,94],[0,1060,197,119,-1],[11,38,385,129],[13,1040,376,78],[9,113,584,107],[0,195,600,99],[13,412,576,70],[12,816,608,138,-1],[9,914,581,88],[11,1032,565,163,-1]],
      [[11,70,217,184],[0,165,152,111],[13,215,176,74],[11,350,117,118],[11,770,117,118,-1],[0,930,152,113,-1],[12,1032,202,130,-1],[13,111,351,59],[9,1069,420,85],[12,158,601,121],[13,252,559,73],[9,363,621,71],[0,737,630,96],[11,923,607,161,-1],[13,981,615,82],[9,1057,591,91]],
      [[11,97,202,184],[8,199,158,88],[0,278,109,95],[11,373,116,111],[11,747,116,111,-1],[0,842,109,95,-1],[8,921,158,88],[11,1023,202,184,-1],[13,48,393,81],[13,1072,393,81,-1],[11,202,598,147],[8,305,590,80],[15,388,614,71],[15,732,614,71],[8,815,590,80],[11,918,598,147,-1]]
    ];
    this.sceneryList=sets[s.stage];
    for(const [id,x,y,size] of this.sceneryList){
      const warm=k===2?'#f97322':k===0?'#ffaf56':'#b9dfff';
      glow(c,x,y,size*1.45,warm,.12,.68);
      for(let j=0;j<26;j++){
        const a=random()*TAU,r=(.3+random()*1.46)*size;
        const px=x+r*Math.cos(a),py=y+r*Math.sin(a)*.7;
        if(px<36||px>W-36||py<74||py>588)continue;
        c.save();c.translate(px,py);c.rotate(random()*PI);c.scale(.54+random(),.58+random()*.49);
        if(k===0){
          c.fillStyle=['#d8642ab3','#a33720b0','#e9a151a1'][j%3];
          c.beginPath();c.moveTo(0,5);for(const [x,y] of [[-6,0],[-3,0],[-4,-5],[-1,-2],[0,-7],[2,-2],[5,-4],[3,0],[6,0]])c.lineTo(x,y);c.fill();
          line(c,0,4,0,7,'#52302bba');
        }else if(k===1){
          if(j%4===0)circle(c,0,0,2.8,'#ea8b9d9c',null,1,.6);
          else circle(c,0,0,2+random()*12,'#c5e9ff2b',null,1,.5);
        }else{
          c.fillStyle=j%3?'#150d15ac':'#d3632196';c.fillRect(0,0,random()*9,2+random()*3);
        }
        c.restore();
      }
    }
    for(const [id,x,y,size,face] of this.sceneryList){
      this.ornament(c,id,x,y,size,face,.91);
    }
    c.fillStyle=['#091e2824','#142d4b36','#2d0b2030'][k];c.fillRect(0,0,W,H);
    return ground;
  }
  fixtures(s){
    const c=this.c,t=this.reduced||this.eco?0:this.time;
    for(const o of s.objects||[]){
      const {id,x,y}=o;
      const color=id===10?'#ffb36e':id===7?'#a9e6ff':id===3?'#9effdc':gold;
      if(o.spent){
        if(id===3||id===10){
          circle(c,x,y,31,'#15152160',null,1,.48);
          for(let i=0;i<11;i++){
            const a=i*2.4,r=7+3*i;
            const px=x+Math.cos(a)*r,py=y+.6*Math.sin(a)*r;
            line(c,px,py,px+Math.cos(a+1.7)*7,py+Math.sin(a+1.7)*6,i%3?'#3a2525':'#ae6942',4);
          }
        }else this.ornament(c,id,x,y,67,1,.47);
        continue;
      }
      const near=distance(s.p,o)<89||s.enemies.some(e=>distance(e,o)<71);
      const size=id===3?54:id===7?82:68;
      this.upright(x,y,ctx=>{
        glow(ctx,0,0,58,color,.33+.08*Math.sin(t*4+x),.5);
        circle(ctx,0,0,40,null,color+'cd',2,.45);
        ctx.setLineDash([10,7]);ctx.lineDashOffset=-t*14;
        circle(ctx,0,0,45,null,color+'a5',1.4,.45);ctx.setLineDash([]);
      });
      this.ornament(c,id,x,y,size,1,near?.53:1);
      if(!near)this.upright(x,y,ctx=>{
        const name=({1:'振军',3:'回气',7:'凝霜',10:'引燃'})[id];
        label(ctx,name,0,22,17,color);
      });
    }
  }
  scenery(s){
    const c=this.c,t=this.time,k=C.chapter(s.stage);
    c.drawImage(this.foundation(s),0,0,W,H);
    this.fixtures(s);
    if(this.reduced||this.eco||window.__WSS_PARTICLES===false)return;
    for(const [id,x,y,h] of this.sceneryList){
      if(id===5)this.upright(x,y,c=>glow(c,0,-h*.51,h*.48,'#ffb64b',.26+.14*Math.sin(t*4+x)));
      if(id===8||id===2)this.upright(x,y,c=>{
        const scale=id===8?1:.45;
        c.save();c.translate(id===8?0:-h*.16,-h*(id===8?.95:.65));c.scale(scale,scale);
        for(let j=0;j<3;j++){
          const phase=(t*.48+j/3)%1;
          c.strokeStyle='rgba(211,239,248,'+(.36*(1-phase))+')';c.lineWidth=1+phase*4;
          c.beginPath();c.moveTo(0,0);
          c.bezierCurveTo(-12*Math.sin(t+j),-28,24*Math.cos(t+j),-29*phase,phase*21,-66*phase);c.stroke();
        }
        c.restore();
      });
    }
    for(const o of s.objects||[])if(!o.spent&&o.id===10)this.upright(o.x,o.y,c=>{
      glow(c,0,-44,49,'#ff8d21',.39+.18*Math.sin(t*14+o.x));
      for(let j=0;j<5;j++){
        const rise=(t*41+j*11)%55;
        line(c,Math.sin(j*7+rise*.06)*13,-44-rise,j*5-9,-47-rise,'#ffc3729f',1.6);
      }
    });
    const count=[27,55,40][k];
    for(let i=0;i<count;i++){
      const v=i*125.33,size=1.2+(i%4)*.75;
      const x=(v*1.48+(t*(k===0?31:17)+Math.sin(t*.96+v)*28)+60)%(W+20);
      const y=((v*1.66+t*((k===2?-1:1)*(22+i%5*7)))%(H+48)+H+48)%(H+48)-24;
      if(k===0){
        c.save();c.translate(x,y);c.rotate(v+.69*t);c.fillStyle=i%2?'#f4a23ea0':'#e1522bab';
        c.beginPath();c.moveTo(-size*2,0);c.quadraticCurveTo(.8*size,-1.6*size,size*2,0);
        c.quadraticCurveTo(0,1.6*size,-size*2,0);c.fill();c.restore();
      }else if(k===1)circle(c,x,y,size*.55,'#d6edff88');
      else{
        line(c,x,y,x+2,y-4,'#ff8b34c2',size*.7);
        if(i%3===0)glow(c,x,y,7,'#ff8237',.55);
      }
    }
  }
  under(s){
    const c=this.c,time=this.time,p=s.p;
    if(s.step===0&&s.practice===true){
      circle(c,s.goal.x,s.goal.y,43,'#58ffe52a',ice,2);
      circle(c,s.goal.x,s.goal.y,32+7*Math.sin(4*time),null,ice+'ad',1.6);
      this.upright(s.goal.x,s.goal.y,c=>label(c,'入',0,1,26,ice));
    }
    if(s.relic){
      const o=s.relic;
      glow(c,o.x,o.y,70,'#39f6d7',.35);
      circle(c,o.x,o.y,49,'#6bebca38',ice,2);c.beginPath();c.arc(o.x,o.y,44,-PI/2,-PI/2+TAU*s.beacon/42);
      c.strokeStyle=white;c.lineWidth=4;c.stroke();
      this.upright(o.x,o.y,c=>label(c,'泉',0,0,29,ice));
    }
    if(s.ward?.stones)for(const stone of s.ward.stones){
      const col=stone.on?gold:ice;
      c.save();c.setLineDash([14,7]);circle(c,stone.x,stone.y,60,col+'26',col,2);c.restore();
      circle(c,stone.x,stone.y,50,null,col,2);glow(c,stone.x,stone.y,42,col,.58);
      this.upright(stone.x,stone.y,c=>label(c,stone.on?'明':'踏',0,0,34,col));
    }
    const chief=C.captain121(s);
    if(chief){
      c.save();
      if(s.diff>=2){
        c.setLineDash([8,9]);
        for(const e of s.enemies)if(e!==chief&&e.hp>0&&distance(e,chief)<=272){
          line(c,e.x,e.y,chief.x,chief.y,'#8ce4ffb8',2.2);
          circle(c,e.x,e.y,e.r+5,null,'#84d5ffc4',2);
        }
        c.setLineDash([]);
      }
      c.translate(chief.x,chief.y);c.rotate(this.reduced?0:s.tick*.021);
      const radius=chief.r+14;
      for(let i=0;i<4;i++){
        c.rotate(PI*.5);
        c.beginPath();c.arc(0,0,radius,.12,1.31);c.lineWidth=3;c.strokeStyle=gold;c.stroke();
        c.fillStyle=white;c.fillRect(radius-4,-3,7,6)
      }
      c.restore();
    }
    for(const e of s.enemies){
      const q=e.move;
      if(q?.shape==='ring'&&q.smart121)circle(c,q.x,q.y,q.inner-4,'#20edbd26',ice,3);
    }
    for(const z of s.zones){
      if(z.cancelled)continue;
      telegraph(c,z);
      if(z.order121&&z.shape==='ring'){
        circle(c,z.x,z.y,z.inner-4,'#20edbd26',ice,4);
        this.upright(z.x,z.y,c=>label(c,'生门',0,0,24,ice));
      }
    }
    for(const e of s.enemies)if(e.move)telegraph(c,e.move);
    for(const g of [s.echo,s.mirror]){
      if(!g)continue;
      const col=g.hostile?'#ee90ff':ice;
      c.save();c.strokeStyle=col+'c0';c.lineWidth=2;c.setLineDash([5,5]);c.beginPath();
      for(let t=g.time;t<C.LEN;t+=4){const q=C.ghostAt(g,t);if(t===g.time)c.moveTo(q.x,q.y);else c.lineTo(q.x,q.y)}
      c.stroke();c.restore();
    }
    if(Number.isFinite(this.aim)){
      const w=s.weapon,r=C.WEAPONS[w].reach,from=offset(p,this.aim,27),to=offset(p,this.aim,r);
      c.save();c.setLineDash([5,7]);line(c,from.x,from.y,to.x,to.y,'#fff1c795',2);c.restore();
      if(w===1){
        const near=offset(p,this.aim,136);
        line(c,near.x,near.y,to.x,to.y,'#fff8deae',4);
      }
      if(w<2||w===3)circle(c,to.x,to.y,4,white);
    }
    if(p.charge){
      const end=offset(p,p.dir,s.weapon===4?900:568);
      const hot=s.weapon===4?p.charge>=28&&p.charge<=36:p.charge>=39;
      line(c,p.x,p.y,end.x,end.y,hot?gold+'df':ice+'58',hot?4:2);
    }
    if(s.weapon===1&&!p.attack&&!p.guard&&!p.evading&&!Number.isFinite(this.aim)){
      const a=C.choose(s),to=offset(p,a,201),from=offset(p,a,136);
      line(c,from.x,from.y,to.x,to.y,white+'9a',4);
    }
  }
  actor(s){
    const p=s.p,c=this.c;
    const y=p.y;
    if(p.evading&&!this.reduced){
      for(let i=3;i>0;i--){
        const o=offset(p,p.dashDir,-i*17);
        this.upright(o.x,o.y,c=>hero(c,this.img,s.weapon,14,0,8,79,p.face,.47-i*.1));
      }
    }
    const status=p.guard?ice:p.charge>=39?gold:ice;
    this.upright(p.x,y,c=>{
      circle(c,0,4,33,'#040e19a9',null,1,.4);
      glow(c,0,1,46,status,.38,.45);
      circle(c,0,3,36,null,'#161226',9,.48);
      circle(c,0,3,36,null,'#ffdd66',5,.48);
      circle(c,0,3,28,null,'#fff9cd',2,.48);
      if(p.guard||p.immune>0||p.attack?.art||p.perfect){
        const col=p.guard?'#95fff5':p.immune?'#ffe6ba':'#ffe18e';
        glow(c,0,-29,63,col,.41);
        if(p.guard)circle(c,0,-28,48,ice+'26',ice,2.5);
        else if(p.immune>15&&!p.attack?.art)circle(c,0,-23,44,null,col+'83',1.5);
      }
      const facing=this.portrait?Math.abs(Math.sin(p.dir))<.2?p.face:Math.sin(p.dir)>0?-1:1:p.face;
      const frame=C.pose(s),lift=frame===10?12:0;
      hero(c,this.img,s.weapon,frame,0,8-lift,79,facing,p.immune>16&&p.hit===0&&s.tick%10<3?.53:1);
      if(p.charge){
        if(s.weapon===4){
          const hot=p.charge>=28&&p.charge<=36;
          bar(c,-39,-90,78,7,p.charge/40,hot?gold:ice);c.strokeStyle=gold;c.lineWidth=2;c.strokeRect(15,-93,17,13);
          label(c,hot?'松手':p.charge>36?'过时':'凝神',0,-108,hot?23:17,hot?gold:ice);
        }else{
          bar(c,-27,-90,54,6,p.charge/40,p.charge>=39?gold:ice);
          if(p.charge>=39)label(c,'满弦',0,-103,18,gold);
        }
      }
      if(p.guard)badge(c,0,-93,'架',ice);
    });
    const a=Number.isFinite(this.aim)?this.aim:p.dir;
    c.save();c.translate(p.x,p.y);c.rotate(a);c.fillStyle=white;
    c.beginPath();c.moveTo(30,0);c.lineTo(20,-5);c.lineTo(21,5);c.fill();c.restore();
    circle(c,p.x,p.y,3.7,white,'#163034',1.3);
  }
  mob(s,e){
    const boss=e.type>=6,size=[65,64,82,69,76,64,114,118,123][e.type];
    const f=e.move?2:e.flash?3:e.break||e.stun||e.hit>3?4:e.speed>.35?Math.floor(e.walk/18)%2:0;
    const y=e.y,hp=e.hp/e.max;
    const a=e.move?.a??e.dir;
    if(e.type===4&&!e.break){
      const c=this.c;c.beginPath();c.arc(e.x,y,41,e.dir-1.43,e.dir+1.43);c.lineWidth=5;c.strokeStyle=ice+'bb';c.stroke();
    }
    this.upright(e.x,y,c=>{
      const sign=this.portrait?Math.sin(a)>0?-1:1:Math.cos(a)>0?1:-1;
      glow(c,0,3,e.r*1.68,'#020a10',.77,.45);
      circle(c,0,3,e.r*1.18,'#030d184d',null,1,.35);
      if(e.spawn)circle(c,0,2,e.r+10,null,gold,1.5,.56);
      if(e.burn)glow(c,0,-13,47,'#ff6537',.69);
      if(e.hit>0)glow(c,0,-21,e.r*2.3,white,.42);
      if(boss&&s.ward){
        glow(c,0,-46,95,gold,.46);circle(c,0,-41,73,gold+'15',gold+'a8',2);
      }
      const vis=e.spawn?1-e.spawn/25:e.blink&&!e.move?.4:1;
      foe(c,this.img,e.type,f,0,8-(e.type===3||e.type===7?4*Math.sin(this.time*3.4+e.id):0),size,sign,vis);
      if(e.hit>3&&!this.eco&&!this.reduced){
        c.save();c.globalCompositeOperation='lighter';
        foe(c,this.img,e.type,f,0,8,size,sign,.43);c.restore();
      }
      let yy=-size-6;
      if(!boss){
        bar(c,-24,yy,48,5,hp,e.elite?'#ffb062':'#ff8171');
        if(e.elite)badge(c,-35,yy+1,'锐','#ff9b6a');
        bar(c,-24,yy+6,48,2,e.poise/(e.posture||C.FOES[e.type].poise),gold);
      }
      if(e.break)badge(c,0,yy-13,'破',gold);
      else if(e.id===s.order121?.id)badge(c,0,yy-14,e.id===s.mark?'令':'阵',gold);
      else if(e.id===s.mark)badge(c,0,yy-14,'令',gold);
      if(e.move){
        const z=e.move,ready=z.life<=C.guardTime(s),col=z.parryable?gold:red;
        const tx=e.id===s.mark||e.id===s.order121?.id?33:0;
        yy-=boss?2:16;
        if(!this.portrait&&y+yy<99)yy=103-y;
        if(boss&&!this.portrait&&y<212)yy=-69;
        const rad=11+13*z.life/z.max;
        if(z.link121)circle(c,tx,yy,rad+5,null,col,2.3);
        if(z.smart121&&!boss&&z.life>13&&z.life>z.max-27)
          label(c,z.name,tx,yy-25,18,col);
        if(ready)glow(c,tx,yy,34,col,.7);
        circle(c,tx,yy,rad,'#1e1923c4',ready?white:col,ready?3:1.6);
        label(c,z.kind==='shoot'?'矢':z.parryable?'架':'闪',tx,yy,ready?20:17,ready?white:col);
      }
    });
  }
  phantom(s,g){
    const o=C.ghostAt(g),col=g.hostile?'#ff8fb2':ice;
    this.upright(o.x,o.y,c=>{
      let sign=this.portrait?(Math.sin(o.dir)>0?-1:1):o.face;
      glow(c,0,-21,65,col,.54);circle(c,0,0,27,col+'62',col,2,.46);
      c.save();c.globalAlpha=.66;c.globalCompositeOperation='screen';
      hero(c,this.img,g.clip.w,o.pose,0,7,80,sign);c.restore();
      if(g.guard)circle(c,0,-28,48,null,col,2);
      badge(c,0,-90,g.hostile?'敌':'影',col);
      bar(c,-22,-75,44,3,1-Math.max(g.time,0)/C.LEN,col);
    });
  }

  effects(s){
    const c=this.c;
    for(const f of this.fx){
      const t=f.age/f.duration,k=1-(1-t)**2,x=f.x,y=f.y;
      c.save();c.globalAlpha=Math.min(1,(1-t)*1.7);
      switch(f.type){
        case 'swing':slash(c,f.zone,f.a,f.w,t,f.fin?gold:ice,f.fin);break;
        case 'rifle':case 'cannon':{
          const a=f.a,r=f.type==='cannon'?49:68,pt=offset(f,a,r),col=f.type==='cannon'?'#ff9232':ice;
          const q=offset(f,a,r+54*k);
          glow(c,pt.x,pt.y,r*.68,col,.82);line(c,pt.x,pt.y,q.x,q.y,white,6*(1-t));
          break;
        }
        case 'loose':{
          const o=offset(f,f.a,25+k*31);
          glow(c,o.x,o.y,24,f.enemy?gold:ice,.55);
          break;
        }
        case 'area':{
          const z=f.zone,col=f.source==='enemy'?gold:f.source==='danger'?red:f.source==='fire'?'#ffa24f':f.source==='art'?gold:ice;
          if(z.shape==='sector'||z.shape==='lane'){
            slash(c,z,z.a??angle(z,z.to),z.shape==='lane'?1:0,t,col,false);
          }
          trace(c,z);c.fillStyle=col+'39';c.fill('evenodd');c.strokeStyle=col+'ac';c.lineWidth=2;c.stroke();
          if(z.shape==='disc'||z.shape==='ring'){
            const inner=z.inner||0,r=inner+(z.r-inner)*k;
            circle(c,x,y,r,null,col+'b0',3+7*(1-k));
            if(!inner)glow(c,x,y,z.r*.85,col,.31);
            if(f.source==='art'&&!this.eco){
              for(let i=0;i<5;i++)brush(c,x,y,r+6,t+TAU*i/5,.6,white,4);
            }
          }
          break;
        }
        case 'trail':{
          const o=offset(f,f.a,117*k);
          line(c,x,y,o.x,o.y,ice+'69',12*(1-t));line(c,x,y,o.x,o.y,white,2);
          break;
        }
        case 'clash':case 'break':case 'link':case 'warp':case 'perfect':{
          const col=f.type==='break'||f.type==='clash'?gold:ice;
          if(f.to){line(c,x,y,f.to.x,f.to.y,col+'55',16*(1-k));line(c,x,y,f.to.x,f.to.y,white,2)}
          const r=(f.r?f.r+45:79)*k;
          circle(c,x,y,r,null,col,5*(1-k)+1);
          if(!this.reduced)for(let j=0;j<4;j++)brush(c,x,y,r,t*3+j*PI*.5,.7,col,9*(1-t));
          glow(c,x,y,67,col,.41);
          break;
        }
        case 'ultimate':{
          glow(c,x,y,147,gold,.3);
          if(!this.reduced){
            circle(c,x,y,155*k,null,white+'ab',3);
            this.upright(x,y,c=>{
              const img=this.img.seals;
              drawTile(c,img,tile(7,4,4,img),0,-31,99+k*71,1,(1-t)*.77);
            });
          }
          break;
        }
        case 'spawn':case 'summon':case 'phantom':case 'rage':{
          const col=f.type==='summon'?ice:f.type==='rage'?red:gold;
          circle(c,x,y,(f.r||54)*(1.76-k),null,col+'ab',2.3);
          glow(c,x,y,54,col,.46);
          break;
        }
        case 'defeat':{
          this.upright(x,y,c=>foe(c,this.img,f.kind,4,18*f.face*k,8-k*11,f.kind>5?117:72,f.face,1-k));
          break;
        }
      }
      c.restore();
    }
    for(const v of this.bits){
      c.save();c.globalAlpha=1-v.age/v.max;
      line(c,v.x,v.y,v.x-v.vx*.032,v.y-v.vy*.032,v.col,2.2);c.restore();
    }
    for(const f of this.fx){
      if(!['text','impact','wound'].includes(f.type))continue;
      const t=f.age/f.duration,isText=f.type==='text',hurt=f.type==='wound';
      const col=isText?f.color:hurt?'#ff9177':f.blocked?'#9eb6c6':f.source==='echo'?ice:f.tip||f.fin?gold:white;
      const size=isText?24:hurt?27:f.fin?24:19;
      this.upright(f.x,f.y,c=>{
        c.globalAlpha=Math.min(1,(1-t)*2);
        label(c,isText?f.text:(hurt?'−':'')+f.n,(isText?0:31+t*13)*f.sign,-62-(isText?34:0)-t*38,size,col,
          isText?'Chiling,KaiTi,serif':'Georgia,serif');
      });
    }
  }
  playerPin130(p){
    const up=this.portrait?p.x:p.y,side=this.portrait?H-p.y:p.x;
    const sidePin=up<185||p.guard||p.charge;
    const dir=side>(this.portrait?H:W)/2?-1:1;
    this.upright(p.x,p.y,c=>{
      c.translate(sidePin?dir*56:0,sidePin?-49:-106);
      c.beginPath();
      c.moveTo(-20,-19);c.lineTo(20,-19);c.lineTo(20,12);
      if(!sidePin)c.lineTo(0,30);
      c.lineTo(-20,12);c.closePath();
      c.fillStyle='#ffdf72';c.strokeStyle='#170e19';c.lineWidth=7;c.stroke();c.fill();
      c.strokeStyle='#fff7cf';c.lineWidth=2;c.stroke();
      if(sidePin){
        c.beginPath();c.moveTo(-dir*18,-12);c.lineTo(-dir*33,-3);c.lineTo(-dir*18,6);
        c.strokeStyle='#241324';c.lineWidth=4;c.stroke();c.fill()
      }
      c.fillStyle='#23142a';c.font='900 26px "Microsoft YaHei",sans-serif';
      c.textAlign='center';c.textBaseline='middle';c.fillText('我',0,-2);
    })
  }

  draw(s,aim){
    const c=this.c,w=this.canvas.width,h=this.canvas.height;
    c.setTransform(w/(this.portrait?H:W),0,0,h/(this.portrait?W:H),0,0);
    if(this.portrait){c.translate(H,0);c.rotate(PI/2)}
    if(this.shock>0&&!this.reduced)c.translate(Math.sin(this.time*110)*this.shock,Math.cos(this.time*96)*this.shock*.63);
    this.aim=aim;
    c.lineJoin='round';c.lineCap='round';
    this.scenery(s);this.under(s);
    const mobs=s.enemies.slice().sort((a,b)=>this.portrait?a.x-b.x:a.y-b.y);
    for(const e of mobs)this.mob(s,e);
    if(s.mirror)this.phantom(s,s.mirror);
    if(s.echo)this.phantom(s,s.echo);
    this.actor(s);
    this.effects(s);
    this.playerPin130(s.p);
    for(const b of s.shots)arrow(c,b);
    for(const z of s.zones){
      if(z.ghost||z.lesson||z.life<=13&&!z.good&&z.shape==='disc'){
        this.upright(z.x,z.y,c=>badge(c,0,0,z.ghost?'架':'闪',z.ghost?gold:red));
      }
    }
    if(this.danger>0&&!this.reduced){
      c.save();c.globalAlpha=this.danger*.95;
      const g=c.createRadialGradient(W/2,H/2,55,W/2,H/2,584);
      g.addColorStop(0,'#811a0a00');g.addColorStop(1,'#e83516ae');
      c.fillStyle=g;c.fillRect(0,0,W,H);c.restore();
    }
  }
}
// Short percussive sounds only. The main game's music and master mute are left untouched.
class Foley{
  constructor(){this.enabled=true;this.last={}}
  wake(){
    if(!this.enabled)return;
    try{
      if(!this.ctx){
        if(typeof initAudio==='function')initAudio();
        this.ctx=(typeof audioCtx!=='undefined'&&audioCtx)||new AudioContext();
        this.noise=this.ctx.createBuffer(1,Math.floor(this.ctx.sampleRate*.34),this.ctx.sampleRate);
        const data=this.noise.getChannelData(0);
        for(let i=0;i<data.length;i++)data[i]=Math.random()*2-1;
      }
      if(this.ctx.state==='suspended')this.ctx.resume().catch(()=>{});
    }catch{}
  }
  play(type){
    const c=this.ctx;
    if(!c||!this.enabled||document.hidden||typeof soundEnabled!=='undefined'&&!soundEnabled)return;
    const t=c.currentTime;
    if(t-(this.last[type]??-1)<.065)return;
    this.last[type]=t;
    function tone(from,to,dur,vol,noise=false){
      const g=c.createGain();
      let node;
      if(noise){
        node=c.createBufferSource();node.buffer=this.noise;
        const f=c.createBiquadFilter();f.type='bandpass';f.Q.value=.9;
        f.frequency.setValueAtTime(from,t);f.frequency.exponentialRampToValueAtTime(to,t+dur);
        node.connect(f);f.connect(g);
      }else{
        node=c.createOscillator();node.type='sine';
        node.frequency.setValueAtTime(from,t);node.frequency.exponentialRampToValueAtTime(to,t+dur);node.connect(g);
      }
      g.connect(c.destination);g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(vol,t+.007);g.gain.exponentialRampToValueAtTime(.0001,t+dur);
      node.start(t);node.stop(t+dur);
    }
    const fx=tone.bind(this);
    try{
      if(type==='rifle'||type==='cannon'){fx(type==='rifle'?7000:3100,190,.18,.21,true);fx(187,38,.25,.105)}
      else if(type==='drum'){fx(166,48,.32,.18);fx(452,71,.16,.16,true)}
      else if(type==='bell'){fx(862,841,.8,.055);fx(1322,1298,.68,.024)}
      else if(type==='shatter'){fx(2980,720,.23,.15,true);fx(380,69,.14,.04)}
      else if(type==='impact'){fx(840,160,.12,.15,true);fx(176,64,.1,.056)}
      else if(type==='swing'||type==='loose')fx(type==='swing'?3680:870,580,.19,.13,true);
      else if(type==='trail'||type==='warp')fx(1910,150,.3,.11,true);
      else if(type==='warn'){fx(418,699,.16,.014);fx(1500,480,.14,.04,true)}
      else if(type==='clash'||type==='break'||type==='link'){
        fx(4400,1400,.24,.12,true);fx(1349,1309,.38,.047);fx(2847,2720,.26,.022);
      }else if(type==='wound'||type==='rage'||type==='lost'){fx(157,32,.29,.11);fx(720,79,.29,.24,true)}
      else if(type==='ultimate'||type==='summon'||type==='won'){fx(129,45,.39,.09);fx(392,3880,.32,.17,true)}
      else if(type==='pick'||type==='ready'||type==='cleared'){fx(848,1390,.21,.028)}
    }catch{}
  }
}
window.CraneView={Painter,Foley,preload,preview,hero,foe};
})();
