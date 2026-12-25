/* 万史杀 · 星门防线 | 48 星区关卡、镜像航线与无尽舰潮 */
(()=>{
'use strict';
const COUNT=10368,PI=Math.PI,TAU=PI*2,clamp=(x,a,b)=>Math.max(a,Math.min(b,x)),mix=(a,b,k)=>a+(b-a)*k;
const hash=x=>{x=Math.imul(x^x>>>16,0x7feb352d);x=Math.imul(x^x>>>15,0x846ca68b);return (x^x>>>16)>>>0};
const pad=(n,d=2)=>String(n).padStart(d,'0'),category=['防御塔','友军兵种','敌军'],prefix=['T','F','E'];
const palettes=['#68eeff','#ffb567','#b79aff','#76ffb2','#ff759f','#8eb3ff','#ffe584','#5be3d5','#ffa07b','#e580ff','#98e671','#f2f6ff'];
// 基型、基础攻击或船体、攻击周期或速度、射程或装甲、造价或星门伤害、专长。
const chassis=[
[['脉冲塔',16,.4,157,65,'连续锁定同一目标逐次增伤，最高 45%'],['轨道炮',91,1.88,231,115,'直线贯穿后方目标'],['星爆井',48,1.36,174,105,'冲击波覆盖半径 60'],['引力锚',14,.67,148,80,'引力场持续牵制范围内敌军'],['电弧塔',29,.86,151,95,'向邻近两艘敌舰跳跃放电'],['蜂巢阵',15,.64,141,90,'齐射最多三艘敌舰'],['熔炉',10,.22,117,80,'附着高温引燃船体'],['曙光台',18,.68,177,95,'范围内其他单位火力提高 21%'],['湮灭棱镜',131,2.6,275,145,'攻击首领和精锐时增伤 65%'],['磁暴环',27,1.13,119,110,'同时扫过射程内所有敌舰'],['破城桩',45,1.08,162,100,'击碎装甲并施加破绽'],['采晶阵',19,.73,153,90,'守完一波额外采收 18 晶矿']],
[['截击机',13,.43,114,75,'贴身连射，追击时加速'],['重巡舰',59,1.5,133,110,'对装甲舰伤害提高 65%'],['轰炸机',35,1.2,131,95,'投掷集束弹轰炸邻舰'],['护航艇',14,.57,124,90,'近距离拦截，额外减速'],['雷矛艇',25,.95,140,90,'雷矛跳向相邻敌舰'],['无人机群',12,.66,113,90,'三机编队分头射击'],['焚风舰',8,.24,92,80,'近距离喷射等离子火焰'],['领航舰',18,.76,140,95,'机体附近友军火力提高 21%'],['游猎舰',67,1.69,178,115,'优先打击大型目标，精锐增伤 65%'],['涡旋舰',19,1,98,115,'全向脉冲攻击周围所有目标'],['破盾艇',34,.95,127,100,'命中剥离护盾，施加破绽'],['打捞舰',17,.8,127,85,'每波结算回收 18 晶矿']],
[['斥候',76,73,.03,1,'低于半血后加速'],['甲虫',162,43,.31,2,'正面复合装甲'],['群蜂',49,93,0,1,'体积小，抵抗溅射'],['隐翼',91,63,.06,1,'周期隐形，近处可索敌'],['护盾舰',111,51,.07,2,'自带额外力场盾'],['孵化舰',140,44,.12,2,'阵亡分裂为两艘幼舰'],['修复舰',117,54,.07,2,'持续修复相邻船体'],['跃迁舰',77,55,.04,1,'周期向前短距跃迁'],['干扰舰',100,49,.05,2,'降低周边防线攻速'],['突击舰',96,72,.12,2,'冲撞星门时额外损伤'],['母舰',225,36,.19,3,'持续为同伴补盾'],['歼星舰',290,31,.24,4,'巨型船体降低减速效果']]];
const weapon=[
 ['光矛','聚焦目标，单体伤害 +26%'],['燃星','附加持续 2.6 秒的灼烧'],['霜束','降低航速 36%，持续 1.6 秒'],['裂甲','忽略装甲并削减护甲'],['雷网','向附近两艘舰艇传导 32% 伤害'],['虚空','额外造成当前船体百分比伤害'],['磁轨','对护盾造成 2.4 倍伤害'],['震波','命中产生 46 半径爆炸'],['蚀光','使目标受到的伤害增加 23%'],['追魂','目标船体低于 35% 时伤害翻倍'],['星砂','对未受损船体的首击伤害 +95%'],['禁锢','每 5 次攻击造成短暂定身']];
const tactical=[['猎首','锁定最靠近星门的敌人，伤害 +9%'],['斩将','锁定船体上限最高者，对精锐增伤'],['补刀','追击残血敌人，低血时增伤'],['就近','攻击最近目标，近距离增伤'],['拦截','优先打击高速舰，对快舰增伤'],['破阵','优先攻击护盾最厚的船，强化破盾'],['封锁','优先攻击后队，伤害 +17%'],['狙击','锁定最远目标，远距离增伤'],['群猎','优先攻击密集编队，附近敌军越多伤害越高']];
const moduleList=[['增幅','攻击 +23%'],['疾射','攻击间隔缩短 19%'],['鹰眼','射程 +30%'],['节能','造价与升级费降低 20%'],['过载','每第 4 次开火伤害翻倍'],['余震','主目标周围附加 27% 溅射'],['汲取','每次击杀多获 2 晶矿'],['灼核','命中附加灼烧']];
const hull=[['玄铁','装甲 +16%'],['蓝晶','额外 45% 护盾'],['赤潮','船体 +29%'],['白矮','免疫灼烧'],['折光','承受的溅射伤害减半'],['中子','减速效果减半'],['反应','第一次受击减伤 85%'],['幽能','每秒修复 2% 船体'],['棱彩','受到光矛与裂甲伤害降低 35%'],['薄翼','速度 +24%，船体 −12%'],['屏障','每 5 秒重新充盾'],['共振','附近有同伴时减伤 20%']];
const behavior=[['巡猎','匀速推进，船体 +9%'],['突进','每 4 秒短暂加速'],['蛰伏','前慢后快，航程过半加速'],['闪击','头 3 秒以 1.65 倍航速冲锋'],['铁壁','前半段额外减伤 30%'],['背水','船体低于 40% 时增加减伤'],['曲速','每 6 秒相位跳跃'],['鼓舞','周围同伴获得加速'],['诱饵','间歇隐匿，减少被锁定机会']];
const strain=[['尖刺','造成额外 1 点星门损伤'],['稳定','船体 +18%'],['增推','速度 +15%'],['石肤','装甲 +10%'],['孢子','死亡时产生一艘幼舰'],['脉冲','发出短程干扰，压低防线射速'],['反磁','免疫定身'],['充能','带有额外 25% 护盾']];
const axes=k=>[chassis[k],k===2?hull:weapon,k===2?behavior:tactical,k===2?strain:moduleList];
const code=(b,w,a,m)=>((b*12+w)*9+a)*8+m,parts=id=>[Math.floor(id/864),Math.floor(id/72)%12,Math.floor(id/8)%9,id%8];
const cache=[new Map(),new Map(),new Map()];
function model(k,id){
 const c=cache[k];if(c.has(id))return c.get(id);
 const [b,w,a,m]=parts(id),[base,W,A,M]=axes(k),[type,p,s,r,cost,special]=base[b];
 let v={id,k,b,w,a,m,type,special,ref:prefix[k]+pad(id+1,5),short:W[w][0]+type,name:W[w][0]+type+' · '+A[a][0]+M[m][0],text:[special,W[w][1],A[a][1],M[m][1]],color:palettes[w]};
 if(k===2)Object.assign(v,{hp:Math.round(p*(w===2?1.29:w===9?.88:1)*(a===0?1.09:1)*(m===1?1.18:1)),spd:s*(w===9?1.24:1)*(m===2?1.15:1),armor:r+(w===0?.16:0)+(m===3?.1:0),shield:(b===4?.65:0)+(w===1?.45:0)+(m===7?.25:0),leak:cost+(b===9?1:0)+(m===0?1:0)});
 else Object.assign(v,{power:p*(m===0?1.23:1),delay:s*(m===1?.81:1),range:Math.round(r*(m===2?1.30:1)),cost:Math.round(cost*(m===3?.8:1))});
 if(c.size>512)c.clear();c.set(id,v);return v
}
const defaults=[code(0,0,0,3),code(2,1,8,0),code(3,2,4,2),code(4,4,0,1),code(0,3,0,4),code(2,7,1,5)];
const sectors=['天鹅座外环','赤沙脉冲星','翡翠星云','幽光断层','霜蓝双星','碎日矿带','极夜航道','白鲸星港','虹膜之眼','失落船坞','暗物质海','终末星门'];
const fronts=['前哨','拦截','双线','决战'];
const colors=['#5496ff','#ff7251','#01d59d','#ba78ff','#58dfff','#ffa541','#7973ff','#619ef6','#ff6388','#00c8bd','#a963fa','#ff525e'];
const paths=[
 [[-25,151],[218,151],[218,390],[488,390],[488,159],[755,159],[755,330],[947,330]],
 [[-25,321],[162,321],[275,127],[458,127],[562,395],[760,395],[818,244],[947,244]],
 [[-25,170],[298,170],[298,390],[618,390],[618,151],[822,151],[822,286],[947,286]],
 [[-25,385],[180,385],[252,147],[432,147],[526,382],[692,382],[798,235],[947,235]],
 [[-25,232],[160,232],[160,403],[405,403],[405,125],[669,125],[669,355],[843,355],[947,251]],
 [[-25,123],[205,123],[347,354],[524,354],[661,135],[785,135],[824,300],[947,300]]
];
function route(nodes){
 let p=[],len=0;
 function add(v){let prev=p.at(-1);if(prev)len+=Math.hypot(v[0]-prev[0],v[1]-prev[1]);p.push([...v,len])}
 add(nodes[0]);
 for(let i=1;i<nodes.length-1;i++){
  let [x,y]=nodes[i],edge=([a,b])=>{const f=Math.min(.32,45/Math.hypot(a-x,b-y));return [mix(x,a,f),mix(y,b,f)]},l=edge(nodes[i-1]),r=edge(nodes[i+1]);add(l);
  for(let j=1;j<=8;j++){let u=j/8;add([mix(mix(l[0],x,u),mix(x,r[0],u),u),mix(mix(l[1],y,u),mix(y,r[1],u),u)])}
 }
 add(nodes.at(-1));
 const lut=[];let j=1;for(let d=0;d<=Math.ceil(len);d++){
  while(j<p.length-1&&p[j][2]<d)j++;const a=p[j-1],b=p[j],f=(d-a[2])/(b[2]-a[2]||1);lut.push({x:mix(a[0],b[0],f),y:mix(a[1],b[1],f),r:Math.atan2(b[1]-a[1],b[0]-a[0])})
 }
 return {p,len,lut}
}
function mapFor(level){
 const sector=level>>2,sub=level%4;
 let src=paths[(sector*5+sub)%6].map(([x,y],i,arr)=>[x+(i&&i<arr.length-1?Math.sin(level*.68+i)*12:0),(sector%2?540-y:y)+Math.sin(level*1.47)*16]);
 const roads=[route(src)];
 if(sub>=2)roads.push(route(src.map(([x,y],i)=>[x,i>=src.length-2?y:540-y])));
 let pads=[];
 const gap=(x,y)=>{let g=1e5;for(const r of roads)for(let i=0;i<r.lut.length;i+=9){let p=r.lut[i];g=Math.min(g,(p.x-x)**2+(p.y-y)**2)}return Math.sqrt(g)};
 const candidates=[];
 for(let x=87;x<877;x+=26)for(let y=86;y<=464;y+=25){let d=gap(x,y);if(d>52&&d<120)candidates.push({x,y,score:Math.abs(d-76)+hash(x+y*9+level)%31})}
 for(const a of candidates.sort((a,b)=>a.score-b.score))if(pads.length<14&&pads.every(p=>Math.hypot(a.x-p.x,a.y-p.y)>129))pads.push(a);
 pads.sort((a,b)=>a.x-b.x);
 return {roads,pads,sector,sub,name:sectors[sector]+' · '+fronts[sub],color:colors[sector],waves:6+sub+Math.floor(sector/4)}
}
const dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
const commands=[['超频','全军射速 +20%'],['棱镜','全军射程 +16%'],['裂变','所有单位伤害 +21%'],['补给','获得 130 晶矿'],['复原','星门修复 7 点'],['冰环','敌军基础航速降低 13%'],['跃击','轨道炮冷却缩短 25%'],['破军','对首领的伤害 +50%'],['造舰','友军兵种伤害 +45%']];
const newProfile=()=>({deck:defaults.slice(),fav:[[],[],[]],stars:{},best:0,coins:0,tech:[0,0,0],sound:true,run:null});
function game(meta,level=0,mode=0,custom=0){
 return {deck:meta.deck.slice(),level,mode,custom,seed:hash(11+level*303+mode+(mode===1?Date.now():0)),time:0,speed:1,gold:(mode===2?9999:270)+meta.tech[0]*14,life:20+meta.tech[1]*2,maxLife:20+meta.tech[1]*2,wave:0,kills:0,boost:meta.tech[2]*.04,phase:'plan',perks:Array(9).fill(0),units:[],enemies:[],queue:[],timer:0,cd:0,uid:1,chosen:0,choice:[],}
}
function wavePlan(g,w){
 const trial=g.mode===2,level=g.level,last=6+level%4+Math.floor(level/16),boss=g.mode===0?w===last:w%5===0;
 const n=Math.min(56,5+w*2+Math.floor(level/6)),arr=[];
 for(let i=0;i<n;i++){
  const big=boss&&i===n-1,r=hash(g.seed+Math.imul(w,49231)+(i%4===0?1:w>3&&i%4===2?2:0));
  let id=trial?g.custom:level===0&&w<=2&&g.mode===0?code(w===1?0:2,2,0,1):code(big?11:w<4?[0,1,2,3,4,7,9][r%7]:r%12,(r>>>7)%12,(r>>>11)%9,(r>>>17)%8);
  arr.push({id,big,elite:!big&&w>=3&&i%8===7,lane:i%2})
 }return arr
}
function spawn(g,map,item){
 const m=model(2,item.id),wave=g.wave,rank=item.big?3.8:item.elite?1.55:1;
 const factor=(.76+.115*wave+.011*wave*wave)*(1+.025*g.level)*(g.mode===1?Math.pow(1.055,Math.max(0,wave-9)):1);
 const hp=Math.ceil(m.hp*rank*factor),lane=item.lane%map.roads.length;
 const e={id:item.id,uid:g.uid++,lane,big:item.big,elite:item.elite,hp,max:hp,shield:Math.round(hp*m.shield),armor:m.armor,d:0,age:0,spd:m.spd*(item.big?.73:1)*(1+Math.min(.4,g.level*.006+wave*.009)),slow:0,freeze:0,vuln:0,fire:0,dot:0,slowPower:0,child:false,...map.roads[lane].lut[0]};
 g.enemies.push(e);return e
}
const costUp=u=>Math.round(model(u.k,u.id).cost*(.62+.29*u.level));
const range=(g,u)=>model(u.k,u.id).range*(1+.075*(u.level-1)+.16*g.perks[1]);
function build(g,map,pos){
 const k=g.chosen>=4?1:0,id=g.deck[g.chosen],m=model(k,id),p=map.pads[pos];
 if(!p||g.gold<m.cost||g.units.some(v=>v.pos===pos))return false;
 g.gold-=m.cost;g.units.push({k,id,pos,level:1,spent:m.cost,x:p.x,y:p.y,r:-1.57,cd:.04,count:0,kills:0,last:0,focus:0,stance:-1,damage:0});return true
}
function upgrade(g,u){
 const v=costUp(u);if(u.level>=5||g.gold<v)return false;
 g.gold-=v;u.level++;u.spent+=v;return true
}
function sell(g,u){if(!g.units.includes(u))return;g.gold+=Math.floor(u.spent*.8);g.units.splice(g.units.indexOf(u),1)}
function launch(g){
 if(g.phase!=='plan'||!g.units.length)return;
 g.wave++;g.phase='live';g.queue=wavePlan(g,g.wave);g.timer=0;g.cd=Math.max(0,g.cd-6)
}
function apply(g,i){
 if(g.phase!=='pick'||!g.choice.includes(i))return;
 g.perks[i]++;if(i===3)g.gold+=130;if(i===4)g.life=Math.min(g.maxLife,g.life+7);g.phase='plan';g.choice=[]
}
function slow(e,t,p){
 const m=model(2,e.id);let f=p*(m.w===5?.5:1)*(m.b===11?.52:1)*(e.big?.68:1);
 if(e.slow<=0||f>=e.slowPower){e.slow=t;e.slowPower=f}
}
function harm(e,n,kind,aoe=false){
 if(e.hp<=0)return 0;
 const m=model(2,e.id);
 let d=n*(1-(kind===3?0:e.armor))*(e.vuln>0?1.23:1);
 if(aoe){if(m.b===2)d*=.65;if(m.w===4)d*=.5}
 if(m.w===6&&!e.hit)d*=.15;
 if(m.w===8&&(kind===0||kind===3))d*=.65;
 if(m.w===11&&e.near)d*=.8;
 if(m.a===4&&e.progress<.5)d*=.7;
 if(m.a===5&&e.hp<.4*e.max)d*=.7;
 e.hit=true;
 const old=e.hp+e.shield;
 if(e.shield>0){let scale=kind===6?2.4:1,s=Math.min(d*scale,e.shield);e.shield-=s;d-=s/scale}
 e.hp=Math.max(0,e.hp-Math.max(0,d));return old-e.hp-e.shield
}
function orbital(g,x,y,fx){
 if(g.phase!=='live'||g.cd>0)return false;
 g.cd=19*Math.pow(.75,g.perks[6]);fx('blast',x,y,x,y,'#ffe194',128);
 for(const e of g.enemies)if(Math.hypot(x-e.x,y-e.y)<128){harm(e,145+g.wave*18,3,true);slow(e,2.5,.65)}
 return true
}
function battery(g,u,map,dt,fx){
 const m=model(u.k,u.id),home=map.pads[u.pos],reach=range(g,u),style=u.stance>=0?u.stance:m.a;
 const list=g.enemies;
 let damp=1,buff=false,target=null,score=-Infinity;
 for(const ally of g.units)if(ally!==u&&model(ally.k,ally.id).b===7&&dist(ally,u)<=range(g,ally))buff=true;
 for(const e of list){
  if(e.hp<=0)continue;
  const en=model(2,e.id),d=dist(u,e);
  if(en.b===8&&d<148)damp=Math.min(damp,.64);if(en.m===5&&d<93)damp=Math.min(damp,en.b===8?.48:.72);
  if(d> (u.k?reach+134:reach)||u.k&&dist(e,home)>reach+160)continue;
  if(e.cloak&&d>97)continue;
  if(m.b===3&&d<=reach)slow(e,.25,u.k?.47:.29);
  const rank=[e.progress,e.max,-e.hp,-d,e.spd,e.shield,-e.progress,d,e.near][style]+(u.k&&m.b===8&&e.elite?1000:0);
  if(rank>score){score=rank;target=e}
 }
 if(u.k){
  const angle=g.time*1.18+u.pos*3.6;
  let x=home.x+K(angle)*36,y=home.y+S(angle)*24;
  if(target){
   let d=dist(home,target)||1,f=clamp((d-43)/d,0,1);
   x=mix(home.x,target.x,f);y=mix(home.y,target.y,f)
  }
  const dx=x-u.x,dy=y-u.y,f=Math.min(1,dt*(m.b===0?246:174)/(Math.hypot(dx,dy)||1));u.x+=dx*f;u.y+=dy*f;
  if(!target)u.r=Math.atan2(dy,dx);
  if(target&&dist(target,u)<51)slow(target,.19,.22)
 }
 u.cd-=dt*damp*(1+g.perks[0]*.2);
 if(!target)return;
 const d=dist(target,u);
 u.r=Math.atan2(target.y-u.y,target.x-u.x);
 if(u.cd>0||d>reach)return;
 u.count++;u.cd=m.delay/(1+.09*(u.level-1));u.flash=.11;
 u.focus=target.uid===u.last?Math.min(.45,u.focus+.09):0;u.last=target.uid;
 const special=target.big||target.elite;
 const f=[1.09,special?1.38:1,target.hp<target.max*.5?1.35:1,d<100?1.32:1,target.spd>65?1.37:1,target.shield>0?1.55:1,1.17,d>120?1.37:1,1+.09*Math.min(6,target.near)][style];
 let base=m.power*(1+g.boost+.21*g.perks[2]+(u.k?.45*g.perks[8]:0))*Math.pow(1.58,u.level-1)*f*(buff?1.21:1)*(m.m===4&&u.count%4===0?2:1);
 if(m.b===0&&!u.k)base*=1+u.focus;
 if(m.b===1&&u.k&&target.armor>.08)base*=1.65;
 if(m.b===8&&special)base*=1.65;
 if(target.big)base*=1+.5*g.perks[7];
 const col=m.color;
 function hit(e,scale,area=false){
  let n=base*scale;
  const en=model(2,e.id);
  if(m.w===0)n*=1.26;
  if(m.w===1||m.m===7||m.b===6){if(en.w!==3){e.fire=2.6;e.dot=Math.max(e.dot,n*((m.w===1?.31:0)+(m.m===7?.23:0)+(m.b===6?.56:0)));e.burner=u.pos}}
  if(m.w===2)slow(e,1.6,.36);
  if(m.w===3)e.armor=Math.max(0,e.armor-.06);
  if(m.w===5)n+=Math.min(n*.85,e.hp*.052);
  if(m.w===8||m.b===10)e.vuln=2.4;
  if(m.b===10){if(u.k)e.shield=Math.max(0,e.shield-base*.8);else e.armor=Math.max(0,e.armor-.14)}
  if(m.w===9&&e.hp<.35*e.max)n*=2;
  if(m.w===10&&e.hp===e.max)n*=1.95;
  if(m.w===11&&u.count%5===0&&en.m!==6)e.freeze=e.big?.18:.58;
  u.damage+=harm(e,n,m.w,area);e.killer=u.pos;e.pop=.085
 }
 hit(target,1);fx(m.b===2?'shell':'ray',u.x,u.y,target.x,target.y,col,m.b===8?5:2);
 if(m.b===2||m.b===9||m.w===7||m.m===5)fx('wave',m.b===9?u.x:target.x,m.b===9?u.y:target.y,0,0,col,m.b===9?reach:m.b===2?60:46);
 const chain=m.b===4||m.w===4;let hops=0,shots=0;
 for(const e of list){
  if(e===target||e.hp<=0)continue;
  const gap=dist(e,target),z=dist(e,u);
  let scale=0;
  if(m.b===2&&gap<60)scale+=.73;
  if(m.b===9&&z<=reach)scale+=1;
  if(m.w===7&&gap<46)scale+=.46;
  if(m.m===5&&gap<48)scale+=.27;
  if(m.b===1&&!u.k&&z>d&&z<reach+70&&Math.abs((e.x-u.x)*S(u.r)-(e.y-u.y)*K(u.r))<22&&(e.x-u.x)*K(u.r)+(e.y-u.y)*S(u.r)>0){scale+=.8;fx('ray',u.x,u.y,e.x,e.y,col,2)}
  if(chain&&gap<118&&hops++<2){scale+=(m.b===4?.69:0)+(m.w===4?.32:0);fx('arc',target.x,target.y,e.x,e.y,col,2)}
  if(m.b===5&&z<=reach&&shots++<2){scale+=1;fx('ray',u.x,u.y,e.x,e.y,col,2)}
  if(scale>0)hit(e,scale,true)
 }
}
const K=Math.cos,S=Math.sin;
function tick(g,map,dt,fx=()=>{}){
 if(g.phase!=='live')return;
 g.time+=dt;g.cd=Math.max(0,g.cd-dt);g.timer-=dt;
 if(g.timer<=0&&g.queue.length){spawn(g,map,g.queue.shift());g.timer=Math.max(.28,.76-.022*g.wave)}
 for(const e of g.enemies){
  if(e.hp<=0)continue;
  const m=model(2,e.id),r=map.roads[e.lane],a=e.age;e.age+=dt;
  e.near=0;e.pop=Math.max(0,(e.pop||0)-dt);
  let fast=false;
  for(const ally of g.enemies)if(e!==ally&&ally.hp>0&&Math.abs(e.x-ally.x)<108&&dist(e,ally)<108){
   e.near++;const v=model(2,ally.id);
   if(v.a===7)fast=true;
   if(v.b===6)e.hp=Math.min(e.max,e.hp+e.max*.027*dt);
   if(v.b===10)e.shield=Math.min(Math.max(e.shield,e.max*.34),e.shield+dt*e.max*.04)
  }
  if(m.w===7)e.hp=Math.min(e.max,e.hp+.02*e.max*dt);
  if(m.w===10&&Math.floor(e.age/5)>Math.floor(a/5))e.shield=Math.max(e.shield,.22*e.max);
  e.cloak=(m.b===3&&e.age%4>2.55)||(m.a===8&&e.age%5>4);
  if(e.fire>0){e.hp-=e.dot*dt;e.fire-=dt;if(e.hp<=0){e.killer=e.burner;continue}}else e.dot=0;
  e.vuln-=dt;e.slow-=dt;e.freeze-=dt;
  let v=e.spd*(fast?1.24:1)*(m.b===0&&e.hp<e.max/2?1.35:1)*Math.pow(.87,g.perks[5]);
  if(m.a===1&&e.age%4<1)v*=1.62;
  if(m.a===2)v*=e.progress>.5?1.64:.81;
  if(m.a===3&&e.age<3)v*=1.65;
  if(e.freeze<=0){
   e.d+=v*dt*(1-(e.slow>0?e.slowPower:0));
   if(m.b===7&&Math.floor(e.age/4.5)>Math.floor(a/4.5))e.d+=56;
   if(m.a===6&&Math.floor(e.age/6)>Math.floor(a/6))e.d+=67
  }
  e.progress=e.d/r.len;
  Object.assign(e,r.lut[Math.min(r.lut.length-1,Math.floor(e.d))]);
  if(e.d>=r.len){
   e.leaked=true;e.hp=0;g.life=Math.max(0,g.life-(e.big?10:e.child?1:m.leak));fx('leak',e.x,e.y,0,0,'#ff6049',55)
  }
 }
 for(const u of g.units){u.flash=Math.max(0,(u.flash||0)-dt);battery(g,u,map,dt,fx)}
 const born=[];
 g.enemies=g.enemies.filter(e=>{
  if(e.hp>0)return true;
  if(!e.leaked){
   const m=model(2,e.id),u=g.units.find(u=>u.pos===e.killer);
   if(u)u.kills++;
   g.kills++;g.gold+=(e.big?65:e.child?2:e.elite?12:6)+(u&&model(u.k,u.id).m===6?2:0);
   fx('burst',e.x,e.y,0,0,e.big?'#fff2ac':'#ff8a4d',e.big?76:25);
   if(!e.child)for(let i=0;i<(m.b===5?2:0)+(m.m===4?1:0);i++)born.push({...e,uid:g.uid++,d:Math.max(0,e.d-26*i),hp:e.max*.21,max:e.max*.21,shield:0,child:true,big:false,elite:false,fire:0,age:0,spd:e.spd*1.21})
  }return false
 });
 g.enemies.push(...born);
 if(g.life<=0){g.phase='lost';return}
 if(!g.queue.length&&!g.enemies.length){
  g.gold+=42+18*g.units.filter(u=>model(u.k,u.id).b===11).length;
  g.phase='plan';
  if(g.mode===0&&g.wave>=map.waves)g.phase='won';
  else if(g.wave%3===0){
   const choices=[0,1,2,3,4,5,6,7,8].filter(a=>a!==4||g.life<g.maxLife);
   g.choice=[];for(let j=0;j<3;j++)g.choice.push(choices.splice(hash(g.seed+g.wave*45+j)%choices.length,1)[0]);g.phase='pick'
  }
 }
}
if(typeof document==='undefined'){module.exports={model,code,parts,COUNT,axes,newProfile,game,mapFor,build,upgrade,sell,launch,apply,tick,wavePlan,orbital,commands,range};return}


// 画面分为静态星域、缓存舰体与实时战斗三层。
const sheet=(w,h=w)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return c};
const cyan='#6df4ff',amber='#ffce70',red='#ff675b',white='#e4faff';
function path(c,p,fill,stroke,width=1){
 c.beginPath();for(let i=0;i<p.length;i+=2)c.lineTo(p[i],p[i+1]);if(fill){c.closePath();c.fillStyle=fill;c.fill()}if(stroke){c.lineWidth=width;c.strokeStyle=stroke;c.stroke()}
}
function circle(c,x,y,r,f,s,w=1,start=0,end=TAU){
 c.beginPath();c.arc(x,y,r,start,end);if(f){c.fillStyle=f;c.fill()}if(s){c.lineWidth=w;c.strokeStyle=s;c.stroke()}
}
function glow(c,x,y,r,color){
 const h=c.createRadialGradient(x,y,0,x,y,r);h.addColorStop(0,color);h.addColorStop(1,color.slice(0,7)+'00');circle(c,x,y,r,h)
}
function poly(c,n,r,f,s,w=1,angle=0){
 let p=[];for(let i=0;i<n;i++)p.push(K(angle+i*TAU/n)*r,S(angle+i*TAU/n)*r);path(c,p,f,s,w)
}
function label(c,x,y,s,color,size=14){c.font='700 '+size+'px system-ui';c.textAlign='center';c.fillStyle=color;c.fillText(s,x,y)}
function sky(map){
 const layer=sheet(1800,972),c=layer.getContext('2d'),t=map.color,seed=g.level*16349;
 const tile=sheet(650,351),b=tile.getContext('2d'),img=b.createImageData(650,351),d=img.data;
 const rgb=[1,3,5].map(i=>parseInt(t.slice(i,i+2),16));
 const noise=(x,y)=>{
  let i=Math.floor(x),j=Math.floor(y);x-=i;y-=j;x=x*x*(3-2*x);y=y*y*(3-2*y);
  const h=(i,j)=>(hash(seed+i*7919+j*997)&65535)/65535;
  return mix(mix(h(i,j),h(i+1,j),x),mix(h(i,j+1),h(i+1,j+1),x),y)
 };
 for(let y=0;y<351;y++)for(let x=0;x<650;x++){
  const q=(y*650+x)*4,v=noise(x/81,y/83)*1.5;let f=0;
  for(let k=1;k<=64;k*=2)f+=(noise(x*k/132+v,y*k/128+v)-.45)/Math.pow(k,.65);
  const a=Math.max(0,f+.36)*Math.exp(-Math.abs(y+x*.4-315+45*S(x/63))/76),p=Math.max(0,f)*.23;
  d[q]=5+rgb[0]*a*.49+99*p;d[q+1]=11+rgb[1]*a*.41+25*p;d[q+2]=27+rgb[2]*a*.48+145*p;d[q+3]=255
 }
 b.putImageData(img,0,0);c.scale(1.8,1.8);c.drawImage(tile,0,0,1000,540);
 for(let i=0;i<2000;i++){
  let x=hash(i+seed)%1000,y=hash(i+seed+77777)%540,r=.17+(hash(i+323)%96/100)**6;
  circle(c,x,y,r,i%5?'#c2e5ff90':'#ffdfbbad');
  if(i%63===2){glow(c,x,y,11,t+'aa');path(c,[x-6,y,x+6,y],null,'#fff9',.6);path(c,[x,y-5,x,y+5],null,'#fffc',.5)}
 }
 // 斜切的气态行星及环带
 c.save();c.translate(787-32*(map.sector%4),57);c.rotate(-.29);glow(c,0,0,240,t+'bb');
 function ring(front){
  c.save();c.scale(1,.18);for(let i=0;i<82;i++){circle(c,0,0,164+i*1.44,null,i%12===0?'#addefacd':i>30&&i<41?'#06091644':t+'76',i%5===0?2.6:.95,front?0:PI,front?PI:TAU)}c.restore()
 }
 ring(false);circle(c,0,0,141,t,'#bceaff',3);c.save();c.clip();
 for(let y=-142;y<143;y++){
  let f=S(y*.13)+.45*S(y*.61)+S(y*.04)+hash(y+154)%20*.032;
  c.fillStyle=f>0?'#daffff':'#2b1045';c.globalAlpha=Math.abs(f)*.16;c.fillRect(-145,y,290,1.2)
 }
 c.globalAlpha=1;
 let h=c.createRadialGradient(53,-12,20,53,-12,188);
 for(const [z,a] of [[0,'#04091a'],[.54,'#04091afa'],[.76,'#08152bc9'],[.94,t+'24'],[1,'#f4ffffab']])h.addColorStop(z,a);
 circle(c,0,0,143,h);c.restore();ring(true);c.restore();
 glow(c,648-32*(map.sector%4),83,62,'#abf5ffdc');
 for(let i=0;i<61;i++){
  c.save();c.translate(hash(i+127)%1000,451+62*S(i*6.8)+hash(i+6)%90);
  c.rotate(i);const r=2+hash(i+404)%17;poly(c,7,r,'#0e172c','#33446c',.8);path(c,[-r,0,0,-r,r*.7,-r*.6,0,-r*.4],'#556489');c.restore()
 }
 c.fillStyle='#04091954';c.fillRect(0,0,1000,540);
 for(let x=20;x<1000;x+=40)for(let y=10;y<540;y+=40)path(c,[x-2,y,x+2,y],null,'#aacaff31',1);
 c.lineJoin='round';
 for(const [w,col] of [[51,'#08091a77'],[43,'#6c759c'],[40,'#0c1327'],[34,'#31416a'],[31,'#10172b'],[24,'#19233c'],[1,'#b59aca69']]){
  for(const road of map.roads)path(c,road.p.flatMap(p=>p.slice(0,2)),null,col,w)
 }
 for(const road of map.roads){
  c.setLineDash([8,10]);path(c,road.p.flatMap(p=>p.slice(0,2)),null,'#8d98ccaa',37);c.setLineDash([]);path(c,road.p.flatMap(p=>p.slice(0,2)),null,'#11182f',32);
  for(let i=62;i<road.len-42;i+=92){
   const p=road.lut[i];c.save();c.translate(p.x,p.y);c.rotate(p.r);
   for(let s of [-1,1])path(c,[-33,s*16,-11,s*16],null,'#ff9273',2);
   path(c,[-4,-6,2,0,-4,6],null,'#ff9878a6',2);c.restore()
  }
  let y=road.p[0][1];glow(c,0,y,84,'#ff513de0');for(let x of [8,17,26])path(c,[x-6,y-11,x+3,y,x-6,y+11],null,'#ffba9c',3)
 }
 for(const p of map.pads){
  c.save();c.translate(p.x,p.y);glow(c,0,0,50,'#36ecff58');
  poly(c,6,34,'#0b172b','#6a98bd',2,PI/6);poly(c,6,29,'#233e5a','#101928',2,PI/6);
  poly(c,6,24,'#092437','#6eddec',1,PI/6);
  for(let i=0;i<3;i++){c.rotate(TAU/3);path(c,[-8,-27,8,-27],null,cyan,3)}
  c.restore()
 }
 return layer
}
const spriteCache=new Map();
function sprite(m){
 if(spriteCache.has(m.ref))return spriteCache.get(m.ref);
 let a=sheet(192),c=a.getContext('2d'),b=m.b,col=m.color,foe=m.k===2,edge=foe?'#ff946d':'#98d5ff',base=foe?'#832836':'#296191',dark=foe?'#380f24':'#09152b';
 c.translate(96,96);c.scale(2,2);c.lineJoin='round';
 const metal=c.createLinearGradient(0,-27,0,27);[dark,base,edge,white,base,dark,base].forEach((s,i)=>metal.addColorStop(i/6,s));
 glow(c,0,0,47,foe?'#ff3e295e':col+'54');
 if(!m.k){
  poly(c,6,31,dark,edge,1.6);poly(c,6,27,metal,'#050b1e',2);
  circle(c,0,0,23,dark,col,2);
  const n=[1,2,1,3,2,3,2,4,1,5,2,3][b];
  for(let j=0;j<n;j++){
   const l=[34,42,26,24,31,27,36,21,44,19,38,20][b],w=n===1?8:n===2?5:3,y=(j-(n-1)*.5)*(w*2+3);
   c.save();c.translate(0,y);
   path(c,[-7,-w,l-6,-w,l,-w*.6,l,w*.6,l-6,w,-7,w],metal,'#061127',1.8);
   path(c,[5,0,l-3,0],null,col,3);path(c,[l,-w*.5,l,w*.5],null,white,2);c.restore()
  }
  if([3,7,9,11].includes(b))for(let i=0;i<b%4+4;i++){
   c.save();c.rotate(i*TAU/(b%4+4));path(c,[19,-6,29,-5,35,0,29,5,19,6],base,col,2);c.restore()
  }
 }else{
  for(const side of [-1,1]){
   c.save();c.scale(1,side);
   let sweep=[-29,-19,-12,-24,7,-26,15,-16,-29,14,-16,-5][b],span=[31,24,35,25,28,20,26,36,27,23,31,22][b];
   const f=foe?'#ff6c42':cyan;
   path(c,[-18,4,-45,11,-20,15],f+'b0');glow(c,-25,10,16,f);
   path(c,[22,3,sweep+9,span,sweep-4,span-4,-18,11,-22,5],base,edge,2);
   path(c,[15,6,sweep+5,span-4,-10,12],col);
   path(c,[-23,8,12,8,18+b%4*4,13,7,17,-20,17],metal,dark,2);
   path(c,[-22,10,-22,16],null,f,4);
   if(b%3===1||b>=9)path(c,[-12,18,30,18,23,22,-18,24],metal,edge,1);
   c.restore()
  }
  const l=b%3===0?40:32;
  path(c,[-24,-6,6,-11,l,0,6,11,-24,6,-17,0],metal,dark,2);
  path(c,[3,-6,l-5,0,3,6],col,dark,1.5)
 }
 // 武装/船体决定翼端与炮口组件，战术和改装反映在核心与尾部灯组。
 if(!m.k){
  for(const side of [-1,1]){
   c.save();c.scale(1,side);c.translate(1,19);
   if(m.w%4===0)path(c,[-13,0,4,-3,18,0,6,5,-12,6],metal,col,1.4);
   if(m.w%4===1)for(let j=0;j<3;j++)path(c,[-12+j*7,0,-7+j*7,7,-4+j*7,0],col,white,.7);
   if(m.w%4===2)circle(c,0,0,8,dark,col,2);
   if(m.w%4===3)path(c,[-12,-3,21,-3,25,0,-12,4],col,dark,1.5);
   c.restore()
  }
 }else{
  for(let i of [-1,1]){
   c.save();c.scale(1,i);
   if([1,4,10,11].includes(b))path(c,[0,5,20,10,28,23,0,21,-16,12],metal,edge,1.6);
   if([2,3,5,6,8].includes(b))path(c,[-11,12,-26,33,-12,30,6,13],base,edge,2);
   if([0,7,9,11].includes(b))path(c,[-10,14,39,16,18,20,-14,19],metal,edge,1.2);
   if(b===5||b===10)circle(c,-2,18,7,col,dark,2);
   if(b===6)path(c,[0,14,0,24,-5,24,5,24,0,24,0,30],null,col,3);
   if(b===3||b===7)path(c,[-28,23,-16,27,11,9],null,col,3);
   if(b===2)path(c,[16,5,23,20,8,31,7,16],col,edge,1.4);
   c.restore()
  }
 }
 for(let i=0;i<3;i++)if(m.m&(1<<i))circle(c,-17,-6+i*6,2,white);
 c.translate(-6,0);poly(c,5+m.m%4,m.k?10:14,dark,edge,2);poly(c,3+m.a%5,m.k?6:9,col,white,1,m.a*.7);
 glow(c,0,0,14,col+'a0');circle(c,0,0,3,white);
 if(spriteCache.size>=180)spriteCache.clear();spriteCache.set(m.ref,a);return a
}
let effects=[],ctx,layer,hover=null;
function fx(kind,x,y,X,Y,col,r){
 if(effects.length>150)effects.shift();
 const dur=({blast:.66,burst:.36,wave:.31,leak:.5,shell:.22})[kind]||.14;
 effects.push({kind,x,y,X,Y,col,r,dur,t:0});
 if(kind==='blast'||kind==='leak'||kind==='burst')tone(kind==='blast'?270:kind==='leak'?90:140,.14)
}
function render(t,dt){
 let c=ctx,canvas=c.canvas;c.setTransform(canvas.width/1000,0,0,canvas.height/540,0,0);c.drawImage(layer,0,0,1000,540);
 const gate=map.roads[0].p.at(-1),q=g.life>6?cyan:red;
 c.save();c.translate(gate[0],gate[1]);glow(c,0,0,82,q+'ad');circle(c,0,0,43,'#07122a',q,2);
 for(let j=0;j<3;j++){
  c.rotate((j===1?-1.5:1)*t*.6);
  for(let i=0;i<6;i++)circle(c,0,0,37-8*j,null,j===1?white:q,j===1?3:5,i*PI/3,i*PI/3+.76)
 }
 glow(c,0,0,22,q);poly(c,4,10,white);c.restore();label(c,gate[0],gate[1]+67,'星门',white,16);
 for(const r of map.roads)for(let i=Math.floor(t*51)%145;i<r.len-46;i+=145){
  const p=r.lut[i];c.save();c.translate(p.x,p.y);c.rotate(p.r);path(c,[-6,-7,1,0,-6,7],null,'#ffc8a8b9',2.4);c.restore()
 }
 const focus=selected?selected:!aim&&hover&&map.pads[hover.pos]?{k:g.chosen>=4?1:0,id:g.deck[g.chosen],level:1,...map.pads[hover.pos]}:null;
 if(focus&&!aim)circle(c,focus.x,focus.y,range(g,focus),'#5aedff15','#78f9ffb3',1.4);
 if(aim&&hover)circle(c,hover.x,hover.y,128,'#ffbb421c',amber,2);
 for(let i=0;i<map.pads.length;i++){
  const {x,y}=map.pads[i],u=g.units.find(s=>s.pos===i);
  if(!u){
   const l=10+1.5*S(3*t+i*.3);
   path(c,[x-l,y,x+l,y],null,cyan,4);path(c,[x,y-l,x,y+l],null,cyan,4)
  }else{
   if(u===selected)circle(c,x,y,37,null,amber,2.5);
   if(u.k){c.setLineDash([4,7]);path(c,[x,y,u.x,u.y],null,'#9af4fbab',1.7);c.setLineDash([]);label(c,x,y+6,'✧',white,26)}
   for(let j=0;j<u.level;j++){c.fillStyle=amber;c.fillRect(x+(j-(u.level-1)/2)*7-2.5,y+29,5,5)}
  }
 }
 function ship(v,m,l){
  c.save();c.translate(v.x,v.y);c.rotate(v.r);
  if(m.k){
   const end=-l*(1.2+.17*S(v.x+t*27)),jet=m.k===2?'#ff6833':'#47edff';
   c.globalCompositeOperation='lighter';
   path(c,[-l*.38,-l*.14,end,0,-l*.38,l*.14],jet+'aa');
   path(c,[-l*.42,-l*.08,end*.82,0,-l*.42,l*.08],white);
   c.globalCompositeOperation='source-over'
  }
  c.drawImage(sprite(m),-l,-l,l*2,l*2);
  if(v.flash>0)glow(c,l*.77,0,16,white);c.restore()
 }
 for(const e of g.enemies){
  const l=e.big?49:e.elite?32:e.child?14:24,{x,y}=e;
  if(e.cloak)c.globalAlpha=.44;
  ship(e,model(2,e.id),l);c.globalAlpha=1;
  if(e.pop>0)glow(c,x,y,l,'#ffffffcd');
  if(e.shield>0||e.freeze>0)circle(c,x,y,l*.93,'#a3cfff24',cyan,1.8);
  if(e.fire>0)glow(c,x-10,y+4,21,'#ff7621ed');
  if(e.vuln>0)circle(c,x,y,l*.83,null,'#ec749d',2,-t*2,-t*2+PI);
  if(e.slow>0)circle(c,x,y,l,null,'#7caeff',3,t*3,t*3+PI);
  c.fillStyle='#14091c';c.fillRect(x-l*.69-1,y-l-5,l*1.38+2,6);c.fillStyle=e.big?amber:red;c.fillRect(x-l*.69,y-l-4,l*1.38*e.hp/e.max,4);
  if(e.shield>0){c.fillStyle=cyan;c.fillRect(x-l*.69,y-l-8,l*1.38*Math.min(1,e.shield/e.max),2)}
  if(e.elite||e.big)label(c,x,y-l-10,e.big?'首领':'精锐',amber,13)
 }
 for(const u of g.units){
  const m=model(u.k,u.id);
  if(m.b===3||m.b===7){
   const z=range(g,u)*.53;
   circle(c,u.x,u.y,z,null,m.color+'60',1.4,t+u.pos,t+u.pos+PI);
   circle(c,u.x,u.y,z*.83,null,m.color+'70',1.4,-t-u.pos,-t-u.pos+PI)
  }
  if(u.k&&m.b===5)for(const sign of [-1,1]){
   const x=u.x-23*K(u.r)+sign*19*S(u.r),y=u.y-23*S(u.r)-sign*19*K(u.r);ship({...u,x,y},m,15)
  }
  ship(u,m,u.k?33:40)
 }
 c.save();c.globalCompositeOperation='lighter';
 for(const e of effects){
  e.t+=dt;let {x,y,X,Y,col,r,kind,dur}=e,k=Math.min(1,e.t/dur);c.globalAlpha=1-k;
  if(['ray','arc','shell'].includes(kind)){
   const p=[x,y];if(kind==='arc')for(let i=1;i<8;i++)p.push(mix(x,X,i/8)+S(t+i*13)*12,mix(y,Y,i/8)+K(i*21+t)*10);
   p.push(X,Y);path(c,p,null,col+'55',r+6);path(c,p,null,col,r);glow(c,X,Y,17,col)
  }else{
   circle(c,x,y,r*Math.sqrt(k),null,col,kind==='blast'?8:2);
   if(kind==='blast')path(c,[x,-20,x,y],null,'#ffc855bb',31*(1-k));
   if(kind!=='wave'){
    glow(c,x,y,r,col);
    for(let j=0;j<12;j++){
     let a=K(j*2.4)*r*k,b=S(j*2.4)*r*k;path(c,[x+a,y+b,x+a*1.5,y+b*1.5],null,col,2)
    }
   }
  }
 }
 c.restore();effects=effects.filter(e=>e.t<e.dur)
}

const style=`:host{display:block;height:100%;color:#e4f4ff;font:14px/1.5 "Microsoft YaHei",system-ui,sans-serif;text-align:left;letter-spacing:.02em;--a:#80edff;--b:#ffcf79;--dim:#a0b8d2;--line:#2c425e;color-scheme:dark;user-select:none}
*{box-sizing:border-box;scrollbar-width:thin;scrollbar-color:#355576 #0a1427}
button,input,select{font:inherit;cursor:pointer;border:1px solid var(--line);background:linear-gradient(170deg,#192f4a,#0b1a2d);color:#e4f4ff;border-radius:7px;min-height:36px;padding:6px 12px;touch-action:manipulation}
button{font-weight:650;white-space:nowrap}
button:hover:not(:disabled),button.on{border-color:var(--a);color:var(--a);background:linear-gradient(155deg,#1e5066,#102340)}
button:active:not(:disabled){transform:translateY(1px)}
button:disabled{cursor:default;opacity:.44}
button.gold{color:#291908;background:linear-gradient(115deg,#ffe39a,#ffad4b);border-color:#ffeaba;box-shadow:0 3px 18px #ffa24f24;font-weight:900}
button.gold:hover:not(:disabled){background:#ffdf8a;color:#48280c;border-color:white}
strong,b{color:var(--a)}i{color:var(--b);font-style:normal;font-weight:700}
h1,h2,h3,p{margin:0}h2{font-size:20px;letter-spacing:.08em}h3{font-size:16px}
p{color:#c3d6e7;font-size:14px}small{color:var(--dim);font-size:12px}
.row,header,nav,footer,.bar{display:flex;align-items:center;gap:8px;min-width:0}
.row{flex-wrap:wrap}.spread{justify-content:space-between}.grow{flex:1;min-width:0}
main{background:radial-gradient(ellipse at 30% 0,#122746,#050915 77%);display:grid;grid-template-rows:auto minmax(0,1fr) auto;gap:10px;height:100%;padding:max(11px,env(safe-area-inset-top)) max(15px,env(safe-area-inset-right)) max(12px,env(safe-area-inset-bottom)) max(15px,env(safe-area-inset-left))}
header{gap:clamp(8px,1.4vw,24px)}h1{font-size:21px;white-space:nowrap;letter-spacing:.14em;font-weight:900}
.logo{width:38px;height:36px;flex:none}
.meter{display:flex;align-items:center;gap:6px;white-space:nowrap;font-size:13px;color:var(--dim)}
.meter span{font:700 19px/1.2 Consolas,monospace;color:white}.meter:nth-child(3) span{color:#85ffe3}.meter:nth-child(4) span{color:var(--b)}
nav{margin-left:auto}nav button{padding:5px 11px}
section{display:grid;grid-template-columns:minmax(0,1fr) clamp(236px,20vw,310px);gap:12px;min-height:0}
.field,aside,.panel,.deck,.launch{border-radius:12px;border:1px solid #385776;background:#091426;overflow:hidden}
.field{position:relative;display:flex;align-items:center;justify-content:center;min-width:0;min-height:0;background:radial-gradient(ellipse at center,#1b385a,#060d1c 78%);box-shadow:inset 0 0 24px #0009;isolation:isolate;container-type:size}
#space{display:block;width:min(100%,185.185cqh);height:auto;aspect-ratio:1000/540;max-height:100%;cursor:crosshair;touch-action:none}
.tag,.hint{position:absolute;pointer-events:none;background:#060e20c9;padding:6px 13px;max-width:100%;font-size:13px;color:#c4deff;backdrop-filter:blur(7px)}
.tag{left:0;top:0;border-radius:0 0 12px 0;border:1px solid #6dadd247;display:flex;gap:8px}
.hint{bottom:10px;border:1px solid #77b6da50;border-radius:7px;text-align:center}
aside{padding:14px;overflow:auto;background:linear-gradient(140deg,#102441,#091322 55%);display:flex;flex-direction:column;gap:13px}
aside>*,.side>*,.panel>*{flex-shrink:0}
.side,.stack{display:flex;flex-direction:column;gap:11px}
.cap{font-size:11px;letter-spacing:.19em;color:#85a6cb;font-weight:bold}
.cap::before{content:'';display:inline-block;width:4px;height:10px;transform:skewX(-19deg);background:var(--a);margin-right:7px}
.spec{border:1px solid #2b4460;border-radius:8px;background:radial-gradient(ellipse at 50% 42%,#204465,#0c192c 79%);text-align:center;padding:8px}
.spec canvas{width:100px;display:block;margin:0 auto;transform:rotate(-20deg)}
.stats{display:flex;justify-content:space-around;gap:6px;background:#050e1e99;border-radius:7px;padding:6px;text-align:center;color:var(--dim);font-size:12px}
.stats b{display:block;font:700 17px Consolas,monospace;color:white}
.lines{display:grid;gap:6px;color:#c2d5ea;font-size:13px}
.lines b{margin-right:6px;font-size:12px}
#incoming{margin-top:auto;border-top:1px solid var(--line);padding-top:10px}
.enemy{display:flex;align-items:center;gap:6px;white-space:normal;text-align:left;width:100%;margin-top:5px;font-size:12px;padding:3px 6px}
.enemy canvas{width:36px}.enemy i{margin-left:auto}
footer{gap:12px}.deck,.launch{padding:7px;display:grid;gap:7px;align-self:stretch}
.deck{flex:1;grid-template-columns:repeat(6,1fr)}
.card{position:relative;border:1px solid #354861;display:grid;align-items:center;justify-items:center;min-width:0;white-space:normal;background:radial-gradient(ellipse at center top,#223d5e,#0a1629);padding:1px 0 5px;line-height:1.3;font-size:13px}
.card canvas{width:clamp(38px,6.8vh,72px);transform:rotate(-20deg)}
.card.on{box-shadow:inset 0 -3px var(--a),inset 0 0 18px #38d7fb26}
.card small,.card i{position:absolute;top:4px;font-size:11px}.card small{left:6px}.card i{right:6px}.card.poor i{color:#ff8982}
.launch{width:clamp(236px,20vw,310px);grid-template-columns:1fr 1.45fr}.launch button{font-size:16px;padding:4px}.launch span{display:block;font-size:12px;font-weight:500}
#veil{position:absolute;inset:0;z-index:4;background:#010613bc;backdrop-filter:blur(9px);display:grid;place-items:center;padding:14px}
[hidden]{display:none!important}.panel{width:min(96vw,840px);max-height:95dvh;overflow:auto;padding:20px;box-shadow:0 30px 100px #010409ba;background:linear-gradient(145deg,#122743,#080f20 60%)}
.panel>.bar{margin-bottom:16px}.panel>.bar button:last-child{margin-left:auto}
.panel.narrow{width:min(94vw,510px)}
.group{padding:12px;background:#13274188;border:1px solid var(--line);border-radius:9px}
.large{font-size:18px;padding:11px}
.galaxy{display:grid;grid-template-columns:repeat(3,1fr);gap:9px}
.galaxy .row{gap:4px;flex-wrap:nowrap}.galaxy button{flex:1;font-size:12px;padding:4px 2px}.galaxy i{display:block;min-height:14px;letter-spacing:-1px;font-size:10px}
.tabs button{flex:1}.catalog{display:grid;grid-template-columns:1fr 265px;gap:14px}
.results{display:grid;grid-template-columns:1fr 1fr;gap:5px}
.results button{text-align:left;white-space:normal;display:flex;align-items:center;font-size:12px;padding:3px 6px;gap:6px}
.results canvas{width:40px;flex:none}
.filters{display:grid;grid-template-columns:repeat(4,1fr);gap:5px}
.filters select{width:100%;min-width:0;padding:4px;font-size:13px}
#toast{position:absolute;top:13%;left:50%;transform:translateX(-50%);z-index:8;background:#122b45f7;border:1px solid #64ddec;padding:10px 15px;border-radius:9px;color:white;font-size:14px;max-width:92vw;pointer-events:none}
#mobileInfo{display:none}
@media(max-height:785px){
 .spec canvas{width:65px}.side,aside{gap:7px}aside{padding:9px}.lines{font-size:12px;gap:3px}.deck,.launch{padding:4px}.card canvas{width:44px}
}
@media(max-width:1050px),(max-height:590px){
 main{padding:6px;gap:5px}section{grid-template-columns:1fr}aside{display:none}header,nav,footer{gap:5px}h1{font-size:16px}.logo{display:none}.meter{font-size:12px;gap:3px}.meter span{font-size:15px}
 nav button,button{min-height:32px;padding:4px 7px;font-size:13px}
 .launch{width:185px}.launch button{font-size:14px}.deck,.launch{gap:4px;padding:4px}
 .card{font-size:11px}.card i{font-size:10px;right:2px;top:2px}.card small{display:none}.card canvas{width:34px}
 .tag,.hint{font-size:11px;padding:2px 8px}.hint{bottom:2px}
 #mobileInfo{display:flex;position:absolute;top:4px;right:4px;gap:4px}#mobileInfo button{font-size:12px;padding:3px 6px;min-height:28px}
}
@media(max-width:810px){
 h1{display:none}.catalog{grid-template-columns:1fr}.tabs button{font-size:12px;padding:4px}
 .panel{padding:12px}.panel>.bar{margin-bottom:9px}.galaxy{grid-template-columns:repeat(2,1fr)}
 .side .spec{display:flex;align-items:center;justify-content:center}.side .spec canvas{width:54px;margin:0}
 .results button{font-size:11px;line-height:1.4}.results canvas{width:29px}.results small{font-size:10px}
}
@media(max-width:690px) and (orientation:portrait),(max-aspect-ratio:4/5){
 main{grid-template-rows:auto minmax(0,1fr) auto}
 header{flex-wrap:wrap;justify-content:space-between}h1{display:block;font-size:14px}nav{width:100%;justify-content:space-between;gap:3px}nav button{flex:1;padding:4px 2px}
 section{grid-template-rows:min(61vw,41dvh) minmax(0,1fr);gap:6px;grid-template-columns:100%}
 aside{display:flex;gap:6px;padding:7px}.side{gap:6px}.lines{grid-template-columns:1fr 1fr;font-size:11px}
 .side>.cap,#mobileInfo{display:none}.side .spec{display:flex;align-items:center;justify-content:center;padding:2px}.side .spec canvas{width:41px;margin:0}
 .stats{padding:3px}.stats b{font-size:14px;display:inline;margin-left:5px}
 footer{display:grid;grid-template-columns:1fr}.launch{width:100%;padding:2px}.launch button{min-height:38px}.launch span{display:inline;margin-left:5px}
 .deck{grid-template-columns:repeat(3,1fr);gap:4px}.card{display:flex;justify-content:center;gap:2px;padding:5px 0 1px;min-height:42px}.card canvas{width:33px}.card i{position:static}
 .group{padding:6px}.galaxy{gap:5px}.galaxy button{min-width:0}.tag,.hint{font-size:10px}.hint{bottom:0}.meter span{font-size:14px}
}
@media(max-height:490px) and (orientation:landscape){
 main{padding:3px;gap:3px}.deck,.launch{padding:2px}.meter{font-size:10px}.meter span{font-size:13px}nav button{padding:3px;min-height:29px;font-size:12px}
 .card{font-size:10px;padding:1px}.card canvas{width:26px}.launch{width:155px}.launch button{font-size:12px}
}
@media(max-width:810px),(max-aspect-ratio:4/5){
 .side .spec{gap:6px;flex-wrap:wrap}.side .spec h3{font-size:14px}.side .spec small{font-size:11px}
 .results button{white-space:normal;word-break:break-all}
}
@media(max-width:370px){
 .tabs button{font-size:10px}.card canvas{width:25px}.card{font-size:10px}
 .meter{font-size:10px}h1{font-size:12px}nav button{font-size:11px}
 .filters select{font-size:11px}
}
@media(max-width:660px) and (orientation:landscape){
 header h1{display:none}.meter{font-size:10px}.meter span{font-size:11px}nav button{font-size:11px}
 .launch{width:134px}.card{font-size:9px}.card i{font-size:9px}.card canvas{width:22px}
}
`;
const gate=document.getElementById('gate-star93');
if(!gate)return;
let dlg,root,profile,user,key,g,map,selected,aim=false,paused=false,overlay='',last=0,acc=0,clock=0,raf=0,lastSaved=0,sound,lastTone=0,msgTimer,dirty=true,txn=null;
const $=s=>root.querySelector(s),all=s=>root.querySelectorAll(s);
const btn=(a,s,cl='',disabled=false)=>'<button type="button" data-act="'+a+'" class="'+cl+'" '+(disabled?'disabled':'')+'>'+s+'</button>';
const icon=m=>'<canvas width="144" height="144" aria-hidden="true" data-unit="'+m.k+' '+m.id+'"></canvas>';
function drawIcons(el){
 for(const c of el.querySelectorAll('[data-unit]'))c.getContext('2d').drawImage(sprite(model(...c.dataset.unit.split(' ').map(Number))),0,0,144,144)
}
function notify(s){
 $('#toast').textContent=s;$('#toast').hidden=false;
 clearTimeout(msgTimer);msgTimer=setTimeout(()=>$('#toast').hidden=true,2300)
}
const account=()=>window.__WSS_CURRENT_USER?'user:'+window.__WSS_CURRENT_USER:'guest';
function save(){
 if(account()!==user||window.__wssCanWrite81?.()===false){notify('账号切换中，本局暂未保存');return}
 profile.run=g;
 try{localStorage.setItem(key,JSON.stringify(profile));lastSaved=performance.now()}catch{notify('本机存储不可用，本局暂未保存')}
}
function tone(freq=560,dur=.08){
 if(!profile.sound||document.hidden||performance.now()-lastTone<80)return;
 try{
  lastTone=performance.now();if(!sound)sound=new AudioContext();
  const o=sound.createOscillator(),a=sound.createGain(),t=sound.currentTime;
  o.frequency.value=freq;o.frequency.exponentialRampToValueAtTime(freq*.26,t+dur);
  a.gain.value=.042;a.gain.exponentialRampToValueAtTime(.0001,t+dur);o.connect(a);a.connect(sound.destination);o.start();o.stop(t+dur)
 }catch{}
}
function mount(){
 dlg=document.createElement('dialog');dlg.id='star93';dlg.setAttribute('aria-label','星门防线 · 星际塔防');
 const host=document.createElement('div');dlg.append(host);document.body.append(dlg);root=host.attachShadow({mode:'open'});
 root.innerHTML='<style>'+style+'</style>'+ `
 <main>
 <header>
 <svg class="logo" viewBox="0 0 48 44" aria-hidden="true"><path d="M24 1L46 41L24 30L2 41Z" fill="#5ce3fc"/><path d="M24 11L37 34L24 26L11 34Z" fill="#10223b"/><path d="M24 19L29 31L24 43L19 31Z" fill="#ffcd6a"/></svg>
 <h1>星门防线</h1>
 <div class="meter">星门 <span id="life"></span></div>
 <div class="meter">晶矿 <span id="gold"></span></div>
 <div class="meter">波次 <span id="wave"></span></div>
 <nav>
 <button data-act="map">星图</button><button data-act="catalog">配装图鉴</button><button data-act="tech">科研</button>
 <button data-act="help" title="指挥手册">帮助</button>
 <button data-act="speed" id="speed"></button><button data-act="pause" id="pause">暂停</button><button data-act="exit" title="存档并返回大厅">退出</button>
 </nav></header>
 <section><div class="field">
 <canvas id="space" width="1800" height="972" aria-label="战场，点加号建造，再点泊位升级或回收"></canvas>
 <div class="tag" id="tag"></div><div id="mobileInfo"><button data-act="details">详情</button><button data-act="intel">侦察</button></div>
 <div id="hint" class="hint"></div></div>
 <aside><div class="side" id="info"></div><div id="incoming"></div></aside></section>
 <footer><div id="deck" class="deck"></div><div class="launch">
 <button data-act="aim" id="orb"></button><button class="gold" data-act="launch" id="go"></button></div></footer>
 </main><div id="veil" hidden><div class="panel"></div></div><div id="toast" role="status" hidden></div>`;
 ctx=$('#space').getContext('2d',{alpha:false});
 root.addEventListener('click',e=>{const b=e.target.closest('[data-act]');if(b&&!b.disabled){tone();command(b.dataset.act)}});
 $('#space').addEventListener('pointermove',e=>hover=locate(e));
 $('#space').addEventListener('pointerleave',()=>hover=null);
 $('#space').addEventListener('click',e=>{
  if(overlay)return;
  const p=locate(e);
  if(aim){if(orbital(g,p.x,p.y,fx)){aim=false;save();update()}return}
  const u=g.units.find(s=>s.pos===p.pos);
  if(u){selected=u;update();if(getComputedStyle($('aside')).display==='none')command('details');return}
  if(p.pos<0){selected=null;update();return}
  if(paused){notify('继续作战后即可建造');return}
  if(!build(g,map,p.pos)){notify('晶矿不足，可换用低价单位或回收已有建筑');return}
  selected=g.units.at(-1);tone(870);fx('wave',selected.x,selected.y,0,0,cyan,55);update();save()
 });
 dlg.addEventListener('cancel',e=>{e.preventDefault();command(overlay?'back':'pause')});
 dlg.addEventListener('keydown',e=>{
  e.stopPropagation();if(overlay||e.repeat)return;
  if(/^[1-6]$/.test(e.key))command('slot '+(Number(e.key)-1));
  if(e.code==='Space'&&e.target===host&&root.activeElement?.tagName!=='BUTTON'){e.preventDefault();command(g.phase==='plan'?'launch':'pause')}
 });
 document.addEventListener('visibilitychange',()=>{if(document.hidden&&dlg.open){if(g.phase==='live')paused=true;save();update()}});
 window.addEventListener('pagehide',()=>{if(dlg.open)save()})
}
function locate(e){
 const b=$('#space').getBoundingClientRect(),p={x:(e.clientX-b.left)*1000/b.width,y:(e.clientY-b.top)*540/b.height};
 let best=clamp(21*1000/b.width,41,64);p.pos=-1;map.pads.forEach((v,i)=>{const d=dist(v,p);if(d<best){best=d;p.pos=i}});return p
}
function open(){
 if(!dlg)mount();if(dlg.open)return;
 user=account();key='wss_star93_'+encodeURIComponent(user);profile=newProfile();
 try{const saved=JSON.parse(localStorage.getItem(key));if(saved?.deck?.length===6&&saved?.tech?.length===3)profile=saved}catch{}
 dlg.showModal();begin(profile.run||game(profile));tone();raf=requestAnimationFrame(frame)
}
gate.onclick=e=>{e.stopPropagation();open()};gate.onkeydown=e=>e.stopPropagation();
function begin(run){
 g=run;map=mapFor(g.level);
 const screen=$('#space'),ratio=Math.min(1.8,Math.max(1,Math.min(innerWidth/1000,innerHeight/540)*(window.devicePixelRatio||1)));
 screen.width=Math.round(1000*ratio);screen.height=Math.round(540*ratio);layer=sky(map);selected=hover=null;aim=false;effects=[];paused=g.phase==='live';last=acc=0;
 hide();deck();update();if(!['plan','live'].includes(g.phase))finish()
}
function frame(now){
 if(!dlg.open)return;
 const dt=last?clamp((now-last)/1000,0,.115):0;last=now;
 if(!overlay&&!paused&&!document.hidden){
  clock+=dt;acc+=dt*g.speed;
  while(acc>=1/30){
   acc-=1/30;
   if(g.phase==='live'){
    tick(g,map,1/30,fx);
    if(g.phase!=='live'){finish();acc=0;break}
   }
  }
  if(g.phase==='live'&&now-lastSaved>5000){lastSaved=now;save()}
  if(dirty||!frame.next||now>=frame.next){
   render(clock,dt);frame.next=now+(g.phase==='live'||effects.length?0:32);
   if(g.phase==='live'&&now>(frame.hud||0)){hud();frame.hud=now+140}
   dirty=false
  }
 }else if(dirty){render(clock,0);dirty=false}
 raf=requestAnimationFrame(frame)
}
const chosen=()=>model(g.chosen<4?0:1,g.deck[g.chosen]);
const modes=['战役','无尽舰潮','模拟靶场'];
function deck(){
 $('#deck').innerHTML=g.deck.map((id,i)=>{
  const m=model(i<4?0:1,id);
  return btn('slot '+i,'<small>'+(i<4?'塔':'舰')+(i+1)+'</small><i>'+m.cost+'</i>'+icon(m)+m.short,'card')
 }).join('');drawIcons($('#deck'))
}
function textAt(id,s){const a=$(id);if(a&&a.textContent!==String(s))a.textContent=s}
function hud(){
 textAt('#life',g.life+'/'+g.maxLife);textAt('#gold',g.gold);textAt('#wave',g.wave+(g.mode?'/∞':'/'+map.waves));
 textAt('#speed',g.speed+'×');textAt('#pause',paused?'继续':'暂停');
 const live=g.phase==='live';
 const a=$('#orb'),b=$('#go');
 const write=(el,s)=>{if(el.dataset.txt!==s){el.innerHTML=s;el.dataset.txt=s}};
 a.disabled=!live||paused||g.cd>0;
 write(a,aim?'取消瞄准':'轨道炮<span>'+(g.cd>0?Math.ceil(g.cd)+' 秒':'范围打击')+'</span>');
 write(b,live?(paused?'继续作战':'交战中')+'<span>剩余 '+(g.enemies.length+g.queue.length)+' 艘</span>':'迎击第 '+(g.wave+1)+' 波<span>启动航线  ›</span>');
 b.disabled=live&&!paused;
 textAt('#hint',paused?'已暂停 · 点「继续」返回战场':aim?'点航道释放轨道炮，打击范围内敌军':!g.units.length?'已选 '+chosen().short+' · 点亮蓝色 ＋ 部署，再迎击第一波':live?'击破 '+g.kills+' 艘 · 点击泊位可升级':'点 ＋ 继续部署，点已有单位升级或回收');
 all('.card').forEach((el,i)=>{el.classList.toggle('on',i===g.chosen);el.classList.toggle('poor',g.gold<model(i<4?0:1,g.deck[i]).cost)});
 if(selected){textAt('#kills',selected.kills);textAt('#damage',Math.round(selected.damage));const up=$('#info [data-act=up]');if(up)up.disabled=selected.level>=5||g.gold<costUp(selected)}
}
function details(m,u=null){
 let stats=m.k===2?{船体:m.hp,航速:Math.round(m.spd),装甲:Math.round(m.armor*100)+'%',漏损:m.leak}:{基础火力:+m.power.toFixed(1),间隔:+m.delay.toFixed(2)+'s',射程:u?Math.round(range(g,u)):m.range,晶矿:m.cost};
 return '<div class="spec">'+icon(m)+'<h3 style="color:'+m.color+'">'+m.name+'</h3><small>'+m.ref+'　'+category[m.k]+(u?'　Lv.'+u.level:'')+'</small></div><div class="stats">'+Object.entries(stats).map(([s,n])=>'<div>'+s+'<b>'+n+'</b></div>').join('')+'</div><div class="lines">'+m.text.map((s,i)=>'<div><b>'+axes(m.k)[i][parts(m.id)[i]][0]+'</b>'+s+'</div>').join('')+'</div>'
}
function info(){
 const u=selected,m=u?model(u.k,u.id):chosen();
 return '<div class="cap">'+(u?'泊位 '+pad(u.pos+1)+'　/　已部署':'待部署　/　蓝图 '+(g.chosen+1))+'</div>'+ (u?'<div class="row">'+btn('up',u.level>=5?'已满级':'升级 · '+costUp(u),'gold grow',u.level>=5||costUp(u)>g.gold)+btn('sell','回收 '+Math.floor(.8*u.spent))+'</div><div class="row spread">'+btn('stance','索敌 · '+tactical[u.stance<0?m.a:u.stance][0])+'<small>击破 <b id="kills">'+u.kills+'</b>　伤害 <b id="damage">'+Math.round(u.damage)+'</b></small></div>':'')+details(m,u)+(u?'':btn('edit','更换蓝图　›'))
}
function intel(){
 const live=g.phase==='live',n=g.wave+(live?0:1),fleet=new Map(),boss=wavePlan(g,n).find(e=>e.big);
 for(const e of wavePlan(g,n))fleet.set(e.id,(fleet.get(e.id)||0)+1);
 return '<div class="cap">'+(live?'本波敌情':'下一波侦察')+'　/　'+pad(n)+'</div>'+[...fleet].map(([id,count])=>{const m=model(2,id);return btn('enemy '+id,icon(m)+(boss?.id===id?'首领 · ':'')+m.short+'<i>× '+count+'</i>','enemy')}).join('')
}
function update(){
 dirty=true;
 $('#tag').innerHTML='<b>'+modes[g.mode]+' '+pad(g.level+1)+'</b>'+map.name;
 $('#info').innerHTML=info();$('#incoming').innerHTML=intel();drawIcons($('aside'));$('aside').scrollTop=0;hud()
}
function modal(id,title,body,narrow=false,locked=false){
 overlay=id;const p=$('.panel');p.className='panel'+(narrow?' narrow':'');
 p.innerHTML='<div class="bar"><h2>'+title+'</h2>'+(locked?btn('exit','存档退出'):btn('back','返回 ×'))+'</div>'+body;
 $('#veil').hidden=false;$('main').inert=true;p.scrollTop=0;drawIcons(p)
}
function hide(){
 overlay='';$('#veil').hidden=true;$('main').inert=false;$('.panel').innerHTML='';dirty=true;last=0
}
function finish(){
 aim=false;selected=null;update();
 if(g.mode===1)profile.best=Math.max(profile.best,g.wave-(g.phase==='lost'?1:0));
 if(g.phase==='pick'){
  modal('pick','跃迁补给 · 三选一','<div class="stack"><p>已守住 '+g.wave+' 波，增益在本局持续生效。</p>'+g.choice.map(j=>btn('take '+j,'<b>'+commands[j][0]+'</b>　'+commands[j][1],'large')).join('')+'</div>',true,true)
 }else if(['won','lost'].includes(g.phase)){
  const win=g.phase==='won',n=g.life===g.maxLife?3:g.life>=g.maxLife/2?2:1;
  if(win&&!g.settled){
   g.reward=Math.max(0,n-(profile.stars[g.level]||0));profile.coins+=g.reward;profile.stars[g.level]=Math.max(n,profile.stars[g.level]||0);g.settled=true
  }
  modal('result',win?'星门守住了　'+'★'.repeat(n):'星门失守',
   '<div class="stack"><p>'+map.name+' · 守住 '+(win?g.wave:g.wave-1)+' 波，累计击破 '+g.kills+' 艘。</p><p>'+(win?'本次获得 '+g.reward+' 枚科研星章。保留至少半数耐久可得两星，满耐久三星。':'试着在折返处部署群伤，搭配霜束减速，集中升级主要火力。')+'</p>'+
   (win&&g.level<47?btn('next','前往下一关','gold large'):'')+btn('again','重新挑战')+btn('map','返回星图')+'</div>',true,true)
 }else notify('第 '+g.wave+' 波已清除 · 晶矿到账');
 save()
}
function atlas(){
 modal('map','作战星图','<div class="stack"><div class="row spread"><p>战役 '+Object.keys(profile.stars).length+'/48　<i>★ '+Object.values(profile.stars).reduce((a,b)=>a+b,0)+'/144</i></p>'+btn('endless','无尽舰潮 · 最高 '+profile.best+' 波','on')+btn('target','模拟靶场')+'</div><small>全星区开放。无尽与靶场沿用当前关卡航道，切换关卡会重开战局。</small><div class="galaxy">'+sectors.map((s,i)=>'<div class="stack group"><b style="color:'+colors[i]+'">'+pad(i+1)+' '+s+'</b><div class="row">'+fronts.map((f,j)=>{
  const l=i*4+j;return btn('level '+l,f+'<i>'+('★'.repeat(profile.stars[l]||0)||'·')+'</i>',g.level===l?'on':'')
 }).join('')+'</div></div>').join('')+'</div></div>')
}
function start(l,m,id=0){
 txn=()=>{begin(game(profile,l,m,id));save()};
 if(!g.units.length&&!g.wave||g.phase==='won'||g.phase==='lost')txn();
 else modal('confirm','切换战局','<div class="stack"><p>将结束当前进度，保留星章、科技和蓝图收藏。</p><h3>'+modes[m]+' · '+mapFor(l).name+'</h3>'+btn('confirm','开始新战局','gold large')+'</div>',true)
}
function lab(){
 modal('tech','科研中心 · ★ '+profile.coins,'<div class="stack"><p>战役首次取得每颗星可获一枚星章。研究永久保留，下一局生效。</p>'+['晶矿储备 · 初始晶矿 +14','强化星门 · 耐久上限 +2','舰队火控 · 全军火力 +4%'].map((s,i)=>{
  let n=profile.tech[i];return '<div class="group row spread">'+s+'<i>Lv.'+n+'</i>'+btn('research '+i,n>=5?'已满级':'研发 ★ '+(n+1),'',n>=5||profile.coins<=n)+'</div>'
 }).join('')+'<p>本局指令　'+(g.perks.map((n,i)=>n?commands[i][0]+' ×'+n:'').filter(Boolean).join('、')||'尚未获得')+'</p></div>',true)
}
let cat;
function catalog(k,id=null){
 cat={k,id,filters:[-1,-1,-1,-1],fav:false,page:id===null?0:Math.floor(id/12),q:''};
 modal('catalog','舰队图鉴','<div class="stack"><div class="tabs row">'+category.map((name,i)=>btn('tab '+i,name+' 10,368',k===i?'on':'')).join('')+'</div><div class="catalog"><div class="stack"><div class="row"><input class="grow" placeholder="名称或编号，如 '+prefix[k]+'00001" id="query" maxlength="35">'+btn('only','★ 收藏')+btn('tab '+k,'清空')+'</div><div class="filters">'+axes(k).map((arr,i)=>'<select aria-label="筛选条件'+i+'"><option value="-1">'+(k===2?['全部舰型','船体','行为','变异']:['全部基型','武装','战术','改装'])[i]+'</option>'+arr.map(([s],a)=>'<option value="'+a+'">'+s+'</option>').join('')+'</select>').join('')+'</div><div class="results"></div><div class="row spread" id="pages"></div></div><div class="side" id="preview"></div></div></div>');
 function filter(){
  cat.q=$('#query').value.trim().toUpperCase();cat.page=0;cat.id=null;cat.filters=Array.from(all('select'),s=>Number(s.value));results()
 }
 $('#query').oninput=filter;all('select').forEach(el=>el.onchange=filter);
 results()
}
function results(){
 const {k,q,filters,fav}=cat,ids=[],arr=axes(k),likes=new Set(profile.fav[k]);
 for(let i=0;i<COUNT;i++){
  if(fav&&!likes.has(i))continue;
  const p=parts(i);if(filters.some((v,j)=>v!==-1&&p[j]!==v))continue;
  if(q){
   const [b,w,a,m]=p;
   if(!(prefix[k]+pad(i+1,5)).includes(q)&&!(arr[1][w][0]+arr[0][b][0]+' · '+arr[2][a][0]+arr[3][m][0]).includes(q))continue
  }
  ids.push(i)
 }
 const pages=Math.ceil(ids.length/12);cat.page=clamp(cat.page,0,Math.max(0,pages-1));
 const page=ids.slice(cat.page*12,cat.page*12+12);
 if(!page.includes(cat.id))cat.id=page[0];
 $('#pages').innerHTML=btn('prev','上一页','',!cat.page)+'<small>'+ids.length+' 项　'+(ids.length?cat.page+1:0)+' / '+pages+'</small>'+btn('more','下一页','',cat.page>=pages-1);
 $('.results').innerHTML=page.map(id=>{
  const m=model(k,id);return btn('view '+id,icon(m)+'<div>'+m.name+'<br><small>'+m.ref+(likes.has(id)?' ★':'')+'</small></div>',cat.id===id?'on':'')
 }).join('')||'<p>没有匹配项</p>';drawIcons($('.results'));preview()
}
function preview(){
 const {k,id}=cat,s=$('#preview');if(id==null){s.innerHTML='';return}
 const m=model(k,id);s.innerHTML=details(m)+btn('fav',profile.fav[k].includes(id)?'★ 已收藏':'☆ 加入收藏')+(k===2?btn('test','在靶场迎击此舰','gold'):'<small>选择快捷栏位替换，已部署单位保持原装。</small><div class="row">'+(k?[4,5]:[0,1,2,3]).map(i=>btn('equip '+i,'装入 '+(i+1),g.deck[i]===id?'on':'')).join('')+'</div>');
 drawIcons(s)
}
function help(){
 modal('help','指挥手册','<div class="stack"><h3>01　布防</h3><p>从下方选择蓝图，点击蓝色加号部署。前四格是固定防御塔，后两格是能离开泊位追敌的友军。建议先在拐角建星爆井，附近再补脉冲塔。</p><h3>02　迎击</h3><p>敌舰沿箭头向星门进发，漏过首领会损失 10 耐久。交战时点轨道炮再点战场，可引发范围伤害及减速。每守住三波可三选一补给。</p><h3>03　临场改装</h3><p>点已有泊位升至五级、八折回收或切换索敌战术与对应加成。图鉴按 12 基型 × 12 武装或船体 × 9 战术 × 8 改装构成每类 10,368 种配置。可随时替换快捷栏，模拟靶场起始 9,999 晶矿。</p><h3>04　远征</h3><p>星图可选 48 关。通关星章可用于科研，无尽每五波出现首领。每个本地账号独立保存最近一局，退出后可续战。数字键 1–6 选蓝图。</p>'+btn('sound','战斗音效　'+(profile.sound?'开启':'关闭'))+btn('again','重新开始本局')+'</div>',true)
}
function command(action){
 const [a,s]=action.split(' '),n=Number(s);
 switch(a){
 case 'exit':save();cancelAnimationFrame(raf);dlg.close();layer=null;effects=[];return;
 case 'back':if(['pick','result'].includes(overlay)){notify('请先选择下一步，或存档退出');return}hide();if(['won','lost','pick'].includes(g.phase))finish();return;
 case 'map':return atlas();
 case 'level':return start(n,0);
 case 'endless':return start(g.level,1);
 case 'confirm':return txn();
 case 'again':return start(g.level,g.mode,g.custom);
 case 'next':return start(g.level+1,0);
 case 'help':return help();
 case 'sound':profile.sound=!profile.sound;save();return help();
 case 'tech':return lab();
 case 'research':{const v=profile.tech[n];if(v<5&&profile.coins>v){profile.coins-=v+1;profile.tech[n]++;save()}return lab()}
 case 'details':return modal('details','泊位管理','<div class="side">'+info()+'</div>',true);
 case 'intel':return modal('intel','航道侦察',intel(),true);
 case 'target':return catalog(2);
 case 'enemy':return catalog(2,n);
 case 'catalog':case 'edit':return catalog(chosen().k,chosen().id);
 case 'tab':return catalog(n);
 case 'view':
  cat.id=n;all('.results button').forEach(el=>el.classList.toggle('on',el.dataset.act===action));preview();
  if(window.innerWidth<=810)$('#preview').scrollIntoView({block:'nearest'});return;
 case 'only':cat.fav=!cat.fav;cat.page=0;$('[data-act=only]').classList.toggle('on',cat.fav);return results();
 case 'prev':case 'more':cat.page+=a==='more'?1:-1;return results();
 case 'fav':{
  const list=profile.fav[cat.k],i=list.indexOf(cat.id);
  if(i<0)list.push(cat.id);else list.splice(i,1);save();return results()
 }
 case 'test':return start(g.level,2,cat.id);
 case 'equip':profile.deck[n]=g.deck[n]=cat.id;deck();hide();notify('蓝图已装入 '+(n+1)+' 号栏位');
 // fall through
 case 'slot':selected=null;aim=false;g.chosen=n;break;
 case 'speed':g.speed=g.speed%3+1;break;
 case 'pause':aim=false;paused=!paused;break;
 case 'launch':
  if(paused){paused=false;if(g.phase==='live')break}
  if(!g.units.length){notify('先点战场上的 ＋ 部署单位');return}
  launch(g);if(g.queue.some(e=>e.big))notify('旗舰来袭 · 首领突破将损失 10 点耐久');selected=null;break;
 case 'aim':if(!paused&&g.phase==='live'&&g.cd<=0)aim=!aim;break;
 case 'take':apply(g,n);hide();break;
 case 'up':case 'sell':case 'stance':
  if(!selected)return;
  if(a==='sell'){sell(g,selected);selected=null}
  else if(a==='up')upgrade(g,selected);
  else selected.stance=((selected.stance<0?model(selected.k,selected.id).a:selected.stance)+1)%9;
  if(overlay)hide();break;
 default:return
 }
 update();save()
}
})();
