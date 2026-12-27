/* 按设备保存。配置只含按键编码，永远通过当前界面原有按钮执行。 */
window.Keys90=(()=>{
'use strict';
const $=s=>document.querySelector(s),id=s=>document.getElementById(s);
const visible=b=>!!b?.getClientRects().length&&!b.closest('[hidden],.hidden,[inert]')&&getComputedStyle(b).visibility!=='hidden';
const storage='wss_keys90_v1';
const slots=(labels,selector)=>labels.map((s,i)=>['Digit'+(i+1),s,selector(i)]);
const gpu=['RTX 5070','RTX 5070 Ti','RTX 5080','RTX 5090'];
const group=(spec)=>spec.split('|').map(s=>s.split(' '));
const categories={
 common:['通用操作',group('Backquote 打开按键设置|BracketLeft 上一个控件|BracketRight 下一个控件|Backslash 操作所选控件')],
 gacha:['天机阁 · 招募',[
  ...slots(gpu,i=>'[data-gpu90="'+i+'"]'),
  ...group('KeyQ 单抽 #btn-gacha-draw|KeyW 十连 #btn-gacha-draw10|KeyD 100连抽 #btn-gacha-draw100|KeyE 128连抽 #btn-gacha-draw128|KeyF 640连抽 #btn-gacha-draw640|KeyG 切换显卡 #lite89|KeyR 奖池概率 #rates813|KeyB 购入显卡 #store82|KeyI 库存补给 #balance82|KeyV 会员周月卡 #pass82|KeyL 招募记录 #log813|KeyP 免费预览 @preview|KeyH 返回大厅 @play')
 ]],
 picker:['天机阁 · 切换显卡',[...slots(gpu,i=>'[data-d89="tab:'+i+'"]'),...group('KeyP 免费预览 [data-d89=preview]|KeyX 关闭 [data-d89=x]')]],
 supply:['天机阁 · 分档补给',[...slots(['购入1张','购入10张','购入128张'],i=>'[data-d89="buy:'+[1,10,128][i]+'"]'),...group('KeyY 确认购入 [data-d89=pay]|KeyN 取消购入 [data-d89=cancel]|KeyX 关闭 [data-d89=x]')]],
 prize:['天机阁 · 揭晓',group('Space 跳过演出或翻开 #ritual90 button,#flip821|KeyL 抽奖记录 #browse821|KeyM 切换手动翻牌 #motion821|KeyX 关闭 #close821,#bulk92 footer button:last-child,[data-d89=x]|ArrowLeft 上一页 #bulk92 footer button:nth-child(1)|ArrowRight 下一页 #bulk92 footer button:nth-child(3)|KeyF 筛选出将 #bulk92 footer button:nth-child(4)')],
 cover:['开始界面',group('KeyG 开始游戏 #btn-start-game-hero|KeyP 序章 #pv-mode|KeyF 第十二响 #epic89|KeyC 双城追逐 #chase89|KeyR 追鹤令 #relayStart|KeyX 鹤刃行 #edge-cover|KeyD 将牌 #deck93|KeyL 账号 #btn-title-account|KeyM 音乐 #btn-title-music-toggle|KeyN 公告 #btn-title-announcements|KeyS 设置 #btn-title-settings|KeyB 樱花 #sakura81')],
 relay:['追鹤令',group('KeyA 跃起|KeyD 射击|Space 合击|KeyP 暂停或继续|KeyG 开始接力 [data-scene=go]|KeyR 重新挑战|ArrowUp 跃起备用|ArrowLeft 跃起或上条路线 #rrPrev|ArrowRight 射击或下条路线 #rrNext|KeyX 收起 [data-scene=leave]')],
 chase:['双城追逐',group('KeyW 跃起|KeyS 滑行|ArrowUp 跃起备用|ArrowDown 滑行备用|Space 合击|KeyP 暂停或继续|KeyE 换位|ArrowRight 换位备用|ArrowLeft 跃起备用|Digit1 灯市飞花 [data-scene=path0]|Digit2 雾港潜行 [data-scene=path1]|Digit3 落日钟楼 [data-scene=path2]|Digit4 霓虹极夜 [data-scene=path3]|KeyG 出发或重试 [data-scene=go]|KeyR 更换路线 [data-scene=menu]|KeyF 绘卷长篇 [data-scene=film]|KeyX 返回 [data-scene=leave]')],
 pv:['第十二响',group('Space 暂停或继续|ArrowLeft 后退五秒|ArrowRight 前进五秒|Comma 上一格|Period 下一格|KeyP 暂停备用|KeyB 切换版本 [data-scene=edition]|KeyC 选章 #filmPick89|KeyA 原画 [data-scene=art]|KeyX 返回 [data-scene=leave]')],
 intro:['序章播放',group('Space 暂停或继续 #pv-toggle|ArrowLeft 后退五秒 #pv-back5|ArrowRight 前进五秒 #pv-more5|Comma 上一格 #pv-prev|Period 下一格 #pv-next|KeyR 重新播放 #pv-reset|KeyX 返回 #pv-mode')],
 hall:['大厅与各馆入口',group('KeyG 天机阁 @gacha|KeyB 行囊 #btn-stage-bag|KeyF 钱庄 @finance|KeyJ 征程录 #journey-open|KeyA 成就 @achievements|KeyC 日历 #btn-stage-calendar|KeyP 扑克馆 #open-poker67|KeyT 十境战局 #open-trial67|KeyI 一纸风云 #gate-ink|KeyV 鹤影潮生 #gate-tide|KeyX 鹤刃行 #gate-edge|KeyD 牌局配置 #btn-open-battle-drawer|KeyL 返回对战页 @play|KeyO 我的武将 @owned|KeyU 武将图鉴 @heroes|KeyK 卡牌图鉴 @cards|KeyR 规则与教程 @rules|KeyN 联机大厅 @online|KeyE 声望 @reputation|KeyZ 切换背景 #btn-stage-bg-next|KeyH 纯享背景 @zen|KeyM 邮箱 #inbox81|KeyS 游戏设置 @settings')],
 battle:['常规对局',[...group('KeyF 使用所选牌 #btn-play-selected|KeyR 重铸 #btn-recast-selected|KeyC 取消选择 #btn-cancel-select|KeyE 结束阶段 #btn-end-phase|KeyD 智能弃牌 #btn-smart-discard|KeyQ 确认弃牌 #btn-confirm-discard|KeyL 战报 #btn-toggle-log|KeyN 教学下一步 #btn-tut-next-step|KeyS 首个可用技能 #player-skills-bar button:not(:disabled)|KeyT 首个可用谋略 #tactics-command-bar button:not(:disabled)|KeyA 疾行突袭 [data-tactic=rush]|KeyB 蓄势破阵 [data-tactic=power]|KeyG 固若金汤 [data-tactic=shield]|KeyW 运筹帷幄 [data-tactic=draw]|KeyZ 奇袭破敌 [data-tactic=snipe]|KeyH 战局详情 #deskBrief81'),...slots(Array.from({length:9},(_,j)=>'手牌第'+(j+1)+'张'),i=>'#player-hand > :nth-child('+(i+1)+')'),...['U','I','O','P','J','K','M','V','X'].map((k,i)=>['Key'+k,'目标第'+(i+1)+'席','#opponents-row [data-seat-idx]:nth-child('+(i+1)+')'])]],
 response:['常规对局 · 响应与取牌',[...slots(Array.from({length:9},(_,i)=>'选择第'+(i+1)+'张'),i=>':response:'+i),...group('KeyX 放弃响应 #btn-decline-response')]],
 result:['常规对局 · 结算',group('KeyR 再来一局 #btn-rematch|KeyJ 查看任务 #journey-result|KeyH 返回大厅 #btn-back-lobby')],
 drawer:['选将与开局',group('KeyG 开始对局 #btn-start-match|KeyO 点将 #orderPick86|KeyB 军令补给 #orderShop86|KeyR 换将 #btn-reroll-draft|KeyV 换副将 #btn-reroll-subhero|KeyU 已拥有 #btn-show-unlocked|KeyF 搜索武将 #lobby-hero-search|KeyT 教学局 #btn-start-tutorial|KeyS 学堂 #wss-battle-drawer [data-guide89]|KeyX 返回大厅 #btn-close-battle-drawer')],
 bag:['行囊',group('KeyI 我的行囊 #btn-bag-mode-owned|KeyC 图鉴 #btn-bag-mode-codex|KeyO 奇物阁 #openOdd891|KeyF 搜索 #bag-search-input|ArrowLeft 上一页 #btn-bag-prev|ArrowRight 下一页 #btn-bag-next|KeyG 所选显卡招募 #bagGo82|KeyX 关闭 #btn-close-bag')],
 trial:['十境战局',group('KeyG 领兵入阵 [data-act=start]|KeyV 更换武将 [data-act=pick]|ArrowLeft 上一页 [data-act=prev]|ArrowRight 下一页 [data-act=next]|KeyP 扑克馆 [data-act=swap]|KeyX 关闭 [data-act=back],[data-act=close]')],
 poker:['扑克馆',group('KeyG 入座 [data-act=start]|KeyV 更换武将 [data-act=pick]|KeyT 十境战局 [data-act=swap]|KeyM 公平桌与将魂桌 [data-act=spirit]|KeyB 牌馆会员 [data-act=club821]|KeyN 留在牌桌 [data-act=stay]|KeyY 确认离桌 [data-act=leave]|ArrowLeft 上一页 [data-act=prev]|ArrowRight 下一页 [data-act=next]|KeyR 桌规 [data-act=rule]|KeyS 排序 [data-act=sort]|KeyH 提示 [data-act=hint]|KeyC 清空选择 [data-act=clear]|KeyL 牌谱 [data-act=log]|KeyF 将魂技能 [data-act=cast]|KeyW 牌面与卡背 [data-act=wardrobe]|KeyA 新一局 [data-act=again]|KeyX 返回 [data-act=stay],[data-act=shopback],[data-act=back],[data-act=exit],[data-act=close]|Digit1 操作一 [data-act="do:0"]|Digit2 操作二 [data-act="do:1"]|Digit3 操作三 [data-act="do:2"]|Digit4 操作四 [data-act="do:3"]')],
 ink:['一纸风云',[...group('KeyG 入局 [data-do=deal]|KeyF 整手 [data-do=refresh85]|KeyU 第一席 [data-do="aim:1"]|KeyI 第二席 [data-do="aim:2"]|KeyO 第三席 [data-do="aim:3"]|KeyA 随机身份 [data-do="role:随机"]|KeyB 主公 [data-do="role:主公"]|KeyC 忠臣 [data-do="role:忠臣"]|KeyD 反贼 [data-do="role:反贼"]|KeyR 随机选将 [data-do=lucky]|ArrowLeft 上一页 [data-do="page:-1"]|ArrowRight 下一页 [data-do="page:1"]|KeyP 结束回合 [data-do=pass]|KeyL 战报 [data-do=history]|KeyH 规则 [data-do=rules]|KeyS 速度 [data-do=pace]|KeyX 返回 [data-do=back],[data-do=dismiss]'),...slots(['第一张牌','第二张牌','第三张牌','第四张牌','第五张牌','第六张牌','第七张牌','第八张牌','第九张牌'],i=>':card:'+i)]],
 edge:['鹤刃行 · 实战',group('KeyW 向上|KeyS 向下|KeyA 向左|KeyD 向右|ArrowUp 向上备用|ArrowDown 向下备用|ArrowLeft 向左备用|ArrowRight 向右备用|KeyJ 普攻或蓄弓|KeyK 招架|Space 闪身|KeyQ 绝技|KeyE 唤影或易位|KeyF 系灯或收线|KeyR 换谱或重抽|KeyP 暂停或继续|Digit1 武诀一|Digit2 武诀二|Digit3 武诀三|Digit4 灯诀一|Digit5 灯诀二')],
 tideMenu:['鹤影潮生 · 选人',group('Digit1 任务模式|Digit2 闯关模式|Digit3 无尽模式|Digit4 九渡|KeyT 风浪与图号|Enter 出战|ArrowLeft 上一位|ArrowRight 下一位|KeyB 行装|KeyI 图鉴|KeyH 玩法|KeyF 动作预览|KeyQ 任务委托|KeyM 选择场景|KeyG 复活卡|KeyL 继续委托|KeyZ 目标一|KeyX 目标二|KeyC 目标三|KeyV 目标四')],
 tide:['鹤影潮生 · 实战',group('KeyW 向上|KeyS 向下|KeyA 向左|KeyD 向右|ArrowUp 向上备用|ArrowDown 向下备用|ArrowLeft 向左备用|ArrowRight 向右备用|KeyQ 主动技能|KeyE 终极技能|KeyR 英雄秘技|Space 闪现|KeyP 暂停或继续')],
 tidePick:['鹤影潮生 · 选择与结算',group('Digit1 选择一|Digit2 选择二|Digit3 选择三|KeyR 刷新或重试|KeyF 放弃替换|Enter 确认或继续|KeyP 继续或返回|KeyI 行囊与图鉴|KeyL 稍后续战|KeyQ 委托一或再次挑战|KeyW 委托二|KeyE 委托三|KeyA 委托四或外观一|KeyS 委托五或外观二|KeyD 委托六|KeyZ 替换栏一或委托七|KeyX 替换栏二或委托八|KeyC 替换栏三或委托九|KeyV 替换栏四|KeyB 营地或替换栏五|KeyN 替换栏六|KeyM 替换栏七|Digit4 选择四|Digit5 选择五|Digit6 选择六|Digit7 选择七|Digit8 选择八|Digit9 选择九|ArrowLeft 上一页|ArrowRight 下一页')],
 journey:['征程录',group('Digit1 每日任务 #journey-day|Digit2 生涯任务 #journey-career|KeyA 一键领取 #journey-all|KeyH 规则 #journey-help|KeyX 关闭 #journey-close')],
 calendar:['万史历与活动',group('Digit1 日历 #btn-cal-tab-calendar|Digit5 今日行旅 #btn-cal-tab-home|Digit6 千戏馆 #btn-cal-tab-arcade|Digit7 星途 #arc104-open|Digit2 活动 #btn-cal-tab-events|Digit3 兑换 #btn-cal-tab-shop|Digit4 往期 #btn-cal-tab-archive|ArrowLeft 上个月 #btn-cal-prev-month|ArrowRight 下个月 #btn-cal-next-month|KeyS 签到 #btn-cal-signin|KeyT 今天 #btn-cal-today|KeyX 关闭 #btn-close-calendar')],
 mail:['邮箱',group('KeyG 领取附件 #claim81|KeyR 一键已读 #read822|KeyA 一键领取 #claim822|KeyX 关闭 [aria-label="关闭邮箱"]')],
 history:['天机阁 · 招募记录',group('ArrowLeft 上一页 #prev821|ArrowRight 下一页 #next821|KeyF 搜索 #find821|KeyT 筛选 #filter821|KeyX 关闭 [aria-label="关闭抽奖记录"]')],
 odds:['天机阁 · 奖池概率',group('KeyX 关闭 [aria-label="关闭概率"]')],
 finance:['九州钱庄',group('Digit1 买入做多 [data-tmode=buy]|Digit2 卖出平多 [data-tmode=sell]|Digit3 融券做空 [data-tmode=short]|Digit4 平仓还券 [data-tmode=cover]|KeyT 交易数量 #fin-trade-qty|KeyB 存取金额 #fin-bank-amt|KeyF 定期本金 #fin-fixed-amt|KeyD 存期 #fin-fixed-dur-val|KeyA 领取到期存单 #btn-fixed-claim-all|KeyI 基金金额 #fin-fund-amt|KeyL 借贷金额 #fin-loan-amt|KeyO 委托价格 #fin-order-price|KeyQ 委托数量 #fin-order-qty|KeyH 返回大厅 @play')],
 achievements:['成就',group('KeyA 领取奖励 #btn-ach-claim-all|KeyB 成就册 #ach-book85|KeyT 状态筛选 #ach-status-filter|KeyF 搜索 #ach-search|ArrowLeft 上一页 #btn-ach-prev|ArrowRight 下一页 #btn-ach-next|KeyH 返回大厅 @play')],
 heroes:['武将图鉴',group('KeyF 搜索 #hero-search|KeyA 阵营 #hero-faction-filter|KeyQ 品质 #hero-quality-filter|KeyT 技能 #hero-stype-filter|KeyP 体力 #hero-hp-filter|KeyO 拥有状态 #hero-own-filter|KeyR 定位 #hero-arch-filter|ArrowLeft 上一页 #btn-prev-page|ArrowRight 下一页 #btn-next-page|KeyH 返回大厅 @play')],
 owned:['我的武将',group('KeyF 搜索 #owned-search|KeyG 招募 #btn-go-buy-more|KeyH 返回大厅 @play')],
 cards:['卡牌图鉴',group('KeyF 搜索 #card-search|KeyE 编辑 #atlasEdit81|KeyM 选择模式 #atlas-mode|KeyR 刷新 #atlas-fresh|KeyH 返回大厅 @play')],
 rules:['规则与教程',group('KeyT 教学局 #btn-rules-launch-tut|KeyF 搜索 #atlas-query|KeyH 返回大厅 @play')],
 reputation:['声望',group('KeyF 搜索 #rep-search|KeyH 返回大厅 @play')],
 online:['联机与同屏',group('Digit1 选择一号武将 #p1-hero-select|Digit2 选择二号武将 #p2-hero-select|KeyG 同屏开局 #btn-start-hotseat|KeyN 创建房间 #room-new|KeyR 房间号 #room-input|KeyJ 加入房间 #room-join|KeyC 复制房间号 #room-copy|KeyV 选择武将 #room-hero|KeyT 重试 #room-retry|KeyM 聊天 #p2p-chat-input|KeyH 返回大厅 @play')],
 festival:['节日挑战',[...slots(Array.from({length:9},(_,i)=>'选项'+(i+1)),i=>':option:'+i),...group('KeyG 下一轮 [data-act=next]|KeyB 返回 [data-act=back]|KeyX 关闭 [data-act=close]')]],
 store:['凌霄百宝箱',group('Digit1 招募补给 [data-tab82=supply]|Digit2 会员 [data-tab82=passes]|Digit3 周月卡 [data-tab82=cards]|Digit4 牌馆会员 [data-tab82=poker]|Digit5 充值中心 [data-tab82=bank]|Digit6 卡面典藏 [data-tab82=skins]|Digit7 消费账单 [data-tab82=book]|Digit8 额度明细 [data-tab82=time]|KeyX 关闭 [aria-label="关闭补给站"]')]
};
const texts={Space:'空格',ArrowUp:'↑',ArrowDown:'↓',ArrowLeft:'←',ArrowRight:'→',BracketLeft:'[',BracketRight:']',Backslash:'\\',Backquote:'反引号',Comma:'，',Period:'。',Enter:'回车',Minus:'-',Equal:'=',Slash:'/',Semicolon:'；',Quote:'单引号'};
const label=k=>texts[k]||k.replace(/^(Digit|Key)/,'');
const base=m=>categories[m][1];
let config={},box,editing='',mode='gacha',held=new Set();
try{const read=JSON.parse(localStorage.getItem(storage));if(read&&typeof read==='object'&&!Array.isArray(read))config=read}catch{}
const code=(m,k)=>config[m]?.[k]||k;
function translate(m,raw){
 const row=base(m).find(([k])=>code(m,k)===raw);
 return row?row[0]:base(m).some(([k])=>k===raw)?'':raw;
}
function save(next){
 try{localStorage.setItem(storage,JSON.stringify(next));config=next;return true}
 catch{notice('设备未能保存，本次修改未生效');return false}
}
function notice(s){id('keyNote90').textContent=s}
function render(msg){
 editing='';
 const panel=id('keyRows90');
 panel.replaceChildren(...base(mode).map(([k,title])=>{
  const b=document.createElement('button');b.type='button';b.dataset.bind=k;
  b.append(document.createTextNode(title));const tag=document.createElement('kbd');
  tag.textContent=label(code(mode,k));b.append(tag);return b
 }));
 notice(msg||'选择操作，再按新键。Esc 取消。不同模式可共用按键。')
}
function open(m='gacha'){
 if(!box){
  box=document.createElement('dialog');box.id='keys90';box.setAttribute('aria-label','按键设置');
  box.innerHTML='<header><h2>按键设置</h2><button type="button" data-close>完成</button></header><select aria-label="模式">'+Object.entries(categories).map(([k,[t]])=>'<option value="'+k+'">'+t+'</option>').join('')+'</select><p id="keyNote90" role="status"></p><section id="keyRows90"></section><footer><small>Tab 切换焦点，回车确认。设置保存在本机。</small><button type="button" data-reset>恢复本组默认</button></footer>';
  document.body.append(box);
  box.onchange=e=>{if(e.target.tagName==='SELECT'){mode=e.target.value;render();id('keyRows90').scrollTop=0}};
  box.onclick=e=>{
   const b=e.target.closest('button');if(!b)return;
   if(b.hasAttribute('data-close'))return box.close();
   if(b.hasAttribute('data-reset')){
    const next={...config};delete next[mode];
    if(save(next))render('本组已恢复默认按键');return
   }
   box.querySelector('[aria-pressed]')?.removeAttribute('aria-pressed');
   editing=b.dataset.bind;b.setAttribute('aria-pressed','true');notice('请按新键。Esc 取消。')
  }
 }
 mode=categories[m]?m:'common';box.querySelector('select').value=mode;render();box.showModal();
 id('keyRows90').scrollTop=0
}
function assign(e){
 const key=e.code;
 if(key==='Escape'){render('已取消');return}
 if(!/^(Key[A-Z]|Digit[0-9]|Arrow(Up|Right|Left|Down)|Enter|Space|Backquote|BracketLeft|BracketRight|Backslash|Period|Comma|Minus|Equal|Slash|Semicolon|Quote)$/.test(key)||e.shiftKey||e.ctrlKey||e.altKey||e.metaKey){notice('请按单个字母、数字、方向键、空格、回车或标点。');return}
 const groups=mode==='common'?Object.keys(categories):[mode,'common'];
 for(const name of groups){
  const clash=base(name).find(([k])=>(code(name,k)===key||(mode!==name&&k===key))&&(mode!==name||k!==editing));
  if(clash){notice(label(key)+' 已用于「'+categories[name][0]+' · '+clash[1]+'」，请换一个键。');return}
 }
 const next={...config,[mode]:{...config[mode],[editing]:key}};
 if(save(next))render('已保存　'+label(key))
}
function zone(){
 const dialogs=Array.from(document.querySelectorAll('dialog[open]'));
 const d=document.activeElement?.closest('dialog[open]')||dialogs.at(-1);
 if(d){
  const kind={
   'crane-edge':'edge',
   draw89:d.querySelector('.picker90')?'picker':d.querySelector('.buttons89')?'supply':'prize',ritual90:'prize',summon821:'prize',bulk92:'prize',
   shop82:'store',odds813:'odds',mail81:'mail',win813:'history',pavilion67:d.classList.contains('p78-wide')?'poker':'trial',
   twins83:d.classList.contains('ink')?'ink':d.querySelector('.veil')?'tidePick':d.classList.contains('live')?'tide':'tideMenu',
   show89:d.classList.contains('cinema89')?'pv':d.dataset.game||'chase'
  }[d.id];
  return [kind,d.querySelector('.veil')||d]
 }
 if(visible(id('festival-stage')))return ['festival',id('festival-stage')];
 if(visible(id('journey-modal')))return ['journey',id('journey-modal')];
 if(visible(id('wss-calendar-modal')))return ['calendar',id('wss-calendar-modal')];
 if(visible(id('wss-bag-modal')))return ['bag',id('wss-bag-modal')];
 if(visible(id('wss-showcase-picker-modal')))return [null,id('wss-showcase-picker-modal')];
 if(visible(id('wss-battle-drawer')))return ['drawer',id('wss-battle-drawer')];
 const popup=Array.from(document.querySelectorAll('body>.fixed[id$="-modal"]:not(.hidden),#phone-sheet:not([hidden])')).filter(visible).at(-1);
 if(popup)return [{'response-modal':'response','target-card-picker-modal':'response','gameover-modal':'result'}[popup.id],popup];
 const title=id('title-splash-screen');
 if(title&&!title.classList.contains('title-hidden')&&!title.classList.contains('title-exiting')&&visible(title)){
  return [!title.classList.contains('classic-open')?'intro':window.CoverRelay?.running?'relay':'cover',title]
 }
 if(visible(id('battle-screen')))return ['battle',id('battle-screen')];
 if(typeof currentTab==='string'&&Object.hasOwn(categories,currentTab)&&visible(id('view-'+currentTab)))return [currentTab,id('view-'+currentTab)];
 return ['hall',document.body]
}
function moveFocus(root,dir){
 const options=Array.from(root.querySelectorAll('button:not(:disabled),a[href],select,summary,input:not([type=hidden]),[role=button],[data-card-uid],[data-seat-idx],[tabindex="0"]')).filter(b=>visible(b)&&!b.disabled);
 if(!options.length)return;
 const current=options.indexOf(document.activeElement);
 const next=options[current<0?(dir<0?options.length-1:0):(current+dir+options.length)%options.length];
 if(next.matches('[data-card-uid],[data-seat-idx]')&&!next.hasAttribute('tabindex'))next.tabIndex=-1;
 next.focus();next.scrollIntoView({block:'nearest',inline:'nearest'})
}
function run(target,scope){
 if(target==='@settings'||target==='@zen'){
  id(target==='@zen'?'btn-zen-bg-toggle':'btn-ingame-settings')?.click();return true
 }
 if(target==='@preview'){if(!gachaBusy)Ritual90.play(Draw89.selected());return true}
 if(target[0]==='@'){if(!gachaBusy)switchTab(target.slice(1));return true}
 const el=target.startsWith(':response:')?scope.querySelectorAll('#response-cards button,#tcp-zones button')[Number(target.slice(10))]:
  target.startsWith(':option:')?[...scope.querySelectorAll('button[data-index]:not([data-act=back],[data-act=next],[data-act=close])')].filter(visible)[Number(target.slice(8))]:
  target.startsWith(':card:')?scope.querySelectorAll('[data-do^="card:"]')[Number(target.slice(6))]:
  [...scope.querySelectorAll(target)].find(visible);
 if(!el||!visible(el))return false;
 if(!el.disabled){
  if(el.matches('input,select'))el.focus();else el.click()
 }
 return true
}
// 只在正在操作的场地接管网页默认动作。暂停面板、改键和输入框仍归浏览器。
const fields=new WeakMap();
const editingText=e=>e.composedPath()[0]?.closest?.('input,textarea,select,[contenteditable]:not([contenteditable="false"])');
function field(dialog,active){
 if(!fields.has(dialog))dialog.addEventListener('wheel',e=>{
  if(e.cancelable&&fields.get(dialog)?.()&&e.composedPath()[0]?.matches?.('canvas,video'))e.preventDefault()
 },{capture:true,passive:false});
 fields.set(dialog,active)
}
// 鼠标只有一个 pointerId。和弦按键的中间两步是 pointermove，须比较 buttons 的两个位。
// 只在场内第一键按下时接管；失焦、失去捕获或退出时取消，不把取消当作松手发射。
function mousePair(node,start,change){
 let mask=0,id=null,owner=null;
 function reset(e){
  if(id===null||e&&e.pointerId!==id)return;
  const old=mask,el=owner,pid=id;
  mask=0;id=null;owner=null;
  for(const b of [1,2])if(old&b)change(null,b,false,true);
  try{if(el.hasPointerCapture(pid))el.releasePointerCapture(pid)}catch{}
 }
 function sync(e){
  if(e.pointerType!=='mouse')return;
  const next=e.type==='pointerup'?0:e.buttons&3;
  if(id===null){
   if(e.type!=='pointerdown'||!next||!start(e))return;
   id=e.pointerId;owner=e.target;
   try{owner.setPointerCapture(id)}catch{}
  }else if(id!==e.pointerId)return;
  const diff=next^mask;
  if(!diff)return;
  e.preventDefault();
  mask=next;
  if(!mask){id=null;owner=null}
  for(const b of [1,2])if(diff&b)change(e,b,!!(next&b),false);
 }
 for(const t of ['pointerdown','pointermove','pointerup'])node.addEventListener(t,sync);
 for(const t of ['pointercancel','lostpointercapture'])node.addEventListener(t,reset);
 return reset
}

function consume(e){e.preventDefault();e.stopImmediatePropagation()}
window.addEventListener('keydown',e=>{
 if(box?.open){
  e.stopImmediatePropagation();
  if(editing){e.preventDefault();if(!e.repeat)assign(e)}
  return
 }
 const court=e.target?.closest?.('dialog[open]')||(e.target===document.body&&Array.from(document.querySelectorAll('dialog[open]')).at(-1));
 const playing=fields.get(court)?.()&&!editingText(e);
 if(playing&&e.code==='Tab'){consume(e);return}
 if(document.getElementById('wss-calendar-modal')?.matches('.sailing110:not(.hidden)')&&/^Digit[1-5]$/.test(e.code))return;
 if(e.isComposing||e.defaultPrevented||e.ctrlKey||e.metaKey||e.altKey||e.shiftKey||e.code==='Tab'||e.code==='Escape')return;
 if(e.target.closest?.('input,textarea,select,[contenteditable=true]')){
  if(e.code==='Enter'&&e.target.matches('input[type=search],#bag-search-input,#find821')){e.target.blur();consume(e)}
  return
 }
 if(held.has(e.code)&&e.repeat){consume(e);return}
 const [name,root]=zone(),key=translate('common',e.code);
 if(key==='Backquote'){
  consume(e);if(e.repeat)return;
  if(['chase','relay'].includes(name)&&root.dataset.state==='run')root.querySelector('[data-scene=pause]')?.click();
  if(name==='edge')root.querySelector('#edge-root')?.shadowRoot?.querySelector('#match:not([hidden]) [data-a=pause]')?.click();
   if(name==='tide')root.querySelector('[data-do=pause]')?.click();
  open(name||'common');return
 }
 if(playing)return; // 实战按键由玩法处理，不能同时切换路线、点击菜单或移动网页焦点。
 if(key==='BracketLeft'||key==='BracketRight'){
  consume(e);moveFocus(root,key==='BracketLeft'?-1:1);return
 }
 if(key==='Backslash'&&root.contains(document.activeElement)&&document.activeElement.matches('button,a,summary,[role=button],[data-card-uid],[data-seat-idx]')){
  consume(e);if(!e.repeat)document.activeElement.click();return
 }
 if(!name||!categories[name]||name.startsWith('tide'))return;
 const row=base(name).find(([k])=>code(name,k)===e.code);
 if(!row||row.length===2)return;
 if(e.repeat){consume(e);return}
 const action=row.slice(2).join(' ');
 if(run(action,root)){held.add(e.code);consume(e)}
},true);
window.addEventListener('keyup',e=>held.delete(e.code),true);
window.addEventListener('blur',()=>held.clear());
return {open,translate,field,mousePair,name:(m,k)=>label(code(m,k)),binding:code}
})();
