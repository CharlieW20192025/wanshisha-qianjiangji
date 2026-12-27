/* 万境玩法索引。入口与关卡读本机学堂中的公开规则，不展示考题答案或未翻开的牌。 */
'use strict';
(function(W){
 if(typeof document==='undefined'||!W.WssInkTips)return;
 const K=W.WssInkTips;
 const book=s=>new Map(s.split('\n').map(a=>[a.slice(0,a.indexOf(' ')),a.slice(a.indexOf(' ')+1)]));
 const common=book(`close 关闭本层窗口，回到刚才的画面。
dismiss 收起说明，保留当前的选择。
cancel 取消这一步，返回上一层。
back 查看上一层的选项，未确认的操作不会执行。
leave 退出当前界面，先核对本局进度是否已保存。
exit 返回模式菜单，先核对当前进度。
home 回到这一玩法的首页。
resume 从刚才暂停的位置继续。
retry 重新挑战这一局，当前局内进度会重置。
again 按当前选择再挑战一次。
rules 查看胜负条件、操作顺序和结算方式。
help 打开本模式的操作说明，查看目标和常用操作。
settings 调整本模式的音效、显示或操作偏好。
audio 调整本模式的声音。
sound 切换本模式的声音，不影响设备音量。
history 查看此前各局的结果和成绩。
records 查看自己的成绩以及当前保留的挑战记录。
log 按发生顺序检查本局事件，核对上一轮的效果。
pause 暂停本局，准备好后可继续。
unpause 收起暂停面板，继续本局。
next 进入下一项，查看接下来的目标。
prev 返回上一页继续查看。
more 打开下一页，当前分类不变。
undo 回到上一步，可换一种走法。
redo 重新应用刚撤销的改动。
guide 查看当前目标与操作方法。
hint 查看可行的下一步，留意提示的使用条件。
ok 接受当前选择，按窗口中的规则继续。
accept 确认当前选择，按已列出的条件继续。
confirm 按显示的条件执行本次选择。
yes 确认窗口里列出的操作。
buy 核对所需资源、现有余额和获得的物品后再购买。
take 选中这一项，其他候选可能不再保留。
replay 从开头查看本次记录。
detail 查看这项的效果和使用条件。
details 展开详细属性和操作说明。
share 生成本局可分享的记录，由你决定是否发送。
speed 切换时间流速，倍率越高，留给操作的时间越短。
daily 查看今日固定挑战与完成条件。
dailyNew 开启本日挑战，原有未完成进度会被替换。
continue 读取已有进度，从保存的位置接着玩。
claim 领取这一项已经达成的奖励。
guidebook 查看本玩法的规则和操作方法。
all 清除当前的分类限制，查看全部项目。
clear 取消当前选中状态。
reset 恢复这一项的初始设置。
rules85 查看本桌出牌、计分及胜负条件。
full 切换全屏，扩大可见区域。
fullscreen 切换全屏显示。`);
 const facts=book(`edge.start 确认武器与挑战路线，进入这一战。先观察对手亮招，招架后再反击。
edge.lesson 练习移动、攻击与招架，跟着画面中的目标依次完成。
edge.loadout 选择武器与招式，先看攻击距离和出招方式再进场。
edge.dojo 在练习场测试攻击范围、招架时机与追击节奏。
edge.attack 按当前武器发动普通攻击。长按可持续出招或蓄力，松手结束。
edge.guard 金色预警可招架，红色预警先闪身。电脑按 K 或右键。
edge.dash 沿移动方向快速闪开，用来躲避攻击或拉开距离。
edge.art 施放当前武器的绝技，注意可用状态与攻击范围。
edge.echo 按 E 唤影，再按一次与影子交换位置。
edge.lamp 在当前道路上系灯，留意可互动的位置。
edge.cycle 切换当前可用的战斗动作。
edge.spar 选择对练目标，观察对手的攻击和防守习惯。
edge.playclip 播放或暂停保存的对局演示。
edge.vault 查阅已获得的武器、招式与收藏。
edge.reroll 重新抽取这一批候选，先核对剩余次数和费用。
tide.dash 按移动方向闪避，躲开包围或冲出攻击范围。
tide.tech 使用已装备的战技。注意冷却和剩余能量，避免在敌人散开时浪费。
tide.secret 施放当前秘技。先看作用范围，再决定何时发动。
tide.ult 释放大招，优先处理密集敌群或危险目标。
tide.shop89 查看本次可购买的强化，核对花费后选择。
tide.fighter 选择出战角色，核对武器与天赋对本局的影响。
tide.vow 查看任务目标和完成条件，再决定是否接下。
tide.mode 切换本局的挑战规则，留意生存时间与目标。
tide.boon 选择本局强化。优先补足伤害、范围或保命能力。
tide.rank 查看当前挑战的成绩与排名。
tide.path 查看路线与进度，再选下一关。
ink.deal 发放身份和手牌。根据自己的胜利条件选择保留的牌。
ink.card 选择或取消此牌，先核对牌效与可指定目标。
ink.pass 放弃这次出牌机会，继续后面的行动。
ink.aim 将这名角色选作目标，出牌前留意身份与范围。
ink.role 选择身份，查看本方的取胜条件。
poker.c 点一下选择这张牌，再点一下取消。能否打出取决于本桌规则。
poker.sort 整理手牌顺序，便于看清能组成的牌型。
poker.cast 提交已选牌，按当前桌规判断是否有效。
poker.stay 保留手牌，跳过这次出牌机会。
poker.rule 核对本桌牌型、出牌限制、计分与胜利条件。
poker.wardrobe 预览或更换牌面与卡背。先查看解锁条件和费用。
poker.market99 进入扑克工坊，查看牌面、卡背及解锁进度。
poker.spirit 切换武将能力规则，发牌前先核对本桌效果。
poker.swap 在群英扑克馆与十境战局之间切换。
poker.start 按已选桌规入座发牌。需要更换玩法时先返回桌面目录。
trial.swap 返回群英扑克馆选择一桌玩法。
trial.start 按已选规则进入十境战局，先确认本境特殊胜负条件。
trial.hero 选用这名武将，核对技能与本境规则能否配合。
star.slot 选择待建造的蓝图，再点地图上的空泊位进行部署。
star.launch 放行下一波敌舰。先查漏口，再把晶矿花在能覆盖更多航道的泊位上。
star.up 消耗晶矿升级当前单位，查看下一等级的费用与上限。
star.sell 回收选中单位，释放泊位。先检查能返还的晶矿。
star.aim 启用瞄准，在航道上选择需要支援的目标位置。
star.stance 切换该单位的优先目标，调整集火顺序。
star.intel 查看当前或下一波敌舰的数量、护甲与漏防代价。
star.speed 切换舰队与战斗的推进速度，建造前可以放慢。
star.endless 进入无尽舰潮，持续升级防线，挑战更多波次。
star.expedition 切换到裂星远征，建设基地、训练和指挥部队。
star.research 检查研究所的科技、解锁条件和可用星章。
rift.classic 返回经典星门，在固定泊位搭建塔防阵线。
rift.generate 按当前地形和资源设置生成一张新地图。
rift.editor 打开地图工坊，自定义地形、资源与起始位置。
rift.versus 进入黑曜战线，按战场规则部署和调动部队。
rift.army 选中可作战的部队，再指定集结或攻击位置。
rift.hq 选中基地，检查资源供应与生产选项。
rift.economy 查看资源开采、生产与消耗，找出当前短缺项。
rift.objectives 确认这张地图的胜利条件和未完成的任务。
rift.intel 查看敌军情报与可用的防守手段。
rift.ready 检查基地、资源和进攻路线，准备迎战。
rift.squad 轻点调出编队，长按将当前选兵写入此队。
rift.group 轻点调出编队，长按将当前选兵写入此队。
rift.clear 取消选中的单位或当前建造预览。
rift.append 切换追加指令。开启后可以按顺序布置多个途经点。
rift.hold 命令所选部队原地坚守，不再沿原路继续前进。
rift.waves 核对敌军来袭的方向、波次与兵种。
rift.biome 切换战场地貌，预览道路、阻挡和建筑位置。
rift.dropmap 移除这张自制地图，确认前先核对地图名。
rift.testMap 进入当前地图试战，检查资源、道路与起点是否合理。
realm.attack 查看从己方城池向目标出兵的条件，确认行军距离和粮草。
realm.recruit 消耗当前城池可用资源补充兵力，留意征募上限。
realm.build 选择建设项目，核对所需资源以及完工后的收益。
realm.march 按当前路线和兵力下达行军令。查看粮草、军令与抵达时间。
realm.invade 选择目标后发起进攻，先比较驻军、城防与己方补给。
realm.ledger 查看各城收入、粮草、兵力和已安排的命令。
realm.appoint 安排武将职务，核对所在城池和可用能力。
realm.pact 查看外交关系和可用的结盟条件。
realm.supply 检查军粮与补给路线，长途出征前留出余量。
realm.fit 缩放到整张地图，拖动画面可查看其他城池。
realm.locate 移到所选城池，核对相邻道路与可达目标。
realm.country 选择开局势力，比较据点位置、兵力与四周邻国。
realm.scenario 选择本局剧本，查看对应目标、初始势力和限制。
realm.overwrite 以新战局替换当前进度，确认前先核对存档。
realm.line 查看并切换不同战线，留意同步推进时的资源分配。
battle.march 提交本轮军令，按当前目标和已选战术结算。
battle.auto 交由自动指挥选择行动，可在战场查看结算结果。
battle.focus 集中攻击所选目标，出击前核对兵力与防守。
battle.unit 选中这支部队，查看兵力、当前状态和可用行动。
arcade.hint 打开指路提示，看看下一步可以从哪个格子入手。
arcade.preview 先看一步会怎样改变棋盘，再决定是否落子。
arcade.apply 确认预览的这一步，改变棋盘并计入本局操作。
arcade.undo 撤回最近一步，重新尝试不同落点。
arcade.daily 打开今日推荐的棋盘与赛制，核对目标后再落子。
arcade.new 只看尚未通关的场次。
arcade.run 查看已有中途进度的场次，选择后可以接着玩。
arcade.list 回到千戏馆目录，查看不同棋盘与赛制。
ferry.week 查看本周的固定挑战，核对过关条件与次数。
ferry.wait 本步原地等待。先看下一步会改变哪些格子。
ferry.preview 查看这一步造成的变化，确认后再前进。
ferry.begin 开始这条渡口路线，先看信件目标与剩余步数。
ferry.hint 查看可行的一步，留意地形与终点要求。
ferry.undo 撤回上次行动，试试绕开障碍的另一条路。
ferry.locate 回到当前渡口位置，查看下一步可走的格子。
super.track 追踪当前目标，进入指定玩法后按要求完成。
super.go 前往任务指定的模式，核对关卡、目标和限制再挑战。
super.sky 进入星轨联灯，按连接规则点亮目标。
super.river 前往十六渡，按目标把信件送到指定位置。
super.claim 领取已经完成的活动奖励，无法重复领取。
super.tracked 查看当前追踪的事项和对应的挑战入口。
foyer.gifts 打开赠礼页。可轻点赠送，或把礼物拖到想赠予的搭档身边。
foyer.garden 进入双人游园，选择捞花灯、心有灵犀或缀珠成花。
foyer.bond 查看搭档互动进度和已解锁的内容。
foyer.demo 观看搭档互动演示。
foyer.still 切换静态展示，减少背景动态效果。
chase.up 跳过地面障碍。空中再跳一次可二段跳，电脑按 W。
chase.down 滑行避开高处的机关，空中使用可快速落地，电脑按 S。
chase.swap 换位突进。手机也可右滑，电脑按 E。
relay.jump 金鹤或地障进入判定圈时跃起，电脑按 A 或左键。
relay.shot 赤印入圈时射击，双靶要分两拍。电脑按 D 或右键。
relay.pair 遇到紫阵时同拍跃起和射击，电脑也可按空格。
runner.go 依照当前路线、角色和难度开始挑战。
runner.menu 回到跑酷菜单，查看路线与挑战记录。
runner.resume 从暂停处继续跑酷，留意前方第一个障碍。
runner.model 切换角色显示方式，操作与成绩规则不变。
runner.replay 重看这次跑酷的操作与路线。
runner.cash 查看本次成绩以及可领取的结算奖励。
runner.hint 切换操作提示，熟悉路线后可减少画面提示。
runner.rate 调整回放或演示的播放速度。
garden.team 调整本场参与的搭档与座位。
garden.pets 选择陪同游园的伙伴。
garden.start 开始所选游园项目，先留意屏幕上的操作目标。
garden.restart 重开本轮游园挑战，本轮尚未完成的进度会重置。
garden.equip 使用选中的搭档或装扮。
saga.route0 选择第一条路线，留意队伍血量和下一关的敌人。
saga.route1 选择第二条路线，留意事件效果与后续战斗。
saga.use 消耗当前可用次数，按说明发动选中的能力。
school.enter 前往对应玩法，按当前课程里的步骤练习。
school.hint 回看这道题涉及的规则，再自行选择答案。
school.awards 查看学堂完成进度和可领的奖励。
school.todo 只看还没完成的课程。
chase.pair 攒满 4 枚星印后可合击，手机也可左滑，电脑按空格。`);
 const gates={'gate-edge':'edge','gate-shanhai':'sea','gate-ink':'ink','gate-tide':'tide','open-poker67':'poker','open-trial67':'trial','open-crane':'crane','gate-star93':'rift','league95':'league','gate-shan113':'realm','gate-tome129':'tome','gate-nian129':'nian','arc104-open':'super','arc104-league':'super','gate-starglade':'starglade','btn-stage-bag':'bag','btn-start-tutorial':'first','pr-open':'prison','journey-open':'journey','btn-stage-gallery':'gallery','vip89':'vip','inbox81':'honor'};
 const places={'seaGate':'sea','crane-edge':'edge',star93:'star','rift-fleet':'rift',shan113:'realm',sb113:'battle',twins83:'ink',pavilion67:'poker',crane85:'crane',union95:'league',expedition95:'league',screen109:'cinema','saga-panel129':'saga',cinema110:'cinema',cinema109:'cinema','wss-calendar-modal':'calendar','cal-pane-arcade':'arcade',ferry110:'ferry',arc104:'super',school119:'school',learnAwards119:'school',lanternFoyer:'foyer',show89:'chase',lampGarden:'garden'};
 const names={sea:'山海劫',edge:'鹤刃行',star:'经典星门',rift:'裂星远征',realm:'万史山河',battle:'山河战场',ink:'一纸风云',tide:'鹤影潮生',poker:'群英扑克馆',trial:'十境战局',crane:'鹤引三境',league:'六境联征',saga:'合战',tome:'天书乱斗',nian:'年兽讨伐',cinema:'光影剧场',calendar:'万史历',arcade:'千戏馆',ferry:'十六渡',super:'万境星途',sky:'星轨联灯',school:'万史学堂',foyer:'双城灯会',chase:'双城追逐',relay:'追鹤令',garden:'双人游园'};
 const images={edge:'crane-edge/cover',star:'bg_prestige_neon',rift:'bg_ev_expedition',realm:'map892',battle:'bg_ev_war',ink:'ink821',tide:'bg_lol_ionia',poker:'poker821',trial:'bg_ev_trial',crane:'heyin114',league:'gates95',saga:'bg_ev_war',tome:'bg_autumn',nian:'bg_winter',cinema:'horizon89',calendar:'bg_classical',arcade:'bg_ev_quiz',ferry:'bg_spring',super:'bg_ev_expedition',sky:'worlds-sky',school:'pavilion85',foyer:'worlds-sky',chase:'chase',relay:'roofs892',garden:'bg_summer'};
 const gateInfo={
  poker:['群英扑克馆','从 45 种桌规中选一桌，核对牌型、出牌顺序和胜利条件后再发牌。','点桌名可以切换玩法。手牌长按看牌面，轻点选择。'],
  trial:['十境战局','十种附加规则会改变本局的胜利条件或出牌节奏。','先看本境规则，再挑选武将。战场中点标题可重看目标。'],
  nian:['年兽讨伐','三人合力守岁，留意队伍血量和年兽的下一招。','先选好队伍，再决定如何分配攻守。'],
  tome:['天书乱斗','双人携卷连闯三关。进入下一关前，先看天书能带来什么变化。'],
  sea:['山海劫','选领航人、组建牌组，在分岔的海图上迎战首领。','第一阶「惊涛」起就会遇到设伏。悬停或长按敌人，查看招式、护甲和增减益。'],
  rift:['星门防线','在裂星远征里建造基地、训练军队，也能切换到经典星门守住航道。','长按建造蓝图查看晶矿和燃料成本。'],
  starglade:['星野','打开独立玩法页面，返回后可继续在大厅选择玩法。']
 };
 let courses;
 function course(id){
  if(!id)return;
  if(!courses&&W.WssCourses119){
   try{
    const data=W.WssScholar119?.catalog?.()||W.WssCourses119.build();
    courses=new Map(data.docs.map(v=>[v.id,v]))
   }catch{return}
  }
  return courses?.get(id)
 }
 const clean=t=>String(t||'').replace(/[\t\r\n　 ]+/g,' ').replace(/^[›‹→←↩ ]+|[›‹→←↩ ]+$/g,'').trim();
 function plain(s){
  return clean(s).replace(/(攻击|伤害|连击)\s*(\d+)\s*[×*]\s*(\d+)/g,(_,word,x,y)=>'每次 '+x+' 点，攻击 '+y+' 次，共 '+(+x*y)+' 点')
   .replace(/(?:生命|体力|移速|速度|攻击|伤害|收益|得分|积分|时间|护甲|掉落)\s*[×*]\s*([0-9]+(?:\.\d+)?)/g,(all,n)=>all.split(/[×*]/)[0].trim()+'为原来的 '+n+' 倍')
   .replace(/(\d+)[×*](\d+)\s*(棋盘|方格|地图|网格|格)/g,'$1 行 $2 列$3')
   .replace(/(\D)\s*[×*]\s*(\d+)(?![\d.])/g,'$1，数量 $2')
 }
 const brief=t=>{t=clean(t);return t.length<=26?t:t.slice(0,24)+'…'};
 const heads='strong,h3,h4,b,.name,.title,.caption,.label';
 function part(el,sel){
  const e=el.querySelector(sel);if(!e)return '';
  return clean([...e.childNodes].filter(z=>z.nodeType===3).map(s=>s.textContent).join(' ')||e.textContent)
 }
 function readable(el){
  return clean([...el.childNodes].map(a=>a.nodeType===3?a.textContent:a.nodeType===1&&!a.matches('style,svg,[hidden],[aria-hidden=true],.sr-only')?a.textContent:'').join(' '))
 }
 function getHint(info){
  const {el,path,aria,note,kind}=info;
  const gate=Object.hasOwn(gates,el.id)?gates[el.id]:null,scene=path.find(n=>n.id&&Object.hasOwn(places,n.id));
  let mode=gate||places[scene?.id]||'';
  if(!gate&&scene?.id==='twins83')mode=scene.classList.contains('ink')?'ink':'tide';
  if(scene?.id==='show89')mode=scene.dataset.game==='relay'?'relay':'chase';
  if(scene?.id==='pavilion67'&&/^十境/.test(clean(scene.querySelector('header h2')?.textContent)))mode='trial';
  if(el.closest('.chessPlay110,.chessArt110,.chessStart110,#cal-pane-arcade'))mode='arcade';
  if(el.closest('.sk104'))mode='sky';
  const d=el.dataset;
  if(!mode&&d.scene)mode='chase';
  if(!mode&&d.lg)mode='garden';
  if(!mode&&d.lf)mode='foyer';
  if(!mode&&d.s129)mode='saga';
  if(!mode&&d.sm)mode='realm';
  if(!mode&&d.bcmd)mode='battle';
  const id=d.a||d.pad||d.act||d.cmd||d.sm||d.bcmd||d.do||d.s129||d.op||d.lf||d.lg||d.scene||d.lm||d.t||'';
  const [key,arg]=id.split(/[: ]/);
  if(!mode&&!d.inkTitle&&!el.matches('button,[role=button],[title],a[href],summary,[data-ink-note],[onclick]')&&!note)return null;
  if(!mode&&el.closest('#player-hand,#player-equips,#player-skills-bar,#battle-chat-box,#tactics-command-bar,[contenteditable=true]'))return null;
  const root=scene?.shadowRoot||scene||el.getRootNode();
  const title=part(el,heads),raw=readable(el),actual=plain(note||aria);
  const name=brief(d.inkTitle||title||actual||raw||el.value);
  const base={seal:'锦囊',meta:names[mode]||'万界狂想曲',art:mode==='sea'?'voyage':mode==='poker'?'horizon':'sea12',image:images[mode]?'ink/'+images[mode]+'.webp':''};
  const foot=kind==='touch'?'轻触空处收起':'';
  const card=(title,lead,body=[],more={})=>({...base,title,lead,body,foot,...more});
  function from(doc,tag='玩法'){
   const entry=course(doc);if(!entry)return null;
   return card(entry.title,entry.goal,entry.steps.slice(0,1),{seal:tag,meta:(names[mode]||'万史学堂')+' · '+entry.group})
  }
  if(gate){
   const g=gateInfo[gate];
   if(g)return card(g[0],g[1],g[2],{meta:'万界狂想曲 · 玩法',seal:'入卷'});
   return from(gate,'入卷')||card(name,actual||'打开这一玩法，查看目标和操作方式。')
  }
  if(mode==='school'&&d.doc&&['enter','open','study','read','lesson','doc'].includes(key))return from(d.doc,'学堂');
  if((mode==='trial'||mode==='poker')&&key==='choose'){
   const doc=course(mode+'-'+arg)||course('trial-'+arg)||course('poker-'+arg);
   if(doc)return card(doc.title,doc.goal,[doc.steps[0]],{seal:doc.group,meta:(doc.group==='十境'?'十境战局':'群英扑克馆')+' · 规则'})
  }
  if(mode==='poker'&&key==='c')return card(aria||name,facts.get('poker.c'),[],{seal:'手牌',meta:clean(root.querySelector('header strong')?.textContent)||'群英扑克馆'});
  if(mode==='arcade'){
   const ix=Number(key.match(/^open(\d+)$/)?.[1]);
   if(Number.isInteger(ix)){
    const doc=course('arcade-'+Math.floor(ix/20));
    const label=typeof Arcade91!=='undefined'?Arcade91.stageName(ix+1):raw;
    return card(label||name,doc?.steps[0]||'按目标棋盘落子，每一格都可能改变相邻的格子。','进入棋局后，按当前赛制的目标与限制完成。',{meta:'千戏馆 · 第 '+(ix+1)+' 场',seal:'棋谱'})
   }
   if(/^tap\d+$/.test(key))return card(aria||name,clean(root.querySelector('.chessArt110 p')?.textContent),[clean(root.querySelector('.chessArt110 b')?.textContent)],{seal:'落子',meta:clean(root.querySelector('.chessArt110 h2')?.textContent)||base.meta});
  }
  if(mode==='realm'&&d.city!=null)return card(title||part(el,'span')||'城池情报',actual||raw,'轻点城池查看可用命令。拖动可平移地图，双指可缩放。',{seal:'城防'});
  if(mode==='ferry'&&d.cell!=null)return card(aria||name,'先查看本格地形、方向和信件要求，轻点后按当前渡口规则行动。',[clean(root.querySelector('.objective,.goal')?.textContent)],{seal:'渡口'});
  if(mode==='garden'&&/^choose/.test(key))return from(['garden-lamp','garden-memory','garden-gem'][Number(arg??key.slice(6))],'游园');
  if(mode==='foyer'&&d.give!=null)return card(aria||name,'轻点送给当前搭档，拖到另一位搭档身边可以改送。','长按只查看，松手不会消耗礼物。',{seal:'赠礼'});
  if(d.lftouch!=null)return card(aria||name||'搭档互动','轻点、拖动和按住会触发不同互动，移动时可以拖向另一位搭档。',[],{seal:'灯会',foot:'松手完成动作。'});
  if(d.pad||el.matches('.lampAct,.tech88,.secret99,.ult,.dash,.squad')){
   const op=d.pad||el.matches('.squad')&&'squad'||el.matches('.secret99')&&'secret'||key;
   return card(aria||name||'战场操作',facts.get(mode+'.'+op)||actual||'按下立即行动，留意剩余次数与冷却。',note&&note!==aria?note:'',{seal:'招式',foot:el.matches('.squad')?'长按会保存编队。':'实战操作保持即时响应。'})
  }
  const runner=mode==='chase'||mode==='relay';
  const fact=facts.get(mode+'.'+key)||runner&&facts.get('runner.'+key)||common.get(key);
  const extra=plain([...el.querySelectorAll('small,p,.desc,.brief,.hint')].filter(e=>!e.hidden&&!e.closest('[aria-hidden=true]')).slice(0,3).map(n=>n.textContent).join('　'));
  const detail=extra&&extra!==name&&extra!==title?extra:actual&&actual!==name?actual:raw.length>name.length+2&&raw!==name?plain(raw):'';
  const disabled=el.matches(':disabled,[aria-disabled="true"]');
  const status=disabled?'当前不可用，先检查次数、资源或前置条件。':el.getAttribute('aria-pressed')==='true'?'当前已选中。':'';
  let label=key==='close'||raw==='×'?'关闭':raw==='‹'||raw==='←'?'返回':raw==='›'||raw==='→'?'下一项':name;
  if(!label||!/[0-9\u3400-\u9fffa-z]/i.test(label))label=actual||name||names[mode];
  if(!label)return null;
  let help=fact||common.get(id)||(/^(?:返回|退出|关闭|收起|取消|离开|上一步)/.test(raw)?'收起当前画面，回到上一层。':/^(?:开始|进入|挑战|启动|前往)/.test(raw)?course(mode)?.goal:/^(?:规则|玩法|教程|说明)/.test(raw)?'查看目标、操作和本局的特殊规则。':'');
  if(mode==='garden'&&scene?.dataset.lgmode&&key==='start'){
   const doc=course({catch:'garden-lamp',echo:'garden-memory',gem:'garden-gem'}[scene.dataset.lgmode]);
   if(doc)return card(label,doc.goal,doc.steps[0],{seal:'游园'})
  }
  if(mode==='sea'&&el.matches('.tag')&&!detail&&!help)return null;
  if(!help&&!detail&&!status){
   const doc=course(mode);
   if(!doc&&!mode&&!id&&!note&&!aria)return null;
   const area=el.closest('section,article,fieldset,.panel,.sheet,.tab,.modal,[role=dialog]');
   const local=area&&part(area,'h2,h3,legend,.cap');
   const helpLine=area&&plain(area.querySelector('p:not([hidden]),.guide,.rules85,.tip')?.textContent);
   help=helpLine&&helpLine.length>7&&helpLine.length<130?helpLine:doc?.goal;
   if(local&&local!==label&&local.length<22)base.meta=local;
   if(!help&&mode==='sea')help='查看当前航次的选项和使用条件。';
   if(!help&&el.matches('[role="tab"],[aria-selected]'))help='切换到这一页，保留当前的游戏进度。';
   if(!help)help=el.hasAttribute('aria-pressed')?'切换此项的启用状态。':el.hasAttribute('aria-haspopup')?'打开详情后再选择。':mode?'打开「'+label+'」，查看本项可用的操作。':'查看「'+label+'」的详情。'
  }
  if(label==='关闭')help=common.get('close');
  const lead=help||detail||status,tail=[help&&detail,disabled&&status].filter(v=>v&&v!==lead&&v!==label);
  return card(label,lead,tail,{seal:disabled?'条件':runner?'跑酷':mode==='school'?'学堂':'锦囊',foot:status&&!disabled?status:foot})
 }
 K.guide(getHint)
})(globalThis);
