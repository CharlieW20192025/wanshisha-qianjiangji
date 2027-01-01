/* 鹤影潮生 · 二十卷。战场规则只读写当前战局，不读账号或常驻养成档。 */
(function (root,create) {
 'use strict';
 const api=create();
 if(typeof module==='object'&&module.exports)module.exports=api;
 else root.TideCampaign139=api;
})(typeof window==='object'?window:globalThis,function(){
 'use strict';
 // 每卷两种战阵。只替换部分兵种的行动，不增加兵员预算或占用首领名额。
 // 追猎 0 / 蛇行 1 / 突袭 2 / 远射 3 / 环绕 4
 const data=[
  ['鹤影初潮','沿用三十境原阵与首领接力。',0,0,0],
  ['渡口逐风','横移穿过落雷带，移动中增伤 22%。',0,1,10],
  ['雪落空庭','守住冰环中心，站定半秒增伤 32%。',4,3,11],
  ['赤沙烽燧','避开追身火，闪身后 3 秒增伤 40%。',2,0,9],
  ['九曲归帆','回旋箭会折返，擦弹后 4 秒增伤 35%。',3,4,10],
  ['梅岭剑关','穿过剑阵的缺口，战技后 2 秒减伤 40%。',1,2,10],
  ['飞梭织锦','斜向穿梭箭，每拾 15 玉获得 12 点绝技能量。',3,1,9],
  ['虎踞断桥','桥两侧落石，120 步内增伤 36%。',2,4,10],
  ['镜海听潮','红圈从脚下向外扩散，距离超过 145 步增伤 42%。',4,0,10],
  ['长街听雨','躲开逐次扫过的雨箭，连续 4 秒无伤后增伤 28%。',0,3,9],
  ['薪火燎原','绕开连环火种，每击败 30 名敌军回复 3% 生命，间隔 3 秒。',1,0,9],
  ['云梯飞渡','绕开两翼的追踪弹，发动战技可缩短 2 秒闪身冷却。',2,3,9],
  ['霜灯夜航','避开内外双环，闪身可冻结附近小兵 2 秒。',4,1,10],
  ['雷鼓惊城','避开十字雷阵，连斩达 12 时增伤 35%。',0,2,8],
  ['阴阳双阙','金光时普攻与武器增伤 45%，青光时技能增伤 65%。',3,0,8],
  ['赤月危楼','错开镜像弯箭，半血以下减伤 32%、增伤 30%。',1,4,9],
  ['鸣沙绝壁','风墙逐行推进，发动绝技可消去周围飞弹。',3,2,8],
  ['百川汇流','涡流弯箭合围，每拾 24 玉吸附全场光玉，间隔 6 秒。',4,2,9],
  ['惊弦猎阵','避开夹击与散射，秘技后 5 秒对首领增伤 60%。',2,1,8],
  ['龙门天鼓','轮换四阵，交替发动不同招式可叠至 4 层，每层增伤 12%。',0,4,8]
 ];
 const books=Object.freeze(data.map(([name,rule])=>Object.freeze({name,rule})));
 const volume=c=>Number.isInteger(c)&&c>=0&&c<20?c:0;
 // 同一地图的二十组先锋和主将各不相同，六百组搭配也不重复。
 function lord(c,id){
  c=volume(c);
  if(!c||!Number.isInteger(id)||id<0||id>=60)return id;
  return id<30?(id+7*c)%30:30+(id+8*c+(c>14?1:0))%30
 }
 // 短局按 40 秒后登场的首领设置目标。长委托分三档，允许一次失误后补回。
 const goals=[
  ['移动','秒',14,140], ['站定','秒',4,32], ['闪身','次',2,13],
  ['擦身','次',2,8], ['发动战技','次',2,16], ['拾玉','枚',35,410],
  ['120 步内击败','人',12,220], ['145 步外击败','人',5,72],
  ['连续无伤','秒',6,12], ['技能击败','人',4,52], ['击败','人',42,580],
  ['发动绝技','次',1,9], ['单次连斩','人',9,25], ['发动秘技','次',1,7],
  ['满血生存','秒',5,26], ['使用不同招式','种',3,4]
 ];
 // 地图和委托种类影响悬赏。以卷内机制为主，辅以不同战斗要求。
 const contracts=[[],[0,10,2],[1,8,4],[2,9,0],[3,0,5],[4,2,9],[5,11,10],
  [6,12,10],[7,4,5],[8,3,14],[10,12,6],[4,9,2],[2,6,8],[12,10,0],
  [9,15,11],[6,4,5],[11,3,15],[5,8,12],[13,7,9],[15,13,11]];
 const round=n=>Math.round(n*100)/100;
 function info(c,mode=1,scene=0,mission=0,vow=0){
  c=mode===0||mode===1?volume(c):0;
  const long=mode===0,rank=long?Math.floor(mission/180):0;
  const kind=long?mission%6:vow,variant=(scene+kind+rank)%3;
  const id=c?contracts[c][variant]:-1,g=goals[id];
  // 疾袭有 65 秒硬时限，首领出场后可用时间少于 25 秒。
  const x=c/19,timed=mode===1&&vow===1;
  // 前几卷贴合早期专精和修习的成长，满级以后只缓慢增压。不按已有属性动态追赶。
  const pressure=.55*(1-Math.exp(-4.2*x))/(1-Math.exp(-4.2))+.45*x;
  const hp=round(1+(timed?1.21:long?1.5:1.8)*pressure);
  const hit=round(1+(timed?.48:long?.54:.65)*pressure);
  let need=0;
  if(g){
   if(id===15)need=g[long?3:2];
   else if(id===8)need=g[long?3:2]+Math.floor(c/6)+rank;
   else need=Math.ceil((long?g[3]*[1,1.55,2.4][rank]:g[2])*(1+Math.floor(c/5)*.1))
  }
  return {...books[c],hp,hit,stage:c*30+scene+1,quest:c*540+mission,id,need,
   goal:g?g[0]+' '+need+g[1]:'',opener:lord(c,30+scene),boss:lord(c,scene)}
 }
 function init(r,c,mode,scene,mission,vow){
  if(r.lab89||mode!==0&&mode!==1||!volume(c))return;
  const p=info(c,mode,scene,mission,vow);
  // snapshot100 自动保存标量。时间用战场时钟；不生成新随机数，续战保持下一次阵势。
  Object.assign(r,{
   volume139:c,bulk139:p.hp,hit139:p.hit,goal139:p.id,need139:p.need,
   side139:0,won139:false,stand139:0,beat139:0,next139:7.8+(scene%5)*.41,
   wind139:((scene*11+(mode===0?mission:77*vow)*7+c*3)%36)*Math.PI/18,
   proc139:0,skill139:0,lastQ139:0,art139:0,stack139:0,counter139:0,procEnd139:-10
  })
 }
 function progress(r){
  const g=r&&goals[r.goal139];
  if(!r?.volume139||!g)return {text:'',done:false,value:0,need:0};
  const need=r.need139,value=Math.min(need,Math.floor(current(r)+1e-6)),done=value>=need;
  return {text:g[0]+' '+value+'/'+need+g[1],done,value,need}
 }
 function current(r){
  switch(r.goal139){
   case 2:return r.dashes;
   case 3:return r.grazes92||0;
   case 4:return r.casts88;
   case 5:return r.gems;
   case 10:return r.kills;
   case 11:return r.ult;
   case 12:return r.high;
   case 13:return r.usage99;
   case 15:return +(r.dashes>0)+(r.casts88>0)+(r.usage99>0)+(r.ult>0);
   default:return r.side139
  }
 }
 function enlist(r,b){
  const c=r.volume139;
  if(!c||!data[c]||!b)return;
  // 最初两波沿用原本的缓冲，给起手较慢的角色留出首个升级窗口。
  const ramp=b.boss?1:r.round87<=1?.35:r.round87===2?.7:1;
  const scale=1+(r.bulk139-1)*ramp;
  b.hp*=scale;b.max*=scale;
  if(b.boss||r.round87<2||b.tiny||b.k<0)return;
  const formation=(b.i*7+b.k*3+c+r.round87)%6;
  if(formation>=2)return;
  b.m=data[c][2+formation];
  b.id=b.k*125+b.m*25+b.i;
  if(b.m===3)b.cd*=.78;
  if(b.m===1||b.m===4)b.speed*=1.08
 }
 function incoming(r,n){
  const c=r.volume139;
  if(!c)return n;
  n*=r.hit139;
  if(c===5&&(r.casts88>r.skill139||r.t<r.procEnd139))n*=.6;
  else if(c===15&&r.hp<=r.max*.5)n*=.68;
  return n
 }
 function outgoing(r,b,n,skill=false){
  const c=r.volume139;
  if(!c)return n;
  const goal=r.goal139;
  let d2;
  if(c===7||c===8||goal===6||goal===7){
   const dx=r.x-b.x,dy=r.y-b.y;d2=dx*dx+dy*dy
  }
  switch(c){
   case 1:if(r.moving)n*=1.22;break;
   case 2:if(r.stand139>=.5)n*=1.32;break;
   case 3:if(r.dashes&&r.t-r.dashAt<3)n*=1.4;break;
   case 4:if(r.grazes92&&r.t-r.grazeAt92<3.58)n*=1.35;break;
   case 7:if(d2<=14400)n*=1.36;break;
   case 8:if(d2>21025)n*=1.42;break;
   case 9:if(Math.min(r.t,r.t-r.hitAt)>=4)n*=1.28;break;
   case 13:if(r.chainEnd>r.t&&r.chain>=12)n*=1.35;break;
   case 14:if(!!skill===!!(r.beat139%2))n*=skill?1.65:1.45;break;
   case 15:if(r.hp<=r.max*.5)n*=1.3;break;
   case 18:if(b.boss&&(r.usage99>r.proc139||r.t<r.procEnd139))n*=1.6;break;
   case 19:n*=1+.12*r.stack139;break
  }
  if(!r.won139&&b.hp>0&&n>=b.hp&&(goal===6&&d2<=14400||goal===7&&d2>21025||goal===9&&skill))r.side139++;
  return n
 }
 const tau=Math.PI*2;
 function at(o,a,d){return {x:o.x+Math.cos(a)*d,y:o.y+Math.sin(a)*d}}
 function pulse(r,{warn,volley92}){
  const c=r.volume139,k=r.beat139,side=k%2?1:-1;
  const a=r.wind139+k*2.39996323,u=a+Math.PI/2,dir=r.dir;
  // 沿用宿主的预警、墙体碰撞和清屏能力。远程齐射和地面红圈各留预算给首领。
  const arrow=(o,aim,type=0,delay=.81,speed=168,turn=side)=>{
   if(r.bullets.length<90)volley92(o,aim,type,speed,delay,7,turn)
  };
  const spot=(p,radius=44,time=1.25,hole=0)=>{
   if(r.zones.length>=21)return;
   const old=r.zones.length;
   warn(p,radius,time,9);
   if(hole&&r.zones.length>old)r.zones[old].hole92=hole
  };
  const row=(direction,gap,delay)=>{
   for(let j=-3;j<=3;j++)if(j!==gap)spot(at(r,direction,j*73),40,delay+.07*(3+side*j))
  };
  const fan=(angle,type,skipCenter=false)=>{
   const p=at(r,angle,268);
   for(let j=-2;j<=2;j++)if(j||!skipCenter)arrow(p,angle+Math.PI+j*.23,type,.72+.075*Math.abs(j))
  };
  const wings=(type,count,turn)=>{
   for(const sign of [-1,1]){
    const p=at(r,a,sign*228),target=sign>0?a+Math.PI:a;
    for(let i=0;i<count;i++)arrow(p,target+(i-(count-1)*.5)*.31,type,.92+i*.12,156,sign*turn)
   }
  };
  switch(c){
   case 1:row(u,2*side,1.25);break;
   case 2:spot(r,174,1.62,80);break;
   case 3:for(let j=0;j<4;j++)spot(at(r,dir,j*62),41,1.07+j*.32);break;
   case 4:fan(a,1);break;
   case 5:row(a,0,1.28);fan(u,0,true);break;
   case 6:
    for(let j=-2;j<=2;j++)arrow(at(at(r,a,243),u,j*73),a+Math.PI+.12*side,7,.74+.08*(j+2));
    break;
   case 7:
    for(const sign of [-1,1])for(let j=-1;j<=1;j++)spot(at(at(r,u,sign*106),a,j*73),49,1.32+j*.1);
    break;
   case 8:spot(r,66,1.18);spot(r,148,1.88,71);break;
   case 9:
    for(let j=-3;j<=3;j++)arrow(at(r,a+.21*j,240),a+.21*j+Math.PI,2,.78+(j+3)*.15,176);
    break;
   case 10:
    for(let j=0;j<5;j++)spot(at(r,a+j*side*tau/6,97),53,1.1+j*.2);
    spot(r,58,2.2);break;
   case 11:wings(3,2,side);break;
   case 12:spot(r,177,1.42,89);spot(r,88,2.37);break;
   case 13:row(a,2,1.23);row(u,-1,2.27);break;
   case 14:fan(a,k%2?6:4,true);break;
   case 15:wings(4,3,side);break;
   case 16:
    for(let j=-1;j<=1;j++)for(let h=-1;h<=1;h++)spot(at(at(r,a,j*77),u,h*78),43,1.69+j*.58);
    break;
   case 17:
    for(let j=0;j<7;j++){const t=a+tau*j/8;arrow(at(r,t,222),t+Math.PI-.4*side,4,.95,157)}
    break;
   case 18:wings(0,2,side);arrow(at(r,u,278),u+Math.PI,5,1.42,144);break;
   case 19:
    switch(k%4){
     case 1:row(dir,side,1.13);break;
     case 2:wings(1,3,side);break;
     case 3:spot(r,167,1.55,75);fan(a,7,true);break;
     case 0:spot(r,67,1.3);fan(u,2);break
    }
  }
 }
 function notice(r,fx,text,color='#92ffde'){
  fx('num',r,color,17,1.08,0,{text})
 }
 function react(r,c,fx){
  switch(c){
   case 5:
    if(r.casts88>r.skill139){r.skill139=r.casts88;r.procEnd139=r.t+2}
    break;
   case 6:
    if(r.gems>=r.proc139+15){
     const n=Math.floor((r.gems-r.proc139)/15);
     r.charge=Math.min(100,r.charge+n*12);r.proc139+=n*15
    }break;
   case 10:
    if(r.kills>=r.proc139+30&&r.t>=r.procEnd139){
     r.hp=Math.min(r.max,r.hp+Math.ceil(r.max*.03));r.proc139=r.kills;r.procEnd139=r.t+3
    }break;
   case 11:
    if(r.casts88>r.skill139){r.skill139=r.casts88;r.cool=Math.max(0,r.cool-2)}
    break;
   case 12:
    if(r.dashes>r.proc139){
     r.proc139=r.dashes;
     for(const b of r.enemies)if(!b.boss&&(b.x-r.x)**2+(b.y-r.y)**2<=175**2)b.freeze=Math.max(b.freeze||0,2);
     fx('wave',r,'#a6e9ff',175,.46,0,{spread:Math.PI})
    }break;
   case 14:
    if(!r.counter139||r.counter139!==r.beat139+1){
     r.counter139=r.beat139+1;
     if(r.beat139%2)notice(r,fx,'青阙 · 技能增伤','#83feff');
     else notice(r,fx,'金阙 · 武器增伤','#ffda85')
    }break;
   case 16:
    if(r.ult>r.proc139){
     r.proc139=r.ult;
     for(const b of r.bullets)if((b.x-r.x)**2+(b.y-r.y)**2<=245**2)b.life=0;
     fx('wave',r,'#addfff',245,.46,0,{spread:Math.PI})
    }break;
   case 17:
    if(r.gems>=r.proc139+24&&r.t>=r.counter139){
     r.proc139=r.gems;r.counter139=r.t+6;
     for(const o of r.orbs)o.pull=true
    }break;
   case 18:
    if(r.usage99>r.proc139){r.proc139=r.usage99;r.procEnd139=r.t+5}
    break;
   case 19:{
    const code=r.casts88+r.usage99+r.ult+r.dashes;
    if(code===r.counter139)break;
    const art=r.ult>r.proc139?4:r.usage99>r.skill139?3:r.casts88>r.lastQ139?2:1;
    r.counter139=code;
    r.skill139=r.usage99;r.proc139=r.ult;r.lastQ139=r.casts88;
    if(art!==r.art139){
     r.art139=art;
     if(r.stack139<4)notice(r,fx,'龙门 · '+(++r.stack139)+' 层','#ffdc75')
    }
    break
   }
  }
 }
 function tick(r,dt,api){
  const c=r.volume139;
  if(!c||!data[c]||r.hp<=0||r.done||r.paused)return;
  r.stand139=r.moving?0:r.stand139+dt;
  if(!r.won139){
   switch(r.goal139){
    case 0:if(r.moving)r.side139+=dt;break;
    case 1:if(!r.moving)r.side139+=dt;break;
    case 8:r.side139=Math.max(r.side139,Math.min(r.t,r.t-r.hitAt));break;
    case 14:if(r.hp>=r.max)r.side139+=dt;break
   }
   if(current(r)+1e-6>=r.need139){
    r.won139=true;
    r.hp=Math.min(r.max,r.hp+Math.ceil(r.max*.18));
    r.charge=Math.min(100,r.charge+25);
    notice(r,api.fx,'悬赏达成 · 回春蓄能')
   }
  }
  if(r.t>=r.next139){
   r.beat139++;
   r.next139=r.t+data[c][4];
   pulse(r,api)
  }
  react(r,c,api.fx)
 }
 return Object.freeze({books,info,lord,init,enlist,tick,incoming,outgoing,progress})
});

/* 双将合招。仅记录成功发动的动作，不读键位，不改变按键处理或攻击计时。 */
(function(root,make){
 const api=make();if(typeof module==='object'&&module.exports)module.exports=api;else root.TideDuet139=api
})(typeof window==='object'?window:globalThis,()=>{
 'use strict';
 const actions=['战技','闪身','秘技','绝技'];
 const cards=[
  ['火树银花',0,1,'5 秒内，武器对普通敌人增伤 42%。'],
  ['长风穿云',1,0,'5 秒内，对先锋与主将增伤 45%。'],
  ['回澜',0,2,'扫清周围 250 步敌弹，获得 0.8 秒无敌。'],
  ['霜降',2,0,'冻结 210 步内小兵 2.5 秒，5 秒内对受冻目标增伤 55%。'],
  ['断潮',1,2,'5 秒内，攻击生命不足 35% 的敌人时增伤 60%。'],
  ['归雁',2,1,'立即回复 9% 生命，接下来 5 秒减伤 24%。'],
  ['行云',0,3,'闪身冷却清零，5 秒内移动时伤害提高 28%。'],
  ['流光',2,3,'吸附场上光玉，5 秒内额外获得 30% 局内经验。'],
  ['雪幕',1,0,'拦下随后 4 秒内的第一次伤害，冻结 155 步内小兵。'],
  ['惊鸿',3,1,'秘技冷却清零，随后 5 秒内技能伤害提高 32%。'],
  ['金辉',3,0,'战技冷却减 3 秒，回复 40 绝技能量。'],
  ['潮音',2,0,'补足 3 次战技命中，冷却减 2 秒，回复 5% 生命。'],
  ['影袭',0,1,'5 秒内，120 步内攻击增伤 44%，闪身冷却减 3 秒。'],
  ['月隐',1,3,'获得 1.6 秒无敌，5 秒内半血以下增伤 40%。'],
  ['守望',0,2,'5 秒内减伤 43%，立刻回复 4% 生命。'],
  ['裂阵',2,1,'震开 190 步内小兵并定身 1.5 秒，打散周围敌弹。'],
  ['逐浪',3,2,'战技冷却清零并补足命中，5 秒内连斩 20 后额外增伤 26%。'],
  ['凝神',1,2,'5 秒内， 160 步外攻击增伤 48%，绝技能量 +30。'],
  ['镜花',0,3,'绝技冷却减 3 秒，承受的下一次伤害减半，持续 5 秒。'],
  ['泉涌',1,0,'立刻回复 12% 生命，吸附场上光玉并清除近身敌弹。']
 ].map(([name,first,second,desc])=>Object.freeze({name,first,second,desc,combo:actions[first]+' → '+actions[second]}));
 const valid=i=>Number.isInteger(i)&&i>=0&&i<cards.length;
 const gap=m=>20-Math.min(3,Math.floor(m/5))*2;
 function init(r,i,mastery){
  if(!valid(i)||r.f?.i===i||r.lab89)return;
  Object.assign(r,{partner139:i,pairGap139:gap(mastery),pairNext139:0,pairUntil139:0,pairCount139:0,pairWindow139:-1,pairWard139:false})
 }
 function reaction(r,act,api){
  const i=r.partner139,c=cards[i];
  if(!c||r.done||r.paused||r.lab89||r.t<r.pairNext139)return false;
  if(act===c.first){r.pairWindow139=r.t+8;r.ui=0;return false}
  if(act!==c.second||r.t>r.pairWindow139)return false;
  r.pairNext139=r.t+r.pairGap139;r.pairWindow139=-1;r.pairUntil139=r.t+5;r.pairCount139++;r.ui=0;
  const inside=(b,d)=>(r.x-b.x)**2+(r.y-b.y)**2<=d*d;
  const heal=k=>{r.hp=Math.min(r.max,r.hp+Math.ceil(r.max*k))};
  const clear=d=>{for(const b of r.bullets)if(inside(b,d))b.life=0};
  const freeze=(d,t,push=false)=>{
   for(const b of r.enemies)if(b.hp>0&&!b.boss&&!b.ace109&&!b.lord99&&inside(b,d)){
    b.freeze=Math.max(b.freeze||0,t);
    if(push){
     const a=Math.atan2(b.y-r.y,b.x-r.x);
     b.x+=65*Math.cos(a);b.y+=65*Math.sin(a);api?.probe?.(b,b.rad,true)
    }
   }
  };
  switch(i){
   case 2:clear(250);r.inv=Math.max(.8,r.inv);break;
   case 3:freeze(210,2.5);break;
   case 5:heal(.09);break;
   case 6:r.cool=0;break;
   case 7:for(const o of r.orbs)o.pull=true;break;
   case 8:freeze(155,1.5);r.pairWard139=true;r.pairUntil139=r.t+4;break;
   case 9:r.nextR99=r.t;break;
   case 10:r.qTime=Math.max(r.t,r.qTime-3);r.charge=Math.min(100,r.charge+40);break;
   case 11:r.qHits=Math.max(3,r.qHits);r.qTime=Math.max(r.t,r.qTime-2);heal(.05);break;
   case 12:r.cool=Math.max(0,r.cool-3);break;
   case 13:r.inv=Math.max(1.6,r.inv);break;
   case 14:heal(.04);break;
   case 15:freeze(190,1.5,true);clear(190);break;
   case 16:r.qHits=Math.max(3,r.qHits);r.qTime=r.t;break;
   case 17:r.charge=Math.min(100,r.charge+30);break;
   case 18:r.eTime=Math.max(r.t,r.eTime-3);r.pairWard139=true;break;
   case 19:heal(.12);for(const o of r.orbs)o.pull=true;clear(145);break
  }
  if(api?.fx){
   api.fx('wave',r,'#9cf5e2',155,.53,0,{spread:Math.PI});
   api.fx('pop90',r,'#f6d48e',21,1.08,0,{text:'合招 · '+c.name})
  }
  return true
 }
 function outgoing(r,b,n,skill){
  if(!(r.pairUntil139>r.t))return n;
  switch(r.partner139){
   case 0:return !b.boss&&!skill?n*1.42:n;
   case 1:return b.boss?n*1.45:n;
   case 3:return b.freeze>0?n*1.55:n;
   case 4:return b.hp<b.max*.35?n*1.6:n;
   case 6:return r.moving?n*1.28:n;
   case 9:return skill?n*1.32:n;
   case 12:return (r.x-b.x)**2+(r.y-b.y)**2<=14400?n*1.44:n;
   case 13:return r.hp<r.max*.5?n*1.4:n;
   case 16:return r.chainEnd>r.t&&r.chain>=20?n*1.26:n;
   case 17:return (r.x-b.x)**2+(r.y-b.y)**2>25600?n*1.48:n;
   default:return n
  }
 }
 function incoming(r,n){
  if(r.pairUntil139>r.t){
   if(r.partner139===5)return n*.76;
   if(r.partner139===14)return n*.57;
   if(r.partner139===18&&r.pairWard139){r.pairWard139=false;return n*.5}
  }
  return n
 }
 function block(r){
  if(r.partner139===8&&r.pairWard139&&r.pairUntil139>r.t){
   r.pairWard139=false;r.inv=Math.max(.55,r.inv);r.ui=0;return true
  }
  return false
 }
 function status(r){
  const c=cards[r.partner139];if(!c)return null;
  const cd=Math.ceil(r.pairNext139-r.t),left=Math.ceil(r.pairWindow139-r.t);
  if(cd>0)return {action:-1,text:c.name+' · '+cd+' 秒',on:r.pairUntil139>r.t};
  return left>0?{action:c.second,text:c.name+' · 接'+actions[c.second]+' '+left+'秒',on:true}:{action:c.first,text:c.name+' · '+c.combo,on:false}
 }
 return Object.freeze({cards:Object.freeze(cards),gap,init,reaction,outgoing,incoming,block,status})
})
;
/* 万界狂想曲 · 双卷 */
(()=>{
'use strict';

const root=document.createElement('dialog');
root.id='twins83';root.setAttribute('aria-label','万界狂想曲 · 双卷');document.body.append(root);
const $=sel=>root.querySelector(sel);
root.addEventListener('error',e=>{
 const img=e.target;
 if(img.tagName!=='IMG'||img.dataset.missing)return;
 img.dataset.missing='1';img.alt='立绘未缓存';img.src='ink/back821.webp';
},true);
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const button=(cmd,txt,cls='',off=false)=>`<button type="button" data-do="${cmd}" class="${cls}" ${off?'disabled':''}>${txt}</button>`;
const choose=a=>a[Math.floor(Math.random()*a.length)];
function shuffle(a){for(let i=a.length-1;i>0;--i){let j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a}
const pad=n=>String(n).padStart(2,'0'), time=t=>`${pad(Math.floor(t/60))}:${pad(Math.floor(t%60))}`;
const hero=id=>ALL_HEROES.find(h=>h.id===id);
function portrait(h){
 if(book==='tide'&&!run){
  const f=roster.find(b=>b.h===h);
  if(f){
   const rig=WSSBones84[f.i],w=[727,617,655,689,710,634,700,644,700,644,700,644,699,645,692,652,684,660,662,682][f.i];
   const x=(rig.parts.H[0]-rig.minX)*100/w,y=(rig.parts.H[1]-82)*100/756;
   return `<span aria-hidden="true" class="qBust100" style="--faceX:-${x.toFixed(1)}%;--faceY:-${y.toFixed(1)}%;--tintQ:${f.color}"><img alt="" decoding="async" src="ink/puppet84-${f.i}.webp"></span>`
  }
 }
 return `<img alt="" src="${esc(getHeroPortrait(h))}">`
}
const allowed=h=>!HeroPrison.banned(h.id);
const account=()=>String(window.__WSS_CURRENT_USER||'local'),data=()=>PROFILE.twins83||{};
let owner,book,table,run,timer,frame,sheet,launchTicket94=0;
window.testWave89=()=>!!(root.open&&book==='tide'&&run?.lab89);
window.Wave89Active=()=>!!(root.open&&book==='tide'&&run&&!run.paused&&!run.done&&owner===account()&&!run.lab89);
window.Credit89?.watch?.('tide ink',()=>{
 if(!root.open||!run&&!table)return null;
 if(owner!==account())return '';
 if(book==='tide')return window.Wave89Active()?'tide':'';
 return book==='ink'&&table&&!table.done&&!sheet?'ink':''
});
function reward(win,kills=0,exit=false){
 if(run?.lab89)return '掌印试炼 · 不计入成绩与奖励';
 if(owner!==account())return '账号已切换，本局未入账';
 Journey109.book(run,win);
 const d=PROFILE.twins83??={},stat=d[book]??={games:0,wins:0};
 stat.games++;if(win)stat.wins++;
 if(run){
   d.best=Math.max(d.best||0,kills);
   if(mode===2)d.longest=Math.max(d.longest||0,Math.floor(run.t));
   // 分卷战绩已和局外历练一同提交。
 }
 const valid=win||run&&mode===2&&run.bosses>0;
 const gold=!valid?0:!run?10:mode===0?[8,13,18][run.rank]:mode===1?vow?18:12:mode===3?[18,24,30,36][run.road109?.heat||0]:Math.min(24,4*run.bosses);
 const rep=gold?Math.ceil(gold/4):0;
 const feats=run?(mode!==3&&(win||mode===2)?Honor85.tide({...run,route,scene,vow,job:currentQ().j},mode,fighter):''):win?Honor85.ink(table):'';
 const orders86=valid?[Relics891.victory(run?3:1),Seals86.roll(1,.3),Draw89.roll(PROFILE,1,.6)].filter(Boolean).join('、'):'';
 const league95=valid?window.League95?.won(run?1:0):'';
 const acct=owner==='local'?'guest':owner;
 let prize='';
 if(run){
   const info={win:!!valid,owner:acct,mode:mode+1,kills,bosses:run.bosses,seconds:Math.floor(run.t),hero:roster[fighter].h.id,
     heat:run.road109?.heat||0,depth:run.road109?.depth||0};
   if(valid)prize=window.SuperArc?.report('tide',info);
   // 武器自动射击，战斗时长和击败数之外还要确认玩家操作过。
   else if(!exit&&run.t>=30&&kills>=5&&(run.moveSeconds>=3||run.dashes+run.casts88+run.usage99+run.ult>=2)){
     prize=window.SuperArc?.consolation?.('tide',info)
   }
 }else{
   const info={win,owner:acct,mode:table.me.role,rounds:table.round,hero:table.me.h.id,kills:table.me.downs};
   if(win)prize=window.SuperArc?.report('ink',info);
   else if(table.round>=2&&table.me.cardsPlayed>=2)prize=window.SuperArc?.consolation?.('ink',info)
 }
 PROFILE.yuanbao+=gold;
 if(rep)addReputation(rep);else saveProfile();
 return (gold?'元宝 +'+gold+'　声望 +'+rep:prize?'战绩已记录':'本局未获元宝，战绩已记录')+(prize?'<br>'+esc(prize):'')+(orders86?'　'+orders86:'')+feats+(league95?'　'+league95:'');
}
function head(title,extra=''){
 const s=data()[book]||{};
 return `<div class="bar">${button('back','‹ 大厅','bare')}<h2>${title}</h2><span class="space"></span><small>${s.wins||0} 胜 / ${s.games||0} 局</small>${extra}${button('rules','玩法')}</div>`;
}
function modal(content,cls=''){
 clearSheet();sheet=document.createElement('div');sheet.className='veil '+cls;
 sheet.innerHTML=`<div class="panel">${content}</div>`;root.append(sheet);hints87(sheet);
 if(run?.paused&&!run.done&&!run.waiting89&&!sheet.querySelector('[data-do=resume]'))queueLog100(run);
}
function clearSheet(){sheet?.remove();sheet=null}
function stop(){quote139=pending139=null;releaseTide();clearTimeout(pendingSave100);pendingSave100=0;launchTicket94++;(globalThis.Motion136?.cancel||cancelAnimationFrame)(previewFrame);clearTimeout(timer);(globalThis.Motion136?.cancel||cancelAnimationFrame)(frame);clearSheet();run=table=null;window.Credit89?.sample();keys.clear();root.classList.remove('live')}
function home(){
 stop();root.scrollTop=0;root.className=book;
 if(book==='ink')inkHome();else tideHome();
}
function back(){
 if(run){pause();return}
 if(table){modal(`<h2>离开本局？</h2><p>未完成的战局不结算。</p><div class="row">${button('home','离开')}${button('dismiss','继续对局','gold')}</div>`);return}
 stop();root.close();root.innerHTML='';
}
for(let key of ['ink','tide']){
 const gate=document.getElementById('gate-'+key);
 gate.onkeydown=e=>e.stopPropagation();
 gate.onclick=e=>{
   e.stopPropagation();owner=account();book=key;mode=0;vow=0;mission=quests[data().last84]?.id??0;scene=currentQ().land;rankFilter=currentQ().rank;statusFilter=qPage=0;landFilter=kindFilter=-1;fighter=roster.findIndex(f=>allowed(f.h));tier='all';query='';page=0;role='随机';selected=null;
   if(book==='tide'){migrate89(owner);init139()}
   root.showModal();home();
 };
}
root.oncancel=e=>{e.preventDefault();if(!sheet)back();else if(sheet.classList.contains('route109'))sheet.querySelector('[data-do=jBack],[data-do=jApply],.camp109 [data-do=jNext]')?.click();else if($('.veil [data-do="dismiss"]'))$('.veil [data-do="dismiss"]').click()};
root.onclick=e=>{
 const b=e.target.closest('button[data-do]');if(!b||b.disabled||sheet&&!sheet.contains(b))return;
 const [a,v]=b.dataset.do.split(':');const n=Number(v);
 if(e.detail&&book==='tide'&&run&&!run.paused&&['tech','ult','secret','dash'].includes(a))return;
 if(a==='dismiss'&&sheet?.classList.contains('room139'))return dismiss139();
 if(a==='back')return back();
 if(a==='home'){if(run&&!run.done&&!run.lab89&&saved89())return modal(`<h2>放弃本局？</h2><p>放弃会清除本局的续战存档。选择稍后续战可保留最近的进度。</p><div class="row exits94">${button('abandon94','清除并退出')}${button('suspend89','稍后续战')}${button('resume','继续战斗','gold')}</div>`);if(run&&!run.done&&!forget89())return;return home()}
 if(a==='dismiss'){launchTicket94++;const re=!!$('.motion84');clearSheet();if(re)preview();return}
 if(a==='rules')return modal(`<h2>${book==='ink'?'四人身份局':'绘卷行军录'}</h2>${book==='ink'?inkRules:rules139+tideRules+Journey109.rules}<p>获胜结算元宝与声望，成就奖励请在成就殿堂领取。遵守封将设置，不消耗或解锁常规英雄。</p>${button('dismiss','知道了','gold wide')}`);
 if(book==='ink')inkClick(a,v,n);else tideClick(a,n);
};
const tiers={universe:'寰宇绝品',epic:'红 · 史诗',mythic:'金 · 神将',prestige:'至臻'};
const litePool=ALL_HEROES.filter(h=>Object.hasOwn(tiers,h.q));
const passives={
 draw:'回合开始多摸一张',volley:'每回合可以出两张杀',iron:'开局自带两层盾',
 pierce:'杀无视护盾',heal:'回合开始若仅剩一血，回一血',grit:'受伤后摸一张',
 trick:'使用无中或拆桥后摸一张',rage:'杀造成伤害后摸一张',end:'回合结束摸一张',
 steal:'杀命中后，随机拿走目标一张牌',dodge:'每次闪避成功摸一张',arsenal:'开局多摸两张'
};
function passive(h){
 const e=h.s[0]?.e||'';
 for(const [test,k] of [
 [/multi_slash|warlord|jinx|samira/,'volley'],[/pierce|bomb/,'pierce'],[/snatch|borrow|discard_enemy/,'steal'],
 [/on_damage|transfer_damage/,'grit'],[/heal|soraka/,'heal'],[/armor|shield|sovereign/,'iron'],
 [/trick|sage|genius/,'trick'],[/end_draw|poet/,'end'],[/damage_strike|slash|azir/,'rage'],
 [/counter|dodge/,'dodge'],[/draw|scry/,'draw'],[/hand|equip|suit/,'arsenal']
 ])if(test.test(e))return k;
 return ({assassin:'steal',titan:'iron',warrior:'rage',scholar:'draw',poet:'end',monarch:'arsenal',scientist:'trick'})[h.a]||'grit';
}
const ability=h=>`${esc(h.s[0]?.n||'天赋')} · ${passives[passive(h)]}`;
let tier,query,page,selected,role,results,pace=1;
const cards=[
 ['杀','目标 −1 血',18,'斩'],['闪','自动抵消杀',7,'避'],['桃','自己回 1 血',4,'愈'],
 ['盾','挡一次伤害',4,'守'],['无中生有','摸 2 张',4,'策'],['过河拆桥','拆一张牌',3,'破']
];
const inkRules=`<p>主公与忠臣要击败两名反贼。反贼只要击倒主公。主公 4 血，其余 3 血。主公明牌，反贼互认，其余身份阵亡后揭晓。留意谁在攻击主公。</p><p>点将领卡片查看简化技能，点倍速可加快电脑行动。起手三张，每回合摸两张。每局一次，点「整手」重抽手牌中的杀和闪以外的牌，最多三张。获胜 +10 元宝。杀通常每回合限一次，无距离。先自动出闪，再消耗盾。桃只能主动用。回合结束自动保留最多五张。盾最多两层。第 12 轮末主公存活则守方胜。</p><div class="rules">${cards.map(([name,desc,num])=>`<p><b>${name} · ${num} 张</b>　${desc}</p>`).join('')}</div>`;


function inkHome(){
 const pool=litePool.filter(allowed);
 if(!pool.includes(selected))selected=pool.find(h=>h.q==='prestige'&&isHeroUnlocked(h.id))||pool[0];
 root.innerHTML=head('一纸风云')+`<div class="wrap">
 <div class="lead"><div><small>壹　/　轻量身份</small><h1>一纸风云</h1><p>四人两阵营　·　六种牌　·　单技能自动发动</p></div>
 <div class="seal">身<br>份</div></div>
 <div class="split"><div><div class="row tabs">${['all',...Object.keys(tiers)].map(k=>button('tier:'+k,tiers[k]||'全部',tier===k?'on':'')).join('')}</div>
 <div class="row search"><input type="search" placeholder="姓名、阵营、男 / 女" aria-label="搜索英雄或阵营" value="${esc(query)}"><span id="count83"></span></div><div id="roll83"></div></div>
 <div class="side" id="prep83"></div></div></div>`;
 $('input').oninput=e=>{query=e.target.value;page=0;list()};list();prep();
}
function list(){
 const a=results=litePool.filter(h=>allowed(h)&&(tier==='all'||tier===h.q)&&WssHeroQuery.match(h,query.trim().toLowerCase(),q=>[h.n,h.t,FACTION_MAP[h.f]?.name].join('').toLowerCase().includes(q))).sort((a,b)=>Number(isHeroUnlocked(b.id))-Number(isHeroUnlocked(a.id))||b.p-a.p);
 const last=Math.max(0,Math.ceil(a.length/10)-1);page=Math.min(page,last);
 $('#count83').textContent=`${a.length} 位`;
 $('#roll83').innerHTML=`<div class="heroes">${a.slice(page*10,page*10+10).map(h=>button('pick:'+h.id,`${portrait(h)}<i>${tiers[h.q].split(' · ').pop()}</i><b>${esc(h.n)}</b>`,h.q+(h===selected?' on':''))).join('')||'<p>没有匹配的英雄</p>'}</div>
 <div class="row pager">${button('page:-1','上一页','',!page)}<small>${page+1} / ${last+1}</small>${button('page:1','下一页','',page>=last)}${button('lucky','随机点将','',!a.length)}</div>`;
}
function prep(){
 $('#prep83').innerHTML=selected?`<div class="heroInfo">${portrait(selected)}<div><small>${tiers[selected.q]} · ${isHeroUnlocked(selected.id)?'已拥有':'本局试用'}</small><h2>${esc(selected.n)}</h2><p>${ability(selected)}</p></div></div>
 <div class="row tabs">${['随机','主公','忠臣','反贼'].map(r=>button('role:'+r,r,r===role?'on':'')).join('')}</div>
 <p>${role==='反贼'?'和另一名反贼一起击倒主公。':role==='随机'?'主忠守城，双反攻城。主公先手。':'保护主公，击败两名反贼。'}</p>${button('deal','入 局　›','wide gold')}`:'请先在主游戏解除封将';
}
function deal(){
 if(!selected||!allowed(selected)||litePool.filter(allowed).length<4){
  modal('<h2>可选武将不足</h2><p>四人身份局需要至少四名未封禁的武将。</p>'+button('dismiss','返回'));return
 }
 stop();root.scrollTop=0;
 const roles=shuffle(['主公','忠臣','反贼','反贼']);
 if(role!=='随机')roles.unshift(...roles.splice(roles.indexOf(role),1));
 const people=[selected,...shuffle(litePool.filter(h=>h!==selected&&allowed(h))).slice(0,3)].map((h,i)=>{
   const max=roles[i]==='主公'?4:3,k=passive(h);
   return {h,i,k,max,hp:max,role:roles[i],red:roles[i]==='反贼',name:i?esc(h.n):'你',shield:k==='iron'?2:0,hand:[],threat:0,wounds:0,hits:0,downs:0,types:{},evades:0,heals:0,breaks:0,draws:0,friendly:0};
 });
 table={people,me:people[0],lord:people.find(p=>p.role==='主公'),deck:shuffle(cards.flatMap((c,i)=>Array(c[2]).fill(i))),used:[],round:0,logs:[],pick:-1};
 for(const p of people)draw(p,p.k==='arsenal'?5:3);
 begin(table.lord);window.Credit89?.sync?.();
}
function draw(p,n=1){
 while(n--){
   if(!table.deck.length)table.deck=shuffle(table.used.splice(0));
   if(!table.deck.length)break;
   p.hand.push(table.deck.pop());
 }
}
function begin(p){
 const s=table;
 if(p===s.lord&&++s.round>12){s.round=12;return endInk(false)}
 s.turn=p;s.pick=-1;p.slash=p.k==='volley'?2:1;
 if(p.k==='heal'&&p.hp===1)p.hp++;
 draw(p,p.k==='draw'?3:2);s.logs.unshift(`${p.name}摸牌，开始行动`);paintInk();
 if(p.i)timer=setTimeout(bot,620/pace);
}
function pass(){
 const {turn:p,people}=table;
 if(p.k==='end')draw(p);
 while(p.hand.length>5){
  let i=p.hand.findIndex(c=>p.hand.filter(x=>x===c).length>1);
  table.used.push(...p.hand.splice(Math.max(0,i),1));
 }
 let i=p.i;do{i=(i+1)%4}while(!people[i].hp);
 begin(people[i]);
}
function endInk(red){
 const s=table;if(s.done)return;s.done=true;window.Credit89?.sync?.();clearTimeout(timer);paintInk();
 const win=s.me.red===red;const prize=reward(win);
 modal(`<small>第 ${s.round} 轮　·　${red?'反贼破城':'主忠守成'}</small><h1>${win?'旗开得胜':'惜败'}</h1><p>${s.people.map(p=>p.name+' · '+p.role).join('　')}</p><b>${prize}</b><div class="row">${button('home','返回选将')}${button('deal','再来一局','gold')}</div>`);
}
const usable=(p,c)=>c===0?p.slash>0:c===1?false:c===2?p.hp<p.max:c===3?p.shield<2:c!==5||table.people.some(t=>t!==p&&t.hp&&t.hand.length);
function play(i,t){
 const s=table,p=s.turn,c=p.hand[i];
 if(s.done||c==null||!usable(p,c)||((c===0||c===5)&&(!t?.hp||t===p||c===5&&!t.hand.length)))return;
 p.hand.splice(i,1);s.pick=-1;
 let msg=p.name+' → '+(t?t.name+' · ':'')+cards[c][0];
 if(p===s.me){p.cardsPlayed=(p.cardsPlayed||0)+1;WssRoom.hit('ink')}
 p.types[c]=true;if(c===2)p.heals++;if(c===4)p.draws++;
 if(c===5&&p.red!==t.red)p.breaks++;
 if(t===s.lord)p.threat+=3;
 else if(t?.threat>0)p.threat--;
 let sound='card';
 if(c===0){
  p.slash--;
  if(t.hand.includes(1)){t.evades++;s.used.push(...t.hand.splice(t.hand.indexOf(1),1));if(t.k==='dodge')draw(t);msg+='，闪避'}
  else if(t.shield&&p.k!=='pierce'){t.shield--;msg+='，盾挡';sound='shield'}
  else{
   t.hp--;t.hits++;if(t.red!==p.red){p.wounds++;if(!t.hp)p.downs++}else p.friendly++;msg+=' −1';sound='hit';
   if(t.hp&&t.k==='grit')draw(t);
   if(p.k==='rage')draw(p);
   if(p.k==='steal'&&t.hand.length)p.hand.push(...t.hand.splice(Math.floor(Math.random()*t.hand.length),1));
   if(!t.hp){s.used.push(...t.hand.splice(0));msg+=`，${t.role}阵亡`}
  }
 }else if(c===2){p.hp++;sound='heal'}
 else if(c===3){p.shield++;sound='shield'}
 else if(c===4)draw(p,2);
 else if(c===5)s.used.push(...t.hand.splice(Math.floor(Math.random()*t.hand.length),1));
 if(c>=4&&p.k==='trick')draw(p);
 s.used.push(c);s.logs.unshift(msg);playSfx(sound);s.strike85={p:(t||p).i,c,sound,msg};
 if(!s.lord.hp||!s.people.some(t=>t.hp&&t.red))return endInk(!s.lord.hp);
 paintInk();
}
function bot(){
 const s=table;if(!s||s.done||!s.turn?.i)return;
 const p=s.turn;
 if(sheet||document.hidden){timer=setTimeout(bot,400);return}
 for(const c of [2,4,3,5,0]){
  if(!p.hand.includes(c)||!usable(p,c))continue;
  let t;
  if(!c||c===5){
   const pool=shuffle(s.people.filter(x=>x!==p&&x.hp&&(p.red?!x.red:x!==s.lord)&&(c!==5||x.hand.length)));
   if(!pool.length)continue;
   t=p.red&&pool.includes(s.lord)&&Math.random()<.95?s.lord:pool.sort((a,b)=>b.threat-a.threat||a.hp-b.hp)[0];
  }
  play(p.hand.indexOf(c),t);if(!s.done)timer=setTimeout(bot,640/pace);return;
 }
 pass();
}
function paintInk(){
 const scroll=$('.hand')?.scrollLeft||0;
 const s=table,m=s.me,active=s.turn===m&&!s.done,c=m.hand[s.pick];
 const purpose=m.red?'击倒主公':'消灭双反';
 const vit=p=>`<span class="hp">${'♥'.repeat(p.hp)}${'♡'.repeat(p.max-p.hp)}</span> ${p.shield?'护盾 '+p.shield+' 层':''}`;
 root.innerHTML=`<div class="desk"><div class="bar">${button('back','‹ 离局')}<b>第 ${s.round}/12 轮</b><span class="space"></span><small>牌堆 ${s.deck.length}</small>${button('pace',pace+' 倍速')}${button('history','战报')}${button('rules','玩法')}</div>
 <div class="seats">${s.people.slice(1).map(p=>{
 const label=s.done||!p.hp||p===s.lord||m.red&&p.red?p.role:'暗将';
 const target=active&&p.hp&&(c===0||c===5&&p.hand.length);
 return button('aim:'+p.i,`${portrait(p.h)}<i>${label}</i><div><b>${p.name}</b><div>${vit(p)}</div><small>${p.hp?`手牌 ${p.hand.length}${p.threat>0?' · 攻主':''}`:'已阵亡'}</small></div>`,(!p.hp?'dead':target?'aim':s.turn===p?'turn':''));
 }).join('')}</div>
 <div class="events"><small>${s.logs[1]||'主公明牌　·　反贼互认'}</small><b>${s.logs[0]}</b>${active?'<small class="advice">'+(m.red?'进攻带有「主公」标记的目标。':m.hp===1&&m.hand.includes(2)?'生命告急，优先使用桃。':s.people.some(x=>x.threat>0&&x.hp)?'带有「攻主」标记的角色曾对主公出手。':'身份未明，先用盾和无中，观察其他人的行动。')+'</small>':''}</div>
 <div class="mine"><div class="row">${portrait(m.h)}<div><b>${m.role} · ${esc(m.h.n)}　${vit(m)}</b><small>${ability(m.h)}</small></div><span class="space"></span> ${button('refresh85','整手','',!active||s.swap85||!m.hand.some(v=>v>1))}${button('pass','结束回合','gold',!active)}</div>
 <div class="hint">${purpose}　·　${!m.hp?'已阵亡，观战中':!active?s.turn.name+' 行动中':c!=null?`点亮起的目标出【${cards[c][0]}】，再点牌取消`:m.hand.some(x=>usable(m,x))?'点或拖牌使用，闪自动出'+(m.hand.length>4?' · 横滑看牌':''):'无可用牌，请结束回合'}</div>
 <div class="hand" aria-label="手牌，可左右滑动">${m.hand.map((x,i)=>button('card:'+i,`<i>${cards[x][3]}</i><b>${["杀","闪","桃","盾","无中","拆桥"][x]}</b><small>${cards[x][1]}</small>`,`card c${x} ${i===s.pick?'on':''}`,!active||!usable(m,x))).join('')||'<p>手牌已空</p>'}</div></div></div>`;
 if(active)$('.hand').scrollLeft=scroll;
 if(s.strike85){const {p,c,sound,msg}=s.strike85;s.strike85=null;
 const target=p?$('.seats').children[p-1]:$('.mine .row');
 const mark=document.createElement('em');mark.className='ink85 ink85'+c;
 mark.textContent=sound==='hit'?'斩 −1':sound==='shield'?'盾挡':msg.endsWith('闪避')?'闪':cards[c][3];target.append(mark);
 if(!document.body.classList.contains('perf-eco')&&!matchMedia('(prefers-reduced-motion:reduce)').matches)target.animate([{transform:'translateX(-3px)'},{transform:'translateX(3px)'},{transform:'none'}],{duration:190});
 setTimeout(()=>mark.remove(),730)
 }
}
if(typeof CardDrag!=='undefined')CardDrag.bind('#twins83 .hand [data-do^="card:"]',source=>{
 const s=table,i=+source.dataset.do.slice(5),m=s?.me,c=m?.hand[i],zones=[];
 const valid=()=>s===table&&!s.done&&!sheet&&s.turn===m&&m.hand[i]===c&&usable(m,c);
 if(c==null||!valid())return {zones,hint:c===1?'闪 · 遇袭自动打出':'暂不能打出'};
 const aim=c===0||c===5;
 if(aim){
   for(const el of root.querySelectorAll('[data-do^="aim:"]')){
     const t=s.people[+el.dataset.do.slice(4)],why=!t.hp?'已阵亡':c===5&&!t.hand.length?'目标没有手牌':'';
     zones.push(CardDrag.zone(el,why||'松手对'+t.name+'出牌',why?null:()=>play(i,t)))
   }
 }else for(const el of [$('.events'),$('.mine .row'),$('.hint')])
   zones.push(CardDrag.zone(el,'松手打出 · '+cards[c][0],()=>play(i),el===($('.events'))?'打出':''));
 return {zones,hint:aim?'拖到目标武将':'拖向桌面或自己',valid}
});
function inkClick(a,v,n){
 if(a==='tier'){tier=v;page=0;inkHome();if(results.length&&!results.includes(selected)){selected=results[0];list();prep()}}
 if(a==='page'){page+=n;list()}
 if(a==='pick'){selected=hero(n);list();prep()}
 if(a==='lucky'&&results.length){selected=choose(results);page=Math.floor(results.indexOf(selected)/10);list();prep()}
 if(a==='role'){role=v;prep()}
 if(a==='deal')return deal();
 const s=table;if(!s||s.done)return;
 if(a==='pace'){pace=pace===1?2:pace===2?4:1;paintInk()}
 if(a==='history')modal(`<h2>战报</h2>${s.logs.map(x=>`<p>${x}</p>`).join('')}${button('dismiss','返回','gold')}`);
 if(a==='aim'){
  const t=s.people[n],c=s.me.hand[s.pick];
  if(s.turn===s.me&&t.hp&&(c===0||c===5&&t.hand.length))play(s.pick,t);
  else modal(`<h2>${t.name}</h2><p>${ability(t.h)}</p>${button('dismiss','返回','gold')}`);
 }
 if(s.turn!==s.me)return;
 if(a==='refresh85'&&!s.swap85){
   let n=0;const m=s.me;m.hand=m.hand.filter(v=>{if(v<=1||n>=3)return true;n++;s.used.push(v);return false});
   if(n){s.pick=-1;s.swap85=true;draw(m,n);s.logs.unshift('整手 · 保留杀闪，重抽 '+n+' 张');paintInk()}return
 }
 if(a==='pass')pass();
 if(a==='card'){
  const c=s.me.hand[n];if(c==null||!usable(s.me,c))return;
  if(c===0||c===5){s.pick=s.pick===n?-1:n;paintInk()}
  else play(n);
 }
}


// 鹤影潮生 · 内容索引。每条主武器同时也是随机副武器的基础形态。
const roster=[
 [1055,'焰火连弩','速射，命中后爆炸',100,192,14,.21,'#ff81be'],
 [1021,'穿云长铳','狙击直线上的所有目标',94,190,68,.94,'#80deff'],
 [1161,'流岚','近身扇斩并放出旋风',126,214,37,.56,'#98ffed'],
 [1048,'霜羽阵','三把飞刃追踪敌人',106,207,17,.78,'#99cbff'],
 [1026,'裂地斧','环斩身边的敌人',170,165,65,.94,'#ff845e'],
 [1130,'暮鸦','汲取附近四名敌人的生命',124,170,32,.84,'#ec6887'],
 [1002,'归月珠','法珠沿原路折返',103,205,35,.69,'#e69bff'],
 [1011,'冰棱弓','扇射五箭，减速敌人',92,190,17,.82,'#8aeaff'],
 [1062,'红莲刃','向八方投出匕首',118,209,24,.85,'#ff566b'],
 [1078,'昼光','宽幅光束贯穿战场',88,178,76,1.24,'#fff895'],
 [1151,'震拳','正前方两段重击',156,191,33,.61,'#ffae78'],
 [1030,'浮时钟','延时引爆时空场',104,219,58,.82,'#8cfdd7'],
 [1168,'夜行镖','三枚穿透旋镖',112,215,24,.79,'#bb9dfb'],
 [1003,'千针','近距离散射七针',102,224,14,.55,'#c9ff81'],
 [1039,'日轮剑','连续旋转三次',166,174,29,1.09,'#ffe19e'],
 [1071,'震山掌','震波击退近敌',138,201,42,.65,'#ffd284'],
 [1112,'断浪','并排三道剑气',135,199,24,.74,'#7ef8bc'],
 [1054,'烟霞','第四发子弹爆发重伤',99,189,35,.64,'#ff9cc4'],
 [1070,'镜花印','在敌群中弹射法印',94,204,24,.75,'#e6a2ff'],
 [1089,'碧潮杖','双股交错水流',108,188,24,.62,'#5fe7ff']
].map(([id,name,desc,hp,speed,dmg,cd,color],i)=>({h:hero(id),name,desc,hp,speed,dmg,cd,color,i}));
const lands='lol_piltover spring lol_demacia winter lol_noxus lol_shurima summer lol_ionia ev_war prestige_neon ev_market lol_freljord classical ev_expedition autumn ev_trial'.split(' ');
const scenes='双城灯会 花间鹿鸣 白金王庭 鲸落雪港 熔岩铁城 旭日沙海 蛇沼荷塘 狐火樱庭 牛首战垒 深海霓渊 鸦影长街 狼嚎冰原 铜钟古殿 水上仙山 鬼武枫林 天门石阶 银月云都 雨夜蛙池 机巧狮城 蛛丝暗巷 极夜熊岭 星河镜湖 帝企鹅湾 暴风高塔 鲤跃龙门 瑞兽金阙 幽灵渡口 萤火密林 三眼魔城 鹤引天境'.split(' ');
const bosses='赤霄龙君 青岚鹿灵 镇西白虎 太虚鲸王 焚山巨灵 金乌 三首青蛟 落樱狐后 玄铁牛魔 渊海祭司 鸦羽大君 月魄狼王 古钟金刚 瀑布玄武 血刃修罗 夜蝎帝 白虹独角兽 翠玉蛙仙 天工狮王 千丝蛛后 北冥熊王 星晶飞鳐 冰冠大帝 惊雷鹰王 龙门锦鲤 伏光麒麟 破浪鬼船 幽烛巫师 赤瞳夜叉 九霄云鹤'.split(' ');
const species='青团 玉兔 磷火 灯妖 紫翼 竹俑 熊侠 火狐 冰龟 焰狮 蓝蟾 桃蕈 纸灵 金甲 霜狼 鬼将 刃螳 海月 赤鸦 钩蝎 骨卫 幼龙 莲姬 机鸮 影客'.split(' ');
const motion=['追猎','蛇行','突袭','远射','环绕'],traits=['疾行','厚甲','分裂','爆燃'];
const patterns=['扇射','螺旋弹','陨星','环形弹幕','召唤护卫','冲锋'];
const weather=['落樱','流萤','霜雪','飞烬','金雨'];
const effects=['赤焰','寒霜','雷鸣','蚀骨','狂澜','甘露','碎星','裂风','流光','玄岩'];
const perks=['增幅','迅捷','长锋','汲能','守护'];
const affix=['爆炸','冻结','连锁','中毒','击退','回血','暴击','重击首领','追击残血','定身'];
const grades=['凡','良','珍','绝','神'];
const biome=i=>[0,1,2,3,4,5,6,7,8,9,10,11,12,13,14,15,12,6,0,10,11,9,3,2,7,5,8,1,4,15][i];
const bg=i=>`url(${i<16?'ink':'portraits'}/bg_${lands[biome(i)]}.webp)`;
const zone=i=>i%5;
const zoneRules=['移速 +10%','拾取范围 +50%','敌人减速 10%','伤害 +12%','经验 +20%'];
// 条件增伤仅结算此武器；不叠加到其他武器和主动技。旧存档相当于基础式。
const forms92=['常','逐风','磐石','远弦','贴锋','危月','狩王','破甲','收割','回响'];
const desc92=['稳定输出','移动时 +12%','静止时 +20%','距离 ≥135 时 +20%','距离 <120 时 +14%','半血以下 +24%','对首领及旗卫 +26%','敌方生命 ≥80% 时 +13%','敌方生命 ≤40% 时 +24%','每四次出手末次 +36%'];
function factor92(w,t,r,cast=w.count){
 const f=w.form||0;
 if(!f)return 1;
 const trigger=f===1?r.moving:f===2?!r.moving:f===3?dist(t,r)>=135:f===4?dist(t,r)<120:f===5?r.hp*2<r.max:f===6?t.boss||t.standard89:f===7?t.hp>=t.max*.8:f===8?t.hp<=t.max*.4:cast%4===0;
 return .94*(trigger?[1,1.12,1.2,1.2,1.14,1.24,1.26,1.13,1.24,1.36][f]:1)
}
function item(id){
 const i=id%20,e=Math.floor(id/20)%10,k=Math.floor(id/200)%5,r=Math.floor(id/1000)%5,form=Math.floor(id/5000);
 const base=roster[i],power=1+r*.19;
 return {id,i,e,k,r,form,name:`${form?forms92[form]+'·':''}${effects[e]}${base.name} · ${perks[k]}${grades[r]}`,
   dmg:Math.ceil(base.dmg*power*(k===0?.78:.61)),cd:base.cd*(k===1?1.05:1.4),
   info:`${base.desc} · ${affix[e]} · ${['伤害提高','攻击更快','范围扩大','拾取 +30','生命 +24'][k]} · ${form?'基础 −6%，':''}${desc92[form]}`};
}
function enemy(id){
 const i=id%25,m=Math.floor(id/25)%5,k=Math.floor(id/125);
 return {id,i,m,k,name:traits[k]+motion[m]+species[i],hp:Math.round((17+i%5*3)*(k===1?1.8:1)),speed:Math.round((54+Math.floor(i/5)*7)*(k===0?1.42:1)),hit:6+i%4};
}
// 进场顺序为开阵将、守关将。复用山海图谱，每境搭配一位有独立招式的开阵将。
// 立绘格、姓名、起手、轮换、半血招式。格号与山海原图一致，跨模式不共用数值。
const tideGuardians=[
 [50,'绯灯九尾',4,7,1], [49,'千秋灵鹿',5,3,6], [35,'玉魄将',0,8,9],
 [54,'负星巨鲸',1,5,2], [51,'熔心铜虎',3,6,0], [57,'烛日金凰',2,7,4],
 [53,'碧鳞药皇',9,4,5], [32,'琉璃蝶后',7,1,8], [39,'开山牛魔',6,0,3],
 [41,'鲛弓统领',8,2,7], [36,'焚羽鸦王',2,4,0], [19,'裂冰魈',3,9,5],
 [55,'执鼓雷君',5,0,1], [58,'驮宫玄鼋',1,8,6], [34,'银面客',7,6,2],
 [38,'赤巫',4,9,3], [24,'月刃仙君',8,7,1], [37,'熔牙犬王',6,3,9],
 [25,'北斗星仪',1,2,8], [33,'窥心镜主',0,7,5], [16,'雪牙天狼',3,4,8],
 [56,'碎镜女君',7,0,4], [18,'霜祝',5,9,2], [26,'占星使',2,1,9],
 [48,'金角蛟王',6,5,7], [52,'雪脊麒麟',8,3,0], [43,'巡渊骑将',0,6,1],
 [17,'冰角灵鹿',9,5,4], [27,'陨铁巨灵',4,2,6], [59,'执卷墨龙',9,8,7]
];
const tidesMoves=['错锋斜阵','潮眼回环','落星逐影','破城三踏','引火双阵','内外雷鼓','折返突袭','镜翼交错','穿云连弩','荆棘封路'];
const tidesEvade=['穿过错开的列隙','迎着缺口向内移动','沿弧线绕开落点','横移躲开三次震地','从两翼火线间穿过','在环心与外侧间切换','侧移避冲锋再绕开回刃','让过交叉的弯刃','先慢走，变向避开末箭','看准缺口绕开分裂弹'];
const tidesMotion=['追身爪痕','双弧蛇牙','冲阵余震','错列狙击','回旋合围'];
const tidesTraits=['折线快箭','裂地环','碎晶弹','延时火种'];
bosses.push(...tideGuardians.map(g=>g[1]));
const tideArt=new Map();
function guardImage(i){
 const cell=tideGuardians[i-30][0],file='shanhai/art/foe'+Math.floor(cell/4)+'.webp';
 return {file,col:cell%2,row:Math.floor(cell%4/2)}
}
function warmGuard(i){
 const {file}=guardImage(i);
 if(tideArt.has(file))return tideArt.get(file);
 const img=load(file);tideArt.set(file,img);
 // 一局长途只保留近期两张图，不常驻整套图册。
 if(tideArt.size>2)tideArt.delete(tideArt.keys().next().value);
 return img
}
function lordIcon(i){
 if(i<30)return `<i style="background-image:url(ink/boss88.webp);background-size:600% 500%;background-position:${i%6*20}% ${Math.floor(i/6)*25}%"></i>`;
 const a=guardImage(i);
 return `<i style="background-image:url(${a.file});background-size:200% 200%;background-position:${a.col*100}% ${a.row*100}%"></i>`
}
function pairNames(i){const c=activeVolume139();return bosses[C139.lord(c,i+30)]+' → '+bosses[C139.lord(c,i)]}
function bossInfo(i){
 if(i>=30){
  const [,,a,b,c]=tideGuardians[i-30];
  return bosses[i]+' · '+tidesMoves[a]+' / '+tidesMoves[b]+' / '+tidesMoves[c]
 }
 return `${bosses[i]} · ${patterns[i%6]} / ${['追击锥','旋轮','火雨','急袭','援军'][Math.floor(i/6)]}`
}
const oldLords=r=>r?.soloLords||0;
const lordTarget=(n,r)=>Math.max(0,n-oldLords(r));
const pairedWins=r=>Math.floor((r.bosses+oldLords(r))/2);
function nextLordTide(r){
 const i=mode===3?scene:(scene+pairedWins(r))%30;
 return C139.lord(r.volume139||0,i+((r.bosses+oldLords(r))%2?0:30))
}
function summonPairTide(r){
 r.lordQueue=(r.lordQueue||0)+2;r.bossAt=Infinity;
 relayTide(r)
}
function relayTide(r){
 if(!r.lordQueue||r.boon||r.relayAfter>r.t||r.enemies.some(b=>b.boss&&b.hp>0))return;
 const id=nextLordTide(r);
 if(id>=30)warmGuard(id);
 r.lordQueue--;r.ui=0;
 // 从侧翼交接，避开左上状态栏和右下技能键。
 const distance=Math.min(mode===3?219:254,Math.min(W,H)*.41);
 const a=(r.bosses%2?Math.PI:0)+(rand()-.5)*.70;
 spawn(true,null,distance,id,a);
 const chief=r.enemies.at(-1);
 terrain92.probe(chief,30,true);
 fx('crown85',chief,id>=30?'#ffcc72':'#ff844e',144,.7);playSfx('era')
}
function defeatLordTide(r,b){
 r.bullets=[];r.zones=r.zones.filter(z=>z.w);
 fx('crown85',b,'#ffe092',172,.72);
 r.bosses++;r.ui=0;r.hp=Math.min(r.max,r.hp+28);
 r.relayAfter=r.t+1.25;
 r.bossAt=mode===0||mode===3||r.lordQueue?Infinity:
  r.t+(mode===2?Math.max(17,45-4*pairedWins(r)):mode===1&&vow===3?8:45);
 if(mode===2)r.boon=true
}
function tideGuardHp(r,id){
 // 单次接力的总血量按原来的首领轮次成长，疾袭和九渡沿用原来的限时。
 const timed=mode===1&&vow===1||mode===3;
 return id>=30?(timed?.32:.45):(timed?.68:.85)
}
function lordAttackHint(b){
 const phase=(b.salvo92||0)+1;
 if(b.i<30)return phase%3===2?tidesMoves[b.i%10]:dist(b,run)<110?'火雨':patterns[b.i%6];
 const g=tideGuardians[b.i-30];
 return tidesMoves[g[b.hp<=b.max*.5&&phase%2?4:2+(phase-1)%2]]
}
let mode,scene,fighter;

// 依照武将顺序配置。战技用于铺垫，绝技收尾，主武器承担持续输出。
const kits88=[
 ['枪炮交响','连射加速，第四发爆炸','夹雷',7,'横排三枚夹雷定身追兵','火箭','火箭撞击，残血目标伤害更高'],
 ['和平使者','贯穿射击，每 5 发打出一次 1.8 倍伤害的爆头','绳网',5,'后撤撒网，优先瞄准附近的标记目标，首次命中伤害提高 65%','狙击','优先锁定首领，目标倒下后转向附近最虚弱的敌人'],
 ['斩钢闪','两次斩击后卷起旋风','风墙',8,'竖起风墙拦截正面飞弹','狂风','跃向敌阵连斩，浮空目标增伤'],
 ['飞刃舞','三刃追击，连击渐增攻速','比翼',6,'双刃交错，眩晕并标记','剑阵','刀锋围住目标，留下破绽'],
 ['大杀四方','外圈斧刃叠加流血','铁手',7,'将扇面内敌人拉至斧刃处','断头','按流血层数和损血强化劈斩'],
 ['解脱之触','鸦爪攻击三敌并汲取生命','鸦爪',7,'直线束缚，拖近敌人','魔化','三次近身汲取，限量回血'],
 ['欺诈宝珠','宝珠往返各命中一次','魅惑',6,'魅惑一人靠近，标记弱点','灵袭','向前突进，三簇狐火追敌'],
 ['万箭齐发','扇形五箭附带寒霜','专注',7,'短时加快冰箭连射','晶箭','远距离眩晕，寒霜扩散'],
 ['弹射之刃','飞刀弹射后向外散开','瞬步',6,'闪至目标身后，强化下一刀','莲华','三轮旋刃扫击附近敌人'],
 ['光芒四射','光束贯穿并点燃光印','光缚',6,'束缚两名敌人并附着光印','虹光','蓄力后发射宽幅光束'],
 ['透体之劲','双拳重击，三击破甲','强拳',6,'冲向前方并短暂护身','天霸','锁定冲拳，震开沿途敌人'],
 ['时间卷曲器','延时力场，第三击引发共振','相位',6,'翻滚加速，强化下一击','回溯','返回三秒前，有限回复失血'],
 ['诸刃','三枚穿透影镖，追击残血','影分',7,'影子模仿接下来两次飞镖','劫印','延时引爆，期间普攻叠伤'],
 ['寒影','近距离扇形苦无','霞阵',8,'烟幕内加速并减伤','表里','穿过敌人，回身斩向残血目标'],
 ['审判','挥剑连续旋转三次','勇气',8,'加速减伤，强化下一击','正义','召下巨剑，对残血敌人增伤'],
 ['天雷破','近身震退，施技后连打','天音',6,'声波标记，追身接近敌人','猛龙','踢飞一人，撞开沿途敌人'],
 ['折翼之舞','三段剑气，末段震击','勇往',6,'短距突进护身，积蓄符能','疾风','扇形剑气横扫残血敌人'],
 ['低语','四发装填，末弹暴击','华彩',7,'瞄准受伤敌人，穿透定身','谢幕','连续四枪，第四枪伤害翻倍'],
 ['恶意魔印','弹射印记，再次命中引爆','锁链',6,'牵住敌人，保持距离内再定身','故技','复制锁链，连缚多个目标'],
 ['冲击之潮','双股波浪，交错穿敌','碧波',7,'水泡禁锢一小片敌人','怒涛','潮水击退并减速，借浪加速']
];
const kit88=()=>kits88[fighter];
const ready88=(r,ult)=>ult?r.charge>=100&&r.eTime<=r.t&&r.eHits>=5:r.qTime<=r.t&&r.qHits>=3;
function attacks88(r,b,n){
 const i=r.f.i;
 // 一次散射、穿透或多段连击不能瞬间充满。副武器、闪身、祝印不计入。
 if(r.t-r.lastBasic>=.4){
  r.lastBasic=r.t;r.qHits=Math.min(3,r.qHits+1);r.eHits=Math.min(5,r.eHits+1);
  if(i===3)r.fervor=Math.min(4,r.fervor+1);
 }
 if(b.mark88>r.t){
  n*=i===1?1.65:1.32;b.mark88=0;fx('burst',b,'#fff2aa',33);
 }
 if(r.boost88>r.t){r.boost88=0;n*=1.45}
 if(b.seal88>r.t)b.stacks88=Math.min(4,(b.stacks88||0)+1);
 if(i===4&&dist(b,r)>83){
  b.bleeds88=b.bleedEnd88>r.t?Math.min(5,b.bleeds88+1):1;
  b.bleedEnd88=r.t+3;b.bleedTick88??=r.t+.75;n*=.92;
 }
 if(i===10||i===11){
  b.triple88=((b.triple88||0)+1)%3;
  if(!b.triple88){n*=1.27;fx('spark',r,r.f.color,dist(r,b),.25,angle(r,b))}
 }
 if(i===12&&b.hp<b.max*.35)n*=1.15;
 if(i===18){if(b.sig88>r.t){n*=1.3;b.sig88=0;fx('burst',b,r.f.color,40)}else b.sig88=r.t+3}
 return n;
}
function artsTick88(r,dt){
 if(r.t-r.lastBasic<2.4)r.charge=Math.min(100,r.charge+(5.6+r.extraCharge)*dt);
 else r.fervor=0;
 if(r.f.i===11&&r.t>=r.remember88){
  r.remember88=r.t+.1;r.history88.push({t:r.t,x:r.x,y:r.y,hp:r.hp});
  while(r.history88.length>1&&r.history88[1].t<=r.t-3)r.history88.shift();
 }
 for(const event of r.queue88)if(event.at<=r.t){event.done=true;if(event.cast.i===r.f.i){if(event.cast.secret)secret99(event);else skill88(event.cast.ult,event)}}
 if(r.queue88.length)r.queue88=r.queue88.filter(e=>!e.done);
 if(r.field88&&r.field88.until<=r.t)r.field88=null;
}
function guard88(r,p){
 const f=r.field88;if(!f||f.i!==2)return false;
 const x=p.x-f.x,y=p.y-f.y,c=Math.cos(f.a),s=Math.sin(f.a);
 return Math.abs(x*c+y*s)<15&&Math.abs(y*c-x*s)<135;
}
function tactical88(){return skill88(false)}
function unleash(){return skill88(true)}
function skill88(ult,deferred=null){
 const r=run;if(!r||!deferred&&(r.paused||!ready88(r,ult)))return false;
 const i=r.f.i,k=kit88(),col=r.f.color,here=deferred?.cast.origin||{x:r.x,y:r.y};
 const targets=(p,size,max=6)=>r.enemies.filter(b=>b.hp>0&&dist(p,b)<=size+b.rad).sort((a,b)=>dist(a,p)-dist(b,p)).slice(0,max);
 const near=deferred?[]:targets(r,530,125);
 const enemy=deferred?deferred.cast.target:ult?near.find(b=>b.boss&&(![4,5,8,14,15,16].includes(i)||dist(r,b)<=245))||near[0]:near[0];
 const a=deferred?deferred.cast.a:enemy?angle(r,enemy):r.dir,d=deferred?deferred.cast.d:enemy?dist(r,enemy):0;
 const free=ult?i===11:[2,7,11,12,13,14,16].includes(i);
 if(!deferred&&!free&&(!enemy||ult&&[4,5,8,14,15,16].includes(i)&&d>245||!ult&&[4,8,15].includes(i)&&d>320)){
  if(r.t>=r.prompt88){r.prompt88=r.t+1;fx('num',r,'#ffe0a1',18,.6,0,{text:'靠近目标'})}
  return false;
 }
 const later=(delay,kind,arg)=>r.queue88.push({at:r.t+delay,cast,kind,arg});
 const trace=(p,b,kind='ray',time=.28)=>fx(kind,p,col,dist(p,b),time,angle(p,b));
 const paint=(b,size=58)=>fx('crown85',b,col,size,.42);
 const stun=(b,t)=>{b.freeze=Math.max(b.freeze,b.boss?Math.min(.32,t):t);if(!b.boss)b.charge=b.wind85=0};
 const mark=b=>{b.mark88=r.t+3;paint(b,36)};
 const slow=b=>{b.chill88=r.t+1.8};
 const shift=(b,dir,len)=>{if(!b.boss)Object.assign(b,point(b,dir,len))};
 const leap=(dir,len)=>{const p=point(r,dir,len);trace(r,p,'ray');r.dashAt=r.t;r.inv=Math.max(r.inv,.24);Object.assign(r,p);terrain92.probe(r,15,true)};
 const line=(p,dir,len,width,max=7)=>targets(p,len,125).filter(b=>{const u=angle(p,b)-dir;return Math.cos(u)>0&&Math.abs(Math.sin(u)*dist(p,b))<=width+b.rad}).slice(0,max);
 const weaken=b=>1-b.hp/b.max;
 const circleHit=(p,rad,n,limit)=>{paint(p,rad);for(const b of targets(p,rad,limit))hit(b,n)};
 // 独立结算，禁止触发武器词缀、吸血、额外弹幕、充能循环。首领每次施法最多损失 8%。
 const cast=deferred?.cast||{i,secret:false,ult,a,d,origin:here,target:enemy,paid:new Map()},paid=cast.paid;
 function hit(b,n){
  if(!b||b.hp<=0)return;
  const cap=b.boss?Math.min(b.max*.08,245):145;
  const amount=Math.min(cap-(paid.get(b)||0),n*Math.min(1.65,Math.sqrt(r.power))*(b.boss?1.55:1));
  if(amount<=0)return;
  paid.set(b,(paid.get(b)||0)+amount);damage(b,amount,true);glyph99(r,b,3,ult?66:38,a,.38);
  fx('num',b,col,16,.39,0,{text:Math.ceil(amount)});
 }
 const ward=t=>r.ward88=r.t+t;
 const haste=t=>r.haste88=r.t+t;
 const boost=()=>r.boost88=r.t+3;
 const field=(p,t)=>r.field88={x:p.x,y:p.y,a,i,until:r.t+t};
 const tether=b=>{
  trace(r,b,'spark',.58);slow(b);mark(b);
  later(.9,'tether',b);
 };
 if(deferred){
  switch(deferred.kind){
   case 'tether':{const b=deferred.arg;if(b.hp>0&&dist(r,b)<425){stun(b,1.1);trace(r,b,'spark');if(ult)hit(b,58)};return}
   case 'snare':{const {traps,caught}=cast;for(const trap of traps)for(const b of targets(trap,38,2))if(!caught.has(b)&&caught.size<5){caught.add(b);trap.snap=r.t;stun(b,1.15);paint(b,31)};return}
   case 'rocket':{const p=deferred.arg;paint(p,127);for(const b of targets(p,127,6))hit(b,47+46*weaken(b));return}
   case 'sniper':{
    const b=deferred.arg;
    const group=b&&b.hp>0?[b]:targets(b||here,310,125);
    const x=group.find(y=>y.boss)||group.reduce((v,y)=>!v||weaken(y)>weaken(v)?y:v,null);
    if(x){trace(here,x);hit(x,158)}return
   }
   case 'ravens':{const group=targets(r,225,4);for(const b of group){trace(r,b,'drain');hit(b,18)}if(group.length)r.hp=Math.min(r.max,r.hp+3);return}
   case 'foxfire':{const b=targets(r,450,1)[0];if(b){trace(r,b,'spark');hit(b,35)};return}
   case 'ice':{const p=deferred.arg;paint(p,117);for(const b of targets(p,117,5)){hit(b,47);stun(b,.72+d/380);slow(b)};return}
   case 'spin':{const j=deferred.arg;fx('spin',r,col,194,.27,j,{spread:Math.PI});circleHit(r,194,18,5);return}
   case 'lance':{fx('beam',here,col,640,.48,a);for(const b of line(here,a,640,45))hit(b,79);return}
   case 'detonate':{paint(enemy,85);hit(enemy,53+22*enemy.stacks88);return}
   case 'finish':{trace(r,enemy,'beam');hit(enemy,70+65*weaken(enemy));return}
   case 'curtain':{const j=deferred.arg;const b=enemy.hp>0?enemy:targets(r,560,1)[0];if(b){trace(r,b,j===3?'beam':'ray');hit(b,j===3?54:27)};return}
   case 'surge':{const j=deferred.arg;const q=point(here,a,85+j*130);fx('wave',q,col,149,.4,a,{spread:1.58});for(const b of targets(q,125,4))if(!paid.has(b)){shift(b,a,92);stun(b,.7);slow(b);hit(b,44)};return}
  }
  return
 }
 r.ui=0;castRune99(r,a,ult?133:72);theatre94.emit(r,ult?'ult':'cast',r,a);
 if(ult)r.cameo90=r.t;else fx('pop90',r,col,23,.72,0,{text:k[2]+'！'});playSfx(ult?'era':'card');
 if(i===15)r.flurry88=2;
 if(!ult){
  r.qTime=r.t+k[3];r.qHits=0;r.casts88++;pair139(r,0);if(r.engraving139===12)r.cool=Math.max(0,r.cool-2);
  switch(i){
   case 0:{
    const p=point(r,a,Math.min(165,d));const traps=[-1,0,1].map(j=>point(p,a+Math.PI/2,68*j));
    for(const trap of traps)fx('trap88',trap,col,41,2.1,a,{trap});
    cast.caught=new Set();cast.traps=traps;cast.placed=r.t;
    for(let j=0;j<10;j++)later(.2*j,'snare');
    break;
   }
   case 1:trace(r,enemy);stun(enemy,.7);mark(enemy);leap(a+Math.PI,98);break;
   case 2:field(point(r,a,68),2.15);break;
   case 3:{
    const p=point(r,a,d);trace(point(p,a+Math.PI/2,160),point(p,a-Math.PI/2,160),'beam');
    for(const b of targets(p,122,4)){stun(b,.85);mark(b)}break;
   }
   case 4:for(const b of near.filter(b=>dist(b,r)<330&&Math.cos(angle(r,b)-a)>.36).slice(0,5)){
    trace(r,b,'drain');if(!b.boss)Object.assign(b,point(r,angle(r,b),112));stun(b,.66)
   }break;
   case 5:for(const b of line(r,a,545,30,4)){trace(r,b,'drain');shift(b,angle(b,r),Math.min(88,Math.max(0,dist(b,r)-104)));stun(b,1)}break;
   case 6:trace(r,enemy);mark(enemy);stun(enemy,1.55);shift(enemy,a+Math.PI,Math.max(0,Math.min(d-105,124)));break;
   case 7:r.focus88=r.t+3.3;paint(r,95);break;
   case 8:leap(a,d+43);boost();break;
   case 9:for(const b of line(r,a,550,25,2)){trace(r,b);mark(b);stun(b,1.32)}break;
   case 10:leap(a,Math.min(188,Math.max(0,d-56)));ward(1.25);paint(r);break;
   case 11:leap(r.dir,110);haste(1.35);boost();break;
   case 12:r.shadow88=2;field(point(r,a,116),3.8);break;
   case 13:field(r,3.4);paint(r,135);break;
   case 14:ward(2.2);haste(2.2);boost();paint(r,91);break;
   case 15:trace(r,enemy);mark(enemy);leap(a,Math.max(0,d-78));break;
   case 16:leap(r.dir,93);ward(1.45);boost();break;
   case 17:{const b=near.find(x=>x.hp<x.max)||enemy;trace(r,b);for(const x of line(r,angle(r,b),540,14,3)){stun(x,1.2);mark(x)}break}
   case 18:tether(enemy);break;
   case 19:paint(enemy,98);for(const b of targets(enemy,98,4))stun(b,1.2);break;
  }
  Journey109.action(r,0);
  return true;
 }
 r.eTime=r.t+9;r.eHits=0;r.charge=0;r.ult++;pair139(r,3);if(r.engraving139===17)for(const b of r.bullets)if(dist(r,b)<=240)b.life=0;skyCharge(r,6);r.inv=Math.max(r.inv,.45);
 const p=enemy?{x:enemy.x,y:enemy.y}:here;
 switch(i){
  case 0:trace(r,p,'rocket88',.24);later(.24,'rocket',p);break;
  case 1:{const b=near.find(x=>x.boss)||near.reduce((x,y)=>weaken(x)>weaken(y)?x:y);trace(r,b,'ray',.5);fx('lock88',b,col,42,.4);later(.36,'sniper',b);break}
  case 2:leap(a,Math.max(0,Math.min(240,d-56)));for(const b of targets(r,162,5)){hit(b,b.freeze>0?88:61);stun(b,.65)}fx('spin',r,col,165,.49,a,{spread:Math.PI});break;
  case 3:paint(p,152);for(const b of targets(p,150,6)){trace(p,b);hit(b,47);mark(b);slow(b)}break;
  case 4:trace(r,enemy,'beam');hit(enemy,67+10*(enemy.bleedEnd88>r.t?enemy.bleeds88:0)+34*weaken(enemy));break;
  case 5:for(let j=0;j<3;j++)later(.43*j,'ravens');break;
  case 6:leap(r.dir,135);for(let j=0;j<3;j++)later(.15*j,'foxfire');break;
  case 7:trace(r,p,'crystal88',.19);later(.19,'ice',p);break;
  case 8:for(let j=0;j<3;j++)later(j*.21,'spin',j);break;
  case 9:trace(r,point(r,a,640),'ray',.44);later(.32,'lance');break;
  case 10:for(const b of line(r,a,Math.min(285,d),45,4)){shift(b,a+.85,66);hit(b,29)}leap(a,Math.max(0,Math.min(d-52,285)));stun(enemy,1);trace(r,enemy,'beam');hit(enemy,81);break;
  case 11:{const then=r.history88[0]||here;trace(r,then,'spark');r.hp+=Math.min(18,Math.max(0,(then.hp||r.hp)-r.hp));r.x=then.x;r.y=then.y;terrain92.probe(r,15,true);circleHit(r,147,62,5);break}
  case 12:enemy.seal88=r.t+1.65;enemy.stacks88=0;fx('trap88',enemy,col,46,1.58);later(1.56,'detonate');break;
  case 13:leap(a,Math.min(243,d+46));later(.23,'finish');break;
  case 14:fx('beam',enemy,col,330,.36,-Math.PI/2);hit(enemy,76+69*weaken(enemy));break;
  case 15:for(const b of line(enemy,a,228,55,4)){shift(b,a,76);hit(b,43)}shift(enemy,a,191);trace(p,enemy,'beam');hit(enemy,87);break;
  case 16:fx('arc',r,col,366,.43,a,{spread:.91});for(const b of near.filter(b=>dist(b,r)<366&&Math.cos(angle(r,b)-a)>.61).slice(0,6))hit(b,43+45*weaken(b));break;
  case 17:for(let j=0;j<4;j++)later(j*.27,'curtain',j);break;
  case 18:for(const b of near.slice(0,4)){tether(b);hit(b,21)}break;
  case 19:haste(2);for(let j=0;j<4;j++)later(.14*j,'surge',j);break;
 }
 Journey109.action(r,1);
 return true;
}
const modes=['任务','闯关','无尽','九渡'];

// 30 战场 × 6 类委托 × 3 个难度。战场可切换，编号永久绑定规则。
const grades84=['易','中','难'], jobs=['歼灭','守阵','寻宝','讨伐','连斩','巡游'];
const vows=['常规','疾袭','孤锋','围城'];
const vowText=['40 秒起迎战两位首领','移速与敌速提升 30%，65 秒内击破两位首领','孤锋迎双将，每 20 级扩栏，基础伤害翻倍','30 秒起连战两组，击败四位首领'];
const names84=['清剿','镇守','探秘','伏魔','破阵','寻灯'];
// 波数只统计额外怪潮。常驻军不计波数。
const lengths89=[80,140,288];
const grades89=[
 {hp:2.1,spd:1.25,dmg:1.45,boss:1.55,heal:4},
 {hp:2.32,spd:1.32,dmg:1.56,boss:1.6,heal:3},
 {hp:2.55,spd:1.39,dmg:1.68,boss:1.65,heal:2}
];
const quests=Array.from({length:540},(_,id)=>{
 const rank=Math.floor(id/180),land=Math.floor(id/6)%30,j=id%6,n=land%5,k=Math.floor(land/5);
 const waves=lengths89[rank],leaders=2*Math.ceil(waves/(j===3?10:20));
 const key=['rush89','guard','gems','bosses','combos89','marks'][j];
 const max=[[1450,3500,9100],[1850,4200,10300],[1750,3550,8250],[0,0,0],[23,51,129],[25,54,126]][j][rank]+(j===3?leaders:[15,14,20,0,1,1][j]*n);
 const auxList=['level','clean89','marks','gems','combos89','rush89'];
 const aux=auxList[k]===key||key==='guard'&&k===2?'level':auxList[k];
 const need=({level:[10,13,17],clean89:[10,23,50],marks:[14,32,75],gems:[1250,2650,5900],combos89:[13,32,75],rush89:[950,2400,6300]})[aux][rank];
 return {id,rank,land,j,key,max,aux,need,waves,leaders,flags:[10,21,46][rank],title:scenes[land]+' · '+names84[j]};
});
const goalNames={rush89:'速杀',guard:'阵内击败',gems:'拾玉',bosses:'首领',combos89:'连斩波',marks:'点灯',level:'等级',clean89:'无伤波'};
const hints89={rush89:'每波前 5 秒击败当波增援，分身不计',guard:'站在金圈内击败，圈内减伤 12%',gems:'四合一光玉按原枚数计，25 连斩可吸玉',bosses:'每 10 波及最终波各讨伐两位首领',combos89:'单波达成 10 连斩，间隔最多 1.55 秒',marks:'跟随金色指针触碰灯笼',level:'拾取光玉升级',clean89:'整波未受伤'};
let mission=0,rankFilter=0,landFilter=-1,kindFilter=-1,statusFilter=0,qPage=0,vow=0,previewFrame=0;
const currentQ=()=>quests[mission],doneQ=q=>Object.hasOwn(questWins139(),q.id);
function taskText(q,live=false){
 const counter=(k,n)=>goalNames[k]+' '+(live?Math.min(Math.floor(run[k]||0),n)+'/':'')+n;
 return counter(q.key,q.key==='bosses'?lordTarget(q.max,live?run:null):q.max)+(q.need?' · '+counter(q.aux,q.need):'');
}
function objective(){
 if(mode===3)return '九渡 · 三章九战，择路入山';
 const q=currentQ();
 if(mode===2)return '首领两位一组，击破每位首领各得一次强化';
 if(mode===1)return `第 ${activeVolume139()*30+scene+1} 关 · ${vowText[vow]}`;
 return `${grades84[q.rank]} · 迎战 ${q.waves} 波 · 夺旗 ${q.flags} · 首领 ${lordTarget(q.leaders,run)}　${taskText(q,!!run)}`;
}
function chooseQ(q){
 mission=q.id;scene=q.land;rankFilter=q.rank;
 if(!volume139){PROFILE.twins83??={};PROFILE.twins83.last84=q.id}remember139();
 clearSheet();tideHome();
}
function filtered(){
 return quests.filter(q=>q.rank===rankFilter&&(landFilter<0||q.land===landFilter)&&(kindFilter<0||q.j===kindFilter)&&(!statusFilter||doneQ(q)===(statusFilter===2)));
}
function board(){
 const arr=filtered(),pages=Math.max(1,Math.ceil(arr.length/9));qPage=Math.max(0,Math.min(pages-1,qPage));
 const select=(id,name,opts,v)=>`<select id="${id}" aria-label="${name}">${opts.map((s,i)=>`<option value="${i}" ${v===i?'selected':''}>${s}</option>`).join('')}</select>`;
 modal(`<div class="label row"><h2>委托榜　<small>卷 ${numbered139(volume139)} · ${questCount139()} / 540</small></h2>${button('books139','换卷 ›','sub139')}${button('dismiss','返回')}</div>
 <div class="tabs row ranks">${grades84.map((g,i)=>button('rank:'+i,g+' · '+quests.filter(q=>q.rank===i&&doneQ(q)).length+'/180',rankFilter===i?'on':'')).join('')}</div>
 <p>${lengths89[rankFilter]} 波怪潮 · 夺旗 ${quests[rankFilter*180].flags}　生命 ${grades89[rankFilter].hp} 倍 · 移速 ${grades89[rankFilter].spd} 倍 · 伤害 ${grades89[rankFilter].dmg} 倍</p>
 <div class="filters">${select('land84','战场',['全部战场',...scenes],landFilter+1)}${select('job84','类别',['全部类别',...jobs],kindFilter+1)}${select('done84','进度',['全部进度','未完成','已完成'],statusFilter)}</div>
 <div class="missions">${arr.slice(qPage*9,qPage*9+9).map(q=>button('take:'+q.id,`<small>№ ${String(540*volume139+q.id+1).padStart(3,'0')}　${questTimes139()[q.id]?'✓ '+time(questTimes139()[q.id]):doneQ(q)?'旧版 ✓':q.waves+' 波'}</small><b>${q.title}</b><small>${taskText(q)}</small>`,mission===q.id?'on':'')).join('')||'<p>没有符合条件的委托。</p>'}</div>
 <div class="row pager">${button('qPage:-1','‹','',!qPage)}<small>${qPage+1} / ${pages}　共 ${arr.length}</small>${button('qPage:1','›','',qPage+1>=pages)}${button('roll84','随机选','',!arr.length)}</div>`,'big questBoard');
 [...$('.missions').children].forEach((b,i)=>{if(arr[qPage*9+i])b.style.setProperty('--land',bg(arr[qPage*9+i].land))});
 $('#land84').onchange=e=>{landFilter=+e.target.value-1;qPage=0;board()};
 $('#job84').onchange=e=>{kindFilter=+e.target.value-1;qPage=0;board()};
 $('#done84').onchange=e=>{statusFilter=+e.target.value;qPage=0;board()};
}
function aimMark(r){
 const q=currentQ(),guard=q.key==='guard'&&r.guard<q.max;
 const need=q.key==='marks'?q.max:q.aux==='marks'?q.need:0;
 if(!guard&&r.marks>=need){r.mark=null;return}
 r.mark={...point(r,rand()*TAU,guard?141:207),guard,size:guard?132:42};terrain92.probe(r.mark,28,true);
}
function isLeader89(n,q){return n===q.waves||n%(q.j===3?10:20)===0}
function isFlag89(n){return n%5===0}
// 常驻军与突袭分开计数。换波保留在途攻击、旗卫、首领和未击败的敌军。
// 游兵密度和额外波次分开控制。保留同屏预算，优先轮换外围旧兵。
// 先为常驻游兵、军官和首领留位。强攻和整队波交替，后期按同屏余量分档。
function surgeSize90(r,n){
 if(r.lab89)return 88+14*r.rank+Math.min(60,Math.floor(n/3)+10*Math.floor(n/20));
 const heat=r.road109?.heat||0,base=132+21*r.rank+Math.min(90,Math.floor(n/2)+15*Math.floor(n/20));
 if(!heat)return base;
 const bonus=[0,22,72,150][heat]+(n%5===4?[0,14,32,54][heat]:n>1&&n%5===1?-[0,6,13,24][heat]:0);
 const room=armyCap101(r)-Math.ceil(5.5*roamBase101(r))-16-base;
 return base+Math.min(bonus,Math.floor(room*[0,.4,.7,1][heat]))
}
const roamBase101=r=>74+14*r.rank+Math.min(42,Math.floor(r.round87/4)+6*Math.floor(r.round87/20));
const armyCap101=r=>r.lab89?424+3*roamBase101(r):552+4*roamBase101(r);
function muster87(r){
 const n=r.round87,base=Math.ceil((r.lab89?4:5.5)*roamBase101(r));
 let missing=base;
 if(r.nextRoam91>r.t&&r.enemies.length>=base)return;
 r.nextRoam91=r.t+.12;
 for(const b of r.enemies)if(b.roam90&&!b.tiny&&b.hp>0)missing--;
 reserve90(r,Math.max(0,missing));
 for(let j=0;j<missing;j++){
  const a=(++r.roster90)*2.39996+rand()*.19;
  const id=Math.floor(rand()*(n<=2?50:500));
  // Keep the first band in range, stagger the outside forces with a second low-discrepancy sequence.
  const band=(r.roster90*.41421356237+rand()*.027)%1;
  spawn(false,null,(r.t===0?192:278)+(band<.25?band*568:142+(band-.25)*412)+(r.lab89?0:Math.min(94,band*126)),id,a);
  const b=r.enemies.at(-1);
  b.roam90=true;b.orbit90=rand()<.5?-1:1;
  b.speed*=.74;
 }
}
// 达到移动端预算后仅回收外围旧潮杂兵，不给击杀、经验或掉落。
function reserve90(r,count){
 const over=r.enemies.length+count-armyCap101(r);
 if(over<=0)return;
 const pool=r.enemies.filter(b=>!b.boss&&!b.standard89&&!b.roam90&&!b.lord99&&!b.ace109)
  .sort((a,b)=>dist(r,b)-dist(r,a));
 const retired=new Set(pool.slice(0,over));
 r.enemies=r.enemies.filter(b=>!retired.has(b))
}
function missionWave89(r,n){
 const q=currentQ(),boss=mode===0&&isLeader89(n,q),flag=mode===0&&isFlag89(n);
 r.waveStart89=r.t;r.waveHits89=r.hits;r.streak89=0;r.best89=0;r.fast90=0;
 const count=surgeSize90(r,n),i=(n-1)%6,w=waveAt87(n),heading=r.heading90;
 reserve90(r,count+Number(flag)+Number(boss));
 if(mode===0&&q.key==='guard')aimMark(r);
 for(let j=0;j<count;j++){
  const id=n<=2?Math.floor(rand()*25)+(n===2?25:0):rand()<.38?w[3]*125+w[2]*25+Math.floor(rand()*25):Math.floor(rand()*500);
  const wing=j%2*Math.PI,row=Math.floor(j/4),u=(row+.5)/(count/4)-.5;
  const a=n===1?openingAngle87(r,j,count,heading)+(j%4-1.5)*.085:
    heading+[u*2.3,wing+u*1.3,wing+u*1.86,u*5.5,u*4.8+j%4*.25,wing+u*1.65][i]+rand()*.06;
  spawn(false,null,230+(j%4)*34+rand()*17,id,a);
  const b=r.enemies.at(-1);b.surge90=n;
 }
 if(flag){
  spawn(false,null,230,125+(scene+n)%25,heading);
  const b=r.enemies.at(-1);b.standard89=true;b.rad=27;b.hp=b.max=Math.round(b.max*(1.75+.15*r.rank));b.hit+=3;b.cd=1;Journey109.reinforce(r,b,true);
 }
 if(boss){summonPairTide(r)}
 wing92(r,heading,n);r.heading90=rand()*TAU;
 Journey109.wave(r,n);
 r.next90=mode===0&&n===q.waves?Infinity:r.t+(mode===0?[9,8,7][r.rank]:waveTime87);
 if(mode===0&&n%4===0)r.terrainAt=r.t+.48;
}
function tally89(r,q){
 return r[q.key]>=(q.key==='bosses'?lordTarget(q.max,r):q.max)&&r[q.aux]>=q.need&&r.flags89>=q.flags&&r.bosses>=lordTarget(q.leaders,r)&&!r.lordQueue;
}
// 未收齐战旗时只调整最后清场阶段的旧掉落位置。仍需走近收旗，绝不补发或复制。
function recallFlag139(r,q){
 if(r.cleared89!==q.waves||r.flags89>=q.flags||!r.drops89.length)return;
 if(!(r.recall139>0)){r.recall139=r.t+7;return}
 if(r.t<r.recall139)return;
 let closest=r.drops89[0],min=dist(closest,r);
 for(const p of r.drops89){
  const d=dist(p,r);if(d<min){min=d;closest=p}
 }
 r.recall139=r.t+7;
 if(min<95)return;
 const a=angle(r,closest);
 for(let j=0;j<12;j++){
  const ray=a+Math.ceil(j/2)*(j%2?-1:1)*Math.PI/6;
  const p=point(r,ray,112);
  if([30,59,88,112].some(k=>{const type=terrain92.probe(point(r,ray,k),15);return type<0||type===3}))continue;
  Object.assign(closest,p);
  fx('wave',closest,'#8bffe2',72,.6);
  fx('num',closest,'#91ffdf',18,1,0,{text:'收旗'});r.ui=0;return
 }
}
function flagGuide139(r,q){
 const n=Math.max(0,q.flags-r.flags89);
 if(!r.drops89.length)return '还差 '+n+' 面 · 追随红箭头击败旗卫';
 return '还差 '+n+' 面 · 沿青色箭头收旗'+(r.recall139>r.t?' · '+Math.ceil(r.recall139-r.t)+' 秒后引旗':'')
}

function objectives84(r,dt){
 if(mode===3)return false;
 if(mode===1){
  if(r.bosses>=lordTarget(vow===3?4:2,r)&&!r.lordQueue){finish(true);return true}
  if(vow===1&&r.t>=65){r.failed='挑战超时';finish(false);return true}
  return false;
 }
 if(mode===2){if(r.boon&&!tideCooldown(r)){endlessChoice();return true}return false}
 const q=currentQ();r.time=r.t;
 if(r.mark&&!r.mark.guard&&dist(r,r.mark)<r.mark.size){
  r.marks++;fx('wave',r,'#ffd365',90,.52,0,{spread:Math.PI});playSfx('card');aimMark(r)
 }
 for(let j=r.drops89.length-1;j>=0;j--){
  const p=r.drops89[j];if(dist(r,p)>69)continue;
  r.drops89.splice(j,1);r.flags89++;r.recall139=r.t+7;r.ui=0;
  r.hp=Math.min(r.max,r.hp+Math.round(r.max*.12));r.xp+=8+Math.min(36,Math.floor(r.round87/5));
  fx('num',r,'#9fffe3',21,.7,0,{text:'夺旗 '+r.flags89+' · 回春'});playSfx('card')
 }
 const last=r.round87===q.waves;
 if(!last&&r.t<r.next90)return false;
 if(last&&(r.lordQueue||r.bosses<lordTarget(q.leaders,r)||r.t-r.waveStart89<5&&!tally89(r,q)))return false;
 if(r.cleared89<r.round87){
  r.cleared89=r.round87;r.ui=0;
  if(r.waveHits89===r.hits)r.clean89++;
  if(r.best89>=10)r.combos89++;
  if(r.fast90>=15)r.swift89++;
 }
 if(last){
  if(tally89(r,q)){finish(true);return true}
  recallFlag139(r,q);
  const missing=[q.key,q.aux].find(k=>['clean89','combos89','rush89'].includes(k)&&r[k]<(k===q.key?q.max:q.need));
  if(missing){r.failed=goalNames[missing]+'未达标';finish(false);return true}
  return false;
 }
 nextWave87(r);
 return false;
}
function flagArt89(x,y,t){
 ctx.save();ctx.translate(x,y);
 const top=-42+Math.sin(t*4)*3;
 path([0,0,0,top-6],'#ffe7a5',3);
 path([1,top,33,top+4,23,top+12,32,top+19,1,top+16],'#09243c');
 path([2,top+1,29,top+5,19,top+12,27,top+17,2,top+15],'#4eeacb');
 path([12,top+3,17,top+9,12,top+14,7,top+8],'#183341');circle(0,top-5,3,'#fff9ba');
 ctx.restore()
}
function flagsOnMap89(r){
 let best=null,d=Infinity;
 for(const p of r.drops89){
  const gap=dist(p,r);
  if(gap<d){d=gap;best=p}
  circle(p.x,p.y,54,'#38ead832');circle(p.x,p.y,45+5*Math.sin(r.t*4),'#62ffe8',2);
  flagArt89(p.x,p.y+12,r.t)
 }
 if(best&&d>76){
  ctx.save();ctx.translate(r.x,r.y);ctx.rotate(angle(r,best));ctx.translate(Math.min(118,d*.75),0);
  path([-9,-12,17,0,-9,12,-2,0],'#42ffe2');path([-2,-5,9,0,-2,5,1,0],'#fff9d6');ctx.restore();
 }
 const guard=r.enemies.find(b=>b.standard89);
 if(!best&&guard&&dist(r,guard)>Math.min(W,H)*.45){
  ctx.save();ctx.translate(r.x,r.y);ctx.rotate(angle(r,guard));ctx.translate(142,0);path([-8,-9,12,0,-8,9,-3,0],'#ff8a78');ctx.restore()
 }
}
function beacon(r){
 const m=r.mark;if(!m)return;
 const a=angle(r,m),d=dist(r,m),p=point(r,a,Math.min(d,Math.min(W,H)*.33));
 ctx.save();ctx.translate(m.x,m.y);
 const gold='#ffe69b';
 circle(0,0,m.size,'#ffb13d3a');circle(0,0,m.size,gold,3);circle(0,0,m.size-6,'#ffbc69',1);
 if(!m.guard){
  ctx.translate(0,Math.sin(r.t*4)*5);
  circle(0,0,21,'#ed4934');circle(0,0,15,'#ff9b45');circle(0,0,10,'#fff4bc');
  path([-10,-21,10,-21,10,-17,-10,-17],gold);path([0,18,0,31],gold,4);
 }
 ctx.restore();
 if(d>m.size){
  ctx.save();ctx.translate(r.x,r.y);ctx.rotate(a);ctx.translate(Math.max(58,Math.min(dist(r,p)-45,92)),0);path([-5,-10,16,0,-5,10,0,0],gold);ctx.restore();
 }
}
const boons=[['赤刃','伤害倍率 +0.15'],['灵甲','生命上限 +40，恢复全部生命'],['踏风','移速 +12%，闪身冷却缩短 10%，最低 8 秒'],['星芒','攻击速度 +16%'],['神佑','受到伤害 −12%'],['无涯','绝技充能额外加快']];
function endlessChoice(saved){
 const r=run;r.boon=false;
 const options=saved||shuffle(boons.map((_,i)=>i).filter(i=>!(i===2&&r.speed>=445&&dashCooldown89(r)<=8||i===3&&r.rate>=3.2||i===4&&r.armor<=.32||i===5&&r.extraCharge>=14))).slice(0,3);
 if(r.simpleTide&&!saved&&!r.paused){
  const i=bestTide(options,i=>[7,r.hp*2<r.max?14:5,4,7,6,4][i]+(i===4&&r.armor>.8?3:0));
  setBoon(i);tideNote(r,'无尽 · '+boons[i][0]);return
 }
 freeze();
 modal(`<small>无尽　/　击破第 ${r.bosses} 位首领</small><h2>选择一项强化</h2><p>强化持续到本局结束。下一位首领为${bosses[nextLordTide(r)]}。</p><div class="picks">${options.map(i=>button('boon:'+i,`<img alt="" src="ink/dragon_${i+1}.webp"><div><b>${boons[i][0]}</b><small>${boons[i][1]}</small></div>`)).join('')}</div>`);
}
function setBoon(n){
 const r=run;
 if(n===0)r.power+=.15;
 if(n===1){r.max+=40;r.hp=r.max}
 if(n===2){r.speed=Math.max(r.speed,Math.min(445,r.speed*1.12));r.dashRate*=.9}
 if(n===3)r.rate=Math.min(3.2,r.rate*1.16);
 if(n===4)r.armor=Math.max(.32,r.armor*.88);
 if(n===5)r.extraCharge=Math.min(14,r.extraCharge+2.5);
 r.inv=Math.max(r.inv,1.5);if(r.paused)resume();
}
const legend92='<p><b style="color:#ff9671">◆ 赤金黑边 · 敌方</b>　侧移躲开预警，借墙挡弹。红圈合拢时离开。<br><b style="color:#86efff">✦ 蓝紫光带 · 己方</b>　可以穿过掩体。白点是受击中心。移动擦身避弹 4 次回复 5 点生命，间隔至少 0.42 秒。每波开始时恢复 6 点，上一波无伤则恢复 15 点（首波除外）。</p>';
const tideRules='<p>选将或暂停时可切换「手选版」「化简版」。化简版自动配武器、进化、修习千机术，代选奇遇、刻印、免费遗珍、试炼和无尽强化。</p><p>每 10 级的天命进阶、九渡选路和交易仍由你决定。自动选择不消耗刷新、存点或货币。暂停可查最近六次选择。</p><p>升到 2、3、4、5 级分别需要 20、34、51、130 点经验。升级至少间隔 4 秒，超出门槛的经验会保留。</p><p>升到尾数为 5 的等级时额外提高门槛，整十级进一步提高并自选进阶。50 级后每级常规增量为 142 点，关口另计。</p><p>每次首领战改为两将接力。开阵将先出，击败后守关将登场。图鉴可查 60 位首领和各自招式。</p><p>看准弧线和折返弹，侧移避开连弩。空心红环的中央安全，注意随后引爆的内圈。</p><p>基础首波增援 132、154、204、282 名，另有常驻游兵 407 至 792 名。后期按同屏余量安排增援。破阵横移避开截路线，修罗进入青扇，无间第一击后折返躲第二击。</p>'+legend92+'<p>方向键或拖动走位。点左键或轻触战场空地可快速出招，依次尝试绝技、战技、秘技，每次只放一招。右键沿移动方向闪身。拖动不会误放技能。仍可用技能按钮逐个施放。</p>'+'<p>秘技 · 每位英雄都有专属第四招，点击紫色按钮或按 R 释放。天劫 · 三门绝式自动出招，击杀、闪身、秘技与绝技能蓄势。首次 8 点、此后每 24 点势引动 6 秒天威。击败前六名星使各得一印，同类至多两重。选原阵可关闭天劫。</p>'+'<p>敌军逐波增强。常驻游兵被击败后自动补充。每 20 级自动扩一栏，孤锋从一栏起步。高等级、技能和额外装备会提高新敌人的生命和攻击。开局已有先锋、预判冲锋和封路，随后更多杂兵也会加入包抄、冲锋与合围。第 6 波起少量精锐混入，80 波后大批精锐出阵，100 波首领齐射。每 20 波敌人额外增加基础生命 28%、攻击 18%，移速也会跃升。千机术从 3 级起每 3 级获得一点。手选版可三选一或存点，暂停可补学。学会后自动施法。可放弃本次选择，保留升级成长。每局最多使用 3 张复活卡。</p>'+`<p>每位英雄有独立主武器、战技和绝技。战技开局可用，冷却结束且主武器再命中 3 次即可重用。绝技需主武器命中 5 次并充满，最短间隔 9 秒。每 0.4 秒至多计一次，技能击杀不回能。暂停可查技能说明。</p><p>常驻游兵持续补充。易、中、难委托分别迎战 80、140、288 波怪潮，间隔 9、8、7 秒。前后两波可重叠。完成双目标、夺旗并击败全部首领即可获胜。每 5 波有旗卫，沿青色箭头靠近掉落的旗帜，夺旗可恢复 12% 生命并获得经验。常规委托每 20 波、讨伐每 10 波及最终波各迎战两位首领。旧档已登场的首领按原数结算。每波自动保存，暂停、切后台时补存。任务、闯关和无尽均可跨设备续战。登录云账号后请等到「云端已存」再换设备。战册优先同步最近战局，过多的旧档留在原机。阵亡、放弃或结算会清除本局存档。</p><p>相邻同阶等值光玉自动四合一，依次为蓝、紫、橙、红，分别计 1、4、16、64 枚。白色十字代表额外回血。合成后经验、治疗与拾玉进度不变。</p><p>闯关与无尽保留 12 秒一轮。前两波按英雄配置小怪。</p><p>按住屏幕任意位置拖动移动。自动瞄准，点「闪身」冲刺，冷却 11 秒，最低 8 秒。近战要靠近敌人。持续用主武器命中、击败敌人为绝技充能。每 25 连斩吸取全场光玉。</p><p>靠近经验玉升级。手选版可三选一，连续选择会错开出现。开局四个副武器位，每局两次刷新机会。汲能与守护只在装备期间生效。红圈是危险区，首领半血后会变招。</p><p>行装可切换 5 种画风、2 种战斗形象与 6 种流派。等级 3、6、9 可进化主武器。16 秒起触发奇遇。画面上方显示首领血量，场外箭头指向首领。</p><p>委托榜有 540 项任务。守阵站进金圈可减伤 12%，巡游要沿金色箭头点亮灯笼。三档均须达成双目标与夺旗要求。任务获胜按易中难获得 8、13、18 元宝。闯关常规胜利 +12，额外挑战胜利 +18。无尽每击败一位首领取一次强化，阵亡或撤离每位首领 +4 元宝，上限 24。满槽时可指定替换，旧装备的属性会一起移除。</p>`;

const styles=['青绿丹彩','朱砂泼墨','幻彩霓虹','鎏金夜','素纸淡墨'];
const outfits=['灵动战装','鎏金战装'];
const paths=[
 ['游侠','均衡开局，闪身留下剑气'],
 ['风行','移动 +25%，闪身冷却 8 秒，生命 −15%'],
 ['铁壁','生命 +65%，受到的伤害降低 20%，移动 −15%'],
 ['烈焰','伤害 +40%，生命 −25%'],
 ['聚宝','拾取范围翻倍，经验 +35%，初始攻击 −15%'],
 ['天机','开局多一件随机神品武器，敌人也更强']
];
let decor=0,outfit=0,route=0;
function stylePanel(){
 modal(`<div class="row label"><h2>行装与画风</h2>${button('dismiss','完成','gold')}</div>
 <p>画卷</p><div class="swatches">${styles.map((s,i)=>button('style:'+i,s,(decor===i?'on ':'')+'s'+i)).join('')}</div>
 <p>战斗形象</p><div class="row tabs">${outfits.map((s,i)=>button('outfit:'+i,s,i===outfit?'on':'')).join('')}</div>
 <p>开局流派</p><div class="paths">${paths.map(([s,txt],i)=>button('path:'+i,`<b>${s}</b><small>${txt}</small>`,i===route?'on':'')).join('')}</div>`,'big');
}
const gifts=[
 ['天雷','每 3 秒落雷，轰击附近敌群'],
 ['护心','每 10 秒恢复 12 生命'],
 ['游龙','闪身向八方射出飞刃'],
 ['雁归','每 8 秒吸取全场光玉'],
 ['伏魔','对首领伤害 +60%'],
 ['流星','立刻获得一件神品副武器'],
 ['月华','所有武器攻击速度 +25%'],
 ['飞花','每 12 杀释放花雨，冷却 0.55 秒'],
 ['藏锋','武器伤害 +28%'],
 ['长生','最大生命和当前生命各 +50']
];
function eventChoice(saved){
 const r=run;if(!saved)r.eventAt+=36;
 const options=saved||shuffle(gifts.map((_,i)=>i).filter(i=>!r.gifts.includes(i)&&!(mode===1&&vow===2&&i===5))).slice(0,3);
 if(r.simpleTide&&!saved&&!r.paused){
  const i=bestTide(options,i=>[6,4,3,4,7,9,7,8,8,4][i]+(r.hp*2<r.max&&[1,9].includes(i)?9:0)-
    (i===6&&r.rate>=3.1||i===5&&r.arms.length>=Weapons89.cap(r)?10:0));
  gift(i);tideNote(r,'奇遇 · '+gifts[i][0]);return
 }
 freeze();
 modal(`<small>山海奇遇　·　${scenes[scene]}</small><h2>云中来客</h2><p>选一枚祝印，效果持续至本局结束。</p><div class="picks">${options.map(i=>button('gift:'+i,`<img alt="" src="ink/dragon_${i+1}.webp"><div><b>${gifts[i][0]}</b><small>${gifts[i][1]}</small></div>`)).join('')}</div>`);
}
function gift(i){
 const r=run;r.gifts.push(i);
 if(i===5){
  const w=item(4000+Math.floor(rand()*1000)+5000*Math.floor(rand()*10));
  if(r.simpleTide&&!r.paused)tideNewArm(r,[w]);else equip(w)
 }
 if(i===6)r.rate=Math.min(3.2,r.rate*1.25);
 if(i===8)r.power*=1.28;
 if(i===9){r.max+=50;r.hp+=50}
 r.inv=Math.max(.8,r.inv);if(r.paused)resume();
}
function nova(){
 const r=run;
 for(let j=0;j<12;j++)r.shots.push({x:r.x,y:r.y,w:r.arms[0],a:j*TAU/12,v:420,life:.92,max:.92,pierce:4,rad:11,hit:new Set(),n:30,off:0});
}
function equip(w){
 if(run.solo89&&Weapons89.cap(run)===1){run.power*=1.25;return}
 const r=run;let old;
 if(r.arms.length>=Weapons89.cap(r)){
   old=r.arms.splice(r.slot,1)[0];
   if(old.k===3)r.range-=30;
   if(old.k===4&&w.k!==4){r.max-=24;r.hp=Math.min(r.hp,r.max)}
   r.slot=1;
 }
 r.arms.push({...w,wait:0,count:0,color:w.color||roster[w.i].color});
 if(w.k===3)r.range+=30;
 if(w.k===4&&old?.k!==4){r.max+=24;r.hp+=24}
}
function evolve(id){
 const r=run,m=r.arms[0];r.evo.push(id);
 if(id===0){m.dmg*=1.46;m.e=0}
 if(id===1){m.cd*=.7;m.e=2}
 if(id===2){m.k=2;m.e=5;m.dmg*=1.3}
 m.name+=' · '+['焚天','惊雷','生息'][id];
 r.hp=Math.min(r.max,r.hp+12);r.inv=Math.max(r.inv,.45);r.ui=0;if(r.paused)resume();
}
function blessings(dt){
 const r=run;
 r.cycle-=dt;
 if(r.cycle<=0){
  r.cycle=1;r.beat++;
  if(r.gifts.includes(0)&&r.beat%3===0&&r.enemies.length){
   const b=choose(r.enemies);warn(b,122,.26,96,r.arms[0]);fx('spark',b,'#ffee88',H,.36,-Math.PI/2);
  }
  if(r.gifts.includes(1)&&r.beat%10===0)r.hp=Math.min(r.max,r.hp+12);
  if(r.gifts.includes(3)&&r.beat%8===0)r.orbs.forEach(o=>o.pull=true);
 }
 if(!tideCooldown(r)&&r.t>=r.eventAt&&r.gifts.length<gifts.length-(mode===1&&vow===2?1:0))eventChoice();
}

// 天劫 · 杀敌蓄势，天将破阵。局内数值沿用委托的原始存档，特效只保留在当前帧队列。
const divineArts=[
 ['万剑归宗','穿阵','向最近目标贯出一排飞剑，直线穿透。天威时改为交叉剑阵。','#9ef8ec',6],
 ['九霄雷引','连锁','雷霆在相邻敌军间跳跃。天威时落雷定身，顺带打散弹幕。','#ccb3ff',16],
 ['赤莲天火','焚野','锁定一群敌人，落下持续灼烧的火莲。天威时在身前追加火阵。','#ffaf6d',12],
 ['原阵','经典','保留原有敌阵与装备规则，不召唤天将。','#e4dbc3',22]
];
const divineMarks=[
 ['追魂','第三次出招追加另一门绝式。第二重再追击一次。',18],
 ['化劫','闪身后在起点留下雷池，清除附近敌弹。第二重提高范围并回复体力。',20],
 ['回天','引动天威时回血并缩短战技等待。第二重额外激发一次主武器。',11],
 ['寒锋','绝式附加冰缓。第二重对受寒目标有斩杀效果，天将与首领除外。',8],
 ['踏云','每击破十敌，闪身冷却缩短两秒。第二重会再迸发一圈剑气。',4],
 ['烁金','击破精英时全场吸玉，暴涨绝技能量。第二重清空敌弹并释放冲击波。',23]
];
const generals=['破军星使','焚天星使','锁魂星使'];
const divineChosen=()=>[0,1,2,3].includes(data().divine)?data().divine:0;
function divineDeck(){
 const index=divineChosen(),a=divineArts[index];
 return '<div class="skyline99"><div><b>天劫</b><small> · '+a[1]+'</small>'+button('divineInfo','招式录 ›')+'</div><nav>'+divineArts.map(([s,_,__,c,id],i)=>'<button type="button" data-do="divine:'+i+'" aria-pressed="'+(index===i)+'" style="--t:'+c+'">'+WSSLand88.icon(id)+'<span>'+s+'</span></button>').join('')+'</nav></div>'
}
function divineGuide(){
 modal('<small>鹤影潮生　/　天劫篇</small><h2>破阵引天威</h2><p>自动施放一门绝式。首次积满 8 点势激发 6 秒天威，此后每 24 点势再爆发。击杀蓄 1 点，十连斩后每三斩多 1 点，闪身和秘技各 3 点，绝技 6 点。</p>'+divineArts.slice(0,3).map(a=>'<p><b style="color:'+a[3]+'">'+a[0]+'</b>　'+a[2]+'</p>').join('')+'<p>星使轮番带阵入场。破军留缺口，焚天封走位，锁魂召护卫。击破后从三枚刻印中选一枚，最多六枚，同类可叠两重。旧版续战沿用原阵。</p>'+button('dismiss','返回选将','gold wide'),'guideSky99')
}
function initDivine(r,saved){
 const kind=saved?(Number.isInteger(saved.art99)?saved.art99:3):divineChosen();
 Object.assign(r,{art99:kind>=0&&kind<3?kind:3,skyFX:[],skyPools:[],skyGeneral:null});
 for(const [k,v] of Object.entries({spirit99:0,burst99:0,until99:0,artAt99:.55,casts99:0,fallen99:0,eliteAt99:7,eliteNo99:0,stamp99:0,pick99:false,hit99:0,blink99:0,glory99:0})){
  if(r[k]==null)r[k]=v
 }
 if(saved&&r.art99!==3)r.skyGeneral=r.enemies.find(b=>b.lord99&&b.hp>0)||null
}
const seal99=(r,i)=>Math.floor(r.stamp99/3**i)%3;
function offer99(r,saved){
 const list=[];
 for(let i=0;i<6;i++)if(seal99(r,i)<2)list.push(i);
 if(!list.length){r.pick99=false;return}
 r.options99=saved||shuffle(list).slice(0,3);
 if(r.simpleTide&&!saved&&!r.paused){
  const i=bestTide(r.options99,i=>[6,3,r.hp*2<r.max?10:4,6,5,5][i]+seal99(r,i));
  tideMark(r,i);tideNote(r,'刻印 · '+divineMarks[i][0]);return
 }
 freeze();
 modal('<small>星使伏诛　/　天劫刻印　'+Math.min(6,r.fallen99)+' · 六</small><h2>取一印，续此战</h2><div class="choiceSky99">'+r.options99.map(i=>button('insight:'+i,WSSLand88.icon(divineMarks[i][2])+'<span><b>'+divineMarks[i][0]+' · '+(seal99(r,i)?'二重':'初刻')+'</b><small>'+divineMarks[i][1]+'</small></span>')).join('')+'</div><p>当前绝式　'+divineArts[r.art99][0]+'　·　天威 '+r.burst99+' 次</p>','skyPick99')
}
function skySelect(i){
 const r=run;
 if(!r?.paused||!r.pick99||!r.options99?.includes(i)||!sheet?.classList.contains('skyPick99')||seal99(r,i)>=2)return;
 tideMark(r,i);resume()
}
function skyCharge(r,amount){
 if(r.art99===3||r.t<r.until99)return;
 r.spirit99+=amount;
 if(r.spirit99<(r.burst99?24:8))return;
 r.burst99++;Journey109.action(r,5);r.spirit99=0;r.until99=r.t+6;r.artAt99=r.t;r.inv=Math.max(r.inv,.55);r.ui=0;
 const lv=seal99(r,2);
 if(lv){r.hp=Math.min(r.max,r.hp+Math.round(r.max*.13));r.qTime=Math.max(r.t,r.qTime-4);if(lv===2)r.arms[0].wait=0}
 for(const o of r.orbs)o.pull=true;
 playSfx('era');fx('pop90',r,divineArts[r.art99][3],26,1.15,0,{text:'天威 · '+divineArts[r.art99][0]})
}
function skyKill(r,b){
 if(r.art99===3)return;
 if(b.lord99){
  b.lord99=0;r.skyGeneral=null;r.fallen99++;r.eliteAt99=r.t+Math.max(14,22-r.fallen99);
  if(r.fallen99<=6)r.pick99=true;
  r.hp=Math.min(r.max,r.hp+Math.ceil(r.max*.09));
  r.charge=Math.min(100,r.charge+15+seal99(r,5)*22);r.inv=Math.max(.65,r.inv);
  if(seal99(r,5))for(const o of r.orbs)o.pull=true;
  if(seal99(r,5)===2){for(const shot of r.bullets)shot.life=0;r.blast99=true}
  fx('crown85',b,'#ffe990',176,.82);playSfx('heal')
 }
 if(r.kills%10===0&&seal99(r,4)){r.cool=Math.max(0,r.cool-2);if(seal99(r,4)===2)r.blast99=true}
 skyCharge(r,1+(r.chain>=10&&r.chain%3===0?1:0))
}
function skyFX(r,a){
 if(r.skyFX.length<(light91||r.eco90?18:42))r.skyFX.push({...a,born:r.t})
}
function pool99(r,p,radius,amp,kind=2){
 if(r.skyPools.length>=5)r.skyPools.shift();
 r.skyPools.push({x:p.x,y:p.y,radius,amp,kind,next:r.t,end:r.t+1.34})
}
function skyDash(r){
 if(r.art99===3)return;
 skyCharge(r,3);
 const lv=seal99(r,1);
 if(lv){pool99(r,r,lv===1?102:151,1.3,1);if(lv===2)r.hp=Math.min(r.max,r.hp+Math.ceil(r.max*.08))}
}
function nearest99(r,p,range,visited){
 let found=null,min=range*range;
 for(const b of r.enemies){
  if(b.hp<=0||visited?.has(b))continue;
  const d=(b.x-p.x)**2+(b.y-p.y)**2;
  if(d<min){min=d;found=b}
 }
 return found
}
function cut99(r,b,scale){
 if(b.hp<=0)return;
 const power=(15+Math.min(r.level,70)*1.45+Math.max(0,r.level-70)*.34+Math.min(85,r.round87*.35))*r.power;
 const ice=seal99(r,3),execute=ice===2&&b.chill88>r.t&&b.hp<b.max*.2&&!b.lord99&&!b.standard89&&!b.boss;
 if(ice)b.chill88=Math.max(r.t+1.8,b.chill88||0);
 const n=execute?b.hp:power*scale*(b.boss?.66:1);
 r.hit99+=Math.min(n,b.hp);damage(b,n,true)
}
function skyCast(r,kind,amp=1){
 const target=nearest99(r,r,485);if(!target)return;
 const active=r.t<r.until99;
 if(kind===0){
  const a=angle(r,target);
  for(const dir of active?[a,a+1.25,a-1.25]:[a]){
   const x=Math.cos(dir),y=Math.sin(dir),w=active?50:33;
   skyFX(r,{kind,dir,x:r.x,y:r.y,wide:active,duration:.32});
   let hit=0;
   for(const b of r.enemies){
    const dx=b.x-r.x,dy=b.y-r.y,t=dx*x+dy*y;
    if(b.hp>0&&t>=-8&&t<505&&Math.abs(dx*y-dy*x)<w+b.rad){cut99(r,b,1.7*amp);if(++hit===13)break}
   }
  }
 }else if(kind===1){
  const seen=new Set();let p=r,b=target;
  for(let i=0;b&&i<(active?10:5);i++){
   seen.add(b);skyFX(r,{kind,x:p.x,y:p.y,tx:b.x,ty:b.y,duration:.28});
   if(active&&!b.boss)b.freeze=Math.max(b.freeze||0,.6);
   cut99(r,b,amp*(i===0?1.6:1.05));p=b;b=nearest99(r,p,active?228:157,seen)
  }
  if(active)for(const bullet of r.bullets)if(dist(bullet,r)<123)bullet.life=0
 }else{
  pool99(r,target,active?121:94,amp);
  if(active)pool99(r,point(r,r.dir,64),90,amp*.75)
 }
}
function starGeneral99(r){
 const k=r.eliteNo99++%3,a=r.dir+.6+2.4*k,p=point(r,a,Math.min(260,Math.min(W,H)*.42));
 terrain92.probe(p,22,true);
 spawn(false,p,0,125+25*k+6);
 const b=r.skyGeneral=r.enemies.at(-1);
 b.lord99=k+1;b.max=b.hp=Math.round(b.hp*(4.6+Math.min(r.fallen99,7)*.65));b.rad=26;b.speed*=.83;b.cd=1.8;b.cast99=r.t+1.25;Journey109.reinforce(r,b);
 r.eliteAt99=r.t+36;fx('num',b,'#ffe79a',19,1,0,{text:generals[k]});
 const count=Math.min(16,7+r.fallen99,Math.max(0,armyCap101(r)+17-r.enemies.length));
 for(let j=0;j<count;j++){
  const pos=point(b,j*TAU/count,68);terrain92.probe(pos,12,true);spawn(false,pos,0,(j+3*k)%20);
  if(k===2)r.enemies.at(-1).ward99=r.eliteNo99
 }
}
function skyTick(r){
 if(r.art99===3)return;
 let general=r.skyGeneral;
 if(!general&&!r.lordQueue&&r.t>=r.eliteAt99&&r.enemies.length<=armyCap101(r)&&!r.enemies.some(b=>b.boss&&b.hp>0))starGeneral99(r);
 if(general&&general.hp>0&&r.t>=general.cast99&&general.freeze<=0){
  const a=angle(general,r);general.cast99=r.t+3.8;
  general.turnStar=(general.turnStar||0)+1;
  if(general.turnStar%2===0){
   if(general.lord99===1)tideSkirmish(general,a,general.turnStar,1);
   if(general.lord99===2)tideRing(r,138,64,1.14,10);
   if(general.lord99===3)for(const side of [-1,1])tideShot(general,a+side*.42,4,168,.77,9,-side,1)
  }else if(general.lord99===1){
   for(let j=1;j<12;j++)volley92(general,a+j*TAU/12,0,143,.88,8)
  }else if(general.lord99===2){
   for(let j=-1;j<=1;j++)warn(point(r,a+Math.PI/2,j*78),38,1.15+.18*Math.abs(j),10)
  }else{
   const guards=r.enemies.filter(b=>b.ward99===r.eliteNo99&&b.hp>0);
   if(guards.length){general.hp=Math.min(general.max,general.hp+general.max*.075);for(const v of guards)skyFX(r,{kind:1,x:v.x,y:v.y,tx:general.x,ty:general.y,duration:.46})}
   else general.freeze=1.25
  }
 }
 if(r.t>=r.artAt99){
  r.casts99++;r.artAt99=r.t+(r.t<r.until99?.32:.82);
  skyCast(r,r.art99);
  if(r.casts99%3===0)for(let i=1;i<=seal99(r,0);i++)skyCast(r,(r.art99+i)%3,.72)
 }
 if(r.blast99){
  r.blast99=false;skyFX(r,{kind:3,x:r.x,y:r.y,duration:.42});
  for(const b of r.enemies)if(b.hp>0&&dist(r,b)<175)cut99(r,b,1.35)
 }
 for(let j=r.skyPools.length-1;j>=0;j--){
  const p=r.skyPools[j];
  if(p.end<r.t){r.skyPools.splice(j,1);continue}
  if(p.next>r.t)continue;
  p.next=r.t+.32;
  if(p.kind===1)for(const s of r.bullets)if(dist(s,p)<p.radius)s.life=0;
  let hits=0;
  for(const b of r.enemies)if(b.hp>0&&dist(p,b)<p.radius+b.rad){
   cut99(r,b,.54*p.amp);if(++hits===16)break
  }
 }
 for(let i=r.skyFX.length-1;i>=0;i--)if(r.t>=r.skyFX[i].born+r.skyFX[i].duration)r.skyFX.splice(i,1)
}
function skyPaint(r){
 if(r.art99===3)return;
 const rich=!r.eco90&&!light91&&!WssMotion.reduced(),t=r.t,art=divineArts[r.art99];
 ctx.save();
 for(const p of r.skyPools){
  const c=divineArts[p.kind][3],rad=p.radius;
  ctx.save();ctx.translate(p.x,p.y);ctx.rotate(lacquer101.clock(t)*.83);lacquer101.petals(p,t);
  ctx.globalAlpha=(rich?.31:.48)+.13*Math.sin(lacquer101.clock(t)*8);
  circle(0,0,rad,c+'32');circle(0,0,rad,c,2);circle(0,0,rad*.87,c,1);
  for(let j=0;j<(rich?8:4);j++){
   ctx.rotate(TAU/(rich?8:4));
   ctx.beginPath();ctx.moveTo(0,0);ctx.quadraticCurveTo(rad*.4,-rad*.32,rad,0);
   ctx.quadraticCurveTo(rad*.32,rad*.44,0,0);ctx.fillStyle=c+'42';ctx.fill();ctx.strokeStyle=c;ctx.stroke()
  }
  ctx.restore()
 }
 if(t<r.until99){
  ctx.save();ctx.translate(r.x,r.y);ctx.rotate(lacquer101.clock(t));
  const c=art[3];circle(0,0,66,c+'88',1.5);
  for(let j=0;j<6;j++){
   ctx.rotate(TAU/6);ctx.strokeStyle=c;ctx.lineWidth=2.5;
   ctx.beginPath();ctx.arc(0,0,61,0,.64);ctx.stroke();
   path([56,0,66,-5,77,0,66,5],c);circle(66,0,2,'#fff')
  }
  ctx.restore()
 }
 for(const q of r.skyFX){
  const f=Math.min(1,(t-q.born)/q.duration);
  ctx.save();ctx.translate(q.x,q.y);ctx.globalAlpha=1-f*f;
  if(q.kind===0){
   ctx.rotate(q.dir);lacquer101.sword(q,f);
   const n=rich?(q.wide?2:1):0;
   for(let i=-n;i<=n;i++){
    const x=45+480*(1-(1-f)**3)-Math.abs(i)*21;
    ctx.save();ctx.translate(x,24*i);
    path([-x,0,-26,-7,24,0,-26,7],'#5dedd456');
    path([-69,0,-36,-4,32,0,-36,4],'#b9fff7');
    path([-53,-2,-30,-1,19,0,-35,2],'#fff');
    path([-43,-10,-35,0,-43,10,-30,0],'#ffca65');
    ctx.restore()
   }
  }else if(q.kind===1){
   const x=q.tx-q.x,y=q.ty-q.y,len=Math.hypot(x,y);
   ctx.rotate(Math.atan2(y,x));
   lacquer101.thunder(len,f);
   const pts=[0,0,len*.32,-7,len*.4,5,len*.58,-2,len*.76,9,len,0];
   path(pts,'#8247e49e',rich?10:5);path(pts,'#dfcbff',3);path(pts,'#fff',1);
   circle(len,0,4+f*17,'#f4d7ff',1.5)
  }else{circle(0,0,175*f,'#fff2b8',5-4*f);circle(0,0,135*f,'#82eae6',2)}
  ctx.restore()
 }
 ctx.restore()
}
function skyCrest(b,r){
 const c=['#ffd995','#ff9252','#c5b1ff'][b.lord99-1];
 ctx.save();ctx.translate(b.x,b.y);
 circle(0,0,35,'#210b1db3',4);
 ctx.beginPath();ctx.arc(0,0,35,-TAU/4,-TAU/4+TAU*Math.max(0,b.hp/b.max));ctx.strokeStyle=c;ctx.lineWidth=3.5;ctx.stroke();
 ctx.rotate(lacquer101.clock(r.t)*.88);
 for(let i=0;i<6;i++){ctx.rotate(TAU/6);path([36,-3,43,0,36,3],c)}
 ctx.restore()
}
function skyMeter(r){
 if(r.art99===3)return;
 const a=divineArts[r.art99],b=r.skyGeneral,hot=r.t<r.until99,bar=$('.skyBar99');
 if(!bar)return;
 const left=hot?r.until99-r.t:r.spirit99,cap=hot?6:r.burst99?24:8;
 const label=hot?'天威 '+left.toFixed(1)+' 秒':a[0]+' '+left+'/'+cap;
 const right=b?generals[b.lord99-1]+' '+Math.round(b.hp*100/b.max)+'%':r.eliteAt99-r.t<4&&r.t<r.eliteAt99?'星使将至':'破阵 '+r.fallen99;
 if(bar.firstElementChild.textContent!==label)bar.firstElementChild.textContent=label;
 if(bar.lastElementChild.textContent!==right)bar.lastElementChild.textContent=right;
 bar.style.setProperty('--fill99',Math.min(100,100*left/cap).toFixed(1)+'%');bar.classList.toggle('hot99',hot)
}
// 每名试用英雄独有的第四招。战技、绝技和秘技使用同一套命中特效，结算不依赖绘制帧数。
const secrets99=[
 ['爆星','向三处敌群投射焰弹，爆炸击杀返还冷却。',5],
 ['鹰眼','瞄准精英贯穿整条射线，标记沿途敌人。',5],
 ['风牢','将近敌卷向风眼，打断蓄力并浮空。',6],
 ['刃汐','六刃依次追击，优先刺穿有破绽的目标。',5],
 ['血潮','近身环斩叠三层流血，重创流血者。',5],
 ['鸦宴','召六只血鸦啄食敌人，回收生命。',6],
 ['狐灯','三团狐火择近追击，魅惑标记可触发溅射。',4],
 ['霜界','扇形冰雨，冻结已受寒的敌人。',5],
 ['绯舞','五把匕首落地回旋，击杀重置瞬步冷却。',6],
 ['棱镜','向目标投出分裂光束，沿线烙印并护身。',5],
 ['碎甲','拳劲二次迸发，震退近敌并标记护甲裂痕。',5],
 ['停摆','静止附近追兵与弹幕，回响再次轰击原地。',6],
 ['影杀','影刃交叉，稍后按损失生命追斩主目标。',5],
 ['霞刺','隐身避伤，向最近四敌投针并强化下一击。',5],
 ['圣裁','巨剑从天而降，斩杀残血杂兵并获减伤。',6],
 ['龙吟','震开近敌，命中越多闪身恢复越快。',4],
 ['断空','三段扩散剑浪，末段震晕并强化下一击。',5],
 ['花葬','在三敌脚下埋花，减速后延迟引爆。',5],
 ['幻锁','连缀五枚镜印，引爆旧印并留下新印。',5],
 ['海歌','潮水四次弹跳，回复自身并减速追兵。',6]
];
const sigils99=['M-14 6L-9 -9L0 -4L10 -12L14 3L4 12L-4 9Z M-7 -1L-3 2M8 -3L5 2M-3 6L3 5','M-16 0H16M0 -16V16M-10 -6V-10H-6M6 10H10V6M-4 0L0 -4L4 0L0 4Z','M-15 -5Q13 -16 13 -4Q13 5 -3 0Q-12 -2 -12 6Q-11 16 12 5','M-14 -12L-4 -5L0 12L-10 0Z M14 -12L4 -5L0 12L10 0Z','M-9 -13L9 13M-12 -4Q0 -3 3 -14L14 -7Q10 6 -8 7Z','M0 12L-14 -12L-4 -7L0 0L6 -9L14 -12Z M-9 4L0 9L10 3','M0 -14Q-21 6 0 14Q17 6 8 -9Q6 2 0 3Q-4 0 0 -14Z','M0 -15V15M-13 8L13 -8M-13 -8L13 8M-5 -10L0 -6L5 -10M-5 10L0 6L5 10','M-13 -14Q-10 3 13 11L3 1Z M13 -14Q8 5 -13 11L-4 -3Z','M0 -15L4 -4L15 0L4 4L0 15L-4 4L-15 0L-4 -4Z','M-12 -7L-5 -12H7L13 -6L10 8L0 14L-10 7Z M-6 -8V0M0 -9V0M6 -9V0M-9 5H5','M-11 -13H11L3 0L11 13H-11L-3 0Z M-7 -8H7M-5 9H5','M-14 -14L0 -6L13 -14L6 0L14 14L0 6L-14 14L-6 0Z','M-12 13L-4 -4L14 -14L4 5Z M-5 -5L5 5','M0 -15L4 -7V5H11V8H2V14H-2V8H-11V5H-4V-7Z','M-13 -10L-3 -5L9 -12L5 -5L14 1L4 2L0 13L-6 3L-12 0L-6 -2Z','M-10 12L-6 1L-9 -5L0 -4L6 -14L13 -12L7 0L2 1L3 6Z','M0 0C-22 -16 11 -20 0 0C16 -22 20 11 0 0C22 16 -11 20 0 0C-16 22 -20 -11 0 0','M0 -15L9 -2L0 11L-9 -2Z M-14 -6L-9 8L0 14L9 8L14 -6','M-15 9Q-9 -9 4 -11Q14 -12 13 -2Q8 -9 3 0Q0 9 14 8Q1 16 -15 9Z'].map(d=>new Path2D(d));
function glyph99(r,p,z,size=62,dir=0,l=.54){
 const q=r.runes99;
 if(q.length>=(r.eco90||light91?10:26))q.shift();
 q.push({x:p.x,y:p.y,t:r.t,z,size,dir,l})
}
function castRune99(r,angle,size){
 glyph99(r,r,0,size,angle,.68);r.castAt=r.t;r.aim=angle
}
function secret99(deferred=null){
 const r=run;if(!r||!deferred&&(r.done||r.paused||r.nextR99>r.t))return;
 const i=r.f.i,k=secrets99[i],o=deferred?.cast.origin||{x:r.x,y:r.y},c=r.f.color;
 const near=(p,s,limit=16)=>r.enemies.filter(b=>b.hp>0&&dist(p,b)<s+b.rad).sort((b,d)=>dist(p,b)-dist(p,d)).slice(0,limit);
 const list=deferred?[]:near(o,515,160),main=deferred?deferred.cast.target:(i===1&&list.find(b=>b.lord99||b.boss))||list[0];
 const reach=[2,4,5,8,10,11,15].includes(i)?202:515;
 if(!deferred&&(!main||dist(o,main)>reach+main.rad)){fx('num',r,c,16,.58,0,{text:'靠近目标'});return}
 const cast=deferred?.cast||{i,secret:true,ult:false,origin:o,a:angle(o,main),d:0,target:main,p:{x:main.x,y:main.y},paid:new Map()};
 const {a,p,paid}=cast;
 const later=(delay,kind,arg)=>r.queue88.push({at:r.t+delay,cast,kind,arg});
 const wave=(p,s)=>glyph99(r,p,2,s,a,.46);
 const line=(from,to,w=12)=>glyph99(r,from,1,dist(from,to),angle(from,to),.34+w*.003);
 const stop=(b,d)=>{b.freeze=Math.max(b.freeze,b.boss?Math.min(.32,d):d);if(!b.boss)b.charge=b.wind85=0};
 const push=(b,a,n)=>{if(!b.boss){Object.assign(b,point(b,a,n));terrain92.probe(b,b.rad,true)}};
 function hit(b,amt){
  if(b.hp<=0)return false;
  const n=Math.min(amt*Math.min(3.6,Math.sqrt(r.power))*(1+.012*Math.min(r.level,55)),(b.boss?Math.min(300,b.max*.09):310)-(paid.get(b)||0));
  if(n<=0)return false;
  paid.set(b,(paid.get(b)||0)+n);r.dmgR99+=Math.min(n,b.hp);damage(b,n,true);
  if(paid.size<=10)glyph99(r,b,3,32,a,.32);
  return b.hp<=0
 }
 const beam=(p,a,len,w,n,fn)=>{line(p,point(p,a,len),w);for(const b of near(p,len,95)){
  const d=angle(p,b)-a;if(Math.cos(d)>0&&Math.abs(Math.sin(d))*dist(p,b)<w+b.rad){fn?.(b);hit(b,n)}
 }};
 const heal=n=>r.hp=Math.min(r.max,r.hp+n);
 if(deferred){
  switch(deferred.kind){
   case 'launch':{const v=deferred.arg;line(o,v);return}
   case 'explode':{const v=deferred.arg;wave(v,97);for(const b of near(v,97,10))if(hit(b,56))r.nextR99=Math.max(r.t+2,r.nextR99-.45);return}
   case 'eagle':{beam(o,a,615,29,129,b=>b.mark88=r.t+4);return}
   case 'blades':{const j=deferred.arg;const v=near(r,540),b=v.find(b=>b.mark88>r.t)||v[0];if(b){line(point(r,j*TAU/6,98),b);hit(b,b.mark88>r.t?90:51)};return}
   case 'lantern':{const j=deferred.arg;const b=nearest99(r,r,560);if(b){line(point(r,a+2*j,63),b);if(b.mark88>r.t){wave(b,116);for(const d of near(b,116,6))if(d!==b)hit(d,48)}hit(b,74)};return}
   case 'petal':{const v=deferred.arg;wave(v,109);for(const b of near(v,109))if(hit(b,65))r.qTime=r.t;return}
   case 'knuckle':{wave(p,178);for(const b of near(p,178)){push(b,angle(o,b),76);hit(b,79)};return}
   case 'echo':{wave(o,224);for(const b of near(o,224))hit(b,102);return}
   case 'shadow':{if(main.hp>0){line(r,main);hit(main,51+118*(1-main.hp/main.max))};return}
   case 'judgement':{wave(p,146);for(const b of near(p,146)){if(!b.boss&&!b.lord99&&!b.standard89&&b.hp<b.max*.32){r.dmgR99+=b.hp;damage(b,b.hp,true)}else hit(b,101)};return}
   case 'fracture':{const j=deferred.arg;beam(o,a,220+156*j,40+j*17,58,j===2?b=>stop(b,.85):null);if(j===2)r.boost88=r.t+3;return}
   case 'blossom':{const v=deferred.arg;wave(v,99);for(const d of near(v,99))hit(d,85);return}
  }
  return
 }
 r.nextR99=r.t+k[2];r.usage99++;pair139(r,2);r.ui=0;castRune99(r,a,111);r.special99=r.t;
 fx('pop90',r,c,24,.75,0,{text:k[0]});theatre94.emit(r,'cast',r,a);playSfx('card');
 switch(i){
 case 0:{
  const spots=[];
  for(const b of list)if(spots.every(v=>dist(v,b)>85)){spots.push({x:b.x,y:b.y});if(spots.length===3)break}
  for(let j=0;j<3;j++){const v=spots[j%spots.length];later(.12*j,'launch',v);later(.19+.12*j,'explode',v)}break
 }
 case 1:glyph99(r,p,0,51,a,.42);later(.28,'eagle');break;
 case 2:wave(p,185);for(const b of near(p,185)){push(b,angle(b,p),dist(b,p)*.68);stop(b,1.5);hit(b,72)}break;
 case 3:for(let j=0;j<6;j++)later(.08*j,'blades',j);break;
 case 4:wave(o,205);for(const b of near(o,205)){const stacks=b.bleedEnd88>r.t?b.bleeds88:0;b.bleeds88=Math.min(5,stacks+3);b.bleedEnd88=r.t+4;b.bleedTick88=r.t+.65;hit(b,69+21*stacks)}break;
 case 5:for(const b of list.slice(0,6)){line(b,o);hit(b,67);heal(Math.ceil(.023*r.max))}break;
 case 6:for(let j=0;j<3;j++)later(.18*j,'lantern',j);break;
 case 7:for(let j=-3;j<=3;j++)line(o,point(o,a+.23*j,540));for(const b of list)if(Math.cos(angle(o,b)-a)>.71){if(b.chill88>r.t)stop(b,1.55);b.chill88=r.t+3;hit(b,70)}break;
 case 8:for(let j=0;j<5;j++){const v=point(o,a+j*TAU/5,100);line(o,v);later(.1+.06*j,'petal',v)}break;
 case 9:beam(o,a,565,20,73,b=>b.mark88=r.t+3);for(const d of [-.8,.8])beam(p,a+d,280,22,54,b=>b.mark88=r.t+3);r.ward88=Math.max(r.t+2,r.ward88||0);break;
 case 10:line(o,p);wave(p,145);for(const b of near(p,145)){b.mark88=r.t+3;hit(b,56)}
  later(.26,'knuckle');break;
 case 11:wave(o,224);for(const b of near(o,224)){stop(b,1.85);hit(b,48)}for(const b of r.bullets)if(dist(o,b)<224)b.life=0;
  later(1.2,'echo');break;
 case 12:for(const d of [-.84,.84])beam(point(p,a+d,-178),a+d,356,24,63);
  later(.75,'shadow');break;
 case 13:r.inv=Math.max(1.25,r.inv);r.boost88=r.t+3;for(const b of list.slice(0,4)){line(o,b);hit(b,94)}break;
 case 14:line({x:p.x,y:p.y-306},p);r.ward88=Math.max(r.t+2.4,r.ward88||0);later(.25,'judgement');break;
 case 15:wave(o,205);for(const b of near(o,205)){push(b,angle(o,b),119);hit(b,78);r.cool=Math.max(0,r.cool-.6)}break;
 case 16:for(let j=0;j<3;j++)later(.17*j,'fracture',j);break;
 case 17:for(const b of list.slice(0,3)){const v={x:b.x,y:b.y};b.chill88=r.t+2;glyph99(r,v,0,48,0,.82);later(.67,'blossom',v)}break;
 case 18:{let prev=o;for(const b of list.slice(0,5)){line(prev,b);hit(b,b.sig88>r.t?150:68);b.sig88=r.t+5;prev=b}break}
 case 19:{let prev=o;for(const b of list.slice(0,4)){line(prev,b);b.chill88=r.t+3;hit(b,86);prev=b}line(prev,r);heal(Math.ceil(r.max*.1));break}
 }
 Journey109.action(r,2);
 skyCharge(r,3)
}
function report99(r){
 const seals=divineMarks.map(([n],i)=>seal99(r,i)?n+'×'+seal99(r,i):'').filter(Boolean).join(' · ');
 return '<p class="skyReport99">秘技 · '+secrets99[r.f.i][0]+' '+r.usage99+' 次　伤害 '+Math.round(r.dmgR99)+(r.art99===3?'':'<br>'+divineArts[r.art99][0]+' · 天威 '+r.burst99+' 次 · 破阵 '+r.fallen99+' · 伤害 '+Math.round(r.hit99)+(seals?'<br>'+seals:''))+'</p>'
}
function rMeter99(r){
 const b=$('.secret99'),[name,,cd]=secrets99[r.f.i],left=Math.max(0,r.nextR99-r.t),s=left?(left<=1?(Math.ceil(left*10)/10).toFixed(1):Math.ceil(left))+'秒':'释放';
 if(b.dataset.state!==s){b.dataset.state=s;b.disabled=left>0;b.innerHTML=name+'<small>'+s+'</small>'}
 b.style.setProperty('--power',(360*(1-left/cd))+'deg')
}
// Heroes share timing with their existing hit records, never a second simulation.
const elements101=(()=>{
 const {sin,cos,min,max,abs}=Math;
 const hue=['#ff8954','#81d9ff','#88ffed','#92d7ff','#ff5849','#fb4184','#fb93ff','#74ddff','#ff5478','#ffdb70','#ff984f','#54ffd7','#ba8aff','#bdff60','#ffda7d','#ffba65','#61ffcb','#ff9ed7','#ce96ff','#46e6ff'];
 const core=['#ffd171','#f5fffc','#bcffff','#ffffff','#ffb682','#ff9eb0','#62fcff','#d0ffff','#ffd98e','#fffcd0','#ffe390','#e3fffb','#e9c4ff','#ffda75','#fffedd','#fffaad','#bfffdf','#fff5e7','#ffecb9','#d2ffff'];
 const drop=new Path2D('M-14 0Q-4 -1 0 -5C9 -13 14 9 1 6Q-8 0 -14 0Z');
 const blade=new Path2D('M-30 -1L-9 -5L21 0L-9 5L-30 1L-19 0Z');
 const ash=new Path2D('M-21 1Q-11 -1 -13 -6Q-8 -4 -8 -2Q-4 -7 1 -7C14 -5 13 8 1 8Q-3 9 -8 5L-5 5Q-11 1 -21 1Z');
 const flare=new Path2D('M-17 0 Q-2 -1 0 -10Q2 -2 22 0Q1 1 0 10Q-2 1 -17 0Z');
 const crane=new Path2D('M-17 4Q-12 -2 -3 0Q-9 -13 -19 -18Q1 -19 4 -6L13 -3L5 0Q-1 19 -18 14Q-12 11 -5 0Z');
 const tail=new Path2D('M-18 -3L-17 -9L-4 -6Q13 -6 20 0Q9 6 -4 6L-17 9L-18 3Z');
 const flowers=new Path2D('M0 0 Q-20 -5 -11 -13Q-5 -22 0 0Q6 -21 13 -13 Q20 -5 0 0Q21 6 13 13Q5 20 0 0Q-6 20 -12 13Q-20 5 0 0Z');
 const opacity=new Map();
 let i,h,c,t,low,used,still;
 function prepare(r){
  i=r.f.i;h=hue[i];c=core[i];t=r.t;used=0;still=WssMotion.reduced();low=still||light91||r.eco90
 }
 function shine(x,y,w,d){
  let glow=opacity.get(i);
  if(!glow){
   glow=document.createElement('canvas');glow.width=glow.height=96;
   const a=glow.getContext('2d'),g=a.createRadialGradient(48,48,0,48,48,48);
   g.addColorStop(0,'#fffee9ee');g.addColorStop(.12,c+'aa');g.addColorStop(.48,h+'65');g.addColorStop(1,h+'00');
   a.fillStyle=g;a.fillRect(0,0,96,96);opacity.set(i,glow)
  }
  ctx.drawImage(glow,x-w*.5,y-d*.5,w,d)
 }
 function token(shape,x,y,a,sx,sy,fill){
  ctx.save();ctx.translate(x,y);ctx.rotate(a);ctx.scale(sx,sy);ctx.fillStyle=fill;ctx.fill(shape);ctx.restore()
 }
 function spark(x,y,n,power){
  shine(x,y,n*2.8,n*1.6);
  token(flare,x,y,power,n/20,n/18,c);token(flare,x,y,-power,n/27,n/24,'#fff')
 }
 function arcs(r,f,width,dir,num){
  for(let j=0;j<num;j++){
   const a=dir+j*TAU/num,sz=r*(.92+.09*sin(j*2.7+f*3));
   ctx.beginPath();ctx.arc(0,0,sz,a,a+.61*TAU/num);ctx.arc(0,0,max(1,sz-width),a+.61*TAU/num,a,true);ctx.closePath();
   ctx.fillStyle=j%2?h+'99':c+'b0';ctx.fill();
   const x=sz*cos(a),y=sz*sin(a);token(flare,x,y,a+1.57,.8,.36,c)
  }
 }
 function discharge(len,f,phase){
  const sign=phase%2?1:-1;
  for(let j=0;j<2;j++){
   ctx.beginPath();ctx.moveTo(0,0);
   for(let u=1;u<9;u++){
    const y=(j===0?1:-1)*sign*(11+7*cos(phase+u*17.3))*sin(2.46*u+floorPhase(f)*.91);
    ctx.lineTo(len*u/9,y);
    if(u===6){ctx.lineTo(len*.77,y*2.1);ctx.lineTo(len*.85,y*1.72);ctx.moveTo(len*u/9,y)}
   }
   ctx.lineTo(len,0);ctx.strokeStyle=h+'66';ctx.lineWidth=7;ctx.stroke();ctx.strokeStyle=j?h:c;ctx.lineWidth=j?1:2;ctx.stroke()
  }
 }
 const floorPhase=f=>Math.floor(6*f);
 function beam(b,f,instant=false){
  if(low||!Number.isFinite(b.size)||b.size<4||used>=13)return false;
  used++;
  const length=b.size,u=instant?1:b.flight?f:min(1,f*(i===0?b.l/.19:i===14?b.l/.25:i===1?6:3.1)),x=length*u;
  const curve=(i===0||i===5||i===6||i===19)?min(54,length*.25):0;
  const y=-sin(Math.PI*u)*curve;
  const wide=i===9||i===14||i===16;
  ctx.save();ctx.rotate(b.dir);ctx.globalAlpha*=.94;
  if(i===10||i===11||i===18){discharge(x,f,i);spark(x,y,18,f);ctx.restore();return true}
  if(i===19||i===6||i===5){
   for(let j=-1;j<=1;j++){
    const z=sin(f*15+j)*18;
    ctx.beginPath();ctx.moveTo(0,0);ctx.bezierCurveTo(x*.31,z-curve,x*.72,-z-curve,x,y);
    ctx.lineWidth=j===0?8:1.8;ctx.strokeStyle=j===0?h+'89':c;ctx.stroke()
   }
  }else{
   ctx.beginPath();ctx.moveTo(0,0);ctx.quadraticCurveTo(x*.52,y*1.36,x,y);
   ctx.lineWidth=wide?23:11;ctx.strokeStyle=h+'3f';ctx.stroke();
   ctx.lineWidth=wide?10:4;ctx.strokeStyle=h;ctx.stroke();ctx.lineWidth=wide?4:1.55;ctx.strokeStyle='#fff';ctx.stroke()
  }
  if(i===1||i===17){
   for(let j=0;j<3;j++){const xx=x*(.15+.29*j);ctx.beginPath();ctx.ellipse(xx,0,3,11+sin(f*8+j)*3,0,0,TAU);ctx.lineWidth=1.3;ctx.strokeStyle=c;ctx.stroke()}
  }
  if(i===9||i===16){
   for(let j=0;j<2;j++)path([0,0,x*.32,j?13:-13,x,0],j?'#7cdfff76':'#ffe9a573')
  }
  if(i===12||i===13)path([0,0,x*.73,-8,x,0,x*.71,4],'#231239aa');
  const angle=curve?Math.atan2(-curve*Math.PI*cos(u*Math.PI),length):0;
  ctx.translate(x,y);ctx.rotate(angle);shine(0,0,84,44);
  if(i===0){
   token(ash,-19,0,0,1.7,1.14,h);token(tail,0,0,0,.93,1,'#1f2c57');token(tail,1,0,0,.84,.69,'#ff6095');
   path([14,0,3,-5,3,5],'#f2e6a8');circle(-4,0,2,'#fff')
  }else if(i===5){
   token(crane,0,0,0,1.2,.4+abs(sin(f*18)),'#1e102e');circle(5,-3,1.8,h)
  }else if(i===19||i===6){
   token(i===19?drop:ash,0,0,0,1.4,1.42,h);token(drop,0,0,0,.84,.77,c);
   for(let j=1;j<5;j++)circle(-j*8,9*sin(f*9+j),4-j*.7,j%2?h:c)
  }else if(i===17)token(flowers,0,0,f*4,.82,.82,h);
  else{
   const sc=i===14?2:i===1?.73:1;
   token(blade,0,0,0,sc,sc*1.6,h);token(blade,0,0,0,sc*.92,sc*.73,'#fff');
   if(i===14||i===7)path([-19*sc,-10*sc,-11*sc,0,-19*sc,10*sc,-7*sc,0],c)
  }
  ctx.restore();return true
 }
 function impact(b,f){
  if(low||used>=14)return false;
  used+=b.z===2?2:1;
  const big=b.z===2,size=b.size,rad=max(4,size*(1-(1-f)**3)),q=1-f;
  ctx.save();ctx.rotate(b.dir);
  if(big)arcs(rad,f,2+4*q,f*2,5);
  if(i===0||i===4||i===6){
   const scale=big?1.6:.88;
   for(let j=0;j<5;j++){
    const a=2.4*j,d=rad*(.19+.12*j),x=d*cos(a),y=d*sin(a)-f*f*16;
    token(ash,x,y,a,scale*q*1.44,scale*q,h+'ed');
    token(ash,x,y,a,scale*q,scale*q*.52,c)
   }
  }else if(i===7||i===3||i===13||i===16){
   ctx.rotate(.65*f);
   for(let j=0;j<6;j++){
    ctx.rotate(TAU/6);const x=rad*(.58+.2*(j%2));
    path([x*.36,0,x,-6,x+q*19,0,x,5],h);path([x*.36,0,x,-5,x+q*19,0],c)
   }
  }else if(i===19||i===2||i===15||i===8){
   arcs(rad*.84,f,3+f*6,5*f,3);
   if(i===19||i===2)for(let j=0;j<6;j++){
    const a=j*2.4+f*2,d=rad*(.61+j*.086);
    token(i===19?drop:blade,d*cos(a),d*sin(a),a+1.57,.41,.54,c)
   }
  }else if(i===11||i===18||i===10){
   for(let j=0;j<3;j++){ctx.rotate(2.094);discharge(rad*.94,f,j)}
  }else if(i===17||i===5){
   token(i===17?flowers:crane,0,-rad*.4,f*3,1.3,1.4,h);token(flowers,0,-rad*.4,f*4,.61,.65,c)
  }else{
   if(i===1){circle(0,0,rad,h,2);path([-rad,0,rad,0,0,0,0,-rad,0,rad],c,1)}
   const angle=i===14?1.57:i===12?-.75:.43;
   token(flare,0,0,angle,rad/14,1.45,h);token(flare,0,0,-angle,rad/20,.6,c)
  }
  spark(0,0,big?25:15,.33+f);ctx.restore();return true
 }
 function cast(b,f){
  if(low||b.size<65||used>=14)return;
  const d=24+f*22;
  ctx.save();ctx.rotate(b.dir);
  shine(d,0,80,64);token(flare,d,0,f*1.55,1.45,1,c);
  if(i===2||i===4||i===8||i===10||i===15||i===16)arcs(b.size*(.54+.41*f),f,4,-1.7+2.9*f,2);
  else if(i===11||i===18)discharge(d+12,f,i);
  else if(i===7||i===3||i===14||i===13){
   for(let j=-1;j<=1;j++)token(blade,d+16,j*21,f*.6+j*.4,.74,1,c)
  }else{
   for(let j=0;j<5;j++){
    const a=f*6+j*TAU/5,sz=d*1.17;
    token(i===19?drop:i===5?crane:i===17?flowers:ash,cos(a)*sz,sin(a)*sz,a+1.57,.66,.65,h)
   }
  }
  ctx.restore()
 }
 function traces(r){
  prepare(r);
  if(low)return;
  for(let j=r.fx.length-1;j>=0&&used<4;j--){
   const b=r.fx[j];if(!['ray','spark','beam','drain','rocket88','crystal88','wave'].includes(b.kind)||b.color!==r.f.color||b.life<=0||b.size<10)continue;
   const f=max(0,min(1,1-b.life/b.max));
   ctx.save();ctx.translate(b.x,b.y);ctx.globalAlpha=(1-f)*.77;
   if(b.kind==='wave'){ctx.rotate(b.a);arcs(b.size*(.6+f*.39),f,8,f*.9,3);used++}
   else beam({dir:b.a,size:b.size,l:b.max,flight:true},f,b.kind!=='rocket88'&&b.kind!=='crystal88');
   ctx.restore()
  }
 }
 return {traces,beam,impact,cast}
})();

function paintRunes99(r){
 elements101.traces(r);
 if(!r.runes99.length)return;
 const q=r.runes99,c=r.f.color,id=r.f.i,low=r.eco90||light91||WssMotion.reduced(),symbol=sigils99[id];
 for(let j=q.length-1;j>=0;j--){
  const b=q[j],f=(r.t-b.t)/b.l;
  if(f>=1){q.splice(j,1);continue}
  const rise=1-(1-f)**3,s=b.size;
  ctx.save();ctx.translate(b.x,b.y);ctx.lineJoin='round';ctx.globalAlpha=(1-f*f)*.94;
  const badge=(x,y,a,k)=>{
   ctx.save();ctx.translate(x,y);ctx.rotate(a);ctx.scale(k,k);
   ctx.fillStyle='#101534b0';ctx.fill(symbol);ctx.strokeStyle=c;ctx.lineWidth=4;ctx.stroke(symbol);
   ctx.strokeStyle='#fffde1';ctx.lineWidth=1.2;ctx.stroke(symbol);ctx.restore()
  };
  if(b.z===1){
   if(elements101.beam(b,f)){ctx.restore();continue}
   ctx.rotate(b.dir);
   const x=s*Math.min(1,f*2.45),d=f*Math.PI,curve=Math.sin(d)*([0,3,5,6,19].includes(id)?-38:0);
   ctx.beginPath();ctx.moveTo(0,0);ctx.quadraticCurveTo(x*.4,curve*1.4,x,curve);
   ctx.strokeStyle=c+'63';ctx.lineWidth=low?8:15;ctx.stroke();ctx.strokeStyle=c;ctx.lineWidth=6;ctx.stroke();ctx.strokeStyle='#fff';ctx.lineWidth=1.8;ctx.stroke();
   badge(x,curve,id===1?-b.dir:d,.95);
   if(!low)for(let i=0;i<7;i++){const u=(f+i/7)%1;circle(x*u,curve*u*(2-u)+Math.sin(i*18)*9,1+u*2,i%2?'#fff':c)}
  }else if(b.z===0){
   elements101.cast(b,f);
   const rad=s*(.68+.32*rise);
   if(!low&&s>60){
    const glow=ctx.createRadialGradient(0,0,rad*.37,0,0,rad*1.23);
    glow.addColorStop(0,c+'00');glow.addColorStop(.69,c+'66');glow.addColorStop(1,c+'00');
    circle(0,0,rad*1.23,glow);
    ctx.save();ctx.rotate(-f*1.7);
    for(let j=0;j<3;j++){
     ctx.rotate(TAU/3);ctx.beginPath();ctx.arc(0,0,rad*1.09,.06,1.48);
     ctx.strokeStyle=c;ctx.lineWidth=2;ctx.stroke();
     path([rad*1.09,-14,rad*1.14,0,rad*1.09,10,rad*1.04,0],'#fff4cd')
    }
    ctx.restore()
   }
   ctx.rotate(b.dir);circle(0,0,rad,c+'21');circle(0,0,rad,c,1.8);
   ctx.save();ctx.rotate(f*1.56);
   for(let n=0;n<6;n++){
    ctx.rotate(TAU/6);const a=rad*.9;ctx.beginPath();ctx.arc(0,0,a,0,.81);ctx.strokeStyle=n%2?c:'#fff4ce';ctx.lineWidth=3;ctx.stroke();
    path([a,-6,rad+11,0,a,6,a+2,0],c);
    if(!low){path([rad*.52,0,rad*.81,-6,rad*.78,0,rad*.81,6],c+'ab');circle(rad+11,0,2,'#fff')}
   }
   ctx.restore();ctx.rotate(-b.dir);badge(0,s>60?-rad:0,0,s>60?1.25:1)
  }else{
   if(elements101.impact(b,f)){ctx.restore();continue}
   const big=b.z===2,rad=rise*s,blades=low?5:big?14:7;
   if(big){circle(0,0,rad,c+'20');circle(0,0,rad,c,4);circle(0,0,rad*.83,'#fff6dc',1.6)}
   ctx.rotate(b.dir+rise*(id%2?1:-1));
   for(let n=0;n<blades;n++){
    ctx.rotate(TAU/blades);
    const l=rad*(n%2?.87:1),w=big?9:4;
    path([l*f,0,l*.85,-w,l+5,0,l*.82,w],c+'b0');
    path([l*(.45+.55*f),0,l*.81,-w*.26,l+3,0,l*.81,w*.26],'#fffbe6');
    if(big&&!low&&!(n%3))badge(l,0,f*3,.84)
   }
  }
  ctx.restore()
 }
}
// 化简版只从玩家当前能拿到的候选中选取，不消耗刷新、星砂、道具或以前存下的点数。
function tideChoiceBar(simple){
 return `<div class="tideChoice" role="group" aria-label="升级方式">
  <div>${['手选版','化简版'].map((s,i)=>`<button type="button" data-do="tideStyle:${i}" aria-pressed="${Boolean(i)===simple}">${s}</button>`).join('')}</div>
  <small>${simple?'自动成长，每 10 级自选进阶':'亲选强化，随时可切换'}</small>
 </div>`
}
function changeTideStyle(simple){
 if(owner!==account()||run&&(!run.paused||run.done||!sheet?.querySelector('[data-do="resume"]')))return;
 const el=$('.tideChoice');if(!el)return;
 PROFILE.twins83??={};PROFILE.twins83.simpleTide=simple;
 if(run){run.simpleTide=simple;run.ui=0}
 saveProfile();
 el.outerHTML=tideChoiceBar(simple);
 if(!run&&mode===3)preview();
 const focus=$('.tideChoice [aria-pressed="true"]');
 if(focus)focus.focus({preventScroll:true});
 if(run&&!run.lab89)checkpoint89(run,true)
}
function tideHistory(r){
 if(!r.flowLog?.length)return '';
 return '<details class="tideHistory"><summary>自动选择记录 · '+r.autoPicks+' 次</summary>'+
  r.flowLog.map(v=>'<div>'+esc(v)+'</div>').join('')+'</details>'
}
function tideNote(r,name){
 r.autoPicks=(r.autoPicks||0)+1;
 const log=r.flowLog??=[];
 log.unshift('Lv.'+r.level+'　'+name);if(log.length>6)log.pop();
 const el=$('.flowLog');
 if(el){el.textContent=log[0];el.hidden=false;r.noteEnd=r.t+2.3}
 r.ui=0
}
function bestTide(list,score){
 let pick=list[0],top=-Infinity;
 for(const v of list){const n=score(v);if(n>top){pick=v;top=n}}
 return pick
}
function tideArmValue(w,r){
 const damage=w.dmg*(w.form?.94:1)/Math.max(.12,w.cd);
 return 3*(w.r||0)+Math.log2(1+damage)+
  (w.k===4&&r.hp*2<r.max?3:0)+(w.k===3&&r.range<130?1:0)+
  ([0,2,5,7].includes(w.e)?1:0)+(w.e===5&&r.hp*2<r.max?3:0)
}
function tideNewArm(r,cards){
 const score=w=>tideArmValue(w,r),chosen=bestTide(cards,score);
 if(r.arms.length>=Weapons89.cap(r)){
  const weak=bestTide(r.arms.slice(1),w=>-score(w));
  if(!weak||score(chosen)<=score(weak)+.2)return false;
  r.slot=r.arms.indexOf(weak)
 }
 equip(chosen);return chosen
}
function tideLearn(r){
 if(!r.pending91)return;
 r.pending91=false;
 const options=Arts91.offer(r,rand);
 const id=bestTide(options,id=>{
  const {b,c,a}=Arts91.spec(id);
  const owned=r.learn91.find(z=>z.id===id);
  return (owned?(r.learn91.length<3?0:4):2)
   +([1,7,9,10,13,18,20,22].includes(b)?2:0)
   +([10,13,18].includes(b)&&r.hp*2<r.max?6:0)
   +([0,2,14].includes(a)?1:0)+(c===6&&r.moving?1:0)
 });
 if(id!=null&&Arts91.train(r,id))tideNote(r,Arts91.spec(id).name);
 r.offer91=null
}
function tideBoost(r){
 r.hp=Math.min(r.max,r.hp+grades89[r.rank].heal);
 r.power+=.016;r.rate=Math.max(r.rate,Math.min(2.5,r.rate+.035));r.inv=Math.max(r.inv,.45);r.ui=0
}
function tideSolo(r,n){
 if(n===0)r.power+=.4;
 if(n===1)r.rate=Math.min(3.2,r.rate*1.16);
 if(n===2){r.max+=22;r.hp+=22}
 r.hp=Math.min(r.max,r.hp+12);r.inv=Math.max(r.inv,1)
}
function tideAutoRise(r){
 if(r.level%3===0&&r.evo.length<3){
  const order=r.hp*2<r.max?[2,0,1]:r.arms[0].cd>.7?[1,0,2]:[0,1,2];
  const id=order.find(i=>!r.evo.includes(i));
  evolve(id);tideNote(r,'进化 · '+['焚天','惊雷','生息'][id])
 }else if(r.pending91){
  tideBoost(r)
 }else if(r.solo89&&Weapons89.cap(r)===1){
  const n=r.hp*2<r.max?2:r.rate<2.5&&r.level%2?1:0;
  tideSolo(r,n);tideNote(r,'孤锋 · '+['增伤','攻速','生命'][n])
 }else{
  const w=tideNewArm(r,rollLoot85(true));
  tideNote(r,w?'装备 · '+w.name:'保留装备 · 强化');
  tideBoost(r)
 }
 tideLearn(r)
}
function tideMark(r,i){
 r.stamp99+=3**i;r.options99=null;r.pick99=false;r.ui=0;r.inv=Math.max(1,r.inv);r.artAt99=r.t+.05
}
const tideGap=4;
function tideEarlyLevel(r){
 // 开局满经验时优先武器与进化，避免被奇遇和刻印连续挤后。
 return !r.simpleTide&&r.level<4&&r.xp>=r.need
}
function tideCooldown(r){
 return !r.simpleTide&&r.pickAfterTide>r.t
}
// Portrait clicks are resolved against the roster, independently of grid order.
// Save slots keep the historical zero-based fighter index.
function selectFighter136(i){
 const f=roster[i],grid=$('.heroes.cast');
 if(!f||!grid||!root.open||book!=='tide'||run||owner!==account())return;
 const name=esc(f.h.n);
 if(!allowed(f.h)){
  modal('<small>鹤影潮生　/　选将</small><h2>'+name+' · 已封将</h2><p>这位武将在天牢名单中。解封后也能在其他模式出战，其他武将的封将和保护设置不会改变。</p>'
   +'<p role="status" class="releaseNote136"></p><div class="row">'+button('dismiss','保留封将')+button('freeTide136:'+i,'解封并选用'+name,'gold')+'</div>','sealed136');
  return
 }
 if(!activeHero139(i)&&!window.Lab89?.battle)return purchase139(i);
 fighter=i;
 for(const btn of grid.querySelectorAll('[data-do^="fighter:"]')){
  const chosen=btn.dataset.do==='fighter:'+i;
  btn.classList.toggle('on',chosen);btn.setAttribute('aria-pressed',String(chosen))
 }
 preview()
}
function releaseFighter136(i){
 const f=roster[i];
 if(!f||run||owner!==account()||!sheet?.classList.contains('sealed136')||!sheet.querySelector('[data-do="freeTide136:'+i+'"]'))return;
 if(!allowed(f.h)&&!HeroPrison.releaseTide136(f.h.id)){
  $('.releaseNote136').textContent='解封未保存，请检查可用空间或重新进入选将。';return
 }
 clearSheet();
 if(!activeHero139(i)&&!window.Lab89?.battle){tideHome();purchase139(i);return}
 fighter=i;tideHome()
}
function rosterButton136({h,i},g){
 const sealed=!allowed(h),name=esc(h.n.replace('(符文)','')),s=G139.stats(g,i);
 const paid=!s.owned&&!window.Lab89?.battle,locked=sealed||paid;
 const badge=sealed?'<span class="lock136">封将</span>':paid?'<span class="tag139">'+crest139(3)+G139.price(i)+'</span>':s.mastery>1?'<span class="tag139 ready139">熟 '+s.mastery+'</span>':'';
 const b=button('fighter:'+i,portrait(h)+'<b>'+name+'</b>'+badge,sealed?'sealedHero136':paid?'conscript139':i===fighter?'on':'');
 return b.replace('<button ','<button aria-label="'+name+(sealed?'，已封将，点按解封':paid?'，招募 '+priceLabel139(i):'，已拥有')+'" aria-pressed="'+(i===fighter&&!locked)+'" data-tide-id="'+h.id+'" ')
}
// 鹤影潮生 · 潮汐战册。通用等级和单将精通都在开战时取样，续战只读取战内快照。
const G139=window.TideGrowth139,C139=window.TideCampaign139;
let volume139=0,profile139=null,quote139=null,pending139=null,busy139=false;
const activeVolume139=()=>mode===0||mode===1?volume139:0;
const growth139=()=>G139.read(PROFILE,STARTER_IDS);
const stages139=(c=volume139)=>c?(data().road139?.[c]?.stage||0):(data().stage||0);
const questTimes139=(c=volume139)=>c?(data().road139?.[c]?.times||{}):(data().records89||{});
const questWins139=(c=volume139)=>c?questTimes139(c):(data().records84||{});
const questCount139=(c=volume139)=>Object.keys(questWins139(c)).length;
const sealAt139=(i,c=volume139)=>((c?data().road139?.[c]?.seals:data().seals84)?.[i]||0);
const cleared139=(c=volume139)=>!!(stages139(c)||questCount139(c));
const unlocked139=(c,g=growth139())=>Number.isInteger(c)&&!!C139.books[c]&&(!c||cleared139(c)||stages139(c-1)>=6||questCount139(c-1)>=2||G139.stats(g,0).level>=3*c);
const activeHero139=i=>!!roster[i]&&!!growth139().heroes[i]?.owned;
const eligible139=i=>activeHero139(i)&&allowed(roster[i].h);
const questKey139=()=>activeVolume139()*540+mission;
const numbered139=i=>String(i+1).padStart(2,'0');
const shortName139=i=>esc(roster[i]?.h?.n.replace('(符文)','')||'');
const currentInfo139=()=>C139.info(activeVolume139(),mode,scene,mission,vow);
const ownedCount139=g=>g.heroes.reduce((n,h)=>n+Number(h.owned),0);
function check139(wallet=false,version=true){
 if(owner!==account()||profile139!==PROFILE||!canLog100()||!Credit89.check())return false;
 try{
  const disk=JSON.parse(localStorage.getItem('wanshisha_profile_v3')||'{}');
  if(version&&(disk.twins83?.growth139?.rev||0)!==(data().growth139?.rev||0))return false;
  if(wallet&&disk.yuanbao!==PROFILE.yuanbao)return false;
  const here=data().relay100?.pages||[],there=disk.twins83?.relay100?.pages||[];
  if(here.length!==there.length||here.some((v,k)=>v.key!==there[k]?.key||v.token!==there[k]?.token))return false;
  return true
 }catch{return false}
}
function save139(next,extra={},wallet=false){
 if(busy139||!check139(wallet))return false;
 busy139=true;
 try{
  if(!W81.persist({...extra,twins83:next},true))return false;
  if(wallet)updateTopHud();
  return true
 }finally{busy139=false}
}
function commit139(x,extra={},fields={}){
 if(!x.ok)return x.error;
 if(!save139({...data(),growth139:x.g,...fields},extra,'yuanbao' in extra))return '未能保存，请检查存储空间或重新进入最新存档。本次未扣费。';
 return ''
}
function init139(){
 profile139=PROFILE;volume139=0;pending139=quote139=null;
 const d=data(),g=growth139(),last=d.last139;
 if(!last&&!d.tide?.games&&!d.stage&&d.last84==null&&!d.relay100?.pages?.length&&!window.Lab89?.battle){mode=1;scene=0;vow=0}
 if(!d.growth139?.heroes&&!save139({...d,growth139:g}))showToast('当前进度未保存，请检查存档或可用空间');
 if(last&&unlocked139(last.c,g))volume139=last.c;
 if(last&&modes[last.mode]){
  mode=last.mode;
  if(quests[last.mission])mission=last.mission;
  if(vows[last.vow]&&mode===1)vow=last.vow;
  scene=mode===0?currentQ().land:mode===3?0:Math.min(mode===1?Math.min(29,stages139()):29,Number.isInteger(last.scene)?Math.max(0,last.scene):0);
  rankFilter=currentQ().rank
 }
 fighter=eligible139(last?.fighter)?last.fighter:roster.findIndex(f=>eligible139(f.i))
}
const view139=(i=fighter)=>({c:volume139,mode,mission,scene,vow,fighter:i});
function remember139(){
 if(book!=='tide'||run||owner!==account()||profile139!==PROFILE)return;
 const last139=view139();
 if(JSON.stringify(last139)===JSON.stringify(data().last139))return;
 save139({...data(),last139})
}
function apply139(r){
 const g=growth139(),s=G139.stats(g,fighter);
 pairInit139(r,g,fighter);
 r.power*=s.power;r.max*=s.hp;r.armor*=s.armor;
 Object.assign(r,{crew139:s.level,mastery139:s.mastery,boss139:s.boss,spell139:s.skill,heal139:s.heal,charge139:s.charge,dash139:s.dash});
 const seal=data().seal139;
 if(Number.isInteger(seal)&&relic139[seal]&&claimed139(seal))r.engraving139=seal+1;
 switch(r.engraving139){
  case 1:r.range+=70;break;
  case 2:r.speed*=1.12;break;
  case 6:r.charge=100;break;
  case 11:r.rolls+=3;break;
  case 15:r.rate*=1.12;break;
 }
}
// 二十枚卷印一次只携带一枚；规则由原有的击中、战技、拾玉、闪身事件驱动。
const relic139=[
 ['引玉','拾取半径增加 70 步'],['踏风','移动速度提高 12%'],['静雪','站定时受到的伤害降低 22%'],
 ['烽火','闪身后 3 秒，所有伤害提高 30%'],['归帆','每 40 杀，吸引场上所有光玉'],
 ['先声','开局绝技能量全满，仍需命中与冷却'],['织星','光玉提供的局内经验提高 18%'],
 ['虎踞','对 120 步内目标增伤 20%'],['破浪','对 160 步外目标增伤 24%'],
 ['听雨','连续 5 秒未受伤，战技与秘技等技能增伤 32%'],['重锻','开局额外获得 3 次武器刷新'],
 ['飞渡','每次使用战技，闪身冷却缩短 2 秒'],['冻潮','闪身冻结 145 步内普通敌人 1.5 秒'],
 ['惊雷','连斩达到 15，额外造成 22% 伤害'],['快弦','攻速提高 12%'],
 ['弦月','生命低于一半时受到的伤害降低 28%'],['清夜','绝技清除身边 240 步内敌弹'],
 ['百川','拾满 50 枚光玉时回复 5% 生命，每 5 秒一次'],['猎星','对先锋与首领增伤 25%'],
 ['逆鳞','首次受到致命伤时，保留 25% 生命并无敌 2 秒']
];
function stars139(c){return Object.keys(data().road139?.[c]?.stars||{}).length}
function claimed139(c){return stages139(c)>=3||questCount139(c)>0||stars139(c)>0}
function hits139(r,b,n,skill){
 if(r.pairUntil139>r.t)n=Duet139.outgoing(r,b,n,skill);
 if(b.boss)n*=r.boss139||1;
 if(skill)n*=r.spell139||1;
 switch(r.engraving139){
  case 4:if(r.dashes&&r.t-r.dashAt<3)n*=1.3;break;
  case 8:if(dist(r,b)<=120)n*=1.2;break;
  case 9:if(dist(r,b)>160)n*=1.24;break;
  case 10:if(skill&&r.t>=5&&r.t-r.hitAt>=5)n*=1.32;break;
  case 14:if(r.chain>=15&&r.chainEnd>r.t)n*=1.22;break;
  case 19:if(b.boss)n*=1.25;break
 }
 return r.volume139?C139.outgoing(r,b,n,skill):n
}
function onHit139(r,n){
 if(r.pairUntil139>r.t)n=Duet139.incoming(r,n);
 if(r.engraving139===3&&!r.moving)n*=.78;
 if(r.engraving139===16&&r.hp<r.max/2)n*=.72;
 return r.volume139?C139.incoming(r,n):n
}
function keepAlive139(r,n){
 if(r.engraving139!==20||r.spent139||n<r.hp)return false;
 r.spent139=true;r.hp=Math.max(1,Math.ceil(r.max*.25));r.inv=2;r.ui=0;r.hitAt=r.t;r.hits++;
 fx('pop90',r,'#9cffe3',24,1,0,{text:'逆鳞 · 续命'});return true
}
function spoils139(r){
 if(!(r.kills%25)&&r.t>=(r.lastPulse139||0)){
  r.lastPulse139=r.t+1.5;
  if(r.heal139&&r.hp<r.max)r.hp=Math.min(r.max,r.hp+Math.ceil(r.max*r.heal139));
  if(r.charge139)r.charge=Math.min(100,r.charge+r.charge139)
 }
 if(r.engraving139===5&&r.kills%40===0)for(const o of r.orbs)o.pull=true
}
function bonus139(r){return !!r.volume139&&C139.progress(r).done}
function after139(r,win,exit){
 if(r.lab89)return {skip:'试炼不计成绩与历练'};
 if(!check139())return {blocked:true};
 const g=growth139();
 if(g.receipts.includes(r.stamp89))return {duplicate:true,skip:'本局已结算，不再重复入账'};
 const c=r.volume139||0,first=win&&(mode===0?!doneQ(currentQ()):mode===1?!(sealAt139(scene,c)&(1<<vow)):false);
 const bonus=win&&bonus139(r),oldSeal=claimed139(c);
 const result=G139.settle(g,fighter,r,{win,exit,mode,volume:c,first,bonus});
 const d={...data(),last139:view139()};
 if(result.ok)d.growth139=result.g;
 if(win&&(mode===0||mode===1)){
  const rec={...d.road139?.[c]};
  if(mode===1){
   if(c){
    rec.stage=Math.max(stages139(c),scene+1);
    rec.seals={...rec.seals,[scene]:sealAt139(scene,c)|(1<<vow)}
   }else{
    d.stage=Math.max(stages139(0),scene+1);
    d.seals84={...d.seals84,[scene]:sealAt139(scene,0)|(1<<vow)}
   }
  }else{
   const elapsed=Math.max(.1,Math.ceil(r.t*10)/10);
   const record=Math.min(questTimes139(c)[mission]??Infinity,elapsed);
   if(c)rec.times={...rec.times,[mission]:record};
   else{
    d.records89={...d.records89,[mission]:record};
    d.records84={...d.records84,[mission]:d.records84?.[mission]??elapsed}
   }
  }
  if(bonus)rec.stars={...rec.stars,[mode===0?'q'+mission:'s'+scene+'-'+vow]:true};
  d.road139={...d.road139,[c]:rec}
 }
 const key=voyageKey100(),before=record100();
 const held=before.pages.find(v=>v.key===key);
 if(held&&held.token!==r.localToken100&&held.token!==r.resumeToken139)return {blocked:true};
 d.relay100={...before,pages:before.pages.filter(v=>v.key!==key)};
 if(!save139(d))return {blocked:true};
 if(held)try{localStorage.removeItem(relayArchive100(owner,key))}catch{}
 if(!result.ok)return {skip:result.error};
 return {...result,newSeal:!oldSeal&&claimed139(c)?relic139[c][0]:'',newVolume:c<19&&unlocked139(c+1,result.g)&&!pending139?.wasOpen}
}
function resolve139(){
 const p=pending139;
 if(!p||p.r!==run||p.busy)return;
 p.busy=true;
 const {r,win,exit}=p;
 const growth=p.ready?.growth||after139(r,win,exit);
 if(growth.blocked){
  p.busy=false;
  return modal('<h2>本局待结算</h2><p>存储空间不足，或另一窗口已更新存档。未发放本局奖励。请使用原账号重试。</p><div class="row">'+button('home','放弃本局')+button('retry139','重试保存','gold')+'</div>','save139')
 }
 // 局内结算与主模式奖励各调用一次。二次写盘失败时只重试保存，避免重抽或二次发奖。
 if(!p.ready){
  const prize=growth.duplicate?'本局已记录':reward(win,r.kills,exit);
  p.ready={win,exit,prize,growth}
 }
 if(!r.lab89&&!growth.duplicate)try{
  if(!check139())throw Error('存档状态变化');
  window.__wssFlush95?.()
 }catch{
  p.busy=false;
  return modal('<h2>主模式奖励待保存</h2><p>战册已记入本局。请检查存储空间和账号，重试只保存本局奖励，不会重复发放。</p><div class="row">'+button('home','返回选将')+button('retry139','重试保存','gold')+'</div>','save139')
 }
 pending139=null;
 r.report139=p.ready;
 results139(r)
}

// 新面板沿用 Motion136 的动效偏好和游戏内缓动曲线。切页只动面板，不重绘游戏画布。
const short139=()=>document.hidden||!!window.Motion136?.small()||matchMedia('(prefers-reduced-motion: reduce)').matches;
const ease139='cubic-bezier(.18,.75,.24,1)';
function move139(el,out=false,soft=false){
 if(!el?.animate||short139())return;
 const steady={opacity:1,transform:'translate(0,0)'};
 const a={opacity:out?0:soft?.62:.24,transform:soft?'translate(6px,0)':'translate(0,9px)'};
 return el.animate(out?[steady,a]:[a,steady],{duration:out?145:soft?190:240,easing:ease139})
}
function leave139(action){
 const s=sheet;if(!s||s.inert)return;
 const panel=s.querySelector('.panel');
 const a=!panel.getAnimations().some(v=>v.id==='wss-folio')&&move139(panel,true);
 const end=()=>{if(sheet!==s)return;clearSheet();action()};
 if(a){s.inert=true;a.finished.then(end,end)}else end()
}
function pane139(content,cls,partial=false){
 const wrap='room139 '+cls,old=sheet?.classList.contains('room139');
 if(!old){
  modal(content,wrap);if(!window.Folio89)move139(sheet.querySelector('.panel'))
 }else{
  const panel=sheet.querySelector('.panel'),scroll=panel.scrollTop,oldGrid=panel.querySelector('.grid139')?.scrollTop||0;
  const focus=document.activeElement?.dataset?.do;
  sheet.className='veil '+wrap;panel.innerHTML=content;
  panel.scrollTop=partial?scroll:0;const grid=panel.querySelector('.grid139');if(grid)grid.scrollTop=oldGrid;
  hints87(panel);
  if(partial){
   const target=[...panel.querySelectorAll('button')].find(v=>v.dataset.do===focus&&!v.disabled);
   target?.focus({preventScroll:true});move139(panel.querySelector('.announce139,.panelPreview139'),false,true)
  }else move139(panel.querySelector('.inner139')||panel,false,true)
 }
}
const detail139=t=>'<small class="silk139">'+t+'</small>';
const line139=(a,n)=>'<span class="bar139" role="progressbar" aria-label="经验进度" aria-valuenow="'+a+'" aria-valuemin="0" aria-valuemax="'+Math.max(1,n,a)+'"><i style="width:'+(n?Math.min(100,100*a/n):100)+'%"></i></span>';
const pct139=x=>+(100*x).toFixed(1)+'%';
const pctPlus139=x=>(x>=1?'+':'')+pct139(x-1);
const xp139=(a,n)=>n?a+' / '+n:'满级';
const tab139=(action,label,on)=>button(action,label,on?'chosen139':'');
const count139=c=>c.toLocaleString('zh-CN');
const priceLabel139=i=>G139.price(i)+' 元宝';
const sealName139=i=>relic139[i]?.[0]||'未装配';
function crest139(i){
 const p=[
 '<path d="M7 24 23 8l7-2-2 7-16 16M6 20l10 10m-5-5-6 6M21 22l8 8M22 27l5-5M9 14 6 6l8 3 2 2"/>',
 '<path d="M18 4c4 4 9 5 12 5v9c0 7-8 12-12 14C12 29 6 24 6 18V9c4-1 9-2 12-5Zm0 6v16M11 15h14"/>',
 '<path d="M19 3 7 20l10-1-1 14 13-19-11 2 1-13ZM7 8l-3 5m24 13 4-5"/>',
 '<path d="M7 17h22v14H7zM11 17v-6a7 7 0 1 1 14 0v6m-7 6v3"/>',
 '<path d="M18 4 32 18 18 32 4 18Zm0 7 7 7-7 7-7-7Zm0-7v7m0 14v7M4 18h7m14 0h7"/>',
 '<path d="M4 10q6-5 14 0 8-5 14 0v19q-6-5-14 0-8-5-14 0Zm14 0v18M8 15l6 1m-6 4 6 1m8-5 6-1m-6 6 6-1"/>'
 ];
 return '<svg aria-hidden="true" class="crest139" viewBox="0 0 36 36" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round">'+p[i]+'</svg>'
}
function growTab139(){
 const g=growth139(),s=G139.stats(g,Math.max(0,fighter));
 return button('train139',crest139(4)+'<b>养成</b><span>Lv.'+s.level+'</span>'+(s.points>0?'<em>'+s.points+'</em>':''),'growTab139')
}
function pathTab139(){
 const g=growth139(),s=G139.stats(g,Math.max(0,fighter)),v=activeVolume139();
 let bookBtn='';const pairName=pairInfo139(fighter,g).split(' · ')[0];
 if(mode<2)bookBtn=button('books139',crest139(5)+'<span><b>卷 '+numbered139(v)+' · '+C139.books[v].name+'</b><small>切换卷册　›</small></span>','bookTab139');
 return '<div class="roadBar139">'+bookBtn+button('train139','<span><b>历练 '+s.level+' 级'+(s.points?' · '+s.points+' 点待升':pairName?' · '+pairName:'')+'</b><small>'+xp139(s.into,s.need)+'　·　'+g.coins+' 潮币</small>'+line139(s.into,s.need)+'</span>','briefTrain139')+'</div>'
}
const infoTitle139=()=>mode<2?'卷 '+numbered139(volume139)+' · '+C139.books[volume139].name:modes[mode];
function sideNote139(){
 const p=currentInfo139();
 if(!p.goal)return '';
 return '<span class="bounty139">悬赏 · '+p.goal+'　'+(data().road139?.[volume139]?.stars?.[mode?'s'+scene+'-'+vow:'q'+mission]?'已摘星':'通关加奖')+'</span>'
}
function listLabel139(g){
 return '已解锁 '+ownedCount139(g)+'/20'
}
function head139(sub,name,back='返回',act='dismiss'){
 return '<header class="top139"><div><small>'+sub+'</small><h2>'+name+'</h2></div>'+button(act,back,'back139')+'</header>'
}
function wallet139(g,s){
 return '<div class="wallet139"><span>潮币 <b>'+count139(g.coins)+'</b></span><span>天赋点 <b>'+s.points+'</b></span><span>元宝 <b>'+count139(PROFILE.yuanbao)+'</b></span></div>'
}
function purchase139(i,error=''){
 const f=roster[i],g=growth139(),cost=G139.price(i),money=PROFILE.yuanbao;
 if(!f||run||!allowed(f.h)||g.heroes[i].owned)return;
 quote139={i,cost,money,rev:g.rev,who:PROFILE};
 const k=kits88[i],portrait=`<div class="buyArt139" style="--scene:${bg(i%16)}"><img alt="" src="ink/puppet84-${i}.webp"></div>`;
 const price=money>=cost?`余额 ${count139(money)}　→　${count139(money-cost)} 元宝`:`还差 ${count139(cost-money)} 元宝，可在闯关、无尽和主模式中获得`;
 const body=`<div class="inner139 buyBody139">${portrait}<div class="buyText139">
  <h3>${f.name}</h3><p>生命 ${f.hp}　移速 ${f.speed}　攻击 ${f.dmg}</p>
  <dl>${[[k[0],k[1]],[k[2],k[4]],[k[5],k[6]],[secrets99[i][0],secrets99[i][1]]].map(([a,b])=>'<div><dt>'+a+'</dt><dd>'+b+'</dd></div>').join('')}</dl>
  <p class="price139">${price}</p>${detail139('一次付清，永久解锁当前账号的鹤影潮生角色。主模式武将归属不变。')}
  <div class="announce139" role="status">${esc(error)}</div>
  ${button('buy139:'+i,'确认解锁 · '+priceLabel139(i),'gold wide',money<cost)}
 </div></div>`;
 pane139(head139('鹤影潮生　/　招募',shortName139(i),'取消')+body,'buy139',!!error)
}
function buy139(i){
 const q=quote139;
 if(!q||run||q.who!==PROFILE||!sheet?.classList.contains('buy139')||q.i!==i||owner!==account()||!allowed(roster[i].h))return;
 const g=growth139();
 if(q.money!==PROFILE.yuanbao||q.cost!==G139.price(i)||q.rev!==g.rev)return purchase139(i,'余额或战册已变动，请核对后确认');
 const x=G139.buy(g,i,PROFILE.yuanbao);
 const error=commit139(x,{yuanbao:x.yuanbao},{last139:view139(i)});
 if(error)return purchase139(i,error);
 quote139=null;fighter=i;
 leave139(()=>{tideHome();showToast('已永久解锁 '+roster[i].h.n+' · 元宝 −'+x.price)})
}
let batch139=1;
function training139(tab=0,msg='',keep=false){
 if(run&&!run.done||!Number.isInteger(tab)||tab<0||tab>3)return;
 const i=fighter>=0&&activeHero139(fighter)?fighter:0;
 const g=growth139(),s=G139.stats(g,i),f=roster[i],seal=data().seal139;
 if(!keep||s.points<2)batch139=1;
 const hero=`<div class="profile139" style="--scene:${bg((i+1)%16)}">
  <img alt="" src="ink/puppet84-${i}.webp"><div class="meters139">
   <div><b>历练　Lv.${s.level}</b><small>${xp139(s.into,s.need)}</small></div>${line139(s.into,s.need)}
   <div><b>${shortName139(i)} · 熟练 ${s.mastery}</b><small>${xp139(s.mInto,s.mNeed)}</small></div>${line139(s.mInto,s.mNeed)}
  </div>${wallet139(g,s)}
 </div>`;
 const tags=`<div class="tabs139" role="group" aria-label="养成项目">
 ${tab139('train139:0','全队天赋',tab===0)}${tab139('train139:1','角色专长'+(!s.spec&&s.mastery>=3?' ◆':''),tab===1)}
 ${tab139('train139:3','双将合招',tab===3)}${tab139('train139:2','卷印 '+relic139.filter((_,k)=>claimed139(k)).length,tab===2)}</div>`;
 let content='';
 if(!tab){
  const rows=G139.branches.map(({name,desc},j)=>{
   const plan=G139.plan(g,j,batch139),price=plan.price||G139.cost(g,j),rank=g.tree[j],valid=plan.ranks>0;
   const n=G139.stats({...g,tree:g.tree.map((v,k)=>v+(j===k?(plan.ranks||1):0))},i);
   const extra=rank===G139.treeCap?'已修满':[
    '威力 '+pctPlus139(s.power)+' → '+pctPlus139(n.power)+(n.boss>s.boss?'　首领增伤 +'+pct139(n.boss-s.boss):''),
    '生命 '+Math.round(f.hp*s.hp)+' → '+Math.round(f.hp*n.hp)+'　减伤 '+pct139(1-n.armor),
    '技能 '+pctPlus139(s.skill)+' → '+pctPlus139(n.skill)+'　闪身冷却 −'+pct139(1-n.dash)
   ][j];
   return `<article class="branch139 b${j}"><div class="branchName139">${crest139(j)}<div><b>${name}</b><small>${rank} / ${G139.treeCap}</small></div></div>
    <div class="how139"><p>${desc}</p><strong>${extra}</strong></div>
    ${button('learn139:'+j,price?'<b>'+(plan.ranks>1?'升 '+plan.ranks+' 阶':'升一阶')+'</b><small>'+price+' 潮币</small>':'已满阶',valid?'can139':'',!valid)}</article>`
  }).join('');
  const note=!s.points?'每升一级获得 1 个天赋点，结算后带入新战局。':!G139.branches.some((_,j)=>G139.cost(g,j)>0&&g.coins>=G139.cost(g,j))?'潮币不足，可继续战斗积累。':'每阶消耗 1 点天赋和所示潮币。';
  content=`<div class="branches139">${rows}</div><div class="reclaim139">${s.points>1?button('batch139','每次 · '+(batch139===40?'尽升':batch139+' 阶'),'sub139 batch139'):''}${detail139(note)}${button('reset139','免费重置','sub139',!s.spent)}</div>`
 }else if(tab===1){
  content=`<div class="master139"><h3>${shortName139(i)}　·　${s.mastery<3?'熟练 3 级解锁':s.spec?'已选'+G139.specs[s.spec-1].name:'选择一项专长'}</h3>
   <p>携带该角色完成战斗，熟练度可升到 20 级。每级另加 2% 威力、0.5% 生命，专长可以免费切换。</p>
   <div class="pickSpec139">${G139.specs.map((b,j)=>button('spec139:'+(j+1),crest139(j)+'<b>'+b.name+'</b><span>'+b.desc+'</span><em>'+(s.spec===j+1?'已装备':s.mastery<3?'待解锁':'选择专长')+'</em>',s.spec===j+1?'chosen139':'',s.mastery<3)).join('')}</div>
   <div class="figures139">${['威力 '+pctPlus139(s.power),'生命 '+pctPlus139(s.hp),'首领 '+pctPlus139(s.boss),'每 25 杀回血 '+pct139(s.heal)].map(t=>'<span>'+t+'</span>').join('')}</div></div>`
 }else if(tab===3)content=partners139(g,i,s);else{
  const hint='每卷通过第 3 关、完成任一委托或带着悬赏通关，满足一项即可。一次装备 1 枚。';
  content=`<div class="sealNote139">${detail139(hint)}<b>当前 · ${sealName139(seal)}</b></div><div class="grid139 seals139">${relic139.map(([name,desc],k)=>{
   const ok=claimed139(k),on=seal===k;
   return button('equip139:'+k,'<small>卷 '+numbered139(k)+'　'+(on?'卸下':ok?'装备':'未获')+'</small><b>'+name+'</b><span>'+desc+'</span>',on?'chosen139':'',!ok)
  }).join('')}</div>`
 }
 const note=msg||(tab===3?'只可选已解锁且未封将的角色，配置随主将保存。':run?.done?'本场已结算，强化将在下一局生效。':'全队历练与所选角色的熟练度永久保留。续战沿用开局配置。');
 pane139(head139('鹤影潮生　/　战后修习','养成',run?.done?'返回战报':'返回选将')+hero+tags+'<div class="announce139" role="status">'+esc(note)+'</div><div class="inner139">'+content+'</div>','train139',keep)
}
function change139(kind,n){
 if(!sheet?.classList.contains('train139')||run&&!run.done||owner!==account())return;
 const g=growth139(),i=fighter>=0?fighter:0;
 if(kind==='partner139')return savePartner139(g,i,n);
 if(kind==='batch139'){
  batch139=batch139===1?5:batch139===5?40:1;
  return training139(0,batch139===40?'尽升会在可用点数与潮币范围内一次升至最高，消耗已列在按钮上。':'每次最多升 '+batch139+' 阶，消耗已列在按钮上。',true)
 }
 if(kind==='learn139'){
  const result=G139.train(g,n,batch139),err=commit139(result);
  training139(0,err||G139.branches[n].name+'升至 '+result.g.tree[n]+' 阶，下一局生效。',true)
 }else if(kind==='spec139'){
  const result=G139.specialize(g,i,n),err=commit139(result);
  training139(1,err||'已选择'+G139.specs[n-1].name+'。',true)
 }else if(kind==='equip139'){
  if(!claimed139(n)||!relic139[n])return;
  const v=data().seal139===n?-1:n;
  const ok=save139({...data(),growth139:{...g,rev:g.rev+1},seal139:v});
  training139(2,!ok?'保存失败，卷印没有改变':v===-1?'已卸下卷印':'已装备 '+sealName139(n),true)
 }else if(kind==='reset139'){
  pane139(head139('养成　/　重置','返还全部天赋','取消','train139:0')+'<div class="inner139 confirm139"><p>返还 '+G139.stats(g,i).spent+' 点天赋与 '+G139.refund(g)+' 潮币，可以立即重新分配。历练等级、角色熟练和卷印不受影响。</p>'+button('agreeReset139','确认免费重置','gold wide')+'</div>','train139 reset139')
 }else if(kind==='agreeReset139'&&sheet.classList.contains('reset139')){
  const x=G139.reset(g),err=commit139(x);training139(0,err||'天赋点和 '+x.coins+' 潮币已返还。')
 }
}

const Duet139=window.TideDuet139;
const duetWorld139={fx,probe:terrain92.probe};
function pair139(r,act){
 if(r.partner139>=0)Duet139.reaction(r,act,duetWorld139)
}
function pairHud139(r){
 const el=$('.pairLine139');
 if(!el)return;
 const s=Duet139.status(r);
 if(!s)return;
 if(el.textContent!==s.text)el.textContent=s.text;
 el.classList.toggle('active139',s.on);
 if(el.dataset.next===String(s.action))return;
 el.dataset.next=s.action;
 ['tech','dash','secret','ult'].forEach((a,i)=>$('.field [data-do="'+a+'"]')?.classList.toggle('cue139',s.action===i))
}
function pairInit139(r,g,i){
 const j=g.heroes[i]?.partner;
 if(j>=0&&allowed(roster[j].h))Duet139.init(r,j,G139.stats(g,j).mastery)
}
function pairName139(r){
 if(!(r.partner139>=0))return '';
 const c=Duet139.cards[r.partner139];
 return '援将 '+shortName139(r.partner139)+' · '+c.name+'　'+c.combo+'　共 '+r.pairCount139+' 次'
}
function pairInfo139(i,g){
 const j=g.heroes[i]?.partner,partner=roster[j],card=Duet139.cards[j];
 return partner&&card&&allowed(partner.h)?'援将 '+shortName139(j)+' · '+card.combo:''
}
function partners139(g,i,s){
 const current=g.heroes[i]?.partner;
 const order=roster.filter(f=>f.i!==i).map(f=>f.i).sort((a,b)=>Number(g.heroes[b].owned)-Number(g.heroes[a].owned));
 const header=`<div class="duetNote139"><p>${s.level<2?'历练 2 级开放。':'为'+shortName139(i)+'选 1 位援将。'}8 秒内依次用出两招，可发动合招并为援将积累熟练。援将熟练 5、10、15 级各缩短 2 秒冷却。</p>
  <b>${current>=0?shortName139(current)+(allowed(roster[current].h)?' · 已上阵':' · 已封将'):'未选援将'}</b></div>`;
 const grid=order.map(j=>{
  const f=roster[j],k=Duet139.cards[j],x=G139.stats(g,j);
  const locked=!g.heroes[j].owned||!allowed(f.h)||s.level<2,chosen=current===j;
  const label=chosen?'撤下':!allowed(f.h)?'封将':!x.owned?G139.price(j)+' 元宝':s.level<2?'待开启':'上阵';
  return button('partner139:'+j,`<span class="pairHead139">${portrait(f.h)}<span><b>${shortName139(j)}</b><small>${k.name} · ${Duet139.gap(x.mastery)}秒</small></span><em>${label}</em></span><strong>${k.combo}</strong><span>${k.desc}</span>`,chosen?'chosen139':'',locked&&!chosen).replace('<button ','<button data-ink-ignore aria-pressed="'+chosen+'" ')
 }).join('');
 return header+'<div class="grid139 partners139">'+grid+'</div>'
}
function savePartner139(g,i,n){
 if(!roster[n]||!sheet?.querySelector('.partners139')||!eligible139(i))return;
 const off=g.heroes[i].partner===n;
 if(!off&&!eligible139(n))return;
 const x=G139.partner(g,i,off?-1:n),err=commit139(x);
 training139(3,err||(off?'已撤下援将，下一局生效。':'已配对 · '+shortName139(i)+' 与 '+shortName139(n)+'　'+Duet139.cards[n].combo+' 发动「'+Duet139.cards[n].name+'」。'),true)
}

let turn139=0;
const volumeArt139=[0,1,3,5,10,14,6,4,9,7,8,13,11,15,12,2,19,22,26,29];
function openBooks139(c=volume139,keep=false){
 if(run||!C139.books[c])return;
 turn139=c;
 const g=growth139(),free=unlocked139(c,g);
 const first=Math.min(29,stages139(c)),info=C139.info(c,1,first,mission,0);
 const counts=C139.books.map((_,k)=>[stages139(k),questCount139(k)]);
 const total=counts.reduce((a,b)=>[a[0]+b[0],a[1]+b[1]],[0,0]);
 const grid=C139.books.map((book,k)=>{
  const open=unlocked139(k,g);
  return button('view139:'+k,`<small>卷 ${numbered139(k)}${volume139===k?' · 当前':''}</small><b>${book.name}</b><span>${open?counts[k][0]+' / 30 关':'历练 '+k*3+' 级'}</span>`, (c===k?'selected139 ':'')+(!open?'locked139':'' )).replace('<button ','<button data-ink-ignore aria-pressed="'+(c===k)+'" style="--scene:'+bg(volumeArt139[k])+'" ')
 }).join('');
 const req='上一卷通过第 6 关或完成 2 项委托，或历练达到 '+3*c+' 级。';
 const more=free?(c?'悬赏达成时回血 18%，绝技能量 +25。带着悬赏通关可获额外历练和潮币。':'先从闯关开始，击败先锋和主将即可过关。历练每升三级还能开启下一卷。'):req;
 const detail=`<section class="panelPreview139" style="--scene:${bg(volumeArt139[c])}">
   <div class="bookArt139"><small>第 ${numbered139(c)} 卷　/　${free?'可出战':'待开启'}</small><h3>${info.name}</h3>
   <b>闯关 ${counts[c][0]} / 30　·　委托 ${counts[c][1]} / 540</b></div>
   <div class="scrollInfo139">
    <p>${info.rule}</p>
    <small>普通关敌军　生命 ×${info.hp}　伤害 ×${info.hit}</small>
    <div class="print139">${crest139(4)}<div><b>${sealName139(c)} · ${claimed139(c)?'已获得':'卷印'}</b><small>${relic139[c][1]}</small></div></div>
    <small class="unlock139">${more}</small>
   </div>
   <div class="acts139">${button('goBook139:0','委托榜','',!free)}${button('goBook139:1',free?'前往第 '+(c*30+first+1)+' 关 ›':'尚未开启','gold',!free)}</div>
  </section>`;
 pane139(head139('闯关 '+total[0]+' / 600　·　委托 '+count139(total[1])+' / 10,800','二十卷海图')+'<div class="inner139 mapRoom139"><div class="grid139 bookList139">'+grid+'</div>'+detail+'</div>','books139',keep);
 if(!keep)sheet.querySelector('.selected139')?.scrollIntoView({block:'nearest',inline:'nearest',behavior:'instant'})
}
function pickBook139(m){
 if(!sheet?.classList.contains('books139')||run||!unlocked139(turn139)||(m!==0&&m!==1))return;
 const c=turn139;
 leave139(()=>{
  volume139=c;mode=m;vow=0;
  if(!m){
   const first=quests.find(q=>!doneQ(q));mission=first?.id||0;scene=currentQ().land;rankFilter=currentQ().rank
  }else scene=Math.min(29,stages139());
  tideHome();remember139();if(!m)openBoard();else if(!window.Folio89)move139($('#go83'),false,true)
 })
}
function pauseSummary139(r){
 const c=r.volume139||0,st=C139.progress(r);
 const line=r.crew139?'历练 '+r.crew139+' 级　·　熟练 '+r.mastery139+'　·　卷印 '+sealName139(r.engraving139-1):r.lab89?'掌印试炼 · 不计入养成':'旧战局 · 新一局应用养成';
 return '<div class="pauseSummary139"><b>'+line+'</b>'+(pairName139(r)?'<p>'+pairName139(r)+'</p>':'')+(c?'<p>'+C139.books[c].name+'　'+C139.books[c].rule+'</p><span>悬赏　'+st.text+(st.done?' ✓':'')+'</span>':'')+'</div>'
}
function report139(r,rec){
 const a=rec.after,b=rec.before;
 if(!a)return '<div class="gain139 note139"><b>本局历练</b><p>'+esc(rec.skip)+'</p></div>';
 const s=G139.stats(growth139(),fighter);
 const gains=[rec.assistXp?'援将 '+shortName139(r.partner139)+' 熟练 +'+rec.assistXp:'',rec.first?'首通加奖':'',rec.bonus?'悬赏达成':'',rec.newVolume?'开启下一卷':'',rec.newSeal?'获得卷印 · '+rec.newSeal:''].filter(Boolean);
 const ups=a.level>b.level;
 const stat=(n,x)=>'<span>'+n+'<b>'+(x?'+'+x:'已满')+'</b></span>';
 return `<div class="gain139">
    <div class="rank139"><b>${ups?'历练升级　'+b.level+' → '+a.level:'历练 '+a.level+' 级'}</b><span>${xp139(a.into,a.need)}</span></div>
    ${line139(a.into,a.need)}
    <div class="earned139">${stat('历练',rec.xp)}${stat('潮币',rec.coins)}${stat(shortName139(fighter)+'熟练',rec.mastery)}</div>
    ${gains.length?'<p>'+gains.join('　·　')+'</p>':''}
    ${button('train139:'+(s.mastery>=3&&!s.spec&&!s.points?1:0),s.points?'升级天赋　·　'+s.points+' 点可分配 ›':s.mastery>=3&&!s.spec?'选择角色专长 ›':'查看养成　›','growNow139 wide')}
  </div>`
}
function dismiss139(){
 if(!sheet?.classList.contains('room139'))return;
 const wasTraining=sheet.classList.contains('train139');
 quote139=null;
 leave139(()=>{
  if(wasTraining){
   if(run?.report139)results139(run);
   else if(!run){
    const y=root.scrollTop;tideHome();root.scrollTop=y;if(!window.Folio89)move139($('#go83'),false,true)
   }
  }
 })
}
function handle139(a,n){
 if(owner!==account()||profile139!==PROFILE||run&&!run.done)return;
 if(a==='retry139')return resolve139();
 if(a==='books139')return openBooks139();
 if(a==='view139'&&sheet?.classList.contains('books139'))return openBooks139(n,true);
 if(a==='goBook139')return pickBook139(n);
 if(a==='train139')return training139(Number.isInteger(n)?n:0);
 if(a==='buy139')return buy139(n);
 return change139(a,n)
}

const rules139='<h3>二十卷与战后养成</h3><p>初始两名角色可用，其余角色用主模式元宝招募。点击角色可查看完整招式和价格，确认后才扣费。只在鹤影潮生永久生效。</p><p>胜利可以获得历练、潮币和本将熟练度。战败时移动至少 1 秒或主动使用 1 次招式，生存 8 秒并击败 3 人，或生存 15 秒击败 1 人，同样有收获。主动放弃和掌印试炼不结算。无尽击败一名首领后可撤离结算。</p><p>历练上限 101 级，每次升级获得 1 个天赋点。三种天赋各有 40 阶，可免费重置。单将熟练 3 级可选追猎或回春。历练 2 级起，可在「双将合招」为每位主将指定一名已招募的援将。8 秒内按顺序发动两招即触发，成功合招后结算可增加援将熟练。每 25 杀的回血与充能效果最多每 1.5 秒触发一次。新能力将在下次出战生效。历练每满 3 级，或上一卷打通第 6 关、完成 2 个委托，均可开启下一卷。</p><p>每卷有 30 关、4 种誓约和 540 个委托。委托末波清场后，没捡到的远处战旗会每 7 秒引回一面，沿青色箭头靠近即可收取。第 2 卷起达成悬赏回复 18% 生命、25 能量，再获胜额外获得 35 历练、22 潮币和 10 熟练。每卷达成悬赏并取胜、打通第 3 关、完成任一委托，满足一项可得该卷卷印。卷印可在四种模式使用，每局限一枚。</p>';
function canStart139(){
 if(profile139!==PROFILE||owner!==account()||pending139)return false;
 if(window.Lab89?.battle)return true;
 if(!check139()){showToast('存档已在其他窗口变动，请重新进入');return false}
 if(mode<2&&!unlocked139(volume139)||mode===1&&scene>stages139()){showToast('请先开启本卷与关卡');return false}
 return true
}


function tideHome(){
 const g=growth139(),ok=i=>!!roster[i]&&allowed(roster[i].h)&&(g.heroes[i].owned||window.Lab89?.battle);
 if(!ok(fighter))fighter=roster.findIndex(f=>ok(f.i));
 theatre94.warm();
 const d=data();
 if(mode===0)scene=currentQ().land;
 if(Array.isArray(d.look)){decor=styles[d.look[0]]?d.look[0]:0;outfit=outfits[d.look[1]]?d.look[1]:0;route=paths[d.look[2]]?d.look[2]:0}
 root.innerHTML=head('鹤影潮生',growTab139()+relayTab100()+button('styleMenu','行装')+button('atlas','图鉴'))+`<div class="wrap">
 <div class="lead land94-${mode}"><div><small>贰　/　水墨生存</small><h1>鹤影潮生<span class="titleMark100">九渡</span></h1><p>卷 ${numbered139(volume139)} · 任务 ${questCount139()}/540　·　闯关 ${stages139()}/30　·　无尽 ${time(d.longest||0)}　·　九渡 ${d.book109?.best||0}/9</p></div></div>
 <div class="split"><div><div class="row tabs modes94">${modes.map((m,i)=>button('mode:'+i,WSSLand88.icon([21,24,23,20][i])+m,mode===i?'on':'')).join('')}</div>
 ${divineDeck()}<div class="row label"><b>选择英雄</b><small class="pc87">${window.Lab89?.battle?'试炼可试用':listLabel139(g)}</small>${button('jConfig','风浪 · '+Journey109.name()+' ›','degree109')}${tideChoiceBar(!!d.simpleTide)}</div><div class="heroes cast">${roster.map(f=>rosterButton136(f,g)).join('')}</div></div>
 <div class="side" id="go83"></div></div></div>`;
 preview();
}


function openBoard(){
 rankFilter=currentQ().rank;
 landFilter=kindFilter=-1;statusFilter=0;qPage=Math.floor(mission%180/9);board();
}
function animate84(el,pose){
 (globalThis.Motion136?.cancel||cancelAnimationFrame)(previewFrame);
 if(!el)return;
 const c=el.getContext('2d'),start=performance.now(),i=fighter,api=WSSMotion84;
 let last=-100,carry=0;
 function next(now){
  if(!el.isConnected||!root.open)return;
  const ms=1000/(document.body.classList.contains('perf-eco')?30:60),delta=now-last;
  if(delta+carry>=ms-.55&&!document.hidden&&(!sheet||sheet.contains(el))){
   carry=delta>75?0:Math.min(ms*.85,Math.max(0,carry+delta-ms));last=now;
   const t=(now-start)/1000;
   c.clearRect(0,0,el.width,el.height);
   api.draw(c,i,el.width/2,el.height*.53,el.height*.88,{...api.sample(pose,t),lite:document.body.classList.contains("perf-eco")},0,outfit===1)
  }
  previewFrame=(globalThis.Motion136?.frame||requestAnimationFrame)(next)
 }
 next(start);
}
function motionMenu(){
 const api=WSSMotion84;
 modal(`<div class="row label"><h2>${api.names[fighter]}</h2>${button('dismiss','返回')}</div>
 <canvas width="760" height="644" class="actorStage"></canvas><div class="row label"><b>${api.actionNames[fighter]}</b><small>选择动作 · 循环演示</small></div>
 <div class="pose84">${api.poses.map((title,j)=>button('pose:'+j,title)).join('')}</div>`,'motion84');
 previewPose(2);
}
function previewPose(n){
 [...$('.pose84').children].forEach((el,j)=>el.classList.toggle('on',j===n));
 $('.motion84 .actorStage+.label b').textContent=n===8?'秘技 · '+secrets99[fighter][0]:n>=9?WSSMotion84.poses[n]:WSSMotion84.actionNames[fighter];
 animate84($('.actorStage'),n)
}
function showKit121(){
 if(run||!roster[fighter])return;
 const f=roster[fighter],k=kit88(),s=G139.stats(growth139(),fighter);
 const lines=Array.from($('#go83').querySelectorAll(':scope>p,:scope>.desc84,.land small')).map(el=>'<p>'+esc(el.textContent)+'</p>').join('');
 modal('<div class="row label"><h2>'+esc(f.h.n)+'</h2>'+button('dismiss','返回选将')+'</div><small>生命 '+Math.round(f.hp*s.hp)+'　移速 '+f.speed+'　攻击 '+(+(f.dmg*s.power).toFixed(1))+'</small><p><b>'+esc(k[0])+'</b>　'+esc(k[1])+'</p>'+skillsInfo88(true)+'<p>迎战 · '+esc(openings87[f.i][0])+'　前两轮随英雄变化</p>'+lines,'kitSheet121');
}
function preview(){
 const f=roster[fighter],e=zone(scene),q=currentQ(),d=data(),stats=G139.stats(growth139(),fighter);
 $('#go83').innerHTML=(!f?'<p>点按角色头像可招募，带「封将」的角色可确认解封。</p>':`<div class="heroInfo" style="--aura100:${f.color}"><div class="portraitTide100" aria-hidden="true">${portrait(f.h)}</div>${button('motions','<canvas width="300" height="284"></canvas><small>动作预览</small>','actor84')}<div><h2>${esc(f.h.n)}</h2><small>生命 ${Math.round(f.hp*stats.hp)}　移速 ${f.speed}　攻击 ${+(f.dmg*stats.power).toFixed(1)}</small><p>${kit88()[0]} · ${kit88()[1]}</p><small>迎战 · ${openings87[f.i][0]}　前两轮随英雄变化</small></div></div>${skillsInfo88()}${button('kit121','<b>招式与目标 ›</b><span>'+[kit88()[2],kit88()[5],secrets99[fighter][0]].map(esc).join(' · ')+'</span>','kit121')}`)+
 pathTab139()+(mode===3?Journey109.previewInfo():(mode===0?`<div class="brief84">${button('board',`<small>委托榜　${grades84[q.rank]} · № ${String(540*volume139+q.id+1).padStart(3,'0')}　${questTimes139()[q.id]?'✓ 已完成':doneQ(q)?'旧版 ✓':''}</small><h2>${q.title}</h2><b>选任务 ›</b>`,'land wide')}</div>`:
 button('map',`<small>战场 ${mode===1?pad(activeVolume139()*30+scene+1)+' / 600':pad(scene+1)+' / 30'}　·　切换 ›</small><h2>${scenes[scene]}</h2><small>${terrain92.layouts[scene][3]} · ${zoneRules[e]}</small>`,'land wide'))+
 (mode===1?`<div class="row tabs vows">${vows.map((s,i)=>button('vow:'+i,s+((sealAt139(scene))&(1<<i)?'✓':''),i===vow?'on':'')).join('')}</div>`:'')+
 `<p>${objective()}${sideNote139()}</p><small class="desc84">${!mode?hints89[q.key]+' · '+hints89[q.aux]+' 胜 +'+[8,13,18][q.rank]+' 元宝':mode===1?vow?'挑战通关 +18 元宝':'通关 +12 元宝，解锁下一境':`每位首领 +4 元宝 · 最高击败 ${d.waves84||0} 位`}　·　${paths[route][0]}</small>`)+`${savedButton89()}${button('shop89','复活卡 '+stock89()+' 张'+'　补给 / 工坊 ›','stock89')}${button('start',f?'出战 · '+esc(f.h.n.replace('(符文)',''))+' ›':'请选择英雄','gold wide',!f)}`;
 $('.land').style.setProperty('--land',bg(mode===3?13:scene));
 if(f){preload94(fighter,scene);animate84($('.actor84 canvas'),-1)}
 hints87(root);
}
function maps(){
 modal(`<div class="row label"><h2>${mode===1?infoTitle139():'山河三十境'}</h2>${mode===1?button('books139','换卷 ›','sub139'):''}${button('dismiss','返回')}</div><p>${mode===1?'打通上一关即可解锁，已通关可重玩。':'选择战场与当地首领。'}</p><span class="pc87">← → 选境　Enter 确认</span><div class="maps">${scenes.map((s,i)=>button('scene:'+i,`<b>${pad((mode===1?volume139:0)*30+i+1)} ${s} ${mode===0&&data().tasks?.includes(i)||mode===1&&stages139()>i?'✓':''}</b><small>${pairNames(i)} · ${terrain92.layouts[i][3]}</small>`,i===scene?'on':'',mode===1&&i>stages139())).join('')}</div>`,'big');
 [...$('.maps').children].forEach((b,i)=>b.style.setProperty('--land',bg(i)));
}
function atlasLand92(p){
 const t=terrain92;
 modal(`<div class="row label"><h2>山海地志</h2>${button('dismiss','关闭')}</div>
 <div class="row tabs">${['战法 5 万','妖灵 500','首领 30','地形 500','神兵 1500'].map((x,i)=>button('atlas:'+i,x,i===3?'on':'')).join('')}</div>
 <p>${scenes[scene]} · ${t.layouts[scene][3]}　/　金边挡弹，红圈合拢时避开</p>
 <div class="geo92">${t.parts.slice(p*10,p*10+10).map(o=>`<div title="${t.tips[o.effect]}"><canvas data-tile="${o.id}" width="156" height="156"></canvas><div><b>${o.name}</b><small style="color:${t.colors[o.effect]}">${t.effects[o.effect]} · ${o.id+1}</small></div></div>`).join('')}</div>
 <div class="row pager">${button('atlas:3','首页')}${button('pages:'+(29999+p),'‹','',!p)}<small>${p+1} / 50</small>${button('pages:'+(30001+p),'›','',p===49)}${button('pages:30010','霓虹')}</div>
 <small>${t.tips.map((v,i)=>t.effects[i]+' · '+v).join('　')}</small>`,'big');
 const draw=()=>{for(const cv of root.querySelectorAll('[data-tile]')){const c=cv.getContext('2d');c.setTransform(1,0,0,1,78,78);c.clearRect(-78,-78,156,156);t.stamp(c,t.parts[+cv.dataset.tile])}};
 draw();t.ready(t.parts.slice(p*10,p*10+10)).then(draw)
}
function atlas(k=0,p=0){
 if(k===3)return atlasLand92(p);
 const count=[50000,500,bosses.length,500,Weapons89.list.length][k],a=p*10;
 modal(`<div class="row label"><h2>绘卷图鉴</h2>${button('dismiss','关闭')}</div><div class="row tabs">${['战法 5 万','妖灵 500','首领 60','地形 500','神兵 1500'].map((x,i)=>button('atlas:'+i,x,i===k?'on':'')).join('')}</div>
 <p>${['20 种招式 × 10 种元素 × 5 种特性 × 5 档品质 × 10 种战法','25 种妖灵 × 5 种行动 × 4 种特性。行动和特性各有一招。','每境两位首领先后上阵。前 30 位守关，后 30 位开阵，半血时变招。','','旧藏 500 式，新铸 1000 式。每 20 级扩一栏。'][k]}</p>
 ${k===4?'<div class="slots85">'+Forge91.families.map((x,i)=>button('pages:'+(40050+10*i),x+'系')).join('')+'</div>':''}
 <div class="records">${Array.from({length:10},(_,j)=>{
 const id=a+j,w=k===4?Weapons89.weapon(id,0):item(id),m=enemy(id);
 if(k===4)return '<div class="row">'+Weapons89.icon(w)+'<div><b>'+ (id+1)+'　'+w.name+'</b><small>'+w.info+' · 单击 '+w.dmg+' / '+w.cd.toFixed(2)+' 秒</small></div></div>';
 const no=m.i,cols=5;
 if(k===2){
  const land=id%30,guard=id>=30;
  return `<div class="row">${lordIcon(id)}<div><b>${id+1}　${bossInfo(id)}</b><small>${scenes[land]} · ${guard?'开阵 · '+tidesEvade[tideGuardians[land][2]]:'守关 · '+tidesMoves[land%10]}</small></div></div>`
 }
 return `<div class="row">${k?`<i style="background-image:url(ink/mobs88.webp);background-size:${cols*100}% 500%;background-position:${no%cols/(cols-1)*100}% ${Math.floor(no/cols)*25}%"></i>`:WSSLand88.icon(w.i)}<div><b>${id+1}　${k?m.name:w.name}</b><small>${k?`${tidesMotion[m.m]} · ${tidesTraits[m.k]} · 基础生命 ${m.hp} · 移速 ${m.speed} · 伤害 ${m.hit}`:`${Math.round(w.dmg*(w.form?.94:1)*100)/100} 基础伤害 / ${w.cd.toFixed(2)} 秒　${w.info}`}</small></div></div>`;
 }).join('')}</div><div class="row pager">${button('atlas:'+k,'首页')}${button('pages:'+(10000*k+p-1),'‹','',!p)}<small>${p+1} / ${count/10}</small>${button('pages:'+(10000*k+p+1),'›','',a+10>=count)}${button('pages:'+(10000*k+Math.floor(Math.random()*count/10)),'随机')}</div>`,'big');
}
const lifeID89=()=>Seals86.id(1)+4,stock89=()=>Number(PROFILE.bag?.items?.[lifeID89()]||0);
let lifeQuote89;
function lifePanel89(down,msg=''){
 const r=run,count=stock89(),n=down?r.revived89:0;
 lifeQuote89={owner:PROFILE,down,day:getTodayKey(),price:Thursday86.price(28800)};
 modal('<div class="life89">復</div><h2>'+(down?'重燃战意':'复活卡补给')+'</h2><p>持有 '+count+' 张 · '+(down?'本局剩余 '+(3-n)+' 次':'每局最多 3 次')+'。复起时恢复 60% 生命，清除身边敌弹，获得 3 秒保护。委托续战沿用已用次数。</p><small>元宝 '+PROFILE.yuanbao.toLocaleString()+' · '+Thursday86.tag()+'</small><p>'+msg+'</p>'+
 (down?button('revive89','消耗一张 · 继续战斗','gold wide',!count):'')+
  (down?'':button('market99','万象工坊 · 预习秘术','wide'))+
 button('lifeBuy89','购入 1 张 · '+lifeQuote89.price.toLocaleString()+' 元宝','wide',PROFILE.yuanbao<lifeQuote89.price)+
 button(down?'fall89':'dismiss',down?'放弃复活 · 结算':'返回','wide'),'lifePanel89')
}
function buyLife89(){
 const q=lifeQuote89;
 if(!q||q.owner!==PROFILE||owner!==account())return;
 if(q.day!==getTodayKey()||q.price!==Thursday86.price(28800))return lifePanel89(q.down,'优惠已变更，请核对新价格。');
 if(PROFILE.yuanbao<q.price||!W81.persist({yuanbao:PROFILE.yuanbao-q.price,bag:Gifts813.bagWith({[lifeID89()]:1}),...Thursday86.charge()}))return lifePanel89(q.down,'未能购入，元宝未扣除。');
 if(!q.down&&$('.stock89'))$('.stock89').textContent='复活卡 '+stock89()+' 张'+'　补给 ›';
 lifePanel89(q.down,'已存入行囊。')
}
function revive89(){
 const r=run;
 if(!r?.waiting89||r.done||!r.paused||r.revived89>=3||r.hp>0||!stock89()||owner!==account()||lifeQuote89?.owner!==PROFILE)return;
 const bag=Gifts813.bagWith({[lifeID89()]:-1});if(!bag.items[lifeID89()])delete bag.items[lifeID89()];
 const patch={bag};if(mode===0)patch.rebirth89={...PROFILE.rebirth89,[questKey139()]:[r.stamp89,r.revived89+1]};
 if(!W81.persist(patch))return lifePanel89(true,'存储空间不足，未扣卡。');
 r.revived89++;r.waiting89=false;r.hp=Math.ceil(r.max*.6);r.inv=3;r.ui=0;r.bullets=r.bullets.filter(b=>dist(b,r)>220);r.zones=r.zones.filter(z=>z.w||dist(z,r)>z.size+70);
 for(const b of r.enemies)if(!b.boss&&dist(b,r)<105){Object.assign(b,point(r,angle(r,b),110));terrain92.probe(b,b.rad,true)}
 fx('crown85',r,'#7df9ff',157,.73);resume()
}
function tideClick(a,n){
 if(a.endsWith('139'))return handle139(a,n);
 if(a[0]==='j'&&a!=='journal100')return Journey109.command(a,n);
 switch(a){
 case 'tideStyle':changeTideStyle(n===1);break;
 case 'kit121':showKit121();break;
 case 'divineInfo':if(!run)divineGuide();break;
 case 'divine':if(!run&&divineArts[n]&&owner===account()){PROFILE.twins83??={};PROFILE.twins83.divine=n;saveProfile();$('.skyline99').outerHTML=divineDeck()}break;
 case 'secret':secret99();break;
 case 'insight':skySelect(n);break;
 case 'select91':
 case 'later91':{
  if(!run?.paused||!sheet?.classList.contains('picks91')||!run.offer91)return;
  if(a==='select91'&&!Arts91.train(run,run.offer91[n]))return;
  run.offer91=null;run.ui=0;run.inv=Math.max(run.inv,.45);resume();break
 }
 case 'arts91':if(run?.paused&&!run.done&&(sheet?.classList.contains('training91')||sheet?.querySelector('[data-do="resume"]')))modal(Arts91.panel(run,n,button),'training91');break;
 case 'learn91':if(run?.paused&&sheet?.classList.contains('training91')){Arts91.train(run,n);modal(Arts91.panel(run,Math.floor(n/10),button),'training91')}break;
 case 'back91':if(run?.paused&&sheet?.classList.contains('training91')){run.paused=false;pause()}break;
 case 'market99':Market99.open(0,'art');document.getElementById('foundry99').addEventListener('close',()=>lifePanel89(false),{once:true});break;
 case 'shop89':lifePanel89(false);break;
 case 'lifeBuy89':buyLife89();break;
 case 'revive89':revive89();break;
 case 'fall89':if(run?.waiting89){run.waiting89=false;finish(false,false,true)}break;
 case 'ascend89':apply89(n);break;
 case 'return100':takePage100(available100()[0]);break;
 case 'journal100':journal100();break;
 case 'voyage100':takePage100(relayPages100()[n]);break;
 case 'continue89':takePage100(available100().find(v=>v.key===voyageKey100()));break;
 case 'suspend89':if(checkpoint89(run,!!pendingSave100||!!run?.road109?.page)){home();window.__tideSync100?.()}break;
 case 'abandon94':if(forget89())home();break;
 case 'styleMenu':stylePanel();break;
 case 'style':case 'outfit':case 'path':
 if(a==='style')decor=n;else if(a==='path')route=n;else outfit=n;
 PROFILE.twins83??={};PROFILE.twins83.look=[decor,outfit,route];saveProfile();preview();stylePanel();break;
 case 'gift':gift(n);break;
 case 'evolve':evolve(n);break;
 case 'mode':mode=n;if(mode!==1)vow=0;if(mode===3)scene=0;if(mode===1)scene=Math.min(29,stages139());tideHome();if(!mode)openBoard();break;
 case 'board':openBoard();break;
 case 'vow':vow=n;preview();break;
 case 'rank':rankFilter=n;qPage=0;board();break;
 case 'qPage':qPage+=n;board();break;
 case 'take':chooseQ(quests[n]);break;
 case 'roll84':{const list=filtered();if(list.length)chooseQ(choose(list));break}
 case 'boon':setBoon(n);break;
 case 'single':tideSolo(run,n);resume();break;
 case 'again84':home();openBoard();break;
 case 'motions':motionMenu();break;
 case 'pose':previewPose(n);break;
 case 'fighter':selectFighter136(n);break;
 case 'freeTide136':releaseFighter136(n);break;
 case 'map':maps();break;
 case 'scene':if(!scenes[n]||mode===1&&n>stages139())return;scene=n;clearSheet();preview();break;
 case 'atlas':atlas(n||0);break;
 case 'pages':atlas(Math.floor(n/10000),n%10000);break;
 case 'start':{
  if(!roster[fighter]||owner!==account()||run&&!run.done||pending139)return;
   if(!window.Lab89?.battle&&!activeHero139(fighter))return !run&&purchase139(fighter);
   if(!canStart139())return;
  if(!allowed(roster[fighter].h))return selectFighter136(fighter);
  const cp=saved89(),pickedName=esc(roster[fighter].h.n);
  if(!cp&&!window.Lab89?.battle&&relayPages100().some(v=>v.key===voyageKey100()))modal('<h2>本机关卡没有完整战档</h2><p>这场战斗可能只保存在原设备。重新出战将替换原有记录。</p><div class="row">'+button('dismiss','返回')+button('restart89','改用 '+pickedName+' 重新出战')+'</div>');
  else if(cp&&!window.Lab89?.battle)modal(`<h2>已有续战存档</h2><p>${esc(roster[cp.fighter].h.n)} · ${round100(cp)}。重新出战将移除这份进度。</p><div class="row">${button('dismiss','返回')}${button('restart89',pickedName+' · 重新出战')}${button('continue89',esc(roster[cp.fighter].h.n)+' · 续战','gold',!allowed(roster[cp.fighter].h))}</div>`);
  else launch94(fighter,()=>start());
  break;
 }
 case 'restart89':if(!canStart139()||!eligible139(fighter))return;launch94(fighter,()=>{if(forget89())start();else home()});break;
 case 'next':if(!run?.report139?.win||run.lab89||mode!==1)return;
   if(scene<29){scene++;home();tideClick('start')}
   else if(volume139<19&&unlocked139(volume139+1)){volume139++;scene=0;vow=0;home();openBooks139()}
   break;
 case 'pause':pause();break;
 case 'resume':resume();break;
 case 'quit':finish(false,true);break;
 case 'skip89':upgrade(-1);break;
 case 'swap85':if(n<=0||n>=run.arms.length)return;run.slot=n;showChoices85();break;
 case 'rollLoot85':if(run.rolls>0||run.lab89?.roll){if(!run.lab89?.roll)run.rolls--;rollLoot85()}break;
 case 'upgrade':upgrade(n);break;
 case 'dash':dash();break;
 case 'tech':tactical88();break;
 case 'ult':unleash();break;
 }
}


const keys=new Set(),TAU=Math.PI*2,rand=Math.random;
const dist=(a,b)=>{const dx=a.x-b.x,dy=a.y-b.y;return Math.sqrt(dx*dx+dy*dy)},angle=(a,b)=>Math.atan2(b.y-a.y,b.x-a.x);
const point=(p,a,d)=>({x:p.x+Math.cos(a)*d,y:p.y+Math.sin(a)*d});
const load=src=>{const img=new Image();img.src=src;return img};
let mobsArt,bossArt,canvas,ctx,W,H,last;
let releaseTide=()=>{};
const liveField=()=>root.open&&book==='tide'&&run&&!run.paused&&!run.done&&!sheet;
Keys90.field(root,liveField);
// 点一下只放一招。大招、战技、秘技仍走原本的命中、距离、资源和冷却判断。
function quickCast(){
 if(!liveField())return;
 const r=run;
 if(ready88(r,true)&&unleash())return;
 if(ready88(r,false)&&tactical88())return;
 if(r.t>=r.nextR99)secret99();
}
function fieldInput(){
 const cv=canvas;
 const coord=e=>{const b=cv.getBoundingClientRect();return {x:(e.clientX-b.left)*W/b.width,y:(e.clientY-b.top)*H/b.height}};
 const begin=e=>{run.stick={...coord(e),id:e.pointerId,dx:0,dy:0,at:e.timeStamp,drag:false}};
 let tap=null;
 const slide=e=>{
  if(!liveField())return;
  if(e.pointerType==='mouse'&&tap&&!run.stick){
   if(Math.hypot(e.clientX-tap.clientX,e.clientY-tap.clientY)<7)return;
   begin(tap);tap=null;
  }
  const s=run.stick;if(!s||s.id!==e.pointerId)return;
  const p=coord(e),len=dist(p,s),d=Math.max(45,len);
  if(len>8)s.drag=true;
  s.dx=(p.x-s.x)/d;s.dy=(p.y-s.y)/d;
 };
 const clearMouse=Keys90.mousePair(cv,()=>liveField()&&!run.stick,(e,bit,on,cancelled)=>{
  if(bit===2){
   if(on&&liveField()){tap=null;dash()}
   return;
  }
  if(on){tap={clientX:e.clientX,clientY:e.clientY,pointerId:e.pointerId};return}
  const cast=!cancelled&&tap&&Math.hypot(e.clientX-tap.clientX,e.clientY-tap.clientY)<7;
  tap=null;
  if(run?.stick?.mouse)run.stick=null;
  if(cast)quickCast();
 });
 releaseTide=()=>{tap=null;clearMouse();if(run)run.stick=null};
 cv.onpointerdown=e=>{
  if(e.pointerType==='mouse'||e.button!==0||!liveField()||run.stick)return;
  e.preventDefault();try{cv.setPointerCapture(e.pointerId)}catch{}
  tap=null;begin(e);
 };
 cv.onpointermove=e=>{
  if(e.pointerType==='mouse'&&!(e.buttons&1))return;
  slide(e);
  if(e.pointerType==='mouse'&&run?.stick?.id===e.pointerId)run.stick.mouse=true;
 };
 cv.onpointerup=cv.onlostpointercapture=cv.onpointercancel=e=>{
  if(e.pointerType==='mouse'||run?.stick?.id!==e.pointerId)return;
  const s=run.stick;run.stick=null;
  if(e.type==='pointerup'&&!s.drag&&e.timeStamp-s.at<255&&dist(coord(e),s)<8)quickCast();
 };
 for(const [sel,fire] of [['.tech88',tactical88],['.secret99',()=>secret99()],['.ult',unleash],['.dash',dash]]){
  const b=$(sel);
  b.onpointerdown=e=>{
   if(e.button!==0||b.disabled||!liveField())return;
   e.preventDefault();fire();
  };
 }
}
let late91=0,light91=false;
const touch125=matchMedia('(pointer:coarse)').matches||navigator.maxTouchPoints>0;
let lastPaint125=0;

function fit(keepStick=false){
 if(!run||!canvas?.isConnected)return;
 const w=canvas.clientWidth,h=canvas.clientHeight;if(!w||!h)return;
 const scale=Math.min(1.8,Math.max(.58,Math.min(w,h)/570)),desk=w>=1040&&h>=620,low=light91||document.body.classList.contains('perf-eco'),dpr=Math.min(devicePixelRatio||1,touch125?2:(low?1:2),Math.sqrt((touch125?1550000:desk?(low?3686400:8294400):1950000)/Math.max(1,w*h)));
 W=w/scale;H=h/scale;const pw=Math.max(1,Math.round(w*dpr)),ph=Math.max(1,Math.round(h*dpr));
 if(canvas.width!==pw)canvas.width=pw;if(canvas.height!==ph)canvas.height=ph;
 ctx.setTransform(pw/W,0,0,ph/H,0,0);ctx.imageSmoothingEnabled=true;
 if(keepStick!==true){run.stick=null;render()}
}
// level 为当前等级，门槛按目标等级计算。尾数 5 加中阶，尾数 0 只加大阶。
function xpNeed87(level){
 const n=level-1,k=Math.min(49,n);
 const target=level+1,major=Math.floor(target/10),mid=Math.floor((target+5)/10);
 // 普通需求递增到 50 级后，每级加 142。五级、十级关口额外加算。
 const base=20+14*n+Math.round((k*(k-1)+96*(n-k))*4/3);
 return base+60*mid*(mid+1)/2+120*major*(major+1);
}
const waveTime87=12;
// 题签、战术提示、主力行动、主力特性、墨色、题图
const waves87=[
 ['雾起长汀','游兵合围 · 拾玉蓄势',0,0,'#65edcf',0],
 ['双翼渡江','两翼夹击 · 纵向突围',1,0,'#7acbff',4],
 ['铁骑破阵','重甲冲锋 · 横移避锋',2,1,'#ffad7d',9],
 ['星落千山','远射成阵 · 绕行近身',3,1,'#d9b2ff',12],
 ['镜湖叠影','分身环绕 · 留出退路',4,2,'#92f1ee',3],
 ['赤潮焚野','爆裂追兵 · 远离红圈',0,3,'#ff8976',7]
];
const waveAt87=n=>waves87[(Math.max(1,n)-1)%waves87.length];
function nextWave87(r){
 const n=++r.round87,w=waveAt87(n);
 if(n>1&&r.hp>0){const heal=r.waveHits89===r.hits?15:6;r.hp=Math.min(r.max,r.hp+heal)}
 r.ui=0;
 missionWave89(r,n);queueLog100(r);
 const el=$('.scroll87');
 const order=mode===0?(n===currentQ().waves?'最终决战':isLeader89(n,currentQ())?'首领出阵':isFlag89(n)?'旗卫出阵':n%20===1?'第 '+(1+Math.floor(n/20))+' 章':''):'';
 const tactics91=['双翼合围','预判冲阵','交叉封路','精锐护阵','统帅齐射'];
 if(n%20===0){
  for(const b of r.enemies){
   const boost=1+.28/(1+.28*(n/20-1));
   b.max*=boost;b.hp*=boost;b.hit*=1+.18/(1+.18*(n/20-1));b.speed*=1.028
  }
 }
 const warning=n%20===0?'敌军跃升 · '+tactics91[Math.min(4,n/20-1)]:order?order+' · '+(isFlag89(n)?'夺取青旗':'迎击怪潮'):n===1?openings87[r.f.i][0]+'来袭 · 拾玉蓄势':w[1];
 el.style.setProperty('--ink87',w[4]);el.style.setProperty('--view87',bg(w[5]));
 el.innerHTML=`<div class="chapter87"><span>第 ${pad(n)} ${mode===0?'波':'轮'}</span><strong>${w[0]}</strong><small>敌军 +${surgeSize90(r,n)} · ${warning}</small></div>
 <svg viewBox="0 0 430 90" preserveAspectRatio="none" aria-hidden="true"><g fill="none" stroke="currentColor"><path d="M5 45 32 12H139l8 -6h136l8 6h107l27 33-27 33H291l-8 6H147l-8-6H32Z"/><path d="M0 45 30 8H112m206 0h82l30 37-30 37H318m-206 0H30L0 45M17 45l16-18 16 18-16 18zM381 45l16-18 16 18-16 18z"/><path fill="currentColor" d="m33 33 5 12-5 12-5-12zm364 0 5 12-5 12-5-12zM52 45l10-2 32 2-32 2zm326 0-10-2-32 2 32 2z"/></g></svg>`;
 el.hidden=false;
 if(n>1)fx('wave',r,w[4],285,.62,0,{spread:Math.PI});
}
// 只改前两轮新生小怪，不改英雄属性、首领、掉落和计分。第二轮修正减半。
const openings87=[
 // 阵形、第一轮生命系数、行速系数。索引与 roster 一致。
 ['簇拥',.92,.80],['纵列',.84,.61],['扇阵',1,.87],['扇阵',.84,.78],['围阵',1,.94],
 ['散兵',.87,.75],['纵列',.87,.74],['扇阵',.87,.77],['围阵',1,.89],['纵列',.94,.68],
 ['扇阵',.98,.83],['簇拥',.94,.72],['扇阵',.96,.82],['扇阵',.98,.88],['围阵',1,.93],
 ['围阵',.98,.88],['纵列',1,.83],['簇拥',.84,.71],['簇拥',.85,.73],['纵列',.92,.76]
];
function openingAngle87(r,j,count,heading){
 const form=openings87[r.f.i][0];
 if(form==='纵列')return heading+(j%2)*Math.PI+(rand()-.5)*.075;
 if(form==='簇拥')return heading+Math.floor(j/3)*Math.PI+(rand()-.5)*.29;
 if(form==='扇阵')return heading+(j/(count-1)-.5)*1.65;
 if(form==='围阵')return heading+j*TAU/count;
 return heading+j*TAU/count+(rand()-.5)*.6;
}
// 每逢十级独立选择进阶，不占副武器栏。加成为加法，避免长局指数增长。
const paths89=[
 ['破军','主武器基础伤害 +32%'],
 ['长生','生命上限 +40，回复 60 点'],
 ['追风','移速 +16，拾取范围 +38'],
 ['连星','攻速倍率 +0.18，上限 3.2'],
 ['玄甲','承伤倍率 −0.08，最低 0.32'],
 ['震岳','对首领和旗卫的武器伤害 +28%']
];
function ascend89(r){
 const k=r.level/10;
 const options=[0,1,[2,3,4,5][(k-1)%4]];
 if(options[2]===3&&r.rate>=3.2||options[2]===4&&r.armor<=.32)options[2]=5;
 r.choices89=options;
 modal(`<small>第 ${k} 次进阶　·　等级 ${r.level}</small><h2>天命进阶</h2><p>${r.level%20===0?"新武器栏已解锁 · ":""}武器上限 ${Weapons89.cap(r)}。选择一项整局强化，不占武器栏。下次进阶在 ${r.level+10} 级。</p>
 <div class="picks">${options.map(i=>button('ascend89:'+i,`<img alt="" src="ink/dragon_${i+1}.webp"><div><b>${paths89[i][0]}</b><small>${paths89[i][1]}</small></div>`,'rank4')).join('')}</div>`,'ascend89');
}
function apply89(i){
 const r=run;if(!r?.paused||!r.choices89?.includes(i))return;
 r.choices89=null;r.asc89.push(i);
 if(i===1){r.max+=40;r.hp=Math.min(r.max,r.hp+60)}
 if(i===2){r.speed+=16;r.range+=38}
 if(i===3)r.rate=Math.min(3.2,r.rate+.18);
 if(i===4)r.armor=Math.max(.32,r.armor-.08);
 if(i===0)r.main89=(r.main89||0)+.32;
 if(i===5)r.elite89=(r.elite89||0)+.28;
 r.inv=Math.max(.6,r.inv);fx('crown85',r,'#ffdb80',145,.8);resume();
}
// 山海战册。战局按任务，闯关按地图和誓约，无尽按地图分槽。
// 只存游戏数据，不持久化画布、计时器、技能闭包和 DOM。
const voyageKey100=(m=mode,j=mission,a=scene,v=vow,c=activeVolume139())=>(c&&m<2?'v'+c+':':'')+(m===3?'nine109':m===0?'q'+j:m===1?'s'+a+'-'+v:'e'+a);
const slot89=(j=mission,u=owner)=>'wss-tide89:'+JSON.stringify([u,j]);
const relayArchive100=(u,key)=>'wss-tide100:'+JSON.stringify([u,key]);
const record100=()=>data().relay100||{pages:[],seen:{}};
const relayPages100=()=>record100().pages||[];
const voyageLive100=()=>!!(root.open&&book==='tide'&&run&&!run.done&&owner===account());
const canLog100=()=>window.__wssCanWrite81?.()!==false&&!window.Credit89?.stale;
let pendingSave100=0,relayWarning100='',ack100='',rev100=0,change100=0;
const date100=v=>new Date(v.at).toLocaleString('zh-CN',{month:'numeric',day:'numeric',hour:'2-digit',minute:'2-digit'});
const round100=v=>v.mode===3?'第 '+Math.min(9,(v.depth109||0)+1)+' 渡':'第 '+(v.wave||1)+(v.mode===0?' 波':' 轮');
const title100=v=>(v.volume139?'卷 '+numbered139(v.volume139)+' · ':'')+(v.mode===3?'图号 '+v.seed109:(v.mode===0?quests[v.mission]?.title:scenes[v.scene])||'山海');
const status100=v=>{
 if(relayWarning100&&navigator.onLine||relayWarning100.includes('空间'))return relayWarning100;
 if(!v?.body)return '仅此设备';
 if(v.token===ack100&&rev100)return '云端已存 · R'+rev100;
 if(!navigator.onLine)return '离线 · 已存本机';
 return window.__tideLinked100?.()?'本机已存 · 待同步':'本机已存';
};
function updateBadge100(){
 if(!root.open||book!=='tide'||owner!==account())return;
 const page=run?relayPages100()[0]:available100()[0];
 for(const e of root.querySelectorAll('[data-sync100]'))e.textContent=status100(page)
}
function relayTab100(){
 const pages=available100(),v=pages[0];
 if(!v)return '';
 return '<section class="relayTide100">'+button('return100',portrait(roster[v.fighter].h)+'<b class="short121">续战</b><span><b>续战 · '+esc(roster[v.fighter].h.n)+'　'+round100(v)+'</b><small>'+modes[v.mode]+' · '+esc(title100(v))+'　<i data-sync100>'+esc(status100(v))+'</i></small></span>','',!allowed(roster[v.fighter].h))+button('journal100','战册 ›')+'</section>'
}
function journal100(){
 const pages=available100();
 modal('<div class="row label"><h2>山海战册</h2>'+button('dismiss','返回')+'</div><p>选择一场战斗继续。切换设备前请留意云端已存提示。</p><div class="voyageList100">'+pages.map(v=>button('voyage100:'+relayPages100().indexOf(v),portrait(roster[v.fighter].h)+'<span><b>'+esc(roster[v.fighter].h.n)+' · '+round100(v)+'　Lv.'+v.level+'</b><small>'+modes[v.mode]+' · '+esc(title100(v))+(v.mode===1?' · '+vows[v.vow]:'')+'<br>'+date100(v)+(v.body?'':' · 仅此设备')+(!allowed(roster[v.fighter].h)?' · 请解除封将':'')+'</small></span>','',!allowed(roster[v.fighter].h))).join('')+'</div>','voyageBook100')
}
// Dense tables avoid repeating dozens of object keys for every soldier and projectile.
function packTable100(items){
 const columns=[],seen=new Set();
 for(const x of items)for(const k in x)if(!seen.has(k)&&x[k]!=null){
  if(typeof x[k]==='function'||k==='tail92')continue;
  seen.add(k);columns.push(k)
 }
 const rows=items.map(x=>{
  const row=[];
  for(const k of columns){
   const v=x[k];row.push(typeof v==='number'&&!Number.isInteger(v)?Math.round(v*10000)/10000:v)
  }
  while(row.length&&row.at(-1)==null)row.pop();
  return row
 });
 return [columns,rows]
}
function unpackTable100([cols,rows]){
 if(cols.length>160||rows.length>5000||cols.some(c=>typeof c!=='string'||!/^[a-zA-Z0-9_]+$/.test(c)||c in Object.prototype))throw Error('战场数据无效');
 return rows.map(row=>{
  if(row.length>cols.length)throw Error('战场数据缺列');
  const value={};
  for(let j=0;j<row.length;j++)if(row[j]!=null)value[cols[j]]=row[j];
  return value
 })
}
const plainArm100=({h,...a})=>a;
// Save each cast once. Sibling events share the same damage budget and trap victims.
const deferredSpec101=new Map([
 ['tether',[18,false,'b']],
 ['snare',[0,false,'']],
 ['rocket',[0,false,'p']],
 ['sniper',[1,false,'b']],
 ['ravens',[5,false,'']],
 ['foxfire',[6,false,'']],
 ['ice',[7,false,'p']],
 ['spin',[8,false,'j']],
 ['lance',[9,false,'']],
 ['detonate',[12,false,'']],
 ['finish',[13,false,'']],
 ['curtain',[17,false,'j']],
 ['surge',[19,false,'j']],
 ['launch',[0,true,'v']],
 ['explode',[0,true,'v']],
 ['eagle',[1,true,'']],
 ['blades',[3,true,'j']],
 ['lantern',[6,true,'j']],
 ['petal',[8,true,'v']],
 ['knuckle',[10,true,'']],
 ['echo',[11,true,'']],
 ['shadow',[12,true,'']],
 ['judgement',[14,true,'']],
 ['fracture',[16,true,'j']],
 ['blossom',[17,true,'v']]
]);
function packDelayed101(r,indexes){
 const active=r.queue88.filter(e=>!e.done);
 if(!active.length)return;
 const casts=[],keys=new Map(),events=[];
 // A dead target can leave the active list before its follow-up arrives. Keep its last
 // position for retargeting and retain dead entries in the per-cast target counts.
 const ref=b=>b==null?null:indexes.get(b)??[b.x,b.y];
 for(const e of active){
  const a=e.cast;
  if(!keys.has(a)){
   keys.set(a,casts.length);
   casts.push({i:a.i,secret:a.secret,ult:a.ult,origin:a.origin,a:a.a,d:a.d,p:a.p,target:ref(a.target),
    paid:Array.from(a.paid,([b,n])=>[ref(b),n]),traps:a.traps,placed:a.placed,caught:a.caught&&Array.from(a.caught,ref)})
  }
  const type=deferredSpec101.get(e.kind)[2];
  events.push([e.at,keys.get(a),e.kind,type==='b'?ref(e.arg):e.arg])
 }
 return {casts,events}
}
function unpackDelayed101(s){
 const packet=s.pending101;
 delete s.pending101;
 if(!packet)return [];
 const check=v=>{if(!v)throw Error('待执行战技数据无效')};
 const point=p=>{check(p&&Number.isFinite(p.x)&&Number.isFinite(p.y));return {x:p.x,y:p.y}};
 const ref=k=>{
  if(Array.isArray(k)){check(k.length===2&&k.every(Number.isFinite));return {x:k[0],y:k[1],hp:0,max:1,stacks88:0}}
  check(Number.isInteger(k)&&!!s.enemies[k]);return s.enemies[k]
 };
 check(Array.isArray(packet.casts)&&packet.casts.length<=160&&Array.isArray(packet.events)&&packet.events.length<=512);
 const casts=packet.casts.map(v=>{
  check(Number.isInteger(v.i)&&!!roster[v.i]&&typeof v.secret==='boolean'&&typeof v.ult==='boolean'&&Number.isFinite(v.a)&&Number.isFinite(v.d));
  check(Array.isArray(v.paid)&&v.paid.length<=1200);
  const paid=new Map(v.paid.map(([b,n])=>{check(Number.isFinite(n)&&n>=0);return [ref(b),n]}));
  const a={i:v.i,secret:v.secret,ult:v.ult,a:v.a,d:v.d,origin:point(v.origin),target:v.target==null?null:ref(v.target),paid};
  if(v.secret)a.p=point(v.p);
  if(v.traps){
   check(Array.isArray(v.traps)&&v.traps.length===3&&Array.isArray(v.caught)&&v.caught.length<=5&&Number.isFinite(v.placed));
   a.placed=v.placed;a.traps=v.traps.map(p=>({...point(p),snap:Number.isFinite(p.snap)?p.snap:undefined}));a.caught=new Set(v.caught.map(ref))
  }
  return a
 });
 return packet.events.map(([at,key,kind,value])=>{
  const spec=deferredSpec101.get(kind),cast=casts[key];
  check(spec&&Number.isFinite(at)&&at>=s.t-.1&&at<=s.t+3&&Number.isInteger(key)&&cast&&cast.i===spec[0]&&cast.secret===spec[1]);
  if(kind==='snare')check(cast.traps&&cast.caught);
  if(kind==='detonate'||kind==='finish'||kind==='curtain'||kind==='shadow')check(cast.target);
  let arg;
  if(spec[2]==='j'){check(Number.isInteger(value)&&value>=0&&value<10);arg=value}
  if(spec[2]==='b')arg=ref(value);
  if(spec[2]==='p'||spec[2]==='v')arg=point(value);
  return {at,cast,kind,arg}
 })
}
function restoreTraps101(r){
 const seen=new Set();
 for(const e of r.queue88){
  const cast=e.cast;
  if(e.kind!=='snare'||seen.has(cast))continue;
  seen.add(cast);
  const life=2.1+cast.placed-r.t;
  if(life>0)for(const trap of cast.traps)fx('trap88',trap,r.f.color,41,2.1,cast.a,{trap,life})
 }
}
function snapshot100(r){
 const s={};
 for(const k in r)if(typeof r[k]==='boolean'||Number.isFinite(r[k]))s[k]=r[k];
 s.live100=true;if(r.road109)s.road109=r.road109;
 s.never100=['next90','bossAt','terrainAt'].filter(k=>r[k]===Infinity);
 for(const k of ['flowLog','learn91','gifts','evo','asc89','history88','mark','drops89','field88','skyPools','relic891','offer91','options99'])s[k]=r[k];
 s.arms=r.arms.map(plainArm100);
 const indexes=new Map(r.enemies.map((b,i)=>[b,i]));
 const weapon=w=>!w?null:r.arms.includes(w)?r.arms.indexOf(w):plainArm100(w);
 s.pending101=packDelayed101(r,indexes);
 s.enemies=packTable100(r.enemies);
 s.orbs=packTable100(r.orbs);
 s.bullets=packTable100(r.bullets);
 s.zones=packTable100(r.zones.map(z=>({...z,w:weapon(z.w)})));
 s.shots=packTable100(r.shots.map(({target,hit,w,tail92,...v})=>({...v,w:weapon(w),target:indexes.get(target),hit:Array.from(hit||[],b=>indexes.get(b)).filter(Number.isInteger)})));
 // Restore the choice itself, never its HTML. Do not award an upgrade twice.
 if(r.paused&&sheet){
  const commands=[...sheet.querySelectorAll('button[data-do]')].map(el=>el.dataset.do.split(':'));
  const kind=['upgrade','evolve','single','ascend89','gift','boon','insight','select91'].find(k=>commands.some(([a])=>a===k));
  if(kind){
   s.decision100=kind;s.options100=commands.filter(([a])=>a===kind).map(([,i])=>Number(i));
   if(kind==='upgrade')s.picks=r.picks.map(plainArm100)
  }
 }
 return JSON.stringify(s)
}
function unpack100(body){
 const s=JSON.parse(body);
 if(!s.live100){s.queue88=[];return s} // old 20-wave checkpoint, taken before the next wave
 for(const k of ['enemies','orbs','bullets','zones','shots'])s[k]=unpackTable100(s[k]);
 s.queue88=unpackDelayed101(s);
 for(const k of ['next90','bossAt','terrainAt'])if(s.never100?.includes(k))s[k]=Infinity;
 for(const z of [...s.shots,...s.zones])if(Number.isInteger(z.w))z.w=s.arms[z.w];
 for(const shot of s.shots){
  shot.target=s.enemies[shot.target];shot.hit=new Set(shot.hit.map(i=>s.enemies[i]).filter(Boolean))
 }
 return s
}
function validateState100(s){
 return s&&Journey109.valid(s.road109)&&[s.x,s.y,s.level,s.hp,s.t,s.max,s.round87,s.stamp89??0].every(Number.isFinite)&&s.hp>0&&s.level>=1&&Number.isInteger(s.round87)&&s.round87>=0&&
  ['history88','drops89','orbs','enemies','bullets','zones','arms','gifts','evo','asc89'].every(k=>Array.isArray(s[k]))&&
  s.arms.length&&s.arms.every(w=>roster[w?.i]&&Number.isFinite(w.dmg)&&typeof w.name==='string'&&!/[<>]/.test(w.name))&&
  s.enemies.every(e=>e&&Number.isFinite(e.x+e.y+e.hp))&&(!s.picks||s.picks.every(w=>w&&typeof w.name==='string'&&typeof w.info==='string'&&!/[<>]/.test(w.name)))&&
  (!s.learn91||s.learn91.every(v=>Number.isInteger(v.id)&&v.id>=0&&v.id<5000))
}
function validPage100(v){
 return v&&[v.fighter,v.mission,v.scene,v.vow,v.mode,v.route,v.decor,v.outfit,v.wave,v.level].every(Number.isInteger)&&roster[v.fighter]&&quests[v.mission]&&scenes[v.scene]&&vows[v.vow]&&modes[v.mode]&&paths[v.route]&&styles[v.decor]&&outfits[v.outfit]&&Number.isInteger(v.volume139??0)&&!!C139.books[v.volume139??0]&&(v.mode<2||!v.volume139)&&v.key===voyageKey100(v.mode,v.mission,v.scene,v.vow,v.volume139??0)&&v.wave>=0&&(v.mode!==0||v.wave<=quests[v.mission].waves)
}
function archivedPage100(v){
 try{const old=JSON.parse(localStorage.getItem(relayArchive100(owner,v.key)));return old?.token===v.token?old:null}catch{return null}
}
function available100(){
 return relayPages100().filter(v=>validPage100(v)&&(v.body||archivedPage100(v)))
}
function openPage100(v){
 if(!validPage100(v))return null;
 try{
  const body=v.body||archivedPage100(v)?.body;
  if(!body||/"(__proto__|prototype|constructor)"\s*:/.test(body))return null;
  const state=unpack100(body);
  return validateState100(state)&&(state.volume139??0)===(v.volume139??0)&&(v.mode!==3||state.road109?.seed===v.seed109&&state.road109?.depth===v.depth109&&(state.road109.page||state.road109.field))?{...v,state}:null
 }catch{return null}
}
function saved89(){
 if(owner!==account())return null;
 return openPage100(relayPages100().find(v=>v.key===voyageKey100()))
}
function savePages100(u,pages,seen){
 if(profile139===PROFILE&&owner===u&&!check139()){
  relayWarning100='另一窗口已更新战册 · 请重新进入';if(!document.hidden)showToast(relayWarning100);return false
 }
 const d=PROFILE.twins83??={},before=d.relay100;
 // Reserve room for account slots, backup, tower defense and the rest of the profile.
 let size=0;
 try{
  const kept=pages.map((v,i)=>{
   size+=v.body?.length||0;
   if(i===0||!v.body||size<=570000)return v;
   localStorage.setItem(relayArchive100(u,v.key),JSON.stringify(v));
   const {body,...index}=v;return index
  });
  d.relay100={pages:kept,seen};
  if(!W81.persist({twins83:d},true))throw Error('未能保存战册');
  relayWarning100='';return true
 }catch{
  if(before)d.relay100=before;else delete d.relay100;
  relayWarning100='本机空间不足 · 未保存';
  if(!document.hidden)showToast(relayWarning100);return false
 }
}
function checkpoint89(r,force=false){
 if(!r||r!==run||!voyageLive100()||!canLog100()||profile139!==PROFILE||r.hp<=0||r.lab89||r.waiting89)return false;
 clearTimeout(pendingSave100);pendingSave100=0;
 const key=voyageKey100(),pages=relayPages100();
 if(!force&&pages[0]?.key===key&&pages[0].token===r.localToken100&&r.savedT100===r.t)return true;
 const at=Date.now(),token=at.toString(36)+'-'+(++change100)+'-'+Math.random().toString(36).slice(2,9);
 const page={key,token,at,mission,scene,vow,mode,volume139:r.volume139||0,fighter,route,decor,outfit,...(mode===3?{seed109:r.road109.seed,depth109:r.road109.depth}:{}),wave:r.round87,level:r.level,body:snapshot100(r)};
 const seen=record100().seen||{};
 if(!savePages100(owner,[page,...pages.filter(v=>v.key!==key)],mode===0?{...seen,[questKey139()]:1}:seen))return false;
 r.localToken100=token;r.savedT100=r.t;updateBadge100();return true
}
function queueLog100(r){
 if(!voyageLive100()||r.lab89||pendingSave100)return;
 pendingSave100=setTimeout(()=>{pendingSave100=0;if(run===r)checkpoint89(r,true)},65)
}
function forget89(){
 clearTimeout(pendingSave100);pendingSave100=0;
 if(run?.lab89)return true;
 if(owner!==account()||!canLog100()||profile139!==PROFILE)return false;
 const key=voyageKey100(),booklet=record100();
 const seen=booklet.seen||{};
 if(!savePages100(owner,booklet.pages.filter(v=>v.key!==key),mode===0?{...seen,[questKey139()]:1}:seen))return false;
 try{localStorage.removeItem(relayArchive100(owner,key));if(!mode&&!volume139)localStorage.removeItem(slot89())}catch{}
 return true
}
function migrate89(u){
 if(!u||u!==account()||!canLog100())return;
 const pages=[...relayPages100()],seen={...record100().seen};let changed=false;
 try{
  for(const k of Object.keys(localStorage)){
   if(!k.startsWith('wss-tide89:'))continue;
   try{
    const [name,j]=JSON.parse(k.slice('wss-tide89:'.length));
    if(name!==u||!Number.isInteger(j)||!quests[j]||seen[j]||pages.some(p=>p.key==='q'+j))continue;
    const cp=JSON.parse(localStorage.getItem(k)),s=cp?.state;
    if(cp.mission!==j||!validateState100(s)||s.cleared89%20!==0||s.cleared89<20||s.cleared89>=quests[j].waves)continue;
    const page={key:'q'+j,token:'legacy-'+j+'-'+(s.stamp89||0),at:s.stamp89||Date.now(),mission:j,scene:quests[j].land,vow:0,mode:0,fighter:cp.fighter,route:cp.route,decor:cp.decor,outfit:cp.outfit,wave:s.cleared89+1,level:s.level,body:JSON.stringify(s)};
    if(validPage100(page)){pages.push(page);seen[j]=1;changed=true}
   }catch{}
  }
  if(changed)savePages100(u,pages,seen)
 }catch{}
}
function continue89(v=saved89()){
 if(!v||owner!==account()||!allowed(roster[v.fighter].h)||!check139())return;
 if(!activeHero139(v.fighter)){
  if(v.volume139||v.state.crew139)return showToast('请先解锁本战册的角色');
  const g=growth139();g.heroes[v.fighter].owned=true;g.rev++;
  if(!save139({...data(),growth139:g}))return showToast('旧战册继承未保存，请重试')
 }
 if(v.mode<2)volume139=v.volume139||0;
 if(!(v.state.stamp89>0))v.state.stamp89=v.at||Date.now();
 v.state.resumeToken139=v.token;
 ({mode,mission,scene,vow,fighter,route,decor,outfit}=v);rankFilter=currentQ().rank;
 start(v.state)
}
function takePage100(v){
 if(run&&!run.done||!v||owner!==account())return;
 if(!openPage100(v))return showToast('本条战册无法恢复，已保留原档');
 launch94(v.fighter,()=>{
  const current=relayPages100().find(x=>x.key===v.key);
  if(current?.token!==v.token)return home();
  continue89(openPage100(current))
 },v.scene)
}
function savedButton89(){
 const v=available100().find(e=>e.key===voyageKey100());
 if(!v||v===available100()[0])return '';
 return button('continue89','续战 · '+esc(roster[v.fighter].h.n)+' · '+round100(v),'wide keep89',!allowed(roster[v.fighter].h))
}
function decision100(r){
 const kind=r.decision100;
 if(!kind)return false;
 delete r.decision100;
 freeze();render();
 if(kind==='upgrade')showChoices85();
 else if(kind==='select91')modal(Arts91.choice(r,button),'forge89 picks91');
 else if(kind==='insight')offer99(r,r.options100);
 else if(kind==='gift')eventChoice(r.options100);
 else if(kind==='boon')endlessChoice(r.options100);
 else showRise100(r);
 return true
}
function hideVoyage100(){
 if(!voyageLive100()||run.lab89||run.waiting89)return;
 if(!run.paused)pause();
 else checkpoint89(run,!!pendingSave100)
}
document.addEventListener('visibilitychange',()=>{if(document.hidden)hideVoyage100()},true);
window.addEventListener('pagehide',hideVoyage100,true);
window.TideRelay100={
 playing:voyageLive100,
 received(u,b,rev){
  if(u!==account())return;
  const page=b?.profile?.twins83?.relay100?.pages?.[0];
  ack100=page?.token||'';rev100=rev||0;
  if(page?.token===relayPages100()[0]?.token)relayWarning100='';
  updateBadge100()
 },
 changed(u){
  ack100='';rev100=0;relayWarning100='';
  if(u!==account())return;
  migrate89(u);
  if(root.open&&book==='tide'&&!run&&owner===u){stop();tideHome()}
 },
 warn(msg){if(voyageLive100()||root.open&&book==='tide'){relayWarning100=msg;updateBadge100()}}
};
function preload94(i,s){
 const hero=WSSMotion84.load(i);
 hero.fetchPriority='high';
 mobsArt??=load('ink/mobs88.webp');bossArt??=load('ink/boss88.webp');
 return [hero,mobsArt,WSSLand88.layer(s)]
}
function launch94(i,begin,s=scene){
 if(!roster[i]||owner!==account()||profile139!==PROFILE)return;
 if(!allowed(roster[i].h)){if(!run)selectFighter136(i);return}
 const assets=preload94(i,s),ticket=++launchTicket94;
 terrain92.prepare(s);
 if(assets.every(im=>im.naturalWidth)){begin();return}
 const wasDone=run?.done;
 modal(`<div class="loading94" style="--land:${bg(s)}"><small>${terrain92.layouts[s][3]}</small><h2>${scenes[s]}</h2><p>正在准备战场 · 暂未计时</p><progress value="0" max="${assets.length}"></progress></div>${button(wasDone?'home':'dismiss','返回选将','wide')}`,'arrival94');
 const waiting=sheet,bar=$('.loading94 progress');
 const ready=assets.map(im=>im.decode().catch(()=>{}).then(()=>bar.value++));
 let timer94;
 Promise.race([Promise.all(ready),new Promise(resolve=>{timer94=setTimeout(resolve,5500)})]).then(()=>{
  clearTimeout(timer94);
  if(ticket!==launchTicket94||waiting!==sheet||!root.open||owner!==account())return;
  if(document.hidden){home();return}
  if(!allowed(roster[i].h)){home();selectFighter136(i);return}
  begin()
 })
}
function start(saved=null){
 if(!saved&&!canStart139())return;
 if(!saved&&!window.Lab89?.battle&&!eligible139(fighter))return;
 if(mode===3&&window.Lab89?.battle&&!saved){mode=2;scene=0}
 theatre94.warm();
 terrain92.prepare(scene);
 stop();root.classList.add('live');root.scrollTop=0;
 const f=roster[fighter],z=zone(scene);
 preload94(fighter,scene);
 run={revived89:0,stamp89:saved?.stamp89??(saved?0:Date.now()),hits:0,dashes:0,rolls:2,slot:1,charge:25,gifts:[],evo:[],eventAt:16,cycle:1,beat:0,t:0,x:0,y:0,hp:f.hp,max:f.hp,speed:f.speed*(z===0?1.1:1),power:z===3?1.12:1,rate:1,range:z===1?145:96,
  f,simpleTide:!!data().simpleTide,autoPicks:0,flowLog:[],pickAfterTide:tideGap,growAfterTide:tideGap,level:1,xp:0,need:xpNeed87(1),round87:0,eco90:document.body.classList.contains('perf-eco'),next90:3,roster90:0,heading90:rand()*TAU,waveStart89:-99,kills:0,gems:0,dir:0,inv:1,dash:0,cool:0,wave:0,
  arms:[{...f,k:-1,e:-1,r:0,wait:0,count:0}],enemies:[],shots:[],orbs:[],fx:[],zones:[],bullets:[],bossAt:mode===1?40:mode===2?45:scene%5===3?30:35,bosses:0,ui:0};
 Object.assign(run,{rank:mode===0?currentQ().rank:0,guard:0,marks:0,ult:0,time:0,high:0,dashRate:1,armor:1,extraCharge:0,walk:0,hitAt:-10,attackAt:-10,castAt:-10,dashAt:-10});
 Object.assign(run,{total88:0,direct88:0,qTime:0,eTime:0,qHits:3,eHits:0,casts88:0,prompt88:0,lastBasic:-10,fervor:0,queue88:[],history88:[{x:0,y:0,hp:f.hp,t:0}],remember88:.1});
 Object.assign(run.arms[0],{name:kit88()[0],desc:kit88()[1]});
 Object.assign(run,{asc89:[],swift89:0,cleared89:0,flags89:0,combos89:0,clean89:0,rush89:0,drops89:[]});
 if(mode===0){run.bossAt=run.terrainAt=Infinity;aimMark(run)}
 if(mode===1){if(vow===1)run.speed*=1.3;if(vow===2)run.power*=2;if(vow===3)run.bossAt=30}
 if(route===1){run.speed*=1.25;run.max*=.85}
 if(route===2){run.speed*=.85;run.max*=1.65}
 if(route===3){run.power*=1.4;run.max*=.75}
 if(route===4){run.range*=2;run.power*=.85}
 if(!saved&&route===5)equip(item(4000+Math.floor(rand()*1000)+5000*Math.floor(rand()*10)));
 if(!saved&&!window.Lab89?.battle)Relics891.gear(run);
 if(!saved&&!window.Lab89?.battle){window.Treasury113?.tide(run);apply139(run)}
 run.hp=run.max=Math.round(run.max);run.history88[0].hp=run.hp;
 run.solo89=mode===1&&vow===2;
 if(!saved&&window.Lab89?.battle){run.lab89=Lab89.take();run.power*=run.lab89.power;run.round87=mode===0?0:run.lab89.wave-1;if(run.lab89.weapon&&!run.solo89)equip(Weapons89.weapon(run.lab89.weapon-1,3))}
 if(!saved&&!run.lab89)run.aid96=window.Cross96?.captain()?.id??-1;
 if(saved)Object.assign(run,saved,{f,eco90:document.body.classList.contains('perf-eco'),need:xpNeed87(saved.level),paused:false,done:false,stick:null,ui:0,inv:Math.max(.7,saved.inv)});
 if(!Array.isArray(run.flowLog))run.flowLog=[];
 else run.flowLog=run.flowLog.slice(0,6).filter(v=>typeof v==='string'&&v.length<120);
 run.simpleTide=run.simpleTide===true;
 if(!Number.isSafeInteger(run.autoPicks)||run.autoPicks<0)run.autoPicks=0;
 // 旧存档曾在 10、20、30 级提前扩栏。保留原有空栏，后续每 20 级正常扩栏。
 if(saved&&!saved.baseSlots91){
  const base=run.solo89?1:5;
  run.baseSlots91=Math.max(base,run.arms.length-Math.floor(run.level/20))
 }
 // 旧档过往已出场的单首领按原数结算。已有存档若正打最终波，不追加不存在的目标。
 if(!Number.isInteger(run.soloLords))run.soloLords=saved?run.bosses+run.enemies.filter(b=>b.boss&&b.hp>0).length:0;
 const currentLord=run.enemies.find(b=>b.boss&&b.hp>0);
 if(currentLord?.i>=30)warmGuard(currentLord.i);
 else if(!currentLord&&nextLordTide(run)>=30)warmGuard(nextLordTide(run));
 initDivine(run,saved);if(saved?.live100)restoreTraps101(run);
 if(saved?.live100){run.skyPools=saved.skyPools||[];run.arms[0].h=f.h}
 run.runes99=[];run.usage99??=0;run.nextR99??=0;run.dmgR99??=0;run.special99=-10;
 if(saved){
  run.qTime=Math.min(run.qTime,run.t+kit88()[3]+(run.road109?.vows&2?1:0));run.eTime=Math.min(run.eTime,run.t+9);
  run.nextR99=Math.min(run.nextR99,run.t+secrets99[fighter][2]+(run.road109?.vows&2?1:0));run.cool=Math.min(run.cool,dashCooldown89(run)+(run.road109?.vows&8?1.2:0))
 }
 Arts91.init(run);
 if(!saved)window.Market99?.study(run);
 Journey109.init(run,saved);
 if(!saved&&!run.lab89)C139.init(run,activeVolume139(),mode,scene,mission,vow);
 const prior89=PROFILE.rebirth89?.[questKey139()];if(saved&&prior89?.[0]===run.stamp89)run.revived89=Math.max(run.revived89,prior89[1]);
 root.innerHTML=`<div class="field s${decor}" style="--land:${bg(scene)};--tint:${scene>=16?'#35153565':'#091b3338'}">
 <canvas aria-label="拖动或方向键移动，左键快速施法，右键闪身"></canvas><div class="hud"><div class="row">${portrait(f.h)}<div class="space"><b id="countdown"></b><div class="meter"><i></i></div><div class="meter xp"><i></i></div></div>${button('pause','Ⅱ','pause')}</div><div class="track87"><span></span><em></em></div><div class="arms89"></div><div class="flowLog" aria-live="polite" hidden></div>${run.art99===3?'':'<div class="skyBar99" style="--t:'+divineArts[run.art99][3]+'"><span></span><em></em></div>'}<div class="goal"></div>${run.partner139>=0?'<div class="pairLine139"></div>':''}<div class="routeMeter109"></div><div class="boss84" hidden></div><div class="combo"></div></div>
 <div class="graze94" aria-label="擦身进度" hidden></div><div class="scroll87" role="status" hidden></div><div class="tip">${mode===0?'躲赤金弹 · 借墙挡弹 · 蓝紫是己方':'躲赤金弹 · 借墙挡弹　·　<span class="pc87">保持移动躲避攻击</span><span class="touch87">按住拖动移动</span>'}</div>${button('tech',kit88()[2],'tech88')}${button('secret',secrets99[fighter][0],'tech88 secret99')}${button('ult',kit88()[5],'ult')}${button('dash','闪身','dash')}</div>`;
 hints87($('.field'));
 for(const [sel,id] of [['.tech88',fighter],['.secret99',(fighter+9)%25],['.ult',23],['.dash',20]]){
  $(sel).style.setProperty('--sig',id%5*25+'% '+Math.floor(id/5)*25+'%')
 }
 $('.secret99').title=secrets99[fighter][1];

 $('.tech88').title=kit88()[4]+' · '+kit88()[3]+' 秒';
 $('.ult').title=kit88()[6];

 canvas=$('canvas');ctx=canvas.getContext('2d');late91=0;light91=false;lastPaint125=0;fit();
 if(!saved?.live100&&mode!==3){muster87(run);if(saved)nextWave87(run)}else $('.scroll87').hidden=true;
 fieldInput();
 if(Journey109.startJourney(run,saved)){queueLog100(run);return}
 if(saved?.live100&&decision100(run)){queueLog100(run);return}
 resume();queueLog100(run)
}
function resume(){
 if(run?.paused&&!run.done){
  if(sheet?.querySelector('.picks,.choiceSky99,[data-do^="jPick:"],[data-do="jSkip"]'))run.pickAfterTide=run.t+tideGap;
  if(run.pending91&&!run.simpleTide&&sheet?.querySelector('[data-do^="evolve:"],[data-do^="ascend89:"]')){
   run.studyTide=true;run.pending91=false
  }
  if(run.simpleTide)tideLearn(run);
  queueLog100(run)
 }
 if(run?.pending91&&run.paused&&!run.done){
  run.pending91=false;
  run.offer91=Arts91.offer(run,rand);
  if(run.offer91.length){
   modal(Arts91.choice(run,button),'forge89 picks91');return
  }
 }
 clearSheet();canvas.tabIndex=-1;canvas.focus({preventScroll:true});run.paused=false;window.Credit89?.sample();last=performance.now();(globalThis.Motion136?.cancel||cancelAnimationFrame)(frame);frame=(globalThis.Motion136?.frame||requestAnimationFrame)(loop);
}
function freeze(){releaseTide();run.paused=true;window.Credit89?.sample();run.stick=null;keys.clear();(globalThis.Motion136?.cancel||cancelAnimationFrame)(frame)}
function pause(){
 const r=run;if(!r||r.paused)return;
 freeze();if(!r.lab89)checkpoint89(r,true);modal(`<small>${modes[mode]}　/　${scenes[scene]}　·　${time(r.t)}</small>${r.lab89?'':'<div data-sync100>'+esc(status100(relayPages100()[0]))+'</div>'}<h2>第 ${r.round87||1} ${mode===0?'波':'轮'} · ${r.round87?waveAt87(r.round87)[0]:'集结中'}</h2>${tideChoiceBar(r.simpleTide)}<div class="pauseBody121">${pauseSummary139(r)}${tideHistory(r)}${Journey109.atPause(r)}<p>等级 ${r.level}　经验 ${Math.floor(r.xp)} / ${r.need}　进阶 ${r.asc89.length} 次<br>下个门槛 · ${5*(1+Math.floor(r.level/5))} 级${Math.floor(r.level/5)%2?'大幅提升并进阶':'中幅提升'}</p><p>${objective()}　·　${zoneRules[zone(scene)]}</p>${mode===0?`<small>${taskText(currentQ(),true)} · 已夺 ${r.flags89} 旗 · 已破 ${r.bosses} 位首领<br>${hints89[currentQ().key]} · ${hints89[currentQ().aux]}<br>每波自动保存，暂停时记录当前战场。放弃或阵亡清除本局存档。</small>`:''}<details class="pauseFold121"><summary>招式与战斗提示</summary>${legend92}${skillsInfo88(true)}</details><details class="pauseFold121"><summary>武器与战斗属性</summary><small>${paths[route][0]} · ${styles[decor]}　${r.gifts.map(i=>gifts[i][0]).join(' / ')}</small>
 <p>${r.relic891?'奇物 · '+r.relic891+'　':''}复活 ${r.revived89}/3 · 武器 ${r.arms.length} / ${Weapons89.cap(r)}　${r.arms.map(w=>`<span class="arm94">${Weapons89.icon(w)}${w.name}</span>`).join('')}</p><small>闪身冷却 ${dashCooldown89(r).toFixed(1)} 秒　${r.asc89.map(i=>paths89[i][0]).join(' · ')}</small><p>伤害 ${r.power.toFixed(2)} 倍　攻速 ${r.rate.toFixed(2)} 倍　拾取 ${r.range}</p>
 ${report99(r)}</details>${button('arts91:'+Math.floor((r.learn91[0]?.id||0)/10),'千机术 · '+r.points91+' 点可用 · 已学 '+r.learn91.length+'/8','wide gold')}
 </div><div class="row exits94">${!r.lab89?button('suspend89','稍后续战'):''}${button(mode===2?'quit':'home',mode===2?'撤离结算':'放弃本局')}${button('resume','继续战斗','gold')}</div>`);
}
function finish(win,exit=false,noRevive=false){
 const r=run;if(r.done)return;
 if(!win&&!exit&&!noRevive&&!r.failed&&r.hp<=0&&!r.lab89&&r.revived89<3){r.waiting89=true;freeze();forget89();lifePanel89(true);return}
 r.done=true;freeze();clearTimeout(pendingSave100);pendingSave100=0;
 pending139={r,win,exit,wasOpen:volume139<19&&unlocked139(volume139+1)};
 resolve139()
}
function results139(r){
 const {win,exit,prize,growth}=r.report139;
 const title=win?'破阵凯旋':exit?'平安撤离':r.failed||'卷尽归来';
 const more=mode===0?'<p>'+grades84[r.rank]+' · '+taskText(currentQ(),true)+' · 夺旗 '+r.flags89+'/'+currentQ().flags+' · 已抵御 '+r.cleared89+'/'+currentQ().waves+' 波</p>':'';
 const next=mode===0?button('again84','换任务','gold'):win&&!r.lab89&&mode===1&&(scene<29||volume139<19)?button('next',scene<29?'下一关':'下一卷','gold'):'';
 const place=mode===1?'闯关 '+((r.volume139||0)*30+scene+1)+' / 600':mode===0?'委托 '+(1+questKey139()):modes[mode];
 const area='<section class="finalScene139" style="--scene:'+bg(scene)+'">'+
  '<small>'+place+'　/　'+scenes[scene]+'</small><h1>'+esc(title)+'</h1><canvas class="final84" width="320" height="260"></canvas>'+
  '<div class="recordTide100"><span>击败<b>'+r.kills+'</b></span><span>最高连斩<b>'+(r.high||0)+'</b></span><span>首领<b>'+r.bosses+'</b></span></div>'+
  '<small>'+time(r.t)+'　·　第 '+(r.round87||1)+(mode===0?' 波':' 轮')+'　·　局内等级 '+r.level+'</small></section>';
 const gain=report139(r,growth);
 const brief=prize.match(/^(元宝 \+\d+　声望 \+\d+|战绩已记录|本局未获元宝，战绩已记录)/)?.[0]||prize;
 const extra=prize.slice(brief.length).replace(/^<br>/,'').trim();
 const compact=extra?'<div class="moreGain139">'+extra+'</div>':'';
 const info='<details class="details139"><summary>查看战报与奖励明细</summary>'+compact+more+(pairName139(r)?'<p>'+pairName139(r)+'</p>':'')+
  '<p>战技 '+r.casts88+' 次　·　绝技 '+r.ult+' 次　·　技能直接伤害 '+Math.round(r.direct88)+'（'+(r.direct88/Math.max(1,r.total88)*100).toFixed(1)+'%）</p>'+
  report99(r)+Journey109.report(r)+'<p>最高击败 '+(data().best||0)+'　/　无尽纪录 '+time(data().longest||0)+'</p></details>';
 const actions='<div class="row finishActs139">'+button('home','返回选将')+button('start','再来一局')+next+'</div>';
 modal('<div class="resultBody139">'+area+'<section class="resultText139">'+gain+'<div class="prize139">'+brief+(extra?'<div class="fullGain139">'+extra+'</div>':'')+'</div>'+actions+'</section></div>'+info,'result139');
 animate84($('.final84'),win||exit?7:6);if(!window.Folio89)move139(sheet.querySelector('.panel'));
}

function rise(){
 const r=run;r.xp-=r.need;r.level++;r.growAfterTide=r.t+tideGap;
 if(r.level%3===0&&r.learn91.reduce((n,x)=>n+x.lv,0)+r.points91<40){
  r.points91++;r.pending91=true
 }
 r.need=xpNeed87(r.level);r.ui=0;playSfx('heal');
 if(r.simpleTide&&r.level%10!==0){
  tideAutoRise(r);return
 }
 freeze();showRise100(r)
}
function showRise100(r){
 if(r.level%10===0)return ascend89(r);
 if(r.level%3===0&&r.evo.length<3){
   const opts=[['焚天','主武器伤害 +46%，命中爆炸'],['惊雷','主武器冷却 −30%，雷电连锁'],['生息','主武器扩域，伤害 +30%，命中回血']];
   modal(`<small>等级 ${r.level}　/　主武器进化</small><h2>${r.f.name}</h2><p>强化持续整局，最新元素覆盖原元素。</p><div class="picks">${opts.map(([s,t],i)=>r.evo.includes(i)?'':button('evolve:'+i,`<img alt="" src="ink/dragon_${i+6}.webp"><div><b>${s}</b><small>${t}</small></div>`,'rank4')).join('')}</div>`);return
 }
 // 普通技能等级替代本次抽武器，不叠加两次抽选。
 if(r.pending91){
  tideBoost(r);
  return resume()
 }
 if(r.solo89&&Weapons89.cap(r)===1){modal(`<small>等级 ${r.level} / 孤锋</small><h2>淬炼主武器</h2><p>强化一项属性并恢复 12 生命。</p><div class="picks">${['伤害倍率 +0.4','攻速 +16%','生命上限 +22'].map((s,i)=>button('single:'+i,s,'',i===1&&r.rate>=3.2)).join('')}</div>`);return}
 rollLoot85()
}
function rollLoot85(auto=false){
 const r=run;
 const available=roster.map((_,i)=>i),place=Math.floor(rand()*3);
 r.picks=[];while(r.picks.length<3){
  const n=rand(),q=n<.06?4:n<.2?3:n<.42?2:n<.73?1:0;
  if(r.picks.length===place){r.picks.push(Weapons89.weapon(Math.floor(rand()*Weapons89.list.length),q));continue}
  const arm=available.splice(Math.floor(rand()*available.length),1)[0];
  r.picks.push(item(arm+20*Math.floor(rand()*50)+q*1000+5000*Math.floor(rand()*10)));
 }
 if(auto){const cards=r.picks;r.picks=null;return cards}
 showChoices85()
}
function showChoices85(){
 const r=run,cap=Weapons89.cap(r),full=r.arms.length>=cap,old=full?r.arms[r.slot]:null;
 const dmg=w=>Math.round(w.dmg*(w.form?.94:1)*100)/100;
 const stat=w=>dmg(w)+' 伤害 · '+w.cd.toFixed(2)+' 秒 · '+(w.k===2?'广域':'标准');
 modal('<div class="row label"><h2>神兵 · '+r.level+' 级</h2>'+button('rollLoot85','剩余刷新 '+(r.lab89?.roll?'∞':r.rolls),'',!r.rolls&&!r.lab89?.roll)+'</div>'+
 '<small>武器 '+r.arms.length+' / '+cap+'　·　升级恢复 '+grades89[r.rank].heal+' 生命</small>'+
 (full?'<div class="slots85">'+r.arms.slice(1).map((w,i)=>button('swap85:'+(i+1),w.name,r.slot===i+1?'on':'')).join('')+'</div><small>替换 '+old.name+'　'+stat(old)+'</small>':'')+
 '<div class="picks">'+r.picks.map((w,i)=>button('upgrade:'+i,Weapons89.icon(w)+'<div><b>'+esc(w.name)+'</b><small>'+esc(w.info)+'</small><small>'+stat(w)+'</small></div>','rank'+w.r)).join('')+'</div>'+button('skip89',full?'保留装备 · 放弃替换':'放弃本次武器','wide'),'forge89')
}
function upgrade(n){
 const r=run;if(!r.paused||!r.picks||n!==-1&&!r.picks[n])return;if(n>=0)equip(r.picks[n]);r.picks=null;
 tideBoost(r);resume()
}
function dashCooldown89(r){return Math.max(8,(route===1?8:11)*r.dashRate)*(r.dash139||1)}
function dash(){
 const r=run;if(!r||r.paused||r.cool>0)return;r.ui=0;r.dashes++;r.dashAt=r.t;theatre94.emit(r,'dash',r);r.cool=dashCooldown89(r);r.inv=Math.max(r.inv,.39);r.dash=.17;fx('pop90',r,'#8afffa',22,.41,0,{text:'咻！'});
 pair139(r,1);if(r.engraving139===13)for(const b of r.enemies)if(!b.boss&&dist(r,b)<=145)b.freeze=Math.max(1.5,b.freeze||0);
 skyDash(r);Journey109.action(r,3);if(route===0)warn(r,117,.12,22,r.arms[0]);
 if(r.gifts.includes(2))nova();
}
let pending92;
function resize92(){if(!run)return;(globalThis.Motion136?.cancel||cancelAnimationFrame)(pending92);pending92=(globalThis.Motion136?.frame||requestAnimationFrame)(()=>fit())}
window.addEventListener('resize',resize92);
window.visualViewport?.addEventListener('resize',resize92);

document.addEventListener('visibilitychange',()=>{if(document.hidden)pause()});
window.addEventListener('blur',()=>{keys.clear();pause()});
// 只绑定当前可见面板。按键与点击共用同一条指令，随机选项按屏幕顺序编号。
function hints87(scope){
 if(book!=='tide')return;
 const named={later91:'F',jAtlas:'M',jRoll:'R',jSkip:'F',jNext:'Enter',jConfig:'T',jBook:'I',jCamp:'B',jBack:'P',jApply:'Enter',back91:'P',back:'Escape',dismiss:'Escape',continue89:'L',suspend89:'L',styleMenu:'B',atlas:'I',rules:'H',motions:'F',board:'Q',map:'M',
   pause:'P',resume:'P',tech:'Q',ult:'E',secret:'R',dash:'Space',shop89:'G',revive89:'Enter',fall89:'Escape',skip89:'F',rollLoot85:'R',roll84:'R',again84:'Q',
   home:run?.done?'Escape':'Shift+Q',quit:'Shift+Q',start:run?.done?'R':'Enter',next:'Enter'};
 const groups={jWay:'123',jSoul:'123',jPick:'123',jTake:'123',jBuy:'123',jSmith:'123456789',jTab:'12345',jHeat:'1234',insight:'123',mode:'1234',vow:'ZXCV',pose:'12345678',rank:'123',take:'QWEASDZXC',style:'12345',outfit:'AS',path:'ZXCVBN',swap85:'ZXCVBNM'};
 const used={};
 for(const b of scope.querySelectorAll('button[data-do]')){
  const [cmd,arg]=b.dataset.do.split(':');
  let key=named[cmd],group=groups[cmd];
  if(cmd==='return100'&&!root.querySelector('[data-do=continue89]'))key='L';
   if(b.closest('.training91 .picks'))key=null;
  else if(b.closest('.picks'))key=String(1+[...b.parentElement.children].indexOf(b));
  else if(group){used[cmd]=(used[cmd]||0)+1;key=group[used[cmd]-1]}
  else if(cmd==='qPage')key=arg==='1'?'ArrowRight':'ArrowLeft';
  else if(cmd==='atlas'&&arg!=null)key=b.closest('.pager')?'Home':String(+arg+1);
  else if(cmd==='pages')key=b.textContent==='‹'?'ArrowLeft':b.textContent==='›'?'ArrowRight':'R';
  if(!key)continue;
  b.dataset.hot=key;
 }
}
function navigate87(dir){
 const map=!!sheet&&sheet.querySelector('.maps');
 if(sheet&&!map)return false;
 const list=[...(map||$('.cast'))?.querySelectorAll('button:not(:disabled):not(.sealedHero136)')||[]];
 if(!list.length)return false;
 let current=map?list.indexOf(document.activeElement):-1;
 if(current<0)current=list.findIndex(b=>b.classList.contains('on'));
 const target=list[(Math.max(0,current)+dir+list.length)%list.length];
 if(map)target.focus();else target.click();
 target.scrollIntoView({block:'nearest',inline:'nearest'});return true;
}
window.addEventListener('keydown',e=>{
 if(!root.open||book!=='tide'||e.defaultPrevented||document.querySelector('#keys90[open]')||e.altKey||e.metaKey||e.ctrlKey||e.isComposing)return;
 e.stopPropagation();
 if(e.target.closest?.('input,select,textarea,[contenteditable=true]'))return;
 const c=Keys90.translate(sheet||run?.done?'tidePick':run?'tide':'tideMenu',e.code);
 if(!c){e.preventDefault();return}
 if(run&&!run.paused&&/^(Key[WASD]|Arrow(Left|Right|Up|Down))$/.test(c)){
  e.preventDefault();if(!e.repeat||keys.has(c))keys.add(c);return;
 }
 if(!run&&(c==='ArrowLeft'||c==='ArrowRight')&&navigate87(c==='ArrowLeft'?-1:1)){e.preventDefault();return}
 let key=c.replace(/^(Key|Digit|Numpad)/,'');
 if(key==='Escape'&&sheet?.classList.contains('route109'))key=run||sheet.classList.contains('shelf109')?'P':'Enter';else if(key==='Escape'&&run&&!run.done)key='P';
 if(e.shiftKey&&key==='Q')key='Shift+Q';
 const scope=sheet||root;
 const b=[...scope.querySelectorAll('[data-hot]')].find(b=>b.dataset.hot===key);
 if(key==='Enter'&&scope.contains(document.activeElement)&&document.activeElement.matches('button:focus-visible')&&(!b||sheet?.querySelector('.maps'))){if(e.repeat)e.preventDefault();return}
 if(!b&&!(run&&['Space','KeyE','Escape'].includes(c)))return;
 e.preventDefault();
 if(e.repeat||!b)return;
 if(b.disabled&&b.dataset.do==='dash')dash();
 else if(b.disabled&&b.dataset.do==='tech')tactical88();
 else if(b.disabled&&b.dataset.do==='ult')unleash();
 else if(!b.disabled)b.click();
},true);
window.addEventListener('keyup',e=>keys.delete(Keys90.translate('tide',e.code)),true);
window.addEventListener('blur',()=>keys.clear());
function loop(now){
 if(!run||run.paused)return;
 const elapsed=now-last;
 // 持续掉帧才降低绘制分辨率，不改时间步长、碰撞范围或刷怪数量。
 if(touch125&&elapsed<15.5)return void(frame=(globalThis.Motion136?.frame||requestAnimationFrame)(loop));
 if(!light91){
  late91=Math.max(0,late91+(elapsed>(touch125?25:37)?2:-1));
  if(late91>=24){light91=true;run.stable92=0;fit(true)}
 }else if(!run.eco90){
   run.stable92=Math.max(0,(run.stable92||0)+(elapsed<26?elapsed:-180));
   if(run.stable92>5500){late91=0;light91=false;run.stable92=0;fit(true)}
 }
 let dt=Math.min(.075,elapsed/1000);last=now;
 while(dt>0&&!run.paused){let t=Math.min(dt,.025);tick(t);dt-=t}
 if(run.paused||!touch125||!light91||now-lastPaint125>=30){lastPaint125=now;render()}
 if(!run.paused)frame=(globalThis.Motion136?.frame||requestAnimationFrame)(loop);
}
function spawn(boss=false,at=null,d,forced,heading){
 const r=run;
 let id=boss?(forced??nextLordTide(r)):forced??Math.floor(rand()*500);
 // 霜羽阵开局每轮三刃，优先投放轻型追兵，避免后期战场一轮打不掉一只。
 if(!boss&&r.round87<=1&&r.f.i===3&&id%5>2)id-=3;
 const wins=pairedWins(r);
 const base=boss?{i:id,k:-1,m:-1,hp:(mode===0?830+scene*21+Math.min(6,wins)*520+Math.max(0,wins-6)*180:910+scene*22+wins*590)*tideGuardHp(r,id),speed:55,hit:12}:enemy(id);
 const depth=Math.max(0,r.round87-1),step=Math.min(10,depth)+Math.max(0,depth-10)*.085,a=heading??rand()*TAU,edge=Math.min(W/2/Math.abs(Math.cos(a)),H/2/Math.abs(Math.sin(a)));
 // 集结期先降低逼近速度，给低攻速武器留出瞄准时间。战场与轮次分别加成。
 const tier=grades89[r.rank],pressure=depth/(depth+55);
 const opening=boss?0:Math.max(0,1-step*.5);
 const [,health,pace]=openings87[r.f.i];
 // 低穿透主武器需要更多走位空间。只调整首批游兵与前两波的小怪。
 const narrow=[0,3,5,7,13,17,18].includes(r.f.i);
 const approach=(1-(1-pace)*opening)*(1-opening*(narrow?.28:.09));
 const cliff=Math.floor(r.round87/20);
 const build91=Math.min(1.8,Math.max(0,r.level-1)*.005+(r.learn91||[]).reduce((v,x)=>v+x.lv,0)*.012+Math.max(0,r.arms.length-5)*.04);
 const hp=(1+build91)*(1+.28*cliff+depth*.009)*base.hp*(1+pressure*(boss?.12:.18))*(boss?1.24:1+Math.min(.21,depth*.024))*(1-(1-health)*opening)*(1-opening*(narrow?.24:0))*tier.hp*(mode===2?1+wins*.14:1)*(route===5?1.42:1)*(boss?tier.boss:1+scene*.013+step*.096);
 r.enemies.push({...base,hit:(1+build91*.26)*(1+.18*cliff+depth*.004)*(base.hit+Math.min(9,step/3))*(1+pressure*.12),speed:(1+.22*cliff/(cliff+2)+pressure*.1)*base.speed*approach*(1+pressure*.09)*(1+Math.min(.11,depth*.013))*(1+Math.min(.52,step*.026))*tier.spd*(mode===1&&vow===1?1.3:1),...(at||point(r,a,d||Math.min(edge+30,535))),hp,max:hp,boss,rad:boss?43:16+base.i%4,phase:a,cd:boss?.85:.46+rand()*1.33,freeze:0,flash:0,charge:0,acid:0});
 Journey109.enlist(r,r.enemies.at(-1));if(r.volume139)C139.enlist(r,r.enemies.at(-1));
}
// All visual state is local to a run. No combat RNG or saved timers.
const theatre94=(()=>{
 const bank=new WeakMap(),images=[],frames=[],reduced=matchMedia('(prefers-reduced-motion: reduce)')
 function warm(){
  if(images.length)return
  for(let i=0;i<2;i++){
   const img=new Image();images.push(img);img.decoding='async'
   img.onload=()=>{
    const s=img.naturalWidth/2,h=img.naturalHeight/2
    for(let j=0;j<4;j++){
     const pic=document.createElement('canvas'),size=j===2?448:320
     pic.width=pic.height=size
     const g=pic.getContext('2d');g.imageSmoothingQuality='high'
     g.drawImage(img,j%2*s+2,(j>>1)*h+2,s-4,h-4,0,0,size,size)
     frames[4*i+j]=pic
    }
   }
   img.src='ink/tide-fx94-'+i+'.webp'
  }
 }
 const types=[4,5,0,0,0,5,2,3,2,6,5,5,0,7,6,4,0,1,2,7]
 function state(r){
  let v=bank.get(r)
  if(!v){v={events:[],chain:0,serial:0};bank.set(r,v)}
  return v
 }
 function emit(r,kind,p,a=0,size=1){
  const v=state(r),low=light91||r.eco90||reduced.matches
  if(!Number.isFinite(a)||Math.abs(p.x-r.x)>W/2+140||Math.abs(p.y-r.y)>H/2+140)return
  const minor=kind==='hit'||kind==='ko'
  if(minor){
   if(v[kind]>r.t)return
   v[kind]=r.t+(low ? .085:kind==='hit' ? .032:.042)
  }
  if(v.events.length>=(low?14:34))v.events.shift()
  v.events.push({kind,x:p.x,y:p.y,a,t:r.t,size,n:v.serial++,life:({hit:.23,ko:.39,slash:.32,shot:.18,cast:.48,ult:.84,dash:.32,boss:.8,chain:.62})[kind]})
 }
 function stamp(i,x,y,angle,w,h,opacity){
  const tex=frames[i];if(!tex||opacity<=0||w<1||h<1)return
  ctx.save();ctx.translate(x,y);ctx.rotate(angle);ctx.globalAlpha=Math.min(1,opacity)
  ctx.drawImage(tex,-w/2,-h/2,w,h);ctx.restore()
 }
 function action(r,angle,weapon){
  emit(r,[2,4,8,10,14,15].includes(weapon)?'slash':'shot',r,angle)
 }
 function draw(r,under){
  const v=state(r),low=light91||r.eco90,still=reduced.matches,style=types[r.f.i]??7
  ctx.save();ctx.globalCompositeOperation='lighter'
  if(under){
   for(let j=v.events.length-1;j>=0;j--)if(r.t-v.events[j].t>=v.events[j].life)v.events.splice(j,1)
   if(!still&&!low){
    let n=0
    for(const s of r.shots){
     if(!s.basic||!Number.isFinite(s.dir92??s.a)||Math.abs(s.x-r.x)>W/2+70||Math.abs(s.y-r.y)>H/2+70)continue
     const a=s.dir92??s.a,z=Math.min(100,Math.max(38,s.rad*6)),i=style===4&&s.rad>=9?4:style===5?5:style===2?2:7
     stamp(i,s.x-Math.cos(a)*z*.4,s.y-Math.sin(a)*z*.4,i===2?r.t*6:a,z,i===2?z*.68:z*.49,.78)
     if(++n>=18)break
    }
   }
  }
  for(const f of v.events){
   let u=Math.min(1,Math.max(0,(r.t-f.t)/f.life)),fade=1-u*u,q=1-(1-u)**3,k=f.kind
   if(under!==['cast','ult','chain','dash'].includes(k))continue
   ctx.save();ctx.translate(f.x,f.y);ctx.rotate(f.a)
   if(still){stamp(1,0,0,.6,34,34,.54*fade);ctx.restore();continue}
   if(k==='hit'||k==='ko'||k==='boss'){
    let kill=k!=='hit',z=f.size*(.56+q*.62),turn=f.n*2.4
    stamp(1,0,0,.74+turn*.057,z,z*.76,fade*(kill ? .92:.7))
    if(kill)stamp(style===2?2:style===3?3:0,0,0,turn+u*1.9,z*1.34,z*1.34,fade*.67)
    if(k==='boss')stamp(6,0,0,-u*1.4,z*1.8,z*1.8,fade*.85)
    if(!low){
     for(let i=0;i<(kill?8:4);i++){
      let a=turn+i*2.4,d=z*(.23+.12*(i%4))*q
      ctx.save();ctx.translate(d*Math.cos(a),d*Math.sin(a)+u*u*18);ctx.rotate(a+u*.7);ctx.globalAlpha=fade
      path([-9*fade,0,1,-1.9,7*fade,0,1,1.9],i%2?'#fff1a5':r.f.color);ctx.restore()
     }
    }
   }else if(k==='slash'){
    const rot=(f.n%2?-1:1)*(q*2-1.32)
    stamp(0,0,0,rot,229,245,fade*.92)
    if(!low)stamp(0,0,0,rot-.32,162,191,.55*fade)
   }else if(k==='shot'){
    const b=[4,5,7].includes(style)?style:1
    stamp(b,48+q*9,-3,b===1 ? .65:0,62+42*q,b===4?58:44,fade*.87)
   }else if(k==='dash'){
    const x=r.x-f.x,y=r.y-f.y
    stamp(7,x/2,y/2,Math.atan2(y,x),Math.min(210,Math.hypot(x,y)+36),65,fade*.87)
   }else{
    const big=k==='ult',z=big?310:167
    ctx.rotate(-f.a)
    const s=z*(.37+.63*q)
    stamp(k==='chain'?2:6,0,16,-u*.69,s,s*.76,fade*.72)
    if(!low&&big)stamp(2,0,16,u*2.2,s*1.3,s*.95,fade*.48)
    if(k!=='chain'){
     ctx.rotate(f.a)
     if(style===0||style===2||style===6)stamp(style,0,0,q*2-1.5,s,s,fade*.85)
     else{
      const d=(big?139:72)*q,sz=big?210:110
      stamp(style,d,0,style===3||style===1 ? .78:0,sz,sz*.77,fade*.93)
     }
    }
   }
   ctx.restore()
  }
  ctx.restore()
 }
 function strike(f){
  const v=Math.min(1,f.life/f.max),q=1-v*v*v,d=f.size*(.45+.55*q)
  ctx.save();ctx.translate(f.x,f.y);ctx.globalCompositeOperation='lighter'
  const rot=reduced.matches?0:q*.96
  if(!light91&&!run.eco90&&f.size>=45)stamp(2,0,0,rot,d*2.35,d*1.94,v*.67)
  ctx.globalAlpha=v*.88
  for(let j=0;j<3;j++){
   ctx.rotate(TAU/3);ctx.beginPath();ctx.arc(0,0,d,.06+rot,1.78+rot)
   ctx.strokeStyle=f.color;ctx.lineWidth=1.6;ctx.stroke()
   ctx.save();ctx.rotate(rot);path([d-3,0,d,-10*v,d+3,0,d,6*v],'#ffe6af');ctx.restore()
  }
  ctx.restore()
 }
 function trap(f){
  const elapsed=f.max-f.life,fold=reduced.matches?0:Math.max(0,1-(run.t-(f.trap.snap??-1))/.34)
  const snap=Math.min(1,fold*2),entry=reduced.matches?1:Math.min(1,elapsed*8)
  ctx.save();ctx.translate(f.x,f.y);ctx.globalAlpha=Math.min(1,f.life*5)
  ctx.scale(1,.78)
  circle(0,0,38,'#35144966')
  circle(0,0,38,'#fc80cf',1.6)
  ctx.save();ctx.globalCompositeOperation='lighter'
  stamp(2,0,0,reduced.matches?0:elapsed*1.4,99,99,Math.min(.76,f.life*3))
  if(fold>0)stamp(5,0,0,f.a,117,58,fold)
  ctx.restore()
  ctx.rotate(f.a);ctx.scale(.6+.4*entry,.6+.4*entry)
  for(let i=0;i<2;i++){
   ctx.rotate(Math.PI);ctx.save();ctx.translate(0,-15+12*snap)
   path([-21,0,-15,-9,12,-10,21,-2,17,3,-17,3],'#14142d')
   path([-17,-2,-12,-7,10,-8,17,-2,14,0,-15,0],i?'#21cfe2':'#ff489e')
   for(let x=-13+i*3;x<=13;x+=8)path([x-3,0,x,8,x+3,0],'#ffefcd')
   circle(0,-4,2,'#fff');ctx.restore()
  }
  ctx.restore()
 }
 function recoil(b){
  if(reduced.matches||b.freeze>0)return
  const u=1-Math.min(1,b.flash/.095),kick=Math.sin(Math.PI*Math.sqrt(u)),a=angle(run,b)
  const dx=Math.cos(a)*kick,dy=Math.sin(a)*kick,z=b.boss?2:5
  ctx.translate(z*dx,z*dy-kick*2)
  ctx.rotate(dx*(b.boss ? .025:.115));ctx.scale(1+kick*.05,1-kick*.08)
 }
 function guide(r){
  const v=state(r),tip=$('.tip'),combo=$('.combo')
  const rank=r.chainEnd>r.t&&r.chain>=10?(r.chain>=25?'gold':'blue'):''
  if(combo.dataset.rank!==rank)combo.dataset.rank=rank
  let msg=''
  if(r.t<3)msg=matchMedia('(pointer:coarse)').matches?'拖动走位 · 轻点空地施法':'左键施法 · 右键闪身 · 拖动或方向键移动'
  else if(r.t<6)msg='躲开赤金弹 · 借墙掩护'
  else if(r.t<9&&r.aid96>=0&&hero(r.aid96))msg=hero(r.aid96).n+' 驻援 · 危急时冻结近敌'
  else if(r.t<60){
   for(const ult of [true,false]){
    const key=ult?'ultimate':'tech'
    if(!ready88(r,ult))continue
    if(!v[key])v[key]=r.t+2.4
    if(v[key]>r.t){msg=kit88()[ult?5:2]+' 就绪 · 点击施放';break}
   }
  }
  if(msg&&tip.textContent!==msg)tip.textContent=msg
  tip.hidden=!msg
 }
 return {scars:r=>lacquer101.impact(r,state(r).events),warm,emit,action,draw,guide,strike,trap,recoil,loaded:()=>!!frames[1]}
})();
const hitLabelsTide=new WeakMap();
function fx(kind,p,color,size,duration=.28,a=0,extra={}){
 if(kind==='num'&&typeof extra.text==='number'&&!p.boss&&run.enemies.length>400){
  let stamps=hitLabelsTide.get(run);
  if(!stamps){stamps=new Float64Array(1024);hitLabelsTide.set(run,stamps)}
  const key=(Math.floor(p.x/56)&31)+32*(Math.floor(p.y/56)&31);
  if(stamps[key]>run.t)return;stamps[key]=run.t+.22
 }
 if(kind==='burst'&&run.fx.length>(run.eco90||light91?15:36))return;
 if(run.fx.length<(touch125&&light91?56:120))run.fx.push({kind,x:p.x,y:p.y,color,size,life:duration,max:duration,a,...extra});
}
function hurt(n){
 const r=run;if(r.inv>0||r.lab89?.god)return;
 if(r.mark?.guard&&dist(r,r.mark)<r.mark.size)n*=.88;
 if(terrain92.probe(r,0)===4)n*=.65;
 if(r.ward88>r.t||r.field88?.i===13&&dist(r,r.field88)<135)n*=.55;
 if(r.partner139===8&&Duet139.block(r)){fx('pop90',r,'#a1ffe8',18,.8,0,{text:'雪幕 · 格挡'});return}
 n=Journey109.defend(r,Math.max(1,onHit139(r,n)*(route===2?.8:1)*r.armor*grades89[r.rank].dmg));
 if(n<=0){r.inv=.46;r.ui=0;return}
 if(keepAlive139(r,n))return;
 r.hits++;r.hitAt=r.t;r.hp=Math.max(0,r.hp-n);r.inv=.64;Journey109.counter(r,n);r.ui=0;playSfx('hit');fx('num',r,'#ff9988',20,.6,0,{text:'−'+n});
 if(r.hp>0&&r.hp<=r.max*.3&&r.aid96>=0&&!r.aided96&&!r.lab89){
  const h=hero(r.aid96)
  if(h){
   r.aided96=true;r.inv=Math.max(r.inv,1.6)
   for(const b of r.enemies)if(!b.boss&&dist(r,b)<165){
    b.freeze=Math.max(b.freeze||0,1.2);b.wind85=b.charge=0
   }
   theatre94.emit(r,'chain',r)
   fx('pop90',r,'#8afffa',21,1.2,0,{text:h.n+' · 护阵'})
  }
 }
}
function damage(t,n,skill=false){
 if(t.hp<=0)return;
 n=Journey109.adjust(run,t,hits139(run,t,n,skill));
 const dealt=Math.min(t.hp,n);run.total88+=dealt;if(skill)run.direct88+=dealt;
 t.hp-=n;t.flash=.095;
 if(dealt>0)theatre94.emit(run,t.hp<=0?(t.boss?'boss':'ko'):'hit',t,angle(run,t),t.hp<=0?(t.boss?155:Math.min(86,t.rad*2+44)):Math.min(55,t.rad+31));
 if(t.hp>0)return;
 const r=run;r.kills++;WssRoom.hit('tide');spoils139(r);Journey109.down(r,t);if(!skill)r.charge=Math.min(100,r.charge+(t.tiny ? .24 : [.68,.64,.6][r.rank]));
 r.chain=r.t<(r.chainEnd||0)?r.chain+1:1;r.chainEnd=r.t+1.55;r.high=Math.max(r.high||0,r.chain);skyKill(r,t);
 if(r.chain===10||r.chain%25===0)theatre94.emit(r,'chain',r);
 if(r.chain%25===0){r.orbs.forEach(o=>o.pull=true);fx('num',r,'#fff494',28,.9,0,{text:r.chain+' 连斩'})}
 if(mode===0){
  if(t.surge90===r.round87&&!t.tiny&&r.t-r.waveStart89<=5){
   r.rush89++;if(r.t-r.waveStart89<=4)r.fast90++;
  }
  if(r.mark?.guard&&dist(r,r.mark)<r.mark.size)r.guard++;
  r.streak89=r.t<(r.streakEnd89||0)?r.streak89+1:1;r.streakEnd89=r.t+1.55;r.best89=Math.max(r.best89,r.streak89);
  if(t.standard89)r.drops89.push({x:t.x,y:t.y});
 }
 if(!skill&&r.gifts.includes(7)&&r.kills%12===0&&r.t>=(r.flowerAt||0)){r.flowerAt=r.t+.55;nova()}
 if(t.boss)defeatLordTide(r,t);
 if(t.k===2&&!t.tiny&&r.enemies.length<armyCap101(r)-106){
  for(let i of [-1,1])r.enemies.push({...t,x:t.x+i*13,hp:t.max*.31,max:t.max*.31,rad:11,tiny:true,bleeds88:0,bleedEnd88:0,bleedTick88:null,seal88:0,mark88:0,stacks88:0});
 }
 if(t.k===3&&!(r.blast90>r.t)){warn(t,48,.8,10);r.blast90=r.t+.18}
 if(!(r.puffAt90>r.t)||t.boss){
  r.puffAt90=r.t+(r.eco90||light91 ? .25 : .135);fx('puff90',t,t.boss?'#ffbe69':r.f.color,t.rad*1.6,.46)
 }else if(r.fx.length<26)fx('burst',t,'#ffe987',t.rad,.2);
 // 主要经验来自怪潮。高攻速下限制常驻游兵的掉玉频率，避免远射瞬间收割整张地图。
 if((t.roam90||t.tiny)&&r.round87>=2){
  if(r.nextGem90>r.t)return;
  r.nextGem90=r.t+.42
 }
 r.orbs.push({x:t.x,y:t.y,value:t.boss?10:r.level===1&&r.xp<r.need?1:t.tiny?.2:t.roam90?.4:.65,heal:t.boss||rand()<[.018,.016,.014][r.rank]});

}
const gemColors90=['#37afff','#bc72ff','#ff982e','#ff354f'];
// 只合并附近同阶、同面值的四枚。保留原始枚数和治疗次数，吸附中的光玉不会掉队。
function mergeGems90(r){
 const a=r.orbs;
 for(let tier=0;tier<3;tier++){
  const radius=88+tier*34;
  for(let i=a.length-1;i>=3;i--){
   const o=a[i];if((o.tier||0)!==tier)continue;
   const group=[];
   for(let j=i-1;j>=0&&group.length<3;j--){
    const p=a[j];if((p.tier||0)!==tier||p.value!==o.value)continue;
    const dx=p.x-o.x,dy=p.y-o.y;
    if(dx*dx+dy*dy<=radius*radius)group.push(j);
   }
   if(group.length!==3)continue;
   for(const j of group){
    const p=a[j];a.splice(j,1);i--;
    o.x+=p.x;o.y+=p.y;o.heal=Number(o.heal||0)+Number(p.heal||0);
    if(p.pull)o.pull=true;
   }
   o.x/=4;o.y/=4;o.tier=tier+1;o.value=Math.round(o.value*4000)/1000;
   o.born=r.t;
   if(o.tier>=2)fx('merge90',o,gemColors90[o.tier],33+o.tier*7,.36)
  }
 }
 // 分散到无法合成时召回最早的掉落，避免用删除光玉来控量。
 for(let i=0;i<a.length-180;i++)a[i].pull=true;
}
function collectGem90(r,o){
 const count=4**(o.tier||0);
 const unit=Math.round(1000*o.value/count*(r.engraving139===7?1.18:1)*(r.partner139===7&&r.pairUntil139>r.t?1.3:1)*(route===4?1.35:1)*(zone(scene)===4?1.2:1));
 r.xp=(Math.round(r.xp*1000)+unit*count)/1000;
 r.gems+=count;Journey109.collect(r,count);
 if(r.engraving139===18&&r.gems>=(r.tidePick139||0)+50&&r.t>=(r.tideHeal139||0)){
  r.tidePick139=r.gems;r.tideHeal139=r.t+5;r.hp=Math.min(r.max,r.hp+Math.ceil(r.max*.05))
 }
 if(o.heal)r.hp=Math.min(r.max,r.hp+Number(o.heal)*[6,5,4][r.rank]);
 o.gone=true
}
// 小精灵的轮廓、脸和高光随阶数变化。使用战斗时钟，暂停时一并停止。
const ink90='#211e42';
function star90(x,y,s,c){
 path([x,y-s,x+s*.26,y-s*.25,x+s*.86,y,x+s*.26,y+s*.25,x,y+s,x-s*.26,y+s*.25,x-s*.86,y,x-s*.26,y-s*.25],c)
}
function pill90(x,y,w,h,fill,edge,width=2){
 ctx.beginPath();ctx.ellipse(x,y,w,h,0,0,TAU);ctx.fillStyle=fill;ctx.fill();
 if(edge){ctx.lineWidth=width;ctx.strokeStyle=edge;ctx.stroke()}
}
function sticker90(points,fill,outline=ink90,width=3){
 path(points,fill);path([...points,points[0],points[1]],outline,width)
}
function face90(mood,blink=false){
 ctx.lineCap='round';ctx.lineJoin='round';
 for(const side of [-1,1]){
  const x=side*5;
  pill90(8*side,3,2.7,1.45,'#ff7696');
  if(mood===2||mood===1&&side===1||blink)path([x-1.9,.6,x,-1.2,x+1.9,.6],ink90,1.6);
  else if(mood===3){path([x-1.5,-2,x+1.5,1],ink90,1.6);path([x+1.5,-2,x-1.5,1],ink90,1.6)}
  else{pill90(x,0,1.65,2.5,ink90);circle(x-.45,-1,.68,'white')}
 }
 if(mood===1||mood===2)pill90(0,3,2,1.9,'#f86a88',ink90,1.15);
 else path([-2,2,0,3.5,2,2],ink90,1.4)
}
function gemArt90(o,t){
 const k=o.tier||0,c=gemColors90[k],a=t*4+o.x*.034+o.y*.017;
 const age=t-(o.born??-9),spring=age<.48?Math.sin(age*17)*(1-age/.48):0;
 const s=[.56,.83,1.06,1.28][k]+spring*.28;
 ctx.save();ctx.translate(o.x,o.y-Math.sin(a)*1.6-spring*11);ctx.scale(s,s);ctx.lineJoin='round';
 if(k>0){
  circle(0,0,21+Math.sin(a)*1.2,c+'47');
  if(k>1)for(const j of [-1,1]){
   ctx.save();ctx.scale(j,1);ctx.rotate(Math.sin(a*2)*.22);
   sticker90([10,1,24,-8,22,0,19,1,20,4,12,8],'#fffce8',ink90,1.8);ctx.restore()
  }
 }
 if(k===3){
  sticker90([-10,-10,-13,-22,-5,-18,0,-26,5,-18,13,-22,10,-10],'#ffd142',ink90,2);
  star90(0,-18,4,'white')
 }
 if(!k){
  path([-12,-2,-4,-14,5,-14,12,-2,0,15,-12,-2],ink90,4);
  path([-12,-2,-4,-14,5,-14,12,-2,0,15],c);
  path([-12,-2,-4,-14,5,-14,12,-2,0,-6],'#aceeff');
  circle(-3,-7,2.6,'white');path([-5,-1,-5,2],ink90,3);path([5,-1,5,2],ink90,3)
 }else{
  pill90(0,0,14.5,13.6,c,ink90,2.6);pill90(0,-2,13,10,'#ffffff55');
  pill90(-6,-8,3,1.7,'white');circle(-.7,-9,1.1,'white');
  face90(k===3?1:0,age<.24||Math.cos(a)>.983);
  star90(13,-11,4+Math.sin(a)*1.6,'#fffee6')
 }
 if(o.heal){circle(10,8,6,'#ff4674',0);path([6,8,14,8],'white',2.4);path([10,4,10,12],'white',2.4)}
 ctx.restore()
}
function puff90(f,v){
 const u=1-v,s=Math.min(1.24,f.size/34)*(.45+.6*Math.sin(u*2.3)),c=f.color;
 ctx.translate(0,-u*26);ctx.rotate(Math.sin(f.x)*.2);ctx.scale(s,s);
 for(let j=0;j<5;j++){
  const a=j*TAU/5+u*1.5,d=22+u*34,x=Math.cos(a)*d,y=Math.sin(a)*d;
  star90(x,y,10*v+3,ink90);star90(x,y,8*v+2,j%2?c:'#ffe467')
 }
 for(const edge of [true,false]){
  for(let j=0;j<6;j++){
   const a=j*TAU/6+u*.44,d=12+u*3;
   circle(Math.cos(a)*d,Math.sin(a)*d,edge?12:9.4,edge?ink90:'#fff4df')
  }
  if(!edge)circle(0,0,15,'#fff4df')
 }
 ctx.scale(1.35,1.35);face90(f.x%3>1?2:3)
}
function pop90(f,v){
 const s=1+.15*Math.sin((1-v)*11),txt=f.text;
 ctx.translate(f.text==='咻！'?58:0,-63-24*(1-v));ctx.rotate(-.12);ctx.scale(s,s);
 const w=Math.max(44,txt.length*12+13);
 for(let j=0;j<3;j++)star90((j-1)*w,-20+(j%2)*37,10+3*Math.sin(12*v),'#ffe767');
 ctx.font='1000 24px '+window.WssLetter.face;ctx.textAlign='center';ctx.textBaseline='middle';ctx.lineJoin='round';
 for(const [width,col] of [[9,'#fffaf1'],[6,ink90]]){ctx.strokeStyle=col;ctx.lineWidth=width;ctx.strokeText(txt,0,0)}
 ctx.fillStyle=f.color;ctx.fillText(txt,0,0)
}
// 绝技分镜直接调用角色骨骼动画。横屏靠左，竖屏放在上方，不遮挡玩家。
function cameo90(r){
 const age=r.t-r.cameo90;
 if(!(age>=0&&age<1.14))return;
 const enter=Math.min(1,age/.18),exit=Math.max(0,(age-.9)/.24),t=age/1.14;
 const s=Math.min(W/585,H/870,1.24),c=r.f.color;
 ctx.save();ctx.translate(13+s*(-416*(1-enter)**3-430*exit**2),H*(W>H?.54:.295));
 ctx.scale(s,s);ctx.rotate(-.075);ctx.lineJoin='round';ctx.globalAlpha=Math.min(1,enter*2,2-2*exit);
 const panel=[0,-51,397,-51,357,-8,380,-8,312,51,-5,51,25,19,-11,19,21,-22];
 sticker90(panel,ink90,'#fff9ed',10);sticker90(panel,c,ink90,5);
 ctx.save();ctx.beginPath();
 for(let j=0;j<panel.length;j+=2)ctx.lineTo(panel[j],panel[j+1]);ctx.closePath();ctx.clip();
 for(let j=-5;j<=5;j++)path([71,0,412,j*26-7,412,j*26+8],'#ffffff69');
 for(let j=0;j<4;j++)for(let k=0;k<12;k++)circle(185+k*16+j%2*8,23+9*j,2.7-j*.53,'#17133759');
 for(let j=0;j<9;j++){const x=432-(j*67+age*280)%470,y=-47+11*j;path([x,y,x+85,y-1,x+33,y+2],'#fff')}
 ctx.restore();
 sticker90([13,8,36,-24,21,-59,64,-60,86,-92,109,-69,151,-78,152,-41,182,-23,155,7,162,45,123,50,88,71,60,51,28,60,36,27],'#fff1b7',ink90,3);
 ctx.save();ctx.rotate(.075);
 WSSMotion84.draw(ctx,fighter,93,-17,145+14*Math.sin(t*Math.PI),{t:r.t,moving:false,walk:0,attack:1,cast:age,hit:2,dash:2},1,outfit===1);
 ctx.restore();
 ctx.font='900 16px '+window.WssLetter.face;ctx.fillStyle=ink90;
 ctx.fillText('绝  技  ★  '+r.f.h.n,177,-19,163);
 const txt=kit88()[5];ctx.lineJoin='round';ctx.font='36px '+window.WssLetter.face;
 ctx.lineWidth=8;ctx.strokeStyle=ink90;ctx.strokeText(txt,159,25,177);ctx.fillStyle='#fffbd8';ctx.fillText(txt,159,25,177);
 for(const [x,y] of [[12,-47],[159,-54],[343,35],[66,66]]){const z=12+4*Math.sin(age*11+x);star90(x,y,z+4,ink90);star90(x,y,z,'#ffed80')}
 ctx.restore()
}
function strike(t,w,amount,basic=false,cast=w.count){
 const r=run;if(t.hp<=0)return;
 if(Journey109.impact(r,t,w,basic))return;
 if(basic&&!(r.sparkAt92>r.t)){r.sparkAt92=r.t+(light91?.15:.062);fx('impact92',t,w.color,34,.23,angle(r,t),{weapon:w.i})}
 const power=w.k===2?1.35:1;
 let n=amount*r.power*factor92(w,t,r,cast);if(!basic&&w.art89==null)n*=Math.min(1,4.7/Math.max(1,r.arms.length-1));
 if(basic)n=attacks88(r,t,n)*(1+(r.main89||0));
 if(t.boss||t.standard89)n*=1+(r.elite89||0);
 if(t.boss&&r.gifts.includes(4))n*=1.6;
 if(w.e===6&&rand()<.32||w.e===8&&t.hp<t.max*.45)n*=2;
 if(w.e===7&&t.boss)n*=1.9;
 if(w.e===0||w.i===0&&(!basic||amount>w.dmg)||w.i===17&&amount>w.dmg){
  const rad=power*(w.i===17?108:w.i===0&&basic?78:49);fx('burst',t,'#95efff',rad);
  for(const b of r.enemies)if(t!==b&&dist(t,b)<rad)damage(b,n*(b.boss ? .28 : .64));
 }
 if(w.e===2){
  const b=r.enemies.find(b=>b!==t&&b.hp>0&&dist(t,b)<165);
  if(b){fx('ray',t,'#a8f7ff',dist(t,b),.2,angle(t,b));damage(b,n*.7)}
 }
 if(w.e===1||w.e===9||w.i===7&&!(w.art89>=500))t.freeze=Math.max(t.freeze,t.boss?.1:w.e===9?1.4:.78);
 if(w.e===3){t.acid=2;t.poison=Math.max(t.poison||0,n*.42)}
 if(!t.boss&&(w.e===4||w.i===15)){Object.assign(t,point(t,angle(r,t),58));terrain92.probe(t,t.rad,true)}
 if((w.e===5||w.i===5)&&r.t>=(r.leechAt||0)){r.hp=Math.min(r.max,r.hp+(w.i===5?1.6:.8));r.leechAt=r.t+(w.i===5 ? .21 : .32)}
 damage(t,n);
 if(t.boss||w===r.arms[0])fx('num',t,'#fff4cc',16,.42,0,{text:Math.ceil(n)});
}
function warn(p,size,life,dmg,w=null,basic=false){
 run.zones.push({x:p.x,y:p.y,size,life,max:life,dmg,w,basic,cast:w?.count});
}
function fire(w){
 const r=run,i=w.i;
 let t=null,d=Infinity;
 let targetValue=Infinity;
 for(const b of r.enemies)if(b.hp>0){
  const x=b.x-r.x,y=b.y-r.y,l=x*x+y*y;
  const locked=w===r.arms[0]&&i===1&&b.mark88>r.t&&l<=560*560;
  const priority=locked?l*.001-2000:(b.guard109||b.marked109)&&l<24336?l*.035-1500:b.ace109&&l<14400?l*.35:l;
  if(priority<targetValue){t=b;d=l;targetValue=priority}
 }
 d=Math.sqrt(d);
 if(!t)return;
 if(w===r.arms[0])r.aim=angle(r,t);
 const a=angle(r,t),k=w.k===2?1.32:1,c=w.color;
 if(w.art89==null&&[4,10,14,15].includes(i)&&d>145*k+t.rad)return;
 const main=w===r.arms[0];
 if(main){r.attackAt=r.t;r.combo89=w.count%2;theatre94.action(r,a,i);}
 w.count++;w.wait=w.cd/r.rate;if(main)Journey109.attack(r,w,a);
 if(main&&r.round87<6&&[0,3,5,7,9,13,17,18,19].includes(i))w.wait*=1-(i===3?.36:i===9?.29:.2)*(1-r.round87/6);
 if(main){
  if(i===0)w.wait/=1+.08*Math.min(3,w.count-1);
  if(i===1)w.wait*=.93;
  if(i===3)w.wait/=1+.035*r.fervor;
  if(i===7&&r.focus88>r.t)w.wait/=1.46;
  if(i===15&&r.flurry88>0){w.wait*=.68;r.flurry88--}
  if(i===17)w.wait*=w.count%4 ? .78 : 1.66;
 }
 if(main&&![4,5,8,10,11,14,15,18].includes(i))fx('muzzle92',point(r,a,32),'#aaffff',28,.16,a,{weapon:i});
 const amplified=main&&((i===1&&w.count%5===0)||(i===16&&w.count%3===0));
 const shot=(off=0,v=460,life=1.25,pierce=0,rad=7,origin=r,scale=1)=>{
  r.shots.push({x:origin.x,y:origin.y,w,cast:w.count,a:a+off,v,life,max:life,pierce,rad:rad*k,hit:new Set(),n:w.dmg*scale,target:t,off,basic:main,wind:main&&i===2&&w.count%3===0});
 };
 if(w.art89!=null)return Weapons89.cast(w,r,t,a,k,shot,{fx,point,angle,dist,warn,strike,probe:terrain92.probe});
 const arc=(rad,spread,kind='arc')=>{
  fx(kind,r,c,rad*k,.32,a,{spread,weapon:i});
  for(const b of r.enemies)if(dist(r,b)<rad*k+b.rad&&Math.cos(angle(r,b)-a)>=Math.cos(spread))strike(b,w,w.dmg,main);
 };
 switch(i){
 case 0:if(main&&w.count%4===0)shot(0,580,1.4,0,12,r,1.65);else shot(0,650,1.4,0,6);break;
 case 1:case 9:{
  const width=i===1?(amplified?23:main?11:9):28;
  fx(i===1&&!amplified?'ray':'beam',r,c,1050,.29,a,{weapon:i,width92:width*k});
  for(const b of r.enemies){const x=b.x-r.x,y=b.y-r.y;if(x*Math.cos(a)+y*Math.sin(a)>0&&Math.abs(x*Math.sin(a)-y*Math.cos(a))<b.rad+width*k)strike(b,w,w.dmg*(amplified?1.8:1),main)}
  break;
 }
 case 2:arc(139,1.5);if(!main||w.count%3===0)shot(0,395,1.3,5,main?26:18,r,main?1.05:.62);else shot(0,530,.52,1,7,r,.48);break;
 case 3:for(let j of [-1,0,1])shot(j*.44,510,1.4,main?1:0,9,point(r,a+j*1.7,27));break;
 case 4:arc(151,Math.PI);break;
 case 5:case 18:case 8:{
  let from=r;
  const targets=r.enemies.filter(b=>b.hp>0).sort((b,h)=>dist(r,b)-dist(r,h)).slice(0,i===5?(main?4:3):i===8?2:5);
  if(i!==8||main)for(const b of targets){fx(i===5?'drain':'spark',from,c,dist(from,b),.36,angle(from,b),{weapon:i});strike(b,w,w.dmg*(i===8 ? .64 : 1),main);if(i!==5)from=b}
  if(i===8)for(let j=0;j<8;j++)shot(j*TAU/8,415,1.2,2,10,r,main ? .88 : 1);
  break;
 }
 case 6:shot(0,490,1.55,99,15);break;
 case 7:for(let j=-2;j<=2;j++)shot(j*.22,515,1.28,1,8);break;

 case 10:arc(156,1.22,'fist');warn(point(r,a,85),94*k,.18,w.dmg,w,main);break;
 case 11:warn(t,113*k,.38,w.dmg,w,main);break;
 case 12:for(let j of [-1,0,1])shot(j*.25,545,1.3,4,12);
  if(main&&r.shadow88>0&&r.field88?.i===12){
   r.shadow88--;const s=r.field88;shot(angle(s,t)-a,545,1.2,3,12,s,.8);
  }break;
 case 13:for(let j=-3;j<=3;j++)shot(j*.17,545,.53,1,6);break;
 case 14:arc(148,Math.PI,'spin');for(let n of [.21,.42])warn(r,148*k,n,w.dmg,w,main);break;
 case 15:arc(159,Math.PI,'wave');break;
 case 16:for(let j of [-1,0,1])shot(main?j*.13:0,450,1.13,3,amplified?23:16,point(r,a+Math.PI/2,main?18*j:34*j),amplified?1.24:1);break;
 case 17:shot(0,645,1.4,0,w.count%4?8:18,r,w.count%4?1:3);break;
 case 19:for(let j of [-1,1])shot(j*.15,425,1.55,4,14);break;
 }
}


// 赤羽、回月、雷锥、妖火、焰轮、棘种、游蛇、穿云梭。预警和飞行共用可存档状态。
const radii92=[7,9,6,8,10,10,7,7];
function volley92(o,a,k,speed,delay,dmg,side=1,elite=false){
 const r=run;
 if(r.bullets.length>=(elite?166:112))return;
 const b={x:o.x,y:o.y,a,k,speed,delay,cue:delay,dmg,side,age:0,life:k===1?3.5:4.1,rad:radii92[k]};
 terrain92.probe(b,b.rad+1,true);r.bullets.push(b);return b;
}
function lead92(b,secs){
 const r=run;
 return angle(b,r.moving?point(r,r.dir,Math.min(115,r.speed*secs)):r)
}
// 翼阵在出场位置锁定方向，即使先头部队被清除，后排齐射也会落下。
function wing92(r,heading,n){
 const depth=Math.min(1,n/18),count=n===1?3:n<4?5:7+2*r.rank;
 for(let j=0;j<(n<3?1:n<12?2:3);j++){
  const p=point(r,heading+j*2.34,267),a=lead92(p,.18+j*.22),k=(n-1+3*j)%8;
  for(let i=0;i<count;i++){
   const u=i-(count-1)/2;
   if(k===5&&i%2)continue;
   volley92(p,a+u*(n<4?.31:.215),k,144+41*depth+10*r.rank+Math.abs(u)*6,.58+j*.38+Math.abs(u)*.046,6+r.rank,j===1?-1:1);
  }
 }
}
// 阵式共用现有弹道、场地阻挡、闪避与伤害判定。特殊轨迹只保存类型和经过时间。
function tideRing(p,radius,hole,delay,dmg){
 if(run.zones.length>=56)return;
 warn(p,radius,delay,dmg);
 if(hole)run.zones.at(-1).hole92=hole
}
function tideShot(o,a,type,v,delay,dmg,side,curve=0,elite=false){
 const shot=volley92(o,a,type,v,delay,dmg,side,elite);
 if(shot&&curve)shot.bendTide=curve
}
function tideSkirmish(b,a,beat,kind){
 const r=run,side=b.i%2?1:-1,aim=lead92(b,.32),power=b.standard89?9:6+Math.min(2,Math.floor(r.round87/15));
 const send=(o,dir,k,delay=.67,turn=0,s=side,speed=178)=>tideShot(o,dir,k,speed,delay,power,s,turn);
 if(kind===1){
  switch(b.m){
   case 0:{ // 爪印沿当前朝向依次落下，折返能脱离预判。
    for(let j=0;j<2;j++)tideRing(point(r,r.dir,j*69),34,0,.84+.21*j,power);break
   }
   case 1:for(const s of [-1,1])send(b,aim-s*.34,4,.64,1,s);break;
   case 2:
    if(!(r.rushAt90>r.t)){b.wind85=.72;b.aim=aim;r.rushAt90=r.t+.65}
    tideRing(point(b,b.aim??aim,164),58,26,1.32,power+1);break;
   case 3:
    for(const s of [-1,1]){
     const p=point(b,a+s*Math.PI/2,51);
     send(p,angle(p,r),2,s>0?.71:.98,0,s,217)
    }break;
   case 4:
    for(const s of [-1,1])send(point(b,a+s*1.57,41),a+s*.14,1,.69,3,-s,203);break
  }
  return
 }
 switch(b.k){
  case 0:send(b,aim-.31*side,7,.61,2,side,198);break;
  case 1:tideRing(point(r,r.dir,r.moving?44:0),98,48,1.03,power+1);break;
  case 2:send(b,aim,5,.83,0,side,148);break;
  case 3:{
   const p=point(r,a+side*1.57,62);
   tideRing(p,46,0,.95,power);tideRing(point(p,a-side*1.57,113),44,0,1.27,power);break
  }
 }
}
// 十种首领招式。攻击前锁定位置，环内留白，错列和回旋弹可借掩体躲避。
function tidePattern(r,b,a,d,id,beat,fierce){
 const sign=beat%2?1:-1,aim=lead92(b,.30),dmg=fierce?12:10,scale=fierce?1.08:1;
 const send=(o,dir,k,delay,curve=0,side=sign,speed=185)=>tideShot(o,dir,k,speed*scale,delay,dmg,side,curve,true);
 const center=point(r,r.dir,r.moving?38:0);
 const flank=(s,len)=>point(b,a+Math.PI/2,s*len);
 if(d<126){b.retreat92=r.t+.68;b.cd=Math.max(1.52,b.cd-.27)}
 switch(id){
  case 0:
   for(let j=-3;j<=3;j++){
    if(j===sign)continue;
    send(flank(j,46),a,0,.69+.05*Math.abs(j),0,sign,198);
    if(j!==-sign)send(flank(j-.5,46),a+.18*sign,7,1.22)
   }break;
  case 1:
   tideRing(center,121,62,1.25,dmg);
   for(let j=1;j<14;j++)send(b,a+j*TAU/14,4,.69,1,sign,144);break;
  case 2:
   for(let i=-2;i<=2;i++)tideRing(point(center,r.dir,i*69),43,0,.91+(i+2)*.17,dmg);
   for(let i=-1;i<=1;i++)send(b,aim+i*.42,2,1.18);break;
  case 3:
   for(let i=0;i<3;i++)tideRing(point(b,aim,Math.min(305,d)*(.53+.38*i)),56+i*5,0,.86+i*.3,dmg+1);
   for(const s of [-1,1])send(b,aim+.64*s,2,.77);break;
  case 4:
   for(const s of [-1,1]){
    const p=flank(s,121);
    for(let i=-1;i<=1;i++)send(p,a+i*.25,3,.97+.13*Math.abs(i),0,s,142);
    tideRing(point(center,a+s*1.57,105),54,0,1.38,dmg)
   }break;
  case 5:
   tideRing(center,164,76,1.08,dmg);tideRing(center,69,0,1.89,dmg);
   for(const s of [-1,1])send(b,a+s*.67,1,1.23);break;
  case 6:
   if(d>=126){b.wind85=.81;b.aim=aim}
   else tideRing(b,96,0,.97,dmg);
   for(const s of [-1,1])for(let j=0;j<3;j++)send(b,a+s*(.2+.26*j),1,.74+j*.12,3,-s,207);break;
  case 7:
   for(const s of [-1,1])for(let i=0;i<5;i++)send(flank(s,86),a-s*(.07+.12*i),4,.72+i*.14,1,-s,168);break;
  case 8:
   for(let j=0;j<5;j++)send(b,a+(j-2)*.17,7,.64+j*.135,2,j%2?1:-1,197);
   for(let j=-1;j<=1;j++)send(b,aim+.22*j,2,1.46,0,sign,241);break;
  case 9:
   for(const s of [-1,1])send(b,aim+s*.58,5,.81,0,s,168);
   for(let j=-2;j<=2;j++)if(j!==sign)tideRing(point(center,a+1.57,j*77),39,0,1.12+Math.abs(j)*.16,dmg);
   break
 }
}
function hostile(b,a){
 const r=run,d=dist(b,r),side=b.i%2?1:-1,n=r.round87;
 const rush=()=>{if(d>78){b.wind85=.52;b.aim=lead92(b,.35)}};
 const fan=(k,count,step,v,aim=a,delay=.43,stagger=0)=>{
  for(let j=0;j<count;j++)volley92(b,aim+(j-(count-1)*.5)*step,k,v,delay+j*stagger,b.boss?11:b.standard89?9:6+Math.min(2,Math.floor(n/15)),side,b.boss)
 };
 if(!b.boss){
  const phase=Math.floor(n/20);
  b.cd=(1.65+rand()*1.3)/(1+phase*.045);
  if((phase>=2||r.road109&&n>=10-2*r.road109.heat)&&!b.tiny&&d>155&&d<380&&!(r.charge91>r.t)){
   b.wind85=.75;b.aim=lead92(b,.54);r.charge91=r.t+Math.max(.95,2.4-.13*phase);return
  }
  if((phase>=3||r.road109&&n>=18-3*r.road109.heat)&&d>145&&d<395&&!(r.cross91>r.t)){
   const aim=lead92(b,.42);
   for(const off of [-.43,-.22,.22,.43])volley92(b,aim+off,0,216,.78,9+phase,side);
   r.cross91=r.t+Math.max(1.45,3.7-phase*.14);return
  }
  if(!n)return;
  if(b.tiny){
   if(n>=2&&d>105&&d<315&&!(r.shardTide>r.t)){
    r.shardTide=r.t+3.1;volley92(b,a,2,145,.89,5)
   }
   return
  }
  if(b.m===2&&!(r.rushAt90>r.t)){rush();r.rushAt90=r.t+.36}
  if(d<115||d>425)return;
  if(b.standard89){
   b.turnTide=(b.turnTide||0)+1;
   if(b.turnTide%2)fan(7,5,.265,190,lead92(b,.27));
   else{tideRing(r,120,67,1.2,10);fan(1,2,.87,173,a,.83)}
   b.cd=1.92;return
  }
  if(n<2||r.shotAt90>r.t)return;
  r.shotAt90=r.t+Math.max(.26,.51-.025*r.rank-.009*n)/(1+.22*n/(n+48));
  const beat=b.turnTide=(b.turnTide??(b.i+b.k+n)%3)+1;
  if(beat%3){tideSkirmish(b,a,beat,beat%3);return}
  const aim=lead92(b,.12+b.i%4*.115);
  switch(b.m){
   case 0:fan(0,3,.27,173,aim);break;
   case 1:fan(b.i%3?6:1,3,.24,177,aim,.45,.075);break;
   case 2:fan(2,2,.78,203,aim,.58);break;
   case 3:if(b.i%3===0)fan(5,2,.58,158,aim);else fan(b.i%3===1?7:0,5,.19,204,aim,.38,.04);break;
   case 4:fan(b.i%2?3:4,3,.42,164,aim);break;
  }
  return
 }
 const fierce=b.hp<=b.max*.5,phase=b.salvo92=(b.salvo92||0)+1;
 const rain=()=>{warn(r,63,.96,15);for(let j=0;j<4;j++)warn(point(r,a+phase+j*TAU/4,126),49,1.2,12)};
 const summon=()=>{if(r.enemies.length<armyCap101(r)-112)for(let j=0;j<4;j++)spawn(false,point(b,j*TAU/4,68))};
 b.cd=(fierce?1.71:2.18)*(r.road109?.93-r.road109.heat*.045:1);
 if(b.i>=30){
  const g=tideGuardians[b.i-30];
  const id=g[fierce&&phase%2?4:2+(phase-1)%2];
  tidePattern(r,b,a,d,id,phase,fierce);return
 }
 if(phase%3===2){tidePattern(r,b,a,d,b.i%10,phase,fierce);return}
 // 贴身时先拉开空间，避免弹幕在玩家身上生成。
 if(d<110){rain();b.retreat92=r.t+.72;b.cd=1.08;return}
 const aim=lead92(b,.35);
 switch(b.i%6){
 case 0:fan(0,9,.19,194,aim);fan(2,6,.28,239,a,.86);break;
 case 1:for(let j=0;j<3;j++)fan(4,9,TAU/9,145+j*17,a+side*j*.23,.36+j*.28,.017);break;
 case 2:rain();fan(3,6,.51,152,a);break;
 case 3:fan(6,16,TAU/16,179,a);fan(1,8,TAU/8,212,a+.21,.76);break;
 case 4:summon();fan(5,7,TAU/7,154,aim);break;
 case 5:rush();fan(7,10,.32,188,aim,.48,.047);break;
 }
 if(!fierce)return;
 switch(Math.floor(b.i/6)){
 case 0:fan(2,5,.21,267,aim,1);break;
 case 1:fan(4,12,TAU/12,185,a+phase*.22,.86);break;
 case 2:if(b.i%6!==2)rain();else fan(0,9,.21,196,aim,.82);break;
 case 3:rush();fan(6,4,.55,161,aim,.94);break;
 case 4:summon();fan(1,6,.35,218,aim,.71);break;
 }
}
function advance92(b,r,dt){
 if(b.delay>0){b.delay-=dt;return}
 if(terrain92.probe(b,0)===5)dt*=.55;
 const age=b.age=(b.age||0)+dt;
 b.life-=dt;
 let dir=b.a,v=b.speed;
 switch(b.k){
 case 1:dir+=b.side*Math.PI*Math.min(1,Math.max(0,(age-1.52)*1.75));break;
 case 2:v*=Math.min(1.38,.38+age*1.25);break;
 case 3:if(age<1.12){
  const u=angle(b,r)-b.a;
  dir=b.a+=Math.max(-1,Math.min(1,Math.atan2(Math.sin(u),Math.cos(u))*3))*dt*1.34
 }break;
 case 4:dir+=b.side*.56*age;break;
 case 5:if(age>.84){
  b.life=0;
  if(dist(b,r)>83)for(const u of [-.52,0,.52])volley92(b,b.a+u,0,199,.23,b.dmg);
  return
 }break;
 case 6:dir+=b.side*.63*Math.cos(age*8);break;
 case 7:v*=.96+.24*Math.sin(age*6);break;
 }
 if(b.bendTide===1)dir=b.a+b.side*.86*Math.sin(Math.min(Math.PI,age*2.35));
 else if(b.bendTide===2)dir=b.a+(age>.53?b.side*.56:0);
 else if(b.bendTide===3)dir=b.a+b.side*Math.PI*Math.min(1,Math.max(0,(age-1.12)*2.7));
 b.dir92=dir;b.x+=Math.cos(dir)*v*dt;b.y+=Math.sin(dir)*v*dt;
 if(guard88(r,b)||terrain92.block(b,b.rad||7)){
  b.life=0;if(!light91&&r.fx.length<18)fx('burst',b,'#ffb062',15,.16);return
 }
 const d=dist(b,r),hit=12+(b.rad||9);
 if(d<hit){hurt(b.dmg);b.life=0;return}
 // 只计擦身后安全离开的弹，不计无敌、碰撞吸收或站桩。
 if(b.near92&&d>hit+17){
  b.near92=false;b.passed92=true;
  if(r.inv<=0&&r.moving&&!(r.grazeAt92>r.t)){
   r.grazeAt92=r.t+.42;r.grazes92=(r.grazes92||0)+1;Journey109.action(r,4);
   if(r.grazes92%4===0){r.hp=Math.min(r.max,r.hp+5);r.ui=0;fx('num',r,'#81ffdf',18,.62,0,{text:'擦身 +5'})}
  }
 }else if(!b.passed92&&r.inv<=0&&d<hit+12&&r.moving)b.near92=true
}
// 每次交替移动网格，分开挤在同一位置的小怪，避免逐对遍历整个战场。
// Reuse a bounded spatial hash. Four adjacent buckets cover every overlap of up to 25 units.
const cells90=new Int32Array(4096);
let links101=new Int32Array(1152);
function disperse90(r){
 cells90.fill(-1);
 const units=r.enemies;
 if(units.length>links101.length)links101=new Int32Array(units.length+128);
 for(let i=0;i<units.length;i++){
  const b=units[i];if(b.boss||b.hp<=0||b.charge>0||b.freeze>0)continue;
  const x=b.x/52,y=b.y/52,ix=Math.floor(x),iy=Math.floor(y),dx=x-ix<.5?-1:1,dy=y-iy<.5?-1:1;
  let attempts=12;
  for(let m=0;m<4&&attempts>0;m++){
   const key=((ix+(m&1?dx:0))&63)+(((iy+(m&2?dy:0))&63)<<6);
   for(let j=cells90[key];j>=0&&attempts>0;j=links101[j]){
    attempts--;
    const p=units[j];let u=b.x-p.x,v=b.y-p.y,d2=u*u+v*v;
    if(d2>=625)continue;
    if(d2<.0001){const a=i*2.39996;u=Math.cos(a);v=Math.sin(a);d2=1}
    const d=Math.sqrt(d2),f=Math.min(4.5,(25-d)*.43)/d;
    b.x+=u*f;b.y+=v*f;p.x-=u*f;p.y-=v*f
   }
  }
  const own=(Math.floor(b.x/52)&63)+((Math.floor(b.y/52)&63)<<6);
  links101[i]=cells90[own];cells90[own]=i
 }
}
// Compact live objects in place; preserve collision and pickup order during dense waves.
function retain100(list,valid){
 let next=0;
 for(let i=0;i<list.length;i++){
  const item=list[i];if(!valid(item))continue;
  if(i!==next)list[next]=item;
  next++
 }
 if(next<list.length)list.length=next
}
const ticking100=x=>x.life>0,standing100=b=>b.hp>0,waiting100=x=>!x.gone;
const shotBins101=new Map();
const campaignWorld139={warn,volley92,fx};
function tick(dt){
 const r=run;if(r.lab89?.fast){r.nextR99=0;r.cool=r.qTime=r.eTime=0;r.qHits=3;r.eHits=5;r.charge=100}
 if(r.lab89?.boss){r.lab89.boss=false;summonPairTide(r)}
 r.t+=dt;Arts91.tick(r,{damage,fx,dist,angle,point,probe:terrain92.probe});artsTick88(r,dt);r.inv-=dt;r.cool-=dt;r.dash-=dt;r.ui-=dt;
 const pressed=(a,b)=>Number(keys.has(a)||keys.has(b));
 const dx=r.stick?.dx??(pressed('KeyD','ArrowRight')-pressed('KeyA','ArrowLeft'));
 const dy=r.stick?.dy??(pressed('KeyS','ArrowDown')-pressed('KeyW','ArrowUp'));
 const mag=Math.min(1,Math.hypot(dx,dy));if(mag>.07)r.dir=Math.atan2(dy,dx);
 r.moving=mag>.07;
 if(r.moving&&!(r.moveSeconds>=3))r.moveSeconds=(r.moveSeconds||0)+dt;
 // Blend joints independently from movement and collision. Never delay aim.
 const velocity=r.moving?mag:0;
 r.stride89=(r.stride89||0)+(velocity-(r.stride89||0))*(1-Math.exp(-dt*(r.moving?14:10)));
 r.walk+=dt*(.28+.72*r.stride89)*r.speed*.073;
 const look=Math.cos(r.moving?r.dir:r.aim??r.dir);
 if(Math.abs(look)>.14&&Math.sign(look)!==(r.face89||1)){r.face89=Math.sign(look);r.turn89=r.t}
 if(r.wasMoving89&&!r.moving)r.brake89=r.t;
 r.wasMoving89=r.moving;
 const ground=terrain92.probe(r,15,true);
 Object.assign(r,point(r,r.dir,(r.dash>0?695:mag*r.speed*(ground===1?1.28:1)*(r.haste88>r.t||r.field88?.i===13&&dist(r,r.field88)<135?1.24:1))*dt));
 terrain92.probe(r,15,true);
 if(Math.floor((r.t-dt)/3)!==Math.floor(r.t/3)&&terrain92.probe(r,0)===3){hurt(9);if(r.hp<=0)return finish(false)}
 if(r.dash>0&&!(r.dust90>r.t)){fx('puff90',r,r.f.color,17,.29);r.dust90=r.t+.055}
 if(mode!==0&&r.t>=r.next90)nextWave87(r);
 // 地形机关根据战场变化，在预警区消失时结算。
 if(r.t>=(r.terrainAt||10)){
  r.terrainAt=mode===0?Infinity:r.t+12;
  const kind=scene%6;
  if(kind===0){for(let j=0;j<9;j++)r.orbs.push({...point(r,j*TAU/9,126),value:1,heal:j===0})}
  if(kind===1)for(let j=-2;j<=2;j++)warn({x:r.x+84*j,y:r.y},44,1.15,10);
  if(kind===2){for(let j=0;j<8;j++)spawn(false,point(r,j*TAU/8,225))}
  if(kind===3)for(let j=0;j<6;j++)warn(point(r,j*TAU/6,110),52,1.3,12);
  if(kind===4)for(let j=-2;j<=2;j++)warn({x:r.x,y:r.y+88*j},46,1.1,11);
  if(kind===5){r.orbs.forEach(o=>o.pull=true);fx('wave',r,'#ffe382',320,.7,0,{spread:Math.PI})}
 }
 // 每六波变换一次阵中机关，追踪落点提前锁定，环带中心有安全区。
 if(r.round87>=4&&r.t-r.waveStart89>=3.6&&r.trapWave92!==r.round87){
  const n=r.trapWave92=r.round87;
  const origin=point(r,r.dir,r.moving?67:0);
  switch(n%6){
   case 0:case 4:{
    const a=r.dir+(n%6===4?Math.PI/2:0);
    for(let i=-3;i<=3;i++)warn(point(origin,a,75*i),40,1.05+(i+3)*.11,11);
    break
   }
   case 1:case 3:{
    const p=point(r,r.heading90,244);
    for(let j=0;j<9;j++)volley92(p,angle(p,r)+(j-4)*.21,n%6===1?7:6,189,.52+j*.085,8);
    break
   }
   case 2:case 5:
    warn(origin,151,1.32,12);r.zones.at(-1).hole92=83;break
  }
 }
 if(r.volume139)C139.tick(r,dt,campaignWorld139);
 Journey109.tick(r,dt);if(r.hp<=0)return finish(false);
 skyTick(r);
 if(r.t>=r.bossAt)summonPairTide(r);
 else if(r.lordQueue)relayTide(r);
 for(const b of r.enemies){
  if(b.hp<=0)continue;
  if(b.bleedEnd88>r.t&&r.t>=b.bleedTick88){
   b.bleedTick88=r.t+.75;damage(b,b.bleeds88*1.65*r.power);if(b.hp<=0)continue
  }
  if((r.round87>=80&&!b.boss&&!b.tiny&&b.i%7===0||r.road109&&r.round87>=6&&!b.roam90&&!b.boss&&!b.tiny&&!b.standard89&&!b.ace109&&!b.lord99&&b.i%31===0)&&!b.elite91){
   b.elite91=true;b.hp*=1.55;b.max*=1.55;b.hit*=1.25;b.rad+=3
  }
  if(b.acid>0){b.acid-=dt;damage(b,b.poison*dt);if(b.hp<=0)continue}
  if(b.burn109>r.t){Journey109.dot(r,b);if(b.hp<=0)continue}
  b.freeze-=dt;b.flash-=dt;b.cd-=dt;b.charge-=dt;
  const d=dist(r,b),a=angle(b,r);
  if(b.boss&&d>Math.max(W,H)+120){Object.assign(b,point(r,angle(r,b),Math.min(W,H)*.58));continue}
  if(!b.boss&&d>Math.max(W,H)*.82+350){Object.assign(b,point(r,rand()*TAU,Math.min(W,H)*.56+(b.roam90?rand()*240:0)));continue}
  if(b.boss&&r.round87>=100&&!(r.royal91>r.t)&&b.freeze<=0){
   const aim=lead92(b,.42);
   for(let j=1;j<16;j++)volley92(b,aim+j*TAU/16,0,205,.86,14+Math.floor(r.round87/20),1,true);
   r.royal91=r.t+Math.max(3.2,6-r.round87*.01)
  }
  if(r.road109&&(b.ace109||b.boss))Journey109.captain(r,b,d,a);
  if(b.cd<=0&&b.freeze<=0)hostile(b,a);
  if(b.wind85>0&&b.freeze<=0){b.wind85-=dt;if(b.wind85<=0)b.charge=.42}
  let v=b.speed*(zone(scene)===2?.9:1)*(b.chill88>r.t ? .63 : 1),dir=a;
  const side=b.i%2?1:-1;
  if(b.m===0&&d>92&&b.i%3===0)dir=lead92(b,.37);
  if(b.m===1)dir+=Math.sin(b.phase+r.t*4)*.82;
  if(b.m===3&&d<253)dir+=side*(d<149?2.23:d<194?1.54:.88);
  if(b.m===4)dir+=side*(d>180?.77:.43)*Math.sign(Math.sin(r.t*1.76+b.phase));
  if(b.retreat92>r.t){dir+=Math.PI;v*=2.4}
  if(terrain92.probe(b,0)===2)v*=.52;
  if(b.roam90&&d>75){
   // 同类游兵分工，一路牵制，一路预判，一路从斜侧向内收紧。
   const heat=r.road109?.heat||0;
   if(r.road109&&b.i%5===1&&d>138&&d<365&&r.t>2.4){
    dir=lead92(b,.29+.07*heat)+b.orbit90*.26;
   }else{
    dir+=b.orbit90*(r.round87<2?.86:.59);
    if(r.road109&&b.i%5===2&&d<250&&r.t>3)dir-=b.orbit90*(.21+.045*heat);
   }
  }
  if(r.round87>=20&&!b.boss&&b.i%4===1&&d>110&&d<450&&!(b.retreat92>r.t)){
    dir=angle(b,point(r,r.dir+side*1.34,Math.min(162,d*.64)));v*=1.14
  }
  if(b.ace109||b.flank109)dir=Journey109.march(r,b,dir,d);
  if(b.anchor109>r.t)v=0;
  if(b.wind85>0)v=0;else if(b.charge>0){dir=b.aim;v=445}
  else if(b.m===2&&b.cd<.5)v=0;
  if(b.freeze<=0){b.x+=Math.cos(dir)*v*dt;b.y+=Math.sin(dir)*v*dt}
  terrain92.probe(b,b.boss?30:b.rad,true,b.freeze<=0);
  if(Math.abs(b.x-r.x)<b.rad+15&&dist(b,r)<b.rad+15)hurt(b.hit);
  if(r.hp<=0)return finish(false);
 }
 if(!(r.space90>r.t)){disperse90(r);r.space90=r.t+.045}
 for(const w of r.arms){w.wait-=dt;if(w.wait<=0)fire(w)}
 // 横向分桶，保留桶内原始碰撞顺序。首领半径 43，预留边界。
 const bins91=shotBins101;for(const column of bins91.values())column.length=0;
 const indexed101=r.shots.length>5&&r.enemies.length>120;
 if(indexed101){
  if(bins91.size>64)bins91.clear();
  for(const b of r.enemies){
   const left=Math.floor((b.x-b.rad)/96),right=Math.floor((b.x+b.rad)/96);
   for(let q=left;q<=right;q++){
    if(!bins91.has(q))bins91.set(q,[]);
    bins91.get(q).push(b)
   }
  }
 }
 for(const s of r.shots){
  const i=s.w.art89>=500?-1:s.w.i;s.life-=dt;
  if(i===3||s.seek91){
   if(!s.target||s.target.hp<=0||s.hit.has(s.target)){
    let best=240;s.target=null;
    for(const b of r.enemies)if(b.hp>0&&!s.hit.has(b)){const d=dist(s,b);if(d<best){best=d;s.target=b}}
   }
   if(s.target)s.a=angle(s,s.target);
  }
  if((i===6||s.return91)&&s.life<s.max/2){if(!s.back){s.back=true;s.hit.clear()}s.a=angle(s,r);if(dist(r,s)<19)s.life=0}
  let dir=s.a;
  if(i===19)dir+=Math.sin((s.max-s.life)*13)*s.off*4;
  s.dir92=dir;if(!light91&&!r.eco90&&!(s.sample92>r.t)){const trail=s.tail92??=[];trail.unshift(s.x,s.y);if(trail.length>12)trail.length=12;s.sample92=r.t+.024}
  s.x+=Math.cos(dir)*s.v*dt;s.y+=Math.sin(dir)*s.v*dt;
  const cell=Math.floor(s.x/96);
  const pool91=indexed101&&cell===Math.floor((s.x-s.rad)/96)&&cell===Math.floor((s.x+s.rad)/96)?bins91.get(cell)||[]:r.enemies;
  for(const b of pool91){
   if(b.hp<=0||s.hit.has(b)||Math.abs(s.x-b.x)>b.rad+s.rad||dist(s,b)>b.rad+s.rad)continue;
   s.hit.add(b);if(s.wind){b.freeze=Math.max(b.freeze,b.boss ? .15 : .65);fx('spin',b,s.w.color,39,.24,0,{spread:Math.PI})}
   strike(b,s.w,s.n,s.basic,s.cast);if(s.pierce--<=0){s.life=0;break}
  }
 }
 for(const b of r.bullets){
  if(b.life<=0)continue;
  advance92(b,r,dt);
  if(r.hp<=0)return finish(false)
 }
 for(const z of r.zones){
  z.life-=dt;
  if(z.life<=0){
   if(z.w){for(const b of r.enemies)if(dist(b,z)<z.size+b.rad)strike(b,z.w,z.dmg,z.basic,z.cast)}
   else if(dist(z,r)<z.size&&dist(z,r)>=(z.hole92||0)){hurt(z.dmg);if(r.hp<=0)return finish(false)}
   fx('burst',z,z.w?'#72efff':'#ff4e44',z.size);
  }
 }
 for(const x of r.fx)x.life-=dt;
 retain100(r.shots,ticking100);retain100(r.bullets,ticking100);retain100(r.zones,ticking100);retain100(r.fx,ticking100);
 retain100(r.enemies,standing100);
 muster87(r);
 if(r.orbs.length>=4&&!(r.mergeAt90>r.t)){
  r.mergeAt90=r.t+.1;mergeGems90(r)
 }
 for(const o of r.orbs){
  const d=dist(r,o);
  if(d<r.range*(ground===6?1.85:1))o.pull=true;
  if(o.pull&&d>0){const m=Math.min(1,dt*535/d);o.x+=(r.x-o.x)*m;o.y+=(r.y-o.y)*m}
  if(d<23)collectGem90(r,o);
 }
 retain100(r.orbs,waiting100);
 if(r.hp<=0)return finish(false);
 if(objectives84(r,dt))return;
 if(Journey109.post(r,dt))return;
 if(r.studyTide&&!tideCooldown(r)){
  r.studyTide=false;
  if(r.points91>0){
   r.pending91=true;
   if(r.simpleTide)tideLearn(r);else{freeze();resume();return}
  }
 }
 if(r.pick99&&!r.paused&&!tideCooldown(r)&&!tideEarlyLevel(r))return offer99(r);
 if(r.xp>=r.need&&!tideCooldown(r)&&!(r.growAfterTide>r.t))rise();else blessings(dt);
}
function progress(){return run[currentQ().key]}
function skillBar88(r){
 const k=kit88();
 for(const ult of [false,true]){
  const btn=$(ult?'.ult':'.tech88'),name=k[ult?5:2];
  const cool=Math.max(0,(ult?r.eTime:r.qTime)-r.t);
  const need=ult?5:3,hits=ult?r.eHits:r.qHits;
  const fraction=Math.min(1-cool/(ult?9:k[3]),hits/need,ult?r.charge/100:1);
  btn.disabled=!ready88(r,ult);
  const status=!btn.disabled?'释放':cool>0?(cool<=1?(Math.ceil(cool*10)/10).toFixed(1):Math.ceil(cool))+'秒':hits<need?'击 '+hits+'/'+need:Math.floor(r.charge)+'%';
  if(btn.dataset.state!==status){btn.dataset.state=status;btn.innerHTML=name+'<small>'+status+'</small>'}
  btn.style.setProperty('--power',360*Math.max(0,fraction)+'deg');
 }
}
function skillsInfo88(detail=false){
 const k=kit88();
 return `<div class="techInfo88"><div><b>战技 · ${k[2]}</b><span>${k[4]}</span></div><div><b>绝技 · ${k[5]}</b><span>${k[6]}</span></div><div class="heroR99"><b>秘技 · ${secrets99[fighter][0]}</b><span>${secrets99[fighter][1]} <nobr>${secrets99[fighter][2]} 秒</nobr></span></div></div>`+
 (detail?`<small>战技冷却 ${k[3]} 秒，主武器命中 3 次再用。绝技需充满能量、命中 5 次，冷却至少 9 秒。每 0.4 秒至多计一次命中。</small>`:'')
}
function fieldArt88(r){
 const f=r.field88,c=r.f.color;
 if(r.ward88>r.t){circle(r.x,r.y,47,c+'32');circle(r.x,r.y,47,c,3)}
 if(r.focus88>r.t||r.boost88>r.t){
  ctx.save();ctx.translate(r.x,r.y);ctx.rotate(-r.t*3);
  for(let i=0;i<5;i++){ctx.rotate(TAU/5);path([42,-6,48,0,42,9,39,0],c)}
  ctx.restore()
 }
 if(!f)return;
 ctx.save();ctx.translate(f.x,f.y);ctx.rotate(f.a);ctx.globalAlpha=Math.min(1,(f.until-r.t)*3);
 if(f.i===2){
  for(let j=-3;j<=3;j++){
   ctx.beginPath();ctx.moveTo(0,-135);ctx.quadraticCurveTo(Math.sin(r.t*7+j)*17+j*6,0,0,135);
   ctx.strokeStyle=j===0?'white':c+'ab';ctx.lineWidth=3;ctx.stroke()
  }
 }else if(f.i===13){
  circle(0,0,135,c+'25');circle(0,0,135,c,2);
  for(let j=0;j<14;j++){ctx.rotate(TAU/14);circle(95+Math.sin(r.t*2+j)*14,0,35,c+'28')}
 }else{
  ctx.rotate(-f.a);ctx.globalAlpha*=.55;
  WSSMotion84.draw(ctx,12,0,-6,95,{t:r.t,moving:false,walk:0,attack:r.t-r.attackAt,cast:10,hit:10,dash:10},1,false);circle(0,0,35,c,2)
 }
 ctx.restore();
}
function meter(){
 const r=run;r.ui=touch125?.15:.1;skyMeter(r);rMeter99(r);
 const arms=$('.arms89'),stamp=Number(r.simpleTide)+'-'+r.level+'-'+r.arms.length+'-'+r.points91;if(arms&&arms.dataset.stamp!==stamp){arms.dataset.stamp=stamp;arms.innerHTML=(r.lab89?'试炼 · ':'')+'武器 '+r.arms.length+' / '+Weapons89.cap(r)+(r.simpleTide?' · 化简版':' · 暂停加点 '+r.points91)+r.arms.map(Weapons89.icon).join('')}
 if(!(r.noteEnd>r.t))$('.flowLog').hidden=true;
 $('#countdown').textContent=`${time(r.t)}　击败 ${r.kills}　Lv.${r.level}　${Math.ceil(r.hp)}/${r.max}`;
 $('.meter i').style.width=100*r.hp/r.max+'%';$('.xp i').style.width=Math.min(100,100*r.xp/r.need)+'%';
 const b=r.enemies.find(e=>e.boss&&e.hp>0);
 const left=r.next90-r.t,age=r.t-r.waveStart89,soon=left<=2.5;
 const show=mode===0?1.65:2.3;
 $('.scroll87').hidden=!r.round87||age>=show||r.t-r.cameo90<1.14;
 $('.scroll87').style.opacity=String(Math.min(1,Math.max(0,(show-age)*3)));
 $('.track87').classList.toggle('soon',soon);
 const wave=mode===0?r.round87+'/'+currentQ().waves+' 波':r.round87+' 轮';
 $('.track87 span').textContent=soon||!r.round87?`第 ${r.round87+1} ${mode===0?'波':'轮'} +${surgeSize90(r,r.round87+1)} · ${Math.ceil(left)} 秒`:`${wave} · 在场 ${r.enemies.length}`;
 $('.track87 em').textContent=r.xp>=r.need?'经验已存 · '+Math.max(0,Math.ceil(Math.max(r.simpleTide?0:r.pickAfterTide||0,r.growAfterTide||0)-r.t))+'s':`${(r.level+1)%10===0?'进阶':(r.level+1)%5===0?'突破':'经验'} ${Math.floor(r.xp)} / ${r.need}`;
 const graze=$('.graze94');
 graze.hidden=!(r.grazes92%4&&r.grazeAt92>r.t-2);
 if(!graze.hidden)graze.textContent='擦身 '+(r.grazes92%4)+' / 4';
 $('.field').classList.toggle('wounded94',r.hp/r.max<.28);
 $('.combo').textContent=r.chainEnd>r.t&&r.chain>3?r.chain+' 连斩':'';

 const q=currentQ(),eta=Math.max(0,Math.ceil((r.lordQueue?r.relayAfter:r.bossAt)-r.t));
 $('.goal').textContent=mode===0?`${grades84[r.rank]} · ${taskText(q,true)}　夺旗 ${r.flags89}/${q.flags}${q.j===3?'':'　首领 '+r.bosses+'/'+lordTarget(q.leaders,r)}`:mode===1?`第 ${(r.volume139||0)*30+scene+1} 关 · ${vows[vow]}　${vow===1?'剩余 '+Math.max(0,Math.ceil(65-r.t))+' 秒':'首领 '+r.bosses+'/'+lordTarget(vow===3?4:2,r)}`:`无尽 · 已破 ${r.bosses} 位首领　${scenes[scene]}`;
 if(r.volume139){const z=C139.progress(r);$('.goal').textContent+='　'+(z.done?'★ ':'◇ ')+z.text}
 const banner=$('.boss84');
 const cleanup=mode===0&&r.cleared89===q.waves;
 banner.hidden=!b&&!r.lordQueue&&mode===0&&!cleanup;
 if(b){
  if(banner.dataset.boss!==String(b.i)){
   banner.dataset.boss=b.i;
   banner.dataset.front=b.i>=30?'yes':'no';
   banner.innerHTML=lordIcon(b.i)+'<span></span>';
  }
  const pct=Math.max(0,Math.ceil(b.hp/b.max*100));
  banner.style.setProperty('--life87',pct+'%');
  banner.querySelector('span').textContent=`${b.i>=30?"开阵":"守关"} · ${bosses[b.i]}　${pct}% · ${lordAttackHint(b)}`;
 }else{
  delete banner.dataset.boss;delete banner.dataset.front;
  banner.textContent=r.lordQueue?'接战 · '+bosses[nextLordTide(r)]+'　'+eta+'s':cleanup?(r.flags89<q.flags?flagGuide139(r,q):r.mark&&!r.mark.guard?'沿金色箭头补齐灯笼':'继续迎敌，完成委托目标'):mode===0?'':`首领 ${eta} 秒后登场`;
 }
 skillBar88(r);
 $('.dash').textContent=r.cool<=0?'闪身':(r.cool>=10?Math.ceil(r.cool):Math.ceil(r.cool*10)/10)+'s';$('.dash').disabled=r.cool>0;
 theatre94.guide(r);Journey109.hud(r);if(r.partner139>=0)pairHud139(r);
}


function circle(x,y,size,color,stroke=0){
 ctx.beginPath();ctx.arc(x,y,size,0,TAU);
 if(stroke){ctx.strokeStyle=color;ctx.lineWidth=stroke;ctx.stroke()}else{ctx.fillStyle=color;ctx.fill()}
}
function path(pts,col,width=0){
 ctx.beginPath();for(let i=0;i<pts.length;i+=2)ctx.lineTo(pts[i],pts[i+1]);
 if(width){ctx.strokeStyle=col;ctx.lineWidth=width;ctx.stroke()}else{ctx.fillStyle=col;ctx.fill()}
}
// 普通小怪共用 5×4×4 套动作、属性与尺寸标识，避免每帧重画几百次贝塞尔和圆弧。
const marks91=new Map();
function badge91(b,c){
 const key=b.id-b.i+b.rad*500;
 let el=marks91.get(key);
 if(el)return el;
 el=document.createElement('canvas');el.width=el.height=128;
 const a=el.getContext('2d'),r=b.rad;
 a.setTransform(2,0,0,2,64,64);a.strokeStyle=a.fillStyle=c;
 function line(p,width){
  a.beginPath();for(let i=0;i<p.length;i+=2)a.lineTo(p[i],p[i+1]);
  if(width){a.lineWidth=width;a.stroke()}else a.fill()
 }
 function dot(x,y,size,outline=false){
  a.beginPath();a.arc(x,y,size,0,TAU);
  if(outline){a.lineWidth=2;a.stroke()}else a.fill()
 }
 a.save();a.translate(0,-r-5);
 switch(b.m){
  case 0:line([-6,0,0,-6,6,0,0,4]);break;
  case 1:line([-9,1,-4,-3,4,2,9,-2],3);break;
  case 2:line([-9,-4,0,0,9,-4,0,5]);break;
  case 3:dot(0,0,5,true);dot(0,0,2);break;
  case 4:dot(-4,0,4,true);dot(4,0,4)
 }
 a.restore();
 if(b.k===1)line([-r,5,-r,r*.7,0,r+4,r,r*.7,r,5],2.3);
 if(b.k===2){dot(-r,0,3);dot(r,0,3)}
 marks91.set(key,el);return el
}
// 以行动和特性分组。每张只画 25 格，满负荷下最多保留 20 张小图集。
// 完整保留每个敌人的位置和碰撞。冲锋、冻结、受击和将领使用独立绘制。
const infantry101=new Map(),tideColours=['#8deed0','#ffda80','#c599ff','#ff6746'];
function tideSheet(b){
 const key=Math.floor(b.id/25);
 let sheet=infantry101.get(key);
 if(sheet)return sheet;
 sheet=document.createElement('canvas');
 const s=touch125?96:run.eco90||light91?64:96,w=mobsArt.naturalWidth/5,h=mobsArt.naturalHeight/5;
 sheet.width=sheet.height=5*s;
 const c=sheet.getContext('2d'),col=tideColours[b.k];
 for(let i=0;i<25;i++){
  const u=i%5,v=Math.floor(i/5),rad=16+i%4,d=rad*2.55;
  c.setTransform(s/64,0,0,s/64,(u+.5)*s,(v+.5)*s);
  c.fillStyle='#08102666';c.beginPath();c.ellipse(0,rad,rad,6,0,0,TAU);c.fill();
  if(b.k===3){c.beginPath();c.arc(0,0,rad+2,0,TAU);c.strokeStyle=col;c.lineWidth=2.5;c.stroke()}
  c.drawImage(mobsArt,u*w+3,v*h+3,w-6,h-6,-d/2,-d/2,d,d);
  if(key)c.drawImage(badge91({id:key*25+i,i,rad,m:b.m,k:b.k},col),-32,-32,64,64)
 }
 infantry101.set(key,sheet);return sheet
}
function sprite(b){
 if(!b.boss&&!b.tiny&&!b.standard89&&!b.lord99&&!b.ace109&&!b.elite91&&!(b.flash>0||b.freeze>0||b.wind85>0||
    b.mark88>run.t||b.seal88>run.t||b.bleedEnd88>run.t||b.sig88>run.t||b.surge90===run.round87&&run.t-run.waveStart89<.85)
    &&b.rad===16+b.i%4&&Number.isInteger(b.id)&&b.id>=0&&b.id<500&&mobsArt?.naturalWidth&&(run.eco90||light91||run.enemies.length>(touch125?45:400))){
  const tile=tideSheet(b),s=tile.width/5;
  ctx.drawImage(tile,b.i%5*s,Math.floor(b.i/5)*s,s,s,b.x-32,b.y-32+Math.sin(lacquer101.clock(run.t)*6+b.phase)*2,64,64);
  if(b.hp<b.max){
   ctx.fillStyle='#361224';ctx.fillRect(b.x-b.rad,b.y-b.rad-11,b.rad*2,4);
   ctx.fillStyle=tideColours[b.k];ctx.fillRect(b.x-b.rad,b.y-b.rad-11,b.rad*2*b.hp/b.max,4)
  }
  return
 }
 const guard=b.boss&&b.i>=30,img=guard?warmGuard(b.i):b.boss?bossArt:mobsArt,cols=guard?2:b.boss?6:5;
 const bob=Math.sin(lacquer101.clock(run.t)*6+b.phase)*3,d=b.rad*2.55;
 ctx.save();ctx.translate(b.x,b.y);
 if(b.surge90===run.round87&&run.t-run.waveStart89<.85){
  ctx.save();ctx.rotate(b.phase);ctx.globalAlpha=Math.max(0,.85-run.t+run.waveStart89);
  path([6,-11,63,0,6,11],waveAt87(b.surge90)[4]);ctx.restore()
 }
 if(b.boss||b.lord99)lacquer101.elite(b);
 if(b.standard89){circle(0,0,b.rad+6,'#6ffddd',3);flagArt89(-22,-b.rad+3,run.t)}
 ctx.fillStyle='#08102666';ctx.beginPath();ctx.ellipse(0,b.rad,b.rad,6,0,0,TAU);ctx.fill();
 const c=b.boss?'#ffae4e':['#8deed0','#ffda80','#c599ff','#ff6746'][b.k];
 if(b.boss||b.k===3||b.freeze>0)circle(0,0,b.rad+2,b.freeze>0?'#7aebff':c,2.5);
 if(b.wind85>0){ctx.save();ctx.rotate(b.aim);
 path([0,0,187,0],'#fd4d464a',b.rad+18);path([0,0,187,0],'#ffbb90',2);
 for(let j=0;j<3;j++){const x=30+j*47+(1-b.wind85/.52)*38;path([x,-12,x+15,0,x,12],'#ffe9bd',4)}ctx.restore()}
 if(b.boss){ctx.save();ctx.rotate(lacquer101.clock(run.t)*1.5);for(let j=0;j<6;j++){ctx.rotate(TAU/6);path([46,-4,55,0,46,4],b.hp>b.max/2?'#ffdc88':'#ff614e')}ctx.restore()}
 if(b.flash>0){ctx.save();theatre94.recoil(b)}
 if(img.naturalWidth){
  const w=img.naturalWidth/cols,h=img.naturalHeight/(guard?2:5),tile=guard?tideGuardians[b.i-30][0]%4:b.i;
  ctx.drawImage(img,tile%cols*w+3,Math.floor(tile/cols)*h+3,w-6,h-6,-d/2,-d/2+bob,d,d);
 }else WSSLand88.ghost(ctx,0,bob,b.rad,c,false,run.t);
 if(b.flash>0)ctx.restore();
 if(b.boss||b.lord99)lacquer101.crown(b);
 if(!b.boss&&!b.tiny&&(b.m!==0||b.k!==0||b.standard89))ctx.drawImage(badge91(b,c),-32,-32,64,64);
 if(b.mark88>run.t||b.seal88>run.t||b.bleedEnd88>run.t||b.sig88>run.t){
  circle(0,0,b.rad+4,b.bleedEnd88>run.t?'#ff6257':run.f.color,2);
  path([-6,-b.rad-18,0,-b.rad-14,6,-b.rad-18,0,-b.rad-7],'#ffdb82')
 }
 if(b.hp<b.max||b.boss){
  ctx.fillStyle='#361224';ctx.fillRect(-b.rad,-b.rad-11,b.rad*2,4);
  ctx.fillStyle=c;ctx.fillRect(-b.rad,-b.rad-11,b.rad*2*b.hp/b.max,4);
 }
 ctx.restore();
}
function footsteps92(r){
 const beat=Math.floor(r.walk/Math.PI);
 if(r.step92!==beat&&r.moving&&r.dash<=0){
   r.step92=beat;
   const side=beat%2?9:-9;
   const list=r.steps92??=[];
   list.push({at:r.t,x:r.x-side*Math.sin(r.dir),y:r.y+27+side*Math.cos(r.dir),dir:r.dir});
   if(list.length>4)list.shift()
 }
 ctx.save();
 for(const p of r.steps92||[]){
  const f=(r.t-p.at)/.48;if(f<0||f>=1)continue;
  ctx.save();ctx.translate(p.x,p.y);ctx.scale(1,.46);ctx.rotate(p.dir);
  ctx.globalAlpha=.65*(1-f)**2;ctx.strokeStyle=r.f.color;ctx.lineWidth=2;
  ctx.beginPath();ctx.arc(0,0,7+f*22,1.4,4.88);ctx.stroke();
  ctx.strokeStyle='#fff5cb';ctx.lineWidth=1.3;
  ctx.beginPath();ctx.arc(0,0,5+f*17,2,4);ctx.stroke();ctx.restore()
 }
 const a=(r.t-(r.dashAt??-10))/.42;
 if(a>=0&&a<1&&r.dashes>0){
  ctx.translate(r.x,r.y);ctx.rotate(r.dir);ctx.globalAlpha=Math.sin(a*Math.PI)*.72;
  for(const m of [1,-1]){
   ctx.save();ctx.scale(1,m);ctx.fillStyle=r.f.color;ctx.beginPath();ctx.moveTo(20,18);
   ctx.quadraticCurveTo(-42,42+12*a,-153*a-30,9);ctx.quadraticCurveTo(-42,33+10*a,20,18);ctx.fill();
   ctx.restore()
  }
 }
 ctx.restore()
}
function player(r){
 lacquer101.pilot(r);
 if(!light91&&!r.eco90&&!WssMotion.reduced())footsteps92(r);
 const col=r.f.color;
 ctx.save();ctx.translate(r.x,r.y);ctx.rotate(lacquer101.clock(r.t)*.9);
 circle(0,0,33,'#97ffff',1.5);
 for(let j=0;j<4;j++){ctx.rotate(Math.PI/2);path([30,0,37,-4,45,0,37,4],col)}
 ctx.restore();ctx.save();ctx.translate(r.x,r.y);
 if(r.inv>0)circle(0,0,37,'#fff8cb',3);
 if(!light91&&r.moving){
  ctx.save();ctx.rotate(r.dir);
  for(const s of [-1,1])path([-15,19*s,-33,16*s,-58-10*Math.cos(r.walk),23*s,-32,20*s],'#9cffffa8');
  ctx.restore()
 }
 const heroDir=r.face89||1;
 ctx.save();ctx.translate(0,26);ctx.scale(1,.43);
 ctx.beginPath();ctx.ellipse(0,0,37,37,0,0,TAU);ctx.fillStyle='#0717249c';ctx.fill();
 ctx.lineWidth=1.5;ctx.strokeStyle='#bafbf9';ctx.stroke();
 for(let n=0;n<4;n++){ctx.rotate(Math.PI/2);ctx.beginPath();ctx.arc(0,0,41,.14,1.27);ctx.strokeStyle='#ffda86';ctx.stroke()}
 ctx.restore();
 WSSMotion84.draw(ctx,fighter,0,-6,104,{lite:light91||r.eco90,t:r.t,moving:r.moving,stride:r.stride89,turn:r.t-(r.turn89??-5),brake:r.t-(r.brake89??-5),special:r.t-r.special99,combo:r.combo89,walk:r.walk,attack:r.t-r.attackAt,cast:r.t-r.castAt,hit:r.t-r.hitAt,dash:r.t-r.dashAt},heroDir,outfit===1);
 for(let j=1;j<r.arms.length;j++){const a=r.t*2+TAU*j/(r.arms.length-1);circle(Math.cos(a)*43,Math.sin(a)*43,4,r.arms[j].color)}
 ctx.restore();
}
function projectile(s){WSSVolley.shot(ctx,s,run.t,light91||run.eco90)}
function effect(f){
 if(f.kind==='trap88'&&f.trap)return theatre94.trap(f);
 if(f.kind==='crown85')return theatre94.strike(f);
 if((f.kind==='impact92'||f.kind==='muzzle92')&&theatre94.loaded())return;
 if(WSSVolley.effect(ctx,f,run.f.i,light91||run.eco90))return;
 const v=f.life/f.max,d=f.size,c=f.color;
 ctx.save();ctx.translate(f.x,f.y);ctx.rotate(f.a);ctx.globalAlpha=Math.min(1,v*1.85);
 if(f.kind==='puff90'){puff90(f,v)}
 else if(f.kind==='pop90'){pop90(f,v)}
 else if(f.kind==='merge90'){
  ctx.rotate((1-v)*1.8);
  for(let j=0;j<6;j++){ctx.rotate(TAU/6);const x=d*(1-v*.82);star90(x,0,11*v,c);star90(x,0,6*v,'white')}
 }else if(f.kind==='rocket88'){
  ctx.translate(d*(1-v),0);
  path([-22,0,-56*v,-8,-38*v,0,-57*v,8],c);
  path([-21,-5,-31,-15,-5,-9,22,0,-5,9,-31,15,-21,5],'#253452');
  path([-22,-4,2,-8,24,0,2,8,-22,4],c);
  path([-15,-2,4,-5,18,0,-6,2],'#fff6d5');
  circle(-6,0,4,'#21233a');circle(-5,-1,2,'white')
 }else if(f.kind==='lock88'){
  ctx.rotate(-v*2);circle(0,0,28+v*20,c,2);
  for(let j=0;j<4;j++){ctx.rotate(Math.PI/2);path([13,0,42+v*20,0],'#fff3be',2)}
 }else if(f.kind==='crystal88'){
  ctx.translate(d*(1-v),0);path([-78,0,-3,-7,31,0,-3,7],c+'a0');
  path([-26,-22,39,0,-26,22,-10,0],c);path([-9,-12,36,0,-9,12,0,0],'#fffafa')
 }else if(f.kind==='trap88'){
  ctx.rotate(v*TAU);circle(0,0,d,c+'32');circle(0,0,d,c,2);
  for(let j=0;j<8;j++){ctx.rotate(TAU/8);path([d,-6,d-12,0,d,6],c)}
 }else if(f.kind==='crown85'){
  ctx.rotate(v*.7);circle(0,0,d*(1-v),c,3);circle(0,0,d*(1-v)*.95,'#fff2d5',1.5);
  for(let i=0;i<14;i++){ctx.rotate(TAU/14);const x=d*(1-v)*(i%2?1:.67);path([x-18,0,x,-6,x+28*v,0,x,6],i%2?c:'#fff4cf')}
 }else if(f.kind==='num'){
  ctx.font='900 '+d+'px '+window.WssLetter.face;ctx.lineWidth=3;ctx.strokeStyle='#1a1428';ctx.fillStyle=c;ctx.strokeText(f.text,0,-56+v*36);ctx.fillText(f.text,0,-56+v*36);
 }else if(['beam','ray','spark','drain'].includes(f.kind)){
  path([0,0,d,0],c,(f.kind==='beam'?49:10)*v);
  path(f.kind==='spark'?[0,0,d*.3,9,d*.7,-10,d,0]:[0,0,d,0],'#fff',2);
  if(f.kind==='drain')circle(d*v,0,6,'#ffb38c');
 }else if(f.kind==='burst'){
  ctx.rotate(f.x+v*.46);
  const x=d*(1-v*.8);
  for(let j=0;j<5;j++){
   ctx.rotate(TAU/5);
   path([x*.5,0,x,-4,x*(j%2?1.57:1.16),0,x,4],j%2?c:'#fff4c3')
  }
 }else{
  ctx.rotate((1-v)*1.8-.9);
  let radius=d*(1-v*.38);
  ctx.lineCap='round';
  ctx.beginPath();ctx.arc(0,0,radius,-f.spread,f.spread);ctx.strokeStyle=ink90;ctx.lineWidth=f.kind==='fist'?47:18;ctx.stroke();
  ctx.beginPath();ctx.arc(0,0,radius,-f.spread,f.spread);ctx.strokeStyle=c;ctx.lineWidth=f.kind==='fist'?42:14;ctx.stroke();
  ctx.beginPath();ctx.arc(0,0,radius+6,-f.spread,f.spread*.82);ctx.strokeStyle='#fffce9';ctx.lineWidth=3;ctx.stroke();
  if(f.kind==='spin'||f.kind==='arc')for(const j of [-1,1]){
   const a=j*f.spread*.76;star90(Math.cos(a)*radius,Math.sin(a)*radius,14,'#fffad5')
  }
  if(f.kind==='wave')circle(0,0,radius*.67,c,4);
 }
 ctx.restore();
}
// 鹤影潮生 · 天工卷。所有图层使用同一世界坐标，无独立动画循环，不写入战斗或存档。
const lacquer101=(()=>{
 const {cos,sin,min,max,abs,floor}=Math;
 const styles=[
  ['#ffdb83','#ff8d66','#4e2851'],['#ffbcc6','#96f1dd','#22463b'],['#ffeaa8','#a7f9ff','#30466b'],
  ['#bcf5ff','#73c5ff','#143057'],['#ffa871','#ff645a','#592039'],['#9ef0fd','#a7a4ff','#1f2b64']
 ];
 const looks=[0,1,2,3,4,0,1,1,4,5,0,3,2,5,1,2,5,1,0,4,3,5,3,3,5,2,5,1,4,2];
 const wings=[
  ['#ffe9ad','#ffae52','#732747'],['#fff4a8','#ff683d','#711b50'],
  ['#ded1ff','#9877ff','#33166e'],['#fff1a8','#d99641','#692843'],['#fff3c8','#ff5955','#67113f']
 ];
 const textures=new Map(),ink=new Map(),halo=new Map();
 const lotus=new Path2D('M0 1 Q-10 -8 0 -22 Q10 -8 0 1Z');
 const feather=new Path2D('M-9 0 Q0 -6 10 0 Q0 6 -9 0Z');
 const star=new Path2D('M0 -9 Q.8 -1 7 0 Q.8 1 0 9 Q-.8 1 -7 0 Q-.8 -1 0 -9Z');
 const shards=new Path2D('M-9 2L6 -2L10 0L1 2Z M-2 -4L-8 -8L-4 -4Z');
 let still=false,rich=false;
 function bake(k,n,fn,cache=textures){
  if(cache.has(k))return cache.get(k);
  const pic=document.createElement('canvas');pic.width=pic.height=n;
  const c=pic.getContext('2d');c.translate(n/2,n/2);c.lineJoin='round';c.lineCap='round';fn(c);
  if(cache.size>=8)cache.delete(cache.keys().next().value);
  cache.set(k,pic);return pic
 }
 function mist(c,x,y,R,color,inner){
  const g=c.createRadialGradient(x,y,0,x,y,R);g.addColorStop(0,inner||color);g.addColorStop(.45,color+'68');g.addColorStop(1,color+'00');c.fillStyle=g;c.fillRect(x-R,y-R,2*R,2*R)
 }
 function gleam(c,x,y,w,h,turn,tint){
  c.save();c.translate(x,y);c.rotate(turn);c.scale(w,h);c.fillStyle=tint;c.fill(star);c.restore()
 }
 function stroke(c,d,col,w=1){
  c.lineWidth=w;c.strokeStyle=col;c.stroke(new Path2D(d))
 }
 function wash(k){
  return bake('wash'+k,360,c=>{
   const [gold,cool,dark]=styles[k];
   const rim=c.createRadialGradient(0,-12,47,0,0,228);
   rim.addColorStop(0,'#05132b00');rim.addColorStop(.6,dark+'3d');rim.addColorStop(1,'#030818de');
   c.fillStyle=rim;c.fillRect(-180,-180,360,360);
   c.rotate(.44);
   const sun=c.createLinearGradient(0,-206,0,120);
   sun.addColorStop(0,gold+'44');sun.addColorStop(.6,cool+'17');sun.addColorStop(1,cool+'00');
   c.fillStyle=sun;
   for(const [x,d] of [[-119,70],[-46,6],[-28,17],[68,54],[126,13]]){
    c.beginPath();c.moveTo(x,-250);c.lineTo(x+d,-250);c.lineTo(x+d+8,150);c.lineTo(x-6,150);c.fill()
   }
  },ink)
 }
 // Six engraved materials, fixed to the ground. The outline is broken at each cardinal point
 // and tinted as stone inlay so it cannot be confused with a live attack marker.
 function seal(k){
  return bake('carve'+k,456,c=>{
   const [gold,cool]=styles[k],count=[8,10,12,6,8,12][k];
   mist(c,0,0,224,cool,cool+'14');
   const brush=c.createLinearGradient(-94,-165,108,172);
   brush.addColorStop(0,gold);brush.addColorStop(.3,cool);brush.addColorStop(.68,'#ffebc2');brush.addColorStop(1,gold);
   const patterns=[
    'M-9 -167 L-17 -155L-17 -119L-9 -109L9 -109L17 -119L17 -155L9 -167Z M-7 -167V-109M7 -167V-109M0 -104V-88 M-8 -137H8',
    'M0 -68 Q-47 -114 0 -178Q47 -114 0 -68Z M0 -68Q-6 -127 0 -151M-3 -81Q-40 -91 -49 -137Q-34 -133 -19 -116',
    'M0 -177L-10 -148L0 -78L10 -148Z M-18 -116L-11 -105H11L18 -116M-19 -153L-12 -123M19 -153L12 -123',
    'M0 -65V-181M-14 -170L0 -154L14 -170M-31 -156L0 -126L31 -156 M-30 -134L0 -106L30 -134M-42 -93L0 -83L42 -93',
    'M0 -69C-52 -103 8 -117 -11 -164Q23 -137 7 -104Q28 -112 20 -137Q47 -96 0 -69Z M0 -81L-4 -96L0 -113L3 -99Z',
    'M-29 -75Q4 -75 7 -102C12 -147 -40 -123 -24 -102Q-10 -99 -16 -113M-28 -138Q-4 -166 21 -131Q34 -108 0 -83M-19 -150Q0 -170 19 -150'
   ];
   for(let i=0;i<count;i++){
    c.rotate(TAU/count);
    stroke(c,patterns[k],brush,1.7);
    c.beginPath();c.arc(0,0,191,.054,TAU/count-.054);c.stroke();
    c.beginPath();c.arc(0,0,199,.12,TAU/count-.12);c.lineWidth=4;c.stroke();
    gleam(c,0,-193,.88,1.6,0,'#fff2c0');
    stroke(c,'M0 -69L-5 -59L0 -40L5 -59Z M0 -40V-22',brush,1.6)
   }
  },ink)
 }
 function ground(r,left,top){
  still=WssMotion.reduced();rich=!still&&!light91&&!r.eco90;
  const k=looks[scene]??0,[gold,cool]=styles[k];
  ctx.save();
  ctx.drawImage(wash(k),left,top,W,H);
  if(!rich){ctx.restore();return}
  const tile=seal(k),span=638,t=r.t;
  ctx.globalAlpha=.25;
  for(let y=floor((top-241)/span);y<=floor((top+H+241)/span);y++)
  for(let x=floor((left-205)/span);x<=floor((left+W+296)/span);x++){
   const a=x*span+((y&1)?-85:65),b=y*span+12;
   if(a+243<left||a-243>left+W||b+213<top||b-213>top+H)continue;
   ctx.drawImage(tile,a-243,b-213,486,426)
  }
  const dots=min(25,Math.ceil(W*H/31000));
  for(let j=0;j<dots;j++){
   const z=(j%5+4)*.13,direction=k===4?-1:1;
   const u=j*.618034+t*.014*z+sin(t*.6+j)*.014-r.x*.00065*z,v=j*.37786+t*.044*z*direction-r.y*.00065*z;
   const x=left+(u-floor(u))*(W+30)-15,y=top+(v-floor(v))*(H+30)-15;
   ctx.globalAlpha=.49+.23*sin(j*3.77+t*2);
   if(k===1||k===4){
    ctx.save();ctx.translate(x,y);ctx.rotate(j+t*.94);ctx.scale(z*.94,z*(.29+.3*abs(sin(t+j))));
    ctx.fillStyle=j%3?gold:cool;ctx.fill(feather);ctx.restore()
   }else gleam(ctx,x,y,.39*z,.76*z,k===3?.18:j*.31+t*.24,j%3?gold:cool)
  }
  ctx.restore()
 }
 function feathered(k){
  return bake('wing'+k,224,c=>{
   const [gold,base,dark]=wings[k];
   c.scale(1.6,1.6);c.translate(-38,8);
   const g=c.createLinearGradient(6,9,74,-29);
   g.addColorStop(0,dark);g.addColorStop(.45,base);g.addColorStop(.7,dark);g.addColorStop(1,gold);
   const shaft=[
    'M6 5L24 -13L75 -25L39 -1L22 8Z',
    'M6 6C19 -26 42 3 68 -36Q72 -15 49 -9L60 -11C49 3 34 12 6 6Z',
    'M4 7L18 -17L28 -12L59 -36L55 -17L70 -14L46 -2L32 -7L25 5Z',
    'M5 6Q11 -31 35 -20L79 -40Q72 -20 42 -14Q58 -13 63 -19Q55 0 5 6Z'
   ];
   mist(c,38,-1,48,base,base+'50');
   for(let j=3;j>=0;j--){
    c.save();c.translate(7,4);c.rotate(j*.28-.26);c.scale(1-j*.117,1-j*.093);
    const p=new Path2D(shaft[min(k,3)]);
    c.fillStyle=g;c.fill(p);c.lineWidth=3;c.strokeStyle='#151220';c.stroke(p);c.lineWidth=1.28;c.strokeStyle=gold;c.stroke(p);
    stroke(c,'M7 5 Q38 -5 57 -18',gold+'cf',1.4);
    c.restore()
   }
   const gem=new Path2D('M12 4L27 -10L39 -7L47 4L31 15Z');
   c.fillStyle=dark;c.strokeStyle=gold;c.lineWidth=1.8;c.fill(gem);c.stroke(gem);
   gleam(c,31,3,1,.96,.3,gold);gleam(c,31,3,.43,.87,.3,'#fff')
  })
 }
 function elite(b){
  const k=b.lord99?b.lord99-1:b.hp>b.max*.5?3:4;
  const [gold,cold]=wings[k],r=run,s=b.boss?1:.72,turn=rich?.115*sin(r.t*4+b.phase):0;
  const texture=feathered(k);
  ctx.save();ctx.scale(s,s);
  for(let i=0;i<2;i++){
   ctx.save();ctx.scale(i?1:-1,1);ctx.translate(21,1);ctx.rotate(turn);
   ctx.drawImage(texture,-32,-78,140,140);
   ctx.restore()
  }
  ctx.save();ctx.translate(0,27);ctx.scale(1,.38);
  circle(0,0,65,'#110b29ac');circle(0,0,61,cold,2);circle(0,0,53,gold,2);
  ctx.restore();
  if(rich){
   ctx.rotate(r.t*.81);
   const rr=60+2*sin(r.t*4);
   for(let j=0;j<6;j++){ctx.rotate(TAU/6);gleam(ctx,rr,0,.57,1.13,TAU*.25,gold)}
  }
  ctx.restore()
 }
 function crown(b){
  const k=b.lord99?b.lord99-1:b.hp>b.max*.5?3:4;
  const [gold,cold,dark]=wings[k];
  ctx.save();ctx.translate(0,-b.rad-(b.boss?20:24));ctx.scale(b.boss?1:.79,b.boss?1:.79);
  const crown=[-29,2,-38,-14,-17,-7,-19,-16,-7,-10,0,-21,7,-10,19,-16,17,-7,38,-14,29,2,0,7,-29,2];
  path(crown,dark);path(crown,gold,1.9);
  path([-10,-3,0,-17,10,-3,0,6],cold);gleam(ctx,0,-5,.94,1.45,0,'#fffcd6');
  ctx.restore()
 }
 function pilot(r){
  const hot=r.t<r.until99,color=hot?divineArts[r.art99][3]:r.f.color;
  const s=hot?174:135;
  const tex=bake(color,168,c=>{
   mist(c,0,0,83,color,color+'c0');mist(c,0,0,59,'#030b20','#030b20df')
  },halo);
  ctx.save();ctx.translate(r.x,r.y);ctx.globalAlpha=hot?.82:.64;
  ctx.drawImage(tex,-s/2,-s/2,s,s);ctx.restore()
 }
 function bloom(k){
  return bake('bloom'+k,256,c=>{
   const tint=k===2?'#ff9f50':'#a683ff';
   mist(c,0,0,123,tint,tint+'be');
   const g=c.createLinearGradient(0,-20,0,-109);g.addColorStop(0,'#ffe8ae35');g.addColorStop(.56,tint+'81');g.addColorStop(1,'#fff3da');
   c.fillStyle=g;c.strokeStyle='#fff7cfbc';c.lineWidth=.37;
   for(let j=0;j<8;j++){
    c.rotate(TAU/8);c.save();c.scale(3.9,5);
    if(k===2){c.fill(lotus);c.stroke(lotus)}
    else stroke(c,'M0 -4L-3 -11L0 -9L0 -14L4 -12L0 -22L1 -15L-3 -16L0 -4',g,1.2);
    c.restore()
   }
  })
 }
 function petals(p,t){
  if(!rich)return;
  const scale=p.radius*2*(.93+.08*sin(t*6));
  ctx.save();ctx.rotate(-t*1.31);ctx.globalAlpha=.63;
  ctx.drawImage(bloom(p.kind),-scale/2,-scale/2,scale,scale);ctx.restore()
 }
 function sword(q,f){
  if(!rich)return;
  const reach=44+465*(1-(1-f)**3);
  ctx.save();ctx.globalAlpha=(1-f)*.91;
  for(const s of [-1,1]){
   const h=(q.wide?62:41)*s;
   ctx.beginPath();ctx.moveTo(7,0);
   ctx.bezierCurveTo(reach*.2,h*1.48,reach*.44,-h,reach,h*.11);
   ctx.quadraticCurveTo(reach*.7,-h*.19,reach*.26,h*.61);
   ctx.fillStyle='#82ffea63';ctx.fill();ctx.strokeStyle='#c5fff2ae';ctx.lineWidth=1;ctx.stroke();
   gleam(ctx,reach-19,h*.56,.83,1.16,.49,'#fff1a2')
  }
  ctx.restore()
 }
 function thunder(len,f){
  if(!rich||len<54)return;
  const t=1-f;
  const offset=13+16*t;path([len*.4,5,len*.52,offset,len*.57,offset-8,len*.71,offset+4], '#ba96ffaf',2);
  path([len*.6,-1,len*.72,-offset,len*.79,-offset+9,len*.89,-offset-2], '#ead8ffce',1.25);
  gleam(ctx,len,0,1.1*t,2*t,f,'#ecdcff')
 }
 function impact(r,events){
  if(!rich)return;
  let n=0;ctx.save();
  for(let j=events.length-1;j>=0;j--){
   const e=events[j],major=e.kind==='boss'||e.kind==='ult';
   if(!major&&e.kind!=='ko'&&e.kind!=='cast')continue;
   const u=(r.t-e.t)/e.life;if(u>=1||u<0)continue;
   const size=e.kind==='boss'?148:e.kind==='ult'?118:e.kind==='ko'?e.size*.61:66;
   ctx.save();ctx.translate(e.x,e.y);ctx.rotate(e.a+e.n*2.4);
   ctx.globalAlpha=.75*(1-u)*(major?1:.72);
   const d=size*(.46+.7*(1-(1-u)**3));
   for(let k=0;k<(major?12:6);k++){
    ctx.rotate(2.39996);
    const length=d*(.66+(k%4)*.1),side=length*.14;
    path([length*.22,0,length*.62,side*.22,length*.75,side,length,side*.73],'#060e22',major?4:2);
    path([length*.22,0,length*.62,side*.22,length*.75,side,length,side*.73],k%2?r.f.color:'#ffe1a0',major?2:1);
    ctx.save();ctx.translate(length+u*8,side);ctx.rotate(u+e.a);ctx.fillStyle=k%2?r.f.color:'#ffe8bc';ctx.fill(shards);ctx.restore()
   }
   ctx.restore();if(++n===4)break
  }
  ctx.restore()
 }
 return {ground,elite,crown,pilot,petals,sword,thunder,impact,clock:t=>still?0:t}
})();


// 九渡 • Map generation has its own random stream. Scenery, attack FX and menu
// visits never consume it. Save only ids and combat data, never dynamic code.
const Journey109=(()=>{
 const bands=['游历','破阵','修罗','无间'];
 const tradeoffs=['132 人起。两翼聚拢，先锋预警更长。','154 人起。截路阵沿行进方向落下，横移出线。','204 人起。夹击封路，朝青色生门突围。九渡多 6 元宝。','282 人起。两次合围，生门转向。开局一咒，九渡多 12 元宝。'];
 const chapters=['渡烟津','踏雪岭','上天阙'];
 const schools=['焚羽','玄霜','震雷','流影','岩卫','引灵'];
 const runes='焰霜雷影岩灵';
 const colours=['#ff9063','#86e6ff','#f7d071','#d5abff','#a4e2bd','#6ef1df'];
 const emblems=[
  'M20 3Q22 12 28 16L29 11Q39 30 22 37Q28 27 18 20Q19 28 14 31L17 37Q1 30 10 14L12 21Q17 17 20 3Z',
  'M20 2V38M5 11L35 29M5 29L35 11M14 6L20 12L26 6M14 34L20 28L26 34M6 17L12 15L11 9M29 31L28 25L34 23M6 23L12 25L11 31M29 9L28 15L34 17',
  'M20 4L6 24L18 22L12 38L35 14L22 17L30 3ZM5 29L4 34M33 25L36 21',
  'M34 6Q26 35 5 34Q17 28 17 22Q10 23 4 21Q21 18 34 6ZM24 9Q12 14 5 12M33 22Q32 31 23 36',
  'M4 10L20 3L36 10L31 27L20 37L9 27ZM20 3V37M5 11L20 18L35 11M13 23L20 27L27 23',
  'M20 37Q11 32 12 21Q13 12 20 4Q29 15 28 22Q28 31 20 37ZM19 36Q3 32 3 14Q10 16 13 23M21 36Q37 32 37 14Q30 16 27 23M20 18V34',
  'M5 35L19 9L25 17L29 12L38 33L21 29ZM4 11A7 7 0 1 0 18 11A7 7 0 1 0 4 11M9 26L3 27',
  'M5 10L12 3L20 14L28 3L35 10L32 29L20 37L8 29ZM9 15L18 18L13 22L9 15M31 15L22 18L27 22ZM15 30L20 27L25 30',
  'M3 11L8 4H32L37 11Q37 18 30 16Q23 20 20 13Q17 20 10 16Q3 18 3 11ZM8 17V34H32V17M15 34V23H25V34M17 8H23',
  'M13 7L20 3L27 7V10H33L38 16L27 25L25 21L13 36L7 31L20 18L10 15L6 20L3 16ZM23 13L30 19',
  'M25 5Q9 20 35 27Q20 46 7 28Q-2 7 25 5ZM27 15L32 10L37 15L32 20ZM9 4L8 10L3 12',
  'M20 2L35 14L30 32L20 38L10 32L5 14ZM11 19Q20 9 29 19Q20 30 11 19ZM20 16V22'
 ];
 const icon=(i,c=colours[i]||'#ffe0a1')=>`<svg viewBox="0 0 40 40" class="jade109" aria-hidden="true" style="color:${c}"><path d="${emblems[i]}" fill="currentColor" fill-opacity=".16" stroke="currentColor" stroke-width="2.25" stroke-linejoin="round" stroke-linecap="round"/></svg>`;
 const loot=[
  ['火浣衣','击败敌人间歇引发燎原，灼烧周围敌人。','引爆间隔缩至 0.7 秒，扩大火圈。'],
  ['日轮弓','每第 4 次主武器出手，向前投出扇形火刃。','火刃从 3 枚变为 5 枚。'],
  ['丹砂','施放战技、绝技和秘技时，在近敌脚下留下火池。','火池持续 4 秒，扩大范围。'],
  ['烬花','受伤时炸开火环，点燃近敌。','火环伤害翻倍，范围扩大。'],
  ['赤鸢','在移动中每隔 2.6 秒向前方洒下火雨。','火雨多落 2 处。'],
  ['余烬铃','击中着火的敌人会延长燃烧，追加 20% 伤害。每 7 杀点火。','追加伤害升至 35%。'],
  ['雪羽','每 2.6 秒向近敌射出冻结冰羽。','扇面从 3 枚扩至 5 枚。'],
  ['冰魄','每隔 1 秒击碎一名阵亡敌人的冰晶，冻结周围敌人。','冰爆扩大，冻结更久。'],
  ['霜径','移动时脚下留下寒雾，减慢追兵。','寒雾会冻结敌人。'],
  ['寒玉佩','每施放一次主动技能，冻结身边近敌。','范围扩大，冻住更久。'],
  ['碎镜','命中被冻或受寒目标时弹出冰片，间隔 0.65 秒。','冰片从 4 枚变为 8 枚。'],
  ['冬眠壳','生命低于一半时受击，冰封周围并获得护盾，冷却 13 秒。','冷却 8 秒，护盾加厚。'],
  ['雷公凿','每 2.4 秒落下折返雷，优先劈中先锋。','多跳 3 次。'],
  ['寻龙针','每 28 杀唤雷，连锁后为绝技蓄能。','每 18 杀触发。'],
  ['震鼓','主动技能额外放出 3 道雷击。','额外放出 6 道。'],
  ['追电','擦弹时反击雷链，额外回复 2 点生命。','反击更长，回复 4 点。'],
  ['风雷轴','第 6 次主武器出手向正前方贯穿放电。','每第 4 次触发。'],
  ['惊蛰','每次天威与绝技引动两轮追雷。','追雷变为 4 轮。'],
  ['雾隐鞘','闪身后向八方飞刀散射。','飞刀穿透增强，增加至 14 枚。'],
  ['月轮','每 3 秒向身后抛出回旋刃。','追加两枚侧刃。'],
  ['残像','战技和秘技在原地留下延时爆发的影子。','影爆范围与伤害增强。'],
  ['折光步','每移动 360 距离，缩短闪身冷却并打出剑气。','每移动 230 距离触发。'],
  ['无相','每 4 次安全擦弹获得短暂无敌，自动放出飞刀。','每 2 次触发。'],
  ['夺命簪','每隔 3 秒，下一次主武器命中会斩杀三成血以下的杂兵，重创强敌。','斩杀线提升至五成。'],
  ['磐心','每 7 秒生长一层护盾，最多储存 35 点。','间隔 5 秒，单次获得 12 点。'],
  ['反震甲','每次受击，将伤害反震给附近敌军。','反震扩大并定身敌人。'],
  ['镇山印','绝技砸下巨岩，震退杂兵并获取护盾。','战技也可落岩。'],
  ['铁壁','每隔 6 秒撑开一面圆盾，拦下身边敌弹。','间隔缩至 4 秒。'],
  ['定海桩','站定 0.6 秒后震地破敌，1.5 秒间隔。','震地时回复 3 点护盾。'],
  ['伏虎','命中先锋、旗卫、星使和首领时易伤，持续 1.3 秒。','易伤从 18% 升至 32%。'],
  ['拾露','每拾取 42 枚光玉，回血并跃出青蝶追击。','每 28 枚触发。'],
  ['引魂灯','每 5 秒吸取光玉，吸引时向周围发射灵蝶。','间隔降至 3 秒。'],
  ['灵狐','召来一只绕身追击的灵狐，优先攻击精英。','追加一只灵狐。'],
  ['满月','生命高于七成时，每 2 秒发射三支追魂箭。','降至半血仍会触发。'],
  ['鹿鸣','每次用主动技能后召来回春阵，站在其中恢复生命。','阵法持续更久。'],
  ['莲子','受伤后每隔 8 秒开出一次莲华，回复已损生命的 12%。','间隔 6 秒，回复 18%。']
 ];
 const awaken=['金乌巡天','雪国','五雷正法','镜月千刃','不动明王','万灵归宗'];
 const awakeText=['沿行进方向连续三次炸出业火。','寒潮向外扩张，冻结并击碎敌群。','撕开十字雷网，连锁扫荡。','放出两圈折返影刃。','震地并清弹，补充 16 点护盾。','召唤追魂箭阵，收取光玉并回复生命。'];
 // Triangular order 01,02,...,45. All active resonances fire at their own intervals.
 const bonds=[
  ['沸雪','冰火两重爆'],['天火','落雷引燃'],['流烬','回身火扇'],['熔城','烈焰护盾'],['凤鸣','火池与回春阵'],
  ['惊霜','冰冻雷链'],['镜花','寒冰回旋刃'],['冰川','凝霜清弹'],['白露','吸玉疗伤与冰环'],
  ['雷影','雷刃交叉'],['神铠','引雷护身'],['鸣泉','追雷回春'],['山岚','清弹环刃'],['幽蝶','追魂飞刀'],['玄鹿','护盾回春']
 ];
 const duos=[];
 for(let a=0;a<6;a++)for(let b=a+1;b<6;b++)duos.push([a,b]);
 const officers=[
  ['铁壁使','护住附近杂兵，冲阵前会收盾。侧移避开红线。'],
  ['惊弦手','架弩瞄准，锁定后连续射出穿阵箭。横移躲避。'],
  ['火符师','在脚下和行进方向预埋三道火符。折返脱离。'],
  ['引魂医','蓄力后为附近同伴疗伤。抢先击杀，打断绿光。'],
  ['疾刃客','从侧后包抄，向预判落点连续突进。'],
  ['潮音师','释放环形浪潮。贴近圆心或退出外圈。'],
  ['伏雷将','布置错峰雷阵，沿空隙走位。'],
  ['掌灯人','撒出留有缺口的旋弹。贴着缺口前进。']
 ];
 const curses=[
  ['血债','每场开战消耗当前生命的 12%，至少保留 1 点。'],
  ['烽烟','每次增援额外来一名先锋。'],
  ['碎甲','承受的伤害增加 16%。'],
  ['夜行','敌人移动速度提高 14%。'],
  ['孤灯','间歇在脚下落下预警雷。'],
  ['铁骨','先锋与首领生命提高 30%。']
 ];
 const goals=[
  ['破围','击破敌军','击败'],['燃灯','循金色指针依次点灯','燃灯'],['守阵','在玉环内累计停留','驻守'],
  ['猎阵','击破带菱印的猎将','猎将'],['护送','护送青灯穿过渡口','护灯'],
  ['夺旗','穿过旗印，再返回蓝色起点','夺旗'],['寻宝','拾取光玉，合成玉按原枚数计算','拾玉'],
  ['封印','逐个靠近阵眼，停留 1.6 秒封印','阵眼'],['绝境','躲开连环天火','坚守'],
  ['追风','保持移动，穿过风眼','风眼'],['破军','主动施放战技、秘技或绝技','施法'],
  ['截击','击破突进的先锋','截击'],['镇关','击破两位关底首领','首领']
 ];
 const sites=['行商','奇遇','锻炉','血契','灵泉','猎场'];
 const siteHint=['用星砂换遗珍、净咒或补血','遇到旅人，权衡两种交换','淬炼已有遗珍，唤醒第二重','以诅咒换取强力遗珍','疗伤，或净化一条诅咒','加派先锋，双倍星砂'];
 const weathers=[
  ['风平','无额外异变'],['陨星','天火依次追踪落点'],['重围','增援从四面夹击'],['寒潮','间歇爆发寒环，内圈安全'],
  ['落金','定期出现金色光玉'],['雷暴','交错雷线扫过战场'],['破晓','击杀先锋会为你清弹'],['赤月','杂兵更加迅捷，星砂奖励提高']
 ];
 const events=[
  ['渡船老人','渡船搁在浅滩，艄公指着水下的沉箱。','下水捞箱','献出 18% 当前生命，得一件遗珍。','合力推船','得到 16 星砂。',7],
  ['纸鸢引路','风把两只纸鸢吹向不同的山口。','追赤鸢','得焚羽遗珍，受夜行之咒。','追青鸢','获得一次免费重抽与 6 星砂。',1],
  ['残碑','石碑背后刻着你下一场战斗的名字。','刻上誓约','下一战更急，及时取胜再得一件遗珍。','抹去名字','净化最早的诅咒，若无咒则回复 15%。',12],
  ['匣中剑','找到一柄会自己出鞘的古剑。','滴血认主','损失 10% 最大生命上限，得一件二重遗珍。','卖给铁匠','获得 24 星砂。',14],
  ['冻泉','冰下有一块温暖的玉。你听见了碎裂声。','取玉','得玄霜遗珍，下场多一名先锋。','饮泉','恢复 28% 生命。',3],
  ['守夜人','守夜人的小兽衔来一盏即将熄灭的灯。','留下小兽','得引灵遗珍，受孤灯之咒。','添上灯油','花 8 星砂，增加 18 最大生命并等量回复。',6],
  ['旧日兵营','石壁上挂着两件残破的甲胄。','拆作炉料','随机淬炼一件遗珍，失去 12 星砂。','披甲上阵','获得 30 护盾。',8],
  ['赌坊','骰子悬在空中，只等你押注。','孤注一掷','赌 10 星砂，一半机会赢得 40 星砂。','见好就收','获得 9 星砂。',10],
  ['雷雨夜','有雷光落在旧旗上，旗帜却没有烧焦。','拔旗','得震雷遗珍，受铁骨之咒。','以旗避雨','回复 16% 生命，补 12 护盾。',13],
  ['荒庙','神像手中各握着一团萤火。','奉上一宝','随机舍去一件一重遗珍，净化两咒并获得 32 星砂。','收下萤火','获得 12 星砂和一次重抽。',2],
  ['无面客','蒙面剑客以一柄短刀向你换路。','换刀','得流影遗珍，受碎甲之咒。','比试','下一战多一名先锋，获得 28 星砂。',9],
  ['崖下石佛','千年石佛的掌心依然温热。','叩首','得岩卫遗珍，受血债之咒。','歇脚','增加 10 最大生命，回复 20% 生命。',15]
 ];
 const deck=(n)=>Array.from({length:n},(_,i)=>i);
 const draw=(a,n)=>a[Math.abs(n)%a.length];
 function step(n){n^=n<<13;n^=n>>>17;n^=n<<5;return n>>>0}
 const next=s=>s.random=step(s.random||101);
 function mix(seed,tag){return step(Math.imul((seed+tag*367)>>>0,2654435761))||11}
 function permutation(n,k){
  const a=deck(n);
  for(let i=n-1;i>0;i--){k=step(k);const j=k%(i+1);[a[i],a[j]]=[a[j],a[i]]}
  return a
 }
 function node(seed,d,l){
  const boss=d%3===2,k=mix(seed,d*43+11),chapter=Math.floor(d/3);
  return {d,l,boss,scene:permutation(30,mix(seed,33))[d*3+l],
    goal:boss?12:permutation(12,mix(seed,67))[((d-chapter)*2+l)%12],
    second:boss?12:permutation(12,mix(seed,67))[((d-chapter)*2+l+5+(k%3))%12],
    site:boss?2:permutation(6,mix(seed,chapter+191))[d%3*3+l],school:permutation(6,mix(seed,chapter+277))[(d%3*3+l)%6],weather:permutation(8,step(k))[l],
    edict:d<3?0:1+permutation(6,mix(seed,d+711))[l],type:permutation(8,step(step(k)))[l],event:permutation(12,mix(seed,106))[d],
    curse:step(k+l*143)%6}
 }
 function lanes(s,d=s.depth){
  const prev=s.trail[d-1]??1;
  return (d%3===2?[1]:[0,1,2]).filter(i=>Math.abs(i-prev)<=1)
 }
 let mapCode=0;
 const today=()=>{const t=new Date();return Math.floor((t.getTime()+28800000)/86400000)};
 const daily=()=>100000+mix(today(),109)%900000;
 const tier=()=>Math.max(0,Math.min(3,(data().storm109??0)|0));
 const newSeed=()=>mapCode===-1?daily():mapCode||100000+Math.floor(rand()*900000);
 const stats=()=>data().book109||{};
 const has=(s,i)=>s.items[i]||0;
 const hex=(s,i)=>s.hexes.includes(i);
 const okay=(id,n)=>Number.isInteger(id)&&id>=0&&id<n;
 const current=s=>node(s.seed,s.depth,s.trail[s.depth]??1);
 function study(s){
  s.counts=schools.map((_,i)=>s.items.slice(i*6,i*6+6).filter(Boolean).length);
  s.weaves=duos.map(([i,j],k)=>s.counts[i]>=2&&s.counts[j]>=2?k:-1).filter(i=>i>=0);
  s.total=s.counts.reduce((v,n)=>v+n,0)
 }
 function init(r,saved){
  if(r.lab89)return;
  if(!r.road109){
   const seed=newSeed(),heat=saved?0:tier();
   const s=r.road109={seed,heat,random:mix(seed,111),depth:0,trail:[],items:Array(36).fill(0),hexes:[],free:2,jade:12,
    field:null,page:null,vows:0,edict:0,taken:[],recent:[],stars:[],protected:0,timers:{},pulses:[],
    rage:0,anchor:0,born:r.t,danger:0,patrol:r.t+6,procs:0,beat:0,elite:0,first:r.t+4.3,nextFork:r.round87+3,
    shown:!!saved,hard:0,renown:0,walk:0,spent:0,storm:0,order:0,clash:0,skill:0,fire:0,grace:0,combo:0};
   // The starting curse must not advance the draft and reroll sequence.
   if(heat===3)s.hexes.push(openingCurse109(seed));
   if(mode===3){s.daily=mapCode===-1;s.day=today();s.jade=18;r.bossAt=Infinity;r.next90=Infinity}
  }
  const s=r.road109;study(s);scale(r);
 }
 function valid(s){
  if(s==null)return true;
  const ids=(a,n,lim)=>Array.isArray(a)&&a.length<=lim&&a.every(i=>okay(i,n));
  const coord=p=>p&&Number.isFinite(p.x)&&Number.isFinite(p.y);
  const h=s?.hunt121;
  if(s?.wheel121!=null&&!okay(s.wheel121,2))return false;
  if(h!=null&&(!coord(h)||![h.a,h.start,h.end].every(Number.isFinite)||!s.heat||
    !okay(h.step,s.heat===3?2:1)||h.end<=h.start||h.end-h.start>2))return false;
  if(s?.nextHunt121!=null&&!Number.isFinite(s.nextHunt121))return false;
  if(!s||!okay(s.heat,4)||!okay(s.seed,1000000)||s.seed<100000||!okay(s.depth,9)||
   !okay(s.weather??0,8)||!okay(s.edict??0,7)||!okay(s.vows??0,64)||
   !ids(s.items,3,36)||s.items.length!==36||!ids(s.taken,36,96)||!ids(s.stars,3,9)||
   !ids(s.hexes,6,6)||!ids(s.trail,3,9)||!Array.isArray(s.recent)||s.recent.length>4||
   !Array.isArray(s.pulses)||s.pulses.length>28||s.pulses.some(v=>!coord(v)||!okay(v.k,6)||![v.radius,v.next,v.begin,v.end,v.ratio].every(Number.isFinite))||
   !s.timers||typeof s.timers!=='object'||Array.isArray(s.timers)||
   ![s.random,s.jade,s.protected,s.elite,s.renown,s.free,s.rage,s.born,s.anchor,s.combo,s.procs,s.walk,s.hard].every(x=>Number.isFinite(x)&&x>=0))return false;
  const p=s.page;
  if(p){
   if(!['draft','map','shop','oath','forge','rest','event','fork','award','camp','soul'].includes(p.kind))return false;
   if(['draft','shop','oath','fork','award','soul'].includes(p.kind)&&!ids(p.offers,p.kind==='soul'?6:36,3))return false;
   if(p.kind==='shop'&&!ids(p.sold,p.offers.length,3))return false;
   if(p.kind==='fork'&&(!ids(p.trials,12,3)||!ids(p.weather,8,3)||p.trials.length!==3||p.weather.length!==3))return false
  }
  const f=s.field;
  if(!f)return true;
  return okay(f.id,13)&&[f.begin,f.end,f.need,f.score,f.ring,f.cursor].every(Number.isFinite)&&f.need>0&&coord(f.start)&&
   (![1,2,4,5,7,9].includes(f.id)||coord(f.target))&&(f.id!==4||coord(f.dest))&&(f.prize==null||okay(f.prize,36))
 }


 // The pressure budget is fixed per half-second, and never rewrites an existing enemy.
 function scale(r){
  const s=r.road109;if(!s)return;
  const heat=s.heat,progress=Math.min(1,Math.max(0,r.t-1)/13),late=1/(1+Math.max(0,r.round87-16)/23);
  const built=Math.min(1.65,(r.arms.length-1)*.09+Math.min(3,r.evo.length)*.073+
    Math.min(r.gifts.length,8)*.036+Math.min(8,r.learn91.length)*.048+
    Math.min(1.5,Math.max(0,r.rate*r.power-1))*.21+Math.min(6,r.fallen99)*.035+s.total*.045);
  const pressure=s.danger=Math.min(3,Math.floor(s.rage/32));
  const chapter=mode===3?Math.floor(s.depth/3):0;
  const extra=mode===3?.11*chapter+.022*s.total:0;
  // Let a powerful build keep most of its advantage. Reinforcements and their
  // officers should live long enough to act, even after a lucky early drop.
  s.vital=[1.16,1.36,1.74,r.round87<2?1.94:r.round87<4?2.09:2.28][heat]*(1+extra+progress*late*(built*.24+pressure*.045));
  s.pace=[1.025,1.08,1.125,1.17][heat]*(1+progress*late*(.042*pressure+.033*built+extra*.28))*(hex(s,3)?1.14:1)*(s.weather===7?1.12:1);
  s.fury=[.97,1.105,1.27,r.round87<2?1.36:1.48][heat]*(1+progress*(.045*pressure+.038*built)*late)*(hex(s,2)?1.16:1);
  s.chief=[1.21,1.37,1.70,2.17][heat]*(1+Math.min(1.22,built*.31+extra+.07*pressure)*(late*.8+.2));
  if(mode===3){
   const scaleByChapter=[.84,1.06,1.23][Math.min(2,chapter)];
   s.chief*=scaleByChapter;
   s.fury*=[.9,1,1.09][Math.min(2,chapter)];
   if(chapter>=1&&s.danger>=2)s.vital*=1+.06*chapter
  }else if(s.heat>0&&r.round87>=15){
   const push=Math.min(1,(r.round87-14)/22)*(s.danger/3);
   s.chief*=1+push*(.2+s.heat*.11);
   s.vital*=1+push*.085
  }
  if(hex(s,5))s.chief*=1.3;
  s.power=(20+Math.min(55,r.level*3)+Math.min(115,r.round87*1.25))*Math.min(2.5,r.power);
  s.nextScale=r.t+.5;
 }
 function enlist(r,b){
  const s=r.road109;if(!s)return;
  const factor=b.boss?s.chief*(mode===3?1.08+.16*Math.floor(s.depth/3)+s.heat*.065:1):1;
  b.max=b.hp=Math.max(1,b.max*(b.boss?1:s.vital)*factor);
  b.speed*=s.pace;
  if(b.boss){
   b.intent109=r.t+2.4;b.phase109=0;b.cd=Math.max(b.cd,1);
   if(mode===3){if(b.i<30)b.i=scene;b.speed*=1.16}
  }
 }
 function reinforce(r,b,flag=false){
  const s=r.road109;if(!s)return;
  b.max=b.hp=b.max*(1+(flag?.17:.42)*s.chief);
  if(flag)b.hit*=1.09;
  else b.cast99=Math.min(b.cast99,r.t+.96)
 }
 const ranker=b=>!!(b.boss||b.lord99||b.standard89||b.ace109);
 const pulse=(s,k,t,d)=>{if((s.timers[k]||0)>t)return false;s.timers[k]=t+d;return true};
 function popup(r,text,col='#ffefa5'){
  const s=r.road109;s.message=text;s.until=r.t+1.65;s.tint=col;r.ui=0
 }
 function formation(r,type,a,marked=false){
  const s=r.road109;
  if(!s||!marked&&(r.enemies.length>=armyCap101(r)+16||r.enemies.reduce((v,b)=>v+(b.ace109&&b.hp>0?1:0),0)>=5))return false;
  const p=point(r,a,Math.min(249,Math.min(W,H)*.405));terrain92.probe(p,23,true);
  spawn(false,p,0,125+[13,23,19,22,24,17,15,21][type]);
  const b=r.enemies.at(-1);
  b.ace109=type+1;b.m=0;b.k=1;b.rad=23;b.cd=1e6;b.hit*=1.12;
  b.max=b.hp=Math.round(Math.max(260,Math.min(b.max*4.7,490+r.round87*36))*(type===0?1.13:.86)*s.chief*(1+s.heat*.085+(mode===3?.2+s.total*.071:0)));
  b.orders109=0;b.cast109=r.t+.48;b.speed=Math.min(159,b.speed*(type===4?1.13:.86));
  if(marked)b.marked109=true;
  fx('num',b,'#ffbb85',17,.9,0,{text:officers[type][0]});
  return true
 }
 function wave(r,n){
  const s=r.road109;if(!s)return;
  scale(r);
  if(mode!==3&&n>=5&&n%5===0){
   const i=Math.floor(n/5)-1;
   assignOrder(r,s,1+permutation(6,mix(s.seed,413+Math.floor(i/6)))[i%6])
  }
  if(s.heat&&!s.hunt121)s.nextHunt121=r.t+(s.heat===3?.48:.75);
  const high=s.heat>1||s.danger>=2;
  const count=+(s.heat!==0||n>1)+Number(n>=3&&high)+Number(s.heat===3)+Number(hex(s,1))+Number(s.nemesis>0);
  s.nemesis=0;
  const k=(n+s.seed+s.order)%8;
  for(let i=0;i<count;i++)formation(r,(k+i*3)%8,r.heading90+Math.PI*(.5+i*.71));
  const boss=r.enemies.some(b=>b.boss&&b.hp>0);
  if(s.heat&&(n>=2||s.heat>=2)&&!boss){
   const aim=r.dir+(n%2?1.1:-1.1);
   for(let j=0;j<Math.min(r.enemies.length,[10,12,19,30][s.heat]);j++){
    const b=r.enemies[r.enemies.length-1-j];if(ranker(b)||b.tiny)continue;
    b.flank109=(j%2?1:-1);b.until109=r.t+3;
   }
   if(n>=3&&n%3===0){
    for(let j of [-1,1]){
     const p=point(r,aim+j*1.57,202);volley92(p,lead92(p,.3),2,188,.95,7+s.heat,j,true)
    }
   }
  }
  if(s.weather===2){
   for(let j=0;j<12;j++)spawn(false,point(r,j*TAU/12,204),0,25+j)
  }
  popup(r,s.edict&&mode!==3&&n%5===0?'军令 · '+orders[s.edict][0]:boss?'首领压阵':count?officers[k][0]+'出阵':'四面游兵','#ffce91')
 }
 function mine(p,range,delay,hit,gap=0){
  warn(p,range,delay,hit);
  if(gap)run.zones.at(-1).hole92=gap
 }
 function lineRain(r,dir,length=3){
  for(let j=-length;j<=length;j++)mine(point(r,dir,j*69),39,1.04+(j+length)*.075,10)
 }
 function castOfficer(r,b,a,d){
  const s=r.road109,k=b.ace109-1;
  if(k===0&&r.t>=(b.wall109||0)&&!(b.wind85>0)&&!(b.charge>0)){
   b.wall109=r.t+.4;
   for(const h of r.enemies)if(!ranker(h)&&h.hp>0&&dist(h,b)<122)h.aegis109=r.t+.55
  }
  if(r.t<b.cast109||b.freeze>0||b.wind85>0||b.charge>0)return;
  if(d>420){b.cast109=r.t+.32;return}
  const fast=s.heat===3,bias=s.heat===0?.27:fast?-.06:0;
  const cycle=b.orders109++,aim=lead92(b,.38),delay=.82+bias;
  b.cast109=r.t+3.25+bias*2+(k===4?-.95:0);
  b.tell109=r.t+delay;b.aim=aim;b.anchor109=r.t+delay*.83;
  if(cycle%3===2){
   if(k===0||k===5)tideRing(r,k===0?118:90,k===0?67:0,delay+.32,10);
   else if(k===2||k===6){
    for(let i=-1;i<=1;i++)tideRing(point(r,a+.7,i*88),41,0,delay+.29+.17*i,10)
   }else{
    for(const side of [-1,1])tideShot(b,aim+side*.29,k===4?1:7,188,delay,9,-side,k===4?3:k===1?2:1,true);
    if(k===3)b.heal109=r.t+delay
   }
   return
  }
  switch(k){
   case 0:case 4:b.wind85=delay;b.aim=k?aim:a;break;
   case 1:
    for(let j=-1;j<=1;j++)volley92(b,aim+.113*j,2,252,delay+.11*(j+1),10,1,true);
    break;
   case 2:
    for(let i=0;i<3;i++)mine(point(r,r.dir,78*i),53,delay+.16*i+.17,10);
    break;
   case 3:b.heal109=r.t+delay;break;
   case 5:mine(r,154,delay+.44,11,82);break;
   case 6:lineRain(r,r.dir+.5*Math.PI,2);break;
   case 7:
    for(let i=1;i<12;i++)volley92(b,a+i*TAU/12,cycle%2?4:0,170,delay,8,cycle%2?1:-1,true);
    break
  }
 }
 function captain(r,b,d,a){
  const s=r.road109;
  if(b.ace109){
   if(b.heal109&&b.heal109<=r.t){
    b.heal109=0;
    if(b.freeze<=0){
     let cap=16;
     for(const h of r.enemies)if(h.hp>0&&h!==b&&h.hp<h.max&&dist(b,h)<162){
      h.hp=Math.min(h.max,h.hp+Math.min(110,h.max*(ranker(h)?.036:.28)));
      fx('ray',b,'#9cffc8',dist(b,h),.3,angle(b,h));if(--cap===0)break
     }
    }
   }
   castOfficer(r,b,a,d)
  }
  if(!b.boss||b.i>=30)return;
  const phase=b.hp<b.max*.32?2:b.hp<b.max*.68?1:0;
  if(phase>(b.phase109||0)){
   b.phase109=phase;b.intent109=r.t+.28;
   const i=(b.i+phase*3)%8;
   if(mode===3){
    const escorts=phase===2&&s.heat===3?2:1;
    for(let k=0;k<escorts;k++)if(formation(r,(i+k*3)%8,angle(r,b)+(k?-1.57:1.57),true)){
     const guard=r.enemies.at(-1);
     guard.guard109=true;guard.marked109=false;guard.max=guard.hp=Math.min(guard.max,b.max*(s.depth===2?.109:.17)*(escorts===2?.83:1));
     b.ward109=(b.ward109||0)+1
    }
   }else if(s.heat||phase===2)formation(r,i,angle(r,b)+1.7);
   popup(r,b.ward109?'击破护卫 · 解除首领护盾':phase===1?'破阵 · 精兵护主':'决意 · 首领狂暴','#ff977a');
   b.freeze=Math.min(b.freeze,.26);fx('crown85',b,'#ff9a5b',120,.75);
  }
  if(b.freeze>0||r.t<(b.intent109??0))return;
  b.intent109=r.t+5.8-phase*.8-s.heat*.34;
  const near=d<101,origin=point(r,r.dir,r.moving?63:0);
  switch((b.i+phase*2)%6){
   case 0:lineRain(origin,r.dir+Math.PI*.5);break;
   case 1:mine(origin,185,1.4,13,88);mine(origin,61,2.22,12);break;
   case 2:for(let i=0;i<5;i++)mine(point(origin,r.dir+i*TAU/5,108),49,1.2+i*.15,11);break;
   case 3:if(!near){b.aim=lead92(b,.52);b.wind85=.91}else mine(r,98,1,12);break;
   case 4:for(let j=-1;j<=1;j++)for(let i=0;i<4;i++)volley92(point(r,a+i*TAU/4,211),a+i*TAU/4+Math.PI+j*.3,0,179,.89+i*.24,9,1,true);break;
   case 5:for(let j=-1;j<=1;j++)mine(point(origin,a+j*2.09,70),62,1.21+.23*j,12);break
  }
 }
 function march(r,b,a,d){
  if(b.anchor109>r.t)return a;
  if(b.ace109===5&&d>88)return lead92(b,.39)+(b.i%2?1:-1)*.45;
  if([2,3,4,7,8].includes(b.ace109)&&d<225)return a+(b.i%2?1:-1)*(d<140?2.34:1.51);
  if(b.flank109&&d>92&&b.until109>r.t)return angle(b,point(r,r.dir+b.flank109*1.25,118));
  return a
 }
 function shield(s,n){s.protected=Math.min(35,s.protected+n)}
 function mend(r,n){r.hp=Math.min(r.max,r.hp+n)}
 function clear(r,radius){for(const v of r.bullets)if(v.life>0&&dist(v,r)<radius)v.life=0}
 function defend(r,n){
  const s=r.road109;
  if(!s)return Math.ceil(n);
  const taken=n*s.fury,a=Math.min(taken,s.protected);
  s.protected-=a;
  if(a>0)fx('num',r,'#9affdc',16,.43,0,{text:'盾 '+Math.ceil(a)});
  return Math.max(0,Math.ceil(taken-a))
 }
 function counter(r,n){
  const s=r.road109;if(!s||r.hp<=0)return;
  const z=s.items;
  if(z[3])blast(r,r,z[3]>1?162:127,z[3]*1.7,0);
  if(z[11]&&r.hp<r.max*.5&&pulse(s,'shell',r.t,z[11]===2?8:13)){
   shield(s,6+6*z[11]);blast(r,r,151,1.25,1)
  }
  if(z[25])blast(r,r,z[25]===2?164:126,1.1+n*.072,z[25]===2?1:4);
  if(z[35]&&pulse(s,'lotus',r.t,z[35]===2?6:8))mend(r,Math.ceil((r.max-r.hp)*(z[35]===2?.18:.12)))
 }

 // Skills proc off the original attack, never recursively off their own effects.
 function adjust(r,b,n){
  const s=r.road109;
  if(!s)return n;
  if(oath(s,0))n*=1.24;
  if(b.aegis109>r.t)n*=.63;
  if(s.edict===1&&ranker(b)&&dist(r,b)>151)n*=.6;
  if(b.barrier109>0){
   const blocked=Math.min(b.barrier109,n);
   n-=blocked;b.barrier109-=blocked;
   if(!b.barrier109){b.freeze=Math.max(b.freeze,.65);fx('num',b,'#95eeff',17,.62,0,{text:'击破'})}
  }
  if(b.weak109>r.t)n*=s.items[29]===2?1.32:1.18;
  if(s.items[5]&&b.burn109>r.t){n*=s.items[5]===1?1.2:1.35;if(!s.draining)b.burn109=Math.min(r.t+2.5,b.burn109+.21)}
  if(b.boss&&b.i<30&&mode===3){
   if(b.ward109)n*=.32;
   else if(b.focus109>r.t)n*=1.35;
   if(b.phase109<2)n=Math.min(n,Math.max(0,b.hp-b.max*(b.phase109===1?.3199:.6799)))
  }
  return n
 }
 function burn(r,b,sec=2){b.burn109=r.t+sec;b.dot109??=r.t+.34}
 function chill(r,b,t){b.chill88=r.t+1.5;b.freeze=Math.max(b.freeze||0,ranker(b)?Math.min(.23,t):t)}
 function hit(r,b,ratio,k){
  if(!b||b.hp<=0)return;
  const s=r.road109;
  if(k===0)burn(r,b);
  if(k===1)chill(r,b,.77);
  const before=b.hp;
  s.draining=true;
  damage(b,ratio*s.power,true);
  s.draining=false;
  s.procs+=Math.max(0,before-Math.max(0,b.hp))
 }
 function best(r,p,limit=330,elite=false){
  let target=null,score=Infinity;
  for(const b of r.enemies)if(b.hp>0&&Math.abs(b.x-p.x)<limit){
   const d=dist(b,p);if(d>limit)continue;
   const price=elite&&ranker(b)?d*.22-90:d;if(price<score){score=price;target=b}
  }
  return target
 }
 function blast(r,p,radius,ratio,k=4){
  if(!p)return;
  let left=30;
  fx('wave',p,colours[k],radius,.39,0,{spread:Math.PI});
  for(const b of r.enemies)if(b.hp>0&&Math.abs(b.x-p.x)<radius+b.rad&&dist(b,p)<=radius+b.rad){
   hit(r,b,ratio,k);if(!--left)break
  }
 }
 function bolt(r,p,count,k=2){
  let from=p;
  const visited=new Set();
  for(let i=0;i<count;i++){
   const b=i?nearest99(r,from,162,visited):best(r,from,460,true);
   if(!b)return;
   visited.add(b);fx('ray',from,colours[k],dist(from,b),.23,angle(from,b));hit(r,b,i?1.45:2.34,k);
   from=b
  }
 }
 function beam(r,a){
  const x=Math.cos(a),y=Math.sin(a);
  fx('beam',r,colours[2],382,.26,a);
  let hits=0;
  for(const b of r.enemies){
   const dx=b.x-r.x,dy=b.y-r.y,t=dx*x+dy*y;
   if(b.hp>0&&t>0&&t<382&&Math.abs(dx*y-dy*x)<b.rad+15){hit(r,b,1.48,2);if(++hits===17)return}
  }
 }
 function spray(r,p,n,k,direction=null,back=false,pierce=2){
  const s=r.road109,a=direction??r.dir;
  const w={i:2,r:1,e:-1,k:-1,cd:.7,form:0,count:1,dmg:s.power,art89:541,color:colours[k],sig109:k+1};
  const target=k===5?best(r,p,432,true):null;
  for(let j=0;j<n&&r.shots.length<124;j++){
   const b=k===5?target:null;
   const u=direction==null?j*TAU/n:(j-(n-1)/2)*.24;
   r.shots.push({x:p.x,y:p.y,w,a:a+u,v:410,life:1.22,max:1.22,pierce,rad:10,hit:new Set(),n:s.power,off:0,
     target:b,seek91:k===5,return91:back,cast:1})
  }
 }
 function pool(r,p,k,radius,duration,delay=0,ratio=.55){
  const s=r.road109;if(!p||s.pulses.length>=28)return;
  s.pulses.push({x:p.x,y:p.y,k,radius,end:r.t+duration+delay,begin:r.t+delay,next:r.t+delay,ratio})
 }
 function impact(r,t,w,basic){
  const s=r.road109;if(!s)return;
  if(w.sig109){hit(r,t,1.21,w.sig109-1);return true}
  const z=s.items;
  if(z[29]&&ranker(t))t.weak109=r.t+1.3;
  if(z[10]&&(t.freeze>0||t.chill88>r.t)&&pulse(s,'split',r.t,.65))spray(r,t,z[10]===1?4:8,1);
  if(basic&&z[23]&&(ranker(t)||t.hp/t.max<(z[23]===2?.5:.3))&&pulse(s,'finish',r.t,3)){
   hit(r,t,ranker(t)?3.65:t.hp/s.power+.02,3);
   fx('burst',t,colours[3],48,.28);
   if(t.hp<=0)return true
  }
  return false
 }
 function attack(r,w,a){
  const s=r.road109;if(!s)return;
  if(s.items[1]&&w.count%4===0)spray(r,r,s.items[1]===2?5:3,0,a);
  if(s.items[16]&&w.count%(s.items[16]===2?4:6)===0)beam(r,a)
 }
 function down(r,t){
  const s=r.road109;if(!s)return;
  const f=s.field;
  if(t.ace109){
   if(t.guard109){
    const b=r.enemies.find(e=>e.boss&&e.hp>0&&e.ward109);
    if(b&&!--b.ward109){b.focus109=r.t+3.5;clear(r,185);popup(r,'护盾已破 · 首领受伤提高 35%')}
   }
   s.elite++;
   if(oath(s,5)){
    for(const o of r.orbs)o.pull=true;
    clear(r,168);mend(r,Math.ceil(r.max*.08))
   }else s.jade=Math.min(999,s.jade+(s.heat>1?4:3));
   if(s.edict===3&&pulse(s,'ash',r.t,.37)){
    mine(t,69,1.04,12);for(let j=0;j<6;j++)volley92(t,t.phase+j*TAU/6,0,156,1.14,9,1,true)
   }
   if(f&&t.marked109&&(f.id===3||f.id===11))f.score++;
   if(s.weather===6)clear(r,193);
   fx('num',t,'#ffe399',17,.74,0,{text:oath(s,5)?'引渡 · 回春':'先锋破 · 砂+'+(s.heat>1?4:3)})
  }
  if(f&&f.id===0&&!t.tiny)f.score++;
  if(f&&f.id===12&&t.boss)f.score=Math.min(f.need,f.score+1);
  if(!t.tiny)s.rage=Math.min(125,s.rage+.16);
  if(s.draining)return;
  const z=s.items;
  if(z[0]&&pulse(s,'boom',r.t,z[0]===2?.7:1.2))blast(r,t,z[0]===2?104:73,1.25,0);
  if(z[5]&&r.kills%7===0){const b=best(r,t,155);if(b)burn(r,b)}
  if(z[7]&&pulse(s,'frost',r.t,1)){
   blast(r,t,z[7]===2?106:79,.86,1);
   if(z[7]===2)for(const b of r.enemies)if(!ranker(b)&&dist(b,t)<106)b.freeze=Math.max(1.28,b.freeze)
  }
  if(z[13]&&r.kills%(z[13]===2?18:28)===0&&pulse(s,'kills',r.t,.46)){bolt(r,r,4);r.charge=Math.min(100,r.charge+5)}
 }
 function action(r,k){
  const s=r.road109;if(!s)return;
  const z=s.items,a=r.aim??r.dir;
  if(k===3){
   if(oath(s,0))r.hp=Math.max(1,r.hp-Math.ceil(r.hp*.07));
   if(oath(s,3)){spray(r,r,5,3,r.dir,true,6);r.cool+=1.2}
   if(z[18])spray(r,r,z[18]===2?14:8,3,null,false,z[18]===2?5:2);return}
  if(k===4){
   if(z[15]){bolt(r,r,z[15]===2?7:4);mend(r,z[15]*2)}
   if(z[22]&&r.grazes92%(z[22]===2?2:4)===0){r.inv=Math.max(r.inv,.64);spray(r,r,9,3)}
   return
  }
  if((k===1||k===5)&&z[17])s.thunder=z[17]*2;
  if(k===5)return;
  if(s.field?.id===10)s.field.score++;
  if(oath(s,1)&&++s.skill%3===0){
   blast(r,r,178,1.33,1);s.shatter=r.t+.52;
   r.qTime=Math.max(r.t,r.qTime)+1;r.nextR99=Math.max(r.t,r.nextR99)+1
  }
  if(z[2])pool(r,best(r,r,385)||point(r,a,107),0,z[2]===2?111:84,z[2]===2?4:2.3);
  if(z[9])blast(r,r,z[9]===2?178:132,.8,1);
  if(z[14])bolt(r,r,z[14]*3);
  if(z[20]&&k!==1)pool(r,r,3,z[20]===2?194:132,.3,.7,2.5*z[20]);
  if(z[26]&&(k===1||k===0&&z[26]===2)){
   const p=point(r,a,78);blast(r,p,145,2.45,4);shield(s,11);
   for(const b of r.enemies)if(!ranker(b)&&dist(b,p)<146)Object.assign(b,point(b,angle(p,b),43))
  }
  if(z[34])pool(r,r,5,90,z[34]===2?4:2.5)
 }
 function collect(r,num){
  const s=r.road109;if(!s)return;
  if(s.field?.id===6)s.field.score+=num;
  if(!s.items[30])return;
  s.basket=(s.basket||0)+num;
  if(s.basket>=(s.items[30]===2?28:42)&&pulse(s,'basket',r.t,.62)){
   s.basket=0;mend(r,3);spray(r,r,4,5)
  }
 }
 function bind(r,i){
  const s=r.road109,a=r.dir;
  switch(i){
   case 0:blast(r,r,163,1.37,1);pool(r,r,0,165,.65,.28,1.3);break;
   case 1:bolt(r,r,9,0);break;
   case 2:spray(r,r,9,0,a+Math.PI,true);break;
   case 3:shield(s,13);blast(r,r,162,2,0);break;
   case 4:pool(r,r,5,127,2.4);pool(r,r,0,127,2.4);break;
   case 5:bolt(r,r,9,1);break;
   case 6:spray(r,r,14,1,null,true,5);break;
   case 7:blast(r,r,213,1.7,1);clear(r,213);break;
   case 8:for(const o of r.orbs)o.pull=true;mend(r,7);blast(r,r,184,1.55,1);break;
   case 9:beam(r,a+1.2);beam(r,a-1.2);spray(r,r,6,3);break;
   case 10:shield(s,13);bolt(r,r,6);break;
   case 11:mend(r,8);bolt(r,r,7);break;
   case 12:clear(r,208);spray(r,r,12,3,null,true);break;
   case 13:spray(r,r,9,5,null,false,4);break;
   case 14:shield(s,14);pool(r,r,5,134,3.4);break
  }
  fx('num',r,colours[duos[i][0]],20,.84,0,{text:bonds[i][0]});s.combo++
 }
 function awakenSchool(r,i){
  const s=r.road109,a=r.aim??r.dir;
  switch(i){
   case 0:for(let j=0;j<3;j++)pool(r,point(r,a,j*103),0,123,.74,j*.18,2.18);break;
   case 1:for(let j=0;j<3;j++)pool(r,r,1,96+j*64,.31,j*.25,1.66);break;
   case 2:for(let j=0;j<4;j++)beam(r,a+j*TAU/4);bolt(r,r,12);break;
   case 3:spray(r,r,15,3,null,true,5);s.echo=r.t+.32;break;
   case 4:blast(r,r,229,3,4);clear(r,229);shield(s,16);break;
   case 5:spray(r,r,15,5);mend(r,10);for(const o of r.orbs)o.pull=true;break
  }
  fx('pop90',r,colours[i],24,.9,0,{text:awaken[i]});s.combo++
 }
 function clocks(r,s,dt){
  const z=s.items,t=r.t;
  if(s.thunder&&pulse(s,'thunder',t,.27)){bolt(r,r,4);s.thunder--}
  if(s.echo&&t>=s.echo){s.echo=0;spray(r,r,15,3,null,true,5)}
  if(z[4]&&r.moving&&pulse(s,'rain',t,2.6))for(let i=0;i<(z[4]===2?5:3);i++)pool(r,point(r,r.dir,54+i*64),0,68,.37,.12*i,1.56);
  if(z[6]&&pulse(s,'fletch',t,2.6)){const b=best(r,r);if(b)spray(r,r,z[6]===2?5:3,1,angle(r,b))}
  if(z[8]&&r.moving&&pulse(s,'frostpath',t,.58))pool(r,r,1,72,1.36,0,z[8]===2?.39:.25);
  if(z[12]&&pulse(s,'bolt',t,2.4))bolt(r,r,z[12]===2?8:5);
  if(z[19]&&pulse(s,'return',t,3))spray(r,r,z[19]===2?3:1,3,r.dir+Math.PI,true,5);
  if(z[21]&&s.walk>(z[21]===2?230:360)){s.walk=0;r.cool=Math.max(0,r.cool-.88);spray(r,r,3,3,r.dir)}
  if(z[24]&&pulse(s,'stone',t,z[24]===2?5:7))shield(s,z[24]===2?12:8);
  if(z[27]&&pulse(s,'clear',t,z[27]===2?4:6)){clear(r,220);fx('wave',r,colours[4],220,.42,0,{spread:Math.PI})}
  if(z[28]&&s.anchor>.6&&pulse(s,'post',t,1.5)){blast(r,r,145,1.7,4);if(z[28]===2)shield(s,3)}
  if(z[31]&&pulse(s,'pull',t,z[31]===2?3:5)){for(const o of r.orbs)o.pull=true;spray(r,r,4,5)}
  if(z[32]&&pulse(s,'fox',t,.91))for(let i=0;i<z[32];i++){
   const p=point(r,t*2+i*Math.PI,76),b=best(r,p,358,true);
   if(b){fx('ray',p,colours[5],dist(p,b),.28,angle(p,b));hit(r,b,1.8,5)}
  }
  if(z[33]&&r.hp>r.max*(z[33]===2?.5:.7)&&pulse(s,'moon',t,2))spray(r,r,3,5,r.aim??r.dir);
  for(let i=s.pulses.length-1;i>=0;i--){
   const v=s.pulses[i];if(v.end<t){s.pulses.splice(i,1);continue}
   if(v.next>t)continue;
   v.next=t+.48;
   if(v.k===5){if(dist(v,r)<v.radius)mend(r,2);continue}
   if(v.k===1&&v.ratio===.25){for(const b of r.enemies)if(dist(b,v)<v.radius)b.chill88=t+1.1}
   else blast(r,v,v.radius,v.ratio,v.k)
  }
  if(s.total>=3){
   for(let i=0;i<6;i++)if(s.counts[i]>=3&&pulse(s,'awake'+i,t,6.5))awakenSchool(r,i);
   if(s.weaves.length&&pulse(s,'bind',t,Math.max(2,5.8/s.weaves.length)))bind(r,s.weaves[(s.beat++)%s.weaves.length])
  }
 }

 // The route owns no wall-clock timers. Pausing, choosing loot and cloud resume
 // all see the same remaining objective time, ground markers and prices.
 function pos(p,a,d,rad=23){
  let q=point(p,a,d);
  for(let i=0;i<15;i++){
   q=point(p,a+2.39996*i,d);
   if([.28,.5,.72,1].every(v=>{const k=terrain92.probe(point(p,a+2.39996*i,d*v),rad);return k>=0&&k!==3}))break
  }
  terrain92.probe(q,rad,true);
  return {x:q.x,y:q.y}
 }
 const seconds=(r,f)=>Math.max(0,Math.ceil(f.end-r.t));
 function destination(r,s,f){
  const theta=(s.seed%360)*Math.PI/180+f.score*2.14;
  if(f.id===5&&f.score===1)return {...f.start};
  if(f.id===4)return pos(f.target||r,theta,172);
  return pos(r,theta,f.id===5?212:f.id===9?197:f.id===2?132:165)
 }
 function amounts(s,short=mode!==3){
  return short?[115,3,7,2,3,2,31,3,15,4,4,3,2]:[388+45*s.depth,6,10,3,5,2,200,4,16,7,7,4,2]
 }
 function targetText(s,i,mini=false){
  const n=amounts(s)[i];
  if(mini)return goals[i][0]+(i===12?'':' '+n+([2,8].includes(i)?'秒':''));
  return ['击破 '+n+' 名敌军','循箭头点亮 '+n+' 盏灯','在玉环内累计驻守 '+n+' 秒','猎杀 '+n+' 名菱印先锋',
   '跟随青灯经过 '+n+' 处渡口','夺旗后返回起点','拾取 '+n+' 枚光玉','封印 '+n+' 处阵眼，各停留 1.6 秒',
   '躲避天火坚持 '+n+' 秒','穿过 '+n+' 个风眼','主动施法 '+n+' 次','拦截 '+n+' 名突击先锋','击破两位关底首领'][i]
 }
 function task(r,s,id,extra=false,step=0){
  const weak=mode!==3,quota=amounts(s,weak);
  const f=s.field={id,step,need:quota[id],score:0,begin:r.t,
   end:r.t+(id===12?24+s.depth*2:weak?19:24+(id===10||id===8?5:0))-(s.wager?5:0),
   start:{x:r.x,y:r.y},ring:0,cursor:0,next:r.t+.5};
  if([1,2,4,5,7,9].includes(id)){
   if(id===4)f.target=pos(r,.5,74);
   else f.target=destination(r,s,f);
   if(id===4)f.dest=destination(r,s,f)
  }
  if(extra)formation(r,(id+s.seed)%8,r.dir+2.1);
  if(s.nemesis){formation(r,(s.seed+id+2)%8,r.dir-1.1);s.nemesis=0}
  if(id===12)summonPairTide(r)
 }
 function travel(r,s,lane){
  if(s.page.kind!=='map'||!lanes(s).includes(lane))return;
  s.trail[s.depth]=lane;const k=current(s);
  const prev=zone(scene),area=zone(k.scene);
  if(prev!==area){
   r.speed*= (area===0?1.1:1)/(prev===0?1.1:1);
   r.power*= (area===3?1.12:1)/(prev===3?1.12:1);
   r.range*= (area===1?145:96)/(prev===1?145:96)
  }
  scene=k.scene;terrain92.prepare(scene);preload94(fighter,scene);
  const ui=$('.field');ui.style.setProperty('--land',bg(scene));ui.style.setProperty('--tint',scene>=16?'#35153565':'#091b3338');
  for(const k of ['queue88','bullets','shots','enemies','orbs','zones','skyFX','skyPools','fx','runes99'])r[k]=[];
  r.skyGeneral=null;r.field88=null;r.ui=0;r.bossAt=Infinity;r.lordQueue=0;r.relayAfter=0;r.terrainAt=r.t+10;
  r.x=0;r.y=0;terrain92.probe(r,16,true);s.lx=r.x;s.ly=r.y;r.history88=[{x:r.x,y:r.y,hp:r.hp,t:r.t}];
  r.inv=1.18;r.dash=0;r.cool=Math.min(r.cool,1.2);r.heading90=k.type*TAU/8;
  r.waveStart89=r.t-5;r.next90=r.t+1.7;r.nextRoam91=r.t;
  r.eliteAt99=Math.max(r.eliteAt99,r.t+4.2);s.pulses=[];s.hunt121=null;s.nextHunt121=null;s.anchor=0;s.order++;
  s.weather=k.weather;s.shatter=0;assignOrder(r,s,k.edict);s.storm=r.t+3.45;s.first=r.t;s.born=r.t;s.patrol=r.t+7.75;
  s.rage*=.6;s.page=null;s.note='';s.recent=[];s.claimed=false;s.shown=true;s.message='';
  if(hex(s,0))r.hp=Math.max(1,r.hp-Math.ceil(r.hp*.12));
  if(s.loadDebt){s.nemesis=1;s.loadDebt=false}
  scale(r);muster87(r);
  task(r,s,k.goal,k.site===5);
  if(k.site===5)formation(r,(k.type+1)%8,r.dir-1.67);
  popup(r,scenes[scene]+' · '+goals[k.goal][0],k.boss?'#ffd07d':'#a1ffe7');
  resume()
 }
 function fieldTick(r,s,f,dt){
  const id=f.id,t=r.t;
  if(id===8)f.score=t-f.begin;
  if(id===3||id===11){
   const need=id===3?2:1,alive=r.enemies.reduce((v,b)=>v+(b.marked109&&b.hp>0?1:0),0);
   if(t>=f.next&&alive<Math.min(need,f.need-f.score)){
    const k=(s.seed+s.depth+f.cursor)%8;
    if(formation(r,id===11?4:k,r.dir+f.cursor*2.08,true))f.cursor++;
    f.next=r.t+.58
   }
  }
  if(id===8&&pulse(s,'escape',t,1.78))mine(point(r,r.dir,r.moving?51:0),66,1.05,9);
  if(f.target){
   const q=f.target,d=dist(r,q);
   if(id===2){if(d<89)f.score+=dt}
   else if(id===4){
    if(d<121){const step=Math.min(dt*86,dist(q,f.dest));Object.assign(q,point(q,angle(q,f.dest),step))}
    if(dist(q,f.dest)<8){f.score++;f.dest=destination(r,s,f);fx('wave',q,'#84e7ed',94,.54,0,{spread:Math.PI})}
   }else{
    if(id===7)f.ring=Math.min(1.6,f.ring+(d<66?dt:0));
    if(id===7?f.ring>=1.6:d<(id===9?49:42)){
     f.score++;f.ring=0;fx('wave',q,'#ffd885',108,.42,0,{spread:Math.PI});
     if(id===9)r.haste88=t+1.5;
     f.target=destination(r,s,f)
    }
   }
  }
  const won=f.score>=f.need,over=t>=f.end;
  if(!won&&!over)return false;
  if(mode!==3){
   if(won){
    acquire(r,s,f.prize);
    s.wonFork=(s.wonFork||0)+1;
    s.jade+=9;popup(r,'试炼完成 · '+loot[f.prize][0],'#ffdf9c')
   }else popup(r,'试炼未成 · 下次再战','#ffd390');
   s.field=null;s.weather=0;return false
  }
  if(!won){
   if(!f.extra){f.extra=true;popup(r,'迟渡 · 援军将至，失去速胜奖励','#ff9968')}
   if(pulse(s,'late',r.t,4.5)){formation(r,(s.seed+f.id)%8,r.dir+2);mine(r,74,1.1,12)}
   return false
  }
  if(s.claimed)return true;
  const k=current(s);
  if(!k.boss&&!f.step){
   const start=f.begin;
   task(r,s,k.second,false,1);
   const g=s.field;
   g.end=over?r.t:f.end+(g.id===8||g.id===10?14:11);
   g.begin=r.t;g.startTime=start;
   formation(r,k.type,r.dir+1.83);
   if(!over){shield(s,5);s.jade+=3}
   popup(r,'转阵 · '+targetText(s,g.id),'#ffeaaf');return false
  }
  s.claimed=true;
  const gold=(k.boss?24:13)*(k.site===5?2:1)+(!over?9:0)+(s.weather===7?9:0);
  s.jade+=gold;s.renown+=100+25*Number(!over)+Number(k.boss)*125+Math.max(0,seconds(r,f))*2;
  s.stars.push(over?1:2);s.lastGold=gold;
  if(!over){mend(r,Math.ceil(r.max*.085));s.hard++}
  if(s.wager&&!over)randomTreasure(r,s);
  s.wager=false;
  s.field=null;
  if(s.depth===8){s.depth=9;finish(true);return true}
  // All pending attacks in a completed room are over. Avoid bloating shop saves.
  for(const name of ['queue88','bullets','shots','enemies','orbs','zones','skyPools','fx','skyFX','runes99'])r[name]=[];
  s.pulses=[];r.skyGeneral=null;r.field88=null;
  r.cool=0;if(k.boss)mend(r,Math.ceil(r.max*.08));
  if(k.boss){s.free++;s.jade+=10;s.lastGold+=10;s.hexes.shift()}
  roll(r,s,'award');return true
 }
 function advance(r,s){
  s.depth++;s.page={kind:'map'};s.weather=0;s.edict=0;s.locked=false;r.ui=0;
  present(r)
 }
 // 每段只锁定一次世界坐标。预警与命中共用边界，续战保留原方位和剩余时间。
 const lane121=66,reach121=443,inner121=43,outer121=339;
 const span121=s=>s.heat===2?.91:.72;
 function beginHunt121(r,s,prev){
  const step=prev?1:0,dir=r.dir||0,side=(s.seed+r.round87+(s.wheel121||0))%2?1:-1;
  let a=dir;
  if(s.heat>=2){
   // 先探路，避开山壁。回潮重新取位，也保留完整反应时间。
   const origin=prev?prev.a+side*2.44:dir+side*(s.heat===2?1.36:1.98);
   a=angle(r,pos(r,origin,114,17))
  }
  const delay=[0,1.58,1.46,step?1.22:1.34][s.heat];
  s.hunt121={x:r.x,y:r.y,a,start:r.t,end:r.t+delay,step};
  r.ui=0
 }
 function huntZone121(s,p){
  const h=s.hunt121,dx=p.x-h.x,dy=p.y-h.y,x=dx*Math.cos(h.a)+dy*Math.sin(h.a),y=dy*Math.cos(h.a)-dx*Math.sin(h.a);
  if(s.heat===1)return Math.abs(x)<=reach121&&Math.abs(y)<=lane121?1:0;
  const d2=dx*dx+dy*dy;
  if(d2>outer121*outer121)return 0;
  return d2>=inner121*inner121&&x>=Math.sqrt(d2)*Math.cos(span121(s))?2:1
 }
 function advanceHunt121(r,s){
  const h=s.hunt121;
  if(!h){
   if(s.nextHunt121!=null&&r.t>=s.nextHunt121)beginHunt121(r,s);
   return
  }
  if(r.t<h.end)return;
  const zone=huntZone121(s,r);
  if(zone===1){
   hurt([0,13,18,23][s.heat]);fx('puff90',r,'#ff704c',33,.29)
  }else if(zone===2){
   // 守住生门，清掉身边的矢弹。高档仍需折返躲开下一拍。
   for(const b of r.bullets)if(dist(b,r)<124)b.life=0;
   r.inv=Math.max(r.inv,.57);shield(s,3);fx('wave',r,'#80ffdb',121,.33,0,{spread:Math.PI})
  }
  if(r.hp>0&&s.heat===3&&!h.step){beginHunt121(r,s,h);return}
  s.hunt121=null;s.wheel121=((s.wheel121||0)+1)%2;
  s.nextHunt121=r.t+[0,9.5,7.6,5.4][s.heat];r.ui=0
 }
 function huntText121(s){
  return s.heat===1?'截路 · 横移出线':s.heat===2?'合围 · 进青扇':s.hunt121.step?'回潮 Ⅱ · 折返':'回潮 Ⅰ · 留好闪避'
 }
 function tick(r,dt){
  const s=r.road109;if(!s)return;
  const t=r.t;
  if(s.heat)advanceHunt121(r,s);
  if(r.hp<=0)return;
  const moved=dist(r,{x:s.lx??r.x,y:s.ly??r.y});
  s.lx=r.x;s.ly=r.y;
  if(moved>.37){s.anchor=0;s.walk+=Math.min(18,moved)}
  else s.anchor+=dt;
  s.rage=Math.max(0,s.rage-5.95*dt);
  if(t>=s.nextScale)scale(r);
  const wait=[5.8,3.45,2.82,2.35][s.heat];
  if(s.anchor>wait&&r.inv<=0&&t-s.born>=3.5&&pulse(s,'root',t,wait*.87)){
   mine(r,78,.98,10+2*s.heat);
   if(s.heat>=2)mine(point(r,r.dir,109),53,1.39,9);
   popup(r,'久驻招雷 · 移出红圈','#ffb080')
  }
  if(s.danger>=2&&t>s.patrol){
   formation(r,(s.order++ + s.seed)%8,r.dir+Math.PI*.64);
   s.patrol=t+Math.max(4.2,9.4-s.danger*.85-s.heat*.62)
  }
  if(hex(s,4)&&pulse(s,'ember',t,5.5))mine(r,64,1.08,11);
  if(t>=s.storm&&s.weather){
   s.storm=t+5.3;
   if(s.weather===1)for(let j=0;j<3;j++)mine(point(r,r.dir,j*64),57,1.14+j*.28,11);
   if(s.weather===3)mine(r,172,1.36,11,82);
   if(s.weather===4)for(let i=0;i<9;i++)r.orbs.push({...point(r,i*TAU/9,113),value:2,heal:i===0});
   if(s.weather===5)lineRain(r,Math.PI*.25*Math.floor(t),2)
  }
  if(s.edict)orderTick(r,s,t);
  if(s.vows)soulTick(r,s,t,moved);
  if(s.total||s.vows)clocks(r,s,dt)
 }
 function post(r,dt){
  const s=r.road109;if(!s)return false;
  if(s.field&&fieldTick(r,s,s.field,dt))return true;
  if(mode===3||tideCooldown(r)||tideEarlyLevel(r))return false;
  if(!s.shown&&r.t>=s.first){s.shown=true;roll(r,s,'draft');return true}
  if(!r.lordQueue&&!s.field&&s.total<12&&r.round87>=s.nextFork&&r.t-r.waveStart89>1.8&&!r.enemies.some(b=>b.boss)){
   s.nextFork=r.round87+5;
   roll(r,s,'fork');return true
  }
  return false
 }

 function awardable(s,school=-1,exclude=[]){
  const left=deck(36).filter(i=>!exclude.includes(i)&&!s.items[i]&&(school<0||Math.floor(i/6)===school));
  return left.length?left:deck(36).filter(i=>!exclude.includes(i)&&s.items[i]===1&&(school<0||Math.floor(i/6)===school))
 }
 function offers(s,n=3,prev=[]){
  let choices=[];
  const all=awardable(s);
  for(let j=0;j<n;j++){
   let a=all.filter(i=>!choices.includes(i)&&!prev.includes(i));
   if(!a.length)a=awardable(s,-1,choices);
   if(!a.length)break;
   const fit=a.filter(i=>s.counts[Math.floor(i/6)]>0&&s.counts[Math.floor(i/6)]<3);
   const diff=a.filter(i=>!choices.some(k=>Math.floor(i/6)===Math.floor(k/6)));
   const opts=j===0&&fit.length&&next(s)%4!==0?fit:diff.length?diff:a;
   choices.push(draw(opts,next(s)))
  }
  return choices
 }
 function acquire(r,s,i,double=false){
  if(!okay(i,36)||s.items[i]>=2){s.jade+=14;return}
  s.items[i]=double?2:s.items[i]+1;
  s.taken.push(i);study(s);scale(r);
  let name=loot[i][0]+(s.items[i]>1?' · 淬炼':'');
  if(s.counts[Math.floor(i/6)]===3&&s.items[i]===1)name+=' / '+awaken[Math.floor(i/6)]+'觉醒';
  s.recent.unshift(name);s.recent.length=Math.min(4,s.recent.length);
  popup(r,'获得 '+name)
 }
 function randomTreasure(r,s,school=-1,level=false){
  const list=awardable(s,school);
  if(!list.length){s.jade+=18;return}
  acquire(r,s,draw(list,next(s)),level)
 }
 function curse(s,i){
  if(s.hexes.includes(i)){s.nemesis=1;return}
  s.hexes.push(i)
 }
 function roll(r,s,kind){
  const prev=s.page?.kind===kind?s.page:null;
  const school=kind==='award'?current(s).school:-1;
  const any=school===-1?[]:awardable(s,school),other=any.filter(i=>!prev?.offers.includes(i));
  const guaranteed=any.length?draw(other.length?other:any,next(s)):null;
  const list=offers(s,3,prev?.offers||[]);
  if(guaranteed!=null&&!list.includes(guaranteed)){
   if(list.length===3)list.pop();
   list.unshift(guaranteed)
  }
  s.page={kind,offers:list};
  if(kind==='fork'){
   const options=permutation(12,next(s)).filter(i=>i!==11&&i!==4);
   s.page.trials=options.slice(0,3);
   s.page.weather=[0,1+next(s)%5,1+next(s)%7]
  }
  if(kind==='shop'){s.page.sold=[];s.page.healed=!!prev?.healed}
  if(r.simpleTide&&['draft','fork','award'].includes(kind)){
   const i=list.length?bestTide(list.map((_,j)=>j),j=>{
    const trial=s.page.trials?.[j];
    return (s.counts[Math.floor(list[j]/6)]||0)+(list[j]===guaranteed?4:0)+
     ([0,6,8,10].includes(trial)?5:0)-(s.page.weather?.[j]?2:0)
   }):-1;
   const label=i<0?'休整':kind==='fork'?'试炼 · '+goals[s.page.trials[i]][0]:'遗珍 · '+loot[list[i]][0];
   tideNote(r,label);finishDraft(r,s,i);return
  }
  present(r)
 }
 function event(r,s,which){
  const k=current(s),id=k.event;
  const c=events[id],a=which===0;
  let message=a?c[3]:c[5];
  const pick=school=>randomTreasure(r,s,school);
  if(!okay(which,2)||costEvent(s,id,which))return;
  switch(id){
   case 0:if(a){r.hp=Math.max(1,r.hp-Math.ceil(r.hp*.18));pick(-1)}else s.jade+=16;break;
   case 1:if(a){pick(0);curse(s,3)}else{s.jade+=6;s.free++}break;
   case 2:if(a)s.wager=true;else if(!s.hexes.length)mend(r,Math.ceil(r.max*.15));else s.hexes.shift();break;
   case 3:if(a){r.max=Math.max(1,Math.floor(r.max*.9));r.hp=Math.min(r.hp,r.max);randomTreasure(r,s,-1,true)}else s.jade+=24;break;
   case 4:if(a){pick(1);s.loadDebt=true}else mend(r,Math.ceil(r.max*.28));break;
   case 5:if(a){pick(5);curse(s,4)}else{s.jade-=8;r.max+=18;mend(r,18)}break;
   case 6:if(a){acquire(r,s,draw(deck(36).filter(i=>s.items[i]===1),next(s)));s.jade-=12}else shield(s,30);break;
   case 7:if(a){s.jade-=10;const win=!!(next(s)%2);if(win)s.jade+=40;message=win?'骰子落定，净得 30 星砂。':'骰子落定，失去 10 星砂。'}else s.jade+=9;break;
   case 8:if(a){pick(2);curse(s,5)}else{mend(r,Math.ceil(r.max*.16));shield(s,12)}break;
   case 9:if(a){
    const index=draw(deck(36).filter(i=>s.items[i]===1),next(s));s.items[index]=0;study(s);
    s.hexes.splice(0,2);s.jade+=32;message='舍去 '+loot[index][0]+'，获得 32 星砂。'
   }else{s.jade+=12;s.free++}break;
   case 10:if(a){pick(3);curse(s,2)}else{s.loadDebt=true;s.jade+=28}break;
   case 11:if(a){pick(4);curse(s,0)}else{r.max+=10;mend(r,Math.ceil(r.max*.2))}break
  }
  s.note=message;advance(r,s)
 }
 function costEvent(s,id,x){
  return x===0&&(id===6&&(s.jade<12||!s.items.includes(1))||id===7&&s.jade<10||id===9&&!s.items.includes(1))||
   x===1&&id===5&&s.jade<8
 }
 function service(r,s){
  const site=current(s).site;
  if(current(s).boss){
   const all=permutation(6,mix(s.seed,309));
   s.page={kind:'soul',offers:s.depth===2?all.slice(0,3):all.slice(3)};
   present(r);return
  }
  if(site===0){roll(r,s,'shop');return}
  if(site===5){advance(r,s);return}
  s.page={kind:['shop','event','forge','oath','rest'][site]};
  if(site===3)s.page.offers=offers(s,2);
  present(r)
 }
 function leavePage(r,s){
  s.page=null;r.ui=0;r.inv=Math.max(r.inv,.65);scale(r);if(r.paused)resume()
 }
 function finishDraft(r,s,i){
  const p=s.page;
  if(!p||!['draft','award','fork'].includes(p.kind))return;
  if(i===-1){
   if(p.kind==='fork'){mend(r,12);s.jade+=5}
   else{s.jade+=15;shield(s,10)}
  }else{
   if(!okay(i,p.offers.length))return;
   if(p.kind==='fork'){
    s.weather=p.weather[i];s.storm=r.t+3.5;task(r,s,p.trials[i]);s.field.prize=p.offers[i];
    popup(r,goals[s.field.id][0]+' · '+loot[s.field.prize][0])
   }else acquire(r,s,p.offers[i])
  }
  if(mode!==3){leavePage(r,s);return}
  if(p.kind==='draft'){s.page={kind:'map'};present(r)}
  else service(r,s)
 }
 function campIndex(r,s){return mode===3?s.depth:Math.floor(Math.max(0,r.round87-1)/5)}
 function pay(s,amount){
  if(s.jade<amount)return false;
  s.jade-=amount;s.spent+=amount;return true
 }
 function resolve(r,cmd,n){
  const s=r?.road109,p=s?.page;
  if(!p||!r.paused||r.done||owner!==account()||!sheet?.classList.contains('route109'))return;
  if(cmd==='jSoul'&&p.kind==='soul'&&okay(n,6)&&p.offers.includes(n)){
   s.vows|=1<<n;s.note='结契 · '+oaths[n][0]+'。'+oaths[n][2];return advance(r,s)
  }
  if(cmd==='jPick')return finishDraft(r,s,n);
  if(cmd==='jSkip')return finishDraft(r,s,-1);
  if(cmd==='jWay'&&p.kind==='map')return travel(r,s,n);
  if(cmd==='jRoll'&&['draft','award','fork','shop'].includes(p.kind)){
   if(s.free>0)s.free--;else if(!pay(s,12))return;
   return roll(r,s,p.kind)
  }
  if(cmd==='jBuy'&&p.kind==='shop'&&okay(n,p.offers.length)&&!p.sold.includes(n)&&pay(s,29)){
   p.sold.push(n);acquire(r,s,p.offers[n]);return present(r)
  }
  if(cmd==='jTake'&&p.kind==='event')return event(r,s,n);
  if(cmd==='jTake'&&p.kind==='oath'&&okay(n,p.offers.length)){
   curse(s,current(s).curse);acquire(r,s,p.offers[n],true);return advance(r,s)
  }
  if(cmd==='jSmith'&&['forge','camp'].includes(p.kind)&&okay(n,36)&&s.items[n]===1){
   if(p.kind==='camp'&&!pay(s,38))return;
   acquire(r,s,n);return p.kind==='forge'?advance(r,s):present(r)
  }
  if(cmd==='jCure'&&['shop','rest','camp'].includes(p.kind)){
   if(n===0&&r.hp>=r.max||n===1&&!s.hexes.length||!okay(n,2))return;
   if(!n&&(p.kind==='camp'&&s.rest109===campIndex(r,s)||p.kind==='shop'&&p.healed))return;
   if(p.kind!=='rest'&&!pay(s,n===0?23:30))return;
   if(!n&&p.kind==='camp')s.rest109=campIndex(r,s);
   if(!n&&p.kind==='shop')p.healed=true;
   if(n)s.hexes.shift();else mend(r,Math.ceil(r.max*(p.kind==='rest'?.45:.24)));
   return p.kind==='rest'?advance(r,s):present(r)
  }
  if(cmd==='jNext'){
   if(p.kind==='soul'){s.page={kind:'forge'};return present(r)}
   if(p.kind==='camp'){
    if(p.fromMap){s.page={kind:'map'};return present(r)}
    s.page=null;r.paused=false;pause();return
   }
   if(['event','shop','forge','rest','oath'].includes(p.kind)){
    if(p.kind==='oath'||p.kind==='forge'&&!s.items.includes(1))s.jade+=10;
    return advance(r,s)
   }
  }
 }
 function recordJourney(r,win){
  if(!r?.road109||r.lab89||owner!==account())return;
  const s=r.road109,db=PROFILE.twins83??={},a=db.book109??={};
  a.found=Array.from(new Set([...(a.found||[]),...s.taken]));
  a.bestChain=Math.max(a.bestChain||0,s.combo);
  if(mode!==3)return;
  a.best=Math.max(a.best||0,s.depth);a.last=s.seed;writeHistory(a,s,r);
  if(!win)return;
  a.clears=(a.clears||0)+1;
  a.masters=Array.from(new Set([...(a.masters||[]),fighter]));
  a.stars??={};a.stars[s.heat]=Math.max(a.stars[s.heat]||0,s.renown);
  if(s.daily&&(!a.daily||s.day>a.daily.day||s.day===a.daily.day&&s.renown>a.daily.points))a.daily={day:s.day,points:s.renown}
 }

 // Telegraph a single enemy doctrine. Long runs rotate it every five waves.
 const orders=[
  ['集结','无额外军令。'],
  ['列盾','先锋和首领抵挡来自远处的四成伤害。进入青盾圈内可绕过防御。'],
  ['合围','敌军每隔数秒从三面瞄准。横移离开交点。'],
  ['薪火','先锋阵亡后原地留下烈焰，随后飞出火羽。避开遗骸。'],
  ['奔袭','游兵会掩护两名突击手冲锋。看准红色直线后侧移。'],
  ['引雷','每隔数秒预判移动方向布雷。急停或折返。'],
  ['逆潮','精英定期获得可击碎的屏障。击碎会令其短暂僵直。']
 ];
 const oaths=[
  ['焚心','攻击命中会额外造成 24% 伤害。','每次闪身失去当前生命的 7%，至少保留 1 点。',0],
  ['折镜','每施法 3 次，脚下寒潮扩散，随后震裂周围敌群。','这次施法后战技与秘技冷却各延长 1 秒。',1],
  ['走雷','每跑动 440 距离，向精英引雷 3 次。','停步超过 1 秒会将雷引向自己。',2],
  ['游隼','每次闪身向前甩出五道回旋刃。','闪身冷却增加 1.2 秒。',3],
  ['点金','生命低于四成时，自动清弹并获得 26 点盾，冷却 12 秒。','每次消耗 12 星砂，余额不足时不触发。',4],
  ['引渡','每击败一名先锋自动吸玉、清弹并回复 8% 生命。','击败先锋不再掉落星砂。',5]
 ];
 const oath=(s,i)=>!!(s.vows&(1<<i));
 function oathText(s){
  return oaths.map(([n],i)=>oath(s,i)?tag('魂 · '+n,colours[i]):'').join('')
 }
 function assignOrder(r,s,k){
  s.edict=k;s.nextOrder=r.t+2.7;
  if(k>0)popup(r,'军令 · '+orders[k][0],'#ffce9e')
 }
 function orderTick(r,s,t){
  if(!s.edict||s.nextOrder>t)return;
  const gap=(s.heat===0?8:s.heat===1?6.6:5.8)+(s.danger===3?-.6:0);
  s.nextOrder=t+gap;
  const a=r.dir+.44;
  switch(s.edict){
   case 2:
    for(let i=0;i<3;i++){
     const origin=point(r,a+i*TAU/3,227),aim=lead92(origin,.32);
     for(let j=-1;j<=1;j++)volley92(origin,aim+.24*j,0,190,.91+i*.19,10,1,true)
    }break;
   case 4:
    for(const i of [-1,1]){
     const p=pos(r,a+i*1.63,211);
     spawn(false,p,0,153);const b=r.enemies.at(-1);
     b.hit*=1.18;b.harrier109=true;b.wind85=1.02;b.aim=lead92(b,.32);b.cd=2;
     b.max=b.hp=Math.ceil(b.hp*2.1)
    }break;
   case 5:{
    const p=point(r,r.dir,r.moving?89:0);
    for(let i=-1;i<=1;i++)mine(point(p,r.dir+.5*Math.PI,78*i),47,1.08+.16*(i+1),12);
    break
   }
   case 6:
    for(const b of r.enemies)if(b.hp>0&&ranker(b)){
     b.barrier109=Math.ceil(Math.min(b.max*.18,112+r.round87*22));
     fx('wave',b,'#9deaff',74,.4,0,{spread:Math.PI})
    }
    break
  }
 }
 function soulTick(r,s,t,d){
  if(oath(s,2)){
   s.footsteps=(s.footsteps||0)+Math.min(d,18);
   if(s.footsteps>=440){s.footsteps-=440;s.thunder=Math.max(s.thunder||0,3)}
   if(s.anchor>1&&pulse(s,'heel',t,1.84))mine(r,63,1.1,9)
  }
  if(oath(s,4)&&r.hp>0&&r.hp<r.max*.4&&s.jade>=12&&pulse(s,'coin',t,12)){
   pay(s,12);clear(r,191);shield(s,26);
   popup(r,'点金护身 · 消耗 12 星砂')
  }
  if(s.shatter&&s.shatter<=t){
   s.shatter=0;blast(r,r,318,4.25,1);spray(r,r,16,1,null,false,5)
  }
 }
 function commandMark(r,b,s){
  if(s.edict===1&&ranker(b)){
   ctx.strokeStyle='#89e4ff8c';ctx.lineWidth=2;
   ctx.setLineDash([8,10]);ctx.beginPath();ctx.arc(b.x,b.y,151,0,TAU);ctx.stroke();ctx.setLineDash([])
  }
  if(b.barrier109>0)hoop(b,b.rad+7,'#86d9ff',r.t*2,5,true);
  if(b.harrier109&&b.wind85>0){
   ctx.save();ctx.translate(b.x,b.y);ctx.rotate(b.aim);ctx.fillStyle='#ff68342f';ctx.fillRect(0,-20,200,40);
   ctx.fillStyle='#ff9665';ctx.fillRect(0,-1,200,2);ctx.restore()
  }
 }
 function oathCard(i){
  const [name,bonus,cost,k]=oaths[i];
  return button('jSoul:'+i,`<span class="tile109" style="--ink:${colours[k]};--view:url(ink/scene92-${(i*9+5)}-s.webp)">${icon(k)}<span>战魂 · ${name}</span></span><span class="copy109"><small>${bonus}</small><small class="wind109">${cost}</small><strong>结契　›</strong></span>`,'pick109')
 }


 // This atlas reads only the seed. Looking ahead never consumes a draw.
 function atlas109(s){
  let rows='';
  for(let d=0;d<9;d++){
   const branch=d%3!==2;
   const list=branch?[0,1,2]:[1];
   if(d%3===0)rows+=`<h3>${chapters[d/3]}</h3>`;
   rows+=`<div class="rowMap109 ${d===s.depth?'now109':''}"><span>${d+1}</span><section>${list.map(l=>{
    const k=node(s.seed,d,l),picked=s.trail[d]===l,
     locked=s.trail[d]!=null?!picked:d===s.depth&&!lanes(s).includes(l);
    const text=branch?goals[k.goal][0]+' → '+goals[k.second][0]:pairNames(k.scene);
    return `<article class="${picked?'chosen109':locked?'faint109':''}"><b>${picked?'✓ ':''}${branch?['上','中','下'][l]+' · '+sites[k.site]:'镇关'}</b><em>${text}</em><small>${scenes[k.scene]} · ${weathers[k.weather][0]}${k.edict?'<br>军令 · '+orders[k.edict][0]:''}</small><small style="color:${colours[k.school]}">${d===8?'天门决战':schools[k.school]+'遗珍'}${k.site===3?' / '+curses[k.curse][0]:''}</small></article>`
   }).join('')}</section></div>`
  }
  return `<p>每章的第一渡可以任选。第二渡能走原路或相邻路线。每章末尾合流。过渡后必有一件所示流派的遗珍可选，已集齐时可淬炼。</p><section class="mapLedger109">${rows}</section>`
 }


 // Finished journeys are short summaries. Never copy an active battle or a profile.
 function recordCard(v){
  return v&&okay(v.seed,1000000)&&v.seed>=100000&&okay(v.hero,20)&&okay(v.heat,4)&&okay(v.done,10)&&
   [v.at,v.score,v.duration,v.kills,v.combo].every(x=>Number.isInteger(x)&&x>=0)&&
   Array.isArray(v.items)&&v.items.length===36&&v.items.every(i=>okay(i,3))&&
   Array.isArray(v.trail)&&v.trail.length<=9&&v.trail.every(i=>okay(i,3))&&okay(v.vows,64)
 }
 function listHistory(a){return Array.isArray(a.runs)?a.runs.filter(recordCard).slice(0,12):[]}
 function writeHistory(a,s,r){
  const record={seed:s.seed,hero:fighter,heat:s.heat,done:s.depth,at:Date.now(),score:s.renown,duration:Math.floor(r.t),
   kills:r.kills,combo:s.combo,items:s.items.slice(),trail:s.trail.slice(),vows:s.vows,day:s.daily?s.day:0};
  a.runs=[record,...listHistory(a)].slice(0,12)
 }
 function review(){
  const runs=listHistory(stats());
  const cards=runs.map(v=>{
   const build={items:v.items,vows:v.vows,hexes:[]};study(build);
   const roads=v.trail.map((l,i)=>i%3===2?'◆':'上中下'[l]).join('');
   const items=v.items.map((lv,i)=>lv?loot[i][0]+(lv>1?' Ⅱ':''):'').filter(Boolean).join('、');
   const timeText=new Date(v.at).toLocaleDateString('zh-CN',{month:'numeric',day:'numeric'});
   return `<details class="history109"><summary><span>${portrait(roster[v.hero].h)}</span><span><b>${esc(roster[v.hero].h.n)} · ${bands[v.heat]} · ${v.done===9?'通关':v.done+'/9 渡'}</b><small>${timeText}　${time(v.duration)} · ${v.day?'同图':'图号'} ${v.seed}</small></span><strong>${v.score} 分</strong></summary><div>${totals(build)}<p>${roads||'起点'}　击败 ${v.kills}　共鸣 ${v.combo} 次</p><small>${items||'未取得遗珍'}</small>${button('jSeed:'+v.seed,'沿用图号 '+v.seed+'　›')}</div></details>`
  }).join('');
  modal(mast('过往行记','九渡 · 最近 '+runs.length+' 局',62)+`<div class="mid109"><p>展开可查看路线和搭配。沿用图号后可以自由更换英雄和风浪，出战时从第一渡开始。</p>${cards||'<p>结算一局九渡后，这里会留下你的路线和遗珍。</p>'}</div><footer class="foot109">${button('jBack','返回','gold')}</footer>`,'route109 shelf109')
 }


 // Field journal, atlas and path selection
 function pathArt(s){
  let lines='',points='',names='';
  const xy=(d,l)=>[26+55*d,46+(l-1)*24];
  for(let d=0;d<9;d++){
   const row=d%3===2?[1]:[0,1,2];
   if(d%3===1)names+=`<text x="${xy(d,1)[0]}" y="10" fill="${Math.floor(s.depth/3)===Math.floor(d/3)?'#ffe39a':'#8eb4bb'}">${chapters[(d-1)/3]}</text>`;
   for(const l of row){
    const [x,y]=xy(d,l),taken=s.trail[d]===l,now=s.depth===d&&lanes(s,d).includes(l),chief=d%3===2;
    if(d)for(const prev of (d%3?[0,1,2]:[1]))if(Math.abs(prev-l)<=1){
     const [u,v]=xy(d-1,prev),lit=s.trail[d-1]===prev&&(taken||now);
     lines+=`<path d="M${u} ${v} Q${u+28} ${v} ${x} ${y}" stroke="${lit?'#ffd27b':'#57959183'}" stroke-width="${lit?2.8:1.15}" fill="none"/>`
    }
    const ink=taken?'#f8c557':now?'#93ffde':chief?'#fa9374':'#91abad';
    points+=`<g transform="translate(${x},${y})">${now?'<circle r="11" fill="#5fe6be24" stroke="#87fedd" stroke-opacity=".6"/>':''}<path d="${chief?'M0 -10L10 0 0 10 -10 0Z':'M0 -6L6 0 0 6 -6 0Z'}" fill="${taken||now?ink:'#0e2332'}" stroke="${ink}" stroke-width="1.75"/>${chief?'<path d="M-3 -1L0 3L3 -1" fill="none" stroke="white" stroke-width="2"/>':''}</g>`
   }
  }
  return `<svg class="ford109" viewBox="0 0 492 83" role="img" aria-label="九渡路线，第${s.depth+1}渡">${lines}${points}${names}</svg>`
 }
 function frameArt(i){return 'style="--view:url(ink/scene92-'+(i%72)+'-s.webp)"'}
 function mast(title,sub,i,end=''){
  return `<header class="mast109" ${frameArt(i)}><div><small>${sub}</small><h2>${title}</h2></div>${end}</header>`
 }
 const tag=(text,c)=>`<i class="tag109" style="--ink:${c||'#ffe198'}">${text}</i>`;
 function totals(s,full=false){
  const info=s.counts.map((n,i)=>n||full?tag(runes[i]+' '+n+(n>=3?' ★':''),colours[i]):'').join('');
  return `<div class="tags109">${info||tag('尚无遗珍')}${oathText(s)}${s.weaves.map(i=>tag(bonds[i][0])).join('')}${s.hexes.map(i=>tag('咒 · '+curses[i][0],'#ff9882')).join('')}</div>`
 }
 function relicCard(s,i,cmd,label,locked=false,up=false,body=''){
  const j=Math.floor(i/6),lv=s.items[i],n=s.counts[j],newLink=!lv&&n===1?s.counts.findIndex((v,k)=>v>=2&&k!==j):-1;
  const preview=!lv&&n===2?'觉醒 · '+awaken[j]:newLink>=0?'联动 · '+bonds[duos.findIndex(p=>p.includes(j)&&p.includes(newLink))][0]:schools[j]+'　'+n+' / 3';
  const top=`<span class="tile109" style="--ink:${colours[j]};--view:url(ink/scene92-${[68,15,21,49,55,12][j]}-s.webp)">${icon(j)}<span>${lv?'淬至二重':preview}</span></span>`;
  return button(cmd,top+`<span class="copy109"><b>${loot[i][0]}${up?' · 二重':''}</b><small>${lv?loot[i][2]:loot[i][1]}${up&&!lv?' '+loot[i][2]:''}</small>${body}<strong>${label}</strong></span>`,'pick109',locked)
 }
 function pathCard(s,l){
  const k=node(s.seed,s.depth,l),g=goals[k.goal],site=k.site;
  const room=k.boss?'镇关 · '+pairNames(k.scene):g[0]+' · '+sites[site];
  const note=k.boss?'击破后净化一咒，获得重抽。':siteHint[site];
  const info=(k.edict?'军令「'+orders[k.edict][0]+'」 · ':'')+(k.boss&&s.depth===8?'踏破天门，结算本局。':note);
  return button('jWay:'+l,`<span class="scene109" ${frameArt(k.scene)}><em>${k.boss?(s.depth===8?'终渡':'关隘'):(['上','中','下'][l])} · ${scenes[k.scene]}</em><b>${room}</b>${s.depth===8?'':tag(schools[k.school]+'遗珍',colours[k.school])}</span><span class="copy109"><small>${k.boss?bosses[k.scene+30]+` → `+bossInfo(k.scene)+(s.heat===3?'，狂暴双护卫':'，先破护卫'):targetText(s,k.goal)+' → '+targetText(s,k.second,true)}</small><small class="wind109">${weathers[k.weather][0]} · ${weathers[k.weather][1]}</small><small>${info}</small><strong>${k.boss?'迎战首领':'走这条路'}　›</strong></span>`,'pick109 way109')
 }
 function present(r){
  const s=r.road109,p=s.page,kind=p.kind,a=mode===3;
  freeze();
  const section=a?'第 '+(s.depth+1)+' 渡 · '+chapters[Math.floor(s.depth/3)]:modes[mode]+'　/　第 '+(r.round87||1)+' 波';
  let title='',sub='',grid='',bar='',top='',note='',below='',bgId=scene;
  const go=(text='继续赶路')=>button('jNext',text+'　›','gold');
  const single=kind==='forge'||kind==='camp';
  const k=current(s);
  if(kind==='map'){
   title=s.depth===8?'最后一渡':s.depth%3===2?'关门已现':'择路过江';sub=s.seed+' · '+bands[s.heat];bar=button('jAtlas','全图')+button('jCamp','营地');
   top=pathArt(s);grid=lanes(s).map(l=>pathCard(s,l)).join('');
   note=s.wager?'已立誓 · 下场速胜时限缩短 5 秒，成功可再得一宝。':s.note||'可转向邻路，取所示流派遗珍。';
   if(s.recent.length)note+='　新获 · '+s.recent.join('、');
   bgId=37+s.depth;
  }else if(['draft','fork','award','shop','oath'].includes(kind)){
   const shop=kind==='shop',trial=kind==='fork',oath=kind==='oath';
   title=shop?'浮灯行商':oath?'歃血为契':trial?'接一封战书':kind==='award'?'渡口藏珍':'开局取一宝';
   sub=shop?'遗珍 · 每件 29 星砂':oath?'二重遗珍 · 代价不可撤销':trial?'限时 19 秒 · 成功后获得对应遗珍与 9 星砂':kind==='award'?'本渡 +'+s.lastGold+' 星砂 · '+(s.stars.at(-1)===2?'速胜':'过关'):'起手遗珍';
   note=oath?(hex(s,k.curse)?'已有同咒，改为下场增加一名先锋。':curses[k.curse][0]+'之咒 · '+curses[k.curse][1]):trial?'未完成不扣除任何资源，可在下一处分岔再试。':shop?'可以连续购买。重抽会更换所有未购物品。':'同系 3 件觉醒，两系各 2 件产生联动。';
   grid=p.offers.map((i,j)=>{
    const taken=shop&&p.sold.includes(j),g=trial&&goals[p.trials[j]];
    return relicCard(s,i,(shop?'jBuy:':oath?'jTake:':'jPick:')+j,shop?(taken?'已购':'29 星砂 · 买入'):trial?g[0]+' · 应战':oath?'接受契约':'取走　›',shop&&(taken||s.jade<29),oath,
     trial?'<small class="wind109">'+targetText(s,p.trials[j])+' · '+weathers[p.weather[j]][0]+'</small>':'')
   }).join('');
   if(!oath)bar+=button('jRoll','重抽 · '+(s.free?'余 '+s.free+' 次':'12 砂'),'',!s.free&&s.jade<12);
   if(shop)bar+=cures(r,s,false)+go('离开');
   else if(oath)bar+=go('拒绝 · 得 10 砂');
   else bar+=button('jSkip',trial?'绕行 · 回复 12 生命，得 5 砂':'留作盘缠 · 15 砂与 10 盾')
  }else if(kind==='soul'){
   title='镇关战魂';sub='本章择一，效果与代价持续至本局结束';
   note='不愿结契，可改去锻炉，免费淬炼一件遗珍。';
   grid=p.offers.map(oathCard).join('');bar=go('改去锻炉')
  }else if(single){
   const camp=kind==='camp';
   title=camp?'行军营地':'百炼锻炉';sub=camp?'淬炼 38 星砂 · '+(mode===3?'每渡疗伤一次':'每五波疗伤一次'):'任选一件遗珍，免费升至二重';
   grid=deck(36).filter(i=>s.items[i]===1).map(i=>relicCard(s,i,'jSmith:'+i,camp?'38 砂 · 淬炼':'免费淬炼　›',camp&&s.jade<38)).join('');
   note=grid?'淬炼强化原有效果，不改变流派件数。':'没有可淬炼的一重遗珍。';
   bar=(camp?cures(r,s,false):'')+go(camp?p.fromMap?'返回选路':'返回暂停':grid?'略过':'取 10 星砂')
  }else if(kind==='event'){
   const e=events[k.event];title=e[0];sub='旅人奇遇　/　'+scenes[scene];bgId=e[6];
   top=`<div class="story109" ${frameArt(e[6])}><b>${e[1]}</b></div>`;
   grid=[0,1].map(i=>button('jTake:'+i,`<span class="copy109"><b>${e[2+i*2]}</b><small>${e[3+i*2]}</small><strong>${costEvent(s,k.event,i)?'条件不足':'选择　›'}</strong></span>`,'pick109',costEvent(s,k.event,i))).join('');
   bar=go('不作停留')
  }else if(kind==='rest'){
   title='灵泉小憩';sub='恢复与净化　/　任选一项';
   top=`<div class="story109" ${frameArt(21)}><b>${s.hexes.length?'解咒将移除「'+curses[s.hexes[0]][0]+'」':'泉水清冽。此刻身上没有诅咒。'}</b></div>`;
   bar=cures(r,s,true)+go('略过')
  }
  const stats=`<div class="stock109"><strong>${Math.round(r.hp)}/${r.max} 生命</strong><b>${s.jade} 星砂</b></div>`;
  const bookBtn=button('jBook','行囊 · '+s.total);
  modal(mast(title,(kind==='map'?section+' · ':kind==='draft'?section+' · ':'')+sub,bgId,stats)+top+`<div class="mid109">${totals(s)}${note?'<p class="note109">'+esc(note)+'</p>':''}<div class="grid109 g${kind}">${grid}</div>${below}</div><footer class="foot109">${bar}${bookBtn}${button('suspend89','稍后续战')}</footer>`,'route109 step109 '+kind+'109');
  if(sheet)sheet.querySelector('.panel').scrollTop=0
 }
 function cures(r,s,free){
  const used=s.page.kind==='camp'?s.rest109===campIndex(r,s):!!s.page.healed;
  return button('jCure:0',free?'回复 45%':used?'已疗伤':'疗伤 24% · 23 砂','',used||r.hp>=r.max||!free&&s.jade<23)+button('jCure:1',free?'净化一咒':'净咒 · 30 砂','',!s.hexes.length||!free&&s.jade<30)
 }
 const rules=`<h3>九渡 · 三章九战</h3><p>选将后点「九渡」，从三个开局遗珍中选一件。上、中、下三路可以直行或向相邻路线转移，每章第三渡会合迎战两位首领。每次选择前都能看到战场、胜利条件、天气与战后地点。金箭指向任务位置，护送青灯时留在青圈内。</p><p>普通渡口连战两阵，第一阵及时完成得 3 星砂和 5 护盾。转阵时增加 11 至 14 秒。守关将在生命低于 68% 和 32% 时召唤护卫，为其减伤 68%。无间的第二次变招会同时召出两名护卫。清除全部护卫会破盾清弹，随后 3.5 秒内对首领多造成 35% 伤害。每战倒计时是速胜时限。超时仍可取胜，但会持续增援，失去额外的 9 星砂与 8.5% 生命回复。击败前两位首领各解一咒，另得 10 星砂与一次重抽。最后一战胜利才结算元宝。未过关的构筑会在结束时消散，收集图鉴与战绩保留。图号决定路径与初始遗珍，同图的武器升级和战场变化仍有随机性。</p>
 <p>前两次镇关胜利可选择战魂，也可改去锻炉。战魂的强化与代价持续整局。第二章起，每渡有一项军令，选路时可先查看。其余三种玩法每五波轮换一次军令。到行囊的「敌情」查看应对方式。</p><h3>四档风浪 · 破围</h3><p>游历没有阵法。破阵沿前进方向截路，侧移出红线。修罗首波起就会夹击，冲进青色扇面或跑出外圈。无间在第一击后按新位置再落一阵，留好闪避折返。倒计时结束时身在青扇，清除身边飞弹并得 3 点护盾和短暂无敌。后三档每五波的第 4 波强攻，下一轮第 1 波减兵。</p><h3>四种玩法共用</h3><p>敌方随波数、武器、技能与流派变强。连续击杀会提高战意，最多三阶；停止收割会回落。久站会招雷，及时离开红圈。击破先锋获星砂。选路或暂停可进营地花星砂淬炼、补血、解咒。营地疗伤九渡每渡限一次，其他模式每五波一次。每间行商可再疗伤一次。星砂只在本局使用，不消耗账户财产。</p><p>六系各 6 件遗珍。同系三件触发觉醒，两系各两件触发联动，可以并存。淬炼升至二重，不重复计件。开局免费重抽两次，用完后每次消耗 12 星砂。任务、闯关、无尽在集结后开匣，第三波起每隔五波遇到一次短试炼。旧战册可继续，沿用游历强度。</p>`;
 const modeName=()=>mapCode===-1?'今日同图':mapCode?'图号 '+mapCode:'随机地图';
 function previewInfo(){
  const a=stats(),p=a.daily;
  return button('jConfig',`<small>${bands[tier()]} · ${modeName()}</small><h2>九渡　<span>择路入山</span></h2><b>设置 ›</b>`,'land wide fordHome109')+
   `<p>三章九战，择路夺宝　·　最高 ${a.best||0} / 9 渡</p><small class="desc84">${p?.day===today()?'今日同图最高 '+p.points+' 分':'通关 +'+[18,24,30,36][tier()]+' 元宝'} · 发现 ${a.found?.length||0} / 36 件遗珍</small>`
 }
 const openingCurse109=seed=>1+step(mix(seed,111))%5;
 function previewHand109(heat){
  if(!mapCode)return '';
  const seed=mapCode===-1?daily():mapCode;
  const draft={random:mix(seed,111),items:Array(36).fill(0),counts:Array(6).fill(0)};
  const hand=offers(draft).map(i=>loot[i][0]).join('、');
  const curse=heat===3?curses[openingCurse109(seed)]:null;
  return (data().simpleTide?'<br>自动取宝 · ':'<br>起手三选一 · ')+hand+(curse?'<br>开局诅咒 · '+curse[0]+'　'+curse[1]:'')
 }
 function menu(){
  const a=stats(),v=tier();
  const seeds=mode!==3?'':`<section class="seed109"><h3>九渡图号</h3><p>同一图号有相同的道路与开局遗珍。每日按北京时间换图。</p><div>${button('jSeed:0','随机',mapCode===0?'gold':'')}${button('jSeed:-1','今日 '+daily(),mapCode===-1?'gold':'')}${okay(a.last,1000000)&&a.last>=100000?button('jSeed:'+a.last,'上局 '+a.last):''}</div><div><input aria-label="六位图号" placeholder="输入六位图号" inputmode="numeric" maxlength="6" value="${mapCode>0?mapCode:''}">${button('jCode','采用图号')}</div><small role="status">当前 · ${modeName()}${previewHand109(v)}</small></section>`;
  modal(mast('风浪 · 战斗难度',modes[mode]+'　/　仅调整新开战局',9)+`<div class="mid109"><div class="heat109">${bands.map((x,i)=>button('jHeat:'+i,`<b>${x}${i===v?'　✓':''}</b><small>${tradeoffs[i]}</small>`,i===v?'pressed109':'')).join('')}</div>${seeds}<p class="note109">${a.clears||0} 次通关　·　${a.masters?.length||0} 位英雄登顶　·　${a.found?.length||0} / 36 遗珍</p></div><footer class="foot109">${button('jBook','图鉴与搭配')}${mode===3?button('jReview','行记'):''}${button('jApply','完成','gold')}</footer>`,'route109 opt109')
 }
 function journal(tab=0){
  const s=run?.road109,a=stats();
  if(!okay(tab,s&&mode===3?5:4))tab=0;
  const tabs=`<nav class="nav109">${['遗珍','共鸣','敌情','玩法',...(s&&mode===3?['全图']:[])].map((t,i)=>button('jTab:'+i,t,i===tab?'gold':'')).join('')}</nav>`;
  let part='';
  if(tab===0){
   const list=deck(36).sort((i,j)=>(s?.items[j]||0)-(s?.items[i]||0));
   part=`<div class="matrix109">${list.map(i=>{
    const j=Math.floor(i/6),lv=s?.items[i]||0;
    return `<article style="--ink:${colours[j]}">${icon(j)}<div><b>${loot[i][0]} · ${lv===2?'二重':lv?'持有':a.found?.includes(i)?'已遇':schools[j]}</b><small>${loot[i][1]}</small><small>淬炼　${loot[i][2]}</small></div></article>`
   }).join('')}</div>`
  }
  if(tab===1)part=(s?.vows?'<h3>本局战魂</h3>'+oaths.map(([n,b,c],i)=>oath(s,i)?'<p><b>'+n+'</b>　'+b+' '+c+'</p>':'').join(''):'')+'<h3>同系 3 件 · 每 6.5 秒触发</h3>'+awaken.map((v,i)=>`<p>${tag(runes[i]+' '+(s?.counts[i]||0)+'/3',colours[i])}　<b>${v}</b>　${awakeText[i]}</p>`).join('')+
    '<h3>两系各 2 件 · 联动轮流触发</h3>'+bonds.map(([n,t],i)=>`<p>${tag(duos[i].map(k=>runes[k]).join(' ＋ '),s?.weaves.includes(i)?'#75ffca':'#c8d8ed')}　<b>${n}</b>　${t}</p>`).join('');
  if(tab===2)part='<h3>军令 · '+(s?.edict?orders[s.edict][0]:'第二章或第五波起')+'</h3>'+orders.slice(1).map(([n,t])=>'<p><b>'+n+'</b>　'+t+'</p>').join('')+'<h3>先锋 · 看红线和落点走位</h3>'+officers.map(([n,t])=>'<p><b>'+n+'</b>　'+t+'</p>').join('')+'<h3>诅咒 · 可在营地净化</h3>'+curses.map(([n,t],i)=>'<p><b>'+(s?.hexes.includes(i)?'已中咒 · ':'')+n+'</b>　'+t+'</p>').join('')+'<h3>战场异变</h3>'+weathers.map(([n,t])=>'<p><b>'+n+'</b>　'+t+'</p>').join('');
  if(tab===4)part=atlas109(s);
  if(tab===3)part=rules+'<h3>九渡 · 最佳战绩</h3><p>'+bands.map((n,i)=>n+' '+(a.stars?.[i]||0)).join('　')+'</p>';
  modal(mast(s?'此行见闻':'九渡图志',s?'图号 '+s.seed+'　·　'+s.total+' 件遗珍　·　'+s.jade+' 星砂':'已发现 '+(a.found?.length||0)+' / 36　·　最佳共鸣 '+(a.bestChain||0)+' 次',35)+tabs+`<div class="mid109">${s?totals(s):''}${part}</div><footer class="foot109">${button('jBack','返回','gold')}</footer>`,'route109 shelf109')
 }
 function atPause(r){
  const s=r.road109;if(!s)return '';
  return `<section class="ledger109"><div>${tag(bands[s.heat])}　<b>${mode===3?'九渡 · '+(s.depth+1)+'/9　图号 '+s.seed:'先锋 '+s.elite+'　试炼 '+(s.wonFork||0)}</b></div>${totals(s)}<small>${s.field?targetText(s,s.field.id)+'　·　':''}${weathers[s.weather||0][1]}　·　护盾 ${Math.ceil(s.protected)}${s.edict?'<br>军令 · '+orders[s.edict].join('　'):''}</small><div>${button('jBook','行囊与敌情')}${button('jCamp','营地 · '+s.jade+' 星砂')}</div></section>`
 }
 function report(r){
  const s=r.road109;if(!s)return '';
  return `<div class="ledger109">${mode===3?'<b>九渡 · '+s.depth+'/9　'+s.renown+' 分　图号 '+s.seed+'</b>':''}${totals(s)}<small>${bands[s.heat]}　先锋 ${s.elite}　${mode===3?'速胜 '+s.hard:'试炼 '+(s.wonFork||0)}　遗珍伤害 ${Math.round(s.procs)}　共鸣 ${s.combo} 次</small></div>`
 }
 function command(cmd,n){
  if(book!=='tide'||!root.open||owner!==account())return;
  if(cmd==='jAtlas'&&run?.paused&&run.road109&&mode===3){journal(4);sheet?.querySelector('.now109')?.scrollIntoView({block:'center'});return}
  if(cmd==='jBook'||cmd==='jTab'){if(!run||run.paused&&!run.done)journal(n||0);return}
  if(!run){
   if(cmd==='jReview'&&mode===3){review();return}
   if(cmd==='jHeat'&&okay(n,4)){
    PROFILE.twins83??={};PROFILE.twins83.storm109=n;saveProfile();
    const b=$('.degree109');if(b)b.textContent='风浪 · '+bands[n]+' ›'
   }
   if(cmd==='jSeed'&&(n===0||n===-1||okay(n,1000000)&&n>=100000))mapCode=n;
   if(cmd==='jCode'){
    const v=$('.seed109 input')?.value;
    if(!/^[1-9][0-9]{5}$/.test(v||'')){$('.seed109 [role=status]').textContent='请输入 100000 至 999999 之间的六位图号';return}
    mapCode=Number(v)
   }
   if(cmd==='jApply'){clearSheet();preview();return}
   menu();return
  }
  if(!run.paused||run.done||!run.road109)return;
  if(cmd==='jCamp'&&(!run.road109.page||run.road109.page.kind==='map')){run.road109.page={kind:'camp',fromMap:!!run.road109.page};present(run);return}
  if(cmd==='jBack'){
   if(run.road109.page)present(run);else{run.paused=false;pause()}
   return
  }
  resolve(run,cmd,n)
 }
 function startJourney(r,saved){
  const s=r.road109;if(!s)return false;
  if(s.page){freeze();render();present(r);return true}
  if(mode===3&&!saved){freeze();roll(r,s,'draft');return true}
  return false
 }

 // High contrast, shape-coded objectives stay legible over the horde.
 function objectiveGlyph(id,color,home=false){
  ctx.save();
  ctx.strokeStyle='#041520';ctx.lineWidth=3.6;ctx.fillStyle=color;ctx.lineJoin='round';
  const segment=(x1,y1,x2,y2,c,w)=>{
   ctx.strokeStyle=c;ctx.lineWidth=w;ctx.beginPath();ctx.moveTo(x1,y1);ctx.lineTo(x2,y2);ctx.stroke()
  };
  if(id===1||id===4){
   path([-6,-22,6,-22,6,-17,14,-11,16,5,9,15,7,18,-7,18,-9,15,-16,5,-14,-11,-6,-17],'#081c2d');
   path([-7,-14,7,-14,13,-8,13,4,7,12,-7,12,-13,4,-13,-8],color);
   for(const k of [-1,1]){
    segment(k*5,-14,k*7,10,'#0c627c',1.8);
    segment(-9,k*11,9,k*11,'#fff7cd',2.1)
   }
   path([0,-9,-4,0,0,8,4,0],'#ffffeb');
   segment(-6,-18,6,-18,color,3);segment(-6,15,6,15,color,3);
   for(let j=-1;j<=1;j++)segment(4*j,17,4*j+2,24-Math.abs(j)*3,color,2)
  }else if(id===5){
   segment(-10,-21,-10,20,'#081828',6);segment(-10,-21,-10,20,color,2.7);
   path([-9,-21,6,-19,20,-15,13,-6,18,5,2,2,-9,1],'#071427');
   path([-8,-18,8,-16,15,-14,10,-6,14,1,-8,-2],color);
   path([2,-14,7,-10,2,-4,-3,-10],'#0f3446');
   if(home)segment(-20,21,0,21,color,4)
  }else if(id===7||id===2||id===9){
   ctx.rotate(run.t*.96);
   for(let i=0;i<4;i++){
    ctx.rotate(TAU/4);
    path([-13,-9,0,-25,13,-9,13,0,0,-9,-13,0],'#07162c');
    path([-11,-8,0,-21,11,-8,11,-5,0,-14,-11,-5],color)
   }
   path([0,-7,7,0,0,7,-7,0],'#fff3c8')
  }else{
   path([0,-17,13,-1,0,17,-13,-1],'#151f35');
   path([0,-13,9,0,0,13,-9,0],color);path([0,-7,4,0,0,7,-4,0],'#fffce0')
  }
  ctx.restore()
 }


 function hud(r){
  const s=r.road109,el=$('.routeMeter109');if(!s||!el)return;
  const f=s.field,sec=f?seconds(r,f):0;
  const stage=mode===3?'渡 '+Math.min(9,s.depth+1)+'/9'+(f&&f.id!==12?' · '+(f.step?'二阵':'一阵'):'')+'　':'';
  const progress=f?(f.id===12?'镇关 '+Math.floor(f.score)+'/'+f.need+' · '+bosses[!f.score&&f.need===2?scene+30:scene]:goals[f.id][2]+' '+Math.min(f.need,Math.floor(f.score))+'/'+f.need+([2,8].includes(f.id)?' 秒':''))+
    '　'+(sec?(mode===3?'速胜 ':'剩余 ')+sec+'s':'增援中'):'';
  const enemy=s.danger?'战意 '+['','Ⅰ','Ⅱ','Ⅲ'][s.danger]:'';
  const text=stage+progress;
  if(mode===3)$('.goal').textContent=text;
  const brief=s.hunt121?bands[s.heat]+' · '+huntText121(s):bands[s.heat]+' · '+(mode!==3&&f?text+' · ':s.until>r.t?s.message+' · ':'')+
    (s.weather?weathers[s.weather][0]+' · ':'')+(s.edict?'令 '+orders[s.edict][0]+' · ':'')+(enemy?enemy+'　':'')+'砂 '+s.jade+'　珍 '+s.total+(s.protected?'　盾 '+Math.ceil(s.protected):'');
  if(el.textContent!==brief)el.textContent=brief;
  el.style.color=s.hunt121?'#ffdaa1':s.until>r.t?s.tint:s.danger>=3?'#ffbf85':'#b7eee0';
  if(mode===3){
   const b=r.enemies.find(b=>b.hp>0&&b.boss),banner=$('.boss84');
   if(!b)banner.hidden=!r.lordQueue;
   else if(b.ward109||b.focus109>r.t)banner.querySelector('span').textContent=bosses[b.i]+'　'+Math.ceil(b.hp/b.max*100)+'% · '+(b.ward109?'护卫 ×'+b.ward109+'　先破盾':'已破盾 · 易伤')
  }
 }
 function label(x,y,txt,col){
  ctx.save();ctx.font='bold 16px '+window.WssLetter.face;ctx.textAlign='center';ctx.textBaseline='middle';
  ctx.strokeStyle='#0d1426';ctx.lineWidth=4;ctx.strokeText(txt,x,y);
  ctx.fillStyle=col;ctx.fillText(txt,x,y);ctx.restore()
 }
 function hoop(p,rad,c,t,qty=1,fill=false){
  ctx.save();ctx.translate(p.x,p.y);ctx.lineWidth=2.3;
  ctx.beginPath();ctx.arc(0,0,rad,0,TAU);
  if(fill){ctx.fillStyle=c+'31';ctx.fill()}
  ctx.strokeStyle=c+'9c';ctx.stroke();
  ctx.rotate(t);
  ctx.strokeStyle=c;
  for(let i=0;i<qty;i++){
   ctx.rotate(TAU/qty);ctx.beginPath();ctx.arc(0,0,rad+4,0,TAU/(qty*2.6));ctx.stroke();
   ctx.fillStyle=c;ctx.beginPath();ctx.moveTo(rad-1,0);ctx.lineTo(rad+3,-4);ctx.lineTo(rad+9,0);ctx.lineTo(rad+3,4);ctx.closePath();ctx.fill()
  }
  ctx.restore()
 }
 function sign(r,p,c,txt,rad){
  if(!p)return;
  const a=angle(r,p),d=dist(r,p);
  hoop(p,rad,c,r.t*.94,4,true);
  if(d>rad+58){
   const h=Math.min(d-rad-12,127);
   ctx.save();ctx.translate(r.x,r.y);ctx.rotate(a);
   ctx.strokeStyle=c+'bb';ctx.lineWidth=2;ctx.setLineDash([4,7]);ctx.beginPath();ctx.moveTo(44,0);ctx.lineTo(h,0);ctx.stroke();ctx.setLineDash([]);
   ctx.translate(h,0);path([-10,-8,10,0,-10,8,-5,0],c);ctx.restore()
  }
  const visible=Math.abs(p.x-r.x)<W*.43&&Math.abs(p.y-r.y)<H*.4;
  const at=visible?p:point(r,a,155);
  if(txt){
   const top=r.y-H*.5+Math.min(200,H*.18);
   label(at.x,Math.max(top,at.y-(visible?rad+15:12)),txt,c)
  }
  if(d>51||r.road109.field.id===4&&d>34){
   ctx.save();ctx.translate(p.x,p.y+Math.sin(r.t*4)*4);
   const f=r.road109.field;
   objectiveGlyph(f.id,c,f.id===5&&f.score>0);ctx.restore()
  }
 }
 function paintHunt121(r,s){
  const h=s.hunt121,left=Math.max(0,h.end-r.t),q=Math.min(1,left/(h.end-h.start));
  const green='#76ffdc',red='#ff8059',ink='#142039',near=huntZone121(s,r);
  ctx.save();ctx.translate(h.x,h.y);ctx.rotate(h.a);
  ctx.fillStyle='rgba(236,54,28,'+(.105+.14*(1-q))+')';
  ctx.lineCap='round';ctx.lineJoin='round';ctx.strokeStyle=red;ctx.lineWidth=3;
  if(s.heat===1){
   ctx.beginPath();ctx.rect(-reach121,-lane121,reach121*2,lane121*2);ctx.fill();ctx.stroke();
   for(const k of [-1,1]){
    ctx.setLineDash([18,12]);ctx.lineDashOffset=q*80;
    const y=k*lane121*q;
    ctx.beginPath();ctx.moveTo(-reach121,y);ctx.lineTo(reach121,y);ctx.stroke();
    ctx.setLineDash([]);ctx.fillStyle=green;
    for(let x=-315;x<=315;x+=105)path([x-11,k*75,x,k*83,x+11,k*75,x,k*93],green)
   }
  }else{
   const a=span121(s);
   ctx.beginPath();ctx.arc(0,0,outer121,a,TAU-a);
   ctx.arc(0,0,inner121,-a,a);ctx.closePath();ctx.fill();ctx.stroke();
   ctx.beginPath();ctx.arc(0,0,outer121,-a,a);ctx.arc(0,0,inner121,a,-a,true);ctx.closePath();
   ctx.fillStyle='rgba(35,226,187,.22)';ctx.fill();ctx.lineWidth=4;ctx.strokeStyle=green;ctx.stroke();
   ctx.beginPath();ctx.arc(0,0,inner121+(outer121-inner121)*q,a,TAU-a);ctx.strokeStyle=red;ctx.lineWidth=2;ctx.stroke();
   for(let i=0;i<4;i++){
    const x=54+42*i;
    path([x,-12,x+9,0,x,12,x+8,12,x+18,0,x+8,-12],green)
   }
  }
  ctx.restore();
  // 到计时结束才判定。处于危险区时在角色脚下补一支方向箭头，窄屏也能辨向。
  const a=s.heat===1?h.a+Math.PI*.5*(Math.sin(angle(h,r)-h.a)<0?-1:1):angle(r,point(h,h.a,105));
  if(near===1){
   ctx.save();ctx.translate(r.x,r.y);ctx.rotate(a);ctx.fillStyle=ink;
   path([37,-15,64,0,37,15,41,0],ink);path([41,-10,59,0,41,10,45,0],green);ctx.restore()
  }
  const x=r.x,y=r.y-60;
  ctx.save();ctx.lineWidth=4;ctx.beginPath();ctx.arc(x-35,y,9,0,TAU);ctx.strokeStyle=ink;ctx.stroke();
  ctx.beginPath();ctx.arc(x-35,y,9,-Math.PI/2,TAU*q-Math.PI/2);ctx.strokeStyle=near===1?red:green;ctx.lineWidth=3;ctx.stroke();ctx.restore();
  label(x+8,y,(near===1?(s.heat===1?'横移':'突围'):'安全')+' '+left.toFixed(1),near===1?'#ffcc91':green)
 }
 function paint(r){
  const s=r.road109;if(!s)return;
  const f=s.field;
  ctx.save();
  const active=s.pulses.length;
  for(let i=Math.max(0,active-(light91||r.eco90?5:10));i<active;i++){
   const v=s.pulses[i];if(v.begin>r.t)continue;
   ctx.globalAlpha=Math.min(.74,(v.end-r.t)*3);hoop(v,v.radius,colours[v.k],r.t*1.5,3,true)
  }
  ctx.globalAlpha=1;
  if(s.protected>0)hoop(r,43,'#8bffcf',r.t*.75,3);
  if(s.items[32]){
   for(let i=0;i<s.items[32];i++){
    const p=point(r,r.t*2+i*Math.PI,76);
    ctx.save();ctx.translate(p.x,p.y);ctx.rotate(r.t*2+i*Math.PI);
    path([-3,-9,-10,-17,0,-13,10,-17,7,-6,13,3,0,16,-12,4,-4,-1],'#acffeb');
    path([-8,-7,0,2,9,-7,5,4,-4,4],'#184d54');
    ctx.restore()
   }
  }
  // Draw telegraphs above the mob sprites. Ground marks must not disappear
  // when a 500-unit wave crosses a target or the performance preset changes.
  for(const b of r.enemies){
   if(b.hp<=0)continue;
   if(s.edict&&(b.ace109||b.boss||b.standard89||b.lord99||b.barrier109||b.harrier109))commandMark(r,b,s);
   if(!b.ace109)continue;
   const k=b.ace109-1,x=b.x,y=b.y,alert=b.tell109>r.t;
   if(!alert&&Math.abs(x-r.x)>W*.5+64)continue;
   const tint=alert?'#ff7557':b.marked109?'#ffd478':k===3?'#8cffc3':'#ffbb80';
   if(k===0&&!(b.wind85>0)&&!(b.charge>0))hoop(b,122,'#f9af69',r.t/2,5);
   if(alert){
    if([0,1,4].includes(k)){
     ctx.save();ctx.translate(x,y);ctx.rotate(b.aim);
     const length=k===1?406:192,w=k===1?18:23;
     ctx.fillStyle='#fc5e3738';ctx.fillRect(0,-w,length,w*2);ctx.strokeStyle='#ffb669';ctx.lineWidth=2;
     ctx.setLineDash([9,6]);ctx.beginPath();ctx.moveTo(0,0);ctx.lineTo(length,0);ctx.stroke();ctx.restore()
    }else hoop(b,k===3?156:34,k===3?'#8affe1':tint,-r.t*4,5);
   }
   hoop(b,28,tint,r.t,3);
   ctx.fillStyle='#160d22';ctx.fillRect(x-24,y-43,48,6);ctx.fillStyle=tint;ctx.fillRect(x-23,y-42,46*b.hp/b.max,4);
   label(x,y-54,(b.guard109?'护卫 · ':b.marked109?'◆ ':'')+officers[k][0],tint)
  }
  if(f){
   if(f.id===12){
    const boss=r.enemies.find(e=>e.hp>0&&e.boss);
    if(boss?.ward109)hoop(boss,57,'#8bd2ff',-r.t,6,true);
    if(boss?.ward109)for(const guard of r.enemies)if(guard.hp>0&&guard.guard109){
     ctx.strokeStyle='#bfe4ff';ctx.lineWidth=2.5;ctx.setLineDash([12,5]);ctx.beginPath();ctx.moveTo(boss.x,boss.y);ctx.lineTo(guard.x,guard.y);ctx.stroke();ctx.setLineDash([]);
     if(dist(r,guard)>116)sign(r,guard,'#ffc583','',33)
    }
   }
   if(f.target){
    const txt=f.id===4?(dist(f.target,r)<121?'护送中':'靠近青灯'):f.id===5?(f.score===0?'取旗':'回营'):f.id===7?'封印 '+Math.floor(f.ring/1.6*100)+'%':f.id===9?'穿过风眼':f.id===2?'守阵':'燃灯';
    if(f.id===7||f.id===2){
     const ratio=f.id===7?f.ring/1.6:f.score/f.need;
     ctx.beginPath();ctx.arc(f.target.x,f.target.y,f.id===7?61:84,-Math.PI*.5,TAU*ratio-Math.PI*.5);
     ctx.strokeStyle='#fff7a6';ctx.lineWidth=5;ctx.stroke()
    }
    if(f.id===4){
     ctx.strokeStyle='#96ffeba8';ctx.lineWidth=3;ctx.beginPath();ctx.moveTo(f.target.x,f.target.y);ctx.lineTo(f.dest.x,f.dest.y);ctx.stroke();hoop(f.dest,22,'#aaffdd',r.t,4)
    }
    sign(r,f.target,f.id===4||f.id===5&&f.score?'#8fffe6':'#ffe386',txt,f.id===4?121:f.id===2?89:f.id===7?66:f.id===9?49:42)
   }
   if(f.id===3||f.id===11){const b=r.enemies.find(b=>b.hp>0&&b.marked109);if(b&&dist(b,r)>105)sign(r,b,'#ffba7f','',36)}
  }
  ctx.restore();if(s.hunt121)paintHunt121(r,s)
 }
 return {init,valid,scale,enlist,reinforce,wave,captain,march,defend,counter,adjust,impact,attack,down,action,collect,tick,post,book:recordJourney,previewInfo,rules,
   atPause,report,command,startJourney,hud,paint,tier,name:()=>bands[tier()],node,lanes,goals,officers,orders,oaths,schools,loot,bonds,events,task,formation,
   dot(r,b){if(b.burn109>r.t&&r.t>=b.dot109){b.dot109=r.t+.42;hit(r,b,.51,4)}}}
})();

const tideFront=[];
function render(){
 const r=run;if(!r)return;
 if(r.ui<=0)meter();
 ctx.clearRect(0,0,W,H);ctx.save();const left=r.x-W/2,top=r.y-H/2;
 ctx.translate(-left,-top);
 WSSLand88.ground(ctx,left,top,W,H,scene,decor);
 // World-anchored dust and ink rings keep movement legible beneath the fixed panorama.
 if(!light91&&!document.body.classList.contains('perf-eco')&&!(r.landAt91>r.t)){
   r.landAt91=r.t+(touch125?.085:.014);
   const u=r.x/23,v=r.y/23;
   canvas.parentNode.style.setProperty('--px',(Math.sin(u*.026)*19).toFixed(2)+'px');
   canvas.parentNode.style.setProperty('--py',(Math.sin(v*.026)*14).toFixed(2)+'px');
 }
 lacquer101.ground(r,left,top);
 terrain92.draw(ctx,r,W,H);theatre94.scars(r);skyPaint(r);paintRunes99(r);beacon(r);fieldArt88(r);if(mode===0)flagsOnMap89(r);
 for(const o of r.orbs){
  if(Math.abs(o.x-r.x)<W/2+35&&Math.abs(o.y-r.y)<H/2+35)gemArt90(o,r.t);
 }
 for(const p of r.zones){
  if(p.w)WSSVolley.zone(ctx,p,r.t);
 }
 theatre94.draw(r,true);
 tideFront.length=0;
 for(const b of r.enemies){
  if(b.hp<=0)continue;
  if(Math.abs(r.x-b.x)<W/2+64&&Math.abs(r.y-b.y)<H/2+64){
   if(b.boss||b.ace109||b.lord99||b.standard89||b.wind85>0)tideFront.push(b);else sprite(b)
  }
  if(b.boss&&(Math.abs(r.x-b.x)>W/2-30||Math.abs(r.y-b.y)>H/2-30)){
   ctx.save();ctx.translate(r.x,r.y);ctx.rotate(angle(r,b));ctx.translate(Math.min(W,H)*.33,0);path([0,-10,20,0,0,10],'#ffab63');ctx.restore();
  }
 }
 for(const z of r.zones)if(!z.w)WSSVolley.zone(ctx,z,r.t);
 for(const b of tideFront)if(!b.boss){sprite(b);if(b.lord99)skyCrest(b,r)}
 for(const b of tideFront)if(b.boss)sprite(b);
 Journey109.paint(r);
 for(const s of r.shots)if(Math.abs(s.x-r.x)<W/2+120&&Math.abs(s.y-r.y)<H/2+120)projectile(s);
 player(r);for(const f of r.fx)if(!(touch125&&light91&&['puff90','burst','impact92'].includes(f.kind))&&Math.abs(f.x-r.x)<W/2+f.size*2+80&&Math.abs(f.y-r.y)<H/2+f.size*2+80)effect(f);
 theatre94.draw(r,false);
 WSSVolley.enemies(ctx,r,W,H,light91||r.eco90);
 ctx.restore();
 cameo90(r);
 const s=r.stick;if(s){circle(s.x,s.y,56,'#10243866');circle(s.x,s.y,56,'#ffedca99',2);circle(s.x+45*s.dx,s.y+45*s.dy,22,'#fff0c7d9')}
}

})();

// 寰宇绝品 · 2177
