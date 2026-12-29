/* 海图与战斗锦囊。只在查看时演算，所有随机结算都发生在副本。 */
'use strict';
(function(S){
 if(typeof document==='undefined')return;
 const hints=new Map(`new|整备新航|选择领航人、海域、难度与起始牌组。确认起航前，当前航次仍会保留。
daily|今日同航|每天北京时间零点换图。同一天使用相同的领航人、图号与海况，可在航海志比较路线。
trials|百劫令|从一百条固定航线里挑一条。满足本令目标，并击败镇守首领才算完成。
lab|试招台|自选手牌、敌人和海域深度，随时撤步重试。演练不消耗正式航程资源。
archive|万象图鉴|按流派、牌型和费用找牌。可对比精炼前后的效果，或查看敌人招式与特殊能力。
honors|功簿|查看已解锁的流派、结局、星路和领航人的通关印。
history|航海志|查看历次结局、分数和出牌。带有航迹的记录可以逐步回看。
trade:plan|通商行|查看主模式库存与本航补给。带入补给的航次可以复盘，不计入同图榜。
fort:open|镇海司|站到敌方一侧布置招式，预判领航人这一轮会进攻还是架盾。
dock:setup|自定航程|选择规则、路线和对手。自定航程单独记录，不发放正式航程奖励。
dock:party|同舟|创建或加入房间，和同伴在一艘船上分工。先约好由谁发出号令。
dock:journal:cases|逆转一回合|从关键回合重新出牌，在给定资源和步数内改变结果。
help|行舟指南|查看抽牌、寄潮、船令以及敌方意图的结算方式。
settings|行舟设置|调整音效、提示和战斗表现，改动会保留在当前设备。
home|回到船坞|航程在每一步后自动保存。回到首页后可继续航行。
exit|返回大厅|离开本模式。未结算的航程可从首页继续。
close|收起窗口|回到上一层，保留当前选择。
reroll|重选图号|重新生成这次航行的路线、遭遇和奖励。同一图号配相同的开局可重走原路。
startDeck|起始牌组|检查起手卡的费用和效果。换一个流派，开局能打出的组合也会改变。
begin|启航|从赠礼中挑选第一件奇珍，随后选择第一片海。开局后本航难度固定。
launch|另启新航|确认后替换尚未结束的航程。已收集的图鉴和历史记录会保留。
memory|前尘|继承上一次的三张连招，也可以选择挑战旧我，或空手启航。
partners|同行谱|每轮自然积累最多 2 点。用 3 点请求一名搭档支援，或攒满 6 点发动合击。
deck|航程牌组|查看长期持有的牌。战斗临时生成的牌通常不会随航程保留。
bag|行囊|查看药品和奇珍。需要上架的战斗奇珍只有装备后才会生效。
log|战报|回看出牌、伤害、敌方计策和奖励，追查刚才发生了什么。
rules|星路与海况|核对本海的特殊规则、天气、航线奖励和未完成的悬赏。
do:go|驶入此站|确定后向前航行，此排其他分岔将无法再选。
do:pin|标记航路|在海图上高亮通向目标的路线，标记不会消耗罗盘。
do:rotate|轮换站点|消耗 1 枚罗盘，轮换这一排的站点内容。可借此把营火或行商换到能到达的路线上。
do:take|选择奇珍|带走这件奇珍，其他选项会消失。架位不足时可在行囊中调整。
do:bottle|装入药囊|带走战利品中的药。若药囊已满，先使用或丢弃一瓶。
do:pick|选牌入组|将这张牌加入本次航程的牌组。跳过选牌可以让关键牌更常上手。
goods|查看货品|核对价格和效果后再决定是否购买。
craft:remove|删牌|从本次牌组中永久移走一张牌。优先检查不能打出的劫厄。
craft:fuse|合契|先选主牌再选副牌，按顺序结算。牌型取主牌，任一部分要焚去会整张焚去。
craft:gem|镶嵌|为一张尚无刻印的卡牌添加额外能力。选择后先核对预览。
craft:up|精炼|提升一张牌的效果或降低费用。确认前可以对照新旧数值。
craft:copy|复制|向本次牌组加入所选卡牌的一份副本。
do:leave|离开此站|结束当前交易，带着现有的牌、药品和钱继续航行。
do:echo|继承连招|取回记下的三张牌。要先空出三个手牌位置，本战只能使用一次。
do:wager|反读立约|在出牌或用道具前支付 2 点默契。达成约定时返还默契，下轮再多 1 气。
mind|潮鉴|查看敌方预计的出手顺序、预判依据和反读条件。敌人只参考公开的战况。
do:clock|罗盘拨针|消耗 1 枚罗盘，把目标的意图改为下一招。每回合最多一次。
lock|锁定敌人|将它设为接下来单体牌、药品和支援的目标。
counter|拆招与偷师|按提示顺序打出对应牌型，可以跨回合。拆招后可截停对手，或把招式存进招匣。
seal|选择传承连招|挑选要留给下一航的三张连招，替换自动记录的组合。
chants|船令|每出三张牌，按锋、御、术的组合触发一次额外效果。未凑齐的船印会留到下轮。
handInfo|手牌详解|查看当前实付费用、精炼和卡牌词条。部分牌可以移到最左边先参与结算。
do:left|移到最左|把这张牌放到手牌最左。最左弃牌、留手或减费会优先选中它。
cancel|收起预演|取消本次选牌，不花气，也不会改变锁定目标。
pile:draw|抽牌堆|查看剩余牌的组成。这里按图鉴顺序排列，不透露下一张会抽到什么。
pile:dis|弃牌堆|未留手的牌在回合结束时进入这里。抽牌堆空了会把弃牌洗回去。
pile:ashes|焚牌堆|这里的牌不会随普通洗牌返回，只有写明取回焚牌的效果能找回。
labUndo|撤回一步|还原上次操作前的牌序和生命，可换一种顺序重试。
labBegin|开始演练|用试招台中选好的牌与对手进行一场独立战斗，可撤步。
labQuit|离开演练|回到试招台调整牌组和对手。正式航程不受影响。
retry|原图重航|沿用本次图号，回到整备页换一种走法。
ascend|升阶挑战|保留图号，向更高一阶挑战。确认起航前可再检查规则。
abandon|放弃航程|结束当前航程。放弃后不能从此处续航。`.split('\n').map(s=>{const [k,...v]=s.split('|');return [k,v]}));
 const tone=(text,tone='muted')=>({text,tone});
 const numbers=(a,b)=>'生命 '+a+' / '+b;
 function keyword(d){
  const entry=Object.entries(S.keywords).filter(([k])=>d.includes(k)).sort(([a],[b])=>b.length-a.length)[0];
  return entry?entry[0]+'　'+entry[1]:''
 }
 S.voyageGuide=ui=>info=>{
  const {el,kind,aria,note,norm}=info;
  if(!ui.ready())return false;
  const r=ui.run,b=r?.b,cfg=ui.cfg;
  const a=el.dataset.a||'',[cmd,x,y,z]=a.split(':'),i=Number(x),j=Number(y),k=Number(z),key=cmd+':'+x;
  const val=s=>norm(el.querySelector(s)?.textContent),raw=norm(el.textContent);
  const art=ui.view==='fort'?'garrison':ui.view==='run'&&r?(r.berth?'mirrorsea':'sea'+r.sea):'voyage';
  const base={art,seal:'行舟',meta:'山海劫 · 千帆卷',onHold:ui.held};
  const foot=kind==='touch'?'轻触空处收起':'';
  const tip=(title,lead,body=[],more={})=>({...base,title,lead,body,foot,...more});
  const hero=(id,meta)=>{
   const h=S.heroes[id];
   return tip(h.name,h.skill+' · '+h.passive,[h.tip],{meta:meta||h.title+' · 生命 '+h.hp,seal:'领航',art:'sea'+((id*2)%S.seas.length)})
  };
  if(cmd==='weigh')return tip('观势 · 推演',note,['比较两套出牌顺序，最多六步。可加备式、截咒或指定手牌的目标。','只会执行你亲自确认的第一步。'],{seal:'推演'});
  if(cmd==='sketch'&&x==='commit')return tip('只执行第一步','按预演时选定的目标执行第一步。','后续出牌仍由你决定。',{seal:'推演'});
  if(cmd==='partners')return tip('双星同行',S.linkRule(ui.view==='run'?r:null),[b&&r.gale?'本轮已计 '+b.pairedCount+' 类。':'','3 点支援，6 点合击，每轮限一次。','借力需两类付费牌、手动以御收尾，且不支援。'],{art:'duet'});
  if(cmd==='arch'&&x==='foes')return tip('敌谱','共 '+S.foes.length+' 名敌人，其中 528 名印兽。',['可搜海域、破印条件、528 套法术和污染牌，点敌人查看招式。'],{art:'horizon'});
  if((cmd==='beast'||cmd==='labFoe')&&S.foes[i]){
   const m=S.foes[i],z=m.sigil;
   return tip(m.name,z?z.title+' · 偶数轮收势时判断':m.rank+' · 基础生命 '+m.hp,z?['破印　'+z.rule+'。','失手　'+z.desc+'。','本命术 · '+S.sorcery.arts[m.artId].name+'　'+S.sorcery.arts[m.artId].desc]:[m.phase||'共 '+m.moves.length+' 式'],{seal:'敌谱',art:'sea'+m.area})
  }
  if(cmd==='arch'&&x==='omens')return tip('千相异禀','收录 1000 种敌人随机加成。',S.omens.caveat,{seal:'图鉴',art:'horizon'});
  if(cmd==='omen'||el.dataset.inkOmen!=null){
   const d=S.omens.catalog[cmd==='omen'?i:Number(el.dataset.inkOmen)];
   if(d)return tip(d.name,'收轮时，'+d.when+'即可觉醒。',[d.first+'。',d.second+'。',tone('应对　'+d.hint,'good')],{meta:'千相异禀 · 第 '+(d.id+1)+' 号',seal:'异禀',art:'sea'+(d.t%24),foot:'每战只觉醒一次，封招或拨针可压住本轮。'})
  }
  if(cmd==='resume'&&r)return tip('继续航行',S.heroes[r.hero].name+'　'+S.modes[r.mode][0]+' · 第 '+(r.act+1)+' 章',[numbers(r.hp,r.max)+'　钱 '+r.gold+'　罗盘 '+r.compass,'图号 '+r.seed+' · 从自动存档处继续。'],{meta:S.windName(r)+' · 第 '+(r.diff+1)+' 阶',art:'sea'+r.sea});
  if(cmd==='hero'&&S.heroes[i])return hero(i);
  if(cmd==='mode'&&S.modes[i])return tip(S.modes[i][0],S.modes[i][2],i===1?'一场紧凑的挑战，首领和精英仍会设伏。':i===4?'选择一条令状，先核对额外目标。':'每章击破首领，整备后继续远航。',{seal:'航程',art:['horizon','voyage','sea9','sea5','sea21','sea18'][i]});
  if(cmd==='wind'&&S.winds[i]){
   const [name,desc]=(cfg.mode===4?S.galeWinds:S.winds)[i],d=desc.split('。').filter(Boolean);
   return tip(name+' · 第 '+(i+1)+' 阶',d[0],['异禀　'+S.omens.explain(i),...d.slice(1)],{meta:'十阶风浪 · '+(el.disabled?'本航固定':el.getAttribute('aria-pressed')==='true'?'已选难度':'选择难度'),seal:'风浪',art:'sea'+(i*2+1)})
  }
  if(cmd==='sail')return tip(S.flags[cfg.sail][0],S.flags[cfg.sail][1],'切换到下一面船旗，改变整局航程的开局优势。',{seal:'船旗'});
  if(cmd==='trial'&&S.trials[i]){
   const t=S.trials[i];return tip(t.name,t.goal+'并击败首领。',t.rules.map(id=>S.rules[id][1]),{meta:'百劫令 · 第 '+(i+1)+' 令 · '+S.winds[t.diff][0],art:'sea'+(i%24)})
  }
  if(cmd==='school')return tip(raw,'改变领航人的起始牌组。',i<0?'沿用本领牌组。可先在起始牌组里检查费用。':'选择后可在起始牌组中核对搭配。',{seal:'流派'});
  if(key==='do:area'&&S.seas[j]){
   const d=S.seas[j];return tip(d.name,d.rule,[d.story],{meta:'选择海域 · '+d.climate,art:'sea'+j,seal:'海域'})
  }
  if(cmd==='port'&&r?.map?.[i]?.[j]){
   const v=r.map[i][j],d=S.nodes[v.kind],pair=S.beaconAt(r,i,j),enemies=v.team.map(id=>S.foes[id].name);
   const list=v.team.flatMap((id,k)=>S.omens.roll(r,id,k,v).map(x=>S.omens.catalog[x].name));
   return tip(d[0],d[1],[list.length?tone('异禀　'+list.join('、'),'bad'):'',enemies.length?'驻守　'+enemies.join('、'):'',S.weather[v.sky]?.[1],pair?tone('星路　'+S.beacons[pair.id][1],'good'):''],{meta:'第 '+(i+1)+' 站 · '+ui.skyName(v),seal:'海图',foot:i===r.row&&S.reachable(r,j)?'点开查看站点，再决定是否前往。':i<r.row?'本排已过。':'点开查看路线与起手意图。'})
  }
  if(b&&r.surge&&cmd==='forms')return tip('预备三式','每轮可主动出一式。与上轮相同多耗 1 气。',['锋 · 撞盾，护甲越高伤害越高。','御 · 回桨，获得护甲并抽牌。','术 · 狮吼，全敌虚弱，获得护甲。'],{seal:'备式'});
  if(b&&key==='do:reserve'&&S.sorcery.forms[j]){const c=S.sorcery.forms[j];return tip(S.label(c),S.desc(c,true,r),['计入破印与船令，本轮不能再选其他备式。'],{seal:'备式'})}
  if(b&&r.surge&&(cmd==='ritual'||key==='do:interrupt')){
   const z=S.sorcery.current(r),pay=S.sorcery.payment(r,j);
   if(z&&!z.off)return tip(z.art.name,z.art.desc,[z.pure?'敌人放弃原招吟唱，截断后这次行动失效。':'附术独立于原招，截咒后仍要防御原招。',pay?'封存「'+S.label(b.hand[j])+'」，'+(pay.exact?'不花气，得 '+pay.armor+' 甲。':'消耗 1 气。'):'封存'+z.art.key+'牌不花气，其他非劫厄牌花 1 气。','第 '+(b.turn+2)+' 轮解封，回到弃牌堆。'],{meta:S.foes[z.caster.id].name+' · 收势后施术',seal:'截咒',art:'sea'+z.art.area});
   return tip('咒潮','污染 '+S.sorcery.load(b)+' 张，封存 '+(b.bound?.length||0)+' 张。','点开查看禁制和解封时间。',{seal:'咒潮'})
  }
  if((key==='do:target'||cmd==='inspect')&&b){
   const e=b.enemies[cmd==='inspect'?i:j];if(!e?.hp)return false;
   const m=S.foes[e.id],move=S.intent(r,e),effects=ui.enemyEffects(e),press=S.pressure(r),trap=S.commander.trapInfo(b);
   const list=(bad)=>effects.filter(item=>item.bad===bad).map(item=>item.name.replace(/(虚弱|破绽|星痕) \d+/,'$1')+'（'+item.duration+'）').join('、')||'无';
   const detail=press?.i===e.i?ui.pressLine(press):trap?.source===e&&!trap.cancelled?'设伏 · '+trap.cond+'后，'+trap.effect+'。':move.effect&&!move.skip?S.moveExplain(move,e):'';
   const omens=S.omens.states(r,e),now=omens.find(z=>z.active)||omens.find(z=>!z.done);
   const warn=now?tone('异禀　'+now.d.name+' · '+now.state+'（'+now.d.when+'）',now.active?'bad':'good'):'';
   const seal=S.sealState(r,e),z=S.sorcery.current(r,e);
   return tip(m.name,move.text,[...(z&&!z.off?[tone(z.art.desc,'bad'),tone('封存'+z.art.key+'牌，免费截咒。'+(z.pure?'':'仍须抵挡原招。'),'good')]:[]),...(seal?[tone(seal.state+' · '+seal.rule,seal.due&&!seal.met&&!seal.halted?'bad':'good'),'失手　'+seal.desc+'。']:[]),tone(ui.strikeLine(e),move.dmg?'bad':'good'),tone('增益　'+list(false),'good'),tone('减益　'+list(true),'bad'),warn,now?now.d.first+'。'+now.d.second+'。':'',detail],
   {id:'seaScout',wait:ui.quiet()-performance.now(),meta:m.rank+' · '+numbers(e.hp,e.max)+' · 甲 '+e.armor,seal:'敌情',art:m.secret?'mirrorsea':'sea'+m.area,foot:now?now.d.hint+' 点敌情看全部。':ui.adviceFor(e,move)+' 点头像看详情。'})
  }
  if(cmd==='status'&&b){
   const p=b.p,h=S.heroes[r.hero],effects=Object.entries(ui.statusWords).filter(([key])=>p[key]>0);
   return tip(h.name,h.skill+' · '+h.passive,[tone('护甲 '+p.armor+'　气力 '+b.qi+'　默契 '+b.link+' / 6','good'),effects.map(([key,name])=>name+' '+p[key]).join('　')||'没有额外状态。'],{meta:h.title+' · '+numbers(r.hp,r.max),seal:'我方',foot:'点开查看每个状态怎样影响出牌与收势。'})
  }
  if(key==='do:end'&&b){
   const forecast=ui.reading(),unitLines=[];
   for(const e of S.admiral.order(r)){
    const u=forecast.units[e.i];if(!u||!u.hits)continue;
    unitLines.push(S.foes[e.id].name+'　'+u.hits+' 次攻击，挡 '+u.blocked+' 点，扣 '+u.lost+' 生命。')
   }
   return tip('结束回合',forecast.hp<=0?'现在收势会阵亡。':forecast.won?'收势时可击破剩余敌人。':'结算后预计剩余 '+forecast.hp+' 生命。',[forecast.awake?.length?tone('轮末觉醒　'+forecast.awake.join('、'),'bad'):'',...unitLines,tone('总预演包括毒、手牌损血、回春和其他回合效果。')],{meta:'第 '+b.turn+' 回合 · '+numbers(r.hp,r.max),seal:'推演',foot:'未留手的牌进入弃牌堆。'})
  }
  if(cmd==='pressure'&&b){
   const v=S.pressure(r);
   if(v)return tip(v.name,ui.pressLine(v),['敌人预判你会'+S.admiral.tree[v.kind]+'。拨针、眩晕或封招也可阻止本次加伤。'],{meta:S.foes[v.source.id].name+' · 本轮施压',seal:'破招',foot:'意图已计入加伤，不要重复相加。'})
  }
  if(cmd==='scheme'&&b){
   const v=S.commander.trapInfo(b);
   if(v)return tip(v.name,'若'+v.cond+'，'+v.effect+'。',['本轮进度 '+v.count+' / '+v.n+' · '+(v.cancelled?'已化解':v.active?'将触发':'尚未触发')],{meta:S.foes[v.source.id].name+' · 设伏',seal:'敌策',foot:'可在收势前封招、眩晕或击破施策者。'})
  }
  if(key==='do:clock'&&b){
   const e=S.target(r),next=S.intent(r,e,1);
   return tip('罗盘拨针','换招后　'+next.text,[next.effect?S.moveExplain(next,e):'',el.disabled?'本轮无法拨针。':'消耗 1 枚罗盘。每回合最多使用一次。'],{meta:S.foes[e.id].name+' · 罗盘 '+r.compass,seal:'改招'})
  }
  if(key==='do:assist'&&b){
   const [n,s,d]=S.partners(r)[j],fee=j===2?6:3;
   return tip(s,d,[r.gale?(S.braceReady(b)?'支援会放弃本轮借力。':'本轮自然积累 '+b.pairedCount+' / 2，支援后停止自然积累。'):'',b.hexes?.alone?'禁制 · 本轮不能召唤搭档。':b.help?'本轮已经支援过了。':b.link<fee?'还差 '+(fee-b.link)+' 点默契。':'本轮可以发动。每回合限支援一次。'],{meta:n+' · 消耗 '+fee+' 默契',seal:'支援',art:'duet'})
  }
  if(key==='do:delay'&&b){
   const order=b.pending.find(it=>it.turn===b.turn+k),c=b.hand[j],lead=order?S.label(order.c)+' 将在第 '+order.turn+' 回合自动打出。':c?S.label(c)+' · 现在支付 '+S.playCost(r,c,k)+' 气。':'先选一张手牌，或直接拖到此处。';
   return tip('寄潮 · '+k+' 回合后',lead,[!order&&c&&S.blocked(r,j,k),'现在少付 '+k+' 气，最低 0 气。到期自动结算，不再扣气。'],{seal:'寄潮',foot:'每轮最多寄一张，同一潮位不可重复占用。'})
  }
  if(cmd==='medicine'||key==='do:potion'){
   const id=r?.bag?.[cmd==='medicine'?i:j],d=S.items[id];
   if(d)return tip(d.name,d.desc,'使用会消耗这一瓶药。',{meta:'随身药囊 · '+r.bag.length+' 瓶',seal:'丹药'})
  }
  if(el.matches('.card')||cmd==='choose'||key==='do:play'){
   const index=cmd==='hand'?i:key==='do:play'?j:-1;
   const c=index>=0?b?.hand[index]:cmd==='choose'?r.deck[i]:cmd==='study'?{id:i}:cmd==='reward'?r.loot?.choices[i]:cmd==='blood'?r.sacred[i]:cmd==='mirror'?r.refraction[i]:null;
   if(c){
    const d=S.cards[c.id],desc=S.desc(c,true,ui.view==='run'?r:null),price=index>=0?S.playCost(r,c):S.cost(c),lines=[];
    if(d.bane)return tip(d.name,desc,['污染只影响本场战斗。'],{meta:'污染 · 净除消耗 1 气',seal:'咒潮'});
    const interrupt=index>=0&&r.surge&&S.sorcery.payment(r,index);
    if(interrupt?.exact)lines.push(tone('可用此牌免费截咒并得 '+interrupt.armor+' 甲。','good'));
    const err=index>=0&&S.blocked(r,index);
    if(err)lines.push(tone(err,'bad'));
    else if(index>=0){
     const p=S.preview(r,'play',index);
     if(p){
      const values=[];
      for(const [j,hits] of (p.strikes||[]).entries()){
       if(!hits?.length||!b.enemies[j])continue;
       const victim=S.foes[b.enemies[j].id].name,blocked=hits.reduce((s,q)=>s+q.stop,0),dmg=hits.reduce((s,q)=>s+q.n,0),loss=hits.reduce((s,q)=>s+q.loss,0);
       const text=[victim+' 受到 '+dmg+' 点',blocked?'护甲挡 '+blocked+' 点':'','扣 '+loss+' 生命'].filter(Boolean).join('，');
       const hit=hits[0].hit,sign=v=>v>0?'+'+v:v;
       if(hits.length===1&&hit&&(hit.add||hit.vuln||hit.weak)){
        const d=['基础 '+hit.start,hit.add?'首击修正 '+sign(hit.add):'',hit.vuln?'破绽增伤 35%':'',hit.weak?'虚弱减伤 25%':''].filter(Boolean);
        lines.push(tone(d.join('，')+' → '+dmg+' 点'))
       }else if(hits.length>1&&hits.length<8&&hits.some(t=>t.n!==hits[0].n))lines.push(tone('依次造成 '+hits.map(t=>t.n).join('、')+' 点，合计 '+dmg+' 点。'));
       values.push(text);
       const diff=loss-p.damage[j];if(diff>0)values.push(victim+' 同时回复 '+diff+' 生命')
      }
      if(p.shield)values.push('己方护甲 '+(p.shield>0?'+':'')+p.shield);
      if(p.loss)values.push('己方生命 '+(p.loss<0?'+':'−')+Math.abs(p.loss));
      if(p.hp<=0)values.push('打出会阵亡');else if(p.won)values.push('可结束本战');
      if(values.length)lines.push(tone('现在打出　'+values.join('，'),p.hp<=0?'bad':'good'));
      const z=S.commander.trapInfo(p.battle);
      if(z?.active&&!S.commander.trapInfo(b)?.active&&!p.won)lines.push(tone('此牌会触发设伏「'+z.name+'」。','bad'));
      const pressure=S.pressure(r);
      if(pressure&&!pressure.broken&&!p.won&&p.battle.press?.done>pressure.done)lines.push(tone(pressure.done?'可破「'+pressure.name+'」':'接着出'+pressure.route[1]+'可破「'+pressure.name+'」。','good'))
     }
    }
    const gloss=keyword(desc);if(gloss)lines.push(tone(gloss));
    const label=d.type==='劫'?'不可打出':price+' 气';
    return tip(S.label(c),desc,lines,{meta:d.style+' · '+d.rarity+' · '+label,seal:d.type+'牌',foot:index<0?'牌面为基础效果，实战还会结算增益、减益和护甲。':err?'可以点牌查看详情。':'点一次预演，再点一次打出。也可拖向敌人。'})
   }
   return tip(val('strong'),note,keyword(note),{meta:val('small')+'牌 · 牌面效果',seal:'牌谱'})
  }
  if(key==='do:take'&&j!==-1&&r?.offers?.[j]!=null){
   const d=S.relics[r.offers[j]];return tip(d.name,d.desc,S.freeRelic(r.offers[j])?'携带即生效。':'战斗奇珍需装入奇珍架才生效，行囊中可换装。',{seal:'奇珍'})
  }
  if(key==='do:take'&&j===-1)return tip('折成 35 钱','放弃这次奇珍，把钱留给行商或改造牌组。');
  if(cmd==='goods'&&r?.stock?.[i]){
   const s=r.stock[i],d=s.item!=null?S.items[s.item]:S.relics[s.relic];
   return tip(s.c?S.label(s.c):d.name,s.c?S.desc(s.c,true,r):d.desc,s.sold?'已售出。':r.gold<s.price?'还差 '+(s.price-r.gold)+' 钱。':'点开确认购买，不会自动扣钱。',{meta:'行商 · 售价 '+s.price+' 钱 · 持有 '+r.gold+' 钱',seal:'行商'})
  }
  if(el.matches('.metrics>b,.energy')){
   if(el.matches('.hp'))return tip('当前生命',numbers(r.hp,r.max),'普通伤害优先由护甲抵挡，毒和穿甲可绕过护甲。');
   if(el.matches('.gold'))return tip('航程钱币','本航还剩 '+r.gold+' 钱。','可在行商处购买卡牌、奇珍或改造牌组。');
   if(b&&el.matches('.energy'))return tip('剩余气力','本轮还可用 '+b.qi+' 气。','牌角是当前费用。寄潮可少付 1 或 2 气，代价是延迟结算。');
   return tip('罗盘','还剩 '+r.compass+' 枚，最多 6 枚。','消耗 1 枚改换目标招式，或轮换一排海图站点。')
  }
  if(el.matches('.tag')){
   const term=Object.entries(S.keywords).find(([k])=>raw.startsWith(k));
   if(term)return tip(raw,term[1],[],{seal:'词条'});
   if(raw.startsWith('雷击'))return tip(raw,'收势时双方都会受到这次伤害，护甲可以抵挡。')
  }
  const fact=hints.get(a)||hints.get(key)||hints.get(cmd);
  const sub=norm([...el.querySelectorAll('small,p,span:not(.art,.artwork)')].map(e=>e.textContent).filter(t=>norm(t).length>5).join('　'));
  const heading=fact?.[0]||val('strong,b,h3,h4')||val('span:not(.art,.artwork)')||raw||aria||note;
  if(!heading)return null;
  const detail=note||sub||(aria!==heading&&aria)||'';
  const mode=cmd==='fort'?'镇海司':cmd==='trade'?'通商行':cmd==='puzzle'?'逆转一回合':cmd==='dock'?'航海志':ui.view==='run'&&r?S.modes[r.mode][0]:'千帆卷';
  const tipText=detail&&detail!==heading?detail:!fact&&raw&&raw!==heading?raw:'';
  const disabled=el.disabled?'当前条件未满足。':null;
  if(!fact&&!tipText&&!disabled)return null;
  return tip(heading,fact?.[1]||tipText||disabled,[fact&&tipText||'',disabled&&tipText!==disabled?disabled:''],{meta:'山海劫 · '+mode})
 }
})(globalThis.ShanhaiLib);
