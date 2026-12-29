/* 千里燃灯 · authored stages, encounter director and campaign records.
 * Pure simulation. All timers are measured in 60 Hz combat ticks. Saves hold
 * inputs and state only; content is looked up by a stable numeric ID. */
(function(root,factory){
  'use strict';
  const api=factory();
  if(typeof module==='object'&&module.exports)module.exports=api;
  else root.CraneRoad=api;
})(globalThis,function(){
'use strict';
const REGIONS=[
  ['烟汀渡','quay','潮','江水一夜倒流。归舟靠岸，船上空无一人，只剩三百盏写着姓名的灯。','你接过渡工的篙。第一盏灯亮起来时，岸边有人认出了写在背面的地址。','#7eeadf'],
  ['青篁坞','grove','风','纸上地址指向一片竹海。林里每响一次笛声，就有一条岔路从记忆中消失。','竹简上藏着驿路的拓印。离家的旅人都曾经过同一座西关。','#bbebb2'],
  ['鸣沙关','sands','沙','风从西关吹来。沙中埋着数不清的车辙，一道通往雪山，另一道回到脚下。','驼铃停息。驿簿最后写着，山顶有人在用人间的灯，换天上永不落的月。','#ffd28e'],
  ['照影湖','glacier','霜','冻湖映出的并非此刻。你看见亲手放走的船，正倒退着驶向冰下的城。','冰裂成镜。记忆涌回故里，只有铸镜人的名字仍被锁在地火中。','#b5d9ff'],
  ['赤冶城','foundry','火','城中的钟只响半声。每一口炉子都在熔化旧名，浇铸一阶通天的路。','最后一炉化成满城灯火。你把没能读出的那个名字带上了云梯。','#ffac89'],
  ['天阙台','clouds','星','云上没有昼夜。照着万家的那轮月，是一面不断吞下姓名的天镜。','天镜映出一条水路。船在河上等你，而岸上那一排灯，终于有了等的人。','#ffe9b4']
].map(([name,art,weather,opening,closure,color],id)=>({id,name,art,weather,opening,closure,color}));
const CAPTAINS=[
 ['引潮客','潮刃回旋','近身横扫后，回旋镖会倒飞。先架正面，再看身后。'],
 ['唤风使','追叶连弦','横向散射后封住站位，亮线后再折返。'],
 ['走沙傀','裂地奔雷','冲锋落点留下延时沙雷，不要跟着追。'],
 ['剪霜灵','冰花回环','冰圈与圆心交替结算，先入环，再离开。'],
 ['铸火卫','炉心震荡','正面铁盾，挥锤时地火向两翼传递。绕背或收灯破势。'],
 ['摘星使','错身斩','穿身跳斩后对原路补刀。可用灯线截住落点。']
];
const LORDS=[
 ['沉舟将','封江令','双钩收潮','八面归舟','先横穿锁链，回钩时招架。看清水道缺口再动。'],
 ['听篁君','风过竹隙','折枝连矢','万叶同归','别顺着扇形后退。横移切过箭道，留闪身穿过第二排。'],
 ['金砂王','地龙翻身','飞沙缚马','孤城陷落','冲刺留雷，错开足迹。沙墙合拢时进青圈。'],
 ['白露仙','碎镜','逐月冰轮','千湖映雪','脚下先结霜，再向外碎裂。隔一拍回到旧落点。'],
 ['铜心侯','震炉锤','铁索封街','天地同炉','先离锤心，再绕到它身后。看准双排火缝交替的节拍。'],
 ['司夜人','裁星','倒转星河','众影同天','它会借走你的影谱。弹反敌影后，把灯线拉过它的本体。']
];
const OBJECTIVES={
 b:['破围','扫清全部敌军，击破带金环的阵主可打断敌阵。','剿'],
 l:['燃灯','依次走入亮起的灯座。影子也能点灯。','燃'],
 a:['护渡','跟住船边的青圈。清理船头伏兵，护送它到达终点。','渡'],
 g:['守灯','守至漏尽。敌人近灯会消耗灯火，站进青圈修复。','守'],
 p:['双生阵','在一侧青圈放灯，自己走到另一侧。两边同时亮起方能破阵。','双'],
 o:['取薪','取走金色火种，送回中央灯台。可先清理拦路人。','薪'],
 q:['猎旗','优先击倒头顶带「令」的旗手。击倒旗手，余军溃散。','猎'],
 w:['过潮','穿过连续天险，按次序跑到亮起的落脚点。','潮'],
 d:['斩锁','用攻击击碎灯锁，或拉灯线穿过灯锁后收线。','锁'],
 f:['牵丝','按灯留下一盏灯，绕到铜钱另一侧，把铜钱夹在两端之间，亮起后再按灯。','线'],
 v:['还矢','金弩塔会依次放箭。看亮条，用架或灯线把金矢弹回。','矢'],
 c:['夺台','在金台青圈内蓄满进度。清掉圈内敌人，留灯或影子也能占台。','台'],
 x:['追萤','追上飞萤，或用灯线拦截。飞萤碰壁会折返，身后会留下危险的光斑。','萤'],
 t:['同命','双将共命。击倒一人后七秒内再倒另一人，或用灯线一次穿过两人切断命线。','命'],
 k:['决战','守将会两度变招。拉灯线穿过守将再收线，能重创架势。','将']
};
const TASKS=Object.keys(OBJECTIVES).filter(k=>k!=='k');
// A chapter always contains four encounters. The two middle encounters are
// decided at the first camp. Keep the objective alphabet of old share codes
// frozen; the new rules require the campaign's own checkpoint structure.
Object.assign(OBJECTIVES,{
 h:['引雷','走进铜柱旁的金圈引雷，看到紫圈就撤。雷落时也会重创附近的敌人。','雷'],
 y:['诱弩','站到盾靶背后，让弩台、盾靶和自己连成一线。射线变紫后横移。','弩'],
 z:['穿门','靠近亮起的石门，向门心闪身。穿门可补回一次闪身并震开敌人。','门'],
 j:['听潮','退潮时进入青圈。钟响那一刻留在圈内才算守住，下一处落点会提前出现。','潮'],
 n:['夺烽','依次抢在守军前踩灭火台。守军靠近会重新点燃，先清敌或留灯压住。','烽'],
 u:['截骑','在驿使冲出对岸前截杀。迎面拦路、在路上留灯或打破架势都能令其停步。','骑']
});
// chapter, scene, first room, rescue / raid route, companion, seal attack,
// narrative, visual accent. The return journey traverses the same river in
// reverse, but has its own patrols, command patterns and objectives.
const TIDES=[
 ['断缆津',0,'b','hl','qz',2,'截江索','逆水漂回的空船上，十二盏灯还亮着。第一根缆绳系在水下。','#75e2db'],
 ['风过廊',1,'z','an','yt',5,'竹叶扇','风里夹着半截哨声。有人在竹桥另一头，替你引开巡夜的弓手。','#b6e098'],
 ['沉沙驿',2,'u','og','hd',4,'沙埋关','错投的急信写着同一个时辰，昨夜三更。驿马却从明日而来。','#ffd084'],
 ['寒灯屿',3,'j','px','uy',1,'重镜照','冰下那排倒影晚了一拍。镜中人敲响的，是沉船的求救钟。','#a9daff'],
 ['铸潮坊',4,'n','ah','zt',0,'风箱火','炉工把自己的名牌熔成船钉。风箱再开一次，渡船就能下水。','#ff9972'],
 ['坠星桥',5,'y','cj','nu',3,'星盘错','云桥断了。你数清灯下的人，船上比出发时多出六道影子。','#fbd7a0'],
 ['望夜阶',5,'t','zu','yj',2,'断宿','天阙的守将交出名册。纸背站着曾代人赴死的夜巡，执黑印拦住归路。','#e4c2ff'],
 ['逆火渠',4,'h','xn','ug',5,'熔城','江心的灰烬重新燃起。水匠敲开废炉，想从铜水下救出最后一只船。','#ff9269'],
 ['沉镜庭',3,'z','jo','ny',0,'月蚀','水镜只肯送走一半旅人。你带两队人分头过桥，在薄冰上交换灯火。','#a5eaff'],
 ['埋骨城',2,'n','au','zh',3,'千骑合围','驿卒仍在等那封信。城外响起马蹄声，四座门闩正一根根落下。','#ffc96b'],
 ['无声涧',1,'j','hg','ut',4,'回风谷','林中再没有哨声。每走七步，绑在桅杆上的旧铃会自己响起。','#a2eac5'],
 ['归舟口',0,'u','yn','jz',1,'万川归海','岸边的人点起一长排灯。最后一道黑影立在舟头，手里的篙和你的一模一样。','#ffdfa3']
].map(([name,area,entry,rescue,raid,rival,art,text,color],rank)=>({
 name,area,entry,rescue,raid,rival,art,text,color,rank,
 lord:rank<6?LORDS[area][0]:['无昼使','焚渠监','折月姬','埋骨将','哑笛客','渡夜人'][rank-6],
 hint:['横穿水道，再避开旧落点','穿过扇间空隙，提防回箭','向缺口移动，再躲落沙','先离开旧脚印，再折回冰心','贴近炉心躲外环，随后撤离','从交叉的星轨之间穿过',
       '沿星轨斜切，离开第二次落点','穿过交替火门，再回到中线','离开外环，沿月缺突入','从骑阵间隙穿过，再横移避追兵','离开风眼，再逆着回旋方向走','先看水道，再依次躲开旧脚印和回潮'][rank]
}));
// Three decisions that survive the rest of this voyage. The default seal
// in each pair is usable without an extra tap. Only the route mask persists.
// One specialist per squad. The badge, counter and attack come from the
// same role, even when the escort changes from one shore to the other.
const PATROLS=[
 ['击鼓使','鼓','#ffbb76','鼓震覆盖外环。贴近出手或用灯线断鼓，放任鼓响会催动同伴。'],
 ['穿鳞弩','弩','#b2e7fd','横移躲第一轮，随后从两侧斜射。退到双线交点外再反击。'],
 ['剪烛客','烛','#f5b5fe','优先扑向你留下的灯。架住扑击，或避开它折返的紫线。'],
 ['照潮卫','镜','#99f3d5','举镜时回敬远击。绕到背后、贴近打碎镜面，或以灯线穿镜。']
];
const patrolAt=rank=>[0,1,2,3,2,1,3,0,2,1,0,3][rank%12];

const SIGILS=[
 [['归雁','极闪留羽','离开再拾羽，补一闪','极限闪身时留下羽印，离开后在三秒内折返拾取，补一次闪身。'],
  ['破浪','架招生刃','踏入刃印，斩周围','架住敌招后在前方留下刃印，两秒半内踏入，斩击周围敌人并重创架势。']],
 [['长明','灯熄留影','余光能抢滩、镇烽','收灯后余光留守三秒，可替你抢滩、守住火台，附近敌兵也会减速。'],
  ['回澜','灯线折返','沿原路再斩一击','收灯后半秒，灯线沿原路再斩一击。可引敌穿过旧灯线。']],
 [['生息','不漏一印','抢滩全中，回气血','一轮抢滩全部成功，回复 12% 气血，补满闪身次数。'],
  ['惊涛','截断潮令','反击守将，返飞矢','踩破或用灯线截断潮令，向守将追加一击，周围敌矢也会折返。']]
];
const isTideSeal=s=>s.mode===7&&s.phase==='pick'&&s.cleared>0&&s.cleared<48&&s.cleared%12===0;
function chooseSeal(s,side){
 if(!isTideSeal(s)||!integer(side,1))return false;
 const v=s.road.voyage,bit=1<<(s.cleared/12-1);
 v.signs=side?v.signs|bit:v.signs&~bit;
 return true;
}
function sealAt(s,index){
 return s.mode===7&&s.cleared>=(index+1)*12?(s.road.voyage.signs>>index)&1:-1;
}

const tideKey='hyzjnu';
const tidePath=b=>TIDES.map((c,i)=>c.entry+(b?.[i]===1?c.raid:c.rescue)+'k').join('');
const tideLeg=index=>{
 const rank=Math.floor(index/4),turn=index%4,chapter=TIDES[rank],boss=turn===3;
 return {rank,turn,depth:index,part:boss?2:turn===0?0:1,area:chapter.area,rival:chapter.rival,boss,
   cycle:Math.floor(rank/6),echo:rank>=6?TIDES[rank-1].area:-1,
   hp:1.14+index*.037,guard:1.08+index*.026,damage:1.02+index*.022,
   pace:1.04+Math.min(.5,index*.015),speed:1.03+Math.min(.23,index*.0065),
   lordHP:2510+rank*491+Math.max(0,rank-5)*213,lordGuard:279+rank*39};
};
const isTideFork=s=>s.mode===7&&s.phase==='pick'&&s.cleared%4===1;
function chooseTide(s,path){
 if(!isTideFork(s)||!integer(path,1))return false;
 s.road.voyage.routes[Math.floor(s.cleared/4)]=path;
 s.road.steps=tidePath(s.road.voyage.routes);
 return true;
}
function orderName(r){
 const L=r.room.leg;
 return L?.turn!=null?TIDES[L.rank].lord:LORDS[r.area][0]
}
function tideText(s){
 const q=s.road.room,o=q.objs[q.n];
 if(q.m==='h')return q.armed?'离开落雷':'靠近铜柱';
 if(q.m==='y')return q.armed?'横移避弩':'站到盾后';
 if(q.m==='z')return '闪入金门';
 if(q.m==='j')return '钟响守青圈';
 if(q.m==='n')return '扑灭火台';
 if(q.m==='u')return q.runner?'截住驿使':s.enemies.some(e=>e.hp>0)?'清除护卫':'准备截骑';
 return '';
}

const RUNES=[
 ['流萤','收线命中敌人，回复 5 点气血。','回春'],
 ['折柳','收线沿途的敌人减速 3 秒，站在灯边的敌人也会减速。','留客'],
 ['鸣镝','收线后向最近的敌人射出三枚追矢。','追矢'],
 ['霜华','收线时原地凝成冰环，延迟震击。','冰环'],
 ['地火','灯线点燃命中的敌人，在灯脚留下焰爆。','灼烧'],
 ['星轨','收线时，影子也向旧灯脚斩出第二道灯线。无影时回复 25 墨。','合影']
];
const GIFTS=[
 ['渡灯','灯线冷却缩短约三成。'],['踏浪','每次收线命中至少一敌，补回一次闪身。'],
 ['回声','灯线命中时额外回 16 墨。'],['长明','灯线延长 4 秒，收线伤害随距离提高。'],
 ['离火','收线会在两端各爆开一枚火种。'],['护心','每小节首次受到的伤害减半。'],
 ['穿花','极限闪避时立刻刷新系灯。'],['镜台','击中两名以上敌人，额外回复 18 气。'],
 ['归途','达成目标后多回 14 点气血。'],['缚虎','灯线削势提高 70%，更易打断守将。']
];
const LAWS=[
 ['平潮','沿用所选难度，补给正常。'],
 ['流火','站定太久，脚下将出现火圈。'],
 ['双影','镜影每隔一段时间复演你的招式。'],
 ['夜航','敌人射出的飞矢在场边折返一次。'],
 ['雷鸣','每次收线都落下天雷，先炸敌，再炸你原来的位置。'],
 ['背水','每节结束不自动回血。收线命中可另回 7 点。'],
 ['急行','敌我移速提升。每次极闪额外回气 18。']
];
// Codes describe complete encounters, not cosmetic labels. Branches 2 and 3
// both reach the fourth stop. Finishing both changes the chapter duel.
const script=[
 ['系缆人','lfbvc','渡头只剩一根断缆。把灯搁在岸上，牵着灯线把铜钱穿起来。','渡工从雾里递来一张缺了一角的船票。',0],
 ['柳湾夜市','boxat','鱼贩把未熄的炭火拢在一起。赶在渡船开走前，把火种送上灯台。','船底刻着一道斜线。渡工说，这是旧时领航的暗记。',1],
 ['横塘雨','cldvq','拦江的锁上挂着一排木牌。领头人手上的旗，和船票一样缺了一角。','你捡起半张纸。上面画着一艘把客人送往上游的船。',2],
 ['十里芦花','axpbcl','渡船挤进芦苇荡。两座水闸相距太远，你得让自己的灯替你守住一边。','闸门开了。水面浮出一个刻着姓名的木箱。',2],
 ['熄灯渡口','wvgotb','岸边的灯次第熄灭。留下一盏，把散落的炭火捡回来。','渡工指向暗处。那艘原本沉在江底的船升起来了。',1],
 ['江心旧债','qacftvk','沉舟将肩上扛着生锈的船锚。他要你交出三百盏灯，抵过江的债。','你撬开船锚。锚心里藏着一支竹笛，吹的是送别曲。',0],
 ['青枝引','lxbwcp','只有被灯照过的石阶才是真的。林里的人请你别跟着笛声走。','最后一阶露出两行旧脚印。其中一行小得像个孩子。',3],
 ['无字茶摊','ocdvtbg','茶博士每天煮两壶水，等一个想不起名字的人。灶下有引路的火。','炉灰里翻出一封未寄出的家书。',1],
 ['风中校场','qfcwxtb','竹人学会了旅人的步法。追出操纵它们的旗手，别被自己的脚步骗了。','一个小木人跌出阵外。它的手心画着给家人报平安的记号。',5],
 ['七曲桥','cavptqw','溪水把桥分成两半。人在此岸，灯在彼岸，等桥上的竹节一齐响。','过了桥，山路终于接回原来的方向。',4],
 ['归巢铃','dpxogtl','鸟巢下面埋着驿站的铃铛。敲开锁，把灯火送到高处。','风停了。林里的叶子全部朝西。',3],
 ['听篁楼','wvfbcqtk','听篁君不肯归还那些路。她说，若是没有归途，便也不必道别。','笛音散成了千万片青叶。每片叶子都写着一个未寄出的落款。',1],
 ['西去驼铃','wcqxato','追上丢了火把的商队。灯会指出沙里真正的脚印。','商队里没有货。车上堆的是被磨去字迹的门牌。',2],
 ['井底星','xgcoptq','沙井底下有一块月影。守住绞盘，等提水的绳子摇回来。','井水里浮起城关的倒影，城门上刻着今日的日期。',4],
 ['碎金道','qtvdxfb','运沙人带走了驿站铜铃。截断他们的绳索，再拦下最后一面旗。','一排暗哨埋伏在城外。铜铃一响，他们向两边让开。',0],
 ['旧日商栈','lcbxaptw','栈门一开，房间里的风沙便扑面而来。送最后一队旅客离开。','账上有一笔奇怪的运费。收取的不是钱，是一个人童年的夏天。',1],
 ['白骨烽','fcotqxgd','天黑前要让烽火再亮一次。铁骑逼近时，别离灯台太远。','狼烟升起。沙中一尊巨像拄着长戟站起身来。',2],
 ['玉门无关','avwxbpck','金砂王把城门搬进了风里。追上他之前，脚下总得留一段退路。','石像跪下，露出嵌在胸口的驿簿。',2],
 ['白露初临','ltwvbocd','结冰之前有船走过这里。沿灯迹找过去，把船上的旧火取回来。','冰下面亮起了十年前的灯会。',3],
 ['冰镜廊','pxqcdvf','走廊的镜子里，你比自己慢了一息。试试借这点时间同时踏亮两端。','镜中的你先一步转身，指着北方。',5],
 ['候鸟湾','gvaxqclo','雁群还在湖上盘旋。岸上少了一盏能让它们认出家的灯。','雁终于落下来。翅下夹着一封没有收件人的信。',1],
 ['隔世船','ocfwtxpa','湖里驶出了一艘空船。将旧火送到中央，再护送它渡过镜面。','十年前的乘客，和今晚失踪的人，坐的是同一艘船。',0],
 ['碎月湾','dcbxgwqt','有人要把整座湖封死。打碎冰锁，守住唯一透进月光的缝隙。','你在水下看见一双正在铸镜的手。',4],
 ['雪尽亭','lxdtfcwk','白露仙把一湖旧日推到你面前。她要你替所有人挑出最不想忘的一天。','你把灯放平。每一面碎镜都照着不同的一天。',3],
 ['千锤路','bxqvatdo','城门是用钟声打开的。顺着半声钟响，找回沉在矿车里的火种。','铁轨尽头的孩子把你的名字写进了一块铁。',4],
 ['无烟炉','gfcqxpbt','炉工们被困在旧窑里。压住两侧机簧，别让风箱再合上。','铁门弹开。炉工告诉你怎样让铸镜人松开手。',2],
 ['百械街','otdcwqav','一街机关在同一刻醒了。把引火放进铸灯炉，推车走过长街。','桥下的废铁堆忽然响起数百个人说话的声音。',0],
 ['鸣钟台','pxtbcfgl','两座钟要在同一刻响。用一盏灯压住钟脚，把铸钟人的信号送出去。','炉口的火暗了片刻。有人在里面回应你。',4],
 ['逆火长廊','wacoxqdtb','向前的路不断烧毁。护住车，抢回火种，再把最后几枚铁锁撬开。','炉心露出一条窄缝，仅够一个人进去。',3],
 ['铜雀炉心','gcpdtvfxk','铜心侯守着最后一炉姓名。他不肯停锤，因为停下就再也听不见妻子的声音。','你把那块写着名字的铁交给了他。他第一次敲出了完整的钟声。',4],
 ['云梯','lxwactqvp','踏上天梯，石阶会依次散去。只有两人同时落脚的地方，才不会消失。','云雾散开。天上的街市和渡口一模一样。',1],
 ['星海故人','qctxbfvod','旧日的敌手都化作纸人，替你挡在天镜前。找出拿着真令旗的那一个。','纸人一一散去。天空多了六处星点。',5],
 ['司灯署','ovpgtclxa','空架上挂着空白的灯牌。点亮每一盏，再把它们送回人间。','柜子最深处写着一条禁令，司灯者永不得有名。',0],
 ['星坠长街','wcdxqptbg','天镜倾斜，街市落进夜空。留住最后一块完整的地面。','碎片里映出渡工年轻时的脸。',3],
 ['照夜千阶','fvatocbxwp','走到这一步，所有人都在叫你回头。沿着灯线望一眼，再向前。','云梯上只剩一盏没写名字的灯。你知道该把它交给谁了。',2],
 ['天镜归河','qcwgtpvxfk','司夜人取下斗笠。渡工说，他已送别太多人，今夜想让整条河永远停在月下。','你握紧船票，把它放进最后一盏灯里。',5]
];
const MISSIONS=script.map(([name,steps,story,after,rival],id)=>({id,name,steps,story,after,rival,area:Math.floor(id/6),node:id%6}));


const WEATHERS=[
 ['逆潮','潮水横扫整条江面。上下换道，或在浪头合拢时招架。'],
 ['竹风','行道上刮起交叉的叶风。切到两条斜线之间。'],
 ['流沙','沙城只留一扇门。赶在沙墙合拢前进入中间的缺口。'],
 ['落霜','霜花会记住之前的脚印。继续移动，别沿原路折返。'],
 ['炉脉','炉火沿铸槽依次喷出。过第一道以后，回到熄灭的槽。'],
 ['碎星','星光按次序从内向外炸开。等星心炸完，再向里靠。']
];
const SIGN=['零','一','二','三','四','五','六','七','八','九','十','十一','十二'];
const ALL=[...TASKS,'k'];
const IDLE=['回到地图，可从本节开始前的选择继续。','重整行装，章节记录会保留。'];
const integer=(n,max)=>Number.isInteger(n)&&n>=0&&n<=max;
const num=(x,cap=1e8)=>integer(x,cap)?x:0;
const make=(n,f)=>Array.from({length:n},(_,i)=>f(i));
const total=(arr)=>arr.reduce((a,x)=>a+x,0);
const bits=n=>(n&1)+(n>>1&1)+(n>>2&1);
const flags=(j,i)=>j?.stars?.[i]||0;
const beaten=(j,i)=>!!(flags(j,i)&1);
const rank=(j,i)=>bits(flags(j,i));
const count=j=>j.stars.filter(n=>n&1).length;
const lights=j=>total(j.stars.map(bits));
const bosses=j=>REGIONS.filter((_,i)=>beaten(j,i*6+5)).length;
function open(j,i){
  if(!integer(i,35))return false;
  if(!i||beaten(j,i))return true;
  const n=i%6;
  return n===3?beaten(j,i-1)||beaten(j,i-2):beaten(j,i-(n===2?2:1));
}
function next(j,from=-1){
  const want=m=>open(j,m.id)&&!beaten(j,m.id);
  if(from>=0&&(from%6===1||from%6===2)&&want(MISSIONS[from-from%6+3]))return from-from%6+3;
  return (MISSIONS.find(m=>m.id>from&&want(m))||MISSIONS.find(want))?.id??(from>=0?from:35);
}
function chapterStars(j,k){
  return total(j.stars.slice(6*k,6*k+6).map(bits));
}
function bonus(j,id){
  const k=id-id%6;
  return id%6===5?(+beaten(j,k+1))|(+beaten(j,k+2)<<1):0;
}
// Stable weeks start Monday in China. Weekly runs keep their date on resume.
function week(ms=Date.now()){return Math.floor((ms+28800000+3*86400000)/604800000)}
const baseHP=[2140,2490,2880,3260,3570,4140];
function weekly(w=week()){
  const area=(w+3)%6;
  let seed=w+771,draw=n=>((seed=(Math.imul(1664525,seed)+1013904223)>>>0)>>>8)%n;
  const pool=[...TASKS];
  const steps=make(7,()=>pool.splice(draw(pool.length),1)[0]).join('')+'k';
  return {kind:1,id:-1,area,rival:draw(6),law:1+draw(6),steps,week:w,name:'八更守夜',seed:seed||1};
}
function code(cfg){
  return 'HR-'+[cfg.area,cfg.rival,cfg.law,cfg.diff].join('')+'-'+cfg.steps.toUpperCase();
}
function decode(raw){
  const m=/^HR-([0-5])([0-5])([0-6])([0-3])-([BLAGPOQWDFVCXT]{2,7}[BLAGPOQWDFVCXTK])$/.exec(String(raw).toUpperCase().trim());
  if(!m||m[5].includes(' '))return null;
  const r={kind:2,id:-1,area:+m[1],rival:+m[2],law:+m[3],diff:+m[4],steps:m[5].toLowerCase(),name:'自制战帖'};
  r.seed=[...code(r)].reduce((n,v)=>(Math.imul(n,33)+v.charCodeAt(0))>>>0,721)||1;
  return r;
}
// In the gauntlet all six guardians are fought in sequence with one build.
function trial(){
  return {kind:3,id:-1,area:0,rival:0,law:0,steps:'kkkkkk',name:'渡劫六将',seed:670691};
}
const validSpec=r=>{
  if(!r||!integer(r.kind,3)||!integer(r.area,5)||!integer(r.rival,5)||!integer(r.law,6)||
      typeof r.steps!=='string'||r.steps.length<3||r.steps.length>10||[...r.steps].some(c=>!ALL.includes(c)))return false;
  if(!r.kind){const m=MISSIONS[r.id];return integer(r.id,35)&&r.steps===m.steps&&m.area===r.area&&m.rival===r.rival}
  if(r.kind===1){
    if(!integer(r.week,99000))return false;
    const w=weekly(r.week);
    return ['area','law','rival','steps'].every(k=>w[k]===r[k]);
  }
  return r.kind===2?!!decode(code(r)):r.steps==='kkkkkk'&&!r.law;
};
const title=r=>r.kind?['','八更守夜','自制战帖','渡劫六将'][r.kind]:MISSIONS[r.id].name;
const pace={b:32,l:18,a:42,g:45,p:26,o:30,q:26,w:24,d:26,f:28,v:27,c:32,x:26,t:33,k:76};
const allowance=r=>total([...r.steps].map(c=>pace[c]))+r.area*6;
const hitLimit=r=>r.steps.length*2+1;
function merit(s){
  if(s.phase!=='won')return 0;
  const r=s.road;
  return 1|(s.elapsed<=allowance(r)*60?2:0)|(!r.used&&r.hits<=hitLimit(r)?4:0);
}
function journal(x={},valid=()=>false){
  if(!x||typeof x!=='object')x={};
  const j={v:1,updated:num(x.updated,8640000000000000),sequence:num(x.sequence,1e9),stars:make(36,i=>{const n=num(x.stars?.[i],7);return n&1?n:0}),
    times:make(36,i=>num(x.times?.[i])),scores:make(36,i=>num(x.scores?.[i])),
    ascents:make(36,i=>num(x.ascents?.[i],4)),oaths:make(36,i=>num(x.oaths?.[i],63)),
    best:make(4,i=>num(x.best?.[i])),week:num(x.week),night:num(x.night),nightTime:num(x.nightTime),
    wins:num(x.wins),lineHits:num(x.lineHits),lines:num(x.lines),returnShots:num(x.returnShots),rescues:num(x.rescues),
    seen:num(x.seen,4095),pages:num(x.pages,63),ending:num(x.ending,3),rune:num(x.rune,5),law:num(x.law,6),
    last:num(x.last,35),edit:decode(x.edit)?code(decode(x.edit)):'HR-0000-LFBK',
    run:x.run?.road&&x.run.road.kind!==4&&valid(x.run)?x.run:null};
  if(beaten(j,35))j.ending|=count(j)===36?3:1;
  if(j.rune&&!beaten(j,6*j.rune))j.rune=0;
  return j;
}
function award(j,s,score){
  const r=s.road,i=r.id,win=s.phase==='won';
  if(r.result)return r.result;
  const result=r.result={won:win,mask:merit(s),newStars:0,record:false,chapter:false,
    opened:-1,first:false,newPage:false,lore:0,unlocked:false,challenge:false,score};
  j.run=null;
  if(s.build127?.mask){result.assisted=true;return result}
  j.seen|=r.seen;
  j.lineHits+=r.lineHits;j.lines+=r.lines;j.returnShots+=r.returnShots;
  if(!win)return result;
  j.wins++;j.rescues+=r.steps.split('a').length-1;
  if(!r.kind){
    const prev=rank(j,i);
    result.first=!beaten(j,i);
    j.stars[i]|=result.mask;
    result.newStars=rank(j,i)-prev;
    if(!j.times[i]||j.times[i]>s.elapsed){j.times[i]=s.elapsed;result.record=true}
    j.scores[i]=Math.max(j.scores[i],score);
    j.ascents[i]=Math.max(j.ascents[i],s.diff+1);
    if(r.law){
      const b=1<<(r.law-1);
      result.challenge=!(j.oaths[i]&b);j.oaths[i]|=b;
    }
    j.last=i;
    result.chapter=i%6===5&&result.first;
    if(i%6===0&&result.first&&i)result.opened=r.area;
    if(result.chapter&&i===35)result.unlocked=true;
    if(chapterStars(j,r.area)>=12&&!(j.pages&1<<r.area)){result.newPage=true;j.pages|=1<<r.area}
    if(beaten(j,35)){
      const key=count(j)===36?2:1;
      if(!(j.ending&key)){result.lore=key;j.ending|=key===2?3:1}
    }
  }else if(r.kind===1&&j.week<=r.week){
    if(j.week!==r.week){j.week=r.week;j.night=j.nightTime=0}
    result.record=score>j.night;
    j.night=Math.max(j.night,score);
    if(!j.nightTime||j.nightTime>s.elapsed)j.nightTime=s.elapsed;
  }else if(r.kind===3&&(!j.best[s.diff]||j.best[s.diff]>s.elapsed)){
    result.record=true;j.best[s.diff]=s.elapsed;
  }
  return result;
}
function bind(E){
  const {create,enter,objectsFor,rnd,clamp,heal,qi,ink,pos,at,offset,angle,distance,bound,inside,disc,lane,ring,sector,
    lineDist,aimAhead,effect,events,pop,delayHit,friendly,shoot,reflect,strike,maxDash,wind,hostile,ghostAt,
    enemyGhost,cut,drillClip,bookmark,clearRoom,DIFFICULTY,WEAPONS}=E;
  const pi=Math.PI,center=at(560,331);
  const has=(r,n)=>r.gifts.includes(n);
  const point=o=>o&&Number.isFinite(o.x)&&Number.isFinite(o.y);
  const along=(a,b,t)=>at(a.x+(b.x-a.x)*t,a.y+(b.y-a.y)*t);
  // Classic journeys use the six regions and combat skills, without requiring
  // campaign unlocks. Only scenery and the fixed room pattern wrap in endless.
  const sequence=(mode,branches)=>mode===7?tidePath(branches):mode===5?'kkkkkk':'bbk'.repeat(6);
  function baseLeg(mode,index){
    const rush=mode===5,rank=rush?index:Math.floor(index/3);
    const part=rush?2:index%3,depth=3*rank+part,area=rank%6;
    const cycle=Math.floor(rank/6),boss=part===2;
    return {rank,part,depth,area,cycle,boss,rival:(area+1+cycle%5)%6,
      hp:1+depth*.042,guard:1+depth*.023,damage:1+depth*.027,
      pace:1+Math.min(.46,depth*.018),speed:1+Math.min(.22,depth*.009),
      lordHP:2110+rank*355+Math.max(0,rank-2)*121+Math.max(0,rank-4)*155,
      lordGuard:246+rank*34,
      echo:mode===6&&rank?(rank-1)%6:-1};
  }
  function leg(mode,index){
    if(mode===7)return tideLeg(index);
    const L=baseLeg(mode,index);
    if(mode!==6)return L;
    // Floor 1 is the baseline. The fifth fight adds six normal increments.
    // Use total floors, independent of the area, weather and six-lord cycle.
    const floor=index+1,tier=Math.floor(floor/5),weight=index+5*tier;
    // The first lord is on floor 3. Later lords inherit every step since then.
    const delta=Math.max(0,weight-2);
    return {...L,tier,surge:floor%5===0,
      hp:1+weight*.03,guard:1+weight*.015,damage:1+weight*.02,
      pace:1+Math.min(.46,weight*.013),speed:1+Math.min(.22,weight*.0065),
      lordHP:2110+delta*91+Math.max(0,delta-10)*13,lordGuard:246+delta*6};
  }
  function expedition(s){
    return {v:1,kind:4,mode:s.mode,id:-1,week:0,law:0,rune:0,steps:sequence(s.mode),
      ...(s.mode===7?{voyage:{signs:0,routes:Array(12).fill(0),clears:0,flawless:0,flames:s.diff>=2?1:2,spent:0}}:{}),
      area:0,rival:1,diff:s.diff,bonus:0,gifts:[],lines:0,lineHits:0,returnShots:0,hits:0,used:0,seen:0};
  }
  function validLeg(s,index){
    const r=s.road,q=r.room,L=q?.leg;
    if(!L||index<0||![4,5,6,7].includes(s.mode)||r.mode!==s.mode||
      (s.mode===7?!validTide(s,index):r.voyage!=null)||r.steps!==sequence(s.mode,r.voyage?.routes)||
      r.id!==-1||r.law!==0||r.rune!==0||r.bonus!==0||r.used!==0||q.guardian)return false;
    // Finish an in-progress V131 room at its original strength. setup() uses
    // the new curve when the next fight starts, even after saving at a pick.
    const want=s.mode===6&&L.tier===undefined?baseLeg(s.mode,index):leg(s.mode,index);
    if(Object.keys(L).length!==Object.keys(want).length)return false;
    return r.area===want.area&&r.rival===want.rival&&s.stage===Math.floor(want.area/2)*3+want.part&&
      Object.keys(want).every(k=>L[k]===want[k])&&integer(q.echoAt,1e9)&&integer(q.echoCount,1e8);
  }
  function column(s,room){
    const L=room.leg,a=L.area;
    // Each second formation is led by a different captain with a heavier
    // rear guard. Limit actors per wave instead of flooding the playfield.
    const pool=[[0,1,0,2],[1,3,0,5],[2,4,1,0],[3,5,1,2],[4,2,5,3],[5,0,4,3]][a];
    const waves=2+Number(L.part===1)+Number(L.rank>=2)+Number(L.rank>=5)+Number(s.diff===3)+Math.min(2,L.cycle);
    room.goal=waves;
    for(let i=0;i<waves;i++){
      const lead=(i+L.part)%2?L.rival:a;
      const count=Math.min(6,2+Number(i>0||L.part===1)+Number(L.rank>=1)+Number(L.rank>=4)+Number(s.diff>=2)+Number(L.cycle>0));
      const offset=Math.floor(rnd(s)*pool.length);
      const row=make(count,j=>!j?lead:pool[(j+i+offset)%pool.length]);
      if(i===waves-1&&L.part)row[1]=(a+3+L.cycle)%6;
      if(s.bounty&&!i)row.push((a+3)%6);
      s.waves.push(row);
    }
  }
  // Traversal rooms use world-space centres. Damage and warnings are created
  // from the same zone objects, and both clocks advance only on combat ticks.
  function tideSetup(s,q,path,points){
    const L=q.leg,r=s.road,m=q.m,k=Number(L.rank>=4)+Number(L.rank>=8);
    const map=points([[309,204],[797,421],[694,184],[324,471],[554,322],[858,255]]);
    q.goal=3+k;q.objs=path(q.goal);q.armed=0;
    if(m==='h')q.objs=map.slice(0,q.goal);
    if(m==='y'){
      q.objs=points([[440,251],[694,395],[625,214],[413,394],[577,326]]).slice(0,q.goal);
      q.towers=q.objs.map((o,i)=>at(o.x<560?112:1008,clamp(o.y+(i%2?91:-89),161,489)));
    }
    if(m==='j'){
      q.goal=4+k;q.objs=map.slice(0,q.goal);
      q.duration=173-5*s.diff-3*k;q.timer=q.duration+24;
      bell(s,q);
    }
    if(m==='n'){
      q.objs=points([[292,220],[812,242],[738,453],[361,432],[553,324]]).slice(0,q.goal);
      for(const v of q.objs){v.heat=52;v.cold=0}
    }
    if(m==='u'){
      q.goal=3+Number(L.rank>=7);q.objs=[];q.runner=0;
      for(let i=0;i<q.goal;i++)s.waves.push([5,i%2?r.area:r.rival,(L.rank+i+2)%5]);
    }else{
      const size=2+Number(s.diff>1||L.rank>=4);
      for(let i=0;i<2+k+Number(s.diff===3);i++){
        const row=make(size+(i%2),j=>!j?(i%2?r.rival:r.area):(i*2+j*3+L.rank)%6);
        s.waves.push(row);
      }
    }
    if(s.bounty)s.waves[0].push((r.rival+1)%6);
    // Interaction points take priority over decorative breakable props.
    s.objects=s.objects.filter(o=>!q.objs.some(t=>distance(t,o)<96));
  }
  function bell(s,q){
    const o=q.objs[q.n];
    if(o)hostile(s,ring(o,101,1250),q.timer,18,null,false,'离岸潮',{dodgeOnly:true,tideBell:true});
  }
  function leaveSigil(s,kind){
    const q=s.road.room,p=s.p;
    if(sealAt(s,0)!==kind||q.sigilWait>0||q.sigil||s.phase!=='fight')return;
    const spot=kind?bound({...offset(p,p.dir,116),r:31}):p;
    if(kind&&distance(p,spot)<63)Object.assign(spot,offset(p,angle(p,center),112));
    q.sigil={...pos(spot),kind,left:kind?150:180,ready:!!kind};
    q.sigilWait=273;
    pop(s,spot,kind?'踏刃':'留羽',kind?'#ffd08b':'#8df2ee');
  }
  function stepSigil(s,q){
    if(q.sigilWait>0)q.sigilWait--;
    const p=s.p,o=q.sigil,b=q.afterglow;
    if(o){
      const d=distance(p,o);
      if(d>78)o.ready=true;
      if(o.ready&&d<57){
        q.sigil=null;effect(s,'link',o);
        if(o.kind){
          friendly(s,disc(o,198),122,157,'echo');pop(s,o,'破浪','#ffd08b');
        }else{
          p.dash=Math.min(maxDash(s),p.dash+1);pop(s,p,'归雁','#8df2ee');
        }
        s.stats.sigilUses=(s.stats.sigilUses||0)+1;
      }else if(--o.left<=0)q.sigil=null;
    }
    if(b){
      if(b.to){
        if(--b.left<=0){
          const z=lane(b,b.to,36);
          friendly(s,z,132,81,'echo');effect(s,'area',b,{zone:z,source:'echo'});q.afterglow=null;
        }
      }else{
        for(const e of s.enemies)if(e.hp>0&&distance(e,b)<119)e.slow=Math.max(e.slow||0,4);
        if(--b.left<=0)q.afterglow=null;
      }
    }
  }

  function tideProgress(s,o){
    const q=s.road.room;q.n++;q.timer=q.armed=0;
    qi(s,10);ink(s,9);s.stats.score+=96;
    effect(s,'link',o);pop(s,o,OBJECTIVES[q.m][0]+' '+q.n+'/'+q.goal,'#acffe3');
  }
  function tideTick(s,q){
    const m=q.m,p=s.p,o=q.objs[q.n];
    if(!o&&m!=='n')return;
    if(m==='h'||m==='y'){
      const rod=m==='h',a=rod?null:q.towers[q.n];
      if(q.armed){
        if(--q.armed===0){
          const z=q.fireLine;
          if(rod)friendly(s,z,136,96,'echo');
          else friendly(s,z,178,122,'echo');
          tideProgress(s,o);q.fireLine=null;
        }
      }else{
        const lock=rod?distance(o,p)<=61:lineDist(a,p,o)<36&&distance(o,p)>44&&distance(a,p)>distance(a,o);
        q.timer=lock?q.timer+1:Math.max(0,q.timer-2);
        if(q.timer>=14){
          const t=rod?60:51,qz=rod?disc(p,137):lane(a,offset(a,angle(a,p),1230),50);
          q.armed=t;q.fireLine=qz;
          // Keep the last hazard alive for its final frame when the objective
          // completes; finishCheck runs after hit testing.
          hostile(s,qz,t+1,rod?27:24,null,false,rod?'引雷落':'穿云弩',{dodgeOnly:true,device:true});
          pop(s,p,rod?'撤出雷圈':'横移避弩','#ffc3fc');
        }
      }
    }else if(m==='z'){
      if((p.evading||q.wasDash)&&distance(o,p)<61){
        tideProgress(s,o);p.dash=Math.min(maxDash(s),p.dash+1);
        friendly(s,disc(o,164),123,93,'echo');
      }
      q.wasDash=p.evading>0;
    }else if(m==='j'){
      // ring.life and timer reach zero together. Start the next warning on
      // the next tick so it isn't decremented twice on its first frame.
      if(!q.timer){q.timer=q.duration;bell(s,q)}
      if(--q.timer===0&&distance(o,p)<101)tideProgress(s,o);
    }else if(m==='n'){
      let total=0;
      for(const fire of q.objs){
        const hand=distance(p,fire)<71,trail=q.lamp&&distance(q.lamp,fire)<71||
          q.afterglow&&!q.afterglow.to&&distance(q.afterglow,fire)<71;
        if(hand||trail){
          if(fire.heat>0){
            fire.heat=Math.max(0,fire.heat-(hand?2:1));
            if(!fire.heat){effect(s,'link',fire);pop(s,fire,'已熄','#8effd6')}
          }
          fire.cold=242;
        }else if(fire.cold>0)fire.cold--;
        else if(fire.heat<52&&s.enemies.some(e=>e.hp>0&&!e.spawn&&!e.stun&&distance(fire,e)<85))fire.heat++;
        if(!fire.heat)total++;
      }
      if(total===q.goal&&q.n<total)s.stats.score+=total*96;
      q.n=total;
    }
  }
  function riderSpawn(s,e){
    const q=s.road.room,i=s.wave,dir=(i+q.leg.rank)%2?1:-1;
    const y=[206,444,315,237][i];
    Object.assign(e,at(dir===1?117:1003,y));
    e.rider={dir,delay:70,blocks:0};e.hp=e.max=Math.round(e.max*1.28);
    q.runner=s.mark=e.id;e.elite=true;
    e.roadSkin=5;e.attackIndex=0;
  }
  function ride(s,e){
    const q=s.road.room,a=e.rider,p=s.p;
    if(a.delay){a.delay--;return}
    const intercept=o=>o&&(o.x-e.x)*a.dir>=-8&&(o.x-e.x)*a.dir<91&&Math.abs(o.y-e.y)<59;
    if(!a.blocks&&(intercept(p)||intercept(q.lamp))){
      a.blocks=1;e.stun=106;e.move=null;effect(s,'clash',e);pop(s,e,'截停','#a5fff2');
      hostile(s,disc(e,107),88,19,e,true,'脱身斩',{placed:true});
      return
    }
    e.dir=a.dir>0?0:pi;e.face=a.dir;
    const speed=(2.12+.18*s.diff+.033*q.leg.rank)*(e.slow?.65:1);
    e.x+=a.dir*speed;e.walk+=speed*.3;e.speed=speed;
    if(e.x<78||e.x>1042){
      e.hp=0;s.mark=null;q.runner=0;
      // An escape cannot grant a kill, clear the objective or silently lock
      // the run. The same rider retries after the marked reprisal.
      s.wave--;s.next=79;
      s.enemies.forEach(b=>{if(b.id!==e.id)b.hp=0});
      s.order121=null;E.Tactics.reset(s);
      hostile(s,disc(p,164),57,31,null,false,'驿使逃脱',{dodgeOnly:true,device:true});
      events(s,'warning',{text:'驿使逃脱 · 拦下下一骑'});
    }
  }

  function start(options={},j=journal()){
    const kind=options.kind||0,id=options.id??0;
    const m=!kind?MISSIONS[id]:kind===1?weekly(options.week):kind===2?decode(options.code):kind===3?trial():null;
    if(!m||!kind&&!open(j,id)||kind===3&&!beaten(j,35))throw Error('尚未到达该驿站');
    const diff=kind===1?1:kind===2?m.diff:options.diff??0;
    const weapon=options.weapon??0,rune=options.rune??j.rune;
    if(!DIFFICULTY[diff]||!WEAPONS[weapon]||!integer(rune,5)||rune&&!beaten(j,6*rune))throw Error('请检查出战配置');
    const law=kind?m.law:integer(options.law,6)?options.law:0;
    const s=create({...options,practice:false,seed:kind?m.seed:options.seed||3571+id*671,weapon,diff,mode:0});
    s.road={v:1,kind,id:kind?-1:id,week:m.week||0,law,rune,steps:m.steps,area:m.area,rival:m.rival,diff,
      bonus:kind?0:bonus(j,id),gifts:[],lines:0,lineHits:0,returnShots:0,hits:0,used:0,seen:0};
    s.rolls=kind===1?3:2;
    enter(s);
    return s;
  }



  // A real encounter in a disposable session. Never write over either
  // campaign progress or the classic save, including after a page reload.
  function spar({foe=0,weapon=0,diff=0,far=false,focus=-1}={}){
    if(!integer(foe,11)||!integer(weapon,WEAPONS.length-1)||!integer(diff,3)||!(focus===-1||integer(focus,7)&&foe>=6))
      throw Error('请选择有效的对练配置');
    const a=foe%6,boss=foe>=6,type=boss?[6,7,6,7,8,8][a]:a;
    const s=start({kind:2,weapon,code:code({area:a,rival:a,law:0,diff,steps:'bbk'})});
    s.spar121={type,form:0,names:[],roadSkin:foe,far:!!far,focus};
    s.cleared=boss?2:0;enter(s);
    s.waves=[[type]];s.next=12;s.objects=[];s.road.room.goal=1;
    Object.assign(s.p,at(far?197:454,330),{ink:100,qi:55});
    return s;
  }

  function setup(s){
    const r=s.road,L=r.kind===4?leg(s.mode,s.cleared):null;
    const m=r.steps[L?s.cleared%r.steps.length:s.cleared];
    if(L){r.area=L.area;r.rival=L.rival}
    if(r.kind===3)r.area=r.rival=s.cleared;
    const a=r.area,k=Math.min(2,Math.floor(a/2)),intro=!r.kind&&r.id===0;
    const flip=(r.id+s.cleared+a)%2===1,mirror=(r.id+2*s.cleared)%3===1;
    const spot=(x,y)=>at(flip?1120-x:x,mirror?660-y:y);
    const points=coords=>coords.map(([x,y])=>spot(x,y));
    const room=r.room={m,goal:1,n:0,objs:[],lamp:null,cd:0,cut:0,cast:0,
      timer:0,signal:0,repair:0,mark:0,boss:0,weather:0,headline:0,bonus:false,
      foot:pos(s.p),still:0,checkpoint:{qi:s.p.qi,hp:s.p.hp,ink:s.p.ink,
        books:[...s.books],revived:s.revived,stats:{...s.stats},rolls:s.rolls}};
    if(L)Object.assign(room,{leg:L,echoAt:Math.max(102,202-6*L.rank),echoCount:0});
    s.stage=k*3+(L?L.part:m==='k'?2:(s.cleared+a)%2);
    s.field=m==='q'?2:0;s.mark=null;s.objects=objectsFor(s);
    s.mirrorWait=r.law===2?230:0;
    s.waves=[];s.next=25;
    Object.assign(s.p,m==='k'?at(263,336):m==='a'?spot(155,330):center);
    room.foot=pos(s.p);
    const line=[
      [240,214],[839,405],[521,192],[317,453],[902,224],[565,457],[187,330],[938,326]
    ];
    const shift=(s.cleared+Math.max(0,r.id)+a)%line.length;
    const path=n=>points(make(n,j=>line[(j+shift)%line.length]));
    let waves=2+k;
    if(m==='k'){
      s.waves=[[[6,7,6,7,8,8][a]]];
      s.next=15;
      if(r.voyage&&r.voyage.routes[L.rank]===0)s.waves[0].push(r.rival);
      if(s.bounty)s.waves[0].push((r.rival+(r.voyage?3:0))%6);
      return;
    }
    if(r.voyage&&tideKey.includes(m)){tideSetup(s,room,path,points);return}
    if(L&&!r.voyage){column(s,room);return}
    if(m==='l'||m==='w'){
      room.goal=(m==='l'?4:5)+k;
      room.objs=path(room.goal);
      if(intro){room.objs=points(line.slice(0,4));waves=1;s.next=101}
    }
    if(m==='o'){
      room.goal=3+k;
      room.objs=path(room.goal);
      room.home=pos(center);room.carry=-1;
      waves++;
    }
    if(m==='p'){
      const pairs=[[[255,240],[860,417]],[[351,448],[803,201]],[[157,323],[953,325]],[[563,468],[565,188]]];
      room.goal=2+k;
      room.objs=points(make(room.goal,j=>pairs[(j+shift)%pairs.length]).flat());
    }
    if(m==='a'){
      room.goal=100;
      room.route=points([[142,331],[323,193],[511,397],[710,443],[845,248],[978,333]]);
      room.boat=pos(room.route[0]);room.duration=1440+a*69;
      waves=5+k;
    }
    if(m==='g'){
      room.home=spot((r.id%3)*85+475,330);
      room.goal=100;room.fire=1000;room.duration=1800+120*a;waves=6+k;
    }
    if(m==='d'||m==='f'){
      room.goal=(m==='f'?3:4)+k;
      if(m==='f'){
        const cash=[[[353,330],[709,330],[850,330]],[[278,241],[558,331],[839,421]],[[313,432],[755,232],[770,416]]];
        room.objs=points([...cash[intro?0:shift%3],...[ [488,176],[546,477] ].slice(0,k)]);
      }else room.objs=path(room.goal);
      room.objs.forEach(o=>{o.hp=m==='f'?1:2+k;o.until=0});
      if(intro){waves=1;s.next=200}
    }

    if(m==='v'){
      room.goal=4+k;room.towers=points([[135,215],[963,401],[538,166],[317,465]]);
      room.volley=0;room.cool=44;waves=2;
    }
    if(m==='c'){
      room.goal=3+k;room.objs=path(room.goal);
      room.duration=189+s.diff*12;waves=room.goal+1;
    }
    if(m==='x'){
      room.goal=4+k;room.objs=path(room.goal);
      room.objs.forEach((o,i)=>{
        const a=(i*2.4+r.area*.35+.53);
        o.vx=Math.cos(a)*1.78;o.vy=Math.sin(a)*1.78;o.sent=false;
      });
      waves=3;
    }
    if(m==='t'){
      room.goal=2+Number(a>1);room.tethers=[];room.remedy=null;room.broken=false;
      for(let i=0;i<room.goal;i++)s.waves.push([i%2?a:r.rival,(a+(i%2?3:2)+1)%6]);
      if(s.bounty)s.waves[0].push((a+4)%6);
      return;
    }
    if(m==='b'||m==='q'){
      waves=(m==='b'?3:3)+(a>=1?1:0)+(a>=4?1:0)+(s.diff===3?1:0);
      room.goal=waves;
    }
    const pool=[[0,1,0,2],[1,3,0,5],[2,4,1,0],[3,5,1,2],[4,2,5,3],[5,0,4,3]][a];
    for(let i=0;i<waves;i++){
      const size=(intro?(m==='b'?2+Number(i===2):1):2+Number(i%2===1||m==='b')+Number(a>=3||s.diff>=2)+Number(a>=4&&s.diff>=2&&m==='b'));
      const row=make(size,j=>j===0?(i%2?r.rival:a):pool[(i+j+Math.floor(rnd(s)*pool.length))%pool.length]);
      if(s.bounty&&!i)row.push((a+3)%6);
      s.waves.push(row);
    }
    // Move breakable stage props away from interaction points, never move a goal.
    const blocked=[...room.objs,room.home,...(room.route||[])].filter(Boolean);
    for(const o of s.objects){
      if(blocked.some(q=>distance(q,o)<90)){
        const p=points([[132,166],[982,498],[987,164],[136,487],[554,159],[549,500]])
          .find(q=>blocked.every(v=>distance(q,v)>80)&&s.objects.every(v=>v===o||distance(q,v)>100));
        if(p)Object.assign(o,p);
      }
    }
  }
  function patrol(s,e,i){
    const q=s.road.room,L=q.leg;
    if(!L||s.tideRules!==1||e.type>=6||e.rider)return;
    const far=s.mode===7;
    if(!far&&(![4,6].includes(s.mode)||q.m!=='b'||s.diff<1&&s.cleared<10||L.rank<2))return;
    if(far&&('hyjp'.includes(q.m)||L.rank===0&&s.wave<1||L.turn===3&&L.rank<3))return;
    if(i!==Number(q.m==='u'||L.boss)||s.enemies.some(o=>o.hp>0&&o.patrol!=null))return;
    if((s.wave&1)&&(!far||L.rank>0&&L.rank<5))return;
    e.patrol=patrolAt(L.rank);
    e.roadSkin=e.type;e.attackIndex=0;
    e.cd=Math.min(e.cd,22);
    pop(s,e,PATROLS[e.patrol][0],PATROLS[e.patrol][2]);
  }
  function patrolStrike(s,e,source,impact){
    const z=e.move;
    if(!z||!z.station||e.stun||e.break)return false;
    const from=impact.origin||s.p,near=distance(e,from)<145;
    if(source==='thread'||source==='counter'||near&&['basic','art','wave','echo'].includes(source)){
      e.stun=Math.max(e.stun,61);e.move=null;e.recover=0;
      e.poise=Math.min(e.poise,e.posture*.46);
      effect(s,'clash',e);pop(s,e,e.patrol===0?'断鼓':'碎镜','#b3ffe3');
      s.stats.stationBreaks=(s.stats.stationBreaks||0)+1;qi(s,12);
      return false;
    }
    if(e.patrol!==3||!['basic','wave'].includes(source)||E.delta(e.dir,angle(e,from))>=1.16)return false;
    if(!z.mirrored){
      z.mirrored=true;
      hostile(s,lane(pos(e),offset(e,angle(e,from),995),33),51,17,e,true,'镜光还射',
        {roadStrike:true,placed:true});pop(s,e,'还射','#97faed');
    }
    return true;
  }
  function patrolMove(s,e,n,cast,target){
    if(e.patrol==null||n%3===1||!s.road)return false;
    const q=s.road.room;
    if(q.plan||q.call||q.current||q.edict||s.smith?.sig)return false;
    switch(e.patrol){
      case 0:
        if(s.zones.some(z=>z.dodgeOnly&&!z.cancelled))return false;
        cast(ring(e,120,419),'催阵鼓',79,17,'slam',true,{after:'drum',dodgeOnly:true,station:true});
        break;
      case 1:{
        const a=angle(e,target);
        cast({...pos(e),shape:'rays',a,count:3,spread:.18,speed:7.15},'穿鳞三矢',53,15,'shoot',false,{after:'pincer'});
        break;
      }
      case 2:{
        const atLamp=q.lamp&&distance(q.lamp,e)>72;
        cast(disc(atLamp?q.lamp:target,114),atLamp?'剪灯':'扑烛',54,20,'leap',false,{after:'snuff'});
        break;
      }
      case 3:
        cast(lane(e,offset(e,angle(e,target),987),54),'举镜照潮',72,19,'hit',false,{station:true});
        break;
    }
    s.stats.patrols=(s.stats.patrols||0)+1;
    return true;
  }

  function tag(s,e,i){
    const r=s.road,q=r.room,a=r.area;
    if(e.type>=6){
      e.roadSkin=a+6;e.fury=0;e.special=0;e.attackIndex=0;
      const L=q.leg;
      e.hp=e.max=Math.round((L?L.lordHP:baseHP[a]*(s.bounty?1.1:1))*DIFFICULTY[s.diff].hp);
      e.posture=e.poise=Math.round((L?L.lordGuard:246+a*30)*(1+s.diff*.1));
      q.boss=e.id;
      if(r.voyage&&r.voyage.routes[L.rank])e.poise=Math.round(e.posture*.44);
    }else if(q.leg){
      if(!i||e.type===a||q.leg.rank>=2&&i===1||q.leg.cycle){
        e.roadSkin=e.type;e.attackIndex=0;
      }
    }else if(!i||e.type===a||e.type===r.rival||rnd(s)<.32){
      e.roadSkin=e.type;e.attackIndex=0;
      e.hp=e.max=Math.round(e.hp*((r.id===0&&!r.kind)?.86:1.08+a*.026));
    }
    if(s.spar121&&!q.guardian){
      Object.assign(e,at(s.spar121.far?835:580,330));
      e.dir=angle(e,s.p);e.face=e.x<s.p.x?1:-1;
    }
    if(q.m==='u'&&!i)riderSpawn(s,e);
    if(q.m==='t'&&i<2){
      e.roadSkin=e.type;e.attackIndex=0;
      e.hp=e.max=Math.round(e.hp*1.42);
      e.elite=true;q.tethers.push(e.id);
    }
    if(q.m==='q'&&!i){
      s.mark=q.mark=e.id;e.hp=e.max=Math.round(e.hp*1.48);
    }
    if(q.m==='a'&&!i&&s.wave>0){
      const v=route(q,Math.min(1,q.timer/q.duration+.10));
      if(distance(v,s.p)>116)Object.assign(e,v);
    }
    if(q.leg)patrol(s,e,i);
    if(e.roadSkin!=null)r.seen|=1<<e.roadSkin;
  }
  function route(q,t){
    const x=t*(q.route.length-1),i=Math.min(q.route.length-2,Math.floor(x));
    return along(q.route[i],q.route[i+1],x-i);
  }
  function choices(s,t){
    const r=s.road;
    const pool=GIFTS.map((_,i)=>i).filter(i=>!has(r,i));
    for(let i=0;i<2&&pool.length;i++){
      const [gift]=pool.splice(Math.floor(rnd(t)*pool.length),1);
      s.choices.push(-2-gift);
    }
  }
  function take(s,id){
    if(!s.choices.includes(id)||!integer(-id-2,9)||has(s.road,-id-2))return false;
    s.road.gifts.push(-id-2);return true;
  }
  function repairs(s){return s.road.law===5?0:((s.diff===0?20:12)+(has(s.road,8)?14:0)+(s.road.kind===3||s.mode===5?18:s.road.room.leg?.boss?10:0))}
  function retries(s){return s.road.kind===4?0:s.diff===0?Infinity:Math.max(0,3-s.diff+Number(!!(s.road.bonus&2))-s.road.used)}
  function retry(s){
    if(!s.road||s.phase!=='lost'||s.road.result||retries(s)<=0)return false;
    const r=s.road,c=r.room.checkpoint;
    r.used++;s.stats={...c.stats};s.books=[...c.books];s.rolls=c.rolls;
    s.p.hp=s.p.max;s.p.qi=Math.max(c.qi,45);s.p.ink=100;
    s.revived=c.revived;s.cause='';s.used=null;
    enter(s);
    return true;
  }
  function through(a,b,o){
    const d=distance(a,b);
    if(d<94||lineDist(a,b,o)>52)return false;
    const t=((o.x-a.x)*(b.x-a.x)+(o.y-a.y)*(b.y-a.y))/d;
    return t>=38&&t<=d-38;
  }
  function hitObj(s,z,line=false){
    const q=s.road.room;
    if(q.m==='t'&&line&&!q.broken){
      const pair=s.enemies.filter(e=>e.hp>0&&q.tethers.includes(e.id)&&inside(z,e,e.r));
      if(pair.length>=2){q.broken=true;q.remedy=null;pop(s,s.p,'命线断绝','#8affd9');s.stats.score+=90}
    }
    if(q.m==='x'&&line){
      for(const o of q.objs)if(!o.sent&&inside(z,o,21))catchFly(s,o);
    }
    if(q.m!=='d'&&!(q.m==='f'&&line))return;
    for(const o of q.objs){
      if(o.hp<=0||!line&&o.until>s.tick||!inside(z,o,line?28:32))continue;
      if(q.m==='f'&&!through(z,z.to,o))continue;
      o.hp=line?0:o.hp-1;o.until=s.tick+10;
      effect(s,'clash',o,{r:37});
      if(o.hp===0){
        q.n++;qi(s,9);ink(s,8);s.stats.score+=80;effect(s,'link',o);
        pop(s,o,q.m==='f'?'穿钱':'断锁');
      }else pop(s,o,'余 '+o.hp+' 击','#bcf6ff');
    }
  }
  function pull(s){
    const r=s.road,q=r.room,p=s.p,L=q.lamp;
    const a=distance(p,L),power=Math.min(1,a/480);
    const z=lane(L,pos(p),24);
    q.lamp=null;q.cd=q.m==='f'||q.m==='p'?48:has(r,0)?116:168;
    q.cut=19;q.beam=z;r.lines++;if(s.smith)E.Smith.proc(s,7);
    effect(s,'clash',p,{r:32});effect(s,'area',L,{zone:z,source:'echo'});
    E.Tactics.cut(s,z);hitObj(s,z,true);
    if(sealAt(s,1)===0)q.afterglow={...pos(L),left:180};
    else if(sealAt(s,1)===1)q.afterglow={...pos(L),to:pos(p),left:30};
    if(q.edict&&through(L,p,q.edict.node))cutDecree(s,q);
    if(q.current&&through(L,p,q.current.pts[q.current.id]))nextCurrent(s,q,true);
    for(const v of s.zones)if(v.peg&&!v.cancelled&&through(L,p,v.peg))
      unpin(s,v,s.enemies.find(e=>e.id===v.owner));
    let hit=0,arrows=0;
    for(const e of s.enemies)if(inside(z,e,e.r)&&strike(s,e,58+Math.round(power*(has(r,3)?129:74)),has(r,9)?153:90,'thread',{origin:L,fin:true})){
      hit++;
      if(r.rune===1)e.slow=Math.max(180,e.slow);
      if(r.rune===4)e.burn=180;
    }
    for(const b of s.shots)if(!b.friendly&&inside(z,b,b.r+20)){reflect(s,b);arrows++}
    if(arrows){r.returnShots+=arrows;pop(s,L,'回矢 ×'+arrows);qi(s,12)}
    r.lineHits+=hit;s.stats.score+=hit*26+arrows*36;
    if(hit){
      qi(s,9+(has(r,7)&&hit>=2?18:0));ink(s,10+(has(r,2)?16:0));
      if(s.smith)heal(s,E.Smith.get(s,'up'));
      if(r.rune===0||r.law===5)heal(s,(r.rune===0?5:0)+(r.law===5?7:0));
      if(has(r,1))p.dash=Math.min(p.dash+1,maxDash(s));
      pop(s,p,'收线 ×'+hit,'#ffe999');
    }
    if(has(r,4))for(const o of [L,p])delayHit(s,disc(o,107),12,46,27,'fire');
    if(r.rune===2){
      for(let i=-1;i<=1;i++){
        const foe=nearest(s,p);
        if(!foe)break;
        shoot(s,p,angle(p,foe)+i*.32,10,28,0,'wave',8,13);
        s.shots[s.shots.length-1].seek=foe.id;
      }
    }
    if(r.rune===3)delayHit(s,disc(p,169),19,94,68,'echo');
    if(r.rune===4)delayHit(s,disc(L,145),24,104,39,'fire');
    if(r.rune===5){
      if(s.echo){
        const shadow=lane(L,ghostAt(s.echo),35);
        friendly(s,shadow,105,48,'echo');hitObj(s,shadow,true);
      }else ink(s,25);
    }
    if(r.law===4){
      delayHit(s,disc(p,128),12,114,74,'art');
      hazard(s,disc(p,122),58,22,'落雷');
    }
  }
  function nearest(s,p){
    let best=null,min=Infinity;
    for(const e of s.enemies)if(e.hp>0&&distance(e,p)<min){best=e;min=distance(e,p)}
    return best;
  }
  function lamp(s,pressed){
    const r=s.road,q=r.room,p=s.p;
    if(q.cd)q.cd--;
    if(q.cut)q.cut--;
    if(q.lamp){
      if(r.rune===1)for(const e of s.enemies)if(distance(e,q.lamp)<140)e.slow=Math.max(5,e.slow);
      if(--q.lamp.life<=0||pressed)pull(s);
    }else if(pressed){
      if(q.cd){pop(s,p,'灯芯未明','#ffdbb6');return}
      q.lamp={...pos(p),life:has(r,3)?660:420};q.cast++;
      effect(s,'link',p);pop(s,p,'留灯','#98ffe3');
    }
  }
  function perfect(s){
    const r=s.road;if(has(r,6))r.room.cd=0;
    if(r.voyage)leaveSigil(s,0);
    if(r.law===6)qi(s,18);
  }



  function catchFly(s,o){
    o.sent=true;s.road.room.n++;effect(s,'link',o);qi(s,8);ink(s,8);s.stats.score+=65;
  }
  function volley(s,q){
    if(q.volley){
      const z=q.volley;
      if(--z.life>0)return;
      shoot(s,z,z.a,z.speed,11,-15,'hostile',11);
      const b=s.shots[s.shots.length-1];
      b.returnTrial=true;b.cueSpan=z.max+Math.ceil(distance(z,s.p)/z.speed);b.moveName121='金弩';
      b.sourceId=z.index;b.life=230;
      effect(s,'loose',z,{a:z.a,enemy:true});
      q.volley=0;q.cool=66;
    }else if(--q.cool<=0){
      const i=q.signal++%q.towers.length,o=q.towers[i],frames=s.diff===0?51:40;
      q.volley={...o,shape:'rays',count:1,spread:0,a:angle(o,s.p),index:i,max:frames,life:frames,speed:7.8,parryable:true,kind:'shoot'};
      effect(s,'warn',o,{kind:'shoot'});
    }
  }
  function reflected(s,b){
    const q=s.road.room;
    if(q.m!=='v'||!b.returnTrial||q.n>=q.goal)return;
    b.returnTrial=false;
    q.n++;s.stats.score+=100;effect(s,'link',q.towers[b.sourceId]);
    pop(s,s.p,'还矢 '+q.n+' / '+q.goal,'#96ffe0');
  }
  function escortSteps(s,q,m,on,light){
    const p=s.p;
    if(m==='v')volley(s,q);
    if(m==='c'){
      const o=q.objs[q.n];
      if(o){
        q.contest=s.enemies.some(e=>e.hp>0&&!e.stun&&!e.spawn&&distance(e,o)<93);
        q.hold=on(o,104);E.Tactics.occupy(q);
        if(q.hold&&!q.contest)q.timer++;
        if(q.timer>=q.duration){
          q.n++;q.timer=0;light(o);heal(s,6);
          friendly(s,disc(o,201),64,44,'echo');
          pop(s,o,'烽台易手','#ffe4ae');
        }
      }
    }
    if(m==='x'){
      for(const [i,o] of q.objs.entries())if(!o.sent){
        const tether=q.lamp&&lineDist(q.lamp,p,o)<48;
        const mul=tether?.21:1;
        o.x+=o.vx*mul;o.y+=o.vy*mul;
        if(o.x<117||o.x>1003)o.vx*=-1;
        if(o.y<163||o.y>501)o.vy*=-1;
        if(on(o,43))catchFly(s,o);
        else if((s.roomTime+i*57)%263===78)hazard(s,disc(o,63),52,13,'萤火尾迹');
      }
    }
    if(m==='t'&&q.remedy&&!q.broken){
      if(--q.remedy.life<1){
        const v=q.remedy;
        const e=E.addFoe(s,v.type,v.x,v.y,1);
        if(s.smith)E.Smith.enemy(s,e);
        e.hp=e.max=Math.max(1,Math.round(v.hp*.55));e.roadSkin=e.type;e.attackIndex=0;
        q.tethers.push(e.id);q.remedy=null;q.broken=true;
        effect(s,'spawn',e,{r:42});pop(s,e,'命线复生');
      }
    }
  }
  function defeated(s,e){
    const q=s.road.room;
    if(q.m==='u'&&q.runner===e.id){q.runner=0;tideProgress(s,e)}
    if(q.m!=='t'||!q.tethers.includes(e.id))return;
    if(!q.broken&&!q.remedy&&s.enemies.some(b=>b.hp>0&&q.tethers.includes(b.id))){
      q.remedy={...pos(e),hp:e.max,type:e.type,life:420};
      events(s,'warning',{text:'七秒内再破一将 · 阻止复生'});
    }
  }
  function hazard(s,z,time,damage,name,extra={}){
    if(s.zones.length>32)return;
    hostile(s,z,time,damage,null,false,name,{weather:true,...extra});
  }
  function climate(s,a,index,inherited=false){
    const p=s.p,name=WEATHERS[a][0],sign=index%2?1:-1;
    const mark=(z,t)=>hazard(s,z,t+Number(s.diff===0)*8,15+a,name);
    if(a===0){
      for(let j=0;j<3;j++){
        const y=330+sign*(j-1)*148;
        mark(lane(at(46,y),at(1074,y),66),60+j*23);
      }
    }else if(a===1){
      const w=clamp(p.x,230,890);
      for(const d of [-1,1])mark(lane(at(w-240*d,100),at(w+240*d,560),45),d===sign?57:83);
    }else if(a===2){
      const hole=clamp(p.x+167*sign,233,882);
      const y=330;
      mark(lane(at(0,y),at(hole-328,y),239),89);
      mark(lane(at(hole+328,y),at(1120,y),239),89);
      s.road.room.gap=at(hole,y);s.road.room.until=s.roomTime+89+Number(s.diff===0)*8;
    }else if(a===3){
      mark(disc(p,93),49);
      s.road.room.snow=52;s.road.room.snowEcho=inherited;
    }else if(a===4){
      const x=clamp(p.x,258,862);
      for(let j=-1;j<2;j++)mark(lane(at(x+j*158,84),at(x+j*158,574),76),61+(j*sign+1)*26);
    }else{
      mark(disc(p,108),47);mark(ring(p,109,236),81);
      if(s.diff>1)mark(ring(p,237,347),107);
    }
    effect(s,'warn',p,{kind:'fire'});
  }
  // The last defeated lord leaves a weather pattern in the next three
  // floors. Parrying an enemy's strike while it is marked erases the hazard.
  function dispel(s){
    const q=s.road.room;
    if(!q.leg||q.leg.echo<0||!s.zones.some(z=>z.inherited&&!z.cancelled))return;
    for(const z of s.zones)if(z.inherited)z.cancelled=true;
    q.snow=0;q.gap=null;q.until=0;
    s.stats.dispelled=(s.stats.dispelled||0)+1;
    s.stats.score+=90;ink(s,8);pop(s,s.p,'架散余威','#9effe1');
  }
  function inheritance(s,q){
    const L=q.leg;
    if(L.echo<0||s.roomTime<q.echoAt||q.plan||q.call||s.smith?.sig||
      !s.enemies.some(e=>e.hp>0&&!e.spawn&&!e.shift)||
      s.zones.some(z=>!z.cancelled&&(z.weather||z.surge||z.scheme!=null)))return;
    const start=s.zones.length;
    climate(s,L.echo,q.echoCount++,true);
    for(let i=start;i<s.zones.length;i++)s.zones[i].inherited=true;
    q.echoAt=s.roomTime+Math.max(208,420-L.rank*12-12*s.diff);
    events(s,'warning',{text:'余威 · '+WEATHERS[L.echo][0]+'　架住敌招可消解'});
  }
  function tick(s,c){
    const r=s.road,q=r.room,t=s.roomTime,p=s.p,m=q.m;
    lamp(s,c.lamp);
    if(r.law===1){
      if(distance(q.foot,p)>54){q.foot=pos(p);q.still=0}
      else if(++q.still>=86){
        q.still=0;hazard(s,disc(p,96),48,17,'流火');effect(s,'warn',p,{kind:'fire'});
      }
    }
    if(r.voyage)stepSigil(s,q);
    if(q.current){currentTick(s,q);if(s.phase!=='fight')return}
    if(r.voyage){
      if(m==='k'&&!q.current)tideDuel(s,q);
      else if(tideKey.includes(m))tideTick(s,q);
    }
    if(q.leg&&!q.edict&&!q.current)inheritance(s,q);
    if(q.snow>0&&--q.snow%26===0)hazard(s,disc(p,94),50,17,'落霜',{inherited:!!q.snowEcho});
    const dense=m==='w',intro=r.kind===0&&r.id===0;
    if(!intro&&(!s.spar121||q.guardian)&&!['j','h','y'].includes(m)&&m!=='k'&&(dense||s.bounty||r.area>=2||r.kind===1||q.leg?.cycle)){
      const interval=dense?136-s.diff*7:Math.max(210,386-s.diff*25-(q.leg?.rank??r.area)*10);
      if(t%interval===(dense?40:178)&&(!q.leg||!q.plan&&!s.smith?.sig&&!s.zones.some(z=>z.weather&&!z.cancelled)))
        climate(s,r.area,q.weather++);
    }
    if(m==='b'||m==='k'||m==='q'||m==='d'||m==='f'||tideKey.includes(m))return;
    const shadow=s.echo&&ghostAt(s.echo);
    const on=(o,d=53)=>distance(o,p)<d||!!(q.lamp&&distance(o,q.lamp)<d||shadow&&distance(o,shadow)<d);
    const light=o=>{effect(s,'link',o);qi(s,8);ink(s,7);s.stats.score+=45};
    if('vcxt'.includes(m))escortSteps(s,q,m,on,light);
    if(m==='l'||m==='w'){
      const o=q.objs[q.n];
      if(o&&(m==='l'?on(o):distance(p,o)<51)){
        q.n++;light(o);
        if(m==='w'){
          p.dash=Math.min(p.dash+1,maxDash(s));
          // Reaching a waypoint leaves a brief sanctuary against the next tide.
          p.immune=Math.max(20,p.immune);
        }
      }
    }else if(m==='p'){
      const a=q.objs[q.n*2],b=q.objs[q.n*2+1];
      if(a){
        a.on=on(a,61);b.on=on(b,61);E.Tactics.occupy(q);
        q.timer=a.on&&b.on?q.timer+1:0;
        if(q.timer>=11){
          light(a);light(b);q.timer=0;q.n++;
          if(q.lamp)pull(s);
          q.cd=0;pop(s,p,'双阵同明');
          for(const e of s.enemies)e.slow=Math.max(112,e.slow);
        }
      }
    }else if(m==='o'){
      if(q.carry>=0){
        if(distance(p,q.home)<=69){
          light(q.home);q.objs[q.carry].sent=true;q.carry=-1;q.n++;
          heal(s,4);friendly(s,disc(q.home,147),44,27,'echo');pop(s,p,'归火');
        }
      }else{
        const i=q.objs.findIndex(o=>!o.sent&&distance(o,p)<44);
        if(i>=0){light(q.objs[i]);q.carry=i;pop(s,p,'回灯台','#fff6c9')}
      }
    }else if(m==='a'){
      const front=route(q,Math.min(1,q.timer/q.duration+.034));
      q.block=s.enemies.some(e=>e.hp>0&&!e.spawn&&!e.stun&&distance(e,front)<65);
      q.aboard=on(q.boat,140);
      if(q.aboard&&!q.block){
        q.timer++;q.boat=route(q,q.timer/q.duration);
        q.n=Math.floor(100*q.timer/q.duration);
        if(q.timer%300===0){light(q.boat);heal(s,3)}
      }
    }else if(m==='g'){
      q.timer++;
      let crowd=0;
      for(const e of s.enemies)if(e.hp>0&&!e.spawn&&!e.stun&&distance(e,q.home)<133)crowd++;
      q.repair=on(q.home,106);
      q.fire=clamp(q.fire+(q.repair?1.6:0)-Math.min(3,crowd)*.84*(s.diff===0?.78:1),0,1000);
      q.n=Math.floor(100*q.timer/q.duration);
      if(q.fire<=0){s.cause='灯火熄灭';s.phase='lost';events(s,'lost')}
    }
  }
  function status(s){
    const r=s.road,q=r.room,m=q.m,f=q.n+' / '+q.goal;
    if(q.current)return '抢滩 '+(q.current.id+1)+'/'+q.current.pts.length;
    if(q.edict)return TIDES[q.leg.rank].art+' · 踩青印';
    if(tideKey.includes(m))return tideText(s)+' '+f;
    if(q.call)return E.Tactics.GUARD[r.area-2][1]+'将至 · 踩旗或近击';
    if(q.plan)return E.Tactics.title(q.plan)+' · '+E.Tactics.hint(q.plan);
    if(s.spar121&&!q.guardian){
      const i=s.spar121.roadSkin,foe=s.enemies.find(e=>e.roadSkin===i);
      return (i>=6?LORDS[i-6]:CAPTAINS[i])[0]+' · '+(foe?.move?.name||'拆招');
    }
    switch(m){
      case 'a':return (q.block?'清船头':q.aboard?'护渡':'靠近船')+' '+q.n+'%';
      case 'g':return '灯火 '+Math.ceil(q.fire/10)+'% · '+Math.max(0,Math.ceil((q.duration-q.timer)/60))+' 秒';
      case 'b':return '破围 '+Math.max(1,s.wave+1)+' / '+q.goal+' 波';
      case 'q':return '猎旗 '+f;
      case 'k':{
        const boss=s.enemies.find(e=>e.id===q.boss);
        return orderName(r)+(boss?' · 第'+SIGN[1+boss.fury]+'式':'');
      }
      case 'o':return (q.carry>=0?'送回灯台':'拾火种')+' '+f;
      case 'p':return (q.lamp?'踏另一圈':'圈内留灯')+' '+f;
      case 'f':return (q.lamp?(q.objs.some(o=>o.hp&&through(q.lamp,s.p,o))?'收线！':'绕过钱孔'):'先留灯')+' '+f;
      case 'v':return '弹回金矢 '+f;
      case 'c':return (q.contest?'肃清台内':q.hold?'占领 '+Math.floor(q.timer/q.duration*100)+'%':'进青圈')+' · '+f;
      case 'x':return '拦飞萤 '+f;
      case 't':return q.remedy?'阻止复生 '+Math.ceil(q.remedy.life/60)+' 秒':(q.broken?'断命':'双将')+' '+f;
      case 'd':return '击碎锁链 '+f;
      default:return OBJECTIVES[m][0]+' '+f;
    }
  }
  function finishCheck(s){
    if(s.spar121&&E.Tactics.training(s))return;
    const r=s.road,q=r.room,m=q.m;
    if(q.relay)E.Tactics.releaseGift(s,q);
    if(m==='k'){
      const lord=s.enemies.find(e=>e.id===q.boss);
      if(lord?.shift){if(q.leg)turnDuel(s,lord,q);else withdraw(s,lord);return}
      if(q.boss&&!lord)q.n=1;
    }else if(m==='q'&&q.mark&&!s.enemies.some(e=>e.id===q.mark)){
      q.n++;q.mark=0;s.mark=null;E.Tactics.reset(s);
      for(const e of s.enemies)effect(s,'spawn',e,{r:26});
      s.enemies=[];s.shots=[];s.zones=[];s.order121=null;
    }else if((m==='b'||m==='t')&&!s.enemies.length){
      if(m==='t'){q.remedy=null;q.tethers=[];q.broken=false}
      q.n=s.wave+1;
    }
    if(q.n>=q.goal){
      if(q.guardian){returnLord(s);return}
      if(q.leg)E.Tactics.reset(s);
      if(r.voyage)tideClear(s);
      bookmark(s);s.enemies=[];s.mark=null;s.order121=null;s.echo=null;s.mirror=null;
      s.stats.score+=150+60*r.area+(r.law?155:0);
      clearRoom(s);
      return;
    }
    if(s.next!==-1||s.wave+1>=s.waves.length)return;
    const timed=m==='a'||m==='g';
    const since=s.roomTime-s.formedAt;
    if(timed){
      if(s.enemies.length<=2&&since>=Math.floor(q.duration/s.waves.length)-33)s.next=30;
    }else if(!s.enemies.length)s.next=46-s.diff*5;
    else if(m!=='q'&&m!=='t'&&m!=='u'&&s.enemies.length===1&&since>240-20*s.diff){
      s.next=52;events(s,'warning',{text:'援军将至 · 第 '+(s.wave+2)+' 波'});
    }
  }


  // Telegraph once, then commit. A delayed strike stores its own origin, aim
  // and timing. Further movement cannot bend a marked hitbox toward the player.
  function prepare(s,e){
    const p=s.p,id=e.roadSkin,boss=id>=6,k=id%6,f=e.fury||0;
    const gap=distance(e,p),n=e.attackIndex++,side=(n+e.id)%2?1:-1;
    const fixed=pos(p),target=aimAhead(p,Math.min(22,s.diff*4+f*4+(n%2?4:0)));
    const a=angle(e,target),back=angle(e,p),old=pos(e);
    const cast=(z,name,time,dmg,kind='hit',red=false,extra={})=>{
      e.dir=z.a??a;
      wind(s,e,z,name,time,dmg,!red,kind,{roadStrike:true,smart121:true,...extra});
      e.move.link121=false;
      e.move.angle=a;e.move.origin=old;e.move.target=target;
    };
    const rays=(count,spread,speed,dir=a)=>({...old,shape:'rays',a:dir,count,spread,speed});
    const end=(reach,dir=a)=>bound({...offset(e,dir,Math.min(gap+73,reach)),r:e.r});
    const shot=(z,name,t,d,extra)=>cast(z,name,t,d,'shoot',false,extra);
    const dash=(z,name,t,d,extra)=>cast(z,name,t,d,'rush',false,extra);
    const blast=(z,name,t,d,extra)=>cast(z,name,t,d,'slam',true,extra);
    const follow=(after,style={})=>({after,...style});
    const moving=s.observe121?.still<15;
    e.step++;
    if(!boss){
      if(patrolMove(s,e,n,cast,target))return;
      // The primary cadence is deterministic. Proximity and the previous
      // approach decide whether the fighter commits to a chase or a feint.
      const alt=n%3;
      switch(k){
        case 0:
          if(alt===0&&gap<155)cast(sector(e,back,175,1.67),'浪头双钩',47,16,'hit',false,follow('hook'));
          else if(alt===1)shot(rays(2,.18,6.2),'潮刃回旋',48,13,{turn:39});
          else dash(lane(e,end(383),34),'踏浪斩',45,17,follow('wake'));
          break;
        case 1:
          if(alt===0)shot(rays(3+s.diff%2,.20,6.7),'追叶连弦',52,13,follow('leaf',{retreat121:back+pi}));
          else if(alt===1&&gap<236)cast(sector(e,back,238,1.34),'折柳拂面',44,14,'hit',false,{retreat121:back+pi});
          else shot(rays(1,.15,6.9),'一叶分三',49,15,{split:Math.max(9,Math.min(38,Math.floor(gap/14)))});
          break;
        case 2:
          if(alt===1&&gap<226)blast(disc(e,192),'叩地',57,24,follow('ripple'));
          else if(alt===2)cast(disc(target,99),'摧城',53,20,'leap',true,follow('mine'));
          else dash(lane(e,end(529),47),'裂地奔雷',59,21,follow('mine'));
          break;
        case 3:
          if(alt===0)blast(ring(fixed,81,202),'冰花回环',58,17,follow('inside'));
          else if(alt===1)shot(rays(5,.25,5.6),'剪雪',58,14,{turn:49});
          else blast(disc(target,111),'霜下生莲',54,16,follow('ripple'));
          break;
        case 4:
          if(alt===0&&gap<197)blast(disc(e,171),'炉心震荡',59,23,follow('anvil'));
          else if(alt===1)dash(lane(e,end(340),50),'火盾奔袭',48,19,follow('wake'));
          else cast(lane(e,end(310),59),'破甲槌',51,21,'hit',false,follow('sparks'));
          break;
        case 5:
          if(alt===0)cast(disc(target,103),'错身斩',45,19,'leap',true,follow('cross'));
          else if(alt===1||gap>209)dash(lane(e,end(427),33),'穿星',40,17,follow('slash'));
          else cast(sector(e,back,215,2.1),'弯月伏刃',43,19,'hit',false,{retreat121:back+pi+side*.42});
          break;
      }
      return;
    }
    // All lords have a recognisable opener, a gap closer, an answer to
    // standing still, and a different capstone at each break in the duel.
    const j=n%5;
    let pick=e.special?(f===1?1:4):j;
    if(pick===2&&(!moving||gap>[271,343,210,429,320,220][k]))pick=3;
    if(pick===e.lastPattern)pick=pick===3?(gap<210?2:0):(pick+1)%5;
    e.lastPattern=pick;e.special=0;
    const power=21+f*2;
    const names=LORDS[k];
    if(k===0){
      if(pick===0)dash(lane(e,end(581),56),names[1],62,power,follow('tide'));
      if(pick===1)shot(rays(3+2*f,.25,6.5),names[2],55,16,{turn:45});
      if(pick===2)cast(sector(e,back,283,1.79),'断缆横锚',53,power,'hit',false,follow('hook'));
      if(pick===3)blast(disc(target,137),'沉江',58,24,follow('undertow'));
      if(pick===4)shot(rays(8+f*3,2*pi/(8+f*3),5.6),names[3],69,16,follow('tide',{turn:54}));
    }else if(k===1){
      if(pick===0)shot(rays(5+2*f,.255,6.3),names[1],52,15,follow('leaf'));
      if(pick===1)shot(rays(3,.35,5.8),names[2],56,14,{split:23});
      if(pick===2)cast(sector(e,back,355,1.28),'折扇回身',49,power,'hit',false,follow('wings',{retreat121:back+pi}));
      if(pick===3)blast(lane(bound(offset(fixed,a+pi/2,399)),bound(offset(fixed,a-pi/2,399)),66),'竹影压枝',49,21,follow('leaf'));
      if(pick===4)shot(rays(11+f*2,2*pi/(11+f*2),5.3),names[3],60,16,follow('gale',{turn:48}));
    }else if(k===2){
      if(pick===0)dash(lane(e,end(683),56),names[1],55,power,follow('tracks'));
      if(pick===1)cast(sector(e,back,329,1.46),names[2],54,23,'hit',false,follow('hook'));
      if(pick===2)blast(disc(e,199),'戟震山河',57,power,follow('ripple'));
      if(pick===3)cast(disc(target,133),'飞沙落城',60,25,'leap',true,follow('mine'));
      if(pick===4)blast(ring(fixed,109,825),names[3],75,26,follow('inside'));
    }else if(k===3){
      if(pick===0)blast(disc(fixed,124),names[1],55,power,follow('frost'));
      if(pick===1)shot(rays(5+f*2,.275,6.3),names[2],53,15,{turn:48});
      if(pick===2)blast(ring(e,112,421),'月晕',67,25,follow('inside'));
      if(pick===3)cast(disc(target,119),'掬水',55,power,'leap',false,follow('cross'));
      if(pick===4)blast(ring(fixed,105,395),names[3],66,24,follow('snow'));
    }else if(k===4){
      if(pick===0)cast(disc(target,156),names[1],63,26,'leap',true,follow('anvil'));
      if(pick===1)dash(lane(e,end(586),62),names[2],53,24,follow('tracks'));
      if(pick===2)cast(sector(e,back,321,2.45),'九转铜心',56,power,'hit',false,follow('sparks'));
      if(pick===3)blast(disc(fixed,142),'火龙吐息',58,26,follow('forge'));
      if(pick===4)blast(ring(e,141,520),names[3],68,27,follow('forge'));
    }else{
      if(pick===0)dash(lane(e,end(616),51),names[1],54,power,follow('cross'));
      if(pick===1)shot(rays(7+2*f,.255,6.5),names[2],53,17,{turn:50});
      if(pick===2)blast(disc(e,210),'踏碎夜色',51,power,follow('ripple'));
      if(pick===3)cast(disc(target,124),'摘灯',48,24,'leap',true,follow('starlight'));
      if(pick===4)blast(ring(fixed,129,465),names[3],66,24,follow('phantom'));
    }
  }

  // A boss chapter has two playable interludes. The lord leaves the arena,
  // so target assist, shadows and ballistics can focus on the new objective.
  const seals=[
    ['d','l'],['x','v'],['t','c'],['p','f'],['d','t'],['v','p']
  ];
  // A branch in a live duel. The player can follow the markers, thread a
  // lamp through them, or spend a shadow to touch them while still fighting.
  // Keep all targets reachable at normal walking speed from the last target.
  function drawCurrent(s,e,q){
    if(s.tideRules!==1||!q.leg)return;
    const {rank,area}=q.leg,far=s.mode===7,hard=s.diff>=2;
    if(!far&&(s.diff===0&&s.mode!==6||s.diff===0&&rank<3||s.diff===1&&rank<2))return;
    if(far&&s.diff===0&&rank<2)return;
    // Learn one seal in the final phase first. Earlier transitions and
    // multi-seal routes unlock gradually as the journey advances.
    if(e.fury===1&&(rank===0||!hard&&(!far||rank<5)))return;
    const second=rank>=((hard||far)?2:4),third=rank>=4&&s.diff===3||far&&rank>=7;
    const count=1+Number(second)+Number(third&&e.fury===2);
    const p=s.p,pts=[],side=p.x<560?1:-1,up=p.y<334?1:-1;
    // zigzag, cross-river, hook, mirror return, corners, and a final fold.
    const pattern=[
      [[222,109],[256,-133],[-151,199]],
      [[198,146],[291,0],[191,-174]],
      [[285,10],[56,206],[-298,-52]],
      [[146,194],[169,-215],[-292,109]],
      [[274,0],[15,235],[293,-65]],
      [[221,155],[228,-164],[-273,-131]]
    ][area];
    let from=p;
    for(let i=0;i<count;i++){
      let [dx,dy]=pattern[i];
      if(rank>=6&&far&&i>0){dy=-dy;dx=-dx}
      const x=from.x+side*dx,y=from.y+up*dy;
      const o=at(clamp(x<159||x>961?from.x-side*dx:x,154,966),
        clamp(y<175||y>477?from.y-up*dy:y,172,488));
      pts.push(o);from=o;
    }
    const span=(far?142:144)-s.diff*10-Math.min(14,rank*2);
    q.current={pts,id:0,age:0,span,lit:0,miss:0,first:true};
    s.stats.crossings=(s.stats.crossings||0)+1;
    events(s,'warning',{text:'抢滩 · 站稳青印，或用灯线穿印'});
  }
  function nextCurrent(s,q,ok){
    const f=q.current,o=f.pts[f.id];
    if(ok){
      effect(s,'link',o);pop(s,o,'踏浪','#8effea');
      s.p.dash=Math.min(maxDash(s),s.p.dash+1);s.stats.score+=74;ink(s,12);qi(s,12);
    }else{
      f.miss++;s.stats.flooded=(s.stats.flooded||0)+1;
      const e=s.enemies.find(e=>e.id===q.boss);
      // A failed objective is a floor penalty. It doesn't consume an active
      // guard or dodge, and never delivers a second hit during hit recovery.
      if(!s.p.immune&&!s.p.evading&&s.phase==='fight')
        E.suffer(s,14+s.diff*3,e,false,'失守 · 涨潮',{floor:true,shape:'disc'});
      pop(s,o,'失守','#ffab87');
    }
    f.lit=f.age=0;f.first=false;
    if(++f.id===f.pts.length){
      q.current=null;
      const e=s.enemies.find(e=>e.id===q.boss);
      if(e&&!f.miss){
        e.stun=Math.max(e.stun,49);e.move=null;e.poise=Math.min(e.poise,e.posture*.31);
        if(sealAt(s,2)===0){heal(s,Math.ceil(s.p.max*.12));s.p.dash=maxDash(s);pop(s,s.p,'生息','#8df2ee')}
      }
      q.planWait=49;
    }
  }
  function currentTick(s,q){
    const f=q.current,p=s.p,o=f.pts[f.id],near=who=>who&&distance(o,who)<76;
    const active=near(p)||near(q.lamp)||q.afterglow&&!q.afterglow.to&&near(q.afterglow)||s.echo&&near(ghostAt(s.echo));
    f.lit=active?f.lit+1:0;
    if(f.lit>=12){nextCurrent(s,q,true);return}
    if(++f.age>=f.span)nextCurrent(s,q,false);
  }

  // Twelve authored command patterns. Each beat locks the geometry when
  // previewed. Only an explicitly violet field ignores a guard. A lamp line
  // can cut the command, and walking onto its seal works for every weapon.
  function proclamation(s,e,q){
    const L=q.leg,rank=L.rank,t=TIDES[rank],a=angle(e,s.p),p=pos(s.p);
    const direction=(e.fury+rank)%2?1:-1;
    const x=clamp(p.x,248,872),y=clamp(p.y,178,482);
    const node=bound({...offset(e,a+direction*1.05,114),r:41});
    if(distance(node,e)<78)Object.assign(node,offset(e,angle(e,center),114));
    const order=q.edict={node:pos(node),life:0,act:e.fury,age:0,beats:[]};
    const art=(z,life,parry=false,damage=22)=>{
      const time=life+(s.diff===0?14:s.diff===1?6:0);
      const delay=Math.max(0,time-58);
      if(!delay)hostile(s,z,time,damage,e,parry,t.art,{decree:true,placed:true,dodgeOnly:!parry});
      else order.beats.push({z,damage,parry,delay});
      order.life=Math.max(order.life,time);
    };
    const across=(y,n,w=53,parry=false)=>art(lane(at(20,y),at(1100,y),w),n,parry);
    const down=(x,n,w=63,parry=false)=>art(lane(at(x,83),at(x,586),w),n,parry);
    const slice=(o,dir,n,parry=false,w=55)=>art(lane(o,offset(o,dir,1060),w),n,parry);
    const cross=(o,n)=>{slice(at(o.x-399,o.y-252),.563,n);slice(at(o.x+399,o.y-252),pi-.563,n+35,true)};
    const drop=(o,n,size=111)=>art(disc(o,size),n);
    const bend=(n,inside,outside,origin=p)=>art(ring(origin,inside,outside),n);
    switch(rank){
      case 0:across(y,64,59,true);drop(p,105,132);break;
      case 1:
        for(let i=-1;i<=1;i++)slice(e,a+i*.49,63,i!==0,37);
        slice(bound(offset(p,a,238)),a+pi,113,true,47);break;
      case 2:
        down(x-137,68,79);down(x+137,68,79);drop(p,119,137);break;
      case 3:
        drop(p,58,104);bend(106,102,302);drop(at(1120-p.x,660-p.y),140,120);break;
      case 4:
        bend(66,140,510,e);art(disc(e,177),118,true);down(x,164,68);break;
      case 5:
        cross(p,58);art(sector(e,a,533,.55),138);break;
      case 6:
        cross(p,51);drop(p,134,145);bend(181,139,374);break;
      case 7:
        for(const u of [-1,1])down(x+u*137,61,76);
        down(x,104,92);across(y,149,99,true);bend(199,135,444);break;
      case 8:
        bend(61,93,396);drop(p,100);art(sector(e,a,655,.91),151,true);
        art(disc(e,206),195);break;
      case 9:
        for(const u of [-1,1])across(y+u*128,51,69);
        across(y,96,75,true);slice(at(1120-p.x,660-p.y),angle(at(1120-p.x,660-p.y),p),144);
        down(x,190,92);break;
      case 10:
        drop(p,54,139);for(const u of [-1,1])slice(e,a+u*.55,102,false,62);
        slice(e,a,149,true,71);bend(197,105,480,e);break;
      case 11:
        across(y,53,75);drop(p,102,166);bend(149,158,445);
        cross(p,193);art(disc(e,179),273,true);break;
    }
    q.planWait=order.life+25;e.recover=Math.max(e.recover,Math.min(60,order.life));
    events(s,'warning',{text:t.art+' · 踩破青印或收灯截断'});
    s.stats.decrees=(s.stats.decrees||0)+1;
  }
  function cutDecree(s,q){
    const boss=s.enemies.find(e=>e.id===q.boss);
    if(!q.edict||!boss||boss.hp<=0||boss.shift)return;
    for(const z of s.zones)if(z.decree)z.cancelled=true;
    effect(s,'link',q.edict.node);q.edict=null;
    boss.stun=Math.max(boss.stun,46);boss.move=null;boss.poise=Math.min(boss.poise,boss.posture*.44);
    s.stats.sealsCut=(s.stats.sealsCut||0)+1;s.stats.score+=140;
    qi(s,17);ink(s,12);pop(s,boss,'潮令已破','#9affdc');
    if(sealAt(s,2)===1){
      for(const b of s.shots)if(!b.friendly&&distance(b,s.p)<321)reflect(s,b);
      friendly(s,disc(boss,145),214,133,'echo');pop(s,boss,'惊涛','#ffd08b');
    }
  }
  function tideDuel(s,q){
    const e=s.enemies.find(v=>v.id===q.boss);
    if(!e||e.hp<=0||e.spawn||e.shift)return;
    if(q.edict){
      if(distance(q.edict.node,s.p)<52){cutDecree(s,q);return}
      const d=q.edict;
      d.age++;
      for(const beat of d.beats)if(beat.delay===d.age){
        hostile(s,beat.z,58,beat.damage,e,beat.parry,TIDES[q.leg.rank].art,
           {decree:true,placed:true,dodgeOnly:!beat.parry});
      }
      if(--d.life<=0)q.edict=null;
    }else if(q.turnCast!==e.fury&&!q.plan&&!q.call&&!s.smith?.sig){
      q.turnCast=e.fury;
      proclamation(s,e,q);
    }
  }
  function tideClear(s){
    const q=s.road.room,L=q.leg,v=s.road.voyage;
    if(L.turn===2){
      if(v.routes[L.rank]){
        // Ambush branch. No retainer and a burst of stagger damage on
        // entering the duel, without changing its telegraph schedule.
        s.p.qi=100;s.p.ink=100;
      }else{
        if(v.flames<3)v.flames++;else s.rolls++;
        heal(s,Math.ceil(s.p.max*.25));
      }
    }
    if(L.boss){
      v.clears|=1<<L.rank;
      if(!s.roomHits)v.flawless|=1<<L.rank;
      s.rolls++;
    }
  }
  function tideRetry(s){
    if(s?.mode!==7||s.phase!=='lost'||s.retired||s.recorded||!s.road.voyage.flames)return false;
    const r=s.road,v=r.voyage,c=r.room.checkpoint;
    v.flames--;v.spent++;
    s.stats={...c.stats};s.books=[...c.books];s.rolls=c.rolls;s.revived=c.revived;
    s.p.hp=s.p.max;s.p.qi=Math.max(45,c.qi);s.p.ink=100;s.cause='';s.used=null;
    enter(s);return true;
  }
  function validTide(s,index){
    const r=s.road,v=r.voyage,q=r.room,L=q?.leg;
    if(!v||!L||!integer(v.signs,(1<<Math.floor(s.cleared/12))-1)||!Array.isArray(v.routes)||v.routes.length!==12||v.routes.some(x=>!integer(x,1))||
      v.routes.some((x,i)=>i*4>=s.cleared&&x)||!integer(v.flames,3)||!integer(v.spent,15)||
      v.clears!==(1<<Math.floor(s.cleared/4))-1||!integer(v.flawless,v.clears)||
      v.flames+v.spent>(s.diff>=2?1:2)+v.routes.filter((path,i)=>!path&&i*4+3<=s.cleared).length||index>47)return false;
    const m=q.m,o=q.sigil,b=q.afterglow;
    if(q.sigilWait!=null&&!integer(q.sigilWait,273)||
       o&&(!point(o)||!integer(o.kind,1)||o.kind!==sealAt(s,0)||typeof o.ready!=='boolean'||!integer(o.left,180)||!o.left)||
       b&&(!point(b)||sealAt(s,1)!==Number(!!b.to)||b.to&&!point(b.to)||!integer(b.left,b.to?30:180)||!b.left))return false;
    if(q.edict&&(!integer(q.edict.age,320)||!Array.isArray(q.edict.beats)||q.edict.beats.length>9||
       !q.edict.beats.every(v=>v&&point(v.z)&&integer(v.delay,300)&&integer(v.damage,32)&&
        (v.z.shape!=='lane'||point(v.z.to)))))return false;
    if(q.edict&&(!L.boss||q.current||!point(q.edict.node)||!integer(q.edict.life,320)||!q.edict.life||!integer(q.edict.act,2)))return false;
    if(tideKey.includes(m)){
      if(!Array.isArray(q.objs)||m!=='u'&&q.objs.length!==q.goal||!integer(q.armed,62))return false;
      if(m==='y'&&(!Array.isArray(q.towers)||q.towers.length!==q.goal||!q.towers.every(point)))return false;
      if(q.armed&&(!point(q.fireLine)||m==='y'&&!point(q.fireLine.to)))return false;
      if(m==='j'&&(!integer(q.duration,200)||!integer(q.timer,220)))return false;
      if(m==='n'&&!q.objs.every(o=>o&&integer(o.heat,52)&&integer(o.cold,242)))return false;
      if(m==='u'&&(!integer(q.runner,1e9)||q.runner&&!s.enemies.some(e=>e.id===q.runner&&e.rider&&Math.abs(e.rider.dir)===1&&integer(e.rider.delay,70))))return false;
    }
    return true;
  }

  function woundLimit(e,n){
    if(e.roadSkin>=6&&e.fury<2){
      const floor=Math.ceil(e.max*(e.fury?.34:.68));
      if(e.hp-n<=floor){e.shift=true;return Math.max(0,e.hp-floor)}
    }
    return n;
  }
  // Six-gate duels stay in combat. The campaign alone sends the player
  // into its puzzle interludes; the two health gates here start new forms.
  function turnDuel(s,e,q){
    const L=q.leg;
    E.Tactics.reset(s);interrupt(s,e);
    s.zones=s.zones.filter(z=>z.good||z.owner!==e.id&&z.scheme==null&&!z.weather);
    s.shots=s.shots.filter(b=>b.friendly);
    q.gap=null;q.snow=0;q.until=0;
    e.fury++;e.enraged=true;e.special=1;e.move=null;e.shift=false;
    e.cd=10;e.stun=e.break=e.follow121=e.back121=e.burn=e.slow=e.standardLife=0;
    e.poise=e.posture;e.recover=18;e.duel=null;
    q.planWait=55;q.echoAt=Math.max(q.echoAt,s.roomTime+156);
    if(s.smith)E.Smith.interrupt(s,e);
    q.current=null;drawCurrent(s,e,q);
    if(s.road.voyage)q.edict=null;
    else if(!q.current&&(L.rank>=2||L.rank===1&&e.fury===2))climate(s,L.area,e.fury);
    if(!q.current&&(L.rank>=5||L.rank===4&&e.fury===2)&&(!s.road.voyage||L.rank>=8&&e.fury===2)&&!s.mirror)
      enemyGhost(s,s.used||s.highlight||cut(s)||drillClip(s.weapon));
    effect(s,'rage',e);qi(s,10);ink(s,15);
    if(!q.current)events(s,'warning',{text:orderName(s.road)+' · 第'+SIGN[1+e.fury]+'式'});
  }
  function withdraw(s,e){
    const r=s.road,q=r.room,a=r.area,seq=seals[a],m=seq[e.fury];
    const calls=q.casts,taken=q.claimed;
    E.Tactics.reset(s);
    e.fury++;e.enraged=true;e.special=1;e.move=null;e.cd=8;e.back121=0;e.spawn=0;
    e.stun=e.break=e.slow=e.burn=e.recover=e.follow121=0;e.shift=false;
    e.poise=e.posture;e.standardLife=0;if(e.duel)Object.assign(e.duel,{screen:0,window:0,pressure:0,orbit:0,releases:0,pins:0,stream:0,anchor:null,last:s.stats.attacks});
    effect(s,'rage',e);s.enemies=[];s.shots=[];s.zones=[];s.order121=null;s.mirror=null;
    s.next=-1;s.wave=-1;s.waves=[];s.mark=null;
    Object.assign(q,{m,n:0,timer:0,guardian:e,lamp:null,cd:0,cut:0,gap:null,extra:s.roomTime,goal:3});
    const p=[at(260,218),at(825,438),at(761,210),at(308,436)];
    q.objs=p.slice(0,3);
    if(m==='l')q.objs=[p[0],p[1],p[2]];
    if(m==='d'||m==='f'){
      q.objs.forEach(o=>{o.hp=m==='d'?3:1;o.until=0});
    }
    if(m==='t'){
      q.goal=1;q.tethers=[];q.remedy=null;q.broken=false;
    }
    if(m==='c'){q.goal=2;q.objs=p.slice(0,2);q.duration=132}
    if(m==='x'){
      if(r.kind!==1){
        q.goal=4;q.objs=p;
        // Two fireflies sweep left and two sweep right. A lamp cuts the
        // entire line, so crossing their paths is faster than chasing each.
        q.objs.forEach((o,i)=>{o.vx=[1.8,-1.9,-1.43,1.7][i];o.vy=[1.13,-1.16,1.47,-1.33][i];o.sent=false});
      }else q.objs.forEach((o,i)=>{o.vx=i===0?2:-1.5;o.vy=i===1?-1.12:1.3;o.sent=false});
    }
    if(m==='v'){
      q.goal=r.kind===1?2:a===5?4:3;q.towers=p;q.volley=0;q.cool=38;
      if(a===5&&r.kind!==1)q.towers=[p[0],p[2],p[3],p[1]];
    }
    if(m==='p'){q.goal=a===5?2:1;q.objs=p.slice(0,q.goal*2)}
    if(m!=='v'){
      s.waves=[[a,(a+e.fury+1)%6]];s.next=27;
    }
    E.Tactics.transfer(s,calls,taken);
    if(a===5&&!s.mirror)enemyGhost(s,s.used||s.highlight||cut(s)||drillClip(s.weapon));
    events(s,'warning',{text:LORDS[a][0]+'隐去 · '+OBJECTIVES[m][0]+'破阵'});
  }
  function returnLord(s){
    const r=s.road,q=r.room,e=q.guardian;
    q.relay=null;
    Object.assign(e,at(s.p.x<560?838:282,s.p.y<330?443:219),{spawn:25,dir:0});
    e.dir=angle(e,s.p);e.face=e.x<s.p.x?1:-1;
    s.enemies=[e];s.zones=[];s.shots=[];s.waves=[[e.type]];s.wave=0;s.next=-1;s.mirror=null;
    Object.assign(q,{m:'k',n:0,goal:1,objs:[],guardian:null,lamp:null,cd:0,timer:0,cut:0});
    effect(s,'spawn',e,{r:79});qi(s,14);ink(s,22);
    if((r.bonus&1)&&e.fury===1){
      const c=s.used||s.highlight||s.deck[0]||cut(s)||drillClip(s.weapon);
      if(!s.echo){
        const origin=bound(offset(e,angle(e,s.p)+pi,[84,147,199,182,224,72,109,174,135,209,180,73][c.w]));
        s.echo=E.makeGhost(c,origin,angle(origin,e));s.stats.echoes++;
      }else {s.echo.time=0;s.echo.swapped=false}
      effect(s,'summon',ghostAt(s.echo));pop(s,s.p,'引路图 · 同行','#9bffe2');
    }
    events(s,'warning',{text:LORDS[r.area][0]+' · 第'+SIGN[1+e.fury]+'式'});
  }
  function interrupt(s,e){
    for(const z of s.zones)if(z.followRoad&&z.owner===e.id)z.cancelled=true;
  }
  function after(s,z,e,parried){
    if(!z.after||!e||e.hp<=0||parried||e.break||e.stun)return;
    const b=e.roadSkin>=6,p=pos(e),t=z.target,o=z.origin,a=z.angle,f=e.fury||0;
    const mark=(shape,time,name,red=false,dmg=16)=>{
      if(s.zones.length>32)return;
      hostile(s,shape,time+(s.diff===0?9:0),dmg+f,e,!red,name,{roadStrike:true,followRoad:true});
    };
    const ray=(u,v,r,h,name)=>mark(lane(u,v,r),h,name);
    const far=(dir,d=363)=>bound(offset(p,dir,d));
    switch(z.after){
      case 'drum':{
        const ally=s.enemies.find(v=>v!==e&&v.type<6&&!v.move&&!v.stun&&!v.break&&v.hp>0&&!v.rider&&distance(v,e)<419);
        if(ally){ally.cd=0;pop(s,ally,'催阵','#ffd69b');effect(s,'link',ally)}
        break;
      }
      case 'pincer':{
        for(const side of [-1,1]){
          const start=bound(offset(t,a+side*1.14,338));
          ray(start,offset(start,angle(start,t),704),30,side<0?55:71,'侧弩');
        }
        break;
      }
      case 'snuff':
        if(!s.zones.some(v=>v.dodgeOnly&&!v.cancelled))
          hostile(s,lane(p,o,51),52,20,e,false,'回剪',{roadStrike:true,dodgeOnly:true,placed:true});
        break;
      case 'hook':mark(sector(e,a+pi,b?256:158,1.92),41,'回钩');break;
      case 'wake':mark(disc(o,97),47,'浪尾',true);break;
      case 'leaf':{
        const origin=bound(offset(t,a+pi/2,282)),end=bound(offset(t,a-pi/2,282));
        ray(origin,end,b?51:37,52,'落叶封路');break;
      }
      case 'mine':mark(disc(p,b?142:102),55,'引爆沙雷',true,21);break;
      case 'tracks':
        for(let i=0;i<3+f;i++)mark(disc(along(o,p,(i+1)/(3+f)),83),38+i*15,'连环地火',true,18);
        break;
      case 'ripple':mark(ring(z,z.r+1,z.r+(b?198:132)),47,'外震',true,17);break;
      case 'inside':mark(disc(z,z.inner+6),46,'内破',true,19);break;
      case 'sparks':case 'wings':case 'anvil':
        for(let i of [-1,1])ray(p,far(a+i*(z.after==='anvil'?1.57:.7)),b?57:43,44+(i+1)*8,'分浪');
        break;
      case 'cross':ray(o,p,44,44,'回身断');if(f)ray(far(a-1.57),far(a+1.57),43,69,'纵横');break;
      case 'slash':mark(sector(p,a+pi,174,1.94),42,'回月');break;
      case 'undertow':mark(ring(z,127,334),55,'暗潮回卷',true,20);break;
      case 'tide':case 'gale':case 'forge':case 'starlight':climate(s,s.road.area,s.road.room.weather++);break;
      case 'frost':mark(ring(z,123,314),50,'镜裂',true);if(f)mark(disc(z,116),86,'碎冰',true);break;
      case 'snow':mark(disc(z,107),43,'月心',true);s.road.room.snow=78;break;
      case 'phantom':
        if(!s.mirror)enemyGhost(s,s.used||s.highlight||s.deck[0]||cut(s)||drillClip(s.weapon));
        if(f)mark(disc(z,120),57,'熄星',true);
        break;
    }
  }
  function flight(s,b){
    if(b.friendly){
      if(b.seek){
        const foe=s.enemies.find(e=>e.id===b.seek&&e.hp>0)||nearest(s,b);
        if(foe)b.a=angle(b,foe);
      }
      return;
    }
    if(b.turn&&--b.turn===0){
      b.a+=pi;b.returning=true;
      effect(s,'link',b);
    }
    if(b.split&&--b.split===0&&s.shots.length<54){
      for(const i of [-1,1]){
        shoot(s,b,b.a+i*.43,b.speed*.9,b.damage,b.owner,'hostile',7);
        const q=s.shots[s.shots.length-1];q.moveName121='折枝';q.life=Math.min(b.life,75);
      }
      effect(s,'clash',b,{r:21});
    }
    const x=b.x+Math.cos(b.a)*b.speed,y=b.y+Math.sin(b.a)*b.speed;
    const tx=x<54||x>1066,ty=y<108||y>552;
    if((tx||ty)&&(b.turn>0||s.road?.law===3&&!b.bounced)){
      if(b.turn){b.turn=0;b.a+=pi;b.returning=true}
      else{if(tx)b.a=pi-b.a;if(ty)b.a=-b.a;b.bounced=true}
    }
  }


  // Boss footwork is shared by the nine-stage game and the campaign. Only
  // distance, elapsed movement and released attacks are observed. A weapon
  // swap alone cannot change the response, hit points or damage multiplier.
  const COUNTERS=[
    ['踏阵回扑','横移躲扑，再绕到落点背后踏碎青印。'],
    ['照箭壁','连射同一方向会引来金弧。停火绕侧、越过金弧，或满条弹回反矢。'],
    ['封天环','留在青圈内，或满条招架。踏入旗位、用灯线穿过旗位都能提前拆阵。'],
    ['双门截路','两边依次合拢，横移后折返。'],
    ['唤阵','边卫将从侧后切入，先破阵或迎上去。'],
    ['归星伏弩','星箭由场外向原地合拢。往空隙走。'],
    ['截风索','同向绕射会招来截风索。折返出金扇、进青圈踩旗，或满条招架。']
  ];
  const beats=[
    [0,4,2,1,3,5],[2,1,5,0,3,4],[3,4,1,5,0,2],
    [0,1,4,2,5,3],[5,1,3,4,0,2],[4,0,2,1,3,5],
    [2,5,1,3,4,0],[1,3,0,4,5,2],[3,5,4,0,1,2]
  ];
  // A fixed standard remains behind when the boss moves. Step on its peg or
  // cut across it with a lamp line to abort the sweep. The other escapes are
  // the inside refuge, parry, dash and (for the fan) reversing direction.
  function plant(s,e,k,a,d){
    const f=e.duel,spin=f.orbitDir||1;
    const v=k===2?ring(e,211,1260):{...pos(e),shape:'sweep',inner:196,r:1290,a:a+spin*.50,arc:.68,spin};
    const t=k===2?Math.round(clamp(54+(d-210)/5.2,72,138)):63;
    const peg=bound(offset(e,a,134));
    const life=Math.max(t,(e.move?.life||0)+39);
    hostile(s,v,life,19,e,true,COUNTERS[k][0],{challenge:k,kind:'standard',roadStrike:true,
      peg,axis:a,lock:pos(s.p)});
    effect(s,'link',peg);
    if(k===6)s.stats.sweeps=(s.stats.sweeps||0)+1;
    if(s.spar121&&!s.spar121.names.includes(COUNTERS[k][0]))s.spar121.names.push(COUNTERS[k][0]);
    // Timed follow-ups stay separate from the standard's impact.
    if(!e.move)e.cd=Math.max(e.cd,life-19);
    e.standardLife=life;
  }
  function unpin(s,z,e){
    if(e)e.standardLife=0;
    z.cancelled=true;effect(s,'break',z.peg,{r:43});pop(s,z.peg,'拆旗 · 追击','#99ffe6');
    s.stats.unpins=(s.stats.unpins||0)+1;
    if(e?.duel){e.duel.screen=0;opening(s,e,z.axis)}
  }
  function standards(s){
    for(const z of s.zones){
      if(!z.peg||z.cancelled)continue;
      const e=s.enemies.find(v=>v.id===z.owner&&v.hp>0);
      if(!e){z.cancelled=true;continue}
      if(distance(s.p,z.peg)<54)unpin(s,z,e);
    }
  }
  function challenge(s,e){
    if(s.practice||s.spar121?.focus===7||s.spar121?.form===2||e.spawn>0||e.hp<=0||s.road?.room?.current||s.road?.room?.edict)return;
    const p=s.p,d=distance(e,p),obs=s.observe121;
    const f=e.duel||(e.duel={wait:0,pressure:0,casts:0,last:s.stats.attacks,
      screen:0,mirror:0,window:0,side:0,kind:-1,open:0,resets:0});
    if(f.wait>0)f.wait--;
    if(e.standardLife>0)e.standardLife--;
    if(f.screen>0){f.screen--;if(f.mirror>0)f.mirror--}
    if(e.break||e.stun){f.screen=0;f.window=0}
    if(f.window>0){
      f.window--;
      if(f.window>0&&!e.stun&&distance(p,f.spot)<51){
        f.window=f.screen=0;f.resets++;f.wait=Math.max(f.wait,80);
        e.move=null;e.cd=13;e.recover=0;e.stun=54;e.follow121=0;e.back121=0;
        interrupt(s,e);
        pop(s,e,'卸势 · 追击','#91ffe9');effect(s,'break',e,{r:55});
        s.stats.flanks=(s.stats.flanks||0)+1;
        if(s.smith){E.Smith.interrupt(s,e);e.smithOpen=98}
      }
    }
    // Once the fighter actually closes the gap the pressure fades quickly.
    f.pressure=clamp(f.pressure+(d>269?1+Math.min(1,Math.max(0,s.stats.attacks-f.last))*15:d<210?-4:-1),0,220);
    // Signed tangential movement, ignoring the boss's own motion. A dash,
    // changing direction or coming inside breaks this pattern. The sector
    // never follows the player after the wind-up has started.
    const lateral=obs&&d>269?((p.x-e.x)*obs.vy-(p.y-e.y)*obs.vx)/d:0;
    if(d<=249||p.evading){
      f.orbit=f.releases=f.pins=f.stream=0;f.anchor=null;
    }else if(Math.abs(lateral)>.58){
      const side=Math.sign(lateral);
      if(f.orbitDir!==side){f.orbitDir=side;f.orbit=0;f.releases=0}
      f.orbit=Math.min(180,(f.orbit||0)+Math.abs(lateral));
    }else if(f.orbit){
      f.orbit=Math.max(0,f.orbit-.74);
      if(!f.orbit)f.releases=0;
    }
    // Count actual releases within one small patch of ground. Walking to a
    // different firing lane clears it, even when the range is unchanged.
    if(d>269&&!p.evading){
      if(!f.anchor||distance(p,f.anchor)>71){f.anchor=pos(p);f.pins=0}
      if(s.stats.attacks>f.last){
        if(f.orbit>0)f.releases=(f.releases||0)+1;
        f.pins=(f.pins||0)+1;
      }
    }
    f.last=s.stats.attacks;
    const focus=s.spar121?.focus;
    const threshold=focus>=0?1:114-s.diff*8;
    if(s.road?.room?.call||s.road&&s.smith?.sig||f.wait||f.pressure<threshold||d<=249||e.break||e.stun||e.follow121>s.tick||
      s.order121?.final||s.order121?.id===e.id&&s.zones.some(z=>z.order121===e.id&&z.life>0))return;
    const seq=beats[e.roadSkin>=6?e.roadSkin-3:e.type-6];
    const barrage=f.stream>=3&&s.tick-f.crossed<=57&&f.kind!==1;
    const circling=f.orbit>=61&&f.releases>=1&&f.kind!==6;
    const pinned=f.pins>=2&&f.kind!==2;
    let k=focus>=0?focus:barrage?1:circling?6:pinned?2:seq[(f.pattern||0)%6];
    if(!(focus>=0)&&k===f.kind)k=seq[((f.pattern||0)+1)%6];
    const banner=k===6||k===2;
    if(!banner&&(e.move||e.recover||e.back121)||banner&&e.move?.life>29)return;
    if(k!==6)f.pattern=(f.pattern||0)+1;
    f.orbit=f.releases=f.pins=f.stream=0;f.anchor=null;
    if(k===4&&(s.enemies.length>=4||s.spar121&&!s.road||s.road?.room.call||s.enemies.some(v=>v.retainer)))k=3;
    const a=angle(e,p),t=aimAhead(p,19),dir=angle(e,t);
    const cue=(z,frames,kind='hit',extra={})=>{
      wind(s,e,z,COUNTERS[k][0],frames,19,true,kind,{challenge:k,roadStrike:true,axis:dir,lock:pos(t),...extra});
      e.move.link121=false;e.dir=dir;e.step++;e.follow121=0;
    };
    f.casts++;f.kind=k;f.wait=196-s.diff*12;f.pressure=0;
    s.stats.counters=(s.stats.counters||0)+1;
    if(k===0){
      const dest=bound({...offset(t,dir,79),r:e.r});
      cue(lane(e,dest,65),61,'rush');
    }else if(k===1){
      f.screen=168;f.axis=a;f.mirror=0;f.pulses=0;
      cue({...pos(e),shape:'rays',a:dir,count:5,spread:.31,speed:6.3},60,'shoot');
    }else if(banner){
      plant(s,e,k,a,d);
    }else if(k===3){
      const axis=a+(f.casts%2?1:-1)*.62;
      const l=lane(offset(t,axis,-721),offset(t,axis,721),68);
      cue(l,55,'slam',{axis});
    }else if(k===4){
      cue(disc(t,111),61,'rune');
    }else{
      cue(disc(t,127),62,'rune');
    }
    events(s,'warning',{text:COUNTERS[k][0]+' · '+['侧闪绕后','绕弧或弹反','近身入青圈','横移再折返','敌袭身后','离开星心','折返或进青圈'][k]});
  }
  function opening(s,e,axis){
    const f=e?.duel;
    if(!f||e.hp<=0||e.stun||e.break||s.road&&(s.road.room.plan||s.road.room.call||s.smith?.sig))return;
    // Prefer a rear opening. If a wall would eat the opening, put it on
    // the free flank instead. Its coordinates stay committed for the cue.
    let dest;
    for(const d of [pi,pi*.5,-pi*.5,0]){
      dest=bound(offset(e,axis+d,90));
      if(distance(dest,e)>72)break;
    }
    f.spot=dest;f.window=79;
  }
  function resolveCounter(s,e,z,parried){
    if(!e?.duel||e.hp<=0||parried)return;
    const f=e.duel,k=z.challenge;
    if(k==null){
      if(!z.followRoad&&!z.order121&&z.kind!=='shoot'&&distance(e,s.p)<234&&s.tick>=f.open){
        opening(s,e,z.a??e.dir);f.open=s.tick+165;
      }
      return;
    }
    const t=z.lock,a=z.axis;
    const mark=(v,ticks,name)=>hostile(s,v,ticks,17,e,true,name,{followRoad:true,roadStrike:true});
    if(k===0)mark(lane(pos(e),pos(z),39),52,'折返爪');
    if(k===3)mark(lane(offset(t,a+1.24,-710),offset(t,a+1.24,710),64),45,'截路后手');
    if(k===4){
      const aim=angle(e,t);
      for(let j=0;j<(s.diff>=2?2:1);j++){
        const at=bound({...offset(t,aim+(j?1:-1)*1.31,225),r:22});
        if(distance(at,s.p)<119)Object.assign(at,bound(offset(s.p,angle(s.p,center),229)));
        const v=E.addFoe(s,j?0:5,at.x,at.y,j+1);
        v.roadSkin=v.type;v.attackIndex=0;v.spawn=41;
        if(s.road)s.road.seen|=1<<v.type;
        effect(s,'spawn',v,{r:48});
      }
    }
    if(k===5)for(let i=0;i<3;i++){
      const u=bound(offset(t,a+2*pi*i/3,460));
      mark(lane(u,pos(t),38),46+18*i,'伏弩');
    }
    opening(s,e,a);
  }
  // A short, fixed facing screen intercepts only missiles crossing it from
  // outside. Counters, flanking, a dash through it and lamp pulls bypass it.
  function screen(s,b,prev){
    if(!b.friendly||b.source==='return'||b.life<=0)return false;
    for(const e of s.enemies){
      const f=e.duel;
      if(!f||e.hp<=0||e.stun||e.break||distance(e,b)>=138||distance(e,prev)<138)continue;
      const bearing=angle(e,b);
      if(!f.screen){
        if(b.source==='basic'&&distance(e,s.p)>249){
          f.stream=s.tick-f.crossed<=47&&E.delta(f.azimuth,bearing)<.72?(f.stream||0)+1:1;
          f.crossed=s.tick;f.azimuth=bearing;
        }
        continue;
      }
      if(E.delta(f.axis,bearing)>1.00)continue;
      b.life=0;effect(s,'clash',b,{r:22});
      if(!f.mirror&&f.pulses<4){
        f.mirror=27;f.pulses++;
        const a=b.a+pi;
        hostile(s,{...pos(b),shape:'rays',a,count:1,spread:0,speed:7.4},30,14,e,true,'照壁反矢',
          {kind:'shoot',followRoad:true,roadStrike:true});
      }
      return true;
    }
    return false;
  }
  function validity(s){
    const r=s.road;
    const index=s.cleared-(s.phase==='pick'?1:0),journey=r.kind===4;
    if((journey?!validLeg(s,index):!validSpec(r)||s.mode!==0||r.room?.leg!=null)||r.v!==1||s.diff!==r.diff||!integer(r.diff,3)||r.kind===1&&r.diff!==1||
      !integer(r.lines,1e8)||!integer(r.returnShots,1e8)||!integer(r.lineHits,1e8)||!integer(r.hits,1e8)||!integer(r.rune,5)||!integer(r.used,99999)||
      !integer(r.bonus,3)||!integer(r.seen,4095)||r.result||!Array.isArray(r.gifts)||
      r.gifts.length>GIFTS.length||new Set(r.gifts).size!==r.gifts.length||!r.gifts.every(x=>integer(x,9)))return false;
    const q=r.room;
    if(!q||(q.guardian?'k':q.m)!==r.steps[journey?index%r.steps.length:index]||!integer(q.n,100)||!integer(q.goal,100)||q.n>q.goal||
      !Array.isArray(q.objs)||q.objs.length>12||!q.objs.every(point)||!point(q.foot)||q.lamp&&!point(q.lamp)||
      q.cut&&!point(q.beam)||!q.checkpoint?.stats||!Array.isArray(q.checkpoint.books)||
      !q.checkpoint.books.every(x=>integer(x,23)))return false;
    const f=q.current;
    if(f&&(!q.leg?.boss||!Array.isArray(f.pts)||f.pts.length<1||f.pts.length>3||!f.pts.every(point)||
      !integer(f.id,f.pts.length-1)||!integer(f.age,160)||!integer(f.lit,12)||!integer(f.span,160)||f.span<85||!integer(f.miss,3)))return false;
    if(q.guardian&&(q.guardian.id!==q.boss||r.steps[s.cleared]!=='k'||!integer(q.guardian.roadSkin,11)||!ALL.includes(q.m)))return false;
    if(q.m==='v'&&(!Array.isArray(q.towers)||q.towers.length!==4||!q.towers.every(point)||
        q.volley&&(!point(q.volley)||!integer(q.volley.index,3)||!Number.isFinite(q.volley.life))))return false;
    if(q.m==='t'&&(!Array.isArray(q.tethers)||q.tethers.length>3||q.remedy&&
        (!point(q.remedy)||!integer(q.remedy.type,5)||!integer(q.remedy.life,420))))return false;
    if(q.m==='a'&&(!point(q.boat)||!Array.isArray(q.route)||q.route.length!==6||!q.route.every(point)))return false;
    if((q.m==='o'||q.m==='g')&&!point(q.home)||q.m==='o'&&q.objs.length!==q.goal)return false;
    if(['a','c','g'].includes(q.m)&&(!integer(q.duration,10000)||!q.duration))return false;
    if('lwofdpcx'.includes(q.m)&&q.objs.length!==q.goal*(q.m==='p'?2:1))return false;
    if(q.m==='o'&&q.carry!==-1&&!integer(q.carry,q.goal-1))return false;
    return s.choices.every(x=>integer(x,23)||integer(-x-2,9))&&s.waves.length<=9&&s.waves.every(w=>Array.isArray(w)&&w.length<=8&&w.every(t=>integer(t,8)))&&
      s.enemies.every(e=>(e.roadSkin==null||integer(e.roadSkin,11))&&
        (e.patrol==null||journey&&e.type<6&&e.patrol===patrolAt(q.leg.rank)));
  }
  return {TIDES,PATROLS,patrolAt,patrolStrike,SIGILS,isTideSeal,chooseSeal,sealAt,leaveSigil,chooseTide,isTideFork,tideRetry,tideText,orderName,ride,REGIONS,MISSIONS,OBJECTIVES,WEATHERS,CAPTAINS,LORDS,LAWS,TASKS,RUNES,GIFTS,SIGN,COUNTERS,
    journal,beaten,rank,flags,count,lights,chapterStars,bosses,week,weekly,trial,through,reflected,defeated,code,decode,open,next,title:r=>r.kind===4?E.MODES[r.mode].name:title(r),bonus,leg,expedition,dispel,
    allowance,hitLimit,merit,award,start,spar,setup,tag,choices,take,repairs,retries,retry,hitObj,perfect,tick,status,
    finishCheck,prepare,seals,woundLimit,interrupt,after,flight,validity,challenge,resolveCounter,screen,standards,has};
}
return {bind};
});
