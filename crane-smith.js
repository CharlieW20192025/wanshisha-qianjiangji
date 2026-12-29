/* 万锻阁. The simulation snapshots a build at departure. Item rolls use a
 * separate stream, so opening a reward never changes the next enemy pattern. */
(function(root,factory){
  'use strict';
  const api=factory();
  if(typeof module==='object'&&module.exports)module.exports=api;
  else root.CraneSmith=api;
})(globalThis,function(){
'use strict';
const arr=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)), clamp=(x,l,h)=>Math.min(h,Math.max(x,l));
const int=(x,h=1e9,l=0,def=0)=>Number.isSafeInteger(x)&&x>=l&&x<=h?x:def;
const vec=(v,n,h=1e9)=>arr(n,i=>int(v?.[i],h));
const list=x=>Array.isArray(x)?x:[];
const copy=x=>JSON.parse(JSON.stringify(x));
const words=t=>t.split(' ');
const slots=words('兵刃 副手 发冠 胸甲 护肩 护腕 腰封 战靴 项坠 左戒 右戒 命灯');
const types=words('素铁 青锋 灵品 玄品 天工 绝世 神铸');
const colors=words('#d1dfde #84e7bb #87cbff #d3adff #ffb45c #ffe587 #ff93aa');
const materials=words('玄铁 丹火 星髓');
const CAP=360, RESERVE=72, MAX=100;
const ev=words('招架 极闪 破势 绝技 唤影 易位 合璧 收线 终式 击杀 受击 追锋');
const hint=words('招架成功 极限闪避 打破敌人架势 施放绝技 唤出影子 与影子换位 与影子合击 收起灯线 终式有效命中 击败敌人 承受一次伤害 普攻累计六次命中');
const events=words('parry evade break art echo swap link thread fin kill wound chain');
// Maximum value at item level 100, unit, build cap. Every key has a
// corresponding combat consumer, including positional and timing effects.
const A=[
 ['life','气血上限',32,'',220],['force','全伤',8,'%',60],['bulk','护甲减伤',4,'%',28],
 ['start','开场气',12,'',65],['crush','削势',15,'%',110],['step','移速',5,'%',24],
 ['crit','会心率',8,'%',55],['burst','会心追加',22,'%',135],['near','近身伤害',17,'%',100],
 ['middle','中距伤害',15,'%',90],['far','远距伤害',12,'%',72],['fin','终式伤害',19,'%',106],
 ['basic','普攻伤害',12,'%',78],['art','绝技伤害',22,'%',130],['shade','影子伤害',27,'%',155],
 ['back','绕背伤害',26,'%',135],['counter','弹反伤害',35,'%',230],['thread','灯线伤害',31,'%',176],
 ['return','反矢伤害',42,'%',250],['burn','灼烧伤害',54,'%',300],['broken','破势追击',26,'%',145],
 ['first','对满血敌人',28,'%',145],['last','对残血敌人',18,'%',100],['lord','对守将伤害',13,'%',80],
 ['mob','对杂兵伤害',19,'%',116],['elite','对精锐伤害',22,'%',124],['rage','低血增伤',27,'%',165],
 ['pure','满血增伤',17,'%',102],['rush','闪后增伤',21,'%',109],['after','架后增伤',22,'%',116],
 ['together','有影增伤',19,'%',106],['series','连击增伤',15,'%',87],['hot','对燃敌增伤',17,'%',100],
 ['ice','对缓敌增伤',19,'%',111],['bleed','对破甲增伤',25,'%',143],['brace','强敌减伤',5,'%',27],
 ['bolt','飞矢减伤',9,'%',45],['melee','近身减伤',6,'%',35],['safe','濒危减伤',9,'%',45],
 ['ward','入场护盾',14,'',74],['shell','架后护盾',6,'',28],['dash','闪身回转',7,'%',35],
 ['guard','招架延长',2,'帧',9],['breath','架后回气',7,'',32],['dodge','极闪回复',5,'',22],
 ['recover','破势回血',5,'',22],['medicine','过节回血',8,'',36],['ink','普攻蓄墨',2,'',8],
 ['spirit','终式回气',5,'',26],['echoQi','唤影回气',10,'',48],['refund','绝技返气',7,'',26],
 ['travel','收线回转',10,'%',46],['heavy','破势延长',8,'帧',35],['repulse','招架削势',32,'%',184],
 ['tip','兵锋伤害',22,'%',116],['up','收线回血',6,'',27],['swirl','易位护盾',16,'',62],
 ['flare','追锋削势',34,'%',180],['lock','绝技削势',26,'%',160],['gem','器技伤害',19,'%',120]
];
const index=Object.fromEntries(A.map((a,i)=>[a[0],i]));
const statNotes={
 near:'与目标相距不超过 135',middle:'距离 136 至 260',far:'距离超过 260',back:'从目标背后命中',crit:'基础会心额外伤害为 50%',burst:'只在会心命中时生效',last:'敌人剩余气血低于 35%',rage:'自身气血不超过 40%',safe:'自身气血不超过 35%',first:'敌人气血全满时',after:'招架成功后 2 秒',rush:'闪身后 1.5 秒',series:'连击达到 6 次',bleed:'敌人受到架势崩解或被破印',tip:'枪尖或其他武器的终式',flare:'每第 6 次有效普攻',gem:'器铭、套装、契谱和绝世器物触发的攻击',ward:'每节开始时生效，护盾最多吸收 100 点伤害',melee:'攻击来源与自己距离不超过 150',elite:'精锐或各地头目',recover:'每次打破架势时恢复',medicine:'只在过关进入下一节时触发',up:'灯线实际命中敌人时触发',thread:'仅在有命灯的战役或试炼中触发'
};
function statText(i){const a=A[i];return (statNotes[a[0]]||a[1])+' · 上限 '+a[4]+a[3]}
const schools=[
 ['听澜','潮刃 碧扇 珠冠 鳞衣 浪肩 贝腕 龙带 巡靴 沧佩 澜戒 珠环 渔灯',16,0,0,0],
 ['飞霜','雪刀 霜翎 银簪 鹤氅 雪翼 寒铁 霜绦 飞履 琼珞 冰戒 月指 雪盏',28,1,1,1],
 ['破岳','重锋 铁扇 金盔 磐甲 山铠 重腕 虎带 铁履 岩坠 岳戒 玉衡 岩灯',4,2,2,2],
 ['赤冶','焰刃 朱扇 焰冠 火绫 狮吞 赤镯 金銙 踏火 赤心 炉戒 血玉 业灯',13,3,3,3],
 ['镜湖','双弧 分水 云髻 镜袍 夜羽 光镯 照影 夜履 月镜 银镜 星环 魂灯',14,6,4,4],
 ['逐鹿','奔雷 劲风 猎冠 风衣 翎肩 猎腕 鸣带 疾靴 铃佩 角戒 逐日 狩灯',11,8,5,5],
 ['天机','龙雀 天罗 莲冠 青衣 蝶肩 七扣 铜绦 踏星 司南 玑戒 北斗 衡灯',6,11,6,6],
 ['夜渡','乌锋 骨扇 鸦冠 玄甲 藏锋 玄腕 渡带 鬼履 骨符 墨戒 乌环 明灯',17,7,7,7]
].map(([name,t,stat,event,act],id)=>({id,name,base:words(t),stat,event,act}));
const implicit=[1,4,3,0,2,6,39,5,7,12,13,47];
const jade=words('朱榴 金晶 碧海 月华 紫曜 青玉 冰棱 焰菊 苍泪 莲心 墨石 日轮');
const jadeStats=[1,4,47,0,7,41,33,19,16,40,2,6];
const grades=words('碎 纯 明 玄 极');
const effects=[
 ['裂波','脚下震出一圈破势刀浪'],['留霜','在落点布下寒阵，减速并二次爆开'],
 ['落星','在最近强敌处连续落下三锤'],['流焰','向敌群扇射五道火矢并点燃近敌'],
 ['镜刃','由影子与本体交叉出剑'],['穿云','贯穿最近目标并在两侧分出剑气'],
 ['镇岳','获得护盾，把近身飞矢反弹回去'],['渡魂','回复气血和墨，在原地留下延迟莲爆'],
 ['回风','补一次闪身，发出背向风刃'],['引雷','沿三名近敌依次传递雷击'],
 ['环斩','沿自身前后左右连斩四次'],['封穴','短暂定住近身杂兵，猛削守将架势']
];
const marks=[
 '潮生 回潮 照骨 鸣壁','踏雪 流风 遗火 逐电','山崩 问鼎 破竹 困龙','赤轮 焚书 炎翼 极昼',
 '并蒂 惊梦 画魂 同袍','千里 移星 渡影 换月','连璧 鸳鸯 双星 共生','断河 浮桥 云帆 系舟',
 '惊蛰 九重 霹雳 斩魄','送葬 藏锋 息火 饮马','逆鳞 返照 碎甲 金汤','追月 七杀 流光 绝弦'
];
const aspectActs=[[0,6,9,11],[1,8,3,9],[2,10,5,11],[3,2,5,10],[4,1,7,6],[8,9,0,4],[4,5,2,7],[5,6,3,7],[0,2,9,11],[10,6,3,7],[0,1,10,6],[5,11,8,9]];
const aspects=marks.flatMap((t,event)=>words(t).map((name,i)=>({name,event,act:aspectActs[event][i],cool:[108,132,142,126][i]})));
// Each relic has two linked actions, a dedicated source and a tactical condition.
const treasure=[
 ['渔火不眠',11,0,7,3,0],['孤舟横',1,7,5,6,1],['照水刀',0,8,0,9,2],['浪里白',3,10,6,0,3],['无归客',9,5,4,8,4],['海上明月',8,6,2,7,5],
 ['竹枝词',5,11,5,11,1],['松下听雨',2,0,1,4,2],['叶底藏锋',0,1,8,5,3],['燕还巢',7,5,7,1,4],['不系风',4,8,9,8,5],['空谷回音',10,4,4,10,0],
 ['金错刀',0,2,10,0,2],['关山月',8,3,2,9,3],['黄沙百战',3,10,6,11,4],['无名碑',11,9,7,2,5],['逐日弦',1,8,5,3,0],['铁马冰河',6,1,1,6,1],
 ['双生瞳',9,6,4,4,3],['水中影',8,5,4,0,4],['雪满庭',2,7,1,9,5],['一线天光',1,0,5,8,0],['湖心亭',3,2,6,7,1],['长夜镜',11,4,1,2,2],
 ['百炼心',3,2,3,0,4],['落日烬',10,9,3,10,5],['不熄炉',11,3,3,3,0],['破军令',4,8,2,11,1],['钟声迟',5,0,11,2,2],['熔金索',6,7,9,3,3],
 ['问天尺',0,11,9,5,5],['无量冠',2,4,6,4,0],['云外步',7,1,10,9,1],['河图断简',1,5,11,4,2],['万星盘',8,3,9,2,3],['人间灯火',11,6,7,3,4]
].map(([name,slot,event,first,second,rule],id)=>({id,name,slot,event,first,second,rule,region:Math.floor(id/6),myth:id%6===5}));
const conditions=words('下次普攻必会心 下次受击减半 追加12点气 使近敌缓速两秒 下次闪身不耗次数 追加20点墨');
const sets=schools.map((f,i)=>({two:[53,41,52,58,30,54,7,51][i],four:f.act,six:[9,8,11,10,7,0,5,3][i]}));
const bands=words('初火 霜刃 赤雷 锁江 追魂 碎星 烬海 寒狱 天罚 无间');
const curses=[
 ['分潮','阵主打出沿旧站位交叉的两道刀浪，第二道稍迟。'],
 ['冷月','脚下冰爆后炸开外圈，先出去再回中心。'],
 ['连弩','预判旧走向射出三支快弩，可招架反射。'],
 ['锁江','两侧闭合的刀墙，在中线留一条窄缝。'],
 ['追魂','依次封住先前、当前和预计的落脚处，折返可避。'],
 ['星坠','五芒星依次坠落，最后击中中心。'],
 ['烬海','沿阵主面向连续扫过三片扇区，向后切入。'],
 ['寒狱','以阵主为心由外到内收拢三圈，贴身后穿出。'],
 ['天罚','沿斜线射出回旋箭，再沿另一条斜线落雷。'],
 ['无间','按战况轮换追魂、弩阵、霜环和碎星，追加贯通一斩。']
];
const starter=[
 ['听澜刀客','招架后震出刀浪，适合反击与贴身破势。',0,0,0],
 ['逐鹿行者','终式打出落锤，适合枪尖、弓箭和火器。',5,33,1],
 ['镜湖双影','唤影时交叉出剑，靠合璧与易位制造夹击。',4,16,11]
];
function random(seed){
 let x=seed>>>0||1;
 return n=>{x^=x<<13;x^=x>>>17;x^=x<<5;return Math.floor((x>>>0)/4294967296*n)}
}
function scale(lv){return .35+.65*lv/100}
const uid=x=>int(x,Number.MAX_SAFE_INTEGER);
const ceil=n=>Math.min(MAX,Math.max(1,Math.round(n)));
const makePool=(slot)=>[0,1,2,3,4,5,6,7,8,9,10,11,12,13,14,15,16,17,18,19,20,21,22,23,24,25,26,27,28,29,30,31,32,33,34,35,36,37,38,39,40,41,42,43,44,45,46,47,48,49,50,51,52,53,54,55,56,57,58,59].filter(i=>{
 if([0,1,4,6,7,13,14,16,17,23,41,47,59].includes(i))return true;
 if([2,3,4,6,7].includes(slot))return [2,3,5,15,26,27,28,29,35,36,37,38,39,40,42,43,44,45,46,51,52,55,56].includes(i);
 return slot>=8||![2,3,5,35,36,37,38,39,40,42,43,44,45,46,55,56].includes(i)
});
const pools=arr(12,makePool);
const affCount=q=>[1,2,3,4,4,4,5][q];
const sockets=q=>q>=4?2:q>=2?1:0;
const name=o=>o.relic>=0?treasure[o.relic].name:schools[o.family].name+'·'+schools[o.family].base[o.slot];
const stars=o=>o.aff.filter(v=>v[1]>100).length;
const rating=o=>o?o.lv+3*o.q+o.rank*2+stars(o)*4+(o.mark>=0?o.power:0)+o.stones.reduce((a,x)=>a+(x>=0?1+Math.floor(x/12):0),0)+o.extra.length*2:0;
function generate(rand,id,{slot=rand(12),family=rand(8),q=1,lv=1,mark=-1,power=1,relic=-1,bright=0}={}){
 if(relic>=0){const r=treasure[relic];slot=r.slot;q=r.myth?6:5;family=r.region;mark=-1}
 const pool=pools[slot].slice();
 const aff=arr(affCount(q),()=>[pool.splice(rand(pool.length),1)[0],rand(1000)<bright?150:55+rand(46),0]);
 if(q===6&&!aff.some(a=>a[1]>100))aff[0][1]=150;
 if(q>=3&&q<5&&mark<0)mark=rand(aspects.length);
 return {id,slot,family,q,lv:ceil(lv),aff,rank:0,stones:arr(sockets(q),()=>-1),extra:[],mark,power:mark>=0?power:0,relic,reroll:-1,rolls:0,locked:false};
}
function item(v){
 if(!v||!uid(v.id)||!slots[v.slot]||!schools[v.family]||!types[v.q]||![v.slot,v.family,v.q].every(Number.isInteger))return null;
 const relic=int(v.relic,35,0,-1);
 if(v.q>=5&&(relic<0||treasure[relic].slot!==v.slot||treasure[relic].myth!==(v.q===6))||v.q<5&&relic>=0)return null;
 const seen=new Set(),aff=[],extra=[];
 const cleanAff=(a,out)=>{
  if(!Array.isArray(a)||!Number.isInteger(a[0])||!A[a[0]]||seen.has(a[0]))return;
  seen.add(a[0]);out.push([a[0],int(a[1],150,1,55),int(a[2],3)]);
 };
 for(const a of list(v.aff).slice(0,affCount(v.q)))cleanAff(a,aff);
 if(aff.length!==affCount(v.q))return null;
 for(const a of list(v.extra).slice(0,v.q>=4?2:1))cleanAff(a,extra);
 const mark=relic<0?int(v.mark,47,0,-1):-1;
 return {id:v.id,slot:v.slot,family:v.family,q:v.q,lv:ceil(int(v.lv,100)),aff,rank:int(v.rank,12),
  stones:list(v.stones).slice(0,2).map(k=>int(k,59,0,-1)),extra,mark,power:mark<0?0:int(v.power,5,1,1),relic,reroll:int(v.reroll,aff.length-1,0,-1),rolls:int(v.rolls,9999),locked:v.locked===true}
}

