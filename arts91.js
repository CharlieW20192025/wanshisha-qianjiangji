// 编号由阵形、术式和节拍组成。局内仅保存已学会的技能。
window.Arts91=(()=>{
const aims='近卫 远征 斩将 破阵 补刀 迎锋 随行 断后 星轨 游龙 左翼 右翼 逐风 猎影 捕快 拔旗 伏击 破冰 蚀骨 围城'.split(' ');
const rules=['最近','最远','优先首领','生命最高','残血优先','面朝方向','移动方向','身后','顺时针扫射','逆时针扫射','左侧','右侧','速度最快','速度最慢','蓄力者优先','旗卫优先','未受伤优先','冻结者优先','中毒者优先','距自身约 180'];
const types='惊雷 冰牢 蚀雾 震退 回流 斩决 破晓 镇妖 连锁 燃爆 还春 凝气 轻身 铁壁 摘星 飞渡 蓄势 归元 消弹 逆鳞 断浪 压阵 同心 破盾 烽火'.split(' ');
const desc=['重击','冻结','持续毒伤','推开','聚拢','按已损生命增伤','对满血增伤','精英增伤','跳至近敌','范围爆破','治疗','绝技充能','战技减冷却','短暂无敌','吸取经验','闪身减冷却','补战技命中','绝技减冷却','清除附近敌弹','低血反击','击退并冰冻','中毒并减速','按附近敌数增伤','按当前生命增伤','每三次引爆'];
const beats='急雨 双响 三叠 流火 潮汐 守望 乘风 破军 月蚀 天鼓'.split(' ');
const tempo=['快速单发','间隔 0.3 秒双发','间隔 0.4 秒三发','每次加速，五次重置','强弱交替','静止增幅 60%','移动增幅 50%','首领在场增幅 70%','半血以下加倍','慢速重击'];
function spec(id,lv=1){
 const a=Math.floor(id/250),b=Math.floor(id/10)%25,c=id%10;
 const cd=+(([3,6,9,6,5,5,5,6,6,10][c]+(b>=10&&b<=18?2:0))*(1-.06*(lv-1))*.7).toFixed(2);
 return {a,b,c,cd,name:aims[a]+' · '+types[b]+' · '+beats[c],detail:rules[a]+' / '+desc[b]+' / '+tempo[c],power:1+.35*(lv-1)}
}
function init(r){
 r.learn91??=[];
 r.points91??=Math.floor(r.level/3);
}
function train(r,id){
 if(!r.points91||!Number.isInteger(id)||id<0||id>=5000)return;
 let s=r.learn91.find(x=>x.id===id);
 if(!s){
  if(r.learn91.length>=8)return;
  s={id,lv:0,next:r.t+.25,times:0,echo:0};r.learn91.push(s)
 }
 if(s.lv>=5)return;
 s.lv++;r.points91--;s.next=Math.min(s.next,r.t+spec(id,s.lv).cd);return true;
}
// 每三个等级触发一次。优先给一个可升阶的已学项，另两个位置给不同术式。
function offer(r,random){
 const picks=[],known=r.learn91.filter(x=>x.lv<5).map(x=>x.id);
 function take(pool){
  const id=pool.splice(Math.floor(random()*pool.length),1)[0];
  picks.push(id)
 }
 if(known.length)take(known);
 if(r.learn91.length<8){
  for(let j=0;j<48&&picks.length<3;j++){
   const id=Math.floor(random()*5000);
   if(!picks.some(x=>Math.floor(x/10)%25===Math.floor(id/10)%25)&&!r.learn91.some(x=>x.id===id))picks.push(id)
  }
 }
 while(known.length&&picks.length<3)take(known);
 return picks
}
function choice(r,button){
 return '<div class="row label"><h2>千机术 · '+r.level+' 级</h2><b>可用 '+r.points91+' 点</b></div>'+
 '<small>选择一门自动施放的技能 · 已学 '+r.learn91.length+'/8 · 下次 '+(r.level+3)+' 级</small>'+
 '<div class="picks">'+r.offer91.map((id,index)=>{
   const lv=r.learn91.find(s=>s.id===id)?.lv||0;
   const w=spec(id,lv+1);
   return button('select91:'+index,'<i class="sigil91" style="--h:'+w.b*14+'">'+types[w.b][0]+'</i><div><b>'+w.name+'</b><small>'+w.detail+'</small><small>'+(lv?'Lv.'+lv+' → '+(lv+1)+' · 威力 +35%':'新技能 · 1 点')+' · '+w.cd+' 秒</small></div>','rank'+(lv||2))
 }).join('')+'</div>'+button('later91','稍后加点 · 点数保留','wide')
}
function panel(r,page,button){
 const pageId=Math.max(0,Math.min(499,page)),a=Math.floor(pageId/25),b=pageId%25;
 const group=(arr,fn,active)=>arr.map((name,i)=>button('arts91:'+fn(i),name,i===active?'on':'')).join('');
 return '<div class="row label"><h2>千机术 · '+r.points91+' 点</h2>'+button('back91','返回暂停')+'</div>'+
 '<p>3 级起每 3 级获得 1 点，可在三选一时存点。最多同时修习 8 门，每门 5 级。每级威力 +35% 初值、周期 −6% 初值。随战斗计时自动施放，续战保留。</p>'+
 '<div class="slots85">'+r.learn91.map(s=>button('arts91:'+Math.floor(s.id/10),spec(s.id).name+'  Lv.'+s.lv+' · '+Math.max(0,s.next-r.t).toFixed(1)+'秒')).join('')+'</div>'+
 '<small>选目标 · '+rules[a]+'</small><div class="slots85">'+group(aims,i=>25*i+b,a)+'</div><small>选术式 · '+desc[b]+'</small><div class="slots85">'+group(types,i=>25*a+i,b)+'</div>'+
 '<div class="picks">'+Array.from({length:10},(_,i)=>{
  const id=pageId*10+i,l=r.learn91.find(x=>x.id===id)?.lv||0,w=spec(id,l||1);
  return button('learn91:'+id,'<div><b>'+w.name+'　'+(l?'Lv.'+l:'学习')+'</b><small>'+w.detail+' · '+w.cd+' 秒 · '+(l===5?'已满级':'消耗 1 点')+'</small></div>','rank3',!r.points91||l===5||!l&&r.learn91.length>=8)
 }).join('')+'</div>'
}
function tick(r,{damage,fx,dist,angle,point,probe}){
 for(const s of r.learn91){
  if(r.t<s.next)continue;
  const {a,b,c,cd,power,name}=spec(s.id,s.lv);
  const start=!s.echo;
  if(start){
   s.times++;s.echo=c===1?2:c===2?3:1;
   s.ready=r.t+cd*(c===3?1-.12*((s.times-1)%5):1)
  }
  s.next=--s.echo?r.t+(c===1?.3:.4):s.ready;
  const scale=power*([.8,.78,.7,1,s.times%2?1.65:.55,!r.moving?1.6:1,r.moving?1.5:1,r.enemies.some(x=>x.boss)?1.7:1,r.hp<r.max/2?2:1,2.35][c]);
  const far=r.dir,dir=[r.aim??r.dir,far,far+Math.PI,r.t,-r.t,far-1.57,far+1.57];
  const score=t=>{
   const d=dist(t,r);
   if(a>=5&&a<=11)return Math.cos(angle(r,t)-dir[a-5])*600-d;
   switch(a){
    case 1:return d;
    case 2:return (t.boss?2000:0)-d;
    case 3:return t.hp;
    case 4:return -t.hp;
    case 12:return t.speed;
    case 13:return -t.speed;
    case 14:return (t.wind85>0||t.charge>0?1000:0)-d;
    case 15:return (t.standard89?1000:0)-d;
    case 16:return (t.hp===t.max?1000:0)-d;
    case 17:return (t.freeze>0?1000:0)-d;
    case 18:return (t.acid>0?1000:0)-d;
    case 19:return -Math.abs(d-180);
    default:return -d
   }
  };
  let best=-Infinity,t;
  for(const e of r.enemies)if(e.hp>0&&dist(e,r)<620){
   const value=score(e);if(value>best){best=value;t=e}
  }
  if(!t){s.next=r.t+.5;if(start)s.times--;s.echo=0;continue}
  const color=['#7afaff','#e7a1ff','#ffcc66','#66ffaf'][a%4];
  fx('beam',r,color,dist(r,t),.18,angle(r,t));
  if(!r.eco90)fx('num',t,color,14,.48,0,{text:name.split(' · ')[1]});
  let n=(30+r.level*1.4)*scale*r.power;
  const freeze=()=>t.freeze=Math.max(t.freeze,t.boss?.12:Math.min(2,.85*scale));
  const poison=()=>{t.acid=2;t.poison=Math.max(t.poison||0,n*.52)};
  function shift(sign){
    if(t.boss||t.standard89)return;
    Object.assign(t,point(t,angle(r,t),sign*Math.min(95,45*scale,sign<0?Math.max(0,dist(t,r)-52):95)));probe(t,t.rad,true)
  }
  const splash=b===9||b===24&&s.times%3===0;
  switch(b){
   case 0:n*=1.85;break;
   case 1:freeze();break;
   case 2:poison();break;
   case 3:shift(1);break;
   case 4:shift(-1);break;
   case 5:n*=1+2*(1-t.hp/t.max);break;
   case 6:if(t.hp===t.max)n*=2.5;break;
   case 7:if(t.boss||t.standard89)n*=2.8;break;
   case 8:{
    const other=r.enemies.find(x=>x!==t&&x.hp>0&&dist(x,t)<200);
    if(other){fx('beam',t,color,dist(t,other),.18,angle(t,other));damage(other,n,true)}
    break
   }
   case 10:r.hp=Math.min(r.max,r.hp+4*scale);break;
   case 11:r.charge=Math.min(100,r.charge+8*scale);break;
   case 12:r.qTime=Math.max(r.t,r.qTime-2*scale);break;
   case 13:r.inv=Math.max(r.inv,Math.min(1.8,.46*scale));break;
   case 14:for(const o of r.orbs)if(dist(o,t)<175*scale)o.pull=true;break;
   case 15:r.cool=Math.max(0,r.cool-3*scale);break;
   case 16:r.qHits=Math.min(3,r.qHits+Math.ceil(scale));break;
   case 17:r.eTime=Math.max(r.t,r.eTime-2*scale);break;
   case 18:for(const x of r.bullets)if(dist(x,t)<125*scale)x.life=0;break;
   case 19:if(r.hp<r.max*.4)n*=3;break;
   case 20:shift(1);freeze();break;
   case 21:poison();freeze();break;
   case 22:n*=1+Math.min(2,r.enemies.filter(x=>dist(t,x)<100).length*.14);break;
   case 23:n*=1+r.hp/r.max;break;
   case 24:if(splash)n*=2.2;break;
  }
  if(splash){
   fx('burst',t,color,94);
   for(const e of r.enemies)if(e!==t&&dist(t,e)<94)damage(e,n*.62,true)
  }
  damage(t,n,true)
 }
}
return {choice,offer,init,train,panel,tick,spec}
})();
