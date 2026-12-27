/* 裂星远征 · 固定步长战斗模拟。无 DOM、音频和墙钟依赖，存档只含 JSON 数据。 */
(function(root){
'use strict';
const W=23,H=13,N=W*H,STEP=1/30,TAU=Math.PI*2;
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v)), ix=(x,y)=>Math.round(y)*W+Math.round(x),at=(x,y)=>({x,y}),point=i=>at(i%W,Math.floor(i/W));
const tile=o=>ix(o.x,o.y),inside=(x,y)=>x>=0&&x<W&&y>=0&&y<H,cell=n=>Number.isInteger(n)&&n>=0&&n<N;
const dist2=(a,b)=>(a.x-b.x)**2+(a.y-b.y)**2, near=(a,b,d)=>dist2(a,b)<=d*d, len=(a,b)=>Math.sqrt(dist2(a,b));
const byId=(arr,id)=>arr.find(u=>u.uid===id);
const total=(arr,fn)=>arr.reduce((s,v)=>s+fn(v),0);
function rng(g){let a=g.seed|0;a^=a<<13;a^=a>>>17;a^=a<<5;g.seed=a>>>0;return g.seed/4294967296}
const biomes=[
 ['烬岩峡谷','badlands','地热喷涌','火口会在 3 秒预警后爆发，敌我均受伤。','#ff9855'],
 ['极光冰原','ice','冰封裂谷','蓝色冰区拖慢地面部队。飞行器可以直接越过。','#78dfff'],
 ['穹顶船坞','foundry','卫星横扫','轨道武器会依次扫过预警带。及时撤离部队。','#f8c47b'],
 ['翠镜遗迹','jungle','孢子潮汐','绿雾能治疗双方地面单位。夺下雾区建立阵地。','#73e5a5']
];
const officers=[
 ['陆峥','壁垒军团','建造炮塔少耗 15% 晶矿，壁垒耐久翻倍。','熔星齐射',4,'#ffb357'],
 ['唐霁','风暴舰队','机动部队伤害提升 25%，开局增援一架战机。','隼群突袭',2,'#63ddff'],
 ['伊澜','相位研究院','技能回能加快 55%，反应堆供电半径增加 1 格。','奇点牵引',3,'#c29cff']
];
const levels=[
 ['灰烬登陆','hold',5,'收拢空降部队，在火山口建立第一道防线。','mine',2],
 ['残灯哨所','outpost',6,'前哨正在发出最后的信号。部署维修站，护住北侧信标。','core',90],
 ['深井廊道','relay',6,'矿井两端埋有星图密钥。派部队接管两座方尖碑。','harvest',400],
 ['熔炉之心','siege',7,'从东侧开路。摧毁盘踞峡谷的母巢，击溃炎冠。','fast',5],
 ['雪线以北','escort',6,'让运输车穿过冰架，退回指挥部。冰原会拖慢两军。','tank',3],
 ['苍白回波','relay',7,'冰雾里有隐形猎手。扩展探测区，夺下两座天线。','tech',2],
 ['裂冰风暴','hold',8,'低空群袭即将抵达。防空火箭与截击机是雪地的主力。','core',85],
 ['沉眠巨舰','siege',8,'冰封船体下藏着两处孵化场。消灭冰脊，夺回跃迁坐标。','fast',6],
 ['靠港请求','outpost',7,'击退从舷窗爬入的虫群，保护导航站。留意轨道火线。','tech',3],
 ['临界航线','escort',8,'运输车载着跃迁引擎。护送它通过失控炮阵。','core',80],
 ['重力锚点','relay',8,'夺取三座引力锚。敌方攻城兽会摧毁你的孤立防线。','harvest',650],
 ['日冕封锁','siege',9,'摧毁船坞两翼的虫巢与噬日者。对空军投入资源。','fast',7],
 ['翡翠潮间','hold',8,'孢子雾正在治愈入侵者。把战线推到雾区前方。','mine',3],
 ['环下花园','outpost',9,'守卫绿洲深处的古代控制器。切断毒液炮火。','core',80],
 ['失落回廊','escort',9,'深林中最后一支运输队等待掩护。别让母巢靠近车队。','tech',4],
 ['星门尽头','siege',10,'三面包围，两座母巢，一头终焉之兽。点燃星门。','fast',8]
];
const goals={hold:'守住全部波次',siege:'消灭所有母巢并守住终波',escort:'护送运输车回基地并守住终波',outpost:'保护前哨与基地至终波',relay:'占领所有方尖碑并守住终波'};
const difficulties=[['巡航',.88,.82,170],['标准',1.16,1.10,0],['铁血',1.49,1.36,0],['深渊',1.88,1.64,-65]];
const mods=[['狂奔','地面敌军移速 +28%'],['重甲','敌军额外减伤 15%'],['断供','基础晶矿收入减半'],['空袭','每波混入飞翼'],['脆弱','基地初始耐久减半'],['双王','首领波再追加一头巨兽']];
const kb={};
function define(k,n,img,i,c,f,h,r=0,hit=0,rate=1,desc='',t={}){
 kb[k]={k,n,img,i,c,f,h,r,hit,rate,desc,...t}
}
function tower(k,n,i,c,f,h,r,hit,rate,desc,t={}){
 define(k,n,'guns',i,c,f,h,r,hit,rate,desc,{gun:true,...t})
}
define('hq','星门中枢','citadel',0,0,0,1500,3.35,16,.67,'为周围 7 格供电，生产采集机。失守即战败。',{sensor:4.4});
define('wall','合金闸墙','citadel',2,20,0,370,0,0,1,'改变地面敌军路线。可随时开关闸门。');
define('mine','采掘场','citadel',3,80,0,310,0,0,1,'建在蓝色晶簇上。采集机在此卸货，产量提高 55%。');
define('power','反应堆','citadel',4,60,0,300,0,0,1,'延伸供电、侦测隐形、增加 4 人口与燃料收入。',{sensor:4.4});
define('works','重工厂','citadel',5,120,0,500,0,0,1,'生产坦克、机甲、火箭车。点击工厂设置集结点。');
define('lab','研究院','citadel',6,95,15,320,0,0,1,'解锁高阶炮塔、舰船与战地科技，侦测隐形单位。',{sensor:5.9});
define('med','维修站','citadel',7,95,12,335,3.6,0,.35,'持续维修范围内受损的部队、建筑与运输车。');
define('port','星港','citadel',8,135,20,430,0,0,1,'生产飞行单位，增加 4 人口。战机可以越过障碍。');
define('post','前沿哨所','props',8,0,0,950,3.1,18,.7,'首要保护目标。可以维修并为周围区域供电。',{sensor:4.2});
tower('pulse','脉冲双炮',0,75,0,285,3.65,12,.36,'对地对空。持续攻击同一目标会加速。');
tower('mortar','熔岩重炮',1,105,0,280,4.65,64,2.1,'对地抛射，爆炸半径 1.4 格，近身 1 格为盲区。',{ground:true,min:1,blast:1.4});
tower('beam','极光束',2,100,5,250,3.6,13,.52,'将目标减速 46%，可牵制飞行单位。',{cold:.46});
tower('sky','猎空火箭',3,95,0,260,4.8,26,.88,'优先锁定飞行目标，对空伤害三倍，可波及邻近单位。',{blast:.7});
tower('arc','雷暴线圈',4,120,18,260,3.4,31,.96,'电弧在临近敌人间跳跃，最多命中 4 个目标。',{chain:4});
tower('well','奇点井',5,135,28,255,3.1,18,1.5,'周期性减速范围内全部敌军，暴露隐形。',{req:'lab',sensor:4.5,cold:.55});
tower('rail','贯星磁轨',6,145,20,280,5.85,104,2.35,'无视护甲并贯穿整条射线，优先重甲。',{req:'lab',pierce:true});
tower('fire','焰流',7,95,5,330,2.65,13,.24,'扇形地面火焰，留下 2 秒灼烧。',{ground:true});
tower('sun','日轮巨炮',8,270,70,390,5.2,220,2.55,'对首领、母巢双倍伤害，炮击溅射。',{req:'lab',blast:1.15});
function unit(k,n,i,src,c,f,h,r,hit,rate,v,pop,time,desc,t={}){
 define(k,n,'taskforce',i,c,f,h,r,hit,rate,desc,{mobile:true,src,v,pop,time,air:src!=='works',...t})
}
unit('drone','采集机',3,'hq',45,0,110,0,0,1,3.1,1,2.6,'自动往返蓝矿与基地。可手动指定矿点。');
unit('tank','重装战车',6,'works',85,0,330,3.1,37,1.1,1.9,2,3.8,'耐久出色，炮弹有小范围溅射。只对地。',{blast:.72,ground:true});
unit('mech','破阵机甲',7,'works',125,15,410,3.5,17,.37,2.1,3,5,'对地对空。装甲与护盾，正面承受虫群。',{armor:.2});
unit('salvo','怒涛火箭车',8,'works',160,28,180,5.8,86,2.25,1.6,3,6.4,'长程地面集束炮，擅长远距离轰击母巢。',{blast:1.55,ground:true,req:'lab'});
unit('jet','逐风战机',0,'port',85,8,125,3,19,.54,4.3,2,3.4,'快速制空，也能扫射地面。优先拦截飞翼。');
unit('gunship','雷隼炮艇',1,'port',145,24,280,3.7,55,1.2,2.6,3,5.4,'飞行炮艇，穿甲对地溅射。',{ground:true,blast:1.1,pierce:true});
unit('carrier','白昼旗舰',2,'port',310,75,650,4.8,72,1.05,1.5,6,9,'飞行指挥舰，向三个目标发射离子炮。',{req:'lab'});
unit('healer','救援艇',4,'port',95,14,155,3.55,0,.38,3.3,2,4,'修复受损友军，自动跟随掉血的编队。');
unit('shield','棱镜护卫',5,'port',110,15,210,3.15,0,.5,3.2,2,4.4,'范围减伤 30%，侦测隐形目标。',{sensor:4.5});
define('rover','运输车','taskforce',8,0,0,740,0,0,1,'会自主向基地行驶，附近有敌人时停车等待。',{mobile:true,v:.5});
const buildTabs=[['pulse','mortar','beam','sky','arc','well','rail','fire','sun'],['wall','power','mine','med','works','lab','port'],['drone','tank','mech','salvo','jet','gunship','carrier','healer','shield']];
const enemies=[
 ['裂爪',56,1.6,0,8,4,'基础地面群，重炮与烈焰能清扫密集部队。'],
 ['盾甲虫',184,.84,.45,16,8,'厚甲减伤，磁轨与穿甲弹对其有效。'],
 ['蚀骨蝎',96,1.1,.06,16,6,'远距离喷吐毒液，会攻击采集机。'],
 ['刃翼',72,1.68,0,11,6,'飞越路障，直扑基地。准备猎空火箭。'],
 ['隐刃',98,1.72,.1,16,8,'周期性隐形。反应堆、研究院和侦察脉冲可发现。'],
 ['爆囊',105,1.45,0,65,7,'贴近建筑后自爆，优先击杀。'],
 ['攻城兽',246,.78,.27,40,11,'在射程外轰击防线。派出机动部队近身猎杀。'],
 ['育母',224,.82,.12,17,11,'沿途孵化裂爪，范围火力可以克制。'],
 ['裂星巨兽',1240,.58,.22,52,58,'分阶段释放重击、增援与星陨。注意红色预警。']
];
const tech=[
 ['钨芯弹','全军伤害 +18%',115,28,0],['超距雷达','射程 +16%，所有炮塔侦测隐形',125,38,7],
 ['智能分拣','采集机载量 +50%，每波额外 15 燃料',90,18,8],['自愈合金','全军脱战回血，基地缓慢再生',140,32,5],
 ['矩阵联动','供电范围内射速 +22%',155,48,1],['时空压缩','训练加快一倍，技能冷却减半',130,40,3]
];
const cards=[
 ['饱和齐射','炮塔伤害 +20%',4],['快反纵队','部队伤害与移速 +25%',2],['聚能源','技能能量恢复 +70%',6],['深空补给','立即获得 190 晶矿和 42 燃料',8],
 ['完整性修复','所有友军及基地恢复 40% 耐久',5],['遥感网络','全军射程 +12%',7],['相位护盾','全体友方减伤 18%',1],['增援编队','空投一架炮艇和一架战机，免除人口费用',0]
];
const skills=[
 ['轨道灼击',35,13,2.1,0,'短暂预警后造成大范围穿甲伤害。'],
 ['屏障穹顶',28,15,3.35,1,'8 秒内，区域内所有友军减伤 80%。'],
 ['天眼扫描',12,7,4.5,7,'扫描 12 秒，暴露隐形、阻断空降并使敌军多受 30% 伤害。'],
 ['熔星齐射',55,27,2.8,4,'连续发射五枚高爆弹，清除集群。'],
 ['隼群突袭',50,25,3.2,2,'召唤三架临时战机，在目标区域作战 18 秒。'],
 ['奇点牵引',46,24,3.25,3,'制造引力场，牵引敌军并持续撕裂装甲 7 秒。']
];
const perks=[['应急补给','初始 +80 晶矿',0],['熔芯','开局 +35 燃料',3],['卫星链路','初始指挥能量全满',7],['边境猎手','开局增援一辆重装战车',12],['工程大师','建筑回收率从 70% 提至 90%',18],['坚守','基地耐久上限 +35%',25]];

