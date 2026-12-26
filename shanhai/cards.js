/* 山海劫 · 纸上行舟。数值、显示、预演与结算共用同一张牌表。 */
'use strict';
(function(S){
const heroes=[
 ['沈照','赤翎刀客',76,'雁回','每回合打出第 3 张锋牌时，追击目标 7 点并抽 1 张。','趁风追击，连续用低费锋牌。','我认得这片海。它曾经不过是书页上一点未干的墨。','#ff916e'],
 ['岳铮','镇海都尉',86,'不动','每回合最多保留 7 点护甲，每场战斗初始护甲 5 点。','先叠护甲，再用盾击反攻。','守住这方寸甲板，身后的千家灯火就不会熄。','#ecc071'],
 ['青蘅','百草医师',72,'引蛊','施加的中毒多 1 层。每回合首次施毒时获得 4 点护甲。','毒能穿甲，守住回合等它发作。','草木可救人，也可叫蛟龙沉睡。','#84e5a4'],
 ['白澜','听潮笛师',70,'余音','每回合首次在出牌阶段抽到牌时，回复 1 气。','用抽牌带动气力，打出长连招。','潮退以后，你听见的才是海底真正的声音。','#84d7ff'],
 ['灼华','浴火行者',82,'炼心','每回合前两次损失生命时各加 1 力量。胜战回复 3 生命。','用血换力量，再靠汲取稳住血线。','我所寻找的那簇火，连海水也浇不灭。','#ffae64'],
 ['陆砚','机关弩手',73,'百工','战斗开始获得 2 机巧。机巧在回合末自动射击随机敌人。','装配机巧并触发齐射，越战越强。','一根弦拉开四海的距离，一根针缝好天的裂痕。','#6de4d0'],
 ['星野','逐电猎手',72,'落星','每回合开始给生命最高的敌人 2 星痕。每次攻击每层星痕追加 1 伤害。','锁定星痕目标，用连射放大伤害。','星星从没落下，它们只是换了一张弓。','#d1a8ff'],
 ['墨隐','执笔书生',74,'点睛','每回合前两张焚去的牌各使你抽 1 张并对全敌造成 3 伤害。','焚牌换取新牌，让牌库越转越快。','若命数写在这卷纸上，我就从结尾处落笔。','#ffe5a8']
].map(([name,title,hp,skill,passive,tip,line,color],id)=>({id,name,title,hp,skill,passive,tip,line,color}));
const words={
 hit:'攻击#',twice:'攻击#×2',triple:'攻击#×3',five:'攻击#×5',all:'群攻#',pair:'群攻#×2',pierce:'穿甲攻击#',
 armor:'护甲+#',draw:'抽#张',qi:'回#气',hurt:'失去#生命',heal:'回复#生命',leech:'汲取#',strength:'力量+#',dex:'坚守+#',
 weak:'虚弱#',open:'破绽#',slow:'全敌虚弱#',expose:'全敌破绽#',poison:'中毒#',venom:'全敌中毒#',mark:'星痕#',sky:'全敌星痕#',
 thorns:'反刺+#',regen:'回春+#',forge:'机巧+#',repair:'净除负面',charge:'下回合多#气',reserve:'下回合多抽#张',keep:'下回合保甲',
 bash:'再攻击护甲值的#%',spent:'再攻击本回合已出牌数×#',rush:'本回合每张先前锋牌追加攻击#',low:'半血以下再攻击#',
 shred:'摧毁敌甲',rage:'本战每次失血追加攻击#',fury:'每损失5生命追加攻击#',siphon:'中毒时汲取#',sprout:'每层毒再攻击#',
 double:'中毒翻倍',burst:'立刻结算#次毒，不减层',drone:'机巧齐射#次',salvage:'消耗所有机巧，每点群攻#',
 stars:'每层星痕追加攻击#',detonate:'消耗目标星痕，每层穿甲攻击#',echo:'下#张锋牌重复一次',
 recall:'取回弃堆顶#张',seek:'将牌堆首张锋牌入手',toss:'弃最左#张，再抽等量',purge:'焚去最左#张',
 ash:'每张焚牌追加攻击#',after:'每张焚牌获得#护甲',blade:'加入#张飞刃',barrier:'每回合起手护甲+#',flow:'每回合多抽#张',
 storm:'回合末群攻#',blood:'每回合失去1生命并获#力量',discount:'下一张牌减#气',drawhit:'本回合额外抽过的每张牌追加攻击#',
 parry:'本回合每被攻击一次反击#',focus:'下次攻击牌增伤#',empty:'手牌不超过2张时回#气',stun:'抵消目标本轮行动',gift:'本战结束多#钱',
 clamp:'本轮所受每段攻击至多#',exhaust:'焚去',retain:'留手',first:'先手',bad:'不可打出',rust:'留在手中时回合末失去#生命'
};
const pools=['基础','赤翎','镇海','百草','听潮','浴火','机关','逐电','执笔','游侠','方术','传说'];
// 每行是牌名、牌色、原费/精炼费和顺序效果。竖线区分精炼数值。
const rows=`
斩浪 锋1 hit7|10
架势 御1 armor6|9
踏云 术0 draw1|2
舵击 锋2 hit12|16 weak1|2
扬帆 术1 draw2|3 reserve1
回桨 御1 armor5|7 draw1
穿云箭 锋1 pierce8|12
护心镜 御1 armor7|10 repair
海上生明月 术1 qi2|3 draw1 exhaust
荡寇 锋1 all6|9
避风港 御2 armor14|19
惊涛 锋2 twice7|10
星图 术0 mark2|3 draw1
浪里藏锋 御1 armor6|8 focus3|5
双燕 锋1 twice4|6
天风 术0/0 toss2|3 armor3|5
赤羽 锋0 hit4|6
掠影 锋1 hit6|9 draw1
飞雁 御1 armor6|9 blade1
旋刃 锋1 pair3|5
追月 锋1 hit5|8 rush4|6
拂衣 术0 blade2|3 exhaust
雁阵 锋2 triple5|7
断水 锋1 hit9|12 open1
回风 御1 armor5|8 spent2|3
闪身 御0 armor4|6 retain
试锋 术0 focus6|9 seek exhaust
赤霞 锋2 all11|15 blade1
千里快哉 术1/0 echo1 draw1 exhaust
百鸟朝凤 锋2 five4|5
斩鲸 锋2 hit13|17 spent4|5
红莲舞 术2/1 storm5 blade2 exhaust
撞盾 锋1 hit4|6 bash75|100
城垣 御1 armor8|11
拒马 御1 armor5|8 thorns2|3 exhaust
金刚杵 锋2 hit10|14 armor7|9
扎营 御1 armor6|9 keep
狮吼 术1 slow2|3 armor4
守关 御0 armor4|6 first
破城 锋1 shred hit10|13
玄武甲 御2 armor16|21 retain
铁壁 术1 dex2|3 exhaust
背水 御1 armor8|11 parry6|9
出垒 锋1 bash125|160
连营 御2 barrier4|6 exhaust
镇海印 术1/0 keep draw2 exhaust
长城 御2 armor16|22 keep
不动如山 锋2 armor10|14 bash100|125
青蛇 锋1 hit5|8 poison3|4
调息 御1 armor6|9 poison2
见血封喉 术1 poison6|9
百草香 御1 armor5|7 regen2|3 exhaust
蜃楼 术0 poison3|5 exhaust
蚀骨 锋1 hit6|9 siphon4|6
蛇舞 锋2 twice6|9 poison5
山岚 术1 venom4|6
紫叶 御1 armor8|10 weak1
双生蛊 术2/1 double exhaust
灵芝 术0 repair heal4|7 exhaust
毒潭 锋2 all8|11 venom4|6
万物生 锋1 hit4|7 sprout1|2
走脉 术1 burst1|2 exhaust
青囊 御2 armor10|14 regen4|5 exhaust
蛊王 术2 venom8|11 slow1 exhaust
流水 锋1 hit7|9 draw1
听风 术0 draw2|3 toss1
潮衣 御1 armor5|8 draw1
水龙吟 锋1 hit6|8 drawhit2|4
借潮 术0 charge1|2 draw1 exhaust
折柳 御0 armor3|5 draw1 exhaust
归舟 术1 recall2|3
激流 锋2 hit13|17 draw2
弦外之音 术1 draw3|4 discount1
空山 御1 armor7|10 empty1
长笛 锋1 hit8|11 reserve1
古调 术1/0 seek qi1 exhaust
海啸 锋2 pair6|8 draw1
山雨 御1 armor7|9 charge1 exhaust
高山流水 术2/1 flow1 dex1 exhaust
万顷波光 锋1 all7|10 drawhit3|4
炽拳 锋1 hurt2 twice5|7
护火 御1 armor7|10 regen1
饮焰 锋1 leech5|7
血誓 术0 hurt3 qi1|2 draw1 exhaust
火种 术1 hurt2 strength2|3 exhaust
烧身 御0 hurt2 armor9|12
破晓 锋1 hit8|11 low8|12
烈阳 锋2 hurt3 all15|20
赤练 锋1 hit5|8 rage2|3
不屈 御1 armor8|11 repair retain
烬火 术1 blood1|2 exhaust
裂山 锋2 hit14|18 fury2|3
活血 术1 heal7|10 draw1 exhaust
涅槃 御2 armor13|18 regen3 exhaust
焚城 锋2 hurt4 triple7|9
逐日 锋2 leech9|12 low12|17 exhaust
机弩 锋1 hit6|8 forge1
铸件 御1 armor6|8 forge1
飞轮 术1 forge2|3 exhaust
雁翎钉 锋0 hit4|6 forge1 exhaust
鸣镝 锋1 hit6|9 drone1
齿轮 御1 armor7|10 draw1
折翼弩 锋1 triple3|4
拆解 术0 salvage4|6 qi1
连机 术1 forge1|2 drone1
铁蒺藜 御1 thorns3|5 armor5 exhaust
机巧鸟 术0 draw1|2 forge1 exhaust
穿山 锋2 pierce13|17 forge2
千机阁 术2 forge4|6 exhaust
铜墙 御2 armor14|18 forge2
火力齐发 锋2 all9|13 drone2
天工 术1 drone2|3 draw1 exhaust
引星 锋1 mark2|3 hit6|8
避雷 御1 armor6|9 mark2
闪电箭 锋1 twice4|5
观星 术0 sky2|3 draw1 exhaust
追星 锋1 hit5|8 stars2|3
弦月 御1 armor7|10 reserve1
霹雳 锋2 triple4|6
坠星 锋0 detonate3|5
惊弓 术1 mark3|5 weak2
碧落 锋1 all5|7 sky1|2
引雷 御0 armor4|6 mark1 exhaust
长虹 锋2 mark2|3 triple4|5
北斗 术1 sky4|6 draw1 exhaust
惊雷 术2/1 stun mark4 exhaust
昼星 锋2 pair7|9
流星雨 锋2 five3|4
竭墨 锋0 hit7|10 exhaust
泼墨 御1 armor8|11 draw1 exhaust
裁纸 术0 blade2|3 exhaust
落笔 锋1 hit7|10 ash2|3
留白 御1 armor5|8 after2|3
烧简 术0 purge1 draw2|3
行草 锋1 hit10|14 blade1 exhaust
断章 锋1 open2|3 hit6|8
点墨 术1 strength2|3 exhaust
残卷 御0 armor6|9 exhaust
临帖 术0 recall1|2 exhaust
墨龙 锋2 all12|16 ash2|4
铁画银钩 锋1 twice6|8 exhaust
大写意 术1 purge2 qi2|3 draw2 exhaust
丹青不朽 御2 barrier4|6 blade2 exhaust
一笔开天 锋2 hit14|18 ash4|6 exhaust
飞刀 锋0 hit5|7 exhaust
破阵 锋1 open2|3 hit5|8
绊马索 术0 weak1|2 draw1 exhaust
解围 御1 armor7|9 slow1 exhaust
龙胆 锋2 hit14|18 low8|12
踏雪 术0 discount1|2 draw1 exhaust
鸣金 御1 armor8|11 recall1
凿船 锋1 shred hit8|12 draw1
败中求胜 术0 hurt2 draw2|3
飞檐 御0 armor5|7 toss1
千军 锋2 all12|15 weak1
兵符 术1 strength2|3 first exhaust
风骨 御1 dex1|2 armor5 exhaust
围魏救赵 锋1 hit7|10 weak1
奇袭 锋0 hit6|9 first exhaust
藏兵 御1 armor8|11 retain
山鬼 术1 poison4|6 mark2
请神 术2 strength3|4 dex1 exhaust
伏羲针 锋1 pierce7|9 poison2
春雨 御1 armor5|8 regen2 exhaust
封江 术1 slow2|3 expose1
七星灯 术1 regen4|6 exhaust
阴阳鱼 御1 armor7|10 qi1 exhaust
驱邪 术0 repair draw1|2 exhaust
傀儡 术1 forge2|3 armor3 exhaust
落雷 锋2 hit17|22 mark2
魅影 术1/0 echo1 exhaust
同舟 御2 armor12|16 draw2
山河令 术1 charge2|3 reserve2 exhaust
招魂 锋1 hit7|10 recall1
飞升 术1 qi2|3 purge1 exhaust
藏锋诀 御1 armor8|11 focus4 retain
天地一剑 锋3/2 pierce29 exhaust
神农鼎 术2 venom8|12 heal4 exhaust
金钟罩 御1 clamp3|2 armor5 exhaust
定海针 锋2 hit16|21 stun exhaust
息壤 御1 barrier3|5 exhaust
雷公鼓 术2 storm6|9 exhaust
造化炉 术2 forge4|5 drone1 exhaust
落日弓 锋3 sky3|4 pair10|12
仙人指路 术0 seek discount2|3 exhaust
凤凰羽 术1 heal10|15 repair exhaust
逐鹿 锋2 all13|16 gift10|15 exhaust
乾坤袋 术0 draw3|4 charge1 exhaust
青龙偃月 锋2 open2 hit16|21
玄冥令 御2 armor16|21 thorns4 exhaust
东风起 术1 echo2|3 exhaust
归墟 锋3 all23|28 expose2 exhaust
飞刃 锋0 hit4|6 exhaust
朽锚 劫0 bad
烧痕 劫0 bad rust2
瘴气 劫0 bad rust1
`.trim().split('\n');
const cards=rows.map((line,id)=>{
 const [name,tag,...effects]=line.trim().split(' ');
 const [cost,plus=cost]=tag.slice(1).split('/').map(Number);
 const type=tag[0], ops=effects.map(t=>{
  const [,key,n,plus]=t.match(/^([a-z]+)(\d+)?(?:\|(\d+))?$/)||[];
  if(!words[key])throw Error('未定义效果 '+t);
  return [key,+(n||1),+(plus||n||1)]
 });
 const pool=Math.floor(id/16);
 const rarity=id>=193?'劫厄':id===192?'衍生':id<2?'基础':pool===11||pool>0&&pool<9&&id%16>=12?'传说':pool===10||pool>0&&pool<9&&id%16>=7?'珍奇':'寻常';
 return {id,name,type,cost,plus,ops,pool,rarity}
});
const glyphs=[['赤金','攻击每段 +2'],['青玉','打出时护甲 +4'],['白羽','打出时抽 1 张'],['曜石','打出时施加 2 毒'],['紫晶','费用减 1'],['星砂','打出时全敌星痕 +1'],['玄铁','先手且留手'],['琥珀','打出时获得 1 机巧']];
const chants={
 '锋锋锋':['破军','群攻 10'], '御御御':['铁索','护甲 +14，保甲一轮'], '术术术':['乘风','回 2 气，抽 2 张'],
 '锋锋御':['横江','群攻 5，护甲 +5'], '锋锋术':['奔雷','目标受 8 伤，星痕 +2'],
 '锋御御':['回澜','护甲 +8，反刺 +1'], '御御术':['藏潮','护甲 +7，下回合多 1 气'],
 '锋术术':['毒浪','全敌中毒 +4'], '御术术':['灵雨','护甲 +5，抽 2 张'],
 '锋御术':['三才','群攻 5，护甲 +5，回 1 气']
};
function chant(keys){return keys.slice().sort((a,b)=>'锋御术'.indexOf(a)-'锋御术'.indexOf(b)).join('')}
const parts=c=>c.link?[c,c.link]:[c];
const flag=(c,k)=>parts(c).some(v=>cards[v.id].ops.some(o=>o[0]===k)||(v.g===6&&['first','retain'].includes(k)));
const value=(c,op)=>op[c.up?2:1];
const cost=(c,discount=0)=>Math.max(0,Math.min(3,parts(c).reduce((n,v)=>n+Math.max(0,(v.up?cards[v.id].plus:cards[v.id].cost)-(v.g===4?1:0)),0)-(c.link?1:0))-discount);
const desc=c=>parts(c).map(v=>cards[v.id].ops.map(o=>words[o[0]].replace('#',value(v,o))).join(' · ')+(glyphs[v.g]?' · '+glyphs[v.g][1]:'')).join(' → ')+(c.memory?' · 焚去':'');
function label(c){return parts(c).map(v=>cards[v.id].name+(v.up?'⁺':'')).join('·')}
Object.assign(S,{cards,heroes,words,glyphs,chants,chant,flag,value,cost,desc,label,pools,parts});
})(globalThis.ShanhaiLib=globalThis.ShanhaiLib||{});