function fresh(){
 return {v:1,rev:0,at:0,seed:0,serial:0,bag:[],wear:arr(12,()=>0),kits:arr(8,()=>null),gift:-1,
  mats:[32,7,1],stones:arr(60,i=>i<12?1:0),book:vec(null,48),seen:vec(null,36),pages:vec(null,96),
  glyph:arr(24,i=>+([0,1,11,12,18,20].includes(i))),runes:[-1,-1,-1,-1],
  auto:-1,focus:-1,quest:-1,layer:0,peaks:vec(null,12),bands:vec(null,10),floor:0,fortune:0,
  won:0,gained:0,spent:0,retired:0,history:[]};
}
const find=(f,id)=>id?f.bag.find(o=>o.id===id):null;
function norm(raw){
 const f=fresh();if(!raw||raw.v!==1)return f;
 f.bag=[];const have=new Map();
 for(const v of list(raw.bag).slice(0,CAP+RESERVE)){
  const o=item(v);if(!o||have.has(o.id))continue;
  have.set(o.id,o);f.bag.push(o);
 }
 const owned=a=>arr(12,i=>have.get(a?.[i])?.slot===i?a[i]:0);
 f.wear=owned(raw.wear);
 const pairs=a=>arr(4,i=>{
  const k=int(a?.[i],11,0,-1);
  return k>=0&&f.glyph[k+(i%2)*12]?k:-1
 });
 f.glyph=vec(raw.glyph,24,1);
 for(const i of [0,1,11,12,18,20])f.glyph[i]=1;
 f.runes=pairs(raw.runes);
 f.kits=arr(8,i=>{const z=raw.kits?.[i];return z&&Array.isArray(z.wear)?{wear:owned(z.wear),runes:pairs(z.runes)}:null});
 f.seed=int(raw.seed,4294967295);f.at=int(raw.at,8640000000000000);
 for(const k of ['rev','serial','won','gained','spent','retired'])f[k]=int(raw[k]);
 for(const [k,n,max] of [['mats',3,1e9],['stones',60,1e9],['book',48,5],['seen',36,1],['pages',96,1],['peaks',12,100],['bands',10,1]])f[k]=vec(raw[k],n,max);
 f.gift=int(raw.gift,2,0,-1);f.auto=int(raw.auto,2,0,-1);f.focus=int(raw.focus,11,0,-1);f.quest=int(raw.quest,35,0,-1);
 f.layer=int(raw.layer,100);f.floor=int(raw.floor,100);f.fortune=int(raw.fortune,9);
 f.history=list(raw.history).slice(0,24).filter(n=>have.has(n));
 return f;
}
function touch(f){
 f.rev=Math.min(1e9,f.rev+1);f.at=Math.max(f.at+1,Date.now());
}
// Economy and inventory are one transaction. Neither an old save nor
// repeated imports may revive dismantled items, duplicate gems or double pay.
function merge(a,b){
 a=norm(a);b=norm(b);
 const key=x=>[String(x.at).padStart(16,'0'),String(x.rev).padStart(12,'0'),String(x.seed).padStart(10,'0'),x.serial].join('/');
 const ka=key(a),kb=key(b);
 const z=ka===kb?(JSON.stringify(a)>JSON.stringify(b)?a:b):(ka>kb?a:b);
 const out={...z};
 for(const k of ['seen','pages','book','peaks','glyph','bands'])out[k]=a[k].map((v,i)=>Math.max(v,b[k][i]));
 for(const k of ['floor','won','gained','spent','retired'])out[k]=Math.max(a[k],b[k]);
 return out;
}
function ensure(f){
 if(!f.seed)f.seed=1+Math.floor(Math.random()*4294967294);
}
function roller(f,salt=0){
 ensure(f);
 f.serial++;
 return random(f.seed^Math.imul(f.serial,0x9e3779b1)^salt)
}
function nextId(f){
 let v=f.serial*4194304+(f.seed&4194303)+1;
 while(find(f,v))v++;
 return v
}
function equipList(f,wear=f.wear){return wear.map(n=>find(f,n)).filter(Boolean)}
function vals(o){
 const sq=scale(o.lv),quality=1+o.q*.07,work=1+o.rank*.038;
 const out=[],row=(i,v,b,kind,meta='')=>out.push({i,n:Math.max(1,Math.round(A[i][2]*v*b)),kind,meta});
 row(implicit[o.slot],.74*sq,quality*work,'本命');
 row(schools[o.family].stat,.50*sq,quality*work,'门派');
 for(const [i,j,k] of o.aff)row(i,j/100*sq,work+.22*k,j>100?'极词':'词缀',k?'◆'.repeat(k):'');
 for(const [i,j] of o.extra)row(i,j/100*sq,work,'淬火');
 for(const k of o.stones)if(k>=0)row(jadeStats[k%12],.22+Math.floor(k/12)*.14,1,'镶玉',jade[k%12]);
 return out;
}
const total=(a)=>a.reduce((x,y)=>x+y,0);
function build(f,wear=f.wear){
 const items=equipList(f,wear),x={},counts=vec(null,8),marks={},relics=new Set(),triggers=arr(12,()=>[]),notes=[];
 const bump=(i,n)=>{const a=A[i];x[a[0]]=Math.min(a[4],(x[a[0]]||0)+n)};
 const push=(ev,act,cool,power,name,secondary=-1,rule=-1)=>triggers[ev].push([act,cool,power,name,secondary,rule]);
 for(const o of items){
  counts[o.family]++;
  for(const a of vals(o))bump(a.i,a.n);
  if(o.mark>=0)marks[o.mark]=Math.max(marks[o.mark]||0,o.power);
  if(o.relic>=0)relics.add(o.relic)
 }
 for(const key of Object.keys(marks)){
  const m=aspects[key];
  push(m.event,m.act,m.cool,78+marks[key]*12,m.name)
 }
 for(const i of relics){
  const t=treasure[i];push(t.event,t.first,t.myth?115:159,t.myth?150:118,t.name,t.second,t.rule)
 }
 counts.forEach((n,i)=>{
  const k=schools[i],v=sets[i];
  if(n>=2)bump(v.two,A[v.two][2]);
  if(n>=4)push(k.event,v.four,92,110,k.name+'阵');
  if(n>=6)push(k.event,v.six,87,144,k.name+'诀')
 });
 const pairs=[];
 for(let i=0;i<4;i+=2){
  if(i===2&&items.length<6)break;
  const a=f.runes[i],b=f.runes[i+1];
  if(a>=0&&b>=0&&!pairs.some(t=>t[0]===a&&t[1]===b))pairs.push([a,b]);
 }
 const level=total(items.map(rating));
 return {x,counts,marks,level,count:items.length,triggers,pairs,relics:[...relics]};
}
function pressure(f,b,old){
 // Part of the long-term stat gain feeds enemy strength. Full investment
 // raises the floor without erasing the value of deliberate synergies.
 const v=old?.v||[0,0,0,0,0,0];
 const bonus=Math.min(16,Math.floor(v[0]/86+v[1]/32+v[2]/10+v[4]/150));
 const floor=Math.min(78,Math.floor(b.level/31+b.count*.6+bonus));
 const t=Math.max(floor,f.layer),u=t*.01,band=t?Math.floor((t-1)/10):-1;
 const mods=band<0?[]:[band];
 if(t>=21)mods.push((band+8)%10);
 if(t>=51)mods.push((band+6)%10);
 if(t>=81)mods.push((band+4)%10);
 return {floor,t,band,mods,hp:(1.12+3.95*u**1.35)*(1+.46*v[1]/100),
  dmg:(1.16+1.07*u+.51*u*u)*(1+.31*v[0]/120)/(1-.65*v[2]/100),
  guard:(1.09+1.75*u)*(1+.38*v[4]/100),pace:1.025+.19*u,period:Math.round(380-u*181),
  speed:1.035+.15*u};
}
function forecast(diff,t,region=0){
 const low=ceil(2+diff*4+region*4+.85*t),high=ceil(low+8+diff);
 return {low,high,bright:Math.floor(7+1.35*t+diff*6),chance:Math.min(380,44+diff*32+Math.floor(2.36*t)),myth:t>=51?Math.round(8+(t-50)*.73):0};
}
function label(t){return t?bands[Math.floor((t-1)/10)]+' · '+t+' 劫':'江湖 · 0 劫'}
const isFree=(f,o)=>o&&!o.locked&&!f.wear.includes(o.id)&&!f.kits.some(v=>v?.wear.includes(o.id));
const rawValue=o=>[2+o.q*2+o.rank+stars(o)*2,Math.floor(o.q/2)+Number(o.rank>0),Number(o.q>=5)+Number(o.q===6)*2];
const add=(a,b)=>b.forEach((x,i)=>a[i]=Math.min(1e9,a[i]+x));
const pay=(f,c)=>{if(!afford(f,c))throw Error('材料不足，通关或分解可得。');c.forEach((x,i)=>f.mats[i]-=x);f.spent+=total(c)};
const afford=(f,c)=>c.every((x,i)=>Number.isInteger(x)&&x>=0&&x<=f.mats[i]);
function salvage(f,o){
 add(f.mats,rawValue(o));f.retired++;
 for(const n of o.stones)if(n>=0)f.stones[n]++;
 if(o.mark>=0)f.book[o.mark]=Math.max(f.book[o.mark],o.power);
}
function destroy(f,ids){
 const set=new Set(ids),q=f.bag.filter(o=>set.has(o.id)&&isFree(f,o));
 if(!q.length||q.length!==set.size)throw Error('已穿戴、已锁定或方案中的器物受保护。');
 for(const o of q)salvage(f,o);
 f.bag=f.bag.filter(o=>!set.has(o.id));f.history=f.history.filter(id=>!set.has(id));
 return q.length
}
function addItem(f,o,filter=false){
 const key=o.family*12+o.slot,unseen=!f.pages[key];
 f.pages[key]=1;
 if(o.relic>=0)f.seen[o.relic]=1;
 f.gained++;
 // Capacity never destroys existing gear. Reserve 72 overflow places for
 // exalted pieces. Newly seen items bypass the normal quality filter.
 if(filter&&(f.bag.length>=CAP+RESERVE||f.bag.length>=CAP&&o.q<4&&!stars(o)||!unseen&&o.q<=f.auto&&!stars(o)&&o.mark<0)){
  salvage(f,o);return false
 }
 if(f.bag.length>=CAP+RESERVE)throw Error('库房已满，请先分解。');
 f.bag.unshift(o);f.history.unshift(o.id);f.history.length=Math.min(24,f.history.length);
 return true;
}
function spawn(f,params,salt=0,filter=false){
 const rng=roller(f,salt),o=generate(rng,nextId(f),params);
 return addItem(f,o,filter)?o:null
}
function gift(f,n){
 if(f.gift>=0||!starter[n]||!Number.isInteger(n))throw Error('出山礼已领取。');
 const [,,family,mark,slot]=starter[n];
 if(f.bag.length+4>CAP)throw Error('请先腾出 4 个库位。');
 const out=[];
 for(const [i,k] of [slot,3,7,8].entries()){
  const o=spawn(f,{slot:k,family:i<2?family:(family+i)%8,q:[3,2,2,1][i],lv:6,mark:i?-1:mark,power:1});
  if(!f.wear[k])f.wear[k]=o.id;out.push(o.id)
 }
 f.gift=n;f.book[mark]=Math.max(f.book[mark],1);
 return out
}
function regionOf(s){
 if(s.road)return s.road.area;
 return Math.min(5,Math.floor(s.stage/3)*2+Number(s.stage%3===2))
}
function reward(f,s){
 if(s.practice||s.spar121||s.mode===1||s.road?.kind===1||s.build127?.mask||s.phase!=='won'&&!s.cleared)return null;
 const win=s.phase==='won',trial=s.road?.kind===2,duel=s.road?.kind===3;
 const t=s.smith?.env.t||0,region=regionOf(s),diff=s.diff;
 const rng=roller(f,s.seed^Math.imul(s.cleared,2957));
 const normal=!trial&&(win||(s.mode===3||s.mode===6)&&s.cleared>=6||s.mode===7&&s.cleared>=8);
 const early=trial||!normal,front=early?Math.min(18,t):t;
 const band=Math.floor(t/10)-1,first=normal&&band>=0&&!f.bands[band];
 const count=s.mode===7?Math.min(16,Math.floor(s.cleared/4)+1+Number(win)*3):win?(trial?2:3+Math.min(4,Math.floor(s.cleared/3))+Number(diff>=2)+Number(t>=31)+2*Number(duel||s.mode===5)):
    s.mode===6?Math.min(10,Math.ceil(s.cleared/3)+Math.floor(s.cleared/6)):Math.min(4,Math.ceil(s.cleared/3));
 const spec=forecast(diff,front,early?0:region),before=f.mats.slice();
 const out={ids:[],auto:0,stones:[],glyph:-1,band:first?band:-1,peak:normal&&t>f.floor,at:t,region};
 if(normal){
  f.won++;f.floor=Math.max(f.floor,t);f.peaks[s.weapon]=Math.max(f.peaks[s.weapon],t);
  f.fortune=Math.min(9,f.fortune+1);
  if(first)f.bands[band]=1;
 }
 add(f.mats,[count*3+diff,normal?3+Math.floor(t/20):1,normal?1+Math.floor(t/35)+Number(first)*3:0]);
 if(win||s.cleared>1)for(let i=0;i<(normal?2+Number(t>=30)+Number(t>=70):1);i++){
  const k=rng(12)+12*Math.min(4,Math.floor((front+rng(25))/30));
  f.stones[k]++;out.stones.push(k)
 }
 if(normal){
  const missing=f.glyph.flatMap((v,i)=>v?[]:[i]);
  if(missing.length){const n=out.glyph=missing[rng(missing.length)];f.glyph[n]=1}
 }
 for(let i=0;i<count;i++){
  const h=rng(1000),bias=front*3+diff*47;
  let q=h<64+bias*.55?4:h<245+bias?3:h<610+bias*.78?2:h<913+bias*.23?1:0;
  if(!i&&normal)q=Math.max(q,front>=21||first?4:3);
  let relic=-1;
  if(!i&&normal&&(first||s.mode===7&&s.cleared>=24||f.fortune>=6||rng(1000)<spec.chance)){
   const myth=front>=51&&(first&&t>=100||rng(1000)<spec.myth);
   const pool=arr(5,k=>region*6+k),unseen=pool.filter(i=>!f.seen[i]),set=unseen.length?unseen:pool;
   relic=myth?region*6+5:set[rng(set.length)];
   const target=treasure[f.quest];
   if(target?.region===region&&target.myth===myth&&rng(100)<65)relic=target.id;
   f.fortune=0;
  }
  const o=spawn(f,{slot:f.focus>=0&&(i===1||rng(100)<30)?f.focus:rng(12),family:rng(8),lv:spec.low+rng(spec.high-spec.low+1),q,
   power:1+Math.min(4,Math.floor((front+rng(36))/24)),relic,bright:spec.bright},s.seed+i,true);
  if(o)out.ids.push(o.id);else out.auto++;
 }
 out.mats=f.mats.map((v,i)=>v-before[i]);
 touch(f);return out
}