// 每关单独编排入口、峡口、前线矿脉和目标。坐标单位为一个地块。
const layouts=[
 [6,[[0,6]],'5,1,2,3 5,9,2,3 10,3,2,2 10,8,2,2 14,0,2,2 15,10,2,2',[[10,2],[6,7]]],
 [8,[[0,2],[0,10]],'4,4,3,2 8,8,2,4 11,1,2,3 15,5,2,2 18,1,2,2',[[14,9],[7,3]],[[14,3]]],
 [6,[[0,6],[9,0]],'3,1,2,4 4,9,4,2 10,4,2,4 15,3,1,2 14,9,3,2',[[9,6],[13,2]],[[7,4],[10,10]]],
 [5,[[0,2],[0,10]],'5,5,4,2 11,1,2,3 12,8,2,4 16,6,2,2',[[8,8],[13,4]],[[3,6]]],
 [6,[[0,1],[0,11]],'3,4,4,1 3,8,4,1 10,2,2,3 12,7,2,3 16,9,1,2',[[12,5],[8,9]],[[3,6]]],
 [4,[[0,9],[5,0]],'3,3,2,4 7,8,2,4 12,2,2,4 15,7,4,2',[[9,3],[10,9]],[[6,6],[14,10]]],
 [7,[[0,3],[0,11],[12,0]],'4,0,2,2 4,6,3,3 9,4,2,2 11,9,4,2 16,1,2,3',[[12,8],[6,4]]],
 [6,[[0,6],[8,12]],'5,3,1,3 5,7,1,3 9,4,2,5 14,1,1,3 14,8,1,3',[[7,5],[15,6]],[[3,2],[3,10]]],
 [6,[[0,2],[0,10],[9,0]],'3,4,4,1 3,8,4,1 10,1,1,3 10,9,1,3 15,5,1,3',[[8,10],[7,3]],[[12,6]]],
 [8,[[0,1],[0,8],[14,0]],'4,5,1,5 7,2,3,1 9,5,3,2 13,9,2,2 16,3,2,2',[[12,8],[8,6]],[[3,3]]],
 [5,[[0,4],[0,9],[11,12]],'5,0,2,4 8,6,2,2 12,2,2,3 14,9,2,3 3,9,2,2',[[9,1],[10,9]],[[5,6],[12,7],[18,10]]],
 [6,[[0,6],[7,0],[7,12]],'3,5,4,2 10,2,2,3 10,8,2,3 14,5,2,2',[[9,6],[14,8]],[[4,2],[4,10]]],
 [6,[[0,3],[0,9],[13,0]],'4,5,3,3 8,1,2,3 9,9,2,3 13,4,2,3 16,9,2,2',[[7,8],[12,3]]],
 [4,[[0,11],[0,1],[9,12]],'4,1,1,4 5,9,2,3 9,3,3,2 14,0,2,3 16,7,2,3',[[12,9],[6,3]],[[13,7]]],
 [8,[[0,0],[0,12],[14,0]],'5,2,3,1 4,7,2,3 9,5,2,3 13,2,2,2 13,10,2,2 16,6,2,1',[[6,5],[12,6]],[[2,6]]],
 [6,[[0,6],[11,0],[11,12]],'4,3,2,2 4,8,2,2 9,5,3,3 14,2,2,2 14,9,2,2 17,5,1,3',[[8,4],[12,9]],[[3,2],[3,10]]]
];
function mapFor(level){
 const [y,entries,blocks,ores,targets=[]]=layouts[level],center=ix(20,y);
 const m={bio:level>>2,alternate:level%4>=2,core:center,doors:entries.map(p=>ix(...p)),ore:[[18,y-2],[19,y+2],...ores].map(p=>ix(...p)),rocks:[],spots:targets.map(p=>ix(...p))};
 const occupied=new Set([m.core,...m.doors,...m.ore,...m.spots]);
 for(const s of blocks.split(' ')){
  const [x,y,w,h]=s.split(',').map(Number);
  for(let r=y;r<y+h;r++)for(let c=x;c<x+w;c++)if(!occupied.has(ix(c,r)))m.rocks.push(ix(c,r));
 }
 return m
}
const dirs=Array.from({length:N},(_,i)=>{
 const {x,y}=point(i);return [[1,0],[0,1],[0,-1],[-1,0]].filter(([a,b])=>inside(x+a,y+b)).map(([a,b])=>ix(x+a,y+b))
});
function flood(blocked,target){
 const cost=new Int16Array(N).fill(-1),q=new Int16Array(N);
 q[0]=target;cost[target]=0;
 for(let l=0,r=1;l<r;l++){
  const a=q[l];for(const b of dirs[a])if(cost[b]<0&&!blocked[b]){cost[b]=cost[a]+1;q[r++]=b}
 }
 return cost
}
function checkMap(m){
 if(!m||typeof m!=='object'||!Number.isInteger(m.bio)||!biomes[m.bio]||!cell(m.core))return '需要一座基地';
 const cells=new Set([m.core]);
 for(const [k,min,max,n] of [['doors',1,5,'虫洞'],['ore',1,8,'矿点'],['rocks',0,110,'障碍'],['spots',0,3,'目标']]){
  if(!Array.isArray(m[k])||m[k].length<min||m[k].length>max)return n+'须有 '+min+'～'+max+' 个';
  for(const i of m[k]){
   if(!cell(i)||cells.has(i))return '地形存在越界或重叠';
   cells.add(i);
   if(k==='doors'&&near(point(i),point(m.core),6))return '虫洞离基地过近，请间隔至少 7 格'
  }
 }
 const mask=new Uint8Array(N);
 for(const i of m.rocks)mask[i]=1;
 const cost=flood(mask,m.core);
 if(m.doors.some(i=>cost[i]<0))return '至少一个虫洞无法抵达基地';
 if([...m.spots,...m.ore].some(i=>cost[i]<0))return '矿点或关卡目标被封闭';
 if(cost.filter(v=>v>=0).length<65)return '可用空间过小';
 return ''
}
const mapKeys=['doors','ore','rocks'];
function serializeMap(m){
 const pack=x=>x.toString(36).padStart(2,'0');
 return ['RF1',(m.bio+(m.alternate?4:0))+pack(m.core),...mapKeys.map(k=>m[k].map(pack).join(''))].join('-')
}
function parseMap(s){
 const a=String(s).trim().toLowerCase().split('-');
 if(a.length!==5||a[0]!=='rf1'||!/^[0-7][0-9a-z]{2}$/.test(a[1]))return null;
 const m={bio:+a[1][0]%4,alternate:+a[1][0]>=4,core:parseInt(a[1].slice(1),36),spots:[]};
 for(let i=0;i<3;i++){
  const v=a[i+2];if(v.length>220||v.length%2||/[^0-9a-z]/.test(v))return null;
  m[mapKeys[i]]=(v.match(/../g)||[]).map(p=>parseInt(p,36))
 }
 return checkMap(m)?null:m
}
const cache=new WeakMap();
function nav(g){
 if(cache.has(g))return cache.get(g);
 const blocked=new Uint8Array(N);
 for(const c of g.map.rocks)blocked[c]=1;
 for(const s of g.buildings)if(s.hp>0&&!s.open&&!['hq','post','mine'].includes(s.k))blocked[tile(s)]=1;
 const roads=new Map(),field=i=>{
  if(!roads.has(i))roads.set(i,flood(blocked,i));return roads.get(i)
 };
 const data={blocked,field,main:field(g.map.core)};cache.set(g,data);return data
}
function linkRadius(g,b){return b.k==='hq'?7:b.k==='post'?5:5.5+Number(g.officer===2)+.5*(b.lv-1)}
function network(g){
 cache.delete(g);
 const links=g.buildings.filter(b=>b.hp>0&&(b.k==='hq'||b.k==='post'));
 for(const b of g.buildings){b.on=links.includes(b)||b.k==='wall';b.feed=0}
 for(let i=0;i<links.length;i++){
  const a=links[i],r=linkRadius(g,a);
  for(const b of g.buildings)if(!b.on&&b.hp>0&&near(a,b,r)){b.on=true;b.feed=a.uid;if(b.k==='power')links.push(b)}
 }
 for(const b of g.buildings)if(b.on&&b.hp>0&&b.k==='power'&&!links.includes(b))links.push(b);
 g.capacity=12+Math.min(36,total(g.buildings,b=>b.on&&(b.k==='power'||b.k==='port')?4+2*(b.lv-1):0))
}
function powered(g,p){return g.buildings.some(b=>b.hp>0&&b.on&&['hq','power','post'].includes(b.k)&&near(b,p,linkRadius(g,b)))}
const stronghold=g=>g.buildings[0],busy=(g,i)=>g.buildings.find(o=>tile(o)===i&&o.hp>0);
const liveUnit=u=>u.hp>0&&!['drone','rover'].includes(u.k);
const building=(g,k)=>g.buildings.find(b=>b.k===k&&b.hp>0&&b.on);
const pop=g=>total(g.units,b=>b.free||b.hp<=0?0:kb[b.k].pop||0)+total(g.buildings,b=>total(b.jobs,j=>kb[j.k].pop));
function routeOK(g,i){
 const mask=nav(g).blocked.slice();mask[i]=1;
 const road=flood(mask,g.map.core);
 if([...g.map.doors,...g.map.spots].some(d=>road[d]<0))return false;
 if(g.foes.some(e=>e.hp>0&&!e.air&&road[tile(e)]<0)||g.units.some(u=>u.hp>0&&!kb[u.k].air&&road[tile(u)]<0))return false;
 return true
}
function stepFrom(i,field,offset=0){
 let best=i;
 for(let j=0;j<dirs[i].length;j++){
  const n=dirs[i][(j+offset)%dirs[i].length];
  if(field[n]>=0&&(field[best]<0||field[n]<field[best]))best=n
 }
 return best
}
function paths(g,extra=-1){
 const a=nav(g),block=a.blocked.slice();if(cell(extra))block[extra]=1;
 const f=cell(extra)?flood(block,g.map.core):a.main;
 return g.map.doors.map((s,l)=>{
  const p=[point(s)];let i=s;
  while(f[i]>0&&p.length<=N){i=stepFrom(i,f,l%2);p.push(point(i))}
  return p
 })
}
function nearestFree(g,pos){
 const {main}=nav(g);if(cell(pos)&&main[pos]>=0)return pos;
 const p=point(pos);let v=Infinity,r=g.map.core;
 for(let i=0;i<N;i++)if(main[i]>=0&&dist2(point(i),p)<v){v=dist2(p,point(i));r=i}return r
}
function walk(g,u,to,speed,dt,fly=false){
 // Travel between cell centers. Commit to a segment until the next tile, even when a route gets rebuilt.
 let target=to;
 if(!fly){
  const a=nav(g),goal=nearestFree(g,tile(to)),i=tile(u);
  if(u.dest!==goal||a.blocked[u.next]||u.next==null||near(u,point(u.next),.025)){
   u.dest=goal;
   u.next=i===goal?i:stepFrom(i,a.field(goal),u.side||0)
  }
  target=point(u.next);
 }
 const d=len(u,target);if(d<=.002)return false;
 const a=Math.min(1,speed*dt/d);
 u.dir=Math.atan2(target.y-u.y,target.x-u.x)+Math.PI*.5;
 u.x+=(target.x-u.x)*a;u.y+=(target.y-u.y)*a;
 return true
}
function config(k){return Object.hasOwn(kb,k)?kb[k]:null}
function price(g,k){const m=kb[k];return Math.ceil(m.c*(m.gun&&g.officer===0?.85:1))}
function canBuy(g,c,f){
 return g.ore<c?'还缺 '+Math.ceil(c-g.ore)+' 晶矿':g.gas<f?'还缺 '+Math.ceil(f-g.gas)+' 燃料':''
}
function errorAt(g,k,i,ignore=0,preview=false){
 const m=config(k),p=point(i);
 if(!m||m.mobile||!m.c||!cell(i))return '请点选可建造地块';
 if(g.map.rocks.includes(i))return '这里是无法通过的地形';
 if(g.map.spots.includes(i)||g.map.doors.includes(i)||i===g.map.core)return '请避开任务目标、基地与虫洞';
 if(g.map.ore.includes(i)!==(k==='mine'))return k==='mine'?'建在蓝色晶矿上':'矿点只允许建造采掘场';
 if(busy(g,i)||g.duel&&g.spots.some(u=>u.hp>0&&tile(u)===i))return '该地块已占用';
 if(g.duel&&(covered(g,p)||g.phase==='plan'&&p.x<13))return '只能在视野内建设，开战前请在己方半场布防';
 if(!ignore&&m.req&&!building(g,m.req))return '需要运行中的'+kb[m.req].n;
 if(!ignore&&g.buildings.length>=100)return '建筑数量已达 100';
 if(k!=='wall'&&!powered(g,p))return '远离电网，先在供电边缘建反应堆';
 if(!ignore){const e=canBuy(g,price(g,k),m.f);if(e)return e}
 if(g.foes.some(e=>!e.air&&e.hp>0&&near(e,p,.78))||g.units.some(e=>!kb[e.k].air&&e.hp>0&&near(e,p,.7)))return '有地面单位正在通过';
 if(k!=='mine'&&!preview&&!routeOK(g,i))return '不能封死道路，请留出一格通道';
 return ''
}
function makeB(g,k,i){
 const b={k,uid:g.uid++,...point(i),hp:kb[k].h,max:kb[k].h,lv:1,branch:0,spent:price(g,k),fuel:kb[k].f,cd:0,dir:4.71,last:0,chain:0,stance:0,jobs:[],rally:null,on:true,open:false,kills:0,damage:0,touched:-10};
 if(k==='wall'&&g.officer===0)b.hp=b.max*=2;
 g.buildings.push(b);network(g);return b
}
function deploy(g,k,i){
 const failure=errorAt(g,k,i);if(failure)return failure;
 const b=makeB(g,k,i);
 g.ore-=b.spent;g.gas-=b.fuel;
 if(k==='mine')for(const u of g.units.filter(u=>u.k==='drone'&&!u.manual).slice(0,1))u.ore=i;
 return b
}
function resell(g,b){
 if(!g.buildings.includes(b)||['hq','post'].includes(b.k))return '关键目标不能回收';
 const ratio=g.perk===4?.9:.7;
 g.ore+=Math.floor(b.spent*ratio)+total(b.jobs,j=>kb[j.k].c);g.gas+=Math.floor(b.fuel*ratio)+total(b.jobs,j=>kb[j.k].f);
 g.buildings.splice(g.buildings.indexOf(b),1);network(g);return ''
}
function moveB(g,b,i){
 if(!g.buildings.includes(b)||['hq','mine','post'].includes(b.k))return '不能迁移该建筑';
 const c=g.phase==='plan'?0:20;
 if(g.ore<c)return '转移需要 20 晶矿';
 const orig=tile(b),j=g.buildings.indexOf(b);g.buildings.splice(j,1);network(g);
 const err=errorAt(g,b.k,i,b.uid);
 Object.assign(b,point(err?orig:i));g.buildings.splice(j,0,b);network(g);
 if(!err)g.ore-=c;return err
}
function toggleGate(g,b){
 if(b.k!=='wall')return '请选择闸墙';
 if(b.open&&(!routeOK(g,tile(b))||[...g.foes,...g.units].some(e=>near(e,b,.65))))return '关闭会截断通路或挤压单位';
 b.open=!b.open;network(g);return ''
}
function upgradeCost(b){return [Math.ceil(kb[b.k].c*(.62+.26*b.lv)),Math.ceil(kb[b.k].f*.6)+((b.lv===2&&kb[b.k].gun)?15:0)]}
function upgrade(g,b,branch=0){
 if(!g.buildings.includes(b)||!b.spent||b.lv>=3)return '无法继续升级';
 if(b.lv===2&&kb[b.k].gun&&![1,2].includes(branch))return '请选择专精';
 const [o,f]=upgradeCost(b),fail=canBuy(g,o,f);if(fail)return fail;
 g.ore-=o;g.gas-=f;b.spent+=o;b.fuel+=f;b.lv++;
 if(b.lv===3)b.branch=branch;
 b.max=Math.ceil(b.max*1.36);b.hp=b.max;network(g);return ''
}
function repair(g,u){
 if(!u||u.hp>=u.max)return '当前耐久已满';
 if(g.ore<35)return '维修需要 35 晶矿';
 g.ore-=35;u.hp=Math.min(u.max,u.hp+Math.min(u.max*.6,245));return ''
}
function research(g,i){
 if(!tech[i]||g.tech.includes(i))return '已完成该研究';
 if(!building(g,'lab'))return '请先建造已供电的研究院';
 const [,,c,f]=tech[i],fail=canBuy(g,c,f);if(fail)return fail;
 g.ore-=c;g.gas-=f;g.tech.push(i);return ''
}

