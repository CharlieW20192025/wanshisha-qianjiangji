/* Seven weapon schools. Share attack geometry between player and friendly
 * echoes, and derive mirror telegraphs from the same locations. */
(function(root,factory){
 'use strict';
 const api=factory();
 if(typeof module==='object'&&module.exports)module.exports=api;
 else root.CraneArms=api
})(globalThis,function(){
'use strict';
const weapons=[
 {id:'twins',name:'燕双刺',kind:'近战 · 穿背',art:'双燕剪影',reach:108,arc:1.22,
  note:'两刺叠燕印。第三击穿过面前目标，从背后引爆燕印。闪身能调整穿行方向。',fin:'交叉穿身，沿来路与落点各补一斩。'},
 {id:'maul',name:'撼山锤',kind:'重击 · 蓄力',art:'地脉三叠',reach:127,arc:1.2,
  note:'点按震地，长按至金条震出余波。锤心命中猛削架势，蓄力时可架取消。',fin:'向前掀起相连的三段震波，震中追加破势锤。'},
 {id:'sickle',name:'牵魂镰',kind:'中距 · 钩索',art:'千丝归刃',reach:285,arc:.28,
  note:'钩住杂兵拉近，钩到守将则自己飞身贴近。第三击回旋收割。',fin:'八向甩钩拖拢杂兵，再以自身为心环斩。'},
 {id:'warfan',name:'落羽扇',kind:'中距 · 散射',art:'梧桐风起',reach:330,arc:.53,
  note:'扇出三束短程飞羽，靠近可多束命中。第三扇五羽，挥开近身飞矢。',fin:'环身抛羽，反射身旁飞矢，前方落下三轮风刃。'},
 {id:'moonring',name:'归月轮',kind:'远程 · 回旋',art:'众星捧月',reach:318,arc:.12,
  note:'飞轮来回各伤一次。侧移改变回收路线，接住轮刃回气。第三轮回程加重。',fin:'五轮齐出，原路切回。利用闪身引导五条返程线。'},
 {id:'zither',name:'七弦琴',kind:'控场 · 节拍',art:'高山流水',reach:293,arc:1.08,
  note:'按住蓄音，刻度进入金区时松手。合拍的音波减速并回响，过拍只出单波。',fin:'由内向外连震四圈，迟滞周围敌人。'},
 {id:'bulwark',name:'玄武盾',kind:'近战 · 架反',art:'铁壁过江',reach:111,arc:1.03,
  note:'普攻盾击推进。招架成功积一枚盾印，最多三枚。第三击消耗盾印打出冲击波。',fin:'举盾突进，沿途弹矢，落地震退杂兵并蓄满三印。'}
];
const lengths=[[11,12,21],[25,25,32],[23,22,27],[19,19,26],[23,22,29],[18,18,22],[19,20,28]];
const winds=[[2,3,4],[5,5,6],[5,6,7],[3,4,6],[3,3,6],[1,1,1],[4,4,7]];
function rhythm(w,charge,n){
 if(w===6)n=charge>=32?2:charge>=17?1:0;
 if(w===10)n=charge>=19&&charge<=28?2:charge>28?1:0;
 return [n,winds[w-5][n],lengths[w-5][n]]
}
function bind(E){
 const {pos,bound,offset,angle,distance,disc,sector,lane,ring,inside,shoot,friendly,delayHit,strike,trigger,effect,pop,reflect,qi}=E;
 const relevant=(s,z)=>s.enemies.filter(e=>!e.spawn&&e.hp>0&&!e.shift&&inside(z,e,e.r));
 function toward(e,o,by){
  if(distance(e,o)>2)Object.assign(e,bound({...offset(e,angle(e,o),Math.min(by,Math.max(0,distance(e,o)-67))),r:e.r}))
 }
 function repel(s,o,r,by){
  for(const e of relevant(s,disc(o,r)))if(e.type<6)E.nudge(e,angle(o,e),by);
 }
 function brush(s,o,r){
  for(const b of s.shots)if(!b.friendly&&distance(o,b)<r)reflect(s,b)
 }
 function arc(s,w,o,a,n,charge,echo=false,art=false){
  const p=s.p,start=pos(o),fin=n===2,pi=Math.PI,src=echo?'echo':art?'art':'basic';
  const mult=echo?.52:1,effectAt=(z)=>effect(s,'area',z,{zone:z,source:src,fin:fin||art});
  const hit=(z,d,g)=>{
   if(src==='basic')trigger(s,z);
   friendly(s,z,Math.round(d*mult),Math.round(g*mult),src,fin||art)
  };
  const later=(z,t,d,g)=>delayHit(s,z,t,Math.round(d*mult),Math.round(g*mult),src);
  const dart=(a,v,d,g,r,t,k,pass=false)=>{
   shoot(s,o,a,v,Math.round(d*mult),0,src,r,Math.round(g*mult),pass,fin||art);
   const b=s.shots[s.shots.length-1];b.life=t;b.kind=k;return b
  };
  const wheel=(a,d,span)=>{
   const b=dart(a,14,d,18,18,94,9,true);
   b.outbound=span;b.back=false;b.pivot=echo?pos(o):null;b.payout=echo?0:art?1:4
  };
  if(art){
   switch(w){
    case 5:{
     const end=bound(offset(o,a,282)),path=lane(o,end,65);
     hit(path,104,74);
     for(const j of [-1,1])later(lane(offset(start,a+pi/2,j*102),offset(end,a-pi/2,j*102),55),j<0?9:17,69,45);
     if(!echo){p.x=end.x;p.y=end.y;bound(p)}break
    }
    case 6:
     for(let j=0;j<3;j++){const v=bound(offset(o,a,j*130+55));later(disc(v,123),4+j*10,112,115);later(disc(v,62),11+j*10,56,75)}break;
    case 7:
     for(let j=0;j<8;j++)hit(lane(o,offset(o,a+j*pi/4,340),32),51,43);
     if(!echo)for(const e of relevant(s,disc(o,340)))if(e.type<6)toward(e,o,189);
     later(disc(o,207),14,132,97);break;
    case 8:
     if(!echo)brush(s,o,236);
     for(let i=0;i<12;i++)dart(a+i*pi/6,11,48,33,12,31,8);
     for(let i=0;i<3;i++)later(disc(bound(offset(o,a,182)),151),9+i*11,56,40);break;
    case 9:for(let j=-2;j<=2;j++)wheel(a+j*.47,64,19+Math.abs(j)*2);break;
    case 10:
     for(let i=0;i<4;i++)later(ring(o,Math.max(0,i*76-72),142+i*80),3+i*10,84,51);
     for(const e of relevant(s,disc(o,418)))e.slow=Math.max(128,e.slow);break;
    case 11:{
     const end=bound(offset(o,a,260)),z=lane(o,end,90);
     if(!echo){for(const b of s.shots)if(!b.friendly&&inside(z,b,30))reflect(s,b);p.x=end.x;p.y=end.y;bound(p);p.bastion=3}
     hit(z,143,145);later(disc(end,167),8,112,88);if(!echo)repel(s,end,157,56);break
    }
   }
   return
  }
  switch(w){
   case 5:{
    const dest=bound(offset(o,a,fin?172:18)),z=fin?lane(o,dest,54):sector(o,a,113,1.38);
    trigger(s,z);effect(s,'swing',o,{zone:fin?disc(o,116):z,a,n,w,fin});
    const foes=relevant(s,z);
    if(!echo&&fin){p.x=dest.x;p.y=dest.y;bound(p);effect(s,'warp',start,{to:pos(p)});p.immune=Math.max(7,p.immune)}
    else if(!echo)E.nudge(p,a,16);
    for(const e of foes){
     const count=echo?0:e.swallowUntil>=s.tick?e.swallow||0:0;
     if(strike(s,e,(fin?37+count*19:23+n*2)*mult,fin?36:11,src,{fin,origin:fin?dest:start})&&!echo){
      e.swallow=fin?0:Math.min(2,count+1);e.swallowUntil=s.tick+96;
      if(fin&&count)pop(s,e,'燕返 ×'+count,'#ffc2b3')
     }
    }
    break
   }
   case 6:{
    const target=bound(offset(o,a,91)),z=disc(target,fin?130:96);
    hit(z,35+charge*.93,41+charge*1.3);
    if(fin){later(ring(target,83,201),12,47,50);later(disc(target,78),8,51,79)}
    else later(disc(target,49),7,14,31);
    break
   }
   case 7:{
    if(fin){hit(disc(o,180),67,51);break}
    const z=lane(o,offset(o,a,285),27),first=relevant(s,z).sort((a,b)=>distance(a,o)-distance(b,o))[0];
    hit(z,39,28);
    if(first&&!echo&&first.hp>0){
     if(first.type>=6)toward(p,first,146);
     else{toward(first,p,126);first.slow=Math.max(31,first.slow)}
     effect(s,'link',first);pop(s,first,first.type>=6?'飞索':'牵引')
    }
    break
   }
   case 8:{
    const spread=fin?2:1;
    for(let j=-spread;j<=spread;j++)dart(a+j*.21,11.5,j?14:22,10,10,29,8);
    if(fin&&!echo)brush(s,p,129);
    break
   }
   case 9:wheel(a,fin?35:25,fin?26:21);break;
   case 10:{
    const z=sector(o,a,fin?316:244,fin?1.16:.89);
    hit(z,fin?57:30,fin?44:19);
    if(fin){
     later(sector(o,a,327,1.26),13,46,36);
     for(const e of relevant(s,z))e.slow=Math.max(e.slow,87);
     if(!echo)pop(s,o,'合拍','#d3f6ff')
    }
    break
   }
   case 11:{
    const end=bound(offset(o,a,fin?118:47)),z=lane(o,end,fin?78:58);
    hit(z,fin?54:34,fin?58:32);
    if(!echo){
     E.nudge(p,a,fin?70:23);repel(s,p,107,fin?31:9);
     if(fin&&p.bastion){const m=p.bastion;p.bastion=0;
      for(let j=0;j<m;j++)later(disc(bound(offset(start,a,106+j*45)),148),4+j*7,47,56);
      pop(s,p,'盾震 ×'+m)
     }
    }
    break
   }
  }
 }
 function fly(s,b){
  if(b.kind!==9||!b.friendly)return false;
  const goal=b.pivot||s.p;
  const nx=b.x+Math.cos(b.a)*b.speed,ny=b.y+Math.sin(b.a)*b.speed;
  if(!b.back&&(--b.outbound<=0||nx<54||nx>1066||ny<108||ny>552)){
   b.back=true;b.struck=[];b.speed=16;b.damage=Math.round(b.damage*(b.fin?1.5:1.1))
  }
  if(b.back){
   if(distance(b,goal)<19){b.life=0;if(b.payout)qi(s,b.payout);effect(s,'link',goal);return true}
   b.a=angle(b,goal)
  }
  return false
 }
 function mirror(o,a,w,art,n){
  if(art)return w===5||w===11?lane(o,offset(o,a,269),77):disc(o,w===10?300:193);
  switch(w){
   case 5:return n===2?lane(o,offset(o,a,172),54):sector(o,a,113,1.38);
   case 6:return disc(bound(offset(o,a,91)),n===2?130:96);
   case 7:return n===2?disc(o,180):lane(o,offset(o,a,285),27);
   case 8:return sector(o,a,324,.42);
   case 9:return lane(o,offset(o,a,302),28);
   case 10:return sector(o,a,n===2?316:244,1);
   default:return lane(o,offset(o,a,113),60)
  }
 }
 return {arc,fly,mirror}
}
return {weapons,rhythm,bind};
});