const methods=[
 ['磨锋',[1,6,7,11,12,54]],['铁壁',[0,2,35,37,39,40]],
 ['流影',[14,30,47,49,56,59]],['断岳',[4,20,23,52,53,57]],
 ['飞身',[5,28,41,44,15,8]],['回澜',[16,18,29,42,43,45]],
 ['灯火',[17,19,32,51,55,59]],['惊雷',[13,48,50,58,21,22]]
];
function cost(action,o,f,k=0){
 switch(action){
 case 'hammer':return [4+o.rank*2,1+Math.floor(o.rank/4),Number(o.rank>=8)];
 case 'temper':return [7+5*k,2+k,0];
 case 'reroll':return [5+Math.min(o.rolls,12)*2,1,0];
 case 'etch':return [12,4,0];
 case 'socket':return [10,2,0];
 case 'raise':return [7+o.q*5,1+o.q*2,Number(o.q===3)];
 case 'cast':return [16,3,0];
 case 'relic':return treasure[k]?.myth?[100,35,16]:[55,16,6];
 case 'polish':return [6+o.rank,2,0];
 case 'unbind':return [12,3,0];
 case 'draw':return [9,2,0];
 case 'charm':return [14,4,1];
 default:return [0,0,0]
 }
}
const temperMax=o=>o.q>=4?2:1;
const craftLv=f=>ceil(8+f.floor*.92);
function options(o,k,mode=0){
 if(!o?.aff[k]||o.reroll>=0&&o.reroll!==k)return [];
 const rng=random((o.id%4294967291)^((k+1)*15077)^Math.imul(o.rolls+1,2654435761));
 const used=[...o.aff,...o.extra].map(v=>v[0]);
 const pool=pools[o.slot].filter(i=>!used.includes(i));
 const roll=()=>62+rng(39);
 return [[o.aff[k][0],roll(),o.aff[k][2]],...arr(2,()=>[pool.splice(rng(pool.length),1)[0],roll(),o.aff[k][2]])];
}
function forge(f,action,id,k=0,j=0){
 const o=find(f,id),required=(ok,msg)=>{if(!ok)throw Error(msg||'请先选择可用的器物。')};
 const valid=(n,len)=>Number.isInteger(n)&&n>=0&&n<len;
 const editsItem=!['cast','relic','combine','charm','draw'].includes(action);
 if(editsItem)required(o);
 if(editsItem&&o.locked)throw Error('已上锁，解锁后才能修改。');
 const info=cost(action,o,f,k);
 const spend=()=>pay(f,info);
 let result='';
 switch(action){
 case 'hammer':{
  required(o.rank<12,'已精锻至十二阶。');
  required(valid(k,o.aff.length),'请指定要强化的词缀。');
  spend();o.rank++;
  if(!(o.rank%4))o.aff[k][2]++;
  result='精锻至 '+o.rank+' 阶'+(o.rank%4?'':'，强化「'+A[o.aff[k][0]][1]+'」');break
 }
 case 'unbind':{
  required(o.rank>=4,'四阶后才有强化印。');required(valid(k,o.aff.length));
  spend();for(const a of o.aff)a[2]=0;
  o.aff[k][2]=Math.floor(o.rank/4);result='强化印移至「'+A[o.aff[k][0]][1]+'」';break
 }
 case 'temper':{
  required(valid(k,temperMax(o))&&k<=o.extra.length&&valid(j,methods.length));
  const used=[...o.aff,...o.extra].map(a=>a[0]);
  const pool=methods[j][1].filter(v=>!used.includes(v));
  required(pool.length,'本册词缀已占满，请换一本。');
  spend();const rng=roller(f);o.extra[k]=[pool[rng(pool.length)],65+rng(36),0];result='淬得「'+A[o.extra[k][0]][1]+'」';break
 }
 case 'reroll':{
  const a=options(o,k)[j];
  required(a&&valid(j,3)&&valid(k,o.aff.length),'只能重铸已选中的那一条词缀。');
  spend();o.reroll=k;o.aff[k]=a;o.rolls=Math.min(9999,o.rolls+1);result='重铸为「'+A[a[0]][1]+'」';break
 }
 case 'polish':{
  required(o.lv<craftLv(f),'已达到当前铸造等级。');
  spend();o.lv=Math.min(o.lv+10,craftLv(f));result='器物等级升至 '+o.lv;break
 }
 case 'raise':{
  required(o.q<4,'仅天工以下的装备可升品。');
  const rng=roller(f),pool=pools[o.slot].filter(v=>![...o.aff,...o.extra].some(a=>a[0]===v));
  spend();o.q++;
  if(o.aff.length<affCount(o.q))o.aff.push([pool[rng(pool.length)],65+rng(36),0]);
  while(o.stones.length<sockets(o.q))o.stones.push(-1);
  if(o.mark<0&&o.q>=3){o.mark=rng(48);o.power=1}
  result='升至'+types[o.q];break
 }
 case 'etch':{
  required(o.relic<0&&o.q>=2,'灵品至天工器物可铭刻。');
  required(valid(k,48)&&f.book[k]>0,'先从器物分解获取器铭。');
  required(o.mark!==k||o.power<f.book[k],'同名器铭已达到此级。');
  spend();o.mark=k;o.power=f.book[k];result='已刻入「'+aspects[k].name+'」';break
 }
 case 'socket':required(o.stones.length<2,'已达两孔。');spend();o.stones.push(-1);result='开孔完成';break;
 case 'setGem':{
  required(valid(k,o.stones.length)&&valid(j,60)&&f.stones[j]>0,'玉石不足。');
  const old=o.stones[k];if(old>=0)f.stones[old]++;o.stones[k]=j;f.stones[j]--;result='已嵌入'+jade[j%12];break
 }
 case 'takeGem':required(valid(k,o.stones.length)&&o.stones[k]>=0);f.stones[o.stones[k]]++;o.stones[k]=-1;result='玉石已收回';break;
 case 'combine':required(valid(k,48)&&f.stones[k]>=3,'同种同阶的玉石需要三枚。');f.stones[k]-=3;f.stones[k+12]++;result='合成'+grades[1+Math.floor(k/12)]+jade[k%12];break;
 case 'draw':required(valid(k,12));spend();f.stones[k]++;result='已磨制'+jade[k];break;
 case 'charm':required(valid(k,24)&&!f.glyph[k]);spend();f.glyph[k]=1;result='已拓印契文';break;
 case 'cast':case 'relic':{
  required(f.bag.length<CAP,'库房已满，请先分解。');
  const rng=roller(f);let param;
  if(action==='relic'){
   required(valid(k,36)&&f.floor>=(treasure[k].myth?60:10),'绝世器需突破十劫，神铸器需突破六十劫。');
   param={relic:k,lv:craftLv(f),bright:forecast(0,f.floor).bright};
  }else{
   required(valid(k,12)&&valid(j,8));param={slot:k,family:j,q:rng(100)<Math.min(60,9+Math.floor(f.floor/2))?4:3,
    lv:craftLv(f),power:Math.min(5,1+Math.floor(f.floor/22)),bright:forecast(0,f.floor).bright}
  }
  spend();const gear=spawn(f,param);return {id:gear.id,msg:'铸成「'+name(gear)+'」'}
 }
 default:throw Error('未识别的工序')
 }
 return {id,msg:result}
}
// All UI modifications work on a private copy. Validation or storage errors
// leave the previous inventory, costs, loadouts and current run untouched.
function adjust(src,action,id=0,k=0,j=0){
 const f=copy(src),o=find(f,id);
 if(![id,k,j].every(Number.isSafeInteger))throw Error('选项无效。');
 const inRange=(n,a,b)=>n>=a&&n<=b;
 let msg='',next=id;
 switch(action){
 case 'wear':if(!o)throw Error('器物不在库中。');f.wear[o.slot]=id;msg='已穿戴 · '+name(o);break;
 case 'off':if(!o||f.wear[o.slot]!==id)throw Error('尚未穿戴。');f.wear[o.slot]=0;msg='已卸下';break;
 case 'lock':if(!o)throw Error('器物不在库中。');o.locked=!o.locked;msg=o.locked?'已上锁':'已解锁';break;
 case 'gift':next=gift(f,k)[0];msg='已收下出山礼，空缺位置自动穿戴';break;
 case 'save':case 'load':case 'forget':{
  if(!inRange(k,0,7))throw Error('方案无效。');
  if(action==='save'){f.kits[k]={wear:f.wear.slice(),runes:f.runes.slice()};msg='方案已保存'}
  else if(action==='forget'){f.kits[k]=null;msg='已移除方案，保留所有器物'}
  else{const kit=f.kits[k];if(!kit)throw Error('此方案为空。');f.wear=kit.wear.slice();f.runes=kit.runes.slice();msg='已换上方案 '+(k+1)}
  break
 }
 case 'rune':if(!inRange(k,0,3)||!inRange(j,-1,11)||j>=0&&!f.glyph[j+k%2*12])throw Error('此契文尚未拓印。');
  f.runes[k]=j;msg='已修改契谱';break;
 case 'auto':case 'focus':case 'quest':case 'layer':{
  if(!inRange(k,action==='layer'?0:-1,({auto:2,focus:11,quest:35,layer:100})[action]))throw Error('选择无效。');
  f[action]=k;break
 }
 case 'destroy':case 'bulk':{
  if(action==='bulk'&&!inRange(k,0,3))throw Error('此品质不可批量分解。');
  const ids=action==='bulk'?scrapList(f,k).map(a=>a.id):[id];
  const before=f.mats.slice(),learn=total(f.book),n=destroy(f,ids);
  msg='分解 '+n+' 件 · '+f.mats.map((v,i)=>v>before[i]?materials[i]+' +'+(v-before[i]):'').filter(Boolean).join('　')+(total(f.book)>learn?'　器铭已收录':'');
  if(ids.includes(id))next=f.bag[0]?.id||0;break
 }
 default:{const r=forge(f,action,id,k,j);msg=r.msg;next=r.id}
 }
 touch(f);return {f,msg,id:next}
}
function scrapList(f,q){
 return f.bag.filter(o=>o.q<=q&&isFree(f,o)&&!o.rank&&!o.extra.length&&!o.stones.some(v=>v>=0)&&!stars(o)&&!o.rolls&&o.relic<0)
}
function desc(o){
 if(!o)return '';
 const v=treasure[o.relic],m=aspects[o.mark];
 return v?hint[v.event]+'时触发'+effects[v.first][0]+'与'+effects[v.second][0]+'，'+conditions[v.rule]+'。':
  m?hint[m.event]+'时'+effects[m.act][1]+'。':''
}

