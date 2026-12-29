/* 山海劫 · 敌方法术。一个字码对应一次结算。战斗只存编号和少量计数，不存函数。
 * 御前统一读术谱，出手时再次核对施术者，回放与伤害预报调用同一套逻辑。 */
'use strict';
(function(S){
const {min,max,ceil}=Math;
const {cards,foes}=S;
const stages=[
 [214,181,7,12,6,7,3,3,3,1,'初遇敌法，每三轮施术'],
 [227,191,7,14,7,8,4,3,4,1,'开战时弃牌堆多一张污染牌'],
 [240,201,6,16,8,9,4,2,4,2,'每两轮施术，开始针对上轮战术'],
 [254,212,6,18,9,10,5,2,5,3,'精英和首领每三轮多施一次法'],
 [269,224,6,20,10,11,6,2,5,4,'开战污染改塞抽牌堆，强敌轮轮施术'],
 [285,237,5,22,11,12,7,2,6,5,'寻常敌人每三轮多施一次法'],
 [302,251,5,24,12,13,8,1,6,6,'所有敌人每轮派一名施术者'],
 [320,266,5,26,13,14,9,1,7,7,'奇数轮施术者获得一层净障'],
 [340,280,4,28,14,15,10,1,7,8,'精英和首领半血后追加一次污染'],
 [362,295,4,30,15,16,12,1,8,10,'双重开场污染，强敌半血后法术附带蓄雷']
].map(([hp,atk,heal,shop,elite,guard,press,interval,limit,search,change],id)=>({
 ...S.galeLevels[id],id,rank:9,hp:hp/100,atk:atk/100,heal,shop,elite,guard,press,interval,limit,search,change
}));
const winds=stages.map(d=>[d.name,[
 '基础生命 '+Math.round(d.hp*100)+'% · 攻击 '+Math.round(d.atk*100)+'% · 章间回复 '+d.heal+'%',
 d.change,'施压每击加 '+d.press+' 点 · 强敌另加 '+d.elite+'% 攻血和 '+d.guard+' 初甲',
 '行商涨价 '+d.shop+'% · 初始一张朽锚 · 污染上限 '+d.limit+' 张'
].join('。')+'。',d.hp,d.atk]);
Object.assign(S,{difficulty:stages,winds});

S.bindSorcery=function({guard,note,fx,lose,damage,receive,alive,flip,summon,debuff,burn,shuffle,draw}){
const focus=(r)=>alive(r).sort((a,b)=>a.hp/a.max-b.hp/b.max||a.i-b.i)[0];
const armor=(e,n)=>{if(e)e.armor+=n};
const heal=(e,n)=>{if(e)e.hp=min(e.max,e.hp+n)};
const bolt=(e,n)=>{if(e)e.spark=max(n,e.spark||0)};
const sting=(e,n)=>{if(e)e.thorns=max(e.thorns,min(4,e.thorns+n))};
const ward=e=>{if(e)e.ward=max(e.ward||0,min(3,(e.ward||0)+1))};
const veil=e=>{if(e)e.veil=true};
const dread=(r,key,n=1)=>debuff(r,key,n);
const drain=(o,k,n)=>o[k]=max(0,(o[k]||0)-n);
const silent=(b,key)=>{b.nextHex={...b.nextHex,[key]:true}};
const debt=(r,e,n)=>{if(!e)return;const pay=min(n,r.gold);r.gold-=pay;e.stolen=(e.stolen||0)+pay};
const discardTop=b=>{if(b.draw.length)b.dis.push(b.draw.pop())};
const source=(r,c)=>r.b.enemies[c.by]?.hp?r.b.enemies[c.by]:focus(r);
const residue=(c)=>cards[c.id].bane;
const bad=c=>S.flag(c,'bad');
const oldCards=cards.length;
// 所有污染仅存在本场战斗。最后一项为留在手中时的发作条件，达成应对则安全消散。
const waste=[
 ['烫鳞','不出御，失去 3 生命',b=>!b.types.御,r=>lose(r,3)],
 ['冻脉','不出锋，下张锋牌多花 1 气',b=>!b.types.锋,(r,b,p)=>p.ice=min(2,p.ice+1)],
 ['怨鸦','用支援，失去 2 默契',b=>b.help,(r,b)=>drain(b,'link',2)],
 ['漩眼','留有气，下轮少 1 气',b=>b.qi>0,r=>dread(r,'air')],
 ['枯符','不出术，下轮虚弱',b=>!b.types.术,r=>dread(r,'weak')],
 ['虫卵','打出至少 4 张牌，弃牌堆孵出鸩羽',b=>b.played>=4,(r,b,p,e)=>infect(r,e,10,'discard')],
 ['锈齿','护甲低于 10 时失去 5 甲',b=>b.p.armor<10,(r,b,p)=>drain(p,'armor',5)],
 ['血蛭','本轮已失血，施术者回复 8 生命',b=>b.hurt>0,(r,b,p,e)=>heal(e,8)],
 ['锁鳞','只有一种出牌类型，施术者下轮得 9 甲',b=>types(b)===1,(r,b,p,e)=>armor(e,9)],
 ['蚀星','打出至少两张锋，敌人清空星痕',b=>b.types.锋>=2,r=>alive(r).forEach(e=>e.mark=0)],
 ['鸩羽','没有护甲，中毒 3 层',b=>!b.p.armor,r=>dread(r,'poison',3)],
 ['断简','本轮额外抽过牌，下轮少抽 1 张',b=>b.extra>0,r=>dread(r,'strain')],
 ['截流','气力耗尽，移除 1 点蓄气并使施术者蓄雷 2',b=>!b.qi,(r,b,p,e)=>{drain(p,'charge',1);bolt(e,2)}],
 ['迷航','没有安排寄潮，弃掉抽牌堆顶 1 张',b=>!b.queued,(r,b)=>discardTop(b)],
 ['伪契','未触发船令，敌人扣押 6 钱，击破归还',b=>!b.signals,(r,b,p,e)=>debt(r,e,6)],
 ['墨污','仅余 1 枚船印时抹掉它',b=>b.combo.length===1,(r,b)=>b.combo.pop()],
 ['乌铃','用过支援，下轮禁止支援',b=>b.help,(r,b)=>silent(b,'alone')],
 ['裂帛','打出至少两张御，下轮有破绽',b=>b.types.御>=2,r=>dread(r,'open')],
 ['雷砂','每打出一张术，承受 2 点可格挡伤害，最多 6 点',b=>b.types.术>0,(r,b)=>receive(r,min(6,b.types.术*2),false)],
 ['断弩','未手动花过至少 2 气打单张牌，施术者力量加 1',b=>!b.heavyCast,(r,b,p,e)=>{if(e)e.str++}],
 ['囚梦','本轮没焚牌，下轮不能寄潮',b=>!b.burns,(r,b)=>silent(b,'moor')],
 ['风垢','手动以锋收尾，下轮首张御多花 1 气',b=>b.sequence.endsWith('锋'),(r,b)=>silent(b,'shield')],
 ['溺影','手牌含其他劫厄，施术者获得蜃壁',b=>b.hand.filter(bad).length>1,(r,b,p,e)=>veil(e)],
 ['残钟','打出牌数为奇数，下一轮至多打 4 张牌',b=>b.played%2,(r,b)=>silent(b,'limit')]
];
function types(b){return Number(b.types.锋>0)+Number(b.types.御>0)+Number(b.types.术>0)}
const signs='abcdefghijklmnopqrstuvwx';
const tags={alone:'本轮禁支援',moor:'本轮禁寄潮',limit:'本轮最多出 4 张',shield:'首张御加 1 气',spell:'首张术加 1 气',light:'首张原本零费的牌加 1 气',flask:'本轮禁用药',slow:'本轮打出第三张牌后失去 3 生命'};
const locations={top:'抽牌堆顶',bottom:'抽牌堆底',discard:'弃牌堆',scatter:'抽牌堆随机位置'};
const bans=waste.map(([name,desc,test,hit],i)=>{
 const id=cards.length,art=[42,97,238,503,331,815,134,603,821,96,87,301,470,363,718,76,838,11,116,175,880,439,686,993][i];
 cards.push({...cards[193],id,cost:1,plus:1,name,bane:i+1,style:'污染',art,ops:[['bad',1,1]]});
 return {id,name,desc,test,hit}
});
function load(b){return b.draw.concat(b.hand,b.dis).reduce((n,c)=>n+Number(!!residue(c)),0)}
function infect(r,e,i,place){
 const b=r.b,d=bans[i];
 if(load(b)>=stages[r.diff].limit){note(r,'污染已达上限，抵消「'+d.name+'」。');return false}
 const c={id:d.id,by:e?.i??-1};
 if(place==='top')b.draw.push(c);
 else if(place==='bottom')b.draw.unshift(c);
 else if(place==='discard')b.dis.push(c);
 else b.draw.splice(S.int(S.branch(e?.roll||r.seed,b.turn,71+i),b.draw.length+1),0,c);
 note(r,(e?foes[e.id].name+' · ':'')+locations[place]+'加入「'+d.name+'」。');
 fx(r,'word',-1,'污染 · '+d.name);
 r.stat.stains=(r.stat.stains||0)+1;
 return true
}
function info(c){
 const t=bans[residue(c)-1];if(!t)return '';
 return t.desc+'。收势时仍在手中才会判定。'+(c.spentBane?'本次判定后消散。':'首次发作后回弃牌堆，再判定一次即消散。')+'未发作则直接消散。花 1 气净除并补抽 1 张。'
}
function purge(r,c){
 const b=r.b;b.qi--;r.stat.cleansed=(r.stat.cleansed||0)+1;
 note(r,'净除「'+cards[c.id].name+'」 · 花 1 气，焚去并补抽 1 张。');
 burn(r,c);draw(r,1);fx(r,'word',-1,'净除')
}
// 锁定全部条件，避免先判定的牌为后面的污染牌更改判定结果。
function checkHand(r){
 const b=r.b,checks=b.hand.filter(residue).map(c=>[c,!!bans[residue(c)-1].test(b)]);
 for(const [c,trigger] of checks){
  if(!r.hp)break;
  const i=b.hand.indexOf(c);if(i<0)continue;
  b.hand.splice(i,1);
  const d=bans[residue(c)-1],e=source(r,c);
  if(trigger){
   note(r,'污染发作 · '+d.name+'，'+d.desc+'。');if([4,8,12,17,22].includes(residue(c)-1)){
    (b.stainDue??=[]).push({kind:residue(c)-1,source:e?.i})
   }else d.hit(r,b,b.p,e);
   if(!c.spentBane&&load(b)<stages[r.diff].limit)b.dis.push({...c,spentBane:1,held:false})
  }else note(r,'化解污染 · '+d.name)
 }
}
function penalty(b,c){
 if(!b.hexes||residue(c))return 0;
 const k=cards[c.id].type;
 return Number(!!(b.hexes.shield&&k==='御'||b.hexes.spell&&k==='术'||b.hexes.light&&!S.cost(c)))
}
function pay(b,c){
 if(!b.hexes)return;
 b.hexes={...b.hexes};
 const k=cards[c.id].type;
 if(k==='御')b.hexes.shield=false;
 if(k==='术')b.hexes.spell=false;
 if(!S.cost(c))b.hexes.light=false
}

// 战技效果按书写顺序在敌人行动后结算。向前/向后移牌只操作本战实例。
function bury(b,type){
 const j=b.draw.findLastIndex(c=>cards[c.id].type===type);
 if(j>=0)b.draw.unshift(b.draw.splice(j,1)[0])
}
function dredge(b){
 const j=b.dis.findLastIndex(bad);
 if(j>=0)b.draw.push(b.dis.splice(j,1)[0])
}
function lead(b,costly){
 let at=-1;
 for(const [i,c] of b.draw.entries())if(!bad(c)&&(at<0||(costly?S.cost(c)>S.cost(b.draw[at]):S.cost(c)<S.cost(b.draw[at]))))at=i;
 if(at>=0){
  const c=b.draw.splice(at,1)[0];
  if(costly)b.draw.push(c);else b.draw.unshift(c)
 }
}
const effects={
 甲:['自身得 8 甲',e=>armor(e,8)],
 阵:['全体敌人各得 5 甲',(e,r)=>alive(r).forEach(u=>armor(u,5))],
 磐:['按生命上限的 5% 获得护甲，最多 18 点',e=>armor(e,min(18,ceil(e.max/20)))],
 隐:['获得 1 层净障，至多 3 层',ward],
 愈:['回复 8 生命',e=>heal(e,8)],
 泉:['全体敌人各回复 5 生命',(e,r)=>alive(r).forEach(u=>heal(u,5))],
 净:['清除自身虚弱与破绽',e=>e.weak=e.open=0],
 刺:['反刺加 1，至多 4 点',e=>sting(e,1)],
 势:['下次攻击每击至少蓄雷 3 点',e=>bolt(e,3)],
 力:['自身力量加 1',e=>e.str++],
 鼓:['全体敌人力量加 1',(e,r)=>alive(r).forEach(u=>u.str++)],
 血:['下次攻击吸血，至多 10 点',e=>e.feast=true],
 镜:['下轮首次非穿甲伤害减少 6 点',veil],
 援:['召来一名随从，最多同时 3 敌',(e,r)=>summon(r,e)],
 续:['首次获得 8 血复苏，重复改得 6 甲',e=>{if(e.soul)armor(e,6);else e.soul=1}],
 擂:['为生命最高的敌人蓄雷 4 点',(e,r)=>bolt(alive(r).sort((a,b)=>b.hp-a.hp)[0],4)],
 护:['为生命比例最低的敌人加净障与 4 甲',(e,r)=>{const u=focus(r);ward(u);armor(u,4)}],
 炼:['每净化 1 层毒得 2 甲，最多转化 6 层，另得 3 甲',e=>{const n=min(e.poison,6);drain(e,'poison',n);armor(e,3+n*2)}],
 星:['清除星痕，每层恢复 3 生命，至少回 3 点',e=>{heal(e,3*max(1,e.mark));e.mark=0}],
 潮:['逆转潮向，涨潮得 7 甲，退潮回复 6 生命',(e,r,b)=>{flip(r,!b.high,false);if(b.high)armor(e,7);else heal(e,6)}],
 蚀:['将自身至多 3 层毒转给你，若无毒则施毒 1 层',(e,r)=>{const n=min(3,e.poison);drain(e,'poison',n);dread(r,'poison',max(1,n))}],
 银:['扣押 8 钱，击破归还',(e,r)=>debt(r,e,8)],
 息:['随后两次行动后各回复 2 生命',e=>e.omenRegen=max(2,e.omenRegen||0)],
 壳:['随后两次行动后各得 3 甲',e=>e.omenShell=max(2,e.omenShell||0)],
 拆:['分给每名友军 6 甲，独处时得 4 甲',(e,r)=>{const a=alive(r).filter(u=>u!==e);if(!a.length)armor(e,4);else a.forEach(u=>armor(u,6))}],
 判:['半血以上得 6 甲，否则力量加 2',e=>{if(e.hp*2>e.max)armor(e,6);else e.str+=2}],
 狼:['按场上敌人数蓄雷，独处 4 点、两人 2 点、三人 1 点',(e,r)=>bolt(e,max(1,2*(3-alive(r).length)))],
 藏:['夺你至多 5 甲并另得 3 甲',(e,r,b,p)=>{const n=min(5,p.armor);drain(p,'armor',n);armor(e,n+3)}],
 响:['每张在场污染牌换 2 甲，另得 2 甲',(e,r,b)=>armor(e,2+load(b)*2)],
 雨:['每个敌人清除 2 层毒并回复 3 生命',(e,r)=>alive(r).forEach(u=>{drain(u,'poison',2);heal(u,3)})],
 毒:['你中毒 2 层',(e,r)=>dread(r,'poison',2)],
 怯:['你下轮虚弱',(e,r)=>dread(r,'weak')],
 裂:['你下轮有破绽',(e,r)=>dread(r,'open')],
 迟:['你下轮少抽 1 张',(e,r)=>dread(r,'strain')],
 阻:['你下轮少 1 气',(e,r)=>dread(r,'air')],
 冰:['下一张锋多耗 1 气，寒冰至多 2 层',(e,r,b,p)=>p.ice=min(2,p.ice+1)],
 散:['夺走 2 默契，每夺 1 点获得 3 甲',(e,r,b)=>{armor(e,min(2,b.link)*3);drain(b,'link',2)}],
 断:['抹去最近 2 枚船印',(e,r,b)=>b.combo.splice(-2)],
 摧:['拆除 1 机巧，若没有则获得 5 甲',(e,r,b,p)=>{if(p.forge)p.forge--;else armor(e,5)}],
 箭:['夺走全部蓄锋，蓄雷 2 至 5 点',(e,r,b,p)=>{bolt(e,min(5,2+p.focus));p.focus=0}],
 逐:['将你逼入守阵，散去 1 名军卒',(e,r,b,p)=>{b.front=false;drain(p,'soldier',1)}],
 蝶:['吞 1 梦蝶恢复 9 生命，若没有则回 4 点',(e,r,b,p)=>{heal(e,p.butterfly?9:4);drain(p,'butterfly',1)}],
 税:['夺 2 筹码，不足则押 4 钱',(e,r,b,p)=>{if(p.chip<2)debt(r,e,4);drain(p,'chip',2)}],
 寂:['下轮不能召唤搭档',(e,r,b)=>silent(b,'alone')],
 扰:['下轮不能寄潮',(e,r,b)=>silent(b,'moor')],
 锁:['下轮至多打 4 张牌',(e,r,b)=>silent(b,'limit')],
 缄:['下轮首张手动使用的术多花 1 气',(e,r,b)=>silent(b,'spell')],
 压:['下轮首张手动使用的御多花 1 气',(e,r,b)=>silent(b,'shield')],
 禁:['下轮首张原本零费的牌多花 1 气',(e,r,b)=>silent(b,'light')],
 丧:['清除蓄气及额外备牌，每清除 1 点得 2 甲，至多 12 甲',(e,r,b,p)=>{armor(e,min(12,(p.charge+p.reserve)*2));p.charge=p.reserve=0}],
 夺:['剥去 1 层净障，若失败则蓄雷 2 点',(e,r,b,p)=>{if(p.ward)p.ward--;else bolt(e,2)}],
 剥:['剥去你 1 反刺，若没有则获得 4 甲',(e,r,b,p)=>{if(p.thorns)p.thorns--;else armor(e,4)}],
 封:['下轮不能喝药',(e,r,b)=>silent(b,'flask')],
 耗:['夺走 2 层回春，恢复 4 点生命',(e,r,b,p)=>{drain(p,'regen',2);heal(e,4)}],
 钝:['下轮打出第 3 张牌后失去 3 生命',(e,r,b)=>silent(b,'slow')],
 锚:['抽牌堆顶的牌沉到堆底',(e,r,b)=>{if(b.draw.length)b.draw.unshift(b.draw.pop())}],
 溃:['把抽牌堆顶 1 张牌送进弃牌堆',(e,r,b)=>discardTop(b)],
 乱:['打乱抽牌堆',(e,r,b)=>b.draw=shuffle(r,b.draw)],
 猎:['将最先会抽到的锋沉底',(e,r,b)=>bury(b,'锋')],
 埋:['将最先会抽到的御沉底',(e,r,b)=>bury(b,'御')],
 没:['将最先会抽到的术沉底',(e,r,b)=>bury(b,'术')],
 浪:['将弃牌堆最近的劫厄放上抽牌堆顶',(e,r,b)=>dredge(b)],
 叠:['把最高费的非劫厄牌置于抽牌堆顶',(e,r,b)=>lead(b,true)],
 放:['把最低费的非劫厄牌沉底',(e,r,b)=>lead(b,false)]
};
const zone=['top','discard','scatter','bottom'];
for(const [i,d] of bans.entries()){
 const place=zone[i%zone.length];
 effects[signs[i]]=[locations[place]+'加入「'+d.name+'」',(e,r)=>infect(r,e,i,place)]
}

// 每片海域 22 式，逐一指定名称与结算指令，按所属印兽在敌谱中的顺序排列。
const rows=`
潮生湾
潮骨沉沙/g藏 海雾遮刃/猎隐a 珠泪成牢/锁d 回港暗礁/锚刺 海图倒置/n潮 浮船借潮/阵潮 螺旋漩涡/md阻 逐浪惊帆/逐乱 退潮拾荒/浪银 盐渍舵盘/扰g 鳞片弥合/炼泉 船锚入梦/锚l 海眼夺珠/夺隐 潮魂藏匿/i镜 水下钟鸣/x势 沉船追魂/o断 黑潮封渡/锁潮散 破帆夺气/压d藏 海市归舟/援潮甲 千礁拒航/磐刺g 逆鳞吞江/潮鼓浪 翻海大葬/锚裂k
青筠渡
竹叶藏锋/猎刺 蛛丝缠足/迟f 山野回声/响泉势 青皮换壳/壳净 竹简迷途/el乱 月下逐狸/放箭 破竹穿林/压猎 虫群蔓生/f援 林间息影/息隐 古藤盘身/锁i 嫩笋开甲/甲息 绿影窃梦/u蝶 翠刃掠喉/箭裂 山雾遮天/没怯 落叶归根/锚泉 啮木长虫/f摧 竹海迷阵/n阵隐 百节攻心/阻缄f 野兽齐鸣/鼓狼援 森壁如山/壳阵护 林神借寿/续愈镜 长风散叶/散没毒
万灯津
灯芯暗火/a势 夜市空囊/o银 笑面伪钞/税乱 花灯误引/散n 皮影断线/ru逐 飞蛾扑焰/f血 燃灯索命/a怯 纸鸢障目/没扰 假面换心/星隐 残火续烛/e续刺 迷乱鼓点/断鼓 火树银花/阵a 魂灯不灭/愈续 灯谜藏音/缄l 脱壳夜行/镜放 扑面飞钱/o叠 万家熄灯/怯禁p 狮口吞焰/血力a 傩面招魂/援续隐 百灯燎原/鼓势a 天灯照骨/裂星寂 蟾宫夺月/散税镜
赤铜关
铆钉贯甲/g裂 铸炉余火/甲a 齿轮停摆/摧阻 飞弩卸弦/t箭i 铜网困兽/锁阵 高炉逆流/m壳潮 铁锈回收/响g炼 兵器淬毒/毒力 悬索断桥/断扰 蒸汽迷城/迟镜 零件拆解/摧v 碎甲填膛/藏势 炉灰入眼/怯a埋 磁轮牵引/叠摧 溶金变价/税藏 弩台锁死/禁箭 铁骑重铸/甲鼓摧 双炉齐鸣/援壳a 千斤爆锤/磐压g 炉心抽空/阻丧钝 烈火金身/续净力 机关重楼/护磐锁
霜照川
寒风切骨/rb裂 冰川合拢/冰壳 鹿角挑阵/i刺 雪雾障目/迟b 寒夜长梦/蝶u息 逆风雪暴/n冰 狼群追猎/t猎鼓 雪脊坚冰/磐净 银针透骨/b毒 冰灯封路/封扰 霜蛛入袖/f冰 冻裂缆绳/g断 霜原凝露/雨息 冷月无声/缄寂 寒潮来信/b锚 雪人替身/镜续 冰河决堤/潮裂d 雪山覆顶/磐冰压 霜兽猎群/援狼冰 冻土安魂/续泉b 玄冰蚀脉/阻封b 冰晶反照/镜刺星
百毒泽
蟾液溅射/k毒 瘴雾回流/蚀潮 野蛊寄身/f耗 钩尾封喉/t封毒 腐液噬甲/g蚀 蚊群追血/h血 夜莲闭合/壳炼 旧毒新生/响毒续 污水染墨/k没 芦苇藏蛇/隐毒 湿毒入骨/迟蚀 药性颠倒/耗炼 寻血迷蝶/蝶h 斑斓毒刺/刺蚀 鳞片生疮/w毒 腐根汲水/息血 蛊雨连环/蚀雨f 狂蟾吐珠/裂毒k 盘骨之蛇/阻蚀续 花海迷魂/缄蝶怯 万毒归宗/蚀炼势 腐沼再临/续援k
星陨台
流星落尘/j势 星图易位/乱星 北斗倾覆/叠j 陨铁磁暴/摧擂s 天幕断光/丧隐 星官封笔/e缄p 星砂回溯/浪星 暗月扰梦/没u 飞石成壁/磐刺 灵枢失衡/断丧 蚀日黑斑/j镜 青辉迷踪/净没 幽月揽星/愈j 长夜落幕/锁怯 以星为箭/箭星 天外来客/援净 星海坠落/锚磐j 千里流光/禁裂势 七曜换宿/星乱护 天权追命/箭猎寂 吞月巨口/丧血j 恒星寂灭/断封续
雷音寺
响雷破胆/s怯 铜钟震地/q压势 伏魔禁声/缄净 破戒反噬/s刺 雷鸟掠影/猎擂 紫电贯流/m潮s 静室闭关/隐息净 钟磬齐鸣/断擂 引雷入体/力s 震耳欲聋/迟断 高台震怒/鼓势 连环禁咒/禁缄 雷珠滚落/乱s 梵音拒援/寂护 空门受戒/锁隐 破阵金刚/阵箭 雷池天罚/裂擂s 狮吼断念/断丧怯 双钟对鸣/鼓擂援 满堂雷影/镜擂刺 护法天阵/护磐净 天鼓九震/钝力s
镜花宫
镜花易主/镜银 迷宫折影/乱隐 碎镜伤身/w刺 画中暗语/没缄 镜后幽魂/续没 琴弦缠指/r冰p 幻影替身/援镜 双生迷光/镜星 倒映残霞/潮w 蝶影无踪/蝶镜 仿写契书/o浪 回身幻刺/刺放 虚像叠生/镜叠 琴音断续/缄断 银面窃光/隐夺j 冰花映雪/镜b 倒转乾坤/潮乱锁 一梦三叠/蝶援u 破镜重生/续镜星 以影为牢/禁w寂 万花镜阵/镜阵刺 真伪互换/藏夺o
焚天阙
焰羽流毒/a毒 火犬狂啸/q狼力 熔岩缠足/迟a 烬火惊魂/断a 爆裂赤石/磐势 赤巫召炎/援a 飞灰阻目/猎怯 灼风干渴/阻耗 丹火回生/愈a 焚香断念/e丧封 灰烬填海/潮壳a 熔心剥甲/藏刺 金乌掠阵/逐势 鬼火点灯/钝a 烈焰铸锋/炼力 灰野孤魂/续狼 天火吞城/擂裂a 熔炉炼血/血炼力 九日横空/鼓援a 丹成夺命/封续毒 不死金焰/续力壳 赤地千里/阻丧a
龙眠渊
深渊低语/怯d 鲛人缚弦/猎冰 龙骨禁咒/e封断 幽光引航/浪n 沉珠入海/锚银 珊瑚生长/壳息 海底暗礁/响刺潮 沧海倒灌/m潮阻 蚌壳掩面/隐磐 冥流沉书/锚没 龙须抽打/散逐 鲸尾搅浪/潮乱 破船猎魂/h锚 泡影迷心/w寂 海眼长眠/锁蝶 暗海鱼群/援泉 龙宫重门/阵隐i 海藏失窃/银税o 鲛歌沉舟/锚缄d 龙骨复生/续磐潮 沉没王座/阻潮封 九渊潮啸/援鼓d
归墟海
墨渍侵书/p没 书虫穿页/f断 禁字封卷/e缄锁 篆印消散/p散 亡书夺名/隐丧断 漂泊墨舟/潮p 断篇佚文/rl溃 掩卷沉思/息断 砚池淬毒/毒p 涂改旧约/乱o 狼毫刺骨/箭刺 卷尾藏刃/放猎 笔锋转向/断潮 判词如山/磐p 漏字夺气/阻l 折页换位/叠锚 封卷涂黑/缄禁p 无字碑铭/续磐断 墨潮吞舟/潮蚀p 禁笔谕令/寂锁断 天书焚毁/溃没a 乾坤重写/乱浪p
千尺瀑
飞流穿岩/m潮裂 瀑底回旋/d浪 断索悬空/逐扰 青壶锁雾/净i 白沫遮天/怯n 逆流磨刃/猎g 猿声断气/阻狼 穿水回针/刺雨 瀑崖落石/磐溃 悬鹤掠食/箭猎 水纱裹身/镜锁 侧流改道/乱放 岩缝生泉/壳泉 踏浪截法/潮缄 飞珠碎玉/剥d 蛟影绕梁/镜血 双锚沉潭/锚叠d 千流汇海/潮雨泉 悬河断崖/裂溃磐 奔流天马/潮逐鼓 百丈坠瀑/阻压锚 银汉倒挂/乱潮镜
金砂埠
沙鼠窥袋/银放 砂甲卷金/响甲税 商旅遗失/o溃 绸缎绊马/扰逐o 金砂掩目/迟银 宝驼藏货/藏o 错付钱粮/税散 金丝缠指/缄银 高价雇佣/援税 回收赝品/浪税 沙风扬尘/乱迟 吞珠成甲/星藏 沙盗夺械/银摧 丝商断供/封o 暗账高悬/锁税 飞隼衔金/猎o 税关铁壁/税磐护 驼铃惊梦/扰蝶银 破产清算/丧断o 衔财走险/血银裂 招财镇市/银壳续 百帆聚宝/税阵援
断戟原
残兵列阵/阵逐 刀风断弦/箭断 长骑踏营/逐裂 战鼓助威/鼓护 血旗招魂/t血续 烈油染矢/箭a 折戟沉沙/锚g 弃甲诱敌/藏狼 乌鸦报丧/怯c 鸣金收兵/q拆泉 战魂附体/隐力 突破盾墙/压裂 铁旗封路/锁逐 掠阵长枪/剥力 刀背夺印/猎散 白骨聚阵/阵续 旌旗蔽日/鼓阵c 弯刀回旋/刺箭血 碎阵奔雷/压擂逐 失地反扑/判鼓援 铁骑冲城/逐力g 落日夺魄/狼断裂
栖蝶乡
蚕丝重茧/r壳f 盗梦低语/蝶怯 眠香入骨/迟u 暖灯诱眠/蝶扰 失色幻翼/j蝶 怯梦封喉/缄怯 月蚕吐丝/冰f锁 茧衣重生/壳续 食梦夜游/蝶隐 花粉失明/f乱 琴丝牵魂/断u 静默长眠/寂息 囚梦锁魄/锁u 褪色之夜/星怯 花魂回梦/蝶息 翅影蔽月/w没 牵丝千结/缄冰u 梦魇相随/援蝶镜 玄纹化蛹/净壳f 枯梦之床/丧蝶锁 无梦天幕/寂扰蝶 破茧归魂/蝶续力
白骨礁
鱼骨暗刺/刺h 碎贝生刃/剥刺 幽船夺宝/银h 蛆骨生潮/潮f 白砂迷途/乱g 鲸灯借火/a续 蝎尾藏毒/毒隐k 阴风过境/怯耗 蚀骨磨牙/蚀g血 断桅沉船/t锚逐 盐雾侵体/裂耗 食腐争宴/血狼 骨笛招灵/援c 沙墓流光/没j 棺甲合拢/净磐h 灵灯摄魄/断血 钳骨断腕/摧锁g 白骨送葬/续护c 漂尸围船/援毒f 还魂祭海/续潮愈 鲸骸吞舟/磐血锚 万灵同葬/续鼓耗
蜃楼城
长街幻景/乱w 风燕夺纸/没银 琉璃闪身/隐镜 金鳞潜跃/星潮 盗梦集市/蝶税 楼角坠瓦/磐g 海市折光/镜潮 空中楼阁/镜甲 倒影囚城/锁n 幻彩突袭/箭w 珠光乱阵/逐星 云雾迷巷/迟没 交易错觉/o镜 梦市余香/息w 浮瓦环身/壳镜 折扇藏魂/藏隐 折楼断路/溃镜压 琉璃舞阵/援镜w 假面千层/净镜隐 蜃珠凝夜/星壳j 无垠迷宫/锚乱w 虚实交替/潮镜续
葬剑峡
缺刃飞旋/剥箭 剑匣闭锁/锁猎 松风掠影/q放隐 斩浪开山/裂狼 铁兽噬锋/摧猎 剑气噬魂/耗力 啮铁余毒/毒摧 寒锋落雪/冰猎v 断剑回鸣/响断刺 旧刃追魂/猎h 问剑无声/禁猎 红绸缠剑/r缄刺 飞剑落鞘/锚箭 分金裂石/摧裂 风刃封喉/封箭 孤锋独行/狼刺 剑雨天落/猎擂v 苍松百刃/护刺雨 万剑归墟/猎没埋 无鞘之心/血力判 天外一剑/箭势裂 红衣葬刃/续猎v
听雪驿
雪兔递信/l冰 风铃招雪/qb擂 留客契约/o锁 驿卒断道/扰锚 鹿角冻结/b刺 雪夜偷灯/银u 破冰水獭/冰潮 狐火烧信/a溃 寒封药箱/b封 凛风留痕/怯冰 驿路折返/锚扰l 雪地脚印/放b 冬夜失约/l散 冻土断粮/丧耗 信纸埋雪/埋l 残夜闭门/隐封 极寒落印/净冰b 雪橇破阵/阵逐压 长夜守更/锁隐息 寒潮封山/潮磐b 冬至飞雪/援冰迟 山神拒客/阻锁b
赤鲸腹
鳞刺入肉/血刺 鲛油燃身/a血 虾群逐食/援狼 珠母闭合/壳i 红珊瑚毒/蚀k 腔棘倒钩/剥h 寄肉生花/f血h 灯影诱鱼/放h 蝙蝠汲血/血愈 暗腹溺水/d毒 腐液噬骨/炼g毒 胃潮灼伤/潮a 绞肉旋涡/逐血 脉动回声/响息擂 内海闭锁/封d 潮心供血/泉血 鲸油撒网/猎锁a 血瓣开花/蚀血f 深红祭礼/力血续 腹中风暴/乱潮k 鲸心怒涛/鼓血潮 鲛王吞日/耗血封
傀儡坊
木马踏线/逐x 纸偶替身/援隐 布虎惊魂/狼怯 机针暗袭/刺v 彩墨污袍/p压 剪影封声/寂p 乱线勒紧/锁断 悬丝夺手/缄逐 回针绣补/r炼愈 机关错位/摧乱 狼影分身/援判 折纸吞墨/p星 断掌失势/t丧v 玩偶招魂/续f 空弦回转/浪u 丝线牵心/散蝶 千面换阵/镜援乱 铁掌摧城/磐摧力 提线群舞/逐鼓扰 木人百戏/阵援壳 戏主偷天/丧银p 花旦绝唱/寂断x
九龙井
井蛙争鸣/q擂怯 水轮停滞/m摧d 铜鱼吐钱/税潮 泉蛇缠足/冰毒 石龙截路/磐扰 绞盘缚腕/禁逐 井水倒灌/锚潮 清泉洗甲/净雨 九井落星/j锚 漏刻催命/x迟 井绳截梦/扰u 逆流吞珠/星银 泥沙俱下/g放 伏龙闭气/阻隐 古井泛毒/毒浪 玉漏偷时/丧x 九龙缠阵/散锁潮势 断流生障/护壳d 千绳拦海/逐阻锚 龙井回天/续泉潮 九首合鸣/擂援鼓势 司水天罚/裂潮势
长明界
烛火熄灭/怯p 白鹊报迟/迟猎 晨光失序/x乱 迟日戒律/禁x 光甲反照/镜磐 幻夜飞砂/j迟 照影留痕/隐w 黄昏断印/e断j 日晷逆转/潮x 迸裂流金/甲裂 暮色留灯/息a 夜幕停药/封x 辉光失明/没s 天亮重生/净续 余辉藏锋/t猎j 星落闭关/星封 晨昏裁决/判星x 逆行天军/阵潮逐 鎏金天轮/壳镜阵 不落长昼/力净星 烛龙衔夜/续隐x 时海终焉/阻断乱
`.trim().split('\n');
const arts=[],seen=new Set(),names=new Set();
for(let area=0;area<24;area++){
 const section=rows[area*2+1].split(' ');
 if(rows[area*2]!==S.seas[area].name||section.length!==22)throw Error('术谱缺页 '+area);
 for(const [slot,line] of section.entries()){
  const [name,code]=line.split('/'),id=arts.length,signature=Array.from(code).sort().join('');
  if(!code||seen.has(signature)||names.has(name))throw Error('术谱冲突 '+line);
  seen.add(signature);names.add(name);
  const actor=foes[241+id];
  if(actor.area!==area||actor.sigil?.slot!==slot)throw Error('印兽与术谱不匹配 '+name);
  actor.artId=id;
  const parts=Array.from(code);
  const list=parts.map(c=>{if(!effects[c])throw Error('未知指令 '+c);return effects[c][0]});
  const rot=parts.map(c=>signs.indexOf(c)).filter(i=>i>=0);
  const key='锋御术'[(slot+area)%3];
  arts.push({id,name,actor:actor.id,area,code,key,rot,desc:list.join('，')+'。'})
 }
}

// 战技候选只读上轮已公开的战况。首轮使用本命术，之后按海域取样，不窥视手牌或牌库。
function answer(art,read){
 const x=art.code,has=s=>[...s].some(c=>x.includes(c));
 let v=0;
 if(read.guard>=7&&has('压藏g裂r'))v+=4;
 if(read.attack>=1.5&&has('刺冰镜猎v'))v+=4;
 if(read.utility>=1&&has('没缄s禁'))v+=3;
 if(read.tempo>=4&&has('锁钝fl'))v+=5;
 if(read.uses>=.38&&has('散寂cq'))v+=5;
 if(read.poison>=2&&has('蚀炼雨'))v+=5;
 if(read.marks>=2&&has('星j'))v+=4;
 if(read.delay>=.35&&has('扰u'))v+=3;
 return v
}
function select(r,e){
 const d=foes[e.id],b=r.b,roll=S.branch(e.roll,850,b.turn);
 if(!e.artSeen&&d.artId!=null)return arts[d.artId];
 const a=d.area*22,start=S.int(roll,22),stride=S.pick(roll,[3,5,7,9,13,15]);
 let best,score=-1;
 for(let i=0;i<=stages[r.diff].search;i++){
  const v=arts[a+(start+i*stride)%22];
  if(v.id===e.lastArt)continue;
  const n=answer(v,b.read||{})+(e.hp*2<=e.max&&/[愈息续血判]/.test(v.code)?2:0);
  if(n>score){best=v;score=n}
 }
 return best
}
function start(r){
 const b=r.b,e=b.enemies[0],d=r.diff;
 // 首战按海图种子从敌人自己的进攻招式起手，绝不提前扣血。
 if(!r.stat.battles){
  const moves=foes[e.id].moves;
  while(!moves[e.step%moves.length].attack)e.step++;
  b.opening={i:e.i,step:e.step,extra:ceil((6+Math.floor(d/2))/moves[e.step%moves.length].hits)};
  note(r,'迎头阵 · 首轮攻击附术。打出两类牌解除额外伤害，截咒只阻止附术。')
 }
 if(d>=1)infect(r,e,S.int(S.branch(e.roll,169),24),d>=4?'scatter':'discard');
 if(d===9)infect(r,e,S.int(S.branch(e.roll,270),24),'discard')
}
function plan(r){
 const b=r.b,t=b.turn,d=r.diff;
 b.ritual=null;
 if(!((t-1)%stages[d].interval===0||b.hard&&(d>=4||t%4===0)||(d>=5||b.hard&&d>=3)&&t%3===0))return;
 const team=alive(r).filter(e=>!e.summoned&&!e.skip);
 if(!team.length)return;
 const e=team.find(x=>!x.artSeen)||team[(b.artTurn||0)%team.length];
 const art=select(r,e);
 b.artTurn=(b.artTurn||0)+1;
 e.lastArt=art.id;e.artSeen=true;
 const pure=t%4===0||t===1&&!b.opening&&art.id%5===1;
 if(d>=7&&t%2===1)ward(e);
 b.ritual={turn:t,id:art.id,i:e.i,step:e.step,pure};
 note(r,foes[e.id].name+' · '+(pure?'吟唱':'附术')+'「'+art.name+'」 · '+art.desc+'以'+art.key+'牌截咒。')
}
function ambush(r,e){
 const b=r.b,a=b.opening;
 return a&&b.turn===1&&a.i===e.i&&a.step===e.step&&!e.seal&&!e.skip&&types(b)<2?a.extra:0
}
function current(r,e){
 const a=r.b?.ritual;
 if(!r.surge||!a||a.turn!==r.b.turn||e&&e.i!==a.i)return null;
 const caster=r.b.enemies[a.i],art=arts[a.id];
 const shifted=caster.step!==a.step;
 const off=!!(shifted||a.broken||!caster.hp||caster.seal||caster.skip||caster.summoned);
 return {caster,art,off,shifted,pure:a.pure&&!shifted,broken:a.broken}
}
function warn(r,e){
 const s=current(r,e);return s&&s.pure
}
function payment(r,i){
 const a=current(r),b=r.b,c=b.hand[i];
 if(!a||a.off||!c||bad(c))return null;
 const exact=cards[c.id].type===a.art.key;
 return {exact,cost:exact?0:1,armor:exact?4+Math.floor(r.diff/2):0}
}
function interrupt(r,i){
 const p=payment(r,i),b=r.b;
 if(!p||b.qi<p.cost)return false;
 b.ritual={...b.ritual,broken:true,exact:p.exact};
 b.qi-=p.cost;
 const c=b.hand.splice(i,1)[0];delete c.held;delete c.light;
 // 暂扣两轮。单独存放，不能洗回、焚毁或进入前尘记忆。
 b.bound=[...(b.bound||[]),{c,until:b.turn+2}];
 if(p.armor)guard(r,p.armor);
 fx(r,'word',b.ritual.i,'截咒');
 note(r,'封存「'+S.label(c)+'」至第 '+(b.turn+2)+' 轮，打断「'+arts[b.ritual.id].name+'」'+(p.exact?'，得 '+p.armor+' 甲。':'，消耗 1 气。'));
 r.stat.interrupted=(r.stat.interrupted||0)+1;
 return true
}
// 须依次解决两类威胁，同一回合至多反制一名施术者。
function ready(r,plan,press=S.pressure(r)){
 const b=r.b,z=b.ritual;
 return !!(z?.exact&&b.enemies[z.i]?.hp&&(S.braceReady(b)||press?.done===2||
  (plan||alive(r).map(e=>[e,S.sealState(r,e)])).some(([e,v])=>e.hp&&v?.met)))
}
function reversal(r,plan,press){
 const b=r.b,z=b.ritual;
 if(!ready(r,plan,press))return;
 const e=b.enemies[z.i];
 const n=min(72,ceil(e.max*.12)),shield=5+r.diff;
 guard(r,shield);damage(r,e,n,true);fx(r,'word',e.i,'回澜');
 note(r,'回澜 · 同类截咒并借力、破印或逆击，得 '+shield+' 甲，反击施术者 '+n+' 点穿甲伤害。')
}
// 预备招式不占手牌，使用也不进牌堆，每轮只能选择一种。
const forms=[32,5,37].map(id=>({id,reserveForm:true}));
function canForm(r,i){
 const b=r.b;
 return !!(r.surge&&r.screen==='fight'&&b&&b.formUsed==null&&forms[i]&&b.played<S.handLimit(r)&&b.qi>=S.playCost(r,forms[i]))
}
function refresh(r){
 r.b.lastForm=r.b.formUsed??-1;delete r.b.formUsed;
 const b=r.b;b.hexes=b.nextHex||{};b.nextHex=null;
 if(b.bound?.length){
  for(const q of b.bound)if(q.until<=b.turn){b.dis.push(q.c);note(r,'解封「'+S.label(q.c)+'」，回到弃牌堆。')}
  b.bound=b.bound.filter(q=>q.until>b.turn)
 }
}
function resolve(r){
 const b=r.b,z=b.ritual;
 for(const q of b.stainDue||[]){
  const u=b.enemies[q.source];
  bans[q.kind].hit(r,b,b.p,u?.hp?u:null)
 }
 b.stainDue=null;
 if(!z?.cast)return;
 const e=b.enemies[z.i];if(!e.hp||!r.hp)return;
 const d=arts[z.id];
 note(r,foes[e.id].name+'施展「'+d.name+'」 · '+d.desc);
 for(const k of d.code)effects[k][1](e,r,b,b.p);
 if(r.diff===9&&foes[e.id].rank!=='寻常'&&e.hp*2<=e.max)bolt(e,3);
 r.stat.sorcery=(r.stat.sorcery||0)+1;
 fx(r,'word',e.i,d.name)
}
function phase(r,e){
 if(r.diff>=8&&!e.rift&&e.hp>0&&e.hp*2<=e.max&&foes[e.id].rank!=='寻常'){
  e.rift=true;infect(r,e,S.int(S.branch(e.roll,309),bans.length),'top')
 }
}
function describe(r){
 const d=r.diff;
 return [d===0?'没有开场污染':d===9?'开战往抽牌堆、弃牌堆各塞 1 张污染牌':d>=4?'开战往抽牌堆随机塞 1 张污染牌':'开战往弃牌堆塞 1 张污染牌',
  d>=6?'每轮施术':d===5?'奇数轮和第 3、6、9 等轮施术，强敌每轮施术':d===4?'奇数轮施术，强敌每轮施术':d===3?'奇数轮施术，强敌第 3、6、9 等轮也施术':d===2?'奇数轮施术':'首轮起每三轮施术',
  d<=3?'强敌每逢第 4、8、12 等轮放弃原招，改为吟唱':'',
  '敌方每次从最多 '+(stages[d].search+1)+' 个候选中应对你的打法',
  d>=7?'奇数轮施术者获得净障':'',d>=8?'强敌首次降到半血追加污染':'',d===9?'强敌半血施术后额外蓄雷 3':''].filter(Boolean).join('。')+'。'
}
return {ambush,forms,canForm,ready,reversal,arts,bans,stages,tags,info,load,checkHand,plan,start,phase,current,payment,interrupt,refresh,penalty,pay,resolve,warn,describe,purge,residue,oldCards}
}
})(globalThis.ShanhaiLib);
