/* 百工万象 · 道具总谱。旧编号始终等于 年代 × 320 + 门类 × 40 + 物名 + 1。
 * 物名决定处置方式与行旅招式。年代决定产地、招募偏好和同行加成，品质决定收益规模。
 * 库存沿用 PROFILE.bag.items，所有新状态由 treasury113.js 一次提交。
 */
window.BG113=(()=>{
'use strict';
const words=s=>s.trim().split(/\s+/);
const eras=words('先秦 秦汉 三国 魏晋 盛唐 大宋 蒙元 大明 清韵 雅典 罗马 圣殿 文艺 蒸汽 星穹 皮城 祖安 艾欧尼亚 诺克萨斯 德玛西亚 弗雷尔卓德 恕瑞玛 虚空 诗仙 词林 杏坛 兰亭 梨园 格物 书院 至臻霓虹 玉剑仙山');
const places=words('九鼎台 函谷风烟 赤壁夜航 竹林问道 长安灯市 汴水虹桥 朔漠马场 山海关隘 宫墙雪 神庙之巅 斗兽长廊 白塔钟声 百花穹顶 雾都车站 群星渡口 云港机城 雾巷炼坊 樱川古树 赤旗要塞 羽城高墙 冰原峡湾 砂海绿洲 裂隙边境 月下独酌 雨巷兰舟 杏林春晓 曲水流觞 梨园夜鼓 浑天星台 藏书楼 霓光天街 归剑云山');
const factions=words('xianqin qinhan sanguo hanwei_lit jintang songyuan songyuan mingqing mingqing classical classical medieval renaiss modern sci_giant lol lol lol lol lol lol lol lol tang_poets song_ci preqin_phil hanwei_lit craft_music sci_giant ymq_lit ren_art world_lit');
const venue=words('简化身份 鹤影潮生 扑克馆 十境战局 鹤引三境 星门防线 常规对局 万史历');
const mats=words('墨契 潮晶 牌筹 战旗 鹤羽 星核 兵符 花笺');
const cat=words('宝箱 信物 碎片 钥匙 符箓 契券 典藏 材料');
const types=words('chest token shard key talisman voucher relic material');
const tiers=words('fine rare epic legendary mythic prestige');
const title=words('凡品 精良 史诗 传说 神话 至臻');
const jobs=words('择宝 接委托 聚魂 解机关 布符 签约 入藏 合造');
const modes=words('择宝开箱 八馆委托 定向聚魂 秘境机关 对局符阵 钱庄契约 百物展馆 百工合造');
const quick=['随缘开箱','直接折现','随机合将','快速探宝','化作增益','立即兑付','鉴宝变现','精炼宝箱'];
const num=(n)=>Number(n).toLocaleString('zh-CN');
const item=id=>WSS_ITEMS.get(id);
const idOf=(e,c,n)=>e*320+c*40+n+1;
const parts=id=>({e:Math.floor((id-1)/320),c:Math.floor((id-1)/40)%8,n:(id-1)%40});
const pick=(a,n)=>a[(n%a.length+a.length)%a.length];
const seed=x=>{let s=(x>>>0)||1;return n=>{s=(Math.imul(s,1664525)+1013904223)>>>0;return Math.floor((s/4294967296)*n)}};
const shuffle=(a,r)=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=r(i+1);[a[i],a[j]]=[a[j],a[i]]}return a};
const kind=id=>id>=1&&id<=10240;
const rank=it=>tiers.indexOf(it.q);
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const baseGold=it=>Math.round(it.sell*2.2);
// 宝箱内的三件陈列品由主题指定。按编号指定物名，防止中文名称调整后错发。
// 每组第三项是独立的整包用途，例如把原有赏金集中成经验、配制补给、或定向找将。
const cases=[
 ['王命',40,98,'order'],['行军锦囊',69,298,'travel'],['三阁遗珍',244,268,'album'],['玉作',282,289,'recipe'],['将令',85,76,'order'],
 ['星辉',52,314,'luck'],['机关零件',49,316,'key'],['山河',62,267,'map'],['祈福',73,182,'luck'],['赤金',281,305,'coin'],
 ['青铜铸礼',240,288,'recipe'],['龙章',41,251,'order'],['凤舞',84,287,'spirit'],['星轨',62,314,'map'],['晶核',50,290,'tower'],
 ['落樱',51,291,'heal'],['星盾',53,173,'tower'],['古国',55,251,'album'],['寒流',54,294,'heal'],['紫微',176,258,'omen'],
 ['文房',297,298,'xp'],['填词',58,118,'xp'],['名瓷',264,304,'album'],['琥珀',300,308,'recipe'],['琉璃',301,274,'luck'],
 ['白玉',242,289,'spirit'],['甲兵',280,292,'order'],['霓彩',64,302,'tower'],['飞剑',65,303,'heal'],['府库',66,216,'coin'],
 ['时令',67,310,'map'],['春华',170,310,'heal'],['夏荷',171,311,'tower'],['秋实',172,312,'coin'],['雪藏',173,313,'omen'],
 ['群英',76,115,'spirit'],['点名',80,82,'choose'],['聚财',160,184,'coin'],['封赏',162,239,'rep'],['珍藏',279,319,'album']
];
const bonus={
 order:'取得一张换将卡',travel:'领取行旅补给，下一程多 3 步',album:'取得本朝一件未入藏的典藏',
 recipe:'配齐三件同朝工料',luck:'获得三份同一种基础碎片',key:'获得一把同阶秘境钥匙',
 map:'获星罗仪一件，可补任意四象印',coin:'把经验和声望折为三倍赏金',spirit:'取得本朝同种武将碎片三枚',
 tower:'星门防线共仓获得星核',heal:'得到一张鹤影潮生复活卡',omen:'获得紫微骰，可改接力路线',
 xp:'将赏金和声望集中为四倍经验',choose:'自选一位候选名将的聚魂方向，获得同种碎片三枚',rep:'将赏金和经验集中为五倍声望'
};
// 数字表示馆号。/ 任一，> 依序，+ 不限顺序。与万象工坊共用正常胜局事件。
const routes=words('6 6>3 4>6 0/7 7>2 3+6 0+7 5>6 4>1 5>1 1/5 1>4 3>0 6+5 5+4 4>7 1>3 7>0 0>2 7+6 2>7 2/4 5>4 3/7 2>1 4/6 2>6 7>4 0>6 3>4 6>1>5 3>7 6/0 4+1 7/5 6+0+3 0>3 2>5 7+2+5 6>4>1');
const contractLoot=words('pick seal0 seal1 mint trade badge ink seal3 feather star life seal2 banner reroll star feather wonder ink ivory badge lens trade star ink lens life mint ivory pick banner wonder reroll ink seal0 trade badge pick lens map fan');
const payout={pick:'点将卡',seal0:'朱雀印',seal1:'白虎印',seal2:'青龙印',seal3:'玄武印',mint:'同朝契券',trade:'花笺',badge:'武将印材',ink:'墨契',feather:'鹤羽',star:'星核',life:'复活卡',banner:'战旗',reroll:'换将卡',wonder:'玲珑匣',ivory:'同朝典藏',lens:'牌筹',map:'星罗仪',fan:'金翎扇'};
function route(n){
 const from=routes[n],path=from.split(/[>+/]/).map(Number);
 const op=from.includes('/')?'any':from.includes('+')?'set':'seq';
 return {path,op,text:path.map(i=>venue[i]).join(op==='any'?' 或 ':op==='seq'?' → ':' ＋ '),label:payout[contractLoot[n]]}
}
// 碎片首先认物名，随后认武将谱系和年代。候选由存档的未解锁名单去重。
const heroTypes=words('titan warrior strategist poet monarch warlord poet poet warrior assassin general monarch strategist diplomat warrior diplomat scholar titan scientist prestige xianqin qinhan sanguo jintang songyuan mingqing classical medieval explorer modern lol lol lol lol lol lol lol tang_poets song_ci all');
const heroLabels=words('霸王 武圣 卧龙 剑仙 女帝 兵仙 诗圣 词宗 突击 疾风 名将 帝王 谋士 名臣 侠客 外交 学者 巨擘 科学 至臻 先秦 秦汉 三国 晋唐 宋元 明清 古典 骑士 航海 近代 机巧 灵韵 武力 守卫 极冰 沙海 虚空 唐诗 宋词 万史');
const champions=[102,207,204,357,342,103,358,423,0,0,209,45,15,39,0,127,35,0,1839,0,15,103,201,329,424,515,0,0,515,0];
const clue=words('甲胄 镜影 星辰 断刃 凤羽 将符 残纸 玉环 机芯 风痕 残面 龙影 棋子 碎印 断匕 雀翎 灯火 陨石 手稿 钻芒 戈刃 臂甲 战旗 金鳞 笏簪 铳管 石像 银盔 海图 时计 轮轴 花瓣 战斧 翼盾 冰狼 日轮 裂隙 笔锋 燕扇 星图');
const cultures=['hero','hero','hero','hero','hero','hero','hero','hero','warrior','assassin','general','monarch','strategist','diplomat','assassin','poet','scholar','titan','scientist','prestige'];
function heroPool(profile=PROFILE){
 const owned=new Set((profile.unlockedIds||[]).map(Number));
 const passes=new Set(Array.isArray(profile.prestigePass)?profile.prestigePass:[]);
 return ALL_HEROES.filter(h=>h.q!=='universe'&&!owned.has(h.id)&&h.f!=='special'&&!(passes.has(h.id)&&DiamondShop.isPrestige(h)))
}
function heroChoice(it,profile=PROFILE){
 const {n,e}=parts(it.id),pool=heroPool(profile);
 const main=heroTypes[n],f=factions[e],j=champions[n],r=seed(it.id*737);
 const mix=shuffle(pool,r),list=[];
 function add(test){const h=mix.find(h=>test(h)&&!list.includes(h));if(h)list.push(h)}
 const match=h=>[h.f,h.a,h.q==='universe'?'prestige':h.q].includes(main);
 if(j)add(h=>h.id===j);
 add(h=>match(h)&&h.f===f);
 if(n>=30&&n<=36)add(h=>h.f==='lol'&&h.a===['scientist','assassin','warrior','warlord','titan','monarch','strategist'][n-30]);
 add(match);add(h=>h.f===f);add(match);
 for(let k=0;k<3;k++)add(()=>true);
 return list.slice(0,3)
}
const locks=words('引灯 通渠 移印 翻牌 推箱 登塔 跳珠 排阵');
const lockRules=['点一盏翻转自身和上下左右，把灯全部点亮。','点管道顺时针转动，让水流从入口抵达出口。','点空格旁的印片，按序拼回九宫。','翻开两张同图的牌，找齐全部对子。','在相邻格移动，把铜箱推入金环。','先点出发柱，再点目标柱。小环在上，把塔搬到右柱。','选中一颗珠，沿直线跳过一颗珠落到空位，最后只留一颗。','每按一次，整行向右或整列向下轮转。复原上方阵图。'];
const lockKinds=[0,2,1,5,7,2,6,4,3,1, 1,3,4,7,0,5,6,0,1,2, 7,3,6,5,0,4,2,1,3,7, 5,2,4,6,1,0,3,4,5,7];
// 符箓与战斗实际事件对应，未触发不消费。前 3 种直接存入原双倍次数。
const charms=[
 ['gold','双倍元宝'],['xp','双倍经验'],['rep','双倍声望'],
 ['draw','下次招募后送随机同阶宝箱'],['win','常规胜利后获得一张换将卡'],['loss','常规败局保住原有连胜纪录'],
 ['token','常规胜利额外得同朝信物'],['sell','下一次卖出商股返还手续费，最多返券面额'],['pick','常规胜利后获得一张点将卡'],['equip','出牌阶段开始，从牌堆取一件装备'],
 ['heal','出牌阶段开始时若受伤，回复 1 点体力'],['red','主动使用红牌后，下次杀不可闪避'],['harvest','常规胜局另获同阶材料两件'],['blue','鹤影潮生开局多 1 次刷新，所受伤害降低 10%'],
 ['trick','主动使用锦囊后，查看牌顶两张并摸一张'],['smash','主动使用杀后获得 2 点谋略'],['king','常规胜局额外获得一件朱雀印'],
 ['money','常规结算时每击杀一人额外得 80 元宝，最多 400'],['guard','抵消首次将扣除体力的伤害 1 点'],['wind','鹤影潮生开局移动速度增加 10%'],
 ['tiger','首次受伤后从牌堆取一张杀'],['fire','鹤影潮生开局能量增加 35 点'],['lucky','常规胜局额外得星罗仪'],['calm','出牌阶段开始时移除一张延时牌'],
 ['balance','主动使用黑牌后，从牌堆取一张红牌'],['haste','鹤影潮生开局获得两次刷新'],['treasure','下次胜利交付同阶钥匙'],['buy','买入商股返还手续费，最多返券面额'],
 ['friend','下次招募额外获得同朝武将碎片两枚'],['hand','出牌阶段开始时手牌不多于两张，摸两张牌'],
 ['koi','下次招募获得一份玲珑匣'],['wall','出牌阶段开始时护甲不足上限则增加 1 点'],['cut','发动谋略后获得一次破阵'],['plan','主动重铸后再获一次重铸机会'],
 ['slash','使用装备后本回合杀上限增加 1'],['storm','出牌阶段开始时查看牌顶三张，将第三张移到牌顶'],['peace','常规结算后获一份同朝契券'],
 ['aura','鹤影潮生开局拾取半径增加 25%'],['range','主动使用黑牌后本回合射程增加 2'],['safe','首次受到足以致命的伤害时抵消 1 点']
];
// 票据按真实事件承兑。个人虚拟交易，绝不自动下单、不更动现实账户。
const clauses=[
 ['trade',1,'完成一笔商股交易'],['sell',1,'卖出一笔商股'],['anyWin',2,'在任意馆取得两胜'],['deposit',1,'新办一笔定存'],['profit',1,'商股卖出盈利'],
 ['current',1,'存入一笔活期'],['mature',1,'到期支取定存，补同额利息'],['short',1,'开空时补回手续费'],['profit',2,'两次盈利卖出商股'],['trade',3,'完成三笔商股交易'],
 ['craft',1,'完成一次百工合造'],['trip',1,'行旅走过一段古道'],['token',1,'完成一份信物委托'],['buy',2,'完成两笔买入'],['lossTrade',1,'一次卖出或平空亏损时补半额损失'],
 ['sell',2,'分两笔卖出商股'],['deposit',2,'新办两笔定存'],['cover',1,'一次平空'],['mature',1,'到期支取一笔定存'],['puzzle',1,'解开一座机关'],
 ['tower',1,'星门防线获胜'],['tide',1,'鹤影潮生获胜'],['crane',1,'鹤引三境获胜'],['normal',1,'常规对局获胜'],['poker',1,'扑克馆获胜'],
 ['mature',2,'两笔定存到期支取'],['museum',1,'展出一件新典藏'],['trip',2,'行旅走过两段古道'],['fund',1,'申购一笔基金'],['coverProfit',1,'盈利平空'],
 ['craft',2,'完成两次百工合造'],['buy',1,'买入商股时补回手续费'],['profit',1,'盈利卖出，补给等额分红'],['fullTrip',1,'完成一趟三段行旅'],['draw',1,'进行一次招募'],
 ['draw',10,'累计招募十次'],['open',3,'开启三件基础宝箱'],['museum',2,'展出两件新典藏'],['anyWin',3,'在任意馆取得三胜'],['puzzle',3,'解开三座机关']
];
const themes=words('青铜礼乐 风流文脉 海外拾遗 万邦珍玩 星海玄机 丹青工巧 四时风物 凌霄珍藏');
const exhibits=[[0,1,2,3,4],[5,6,7,8,9],[10,11,12,13,29],[14,15,16,17,18],[19,20,21,22,23],[24,25,26,27,28],[33,34,35,36,37],[30,31,32,38,39]];
const wing=n=>exhibits.findIndex(a=>a.includes(n));
const museumBonus=['入段加 1 甲','入段看清近处路况','入段多 1 枚旅钱','入段多 1 点行力','入段标出最近路印','入段消除最近一处陷阱','入段回复 1 点体力','入段获得 1 点刀劲'];
// 每份合造选一件主材、两件辅材，主材决定配方，辅材决定工艺分支。
const craftSchools=words('锻铁 琢玉 织绣 调香 笔墨 琉璃 机关 炼星');
const schools=[0,1,1,3,2,7,0,2,0,1,6,3,6,7,5,5,7,4,4,4,3,5,7,0,5,1,2,1,2,0,3,3,4,5,7,6,6,4,6,2];
const recipes=[
 [3,12],[5,16],[3,17],[4,10],[4,13],[3,8],[4,18],[4,21],[1,0],[6,37],
 [3,10],[3,11],[1,9],[4,23],[3,14],[1,15],[3,16],[2,6],[6,6],[6,28],
 [0,23],[0,24],[1,24],[4,38],[6,24],[6,1],[0,1],[6,9],[4,30],[3,33],
 [3,27],[3,28],[3,29],[3,30],[4,25],[3,37],[0,6],[4,22],[4,37],[0,39]
];
const crafts=words('黑铁铸钥 压金储备 暖玉雕匙 春雨和香 凝霜裁绣 星海打磨 龟甲结阵 凤火淬羽 虎符对铸 寒玉琢圭 尘晶驱动 樱露点花 齿轮装配 定心入阵 冰纹刻匙 砂盘压铸 裂隙开孔 松烟点魂 兰亭临帖 天工制印 琥珀封藏 琉璃开窑 霓虹涂装 御风锻剑 钴蓝烧瓷 古剑错金 锦囊缝制 白菜巧雕 锦鲤穿珠 玄黄制匙 春露凝珠 萤火入瓶 秋桂留香 冬梅锁雪 星轨计时 秘境钻探 机关拼匣 圣光祈福 鸿蒙吐纳 至臻镶嵌');
const stampMeta=words('铸铭 飞骑 兵略 清谈 华灯 漕运 逐风 边塞 宫藏 橄榄 凯旋 誓约 远航 机巧 星图 云轨 炼金 落樱 铁血 白盾 霜原 沙海 裂隙 醉月 词韵 授业 流觞 粉墨 推演 研读 极光 御剑');
const colors=words('80e5ca f7af72 ff9176 96e8b0 ffd277 73cdf5 c4ed90 ff9a6a f0cb84 98dbef ffb189 fce6b5 e9ad99 d4b697 a7a5ff 60ebff b4f777 ffb8d6 ff6a75 94c3ff 8cefff ffe081 bd8bff a4c3ff 81ede5 ffbf90 ade8c5 f88d99 87c8f3 e4cd93 fc8aff 92ffdd');
// 一次行旅中，同朝前两件有组合加成，带到本朝古道时一件即可触发。
const blessings=words('甲2 行2 刃2 明3 资3 渡3 跃2 破2 宝1 疗2 刃1甲1 护1 眼1 净2 图1 行1渡1 造1 疗1行1 破1刃1 甲1护1 息2 资2渡1 隐1 眼1行1 疗1明2 甲1疗1 行1资1 隐1资1 明2净1 刃1明2 息1行1 渡1刃1');
function meta(it){
 const {c,n,e}=parts(it.id),a=cases[n],r=route(n),q=rank(it);
 const label=[a[0],r.label,heroLabels[n],locks[lockKinds[n]],it.name.split('·').pop().replace(/符$/,''),clauses[n][2],themes[wing(n)],crafts[n]][c];
 const lead=[
  '择宝可以指定 '+a[0]+' 主题的物品，或'+bonus[a[3]]+'。',
  r.text+'，'+(r.op==='any'?'任选其一':r.op==='seq'?'依次':'分别')+'取胜可得'+r.label+'。未交付前可撤回。',
  '凑齐 10 枚同朝或同名碎片，自选一位。偏向'+heroLabels[n]+'和'+eras[e]+'。至臻仅得招募凭证，须在图鉴达标后付钻招募。',
  '挑战「'+locks[lockKinds[n]]+'」。'+lockRules[lockKinds[n]]+'解开后额外获得同朝典藏，结算才扣钥匙。',
  n<3?'激活后，标准单机对局结算享受'+charms[n][1]+'，共 '+Math.max(2,Math.round(it.power))+' 场。':charms[n][1]+'。装备后，满足条件才消耗一枚。',
  clauses[n][2]+'。先签约，达成后领取 '+num(Math.round(it.sell*2.2))+' 元宝及额外报酬。',
  '收入「'+themes[wing(n)]+'」，保留原有鉴赏收益。五件不同的展品集齐后可选行旅特长，'+museumBonus[wing(n)]+'。',
  craftSchools[schools[n]]+'主材，配合另外两份材料可'+crafts[n]+'。选配辅材可改变成品。'
 ][c];
 const buff=n<3?n:[0,1,2,1,0,0,2,0,1,1,2,1,0,1,1,1,0,1,2,0,2,2,2,1,0,1,0,0,2,1,0,2,0,1,2,1,2,1,1,2][n];
 const fast=[
 '元宝、声望、经验和随机物品，另有机会获得军令、招募卡和奇物。',
 '元宝 +'+Math.round(it.sell*1.4)+'，声望 +'+Math.round(40*it.power)+'。',
 '每 10 枚同编号碎片随机合将一次。至臻仅得招募凭证，须在图鉴达标后付钻招募。无新武将或凭证时折为元宝。',
 '元宝 +'+Math.round(200*it.power)+'，声望 +'+Math.round(35*it.power)+'，同阶宝箱 ×1。',
 charms[buff][1]+' '+Math.max(2,Math.round(it.power))+' 场，经验 +'+Math.round(50*it.power)+'。',
 '即时获得 '+num(baseGold(it))+' 元宝。',
 '元宝 +'+Math.round(it.sell*1.4)+'，声望 +'+Math.round(40*it.power)+'。',
 '同一编号 3 件合为一件'+title[Math.min(5,q+1)]+'随机宝箱。'
 ][c];
 return {e,c,n,label,lead,fast,buff}
}
function enrich(it){
 const x=meta(it);
 it.bg113=x;it.verb=jobs[x.c];it.desc=x.lead;it.source=it.era+'古道、活动奖励、招募随礼、万象工坊';
 it.iconImg='ink/baigong/'+Math.floor((it.id-1)%320/20)+'.webp';
 return it
}
return {words,eras,places,factions,venue,mats,cat,types,tiers,title,jobs,modes,quick,num,item,idOf,parts,pick,seed,shuffle,kind,rank,esc,baseGold,cases,bonus,routes,contractLoot,payout,route,heroTypes,heroLabels,heroPool,heroChoice,locks,lockRules,lockKinds,charms,clauses,themes,exhibits,wing,museumBonus,craftSchools,schools,recipes,crafts,stampMeta,colors,blessings,meta,enrich}
})();

// 寰宇绝品 · 2177