function bind(E){
 const {distance,angle,offset,pos,disc,lane,ring,sector,shoot,delayHit,hostile,heal,ink,qi,pop,maxDash,reflect,bound,aimAhead}=E;
 const get=(s,key)=>s.smith?.x[key]||0;
 function prep(s){
  const b=s.smith;if(!b)return;
  b.shield=get(s,'ward');b.focus=0;b.shade=0;b.half=0;b.feather=0;b.charge=[0,0];b.ready={};b.last=-200;
  b.next=Math.max(104,Math.floor(b.env.period*.56));b.wave=0;b.prev=pos(s.p);b.prev2=pos(s.p);
  b.salt=(s.seed^Math.imul(s.cleared+1,5351))>>>0||73;
  b.note='';b.noteTime=0;b.meter=0;b.sig=null;b.sealAt=61;b.opened=0;b.penalty=0;
 }
 function depart(d,s){
  if(s.smith||s.practice||s.spar121||s.mode===1||s.road?.kind===1||s.build127?.mask||!d.growth.enabled)return;
  const f=d.smith||fresh(),b=build(f);
  b.env=pressure(f,b,s.build127);b.v=1;b.procs=0;b.crits=0;b.assaults=0;b.absorbed=0;b.unsealed=0;b.missed=0;b.choice=f.layer;
  s.smith=b;
  const hp=get(s,'life');
  s.p.max+=hp;s.p.hp+=hp;qi(s,get(s,'start'));prep(s);
  if(s.road?.room?.checkpoint)s.road.room.checkpoint.qi=s.p.qi
 }
 function enemy(s,e){
  const h=s.smith?.env;if(!h||e.tempered)return;
  e.tempered=true;
  e.hp=e.max=Math.max(1,Math.round(e.hp*h.hp));
  e.poise=e.posture=Math.max(1,Math.round(e.posture*h.guard));
 }
 function ward(s,n){
  if(n>0)s.smith.shield=Math.min(100,s.smith.shield+n)
 }
 function cast(s,i,power,target){
  const p=s.p,b=s.smith,live=s.enemies.filter(e=>e.hp>0&&!e.shift&&!e.spawn);
  const near=live.sort((a,c)=>distance(a,p)-distance(c,p)),t=target?.hp>0?target:near[0]||p;
  const a=t===p?p.dir:angle(p,t),scale=power/100,pi=Math.PI;
  const hit=(z,time,base,n)=>{
   if(s.zones.length<53)delayHit(s,z,time,Math.round(base*scale),Math.round(n*scale),'smith')
  };
  const bolt=(o,dir,n,pass=false)=>{
   if(s.shots.length<64)shoot(s,o,dir,13,Math.round(n*scale),0,'smith',8,Math.round(16*scale),pass)
  };
  switch(i){
   case 0:hit(disc(p,168),4,48,77);break;
   case 1:{
    const c=t===p?p:bound(offset(p,a,Math.min(183,distance(t,p))));
    hit(disc(c,136),5,27,23);hit(disc(c,148),29,52,21);
    for(const e of live)if(distance(c,e)<151)e.slow=Math.max(112,e.slow);break
   }
   case 2:{
    const goal=near.find(e=>e.type>=6)||t;
    for(let n=0;n<3;n++)hit(disc(goal,95+n*15),6+n*10,32,47);break
   }
   case 3:
    for(let n=-2;n<=2;n++)bolt(p,a+n*.235,22);
    for(const e of live)if(distance(p,e)<222)e.burn=Math.max(e.burn,126);
    break;
   case 4:{
    const q=s.echo?E.ghostAt(s.echo):offset(t,a+pi*.5,115);
    hit(lane(p,offset(t,a,90),39),4,53,30);hit(lane(q,offset(t,angle(q,t),160),45),11,48,29);break
   }
   case 5:
    bolt(p,a,55,true);bolt(offset(p,a+pi/2,44),a-.10,19,true);bolt(offset(p,a-pi/2,44),a+.10,19,true);break;
   case 6:
    ward(s,Math.max(1,Math.round(13*scale)));for(const j of s.shots)if(!j.friendly&&distance(j,p)<184)reflect(s,j);break;
   case 7:heal(s,Math.round(6*scale));ink(s,Math.round(16*scale));hit(disc(p,152),27,48,22);break;
   case 8:p.dash=Math.min(maxDash(s),p.dash+1);hit(sector(p,p.dir+pi,219,1.32),4,58,59);break;
   case 9:for(let n=0;n<Math.min(near.length,3);n++)hit(disc(near[n],88),4+n*8,57,31);break;
   case 10:for(let n=0;n<4;n++)hit(sector(p,a+pi/2*n,179,1.02),3+n*6,38,34);break;
   case 11:
    for(const e of live)if(distance(e,p)<194&&e.type<6){e.stun=Math.max(e.stun,27);e.move=null}
    hit(disc(p,191),3,24,118);break
  }
 }
 function proc(s,event,target=null){
  const b=s.smith;if(!b||s.p.hp<=0)return;
  const p=s.p;
  switch(event){
   case 0:b.focus=120;ward(s,get(s,'shell'));qi(s,get(s,'breath'));break;
   case 1:heal(s,get(s,'dodge'));break;
   case 2:heal(s,get(s,'recover'));break;
   case 3:qi(s,get(s,'refund'));break;
   case 4:qi(s,get(s,'echoQi'));break;
   case 5:ward(s,get(s,'swirl'));break;
   case 7:if(s.road)s.road.room.cd=Math.round(s.road.room.cd*(1-get(s,'travel')/100));break;
   case 8:qi(s,get(s,'spirit'));break
  }
  const note=name=>{
   b.procs++;b.note=name;b.noteTime=64;
   if(s.tick-b.last>25){pop(s,p,name,'#ffcf84');b.last=s.tick}
  };
  const triggers=b.triggers[event];
  for(let i=0;i<triggers.length;i++){
   const [act,cd,power,name,extra,rule]=triggers[i],key=event*50+i;
   if((b.ready[key]||0)>s.tick)continue;
   b.ready[key]=s.tick+cd;note(name);cast(s,act,power,target);
   if(extra>=0)cast(s,extra,Math.round(power*.72),target);
   switch(rule){
    case 0:b.shade=1;break;
    case 1:b.half=1;break;
    case 2:qi(s,12);break;
    case 3:for(const e of s.enemies)if(distance(p,e)<=223)e.slow=Math.max(120,e.slow);break;
    case 4:b.feather=1;break;
    case 5:ink(s,20);break
   }
  }
  for(let i=0;i<b.pairs.length;i++){
   const [k,act]=b.pairs[i],key=700+i;
   if(k!==event||(b.ready[key]||0)>s.tick)continue;
   if(++b.charge[i]<2)continue;
   b.charge[i]=0;b.ready[key]=s.tick+90;
   note('契 · '+effects[act][0]);cast(s,act,98,target)
  }
 }
 function strike(s,e,source,impact,dmg,poise){
  const b=s.smith,x=b.x,p=s.p,d=distance(p,e),own=source==='basic',fin=own&&impact.fin;
  const v=k=>x[k]||0;
  let amp=v('force')+v(d<=135?'near':d<=260?'middle':'far');
  if(own)amp+=v('basic');
  if(fin)amp+=v('fin');
  if(own&&(impact.tip||s.weapon!==1&&fin))amp+=v('tip');
  if(source==='art')amp+=v('art');
  if(source==='echo')amp+=v('shade');
  if(source==='counter')amp+=v('counter');
  if(source==='thread')amp+=v('thread');
  if(source==='return')amp+=v('return');
  if(source==='burn')amp+=v('burn');
  if(source==='smith')amp+=v('gem');
  if(e.burn>0)amp+=v('hot');
  if(e.slow>0)amp+=v('ice');
  if(e.break)amp+=v('broken');
  if(e.break||e.routed121>0||e.smithOpen>0)amp+=v('bleed');
  if(v('back')&&E.delta(e.dir,angle(e,impact.origin||p))>2)amp+=v('back');
  if(e.hp===e.max)amp+=v('first');
  if(e.hp/e.max<.35)amp+=v('last');
  if(p.hp/p.max<=.4)amp+=v('rage');
  if(p.hp===p.max)amp+=v('pure');
  if(p.bonus>0)amp+=v('rush');
  if(b.focus>0)amp+=v('after');
  if(s.echo)amp+=v('together');
  if(p.streak>=6)amp+=v('series');
  if(e.elite||e.roadSkin!=null&&e.type<6)amp+=v('elite');
  amp+=v(e.type>=6?'lord':'mob');
  dmg*=1+amp*.01;
  if(e.type>=6&&b.env.t>=31){
   if(b.sig&&b.sig.owner===e.id){dmg*=.34;poise*=.41}
   else if(b.opened>0){dmg*=1.42;poise*=1.45}
   else if(b.penalty>0){dmg*=.63;poise*=.72}
  }
  poise*=1+.01*(v('crush')+(source==='counter'?v('repulse'):source==='art'?v('lock'):own&&(s.stats.hits+1)%6===0?v('flare'):0));
  if(own||source==='art'||source==='echo'||source==='thread'||source==='counter'){
   b.salt=(Math.imul(b.salt,1664525)+1013904223)>>>0;
   if(own&&b.shade||b.salt/4294967296*100<v('crit')){
    if(own)b.shade=0;
    dmg*=1.5+v('burst')*.01;b.crits++;
    if((b.critAt||0)<=s.tick){pop(s,e,'会心','#ffd87d');b.critAt=s.tick+18}
   }
  }
  return [dmg,poise]
 }
 function block(s,n,e,obj){
  const p=s.p,b=s.smith;
  n*=b.env.dmg*(b.penalty>0?1.24:1);
  n*=1-get(s,'bulk')/100;
  if(e?.type>=6)n*=1-get(s,'brace')/100;
  if(e&&distance(e,p)<=150)n*=1-get(s,'melee')/100;
  if(obj.projectile)n*=1-get(s,'bolt')/100;
  if(p.hp<=p.max*.35)n*=1-get(s,'safe')/100;
  if(b.half){n*=.5;b.half=0}
  const take=Math.min(b.shield,Math.round(n));
  if(take){b.shield-=take;b.absorbed+=take;pop(s,p,'护盾 −'+take,'#8ee9ff')}
  return Math.max(0,n-take)
 }
 function interrupt(s,e){
  if(!s.smith||!e)return;
  for(const z of s.zones)if(z.surge&&z.owner===e.id)z.cancelled=true;
 }
 function surge(s,e,k){
  const b=s.smith,p=s.p,c=pos(p),a=angle(e,c),pi=Math.PI,u=b.env.t,n=16+Math.floor(u/16);
  const name=curses[k][0],gap=s.diff===0?9:0;
  const add=(z,t,extra={})=>{
   if(s.zones.length<33)hostile(s,z,t+gap,n,e,true,name,{surge:true,...extra})
  };
  const slash=(q,a,t,w=44)=>add(lane(offset(q,a,-690),offset(q,a,690),w),t);
  const arch=(q,dir,t,turn=false)=>add(lane(q,offset(q,dir,970),25),t,{kind:'shoot',a:dir,count:3,spread:.21,speed:8.5,turn:turn?27:0});
  const pattern=k===9?[4,2,1,5][Math.floor(b.wave/Math.max(1,b.env.mods.length))%4]:k;
  switch(pattern){
   case 0:slash(b.prev2,a+.68,51);slash(c,a-.68,99);break;
   case 1:add(disc(c,119),53);add(ring(c,108,332),101);break;
   case 2:arch(pos(e),angle(e,aimAhead(p,17)),46);break;
   case 3:{
    const y=clamp(c.y,211,461);
    add(lane({x:38,y:y-134},{x:1082,y:y-134},92),65);
    add(lane({x:38,y:y+134},{x:1082,y:y+134},92),65);
    slash(c,pi/2,106,44);break
   }
   case 4:[b.prev2,c,bound(aimAhead(p,23))].forEach((q,i)=>add(disc(q,102),46+36*i));break;
   case 5:for(let i=0;i<5;i++)add(disc(offset(c,i*2*pi/5+a,145),88),49+9*i);add(disc(c,104),119);break;
   case 6:for(let i=0;i<3;i++)add(sector(e,a+(i-1)*.86,316,.62),51+39*i);break;
   case 7:add(ring(e,234,480),47);add(ring(e,116,267),88);add(disc(e,142),129);break;
   case 8:{
    const v=bound(offset(c,a+.89,388));arch(v,angle(v,c),45,true);slash(c,a-.89,96,57);break
   }
  }
  if(k===9)slash(c,a+pi*.5,159,62);
  b.wave++;b.assaults++;pop(s,e,'劫 · '+name,'#ffae77');
  E.events(s,'warning',{text:'百劫 · '+name+'　架住或破势可断招'})
 }
 // A moving player, a placed lamp or the replay of an earlier movement can
 // seal the breach. Never follow an input or shorten an existing guard cue.
 function seal(s,b){
  const e=s.enemies.find(v=>v.type>=6&&v.hp>0&&!v.shift&&!v.spawn);
  if(!e){b.sig=null;b.sealAt=Math.max(b.sealAt,s.roomTime+43);return}
  if(b.opened>0)b.opened--;
  if(b.penalty>0)b.penalty--;
  const overlap=s.road&&(s.road.room.plan||s.road.room.call||e.standardLife>0||e.duel?.window);
  if(!b.sig&&!overlap&&s.roomTime>=b.sealAt){
   const origin=angle(e,s.p),turn=((b.missed+b.unsealed+s.seed)&1)?1:-1;
   const options=[1.22,-1.22,2.3,-2.3,.78,-.78,3.14,0].map(k=>bound({...offset(e,origin+k*turn,142),r:41}));
   const spot=options.find(v=>distance(v,e)>88&&distance(v,s.p)>96&&distance(v,s.p)<380)||options.sort((x,y)=>distance(s.p,x)-distance(s.p,y))[0];
   const max=215-Math.floor((b.env.t-31)*.75);
   b.sig={x:spot.x,y:spot.y,owner:e.id,life:max,max};
   E.events(s,'warning',{text:'守将结阵 · 踏入青色「解」印'});
  }
  const a=b.sig;if(!a)return;
  const lamp=s.road?.room?.lamp;
  if(distance(a,s.p)<=51||s.echo&&distance(E.ghostAt(s.echo),a)<=51||lamp&&distance(a,lamp)<=51){
   b.unsealed++;b.sig=null;b.opened=120;b.penalty=0;b.sealAt=s.roomTime+300-Math.floor(b.env.t*.6);
   interrupt(s,e);e.move=null;e.stun=Math.max(e.stun,33);e.smithOpen=120;
   qi(s,14);ink(s,16);pop(s,e,'解阵 · 反攻','#a0ffe2');E.effect(s,'break',e,{r:43});
  }else if(--a.life<=0){
   b.missed++;b.sig=null;b.penalty=143;b.sealAt=s.roomTime+163;
   b.next=Math.min(s.roomTime+9,b.next);pop(s,e,'催阵','#ffab7d');
   const a=pos(s.p);
   for(let j=0;j<2;j++)hostile(s,j?ring(a,110,346):disc(a,117),51+j*49,19,e,true,'催阵震荡',{surge:true})
  }
 }
 function tick(s){
  const b=s.smith;
  if(b.focus>0)b.focus--;
  if(b.noteTime>0)b.noteTime--;
  for(const e of s.enemies){
   if(!e.tempered)enemy(s,e);
   if(e.smithOpen>0)e.smithOpen--
  }
  if(!b.env.t||s.road?.room?.current||s.road?.room?.edict)return;
  if(b.env.t>=31)seal(s,b);
  if(s.roomTime%22===0){b.prev2=b.prev;b.prev=pos(s.p)}
  if(s.road?.room?.plan||s.road?.room?.call||s.roomTime<b.next||s.zones.some(z=>(z.surge||z.residue)&&!z.cancelled))return;
  const available=e=>e.hp>0&&!e.spawn&&!e.break&&!e.stun&&!e.shift&&!e.duel?.window;
  const lead=s.enemies.find(e=>available(e)&&e.type>=6)||s.enemies.find(e=>available(e)&&(e.elite||e.roadSkin!=null))||s.enemies.find(available);
  if(!lead||s.zones.length>18||s.order121?.final)return;
  const mods=b.env.mods;
  surge(s,lead,mods[b.wave%mods.length]);b.next=s.roomTime+b.env.period;
 }
 function valid(s){
  const b=s.smith;if(!b)return true;
  if(!b.env||b.v!==1||!s.build127||s.mode===1||s.road?.kind===1||s.spar121||s.practice)return false;
  if(b.sig&&![b.sig.x,b.sig.y,b.sig.owner,b.sig.life,b.sig.max].every(Number.isFinite))return false;
  const h=pressure({layer:b.choice},b,s.build127);
  if(!Number.isInteger(b.level)||b.level<0||b.level>2390||!Number.isInteger(b.count)||b.count<0||b.count>12||
    !Number.isInteger(b.choice)||b.choice<0||b.choice>100||Object.keys(h).some(k=>JSON.stringify(b.env[k])!==JSON.stringify(h[k])))return false;
  if(!b.x||typeof b.x!=='object'||Object.entries(b.x).some(([k,v])=>!Number.isInteger(index[k])||!Number.isInteger(v)||v<0||v>A[index[k]][4]))return false;
  if(!Array.isArray(b.triggers)||b.triggers.length!==12||!b.triggers.every(row=>Array.isArray(row)&&row.length<=24&&row.every(v=>
    Array.isArray(v)&&v.length===6&&Number.isInteger(v[0])&&effects[v[0]]&&Number.isInteger(v[1])&&v[1]>=80&&v[1]<=180&&
    Number.isInteger(v[2])&&v[2]>=78&&v[2]<=150&&typeof v[3]==='string'&&/^[\u3400-\u9fff]{2,8}$/.test(v[3])&&
    Number.isInteger(v[4])&&v[4]>=-1&&v[4]<12&&Number.isInteger(v[5])&&v[5]>=-1&&v[5]<6)))return false;
  if(!Array.isArray(b.pairs)||b.pairs.length>2||b.pairs.some(z=>!Array.isArray(z)||z.length!==2||z.some(n=>!Number.isInteger(n)||n<0||n>11)))return false;
  return b.ready&&typeof b.ready==='object'&&Array.isArray(b.charge)&&b.charge.length===2&&Number.isFinite(b.prev?.x)&&Number.isFinite(b.prev?.y)&&Number.isFinite(b.prev2?.x)&&Number.isFinite(b.prev2?.y)&&
   [b.next,b.wave,b.shield,b.salt,b.procs,b.crits,b.assaults,b.absorbed,b.meter].every(Number.isFinite)&&b.shield>=0&&b.shield<=100
 }
 return {get,prep,depart,enemy,proc,cast,strike,block,tick,interrupt,surge,valid}
}
return {slots,types,colors,materials,CAP,RESERVE,MAX,ev,events,hint,A,index,statText,schools,implicit,jade,jadeStats,grades,effects,aspects,treasure,conditions,sets,bands,curses,starter,random,
 name,stars,rating,generate,item,fresh,norm,merge,find,equipList,vals,build,pressure,forecast,label,isFree,rawValue,afford,spawn,regionOf,reward,methods,cost,temperMax,craftLv,options,adjust,scrapList,desc,bind};
});
