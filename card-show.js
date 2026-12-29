/* 千将纪 · 百工绘牌。只处理已公开的牌面和屏幕坐标，不介入规则或等待链。 */
const CardShow = (() => {
  'use strict';
  const TAU=Math.PI*2,PI=Math.PI,{cos,sin,abs,pow}=Math;
  const clamp=(v,lo=0,hi=1)=>Math.max(lo,Math.min(hi,v));
  const mix=(a,b,t)=>a+(b-a)*t;
  const smooth=t=>(t=clamp(t),t*t*(3-2*t));
  const ease=t=>1-(1-clamp(t))**3;
  // 名称、主光与辅光、飞行笔法、拱高、转角、横摆、时长。图例序号沿用藏品 ID。
  const inks=[
    ['翎羽开屏','ffe29a','ffa340','glide',.24,-.48,.06,530],
    ['朱玺泼墨','ff6448','fff0ca','stamp',.12,.7,-.11,490],
    ['月轮归鹤','c6d4ff','c498ff','lune',.38,-.87,.14,570],
    ['青锋拂柳','a3ff9b','f1e471','cut',.08,-.32,.27,470],
    ['双鹤合鸣','ff997d','fff6ce','helix',.31,.36,.13,595],
    ['凤翼燎原','ffc23d','fe4b22','rise',.35,-.41,.15,560],
    ['日蚀金环','ffdd6c','ff8932','eclipse',.25,.68,-.21,545],
    ['宫灯初上','ff6b39','ffe2a0','float',.34,-.3,.19,580],
    ['青玉流檐','52f0dd','f8d993','vault',.17,.45,.22,540],
    ['天街放灯','e299ff','ffd069','ladder',.42,.38,-.14,615],
    ['棠蕊落瓷','e1f6ff','7296ff','petal',.25,-.56,.2,540],
    ['跃鲤穿潭','4ae0ff','f1fff9','leap',.32,.83,.16,595],
    ['绯缎回旋','ff566a','ffcdaa','ribbon',.16,-.63,.25,545],
    ['霜绽冰纹','b9fff7','809aff','shard',.18,.5,-.25,475],
    ['金缮回炉','ffba62','4f9bff','kiln',.29,.83,.24,605],
    ['新篁听雨','8bf4ba','d0fe6c','spear',.05,-.26,.09,460],
    ['墨竹推窗','c0fce5','ffe5a3','fold',.21,.94,.12,550],
    ['银杏成扇','ffe488','ff8528','leaf',.32,-.74,.16,580],
    ['九重竹阵','7dfbe8','dfff88','lattice',.16,.38,.21,515],
    ['燕剪春风','c6ff81','70ffcf','swift',.06,-.38,-.21,470],
    ['杏宫垂璎','ffdc90','ff835d','gate',.21,-.69,.12,565],
    ['焰心绽蕊','ff64a4','ffad4a','rose',.23,.57,.24,550],
    ['孔雀开屏','55f6bb','79adff','fan',.32,-.63,-.12,610],
    ['棱镜折星','ff74da','d9edff','prism',.21,.41,.2,495],
    ['彩绫织锦','ffb065','71f5e6','braid',.17,-.49,.24,590],
    ['新月悬湾','caf9ff','6ca5ff','crescent',.36,-.88,.14,560],
    ['冰彗裂空','59edff','fbffff','comet',.08,.32,-.1,445],
    ['昼星连珠','fff5bb','ffbe47','stars',.25,.6,.13,535],
    ['双旋星涡','8ac5ff','8092ff','swirl',.12,-.68,.21,605],
    ['天球运转','f4de9e','70abff','orbit',.36,.58,.23,585],
    ['汽阀喷流','fcd26b','ffc8a5','jet',.1,.44,.1,470],
    ['联动齿轮','64ffdc','ffbd55','cog',.19,-.8,.19,520],
    ['夜枭振翼','ffcf77','9cd8ff','owl',.38,.37,.1,555],
    ['三相过载','fe77ff','a896ff','reactor',.21,.7,-.16,505],
    ['时针逆行','ffdb80','ff884f','rewind',.26,-.62,.11,675],
    ['游龙点睛','78c6ff','fff2bc','serpent',.16,-.47,.29,555],
    ['獠牙破甲','ff4166','fff1ca','bite',.08,.62,-.21,470],
    ['玄翼掩日','6bf9ff','889dff','umbra',.38,-.52,.15,575],
    ['紫霆吐息','e097ff','9761ff','beam',.07,.38,.08,500],
    ['九印镇岳','ffc857','ff6347','seals',.24,-.84,.12,630],
    ['潮头卷雪','a7efff','418eff','wave',.23,.7,-.22,525],
    ['银鳞追月','fcffff','ffd990','dive',.38,-.62,.17,550],
    ['天光骤雨','ffaca2','79e2ff','shower',.27,.42,-.18,540],
    ['赤浪重山','ff526e','ffdcc6','surf',.21,-.64,.2,565],
    ['沉锚归墟','62faee','d0f8ff','maelstrom',.1,.81,.25,580],
    ['霓虹交刃','fe4ad3','43f8ff','cross',.12,-.74,.16,465],
    ['磁弧连击','ffe164','52aaff','spark',.16,.4,.16,455],
    ['机甲展开','9ba5ff','d7fbff','servo',.19,-.63,.22,540],
    ['红莲爆裂','ff5c63','ffc550','lotus',.31,.54,-.12,570],
    ['星冠加冕','fee79a','ed69ff','crown',.38,-.51,.14,650]
  ].map(([title,f,s,stroke,lift,spin,wave,duration])=>({title,f:'#'+f,s:'#'+s,stroke,lift,spin,wave,duration}));
  const ranges=['鹤引','大唐','青花','竹海','矿彩','霜月','机巧','玄龙','浮世','斗魂'];
  function description(skin){return skin.name+' · '+inks[skin.id].title}
  function chosen(){
    const state=PokerWardrobe.wardrobe(PROFILE?.pavilion67||{});
    return state.crossMode?PokerWardrobe.collection[state.back]:null;
  }
  function disabled(skin){
    return !skin||document.hidden||WssMotion.reduced()||window.__WSS_PARTICLES===false;
  }
  function center(el,root,box){
    if(!el)return null;
    const r=el.getBoundingClientRect(),a=box||root.getBoundingClientRect();
    if(!r.width||!r.height||r.top>=a.bottom||r.bottom<=a.top||r.right<=a.left||r.left>=a.right)return null;
    return {x:clamp(r.left+r.width/2-a.left,12,a.width-12),y:clamp(r.top+r.height/2-a.top,12,a.height-12)};
  }
  const sprites=[],paths=new Map();
  function sprite(n){
    const i=Math.floor(n/10);
    if(!sprites[i]){const a=new Image();a.decoding='async';TablePaint110.prepare(a,'ink/back110-'+i+'.webp');sprites[i]=a}
    return sprites[i]
  }
  function pen(ctx,color,w=1){
    ctx.lineWidth=w;ctx.strokeStyle=color;ctx.stroke()
  }
  function ring(ctx,x,y,w,h,color,weight=1,spin=0,from=0,to=TAU){
    ctx.beginPath();ctx.ellipse(x,y,Math.max(.01,w),Math.max(.01,h),spin,from,to);pen(ctx,color,weight)
  }
  function disc(ctx,x,y,r,color){
    if(r<.05)return;
    ctx.beginPath();ctx.arc(x,y,r,0,TAU);ctx.fillStyle=color;ctx.fill()
  }
  function mark(ctx,path,fill,stroke,width=1){
    if(!paths.has(path))paths.set(path,new Path2D(path));
    const v=paths.get(path);
    if(fill){ctx.fillStyle=fill;ctx.fill(v)}
    if(stroke){ctx.lineWidth=width;ctx.strokeStyle=stroke;ctx.stroke(v)}
  }
  function at(c,x,y,a,size,paint,sy=size){
    c.save();c.translate(x,y);c.rotate(a);c.scale(size,sy);paint();c.restore()
  }
  function rays(c,n,r,a,paint){
    const step=TAU/n;
    for(let i=0;i<n;i++){
      const t=a+i*step;
      at(c,r*cos(t),r*sin(t),t,1,()=>paint(i,t))
    }
  }
  function star(c,x,y,r,color,a=0){
    if(r<=0)return;
    at(c,x,y,a,r*.1,()=>mark(c,'M-8 0Q0 -1 0 -12Q1 0 8 0Q0 1 0 12Q-1 0 -8 0Z',color));
  }
  const lights=new Map();
  function halo(c,x,y,r,col,alpha=1,h=r){
    if(r<.2||h<.2||alpha<=.01)return;
    if(!lights.has(col)){
      const tile=document.createElement('canvas');tile.width=tile.height=100;
      const cc=tile.getContext('2d'),g=cc.createRadialGradient(50,50,0,50,50,50);
      g.addColorStop(0,col);g.addColorStop(.16,col+'a0');g.addColorStop(.43,col+'40');g.addColorStop(1,col+'00');
      cc.fillStyle=g;cc.fillRect(0,0,100,100);lights.set(col,tile);
    }
    c.save();c.globalAlpha*=clamp(alpha);c.globalCompositeOperation='lighter';c.drawImage(lights.get(col),x-r,y-h,2*r,2*h);c.restore()
  }
  function lance(c,x,y,d,w,a,col,light='#fff8d8'){
    at(c,x,y,a,d/100,()=>{
      mark(c,'M-51 0Q-8 -9 51 0Q-16 6 -51 0Z',col);
      mark(c,'M-38 0L-3 -1.8L53 0Z',light)
    },w/7);
  }
  const ivory='#fff4cf',dark='#120e28',vapor='#ddfffd';
  function plume(c,F,S){
    mark(c,'M-28 3 Q-7 -15 21 -8 L18 -6 L28 -6 Q26 4 12 7 L14 4 Q-4 13 -28 3Z',F,S,.85);
    mark(c,'M-34 7Q-7 -2 23 -6M-5 0L3 -7M-10 1L-3 6M2 -2L9 4M12 -3L16 1',null,S,1.2)
  }
  function wing(c,F,S,fold){
    for(let i=7;i>=0;i--){
      const a=i*.107+fold;
      at(c,0,0,a,1-i*.056,()=>{
        mark(c,'M2 2Q27 -25 82 -22Q45 -6 31 3Q14 9 2 2Z',i%2?F:S,ivory,.95);
        mark(c,'M6 0Q26 -4 66 -18',null,'#68333c80',.8)
      })
    }
    mark(c,'M-2 0Q12 -16 42 -8Q22 -7 23 0L14 -1L14 5Q3 6 -2 0Z',ivory,S,.8)
  }
  function crane(c,F,S,flap){
    for(const k of [-1,1])at(c,0,-3,0,k*.66,()=>wing(c,F,ivory,flap),.66);
    mark(c,'M-2 9L-12 31L0 20L8 29L4 11Q16 -3 4 -14Q-3 -19 2 -27L18 -29L4 -31Q-2 -35 -7 -25Q-9 -20 -4 -12Q-18 -4 -2 9Z',ivory,S,1.4);
    disc(c,1,-30,2.8,'#ff4328')
  }
  function floral(c,count,r,F,S,round=false,turn=0){
    rays(c,count,0,turn,(i)=>{
      at(c,0,0,0,r/32,()=>{
        mark(c,round?'M2 0C16 -17 39 -11 31 0C39 12 17 17 2 0Z':'M0 0Q14 -12 32 0Q14 14 0 0Z',i%2?F:S,ivory,.95);
        mark(c,'M3 0Q14 -3 24 0Q14 1 3 0Z',ivory);
      })
    });
    disc(c,0,0,r*.15,ivory)
  }
  function fish(c,F,S,sweep){
    mark(c,'M-17 -1Q-13 -11 7 -10Q20 -9 24 0Q13 17 -17 1',F,ivory,1.25);
    at(c,-16,0,sweep,1,()=>mark(c,'M1 0Q-3 -7 -19 -11Q-10 -3 -11 0Q-11 4 -20 12Q-7 9 1 0Z',S,ivory,1));
    mark(c,'M5 -7Q2 1 8 8M-8 -5Q-1 -2 1 -7M-8 0Q-1 3 1 -2M-7 5Q-1 7 1 3',null,S,1.5);
    disc(c,14,-1,2,dark)
  }
  function cog(c,r,n,a,F,S){
    at(c,0,0,a,r/32,()=>{
      rays(c,n,27,0,i=>{c.fillStyle=F;c.fillRect(-1,-3,7,6)});
      ring(c,0,0,25,25,F,6);ring(c,0,0,28,28,S,1.5);ring(c,0,0,19,19,S,1.6);
      rays(c,5,8,0,i=>{c.fillStyle=F;c.fillRect(-3,-2,19,4)});
      disc(c,0,0,8,S);disc(c,0,0,3,dark)
    })
  }
  function lantern(c,F,S){
    mark(c,'M-7 -10Q-17 0 -7 10H7Q17 0 7 -10Z',F,ivory,1.5);
    mark(c,'M-8 -11H8M-8 11H8M0 11V24M-2 14L-3 22M2 14L3 22M-3 -9Q-9 0 -3 9M3 -9Q9 0 3 9',null,S,1.5);
    halo(c,0,0,19,S,.82);disc(c,0,0,3,ivory)
  }
  function featherRoil(c,t,n,r,F,S){
    for(let i=0;i<n;i++){
      const a=TAU*i/n+t;
      at(c,cos(a)*r,sin(a)*r*.69,a+1.1,.28+.21*(1+sin(i+t)),()=>plume(c,F,S));
    }
  }
  function flame(c,F,S){
    mark(c,'M0 10Q-21 6 -10 -20Q-12 -6 -5 -7Q-1 -15 -5 -37Q8 -27 6 -12Q13 -16 12 -22Q23 3 0 10Z',F,S,.8);
    mark(c,'M1 8Q-8 4 1 -12Q10 3 1 8Z',ivory)
  }
  function moon(c,r,F,S){
    const g=c.createLinearGradient(0,-r,0,r);g.addColorStop(0,ivory);g.addColorStop(1,F+'38');
    disc(c,0,0,r,g);ring(c,0,0,r,r,S,1.4);
  }
  function lightning(c,ax,ay,bx,by,p,f,col){
    const dx=bx-ax,dy=by-ay,d=Math.hypot(dx,dy)||1;
    c.beginPath();c.moveTo(ax,ay);
    for(let j=1;j<=8;j++){
      const u=j/8,v=(j===8?0:sin(j*112.59+Math.floor(p*10)*9+f)*d*.077);
      c.lineTo(ax+dx*u+dy*v/d,ay+dy*u-dx*v/d)
    }
    pen(c,col+'55',8);pen(c,col,3.5);pen(c,'#fffeef',1.25)
  }
  function shard(c,F,S){
    mark(c,'M-17 0L-1 -8L20 0L-5 7Z',F,ivory,1);
    mark(c,'M-17 0L-1 -8L20 0L-2 -1Z',S)
  }
  function mountain(c,x,y,h,F,S){
    at(c,x,y,0,h/42,()=>{
      mark(c,'M-42 3L-15 -24L-13 -20L0 -46L18 -21L24 -20L42 3L8 0L0 -5L-8 1Z',F,S,1);
      mark(c,'M-12 -23L0 -46L14 -26L4 -31L1 -22L-2 -32Z',ivory)
    })
  }
  function seal(c,x,y,angle,size,F,S){
    at(c,x,y,angle,size,()=>{
      c.fillStyle=F+'cb';c.fillRect(-16,-16,32,32);c.strokeStyle=S;c.lineWidth=1.4;
      c.strokeRect(-16,-16,32,32);c.strokeRect(-13,-13,26,26);
      mark(c,'M-9 -9H0V-5H-6V1H-1V-1H9V3H3V9H-2V5H-8V9M5 -10V-6H9M8 7V10',null,S,2)
    })
  }
  function ripple(c,t,F,S,y=0){
    for(let k=0;k<3;k++){
      const q=clamp(t*1.4-.19*k);
      if(!q||q>=1)continue;
      c.save();c.globalAlpha*=1-q;
      ring(c,0,y,11+q*83,3+q*22,k%2?F:S,3-k*.55);
      c.restore()
    }
  }
  function bow(c,a,r,F,S){
    at(c,0,0,a,r/50,()=>{
      mark(c,'M-49 -9C-44 43 20 59 50 -12Q29 24 -3 22Q-38 20 -49 -9Z',F,S,1.4);
      mark(c,'M-30 19Q2 44 44 0',null,ivory,1)
    })
  }
  // Each landing is an independent little choreography in local units.
  function vignette(c,id,t,F,S,lite){
    const p=ease(t*1.6),r=13+p*39,q=sin(PI*t),a=t*TAU,n=lite?4:9;
    const both=fn=>{for(const sign of [-1,1])at(c,0,0,0,sign,()=>fn(sign),1)};
    const wave=(x,y,sz,col)=>at(c,x,y,0,sz,()=>{
      mark(c,'M-64 21Q-38 21 -19 -7Q-4 -32 19 -21Q32 -14 25 0Q23 -20 5 -12Q-7 -5 7 8Q18 18 62 20Q-4 34 -64 21Z',col,ivory,1.1);
      mark(c,'M-45 21C-5 7 -26 -17 13 -20M-29 19Q-14 13 -5 -1M2 9Q15 22 47 20',null,ivory,1.2);
      for(let k=0;k<6;k++)disc(c,18+sin(k*41)*12+14*p,k*3-20-p*15,2-k*.24,ivory)
    });
    const swirl=(x,y,b,k=1)=>at(c,x,y,b,k,()=>mark(c,'M-55 0C-27 -51 46 -56 48 -8Q45 15 22 17Q42 5 31 -14C13 -42 -34 -19 -55 0Z',F+'d9',S,1.4));
    switch(id){
    case 0:
      both(()=>at(c,0,9,0,1,()=>wing(c,F,S,-.08-.87*p+.15*sin(a))));
      at(c,0,-7,2.04+t*.32,1.18,()=>plume(c,ivory,S));
      featherRoil(c,t*1.5,5,r+15,F,S);break;
    case 1:
      rays(c,13,r*.77,a*.29,i=>{disc(c,i%4*9,0,i%2?3:6,i%2?F:ivory);disc(c,i%5*12,6,2,F)});
      swirl(0,0,t*1.2);seal(c,0,0,-.18,(2.7-.89*smooth(t*5)),F,ivory);break;
    case 2:
      moon(c,r*.83,F,S);
      at(c,37*cos(PI*t+2),-19*sin(t*4),.27,.87,()=>crane(c,F,S,-.3-.43*cos(a)));
      ring(c,0,0,r*1.35,r*.54,S,2,-.52,-2+t,2.6+t);break;
    case 3:
      for(let k=0;k<4;k++)at(c,k*13-27,-39,0,1,()=>{
        mark(c,'M0 0Q-18 23 -6 54Q-10 41 0 24L-7 29Z',F+'be');
      });
      at(c,0,(1-p)*-97,-.21,1,()=>{mark(c,'M-4 -20V26L0 47L4 26V-20L0 -27Z',F,ivory,2);mark(c,'M-15 -24Q0 -14 15 -24M0 -20V-44',null,S,5);lance(c,0,9,98,3,PI/2,ivory)});
      lance(c,0,18,150*p,7,-.28,F);break;
    case 4:
      disc(c,0,0,r*.63,'#cd3036e8');
      both(k=>at(c,37*sin(t*3.4+.4),cos(t*3.4+.4)*29*k,.7,.73,()=>crane(c,S,F,.39*cos(a))));
      featherRoil(c,-t,6,r*1.5,ivory,F);break;
    case 5:
      both(()=>at(c,0,8,-.46*q,1.17,()=>wing(c,S,F,-.27)));
      for(let i=-3;i<=3;i++)at(c,i*15,31-i*i,PI+i*.16,1-.068*i*i,()=>flame(c,S,F));
      at(c,0,-14,0,1.07,()=>flame(c,F,S));break;
    case 6:
      halo(c,0,0,92,F);rays(c,18,r-5,-t*.73,i=>lance(c,9,0,i%2?36:22,i%2?6:3,0,F));
      moon(c,32,F,S);disc(c,(p-.86)*48,-3,29,'#2b1421');star(c,29,-16,15,ivory,a*.2);break;
    case 7:
      for(let k=-2;k<=2;k++){
        const y=-t*(64-Math.abs(k)*9)+17*k*k%29;
        at(c,k*26+6*sin(a+k),y,sin(k+a)*.19,k===0?1.7:.8,()=>{mark(c,'M0 -11V-40',null,S);lantern(c,F,S)})
      }break;
    case 8:
      both(()=>at(c,0,11,0,p,()=>{
        mark(c,'M-1 -49Q18 -28 64 -39Q54 -27 39 -25L34 -13L0 -9Z',F+'cc',S,2);
        mark(c,'M-1 -23Q36 -9 75 -21Q58 2 31 -2V27H4V-6',F+'99',ivory,1.5)
      }));ripple(c,t,F,S,30);break;
    case 9:
      for(let i=0;i<11;i++){
        const b=i*2.4+t*1.67,w=25+4*(i%6);
        at(c,cos(b)*w*1.57,sin(b)*w*.63+15-55*t,cos(b)*.22,.49+i%4*.16,()=>lantern(c,i%2?F:S,ivory))
      }star(c,0,-55*t,31,S,t);break;
    case 10:
      floral(c,5,r,F,S,true,t);rays(c,5,r*1.22,t+.67,i=>floral(c,5,11,S,F,true,a*.3));break;
    case 11:
      ripple(c,t,F,ivory,19);
      at(c,100*t-50,22-64*q,1.52*(2*t-1),1.43,()=>fish(c,F,S,.46*sin(2*a)));
      for(let i=0;i<6;i++)ring(c,-52+16*i+sin(a+i)*6,20-t*(23+6*i),2+i%3,2+i%3,ivory,1.2);break;
    case 12:
      for(let i=0;i<3;i++)at(c,0,(i-1)*12,.27*sin(a*.4+i)-.36,1,()=>{
        mark(c,'M-84 9C-38 -61 -16 41 73 -21Q19 26 -19 2Q-61 -23 -84 9Z',i===1?S:F,ivory,1)
      });break;
    case 13:
      rays(c,6,0,-.28+t*.4,()=>at(c,0,0,0,p,()=>{
        mark(c,'M0 0H63M15 0L26 -11M15 0L26 11M29 0L46 -16M29 0L46 16M49 0L58 -9M49 0L58 9',null,F,3);
        star(c,63,0,8,ivory,t)
      }));break;
    case 14:
      for(let k=0;k<5;k++)at(c,(k-2)*18,25+(k-2)**2,-.18*(2-k),1+q*(k===2?1:.56),()=>flame(c,F,S));
      mark(c,'M-18 -27H18Q7 -16 20 -8Q40 5 17 26H-17Q-40 5 -20 -8Q-7 -16 -18 -27Z','#18368ee6',ivory,2);
      mark(c,'M-12 -24L1 -9L-6 0L9 6L0 23M1 -9L16 -8M-7 0L-25 5',null,F,3);break;
    case 15:
      for(let i=0;i<7;i++){
        const u=(i*.319+t)%1;
        at(c,-58+i*19,105*u-57,.2,.85,()=>mark(c,'M0 -26 Q-6 0 0 3Q6 0 0 -26Z',i%2?F:S,ivory,.7))
      }ripple(c,t,F,S,36);break;
    case 16:
      moon(c,.9*r,S,F);
      for(let k=-1;k<=1;k++)at(c,18*k,38,.35*k-.3*t,.85+k*.12,()=>{
        mark(c,'M-4 10L-2 -91H2L3 10ZM-5 -29H5V-25H-5ZM-4 -64H4V-62H-4Z','#0f4637',F,1);
        for(let i=0;i<4;i++)at(c,0,-33-9*i,-.27*i,i%2?1:-1,()=>mark(c,'M0 0Q24 -13 39 12Q18 0 0 0Z','#237557',F,1),1)
      });break;
    case 17:
      for(let k=-4;k<=4;k++)at(c,0,21,k*.34*p,1,()=>{
        mark(c,'M0 14V-26M-2 -20Q-35 -51 -20 -56L-6 -60L-3 -54L2 -63L22 -55Q19 -45 -2 -20Z',k%2?F:S,ivory,1.2);
        mark(c,'M-1 -21L-14 -50M-1 -21L8 -55M-1 -21L4 -48',null,'#94561980',1.1)
      });break;
    case 18:
      for(let i=0;i<9;i++){
        const rad=(i+1)*6*p;
        at(c,0,0,.78+sin(a-i*.3)*.22,1,()=>{
          c.strokeStyle=i%2?F:S;c.lineWidth=i%3?1.4:3;c.strokeRect(-rad,-rad,rad*2,rad*2);
        })
      }break;
    case 19:
      both(k=>at(c,(t-.5)*124,(24-46*q)*k,-.14-k*t,.84,()=>{
        mark(c,'M-44 -16L-9 -9Q-6 -19 -18 -36Q6 -30 9 -8L25 0L10 4Q0 29 -22 32Q-11 16 -9 6L-44 16L-19 0Z',F,ivory,1.5);
        lance(c,-32,1,99,3,0,S)
      }));break;
    case 20:
      seal(c,0,-8,t*.05,1.4,'#9b2730',F);
      both(()=>{for(let i=0;i<4;i++){
        const x=19+i*13,h=36-7*i+16*sin(t*3+i*.6);
        mark(c,'M0 -29Q36 -3 77 -41',null,F,1.5);
        c.beginPath();c.moveTo(x,-21);c.lineTo(x,h-10);pen(c,S,1.6);
        at(c,x,h,PI/2,.62,()=>shard(c,S,F))
      }});break;
    case 21:
      for(let k=2;k>=0;k--)rays(c,6+k,6+k*5,t*1.4+k*.3,i=>at(c,0,0,0,(k+1)*.32*p,()=>{
        mark(c,'M-7 -1Q37 -42 50 -2Q20 34 -7 -1Z',k%2?S:F,ivory,1.5);
        mark(c,'M0 0Q22 -21 46 -6Q25 -16 0 0Z',ivory)
      }));break;
    case 22:
      for(let k=-6;k<=6;k++)at(c,0,23,k*.244*p,1,()=>{
        mark(c,'M0 6Q-3 -32 0 -47Q-18 -71 0 -91Q18 -71 0 -47Z',F+'bc',S,1.4);
        disc(c,0,-68,9,ivory);disc(c,0,-68,7,'#0a3260');disc(c,0,-68,3,F)
      });
      floral(c,7,20,S,F,true,t);break;
    case 23:
      rays(c,7,r,a*.24,i=>at(c,0,0,sin(t*5+i),.83,()=>shard(c,S,F)));
      at(c,0,0,.3-.44*p,.7+.4*q,()=>{
        mark(c,'M-39 -7L-22 -24H22L39 -7L0 32Z',F+'e0',ivory,2);
        mark(c,'M-39 -7H39M0 32L-18 -7L0 -24L18 -7L0 32M-22 -24L-18 -7M22 -24L18 -7',null,ivory,1.8);
        star(c,-22,-18,17,S,a*.3)
      });break;
    case 24:
      for(let i=0;i<7;i++){
        const col=[F,'#ff707d','#ffdf86',S,'#6cc0ff','#be7dff','#ff70be'][i];
        ring(c,0,0,r*1.29,r*.4,col,3.4,i*PI/7+t*1.57);
        star(c,cos(a+i*TAU/7)*r*1.25,sin(a+i*TAU/7)*r*1.25,9,col,-t)
      }break;
    case 25:
      at(c,0,-5,-.4+.8*t,1,()=>mark(c,'M28 -43A49 49 0 1 0 39 28A42 42 0 0 1 28 -43Z',F,S,2));
      star(c,15,-18,14,ivory,t);ripple(c,t,S,ivory,35);break;
    case 26:
      for(let i=0;i<6;i++){
        const u=clamp(t*2-i*.084),x=(u-.5)*124,y=-(u-.5)*82+i*7-11;
        halo(c,x,y,i?10:28,F);lance(c,x-32,y+23,i?55:123,i?1.9:8,-.61,F,S);
        disc(c,x,y,i?1.9:6,S)
      }break;
    case 27:{
      let x=-67,y=31;
      for(let i=0;i<8;i++){
        const X=(i-3.4)*19,Y=sin(7+i*2.5)*29-t*7;
        if(i>0){c.beginPath();c.moveTo(x,y);c.lineTo(X,Y);pen(c,S,1.6)}
        star(c,X,Y,(i%3===0?19:8)*(.88+.28*cos(i-a)),F,PI*.13);x=X;y=Y
      }break}
    case 28:
      for(let i=0;i<5;i++)at(c,0,0,t*2+.65*i,1,()=>{
        const d=r+i*5;ring(c,0,0,d,d*.54,i%2?F:S,2.1,.3,-2.7,1.96);
        star(c,d*.91,d*.32,7,ivory,a*.5)
      });break;
    case 29:
      moon(c,25,F,S);
      for(let k=-1;k<=1;k++)at(c,0,0,t*.9+k,1,()=>{
        ring(c,0,0,r*1.4,21,k?S:F,2);
        const v=a+k*1.5;disc(c,cos(v)*r*1.4,sin(v)*21,5+k,F)
      });break;
    case 30:
      for(let k=-3;k<=3;k++)at(c,k*13,24+t*34,k*.12,.69+k%2*.2,()=>flame(c,F,S));
      cog(c,37,14,t*2,F,S);both(()=>{for(let k=0;k<4;k++)disc(c,29+k*10,12-39*t+8*sin(k+t),6+6*t,S+'61')});break;
    case 31:
      at(c,-31,-9,0,1,()=>cog(c,30,12,t*2.8,S,F));
      at(c,18,15,0,1,()=>cog(c,25,10,-t*3.36,F,S));
      at(c,29,-27,0,1,()=>cog(c,18,8,t*4.2,S,F));break;
    case 32:
      both(()=>at(c,0,-4,0,1,()=>{
        mark(c,'M2 -11L47 -42L35 -11L43 12L6 23Z','#383062',F,2);
        ring(c,18,-3,11,11,F,4);disc(c,18,-3,6,S);disc(c,18,-3,3,dark);
        star(c,16,-5,8,F,a*.44)
      }));mark(c,'M-7 6L0 22L7 6L0 3Z',F);
      at(c,0,37,.24*sin(a),.76,()=>lantern(c,F,S));break;
    case 33:
      rays(c,3,r*.72,-PI/2+t*2,i=>{
        ring(c,0,0,16,16,S,3.5);ring(c,0,0,10,10,F,2);
        lance(c,29,0,74,11,F===S?1:0,F);halo(c,0,0,23,F)
      });ring(c,0,0,r*.67,r*.67,F,1.6);break;
    case 34:
      ring(c,0,0,r,r,F,3);ring(c,0,0,r+4,r+4,S,1);
      rays(c,12,r-7,0,i=>lance(c,0,0,i%3===0?16:8,2,0,F));
      at(c,0,0,-a*.7,1,()=>mark(c,'M-2 7V-23L0 -30L2 -23V7Z',F));
      at(c,0,0,-a*1.65,1,()=>mark(c,'M1 8V-39H-1V8Z',ivory,S));
      disc(c,0,0,5,ivory);break;
    case 35:
      for(let i=23;i>=0;i--){
        const k=t*3.6-i*.16,h=48-i*.55;
        at(c,cos(k)*h*1.2,sin(k)*h*.75,k+1.3,.8-i*.025,()=>{
          if(i===0)mark(c,'M19 -8L7 1L-11 3L-33 -15L-11 -11L1 -13Z',S,F,1.6);
          mark(c,'M-15 -10Q-2 0 -15 10Q15 14 11 0Q15 -14 -15 -10Z',i%2?F:'#223c8f',S,1.5);
          if(!i)disc(c,5,-5,2.8,ivory)
        })
      }break;
    case 36:
      both(()=>at(c,-13+22*p,-14+14*p,-.74*p,1,()=>{
        mark(c,'M-11 -46H11Q16 18 -8 49Q-3 8 -11 -46Z',S,ivory,2);
        mark(c,'M-14 -40L11 -46L12 -35L-12 -31Z',F)
      }));lance(c,0,0,172*q,8,-.48,F);break;
    case 37:
      moon(c,37,F,F);disc(c,0,0,33,'#081124');
      both(()=>at(c,0,5,0,1,()=>mark(c,'M8 14Q14 -36 87 -46L67 -21L62 7L48 -2L31 12L25 0Z',S+'bc',F,1.8)));
      mountain(c,0,42,48,'#0e2948',F);break;
    case 38:
      both(()=>at(c,7,-17,0,1,()=>{
        mark(c,'M0 -12L9 -29L39 -51L25 -18L48 -23L26 5L4 7Z','#421578',F,2);
        mark(c,'M5 -7L22 -13Q20 -1 5 -7Z',ivory,F,1)
      }));
      lightning(c,0,-10,2,69,t,0,F);halo(c,0,30,25,S,.85,55);break;
    case 39:
      rays(c,9,r,-t*1.3,i=>{
        disc(c,0,0,11,'#9d3826');ring(c,0,0,11,11,F,1.8);seal(c,0,0,.7,.37,F,S)
      });
      seal(c,0,0,.78,1.56,S,F);star(c,0,0,18,F,-t);break;
    case 40:
      wave(10,0,1.24*p,F);wave(-17,14,.83,S);ripple(c,t,F,ivory,22);break;
    case 41:
      ring(c,0,0,r,r,S,2.9,.7,0,4.7);
      at(c,cos(a-2)*r,sin(a-2)*r,a-.46,1.17,()=>fish(c,ivory,S,sin(a*2)*.42));
      star(c,0,-6,15,F,a*.3);break;
    case 42:
      disc(c,0,-13,28*p,F);mountain(c,0,14,26,'#49103f',ivory);ripple(c,t,S,F,18);
      for(let i=0;i<13;i++)lance(c,-69+i*11,((i*46+t*130)%100)-56,21,1.35,-1.14,i%2?S:F);break;
    case 43:
      for(let k=0;k<3;k++)at(c,(k-1)*35,10+16*cos(a+k*1.75),-.39,.87,()=>wave(0,0,1,k===1?S:F));break;
    case 44:
      both(()=>swirl(0,-8,t*3,.98));
      at(c,0,-60+70*p,.27-.33*p,.86,()=>{
        ring(c,0,-31,8,8,ivory,5);
        mark(c,'M-23 -17H23M0 -23V39Q21 29 26 8M0 39Q-21 29 -26 8',null,S,6);
        mark(c,'M-38 10L-27 2L-17 14L-28 11ZM38 10L27 2L17 14L28 11Z',S)
      });break;
    case 45:
      both(k=>{lance(c,0,0,p*181,11,-.72,k>0?S:F);lance(c,-3,0,144*p,2,-.72,ivory);lance(c,36,-31,30,6,.85,k>0?F:S)});
      star(c,0,0,27,ivory,t);break;
    case 46:
      for(let i=0;i<5;i++){
        const k=i*TAU/5-.63;
        lightning(c,0,0,cos(k)*76*p,sin(k)*68*p,t,i,i%2?F:S);
      }star(c,0,0,21,ivory,t);break;
    case 47:
      both(()=>at(c,42*(1-p),0,0,1,()=>{
        mark(c,'M0 -14L30 -38L38 -16L23 34L0 45V-2L12 -4Z','#273279',S,2);
        mark(c,'M4 -9L31 -21L18 -6L4 -3ZM9 27L23 5L30 3L16 25Z',F,ivory,1.5);
        mark(c,'M42 -29L54 -16V17L41 29M53 -28L65 -15V15L53 28',null,S,2.1)
      }));break;
    case 48:
      for(let i=-4;i<=4;i++)at(c,0,26,.35*i*p,.92-Math.abs(i)*.07,()=>{
        mark(c,'M0 4Q-35 -17 0 -69Q35 -17 0 4Z',i%2?S:F,ivory,2);
        mark(c,'M0 2Q-13 -12 0 -47Q12 -21 0 2Z',ivory)
      });ripple(c,t,F,S,31);break;
    case 49:
      rays(c,9,r,t*.36,i=>star(c,0,0,i%2?12:9,i%2?S:F,-a*.35));
      at(c,0,(p-1)*-52,0,.99,()=>{
        mark(c,'M-48 -22L-22 -5L0 -43L22 -5L48 -22L33 21H-33Z',F,ivory,2);
        mark(c,'M-34 16H34M-30 27H30',null,S,5);
        mark(c,'M0 -24L10 -6L0 10L-10 -6Z',S,ivory,2);
        star(c,0,-42,18,F,t)
      });break;
    }
  }
  // Normalized paths never change the game state. Draw uses a rising fan, discard falls into a vortex.
  function position(job,t){
    const {from:u,to:v,features:k,unit,bend,seed,kind}=job;
    const dx=v.x-u.x,dy=v.y-u.y,len=job.distance;
    const a=t*PI,h=sin(a),dir=seed%2?1:-1;
    const R=Math.min(len*.72+26,280*unit),L=k.lift*R,B=k.wave*R;
    let z=smooth(t),s=0,y=-L*h,angle=k.spin*h;
    switch(k.stroke){
      case 'glide':s=B*sin(a*2);y*=1.1-.5*t;break;
      case 'stamp':z=.76*ease(t/.76)+.24*smooth((t-.72)/.28);y-=18*h;angle*=1-1.45*t;break;
      case 'lune':s=B*h;y*=-.35+1.6*t;angle-=h*.22;break;
      case 'cut':z=t**1.69;s=B*h*(.53-t);y*=.4;break;
      case 'helix':s=sin(a*3)*B*h;y*=.8;angle*=cos(a*2);break;
      case 'rise':z=t**1.3;s=B*h;y*=1.3-t;break;
      case 'eclipse':s=B*sin(a*2);y*=cos(a);angle+=PI*2*smooth(t);break;
      case 'float':z=t;s=B*h*sin(a*1.75);angle*=sin(a*2);break;
      case 'vault':s=B*h*cos(a);y=-L*4*t*(1-t);break;
      case 'ladder':z=t-.065*sin(4*a);y*=.6+.24*sin(a*3);break;
      case 'petal':s=B*sin(a*2)*h;y*=t;angle+=cos(a*3)*h;break;
      case 'leap':y=-L*(t<.76?sin(PI*t/.76):.25*sin(PI*(t-.76)/.24));s=B*h;angle*=cos(1.15*a);break;
      case 'ribbon':s=B*sin(2*a);y*=.62;angle+=h*.32;break;
      case 'shard':z=t**.83;s=B*(t<.43?t/.43:(1-t)/.57);break;
      case 'kiln':s=B*pow(h,2)*sin(2*a);angle+=TAU*smooth(t);break;
      case 'spear':z=t**1.29;s=B*h*h;y=-L*h;break;
      case 'fold':s=B*h;y*=abs(cos(a*1.5));angle*=-cos(a);break;
      case 'leaf':s=B*h*sin(a*2.65);y*=(.9-t);angle+=.8*h*cos(3*a);break;
      case 'lattice':s=B*Math.asin(sin(a*4))*.54;y*=.81;break;
      case 'swift':s=B*sin(a*2);z=t**.69;angle-=.4*h;break;
      case 'gate':s=B*h;y=-L*Math.min(1,t*3,(1-t)*3);break;
      case 'rose':s=-B*h*sin(a*2);y*=.65;angle-=TAU*z;break;
      case 'fan':s=B*h;y*=1.32;angle*=2*cos(a);break;
      case 'prism':s=B*h*(t<.6?1-t:1.3-1.5*t);z=t**.67;break;
      case 'braid':s=B*h*sin(a*4);y*=.86;angle*=sin(a*2);break;
      case 'crescent':s=-B*h;z=t**.84;y*=t*1.65;break;
      case 'comet':z=t*t;s=B*h;angle=-h*.21;break;
      case 'stars':z=t-.037*sin(6*a);s=B*h*sin(3*a);break;
      case 'swirl':s=B*h*cos(2*a);y*=2*sin(2*a);angle-=TAU*z;break;
      case 'orbit':s=B*sin(2*a);y*=.51;angle+=h*1.3;break;
      case 'jet':z=t**1.85;s=B*sin(a*3)*h;break;
      case 'cog':z=t-.023*sin(a*8);angle-=TAU*z;s=B*h;break;
      case 'owl':s=B*h*cos(a);y*=.9+.2*cos(a*4);break;
      case 'reactor':z=t**1.36;angle+=TAU*z;s=B*h*sin(3*a);break;
      case 'rewind':z=t-.206*sin(a*2.2)*h+.15*sin(a*3);y*=.68;angle-=TAU*z;break;
      case 'serpent':s=B*h*sin(2*a+.5);angle+=h*cos(a*2)*.59;break;
      case 'bite':z=.5*t+.5*t**2;s=B*sin(a);y*=.5;angle*=1.2;break;
      case 'umbra':s=-B*h*cos(a);y*=(.64+.53*t);angle+=.82*h;break;
      case 'beam':z=t**1.55;s=B*sin(a*3)*.33;break;
      case 'seals':s=B*sin(a*2);angle=-TAU*smooth(t)+.35*h;break;
      case 'wave':y*=(.58+.62*cos(2*a));s=B*h*cos(a);break;
      case 'dive':y*=-cos(a);angle+=h*cos(2*a);break;
      case 'shower':s=B*t*h;y*=(1.29-t);z=t**1.21;break;
      case 'surf':s=B*h*sin(2*a);y*=-cos(a*2);angle*=cos(a*2);break;
      case 'maelstrom':s=B*h*sin(a*2+.6);y*=2*cos(2*a);angle+=TAU*z;break;
      case 'cross':s=B*Math.asin(sin(a*2))*.54;z=t**1.24;break;
      case 'spark':s=B*Math.asin(sin(a*6))*.49;y*=.64;z=t**1.18;break;
      case 'servo':s=-B*h*cos(a*2);y*=.8;angle*=cos(1.5*a);break;
      case 'lotus':s=-B*h;y*=1.4-t;angle*=cos(a*.92);break;
      case 'crown':z=.12*t+.88*smooth(t);s=B*h;y*=.93;angle*=sin(a*2);break;
    }
    let spread=(bend||0)*unit*h;
    if(kind==='deal'||kind==='draw'){
      s=s*.73+spread*.6;y=y*.72-unit*19*h;
      angle=angle*.74+.23*dir*h;
      z=mix(z,1-(1-t)**1.37,.39)
    }else if(kind==='drop'){
      y=abs(y)*.58+unit*35*h;s=s*.59+unit*17*h*dir+spread*.28;
      angle=angle*.53+dir*(.28*h+1.89*t**3);z=mix(z,t**1.47,.76)
    }else if(kind==='return'||kind==='transfer'){
      s=-s*.72+spread;y*=.6;angle*=.69
    }else{
      y-=unit*9*h;s+=spread;z=mix(z,t**1.23,.32)
    }
    const x=clamp(u.x+dx*z-dy/len*s,11,job.w-11);
    if(job.preview139)return {x,y:u.y+dy*z+42*Math.tanh((dx/len*s+y)/73),angle};
    return {x,y:clamp(u.y+dy*z+dx/len*s+y,11,job.h-11),angle};
  }
  function tail(c,j,t,lite,head,area){
    const {features:{f:F,s:S},skin,unit,kind}=j;
    const len=Math.min(t,kind==='play'?.45:kind==='drop'?.48:.37);
    if(len<.02)return;
    const count=lite?4:10,trail=j.trail||(j.trail=[]);
    for(let i=0;i<=count;i++){
      const p=trail[i]=i===count?head:position(j,t-len*(1-i/count));
      markArea(area,p.x,p.y,52*unit)
    }
    const h=trail[count],base=trail[0];
    if(!lite){
      c.save();c.globalAlpha*=.38;
      c.beginPath();c.moveTo(base.x,base.y);
      for(let i=1;i<=count;i++)c.lineTo(trail[i].x,trail[i].y);
      pen(c,F+'ca',(j.big?25:17)*unit);c.restore();
    }
    const ww=(j.big?6.4:4.4)*unit;
    const ropes=lite?1:skin.id===24?5:skin.id===45||skin.id===4||skin.id===43||skin.id===28?3:2;
    for(let line=0;line<ropes;line++){
      const side=line%2?1:-1;
      c.beginPath();c.moveTo(base.x,base.y);
      for(let i=1;i<=count;i++){
        const u=i/count,p=trail[i],d=trail[i-1];
        const dx=p.x-d.x,dy=p.y-d.y,bend=sin(u*PI);
        if(line&&!p.norm)p.norm=1/(Math.sqrt(dx*dx+dy*dy)||1);
        const offset=line?side*bend*unit*(skin.family===8?16:8+line*4)*sin(t*7+u*(3+skin.form)+line):0;
        if(line)c.lineTo(p.x+dy*p.norm*offset,p.y-dx*p.norm*offset);else c.lineTo(p.x,p.y);
      }
      const col=line?(skin.id===24?['',S,'#ed55ff','#9d72ff','#ff6b69'][line]:S):F;
      const grad=c.createLinearGradient(base.x,base.y,h.x+.01,h.y+.01);
      grad.addColorStop(0,col+'00');grad.addColorStop(.52,col+'ac');grad.addColorStop(1,col);
      pen(c,grad,line?2.2*unit:ww);
      if(!line)pen(c,ivory+'b8',1.12*unit)
    }
    if(j.foil)wake139(c,j,trail,count,t,lite);
    if(lite)return;
    if(skin.id===46||skin.id===38)lightning(c,base.x,base.y,h.x,h.y,t,1,S);
    for(let i=1;i<count;i+=2){
      const p=trail[i],y=p.y+unit*14*sin(18*t+i*2.5),x=p.x+unit*13*cos(12*t+i*2.5);
      c.save();c.globalAlpha*=i/count;
      at(c,x,y,p.angle+3*t+i,(.27+.025*i)*unit,()=>{
        switch(skin.family){
          case 0:plume(c,F,S);break;
          case 1:flame(c,F,S);break;
          case 2:if(skin.id===13)shard(c,F,ivory);else floral(c,5,17,F,S,true,t);break;
          case 3:mark(c,'M-27 -6Q14 -13 29 3Q-3 16 -27 -6Z',F,S,2);break;
          case 4:shard(c,F,S);break;
          case 5:star(c,0,0,19,ivory);break;
          case 6:ring(c,0,0,15,15,F,5);disc(c,0,0,5,S);break;
          case 7:mark(c,'M-12 -16Q6 0 -12 16Q12 16 21 0Q12 -16 -12 -16Z',S,F,2);break;
          case 8:ring(c,0,0,12,12,S,4);break;
          case 9:lance(c,0,0,43,8,.41,F);break;
        }
      });c.restore()
    }
    if(kind==='drop')for(let i=0;i<5;i++){
      const p=trail[i*2],d=unit*(3+i*.5);
      c.fillStyle=i%2?'#ffa15e':'#f6cd97';c.fillRect(p.x+sin(i*.7)*5,p.y-i*7,d,d*.52)
    }
  }

  // Stable physical card IDs, so a later deck reorder won't change the artwork.
  const artIndex=new Map('slash fire_slash thunder_slash ice_slash poison_slash shadow_slash dodge spirit_dodge peach immortal_peach wine strong_wine shield iron_shield pierce_arrow volley_arrow salve elixir charge_talisman armor_breaker draw_two dismantle snatch barbarians archery duel peach_garden harvest nullify borrow_sword fire_attack iron_chain secret_march undermine rest_ready feint_east cast_brick deceive_sky besiege_wei loot_fire dagger_smile plum_peach startle_snake borrow_corpse lure_tiger loose_capture capture_king muddy_water cicada_shell shut_door ally_far borrow_path steal_beams point_mulberry feign_mad remove_ladder bloom_tree guest_host beauty_trap bitter_flesh chain_strat flee_best borrow_arrows burn_camps flood_seven indulgence supply_short lightning plague skyfire frostbite thick_fog internal_strife rumors earthquake drought locusts cut_supply low_morale meteor crossbow green_blade serpent_spear halberd ancient_blade damascus ganjiang goujian_sword xuanyuan overlord_spear dragon_spear seven_star yitian qinggang twin_swords rock_axe qilin_bow feather_fan frost_sword three_blade wu_six_swords muramasa excalibur longinus mjolnir trident achilles_spear infinity_edge trinity_force bloodthirster eight_diagram renwang vine_armor silver_lion plate_armor mingguang golden_chain shanwen scale_armor oyoroi spartan_shield aegis xuanwu hedgehog silk_armor frozen_heart randuin thornmail warmog zhonya red_hare dilu jueying zhuahuang ferghana wuzhui jade_lion mongol_steed arabian war_elephant wooden_ox warship treasure_ship trojan_horse pegasus imperial_seal heshi_jade art_of_war taiping_scroll mengde_book qingnang_book armillary sinan movable_type athena_owl solomon_ring holy_grail phil_stone hextech_core rabadon_hat eight_arrays last_stand empty_fort ten_ambush long_snake twin_dragon three_talents four_gates five_tigers six_ding seven_stars nine_palaces heaven_net mandarin_duck crane_wing fish_scale arrowhead square_circle crescent wild_goose era_hundred era_silkroad era_renaiss era_voyage era_industry era_zhenguan era_kaiyuan era_wenjing era_kangqian era_yongle era_crusade era_discovery era_enlighten era_meiji era_science era_paxromana era_alexander era_mongol era_blackdeath era_runewar dragon_descent field_ration oil_flask seal_wax salt field_kit compass relic_hunt night_watch paper_kite forge_scroll beacon fish_hook rain_gong turn_tide odd_even cross_river suit_duel flip_seal ash_burst ice_pick storm_rod tax blockade drum weigh caltrops mirror_wall open_road encamp silent reserve lanterns pivot gate water_clock scorch crows quicksand tribute nightmare bamboo_bow echo_knife shatter reed ice_shell camel kite jade_die bronze_bell inkstone sun_blessing'.split(' ').map((s,i)=>[s,i]));
  // 牌面、手牌和飞牌共用此索引。两页 4×4 装备，一页 2×2 事件，一页 4×4 锦囊。
  const emblems138='rapid_cannon phantom_dancer nashor_tooth rageblade qin_cross tang_saber agincourt legion_pilum nature_guard spirit_visage sunfire chibi_cloak qijun roman_testudo song_lamellar plate_mail swift_boots mercury_boots han_rider zhao_rider silk_camel clipper waterloo relay_horse redemption seraph luden tiger_tally dunhuang armada bamboo_book bronze_mirror era_zhao era_chibi era_zhenghe era_print regroup138 rain138 ward138 map138 relic138 rope138 graft138 reflect138 feather138 raid138 tea138 boat138 hour138 cart138 straw138 chain138'.split(' ');
  emblems138.forEach((id,i)=>artIndex.set(id,i<36?256+i:304+i-36));
  const artSheets=[],artOrder=new Set();
  function sheet110(k){return k>=16?'ink/print138-'+k+'.webp':'ink/print110-'+k+'.webp'}
  function cell138(n){
    const cols=n>=288&&n<304?2:4, i=n%16, inset=.014;
    return {cols,x:i%cols+inset,y:Math.floor(i/cols)+inset,span:1-2*inset};
  }
  addEventListener('online',()=>{
    for(const a of [sprites,artSheets])a.forEach((img,i)=>{if(img?.complete&&!img.naturalWidth&&!img.pending135&&!img.bitmap135)delete a[i]});
    const root=battleRoot();if(root&&!root.classList.contains('hidden')){
      const el=document.getElementById('table-play-zone');if(el){delete el.dataset.mat110;TablePaint110.equip(el,chosen())}
    }
  });
  function faceArt(id){
    if(id==='nine_yin')return '--print110:url(ink/jiuyin137.webp);--pos110:50% 50%;--size137:100% 100%;';
    const n=artIndex.get(id);
    if(n==null)return '';
    if(n>=256){
      const {cols,x,y,span}=cell138(n),size=100*cols/span+'%',step=100/(cols-span);
      return '--print110:url('+sheet110(n>>4)+');--pos110:'+x*step+'% '+y*step+'%;--size137:'+size+' '+size+';';
    }
    return '--print110:url(ink/print110-'+(n>>4)+'.webp);--pos110:'+(n%4*100/3)+'% '+((n>>2)%4*100/3)+'%;'
  }
  function ensureArt(id){
    const n=artIndex.get(id),book=id==='nine_yin';
    if(!book&&n==null)return false;
    const k=book?32:n>>4;
    if(!artSheets[k]){
      const a=artSheets[k]=new Image();a.decoding='async';TablePaint110.prepare(a,book?'ink/jiuyin137.webp':sheet110(k))
    }
    artOrder.delete(k);artOrder.add(k);
    while(artOrder.size>(innerWidth<930?6:12)){
      const first=artOrder.values().next().value;artOrder.delete(first);delete artSheets[first]
    }
    return artSheets[k]
  }
  function art(c,id,x,y,d,img){
    if(id==='nine_yin'){c.drawImage(img,x,y,d,d);return true}
    const n=artIndex.get(id);
    if(n>=256){
      const r=cell138(n),w=img.width/r.cols,h=img.height/r.cols;
      c.drawImage(img,w*r.x,h*r.y,w*r.span,h*r.span,x,y,d,d);return true
    }
    const w=img.width/4,h=img.height/4;
    c.drawImage(img,w*(n%4),h*((n>>2)%4),w,h,x,y,d,d);return true
  }
  function rect(c,x,y,w,h,r){
    c.beginPath();if(c.roundRect)c.roundRect(x,y,w,h,r);else c.rect(x,y,w,h)
  }
  // Rasterize the public face at a stable resolution. Animated perspective
  // changes only the transform, not the glyph size on every flip.
  function faceSurface(j){
    const sheet=j.frontSheet,source=sheet?.bitmap135||(!sheet?.pending135&&sheet?.naturalWidth?sheet:null);
    if(j.front&&j.frontSource===source)return j.front;
    const layer=j.front||document.createElement('canvas');
    const width=240,height=336,x=-width/2,y=-height/2;
    if(!j.front){layer.width=width;layer.height=height}
    const c=layer.getContext('2d');
    if(!c)return;
    c.setTransform(1,0,0,1,-x,-y);
    c.clearRect(x,y,width,height);
    {
      const {red,suit,value,name,id}=j.face;
      if(id){
        if(source)art(c,id,x,-width*.5,width,source);
        const g=c.createLinearGradient(0,y,0,-y);
        g.addColorStop(0,'#031226');g.addColorStop(.38,'#03122612');g.addColorStop(.63,'#03122600');g.addColorStop(.83,'#051326');
        c.fillStyle=g;c.fillRect(x,y,width,height)
      }else{
        c.fillStyle='#fff1d2';c.fillRect(x,y,width,height);
        ring(c,0,0,width*.43,height*.46,'#b58a65',.95)
      }
      c.font='bold '+Math.round(height*.173)+'px '+window.WssLetter.face;c.textAlign='center';c.textBaseline='middle';
      c.fillStyle=id?(red?'#ffaba1':'#fff3cd'):(red?'#b1253d':'#16223a');
      if(id){
        c.fillText(suit+value,0,y+height*.119,width-3);c.fillStyle='#fff0c2';
        c.font='bold '+Math.max(11,Math.round(height*.174))+'px '+window.WssLetter.face;c.fillText(name,0,-y-height*.124,width-6)
      }else{
        c.fillText(value,0,-height*.14,width-6);c.font='bold '+height*.27+'px '+window.WssLetter.face;c.fillText(suit,0,height*.14,width-6)
      }
    }
    j.frontSource=source;return j.front=layer
  }
  function movingCard(c,j,P,t,lite){
    const {features:{f:F,s:S},kind,skin,unit,face}=j,play=kind==='play',drop=kind==='drop';
    const pop=sin(t*PI);
    const forward=face&&t>.63;
    let sy=j.big?1.16:kind==='deal'?.89:1;
    sy*=drop?1-.81*smooth((t-.41)/.69):.92+.25*pop+.09*t;
    if(!lite&&play)sy*=1+.12*sin(t*PI);
    const height=(play?96:kind==='draw'?89:83)*unit*sy,width=height*5/7;
    const sx=face?Math.max(.075,abs(cos(PI*smooth((t-.45)/.36)))):1-.09*pop;
    const tilt=(drop?-.6:.21)*pop*(j.seed%2?1:-1);
    const x=-width/2,y=-height/2;
    c.save();c.globalAlpha*=Math.min(1,.65+5*t,1-.44*smooth((t-.92)/.08));
    if(!lite)halo(c,P.x,P.y,height*.95,glazes139[j.foil]?.[0]||F,.47);
    if(j.foil&&!lite&&!j.secondary&&t<.82){
      c.save();c.translate(P.x,P.y);orbit139(c,j.foil,t,height*.76,Motion136.tier()<2);c.restore()
    }
    c.translate(P.x,P.y);c.rotate(P.angle);c.transform(sx,.04*pop,tilt*.37,1,0,0);
    rect(c,x+2,y+4,width,height,5*unit);c.fillStyle='#030817c0';c.fill();
    rect(c,x,y,width,height,5*unit);c.save();c.clip();
    c.fillStyle=skin.ground;c.fillRect(x,y,width,height);
    if(forward){
      const front=faceSurface(j);
      if(front)c.drawImage(front,x,y,width,height)
    }else{
      const sheet=sprite(skin.id),image=sheet.bitmap135||sheet;
      if(!sheet.pending135&&image.width){
        const w=image.width/5,h=image.height/2;
        c.drawImage(image,w*skin.form,h*(skin.family%2),w,h,x,y,width,height)
      }else{
        c.strokeStyle=F;c.lineWidth=unit;c.strokeRect(x+3,y+3,width-6,height-6);
        floral(c,4+skin.form,width*.36,F,S,false,t)
      }
      if(glazes139[j.foil])back139(c,j.foil,width,height,t,lite||j.secondary);
      if(!lite&&t<.78){
        c.save();c.translate(width*(2.7*t-.95),0);c.rotate(.46);
        const l=c.createLinearGradient(x*.7,0,width*.32,0);
        l.addColorStop(0,'#ffffff00');l.addColorStop(.58,'#fff8d976');l.addColorStop(.62,'#ffffeb26');l.addColorStop(1,'#ffffff00');
        c.fillStyle=l;c.fillRect(x,-height,width,height*2);c.restore()
      }
    }
    c.restore();rect(c,x,y,width,height,5*unit);pen(c,drop?'#ffb892':F,Math.max(1.2,unit*1.6));
    c.restore()
  }
  // Each foil owns an engraved plate and a moving foreground. Cache the linework,
  // not a full-screen animation or a separate timer for each card.
  const glazes139=[null,['#4dffdd','#e5ffd3','#007e86'],['#ff5736','#ffec91','#ba1230'],['#b882ff','#ffd990','#5224b5']];
  const engravings139=new Map();
  function engraving139(n){
    if(engravings139.has(n))return engravings139.get(n);
    const tile=document.createElement('canvas');tile.width=tile.height=384;
    const c=tile.getContext('2d');if(!c)return null;
    c.translate(192,192);c.scale(3,3);c.lineJoin=c.lineCap='round';
    const [a,b,d]=glazes139[n],gold='#ffda88',milk='#fff9dd';
    const gradient=(x,y,u,v,...stops)=>{
      const g=c.createLinearGradient(x,y,u,v);
      stops.forEach((s,i)=>g.addColorStop(i/(stops.length-1),s));return g
    };
    if(n===1){
      // Swallowtail, with two different cell patterns on the upper and lower wings.
      for(const k of [-1,1])at(c,0,0,0,k,()=>{
        const g=gradient(5,12,42,-37,'#052e57','#15acaa','#8ffff1','#00c6bd','#183764');
        mark(c,'M2 -2 C10 -26 34 -35 55 -39 Q52 -23 43 -15 Q38 -4 23 3 L5 6Z',g,'#a8fff0',1.6);
        mark(c,'M3 4 Q26 -7 43 3 Q47 12 34 19 L29 22 Q32 31 39 42 Q22 39 17 27 Q9 29 3 9Z',gradient(15,1,36,41,'#035971','#16c3b2','#156371','#beffbb'),a,1.1);
        mark(c,'M4 2 Q27 -13 53 -37 M20 -9 L22 -23 M29 -15 L31 -29 M38 -22 L41 -33 M24 -10 L38 -10 M11 -3 Q26 3 42 3 M5 5 Q31 12 35 18 M15 8 L21 25 M7 6 Q20 9 35 38',null,'#023856',1);
        mark(c,'M4 -2 Q12 -20 49 -35 Q23 -24 4 -2M8 7 L38 5 Q30 10 8 7Z',milk);
        for(let j=0;j<5;j++)disc(c,20+j*6,-22-j*3.1,1.3,j%2?b:milk);
        for(let j=0;j<4;j++)disc(c,18+5*j,22-2.2*j,1.3,gold);
        disc(c,29,12,4.1,b);disc(c,29,12,3,d);disc(c,30,11,1.7,'#cefffb');
        mark(c,'M2 -5 Q5 -19 15 -23',null,b,.9);disc(c,15,-23,1.6,b)
      },1);
      mark(c,'M0 -11 Q7 -4 0 25 Q-7 -4 0 -11Z',gold,milk,.9);star(c,0,-4,7,milk);
    }
    if(n===2){
      // Phoenix in repoussé, with individually swept primaries and a square vermilion seal.
      const flame=gradient(0,-45,0,37,'#fffbc2','#ff9a1d','#d11f19','#ffba3b','#fff4bc');
      disc(c,0,-6,27,'#be1626');ring(c,0,-6,27,27,gold,1.2);
      for(const side of [-1,1])at(c,0,0,0,side,()=>{
        for(let i=0;i<7;i++)at(c,2,0,.15*i,1-.065*i,()=>{
          mark(c,'M0 5 C24 -7 37 -5 52 -43 Q58 -14 36 -4 Q18 5 0 10Z',flame,'#ffcf65',.8);
          mark(c,'M6 5 Q42 -7 51 -34 Q42 -9 6 5Z',milk)
        });
        mark(c,'M2 6 Q29 19 19 36 Q17 24 6 27 Q24 42 5 56 Q13 38 0 32Z',flame,gold,.8);
        mark(c,'M1 10 Q28 -12 45 -26 Q27 -4 25 10 L19 6 L18 14 L13 12 L8 18Z',flame,milk,.9);
      },1);
      mark(c,'M-2 14 C-16 -3 13 -11 1 -20 Q-7 -26 -18 -19 L-9 -26 L-21 -37 L-4 -31 L-8 -46 L2 -34 L10 -44 L6 -31 C30 -15 -1 -5 6 12 L0 25Z',flame,milk,1.3);
      disc(c,-4,-25,1.8,'#400723');
      at(c,0,16,-.11,1,()=>{
        rect(c,-11,-11,22,22,2);c.fillStyle='#bd0d27';c.fill();pen(c,gold,2);
        mark(c,'M-8 7 L-8 -7 L7 -7 L7 8 L4 6 M-5 -4 L4 -4 M-5 -1 L4 -1 L4 2 L-4 2 L-4 6 L3 6 M0 -7 L0 1',null,'#fff2ad',1.5)
      });
    }
    if(n===3){
      // A rotating celestial instrument, with a faceted eight-point compass.
      disc(c,0,0,38,'#170c48dc');
      for(const r of [21,33,39,44,53])ring(c,0,0,r,r,r===39?b:'#bd9eff',r===39?1.5:.65);
      rays(c,72,49,0,i=>{mark(c,i%6?'M0 0 H3':'M-4 0 H5',null,i%6?a:b,i%6?.65:1.35)});
      rays(c,12,41,0,i=>{mark(c,'M-6 0 L0 -3 L5 0 L0 3Z',i%3?'#7027cd':b,milk,.6)});
      for(let i=0;i<2;i++)rays(c,4,0,i?0:PI/4,()=>at(c,0,0,0,i?1:.65,()=>{
        mark(c,'M-9 0 L0 -54 L10 0Z',gradient(0,-52,0,6,milk,b,'#7045fa'),milk,.8);
        mark(c,'M0 -54 L10 0 L0 8Z',gradient(0,-54,0,5,'#ffdb86','#b567ff','#220969'),gold,.6)
      }));
      disc(c,0,0,12,'#21104e');ring(c,0,0,12,12,b,1.6);
      mark(c,'M0 -11 L8 0 L0 11 L-8 0Z',gradient(-8,6,8,-4,'#3b1799','#f4cdff','#a77aff'),milk);
      star(c,-2,-1,8,'white')
    }
    engravings139.set(n,tile);return tile
  }
  function crest139(c,n,x,y,r,angle=0,flap=1){
    const image=engraving139(n);
    if(image)at(c,x,y,angle,flap,()=>c.drawImage(image,-r,-r,2*r,2*r),1)
  }
  function back139(c,n,w,h,t,quiet=false){
    const [a,b,d]=glazes139[n];
    c.save();
    const rad=w*.48;
    c.fillStyle=d+'59';c.fillRect(-w/2,-h/2,w,h);
    disc(c,0,0,rad*.84,'#090d2cbe');
    ring(c,0,0,rad*.84,rad*.84,b,w*.01);
    halo(c,0,0,rad*1.6,a,.43);
    crest139(c,n,0,0,rad,n===3?t*.56:0,n===1?.93+.07*cos(15*t):1);
    for(let side of [1,-1])at(c,0,0,side===1?0:PI,w/100,()=>{
      mark(c,'M-47 7 V-65 H47 V7 M-47 -43 L-25 -65 M47 -43 L25 -65 M-31 -64 L0 -54 L31 -64',null,b,1.35);
      mark(c,'M-40 -44 V-57 H-27 M40 -44 V-57 H27 M-12 -53 L0 -60 L12 -53 L0 -49Z',null,a,1.35);
      star(c,0,-55,6,b);
      if(!quiet){const x=42*sin(t*5);halo(c,x,-65,23,a,.9);star(c,x,-65,7,ivory)}
    });
    c.restore()
  }
  function orbit139(c,n,t,r,quick){
    const [a,b]=glazes139[n];
    const k=t*TAU;
    if(n===1){
      for(let i=0;i<(quick?3:8);i++){
        const p=i*2.399+k*.39,z=.5+.5*sin(k*2+i*4);
        const x=r*.91*cos(p),y=r*.82*sin(p);
        halo(c,x,y,10+z*9,a,.9);disc(c,x,y,1.5+1.8*z,b);
        if(quick?i!==1:i%3===0)crest139(c,n,x,y,r*.22,p+1.6,.42+.58*abs(cos(k*2+i)))
      }
    }else if(n===2){
      for(let i=0;i<(quick?3:7);i++){
        const p=i*2.399+k*.68;
        ring(c,0,0,r,r,a,2.4,0,p,p+.38);
        ring(c,0,0,r*.94,r*.94,b,.95,0,p-.24,p+.36);
        at(c,r*cos(p),r*sin(p),p,r/100,()=>mark(c,'M-2 4 Q-20 -6 9 -40 Q-2 -12 9 -14 Q9 -4 -2 4Z','#ff6833cf',b,1))
      }
    }else{
      for(let i of [-1,1])at(c,0,0,.57*i+.19*sin(k),1,()=>{
        const p=i*k+(i>0?1:0),col=i>0?a:b;
        ring(c,0,0,r,r*.42,col+'ae',1.35);
        ring(c,0,0,r,r*.42,col,2.5,0,p-.78,p);
        const x=r*cos(p),y=r*.42*sin(p);
        halo(c,x,y,22,col);disc(c,x,y,4,col);star(c,x,y,11,ivory,.28*k)
      });
    }
  }
  function foil(c,j,t,lite=false){
    const n=j.foil;if(!glazes139[n])return;
    const [a,b,d]=glazes139[n],u=ease(t*3.5),scale=.35+.65*u;
    c.save();c.scale(scale,scale);
    const r=n===3?120:n===2?99:100;
    halo(c,0,0,r*1.32,d,.94);halo(c,0,0,r*.76,a,.6);
    if(!lite){
      const radius=48+ease(t)*77;
      ring(c,0,0,radius,radius*(n===1?.42:1),a+'88',1.4,n===1?-.2:0);
      const count=n===3?24:17;
      for(let i=0;i<count;i++){
        const angle=2.399*i+t*(n===2?1.1:.42),dist=(54+73*ease(t))*(.72+.28*sin(i*42));
        const x=cos(angle)*dist,y=sin(angle)*dist;
        if(n===2)lance(c,x,y,(1-t)*25,3,angle,i%2?a:b);
        else star(c,x,y,(2+5*abs(sin(7*i+t*8)))*(1-t*.56),i%2?b:a,angle);
      }
    }
    const theta=n===3?-.53*(1-u)+.28*t:n===2?-.3*(1-u):sin(6*t)*.13;
    const ascent=n===1?18-58*t:n===2?-28*(1-u)-10*t:0;
    halo(c,0,ascent,65,d,.76);
    crest139(c,n,0,ascent,n===2?90:78,theta,n===1?.67+.33*abs(cos(10*t)):1);
    orbit139(c,n,t,r,lite);
    if(t<.32)halo(c,0,0,154,b,.88*(1-t/.32),9);
    c.restore()
  }
  function wake139(c,j,trail,count,t,lite){
    const n=j.foil;if(!glazes139[n]||j.secondary)return;
    const [a,b]=glazes139[n];
    for(let i=1;i<count;i+=lite?2:1){
      const pt=trail[i],r=i/count,amp=(1-r)*j.unit;
      const x=pt.x+sin(7*r-6*t)*23*amp,y=pt.y+cos(8*r+8*t)*26*amp;
      halo(c,x,y,18*j.unit,a,.73);star(c,x,y,(3+4*r)*j.unit,b,t*4+i);
      if(i%4===1&&!lite)crest139(c,n,x,y,12*j.unit,1.2*r-t);
    }
  }


  const stamps139=[];
  function stamp139(n){
    if(!stamps139[n]){
      const canvas=document.createElement('canvas');canvas.width=canvas.height=96;
      badge139(canvas,n);stamps139[n]=canvas.toDataURL()
    }
    return stamps139[n]
  }
  function badge139(canvas,n){
    if(!glazes139[n])return;
    const c=canvas.getContext('2d');if(!c)return;
    c.clearRect(0,0,canvas.width,canvas.height);
    halo(c,48,48,48,glazes139[n][0],.66);
    crest139(c,n,48,48,47)
  }
  // Reuse the battle card, glint, path, and finishing stroke in the inspection window.
  function sample139(canvas,skin,n,phase,quiet=false){
    const c=canvas.getContext('2d');if(!c)return;
    const a=glazes139[n]?.[0]||skin.ink,b=glazes139[n]?.[1]||skin.foil;
    let job=canvas._sample139;
    if(!job||job.skin!==skin||job.foil!==n){
      job=canvas._sample139={preview139:true,skin,foil:n,kind:'play',features:inks[skin.id],unit:1.63,seed:skin.id,big:true,
        from:{x:121,y:162},to:{x:339,y:168},w:560,h:336,distance:218,bend:0,spellSheet:TablePaint110.warm(skin.id)};
      sprite(skin.id);
    }
    c.setTransform(canvas.width/560,0,0,canvas.height/336,0,0);c.lineCap='round';c.lineJoin='round';
    c.fillStyle='#040a19';c.fillRect(0,0,560,336);
    halo(c,280,160,355,a,.28,238);
    halo(c,280,293,260,b,.22,26);
    for(let i=0;i<75;i++){
      const x=(i*173.15)%556,y=(i*197.83)%331;
      disc(c,x,y,.55+.47*cos(i*12+phase*TAU),i%3?a+'70':b+'99')
    }
    for(let r of [1,.86,.67])ring(c,280,290,213*r,34*r,a+'4a',.85);
    c.save();
    if(phase<.44||quiet){
      const t=quiet?.12:phase/.44;
      const x=280-159*smooth((t-.70)/.30);
      if(n)at(c,x,163,0,1,()=>orbit139(c,n,phase,148,false));
      const s=1.23-.23*smooth((t-.73)/.27);
      at(c,x,162,0,s,()=>movingCard(c,job,{x:0,y:0,angle:quiet?0:sin(t*TAU)*.068},.18+.13*sin(t*TAU),quiet));
    }else if(phase<.66){
      const t=(phase-.44)/.22;
      job.unit=1.63-.48*smooth(t/.37);
      const p=position(job,t);
      tail(c,job,t,false,p,{x:560,y:336,r:0,b:0});movingCard(c,job,p,t,false);job.unit=1.63
    }else{
      const q=(phase-.66)/.34;
      c.translate(-59*smooth(q*3),0);
      c.scale(1,1);job.unit=1.12;arrival(c,job,q,false);job.unit=1.63
    }
    c.restore()
  }


  const verbs={deal:'发牌',play:'出牌',draw:'摸牌',drop:'弃牌',return:'回收',transfer:'移牌',equip:'装备',judge:'判定'};
  function caption(c,j,P,t,area){
    if(!j.caption||t<.13||t>1.38)return;
    const drop=j.kind==='drop',play=j.kind==='play',tone=drop?'#ff926b':play?'#ffd981':'#77edd9';
    const text=j.caption,fs=clamp(j.unit*16,12,18),h=fs+9;
    // Lay out the caption once. Keep a sharp 2x source even on a small viewport.
    if(!j.label){
      const canvas=document.createElement('canvas'),g=canvas.getContext('2d');
      if(!g)return;
      const font='bold '+fs+'px '+window.WssLetter.face;
      g.font=font;
      const w=Math.ceil(g.measureText(text).width)+18;
      canvas.width=(w+4)*2;canvas.height=Math.ceil((h+4)*2);
      g.scale(2,2);g.translate(2+w/2,2+h/2);
      rect(g,-w/2,-h/2,w,h,5);g.fillStyle='#04141eed';g.fill();pen(g,tone,1);
      g.font=font;g.textAlign='center';g.textBaseline='middle';g.fillStyle=tone;g.fillText(text,0,-.3);
      j.label={canvas,w}
    }
    const {canvas,w}=j.label;
    c.save();
    const offset=P.y<90*j.unit?1:-1;
    c.globalAlpha=clamp(Math.min((t-.13)*6,(1.38-t)*3.4));
    const x=clamp(P.x+Math.min(21,w*.15),w*.5+4,j.w-w*.5-4);
    const y=clamp(P.y+offset*((play?68:56)*j.unit+5),h*.5+4,j.h-h*.5-4);
    markArea(area,x,y,w/2+6,h/2+6);
    const d=j.pixels136;
    c.drawImage(canvas,Math.round((x-w/2-2)*d)/d,Math.round((y-h/2-2)*d)/d,canvas.width/2,canvas.height/2);
    c.restore()
  }
  function arrival(c,j,t,lite){
    const {kind,features:{f:F,s:S},unit,to,skin}=j;
    if(t<0||t>=1)return;
    c.save();c.translate(to.x,to.y);
    const amp=(j.big?1:kind==='deal'?.57:.81)*unit*(j.celebrate?1.35:1);
    c.scale(amp,amp);
    c.globalAlpha=clamp(1-smooth((t-.45)/.55));
    if(!lite)halo(c,0,0,104,F,.58*clamp(1-t*1.5),83);
    const rise=ease(t*1.75),d=24+43*rise;
    if(kind==='drop'){
      const d0=52*(1-t)+5;
      ring(c,0,0,d0,d0*.44,'#ed8248',2,-.15);
      if(!lite)ring(c,0,0,d0*1.2,d0*.48,F,2.4,-.22,t*4,t*4+3.8);
      for(let k=0;k<(lite?7:16);k++){
        const a=k*2.39+t*1.5,h=(14+k%4*12)*rise;
        at(c,cos(a)*h,sin(a)*.69*h+t*t*44-17*t,a,.16+(k%4)*.055,()=>shard(c,k%2?F:'#ff9252',S))
      }
    }else if(kind==='draw'||kind==='deal'||kind==='return'||kind==='transfer'){
      ring(c,0,0,d*.88,d*.36,'#8cf6e2',2,-.08);
      if(!lite)for(let i=-2;i<=2;i++){
        const h=36+25*sin(3+i*3.3);
        lance(c,i*14,-h*t,31-17*t,3.5,-PI/2+i*.08,i%2?F:S)
      }
    }else{
      for(let i=0;i<(lite?5:13);i++){
        const a=i*2.395+j.seed*2,d0=d*(1+.3*sin(16*i));
        lance(c,cos(a)*d0,sin(a)*d0,(17+i%4*6)*(1-t),i%2?2.5:4,a,i%2?S:F);
      }
    }
    if(!j.secondary||j.celebrate){
      if(j.foil&&j.big&&j.spell==null&&!j.celebrate){
        foil(c,j,t,lite||(!j.preview139&&Motion136.tier()<2));c.restore();return
      }
      c.save();
      const z=kind==='drop'?.71-.37*t:.45+.55*ease(t*4);
      if(!lite&&kind==='drop'){c.rotate(.35*smooth(t));c.scale(1.5-.52*t,1.5-.72*t)}
      const real=!lite&&(kind==='drop'||kind==='play'||kind==='result'||kind==='equip'||kind==='judge'||j.big)&&
        TablePaint110.frame(c,j.spell??skin.id,t,j.celebrate?146:kind==='drop'?122:kind==='play'?205:146,0,-10,1,j.spellSheet);
      if(!real){c.scale(z,z);vignette(c,skin.id,t,F,S,lite)}
      c.restore();
      if(j.foil){c.scale(.69,.69);foil(c,j,t,true)}
    }
    c.restore()
  }
  // No global timeout and no stop-on-draw. Independent jobs keep their own flight, reveal and landing clocks.
  const active=new WeakMap(),roots=new Set(),flight136=Motion136.surfaces(1);
  Motion136.onClear(()=>{for(const root of [...roots])stop(root);if(battleFrame)Motion136.cancel(battleFrame);battleFrame=0;battleBatch=lastBattle=null;played.clear()});
  function stop(root){
    const s=active.get(root);
    if(s){Motion136.cancel(s.frame);flight136.give(s.canvas);active.delete(root);roots.delete(root)}
    if(root?.id==='battle-screen'){
      if(battleFrame)Motion136.cancel(battleFrame);
      battleFrame=0;battleBatch=lastBattle=null;played.clear();
    }
  }
  function detach(s){
    if(active.get(s.root)===s){active.delete(s.root);roots.delete(s.root)}
    flight136.give(s.canvas)
  }
  let lostContext=false;
  function createLayer(root,area,mode){
    const mobile=mode!=='large',eco=mode==='eco';
    // Keep the same backing store for a whole flight. Cap only for unusually
    // large surfaces and explicit power saving. Particle pressure affects tails.
    const cardPixels136=mobile?eco?1500000:2304000:4400000;
    const ratio=Math.min(devicePixelRatio||1,2,Math.sqrt(cardPixels136/(area.width*area.height)));
    const canvas=flight136.take();canvas.className='p79-card-motion';
    Motion136.fit(canvas,Math.max(1,Math.round(area.width*ratio)),Math.max(1,Math.round(area.height*ratio)));
    canvas.setAttribute('aria-hidden','true');canvas.style.pointerEvents='none';
    // After a lost graphics context, use a software surface for future
    // flights in this session without changing the game or the other layers.
    const raster=lostContext;
    if(!canvas.bound136){canvas.bound136=true;canvas.addEventListener('contextlost',()=>{lostContext=true;flight136.drop()},{once:true})}
    const c=canvas.getContext('2d',{alpha:true,willReadFrequently:raster});
    if(!c)return;
    const s={root,canvas,c,ratio,mode,raster,jobs:[],frame:0,last:-100,clock:0,w:area.width,h:area.height,low:0};
    active.set(root,s);roots.add(root);root.append(canvas);return s
  }
  function markArea(a,x,y,rx,ry=rx){
    a.x=Math.min(a.x,x-rx);a.y=Math.min(a.y,y-ry);
    a.r=Math.max(a.r,x+rx);a.b=Math.max(a.b,y+ry)
  }
  function frame(s,now){
    if(!s.canvas.isConnected||!s.root.isConnected||document.hidden||s.root.classList.contains('hidden')||WssMotion.reduced()||window.__WSS_PARTICLES===false||s.root.tagName==='DIALOG'&&!s.root.open){detach(s);return}
    const dt=now-s.last;
    // Use the display clock. A fixed 13ms gate loses every third frame at 165Hz.
    const step=s.mode==='eco'?1000/30:1000/(s.raster||s.jobs.length>3||s.low>=2||Motion136.tier()<2?60:120);
    if(dt+(s.remainder||0)>=step-.65){
      s.remainder=dt>step*2?0:clamp(dt+(s.remainder||0)-step,0,step-.1);
      if(s.last>0){s.clock+=Math.min(70,dt);s.low=clamp(s.low+(dt>33?1:-.52),0,8)}
      s.last=now;
      const c=s.c;
      c.setTransform(s.ratio,0,0,s.ratio,0,0);
      // Only clear the preceding flight's painted area, including the tail and captions.
      const old=s.dirty;
      if(old&&old.x<old.r){
        const x=Math.max(0,Math.floor(old.x)-3),y=Math.max(0,Math.floor(old.y)-3);
        c.clearRect(x,y,Math.min(s.w+1,Math.ceil(old.r)+3)-x,Math.min(s.h+1,Math.ceil(old.b)+3)-y)
      }
      const area=s.dirty={x:s.w,y:s.h,r:0,b:0};
      c.lineCap='round';c.lineJoin='round';
      const busy=s.low>=2||s.jobs.length>4||Motion136.tier()<2;
      let count=0;
      for(const j of s.jobs){
        const age=s.clock-j.start,stopAt=j.duration+j.after;
        if(age>=stopAt)continue;
        s.jobs[count++]=j;
        if(age<0)continue;
        const t=age/j.duration,q=(age-j.duration)/j.after;
        const lite=s.mode==='eco'||busy&&(!!j.secondary||j.kind==='deal');
        if(t<1&&!j.celebrate){
          const P=position(j,t);
          markArea(area,P.x,P.y,(j.kind==='play'?176:153)*j.unit);
          if(t<.4)markArea(area,j.from.x,j.from.y,58*j.unit);
          if(t<.4&&!j.secondary&&!lite)halo(c,j.from.x,j.from.y,52*j.unit,j.features.f,1-t*2.5);
          if(!lite&&!j.secondary&&j.kind==='draw'){
            // Open the skin's seal at the draw pile, away from the new hand.
            const d=160*j.unit;
            const x=clamp(j.from.x,d*.31,s.w-d*.31),y=clamp(j.from.y,d*.27,s.h-d*.29);
            markArea(area,x,y,d*.54);
            TablePaint110.frame(c,j.skin.id,t,d,x,y,.98,j.seal)
          }
          tail(c,j,t,lite||busy&&(j.kind==='deal'||j.kind==='draw'||j.secondary||s.jobs.length>=8&&j.kind!=='play'),P,area);movingCard(c,j,P,t,lite);caption(c,j,P,t,area)
        }else{
          const reach=(j.celebrate?1.35:1)*j.unit*(j.kind==='drop'?218:182);
          markArea(area,j.to.x,j.to.y,reach);
          arrival(c,j,q,lite);
          if(!j.celebrate)caption(c,j,j.to,t,area)
        }
      }
      s.jobs.length=count;
      if(!count){detach(s);return}
    }
    s.frame=Motion136.frame(time=>frame(s,time))
  }
  let sequence=0;
  function animate(root,skin,moves){
    if(!root?.isConnected||disabled(skin)||!moves.length)return;
    const area=root.getBoundingClientRect();
    if(area.width<2||area.height<2)return;
    const mode=WssMotion.eco()?'eco':area.width<920||matchMedia('(pointer: coarse)').matches?'mobile':'large';
    const mobile=mode!=='large',eco=mode==='eco';
    const max=eco?10:Motion136.tier()<2?14:24;
    const features=inks[skin.id];
    if(!features)return;
    sprite(skin.id);const seal=TablePaint110.warm(skin.id);
    let s=active.get(root);
    if(s&&(!s.canvas.isConnected||s.mode!==mode||Math.abs(s.w-area.width)>1||Math.abs(s.h-area.height)>1)){
      Motion136.cancel(s.frame);detach(s);s=null
    }
    s=s||createLayer(root,area,mode);
    if(!s)return;
    const unit=clamp(Math.min(area.height/525,area.width/510),.79,1.18)*(eco?.9:1);
    const total=moves.length,queued=[];
    for(const [i,m] of moves.entries()){
      if(!m.from||!m.to||![m.from.x,m.from.y,m.to.x,m.to.y].every(Number.isFinite))continue;
      const play=m.kind==='play',deal=m.kind==='deal',drop=m.kind==='drop';
      const duration=m.duration||(m.celebrate?100:Math.round(features.duration*(play?1.1:drop?.95:deal?.84:.98)*(eco?.83:1)));
      const after=m.after||Math.round((play?((m.foil??window.W81?.foil?.())?890:746):deal?355:drop?478:588)*(eco?.62:1));
      const start=s.clock+(m.delay??Math.min(315,(deal?44:62)*i));
      const job={...m,features,skin,pixels136:s.ratio,seed:skin.id+i,unit,w:s.w,h:s.h,duration,after,start,
        distance:Math.hypot(m.to.x-m.from.x,m.to.y-m.from.y)||1,
        frontSheet:m.face?.id?ensureArt(m.face.id):null,
        seal,spellSheet:m.spell!=null?TablePaint110.warm(m.spell):seal,
        foil:m.foil??window.W81?.foil?.()??0,serial:++sequence,big:!!m.big||play,
        bend:m.bend??(total>1?(i%3-1)*16:0)};
      queued.push(job);
    }
    s.jobs.push(...queued);
    // Prefer the public play and one representative of every batch on a small display.
    while(s.jobs.length>max){
      let i=s.jobs.findIndex(j=>j.secondary);
      if(i<0)i=s.jobs.findIndex(j=>j.kind==='deal'||s.clock>j.start+j.duration);
      if(i<0)i=s.jobs.findIndex(j=>j.kind!=='play');
      s.jobs.splice(Math.max(i,0),1)
    }
    s.canvas.dataset.motionSkin=skin.id;
    s.canvas.dataset.motionEvents=s.jobs.map(m=>m.kind).join(' ');
    if(!s.frame)s.frame=Motion136.frame(now=>frame(s,now))
  }

  function tableCoordinates(root){
    const playfield=root.querySelector('.p78-playfield');
    const table=center(root.querySelector('.p67mat'),root)||{x:root.clientWidth/2,y:root.clientHeight*.45};
    const deck=center(root.querySelector('.p78-back-sample'),root)||{x:table.x-30,y:table.y-18};
    const hand=center(root.querySelector('.p78-hand'),root)||center(root.querySelector('[data-seat="1"]'),root)||table;
    const seats=[hand,...Array.from(root.querySelectorAll('.p67op [data-seat]'),node=>center(node,root))];
    const cards=new Map(Array.from(root.querySelectorAll('[data-fx-card]'),node=>[Number(node.dataset.fxCard),center(node,root)]));
    const piles=Array.from(root.querySelectorAll('.p67piles>div'),node=>center(node,root));
    return {table,deck,hand,seats,cards,piles,playfield};
  }
  function snapshot(root,s,selection=[]){
    const xy=tableCoordinates(root);
    return {xy,hands:s.h.map(hand=>hand.slice()),board:s.board.slice(),deck:s.d.length,
      piles:(s.piles||[]).map(p=>p.slice()),extra:(s.extra||[]).slice(),done:s.done,selection:selection.slice()};
  }
  function open(root,skin,s){
    if(disabled(skin))return;
    const {table,deck,hand,seats,piles}=tableCoordinates(root);
    const large=root.clientWidth>840;
    const realHand=Array.from(root.querySelectorAll('.p78-hand .p78-card')).filter(card=>center(card,root));
    const moves=[];
    if(piles.length){
      for(const to of piles.slice(0,large?8:4))if(to)moves.push({kind:'deal',from:deck,to});
    }else{
      for(let round=0;round<(large?3:2);round++){
        for(const [index,seat] of seats.entries()){
          if(!s.h[index]?.length)continue;
          const to=seat||table;
          const dest=realHand[Math.min(round*2,realHand.length-1)];
          moves.push({kind:'deal',from:deck,to:index===0&&dest?center(dest,root)||hand:to});
        }
      }
    }
    if(s.board.length)moves.push({kind:'deal',from:deck,to:table});
    animate(root,skin,moves);
  }
  const moved=(old,next)=>old.filter(card=>!next.includes(card));
  function deduce(root,s,before,command,face){
    const moves=[],after=tableCoordinates(root),{table,deck,hand,seats,cards,piles}=after;
    const fromSeat=i=>before.xy.seats[i]||before.xy.table;
    const goal=i=>seats[i]||table;
    const fromCard=c=>before.xy.cards.get(c)||before.xy.hand;
    const inBoard=moved(s.board,before.board);
    const add=(kind,from,to,shown)=>moves.push({kind,from,to,face:shown?face(shown[0]):undefined,big:kind==='play'||kind==='draw'});
    const notes=s.visualMoves||[];
    const traced=new Set();
    for(const move of notes){
      if(move.kind==='play'){
        const laid=move.cards.slice(0,2);
        for(const c of laid){traced.add(c);add('play',move.seat===0?fromCard(c):fromSeat(move.seat),table,[c])}
      }else if(move.kind==='draw'){add('draw',deck,goal(move.seat))}
      else if(move.kind==='return'){add('return',table,goal(move.seat))}
    }
    if(before.piles.length||s.piles){
      const destination=command.match(/^至(\d+)$/);
      if(destination&&before.selection.length)add('play',fromCard(before.selection[0]),piles[Number(destination[1])-1]||table,[before.selection[0]]);
      else if(/收牌|暂存/.test(command)&&before.selection.length)add(command==='收牌'?'drop':'return',fromCard(before.selection[0]),table);
      else if(/翻牌|发一排/.test(command))for(const target of (command==='发一排'?piles.slice(0,4):[hand]))if(target)add('deal',deck,target);
      else if(command==='撤销')add('return',table,hand);
    }else{
      const played=inBoard.filter(c=>!traced.has(c));
      for(const c of played.slice(0,4)){
        const which=before.hands.findIndex(a=>a.includes(c));
        if(/翻开|翻牌|翻底/.test(command))add('draw',which===0?fromCard(c):deck,table,[c]);
        else if(which<0)add('deal',deck,table,[c]);
        else add('play',which===0?fromCard(c):fromSeat(which),table,[c]);
      }
      const selected=before.selection.filter(c=>!s.h[0]?.includes(c)&&!traced.has(c)&&!played.includes(c));
      for(const c of selected.slice(0,2))add(/弃|换|消去/.test(command)?'drop':'play',fromCard(c),table);
      for(const [i,cardsAfter] of s.h.entries()){
        const gained=moved(cardsAfter,before.hands[i]||[]);
        if(!gained.length||notes.some(move=>move.kind==='draw'&&move.seat===i))continue;
        const knownSource=before.hands.findIndex((h,j)=>j!==i&&gained.some(c=>h.includes(c)));
        add('draw',knownSource<0?deck:fromSeat(knownSource),goal(i));
      }
      if(!moves.length&&before.deck>s.d.length)add('draw',deck,hand);
    }
    if(!moves.length&&/弃牌|过牌|跳过|不叫|停牌/.test(command))add('drop',hand,table);
    if(!before.done&&s.done)moves.push({kind:'result',from:table,to:table,celebrate:true});
    return moves;
  }
  function afterAction(root,skin,s,before,command,face){
    if(!before||disabled(skin))return;
    animate(root,skin,deduce(root,s,before,command,face));
  }
  function showcase(root,skin){
    if(!root?.isConnected||disabled(skin))return;
    const {width:w,height:h}=root.getBoundingClientRect();
    const a=center(root.querySelector('.p78-preview')?.lastElementChild,root)||{x:w*.17,y:h*.38};
    const b={x:w*.47,y:h*.71},d={x:w*.62,y:h*.35},f={x:w*.16,y:h*.46};
    stop(root);
    const t=Math.round(inks[skin.id].duration*.98);
    animate(root,skin,[
      {kind:'draw',from:a,to:b,big:true,caption:'摸牌',delay:0},
      {kind:'play',from:b,to:d,face:{value:'A',suit:'♠',red:false},caption:inks[skin.id].title,delay:t+260},
      {kind:'drop',from:d,to:f,caption:'弃牌',delay:2*t+670}]);
  }

  let lastBattle=null,battleBatch=null,battleFrame=0;
  const played=new Map();
  const battleRoot=()=>document.getElementById('battle-screen');
  function battleLandscape(root){
    const box=root.getBoundingClientRect();
    const dot=node=>center(node,root,box);
    const spot=selector=>dot(root.querySelector(selector));
    const cursor=spot('#table-played-cards .tp-latest')||spot('#table-played-cards')||spot('#table-play-zone')||
      {x:box.width/2,y:box.height*.43};
    const deck=spot('#battle-deck-cover')||spot('#draw110')||{x:36,y:cursor.y};
    const discard=spot('#discard-count-badge')||spot('#drop110')||{x:box.width-36,y:cursor.y};
    const hand=spot('#player-hand')||cursor;
    const judgment=spot('#table-center-card .stub110')||spot('#table-center-card')||cursor;

    const me=String(getHumanViewIdx());
    const seatCache=new Map([[me,hand],['table',cursor],['deck',deck],['discard',discard],['judgment',judgment]]);
    const fresh=new Map();
    const handBox=root.querySelector('#player-hand')?.getBoundingClientRect();
    for(const el of root.querySelectorAll('#player-hand [data-card-uid]')){
      const p=dot(el);
      if(p&&handBox&&p.x>=handBox.left-box.left&&p.x<=handBox.right-box.left)fresh.set(el.dataset.cardUid,p)
    }
    const faceCache=new Map();
    function zone(tag,uid,old,ref){
      if(tag==='table'&&Number.isFinite(ref)){
        if(!faceCache.has(ref)){
          const el=root.querySelector('#table-played-cards [data-scene-uid="'+ref+'"]');
          const q=dot(el),clip=el?.parentElement?.getBoundingClientRect();
          const visible=q&&clip&&q.x>=clip.left-box.left&&q.x<=clip.right-box.left&&q.y>=clip.top-box.top&&q.y<=clip.bottom-box.top;
          faceCache.set(ref,visible?q:cursor);
        }
        return faceCache.get(ref)
      }
      const key=String(uid);
      if(tag===me)return (old||fresh).get(key)||hand;
      if(seatCache.has(tag))return seatCache.get(tag);
      if(!tag)return cursor;
      const [seat,part,slot]=tag.split(':');
      if(seat===me&&part){
        if(part==='equip')return spot('#player-equips .wss-equip-'+(slot||'weapon'))||spot('#player-equips .wss-equip-pill:not(.wss-equip-empty)')||spot('#phone-self')||hand;
        return spot('#player-equips .wss-equip-delayed')||spot('#phone-self')||hand
      }
      const node=root.querySelector('[data-seat-idx="'+seat+'"]');
      let q=dot(node?.querySelector(part?'[data-equip-slot]':'.opp-hand-badge'))||dot(node);
      if(!q&&seat===me)q=hand;
      seatCache.set(tag,q||cursor);return q||cursor
    }
    return {zone,fresh,w:box.width,h:box.height}
  }
  // Compare physical IDs only. Cards hidden by a remote player never acquire a face.
  function zones(game){
    const map=new Map();
    const tag=(c,d)=>{if(c?.uid!=null)map.set(String(c.uid),d)};
    if(Array.isArray(game.deck))for(const c of game.deck)tag(c,'deck');
    if(Array.isArray(game.discard))for(const c of game.discard)tag(c,'discard');
    for(const p of game.players){
      if(!p)continue;
      for(const c of Object.values(p.equips||{}))tag(c,p.idx+':equip');
      for(const c of p.delayed||[])tag(c,p.idx+':judge');
      for(const c of p.hand||[])tag(c,String(p.idx))
    }
    return map
  }
  function battle(game){
    const skin=chosen(),root=battleRoot();
    if(!game||!root||root.classList.contains('hidden')||disabled(skin)){
      if(root)stop(root);return
    }
    if(lastBattle&&(lastBattle.game!==game||lastBattle.skin!==skin.id))stop(root);
    if(!lastBattle){sprite(skin.id);TablePaint110.warm(skin.id)}
    const prior=lastBattle,current=zones(game),now=performance.now();
    const hands=game.players.map(p=>p?.hand?.length||0);
    const discard=game.discard?.length||0;
    lastBattle={game,skin:skin.id,zones:current,hands,discard,points:prior?.points};
    const groups=new Map();
    function add(kind,from,to,uid,count=1){
      const tag=kind+'|'+from+'|'+to;
      let g=groups.get(tag);
      if(!g){g={kind,from,to,n:0,uids:[]};groups.set(tag,g)}
      g.n+=count;
      if(g.uids.length<3)g.uids.push(uid)
    }
    let publicDrops=0;
    for(const [uid,to] of current){
      const from=prior?.zones.get(uid);
      if(to===from||(!prior&&(to==='deck'||to==='discard')))continue;
      if(played.has(uid)){
        const event=played.get(uid);
        played.delete(uid);
        if(event.game===game&&now-event.time<4500&&(to==='discard'||to.includes(':'))){
          publicDrops+=+(to==='discard');continue
        }
      }
      if(to==='deck'&&!from)continue;
      const src=from||(prior&&!game.onlineGuest?'table':'deck');
      const kind=to==='discard'?'drop':to==='deck'?'return':
        !prior?'deal':to.includes(':')?to.endsWith(':equip')?'equip':'judge':
        src==='deck'?'draw':src==='discard'?'return':'transfer';
      add(kind,src,to,uid)
    }
    const me=String(getHumanViewIdx());
    if(game.onlineGuest){
      let missing=0;
      if(prior)for(const [uid,tag] of prior.zones){
        if(tag!==me||current.has(uid))continue;
        if(played.delete(uid)){publicDrops++;continue}
        missing++
      }
      for(let i=0;i<hands.length;i++){
        const delta=hands[i]-(prior?.hands?.[i]||0);
        if(String(i)!==me&&delta>0&&![...groups.values()].some(g=>g.to===String(i)))add(prior?'draw':'deal','deck',String(i),null,delta)
      }
      const diff=prior?discard-prior.discard-publicDrops:0;
      if(diff>0&&!Array.from(groups.values()).some(g=>g.to==='discard')){
        const own=Math.min(diff,missing);
        if(own)add('drop',me,'discard',null,own);
        if(diff>own)add('drop','table','discard',null,diff-own)
      }
    }
    for(const [uid,p] of played)if(now-p.time>=4500)played.delete(uid);
    const main=[],rest=[];
    for(const g of groups.values()){
      const {kind,from,to,n,uids}=g;
      const count=kind==='draw'?1:Math.min(n,kind==='deal'||to==='deck'?2:3);
      const show=kind!=='deal'||to===me;
      for(let i=0;i<count;i++){
        const caption=show&&!i?verbs[kind]+(n>1?' ×'+n:''):'';
        (i?rest:main).push({kind,from,to,n,uid:uids[i],caption,secondary:i>0,bend:(i-(count-1)/2)*38})
      }
    }
    queueBattle(game,root,skin,main.concat(rest))
  }
  function judge(game,p,card){
    const skin=chosen(),root=battleRoot();
    if(!game||!root||!card||disabled(skin)||root.classList.contains('hidden'))return;
    const uid=String(card.uid),def=CARD_MAP[card.id];
    played.set(uid,{game,time:performance.now()});
    TablePaint110.warm('judge');
    queueBattle(game,root,skin,[{kind:'judge',from:'deck',to:'judgment',uid,public:true,big:true,spell:'judge',duration:320,after:606,
      face:{id:card.id,name:def?.name||'',value:String(card.rank??''),suit:card.suit,red:card.color==='red'},caption:'判定 · '+card.suit+card.rank}])
  }
  // 依照手指真正走过的路线落笔。图案与落牌共用百工绘牌的 50 组笔法。
  function dragBrush(skin=chosen()){
    if(disabled(skin))return null;
    const style=inks[skin.id];
    if(!style)return null;
    const {f:F,s:S,wave,spin,lift,duration}=style,{id,family,form}=skin;
    const lite=WssMotion.eco(),finish=window.W81?.foil?.()||0;
    const life=duration*(lite?.44:.64),keep=lite?10:21,trail=[];
    // 画布可以来自手牌浮层，也可以是已有的封面和塔防画布。
    function paint(c,x,y,now,scale=1,landing=0){
      const head=trail.at(-1);
      if(!landing&&(!head||Math.hypot(x-head.x,y-head.y)>2)){
        trail.push({x,y,time:now});
        if(trail.length>keep)trail.shift();
      }
      while(trail.length&&now-trail[0].time>life)trail.shift();
      const phase=now/duration, n=trail.length;
      c.save();c.lineCap='round';c.lineJoin='round';
      if(n>1){
        // 五种纹样分别走单锋、交叠、双弧、折线和编带。
        const ropes=[1,2,2,2,3][form],a=trail[0],b=trail[n-1];
        const grad=c.createLinearGradient(a.x,a.y,b.x+.1,b.y+.1);
        grad.addColorStop(0,F+'00');grad.addColorStop(.68,F+'aa');grad.addColorStop(1,S);
        c.globalAlpha=clamp(1-(now-b.time)/life);
        for(let j=0;j<ropes;j++){
          c.beginPath();
          for(let i=0;i<n;i++){
            const pt=trail[i],prev=trail[i-1]||pt,dx=pt.x-prev.x,dy=pt.y-prev.y;
            const u=i/(n-1),turn=(u*(2+form)+phase*spin*2)*PI;
            const bend=[0,sin(turn),.84+.16*cos(turn),i%2===0?.87:-.87,j===2?0:sin(turn)][form];
            const k=(j===0?-1:1)*bend*sin(u*PI)*(6+lift*20+wave*9)*scale/(Math.hypot(dx,dy)||1);
            const X=pt.x+dy*k,Y=pt.y-dx*k;
            if(!i)c.moveTo(X,Y);else c.lineTo(X,Y);
          }
          if(!lite)pen(c,j?S+'31':F+'40',(j?8:15)*scale);
          pen(c,j?S+'aa':grad,(j?1.65:4)*scale);
          if(!j)pen(c,ivory+'dc',1.1*scale);
        }
        if((id===38||id===46)&&!lite)lightning(c,a.x,a.y,b.x,b.y,phase,1,F);
        for(let i=0;i<n-1;i+=lite?4:3){
          const p=trail[i],t=clamp((now-p.time)/life),turn=t*spin*6+i*2.4;
          c.globalAlpha=(1-t)*.94;
          at(c,p.x+cos(turn)*22*t*scale,p.y+sin(turn)*18*t*scale+wave*85*t,turn,scale*(.12+.25*(1-t)),()=>{
            switch(family){
              case 0:plume(c,ivory,S);break;
              case 1:flame(c,F,S);break;
              case 2:if(id===13)shard(c,F,ivory);else floral(c,5,14,F,S,true,t);break;
              case 3:mark(c,'M-24 -7Q4 -12 28 3Q4 13 -24 -7Z',F,S,2);break;
              case 4:shard(c,F,S);break;
              case 5:star(c,0,0,20,ivory);break;
              case 6:cog(c,15,7,turn,F,S);break;
              case 7:mark(c,'M-10 -19Q4 0 -10 19Q12 16 23 0Q12 -16 -10 -19Z',S,F,2);break;
              case 8:ring(c,0,0,15,8,S,4);break;
              case 9:lance(c,0,0,44,9,.4,F);break;
            }
          });
        }
      }
      c.translate(x,y);
      const pulse=.52+.27*sin(phase*2.65+spin);
      const z=scale*(landing?.65+ease(landing)*.52:1+pulse*.14);
      c.scale(z,z);c.globalAlpha=landing?1-smooth(landing):.9;
      if(!lite)halo(c,0,0,86,F,.33,60);
      c.save();
      vignette(c,id,landing?clamp(landing+.08):pulse,F,S,lite);
      c.restore();
      if(finish){
        c.scale(.68,.68);orbit139(c,finish,phase,100,lite||Motion136.tier()<2);
        if(landing)crest139(c,finish,0,0,54*ease(landing*5),landing*.3)
      }
      c.restore();
    }
    // Only the dedicated drag overlay calls this. Shared game canvases manage their own clears.
    let region;
    function repaint(c,x,y,now,scale,landing){
      if(region)c.clearRect(region.x,region.y,region.r-region.x,region.b-region.y);
      paint(c,x,y,now,scale,landing);
      const a=region={x,y,r:x,b:y};
      markArea(a,x,y,Math.ceil(200*scale)+5);
      for(const pt of trail)markArea(a,pt.x,pt.y,114)
    }
    return {paint,repaint,style,skin,lite};
  }
  const released=new WeakMap();
  function releasePoint(game,uid,x,y){
    released.set(game,{uid:String(uid),x,y,at:performance.now()})
  }
  function takeRelease(game,uid,root){
    const d=released.get(game);
    if(!d||d.uid!==uid||performance.now()-d.at>1200)return;
    released.delete(game);
    const box=root.getBoundingClientRect();
    return {x:d.x-box.left,y:d.y-box.top}
  }
  function battlePlay(game,actor,card,badge='',ref){
    const skin=chosen(),root=battleRoot();
    if(!game||!card||!root||root.classList.contains('hidden')||disabled(skin))return;
    const uid=card.uid==null?null:String(card.uid),drop=/弃|^拆/.test(badge);
    const def=CARD_MAP[card.id];
    const kind=drop?'drop':'play';
    if(uid!=null){
      played.set(uid,{game,time:performance.now()});
      // Some responses redraw the zones and publish the face in the same frame.
      if(battleBatch?.game===game)battleBatch.changed=battleBatch.changed.filter(m=>m.public||m.uid!==uid)
    }
    const face=drop?undefined:{id:card.id,name:def?.name||'',value:String(card.rank??''),suit:String(card.suit??''),red:card.color==='red'};
    const first=actor?String(actor.idx):'deck';
    const slot=first+':equip:'+(card.displaySlot==='mount2'?'mount2':def?.slot||'');
    if(!drop&&def?.cat==='equip')TablePaint110.warm('equip');
    queueBattle(game,root,skin,[{kind,from:first,fixedFrom:takeRelease(game,uid,root),to:drop?'discard':'table',uid,ref,face,public:true,
      caption:(badge||verbs[kind])+(def?.name?' · '+def.name:'')}]);
    if(!drop&&def?.cat==='equip'){
      const delay=Math.round(inks[skin.id].duration*(WssMotion.eco()?.86:1.03))+90;
      queueBattle(game,root,skin,[{kind:'equip',from:'table',to:slot,uid,ref,face,public:true,delay,spell:'equip',duration:315,after:595,caption:'入槽 · '+def.name}])
    }
  }
  function queueBattle(game,root,skin,changed){
    if(!changed.length)return;
    if(battleBatch?.game!==game||battleBatch.skin.id!==skin.id)battleBatch={game,root,skin,changed:[]};
    for(const m of changed){
      if(m.kind==='draw'&&!m.public){
        const group=battleBatch.changed.find(v=>v.kind==='draw'&&!v.public&&v.from===m.from&&v.to===m.to);
        if(group){group.n=(group.n||1)+(m.n||1);group.caption=verbs.draw+' ×'+group.n;continue}
      }
      if(m.public)battleBatch.changed.unshift(m);
      else if(battleBatch.changed.length<21)battleBatch.changed.push(m)
    }
    if(battleFrame)return;
    battleFrame=Motion136.frame(()=>{
      battleFrame=0;
      const b=battleBatch;battleBatch=null;
      if(!b||typeof G==='undefined'||G!==b.game||b.root.classList.contains('hidden')||disabled(b.skin)||chosen()?.id!==b.skin.id)return;
      const xy=battleLandscape(b.root);
      const prev=lastBattle?.points;
      // Stable ordering keeps simultaneous public plays ahead of incidental hand redraws.
      const timeline=b.changed.filter(m=>m.public).slice(0,18).reverse();
      const next=b.changed.filter(m=>!m.public);
      const list=timeline.concat(next).slice(0,18).map(m=>({...m,from:m.fixedFrom||xy.zone(m.from,m.uid,prev,m.ref),to:m.fixedTo||xy.zone(m.to,m.uid,null,m.ref)}));
      if(lastBattle?.game===b.game)lastBattle.points=xy.fresh;
      // Hand-count badges can sit almost outside a short landscape table.
      // Start each revealed card inside its seat and land on whole pixels.
      // Preserve the exact point of a manual drag.
      const inset=(v,m,size)=>Math.round(clamp(v,Math.min(m,size/2),Math.max(size/2,size-m)));
      for(const card of list)if(card.kind==='play'){
        if(!card.fixedFrom&&card.from)card.from={x:inset(card.from.x,46,xy.w),y:inset(card.from.y,60,xy.h)};
        if(card.to)card.to={x:Math.round(card.to.x),y:Math.round(card.to.y)}
      }
      animate(b.root,b.skin,list);
    })
  }
  const measured138=new WeakSet();
  function beforePlay138(game,uid){
    if(!game||lastBattle?.game!==game||!lastBattle.points||document.hidden)return;
    const root=battleRoot();
    if(!root||root.classList.contains('hidden'))return;
    const key=String(uid),el=root.querySelector('#player-hand [data-card-uid="'+CSS.escape(key)+'"]');
    if(!el)return;
    // The drag endpoint has its own origin. Taps use the card's current scrolled position.
    if(released.get(game)?.uid!==key){
      const pt=center(el,root);
      if(pt)lastBattle.points.set(key,pt)
    }
    measured138.add(el)
  }
  function capture(game){
    if(!game||lastBattle?.game!==game||!lastBattle?.points||!lastBattle.points.size||document.hidden)return;
    const root=battleRoot(),hand=root?.querySelector('#player-hand');
    if(!hand||root.classList.contains('hidden'))return;
    // Sample only leaving or selected cards. A scroll, drag or sort may have moved the original.
    const who=game.players[getHumanViewIdx()];
    if(!who||!Array.isArray(who.hand))return;
    const live=new Set(who.hand.map(c=>String(c?.uid)));
    let box;
    for(const el of hand.querySelectorAll('[data-card-uid]')){
      const uid=el.dataset.cardUid;
      if(live.has(uid)||measured138.has(el))continue;
      const pt=center(el,root,box||(box=root.getBoundingClientRect()));
      if(pt)lastBattle.points.set(uid,pt)
    }
  }
  document.addEventListener('visibilitychange',()=>{
    if(document.hidden){if(battleFrame)Motion136.cancel(battleFrame);battleFrame=0;battleBatch=lastBattle=null;for(const root of [...roots])stop(root)}
  });
  addEventListener('wss-match',()=>{const r=battleRoot();if(r)stop(r)});
  addEventListener('resize',()=>{for(const root of [...roots]){
    const s=active.get(root);if(s){Motion136.cancel(s.frame);detach(s)}
  }});
  return {stamp139,badge139,sample139,dragBrush,releasePoint,animate,description,disabled,snapshot,open,afterAction,showcase,battle,battlePlay,chosen,stop,faceArt,capture,beforePlay138,judge};
})();

