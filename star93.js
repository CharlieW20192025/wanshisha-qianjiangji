/* 万界狂想曲 · 星门防线 | 48 星区关卡、镜像航线与无尽舰潮 */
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
const tactical=[['猎首','锁定最靠近星门的敌人，伤害 +9%'],['斩将','先猎护航舰，再锁定最厚船体，对精锐增伤'],['补刀','追击残血敌人，低血时增伤'],['就近','攻击最近目标，近距离增伤'],['拦截','优先打击高速舰，对快舰增伤'],['破阵','优先攻击护盾最厚的船，强化破盾'],['封锁','优先攻击后队，伤害 +17%'],['狙击','锁定最远目标，远距离增伤'],['群猎','优先攻击密集编队，附近敌军越多伤害越高']];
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
function routes101(level){
 const sector=level>>2,sub=level%4;
 let src=paths[(sector*5+sub)%6].map(([x,y],i,arr)=>[x+(i&&i<arr.length-1?Math.sin(level*.68+i)*12:0),(sector%2?540-y:y)+Math.sin(level*1.47)*16]);
 const roads=[route(src)];
 if(sub>=2)roads.push(route(src.map(([x,y],i)=>[x,i>=src.length-2?y:540-y])));
 return {sector,sub,roads}
}
function mapFor(level){
 const {sector,sub,roads}=routes101(level)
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
// 作战星图与远征沿用同一套难度名称。原有续战默认巡航，模拟靶场保留基准靶值。
const fleets120=[
 {name:'巡航',hull:1.15,speed:1.045,more:2,gap:.95,note:'精锐领航，首领身后跟进护卫。'},
 {name:'标准',hull:1.32,speed:1.09,more:4,gap:.88,note:'突击舰两段冲锋。沿航道分段布防，用霜束拖慢冲锋。'},
 {name:'铁血',hull:1.53,speed:1.145,more:7,gap:.81,note:'金环护航舰掩护同路僚舰。切换斩将，或用裂甲穿透。'},
 {name:'深渊',hull:1.78,speed:1.2,more:12,gap:.75,note:'护航舰掩护跃迁。紫色倒计时结束前用减速、定身或轨道炮打断。'}
];
const fleetLevel=g=>Number.isInteger(g?.fleetTier)&&fleets120[g.fleetTier]?g.fleetTier:0;
const newProfile=()=>({fleetTier:0,deck:defaults.slice(),fav:[[],[],[]],stars:{},best:0,coins:0,tech:[0,0,0],sound:true,run:null});
function game(meta,level=0,mode=0,custom=0){
 return {deck:meta.deck.slice(),level,mode,custom,fleetTier:fleetLevel(meta),seed:hash(11+level*303+mode+(mode===1?Date.now():0)),time:0,speed:1,gold:(mode===2?9999:270)+meta.tech[0]*14,life:20+meta.tech[1]*2,maxLife:20+meta.tech[1]*2,wave:0,kills:0,boost:meta.tech[2]*.04,phase:'plan',perks:Array(9).fill(0),units:[],enemies:[],queue:[],timer:0,cd:0,uid:1,chosen:0,choice:[],}
}

// 星门战令。状态只属于本局，沿用已有存档；旧战局从下一波接入。
const orders129=(()=>{
 const expedition=false;
 const enabled=g=>expedition?!g.duel&&!g.sandbox:g.mode!==2;
 const patterns=[
 ['前哨','常规队形。优先覆盖交叉火力区。'],
 ['疾行','每三名敌军中有一名快攻手，移速提高 22%。可用减速拦截。'],
 ['铁壁','每四名敌军中有一名重装兵，耐久提高 32%，移速降低 14%。优先集火。'],
 ['潮涌','每四名一组冲阵，组内间隔缩短，组间有喘息时间。留好范围火力。'],
 ['折返','每五名敌军中有三名集中进攻同一入口。单路时他们改为加速 14%。'],
 ['背水','非首领敌人在耐久低于四成时加速 28%。尽早斩杀。'],
 ['断后','每波最后两名普通敌军晋升精英。不要过早用完技能。']
 ];
 const names=['常规防守','滴水不漏','静默作战','闪电战'];
 const tactics=['','火力全开','迟滞力场','紧急抢修'];
 const waveNo=g=>g.wave+(g.phase==='plan'?1:0);
 const pattern=(g,w)=>!enabled(g)||w===1?0:1+(w-2+g.level*5)%6;
 const hp=g=>expedition?g.buildings[0].hp:g.life;
 const cap=g=>expedition?g.buildings[0].max:g.maxLife;
 const points=g=>Math.max(0,Math.min(6,Math.floor(Number(g.orders129?.points)||0)));
 function prepare(g,w,a){
  if(!enabled(g))return a;
  const id=pattern(g,w),lanes=expedition?g.map.doors.length:(g.level%4>=2?2:1);
  let left=2;
  for(let i=a.length-1;i>=0;i--){
   const x=a[i];
   if(x.big||x.k===8)continue;
   if(id===1&&i%3===0)x.rush129=1.22;
   if(id===2&&i%4===1)x.heavy129=true;
   if(id===4&&i%5<3){
    if(lanes>1)x[expedition?'l':'lane']=(w+g.level)%lanes;
    else x.rush129=1.14
   }
   if(id===6&&!x.elite&&left>0){x.elite=true;left--}
  }
  return a
 }
 function start(g){
  if(!enabled(g))return;
  const old=g.orders129||{},task=[1,2,3].includes(old.task)?old.task:0;
  g.orders129={points:points(g),cleared:old.cleared||0,chain:old.chain||0,last:old.last||'',task,w:g.wave,kind:pattern(g,g.wave),start:g.time,deadline:g.time+Math.ceil((expedition?31:21)+g.queue.length*.85),hp:hp(g),used:0,until:0,failed:false,settled:false}
 }
 function observe(g){
  const r=g.orders129;
  if(!r||!r.task||r.failed||r.settled)return;
  if(r.task===1&&hp(g)<r.hp||r.task===3&&g.time>r.deadline)r.failed=true
 }
 function settle(g){
  const r=g.orders129;if(!r||r.w!==g.wave||r.settled)return;
  observe(g);r.settled=true;
  const win=r.task&&!r.failed;
  r.chain=win?Math.min(3,r.chain+1):0;
  const earn=win?2:1,bonus=win?(expedition?24:12)+r.chain*(expedition?6:3):0;
  r.points=Math.min(6,points(g)+earn);
  if(bonus)g[expedition?'ore':'gold']+=bonus;
  r.cleared=(r.cleared||0)+(win?1:0);
  r.last='第 '+g.wave+' 波 · '+(win?names[r.task]+'达成，晶矿 +'+bonus:r.task?'挑战未达成':'防守成功')+' · 战令 '+r.points+'/6';
  r.task=0;r.until=0;r.kind=0
 }
 function order(g,n){
  if(!enabled(g)||!Number.isInteger(n)||n<0||n>3)return '';
  if(g.phase==='plan'){
   const r=g.orders129??={points:0,chain:0};r.task=n;return '下波 · '+names[n]
  }
  const r=g.orders129;
  if(!n||g.phase!=='live'||!r||r.w!==g.wave||r.settled||r.used||points(g)<2||r.task===2&&!r.failed||n===3&&hp(g)>=cap(g))return '';
  observe(g);r.points-=2;r.used=n;
  if(n===3){
   if(expedition)g.buildings[0].hp=Math.min(cap(g),hp(g)+Math.ceil(cap(g)*.12));
   else g.life=Math.min(cap(g),g.life+3)
  }else r.until=g.time+(n===1?6:5);
  return tactics[n]+' · 剩余 '+r.points+' 战令'
 }
 function hull(g,item){
  if(!enabled(g)||!g.orders129)return 1;
  const w=g.wave;
  return (1+Math.min(.105,.025+.012*(w-1)))*(item.heavy129?1.32:1)
 }
 function pace(g,e){
  const r=g.orders129;if(!r)return 1;
  return (r.kind===5&&!e.big&&e.kind!==8&&e.hp<.4*e.max?1.28:1)*(r.used===2&&g.time<r.until?.56:1)
 }
 function gap(g){
  if(!g.orders129)return 1;
  return g.orders129.kind===3?(g.queue.length%4===0?1.84:.65):g.wave>=4?.965:1
 }
 function power(g){const r=g.orders129;return r?.used===1&&g.time<r.until?1.36:1}
 function status(g){
  const r=g.orders129;
  if(g.phase==='live'&&r?.used&&r.until>g.time)return tactics[r.used]+' '+Math.ceil(r.until-g.time)+'秒';
  const id=g.phase==='live'?r?.kind:pattern(g,waveNo(g));
  if(r?.task&&g.phase==='live'&&r.failed)return '失约 · '+points(g)+'令';
  if(r?.task===3&&g.phase==='live')return '限时 '+Math.max(0,Math.ceil(r.deadline-g.time))+'秒';
  return (patterns[id]?.[0]||'常规')+' · '+points(g)+'令'
 }
 function panel(g){
  const live=g.phase==='live',r=g.orders129||{},id=live?r.kind:pattern(g,waveNo(g)),p=patterns[id]||patterns[0],task=r.task||0;
  const row=(n,title,body,off=false,active=false)=>'<button type="button" '+(expedition?'data-cmd':'data-act')+'="order129 '+n+'" '+(off?'disabled':'')+' style="display:block;width:100%;white-space:normal;text-align:left;padding:10px 12px;margin:6px 0;border:1px solid '+(active?'#ffc86b':'#42617b')+';background:'+(active?'#463525':'#11263c')+';color:#f1f7ff;line-height:1.5"><b style="color:'+(active?'#ffda91':'#80e6dc')+'">'+(active?'✓ ':'')+title+'</b><span style="display:block;color:#c1d5e6;font-size:12px">'+body+'</span></button>';
  let h='<div style="line-height:1.55;font-size:13px;text-align:left"><div style="background:linear-gradient(110deg,#174050,#102339);padding:12px;border-left:3px solid #53d8ce"><strong style="color:#ffda89">第 '+waveNo(g)+' 波　'+p[0]+'　·　战令 '+points(g)+'/6</strong><br>'+p[1]+'</div>';
  const limit=expedition?g.limit:g.mode===0?6+g.level%4+Math.floor(g.level/16):0;
  const next=waveNo(g)+1;
  if(!limit||next<=limit)h+='<div style="color:#a2c6df;margin:6px 0">下一波　'+patterns[pattern(g,next)][0]+(limit&&next===limit?'　·　末波':'')+'</div>';
  if(!live){
   const secs=Math.ceil((expedition?31:21)+(expedition?wave(g):wavePlan(g,g.wave+1)).length*.85);
   h+='<p>'+(String(r.last||"").replace(/[<>&]/g,"")||'开战前自选挑战，默认常规防守。')+'</p>守住一波得 1 令。挑战成功改得 2 令并加晶矿，连续成功奖励提高，最多三档。'
     +[ '无附加条件。战令攒满 2 枚可在交战时支援。', (expedition?'中枢':'星门')+'本波不能受到伤害，事后抢修不算。','本波不用'+(expedition?'指挥技能':'轨道炮')+'和战令支援。','在 '+secs+' 秒内结束本波，按战斗时间计算。'].map((d,i)=>row(i,names[i],d,false,i===task)).join('')
  }else{
   const off=!!r.used||points(g)<2||task===2&&!r.failed;
   h+='<p>'+names[task]+(r.failed?' · 已失守，仍可获得守波战令':task===3?' · 还剩 '+Math.max(0,Math.ceil(r.deadline-g.time))+' 秒':'')+'</p>'+(r.used?'本波已用 · '+tactics[r.used]:task===2&&!r.failed?'静默作战期间不可支援':'每波限用一次，每次消耗 2 枚战令。')
    +row(1,tactics[1],expedition?'6 秒内对敌军伤害提高 36%。':'6 秒内防御塔和舰队直接攻击提高 36%。',off)
    +row(2,tactics[2],'5 秒内全场敌军移速降低 44%，包含新进场的敌军。',off)
    +row(3,tactics[3],expedition?'立即修复中枢 12% 最大耐久。':'立即恢复星门 3 点耐久。',off||hp(g)>=cap(g))
  }
  return h+'</div>'
 }
 return {enabled,prepare,start,observe,settle,order,hull,pace,gap,power,status,panel}
})();


function wavePlan(g,w){
 const trial=g.mode===2,level=g.level,last=6+level%4+Math.floor(level/16),boss=g.mode===0?w===last:w%5===0;
 const tier=fleetLevel(g),conf=fleets120[tier];
 const n=Math.min(56,5+w*2+Math.floor(level/6)+(trial?0:conf.more+Math.floor(w/4))),arr=[];
 const commandAt=trial?n-1:n-3-tier;
 for(let i=0;i<n;i++){
  const big=boss&&i===commandAt,r=hash(g.seed+Math.imul(w,49231)+(i%4===0?1:w>3&&i%4===2?2:0));
  let id=trial?g.custom:level===0&&w<=2&&g.mode===0?code(w===1?0:2,2,0,1):code(big?11:w<4?[0,1,2,3,4,7,9][r%7]:r%12,(r>>>7)%12,(r>>>11)%9,(r>>>17)%8);
  const stride=[8,7,6,4][tier],elite=trial?w>=3&&i%8===7:(w>1||tier>=2)&&i%stride===Math.min(2,stride-1);
  const item={id,big,elite:!big&&elite,lane:i%2};
  if(!trial&&tier&&!big){
   // 两条路交替放出先导与僚舰。首领、分裂出的子舰均不获得编队能力。
   const p=i%8;
   if(tier>=2&&p===(w%2?0:1)){item.drill121=2;item.elite=true}
   else if(tier===3&&p===(w%2?2:3))item.drill121=3;
   else if(i%4===1||i%4===2)item.drill121=1
  }
  arr.push(item)
 }return orders129.prepare(g,w,arr)
}
function spawn(g,map,item){
 const m=model(2,item.id),wave=g.wave,rank=item.big?3.8:item.elite?1.55:1;
 const factor=(.76+.115*wave+.011*wave*wave)*(1+.025*g.level)*(g.mode===1?Math.pow(1.055,Math.max(0,wave-9)):1);
 const conf=fleets120[fleetLevel(g)],scale=g.mode===2?1:conf.hull*(item.big?1.09:item.elite?1.04:1);
 const hp=Math.ceil(m.hp*rank*factor*scale*orders129.hull(g,item)),lane=item.lane%map.roads.length;
 const e={id:item.id,uid:g.uid++,lane,big:item.big,elite:item.elite,hp,max:hp,shield:Math.round(hp*m.shield),armor:m.armor,d:0,age:0,spd:m.spd*(g.mode===2?1:conf.speed)*(item.big?.73:1)*(1+Math.min(.4,g.level*.006+wave*.009)),slow:0,freeze:0,vuln:0,fire:0,dot:0,slowPower:0,child:false,...map.roads[lane].lut[0]};
 if(g.mode!==2&&item.drill121)e.drill121=item.drill121;
 e.spd*=item.heavy129?.86:item.rush129||1;
 g.enemies.push(e);return e
}
const costUp=u=>Math.round(model(u.k,u.id).cost*(.62+.29*u.level));
const range=(g,u)=>model(u.k,u.id).range*(1+.075*(u.level-1)+.16*g.perks[1]);
const net99=(g,k,id,pay=false)=>globalThis.Market99?.discount(g,k,id,model(k,id).cost,pay)??model(k,id).cost;
function build(g,map,pos){
 const k=g.chosen>=4?1:0,id=g.deck[g.chosen],m=model(k,id),p=map.pads[pos];
 if(!p||g.gold<net99(g,k,id)||g.units.some(v=>v.pos===pos))return false;
 const price=net99(g,k,id,true);if(g.gold<price)return false;
 g.gold-=price;g.units.push({k,id,pos,level:1,spent:price,x:p.x,y:p.y,r:-1.57,cd:.04,count:0,kills:0,last:0,focus:0,stance:-1,damage:0});return true
}
function upgrade(g,u){
 const v=costUp(u);if(u.level>=5||g.gold<v)return false;
 g.gold-=v;u.level++;u.spent+=v;return true
}
function sell(g,u){if(!g.units.includes(u))return;g.gold+=Math.floor(u.spent*.8);g.units.splice(g.units.indexOf(u),1)}
function launch(g){
 if(g.phase!=='plan'||!g.units.length)return;
 g.wave++;g.phase='live';g.queue=wavePlan(g,g.wave);orders129.start(g);g.timer=0;g.cd=Math.max(0,g.cd-6)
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
 if(e.escort121&&kind!==3)d*=.62;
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
 if(g.orders129?.task===2)g.orders129.failed=true;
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
  const rank=[e.progress,e.max,-e.hp,-d,e.spd,e.shield,-e.progress,d,e.near][style]+(u.k&&m.b===8&&e.elite?1000:0)+(style===1&&e.drill121===2?1e12:0);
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
  let n=base*scale*orders129.power(g);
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
 hit(target,1);fx(m.b===2?'shell':'ray',u.x,u.y,target.x,target.y,col,m.b===8?5:2,m.w,m.b);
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
// 位置和技能计时均属于战局，暂停、切速、读档不重置跃迁。
const wind121=1.85;
function leap121(e,r,dt,fx){
 if(e.done121||e.d<r.len*.216)return;
 if(e.jump121==null){
  e.jump121=wind121;e.to121=Math.min(r.len*.76,e.d+Math.max(e.spd*(wind121+.8),r.len*.18));
  if(e.to121<=e.d){e.done121=true;return}
 }
 e.jump121=Math.max(0,e.jump121-dt);
 if(e.slow>0||e.freeze>0){
  e.done121=true;e.jump121=0;e.vuln=Math.max(e.vuln,2.2);
  fx('wave',e.x,e.y,0,0,'#79ffff',54);return
 }
 if(e.jump121>0)return;
 e.done121=true;
 if(e.to121>e.d){
  const p=r.lut[Math.min(r.lut.length-1,Math.floor(e.to121))];
  fx('arc',e.x,e.y,p.x,p.y,'#e693ff',4);e.d=e.to121
 }
}
function tick(g,map,dt,fx=()=>{}){
 if(g.phase!=='live')return;
 g.time+=dt;g.cd=Math.max(0,g.cd-dt);g.timer-=dt;
 if(g.timer<=0&&g.queue.length){
  spawn(g,map,g.queue.shift());
  const tier=fleetLevel(g),interval=Math.max(.28,.76-.022*g.wave);
  // 留出下一组之间的空隙，让玩家能转火和选准轨道炮的落点。
  g.timer=g.mode===2?interval:interval*orders129.gap(g)*fleets120[tier].gap*(tier===0?1:g.queue.length%4===0?1.34:.85)
 }
 for(const e of g.enemies){
  if(e.hp<=0)continue;
  const m=model(2,e.id),r=map.roads[e.lane],a=e.age;e.age+=dt;
  e.near=0;e.pop=Math.max(0,(e.pop||0)-dt);
  let fast=false;
  if(e.escort121)e.escort121=0;
  for(const ally of g.enemies)if(e!==ally&&ally.hp>0&&Math.abs(e.x-ally.x)<108&&dist(e,ally)<108){
   e.near++;const v=model(2,ally.id);
   if(ally.drill121===2&&e.lane===ally.lane&&e.drill121!==2&&!e.child)e.escort121=ally.uid;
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
  if(e.drill121===1){
   e.burst121=(e.progress>.15&&e.progress<.28||e.progress>.61&&e.progress<.74)&&e.slow<=0&&e.freeze<=0;
   if(e.burst121)v*=1.72
  }
  if(e.drill121===3){
   leap121(e,r,dt,fx);
   if(e.jump121>0)v*=.28
  }
  if(m.a===1&&e.age%4<1)v*=1.62;
  if(m.a===2)v*=e.progress>.5?1.64:.81;
  if(m.a===3&&e.age<3)v*=1.65;
  if(e.freeze<=0){
   e.d+=v*dt*orders129.pace(g,e)*(1-(e.slow>0?e.slowPower:0));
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
   if(!e.child)for(let i=0;i<(m.b===5?2:0)+(m.m===4?1:0);i++)born.push({...e,uid:g.uid++,d:Math.max(0,e.d-26*i),hp:e.max*.21,max:e.max*.21,shield:0,child:true,big:false,elite:false,fire:0,age:0,drill121:0,escort121:0,burst121:false,jump121:0,to121:0,done121:true,spd:e.spd*1.21})
  }return false
 });
 g.enemies.push(...born);
 orders129.observe(g);
 if(g.life<=0){g.phase='lost';return}
 if(!g.queue.length&&!g.enemies.length){
  orders129.settle(g);
  g.gold+=42+18*g.units.filter(u=>model(u.k,u.id).b===11).length;
  g.phase='plan';
  if(g.mode===0&&g.wave>=map.waves)g.phase='won';
  else if(g.wave%3===0){
   const choices=[0,1,2,3,4,5,6,7,8].filter(a=>a!==4||g.life<g.maxLife);
   g.choice=[];for(let j=0;j<3;j++)g.choice.push(choices.splice(hash(g.seed+g.wave*45+j)%choices.length,1)[0]);g.phase='pick'
  }
 }
}
if(typeof document==='undefined'){module.exports={orders129,model,code,parts,COUNT,axes,newProfile,game,mapFor,build,upgrade,sell,launch,apply,tick,wavePlan,orbital,commands,range};return}


// 每类武器独立的炮口与弹道。伤害在固定步长的战斗逻辑中结算。
function tracer(c,e,k){
 const {x,y,X,Y,col,r,gun,bay}=e,dx=X-x,dy=Y-y,L=Math.hypot(dx,dy)||1;
 c.save();c.translate(x,y);c.rotate(Math.atan2(dy,dx));
 const beam=(p,color,width)=>path(c,p,null,color,width);
 const bolt=(x,y,length,hue,breadth=2)=>{
  beam([x-length,y,x,y],hue+'57',breadth*3.2);beam([x-length,y,x,y],hue,breadth);
  beam([x-length*.65,y,x,y],white,breadth*.46);glow(c,x,y,10,hue)
 };
 const u=1-(1-k)**3,tip=Math.max(8,L*u);
 if(e.kind==='arc'||bay===4||gun===4){
  let p=[0,0];for(let i=1;i<12;i++)p.push(L*i/12,(hash(i+Math.floor(k*9)*482)%22-11)*S(i*PI/12));
  p.push(L,0);beam(p,col+'68',6);beam(p,white,1.9)
 }else if(bay===6||gun===1){
  for(let j=0;j<10;j++){
   const i=(j*.13+k)%1,a=i*L,d=S(j*7.7+i*9)*i*11;
   glow(c,a,d,5+i*13,j%3?'#ff6821':'#ffb847')
  }
  beam([8,0,L,0],'#ffd36a',1.8)
 }else if(bay===5||gun===6){
  for(let j=-1;j<=1;j++){
   const d=j*19*S(k*PI);
   beam([10,j*6,L*.5,j*15,tip,d],col+'5a',1.4);
   bolt(tip,d,13,energyColor(j),2.3)
  }
 }else if(bay===1||bay===8||gun===0){
  beam([0,0,L,0],col+'42',r*4);beam([0,0,L,0],col,r*1.6);beam([0,0,L,0],white,r*.58);
  for(let j=-1;j<=1;j+=2)bolt(tip,j*(1-k)*6,18,col,1.5)
 }else if(gun===2||gun===11||bay===3){
  for(let j=1;j<7;j++){
   const z=tip*j/6;
   c.beginPath();c.ellipse(z,0,3,6+3*S(j+k*11),0,0,TAU);c.strokeStyle=col;c.lineWidth=1.6;c.stroke()
  }
  bolt(tip,0,Math.min(L,36),white,2)
 }else if(gun===5||gun===8||gun===9){
  for(let s of [-1,1]){
   let points=[];for(let i=0;i<=24;i++)points.push(i/24*L,s*6*S(PI*i/24)*S(i*.85+k*13));
   beam(points,col,2)
  }
  glow(c,tip,0,18,col)
 }else{
  for(let j=0;j<3;j++)if(tip>j*12)bolt(tip-j*12,0,8,col,3.1)
 }
 function energyColor(j){return j===0?white:col}
 glow(c,L,0,14+r*2,col);c.restore()
}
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
function label(c,x,y,s,color,size=14){c.font='700 '+size+'px '+window.WssLetter.face;c.textAlign='center';c.fillStyle=color;if(tall95.matches){c.save();c.translate(x,y);c.rotate(PI/2);c.fillText(s,0,0);c.restore()}else c.fillText(s,x,y)}
// 预烘焙星云、城市行星、星冕、轨道残骸及远景母舰。
const tall95=matchMedia('(orientation:portrait) and (max-width:1050px),(max-aspect-ratio:4/5)')
const orbit95=new Image(),parts95=new Image(),discs95=[]
function load95(){
 if(orbit95.src)return
 orbit95.onload=()=>{if(dlg.open&&g){layer=sky(map);dirty=true;wake93()}}
 parts95.onload=()=>{
  const w=parts95.width/2,h=parts95.height/2
  for(let i=0;i<4;i++){
   const pic=sheet(300),pen=pic.getContext('2d');pen.imageSmoothingQuality='high'
   pen.drawImage(parts95,w*(i%2),h*(i>>1),w,h,0,0,300,300);discs95.push(pic)
  }
  if(dlg.open&&g){layer=sky(map);dirty=true;wake93()}
 }
 orbit95.src='ink/orbit95.webp';parts95.src='ink/gates95.webp'
}
function portal95(c,i,x,y,size,t){
 c.save();c.translate(x,y);c.drawImage(discs95[i],-size/2,-size/2,size,size)
 c.beginPath();c.arc(0,0,size*.196,0,TAU);c.clip();c.rotate(t*(i===1?-.58:.75))
 c.drawImage(discs95[i],-size/2,-size/2,size,size);c.restore()
}
// 细丝状星云由多层低分辨率噪声叠加，避免实时像素运算。
let mistCache101;
function mist101(i){
 if(mistCache101?.i===i)return mistCache101.el;
 const el=sheet(512,300),c=el.getContext('2d'),p=c.createImageData(512,300);
 const noise=new Float32Array(65536);
 for(let j=0;j<noise.length;j++)noise[j]=hash(j+855*i)/4294967296;
 function sample(x,y){
  const n=Math.floor(x),m=Math.floor(y),u=(n+256*m)&65535;
  x-=n;y-=m;x=x*x*(3-2*x);y=y*y*(3-2*y);
  return mix(mix(noise[u],noise[(u+1)&65535],x),mix(noise[(u+256)&65535],noise[(u+257)&65535],x),y)
 }
 const tone=parseInt(colors[i].slice(1),16),a=tone>>16,b=tone>>8&255,d=tone&255;
 for(let j=0;j<512*300;j++){
  const x=j%512/512,y=Math.floor(j/512)/300,u=x*4,v=y*4;
  let q=sample(u,v),n=sample(u*2+q,v*2-q)*.6+sample(u*6,v*6)*.22+sample(u*16,v*16)*.13+sample(u*39,v*39)*.05;
  let bend=i%3===0?x*.55+y-.65:i%3===1?x*.83-y+.04:Math.hypot(x-.57,y-.33)-.36;
  let ridge=Math.max(0,1-2.4*Math.abs(bend+.46*(n-.5)+.45*(q-.5)));
  const f=ridge**2*(.7+1.6*n)*(.6+.4*noise[j&65535]),h=f**4;
  p.data[j*4]=a*f*.43+h*42;p.data[j*4+1]=b*f*.43+h*22;p.data[j*4+2]=d*f*.5+h*28;
  p.data[j*4+3]=255
 }
 c.putImageData(p,0,0);mistCache101={el,i};return el
}
function flare101(c,x,y,r,col){
 c.save();c.translate(x,y);c.globalCompositeOperation='lighter';
 glow(c,0,0,r*.85,col+'7a');glow(c,0,0,r*.28,'#ffce7ede');glow(c,0,0,r*.11,'#fffcd2');
 c.scale(1,.018);glow(c,0,0,r*2,'#ffdc99d8');c.restore()
}
function event101(c,i,w,h){
 const s=Math.min(w,h),x=w*(i%2?.70:.37),y=h*(i%2?.42:.64);
 if(i===1||i===5||i===11){
  c.save();c.translate(x,y);const R=s*.13;
  glow(c,0,0,R*2.7,'#ff5a23e6');
  for(let j=0;j<85;j++){
   const a=j*.18,r=R*(.91+.38*hash(j)/4294967296);
   circle(c,0,0,r,null,j%3?'#ff942489':'#ffdd8888',1.5,a,a+.3)
  }
  circle(c,0,0,R,'#270d22','#fffdba',2);glow(c,0,0,R,'#030721');
  flare101(c,R*.77,-R*.63,R,'#ff6936');c.restore()
 }
 if([3,6,8,10,11].includes(i)){
  const r=s*(i===11?.78:.41);
  c.save();c.translate(w*.55,h*.42);c.rotate(i*.9);c.scale(1,.48);
  for(let j=0;j<32;j++){
   c.rotate(PI/16);
   circle(c,0,0,r,null,'#0009237a',r*.09,.01,.18);
   circle(c,0,0,r*.95,null,colors[i]+'a6',2,.01,.18);
   circle(c,0,0,r*1.047,null,'#ffffc18a',1,.012,.18);
   for(let k=0;k<4;k++)circle(c,0,0,r*(.97+.018*k),null,k%2?'#ffc982ad':'#94a6d6a8',1.7,.03,.13-k*.02)
  }
  c.restore()
 }
 if([2,7,9].includes(i)){
  c.save();c.translate(w*.63,h*.46);c.rotate(-.32);
  for(let j=-2;j<=2;j++){
   const z=(j===0?.23:.093)*s,u=-Math.abs(j)*s*.24,v=j*.18*s;
   path(c,[u-z*.45,v-z*.08,u-z*1.65,v,u-z*.45,v+z*.08],'#7adaff6e');
   c.globalAlpha=.75;c.drawImage(sprite(model(1,code((i+j+12)%12,i,0,0))),u-z,v-z,z*2,z*2)
  }
  c.restore()
 }
}

// 星区天体按种子生成。大气、环带、碎石和复合航道只在换图或转屏时绘制。
const worlds101=new Map(),still101=matchMedia('(prefers-reduced-motion:reduce)');
function world101(i){
 if(worlds101.has(i))return worlds101.get(i);
 const a=sheet(512),c=a.getContext('2d'),t=colors[i],cold=i%3===0?'#ffce83':t;
 const rng=n=>hash(i*1531+n)/4294967296;
 c.translate(256,256);c.rotate([-.31,.42,-.2,-.48,.28,-.44,.12,.35,-.2,.22,.54,-.2][i]);
 glow(c,0,0,200,t+'aa');
 const ring=front=>{
  if(i%3===1)return;
  c.save();c.scale(1,.24);
  for(let j=139;j<246;j++){
   if(j>184&&j<193||j>214&&j<227)continue;
   c.globalAlpha=(.06+.73*rng(j))*(j>226?.6:1);
   circle(c,0,0,j,null,j%5===0?'#e9faff':j<184?cold:t,1.6,front?0:PI,front?PI:TAU)
  }c.restore()
 };
 ring(false);
 const hole=i===6||i===10||i===11;
 circle(c,0,0,109,'#061025',t,5);
 c.save();c.beginPath();c.arc(0,0,109,0,TAU);c.clip();
 if(!hole){
  c.fillStyle=t;c.fillRect(-110,-110,220,220);
  for(let j=0;j<430;j++){
   const y=220*rng(j+21)-110;
   c.beginPath();c.moveTo(-111,y-15);c.quadraticCurveTo(15,y+35,111,y-13);
   c.lineWidth=.5+rng(2*j)*4;c.strokeStyle=j%4===0?'#07101c32':j%3===0?'#ffdeac29':'#ffffff12';c.stroke()
  }
  for(let j=0;j<2000;j++)circle(c,rng(j+3832)*220-110,rng(j+990)*220-110,.3+rng(j)*1.4,j%2?'#ffefa333':'#00002022');
  const shade=c.createRadialGradient(-41,37,56,-36,30,155);
  for(const [n,col] of [[0,'#01041bf9'],[.36,'#080620d6'],[.6,'#08103175'],[.88,'#13013304'],[1,'#fff2deae']])shade.addColorStop(n,col);
  circle(c,0,0,111,shade)
 }else{
  for(let n=1;n<16;n++)circle(c,0,0,110-n,null,t+'39',3);
  circle(c,0,0,100,null,'#ffdb93',3)
 }
 c.restore();circle(c,0,0,110,null,'#fbf6cb',3,4.95,6.1);ring(true);
 glow(c,85,-67,65,'#ffe4a999');glow(c,85,-67,14,'#fff9ee');
 worlds101.set(i,a);return a
}
// 十二个星区的远景分镜。只在关卡切换和窗口变化时重绘。
function horizon104(c,i,w,h,rand){
 const col=colors[i],s=Math.min(w,h),high=[.36,.26,.31,.15,.25,.20,.25,.25,.16,.28,.28,.13][i]*s;
 c.save();
 if([2,4,6,10].includes(i)){
  c.save();c.globalCompositeOperation='screen';
  const hue=i===10?'#ca56ff':i===4?'#79f4ff':'#40edbe';
  for(let n=0;n<2;n++){
   for(let j=0;j<=630;j++){
    const a=j/630,x=a*w,y=h*(.22+n*.53)+s*(.11*S(8*a+i)+.05*S(14*a+i+n));
    const dy=(.15+.15*rand(j+600))*s;
    const g=c.createLinearGradient(x,y,x-28,y-dy);g.addColorStop(0,hue+'00');g.addColorStop(.12,hue+'51');g.addColorStop(.42,hue+'18');g.addColorStop(1,'#032c9200');
    path(c,[x,y,x-28,y-dy],null,g,w/420)
   }
  }c.restore()
 }
 if([0,3,7,9,11].includes(i)){
  // 星港的经纬灯带与船坞
  const night=i===11?'#ff8966':i===9?'#ffb454':i===3?'#eb99ff':'#75dfff';
  glow(c,w*.65,h-high*.56,s*.57,col+'c8');
  c.save();c.translate(w*.5,h);c.rotate([-.07,0,0,.1,0,0,0,-.09,0,.08,0,.07][i]);
  for(let n=0;n<3;n++){
   let x=-w*.65;
   for(let j=0;x<w*.64;j++){
    const u=rand(j+n*222),v=rand(j+55+n*173),a=(.013+.058*u)*(1+n*.4)*s;
    const y=-high*(.08+v**3*.7+S(x*.003+i)**2*.29)*(1.24-n*.34);
    const col=n===2?'#050d1a':n===1?'#101e35':'#21344f';
    path(c,[x,s*.2,x,y+a*.1,x+a*.14,y,x+a*.67,y,x+a,y+a*.14,x+a,s*.2],col,'#080d2088');
    path(c,[x+a*.67,y,x+a,y+a*.14,x+a,s*.2,x+a*.67,s*.2],'#02071994');
    path(c,[x,y+a*.1,x+a*.14,y,x+a*.67,y,x+a,y+a*.14],null,night+'99',.7);
    if(v>.62){path(c,[x+a*.3,y,x+a*.3,y-a*.72],null,'#3a5175',1.2);circle(c,x+a*.3,y-a*.72,1,'#ff6b3d')}
    if(u>.6){path(c,[x+a*.15,y+5,x+a*.15,y-y*.6],null,night+'c0',1.4);glow(c,x+a*.15,y+6,7,night)}
    for(let z=4;z<-y;z+=5){
     c.fillStyle=rand(j+z)>.49?night+'73':'#538ccc24';
     c.fillRect(x+a*.24,y+z,a*.31,1.4);
     if(rand(z+j+83)>.44)c.fillRect(x+a*.72,y+z+2,a*.15,1)
    }x+=a*.98
   }
  }
  for(let j=0;j<8;j++){
   const x=(rand(j+2188)-.5)*1.2*w,y=-rand(j+2151)*high*.42;
   c.save();c.translate(x,y);c.rotate(rand(j)*.4-.2);
   for(let n=0;n<2;n++)path(c,[-s*.19,n*9,s*.19,n*9],null,n?night+'66':'#080d20',n?1:6);
   for(let n=-12;n<13;n++)path(c,[n*s*.015,0,(n+.5)*s*.015,9,(n+1)*s*.015,0],null,'#315177',1);c.restore()
  }c.restore()
 }else{
  // 冰原、赤沙、矿山与暗物质海的地平线
  const hi=[null,'#ffc86e','#91ffd5',null,'#c6f8ff','#ffb85c','#977bff',null,'#ff83cd',null,'#a57afc'][i];
  for(let n=0;n<3;n++){
   const W=93-n*27;
   let a=0,b=h;
   for(let j=0;j<=W;j++){
    const x=w*j/W,y=h-high*(.31+.44*S(j*.25+n)**2+.59*rand(j+37*n))*(1-n*.36);
    const hue=n===2?'#050c1c':n===1?'#0e1d37':'#162442';
    path(c,[a,b,x,y,x,h,a,h],hue);
    path(c,[a,b,x,y,(x+a)/2,h],(y>b?hi:col)+(n===0?'55':'2c'));
    path(c,[a,b,x,y],null,hi+(n===2?'44':'77'),.9);a=x;b=y
   }
  }
  if(i===4||i===2||i===5){
   for(let j=0;j<32;j++){
    const x=rand(j+238)*w,H=s*(.03+rand(j+812)**4*.19);
    c.save();c.translate(x,h);c.rotate((rand(j+152)-.5)*1.11);c.scale(H,H);
    path(c,[-.15,0,-.12,-.7,0,-1,.13,-.79,.15,0],'#152744',hi,.007);
    path(c,[0,-1,.13,-.79,.15,0,-.02,0],hi+'55');path(c,[-.12,-.7,0,-1,.13,-.79,-.02,-.58],hi+'99');c.restore()
   }
  }
 }
 c.restore()
}
function gyre104(c,w,h,i,rand){
 const s=Math.min(w,h);
 c.save();c.translate(w*(i===11?.49:.65),h*(i===11?.36:.49));
 if(i!==11)c.rotate(-.42);
 const R=s*(i===11?.39:.27),light=i===11?'#ff7129':'#e2b6ff';
 c.scale(R,R*(i===11?.92:.64));
 for(let n=0;n<3;n++){
  const r=1-n*.17;
  for(let j=0;j<24;j++){
   c.rotate(PI/12);
   if((j+n*5)%13===0)continue;
   circle(c,0,0,r,null,'#030a1d',.135,0,.245);
   circle(c,0,0,r,null,'#263351',.106,0,.23);
   circle(c,0,0,r+.035,null,'#8496a9',.013,.015,.22);
   circle(c,0,0,r-.05,null,light,.012,.046,.22);
   for(let k=0;k<8;k++)circle(c,0,0,r,null,k%2===0?'#0e1224':light+'88',.025,k*.027,k*.027+.01);
   if(j%3===0)path(c,[r-.12,-.015,r+.05,-.015,r+.04,.01,r-.08,.03],'#394860','#11162c',.008)
  }
 }
 if(i===11){
  c.globalCompositeOperation='screen';
  for(let j=0;j<85;j++){
   c.rotate(.23);circle(c,0,0,.55-rand(430+j)*.5,null,j%3===0?'#ffd05e91':'#ff494c6d',.013,0,rand(j)*2)
  }
  glow(c,0,0,.54,'#ff994e');glow(c,0,0,.23,'#ffedc7')
 }
 c.restore()
}

function vista101(map){
 const el=$('#vista');if(!el||!el.clientWidth)return;
 const w=el.clientWidth,h=el.clientHeight,d=Math.min(2,2200/Math.max(w,h)),v=w/h<1;
 el.width=w*d;el.height=h*d;
 const c=el.getContext('2d'),i=map.sector,t=map.color,rng=j=>hash(329*j+173*i)/4294967296;
 c.scale(d,d);c.fillStyle='#03091c';c.fillRect(0,0,w,h);
 if(orbit95.naturalWidth){
  const A=orbit95.width/orbit95.height,sw=Math.max(w,A*h),sh=sw/A;
  c.save();if([1,2,3,4,5,6,7,8,9,10,11].includes(i))c.globalAlpha=[1,.15,.39,.08,.27,.08,.1,.51,.11,.41,.09,.14][i];if(i)c.filter='hue-rotate('+[0,147,-47,53,-18,172,37,-12,110,-39,67,136][i]+'deg) saturate(1.25)';
  c.drawImage(orbit95,(w-sw)*(v?.65:.5),(h-sh)*.46,sw,sh);c.restore()
 }
 c.fillStyle='#02091e40';c.fillRect(0,0,w,h);
 const s=Math.min(w,h);
 const [u,b,z]=[[.31,.28,.46],[.73,.23,.66],[.33,.45,.76],[.11,.65,.83],[.34,.34,.86],[.78,.64,.85],[.14,.24,.76],[.57,.16,.87],[.52,.44,1.01],[.13,.23,.52],[.18,.45,.72],[.24,.14,.26]][i];
 const x=w*(v?.5+(u-.5)*.9:u),y=h*b,R=s*z;
 c.save();c.globalCompositeOperation='screen';
 c.globalAlpha=i===0 ? .60 : 1;c.drawImage(mist101(i),0,0,w,h);c.globalAlpha=1;
 glow(c,x,y,s*.7,t+'62');glow(c,w*.08,h*.3,s*.65,'#8429fa57');glow(c,w*.78,h*.09,s*.4,'#ffa53939');
 for(let j=0;j<650;j++){
  const a=rng(j)*w,b=rng(j+800)*h;
  circle(c,a,b,.28+rng(j+1400)**6*s*.0016,'#d9eaff9a');
  if(j%35===0){glow(c,a,b,7,t);path(c,[a-6,b,a+6,b],null,'#ffffff77',.7);path(c,[a,b-4,a,b+4],null,'#ffffff89',.7)}
 }
 c.restore();c.drawImage(world101(i),x-R,y-R,R*2,R*2);
 if(i===4||i===5)c.drawImage(world101(i-2),x+R*.47,y-R*.61,R*.52,R*.52);
 if(i!==11)event101(c,i,w,h);if([3,10,11].includes(i))gyre104(c,w,h,i,rng);
 flare101(c,x+R*.24,y-R*.33,s*.108,'#ff9f53');
 // 近景碎岩带
 for(let j=0;j<90;j++){
  const f=rng(1713+j),z=(.002+.022*rng(j+680)**4)*s;
  c.save();c.translate(w*f,h*(.62-.48*f)+s*(rng(2319+j)-.5)*.16);
  c.globalAlpha=.74;c.rotate(rng(j)*PI);c.scale(z,z*.62);
  const p=[-1,0,-.48,-.93,.59,-.62,1,.2,.5,.86,-.55,.63];
  path(c,p,'#071126');path(c,[-1,0,-.48,-.93,.59,-.62,.12,-.24],'#455780');path(c,[.12,-.24,.59,-.62,1,.2],i%2?t:'#b4a2a1');c.restore()
 }
 horizon104(c,i,w,h,rng);
 const vignette=c.createRadialGradient(w*.5,h*.42,s*.1,w*.5,h*.45,Math.hypot(w,h)*.55);
 vignette.addColorStop(0,'#00001105');vignette.addColorStop(.7,'#00031c19');vignette.addColorStop(1,'#01051cc7');
 c.fillStyle=vignette;c.fillRect(0,0,w,h)
 c.fillStyle='#02091226';c.fillRect(0,0,w,h)
}
function tracks101(c,map){
 c.lineJoin='round';
 map.roads.forEach((r,k)=>{
  const col=k?'#ff9c52':'#46eaff',p=r.p.flatMap(a=>a.slice(0,2));
  c.save();c.translate(0,6);path(c,p,null,'#00041785',40);c.restore();
  for(const [w,h] of [[64,col+'0b'],[49,col+'20'],[41,'#040f25'],[39,col],[36,'#152d50'],[31,col+'83'],[28,'#081432'],[24,'#103156'],[20,k?'#4f2537':'#0e2751'],[8,col+'19'],[1,col+'77']])path(c,p,null,h,w);
  c.setLineDash([6,22]);path(c,p,null,'#020c227a',37);c.setLineDash([]);
  for(let i=22;i<r.len-42;i+=28){
   const p=r.lut[i];c.save();c.translate(p.x,p.y);c.rotate(p.r);
   for(const n of [-1,1]){
    path(c,[-9,n*17,6,n*17,9,n*15],null,i%112===22?'#fff4bf':col,2);
    path(c,[6,n*12,10,n*7],null,col+'66',1)
   }c.restore()
  }
 });
 for(const {x,y} of map.pads){
  c.save();c.translate(x,y);glow(c,0,4,48,'#00071ee8');
  c.save();c.translate(0,5);poly(c,8,31,'#03091b','#436b8e',1,PI/8);c.restore();
  if(discs95[0])c.drawImage(discs95[0],-35,-35,70,70);
  poly(c,8,21,'#071734','#5681aa',1,PI/8);glow(c,0,0,21,'#189ebba6');
  for(let j=0;j<4;j++){
   c.rotate(PI/2);circle(c,0,0,30,null,'#68eeff',1.45,-.21,.21);
   path(c,[-3,-16,0,-14,3,-16],null,'#96f9ffac',1)
  }c.restore()
 }
}
function beacon101(c,x,y,t,entry){
 const col=entry?'#ff4128':g.life<=6?red:cyan,r=entry?30:47;
 c.save();c.translate(x,y);glow(c,0,0,r*1.9,col+'bf');
 circle(c,0,0,r*.85,'#0d1236',col,2);
 if(discs95[3])portal95(c,entry?3:1,0,0,r*2,t);
 c.rotate(t*(entry?-1:1)*.5);
 for(let i=0;i<6;i++){
  c.rotate(PI/3);circle(c,0,0,r,null,col,1.8,0,.68);
  path(c,[r+5,-2,r+1,0,r+5,2],null,'#ffffe8',1.6)
 }
 c.restore()
}
function sight101(c,x,y,r,col,t){
 c.save();c.translate(x,y);
 const f=c.createRadialGradient(0,0,r*.36,0,0,r);
 f.addColorStop(0,col+'05');f.addColorStop(.94,col+'29');f.addColorStop(1,col+'59');
 circle(c,0,0,r,f,col,1.6);
 c.setLineDash([1.5,6]);circle(c,0,0,r-5,null,col+'ad',3);c.setLineDash([]);
 for(let i=0;i<4;i++){c.rotate(PI/2);circle(c,0,0,r+2,null,'#ffffffcc',2,t*.55,t*.55+.35)}
 c.restore()
}
function battlefield101(c,t){
 const gate=map.roads[0].p.at(-1);

 dispatch104(c,t);
 map.roads.forEach((r,k)=>{
  for(let i=42+(Math.floor(t*64)%116);i<r.len-40;i+=116){
   const p=r.lut[i];c.save();c.translate(p.x,p.y);c.rotate(p.r);
   for(let j=0;j<3;j++)path(c,[-7*j-4,-6,-7*j+2,0,-7*j-4,6],null,(k?'#ffe894':'#acfaff')+['ff','98','41'][j],2.6);c.restore()
  }
  beacon101(c,33,r.p[0][1],t,true)
 });
 beacon101(c,gate[0],gate[1],t,false);
 reticle104(c,gate[0],gate[1],t);
 const pos=hover?.pos??-1,empty=pos>=0&&!g.units.some(u=>u.pos===pos);
 const preview=empty&&!aim?{k:g.chosen>=4?1:0,id:g.deck[g.chosen],level:1,...map.pads[pos]}:null;
 const focus=preview||g.units.find(u=>u.pos===pos)||selected;
 if(focus&&!aim)sight101(c,focus.x,focus.y,range(g,focus),preview&&net99(g,preview.k,preview.id)>g.gold?red:cyan,t);
 if(!aim){
  if(scan101){
   coverage101(c,g.units);
   if(preview)coverage101(c,[preview],true)
  }
  else if(focus)coverage101(c,[focus],!!preview)
 }
 if(aim&&hover){sight101(c,hover.x,hover.y,128,amber,t);aim104(c,hover,t)}
 for(let i=0;i<map.pads.length;i++){
  const {x,y}=map.pads[i],u=g.units.find(s=>s.pos===i);
  if(!u){
   if(preview&&pos===i){
    c.save();c.translate(x,y);c.globalAlpha=.78;c.rotate(-.45);
    c.drawImage(sprite(chosen()),-47,-47,94,94);c.restore();
    const price=net99(g,preview.k,preview.id),low=price>g.gold;
    c.save();c.translate(x,y);if(tall95.matches)c.rotate(PI/2);
    path(c,[-49,30,49,30,44,53,-44,53],'#041120ef',low?red:cyan);
    c.font='bold 15px '+window.WssLetter.face;c.textAlign='center';c.fillStyle=low?'#ffaf96':white;
    c.fillText(low?'差 '+(price-g.gold)+' 晶矿':'部署 '+price,0,47);c.restore()
   }else{
    const l=7.5+S(3*t+i*.3);
    path(c,[x-l,y,x+l,y],null,'#c0ffff',3.4);path(c,[x,y-l,x,y+l],null,'#c0ffff',3.4)
   }
  }else{
   if(discs95[2])c.drawImage(discs95[2],x-36,y-36,72,72);
   if(u===selected)circle(c,x,y,39,null,amber,2);
   if(u.k){c.setLineDash([4,7]);path(c,[x,y,u.x,u.y],null,'#9af4fbab',1.7);c.setLineDash([]);label(c,x,y+6,'✧',white,26)}
  }
 }
 if(!aim&&!preview)point104(c,t);
}

function sky(map){
 const layer=sheet(1800,972),c=layer.getContext('2d'),t=map.color,seed=g.level*16349;
 c.scale(1.8,1.8);
 vista101(map);tracks101(c,map);
 return layer
}
function backgroundBattle(c,t){
 c.save();c.globalCompositeOperation='lighter';
 for(let j=0;j<16;j++){
  const v=(t*(.2+.03*(j%5))+j*.31)%1,x=(j*137%1011)+v*235,y=(j*91%546)-v*97;
  c.globalAlpha=.66*S(PI*v);
  const col=j%3?'#7ab7ff':'#ff9964';
  path(c,[x-46,y+19,x,y],null,col+'96',1);glow(c,x,y,4,col)
 }
 c.globalAlpha=1;
 for(let j=0;j<7;j++){
  const p=t*(.063+j*.006)+j*.37,f=p%1,x=304+f*420,y=473+(j%3)*19-64*S(j+f),s=12+j%3*4;
  c.save();c.globalAlpha=.56*S(f*PI);c.translate(x,y);c.rotate(-.18);path(c,[-60,0,0,-2,0,2],'#67caff7a');c.drawImage(sprite(model(1,0)),-s,-s,s*2,s*2);c.restore()
 }
 c.restore()
}
// 兵装工坊。按基型拼装装甲分件，再挂载武器、战术侧舷和改装件。
const spriteCache=new Map();
function sprite(m){
 const {ref,b,k,w,a,m:mod}=m;
 if(spriteCache.has(ref))return spriteCache.get(ref);
 const out=sheet(432),c=out.getContext('2d'),inv=k===2,tower=!k;
 c.scale(2,2);c.translate(108,108);c.lineJoin='round';c.lineCap='round';
 const light=inv?'#ff7344':tower?'#ffce64':'#76f7ff',energy=m.color,black='#040817',cold='#c8e2ff';
 const sets=[
  ['#fae8ff','#ba9cf8','#281f68','#080924'],['#ffe5a6','#f48932','#79361e','#18102b'],
  ['#b4fff4','#42bfae','#0a4b5f','#041122'],['#ffe1ae','#ff5344','#832441','#20071b'],
  ['#f0feff','#92b9dd','#344975','#10182d'],['#fff3c3','#c8a268','#684336','#211930'],
  ['#eefeff','#8dd1f7','#234f85','#0a132a'],['#ffccc6','#ad535f','#481933','#0d0b20']
 ];
 const coat=sets[(tower?[1,4,3,0,6,5,1,2,0,6,4,2]:inv?[3,7,1,0,3,7,2,0,7,3,7,3]:[4,6,5,2,6,4,1,2,4,0,6,5])[b]];
 const steel=['#c6d4ef','#647697','#1f2943','#080c1c'],ivory=sets[4],trim=inv?sets[3]:sets[1];
 function both(fn){for(const d of [-1,1]){c.save();c.scale(1,d);fn(d);c.restore()}}
 function at(x,y,r,fn){c.save();c.translate(x,y);c.rotate(r);fn();c.restore()}
 function radial(n,r,fn,offset=0){for(let i=0;i<n;i++)at(0,0,i*TAU/n+offset,()=>at(r,0,0,()=>fn(i)))}
 const line=(p,s=black,n=1)=>path(c,p,null,s,n);
 function seg(x,y,X,Y,col,n=1){line([x,y,X,Y],col,n)}
 function sparks(x,y,r,col=light){glow(c,x,y,4*r,col+'ad');circle(c,x,y,r,col);circle(c,x,y,r*.44,white)}
 function strip(x,y,X,Y,col=light,n=2){seg(x,y,X,Y,black,n+2.5);seg(x,y,X,Y,col,n);seg(x,y,X,Y,white,n*.3)}
 function shade(colors,x,y,X,Y){
  const g=c.createLinearGradient(x,y,X,Y);
  [2,1,0,1,2,3,2,1].forEach((v,i)=>g.addColorStop([0,.11,.19,.26,.52,.75,.91,1][i],colors[v]));return g
 }
 // 顶板、斜面和收边在本地坐标中成型。
 function plate(p,colors=coat,inset=.82,detail=true){
  let x=0,y=0,min=1e3,max=-1e3,left=min,right=max;
  for(let j=0;j<p.length;j+=2){x+=p[j];y+=p[j+1];min=Math.min(min,p[j+1]);max=Math.max(max,p[j+1]);left=Math.min(left,p[j]);right=Math.max(right,p[j])}
  x*=2/p.length;y*=2/p.length;
  const q=p.map((v,i)=>mix(i%2?y:x,v,inset));
  path(c,p,colors[3],black,3);
  for(let j=0;j<p.length;j+=2){
   const z=(j+2)%p.length,d=p[z]+p[z+1]*.43-p[j]-p[j+1]*.43;
   path(c,[p[j],p[j+1],p[z],p[z+1],q[z],q[z+1],q[j],q[j+1]],colors[d>0?1:3],colors[d>0?0:2],.77)
  }
  path(c,q,shade(colors,x-3,min,x+4,max),colors[2],.7);
  if(!detail||max-min<9||right-left<11)return;
  c.save();c.clip();
  const n=Math.min(12,Math.ceil((right-left)/9));
  for(let j=0;j<n;j++){
   const xx=left+(right-left)*j/n,yy=mix(min,max,.25+hash(j+b*73)%55/100);
   c.fillStyle=j%2?'#00051a48':'#e2faff24';c.fillRect(xx,yy,6+j%7,2+j*2%9);
   line([xx,min,xx,yy,xx+3,yy+3,xx+3,max],'#0309247a',.86);
   if(j%3===0)seg(xx+1,yy,xx+4,yy,'#efffffaa',.9)
  }
  c.restore()
 }
 function box(x,y,l,h,colors=coat){const u=Math.min(l,h)*.22;plate([x+u,y-h/2,x+l-u,y-h/2,x+l,y-h/2+u,x+l,y+h/2-u,x+l-u,y+h/2,x+u,y+h/2,x,y+h/2-u,x,y-h/2+u],colors)}
 function disk(x,y,r,colors=coat,col=energy,n=8){
  at(x,y,0,()=>{
   circle(c,0,0,r,shade(colors,-r,-r,r,r),black,2.4);
   circle(c,0,0,r*.8,black,colors[0],1.2);
   radial(n,r*.68,()=>seg(-r*.08,0,r*.17,0,colors[1],r*.12));
   circle(c,0,0,r*.5,colors[3],col,1.5);sparks(0,0,r*.3,col)
  })
 }
 function engine(x,y,z=1){
  at(x,y,0,()=>{c.scale(z,z);glow(c,-7,0,26,light+'af');box(0,0,37,19,steel);box(9,0,18,22);strip(0,-7,0,7,light,4);
  for(let i=1;i<=3;i++)seg(i*4, -7,i*4,7,black,1.4)})
 }
 function rail(x,y,len,r=6,colors=steel,col=energy){
  at(x,y,0,()=>{
   box(0,0,len,r*1.65,steel);box(len*.16,0,len*.43,r*2.3,colors);
   box(len*.81,0,len*.19,r*2,colors);strip(2,0,len-4,0,col,r*.34);
   for(let j=0;j<3;j++)seg(len*(.65+j*.05),-r*.8,len*(.65+j*.05),r*.8,black,1.6);
   sparks(len,0,r*.46,col)
  })
 }
 function fin(p,colors=coat){plate(p,colors);line(p.slice(0,4),colors[0],1.25)}
 function lamp(x,y,r=5){disk(x,y,r,steel,light,5)}
 function tubes(x,y,dx,dy,n,r=4){for(let i=0;i<n;i++)lamp(x+i*dx,y+i*dy,r)}
 function claw(x,y,ang,size=1,colors=coat){
  at(x,y,ang,()=>{c.scale(size,size);fin([-6,-6,19,-10,44,-3,63,15,39,7,19,8,2,14],colors);strip(5,-2,37,0,light);disk(0,0,10,steel,light)})
 }
 function bridge(x,y,z=1){
  at(x,y,0,()=>{c.scale(z,z);plate([-21,-7,0,-13,27,0,0,13,-21,7],steel);path(c,[-15,-5,3,-7,19,0,3,7,-15,5],shade([white,light,'#126ca8',black],0,-6,3,7),black,1.6);seg(2,-7,2,7,black,1.6);sparks(9,-2,1.8,light)})
 }
 glow(c,0,0,106,inv?'#ef224553':'#548dff4a');
 if(tower){
  // 12 座独立炮台。底盘、受力臂、供能与炮口分别建造。
  const n=[4,6,8,3,5,6,4,8,3,12,4,6][b];
  radial(n,41,()=>{box(-23,0,46,19,steel);box(3,0,15,24);strip(10,-6,10,6,light)},PI/n);
  disk(0,0,49,steel,light,18);
  switch(b){
  case 0:
   both(()=>{box(-46,29,71,24);tubes(-34,30,13,0,4,5);rail(6,12,80,9,trim)});
   box(-61,0,81,38);disk(-21,0,24,steel);rail(13,0,79,5);break;
  case 1:
   both(()=>{fin([-72,11,-42,41,24,37,55,14,14,7]);rail(-52,16,145,7,ivory);strip(-55,34,10,29)});
   rail(-50,0,147,10,steel);box(-72,0,60,49);disk(-40,0,16,steel);break;
  case 2:
   radial(6,54,()=>{box(-22,0,42,32);tubes(8,-8,0,8,3,4)});disk(0,0,46,trim,light,16);
   radial(8,28,()=>lamp(0,0,7));disk(0,0,20,steel);break;
  case 3:
   radial(3,0,()=>{fin([9,-13,49,-26,82,-4,76,30,64,5,40,1,12,17]);disk(47,-7,12,ivory);strip(50,1,72,14)},-.18);
   circle(c,0,0,65,null,energy,2);disk(0,0,33,steel);break;
  case 4:
   both(()=>{claw(-45,47,-.34,1.17);claw(11,36,-.35,.98);disk(62,25,11,steel);line([63,25,78,15,69,11,88,0],energy,3)});
   rail(-57,0,103,11);disk(-17,0,22);break;
  case 5:
   radial(6,48,()=>{poly(c,6,27,shade(coat,0,-23,0,22),black,3);poly(c,6,20,black,light,1);radial(3,9,()=>lamp(0,0,6))});disk(0,0,25);break;
  case 6:
   both(()=>{engine(-62,33,1.3);rail(-23,26,80,14,trim,light);strip(-22,39,21,39)});
   rail(-50,0,128,18,coat,light);for(let j=0;j<6;j++)strip(22+j*7,-15,22+j*7,15,light,2.4);disk(-32,0,25,steel);break;
  case 7:
   radial(8,29,()=>{fin([-5,-10,22,-16,55,0,22,16,-5,10]);strip(8,0,41,0,light)});disk(0,0,39,ivory);radial(6,24,()=>lamp(0,0,6));break;
  case 8:
   both(()=>{fin([-72,5,-16,58,45,43,94,10,27,16,-8,7]);strip(-11,44,59,22);rail(-23,12,85,5)});
   plate([-58,0,-8,-29,79,0,-8,29],steel);plate([-29,0,-3,-16,48,0,-3,16],coat);strip(-4,0,84,0,energy,5);break;
  case 9:
   circle(c,0,0,68,null,light,3);radial(12,62,()=>{box(-9,0,26,23);strip(13,-7,13,7,energy,3)});
   radial(4,33,()=>box(-13,0,30,15,trim));disk(0,0,31);break;
  case 10:
   both(()=>{box(-46,31,75,24,steel);fin([0,18,56,26,84,4,73,32,27,47,-19,37]);rail(-49,22,96,7,trim)});
   box(-71,0,119,39);rail(-49,0,141,15,trim);box(61,0,27,44,steel);strip(87,-15,87,15);break;
  case 11:
   radial(3,35,()=>{box(-19,0,55,30,steel);both(()=>claw(8,11,.36,.59));plate([3,0,25,-11,59,0,25,11]);strip(17,0,41,0,energy)},PI);
   disk(0,0,33,trim);break
  }
 }
 if(k===1){
  // 同盟舰的装甲脊、挂架和推进器。
  switch(b){
  case 0: // 细腰三角截击机
   both(()=>{fin([49,4,-57,71,-32,16,-57,3]);fin([-20,15,-69,40,-48,7],steel);rail(-28,37,46,4);engine(-60,17)});
   plate([-64,0,-36,-22,30,-14,98,0,30,14,-36,22]);bridge(21,0,1.16);break;
  case 1: // 四核巡洋舰
   both(()=>{engine(-84,26,1.45);engine(-70,51,.85);box(-44,31,88,31);fin([-52,53,13,45,74,15,37,10,-40,20]);rail(11,29,62,7,steel);tubes(-40,31,18,0,3,8)});
   box(-79,0,148,42,steel);box(-46,0,94,35);box(23,0,68,32);bridge(26,0);disk(-40,0,15);break;
  case 2: // 飞翼
   both(()=>{fin([58,0,18,51,-34,88,-14,38,-50,8]);fin([17,19,-25,70,-19,44,-45,22],trim);
    engine(-43,30,.78);tubes(15,30,-5,10,4,6);engine(-61,11,1.06)});
   plate([-44,0,-24,-29,33,-19,69,0,33,19,-24,29]);bridge(31,0,1.25);break;
  case 3: // 盾墙
   both(()=>{fin([-55,15,34,3,54,30,22,78,-6,80,6,47,-47,38]);strip(42,29,14,71);box(-33,29,53,21,ivory);engine(-62,24)});
   disk(0,0,37);disk(0,0,23,ivory);bridge(42,0);circle(c,0,0,88,null,light,3,-1.07,1.07);break;
  case 4: // 双叉
   both(()=>{fin([-75,4,-12,58,91,30,14,21,-32,7]);engine(-67,18);rail(-24,29,115,8);strip(-18,47,43,35)});
   box(-55,0,72,37);bridge(-5,0);disk(-37,0,11,steel);break;
  case 5: // 两架僚机与中枢
   both(()=>at(-18,56,0,()=>{fin([49,0,-21,-20,-11,-5,-43,22,-3,20]);engine(-32,7,.76);bridge(8,1,.57)}));
   fin([83,0,-45,-40,-29,0,-45,40]);engine(-65,0,1.33);rail(-13,0,93);bridge(8,0);break;
  case 6: // 内燃推进舱
   both(()=>{fin([-79,30,-39,58,46,17,58,4,-30,7],steel);engine(-74,36,1.43);box(-47,33,87,34);rail(3,31,62,10,trim,light);for(let j=0;j<5;j++)strip(j*8-33,23,j*8-33,44,energy)});
   box(-64,0,120,31,steel);rail(-42,0,129,11);bridge(21,0,.84);break;
  case 7: // 展开式领航帆
   both(()=>{fin([14,4,37,76,-6,91,-38,38,-37,13],steel);for(let j=0;j<4;j++)at(j*13-26,52+j*4,-.27,()=>{box(-6,0,12,51);strip(0,-18,0,18,light,1.4)});engine(-59,13)});
   box(-42,0,94,38);disk(-13,0,26,ivory);bridge(43,0);break;
  case 8: // 长弓
   both(()=>{fin([37,0,-33,54,-83,58,-27,22,-60,8]);strip(-24,31,-62,51);engine(-63,11,1.2);rail(-16,14,108,5,steel)});
   plate([101,0,-23,-16,-81,0,-23,16]);bridge(4,0,.85);break;
  case 9: // 环形曲速驱动
   circle(c,0,0,64,null,energy,4);radial(6,61,()=>{fin([-13,-30,4,-37,15,-11,12,24,-7,32,-4,3]);lamp(4,0,6)});
   both(()=>fin([-49,0,-16,55,7,43,8,2]));engine(-61,0,1.3);box(-33,0,81,35);bridge(21,0);break;
  case 10: // 撞角
   both(()=>{engine(-72,24,1.3);fin([58,0,-12,56,-43,29,-24,13]);rail(-21,29,75,6);fin([91,0,14,55,35,17,1,8],ivory);strip(33,32,76,5)});
   box(-65,0,100,31);bridge(-4,0);rail(28,0,68);break;
  case 11: // 起重钳臂
   both(()=>{engine(-71,22,1.18);box(-39,34,46,37);at(-10,43,-.25,()=>{rail(0,0,51,7);claw(43,0,-.45,.9,trim)});tubes(-32,37,13,0,3,5)});
   box(-60,0,79,52,steel);box(-50,0,74,40);bridge(12,0);disk(-37,0,13);break
  }
 }
 if(inv){
  // 裂隙生物舰。甲壳、腹囊、触须、骨刺与分节脊椎。
  const carapace=(x,y,l,h,col=coat)=>at(x,y,0,()=>{
   plate([-l*.9,0,-l*.71,-h*.6,-l*.23,-h,l*.48,-h*.81,l,0,l*.48,h*.81,-l*.23,h,-l*.71,h*.6],col,.68);
   both(()=>seg(-l*.65,h*.28,l*.17,h*.71,col[0],1.1))
  });
  function eye(x,y,r,col=light){
   circle(c,x,y,r,black,coat[1],1.3);glow(c,x,y,r*1.5,col);circle(c,x,y,r*.68,col);path(c,[x,y-r*.68,x+r*.28,y,x,y+r*.68,x-r*.28,y],black);sparks(x-r*.15,y-r*.3,r*.17,white)
  }
  function tail(x,y,ang,len=75){at(x,y,ang,()=>{
   for(let i=0;i<9;i++){let v=i/9;carapace(-v*len,S(i*.67)*7,(1-v)*9+4,(1-v)*8+2);sparks(-v*len,S(i*.67)*7,1.6,light)}
  })}
  switch(b){
  case 0:
   both(()=>{fin([-88,45,-11,8,32,8,14,24,-29,43]);claw(-30,37,-.46,1.35);tail(-20,7,.12,66)});
   carapace(1,0,59,24);carapace(30,0,42,20,trim);eye(51,0,10);break;
  case 1:
   both(()=>{for(let j=0;j<3;j++)claw(-39+j*31,32,2-j*.61,.8,trim);claw(38,27,-.42,.88)});
   for(let j=0;j<5;j++)carapace(-52+j*24,0,36,[34,51,56,46,32][j]);both(()=>tubes(-36,29,16,0,4,5));eye(61,0,13);break;
  case 2:
   both(()=>{fin([-41,8,-71,62,21,40,43,19,-18,12]);fin([7,11,-18,91,32,55,41,11],trim);strip(9,61,31,28,light)});
   carapace(-41,0,51,19);carapace(14,0,38,35,steel);carapace(52,0,24,18);eye(54,0,11);break;
  case 3:
   both(()=>{fin([72,2,-11,83,-6,42,-76,47,-19,3]);fin([-8,11,-44,64,36,23],steel);strip(-25,46,32,20,energy);tail(-24,10,-.28,70)});
   carapace(12,0,62,14);eye(45,0,9);break;
  case 4:
   radial(6,52,()=>{fin([-14,-33,13,-30,32,0,13,30,-14,33,0,0]);lamp(12,0,7)});circle(c,0,0,87,null,light,2);
   carapace(0,0,55,40,steel);eye(15,0,26);break;
  case 5:
   both(()=>{tail(-11,12,-.56,85);claw(15,49,-.42,1.16)});
   carapace(-4,0,73,54);
   both(()=>{for(let j=0;j<4;j++){const x=-47+j*23,y=j===0?14:22;carapace(x,y,19,22,steel);eye(x,y,11,energy)}});
   carapace(49,0,36,21);eye(69,0,10);break;
  case 6:
   radial(5,31,()=>{claw(-4,0,-.15,.93);eye(31,1,10,energy)});disk(0,0,37,steel);eye(0,0,18);break;
  case 7:
   both(()=>{fin([-68,6,0,79,62,46,0,38,-15,8]);strip(-21,44,10,65,energy);claw(13,49,-.42,1.01)});
   carapace(-20,0,62,23);fin([91,0,-15,-12,3,0,-15,12],trim);eye(-24,0,14);break;
  case 8:
   radial(8,27,()=>{tail(0,0,PI-.36,62);eye(11,0,7)});carapace(0,0,38,31);eye(0,0,19,energy);break;
  case 9:
   both(()=>{fin([93,0,-61,66,-29,30,-71,23,-20,11]);claw(-31,46,-.52,1.37,trim);engine(-65,18)});
   fin([103,0,9,-22,-42,0,9,22],trim);strip(5,0,88,0,light,4);eye(-11,0,10);break;
  case 10:
   both(()=>{for(let j=0;j<3;j++)tail(-22,j*16,-j*.18,69-j*6);claw(-10,53,-.28,1.34);claw(26,39,-.39,1)});
   carapace(-7,0,63,57);both(()=>{for(let j=0;j<4;j++)carapace(-42+j*23,28,21,23,steel);tubes(-44,35,22,0,4,6)});
   carapace(24,0,61,23);eye(28,0,16);break;
  case 11:
   both(()=>{fin([-73,3,-64,72,11,48,76,12,21,7]);fin([-54,17,-26,90,14,46,70,34,3,14],trim);rail(-39,40,111,7);claw(24,26,-.29,1.13);engine(-80,17,1.42)});
   for(let i=0;i<4;i++)carapace(-49+i*26,0,40,36-i*4);eye(48,0,19);eye(-22,0,12,energy);break
  }
 }
 // 挂件有独立的安装位置、姿态与轮廓，保留母体可读性。
 both(()=>{
  const y=tower?43:inv?24:18;
  at(tower?-16:-8,y,(a-4)*.115,()=>{
   if(inv){
    if(w%3===0)claw(0,0,.7,.45,steel);
    if(w%3===1)disk(0,0,9+w*.46,steel,energy,5);
    if(w%3===2)fin([-20,1,-32,18+w,-1,12,9,1],trim);
    for(let j=0;j<=w/3;j++)sparks(-j*5,0,2,energy)
   }else{
    switch(w%4){
    case 0:rail(0,0,32+w,4,steel);break;
    case 1:tubes(0,0,9,0,2+Math.floor(w/4),5);break;
    case 2:fin([-8,0,4,12+w,24,0],ivory);strip(2,4,8,9,energy);break;
    case 3:box(-8,0,27,12,steel);rail(0,2,26+w,3);rail(0,-3,26+w,3);break
    }
   }
  });
  // 八种改装的尾舱与九种索敌组件。
  at(-38,13+2*(mod%4),-.16,()=>{
   switch(mod){
   case 0:box(-15,0,22,14,trim);strip(-11,0,5,0,energy,3);break;
   case 1:for(let j=0;j<3;j++)fin([-11+j*8,-5,-6+j*8,-5,-13+j*8,10,-18+j*8,10],trim);break;
   case 2:disk(-5,0,11,ivory,energy);circle(c,-5,0,15,null,energy,1.6,1,4.6);break;
   case 3:fin([-17,-6,12,-6,-8,11],steel);strip(-12,-2,2,-2,light);break;
   case 4:engine(-17,1,.62);break;
   case 5:both(()=>rail(-18,5,23,4,trim));break;
   case 6:for(let j=0;j<3;j++)disk(j*7-13,0,5,steel,energy);break;
   case 7:fin([9,0,-8,11,-27,0,-9,-11],trim);sparks(-10,0,4,light);break
   }
  });
  at(-13,y+7,(a-4)*.115,()=>{
   switch(a){
    case 0:fin([7,-4,-17,7,-9,-6],ivory);break;
    case 1:rail(-12,2,33,3,trim);break;
    case 2:claw(-7,0,.14,.4,trim);break;
    case 3:disk(0,0,6,steel,light);break;
    case 4:fin([5,-4,-27,19,-17,-3],trim);break;
    case 5:box(-10,0,22,10,ivory);tubes(-7,0,7,0,3,3);break;
    case 6:at(4,1,PI,()=>rail(0,0,31,4));break;
    case 7:strip(-19,15,0,0,light,1.6);lamp(-19,15,4);break;
    case 8:both(()=>fin([8,0,-12,13,-12,4],steel));break
   }
  });

 });
 if(spriteCache.size>=82)spriteCache.delete(spriteCache.keys().next().value);
 spriteCache.set(ref,out);return out
}
function explosions(c,t){
 c.save();c.globalCompositeOperation='lighter';
 for(const e of effects){
  let {x,y,X,Y,col,r,kind,dur}=e,k=clamp(e.t/dur,0,1);c.globalAlpha=1-k;
  if(kind==='shell'){
   const u=Math.min(1,k*3.8),xx=mix(x,X,u),yy=mix(y,Y,u)-S(u*PI)*29;
   glow(c,xx,yy,32,'#ff7e36');glow(c,xx,yy,12,white)
  }
  if(kind==='blast'||kind==='burst'||kind==='leak'){
   let q=r*(1.25+k*.4);
   c.globalAlpha=(1-k)**1.5;
   glow(c,x,y,q*1.6,'#ff5d29');glow(c,x,y,q*.83,'#ffb445');
   for(let i=0;i<13;i++){
    let d=q*(.08+k*.56)*(1+i%3*.27),a=i*2.4,h=x+d*K(a),v=y+d*S(a);
    glow(c,h,v,q*(.31+.16*S(i))*(1-k*.54),i%2?'#ff8529':'#ffe2a1');
    path(c,[h,v,x+d*1.84*K(a),y+d*1.84*S(a)],null,'#ffcf74',.9+i%3*.73)
   }
   c.save();c.translate(x,y);c.scale(1,.036);glow(c,0,0,3.4*q,'#ffee97');c.restore();
   if(kind==='blast')for(let j=-1;j<=1;j++){
    const xx=x+j*50;path(c,[xx+38,-20,xx,y],null,'#ffc26c',11*(1-k));path(c,[xx+38,-20,xx,y],null,white,4*(1-k))
   }
  }else if(kind==='ray'||kind==='arc'){
   const u=Math.min(1,k*2.5);glow(c,mix(x,X,u),mix(y,Y,u),r*6,col);glow(c,X,Y,26,col+'9f');
   if(kind==='ray')path(c,[x,y,X,Y],null,white,r*.65)
  }
 }
 c.restore()
}
let effects=[],ctx,layer,hover=null;
// 拖动超过十像素后才接管手势。松手仍由原版点击逻辑结算。
let grab104=null;
function grabWire104(){
 const main=$('main'),canvas=$('#space'),ghost=$('#ghost104');
 let suppress=0;
 function abort(){
  grab104?.trail?.stop();grab104=null;ghost.hidden=true;hover=null;main.classList.remove('drag104');dirty=true;if(dlg.open)wake93()
 }
 function inside(e){
  const b=canvas.getBoundingClientRect();
  return e.clientX>=b.left&&e.clientX<b.right&&e.clientY>=b.top&&e.clientY<b.bottom
 }
 main.addEventListener('pointerdown',e=>{
  suppress=0;
  const card=e.target.closest('.card,#orb');
  if(!card||card.disabled||!e.isPrimary||e.button!==0||paused||overlay)return;
  const gun=card.id==='orb';
  grab104={gun,i:gun?-1:+card.dataset.act.split(' ')[1],x:e.clientX,y:e.clientY,id:e.pointerId,active:false};
  try{card.setPointerCapture(e.pointerId)}catch{}
 });
 main.addEventListener('pointermove',e=>{
  if(!grab104||e.pointerId!==grab104.id)return;
  const q=grab104;
  // 左键先松开时也应立即结束拖牌，不等右键松开才部署。
  if(e.pointerType==='mouse'&&!(e.buttons&1))return drop104(e);
  if(!q.active&&Math.hypot(e.clientX-q.x,e.clientY-q.y)<10)return;
  if(overlay||paused||q.gun&&$('#orb').disabled){abort();return}
  if(!q.active){
   q.active=true;main.classList.add('drag104');
   if(q.gun){if(!aim)command('aim')}
   else{command('slot '+q.i);q.trail=typeof CardDrag==='undefined'?null:CardDrag.trail(main)}
   const c=ghost.getContext('2d');c.clearRect(0,0,144,144);
   if(q.gun){
    circle(c,72,72,52,'#65380796',amber,5);
    path(c,[72,0,72,144],null,white,3);path(c,[0,72,144,72],null,white,3)
   }else c.drawImage(sprite(chosen()),0,0,144,144)
  }
  hover=inside(e)?locate(e):null;
  ghost.hidden=!!hover&&(q.gun||hover.pos>=0&&!g.units.some(u=>u.pos===hover.pos));
  const r=main.getBoundingClientRect();
  q.trail?.move(e.clientX-r.left,e.clientY-r.top);
  ghost.style.transform='translate3d('+(e.clientX-r.left-34)+'px,'+(e.clientY-r.top-59)+'px,0)';
  dirty=true;wake93()
 });
 function drop104(e){
  if(!grab104||e.pointerId!==grab104.id)return;
  const q=grab104;
  if(!q.active){grab104=null;return}
  suppress=performance.now()+600;
  const p=inside(e)?locate(e):null;
  abort();
  if(!overlay&&!paused&&p&&((q.gun&&aim&&g.phase==='live')||(!q.gun&&!aim&&p.pos>=0&&!g.units.some(u=>u.pos===p.pos)))){
   canvas.dispatchEvent(new MouseEvent('click',{clientX:e.clientX,clientY:e.clientY}));
  }else if(q.gun&&aim){aim=false;update()}
 }
 main.addEventListener('pointerup',drop104);
 function cancel104(e){
  if(!grab104||e?.pointerId!=null&&e.pointerId!==grab104.id)return;
  if(grab104.gun&&aim){aim=false;hud()}
  abort()
 }
 for(const t of ['lostpointercapture','pointercancel'])main.addEventListener(t,cancel104);
 main.addEventListener('pointerdown',e=>{
  if(e.button===2&&!overlay&&!paused&&aim){aim=false;update()}
 });
 main.addEventListener('click',e=>{if(suppress>performance.now()&&e.isTrusted&&e.detail&&e.target.closest('.card,#orb')){e.stopImmediatePropagation();e.preventDefault();suppress=0}},true);
 window.addEventListener('blur',()=>cancel104());
 window.addEventListener('keydown',e=>{
   if(e.key==='Escape'&&grab104?.active&&!grab104.gun){e.stopImmediatePropagation();e.preventDefault();suppress=performance.now()+600;abort()}
 },true);
 document.addEventListener('visibilitychange',()=>{if(document.hidden)cancel104()});
 dlg.addEventListener('close',abort)
}
function aim104(c,p,t){
 let count=0;
 c.save();c.translate(p.x,p.y);
 c.setLineDash([8,5]);circle(c,0,0,87,null,'#ffd57e91',1.7);c.setLineDash([]);
 for(let i=0;i<4;i++){
  c.rotate(PI/2);path(c,[0,-146,0,-100],null,amber,2);
  circle(c,0,0,110+5*S(t*3),null,amber,3,.36,1.23)
 }
 for(const e of g.enemies){
  if(dist(p,e)>=128||e.hp<=0)continue;
  count++;
  const x=e.x-p.x,y=e.y-p.y;
  circle(c,x,y,31,null,'#ff9456',1.6);
  path(c,[x-5,y-35,x,y-29,x+5,y-35],null,amber,2.6)
 }
 c.restore();
 const x=clamp(p.x,77,923),y=clamp(p.y,77,463);
 c.save();c.translate(x,y);if(tall95.matches)c.rotate(PI/2);
 const a=tall95.matches?(p.x>777?69:-69):(p.y<223?69:-69);
 c.translate(0,a);path(c,[-56,-13,56,-13,50,13,-50,13],'#26141cef',amber,1);
 c.font='800 16px '+window.WssLetter.face;c.textAlign='center';c.fillStyle='#ffdf9b';c.fillText('锁定 '+count+' 艘',0,6);c.restore()
}
function convoy121(c,e,l,t){
 c.save();c.translate(e.x,e.y);
 if(e.drill121===2){
  const r=l*.84;
  circle(c,0,0,108,'#f9c9700c','#ffd57b63',1.3);
  for(let i=0;i<3;i++)circle(c,0,0,r,null,'#ffd375',3,t*1.7+TAU*i/3,t*1.7+TAU*i/3+1.64);
  path(c,[-9,-r,0,-r-4,9,-r,7,9-r,0,14-r,-7,9-r,-9,-r],'#473359','#ffe298',2)
 }else if(e.burst121){
  c.rotate(e.r);for(let i=0;i<2;i++){
   const x=-l-10*i;path(c,[x,-9,x+7,0,x,9],null,'#ffb078',3)
  }
 }
 if(e.escort121)circle(c,0,0,l*.9,null,'#ffe5a7',2.2,1.13,4.51);
 if(e.drill121===3&&!e.done121){
  const r=l*.95;
  if(e.jump121>0){
   const road=map.roads[e.lane],p=road.lut[Math.min(road.lut.length-1,Math.floor(e.to121))],x=p.x-e.x,y=p.y-e.y;
   c.setLineDash([6,6]);c.lineDashOffset=-t*27;path(c,[0,0,x,y],null,'#f0b0ff',2.6);c.setLineDash([]);
   circle(c,x,y,19+S(t*9)*3,'#dd71ff40','#f7bdff',2);
   path(c,[x-9,y,x+9,y],null,'#ffe0ff',2);path(c,[x,y-9,x,y+9],null,'#ffe0ff',2);
   circle(c,0,0,r,null,'#321b4d',6);
   circle(c,0,0,r,null,'#f0a2ff',4,-PI/2,TAU*e.jump121/wind121-PI/2)
  }else for(let i=0;i<4;i++)circle(c,0,0,r,null,'#d193ff',2,t+PI*i/2,t+PI*i/2+.66)
 }
 c.restore()
}
function silhouette104(c,e,l,t){
 if(!e.big&&!e.elite&&e.freeze<=0&&e.shield<=0&&e.fire<=0)return;
 c.save();c.translate(e.x,e.y);c.rotate(e.r);
 if(e.freeze>0){
  poly(c,6,l,'#73dfff29','#9cefff',2,PI/6);
  for(let j=0;j<6;j++){
   c.rotate(PI/3);path(c,[l*.64,-5,l*1.09,0,l*.74,5],'#bafaffc4')
  }
 }else if(e.shield>0){
  c.globalAlpha=.42+.43*clamp(e.shield/e.max,0,1);
  for(let j=0;j<6;j++){c.rotate(PI/3);circle(c,0,0,.95*l,null,'#98faff',3,.045,.99)}
  c.globalAlpha=1
 }
 if(e.fire>0)for(let j=0;j<7;j++){
  const f=(t*2+j*.146)%1;
  path(c,[-.22*l,j*4-15,-l*(.55+.62*f),j*4-15+S(t*14+j)*3,-.22*l,j*4-7],j%2?'#ff812979':'#ffcc478f')
 }
 if(e.big||e.elite){
  const p=e.big?'#ffad4c':'#ff7058',r=l*1.01;
  for(const q of [-1,1]){
   c.save();c.scale(1,q);
   path(c,[r*.38,-r*.47,r*.05,-r*.97,-r*.62,-r*.83,-r,-r*.67,-r*.29,-r*.65,-r*.02,-r*.53],'#270e2d',p,1.6);
   path(c,[r*.03,-r*.89,-r*.77,-r*.73,-r*.07,-r*.72],p);
   if(e.big)for(let k=0;k<3;k++){
    const x=r*(.03-k*.23),y=r*(-.88+k*.04);
    path(c,[x,y,x-r*.26,y-r*.31,x-r*.31,y+r*.08],'#380e24',p,1.2)
   }
   c.restore()
  }
 }
 c.restore()
}
function chassis104(c,u,m,t){
 if(u.k)return;
 const k=u.level,r=36+k*.7;
 c.save();c.translate(u.x,u.y);
 circle(c,0,0,r,'#061427d4',m.color+'ae',2);
 for(let j=0;j<4;j++){
  c.rotate(PI/2);
  path(c,[22,-22,33,-22,40,-13,38,-6,31,-6],'#041631','#587fa3',1);
  path(c,[29,-19,33,-18,37,-12,32,-12],m.color);
  if(k>1){
   const a=t*.76+u.pos;circle(c,0,0,r+2,null,k>3?amber:m.color,1.8,a,a+.8);
   if(k>3)path(c,[r-4,0,r+7,-7,r+9,0,r+7,7],amber)
  }
 }
 c.restore()
}
function dispatch104(c,t){
 for(const r of map.roads){
  let emergency=false;
  for(const e of g.enemies)if(e.progress>.82&&map.roads[e.lane]===r){emergency=true;break}
  if(!emergency)continue;
  c.save();c.globalAlpha=.5+.35*S(t*5);c.lineCap='round';c.beginPath();
  for(let j=Math.floor(r.len*.82);j<r.len-40;j+=6)c.lineTo(r.lut[j].x,r.lut[j].y);
  c.lineWidth=22;c.strokeStyle='#ff372170';c.stroke();
  c.setLineDash([8,7]);c.lineWidth=3;c.strokeStyle='#ffac6d';c.stroke();c.restore()
 }
}
function status104(live){
 const bar=$('#status104'),boss=g.enemies.find(e=>e.big&&e.hp>0),hp=boss?Math.ceil(100*boss.hp/boss.max):0;
 if(boss){textAt('#title104',model(2,boss.id).short+' · 首领');textAt('#count104',hp+'%')}
 else{
  textAt('#title104',live?'累计击破':'预计来袭');
  textAt('#count104',live?g.kills+' 艘':wavePlan(g,g.wave+1).length+' 艘')
 }
 bar.classList.toggle('flame',!!boss);
 bar.style.setProperty('--p',(boss?hp:100*g.life/g.maxLife)+'%');
 if(live){
  const rest=[...g.enemies,...g.queue];
  for(const el of all('#incoming .enemy')){
   const id=Number(el.dataset.act.split(' ')[1]),count=rest.filter(e=>e.id===id).length;
   const s=el.querySelector('i'),n=count?'余 '+count:'清除';
   if(s&&s.textContent!==n)s.textContent=n;
   el.classList.toggle('done',!count)
  }
 }
}


// 视野切换与战术测距，不向进度对象写入临时状态。
const coverageCache104=new WeakMap();
function measure104(u){
 const r=range(g,u),key=map.sector+'-'+map.sub+'-'+u.x+'-'+u.y+'-'+r;
 if(coverageCache104.get(u)?.key===key)return coverageCache104.get(u).result;
 const totals=[];
 for(const lane of map.roads){
  let d=0;
  for(let j=0;j<lane.len;j+=3)if(dist(u,lane.lut[j])<=r)d+=3;
  totals.push(clamp(Math.round(100*d/lane.len),0,100))
 }
 coverageCache104.set(u,{key,result:totals});
 return totals
}
function plot104(){
 const k=g.chosen,id=g.deck[k],u=selected||{k:k>3?1:0,id,level:1};
 const values=selected?measure104(u):null;
 let suggestion=null;
 if(!values){
  let best=-1;
  for(let i=0;i<map.pads.length;i++){
   if(g.units.some(v=>v.pos===i))continue;
   const b={...u,...map.pads[i]},lane=measure104(b),v=lane.reduce((p,x)=>p+x,0);
   if(v>best){best=v;suggestion={pos:i,values:lane}}
  }
 }
 const list=values||suggestion?.values;
 if(!list)return '';
 const text=selected?'航段覆盖':'推荐泊位 '+pad(suggestion.pos+1);
 return '<div class="plot104"><div><b>'+text+'</b>'+(selected?'<small>当前射程</small>':btn('pin104 '+suggestion.pos,'定位','pin104'))+'</div>'+
 list.map((v,i)=>'<div><em>'+(i?'橙线':'蓝线')+'</em><span><i style="width:'+v+'%"></i></span><b>'+v+'%</b></div>').join('')+'</div>'
}
let pin104=-1;
function point104(c,t){
 const a=map.pads[pin104];if(!a)return;
 if(g.units.some(u=>u.pos===pin104)){pin104=-1;return}
 c.save();c.translate(a.x,a.y);
 if(tall95.matches)c.rotate(PI/2);
 circle(c,0,0,43+S(t*3)*2,'#fdbe3328',amber,2);
 for(let n=0;n<4;n++){
  c.rotate(PI/2);
  path(c,[37,0,47,-6,47,6],amber)
 }
 path(c,[-38,-67,38,-67,34,-48,-34,-48],'#281a0ff2',amber);
 c.fillStyle=amber;c.font='bold 14px '+window.WssLetter.face;c.textAlign='center';c.fillText('泊位 '+pad(pin104+1),0,-52);
 c.restore()
}
function updateStats104(){
 if(!selected)return;
 const list=measure104(selected);
 all('#info .plot104 span i').forEach((el,i)=>{
  if(list[i]==null)return;
  const v=list[i]+'%';
  if(el.style.width!==v){
   el.style.width=v;el.parentElement.nextElementSibling.textContent=v
  }
 })
}
function switch104(){
 const full=$('main').classList.toggle('wide104');
 textAt('#wide104',full?'恢复布局':'全景');
 $('#wide104').setAttribute('aria-pressed',String(full))
}

// 波次推进与击破反馈，装饰光束只绘在存活单位周围。
function combat104(c,t){
 let boss=null;
 for(const e of g.enemies)if(e.big&&e.hp>0){boss=e;break}
 if(boss){
  c.save();c.translate(boss.x,boss.y);c.rotate(t*.6);
  for(let j=0;j<4;j++){
   c.rotate(PI/2);circle(c,0,0,78,null,'#ff874a96',1.8,.55,1.19);
   path(c,[67,0,78,-5,78,5],'#ffd38a')
  }
  c.restore()
 }
 // 泊位锁定后的炮口转向刻度。
 const u=selected;
 if(u&&!aim&&u.cd>=0){
  const m=model(u.k,u.id),p=clamp(1-u.cd/m.delay,0,1);
  c.save();c.translate(u.x,u.y);c.rotate(u.r);
  circle(c,0,0,41,null,'#fff2b3b8',2.4,-PI*p,PI*p);
  path(c,[45,-5,53,0,45,5],amber);
  c.restore()
 }
}
function reticle104(c,x,y,t){
 c.save();c.translate(x,y);c.rotate(-t*.25);
 for(let j=0;j<3;j++){
  c.rotate(TAU/3);
  circle(c,0,0,50,null,'#d2f2ff72',1,.32,1.1);
  path(c,[45,-2,51,0,45,2],'#b6efffa0')
 }
 c.restore()
}

const assembled101=new WeakMap();
function hull101(c,e,l){
 c.save();c.translate(e.x,e.y);if(tall95.matches)c.rotate(PI/2);
 const w=l*1.44,y=-l-5;
 path(c,[-w/2-2,y-1,w/2+3,y-1,w/2-1,y+6,-w/2-4,y+6],'#130f26','#301228',.7);
 c.fillStyle=e.big?amber:red;c.fillRect(-w/2,y,w*clamp(e.hp/e.max,0,1),4);
 if(e.shield>0){c.fillStyle=cyan;c.fillRect(-w/2,y-4,w*Math.min(1,e.shield/e.max),2.8)}
 if(e.elite||e.big){
  c.fillStyle=amber;c.font='800 13px '+window.WssLetter.face;c.textAlign='center';c.fillText(e.big?'首领':'精锐',0,y-6)
 }
 c.restore()
}
function assemble101(c,u,f){
 c.save();c.translate(u.x,u.y);if(tall95.matches)c.rotate(PI/2);
 const z=(1-f)**1.4;
 c.globalCompositeOperation='lighter';c.globalAlpha=z;
 for(let j=0;j<3;j++){
  c.save();c.translate(0,-f*(40+j*54));c.scale(1,.34);
  circle(c,0,0,32+9*S(f*PI),null,cyan,3);c.restore()
 }
 const beam=c.createLinearGradient(0,0,0,-190);
 beam.addColorStop(0,'#73ffffaa');beam.addColorStop(1,'#18b4fa00');
 path(c,[-33,0,-12,-190,12,-190,33,0],beam);
 for(let j=0;j<15;j++){
  const y=-f*(60+hash(j)%90),x=K(j*2)*28;path(c,[x,y,x,y-13],null,'#a9ffff',1.3)
 }
 c.restore()
}
function fx(kind,x,y,X,Y,col,r,gun=-1,bay=-1){
 if(effects.length>150)effects.shift();
 const dur=({blast:.8,burst:.52,wave:.31,leak:.5,shell:.22})[kind]||.14;
 effects.push({kind,x,y,X,Y,col,r,dur,gun,bay,t:0});
 if(kind==='blast'||kind==='leak'||kind==='burst')tone(kind==='blast'?270:kind==='leak'?90:140,.14)
}
function render(t,dt){
 let c=ctx,canvas=c.canvas;c.setTransform(canvas.width/1000,0,0,canvas.height/540,0,0);c.clearRect(0,0,1000,540);c.drawImage(layer,0,0,1000,540);if(!still101.matches)backgroundBattle(c,t);
 battlefield101(c,still101.matches?0:t);
 function ship(v,m,l){
  c.save();c.translate(v.x,v.y);c.rotate(v.r);
  if(m.k){
   const end=-l*(1.64+.22*S(v.x+t*27)),jet=m.k===2?'#ff6833':'#47edff';
   c.globalCompositeOperation='lighter';
   path(c,[-l*.38,-l*.14,end,0,-l*.38,l*.14],jet+'aa');
   path(c,[-l*.42,-l*.08,end*.82,0,-l*.42,l*.08],white);
   for(const h of [-1,1]){
    const y=h*l*.23;
    path(c,[-.35*l,y-l*.06,end*.78,y,-.35*l,y+l*.06],jet+'ba')
   }
   c.globalCompositeOperation='source-over'
  }
  if(!m.k&&v.flash>0)c.translate(-5*v.flash/.11,0);
  if(m.k===2&&[2,3,5,8].includes(m.b))c.scale(1,1+.09*S(t*8+v.uid));
  c.drawImage(sprite(m),-l,-l,l*2,l*2);
  if(!m.k&&[2,3,5,7,9].includes(m.b)){
   const rad=l*.84;
   for(let j=0;j<3;j++)circle(c,0,0,rad,null,m.color,1.7,t*2+TAU*j/3,t*2+TAU*j/3+.72)
  }
  if(v.level>1)for(let j=0;j<v.level-1;j++){
   const angle=t*1.35+j*TAU/(v.level-1);
   glow(c,l*.91*K(angle),l*.91*S(angle),6,amber)
  }
  if(v.flash>0){glow(c,l*.79,0,25,m.color);glow(c,l*.79,0,12,white);path(c,[l*.5,0,l*1.25,0],null,white,2)}c.restore()
 }
 for(const e of g.enemies){
  const l=e.big?69:e.elite?41:e.child?17:33,{x,y}=e;
  if(e.cloak)c.globalAlpha=.44;
  ship(e,model(2,e.id),l);c.globalAlpha=1;silhouette104(c,e,l,t);
  if(e.pop>0)glow(c,x,y,l,'#ffffffcd');

  if(e.vuln>0)circle(c,x,y,l*.83,null,'#ec749d',2,-t*2,-t*2+PI);
  if(e.slow>0)circle(c,x,y,l,null,'#7caeff',3,t*3,t*3+PI);
  if(e.drill121||e.escort121)convoy121(c,e,l,t);
  hull101(c,e,l)
 }
 for(const u of g.units){
  const m=model(u.k,u.id);
  if(m.b===3||m.b===7){
   const z=range(g,u)*.53;
   circle(c,u.x,u.y,z,null,m.color+'60',1.4,t+u.pos,t+u.pos+PI);
   circle(c,u.x,u.y,z*.83,null,m.color+'70',1.4,-t-u.pos,-t-u.pos+PI)
  }
  if(u.k&&m.b===5&&u.flash>0)for(const sign of [-1,1]){
   const x=u.x-23*K(u.r)+sign*19*S(u.r),y=u.y-23*S(u.r)-sign*19*K(u.r);ship({...u,x,y},m,15)
  }
  chassis104(c,u,m,t);ship(u,m,u.k?46:49)
  c.save();const dock=map.pads[u.pos];c.translate(dock.x,dock.y);if(tall95.matches)c.rotate(PI/2);
  path(c,[-20,29,20,29,15,39,-15,39],'#050f24','#547296');
  for(let j=0;j<5;j++) {c.fillStyle=j<u.level?amber:'#304458';c.fillRect((j-2)*6-2,32,4,4)}
  c.restore()
  const age=t-assembled101.get(u);if(age>=0&&age<.82&&!still101.matches)assemble101(c,u,age/.82);
 }
 combat104(c,still101.matches?0:t);
 c.save();c.globalCompositeOperation='lighter';
 for(const e of effects){
  e.t+=dt;let {x,y,X,Y,col,r,kind,dur}=e,k=Math.min(1,e.t/dur);c.globalAlpha=1-k;
  if(['ray','arc','shell'].includes(kind)){
   if(kind!=='shell')tracer(c,e,k);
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
 c.restore();explosions(c,t);effects=effects.filter(e=>e.t<e.dur)
}

// 火控视图只显示几何射程，不预测隐身、减速或舰载机追击。
let scan101=false,touch101=null;
function coverage101(c,units,proposed=false){
 c.save();c.lineCap='round';c.lineJoin='round';
 const radii=units.map(u=>range(g,u)**2);
 for(const r of map.roads){
  c.beginPath();let active=false;
  for(let d=0;d<r.len;d+=5){
   const p=r.lut[d];let hit=false;
   for(let j=0;j<units.length;j++){
    const u=units[j];
    if((p.x-u.x)**2+(p.y-u.y)**2<=radii[j]){hit=true;break}
   }
   if(hit){if(!active)c.moveTo(p.x,p.y);else c.lineTo(p.x,p.y)}active=hit
  }
  for(const [col,w] of proposed?[['#72cdff66',21],['#c5eaff',3]]:[['#58ffad60',24],['#62ffb097',11],['#ecffba',2]]){c.lineWidth=w;c.strokeStyle=col;c.stroke()}
 }c.restore()
}
function radar101(){
 const el=$('#radar'),c=el.getContext('2d'),live=g.phase==='live';
 c.clearRect(0,0,el.width,el.height);
 let danger=0;
 for(let k=0;k<map.roads.length;k++){
  const y=map.roads.length===1?17:k===0?9:25;
  path(c,[9,y,221,y],null,k?'#ffaf6975':'#71d8ff75',3);
  for(let j=1;j<10;j++)path(c,[9+j*21,y-3,9+j*21,y+3],null,'#99d1ff9e',1.5);
  circle(c,9,y,5,'#ff7759');circle(c,221,y,6,'#44ffde');
  if(live)for(const e of g.enemies){
   if(e.lane!==k)continue;
   let p=clamp(e.d/map.roads[k].len,0,1);danger=Math.max(danger,p);
   circle(c,9+212*p,y,e.big?8:5,e.big?amber:'#ff5847','#ffdcc8',1)
  }
 }
 const txt=live?(danger>.82?'星门告急':'敌舰推进'):'已部署 '+g.units.length+'/'+map.pads.length;
 textAt('#readout',txt);
 $('#readout').classList.toggle('alert',danger>.82);
}
function atlas101(){
 all('[data-planet]').forEach(el=>el.getContext('2d').drawImage(world101(+el.dataset.planet),0,0,240,240));
 all('[data-route]').forEach(el=>{
  const level=+el.dataset.route,m=routes101(level),c=el.getContext('2d');
  c.scale(.16,.14);c.lineJoin='round';
  m.roads.forEach((r,k)=>{
   const col=k?'#ffb067':'#7ceaff';
   path(c,r.p.flatMap(p=>p.slice(0,2)),null,col,19);
   circle(c,33,r.p[0][1],31,'#ff7753');
   const b=r.p.at(-1);circle(c,b[0],b[1],33,'#94ffd8')
  })
 })
}
function wire101(){
 const el=$('#space');
 // 泊位与下栏蓝图共用当前战局的价格和射程。读取净价时不扣优惠。
 function starTip(m,unit,pos){
  const expense=unit?(unit.level>=5?'已满级':'升级需 '+costUp(unit)+' 晶矿'):'部署需 '+net99(g,m.k,m.id)+' 晶矿';
  return {title:m.name,seal:unit?'驻守':'蓝图',meta:(pos!=null?'泊位 '+(pos+1):category[m.k])+' · '+expense,image:'ink/bg_prestige_neon.webp',
   lead:'基础火力 '+(+m.power.toFixed(1))+' · 间隔 '+(+m.delay.toFixed(2))+' 秒 · 射程 '+(unit?Math.round(range(g,unit)):m.range),
   body:[m.text[0],m.text[1]],foot:unit?'已部署 · '+unit.level+' 级 · 击破 '+unit.kills+' 艘':'轻点选择蓝图，再选择空泊位部署。'}
 }
 window.WssInkTips?.register(root,({el})=>{
  const a=el.dataset.act?.split(' ');if(a?.[0]!=='slot'||!g||overlay)return;
  const i=Number(a[1]);return starTip(model(i<4?0:1,g.deck[i]))
 });
 window.WssInkTips?.mark(el,e=>{
  if(!g||!map||overlay||aim||frontier)return;
  const {pos}=locate(e);if(pos<0)return;
  return {key:pos,read(){
   if(!g||overlay||aim||frontier)return false;
   const u=g.units.find(v=>v.pos===pos);
   return starTip(u?model(u.k,u.id):chosen(),u,pos)
  }}
 });
 const end=()=>{
  if(!touch101)return;
  clearTimeout(touch101.timer);touch101=null;hover=null;dirty=true;wake93()
 };
 el.addEventListener('pointerdown',e=>{
  end();if(e.pointerType==='mouse'||overlay||aim||paused)return;
  const p=locate(e);if(p.pos<0)return;
  touch101={id:e.pointerId,show:false};
  touch101.timer=setTimeout(()=>{
   if(!dlg.open||overlay||!touch101)return;
   hover=p;touch101.show=true;dirty=true;wake93()
  },300)
 });
 el.addEventListener('pointermove',e=>{
  if(touch101?.show&&touch101.id===e.pointerId){const p=locate(e);if(p.pos>=0)hover=p}
 });
 el.addEventListener('pointerup',e=>{
  if(touch101?.show){
   const id=e.pointerId;
   const eat=evt=>{if(evt.pointerId==null||evt.pointerId===id){evt.stopImmediatePropagation();evt.preventDefault()}};
   el.addEventListener('click',eat,{capture:true,once:true});
   const remove=()=>el.removeEventListener('click',eat,true);
   el.addEventListener('pointerdown',remove,{once:true});
   setTimeout(remove,500)
  }
  end()
 });
 el.addEventListener('pointercancel',end);
 el.addEventListener('contextmenu',e=>e.preventDefault());
 dlg.addEventListener('close',end)
}

const symbols101={
 life:'M12 2 21 6 19 16 12 22 5 16 3 6Z M12 7V17L17 13 18 8Z',
 gold:'M12 1 20 9 17 17 12 23 7 17 4 9Z M12 1 9 10 12 23 15 10Z M4 9 9 10 15 10 20 9',
 wave:'M2 7 12 2 22 7 12 12Z M2 12 12 17 22 12 M2 17 12 22 22 17',
 map:'M2 9 7 4 13 9 20 4 M6 16 13 9 20 17 12 21Z M4 5H10V11H4Z M17 14H22V19H17Z',
 hangar:'M2 20V8L12 3 22 8V20H16V12H8V20Z M1 20H23',
 tech:'M8 3H16 M10 3V10L3 20H21L14 10V3 M7 15H17',
 catalog:'M2 4 10 6 12 8 14 6 22 4V18L14 20 12 22 10 20 2 18Z M12 8V22',
 help:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0 M9 9a3 3 0 1 1 4 3L12 14 M12 17v1',
 launch:'M3 4 11 12 3 20 M12 4 20 12 12 20',
 aim:'M20 12a8 8 0 1 1-16 0 8 8 0 1 1 16 0 M12 1V8 M1 12H8 M16 12H23 M12 16V23 M12 11V13',
 exit:'M12 3H4V21H12 M10 12H22 M16 6 22 12 16 18',
};
function glyph101(id){
 return '<svg class="sig '+id+'" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round"><path d="'+symbols101[id]+'"/></svg>'
}
function header101(){
 return ['life','gold','wave'].map((v,i)=>i===2?'<button type="button" id="orderBtn129" data-act="ops129" title="战令 · 来袭阵形与临场支援" style="display:grid;gap:0;min-height:29px;padding:1px 5px;line-height:1.12;font-size:11px;color:#fcd487;border-color:#ac884d"><b id="wave"></b><small id="orderHint129" style="font-size:10px;white-space:nowrap;color:#98efea"></small></button>':'<div class="meter">'+glyph101(v)+'<em>'+['星门','晶矿','波次'][i]+'</em><span id="'+v+'"></span></div>').join('')+
 '<nav>'+'<button id="cmd95" class="orders" data-act="orders">指挥</button><button data-act="scan" id="sweep" title="显示全体单位当前射程覆盖的航段">火网</button>'+['map','hangar','catalog','tech','help'].map((v,i)=>btn(v,glyph101(v)+['星图','星港','图鉴','科研','帮助'][i])).join('')+
 '<button data-act="speed" id="speed"></button><button data-act="pause" id="pause"></button><button data-act="exit" title="存档并退出">'+glyph101('exit')+'退出</button></nav>'
}

const extra95=`
main{background:linear-gradient(115deg,#06111bed,#0b172ce8),url(ink/orbit95.webp) center/cover}
header h1,.panel h2,.gold{font-family:STKaiti,KaiTi,serif;letter-spacing:.08em;color:#ffe4ad}
nav button,.launch button,.panel button{border-color:#648ea999;background:linear-gradient(124deg,#284760aa,#0a192dee 48%,#153148);box-shadow:inset 0 1px #b4f6ff30}
nav button{border-radius:10px 3px}
.launch .gold,.panel .gold{background:linear-gradient(116deg,#fff2bc,#eeb35d 65%,#ffdf8d);color:#402006;border:1px solid #fff1ae}
.deck .card{background:radial-gradient(ellipse at 50% 65%,#227b9355,transparent 60%),linear-gradient(120deg,#132d47,#081627);border-radius:12px 3px;border-color:#567894}
.deck .card.on{background:radial-gradient(ellipse at center,#31769088,#122b42),url(ink/orbit95.webp) center/cover;box-shadow:inset 0 -3px #61edff,inset 0 0 15px #258abe77;border-color:#84eaff}
.field{border-color:#83aabd88}
#cmd95{display:none}
.orders95{display:grid;grid-template-columns:1fr 1fr;gap:9px}
.orders95 button{min-height:42px}
@media(max-width:1050px),(max-height:590px),(max-aspect-ratio:4/5){
 nav button:not(#pause,#cmd95),#mobileInfo,.tag,aside,header .logo,header h1{display:none}
 #cmd95{display:block}
 main{padding:max(4px,env(safe-area-inset-top)) max(4px,env(safe-area-inset-right)) max(4px,env(safe-area-inset-bottom)) max(4px,env(safe-area-inset-left));gap:4px}
 section{display:grid;grid-template-columns:100%;grid-template-rows:100%;gap:0}
 .hint{pointer-events:none;max-width:100%;font-size:10px;bottom:1px}
 header{gap:4px;flex-wrap:nowrap;justify-content:space-between}
 nav{width:auto;margin:0;gap:4px}nav button{padding:3px 7px;min-height:33px}
 .meter{font-size:11px;gap:2px}.meter span{font-size:13px}
 footer{gap:4px}.deck,.launch{padding:2px;gap:3px}.launch span{display:none}
 .deck .card{min-width:0;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:0;font-size:0;padding:0;min-height:0}
 .deck .card small{display:none}.deck .card canvas{width:34px;height:34px}.deck .card i{position:static;color:#ffdc93;font-size:11px;line-height:1.1}
}
@media(orientation:portrait) and (max-width:1050px),(max-aspect-ratio:4/5){
 #space{position:absolute;flex:none;width:min(100cqh,185.185cqw);height:auto;max-width:none;max-height:none;transform:rotate(-90deg)}
 footer{display:grid;grid-template-columns:100%}.deck{grid-template-columns:repeat(6,1fr)}.launch{width:100%}.launch button{min-height:40px}
 .hint{left:50%;transform:translateX(-50%);width:max-content}
}
@media(orientation:landscape) and (max-height:590px){
 main{grid-template-columns:clamp(62px,10vw,94px) minmax(0,1fr) clamp(82px,12vw,124px);grid-template-rows:100%}
 header,footer,nav{display:flex;flex-direction:column;justify-content:center;gap:6px;min-height:0}
 nav,nav button{width:100%}.meter{flex-direction:column;line-height:1.25}
 .deck,.launch{width:100%;grid-template-columns:1fr 1fr;min-height:0}
 .deck{grid-template-rows:repeat(3,minmax(0,1fr));flex:1}
 .launch{grid-template-columns:100%}.launch button{font-size:12px;min-height:36px;padding:2px}
 .deck .card canvas{width:min(8vh,36px);height:auto}
 .field{border-radius:6px}
}
`;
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

.shipyard{display:grid;grid-template-columns:repeat(4,1fr);gap:7px}
.hull{display:grid;justify-items:center;gap:4px;position:relative;background:radial-gradient(ellipse at 55% 39%,#1b4664,#091222 76%);padding:3px 0 7px;font-size:13px}
.hull canvas{width:min(15vh,130px,100%);transform:rotate(-.24rad)}
.shipyard[data-kind="2"] .hull{background:radial-gradient(ellipse at 52% 38%,#61283c,#100f22 72%)}
.hull small{font:11px Consolas;color:var(--a);padding-right:4px}
.spec{position:relative;background:repeating-linear-gradient(0deg,transparent 0 17px,#5cbfff0a 17px 18px),repeating-linear-gradient(90deg,transparent 0 17px,#5cbfff0a 17px 18px),radial-gradient(ellipse at 50% 45%,#214964,#081327 74%)}
.spec canvas{width:clamp(86px,16vh,166px)}
.card canvas{width:clamp(46px,8.2vh,93px)}
.spec:before,.spec:after{content:'';position:absolute;left:6px;top:6px;width:11px;height:11px;border-left:2px solid #8cc6dc;border-top:2px solid #8cc6dc}
.spec:after{left:auto;top:auto;bottom:6px;right:6px;transform:rotate(180deg)}
#model94{width:100%;max-height:42vh;object-fit:contain;display:block;background:radial-gradient(ellipse at center,#254261,#06101f 72%)}
.field{background:radial-gradient(ellipse at center,#304368,#050a15 83%)}
@media(min-width:1051px) and (min-height:591px){
 .card:hover canvas{transform:rotate(-10deg) scale(1.12)}
 .card canvas{transition:transform .16s}
}
@media(max-width:1050px),(max-height:590px){.card canvas{width:36px}.spec canvas{width:78px}}
@media(max-width:810px){.shipyard{grid-template-columns:repeat(3,1fr)}.hull canvas{width:min(21vw,12vh)}.spec canvas{width:56px}}
@media(max-width:480px){.shipyard{grid-template-columns:repeat(3,1fr)}.hull{font-size:11px}.card canvas{width:31px}nav button{font-size:11px}.side .spec canvas{width:43px}.side .spec h3{font-size:13px}.side .spec{flex-wrap:nowrap}.side .spec small{font-size:10px}}
@media(max-width:370px),(max-height:440px){.card canvas{width:25px}.hull canvas{width:min(20vw,21vh)}}
@media(max-height:490px) and (orientation:landscape){nav button{padding:2px;font-size:11px}.shipyard{grid-template-columns:repeat(6,1fr)}.hull canvas{width:min(10vw,20vh)}}
`;
// 图鉴的舰型视图与装配清单共用同一台绘制器。
function hangar(k=0){
 const units=chassis[k].map(([s],i)=>{
  const m=model(k,code(i,i,3,i%8));
  return '<button class="hull" style="--unit:'+m.color+'" data-act="base '+m.id+'">'+icon(m)+'<span><small>'+pad(i+1)+'</small>'+s+'<em>'+(k===2?'船体 '+m.hp:'射程 '+m.range)+'</em></span></button>'
 }).join('');
 modal('hangar','星港 · 舰型总览','<div class="stack"><div class="tabs row">'+category.map((s,i)=>btn('bay '+i,s+' · 12',i===k?'on':'')).join('')+'</div><div class="shipyard" data-kind="'+k+'">'+units+'</div><div class="row spread"><small>点舰型查看 864 套装配。图中为示例挂载。</small>'+btn('tab '+k,'全部配置　›')+'</div></div>')
}
function inspectUnit(m){
 const el=$('#model94');if(!el)return;
 const c=el.getContext('2d');c.save();c.translate(330,210);
 for(let i=0;i<4;i++)circle(c,0,0,90+i*40,null,'#b0e5ff20',1);
 for(let j=0;j<60;j++){c.rotate(TAU/60);path(c,[185,0,192+(j%5===0?9:0),0],null,'#a5e8ff8f',2)}
 c.rotate(-.31);c.drawImage(sprite(m),-212,-212,424,424);c.restore()
}

function validStar(p){
 const num=(v,n)=>Number.isInteger(v)&&v>=0&&v<n,vec=(x,n,f)=>Array.isArray(x)&&x.length===n&&x.every(f),id=v=>num(v,COUNT);
 if(!p||!vec(p.deck,6,id)||!vec(p.tech,3,v=>num(v,6))||!vec(p.fav,3,f=>Array.isArray(f)&&f.length<=COUNT&&f.every(id))||!num(p.coins,Number.MAX_SAFE_INTEGER)||!num(p.best,1e7)||!p.stars||Object.entries(p.stars).some(([i,v])=>!num(+i,48)||!num(v,4)))return false;
 if(p.fleetTier!=null&&!num(p.fleetTier,4))return false;
 const r=p.run;if(!r)return true;
 if(r.fleetTier!=null&&!num(r.fleetTier,4))return false;
 if(!num(r.level,48)||!num(r.mode,3)||!id(r.custom)||!vec(r.deck,6,id)||!num(r.chosen,6)||!num(r.wave,1e7)||![1,2,3].includes(r.speed)||!vec(r.perks,9,n=>num(n,1e7))||!['plan','live','won','lost','pick'].includes(r.phase))return false;
 if(![r.life,r.gold,r.time,r.kills,r.cd,r.maxLife,r.timer,r.uid,r.boost].every(Number.isFinite)||!Array.isArray(r.choice)||r.choice.length>3||!r.choice.every(n=>num(n,9)))return false;
 const map=mapFor(r.level);
 if(!Array.isArray(r.units)||r.units.length>map.pads.length||!r.units.every(u=>num(u?.pos,map.pads.length)&&num(u.k,2)&&id(u.id)&&num(u.level-1,5)&&num(u.stance+1,10)&&[u.x,u.y,u.r,u.cd,u.spent,u.damage,u.kills].every(Number.isFinite)))return false;
 const tactic=e=>num(e.drill121??0,4)&&num(e.escort121??0,Number.MAX_SAFE_INTEGER)&&
  (e.jump121==null||Number.isFinite(e.jump121)&&e.jump121>=0&&e.jump121<=wind121&&Number.isFinite(e.to121)&&e.to121>=0&&e.to121<=map.roads[e.lane].len);
 return Array.isArray(r.queue)&&r.queue.length<=56&&r.queue.every(e=>id(e?.id)&&num(e.lane,2)&&num(e.drill121??0,4))&&Array.isArray(r.enemies)&&r.enemies.length<=224&&r.enemies.every(e=>id(e?.id)&&num(e.lane,map.roads.length)&&tactic(e)&&[e.x,e.y,e.r,e.d,e.hp,e.max,e.spd].every(Number.isFinite))
}
window.__wssValidStar94=p=>validStar(p)&&(!p.frontier110||!window.RiftSim||window.RiftSim.validate(p.frontier110));

window.port99=model;
const gate=document.getElementById('gate-star93');
if(!gate)return;
let dlg,root,profile,user,key,g,map,selected,aim=false,paused=false,overlay='',last=0,acc=0,clock=0,raf=0,lastSaved=0,sound,lastTone=0,msgTimer,dirty=true,txn=null;
const $=s=>root.querySelector(s),all=s=>root.querySelectorAll(s);
const btn=(a,s,cl='',disabled=false)=>'<button type="button" data-act="'+a+'" class="'+cl+'" '+(disabled?'disabled':'')+'>'+s+'</button>';
const icon=m=>'<canvas width="308" height="308" aria-hidden="true" data-unit="'+m.k+' '+m.id+'"></canvas>';
function drawIcons(el){
 for(const c of el.querySelectorAll('[data-unit]')){
   const size=c.closest('#deck,.enemy')?144:308;
   if(c.width!==size)c.width=c.height=size;
   c.getContext('2d').drawImage(sprite(model(...c.dataset.unit.split(' ').map(Number))),0,0,size,size)
 }
}
function notify(s){
 $('#toast').textContent=s;$('#toast').hidden=false;
 clearTimeout(msgTimer);msgTimer=setTimeout(()=>$('#toast').hidden=true,2300)
}
const account=()=>window.__WSS_CURRENT_USER?'user:'+window.__WSS_CURRENT_USER:'guest';
let frontier=null,classicHost=null,riftHost=null;
window.Credit89?.watch?.('tower',()=>{
 if(!dlg?.open)return null;
 if(user!==account())return '';
 if(frontier)return frontier.creditMode();
 if(!g)return null;
 if(g.mode===2||paused||!['live','plan'].includes(g.phase))return '';
 return overlay?'':'tower'
});
function ownsRift(){
 return account()===user&&window.__wssCanWrite81?.()!==false
}
function persistRift(){
 if(!ownsRift())return false;
 try{
  localStorage.setItem(key,JSON.stringify(profile));lastSaved=performance.now();
  window.__wssScheduleAccountSync?.();return true
 }catch{return false}
}
function leaveRift(ret){
 frontier=null;
 riftHost?.remove();riftHost=null;
 classicHost.style.removeProperty('display');
 dlg.setAttribute('aria-label','星门防线 · 星际塔防');
 if(ret&&ownsRift()){
  load95();begin(profile.run||game(profile));tone();wake93()
 }else{
  dlg.close();window.dispatchEvent(new Event('wss-star-saved'))
 }
}
function openRift(){
 if(frontier||!window.Rift110)return;
 (globalThis.Motion136?.cancel||cancelAnimationFrame)(raf);raf=0;
 layer=null;effects=[];g=null;map=null;hover=null;aim=false;
 classicHost.style.setProperty('display','none','important');
 dlg.setAttribute('aria-label','星门防线 · 裂星远征');
 riftHost=document.createElement('div');riftHost.id='rift-fleet';
 dlg.append(riftHost);
 try{
  if(profile.frontier110&&!window.RiftSim.validate(profile.frontier110)){
   leaveRift(true);notify('远征进度异常，已保留原存档并打开经典星门');return
  }
  if(!profile.frontier110){
   profile.frontier110=window.RiftSim.meta();profile.frontier110.sfx=profile.sound!==false
  }
  frontier=window.Rift110.create(riftHost,{
   profile,owner:ownsRift,save:persistRift,classic(){leaveRift(true)},exit(){leaveRift(false)},
   victory(run,endless){
    if(!ownsRift()||run.mode==='custom'||run.mode==='versus')return;
    window.League95?.won(5);
    window.SuperArc?.report('star',{win:true,owner:user==='guest'?'guest':user.slice(5),mode:0,wave:run.completed,kills:run.kills,endless})
   }
  });
  riftHost.tabIndex=-1;riftHost.focus({preventScroll:true})
 }catch(e){
  console.error('裂星远征加载失败',e);
  leaveRift(true);notify('远征暂未加载，已进入经典星门')
 }
}

function save(){
 if(frontier)return frontier.save();
 if(account()!==user||window.__wssCanWrite81?.()===false){notify('账号切换中，本局暂未保存');return}
 profile.run=g;
 try{localStorage.setItem(key,JSON.stringify(profile));window.__wssScheduleAccountSync?.();lastSaved=performance.now()}catch{notify('本机存储不可用，本局暂未保存')}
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
 Keys90.field(dlg,()=>frontier?frontier.inField():!!g&&!paused&&!overlay&&['plan','live'].includes(g.phase));
 const host=document.createElement('div');classicHost=host;dlg.append(host);document.body.append(dlg);root=host.attachShadow({mode:'open'});
 root.innerHTML=(window.WssLetter?.shadow||'')+'<style>'+style+extra95+`
:host{--a:#74edff;--dim:#9bb4cc;--line:#30455f;--b:#ffd48a;--side:clamp(274px,22vw,362px);--gap:10px;--glass:linear-gradient(120deg,#142740,#071222 85%);font:14px/1.45 "Microsoft YaHei UI","PingFang SC",system-ui,sans-serif}
main{background:radial-gradient(ellipse at 75% 0,#15315080,transparent 70%),#040b16;gap:var(--gap);padding:0 var(--gap) var(--gap)}
button,h1,h2,h3{font-family:inherit;font-weight:650}
button,.panel button,nav button{border-radius:4px;border-color:#39516a}
button:focus-visible{outline:2px solid #ffeead;outline-offset:-3px}
.panel .fleet120{display:grid;grid-template-columns:auto repeat(4,minmax(0,1fr));max-width:520px;align-items:center;gap:clamp(4px,1vw,9px)}
.panel .fleet120 b{font-size:1em;letter-spacing:.12em;color:var(--a)}
.panel .fleet120 button{min-width:0;min-height:39px;padding:5px 1px}
.panel .fleet120 button.on{border-color:#89eafa;background:linear-gradient(115deg,#155b77,#10324d);box-shadow:inset 0 -2px #75eefe;color:#f2fdff}
header{min-height:56px;border-bottom:1px solid #3a5a76;gap:clamp(10px,1.3vw,28px);background:linear-gradient(105deg,#1535505e,#0c182a00);padding-left:10px}
header h1{font:900 22px/1.1 inherit;font-family:inherit;color:#f6fcff;letter-spacing:.12em;margin-right:1vw}
.logo{filter:drop-shadow(0 0 9px #00c3ff65);margin-right:-.7vw}
.sig{width:1.24em;height:1.24em;vertical-align:middle;flex:none}
.sig.life{color:#73ffe2;fill:#1a7069}.sig.gold{color:#ffdc89;fill:#b37426}.sig.wave{color:#98c8ff;fill:#3a68ad}
.meter{color:#aac2d9;font-size:13px;gap:7px}.meter em{font-style:normal}
.meter .sig{height:23px;width:23px;filter:drop-shadow(0 0 7px currentColor)}
.meter span{font:750 18px/1.1 "Segoe UI",system-ui;letter-spacing:.03em;font-variant-numeric:tabular-nums}
nav button{padding:5px clamp(7px,.77vw,16px);font-size:13px;background:#13253b;display:flex;align-items:center;justify-content:center;gap:6px}
nav button .sig{color:#8fd2f8}
nav .orders{display:none}
#speed{color:var(--a);min-width:44px}
#pause{background:#21415b}
section,footer{gap:var(--gap)}
section{grid-template-columns:minmax(0,1fr) var(--side)}
.field,aside{border:1px solid #49647c;border-radius:6px}
.field{background:#050f1f}
#vista{position:absolute;inset:0;width:100%;height:100%;pointer-events:none}
#space{position:relative;flex:none;max-height:none;width:min(100cqw,185.18cqh)}
.field:after{content:"";position:absolute;inset:0;pointer-events:none;box-shadow:inset 0 0 25px #0007157a;z-index:0}
.tag,.hint{display:flex;align-items:center;gap:10px;letter-spacing:.04em;background:#061324d9;border:1px solid #6faaca66;z-index:1;color:#e8f8ff;border-radius:3px;font-weight:550;backdrop-filter:none}
.tag{top:10px;left:10px;padding:6px 15px;border-left:3px solid var(--a)}
.tag b{color:var(--a);border-right:1px solid #72c2de66;padding-right:10px}
.hint{bottom:10px;line-height:1.25;font-size:12px;padding:6px 14px;color:#d4eafa}
.hint:before{content:'';width:6px;height:6px;transform:rotate(45deg);background:var(--a);box-shadow:0 0 9px var(--a)}
aside{background:var(--glass);padding:13px;gap:10px;border-color:#37516b}
.side{gap:10px}
.cap{display:flex;align-items:center;color:#acd6ef;font-size:12px;letter-spacing:.14em}
.cap:after{content:"";flex:1;height:1px;margin-left:12px;background:linear-gradient(90deg,#416482,#41648222)}
.spec{border-radius:4px;isolation:isolate;overflow:hidden;border-color:#476785;padding:7px;background:repeating-linear-gradient(0deg,#458aff10 0 1px,transparent 1px 21px),repeating-linear-gradient(90deg,#458aff10 0 1px,transparent 1px 21px),radial-gradient(ellipse at 50% 35%,color-mix(in srgb,var(--unit) 34%,#123155),#06101f 74%)}
.spec canvas{position:relative;filter:drop-shadow(2px 6px 5px #000818b0);transform:rotate(-25deg) scale(1.06);width:clamp(96px,19vh,222px)}
.scope{position:absolute;left:50%;top:calc(50% - 21px);width:64%;aspect-ratio:1;transform:translate(-50%,-50%);border:1px solid #96daff57;outline:1px dashed #73dfff59;outline-offset:6px;border-radius:50%;z-index:-1;background:repeating-conic-gradient(#ddfbff8a 0 .7deg,transparent .7deg 6deg);mask:radial-gradient(closest-side,transparent 85%,black 86%);animation:orbit101 50s infinite linear}
@keyframes orbit101{to{transform:translate(-50%,-50%) rotate(360deg)}}
.spec h3,.spec small{position:relative;text-shadow:0 2px 5px #000;font-weight:700}
.stats{padding:8px 3px;background:#040e1ea8;gap:0;border:1px solid #24384c;border-radius:4px}
.stats>div{flex:1}.stats>div+div{border-left:1px solid #2a4562}.stats b{font:700 16px/1.4 "Segoe UI",sans-serif}
.lines{color:#cbddf2;line-height:1.55;gap:7px}.lines b{color:#9ceaff;background:#255b743f;border-radius:3px;font-size:12px;padding:2px 4px}
.side button{font-size:13px}
#incoming{padding-top:8px}
.enemy{background:linear-gradient(105deg,#7c26304a,#091223);border-color:#654351;font-size:13px;min-height:42px}
.enemy canvas{width:42px}
.launch,.deck{background:none;border:none;border-radius:0;padding:0;gap:7px}
.launch{width:var(--side)}
.launch button{position:relative;overflow:hidden;background:var(--glass);border-radius:6px;line-height:1.55;letter-spacing:.05em}
.launch button .sig{display:block;margin:0 auto 4px;width:26px;height:26px}
.launch .gold{background:linear-gradient(116deg,#fff2bc,#ffb04b 70%,#ffda8a);box-shadow:inset 0 0 18px #fff7bc7a;font-weight:900}
.launch .gold:after{content:'';position:absolute;inset:4px;border:1px solid #6f360444;border-radius:4px}
#go:disabled{background:linear-gradient(135deg,#0f595e,#0c314b);border-color:#3ea5aa;color:#aaffff;opacity:1}
#orb:disabled{opacity:1;color:#8faac3}
#deck .card{display:flex;flex-direction:column;align-items:center;justify-content:center;gap:0;min-height:0;overflow:hidden;padding:6px 0 5px;border-radius:5px;border-color:#38516e;background:radial-gradient(ellipse at 50% 70%,color-mix(in srgb,var(--unit) 23%,#081125),transparent 77%),linear-gradient(112deg,#112339,#071020);isolation:isolate}
#deck .card:before{content:"";position:absolute;inset:0;z-index:-1;background:repeating-linear-gradient(-58deg,transparent 0 10px,#77c9ff0a 10px 11px);border-top:2px solid var(--unit);opacity:.63}
#deck .card.on{border-color:var(--a);box-shadow:inset 0 -3px var(--a),inset 0 0 25px #30e5ff68;background:radial-gradient(ellipse at center,#226387,#0b253c)}
#deck .card.on strong{color:var(--a)}
#deck .card:hover{border-color:#99edff}
#deck .card small,#deck .card i{display:flex;align-items:center;position:absolute;top:8px;font:700 12px/1.1 "Segoe UI",system-ui;letter-spacing:.03em}
#deck .card small{color:#acc2dc;left:9px;font-size:11px}#deck .card i{right:8px;font-size:14px;gap:2px}
#deck .card canvas{width:clamp(60px,10.2vh,120px);display:block;transform:rotate(-21deg);filter:drop-shadow(0 4px 5px #000b)}
#deck .card:is(:hover,.on) canvas{transform:rotate(-15deg) scale(1.09)}
#deck strong{font-size:14px;font-weight:650;color:#eef6ff;line-height:1.6;white-space:nowrap;letter-spacing:.04em}
#deck .poor i{color:#ff979a}
#deck .poor canvas{filter:saturate(.42)}
.panel,.panel.narrow{border:1px solid #53718f;border-radius:8px;background:linear-gradient(145deg,#142a43f2,#080f20f7 68%),url(ink/orbit95.webp) center/cover}
.panel h2{font-family:inherit;color:#f2f9ff;font-size:19px;font-weight:800}
.panel>.bar{position:sticky;top:-20px;z-index:3;padding:12px 0;background:#102139;border-bottom:1px solid #436484;margin:-10px 0 12px}
.panel[data-view=map]{width:min(96vw,1140px)}
.galaxy .group{position:relative;isolation:isolate;overflow:hidden;gap:12px;border-radius:4px;background:linear-gradient(90deg,#03142cf2,#07224d40),url(ink/orbit95.webp) center/cover}
.galaxy .group>b{font-size:15px;color:white!important;letter-spacing:.07em;text-shadow:0 2px 4px black;border-left:3px solid var(--unit);padding-left:10px}
.galaxy .group canvas{position:absolute;z-index:-1;right:-4px;top:-37px;width:146px}
.galaxy button{background:#051328eb;border-color:#546c89}
.galaxy button.on{border-color:var(--a);background:#19516d}
.shipyard .hull{background:radial-gradient(ellipse at 50% 60%,#234e73,#0b192c 80%);border-color:#3f6485}
.shipyard .hull canvas{display:block;aspect-ratio:1;margin:auto;filter:drop-shadow(1px 5px 5px #030a1c)}
@media(prefers-reduced-motion:reduce){.scope{animation:none}*{transition:none!important}}
@media(max-height:820px),(max-width:1260px){
 :host{--gap:7px}
 header{min-height:48px;gap:12px}
 nav{gap:5px}nav button{padding:5px 9px}
 .logo{width:30px}header h1{font-size:18px}
 .side,aside{gap:6px}aside{padding:9px}
 .spec canvas{width:clamp(75px,calc(52vh - 270px),145px)}
 .lines{gap:4px;font-size:12px}
 .stats{padding:4px 0}
 .side button{min-height:30px;padding:4px}
 #deck .card canvas{width:clamp(54px,9vh,84px)}
 #deck .card small{display:none}
 #deck .card i{font-size:12px;right:4px}
 #deck strong{font-size:13px}
 #incoming .enemy canvas{width:32px}
}
@media(max-width:1190px){nav button .sig{display:none}}

@media(max-width:1050px),(max-height:590px),(max-aspect-ratio:4/5){
 :host{--gap:5px;--side:190px}
 main{padding:max(3px,env(safe-area-inset-top)) max(5px,env(safe-area-inset-right)) max(5px,env(safe-area-inset-bottom)) max(5px,env(safe-area-inset-left))}
 header{padding:0;min-height:38px;flex-direction:row}
 nav{flex-direction:row;width:auto;gap:4px}
 nav .orders,nav #speed,nav #pause{display:block}
 nav button{font-size:12px;min-height:32px;padding:4px 8px}
 #speed{min-width:32px}
 section{grid-template-columns:100%;grid-template-rows:100%}
 aside{display:none}
 .tag,.hint{font-size:11px;padding:3px 7px;gap:5px}
 .tag{top:4px;left:4px}
 .tag b{padding-right:5px}
 .hint{bottom:3px}
 .meter{flex-direction:row;font-size:12px;gap:4px}.meter span{font-size:15px}
 .meter .sig{width:18px;height:18px}
 #deck{gap:4px}#deck .card{padding:2px 0 3px}
 #deck .card i{position:static;display:flex;justify-content:center;line-height:1.25;font-size:12px}
 #deck .card canvas{width:min(7vh,8vw);height:auto}
 #deck strong{font-size:11px}
 .launch button{font-size:14px}
 .launch button .sig{width:20px;height:20px}
 .panel{padding:10px}.panel>.bar{top:-10px;padding:7px 2px}.panel h2{font-size:16px}
 .scope{display:none}
}
@media(max-width:740px){
 .meter em{display:none}header{gap:3px}.meter{gap:2px}
 .meter span{font-size:13px}.meter .sig{width:15px;height:15px}
 nav button{padding:2px 6px}
 .galaxy{grid-template-columns:1fr}
}
@media(orientation:portrait) and (max-width:1050px),(max-aspect-ratio:4/5){
 #space{position:absolute;width:min(100cqh,185.185cqw);transform:rotate(-90deg)}
 footer{display:grid;grid-template-columns:100%}
 #deck{grid-template-columns:repeat(6,minmax(0,1fr));gap:3px}
 #deck .card canvas{width:min(5.2vh,11vw)}
 #deck strong{font-size:clamp(9px,2.49vw,13px);letter-spacing:0;max-width:100%;overflow:hidden}
 .launch{width:100%;gap:5px}
 .launch button{padding:2px;min-height:41px}
 .launch button .sig{display:inline-block;margin:0 6px 0 0}
 .launch span{display:inline;font-size:11px;margin-left:5px}
 .hint{width:max-content}
}
@media(max-width:374px){
 nav button{font-size:11px;padding:2px 4px}
 .meter span{font-size:12px}.meter .sig{width:13px}
 .launch span{display:none}
 #deck .card canvas{width:9vw}
}
@media(orientation:landscape) and (max-height:590px){
 main{grid-template-columns:minmax(0,1fr) clamp(144px,22vw,230px);grid-template-rows:auto minmax(0,1fr);gap:4px}
 header{grid-column:1/-1;min-height:32px;gap:2vw}
 header h1{display:block;font-size:15px;margin:0}
 nav{margin-left:auto}
 nav button{min-width:44px;min-height:30px}
 footer{display:grid;grid-template-rows:minmax(0,1fr) auto;grid-template-columns:1fr;gap:4px}
 #deck{grid-template-rows:repeat(3,minmax(0,1fr));grid-template-columns:1fr 1fr}
 #deck .card{padding:0}
 #deck .card canvas{width:min(11.8vh,7vw);height:auto}
 #deck strong{line-height:1.15;font-size:10px}
 #deck .card i{font-size:11px;line-height:1.12}
 .launch{width:100%;gap:4px;grid-template-columns:1fr}
 .launch button{min-height:33px;padding:2px;font-size:13px}
 .launch span{display:inline;font-size:10px;margin-left:4px}
 .launch button .sig{display:inline-block;width:15px;height:15px;margin:0 4px}
 .hint{font-size:10px}
}
@media(orientation:landscape) and (max-height:355px){
 #deck .card canvas{width:9vh}
 .launch button{min-height:29px}
 #deck .card i{font-size:10px}
}
@media(max-width:640px) and (orientation:landscape){header h1{display:none}}


#sensors{position:absolute;top:10px;right:10px;display:flex;gap:10px;align-items:center;padding:0 12px;height:33px;pointer-events:none;z-index:1;color:#d4edff;border:1px solid #c4e7ff44;background:#061324de;font-size:12px;border-radius:4px}
#radar{width:115px;height:17px}
#readout.alert{font-weight:800;color:#ff977f}
#sweep.on{color:#80ffba;border-color:#80ffba;background:#0a393a}
#mobileInfo{display:none}
.galaxy .group canvas[data-route]{position:static;display:block;width:100%;max-width:68px;margin:1px auto;aspect-ratio:160/76}
.galaxy .row button{min-width:0;display:flex;align-items:center;flex-direction:column;padding:3px 2px}
.galaxy button i{line-height:1.3}
.galaxy .group{gap:7px;padding:9px}
.galaxy .group canvas[data-planet]{width:166px;top:-51px;right:0}
.panel[data-view=map]{max-height:96dvh}
.panel[data-view=map] .stack{gap:7px}
.panel[data-view=map] .bar{margin-bottom:8px}
.panel[data-view=hangar]{width:min(96vw,1020px)}
.shipyard .hull{background:radial-gradient(ellipse at 50% 46%,color-mix(in srgb,var(--unit) 32%,#153556) 0%,#09182980 70%),repeating-linear-gradient(120deg,#458aff14 0 1px,transparent 1px 18px),#0b1b30;overflow:hidden;isolation:isolate}
.shipyard .hull:before{content:"";position:absolute;width:75%;aspect-ratio:1;top:44%;left:50%;transform:translate(-50%,-50%);background:repeating-conic-gradient(var(--unit) 0deg 1deg,transparent 1deg 10deg);opacity:.5;mask:radial-gradient(closest-side,transparent 75%,black 76%,black 79%,transparent 80%);z-index:-1}
.shipyard .hull small{position:absolute;left:8px;top:7px;color:var(--unit)}
.shipyard .hull:hover canvas{transform:rotate(-.34rad) scale(1.1)}
.shipyard .hull canvas{transition:transform .2s}
.shipyard .hull span{display:flex;align-items:center;justify-content:center;gap:12px}
.hull em{color:var(--b);font:600 11px/1.3 system-ui}
@media(min-width:1051px) and (max-width:1290px){nav button{padding:4px 7px}header h1{margin-right:0}.meter em{display:none}}
@media(max-width:1050px),(max-height:590px),(max-aspect-ratio:4/5){
 header nav #speed,header nav #cmd95{display:block}
 header nav [data-act=scan]{display:none}
 #sensors{top:4px;right:4px;height:23px;gap:5px;padding:1px 7px;font-size:10px}
 #radar{width:85px;height:14px}
 .galaxy .group>b{font-size:13px}
 .galaxy button{font-size:11px}
 .shipyard .hull span{gap:3px}
 .shipyard .hull small{display:none}
}
@media(orientation:portrait) and (max-width:1050px),(max-aspect-ratio:4/5){
 .field{display:grid;grid-template-rows:30px minmax(0,1fr) 22px;grid-template-columns:100%;justify-items:center}
 #space{grid-row:2;grid-column:1;position:absolute;width:min(calc(100cqh - 52px),185.185cqw)}
 .tag{grid-row:1;grid-column:1;position:relative;top:0;left:0;justify-self:start;font-size:10px}
 #sensors{display:none}
 #mobileInfo{display:flex;top:1px;right:1px;z-index:1;gap:3px}
 #mobileInfo button{font-size:11px;min-height:28px;padding:2px 6px}
 #mobileInfo .sig{display:none}
 .hint{grid-row:3;grid-column:1;position:static;transform:none;font-size:10px;max-width:100%;border:0;padding:2px 4px}
 .shipyard .hull em{display:none}
}
@media(orientation:landscape) and (max-height:590px){
 .tag,#sensors{font-size:10px;top:2px;height:20px}
 .hint{bottom:0;padding:2px 6px;font-size:10px}
 .shipyard .hull em{display:none}
}
@media(max-width:350px){.tag{padding:1px 3px;letter-spacing:0}.tag b{display:none}}


.galaxy .group canvas[data-route]{z-index:0}
.galaxy .group{background:radial-gradient(ellipse at 85% 5%,color-mix(in srgb,var(--unit) 35%,transparent),transparent 65%),linear-gradient(90deg,#03142cf2,#07224d66),url(ink/orbit95.webp) center/cover}
.galaxy .group button:has(canvas){isolation:isolate}
#sweep.on,#mobileInfo .on{color:#94ffb7;border-color:#80ffc8}
@media(orientation:portrait) and (max-width:1050px),(max-aspect-ratio:4/5){
 .field{grid-template-rows:31px minmax(0,1fr) 26px}
 #space{width:min(calc(100cqh - 57px),185.185cqw)}
 #mobileInfo button{min-width:38px;min-height:29px}
}
@media(max-width:850px){.galaxy{grid-template-columns:repeat(2,minmax(0,1fr))}}
@media(max-width:570px){.galaxy{grid-template-columns:1fr}}
@media(min-width:1051px) and (max-height:745px){
 .panel[data-view=map] .bar{margin-top:-16px;padding:6px 0}
 .galaxy .group canvas[data-route]{width:54px}
 .galaxy .group{gap:5px;padding:7px}
}


@media(orientation:portrait) and (max-width:1050px),(max-aspect-ratio:4/5){
 .field.combat #sensors{display:flex;top:auto;bottom:2px;right:1px;padding:0 3px;height:21px}
 .field.combat #readout:not(.alert){display:none}
 .field.combat .hint{justify-self:start;font-size:10px}
 .field.combat #radar{width:min(20vw,88px)}
}
@media(max-width:355px){.field.combat .hint:before{display:none}.field.combat #sensors #readout{display:none}}

/* 环星舰桥布局 */
:host{--ice:#b6ebff;--pale:#edffff;--cyan:#6de9fc}
main{position:relative;background:linear-gradient(117deg,#050c17db,#0d1e33f7 37%,#020814fc),url(ink/orbit95.webp) center/cover}
main>header{border-bottom:1px solid #527993;box-shadow:0 4px 14px #00081547;background:linear-gradient(115deg,#1338557f,#061425eb 60%,#19334a80)}
header h1{font-family:"Microsoft YaHei UI","PingFang SC",system-ui,sans-serif;font-weight:900;letter-spacing:.1em}
#life{color:#b6ffe9}#gold{color:#ffe0a4}
#space{isolation:isolate}
main>.field,.field{box-shadow:inset 0 0 20px #011124cf,0 3px 17px #010818c9}
#status104{position:absolute;z-index:1;top:10px;left:50%;transform:translateX(-50%);display:flex;justify-content:center;align-items:center;gap:10px;color:#ddf3ff;font-size:12px;padding:4px 19px 7px;min-height:33px;background:linear-gradient(100deg,#0b1a32da,#0e3043f0,#0b1a32da);clip-path:polygon(0 0,100% 0,calc(100% - 9px) 100%,9px 100%);pointer-events:none;white-space:nowrap}
#status104:after{content:"";position:absolute;bottom:2px;left:10px;right:10px;height:2px;background:linear-gradient(to right,#66f7e4 var(--p),#5a6c84 var(--p))}
#status104.flame{background:linear-gradient(120deg,#390f21e0,#962340,#390f21e0)}
#status104.flame b{color:#ffde87}
#status104.flame:after{background:linear-gradient(to right,#ffb765 var(--p),#48253a var(--p))}
#wide104{position:absolute;z-index:1;bottom:10px;right:10px;background:#0a192ae6;border-color:#6385a7;min-height:28px;padding:3px 10px;font-size:12px}
#ghost104{position:absolute;pointer-events:none;top:0;left:0;width:68px;height:68px;opacity:.87;z-index:5;filter:drop-shadow(0 6px 8px #0be8ff7a)}
main.drag104 #space,main.drag104 .card,main.drag104 #orb{cursor:grabbing}
main.drag104 .field{border-color:var(--a)}
#deck .card,#orb{touch-action:none}
aside{background:linear-gradient(145deg,#183552be,#09182bf5 30%,#0a182cf2),url(ink/orbit95.webp) center/cover}
.plot104{border:1px solid #43617b78;border-radius:4px;display:grid;gap:5px;background:#08162dd9;padding:7px 10px}
.plot104>div{display:flex;justify-content:space-between;gap:8px;align-items:center;line-height:1.15}
.plot104 em,.plot104 b{font:600 12px/1.3 "Microsoft YaHei UI","Segoe UI",system-ui}
.plot104 b{font-variant-numeric:tabular-nums}
.plot104 em{color:var(--dim)}
.plot104 span{display:block;flex:1;height:6px;border-radius:2px;background:#33536e66}
.plot104 i{background:linear-gradient(90deg,#187abb,#75f4ff);display:block;height:100%;border-radius:2px}
.plot104>div:nth-child(3) i{background:linear-gradient(90deg,#cb583c,#ffcf82)}
.side button.pin104{padding:1px 8px;min-height:21px;font-size:11px}
#info .spec{background:linear-gradient(0deg,#061225 0,#071726ce 21%,transparent 44%),radial-gradient(ellipse at 48% 42%,color-mix(in srgb,var(--unit) 25%,#152e50),#01071cc7 69%),url(ink/orbit95.webp) center/cover}
.spec .scope{opacity:.82}
aside .enemy{transition:opacity .2s}
aside .enemy.done{opacity:.54;filter:saturate(.32)}
#incoming .cap{letter-spacing:.08em}
#deck .card{cursor:grab}
#deck .card.on{background:radial-gradient(ellipse at 50% 44%,color-mix(in srgb,var(--unit) 28%,#144470),#0b243ed4 76%),url(ink/orbit95.webp) center/cover}
#deck .card:after{content:'';position:absolute;width:65%;aspect-ratio:1;top:44%;left:50%;transform:translate(-50%,-50%);z-index:-1;border:1px dashed var(--unit);border-radius:50%;opacity:.19}
#deck .card.on:after{opacity:.55}
#deck .card.on canvas{filter:drop-shadow(0 2px 8px #0ceaff45)}
#orb:not(:disabled){border-color:#75f5ff;background:radial-gradient(ellipse at 66% 30%,#2679a8,#102647 75%);box-shadow:inset 0 0 13px #0489c191}
@media(min-width:1051px) and (min-height:591px) and (min-aspect-ratio:5/4){
 main.wide104 section{grid-template-columns:1fr}
 main.wide104 aside{display:none}
 main.wide104 #mobileInfo{display:flex;position:absolute;bottom:10px;left:10px;top:auto;right:auto;gap:4px;z-index:2}
 main.wide104 #mobileInfo button{font-size:12px;min-height:28px;padding:2px 8px}
 main.wide104 #deck .card{display:grid;grid-template-columns:auto 1fr;grid-template-rows:1fr 1fr;text-align:left;justify-content:stretch}
 main.wide104 #deck .card canvas{grid-row:1/3;width:clamp(40px,4.4vw,68px)}
 main.wide104 #deck .card strong{grid-column:2;grid-row:1;justify-self:start;font-size:12px}
 main.wide104 #deck .card small{display:none}
 main.wide104 #deck .card i{position:relative;inset:auto;grid-column:2;grid-row:2;justify-self:start}
 main.wide104 .launch .sig{display:none}
 main.wide104 .launch button{font-size:14px}
}
@media(min-width:1051px) and (max-height:830px){
 aside .plot104{gap:2px;padding:5px 7px}
 #incoming .enemy{min-height:34px;margin-top:3px}
 aside .lines{line-height:1.42}
}
@media(max-width:1050px),(max-height:590px),(max-aspect-ratio:5/4){
 #wide104{display:none}
 #status104{font-size:10px;top:3px;min-height:22px;padding:2px 11px 5px;gap:4px}
 .panel .plot104 button{min-height:28px}
}
@media(max-width:728px),(orientation:portrait){
 #status104:not(.flame){display:none}
 #status104.flame{top:auto;bottom:1px;max-width:100%;font-size:10px}
 .field:has(#status104.flame) .hint{visibility:hidden}
}
@media(orientation:portrait) and (max-width:490px){#status104.flame{left:2px;transform:none}}
@media(orientation:landscape) and (max-width:839px){#status104:not(.flame){display:none}#status104.flame{top:auto;bottom:1px}.field:has(#status104.flame) .hint{visibility:hidden}}
@media(prefers-reduced-motion:reduce){#deck .card canvas,.shipyard .hull canvas{transition:none!important}}

/* 在窄侧栏让首领、编队和火力数据同时可辨。 */
#incoming:has(.enemy:nth-child(3)){display:grid;grid-template-columns:repeat(2,minmax(0,1fr));column-gap:5px}
#incoming .cap{grid-column:1/-1}
#incoming:has(.enemy:nth-child(3)) .enemy{position:relative;display:grid;grid-template-columns:34px minmax(0,1fr);grid-template-rows:1fr 1fr;row-gap:0;column-gap:3px;padding:4px;line-height:1.15;font-size:11px}
#incoming:has(.enemy:nth-child(3)) .enemy canvas{grid-row:1/3;width:32px}
#incoming:has(.enemy:nth-child(3)) .enemy i{grid-column:2;justify-self:start;margin:0}
#incoming .enemy.flag104{border-color:#db895f;background:linear-gradient(110deg,#593433,#341a32)}
#incoming .enemy.flag104 i{color:#ffd68c}
#incoming:has(.enemy:nth-child(3)) .enemy.flag104{grid-column:1/-1;display:flex;align-items:center;justify-content:start;gap:10px;min-height:32px}
#incoming:has(.enemy:nth-child(3)) .enemy.flag104 i{margin-left:auto}
#incoming:has(.enemy:nth-child(3)) .enemy.flag104 canvas{width:29px}
aside:has(.enemy:nth-child(3)) .spec canvas{width:clamp(82px,calc(35vh - 183px),200px)}
aside:has(.enemy:nth-child(3)) .spec{padding:4px}
aside:has(.enemy:nth-child(3)),aside:has(.enemy:nth-child(3)) .side{gap:7px}
aside:has(.enemy:nth-child(3)) .lines{gap:5px}
#space{outline:none}
main:has(#status104.flame) #status104{border-top:1px solid #ff8a80}
#radar{max-width:32vw}
#sensors:has(.alert){background:#581c2ada;border-color:#ff958a}
#sensors:has(.alert) #readout{color:#ffdbc4}
#status104:not(.flame):after{background:#64ffdc}
#deck .card:active canvas{transform:scale(.93)}
#deck .card strong{max-width:100%;text-overflow:ellipsis;overflow:hidden}
@media(min-width:1051px) and (max-height:750px){
 #info .spec{display:grid;grid-template-columns:34% auto;grid-template-rows:auto auto;gap:4px;align-items:center}
 #info .scope{display:none}
 aside #info .spec canvas{width:100%;grid-row:1/3;max-width:90px}
 #info .spec h3{font-size:14px;align-self:end}
 #info .spec small{align-self:start}
 aside .lines{gap:3px}
}
@media(min-width:1051px) and (max-width:1290px){
 main.wide104 #deck .card canvas{width:3.8vw}
 main.wide104 #deck .card strong{font-size:11px}
}
@media(max-width:900px) and (orientation:landscape){#status104:not(.flame){display:none}}
@media(max-width:595px) and (orientation:landscape){#sensors #readout{display:none}}
@media(orientation:portrait){#mobileInfo button{min-width:39px}}
@media(orientation:landscape) and (max-height:380px){
 #deck .card canvas{width:min(9vh,7vw)}
}



 `+'</style>'+ `
 <main>
 <header>
 <svg class="logo" viewBox="0 0 48 44" aria-hidden="true"><path d="M24 1L46 41L24 30L2 41Z" fill="#5ce3fc"/><path d="M24 11L37 34L24 26L11 34Z" fill="#10223b"/><path d="M24 19L29 31L24 43L19 31Z" fill="#ffcd6a"/></svg>
 <h1>星门防线</h1>
${header101()}</header>
 <section><div class="field"><canvas id="vista" aria-hidden="true"></canvas>
 <canvas id="space" width="1800" height="972" aria-label="战场，点加号建造，再点泊位升级或回收"></canvas>
 <div class="tag" id="tag"></div><div id="sensors"><span id="readout"></span><canvas width="230" height="34" id="radar"></canvas></div><div id="mobileInfo"><button data-act="scan">火网</button><button data-act="details">详情</button><button data-act="intel">侦察</button></div>
 <div id="status104"><span id="title104"></span><b id="count104"></b></div><button id="wide104" data-act="wide104" aria-pressed="false">全景</button><div id="hint"  class="hint"></div></div>
 <aside><div class="side" id="info"></div><div id="incoming"></div></aside></section>
 <footer><div id="deck" class="deck"></div><div class="launch">
 <button data-act="aim" id="orb"></button><button class="gold" data-act="launch" id="go"></button></div></footer>
 <canvas id="ghost104" width="144" height="144" hidden></canvas></main><div id="veil" hidden><div class="panel"></div></div><div id="toast" role="status" hidden></div>`;
 new ResizeObserver(()=>{
  const el=$('#space');if(!dlg.open||frontier||!el.clientWidth)return
  const w=pixelWidth93(el.clientWidth)
  if(el.width!==w){el.width=w;el.height=Math.round(w*.54)}if(g)vista101(map);dirty=true;wake93()
 }).observe($('.field'))
 const field=$('#space');field.tabIndex=-1;
 field.addEventListener('pointerdown',()=>{if(!overlay&&!frontier)field.focus({preventScroll:true})});
 ctx=field.getContext('2d',{alpha:true});wire101();
 grabWire104();
 root.addEventListener('click',e=>{const b=e.target.closest('[data-act]');if(b&&!b.disabled){tone();command(b.dataset.act)}});
 $('#space').addEventListener('pointermove',e=>{if(e.pointerType==='mouse')hover=locate(e)});
 $('#space').addEventListener('pointerleave',()=>hover=null);
 $('#space').addEventListener('click',e=>{
  if(overlay)return;
  const p=locate(e);
  pin104=-1;
  if(aim){if(orbital(g,p.x,p.y,fx)){
   if(g.aid96&&!g.aided96&&g.mode!==2){
    g.aided96=true;g.cd*=.5
    notify(g.aid96+' · 星火接力，首炮冷却减半')
   }
   aim=false;save();update()}return}
  const u=g.units.find(s=>s.pos===p.pos);
  if(u){selected=u;update();if(getComputedStyle($('aside')).display==='none')command('details');return}
  if(p.pos<0){selected=null;update();return}
  if(paused){notify('继续作战后即可建造');return}
  if(!build(g,map,p.pos)){notify('晶矿不足，可换用低价单位或回收已有建筑');return}
  selected=g.units.at(-1);assembled101.set(selected,clock);if(selected.spent<model(selected.k,selected.id).cost){deck();notify('星港蓝图 · 首建六折')}tone(870);fx('wave',selected.x,selected.y,0,0,cyan,55);update();save()
 });
 dlg.addEventListener('cancel',e=>{e.preventDefault();if(frontier)return frontier.escape();command(overlay?'back':'pause')});
 dlg.addEventListener('keydown',e=>{
  e.stopPropagation();
  if(frontier||overlay||e.isComposing||e.altKey||e.metaKey||e.ctrlKey||e.shiftKey)return;
  if(e.code==='KeyJ'&&!e.repeat){e.preventDefault();command('ops129');return}
  if(/^Arrow/.test(e.code))e.preventDefault();
  if(/^[1-6]$/.test(e.key)&&!e.repeat)command('slot '+(Number(e.key)-1));
  if(e.code==='Space'&&['plan','live'].includes(g?.phase)){
   e.preventDefault();if(!e.repeat)command(g.phase==='plan'?'launch':'pause')
  }
 });
 document.addEventListener('visibilitychange',()=>{if(!dlg.open||frontier)return;if(document.hidden){(globalThis.Motion136?.cancel||cancelAnimationFrame)(raf);raf=0;if(g.phase==='live')paused=true;save();update()}else{last=0;wake93()}});
 window.addEventListener('pagehide',()=>{if(dlg.open&&!frontier)save()})
}
function locate(e){
 const b=$('#space').getBoundingClientRect(),p={x:(e.clientX-b.left)*1000/b.width,y:(e.clientY-b.top)*540/b.height};
 if(tall95.matches){p.y=(e.clientX-b.left)*540/b.width;p.x=(b.bottom-e.clientY)*1000/b.height}
 let best=clamp(21*1000/(tall95.matches?b.height:b.width),41,64);p.pos=-1;map.pads.forEach((v,i)=>{const d=dist(v,p);if(d<best){best=d;p.pos=i}});return p
}
function open(useRift=false){
 const go=useRift&&window.Rift110&&window.RiftSim;
 if(!go)load95();
 if(!dlg)mount();if(dlg.open)return;
 user=account();key='wss_star93_'+encodeURIComponent(user);profile=newProfile();
 try{const saved=JSON.parse(localStorage.getItem(key));if(saved&&validStar(saved))profile=saved}catch{}
 dlg.showModal();if(go)return openRift();begin(profile.run||game(profile));tone();wake93()
}
window.ArcTower=n=>{
 if(!Number.isInteger(n)||n<1||n>48||dlg?.open)return;
 open();if(g.level!==n-1||g.mode!==0||g.phase==='won'||g.phase==='lost')start(n-1,0)
};
gate.onclick=e=>{e.stopPropagation();open(true)};gate.onkeydown=e=>e.stopPropagation();
function pixelWidth93(cssWidth){
 const dpr=devicePixelRatio||1,cap=matchMedia('(pointer:coarse)').matches?1600:2400;
 return Math.round(clamp(cssWidth*Math.min(2,dpr),1000,cap))
}
function wake93(){
 if(!frontier&&!raf&&dlg.open&&!document.hidden)raf=(globalThis.Motion136?.frame||requestAnimationFrame)(frame)
}
function begin(run){
 pin104=-1;
 g=run;map=mapFor(g.level);
 window.Market99?.loadPort(g);
 if(g.mode!==2&&!g.wave)g.aid96=window.Cross96?.captain()?.n||'';
 const screen=$('#space'),ratio=pixelWidth93(screen.clientWidth||(tall95.matches?innerHeight:innerWidth))/1000;
 screen.width=Math.round(1000*ratio);screen.height=Math.round(540*ratio);layer=sky(map);selected=hover=null;aim=false;effects=[];paused=g.phase==='live';last=acc=0;
 hide();deck();update();if(!['plan','live'].includes(g.phase))finish()
}
function frame(now){
 raf=0;
 if(!dlg.open||frontier||document.hidden||!g)return;
 const dt=last?clamp((now-last)/1000,0,.115):0;last=now;
 if(!overlay&&!paused&&!document.hidden){
  clock+=dt;acc+=dt*g.speed;
  while(acc>=1/30){
   acc-=1/30;
   if(g.phase==='live'){
    const beforeKills=g.kills;
    tick(g,map,1/30,fx);
    if(g.kills>beforeKills)WssRoom.hit('star',g.kills-beforeKills);
    if(g.phase!=='live'){
      // 只在战斗结束的这一帧结算，读取存档和重开战报不会再发奖。
      let prize='';
      if(account()===user&&g.mode!==2){
       const endless=g.mode===1;
       const info={owner:user==='guest'?'guest':user.slice(5),mode:g.level+1,wave:g.wave,kills:g.kills,endless,
        sector:map.sector,totalWaves:map.waves,seconds:Math.floor(g.time)};
       if((!endless&&g.phase==='won'&&!g.settled)||(endless&&g.wave===5&&g.phase==='plan')){
        prize=window.SuperArc?.report('star',{...info,win:true})
       }else if(g.phase==='lost'&&(!endless||g.wave<=5)&&g.wave>=3&&g.kills>=8&&g.time>=20){
        prize=window.SuperArc?.consolation?.('star',{...info,win:false})
       }
      }
      finish(prize);acc=0;break
    }
   }
  }
  if(g.phase==='live'&&now-lastSaved>5000){lastSaved=now;save()}
  if(dirty||!frame.next||now>=frame.next){
   render(clock,dt);frame.next=now+(g.phase==='live'||effects.length?0:48);
   if(g.phase==='live'&&now>(frame.hud||0)){hud();frame.hud=now+140}
   dirty=false
  }
 }else if(dirty){render(clock,0);dirty=false}
 if(!overlay&&!paused)wake93()
}
const chosen=()=>model(g.chosen<4?0:1,g.deck[g.chosen]);
const modes=['战役','无尽舰潮','模拟靶场'];
function deck(){
 $('#deck').innerHTML=g.deck.map((id,i)=>{
  const m=model(i<4?0:1,id);
  return '<button type="button" class="card" style="--unit:'+m.color+'" data-act="slot '+i+'" title="'+m.name+'"><small>'+(i<4?'塔':'舰')+' '+pad(i+1)+'</small><i>'+glyph101('gold')+net99(g,m.k,id)+'</i>'+icon(m)+'<strong>'+m.short+'</strong></button>'
 }).join('');drawIcons($('#deck'))
}
function textAt(id,s){const a=$(id);if(a&&a.textContent!==String(s))a.textContent=s}
function hud(){
 textAt('#life',g.life+'/'+g.maxLife);textAt('#gold',g.gold);textAt('#wave',(g.mode===2?'靶场 ':'战令 ')+g.wave+(g.mode?'/∞':'/'+map.waves));
 textAt('#orderHint129',g.mode===2?'练习':orders129.status(g));
 textAt('#speed',g.speed+' 倍速');textAt('#pause',paused?'继续':'暂停');
 const live=g.phase==='live';$('.field').classList.toggle('combat',live);
 radar101();
 status104(live);updateStats104();
 const a=$('#orb'),b=$('#go');
 const write=(el,s)=>{if(el.dataset.txt!==s){el.innerHTML=s;el.dataset.txt=s}};
 a.disabled=!live||paused||g.cd>0;
 write(a,glyph101('aim')+(aim?'取消瞄准':(g.aid96&&!g.aided96?'援·轨道炮':'轨道炮')+'<span>'+(g.cd>0?Math.ceil(g.cd)+' 秒':'范围打击')+'</span>'));
 write(b,glyph101('launch')+(live?(paused?'继续作战':'交战中')+'<span>剩余 '+(g.enemies.length+g.queue.length)+' 艘</span>':'迎击第 '+(g.wave+1)+' 波<span>启动航线</span>'));
 b.disabled=live&&!paused;
 textAt('#hint',paused?'已暂停 · 点「继续」返回战场':aim?'点选目标或拖动轨道炮，松开施放':scan101?'绿色为现有火网 · 浅蓝为预览':live&&g.enemies.some(e=>e.jump121>0)?'紫环跃迁 · 减速或轨道炮打断':live&&g.enemies.some(e=>e.drill121===2)?'金环护航 · 斩将优先集火':!g.units.length?'已选 '+chosen().short+(tall95.matches?' · 拖至 ＋ 部署':' · 点 ＋ 或拖动蓝图部署'):live?'击破 '+g.kills+' 艘 · '+(tall95.matches?$('#readout').textContent:'点击泊位可升级'):'点 ＋ 继续部署，点已有单位升级或回收');
 all('.card').forEach((el,i)=>{el.classList.toggle('on',i===g.chosen);el.classList.toggle('poor',g.gold<net99(g,i<4?0:1,g.deck[i]))});
 if(selected){textAt('#kills',selected.kills);textAt('#damage',Math.round(selected.damage));const up=$('#info [data-act=up]');if(up)up.disabled=selected.level>=5||g.gold<costUp(selected)}
}
function details(m,u=null){
 let stats=m.k===2?{船体:m.hp,航速:Math.round(m.spd),装甲:Math.round(m.armor*100)+'%',漏损:m.leak}:{基础火力:+m.power.toFixed(1),间隔:+m.delay.toFixed(2)+'s',射程:u?Math.round(range(g,u)):m.range,晶矿:m.cost};
 return '<div class="spec" data-act="zoom '+m.k+' '+m.id+'" role="button" title="放大查看" style="cursor:zoom-in;--unit:' +m.color+'"><div class="scope"></div>'+icon(m)+'<h3 style="color:'+m.color+'">'+m.name+'</h3><small>'+m.ref+'　'+category[m.k]+(u?'　Lv.'+u.level:'')+'</small></div><div class="stats">'+Object.entries(stats).map(([s,n])=>'<div>'+s+'<b>'+n+'</b></div>').join('')+'</div><div class="lines">'+m.text.map((s,i)=>'<div><b>'+axes(m.k)[i][parts(m.id)[i]][0]+'</b>'+s+'</div>').join('')+'</div>'
}
function info(){
 const u=selected,m=u?model(u.k,u.id):chosen();
 return '<div class="cap">'+(u?'泊位 '+pad(u.pos+1)+'　/　已部署':'待部署　/　蓝图 '+(g.chosen+1))+'</div>'+ (u?'<div class="row">'+btn('up',u.level>=5?'已满级':'升级 · '+costUp(u),'gold grow',u.level>=5||costUp(u)>g.gold)+btn('sell','回收 '+Math.floor(.8*u.spent))+'</div><div class="row spread">'+btn('stance','索敌 · '+tactical[u.stance<0?m.a:u.stance][0])+'<small>击破 <b id="kills">'+u.kills+'</b>　伤害 <b id="damage">'+Math.round(u.damage)+'</b></small></div>':'')+details(m,u)+plot104()+(u?'':btn('edit','更换蓝图　›'))
}
function intel(){
 const live=g.phase==='live',n=g.wave+(live?0:1),fleet=new Map(),plan=wavePlan(g,n),boss=plan.find(e=>e.big);
 for(const e of plan)fleet.set(e.id,(fleet.get(e.id)||0)+1);
 return '<div class="cap">'+(live?'本波敌情':'下一波侦察')+'　/　'+pad(n)+(g.mode===2?'':'　'+fleets120[fleetLevel(g)].name)+'</div>'+[...fleet].map(([id,count])=>{const m=model(2,id);return btn('enemy '+id,icon(m)+(boss?.id===id?'首领 · ':'')+m.short+'<i>'+count+' 艘</i>',boss?.id===id?'enemy flag104':'enemy')}).join('')
}
function update(){
 dirty=true;wake93();
 $('#tag').innerHTML='<b>'+modes[g.mode]+' '+pad(g.level+1)+'</b>'+map.name;
 $('#info').innerHTML=info();$('#incoming').innerHTML=intel();drawIcons($('aside'));$('aside').scrollTop=0;hud()
}
function modal(id,title,body,narrow=false,locked=false){
 overlay=id;window.Credit89?.sync?.();const p=$('.panel');p.className='panel'+(narrow?' narrow':'');p.dataset.view=id;
 p.innerHTML='<div class="bar"><h2>'+title+'</h2>'+(locked?btn('exit','存档退出'):btn('back','返回 ×'))+'</div>'+body;
 $('#veil').hidden=false;$('main').inert=true;p.scrollTop=0;drawIcons(p)
}
function hide(){
 overlay='';$('#veil').hidden=true;$('main').inert=false;$('.panel').innerHTML='';dirty=true;last=0;wake93()
}
function finish(prize=''){
 aim=false;selected=null;update();
 if(g.orders129?.last&&g.phase==='plan')notify(g.orders129.last);
 let report95=''
 if(account()===user&&window.__wssCanWrite81?.()!==false&&((g.mode===0&&g.phase==='won'&&!g.settled)||(g.mode===1&&g.wave===5&&g.phase==='plan')))report95=window.League95?.won(5)||''
 if(g.mode===1)profile.best=Math.max(profile.best,g.wave-(g.phase==='lost'?1:0));
 if(g.phase==='pick'){
  modal('pick','跃迁补给 · 三选一','<div class="stack"><p>已守住 '+g.wave+' 波'+(g.orders129?' · 战令 '+g.orders129.points+'/6':'')+'，增益在本局持续生效。</p>'+g.choice.map(j=>btn('take '+j,'<b>'+commands[j][0]+'</b>　'+commands[j][1],'large')).join('')+'</div>',true,true)
 }else if(['won','lost'].includes(g.phase)){
  const win=g.phase==='won',n=g.life===g.maxLife?3:g.life>=g.maxLife/2?2:1;
  if(win&&!g.settled){
   g.reward=Math.max(0,n-(profile.stars[g.level]||0));profile.coins+=g.reward;profile.stars[g.level]=Math.max(n,profile.stars[g.level]||0);g.settled=true
  }
  modal('result',win?'星门守住了　'+'★'.repeat(n):'星门失守',
   '<div class="stack"><p>'+map.name+(g.mode===2?'':' · '+fleets120[fleetLevel(g)].name)+' · 守住 '+(win?g.wave:g.wave-1)+' 波'+(g.orders129?' · 完成挑战 '+(Number(g.orders129.cleared)||0)+' 次':'')+'，累计击破 '+g.kills+' 艘。</p><p>'+(win?'本次获得 '+g.reward+' 枚科研星章。保留至少半数耐久可得两星，满耐久三星。':'试着在折返处部署群伤，搭配霜束减速，集中升级主要火力。')+'</p>'+
   (prize?'<p class="prize"></p>':'')+(report95?'<p>'+report95+'</p>':'')+
   (win&&g.level<47?btn('next','前往下一关','gold large'):'')+btn('again','重新挑战')+btn('map','返回星图')+'</div>',true,true)
  if(prize)$('.panel .prize').textContent=prize;
 }else notify(report95||'第 '+g.wave+' 波已清除 · 晶矿到账');
 save()
}
function atlas(){
 const tier=fleetLevel(profile),conf=fleets120[tier];
 const options='<div class="row fleet120" role="group" aria-label="星门难度"><b>难度</b>'+fleets120.map((c,i)=>'<button type="button" data-act="fleet '+i+'" aria-pressed="'+(i===tier)+'" class="'+(i===tier?'on':'')+'">'+c.name+'</button>').join('')+'</div>'+
  '<small>'+conf.note+'　新开战局生效，模拟靶场不变。</small>';
 modal('map','作战星图','<div class="stack"><div class="row spread"><p>战役 '+Object.keys(profile.stars).length+'/48　<i>★ '+Object.values(profile.stars).reduce((a,b)=>a+b,0)+'/144</i></p>'+btn('endless','无尽舰潮 · 最高 '+profile.best+' 波','on')+btn('target','模拟靶场')+'</div>'+options+'<small>全星区开放。无尽与靶场沿用当前关卡航道，切换关卡会重开战局。</small><div class="galaxy">'+sectors.map((s,i)=>'<div class="stack group" style="--unit:'+colors[i]+'"><canvas width="240" height="240" data-planet="'+i+'"></canvas><b style="color:'+colors[i]+'">'+pad(i+1)+' '+s+'</b><div class="row">'+fronts.map((f,j)=>{
  const l=i*4+j;return btn('level '+l,pad(l+1)+' '+f+'<canvas width="160" height="76" data-route="'+l+'"></canvas><i>'+('★'.repeat(profile.stars[l]||0)||'·')+'</i>',g.level===l?'on':'')
 }).join('')+'</div></div>').join('')+'</div></div>');atlas101()
}
function start(l,m,id=0){
 txn=()=>{begin(game(profile,l,m,id));save()};
 if(!g.units.length&&!g.wave||g.phase==='won'||g.phase==='lost')txn();
 else modal('confirm','切换战局','<div class="stack"><p>将结束当前进度，保留星章、科技和蓝图收藏。</p><h3>'+modes[m]+' · '+mapFor(l).name+'</h3>'+btn('confirm','开始新战局','gold large')+'</div>',true)
}
function lab(){
 modal('tech','科研中心 · ★ '+profile.coins,'<div class="stack"><p>战役首次取得每颗星可获一枚星章。研究永久保留，下一局生效。</p>'+['晶矿储备 · 初始晶矿 +14','强化星门 · 耐久上限 +2','舰队火控 · 全军火力 +4%'].map((s,i)=>{
  let n=profile.tech[i];return '<div class="group row spread">'+s+'<i>Lv.'+n+'</i>'+btn('research '+i,n>=5?'已满级':'研发 ★ '+(n+1),'',n>=5||profile.coins<=n)+'</div>'
 }).join('')+'<p>本局指令　'+(g.perks.map((n,i)=>n?commands[i][0]+' '+n+' 次':'').filter(Boolean).join('、')||'尚未获得')+'</p></div>',true)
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
 modal('help','指挥手册','<div class="stack"><h3>01　布防</h3><p>星图可选巡航、标准、铁血、深渊。难度随战局保存，切换只影响新局和未布防的首波。数字 1 至 6 选择蓝图，空格开波或暂停。轨道炮瞄准时按右键取消。</p><p>标准起有两段冲锋的突击舰，用减速压制。铁血起，金环护航舰让同路近邻少受 38% 直接伤害。切斩将优先击破它，裂甲与轨道炮可穿透。深渊的紫环舰蓄力后跃至十字标记，倒计时内减速、定身或轨道炮可中断并使其易伤。</p><p>从快捷栏选择蓝图，点击蓝色加号部署。也可以把蓝图拖到空泊位上松手部署，移出战场松手取消。右侧或「详情」中的「定位」按照蓝图射程内各航道的覆盖百分比之和推荐空泊位。前四格是固定防御塔，后两格是能离开泊位追敌的友军。鼠标悬停或触屏长按泊位可预览，松开不扣晶矿。「火网」以浅蓝标出预览航段，以绿色标出己方单位当前基础射程覆盖的航段，舰载机追击和隐身会影响实际交火位置。建议先在拐角建星爆井，附近再补脉冲塔。</p><h3>02　迎击</h3><p>敌舰沿箭头向星门进发，漏过首领会损失 10 耐久。交战时点轨道炮再点战场，可引发范围伤害及减速。也可拖动轨道炮，预览命中数并松手施放。每守住三波可三选一补给。</p><h3>03　临场改装</h3><p>点已有泊位升至五级、八折回收或切换索敌战术与对应加成。图鉴按 12 基型 × 12 武装或船体 × 9 战术 × 8 改装构成每类 10,368 种配置。可随时替换快捷栏，模拟靶场起始 9,999 晶矿。</p><h3>04　远征</h3><p>星图可选 48 关。通关星章可用于科研，无尽每五波出现首领。每个本地账号独立保存最近一局，退出后可续战。数字键 1–6 选蓝图。</p>'+btn('account','保存并打开账号同步')+btn('sound','战斗音效　'+(profile.sound?'开启':'关闭'))+btn('again','重新开始本局')+'</div>',true)
}
function command(action){
 const [a,s]=action.split(' '),n=Number(s);
 if(overlay==='orders'&&a!=='market99')hide();
 switch(a){
 case 'ops129':
  if(!orders129.enabled(g))return notify('模拟靶场保持原始数值');
  if(!['live','plan'].includes(g.phase))return;
  return modal('ops129','星门战令',orders129.panel(g)+btn('intel','查看敌舰与航线'),true);
 case 'order129':{
  if(overlay!=='ops129')return;
  const msg=orders129.order(g,n);if(!msg)return;
  hide();notify(msg);update();save();return
 }
 case 'wide104':switch104();return;
 case 'pin104':if(overlay)hide();pin104=pin104===n?-1:n;hover=null;dirty=true;wake93();return;
 case 'scan':
  scan101=!scan101;all('[data-act="scan"]').forEach(el=>{el.classList.toggle('on',scan101);el.setAttribute('aria-pressed',String(scan101))});
  dirty=true;wake93();hud();return;
 case 'expedition':if(window.Rift110){save();openRift()}return;
 case 'exit':save();(globalThis.Motion136?.cancel||cancelAnimationFrame)(raf);raf=0;dlg.close();window.dispatchEvent(new Event('wss-star-saved'));layer=null;effects=[];return;
 case 'back':if(['pick','result'].includes(overlay)){notify('请先选择下一步，或存档退出');return}hide();if(['won','lost','pick'].includes(g.phase))finish();return;
 case 'market99':Market99.open(0,'port');document.getElementById('foundry99').addEventListener('close',()=>{Market99.loadPort(g);deck();update()},{once:true});return;
 case 'orders':return modal('orders','星门防线 · '+map.name,'<div class="orders95">'+[['ops129','星门战令'],['scan',scan101?'关闭火网':'显示火网'],['market99','万象工坊'],['details','泊位详情'],['intel','来袭侦察'],['map','星图'],['hangar','星港'],['catalog','配装图鉴'],['tech','科研'],['help','帮助'],['speed','速度 '+g.speed+' 倍速'],['expedition','裂星远征'],['exit','存档退出']].map(([id,name])=>btn(id,name)).join('')+'</div>',true);
 case 'map':return atlas();
 case 'fleet':
  if(!fleets120[n])return;
  profile.fleetTier=n;
  if(g.mode!==2&&g.phase==='plan'&&!g.wave&&!g.units.length){g.fleetTier=n;update()}
  save();return atlas();
 case 'level':return start(n,0);
 case 'endless':return start(g.level,1);
 case 'confirm':return txn();
 case 'again':return start(g.level,g.mode,g.custom);
 case 'next':return start(g.level+1,0);
 case 'account':command('exit');document.querySelector('#btn-header-account')?.click();return;
 case 'help':return help();
 case 'sound':profile.sound=!profile.sound;save();return help();
 case 'tech':return lab();
 case 'research':{const v=profile.tech[n];if(v<5&&profile.coins>v){profile.coins-=v+1;profile.tech[n]++;save()}return lab()}
 case 'details':return modal('details','泊位管理','<div class="side">'+info()+'</div>',true);
 case 'intel':return modal('intel','航道侦察',intel(),true);
 case 'target':return catalog(2);
 case 'enemy':return catalog(2,n);
 case 'hangar':return hangar();
 case 'bay':return hangar(n);
 case 'base':{
  const k=Number($('.shipyard').dataset.kind);
  catalog(k,n);cat.filters[0]=parts(n)[0];cat.page=Math.floor(n%864/12);$('select').value=String(cat.filters[0]);results();return
 }
 case 'zoom':{
  const unit=model(n,Number(action.split(' ')[2])),inside=overlay==='catalog';
  modal('zoom',unit.name,'<canvas id="model94" width="660" height="420"></canvas><div class="stack group"><b>'+unit.ref+' · '+category[n]+'</b><p>'+unit.text.join('。')+'</p>'+btn('return94 '+n+' '+unit.id,inside?'返回配装':'查看配装','gold')+'</div>',true);
  inspectUnit(unit);return
 }
 case 'return94':return catalog(n,Number(action.split(' ')[2]));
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
 case 'slot':pin104=-1;selected=null;aim=false;g.chosen=n;break;
 case 'speed':g.speed=g.speed%3+1;break;
 case 'pause':aim=false;paused=!paused;break;
 case 'launch':
  if(paused){paused=false;if(g.phase==='live')break}
  if(!g.units.length){notify('先点战场上的 ＋ 部署单位');return}
  pin104=-1;launch(g);if(g.mode!==2&&!g.queue.some(e=>e.big))notify('第 '+g.wave+' 波 · '+orders129.status(g));if(g.queue.some(e=>e.big))notify('旗舰来袭 · 首领突破将损失 10 点耐久');selected=null;break;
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
