/* 山海劫 · 纸上行舟。数值、显示、预演与结算共用同一张牌表。 */
'use strict';
(function(S){
const heroes=[
 ['沈照','赤翎刀客',76,'雁回','每轮第 3 张锋追击 2 点。若本轮前三张全是锋，再抽 1 张。','趁风追击，连续用低费锋牌。','我认得这片海。它曾经不过是书页上一点未干的墨。','#ff916e'],
 ['岳铮','镇海都尉',86,'不动','每回合最多保留 5 点护甲，每场战斗初始护甲 4 点。','先叠护甲，再用盾击反攻。','守住这方寸甲板，身后的千家灯火就不会熄。','#ecc071'],
 ['青蘅','百草医师',72,'引蛊','每回合首次施毒额外加 1 层毒，并获得 3 点护甲。','毒能穿甲，守住回合等它发作。','草木可救人，也可叫蛟龙沉睡。','#84e5a4'],
 ['白澜','听潮笛师',70,'余音','每轮额外抽到第 2 张牌时，下轮多 1 气。','用抽牌带动气力，打出长连招。','潮退以后，你听见的才是海底真正的声音。','#84d7ff'],
 ['灼华','浴火行者',82,'炼心','每回合首次失血获得 1 力量。胜战回复 3 生命。','用血换力量，再靠汲取稳住血线。','我所寻找的那簇火，连海水也浇不灭。','#ffae64'],
 ['陆砚','机关弩手',73,'百工','战斗开始获得 2 机巧。回合末机巧自动射击。每轮首次齐射获得 2 甲。','装配机巧并触发齐射，越战越强。','一根弦拉开四海的距离，一根针缝好天的裂痕。','#6de4d0'],
 ['星野','逐电猎手',72,'落星','每回合开始给生命最高的敌人 1 星痕。对有星痕的目标，每张牌首击按层数增伤。','锁定星痕目标，用连射放大伤害。','星星从没落下，它们只是换了一张弓。','#d1a8ff'],
 ['墨隐','执笔书生',74,'点睛','每回合前两张焚去的牌各抽 1 张并对全敌造成 1 伤害。首张另得 3 甲。','焚牌换取新牌，让牌库越转越快。','若命数写在这卷纸上，我就从结尾处落笔。','#ffe5a8'],
 ['汐音','回澜舞者',73,'弦月','每轮首次主动换潮，涨潮追击 3 点，退潮获得 3 甲。','多看一轮。涨潮向前抢伤害，退潮为下一击留牌。','有人说，海水永不回头。可我知道，它每晚都来看我。','#6ad9ff'],
 ['金不换','宝船东家',75,'开市','开战带 2 枚筹码，每轮首次花费时回复 1 气并得 3 甲。','留下筹码或提前借支，欠据在下轮起手结算。','我曾买下整座码头，却始终买不到那班归船。','#eec763'],
 ['秦惊旗','破阵将军',82,'旗鼓','开战带 3 名军卒。每轮首次换阵招 1 名军卒并得 2 甲。','锋阵收势时按军卒数直伤，守阵按军卒数得甲。','旗还在风里，他们便没有走远。','#ff9a76'],
 ['桑眠','蝶梦方士',70,'化生','开战带 1 只梦蝶，每轮首次焚牌再生 1 只并抽 1 张，首次唤醒得 4 甲。','唤醒梦蝶击穿护甲，也可以消耗它们复用焚牌。','有时候，醒来才是最长的梦。','#d5acff'],
 ['凌霜','雪岭双刀',77,'折雪','每轮首次紧接御牌打出锋牌，追击本次目标，穿甲 3 点，并使其本轮每段伤害减少 1。','格挡后立即反击。优先削弱连击敌人。','刀背上藏着落雪，刀尖上是天明。','#a9eaff'],
 ['绯罗','大漠曜日使',74,'逐日','每轮首次连打两张锋牌，日轮回旋，对全敌各打 2 点并获得 2 甲。','先用低费锋清场，留气应对反击。','我从日落的地方来，想看它从东方升起。','#ffa356'],
 ['阮清商','烟雨琵琶师',71,'三叠','每轮打齐锋、御、术三类牌时，获得 4 甲，下轮多 1 气。顺序不限。','留意缺的音，少一类就无法合奏。','这支曲子，最后一拍留给江水。','#92f2ce'],
 ['夜翎','引魂灯使',72,'夜渡','每轮首次在术后立刻打出锋或御时触发。接锋向本次目标施 3 层毒，接御则抽 1 张并得 2 甲。','放灯后只能选一种回响，先看敌人意图。','鸦羽落在灯上的时候，远行的人就到家了。','#d4adff'],
 ['魏霆岚','鸣雷鼓师',78,'合拍','每轮首次连续打出两张实付气力相同且不为零的牌，获得 3 甲，令后牌的目标本轮每段少打 1。','降费也会改变节拍。看准连击敌人再落下第二槌。','海天之间，我只信这两声鼓。','#ffe58c'],
 ['唐砚秋','悬丝傀师',71,'牵红','每轮第一张术将丝线系到它的目标上。本轮下次打出御，牵动丝线，对系线者穿甲 4 点。换目标不会转移丝线。','先让傀儡盯住后排，再转身架盾。','若我松手，谁先学会走路？','#ff9188'],
 ['云舒','白鹤枪使',75,'穿云','每轮首张实付至少 2 气的锋触发。出牌前有甲则全敌各受 3 点伤害，无甲则自身获得 5 甲。','防后出枪能横扫群敌，先出枪则能护身。','我在山上练了十年，只等这一阵风。','#95ffdf'],
 ['海莲娜','绯帆舰长',74,'装填','每张御装填 1 发炮弹，最多 2 发，跨轮保留。下一张锋打完时向该牌的目标逐发射击，每发穿甲 2 点。','若目标已被锋牌击倒，保留炮弹。尽量攒满再瞄准。','潮水有自己的方向。我的船也有。','#ffb276'],
 ['寒骁','逐日缉首',75,'双钩','每轮首张付费锋挂钩。再出付费锋，若打同一目标则穿甲 4 点，改打另一目标则两者本轮每击少打 2。每轮一次。','集中火力能击穿重甲。遇到多人连击时，记得把锁链抛向另一人。','赏钱归你。把船上的人都放了。','#ffb757'],
 ['绮镜','照花阁主',70,'留影','记下每轮第一张付费牌的类型。从下一轮起，首次付费打出上一轮记下的牌型时，锋穿甲 4 点，御得 4 甲，术抽 1 张并得 1 净障。','首牌决定下轮的镜像。可以先为下轮换影，再兑现上轮的牌。','水镜留不住春天，倒能留下你的笑。','#ffb4cb'],
 ['沧溟','鲸歌女王',79,'潜流','每轮第一张付费御积 1 道潜流，最多 3 道，跨轮保留。出实付至少 2 气的牌后浮鲸，每道对全敌打 2 点并消耗。','重御先蓄再发。攒够三道可以改用绝技把潜流变成护甲。','鲸群一到，海上便有了路。','#76efff'],
 ['听雨','兰亭伞客',72,'开合','起手开伞。每轮首次付费出当前伞势指定的牌后换势。开伞出御，目标本轮每击少打 2。收伞出锋，穿甲 3 点并抽 1 张。','伞势跨轮保留。绝技能提前换势，抢在敌人行动前再出一次招。','伞下有半步闲地，够我转身。','#e9b3ff']
].map(([name,title,hp,skill,passive,tip,line,color],id)=>({id,name,title,hp,skill,passive,tip,line,color}));
const words={
 hit:'攻击#',twice:'连击2次，每次#点',triple:'连击3次，每次#点',five:'连击5次，每次#点',all:'群攻#',pair:'群攻2次，每次各#点',pierce:'穿甲攻击#',
 armor:'护甲+#',draw:'抽#张',qi:'回#气',hurt:'失去#生命',heal:'回复#生命',leech:'汲取#',strength:'力量+#',dex:'坚守+#',
 weak:'虚弱#',open:'破绽#',slow:'全敌虚弱#',expose:'全敌破绽#',poison:'中毒#',venom:'全敌中毒#',mark:'星痕#',sky:'全敌星痕#',
 thorns:'反刺+#',regen:'回春+#',forge:'机巧+#',repair:'净除负面',charge:'下回合多#气',reserve:'下回合多抽#张',keep:'下回合保甲',
 bash:'攻击护甲值的#%（限18）',spent:'再攻1次，本轮每出1张牌加#点',rush:'本轮每张先前的锋追击#点，最多3次',low:'半血以下再攻击#',
 shred:'摧毁敌甲',rage:'本战每次失血追加攻击#（限12）',fury:'每损失5生命追加攻击#（限12）',siphon:'中毒时汲取#',sprout:'每层毒再攻击#（限10）',
 double:'中毒翻倍（最多增加8）',burst:'立刻结算#次毒，不减层',drone:'机巧齐射#次',salvage:'消耗所有机巧，每点群攻#',
 stars:'每层星痕追加攻击#',detonate:'消耗目标星痕，每层穿甲攻击#',echo:'下#张锋牌重复一次',
 recall:'取回弃堆顶#张',seek:'将牌堆首张锋牌入手',toss:'弃最左#张，再抽等量',purge:'焚去最左#张',
 ash:'每张焚牌追加攻击#（限12）',after:'每张焚牌获得#护甲（限10）',blade:'加入#张飞刃',barrier:'每回合起手护甲+#',flow:'每回合多抽#张',
 storm:'回合末群攻#',blood:'每回合失去1生命并获#力量',discount:'下一张牌减#气',drawhit:'本轮每额外抽1牌追伤#（限10）',
 parry:'本回合每被攻击一次反击#',focus:'下次攻击牌增伤#',empty:'手牌不超过2张时回#气',stun:'抵消目标本轮行动',gift:'本战结束多#钱',
 clamp:'本轮所受每段攻击至多#',exhaust:'焚去',retain:'留手',first:'先手',bad:'不可打出',rust:'留在手中时回合末失去#生命'
};
const pools=['基础','赤翎','镇海','百草','听潮','浴火','机关','逐电','执笔','游侠','方术','传说','回澜','宝船','破阵','蝶梦'];
// 每行是牌名、牌色、原费/精炼费和顺序效果。竖线区分精炼数值。

// 条件在执行到该段时判定，同一段逗号内的多个效果共享一次判定。
const conditions={
 lead:'本轮首出',late:'本轮第3张起',swift:'此前已出锋',bunker:'此前已出御',spell:'此前已出术',mixed:'本轮三色已齐',
 still:'本轮未额外抽牌',drew:'本轮额外抽过',cadence:'本轮已换牌',last:'手牌剩≤1',full:'手牌剩≥4',bare:'无甲',safe:'有甲',wall:'甲≥8',gasp:'余气为0',spare:'余气≥2',crisis:'半血或以下',wound:'本轮失过血',healthy:'生命≥75%',scars:'本战失血≥3次',clean:'自身无负面',sick:'自身有负面',hitback:'上轮损血',perfect:'上轮无伤',dusk:'偶数回合',dawn:'奇数回合',early:'前两轮',deep:'第4轮起',
 swing:'目标将攻击',chanting:'目标未攻击',flurry:'目标将连击',heavy:'目标预攻≥10',plated:'目标有甲',naked:'目标无甲',frail:'目标虚弱',split:'目标有破绽',marked:'目标有星痕',fated:'星痕≥3',venomed:'目标中毒',toxic:'目标毒≥5',exposed:'目标有负面',giant:'精英或首领',near:'目标半血或以下',fresh:'目标满血',group:'敌人≥2',alone:'仅余1敌',fallen:'本轮已击破',wiped:'目标已败',
 built:'有机巧',plant:'机巧≥3',kindled:'本轮焚过牌',embers:'焚堆≥3',curse:'手中有劫厄',drift:'抽牌堆≤3',salvaged:'弃牌堆≥4',cycle:'已洗过牌',bound:'有寄潮牌',later:'经寄潮打出',start:'船令空白',bridge:'离船令差1印',ready:'默契≥4',echoed:'本轮已呼援',drunk:'本战喝过药',primed:'本轮已拨针',held:'手中有留手',blade:'手中有飞刃',refined:'手中有精炼牌',power:'力量≥2',retort:'有反刺',pulse:'有回春',
 high:'涨潮',ebb:'退潮',surge:'本轮换过潮',rich:'筹码≥3',poor:'筹码为0',owed:'有欠据',paid:'本轮花过筹码',line:'有军卒',army:'军卒≥3',front:'锋阵',rear:'守阵',march:'本轮换过阵',soul:'有梦蝶',choir:'梦蝶≥3',wake:'本轮唤醒过',twins:'同时有梦蝶与焚牌',
 chain:'已打出≥2锋',doubleguard:'已打出≥2御',ritual:'已打出≥2术',cheer:'本轮触发过船令',retained:'本轮开场有留手',incoming:'本轮已受击',minion:'目标为随从'
};
const triggers={turn:'起手',close:'收势',attack:'出锋',defend:'出御',magic:'出术',impact:'敌出手前',block:'完全格挡',hurt:'失血',kill:'击破',chant:'船令',draw:'额外抽牌',discard:'换牌',burn:'焚牌',shuffle:'洗牌',delay:'寄潮兑现',ally:'援攻',change:'换潮',pay:'花筹码',march:'换阵',wake:'唤醒',poison:'下毒',gear:'机巧齐射',star:'施加星痕',free:'打零费',debuff:'受到负面',soldier:'招兵',brew:'用药',needle:'拨针',heavy:'出2费以上牌'};
Object.assign(words,{
 ward:'净障+#',cut:'目标本轮每击减#',chill:'目标下次攻击前减#力',push:'目标跳到下招',snare:'若敌将攻则本轮反伤#',seal:'封住目标本轮附效',lock:'本轮留住目标负面',disarm:'目标失去#力量',break:'拆#甲并等量直伤',steal:'夺至多#敌甲',bolt:'直伤#',splash:'对其余敌直伤#',execute:'斩杀生命≤#的非首领',missing:'按目标已损生命#%直伤（限12）',twin:'对低血敌攻击#',wild:'对随机敌攻击#',returnfire:'目标将攻时直伤其预攻的#%（限12）',pike:'下轮起手对目标穿甲#',shield:'下轮起手得#甲',bait:'目标本轮增伤#',health:'失血至多#然后等量穿甲',truce:'敌我各回复#',feint:'本轮力量+#',brace:'本轮坚守+#',harden:'下轮力量+#',air:'下轮少#气',strain:'下轮少抽#张',fade:'回合末失去#甲',shatter:'耗尽护甲，按前30甲的#%群攻',spend:'消耗至多#甲并等量穿甲',plate:'每张已出御得#甲',shell:'每点反刺攻击#',riposte:'若全挡则反击#',mirror:'把自身毒、虚弱、破绽转给目标',cleanse:'清手中至多#张劫厄并焚去',bewitch:'弃堆添#朽锚',cinder:'弃堆添#烧痕',sap:'自身中毒#',spray:'扩散目标至多#毒到其余敌',serum:'消去目标至多#毒并等量回血',spike:'消去目标至多#毒，每层直伤2',decay:'本轮末毒额外减少#',brew:'下轮向全敌施毒#',graft:'每2层目标毒得#甲（限8）',treat:'每层回春攻击#',weaken:'每层目标虚弱攻击#',thorn:'给目标#反刺',shed:'本轮攻击不受反刺',
 tuck:'最左#张置顶',bank:'最左#张留手',light:'最左#张本战减1费至打出',polish:'精炼最左#张至战斗结束',finddef:'抽堆取首张御',findspell:'抽堆取首张术',back:'弃堆取最早#张',fish:'从弃堆取至多#张锋',exile:'焚弃堆顶#张',sink:'焚抽堆顶#张',bury:'弃抽堆顶#张',revive:'焚堆顶#张回手',cycle:'弃牌堆洗入抽堆',replace:'弃所有手牌，抽原数再抽#张',hand:'攻击1次，每张剩余手牌提供#点',haul:'攻击1次，弃堆每满3张提供#点',outcast:'每张手中劫厄群攻#',burned:'每张本轮焚牌回#气（限2）',fates:'取回最近寄出的牌',hurry:'所有寄潮提前1轮（最快下轮）',post:'最左可打牌寄往下轮，不能寄则抽1',together:'默契+#',meter:'清空船令，每枚旧印回#气',sealblade:'添锋印',sealward:'添御印',sealspell:'添术印',reset:'移除最后一枚船印',dial:'罗盘+#（至多6）',coin:'花至多#钱，等量直伤',echohit:'攻击1次，本轮每耗1气提供#点',surplus:'耗尽余气，每气群攻#',vanish:'本轮下一段攻击无效',
 oil:'机巧+#，回合末卸下',turret:'本轮机巧齐射时额外群攻#',rebuild:'拆至多#机巧，每个得4甲',motor:'每个机巧追加#甲（限10）',aim:'本轮机巧瞄准目标',scrap:'消耗1机巧抽#张',spark:'消耗1机巧回#气',arc:'目标星痕至多#层传给其余敌',catch:'每层目标星痕得#甲（限10）',orbit:'每名有星痕敌人抽#张（限3）',mapstar:'将其余敌星痕集于目标',meteor:'消耗全敌星痕，每层各受#直伤',arrow:'下轮最高血敌+ #星痕',trail:'本轮星痕不衰退',
 flip:'换潮',flood:'转为涨潮',drain:'转为退潮',surflock:'本轮末不换潮',foam:'攻击1次，本战每换潮1次加#点（限12）',springs:'本战每换潮1次，获得#甲（限10）',chip:'筹码+#',dice:'掷贝攻击2～#',diceguard:'掷贝得甲2～#',dicegift:'掷贝在战后多得2～#钱',debt:'借#筹码，下轮先还筹码，缺1扣1血',payoff:'免#枚欠据',cash:'花至多#筹码，每枚直伤3',fund:'花至多#筹码，每枚得3甲',invest:'花1筹码，下轮得#枚',bid:'花1筹码抽#张',buy:'花1筹码回#气',trade:'花1筹码回复#生命',profit:'攻击1次，每枚筹码提供#点',labor:'本战每花1枚筹码造成#点直伤（限12）',soldier:'军卒+#',stance:'换阵',vanguard:'转锋阵',guardline:'转守阵',muster:'每军卒直伤#',cover:'每军卒护甲+#',send:'撤至多#军卒，每名穿甲4',retire:'撤1军卒抽#张',rally:'下轮募#军卒',butterfly:'梦蝶+#',awaken:'唤醒至多#蝶，每只穿甲3',sleep:'耗至多#蝶，每只得3甲',dust:'每蝶施毒#',cocoon:'下轮梦蝶+#',dream:'耗1蝶，焚堆顶#张回手',phantom:'每蝶直伤#',veil:'耗1蝶得#净障',phantomdraw:'耗1蝶抽#张'
});
const limits={armor:99,str:12,dex:8,thorns:12,forge:8,regen:8,mark:8,poison:24,flow:3,echo:3,focus:12,barrier:12,storm:12,chip:7,soldier:5,butterfly:6};
const keywords={
 '净障':'每层自动抵消一次中毒、破绽、虚弱、封气或失抽。','力量':'进攻首段加上力量，后续段共享衰减后的加成。','坚守':'每次出牌获得的基础护甲额外增加。','虚弱':'有虚弱时攻击降低25%，每轮减1。','破绽':'受到攻击增加35%，每轮减1。','星痕':'受到的首段攻击增加对应点数，回合末减1，上限8。','反刺':'每次遭受攻击后反伤，护甲挡住也触发。','回春':'回合末恢复相应的生命，层数减1。','机巧':'回合末齐射，随机敌人受等同机巧的直伤。上限8。','中毒':'回合末损失等同层数的生命，穿透护甲后减1。上限24。','直伤':'固定伤害，不享受攻击加成，不触发反刺。仍受护甲阻挡。','穿甲':'无视护甲。穿甲攻击仍会触发反刺。','汲取':'按实际扣血治疗，本战汲取累计至多12。','留手':'回合结束保留在手里。','焚':'移到本战的焚牌堆，洗牌时不会返回。','先手':'开战时优先抽到。','换牌':'丢弃最左几张手牌后补相同张数。可先调整手牌顺序。','最左':'在手牌详情中可将另一张牌移至最左，再打出此牌。','寄潮':'让此牌延后1或2回合免费结算，寄放时减免等量气力。','船令':'每打3张按颜色触发一次组合效果，未凑满的印记跨回合保留。','潮':'奇数轮初始涨潮，回合结束自动换潮。改变潮向会影响之后的轮次。','筹码':'本战流通的货币，上限7。欠据在下一轮先用筹码抵，仍欠每枚扣1生命。','阵':'锋阵收势时每军卒对目标造成1直伤，守阵每军卒提供1甲。军卒上限5。','军卒':'本战常驻，收势时按阵型造成伤害或提供护甲。上限5。','蝶':'梦蝶上限6。唤醒每只造成3点无视护甲的固定伤害。','收势':'按结束回合后、敌人行动前结算。','每轮':'写有此词的阵法本战常驻，每轮至多触发1次。'
};
const rows=`
斩浪 锋1 hit5|7
架势 御1 armor5|7
踏云 术0 draw1|2
舵击 锋2 hit9|12 weak1
扬帆 术1 draw2|3 reserve1
回桨 御1 armor4|6 draw1
穿云箭 锋1 pierce6|8
护心镜 御1 armor5|7 repair
海上生明月 术1 qi2 draw1|2 exhaust
荡寇 锋1 all4|6
避风港 御2 armor11|14 chanting?ward1
惊涛 锋2 twice5|7 plated?break3
星图 术0 mark1|2 draw1
浪里藏锋 御1 armor4|6 focus2|3
双燕 锋1 twice3|4
天风 术0 toss2|3 armor2
赤羽 锋0 hit2|3 lead?mark1
掠影 锋1 hit4|6 draw1
飞雁 御1 armor3|5 blade1
旋刃 锋1 pair2|3
追月 锋1 hit4|6 rush2|3
拂衣 术0 blade2|3 exhaust
雁阵 锋2 triple4|5
断水 锋1 hit6|8 open1
回风 御1 armor4|6 spent1|2
闪身 御0 armor3|4 retain
试锋 术0 focus3|5 seek exhaust
赤霞 锋2 all7|10 blade1
千里快哉 术1/0 echo1 draw1 exhaust
百鸟朝凤 锋2 five2|3
斩鲸 锋2 hit9|12 spent2
红莲舞 术2/1 storm3 blade1 exhaust
撞盾 锋1 hit3|4 bash50|75
城垣 御1 bare?armor2 armor5|7 safe?shield1
拒马 御1 armor4|6 thorns1 exhaust
金刚杵 锋2 hit7|9 armor5|7
扎营 御1 armor4|6 keep
狮吼 术1 slow1|2 armor3
守关 御0 armor3|5 first
破城 锋1 shred hit6|9
玄武甲 御2 armor11|15 retain giant?brace1
铁壁 术1 dex1|2 exhaust
背水 御1 armor5|7 parry3|5
出垒 锋1 bash80|110
连营 御2 barrier3|4 exhaust
镇海印 术1/0 keep draw2 exhaust
长城 御2 armor10|13 keep wall?ward1
不动如山 锋2 armor7|10 bash75|100
青蛇 锋1 hit3|5 poison2|3
调息 御1 armor4|6 poison2
见血封喉 术1 poison4|5
百草香 御1 armor3|5 regen2 exhaust
蜃楼 术0 poison2|3 exhaust
蚀骨 锋1 hit4|6 siphon2|3
蛇舞 锋2 twice4|5 poison3
山岚 术1 venom3|4
紫叶 御1 armor5|7 weak1
双生蛊 术2/1 double exhaust
灵芝 术0 repair heal3|5 exhaust
毒潭 锋2 all5|7 venom3
万物生 锋1 hit3|5 sprout1
走脉 术1 burst1|2 exhaust
青囊 御2 armor7|10 regen3 exhaust pulse?repair
蛊王 术2 venom5|7 slow1 exhaust
流水 锋1 hit4|6 still?draw1,armor1
听风 术0 draw1|2 toss1 exhaust
潮衣 御1 armor4|6 draw1 full?reserve1
水龙吟 锋1 hit4|5 drawhit1|2
借潮 术0 charge1 draw1|2 exhaust
折柳 御0 armor2|3 draw1 exhaust
归舟 术1 recall2|3
激流 锋2 hit9|12 draw2 drew?light1
弦外之音 术1 draw2|3 discount1
空山 御1 armor5|7 empty1
长笛 锋1 hit5|7 reserve1
古调 术1/0 seek qi1 exhaust
海啸 锋2 pair4|5 draw1
山雨 御1 armor5|7 charge1 exhaust
高山流水 术2/1 flow1 dex1 exhaust
万顷波光 锋1 all4|6 drawhit2
炽拳 锋1 hurt2 twice4|5
护火 御1 armor5|7 regen1
饮焰 锋1 leech3|4
血誓 术0 hurt3 qi1 draw1|2 exhaust
火种 术1 hurt2 strength1|2 exhaust
烧身 御0 hurt2 armor6|9
破晓 锋1 hit6|8 low5|7
烈阳 锋2 hurt3 all10|13
赤练 锋1 hit4|5 rage1|2
不屈 御1 armor5|7 repair retain
烬火 术1/0 blood1 exhaust
裂山 锋2 hit9|12 fury1
活血 术1 heal5|7 draw1 exhaust
涅槃 御2 armor9|12 regen2 exhaust crisis?ward2
焚城 锋2 hurt4 triple5|6
逐日 锋2 leech6|8 low8|11 exhaust
机弩 锋1 hit4|6 forge1
铸件 御1 armor4|6 forge1
飞轮 术1 forge2|3 exhaust
雁翎钉 锋0 hit2|4 forge1 exhaust
鸣镝 锋1 hit4|6 drone1
齿轮 御1 armor4|6 draw1 built?armor2
折翼弩 锋1 triple2|3 plant?cut1
拆解 术0 built?qi1 salvage3|4
连机 术1 forge1|2 drone1
铁蒺藜 御1 thorns2|3 armor3 exhaust built?motor1
机巧鸟 术0 draw1|2 forge1 exhaust
穿山 锋2 pierce9|12 forge2
千机阁 术2 forge3|4 exhaust >gear:armor3
铜墙 御2 armor10|13 forge2 plate1
火力齐发 锋2 all6|8 drone2
天工 术1 drone2|3 draw1 exhaust
引星 锋1 mark1|2 hit4|5
避雷 御1 armor4|6 mark1
闪电箭 锋1 twice2|3 marked?hit2
观星 术0 sky1|2 draw1 exhaust
追星 锋1 hit4|6 stars1
弦月 御1 armor5|7 reserve1
霹雳 锋2 triple3|4 marked?pierce2
坠星 锋0 detonate2|3
惊弓 术1 mark2|3 weak1
碧落 锋1 all4|6 sky1
引雷 御0 armor3|4 mark1 exhaust
长虹 锋2 mark1|2 triple3|4
北斗 术1 sky2|3 draw1 exhaust orbit1
惊雷 术2/1 stun mark2 exhaust
昼星 锋2 pair4|5 sky1
流星雨 锋2 five2|3 marked?reserve1
竭墨 锋0 hit4|6 exhaust
泼墨 御1 armor6|8 draw1 exhaust embers?charge1
裁纸 术0 blade1|2 purge1 exhaust
落笔 锋1 hit5|6 ash1|2
留白 御1 armor4|6 after1
烧简 术0 purge1 draw2|3
行草 锋1 hit7|10 blade1 exhaust
断章 锋1 open1|2 hit4|6 kindled?focus2
点墨 术1 strength1|2 exhaust
残卷 御0 armor4|6 exhaust
临帖 术0 recall1|2 exhaust
墨龙 锋2 all8|11 ash1|2
铁画银钩 锋1 twice4|6 exhaust
大写意 术1 purge2 qi2 draw1|2 exhaust
丹青不朽 御2 barrier3|4 blade1 exhaust
一笔开天 锋2 hit9|12 ash2|3 exhaust
飞刀 锋0 pierce3|5 exhaust
破阵 锋1 open1|2 hit3|5 split?armor2
绊马索 术0 weak1|2 draw1 exhaust
解围 御1 armor5|7 slow1 exhaust
龙胆 锋2 hit10|13 low5|7 crisis?sealblade
踏雪 术0 discount1 draw1|2 exhaust
鸣金 御1 armor5|7 recall1
凿船 锋1 shred hit5|7 draw1
败中求胜 术0 hurt2 draw2|3
飞檐 御0 armor3|4 toss1 cadence?cut1
千军 锋2 all8|10 weak1
兵符 术1 strength1|2 first exhaust
风骨 御1 dex1 armor3|6 exhaust
围魏救赵 锋1 hit5|7 weak1 group?splash2
奇袭 锋0 hit4|6 first exhaust
藏兵 御1 armor6|8 retain held?focus2
山鬼 术1 poison3|4 mark2
请神 术2 strength2|3 dex1 exhaust
伏羲针 锋1 pierce4|6 poison2
春雨 御1 armor4|6 regen1 repair exhaust
封江 术1 slow1|2 expose1
七星灯 术1 regen3|4 exhaust
阴阳鱼 御1 armor4|6 qi1 exhaust
驱邪 术0 repair draw1|2 exhaust
傀儡 术1 forge1|2 armor3 exhaust
落雷 锋2 hit11|14 mark2 >turn:bolt3
魅影 术1/0 echo1 exhaust
同舟 御2 armor8|11 draw2 bank1
山河令 术1 charge1|2 reserve2 exhaust
招魂 锋1 hit5|7 recall1
飞升 术1 qi2|3 purge1 exhaust
藏锋诀 御1 armor5|7 focus3 retain
天地一剑 锋3/2 pierce19 exhaust giant?disarm1
神农鼎 术2 venom5|7 heal3 exhaust
金钟罩 御1 clamp3|2 armor3 exhaust
定海针 锋2 hit10|13 stun exhaust
息壤 御1 barrier2|3 exhaust >hurt:armor4
雷公鼓 术2 storm4|6 exhaust
造化炉 术2 forge3|4 drone1 exhaust
落日弓 锋3 sky2|3 pair6|8 trail
仙人指路 术0 seek discount1|2 exhaust
凤凰羽 术1 heal7|10 repair exhaust crisis?shield4
逐鹿 锋2 all9|11 gift10|15 exhaust
乾坤袋 术0 draw2|3 charge1 exhaust toss1
青龙偃月 锋2 open2 hit10|14 wiped?qi1
玄冥令 御2 armor11|14 thorns2 exhaust retort?keep
东风起 术1 echo2 >attack:draw1|2 exhaust
归墟 锋3 all15|19 expose2 exhaust
飞刃 锋0 hit3|4 exhaust
朽锚 劫0 bad
烧痕 劫0 bad rust2
瘴气 劫0 bad rust1
`.trim().split('\n');
const paths=[["快刀","飞羽","孤锋","回旋"],["城防","荆棘","反击","摧城"],["百毒","灵药","疫潮","移花"],["听雨","归流","悬音","借风"],["赤血","余烬","野火","还阳"],["连弩","改装","拆卸","蜂巢"],["星弦","放电","挽月","追猎"],["焚书","墨痕","回魂","劫字"],["望潮","海退","流转","隔浪"],["聚宝","倾囊","借贷","市舶"],["先锋","屯守","变阵","征召"],["化蝶","惊梦","魂渡","夜蛊"],["飞羽双锋","荆盾","雁阵","回风"],["赤焰","余烬","逐月","回锋"],["听雨","海退","弦月","借风"],["百毒","惊梦","回魂","移花"],["雷鸣","铁壁","震军","回响"],["焚线","纸傀","借魂","牵影"],["白羽","追云","列阵","破空"],["连炮","蓄火","截帆","水师"],["勾月","反锁","连缀","破甲"],["借光","花照","映潮","重帘"],["海鸣","伏涛","叠浪","破岸"],["听檐","破雨","借伞","惊雷"],["江湖","航行","卜算","异宝"]];
const poolIDs=[1,2,3,4,5,6,7,8,12,13,14,15];
const cards=[];
// 跨门派船长。牌池编号、旧航志与通用牌编号保持稳定。
S.sisters=[
 {pack:[16,24,789],masters:[0,1,10,0]},
 {pack:[80,17,646],masters:[4,4,8,0]},
 {pack:[65,644,66],masters:[3,8,3,3]},
 {pack:[50,861,48],masters:[2,11,7,2]},
 {pack:[114,33,37],masters:[6,1,10,3]},
 {pack:[130,129,860],masters:[7,7,11,2]},
 {pack:[22,113,790],masters:[0,6,10,0]},
 {pack:[96,97,645],masters:[5,4,8,10]},
 {pack:[17,23,34],masters:[0,1,10,5]},
 {pack:[64,66,129],masters:[3,7,8,11]},
 {pack:[35,36,71],masters:[8,1,3,10]},
 {pack:[18,24,67],masters:[1,0,3,6]}
];
S.letterId=i=>i<12?i+6:i+12;
S.pilotDay=day=>day%(day<20261230?12:day===20261230?16:day===20261231?20:heroes.length);
const starterID=h=>h>=12?S.sisters[h-12].pack[0]:h<8?16*(h+1):644+72*(h-8);
// 攻击缩值作用于牌面和实际结算。旧航迹保留原始数字，费用、条件和防御均不改写。
const oldStrikes=new WeakMap();
const swing=new Set(['hit','pierce','all','bolt','twin','wild','splash','low']);
const flurry=new Set(['twice','triple','five','pair']);
function temper(key,n,up){
 const raw=[key,n,up];
 if(!swing.has(key)&&!flurry.has(key))return raw;
 // 低点数连击逐段计，不能把一张多段牌拆成几个都享受高倍率的重击。
 const cut=v=>flurry.has(key)?v>=3?v-Math.max(1,Math.floor(v*.2)):v:
    v<=2?v:v<=7?v-1:Math.round(v*.81);
 const a=cut(n),b=up===n?a:up>n?Math.max(a+1,cut(up)):Math.min(a-1,cut(up));
 if(a===n&&b===up)return raw;
 const next=[key,a,b];oldStrikes.set(next,raw);
 return next
}
const token=(s)=>{
 const [,key,n,up]=s.match(/^([a-z]+)(\d+)?(?:\|(\d+))?$/)||[];
 if(!words[key])throw Error('未定义效果 '+s);
 return temper(key,+(n||1),+(up||n||1))
};
function segment(s){
 if(s.includes('?')){
  const [cond,t]=s.split('?');
  if(!conditions[cond])throw Error('未定义条件 '+s);
  return ['if',cond,t.split(',').map(token)]
 }
 if(s[0]==='@'||s[0]==='>'){
  const [event,t]=s.slice(1).split(':');
  if(!triggers[event])throw Error('未定义触发 '+s);
  return [s[0]==='@'?'each':'once',event,t.split(',').map(token)]
 }
 return token(s)
}
function compile(line,id,owner=-1,branch=0,rank=''){
 const [name,tag,...effects]=line.trim().split(/\s+/);
 const [cost,plus=cost]=tag.slice(1).split('/').map(Number);
 const type=tag[0],ops=effects.map(segment);
 const pool=id<196?Math.floor(id/16):owner<0?9+Math.min(2,branch):poolIDs[owner];
 if(id>=16&&id<144)owner=pool-1;
 const rarity=rank||(id>=193?'劫厄':id===192?'衍生':id<2?'基础':pool===11||pool>0&&pool<9&&id%16>=12?'传说':pool===10||pool>0&&pool<9&&id%16>=7?'珍奇':'寻常');
 return {id,name,type,cost,plus,ops,pool,owner,branch,style:paths[owner===-1?heroes.length:owner][branch],rarity,core:id<192||id>=196,art:id<196?id:id-4}
}
for(const [i,line] of rows.entries())cards.push(compile(line,i,-1,i%4));
function addSet(owner,branch,raw){
 const lines=raw.trim().split('\n');
 const count=owner>=0&&owner<8?14:18;
 if(lines.length!==count)throw Error('牌册数量不符 '+owner+' '+branch+' '+lines.length);
 lines.forEach((line,i)=>cards.push(compile(line,cards.length,owner,branch,i<count/2?'寻常':i<count-3?'珍奇':'传说')))
}
const collectable=c=>!!cards[typeof c==='object'?c?.id:c]?.core;
const coreCards=()=>cards.filter(c=>c.core);
const glyphs=[['赤金','攻击首段 +2'],['青玉','打出时护甲 +3'],['白羽','打出时抽 1 张'],['曜石','打出时施加 2 毒'],['紫晶','费用减 1'],['星砂','打出时全敌星痕 +1'],['玄铁','先手且留手'],['琥珀','打出时获得 1 机巧']];
const chants={
 '锋锋锋':['破军','群攻 5'], '御御御':['铁索','护甲 +7，保甲一轮'], '术术术':['乘风','回 1 气，抽 1 张'],
 '锋锋御':['横江','群攻 3，护甲 +3'], '锋锋术':['奔雷','目标受 5 伤，星痕 +1'],
 '锋御御':['回澜','护甲 +5，本轮反击 +2'], '御御术':['藏潮','护甲 +3，下回合多 1 气'],
 '锋术术':['毒浪','全敌中毒 +2'], '御术术':['灵雨','护甲 +3，抽 1 张'],
 '锋御术':['三才','群攻 3，护甲 +3，默契 +1']
};
function chant(keys){return keys.slice().sort((a,b)=>'锋御术'.indexOf(a)-'锋御术'.indexOf(b)).join('')}
const parts=c=>c.link?[c,c.link]:[c];
const flag=(c,k)=>parts(c).some(v=>cards[v.id].ops.some(o=>o[0]===k)||(v.g===6&&['first','retain'].includes(k))||k==='retain'&&v.held);
const value=(c,op,r)=>(r&&r.storm!==1?oldStrikes.get(op)||op:op)[c.up?2:1];
const cost=(c,discount=0)=>Math.max(0,Math.min(4,parts(c).reduce((n,v)=>n+Math.max(0,(v.up?cards[v.id].plus:cards[v.id].cost)-(v.g===4?1:0)),0)-(c.link?1:0))-discount-(c.light||0));
function hitWords(n,hits=1,group=false){
 const who=group?'对每个敌人':'';
 return who+(hits>1?'每次 '+n+' 点，连击 '+hits+' 次，共 '+(n*hits)+' 点':'攻击 '+n+' 点')
}
const comboHits={twice:2,triple:3,five:5,pair:2};
function say(c,o,full=false,r){
 const [key,k,t]=o;
 if(key==='if'||key==='each'||key==='once'){
  const name=key==='if'?conditions[k]:(key==='each'?'每轮首次':'下次')+triggers[k];
  return '〔'+name+'〕'+t.map(item=>say(c,item,full,r)).join('，')
 }
 if(full&&comboHits[key])return hitWords(value(c,o,r),comboHits[key],key==='pair');
 return words[key].replace('#',value(c,o,r))
}
const desc=(c,full=false,r)=>cards[c.id].bane?(full?S.sorcery.info(c):S.sorcery.bans[cards[c.id].bane-1].desc):parts(c).map(v=>cards[v.id].ops.map(o=>say(v,o,full,r)).join(' · ')+(glyphs[v.g]?' · '+glyphs[v.g][1]:'')+(v.held?' · 留手':'')).join(' → ')+(c.memory?' · 焚去':'');
function label(c){return parts(c).map(v=>cards[v.id].name+(v.up?'⁺':'')).join('·')}
Object.assign(S,{cards,heroes,words,glyphs,chants,chant,flag,value,cost,desc,label,pools,parts,limits,keywords,conditions,triggers,addSet,collectable,coreCards,paths,starterID,say,hitWords});
})(globalThis.ShanhaiLib=globalThis.ShanhaiLib||{});