function makeUnit(g,k,p,free=false){
 const m=kb[k];
 const u={k,uid:g.uid++,...p,hp:m.h,max:m.h,cd:0,dir:4.71,side:g.uid%2,mode:'hold',target:null,next:null,focus:0,ore:g.map.ore[0],cargo:0,free,lv:1,on:true,branch:0,stance:0,kills:0,damage:0,touched:-10};
 g.units.push(u);return u
}
function producer(g,k,id=0){
 const a=g.buildings.filter(b=>b.k===kb[k].src&&b.on&&b.hp>0);
 return a.find(b=>b.uid===id)||a.sort((a,b)=>a.jobs.length-b.jobs.length)[0]
}
function trainErr(g,k,id=0){
 const m=config(k);if(!m?.src)return '不可训练';
 if(m.hero){
  if(k!==eliteUnits[g.officer])return '指挥官不匹配';
  if(g.units.some(u=>u.hp>0&&kb[u.k].hero)||g.buildings.some(b=>b.jobs.some(j=>kb[j.k].hero)))return '指挥官已经出战或正在准备';
  if(g.revive>g.time)return '座机整备中　'+Math.ceil(g.revive-g.time)+' 秒'
 }
 if(g.units.length+total(g.buildings,b=>b.jobs.length)>=82)return '战场单位过多';
 const b=producer(g,k,id);
 if(!b)return '请先建造已供电的'+kb[m.src].n;
 if(m.req&&!building(g,m.req))return '需要运行中的'+kb[m.req].n;
 if(pop(g)+m.pop>g.capacity)return '人口不足，请扩建反应堆或星港';
 if(b.jobs.length>=5)return '生产队列已满';
 if(k==='drone'&&g.units.filter(u=>u.k==='drone').length+b.jobs.length>=8)return '最多 8 架采集机';
 return canBuy(g,m.c,m.f)
}
function stagingTile(g,b){
 // 从最近的可通行空格出厂，避免筹备阶段生产的整支编队堆叠在一个点。
 const {main}=nav(g),occupied=new Set([...g.buildings,...g.units,...g.foes,...g.spots].filter(o=>o.hp>0).map(tile));
 let score=Infinity,r=nearestFree(g,tile(b));
 const face=b.rally==null?at(b.x-2,b.y):point(b.rally);
 for(let i=0;i<N;i++){
  if(occupied.has(i)||main[i]<0)continue;
  const p=point(i),d=dist2(p,b);
  if(d>16)continue;
  const v=d+.02*dist2(p,face)+.01*Math.abs(p.y-b.y);
  if(v<score){r=i;score=v}
 }
 return r
}
function makeJob(g,b,k){
 const q=stagingTile(g,b),u=makeUnit(g,k,point(q));
 if(k==='drone'){
  u.ore=g.map.ore.slice().sort((a,b)=>miningWeight(g,u,a)-miningWeight(g,u,b))[0]
 }else{
  if(b.rally!=null){u.target=point(b.rally);u.mode='advance'}
  else if(g.phase==='live'){u.target=point(q);u.mode='advance'}
 }
 return u
}
function miningWeight(g,u,i){
 return len(stronghold(g),point(i))*(busy(g,i)?.on?.4:1)+g.units.filter(a=>a!==u&&a.k==='drone'&&a.ore===i).length*3
}
function train(g,k,id=0){
 const e=trainErr(g,k,id);if(e)return e;
 const b=producer(g,k,id),m=kb[k];g.ore-=m.c;g.gas-=m.f;
 if(g.phase==='plan')makeJob(g,b,k);
 else b.jobs.push({k,time:m.time,remain:m.time});
 return ''
}
function cancelJob(g,b,i){
 if(!b?.jobs?.[i])return '该单位已出厂';
 const [j]=b.jobs.splice(i,1);g.ore+=kb[j.k].c;g.gas+=kb[j.k].f;return ''
}
function nextOrder(u,job){
 u.origin=point(tile(u));
 u.mode=job.mode;u.target=job.to;u.focus=job.enemy;u.next=null
}
function order(g,ids,mode,p,enemy=0,formation=0,append=false){
 const a=g.units.filter(u=>ids.includes(u.uid)&&liveUnit(u));
 if(!a.length)return '请先选择部队';
 if(a.every(u=>u.fixed)&&mode!=='hold'&&mode!=='focus')return '先收起炮架才能移动';
 if(append&&mode!=='hold'&&a.some(u=>!u.fixed&&u.target&&u.orders?.length>=8))return '每个单位最多追加 8 段指令';
 const n=a.length,cols=Math.ceil(Math.sqrt(n));
 a.forEach((u,i)=>{
  if(u.fixed){u.focus=mode==='focus'?enemy:0;u.orders=[];return}
  const x=formation===1?0:formation===2?Math.floor((i+1)/2)*.85:(i%cols-(cols-1)*.5)*.9;
  const y=formation===1?(i-(n-1)*.5)*.84:formation===2?Math.ceil(i/2)*(i%2?-.73:.73):(Math.floor(i/cols)-(Math.ceil(n/cols)-1)*.5)*.9;
  const t=at(clamp(Math.round(p.x+x),0,W-1),clamp(Math.round(p.y+y),0,H-1));
  const job={mode,to:mode==='hold'?null:kb[u.k].air?t:point(nearestFree(g,tile(t))),enemy};
  if(append&&mode!=='hold'&&u.target){
   (u.orders??=[]).push(job);return
  }
  u.orders=[];nextOrder(u,job)
 });
 return ''
}
function assign(g,u,i){
 if(u.k!=='drone'||!g.map.ore.includes(i))return '请选择蓝色矿点';
 u.ore=i;u.manual=true;return ''
}
function game(options={}){
 const {level=0,officer=0,mode='story',difficulty=0,mods=[],perk=-1,legacy=[0,0,0],sandbox=false}=options;
 const mission=mode==='story'?levels[level]:['自定','hold',mode==='endless'?0:options.waves||8];
 const map=mode==='versus'?arenaFor(options.arena||0):JSON.parse(JSON.stringify(options.map||mapFor(level)));
 if(mode!=='story'&&mode!=='versus')map.spots=[];
 if(checkMap(map))throw Error(checkMap(map));
 const g={
  v:1,level,officer,mode,difficulty,bombs:[],revive:0,mods:mode==='story'?[]:mods.slice(),perk,map,kind:mission[1],limit:mission[2],sandbox:mode==='custom'&&sandbox,
  phase:'plan',time:0,wave:0,completed:0,speed:1,seed:options.seed||((level+11)*15485863),uid:1,tech:[],bonus:Array(cards.length).fill(0),choice:[],
  buildings:[],units:[],foes:[],hazards:[],fields:[],missiles:[],queue:[],nodes:[],spots:[],groups:[[],[],[],[]],
  ore:510+legacy[0]*12+difficulties[difficulty][3]+(perk===0?80:0),gas:55+(perk===1?35:0),energy:perk===2?100:60,cool:[0,0,0,0,0,0],boost:legacy[2]*.025,
  kills:0,mined:0,losses:0,used:0,damage:0,nests:0,delivered:false,lastHive:0,envClock:0,winAt:0,settled:false,reason:'',weather:[],formation:0,top:0
 };
 if(g.sandbox){g.ore=99999;g.gas=99999}
 const h=makeB(g,'hq',map.core);
 h.hp=h.max=Math.round((1500+legacy[1]*75)*(perk===5?1.35:1)*(g.mods.includes(4)?.5:1));
 if(g.kind==='outpost')makeB(g,'post',map.spots[0]);
 if(g.kind==='relay')for(const c of map.spots)g.nodes.push({...point(c),progress:0,owned:false});
 if(g.kind==='siege')for(const c of map.spots){
  const hp=Math.round((530+level*35)*(1.1+.07*difficulty));
  g.spots.push({...point(c),uid:g.uid++,max:hp,hp,kind:9,armor:.17,cd:5,age:0,air:false,slow:0,dot:0,hidden:false})
 }
 if(g.kind==='escort')makeUnit(g,'rover',point(map.spots[0]),true);
 if(map.bio===1||map.bio===3)for(const [x,y,r] of [[6,3+(level%3),2.3],[13,9-(level%4),2.1],[16,2+(level%2),1.6]])g.weather.push({x,y,r});
 const first=g.map.ore.slice().sort((a,b)=>dist2(h,point(a))-dist2(h,point(b)));
 for(let i=0;i<2;i++){
  const u=makeUnit(g,'drone',at(h.x,clamp(h.y+(i?1:-1),0,H-1)));
  u.ore=first[i%first.length]
 }
 const pt=(dx,dy)=>point(nearestFree(g,ix(clamp(h.x-dx,0,W-1),clamp(h.y+dy,0,H-1))));
 makeUnit(g,'mech',pt(2,0),true);
 if(officer===1)makeUnit(g,'jet',pt(3,1),true);
 if(perk===3)makeUnit(g,'tank',pt(3,-1),true);
 if(mode==='versus')return initDuel(g,options);
 network(g);return g
}

// 星门战令。状态只属于本局，沿用已有存档；旧战局从下一波接入。
const orders129=(()=>{
 const expedition=true;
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


function wave(g,w=g.wave+1){
 const fin=g.limit?w===g.limit:w%5===0;
 const rank=g.difficulty;
 const n=Math.min(80,5+2*w+Math.floor(g.level/3)+[2,3,6,10][rank]+Math.floor(w/4)),a=[];
 const pack=[[0,0,1,0,5],[1,0,4,3,0],[2,3,5,1,6],[7,2,0,3,4]][g.map.bio];
 for(let i=0;i<n;i++){
  const mix=(Math.imul(i+1,37)+g.level*17+w*19)%31;
  let k=w===1&&g.level<4?0:w===2&&g.level<3?[0,1,0,0][i%4]:i%3===0?pack[(i+w)%5]:mix%Math.min(8,w+2+Math.floor(g.level/4));
  if(i%5===0&&g.mods.includes(3))k=3;
  if(w<3&&k===4)k=0;
  if(i%4===0&&g.level===6)k=3;
  if(i%5===0&&g.level===5&&w>=2)k=4;
  if(i%7===0&&g.level===10)k=6;
  // 低档保留原编队。后面三档改变进攻方式，首波就会遇到。
  const item={k,l:(i+w-1)%g.map.doors.length,elite:w>=Math.max(2,4-rank)&&i%(9-rank)===3};
  if(rank){
   if(i===Math.floor(n*.42)&&!item.elite&&k===0)item.k=1;
   if(i===n-2&&k===0)item.k=3;
   if(rank>=2&&i===0){item.k=1;item.gunner121=true}
   if(rank===3&&i===Math.floor(n*.48))item.beacon121=true
  }
  a.push(item)
 }
 if(fin){a.splice(Math.floor(n*.65),0,{k:8,l:(w-1)%g.map.doors.length});if(g.mods.includes(5))a.push({k:8,l:w%g.map.doors.length})}
 return orders129.prepare(g,w,a)
}
function spawn(g,item,p=null){
 if(g.foes.length>=170)return;
 const {k,l,elite}=item,[,hp,v,armor]=enemies[k],loc=p||point(g.map.doors[l]);
 const scale=(.7+.09*g.wave+.014*g.wave*g.wave)*(1+.033*g.level)*difficulties[g.difficulty][1]*(elite?1.68:k===8?1.1:1);
 const max=Math.round(hp*scale*(item.child?.55:1)*orders129.hull(g,item));
 const e={uid:g.uid++,x:loc.x,y:loc.y,hp:max,max,kind:k,v:v*(1.035+.025*g.difficulty)*(g.mods.includes(0)&&k!==3?1.28:1)*(1+Math.min(.42,.012*g.wave)),armor:armor+(g.mods.includes(1)?.15:0),air:k===3,elite:!!elite,child:!!item.child,cd:0,age:0,dir:1.57,side:l%2,slow:0,dot:0,spawn:3.5,phase:0,hidden:false,barrage:5,offset:((g.uid%3)-1)*.26+rng(g)*.12-.06};
 e.v*=item.heavy129?.86:item.rush129||1;
 if(item.gunner121)e.gunner121=true;
 g.foes.push(e);return e
}
function launch(g){
 if(g.phase!=='plan')return '本波尚未结束';
 g.wave++;g.queue=g.duel?[]:wave(g,g.wave);orders129.start(g);g.spawnClock=.35;g.phase='live';g.elapsed=0;g.envClock=6.2;g.lastHive=3.5;
 g.energy=Math.min(100,g.energy+6);
 return ''
}
function objectives(g){
 return g.kind==='siege'?g.spots.every(s=>s.hp<=0):g.kind==='relay'?g.nodes.every(n=>n.owned):g.kind==='escort'?g.delivered:true
}
function progress(g){
 if(g.duel)return clashGoal(g);
 if(g.kind==='relay')return '占领方尖碑 '+g.nodes.filter(n=>n.owned).length+'/'+g.nodes.length;
 if(g.kind==='siege')return '摧毁母巢 '+g.nests+'/'+g.spots.length;
 if(g.kind==='escort')return g.delivered?'运输车已抵达':'运输车 '+Math.ceil((g.units.find(u=>u.k==='rover')?.hp||0)/740*100)+'%';
 if(g.kind==='outpost')return '前哨 '+Math.ceil((building(g,'post')?.hp||0)/950*100)+'%';
 return g.mode==='endless'?'无尽生存 · '+g.completed+' 波':'守住星门 · '+g.completed+'/'+g.limit+' 波'
}
function sideGoal(g){
 const [,,,,k,n]=levels[g.level];
 const value={mine:g.buildings.filter(b=>b.k==='mine'&&b.hp>0).length,core:Math.floor(stronghold(g).hp/stronghold(g).max*100),harvest:g.mined,fast:g.winAt||g.limit+1,tank:g.units.filter(u=>u.k==='tank'&&u.hp>0).length,tech:g.tech.length}[k];
 const label={mine:'保有 '+n+' 座采掘场',core:'基地耐久至少 '+n+'%',harvest:'采集 '+n+' 晶矿',fast:'第 '+n+' 波结束前摧毁全部母巢',tank:'保有 '+n+' 辆重装战车',tech:'研发 '+n+' 项科技'}[k];
 return {label,met:k==='fast'?value<=n:value>=n,value:k==='fast'&&!g.winAt?'—':value}
}
function stars(g){
 return g.phase==='won'?1+Number(stronghold(g).hp>=stronghold(g).max*.6)+Number(sideGoal(g).met):0
}
function take(g,i){
 if(g.phase!=='pick'||!g.choice.includes(i))return '请选择一项补给';
 g.bonus[i]++;g.choice=[];g.phase='plan';
 if(i===3){g.ore+=190;g.gas+=42}
 if(i===4)for(const u of [...g.buildings,...g.units])u.hp=Math.min(u.max,u.hp+u.max*.4);
 if(i===7)for(const k of ['gunship','jet'])if(g.units.length<64){
  const u=makeUnit(g,k,point(g.map.core),true);
  u.mode='advance';u.target=at(clamp(u.x-4,0,W-1),clamp(u.y+(k==='jet'?1:-1),0,H-1))
 }
 return ''
}
function finishWave(g){
 orders129.settle(g);
 g.overtime=false;
 g.completed=g.wave;g.ore+=70+Math.min(70,g.wave*6);g.gas+=18+(g.tech.includes(2)?15:0);
 g.missiles=[];g.hazards=[];g.fields=[];
 for(const b of g.buildings){for(const j of b.jobs)makeJob(g,b,j.k);b.jobs=[]}
 for(const u of g.units)if(u.duration)u.hp=0;
 g.units=g.units.filter(u=>u.hp>0);
 if(g.limit&&g.wave>=g.limit){g.phase='won';return}
 g.phase='plan';
 if(g.wave%2===0){
  g.choice=[];const pool=cards.map((_,i)=>i).filter(i=>[3,4,7].includes(i)||g.bonus[i]<4);
  for(let j=0;j<3;j++)g.choice.push(pool.splice(Math.floor(rng(g)*pool.length),1)[0]);
  g.phase='pick'
 }
}
function cast(g,i,p){
 if(g.phase!=='live')return '请在交战中施放';
 if(![0,1,2,g.officer+3].includes(i)||!inside(p.x,p.y))return '请选择技能和战场内的目标';
 const [,cost,cd,r]=skills[i];
 if(g.duel&&i!==2&&covered(g,p))return '请先通过扫描或侦察获取视野';
 if(g.cool[i]>.001)return '技能还在冷却';
 if(g.energy<cost)return '指挥能量不足';
 if(g.orders129?.task===2)g.orders129.failed=true;
 g.energy-=cost;g.cool[i]=cd*(g.tech.includes(5)?.5:1);g.used++;
 if(i===0||i===3)for(let j=0;j<(i===3?5:1);j++){
  const offset=i===3&&j<4?1.4:0;
  g.hazards.push({x:p.x+Math.cos(j*TAU/4)*offset,y:p.y+Math.sin(j*TAU/4)*offset,r:i===3?1.95:r,wait:.62+j*.23,span:.62+j*.23,type:'orbit',power:(i===3?122:260)*(1+.16*g.wave)})
 }
 else if(i===4){for(let j=0;j<3&&g.units.length<70;j++){
  const u=makeUnit(g,'jet',{...p},true);u.duration=18;u.mode='advance';u.target=at(clamp(p.x+j-1,0,W-1),clamp(p.y+(j===1?-.7:.7),0,H-1));u.lv=2
 }}
 else g.fields.push({...p,r,type:i,duration:i===1?8:i===2?12:7});
 if(g.duel&&i===2)survey(g);
 return ''
}

const stance=['先锋','重甲','残血','集群','近敌','制空'];
function range(g,u){
 const m=kb[u.k];
 if(u.k==='ram'&&u.fixed)return 7.2;
 return (m.r+(u.k==='marks'&&u.frenzy>g.time?3:0)+(u.k==='med'?(u.lv-1)*.5:0))*(1+.075*(u.lv-1)+.16*Number(g.tech.includes(1))+.12*g.bonus[5]+(u.branch===2?.24:0))
}
function firepower(g,b){
 const a=kb[b.k];
 return a.hit*(1+g.boost+.18*Number(g.tech.includes(0))+(a.mobile?.25*(g.bonus[1]+Number(g.officer===1)):.20*g.bonus[0]))*(1+.54*(b.lv-1))*(b.branch===1?1.48:1)
}
function hitEnemy(g,e,n,fx,u=null,pierce=false){
 if(!e||e.hp<=0)return;
 if(e.kind===9&&!u)n*=.24;
 if(g.duel){
  if(e.kind===9&&u&&kb[u.k].gun)n*=.65;
  if(e.site===0&&g.time<68&&rivalSite(g,1))n*=.32;
  if(g.spots.some(o=>o.site===5&&o!==e&&online(o)&&near(o,e,4)))n*=.6;
  else if(g.foes.some(o=>o.kind===4&&o!==e&&o.hp>0&&near(o,e,2.75)))n*=.72
 }
 const raw=n*orders129.power(g)*(pierce?1:1-e.armor)*(e.marked?1.3:1)*(u?.branch===1?1+e.armor*.6:1);
 const dmg=Math.min(e.hp,raw);
 e.hp-=dmg;e.last=g.time;g.damage+=dmg;
 if(u)u.damage+=dmg;
 if(e.hp<=0){
  const hive=e.kind===9;
  if(g.duel){
   if(hive){g.duel.downs++;g.ore+=50;g.gas+=9;fx('note',e,null,redSites[e.site][0]+'摧毁')}
   else{g.kills++;g.ore+=redTroops[e.kind][5]}
   if(u)u.kills++;g.energy=Math.min(100,g.energy+1.15)
  }else if(hive){
   g.nests++;if(g.nests===g.spots.length)g.winAt=g.wave;
   g.ore+=150;g.gas+=40;fx('note',e,null,'母巢摧毁　+150')
  }else{
   g.kills++;if(u)u.kills++;
   g.ore+=e.child?1:enemies[e.kind][5];g.energy=Math.min(100,g.energy+(e.kind===8?15:.3))
  }
  fx('blast',e,null,e.kind===7?'#ff5891':'#ff913d',hive||e.kind===8?2:e.kind===0?.53:.82)
 }
}
function hurt(g,u,amt,fx,env=false){
 if(!u||u.hp<=0||u.arrived)return;
 let m=1-(kb[u.k].armor||0);
 if(g.fields.some(f=>f.type===1&&near(u,f,f.r)))m*=.2;
 if(g.units.some(v=>v.k==='shield'&&v.hp>0&&near(v,u,3.15)))m*=.7;
 m*=Math.pow(.82,g.bonus[6]);
 if(!env)m*=difficulties[g.difficulty][2]*(g.duel?1:1+.025*g.level+.045*g.wave);
 if(u.k==='drone')m*=.6;
 if(g.units.some(v=>v.k==='phalanx'&&v.frenzy>g.time&&v.hp>0&&near(v,u,2.8)))m*=.55;
 if(u.k==='rover')m*=.65;
 if(g.duel&&u.k==='hq'&&g.time<68&&building(g,'power'))m*=.32;
 u.touched=g.time;u.hp=Math.max(0,u.hp-amt*m);
 if(!u.hp){
  fx('blast',u,null,'#ffa349',kb[u.k].mobile?.72:1.24);
  if(u.k==='hq'||u.k==='post'||u.k==='rover'){g.reason={hq:'星门中枢被摧毁',post:'前沿哨所陷落',rover:'运输车被击毁'}[u.k];g.phase='lost'}
  else{
   g.losses++;
   if(kb[u.k].hero)g.revive=g.time+30;
   if(!kb[u.k].mobile){
    for(const j of u.jobs){g.ore+=kb[j.k].c;g.gas+=kb[j.k].f}
    u.jobs=[];network(g)
   }
  }
 }
}
function choose(g,u,m,list,r){
 const own=kb[u.k],f=nav(g).main;
 let best=null,high=-1e9;
 for(const e of list){
  if(e.hp<=0||e.hidden||(e.air&&m.ground))continue;
  const ds=dist2(u,e);if(ds>r*r||m.min&&ds<m.min*m.min)continue;
  if(e.uid===u.focus)return e;
  let val=-(e.air?len(stronghold(g),e):f[tile(e)]);
  if(u.stance===1)val=e.max;
  if(u.stance===2)val=-e.hp;
  if(u.stance===3)val=total(list,b=>b.hp>0&&near(b,e,1.5)?1:0);
  if(u.stance===4)val=-ds;
  if(e.air&&(u.stance===5||(!u.stance&&['sky','jet'].includes(u.k))))val+=4000;
  if(!u.stance&&u.k==='rail')val+=e.armor*100;
  if(!u.stance&&u.k==='sun'&&(e.kind===9||!g.duel&&e.kind===8))val+=100;
  if(!u.stance&&e.kind===9)val+=own.mobile?30:-16;
  if(val>high){high=val;best=e}
 }
 return best
}
function explode(g,p,list,r,n,fx,u=null,ground=false,pierce=false){
 fx('blast',p,null,'#ffae57',r*.84);
 for(const e of list)if(e.hp>0&&(!ground||!e.air)&&near(e,p,r))hitEnemy(g,e,n*(1-.36*len(e,p)/r),fx,u,pierce)
}
function fire(g,u,e,m,targets,fx){
 let n=firepower(g,u);
 u.chain=u.last===e.uid?Math.min(7,u.chain+1):0;u.last=e.uid;
 u.dir=Math.atan2(e.y-u.y,e.x-u.x)+Math.PI/2;
 u.shot=g.time;
 const fast=(u.k==='rifle'&&u.frenzy>g.time?2:1)*(u.k==='pulse'?1+.067*u.chain:1)*(u.branch===2?1.44:1)*(g.tech.includes(4)&&(!m.mobile||powered(g,u))?1.22:1);
 u.cd=m.rate/fast;
 if(u.k==='sun'&&(e.kind===9||!g.duel&&e.kind===8))n*=2;
 if(u.k==='ram'&&u.fixed&&len(u,e)>1.5){
  u.cd=2.18/fast;
  if(g.missiles.length<160){
   const time=.18+len(u,e)*.067;
   g.missiles.push({x:u.x,y:u.y,X:e.x,Y:e.y,type:'salvo',span:time,wait:time,id:e.uid,source:u.uid,n:n*3.45,r:1.42});
   fx('muzzle',u,e,'#ffb53d',.75);return
  }
 }
 if(u.k==='sky'&&e.air)n*=3;
 if(u.k==='mortar'||u.k==='salvo'||u.k==='sky'||u.k==='sun'){
  if(g.missiles.length<160){
   const time=.14+len(e,u)*(u.k==='mortar'?.11:.055);
   g.missiles.push({x:u.x,y:u.y,X:e.x,Y:e.y,type:u.k,wait:time,span:time,id:e.uid,source:u.uid,n,r:m.blast});
   fx('muzzle',u,e,'#ffc46c',.43);return
  }
 }
 if(u.k==='arc'){
  const visited=new Set();let from=u,t=e;
  for(let j=0;j<m.chain&&t;j++){
   fx('arc',from,t,'#85eaff',.82-j*.12);hitEnemy(g,t,n,fx,u);
   visited.add(t);from=t;n*=.78;
   t=targets.find(v=>v.hp>0&&!visited.has(v)&&near(from,v,2.25))
  }
 }else if(u.k==='well'){
  fx('pulse',u,null,'#c184ff',range(g,u));
  for(const v of targets)if(near(u,v,range(g,u))){v.slow=1.65;v.strength=m.cold;hitEnemy(g,v,n,fx,u)}
 }else if(u.k==='rail'||u.k==='fire'){
  const dx=Math.sin(u.dir),dy=-Math.cos(u.dir),r=range(g,u),fire=u.k==='fire';
  fx(fire?'flame':'rail',u,at(u.x+dx*r,u.y+dy*r),fire?'#ff9c44':'#72eaff',r);
  for(const t of targets){
   if(fire&&t.air)continue;
   const x=t.x-u.x,y=t.y-u.y,d=x*dx+y*dy,c=Math.abs(x*dy-y*dx);
   if(d>=-.06&&d<=r+.03&&c<=(fire?.27+.42*d:.38)){
    hitEnemy(g,t,n,fx,u,!fire);
    if(fire){t.dot=2;t.burn=n*.91}
   }
  }
 }else{
  if(m.cold){e.slow=1.85;e.strength=m.cold}
  fx(m.cold?'laser':'shot',u,e,m.cold?'#5ae2ff':u.k==='carrier'?'#b2a1ff':'#ffda87',m.hit>30?.82:.44);
  if(m.blast)explode(g,e,targets,m.blast,n,fx,u,m.ground,m.pierce);
  else hitEnemy(g,e,n,fx,u,m.pierce||u.k==='marks'&&u.frenzy>g.time);
  if(u.k==='carrier'){
   let count=0;
   for(const v of targets)if(v!==e&&v.hp>0&&!v.hidden&&near(u,v,range(g,u))){
    fx('laser',u,v,'#ffe59e',.66);hitEnemy(g,v,n*.72,fx,u);if(++count===2)break
   }
  }
 }
}
function workers(g,u,dt,fx){
 const mine=busy(g,u.ore),rich=mine?.on&&mine.k==='mine';
 const p=point(u.ore),h=rich?mine:stronghold(g);
 const r=(u.uid%7)*.872,gap=rich?.64:.38;
 const dst=at(clamp((u.cargo?h:p).x+gap*Math.cos(r)*(u.cargo?-1:1),0,W-1),clamp((u.cargo?h:p).y+gap*Math.sin(r)*(u.cargo?-1:1),0,H-1));
 if(u.wait>0){u.wait-=dt;return}
 if(near(u,dst,.24)){
  if(u.cargo){
   const amount=Math.round(u.cargo*(rich?1.55+.34*(mine.lv-1):1));
   g.ore+=amount;g.mined+=amount;u.cargo=0;u.wait=rich?.67:.25;
   fx('income',h,null,'+'+amount)
  }else{
   u.cargo=(g.tech.includes(2)?15:10)*(g.duel?.gold.includes(u.ore)?2:1);u.wait=2;
   fx('mine',u,p,'#7aeeff',.5)
  }
 }else if(walk(g,u,dst,3.1,dt,true))u.moving=g.time
}
function onIce(g,u){return g.map.bio===1&&g.weather.some(f=>near(f,u,f.r))}
function moveUnits(g,u,m,targets,dt,fx){
 if(u.duration>0){u.duration-=dt;if(u.duration<=0){u.hp=0;return}}
 if(u.k==='drone'){workers(g,u,dt,fx);return}
 if(u.fixed)return;
 if(u.k==='rover'){
  if(u.arrived)return;
  if(near(u,stronghold(g),1.3)){g.delivered=u.arrived=true;fx('note',u,null,'运输车已撤离');return}
  if(!targets.some(e=>e.hp>0&&near(e,u,2.5)))walk(g,u,stronghold(g),m.v*(onIce(g,u)?.6:1),dt);
  return
 }
 let target=u.target,focus=u.focus&&byId(targets,u.focus);
 if(u.focus&&(!focus||focus.hp<=0)){u.focus=0;u.mode='advance';focus=null}
 if(focus){
  if((focus.air&&m.ground)||focus.hidden){u.focus=0;u.mode='advance';focus=null}
  else if(near(u,focus,range(g,u)*.9))return;
  else target=focus
 }
 if(!target&&['healer','fieldmed'].includes(u.k)){
  const ally=g.units.find(v=>v!==u&&v.hp>0&&v.hp<v.max&&liveUnit(v));
  if(ally&&!near(u,ally,2.4))target=ally
 }
 if(!target)return;
 if(!m.air&&!focus&&nav(g).main[tile(target)]<0&&target===u.target)target=u.target=point(nearestFree(g,tile(target)));
 if(!focus&&near(u,target,.12)){
  if(u.orders?.length)nextOrder(u,u.orders.shift());
  else if(u.mode==='patrol'){const next=u.origin;u.origin=u.target;u.target=next}
  else{u.target=null;u.mode='hold'}
  return
 }
 if(!focus&&m.hit&&u.mode!=='move'&&targets.some(e=>e.hp>0&&!e.hidden&&(!e.air||!m.ground)&&near(e,u,range(g,u)*.88)))return;
 let speed=m.v*(1+.25*g.bonus[1]);if(!m.air&&onIce(g,u))speed*=.59;
 if(walk(g,u,target,speed,dt,m.air))u.moving=g.time;
}
function allyTick(g,u,dt,fx,targets,friends){
 if(u.hp<=0||!u.on)return;
 const m=kb[u.k];
 if(m.mobile)moveUnits(g,u,m,targets,dt,fx);
 if(u.jobs?.length){
  const job=u.jobs[0];job.remain-=dt*(1+.45*(u.lv-1))*(g.tech.includes(5)?2:1);
  if(job.remain<=0){const a=makeJob(g,u,job.k);u.jobs.shift();fx('note',a,null,kb[a.k].n+'就绪')}
 }
 if(g.tech.includes(3)&&g.time-u.touched>4)u.hp=Math.min(u.max,u.hp+dt*(u.k==='hq'?3:6));
 if(u.cd>0){u.cd-=dt;return}
 if(u.k==='trap'){
  if(targets.some(e=>e.hp>0&&!e.air&&near(e,u,1.24))){mineBlast(g,u,u,fx);u.cd=13/u.lv}
  return
 }
 if(['med','healer','engineer','fieldmed'].includes(u.k)){
  let win=null,low=1;
  for(const a of friends)if(a!==u&&medTargets(u,a)&&a.hp>0&&a.hp/a.max<low&&near(u,a,range(g,u))){win=a;low=a.hp/a.max}
  if(win){
   win.hp=Math.min(win.max,win.hp+8*u.lv);fx('heal',u,win,'#71ffb2',.5)
  }
  u.cd=m.rate;return
 }
 if(!m.hit||!targets.length)return;
 const e=choose(g,u,m,targets,range(g,u));
 if(e)fire(g,u,e,m,targets,fx);else u.cd=.07
}
function hazard(g,p,type,r,delay,power){
 g.hazards.push({x:p.x,y:p.y,type,r,span:delay,wait:delay,power})
}
function hitTeam(g,p,r,n,fx,env=false){
 for(const a of [...g.units,...g.buildings])if(near(a,p,r))hurt(g,a,n,fx,env)
}
// Respect a leading unit in the same lane. Adjacent lanes can overtake on open ground.
function traffic(g,e){
 let pace=1;
 const dx=Math.sin(e.dir),dy=-Math.cos(e.dir);
 for(const lead of g.foes){
  if(lead===e||lead.hp<=0||lead.air!==e.air||!near(e,lead,1.27))continue;
  const x=lead.x-e.x,y=lead.y-e.y,f=x*dx+y*dy;
  if(f<-.01||f<.04&&lead.uid>e.uid)continue;
  const lateral=Math.abs(x*dy-y*dx+lead.offset-e.offset);
  if(lateral>.52)continue;
  const desired=(e.kind===8||lead.kind===8?1.23:e.child?.54:.79)-.64*lateral;
  if(f<desired)pace=Math.min(pace,.16+.84*(Math.max(0,f)/desired)**2)
 }
 return pace
}
// 炮击瞄准最高输出的在役炮塔。只保存开火者编号和落点，避免把整个实体写入存档。
function siege121(g,e,fx){
 let best=-1,target;
 for(const u of g.buildings){
  if(!u.on||u.hp<=0||!kb[u.k].gun||u.k==='hq')continue;
  const score=(u.damage||0)+firepower(g,u);
  if(score>best){target=u;best=score}
 }
 if(!target)return;
 const wait=3.65;
 g.hazards.push({x:target.x,y:target.y,type:'siege121',source:e.uid,r:1.48,span:wait,wait,power:76+Math.min(34,g.wave*4)});
}
// 在中枢外围挑较少对空火力覆盖的位置，空降不会把地面单位塞进障碍。
function raid121(g,fx){
 const h=stronghold(g);
 let score=Infinity,landing=null;
 for(let i=0;i<12;i++){
  const a=(i+g.wave)*TAU/12,p=at(Math.round(h.x+6.7*Math.cos(a)),Math.round(h.y+6.7*Math.sin(a)));
  if(!inside(p.x,p.y)||busy(g,ix(p.x,p.y)))continue;
  let pressure=0;
  for(const u of g.buildings)if(u.on&&u.hp>0&&kb[u.k].gun&&!kb[u.k].ground){
   if(near(u,p,range(g,u)))pressure++;
   if(near(u,at((p.x+h.x)/2,(p.y+h.y)/2),range(g,u)))pressure+=.5
  }
  if(pressure<score){score=pressure;landing=p}
 }
 if(!landing)return;
 hazard(g,landing,'raid121',1.38,3.9,0);
}
function attack(g,e,dt,friends,fx){
 const k=e.kind,h=stronghold(g),boss=k===8;
 if(e.hp<=0)return;
 e.age+=dt;e.cd-=dt;e.spawn-=dt;
 if(e.stun>g.time)return;
 if(e.dot>0){e.dot-=dt;hitEnemy(g,e,dt*e.burn,fx,null,true);if(e.hp<=0)return}
 if(e.gunner121&&!e.fired121&&e.age>=3.55){e.fired121=true;siege121(g,e,fx)}
 if((k===7||boss)&&e.spawn<=0){e.spawn=boss?8:6;spawn(g,{k:0,l:0,child:true},e);fx('pulse',e,null,'#de68ff',.9)}
 if(boss){
  const stage=e.hp<e.max*.32?2:e.hp<e.max*.68?1:0;
  if(stage>e.phase){
   e.phase=stage;fx('note',e,null,stage===1?'巨兽 · 裂变':'巨兽 · 狂怒');
   for(let i=0;i<3;i++)spawn(g,{k:i===0?3:0,l:i,child:true},e)
  }
  e.barrage-=dt;
  if(e.barrage<=0){
   e.barrage=7-stage;
   const targets=friends.filter(u=>u.hp>0&&!['drone','hq'].includes(u.k));
   for(let j=0;j<=stage&&targets.length;j++)hazard(g,targets.splice(Math.floor(rng(g)*targets.length),1)[0],'impact',1.38,2.45,85+stage*15);
  }
 }
 if(near(e,h,.84)){
  const dmg=boss?620:k===5?190:k===1||k===6?135:78;
  hurt(g,h,dmg,fx);e.hp=0;fx('blast',e,null,'#ff6646',.95);return
 }
 let victim=null;
 const reach=k===6?4.35:k===2?2.85:boss?2.1:k===5?1.07:1.04;
 if(e.cd<=0){
  let val=-Infinity;
  for(const t of friends){
   if(t.hp<=0||t.arrived||t===h||!near(t,e,reach))continue;
   if(kb[t.k].air&&![2,3,6,8].includes(k))continue;
   const d=-dist2(t,e)+(['rover','post'].includes(t.k)?12:t.k==='drone'?k===2?8:-2:k===5&&t.k==='wall'?4:0);
   if(d>val){victim=t;val=d}
  }
  if(victim){
   const n=enemies[k][4];e.cd=k===6?2.8:k===2?1.45:1.2;
   if(k===5){hitTeam(g,e,1.6,n,fx);fx('blast',e,null,'#ff5728',1.42);e.hp=0;return}
   if(k===6)hazard(g,victim,'acid',1.05,1.28,n);
   else hurt(g,victim,n,fx);
   fx(k===2?'acid':'enemy',e,victim,k===2?'#bcff5b':'#ff673b',.5);
   e.stop=g.time+(k===6?1.65:boss?.72:.3)
  }
 }
 const ice=!e.air&&onIce(g,e);
 e.slow=Math.max(0,e.slow-dt);
 if(e.stop>g.time)return;
 const factor=e.slow>0?1-(e.strength||.46)*(boss?.48:1):1;
 const gap=traffic(g,e);
 walk(g,e,h,e.v*orders129.pace(g,e)*factor*(ice?.56:1)*(boss?1+.14*e.phase:1)*gap,dt,e.air)
}

function envTick(g,dt,targets,friends,fx){
 for(const m of g.missiles){
  const t=byId(targets,m.id);
  if(t&&t.hp>0&&m.type!=='mortar'){m.X=t.x;m.Y=t.y}
  m.wait-=dt;
  if(m.wait<=0){
   const p=at(m.X,m.Y),source=byId(friends,m.source);
   explode(g,p,targets,m.r,m.n,fx,source,kb[m.type].ground)
  }
 }
 if(g.missiles.length)g.missiles=g.missiles.filter(m=>m.wait>0);
 for(const field of g.fields){
  field.duration-=dt;
  if(field.heal)areaHeal(g,field,field.r,24*dt,fx);
  if(field.type===5)for(const e of targets)if(e.hp>0&&near(field,e,field.r)){
   e.slow=.5;e.strength=.74;
   if(e.kind<8&&len(e,field)>.65)walk(g,e,field,1.6,dt,e.air);
   hitEnemy(g,e,dt*(17+g.wave*3),fx,null,true)
  }
 }
 if(g.fields.length)g.fields=g.fields.filter(f=>f.duration>0);
 const bio=g.map.bio;
 if(bio===3)for(const t of [...targets,...friends]){
  if(t.hp>0&&!t.air&&!t.arrived&&(t.kind!=null?t.kind!==9:kb[t.k].mobile&&!kb[t.k].air)&&g.weather.some(a=>near(t,a,a.r)))t.hp=Math.min(t.max,t.hp+dt*9)
 }
 g.envClock-=dt;
 if(g.envClock<=0){
  g.envClock=14;
  if(bio===0){
   const p=g.foes.find(e=>e.hp>0&&!e.air&&e.x>4&&e.x<16)||at(7+Math.floor(rng(g)*9),2+Math.floor(rng(g)*9));
   hazard(g,p,'lava',1.68,3,53);
  }else if(bio===2){
   const x=6+Math.floor(rng(g)*11);
   for(let i=0;i<H;i++)hazard(g,at(x,i),'sweep',.86,2.8+i*.16,54)
  }
 }
 for(const a of g.hazards){
  if(a.type==='siege121'&&!g.foes.some(u=>u.uid===a.source&&u.hp>0)){
   a.wait=0;fx('note',a,null,'标兵击破 · 炮击取消');continue
  }
  if(a.type==='raid121'&&g.fields.some(f=>f.type===2&&near(f,a,f.r))){
   a.wait=0;fx('pulse',a,null,'#6afffa',1.4);fx('note',a,null,'信标已阻断');continue
  }
  a.wait-=dt;if(a.wait>0)continue;
  if(a.type==='raid121'){
   for(let i=0;i<(g.wave%3===0?3:2);i++){
    const u=spawn(g,{k:3,l:0},at(clamp(a.x+.4*(i-1),0,W-1),a.y));
    if(u)fx('entry',u,null,'#e98aff',.85)
   }
   continue
  }
  const env=a.type==='lava'||a.type==='sweep';
  if(a.type==='orbit'||env){
   fx('orbital',a,null,env?'#ff8650':'#6edfff',a.r);
   explode(g,a,targets,a.r,a.power,fx,null,a.type==='lava',true)
  }else fx('blast',a,null,a.type==='acid'?'#acff53':'#ff504f',a.r);
  if(a.type!=='orbit')hitTeam(g,a,a.r,a.power,fx,env)
 }
 if(g.hazards.length)g.hazards=g.hazards.filter(x=>x.wait>0);
}
const noop=()=>{};
function tick(g,dt=STEP,fx=noop){
 if(g.phase!=='live')return;
 g.time+=dt;g.elapsed+=dt;g.spawnClock-=dt;g.lastHive-=dt;
 if(g.queue.length&&g.spawnClock<=0){
  const item=g.queue.shift(),e=spawn(g,item);
  if(e)fx('entry',e,null,'#ff5651',item.k===8?1.45:.5);
  if(item.beacon121)raid121(g,fx);
  g.spawnClock=orders129.gap(g)*Math.max(.22,.69-g.wave*.026)*(.965-.042*g.difficulty)
 }
 if(!g.duel&&g.lastHive<=0){
  g.lastHive=9;
  for(const s of g.spots)if(s.hp>0&&g.elapsed<18){
   spawn(g,{k:g.wave%3===0?2:0,l:0,child:true},s);fx('pulse',s,null,'#ff6549',1)
  }
 }
 g.ore+=(g.mods.includes(2)?.6:1.2)*dt;
 g.gas+=(.52+total(g.buildings,b=>b.on&&b.k==='power'?.28*b.lv:0)+.23*g.nodes.filter(p=>p.owned).length)*dt;
 g.energy=Math.min(100,g.energy+dt*(1.25+.7*Number(g.officer===2)+.88*g.bonus[2]));
 for(let j=0;j<6;j++)g.cool[j]=Math.max(0,g.cool[j]-dt);
 const friends=[...g.buildings,...g.units],targets=g.spots.length?g.foes.concat(g.spots):g.foes;
 for(const e of targets){
  e.marked=g.fields.some(f=>f.type===2&&near(e,f,f.r));
  e.hidden=g.duel?covered(g,e):e.kind===4&&!e.marked&&(e.age%6)<4.1&&!friends.some(u=>u.on&&u.hp>0&&near(u,e,kb[u.k].sensor||(g.tech.includes(1)&&kb[u.k].gun?range(g,u):.85)))
 }
 fieldCommands(g,dt,fx);envTick(g,dt,targets,friends,fx);
 for(const u of friends)allyTick(g,u,dt,fx,targets,friends);
 if(g.duel){rivalry(g,dt,fx,friends);return}
 for(const n of g.nodes)if(!n.owned){
  const count=g.units.filter(u=>liveUnit(u)&&near(n,u,1.62)).length;
  if(count&&!g.foes.some(e=>e.hp>0&&near(n,e,1.3)))n.progress=Math.min(1,n.progress+dt*Math.min(2,count)*.28);
  if(n.progress>=1){n.owned=true;g.ore+=90;fx('note',n,null,'夺取成功　+90')}
 }
 const count=g.foes.length;
 for(let i=0;i<count;i++)attack(g,g.foes[i],dt,friends,fx);
 orders129.observe(g);
 g.foes=g.foes.filter(e=>e.hp>0);g.units=g.units.filter(u=>u.hp>0&&!u.arrived);
 if(g.phase==='lost')return;
 g.buildings=g.buildings.filter(u=>u.hp>0);
 // 末波清空后仍允许完成地面任务，持续增援防止无限安全采矿。
 if(!g.queue.length&&!g.foes.length&&!g.hazards.some(a=>a.type==='raid121')){
  if(g.wave===g.limit&&!objectives(g)){
   if(!g.overtime){g.overtime=true;g.reinforce=g.time+8;fx('note',stronghold(g),null,'完成战场目标才能撤离')}
   if(g.time>=g.reinforce){
    g.reinforce=g.time+12;g.queue=wave(g).slice(0,6);g.spawnClock=0
   }
  }else finishWave(g)
 }
}
function meta(){return {schema:1,stars:{},best:0,mastery:{},officer:0,difficulty:0,perk:0,maps:[],run:null,sfx:true,shake:true,helpSeen:false}}
const int=(x,l,h)=>Number.isSafeInteger(x)&&x>=l&&x<=h;
const vec=(a,n,p)=>Array.isArray(a)&&a.length<=n&&a.every(p),finite=x=>Number.isFinite(x)&&Math.abs(x)<1e12;
const coords=o=>o&&finite(o.x)&&finite(o.y)&&inside(o.x,o.y);
function sameMap(a,b){return a.core===b.core&&a.bio===b.bio&&[...mapKeys,'spots'].every(k=>a[k].length===b[k].length&&a[k].every((n,i)=>n===b[k][i]))}
function validRun(g){
 if(!g||g.v!==1||!int(g.level,0,15)||!int(g.officer,0,2)||!int(g.difficulty,0,3)||!int(g.perk,-1,5)||!['story','endless','custom','versus'].includes(g.mode))return false;
 if(checkMap(g.map)||!int(g.limit,0,40)||!['plan','pick','live','won','lost'].includes(g.phase)||!int(g.speed,1,3)||!int(g.wave,0,1e7)||!int(g.completed,0,g.wave))return false;
 if(g.mode==='story'&&(g.kind!==levels[g.level][1]||g.limit!==levels[g.level][2]||g.sandbox||!sameMap(g.map,mapFor(g.level))))return false;
 if(g.mode==='versus'?!validDuel(g):g.duel||g.mode!=='story'&&g.kind!=='hold')return false;
 if(![g.ore,g.gas,g.energy,g.time,g.kills,g.uid,g.seed,g.boost,g.damage,g.losses,g.mined].every(finite))return false;
 const ids=new Set(),thing=t=>{
  if(!coords(t)||!int(t.uid,1,g.uid-1)||ids.has(t.uid)||![t.hp,t.max].every(finite)||t.max<=0)return false;
  ids.add(t.uid);return true
 };
 const friend=u=>thing(u)&&!!config(u.k)&&int(u.lv,1,3)&&int(u.stance,0,5)&&finite(u.cd)&&finite(u.dir)&&finite(u.damage)&&finite(u.kills);
 if(!vec(g.buildings,100,u=>friend(u)&&!kb[u.k].mobile&&vec(u.jobs,5,j=>config(j.k)?.src===u.k&&finite(j.remain)))||g.buildings[0]?.k!=='hq'||tile(g.buildings[0])!==g.map.core)return false;
 if(!vec(g.units,110,u=>friend(u)&&kb[u.k].mobile&&(!u.target||coords(u.target))&&(!u.origin||coords(u.origin))&&
  (u.orders==null||vec(u.orders,8,o=>coords(o.to)&&['advance','move','patrol','focus'].includes(o.mode)&&int(o.enemy,0,g.uid-1)))&&(u.k!=='drone'||g.map.ore.includes(u.ore))))return false;
 if(!vec(g.foes,170,e=>thing(e)&&int(e.kind,0,8)&&finite(e.age)&&finite(e.v)&&finite(e.dir))||!vec(g.queue,100,j=>int(j.k,0,8)&&int(j.l,0,g.map.doors.length-1)))return false;
 if(!vec(g.spots,g.duel?18:3,t=>thing(t)&&t.kind===9)||!vec(g.nodes,3,n=>coords(n)&&finite(n.progress))||!vec(g.weather,3,coords))return false;
 if(!vec(g.bombs,24,o=>coords(o)&&finite(o.armed))||!finite(g.revive))return false;
 if(!vec(g.fields,32,t=>coords(t)&&[1,2,5].includes(t.type))||!vec(g.hazards,100,t=>finite(t.x)&&finite(t.y)&&finite(t.wait)&&finite(t.r)&&finite(t.span)&&(t.type!=='siege121'||int(t.source,1,g.uid-1)))||!vec(g.missiles,160,t=>coords(t)&&finite(t.X)&&finite(t.Y)&&finite(t.wait)&&['salvo','sun','mortar','sky'].includes(t.type)))return false;
 if(!vec(g.tech,6,t=>int(t,0,5))||!vec(g.mods,6,t=>int(t,0,5))||!vec(g.choice,3,t=>int(t,0,7))||!vec(g.groups,4,a=>vec(a,110,finite))||g.groups.length!==4)return false;
 if(g.phase==='pick'&&(g.choice.length!==3||new Set(g.choice).size!==3))return false;
 if(!int(g.formation,0,2)||!int(g.uid,1,Number.MAX_SAFE_INTEGER)||!int(g.kills,0,Number.MAX_SAFE_INTEGER)||!int(g.losses,0,Number.MAX_SAFE_INTEGER)||!int(g.used,0,Number.MAX_SAFE_INTEGER))return false;
 if(!vec(g.cool,6,finite)||g.cool.length!==6||!vec(g.bonus,8,finite)||g.bonus.length!==8)return false;
 return true
}
function validate(p){
 try{
  if(!p||p.schema!==1||!int(p.officer,0,2)||!int(p.difficulty,0,3)||!int(p.perk,-1,5)||!int(p.best,0,1e7))return false;
  for(const obj of [p.stars,p.mastery])if(!obj||typeof obj!=='object'||Object.entries(obj).some(([k,v])=>!/^([0-9]|1[0-5])$/.test(k)||!int(v,0,3)))return false;
  if(p.duels!=null&&(typeof p.duels!=='object'||Array.isArray(p.duels)||Object.entries(p.duels).some(([id,d])=>
   !/^[0-7]-[0-2]-[0-2]$/.test(id)||!d||!int(d.games,0,1e9)||!int(d.wins,0,d.games)||!int(d.best,0,1e7)||!int(d.rank,d.wins?0:-1,3))))return false;
  return vec(p.maps,12,s=>typeof s==='string'&&s.length<=256&&!!parseMap(s))&&(!p.run||validRun(p.run))
 }catch{return false}
}
function reward(p,g){
 if(g.settled||!['won','lost'].includes(g.phase))return null;
 g.settled=true;g.reward=0;
 if(g.mode==='story'&&g.phase==='won'){
  const n=stars(g);
  g.reward=Math.max(0,n-(p.stars[g.level]||0));
  p.stars[g.level]=Math.max(n,p.stars[g.level]||0);
  p.mastery[g.level]=Math.max(g.difficulty,p.mastery[g.level]||0)
 }
 if(g.mode==='endless')p.best=Math.max(p.best,g.completed);
 if(g.duel)duelTally(p,g);
 return g.reward
}
// 黑曜战线。电脑与玩家在同一个时间轴上采集、建设、训练和争夺中立据点。
const rivals=[
 ['索恩','钢铁督军','前期成队压上，侦察到炮阵后改派重型攻城部队。留意两翼。'],
 ['叶凛','掠翼王牌','优先建造空港，寻找没有防空的矿线，多路突袭采集机。'],
 ['归零者','矩阵智核','扩张、护盾、远程压制。用雷达协同导弹井瞄准密集阵地。']
];
const doctrines=[
 ['摧毁中枢','攻破敌方中枢。摧毁炼厂、雷达或空港会切断其对应能力。'],
 ['信标争夺','派兵占领三座中立信标，每座每秒 1 分，先得 240 分或摧毁敌方中枢。'],
 ['矿权竞赛','开采 2800 晶矿或摧毁对方中枢。中央两片金矿的每次运量翻倍。']
];
const strongpoints=[
 ['断层谷口',0,'开阔地形。控制谷口南北的富矿，让装甲纵队沿中央通道进攻。',6,'7,1,2,3 7,9,2,3 10,5,1,1'],
 ['冰冠要隘',1,'左右狭道汇入冰桥。用空军绕开缓速区，截断采集线。',6,'6,3,2,2 6,8,2,2 9,0,2,1 9,12,2,1 10,4,1,5'],
 ['双塔联港',2,'船坞天火会扫过中路，别把远征军全部部署在同一列。',5,'6,0,2,3 6,9,2,3 8,5,2,3 10,2,1,1 10,10,1,1'],
 ['摇光密林',3,'孢子雾区为地面部队续航。控制林间空地，从敌方侧后打开缺口。',7,'6,3,1,7 8,4,2,1 8,8,2,1 10,2,1,2 10,9,1,2'],
 ['赤道熔廊',0,'窄道适合伏击，远程炮车能越过断层覆盖三条通路。',8,'6,0,1,4 6,6,1,3 8,3,3,1 8,9,3,1 9,5,2,3'],
 ['冻原列岛',1,'岩石把战场分割成多块孤岛。多建反应堆和折跃台，快速换防。',4,'6,2,1,2 6,8,1,3 9,1,2,1 9,4,1,5 9,11,2,1'],
 ['轨道回廊',2,'两边高台适合架炮。绕过工业机组，展开交叉火力。',7,'6,0,2,2 6,4,2,1 6,8,2,1 6,11,2,2 10,1,1,3 10,9,1,3'],
 ['雨林断桥',3,'中央走廊四面受敌。斥候穿过迷雾，协同前沿工兵布雷。',6,'6,3,1,2 6,8,1,2 8,1,2,3 8,9,2,3 10,5,1,3']
];
// 名称，耐久，建造费用，燃料，建设秒数，交战说明。
const redSites=[
 ['黑曜中枢',2850,0,0,0,'生产采集机和斥候。摧毁即可胜利。'],
 ['炼金厂',570,100,0,7,'为舰队持续提炼燃料。摧毁可延缓高阶单位生产。'],
 ['战争工厂',760,130,0,8,'装甲车和攻城炮的生产线。'],
 ['守望阵地',480,105,12,5,'射程 4.4 格的对空对地速射炮。'],
 ['掠翼空港',580,160,30,9,'生产飞翼、护卫机与重型驱逐舰。'],
 ['防卫矩阵',530,155,34,10,'减免 4 格内建筑和部队受到的 40% 伤害。'],
 ['深钻矿站',470,85,4,6,'就地回收货物并提高矿产，摧毁可夺回矿点。'],
 ['相控雷达',360,120,20,7,'使附近单位视野扩大，并为导弹井提供坐标。'],
 ['天穹导弹井',680,220,68,13,'瞄准探明的阵地，发射带预警的远程导弹。']
];
// 名称，耐久，速度，减伤，伤害，赏金，功能，射程，射击间隔，造价，燃料，生产时间，来源。
const redTroops=[
 ['红砂侦骑',98,2.45,.05,12,4,'先遣侦察，发现防线后会回报敌方。',2.6,.72,36,0,2.9,0],
 ['裂颚坦克',386,1.32,.25,40,8,'重装对地，适合用穿甲部队消灭。',3.15,1.15,90,0,4.8,2],
 ['刺蛛',182,1.9,.1,26,7,'防空特化，火箭对飞行单位三倍伤害。',4.2,.95,75,5,4,2],
 ['掠影战机',145,3.55,.08,16,8,'飞越障碍，优先袭击矿线。',3.1,.56,80,10,4.3,4],
 ['护盾蜂',210,2.3,.12,8,8,'为一定范围的友军提供减伤。',2.8,.62,92,12,5,4],
 ['破城锥',355,1.94,.2,102,10,'冲击建筑，近身引爆。',1.15,2.25,62,7,3.7,2],
 ['双轨攻城炮',250,1.28,.1,78,13,'射程极远，炮击前地面有预警。',6.45,2.42,138,22,6.9,2],
 ['烬日驱逐舰',660,1.54,.22,66,21,'重型飞舰，对地溅射。',4.8,1.42,245,48,10,4],
 ['蜂鸟采集机',108,3.1,.05,0,12,'运送晶矿，拦截它能拖慢对手的生产。',0,0,45,0,3,0]
];
function arenaFor(n){
 const [,bio,,y,blocks]=strongpoints[n];
 const ore=[ix(4,2),ix(4,10),ix(18,2),ix(18,10),ix(8,6),ix(14,6),ix(9,2),ix(13,10)];
 const m={bio,alternate:n<4,core:ix(20,y),doors:[ix(2,12-y)],ore,spots:[ix(11,1),ix(11,6),ix(11,11)],rocks:[]};
 const ban=[m.core,...m.doors,...m.spots,...m.ore];
 for(const block of blocks.split(' ')){
  const [x,y,w,h]=block.split(',').map(Number);
  for(let a=x;a<x+w;a++)for(let b=y;b<y+h;b++)for(const j of [ix(a,b),ix(W-1-a,b)])if(!ban.includes(j)&&!m.rocks.includes(j))m.rocks.push(j)
 }
 // 镜像关口始终留出连通道路。
 while(checkMap(m)&&m.rocks.length)m.rocks.pop();
 return m
}
function aiBase(g){return g.spots[0]}
const online=(u)=>u.hp>0&&!u.build;
const rivalSite=(g,k)=>g.spots.find(e=>online(e)&&e.site===k);
const enemyName=e=>!e?'':e.site!=null?redSites[e.site][0]:e.red?redTroops[e.kind][0]:e.kind===9?'母巢':enemies[e.kind][0];
const enemyIcon=e=>e.site!=null?['arsenal',e.site]:e.red?['invaders',e.kind]:e.kind===9?['species',3]:['hostiles',e.kind];
function mkSite(g,k,p,built=false){
 const a=redSites[k],hp=Math.round(a[1]*[.94,1.09,1.24,1.39][g.difficulty]);
 const u={...at(p.x,p.y),uid:g.uid++,site:k,kind:9,red:true,air:false,armor:k===0?.22:.11,age:0,ready:0,cd:k===8?18:.4,dir:Math.PI*.5,slow:0,dot:0,offset:0,max:hp,hp:built?hp:Math.round(hp*.28),build:built?0:a[4],started:g.time};
 g.spots.push(u);return u
}
function mkRed(g,k,p,task,goal){
 const a=redTroops[k],max=Math.round(a[1]*[.91,1.12,1.27,1.44][g.difficulty]*(1+.08*g.duel.evolve));
 const u={...at(p.x,p.y),uid:g.uid++,kind:k,red:true,hp:max,max,v:a[2],armor:a[3],air:[3,4,7,8].includes(k),age:0,cd:0,dir:Math.PI*.5,side:g.uid%2,slow:0,dot:0,offset:(g.uid%3-1)*.19,task,goal,cargo:0,wait:0};
 if(k===8)u.ore=redMine(g,u);
 g.foes.push(u);g.duel.trained++;return u
}
function redMine(g,u){
 let best=g.map.ore[0],low=1e9;
 const d=g.duel;
 for(const i of g.map.ore){
  const local=g.spots.some(a=>a.site===6&&online(a)&&tile(a)===i);
  const p=point(i);
  if(p.x>=14||busy(g,i))continue;
  const crowd=g.foes.filter(t=>t.kind===8&&t!==u&&t.ore===i).length;
  const cost=len(aiBase(g),p)*(local?.33:1)+crowd*3.4-(d.gold.includes(i)?3:0)+total(d.contacts,t=>near(t,p,3)?2.5:0);
  if(cost<low){low=cost;best=i}
 }
 return best
}
function initDuel(g,opt){
 const index=opt.arena||0,rule=opt.rule||0,style=opt.rival||0;
 g.mode='versus';g.kind='duel';g.limit=0;g.mods=[];g.sandbox=false;
 g.map=arenaFor(index);
 g.nodes=g.map.spots.map(i=>({...point(i),progress:0,side:0,owned:false}));
 g.duel={
  index,rule,style,shroud:opt.fog!==false,fog:opt.fog!==false,lance:145,ore:[300,415,510,585][g.difficulty],gas:45,score:[0,0],income:0,downs:0,trained:0,
  gold:g.map.ore.slice(-2),contacts:[],memory:[],seen:Array(N).fill(0),survey:0,think:1,raid:(style===0?13:21)-[0,1,3,5][g.difficulty],
  rush:0,directive:'侦察',evolve:0,endeavor:0,record:[],recall:0,nextLog:0,signals:[],expense:0,project:null,
  attacks:0,counter:'',seed:g.seed
 };
 g.ore+=90;g.gas+=15;g.buildings[0].hp=g.buildings[0].max=2300+(g.perk===5?700:0);
 const center=point(g.map.doors[0]);
 mkSite(g,0,center,true);mkSite(g,2,at(4,6),true);
 mkSite(g,3,at(5,4),true);mkSite(g,1,at(2,10),true);
 for(let i=0;i<3;i++)mkRed(g,8,at(center.x,center.y+(i-1)*.65),'mine',0);
 mkRed(g,0,at(4,6),'recon',ix(16,6));mkRed(g,1,at(4,7),'guard',ix(5,7));
 for(const u of g.units.filter(u=>u.k==='drone'))u.ore=g.map.ore[2+u.uid%2];
 if(g.map.bio===1||g.map.bio===3)g.weather=[{x:7,y:6,r:2.15},{x:15,y:6,r:2.15},{x:11,y:3,r:1.65}];
 network(g);survey(g);return g
}
const covered=(g,u)=>!!(g.duel?.fog&&g.duel.seen[tile(u)]!==2);
function survey(g){
 const d=g.duel;
 for(let i=0;i<N;i++)if(d.seen[i]===2)d.seen[i]=1;
 const blue=g.units.concat(g.buildings),red=g.foes.concat(g.spots);
 function reveal(p,r){
  const y0=Math.max(0,Math.floor(p.y-r)),y1=Math.min(H-1,Math.ceil(p.y+r));
  for(let y=y0;y<=y1;y++)for(let x=Math.max(0,Math.floor(p.x-r));x<=Math.min(W-1,Math.ceil(p.x+r));x++){
   if((x-p.x)**2+(y-p.y)**2<=r*r)d.seen[ix(x,y)]=2
  }
 }
 for(const u of blue)if(u.hp>0&&u.on)reveal(u,Math.max(kb[u.k].sensor||0,u.k==='drone'?2.15:u.k==='wall'?1.25:kb[u.k].mobile?4.45:3.45,range(g,u)+.3));
 for(const a of g.fields)if(a.type===2)reveal(a,a.r);
 for(const n of g.nodes)if(n.side===1)reveal(n,4.75);
 for(const e of red)e.hidden=covered(g,e);
 d.memory=d.memory.filter(o=>covered(g,o));
 for(const o of g.spots)if(!o.hidden&&o.hp>0)d.memory.push({x:o.x,y:o.y,site:o.site,uid:o.uid});
 // AI only learns of facilities when its patrols or radar have actually seen them.
 const radio=!!rivalSite(g,7);
 const sees=p=>red.some(e=>e.hp>0&&near(e,p,(e.site===7?8.6:e.kind===0?5.7:e.kind===8?2.9:e.site!=null?4.4:e.kind===6?6.85:4.7)+(radio?.9:0)));
 d.contacts=d.contacts.filter(c=>g.time-c.time<55&&!sees(c));
 for(const u of blue)if(u.hp>0&&sees(u)){
  const before=d.contacts.findIndex(c=>c.uid===u.uid);
  if(before>=0)d.contacts.splice(before,1);
  d.contacts.push({x:u.x,y:u.y,k:u.k,uid:u.uid,time:g.time})
 }
}
function radio(g,str,fx){
 const a=g.duel.signals;
 if(a.length&&a[0].str===str&&g.time-a[0].t<10)return;
 a.unshift({str,t:Math.round(g.time)});if(a.length>8)a.pop();
 fx('report',stronghold(g),null,str)
}
function payAI(d,c,f){if(d.ore<c||d.gas<f)return false;d.ore-=c;d.gas-=f;d.expense+=c;return true}
function availableSite(g,i){
 return cell(i)&&nav(g).main[i]>=0&&!busy(g,i)&&!g.map.spots.includes(i)&&!g.spots.some(s=>s.hp>0&&tile(s)===i)
}
function commission(g,k,cells){
 const d=g.duel;
 if(d.project||g.spots.length>=18)return false;
 const a=redSites[k],i=cells.find(t=>availableSite(g,t)&&(k===6?g.map.ore.includes(t):!g.map.ore.includes(t)));
 const worker=g.foes.find(e=>e.kind===8&&e.hp>0);
 if(i==null||!worker||!payAI(d,a[2],a[3]))return false;
 d.project={site:k,i,worker:worker.uid,begin:g.time};
 worker.task='build';worker.goal=i;
 return true
}
function redJob(g,b,k){
 const a=redTroops[k];
 if(b.job||b.site!==a[12]||!online(b)||!payAI(g.duel,a[9],a[10]))return false;
 b.job={k,left:a[11]*[1.13,.93,.85,.77][g.difficulty]};return true
}
function redCommand(g,fx){
 const d=g.duel,leader=d.style,t=g.time,aiLevel=g.difficulty;
 const army=g.foes.filter(e=>e.hp>0&&e.kind!==8),workers=g.foes.filter(e=>e.kind===8&&e.hp>0);
 const count=k=>g.spots.filter(b=>b.hp>0&&b.site===k).length;
 const holding=d.contacts.filter(a=>kb[a.k].gun||a.k==='wall').length,air=d.contacts.filter(a=>kb[a.k].air&&a.k!=='drone').length;
 const planes=d.contacts.filter(a=>a.k==='sky'||a.k==='jet').length;
 const wary=army.length>26+aiLevel*3,master=aiBase(g);
 const incomeGoal=d.rule===2?8:leader===2?7:6;
 if(!master.job&&workers.length<incomeGoal)redJob(g,master,8);
 if(d.project&&(!workers.some(u=>u.uid===d.project.worker)||t-d.project.begin>23)){
  const u=workers.find(u=>u.uid===d.project.worker);if(u)u.task='mine';
  d.project=null
 }
 const build=(k,arr)=>commission(g,k,arr.map(v=>Array.isArray(v)?ix(...v):v));
 const local=g.map.ore.slice(0,2);
 const mining=local.concat([ix(8,6)],d.gold);
 const outposts=g.nodes.filter(n=>n.side===-1).map(n=>ix(10,n.y));
 if(!d.project){
  if(!count(2))build(2,[[3,6],[1,7],[2,3]]);
  else if(!count(1))build(1,[[2,10],[1,4],[3,3]]);
  else if(leader===1&&!count(4))build(4,[[3,9],[1,3],[3,5]]);
  else if(!count(6))build(6,local);
  else if(!count(3))build(3,[[5,5],[5,8],[4,6]]);
  else if(leader===2&&!count(5))build(5,[[3,7],[4,4],[2,8]]);
  else if(count(6)<(d.rule===2?4:2)&&t>15)build(6,mining);
  else if(!count(4)&&t>25)build(4,[[3,9],[1,3],[3,5]]);
  else if(!count(7)&&t>(leader===2?30:53))build(7,[[4,8],[4,5],[3,3]]);
  else if(count(7)&&!count(8)&&t>(leader===2?48:89)&&d.gas>65)build(8,[[1,5],[1,8],[2,1]]);
  else if(!count(5)&&t>57)build(5,[[3,7],[4,4],[2,8]]);
  else if(t>25&&count(3)<(leader===2?4:3))build(3,[...outposts,[5,8],[5,4],[5,6]]);
  else if(t>62&&count(6)<4)build(6,mining);
  else if(t>65&&count(2)<2)build(2,[[3,4],[2,3],[1,7],[4,7]]);
  else if(t>85&&count(4)<2&&leader===1)build(4,[[1,9],[2,11],[3,5]])
 }
 if(t>52+54*d.evolve&&d.evolve<4&&payAI(d,145,25))d.evolve++;
 if(!wary){
  const priority=leader===1?[4,2,0]:[2,4,0];
  for(const group of priority){
   for(const b of g.spots)if(b.site===group&&online(b)&&!b.job){
    const rn=rng(g);
    let k=0;
    if(group===0){
     if(army.length>=4+Math.floor(t/80)||workers.length<3||d.ore<86)continue
    }else if(group===2){
     k=air&&army.filter(e=>e.kind===2).length<air+1?2:
       holding>=(aiLevel>=2?2:3)&&d.gas>=22&&rn<(aiLevel===3?.86:aiLevel===2?.69:.5)?6:
       leader===0&&rn<.32?5:rn<.57?1:rn<.81?2:6
    }else if(group===4){
     if(planes>3&&army.some(v=>v.kind===3)&&leader!==1)continue;
     k=army.length>=4&&!army.some(e=>e.kind===4)?4:t>32&&rn<.42&&d.ore>=245&&d.gas>=48?7:3
    }
    if(!redJob(g,b,k)&&b.site===2&&d.ore>=90&&d.gas<22)redJob(g,b,1)
   }
  }
 }
 d.counter=air>1?'补充防空':holding>=3?'调入攻城炮':planes>2?'地面纵队':'';
 const danger=d.contacts.filter(p=>g.time-p.time<2.5&&p.k!=='drone'&&p.x<7&&near(master,p,6.8)).sort((a,b)=>dist2(a,master)-dist2(b,master))[0];
 if(danger){
  d.directive='回防中枢';
  for(const u of army)if(u.x<11||army.length<7){u.task='guard';u.goal=tile(danger)}
  d.raid=Math.min(d.raid,t+6);return
 }
 const available=army.filter(u=>['guard','reserve'].includes(u.task)||u.task==='capture'&&g.nodes.some(n=>tile(n)===u.goal&&n.side===-1));
 const neutral=g.nodes.filter(n=>n.side!==-1&&!army.some(u=>u.task==='capture'&&u.goal===tile(n))).sort((a,b)=>b.side-a.side||Math.abs(a.y-6)-Math.abs(b.y-6));
 if(neutral.length&&available.length&&t>8&&(d.rule===1||t>28&&available.length>=4)){
  const force=available.splice(0,d.rule===1?Math.min(3,available.length):1);
  for(const u of force){u.task='capture';u.goal=tile(neutral[0])}
  d.directive='争夺信标'
 }
 const scouts=d.contacts.filter(c=>c.k==='mine'||c.k==='drone'||c.k==='power'||c.k==='port');
 if(t>=d.raid&&available.length){
  d.attacks++;d.raid=t+[21,24,27][leader]-[0,1.55,4.8,7.9][aiLevel];
  const rush=leader===1||d.attacks%3===2;
  const target=scouts.length&&rush?tile(scouts[Math.floor(rng(g)*scouts.length)]):g.map.core;
  // 只依据红方侦察记录分兵。铁血绕过已发现的高火力一侧，深渊另派快队去截补给。
  let flank=d.attacks%2?2:10;
  const split=aiLevel>=2&&available.length>=2;
  if(split){
   let top=0,bottom=0;
   for(const p of d.contacts)if(kb[p.k].gun&&t-p.time<32){if(p.y<6)top++;else if(p.y>6)bottom++}
   if(top!==bottom)flank=top<bottom?2:10
  }
  const supply=aiLevel===3&&split&&scouts.filter(p=>t-p.time<32).sort((a,b)=>b.time-a.time)[0];
  const raider=supply&&(available.find(u=>u.air||u.kind===0)||available.at(-1));
  for(const [n,e] of available.entries()){
   if(available.length>6&&n===0&&e!==raider)continue;
   e.task=rush&&target!==g.map.core?'raid':'strike';e.goal=target;
   e.via=leader===1&&e.air?ix(13,flank):available.length>=5&&n%3===0?ix(10,flank):null;
   if(split){
    e.via=n%2?ix(11,flank):null;
    if(raider){
     e.task=e===raider?'raid':'strike';e.goal=e===raider?tile(supply):g.map.core;
     if(e===raider)e.via=ix(14,supply.y<6?2:10)
    }else if(aiLevel===3&&available.length>=3&&n===2)e.via=ix(12,12-flank)
   }
   e.next=null;e.deadline=t+32
  }
  d.directive=raider?'正面佯攻 · 奇袭补给':split?'侧翼包抄':rush&&target!==g.map.core?'截断补给':'强攻防线';
  if(!d.fog||rivalSpotted(g)||g.nodes.some(n=>n.side===1))radio(g,raider?'截获调令　·　分兵截断补给':split?'纵队分进　·　留意侧翼':d.directive==='截断补给'?'截获敌方调令　·　守住矿线':'侦察预警　·　敌方纵队出击',fx)
 }else if(t>10&&!army.some(u=>u.task==='recon'||u.x>11)&&available.length>=2&&t>d.recall){
  d.recall=t+23;const u=available.find(a=>a.kind===0||a.kind===3)||available[0];
  u.task='recon';u.goal=ix(17,rng(g)>.5?3:9);d.directive='侦察侧翼'
 }
}
function rivalSpotted(g){return g.spots.some(s=>s.hp>0&&!s.hidden&&[0,2,4,7].includes(s.site))}
function redBuildTick(g,b,dt,fx){
 if(b.build>0){
  const n=Math.min(b.build,dt);b.build-=n;b.hp=Math.min(b.max,b.hp+.72*b.max*n/redSites[b.site][4]);
  if(b.build<=0){b.build=0;if(!b.hidden)fx('build',b,null,'#ff965d',.78)}
  return
 }
 if(b.job){
  b.job.left-=dt;
  if(b.job.left<=0&&g.foes.length<65){
   const k=b.job.k,goal=nearestFree(g,ix(5,2+Math.floor(rng(g)*9)));
   mkRed(g,k,b,k===8?'mine':'reserve',goal);b.job=null;
   if(!b.hidden)fx('pulse',b,null,'#ff8858',.66)
  }
 }
 if(b.site===1)g.duel.gas+=dt*(1.25+.19*g.difficulty);
 if(b.site===6)g.duel.ore+=dt*.84;
 if(b.site===8&&b.cd<=0&&rivalSite(g,7)){
  const seen=g.duel.contacts.filter(c=>g.time-c.time<6&&c.k!=='hq');
  if(!seen.length)return;
  const score=a=>total(seen,p=>near(p,a,1.9)?kb[p.k].mobile?1:1.7:0);
  seen.sort((a,b)=>score(b)-score(a));
  if(!payAI(g.duel,0,12))return;
  const target=seen[0];b.cd=23;hazard(g,target,'impact',2.08,4.2,215);
  radio(g,'导弹来袭　·　撤出红色预警区',fx)
 }
}
function redMining(g,u,dt,fx){
 const d=g.duel,w=d.project;
 if(u.task==='build'){
  if(!w||u.uid!==w.worker){u.task='mine';return}
  const p=point(w.i);
  if(!near(u,p,.2))walk(g,u,p,u.v,dt,true);
  else{
   if(availableSite(g,w.i)){
    const b=mkSite(g,w.site,p);
    if(!covered(g,b))radio(g,'敌军开始建设'+redSites[w.site][0],fx);
    b.hidden=covered(g,b);
    if(w.site===6)u.ore=w.i
   }else{
    const a=redSites[w.site];d.ore+=a[2];d.gas+=a[3]
   }
   u.task='mine';d.project=null
  }
  return
 }
 if(u.wait>0){u.wait-=dt;return}
 if(busy(g,u.ore)&&!u.cargo)u.ore=redMine(g,u);
 const mine=g.spots.find(e=>e.site===6&&tile(e)===u.ore&&online(e)),p=point(u.ore);
 const loc=u.cargo?mine||aiBase(g):p;
 const dir=u.uid*2.399,gap=mine?.58:.33;
 const dest=at(loc.x+gap*Math.cos(dir)*(u.cargo?1:-1),loc.y+gap*Math.sin(dir)*(u.cargo?1:-1));
 if(!near(u,dest,.22)){walk(g,u,dest,u.v,dt,true);return}
 if(u.cargo){
  const n=Math.round(u.cargo*(mine?1.65:1));
  d.ore+=n;d.income+=n;
  u.cargo=0;u.wait=mine?.49:.24;
  if(g.time>23&&rng(g)<.4)u.ore=redMine(g,u)
 }else{
  u.cargo=(g.time>50?13:11)*(d.gold.includes(u.ore)?2:1);
  u.wait=1.95
 }
}
function redCombat(g,e,dt,friends,fx){
 if(e.hp<=0)return;
 e.age+=dt;e.cd-=dt;e.slow=Math.max(0,e.slow-dt);
 if(e.dot>0){e.dot-=dt;hitEnemy(g,e,dt*e.burn,fx,null,true);if(e.hp<=0)return}
 if(e.stun>g.time)return;
 const dual=g.duel,k=e.kind,staticUnit=k===9;
 if(staticUnit){
  redBuildTick(g,e,dt,fx);
  if(e.build||![0,3].includes(e.site))return
 }else if(k===8){redMining(g,e,dt,fx);return}
 const a=staticUnit?(e.site===0?['中枢',0,0,0,24,0,'',3.8,.68]:['哨塔',0,0,0,21,0,'',4.4,.49]):redTroops[k];
 const reach=a[7];let best=-1e9,target=null;
 for(const u of friends){
  if(u.hp<=0||!near(u,e,reach)||kb[u.k].air&&[1,5,6].includes(k))continue;
  const w=-dist2(e,u)*.31+(u.k==='hq'?12:kb[u.k].gun?5:0)+(k===5&&!kb[u.k].mobile?11:0)+(k===2&&kb[u.k].air?16:0)+
     ((k===3||e.task==='raid')&&['power','mine','drone'].includes(u.k)?15:0)+(1-u.hp/u.max)*2;
  if(w>best){best=w;target=u}
 }
 if(target){
  if(e.cd<=0){
   e.cd=a[8];e.dir=Math.atan2(target.y-e.y,target.x-e.x)+Math.PI*.5;
   const n=a[4]*(1+.08*dual.evolve)*(k===2&&kb[target.k].air?3:1);
   if(k===6)hazard(g,target,'impact',1.13,1.32,n);
   else if(k===5){hitTeam(g,e,1.45,n,fx);e.hp=0;fx('blast',e,null,'#ff6c3d',1.32);return}
   else if(k===7)hitTeam(g,target,1.12,n,fx);
   else hurt(g,target,n,fx);
   e.flash=g.time;fx(k===6?'muzzle':'enemy',e,target,'#ff6741',k===7?.93:.52)
  }
  if(e.task!=='recon'||g.time>14)return
 }
 if(staticUnit)return;
 if(e.task==='recon'&&(near(e,point(e.goal),1.45)||e.hp<e.max*.42||e.age>18)){
  e.task='guard';e.goal=ix(4,6)
 }
 if(e.via!=null&&(near(e,point(e.via),1.5)||g.time>e.deadline))e.via=null;
 let order=e.via??e.goal;
 if(e.task==='raid'&&(near(e,point(e.goal),1)||g.time>e.deadline)){e.task='strike';e.goal=order=g.map.core}
 const dest=e.air?point(order):point(nearestFree(g,order));
 if(near(e,dest,.33))return;
 const pace=(e.slow>0?1-(e.strength||.46):1)*(!e.air&&onIce(g,e)?.58:1);
 walk(g,e,dest,e.v*pace*traffic(g,e),dt,e.air)
}
function rivalry(g,dt,fx,friends){
 const d=g.duel;
 if(g.phase==='lost')return end(false,'我方中枢被攻破');
 d.ore+=dt*[.65,1.15,1.45,1.6][g.difficulty];
 d.gas+=dt*.25;
 d.survey-=dt;d.think-=dt;
 if(d.survey<=0){survey(g);d.survey=.18}
 if(d.think<=0){redCommand(g,fx);d.think=[1.15,1.08,.86,.6][g.difficulty]}
 for(const e of [...g.spots,...g.foes])redCombat(g,e,dt,friends,fx);
 for(const n of g.nodes){
  const blue=total(g.units,u=>liveUnit(u)&&near(n,u,1.65)?1:0);
  const red=total(g.foes,u=>u.hp>0&&u.kind!==8&&near(n,u,1.65)?1:0);
  const side=blue&&!red?1:red&&!blue?-1:0;
  if(side&&side!==n.side){
   n.progress=clamp(n.progress+side*dt*Math.min(2,blue+red)*.33,-1,1);
   if(n.progress*n.side<=0){n.side=0;n.owned=false}
   if(Math.abs(n.progress)>=1&&side*n.progress>0){
    n.side=side;n.owned=side>0;
    if(n.side>0){g.ore+=55;g.gas+=7}
    else d.ore+=55;
    radio(g,(n.side===1?'占领':'丢失')+['北部','中央','南部'][g.nodes.indexOf(n)]+'信标',fx);
    fx('pulse',n,null,n.side===1?'#76fff4':'#ff7158',1.3)
   }
  }
  if(n.side){
   d.score[n.side===1?0:1]+=dt;
   if(n.side<0){d.gas+=dt*.25;d.ore+=.7*dt}
   else g.ore+=.7*dt
  }
 }
 g.foes=g.foes.filter(e=>e.hp>0);g.units=g.units.filter(u=>u.hp>0);
 g.spots=g.spots.filter(e=>e.site===0||e.hp>0);
 g.buildings=g.buildings.filter(u=>u.hp>0||u.k==='hq');
 g.wave=1+Math.min(8,Math.floor(g.time/60));g.completed=g.wave-1;
 if(g.time>=d.lance){
  const n=total(g.nodes,o=>o.side);
  const dest=n>=1?aiBase(g):stronghold(g);
  if(Math.abs(n)>=1&&g.nodes.filter(o=>o.side===Math.sign(n)).length>=2){
   const structure=dest.structure??=dest.max;
   const damage=structure*.16;
   dest.hp=Math.max(0,dest.hp-damage);
   dest.max=Math.max(1,dest.max-structure*.11);
   if(!dest.hp&&dest.k==='hq')g.phase='lost';
   fx('orbital',dest,null,n>0?'#60e3ff':'#ff9e56',2.3);
   radio(g,n>0?'信标齐射　·　削减敌方中枢耐久':'敌军信标齐射　·　夺回控制权',fx)
  }
  d.lance+=32
 }
 if(g.time>=d.nextLog){
  const a=budget(g);d.record.push([Math.round(g.time),g.mined,d.income,a[0],a[1],Math.floor(d.score[0]),Math.floor(d.score[1])]);d.nextLog+=5
 }
 function end(won,str){g.phase=won?'won':'lost';g.reason=str;g.completed=g.wave;d.fog=false;survey(g)}
 if(g.phase==='lost')return end(false,'我方中枢被攻破');
 if(aiBase(g).hp<=0)return end(true,'敌方中枢已摧毁');
 if(d.rule===1&&Math.max(...d.score)>=240)return end(d.score[0]>=d.score[1],'信标积分达到 240');
 if(d.rule===2&&Math.max(g.mined,d.income)>=2800)return end(g.mined>=d.income,'开采目标达到 2800');
 if(g.time>=720){
  const result=stronghold(g).hp/(stronghold(g).structure||stronghold(g).max)-aiBase(g).hp/(aiBase(g).structure||aiBase(g).max);
  return end(result===0?d.score[0]>d.score[1]:result>0,'时限到达，比较中枢耐久比例和信标积分')
 }
}
function budget(g){
 const blue=total(g.units,u=>liveUnit(u)&&!u.duration?kb[u.k].c:0)+total(g.buildings,u=>kb[u.k].gun?u.spent:0);
 const red=total(g.foes,e=>e.kind===8?0:redTroops[e.kind][9])+total(g.spots,s=>s.site===3?redSites[3][2]:0);
 return [blue,red]
}
function clashGoal(g){
 const d=g.duel;
 if(d.rule===1)return '信标 '+Math.floor(d.score[0])+' ∶ '+Math.floor(d.score[1])+'　/ 240';
 if(d.rule===2)return '采矿 '+g.mined+' ∶ '+d.income+'　/ 2800';
 const enemy=aiBase(g);
 return '敌方基地 '+(covered(g,enemy)?'视野外':Math.ceil(enemy.hp/enemy.max*100)+'%')
}
function validDuel(g){
 const d=g.duel;
 if(!d||g.kind!=='duel'||!int(d.index,0,strongpoints.length-1)||!int(d.style,0,2)||!int(d.rule,0,2)||!sameMap(g.map,arenaFor(d.index))||g.sandbox||g.limit||g.mods.length)return false;
 if(![d.ore,d.gas,d.income,d.think,d.survey,d.raid,d.nextLog,d.downs,d.trained,d.expense,d.lance].every(finite)||!int(d.evolve,0,4))return false;
 if(!vec(d.score,2,finite)||d.score.length!==2||!vec(d.seen,N,n=>int(n,0,2))||d.seen.length!==N)return false;
 if(!vec(d.record,147,r=>vec(r,7,finite)&&r.length===7)||!vec(d.gold,2,cell)||!vec(d.signals,8,s=>finite(s.t)&&typeof s.str==='string'&&s.str.length<120))return false;
 if(!vec(d.contacts,500,o=>coords(o)&&finite(o.time)&&config(o.k))||!vec(d.memory,100,o=>coords(o)&&int(o.site,0,8)))return false;
 if(d.project&&(!int(d.project.site,1,8)||!cell(d.project.i)||!finite(d.project.worker)||!finite(d.project.begin)))return false;
 if(g.nodes.length!==3||g.nodes.some(n=>!int(n.side,-1,1)))return false;
 if(!g.spots.length||g.spots[0].site!==0||g.spots.some(b=>!b.red||!int(b.site,0,8)||!finite(b.build)||b.job&&(!int(b.job.k,0,8)||!finite(b.job.left))))return false;
 return g.foes.every(e=>e.red&&cell(e.goal)&&(e.kind!==8||g.map.ore.includes(e.ore)))
}
function duelTally(p,g){
 const d=g.duel;
 const key=[d.index,d.rule,d.style].join('-');
 const r=p.duels??={};
 const old=r[key]||{wins:0,games:0,best:0,rank:-1};
 old.games++;
 if(g.phase==='won'){
  old.wins++;old.best=Math.min(old.best||Infinity,Math.ceil(g.time));old.rank=Math.max(old.rank,g.difficulty)
 }
 r[key]=old
}

// Live field commands shared by the expedition and the rival command arena.
define('camp','远征兵营','fieldkit',5,95,0,375,0,0,1,'生产步兵、战地支援与指挥官专属座机。临近阵地的步兵可以在此集结。');
define('pad','折跃台','fieldkit',2,125,12,375,0,0,1,'连接另一座有电折跃台。选择起点后可以传送附近的机动部队。',{req:'lab',sensor:3});
define('trap','伏雷阵','fieldkit',3,65,5,160,1.5,0,1,'自动埋雷，靠近时引爆并震晕地面敌军，充能 13 秒。');
buildTabs[1].push('camp','pad','trap');
const eliteUnits=['titan','hawk','oracle'];
const specialities={
 rifle:['弹链过载',13,'8 秒内射速翻倍。'],
 phalanx:['举盾固守',18,'6 秒内为附近 2.8 格友军提供 45% 减伤。'],
 marks:['屏息狙击',15,'接下来 6 秒射程增加 3 格，子弹穿甲。'],
 engineer:['埋设地雷',13,'在脚下放置一枚感应雷，1 秒后武装。可同时保留 24 枚。'],
 hound:['侦察信标',17,'投射持续 9 秒的扫描场，使周围 5 格敌军显形并易伤。'],
 fieldmed:['空投急救',18,'立即为周围 3.5 格友军恢复 135 耐久。'],
 ram:['切换架势',2,'展开后不能移动，获得射程与溅射。再次切换收起支架。'],
 titan:['地裂冲拳',16,'冲击周围 3.4 格地面目标，造成 165 穿甲伤害并震晕 2 秒。'],
 hawk:['掠空编队',27,'召来两架战机，在座机周围协同作战 13 秒。'],
 oracle:['相位回响',21,'在脚下形成护盾与修复场。8 秒内友军减伤 80% 并迅速回复耐久。']
};
function platoon(k,n,i,c,f,h,r,hit,rate,v,pop,time,desc,extra={}){
 const pilot=eliteUnits.includes(k);
 define(k,n,k==='ram'?'fieldkit':'infantry',i,c,f,h,r,hit,rate,desc,{mobile:true,src:'camp',v,pop,time,hero:pilot,...extra})
}
platoon('rifle','突击兵',0,38,0,103,2.9,9,.46,2.3,1,2.2,'轻装对空对地，短时爆发。');
platoon('phalanx','重盾卫',1,68,3,335,1.55,14,.65,1.6,2,3.5,'在正面承受攻击，举盾保护附近友军。',{armor:.25,ground:true});
platoon('marks','观星狙击手',2,86,12,105,4.55,58,1.85,1.95,2,3.6,'瞄准远方敌人。开镜时无视护甲。');
platoon('engineer','工兵',3,64,4,135,2.4,0,.46,2.15,1,3.6,'自动修复设施，也能在行军路线上埋雷。');
platoon('hound','迅影斥候',4,46,0,98,1.6,8,.36,4.4,1,2.4,'高机动侦察，传回大范围视野并揭示隐形。',{sensor:6.4,ground:true});
platoon('fieldmed','野战医护',5,72,8,125,3.3,0,.44,2.7,2,3.2,'追随并治疗受损的机动部队。');
platoon('ram','折叠炮车',1,155,28,255,3.55,38,1.1,1.75,3,5.7,'停驻后展开为长程攻城炮，射程 7.2 格，攻击近处时改用副炮。',{ground:true,blast:.71,req:'works'});
platoon('titan','陆峥 · 苍岳',6,195,28,795,3.1,41,.78,1.95,4,8,'重型战甲。牵制正面敌军，震晕周围目标。',{armor:.23,blast:.78});
platoon('hawk','唐霁 · 天隼',7,195,28,485,3.9,25,.43,3.85,4,8,'穿甲制空战机，能召唤僚机。',{air:true,pierce:true});
platoon('oracle','伊澜 · 星璇',8,195,28,530,4.2,40,.74,2.8,4,8,'探测隐形并减速目标，产生修复屏障。',{air:true,sensor:5.4,cold:.51});
buildTabs.push(['rifle','phalanx','marks','engineer','hound','fieldmed','ram','titan']);
const armory=(g,idx)=>idx===3?[...buildTabs[3].slice(0,-1),eliteUnits[g.officer]]:buildTabs[idx];
function medTargets(u,t){
 if(u.k==='engineer')return !kb[t.k].mobile;
 if(u.k==='fieldmed')return !!kb[t.k].mobile;
 return true
}
function areaHeal(g,p,r,amount,fx){
 for(const a of [...g.units,...g.buildings])if(a.hp>0&&a.hp<a.max&&near(p,a,r)){
  a.hp=Math.min(a.max,a.hp+amount);if(amount>3)fx('heal',p,a,'#79ffb0',.5)
 }
}
function mineBlast(g,u,p,fx){
 fx('blast',p,null,'#7aebff',1.54);
 for(const e of [...g.foes,...g.spots])if(e.hp>0&&!e.air&&near(e,p,1.78)){
  hitEnemy(g,e,128,fx,u,true);
  if(e.kind!==9)e.stun=g.time+(e.kind===8?.26:.95)
 }
}
function activate(g,ids,k,fx=noop){
 const def=specialities[k];
 if(!def)return '该单位没有主动技能';
 if(g.phase!=='live'&&k!=='ram')return '迎击后可以发动';
 const units=g.units.filter(u=>ids.includes(u.uid)&&u.k===k&&u.hp>0);
 if(!units.length)return '请先选中单位';
 let count=0;
 for(const u of units){
  if((u.ready||0)>g.time&&g.phase==='live')continue;
  if(k==='engineer'){
   if(g.bombs.length>=24)return count?'':'感应雷已达上限';
   g.bombs.push({x:u.x,y:u.y,armed:g.time+1,uid:u.uid})
  }
  if(k==='hound'){
   if(g.fields.length>=24)return count?'':'场上信标已达上限';
   g.fields.push({x:u.x,y:u.y,r:5,type:2,duration:9})
  }
  if(k==='rifle'||k==='marks'||k==='phalanx')u.frenzy=g.time+(k==='rifle'?8:6);
  if(k==='fieldmed')areaHeal(g,u,3.5,135,fx);
  if(k==='ram'){u.fixed=!u.fixed;u.focus=0;u.orders=[];u.target=null;u.mode='hold';u.cd=.48}
  if(k==='titan'){
   fx('blast',u,null,'#ffa64a',2.45);
   for(const e of g.foes.concat(g.spots))if(e.hp>0&&!e.air&&near(u,e,3.4)){
    hitEnemy(g,e,165*(1+.16*(u.lv-1)),fx,u,true);if(e.kind!==9)e.stun=g.time+(e.kind===8?.52:2)
   }
  }
  if(k==='hawk'){
   if(g.units.length>=80)return count?'':'暂时没有增援空间';
   for(const d of [-1,1]){
    const wing=makeUnit(g,'jet',at(u.x,u.y),true);wing.duration=13;wing.mode='advance';
    wing.target=at(clamp(u.x-1.2,0,W-1),clamp(u.y+d,0,H-1))
   }
  }
  if(k==='oracle'){
   if(g.fields.length>=28)return count?'':'场上领域已达上限';
   g.fields.push({x:u.x,y:u.y,r:3.2,type:1,duration:8,heal:true})
  }
  fx('pulse',u,null,k==='titan'?'#ffbd69':'#6feaff',k==='ram'?.8:2.2);
  u.ready=g.time+(g.phase==='plan'?0:def[1]*(g.tech.includes(5)?.68:1));count++
 }
 return count?'':'正在冷却　'+Math.ceil(Math.min(...units.map(u=>u.ready))-g.time)+' 秒'
}
function warp(g,b,to,fx=noop){
 if(!b||!to||b===to||b.k!=='pad'||to.k!=='pad'||!b.on||!to.on||b.hp<=0||to.hp<=0)return '点选另一座通电的折跃台';
 if((b.ready||0)>g.time||(to.ready||0)>g.time)return '通道还在冷却';
 const a=g.units.filter(u=>liveUnit(u)&&near(b,u,2.35)&&!u.fixed);
 if(!a.length)return '起点周围 2.35 格内没有可以传送的部队';
 const cells=Array.from({length:N},(_,i)=>i).filter(i=>nav(g).main[i]>=0).sort((i,j)=>dist2(point(i),to)-dist2(point(j),to));
 for(const [j,u] of a.entries()){
  const target=point(cells[j%cells.length]);Object.assign(u,target);
  u.focus=0;u.orders=[];u.target=null;u.next=null;u.mode='hold';
  fx('pulse',u,null,'#d19eff',.9)
 }
 b.ready=to.ready=g.time+(g.phase==='plan'?0:16);
 fx('pulse',b,null,'#d19eff',2.25);fx('pulse',to,null,'#d19eff',2.25);return ''
}
function fieldCommands(g,dt,fx){
 if(g.bombs.length)g.bombs=g.bombs.filter(o=>{
  if(g.time<o.armed||!g.foes.some(e=>e.hp>0&&!e.air&&near(o,e,1.07)))return true;
  mineBlast(g,byId(g.units,o.uid),o,fx);return false
 });
 const c=g.units.find(u=>kb[u.k].hero);
 if(c&&c.hp>0&&c.lv<3&&c.damage>=[800,2550][c.lv-1]){
  c.lv++;c.max=Math.round(c.max*1.2);c.hp=c.max;
  fx('note',c,null,'晋升　Lv.'+c.lv);fx('pulse',c,null,'#ffcd7a',2.2)
 }
}

// 工坊生成器与实战使用同一张通行图；道路、矿脉以及设计参数均由种子确定。
const landscapes=[
 ['折线峡谷','交替布置岩脊和隘口，让远程火力覆盖曲折长路。'],
 ['星屑群岛','散落的岩岛分隔开阔地，适合围绕矿区布置机动部队。'],
 ['环城防御','基地位于地图内部，敌人从多面来袭，需要分兵防守。']
];
function generateMap({seed=1,style=0,count=2,ore=4,bio=0,alternate=false}={}){
 const stream={seed:Math.min(9999999,Math.abs(seed|0))||1},rand=n=>Math.floor(rng(stream)*n);
 for(let i=0;i<4;i++)rng(stream);
 const ring=style===2,h=at(ring?10+rand(3):19+rand(3),ring?5+rand(3):3+rand(7));
 const m={core:tile(h),doors:[],rocks:[],spots:[],ore:[],bio:clamp(bio|0,0,3),alternate:!!alternate};
 count=clamp(count|0,1,5);ore=clamp(ore|0,1,8);
 const locked=new Set([m.core]);
 for(let j=0;j<count;j++){
  const q=ring?[[0,4+rand(5)],[22,4+rand(5)],[3+rand(4),0],[16+rand(4),12],[16+rand(4),0]][j]:
   [rand(2),Math.floor(j*H/count)+rand(Math.floor((j+1)*H/count)-Math.floor(j*H/count))];
  const p=ix(...q);locked.add(p);m.doors.push(p)
 }
 function placeOre(center,lo,hi){
  const options=[];
  for(let i=0;i<N;i++){
   if(locked.has(i))continue;
   const p=point(i),d=len(center,p);
   if(d<lo||d>hi||m.doors.some(x=>near(point(x),p,1.5))||m.ore.some(x=>near(point(x),p,2.3)))continue;
   options.push(i)
  }
  if(options.length){const q=options[rand(options.length)];m.ore.push(q);locked.add(q)}
 }
 placeOre(h,3,4);
 if(ore>=2)placeOre(h,4,6);
 for(let tries=0;tries<8&&m.ore.length<ore;tries++)placeOre(h,3,28);
 const mask=new Uint8Array(N);
 function rock(x,y){
  if(!inside(x,y))return;
  const i=ix(x,y);
  if(locked.has(i)||mask[i]||m.rocks.length>=91||near(point(i),h,3.3)||m.doors.some(n=>near(point(n),point(i),1.1)))return;
  mask[i]=1;m.rocks.push(i)
 }
 if(ring){
  for(let i=0;i<4;i++){
   const x=h.x+(i<2?-1:1)*(5+rand(2)),y=h.y+(i%2?-1:1)*(4+rand(2));
   for(let j=0;j<3+rand(3);j++){rock(x,y-Math.sign(y-h.y)*j);rock(x-Math.sign(x-h.x)*j,y)}
  }
 }else if(style===0){
  const turn=rand(2);
  for(let j=0;j<3;j++){
   const x=4+j*5+rand(2),pass=1+rand(4)+((j+turn)%2)*6;
   for(let y=0;y<H;y++){
    if(Math.abs(y-pass)<=1)continue;
    rock(x,y);if(rand(4)===0)rock(x+1,y)
   }
  }
 }
 for(let j=0;j<(style===1?16:ring?7:4);j++){
  const x=1+rand(20),y=rand(12);
  rock(x,y);rock(x+1,y);rock(x,y+1);
  if(rand(2))rock(x+1,y+1);
  if(rand(2))rock(x-1,y+1)
 }
 // 修路只拆除能联通两侧的障碍，保留岩群轮廓。
 let f=flood(mask,m.core);
 for(let i=0;i<m.rocks.length&&[...m.doors,...m.ore].some(j=>f[j]<0);i++){
  const tile=m.rocks[i];
  if(!dirs[tile].some(j=>f[j]>=0))continue;
  mask[tile]=0;
  const next=flood(mask,m.core);
  if(next.some((d,n)=>d>=0&&f[n]<0&&n!==tile))f=next;
  else mask[tile]=1
 }
 m.rocks=m.rocks.filter(i=>mask[i]);
 while(m.rocks.length&&checkMap(m))m.rocks.pop();
 return m
}
const api={orders129,W,H,N,TAU,STEP,ix,point,tile,near,len,at,cell,inside,clamp,byId,biomes,officers,levels,goals,difficulties,mods,kb,buildTabs,enemies,tech,cards,skills,perks,stance,
 landscapes,generateMap,budget,rivals,doctrines,strongpoints,redSites,redTroops,arenaFor,covered,enemyName,enemyIcon,armory,activate,warp,specialities,eliteUnits,mapFor,checkMap,serializeMap,parseMap,nav,paths,network,powered,linkRadius,building,busy,pop,price,errorAt,deploy,moveB,toggleGate,resell,upgradeCost,upgrade,repair,research,
 producer,trainErr,train,cancelJob,order,assign,miningWeight,liveUnit,game,wave,launch,objectives,progress,sideGoal,stars,take,cast,range,firepower,tick,meta,validate,reward};
 if(typeof module!=='undefined'&&module.exports)module.exports=api;
 else root.RiftSim=api
})(globalThis);

