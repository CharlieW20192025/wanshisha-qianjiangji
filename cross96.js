(()=>{const style=document.createElement('style');style.textContent="#summon96,#inscribe96,#bagSeal96{border:1px solid #dfbc79;color:#ffe9ac;background:linear-gradient(125deg,#483051,#163153);border-radius:9px;font-weight:bold;padding:6px 10px;white-space:nowrap;font-size:13px}\n#summon96[hidden]{display:none!important}\n#summon96:disabled{opacity:.45}\n#seal96,#support96{width:min(94vw,460px);max-height:90dvh;overflow:auto;margin:auto;background:linear-gradient(#101c31e8,#080f1dfc),url(ink/bg_ev_war.webp) center/cover;border:1px solid #efca83;color:#f3e5bf;border-radius:16px;padding:16px;font:14px/1.55 system-ui}\n:is(#seal96,#support96)::backdrop{background:#030713bc}\n:is(#seal96,#support96) header{display:flex;align-items:center;justify-content:space-between;font:700 21px KaiTi,serif}\n:is(#seal96,#support96) :is(button,input,select){margin:4px 0;border:1px solid #677991;border-radius:8px;padding:8px;background:#102238 center/cover;color:#fff2cc;font:14px/1.5 system-ui}\n:is(#seal96,#support96) :is(input,select,[data-ally]){width:100%;text-align:left}\n:is(#seal96,#support96) button:disabled{opacity:.55}\n#seal96 article{display:flex;align-items:center;gap:12px;margin:8px 0;color:#9ff5f3}\n#seal96 img{width:56px;height:74px;object-fit:cover;border-radius:7px}\n#seal96 #forge96{background:#ffdb94;color:#331c14;font-weight:bold;margin-right:6px}\n#expedition95 .allies96{border-top:1px solid #aa8355;padding-top:8px}\n#expedition95 .allies96 small{color:#91d9f2}\n#expedition95 #inscribe96{width:100%;margin:6px 0}\n#player-hand .recast96{pointer-events:auto!important;cursor:pointer;opacity:.78}\n#player-hand .recast96 .wss-card-top{border-bottom:2px solid #6cdbf2}";document.head.append(style)})();
// 三馆协战。解锁和每周军令分开，每场只保存一次调援选择。
window.Cross96=(()=>{
 const routes=[
  [2,'扑克馆','藏牌','摸一张牌，查看下一张牌','将魂桌可再用一次武将技','poker821'],
  [5,'星际塔防','星盾','护甲 +1，上限为体力上限','首发轨道炮冷却减半','orbit95'],
  [1,'鹤影潮生','追击','本回合出杀上限 +1','首次受击降至三成血，冻结近敌并短暂无敌','bg_prestige_neon']
 ]
 const eligible=g=>!!g&&['1v1','5p','8p'].includes(g.mode)&&!g.custom81&&!g.isOnlineMatch&&!g.onlineGuest&&!g.isTutorial&&!g.trial67&&!g.extraOpts?.trial&&!g.extraOpts?.festival&&!g.extraOpts?.tutorial&&g.extraOpts?.crane==null&&!g.extraOpts?.chapter&&!g.extraOpts?.story
 const state=()=>PROFILE.cross96||{}
 let oldProfile,oldMask=0
 function legacy(){
  if(oldProfile!==PROFILE){
   oldProfile=PROFILE;oldMask=Object.values(PROFILE.pavilion67?.stats||{}).some(x=>x?.w>0)?4:0
   try{
    const raw=localStorage.getItem('wss_star93_'+encodeURIComponent(window.__WSS_CURRENT_USER?'user:'+window.__WSS_CURRENT_USER:'guest'))
    const data=raw&&JSON.parse(raw)
    if(data&&(data.best>=5||Object.values(data.stars||{}).some(v=>v>0)))oldMask|=32
   }catch{}
  }
  return oldMask
 }
 function mask(){
  let n=state().mask|0
  if(PROFILE.twins83?.tide?.wins>0||PROFILE.twins83?.waves84>0)n|=2
  n|=PROFILE.league95?.mask||0
  return (n|legacy())&38
 }
 const captain=()=>ALL_HEROES.find(h=>h.id===state().hero&&PROFILE.unlockedIds.includes(h.id)&&!HeroPrison.banned(h.id))
 function recruit(g){
  if(!eligible(g)||g.journeySurrender||!g.players[0]?.isHuman||!PROFILE.unlockedIds.includes(g.players[0].hero.id))return ''
  const h=g.players[0].hero
  PROFILE.cross96={...state(),hero:h.id,mask:mask()};saveProfile()
  return '主将 '+h.n+' 已驻援扑克馆、星门防线、鹤影潮生'
 }
 function unlock(i){
  const info=routes.find(a=>a[0]===i)
  if(!info)return ''
  const fresh=!(state().mask&(1<<i))
  PROFILE.cross96={...state(),mask:mask()|(1<<i)}
  return fresh?'常规局「谋略」已解锁 '+info[2]:''
 }
 function explain(){
  const h=captain()
  return '<div class="allies96"><b>'+(h?h.n+' 驻援三馆':'单机常规局获胜，派出本局主将驻援')+'</b><small>单挑、五人或八人局，出牌时从谋略调援。每局共一次，不耗谋略。</small>'+routes.map(([i,name,skill,desc,aid])=>'<p>'+(mask()&(1<<i)?'✓ ':'胜局解锁 · ')+name+'「'+skill+'」'+desc+'<small>主将回援 · '+aid+'</small></p>').join('')+'</div>'
 }
 const open=document.getElementById('summon96'),box=document.createElement('dialog')
 box.id='support96';box.setAttribute('aria-label','三馆调援');document.body.append(box)
 const valid=p=>eligible(G)&&!G.support96&&G.players[0]===p&&p.isHuman&&Action67.current(p)
 function sync(){
  open.hidden=!eligible(G)||!mask()||!!G.support96
  open.disabled=open.hidden||!valid(G?.players[0])
  if(box.open&&(open.disabled||box.game!==G))box.close()
 }
 const reason=(p,i)=>i===5&&p.shield>=p.maxHp?'护甲已满':i===1&&(p.atlasCease||getMaxSlashes(p)>=99)?'本回合无需追加':i===2&&!G.deck.length&&!G.discard.length?'无牌可摸':''
 function cast(p,i){
  const row=routes.find(a=>a[0]===i)
  if(!row||!valid(p)||!(mask()&(1<<i))||reason(p,i))return false
  G.support96=i
  let hint=''
  if(i===2){
   drawCards(p,1)
   const top=G.deck.at(-1)
   hint=top?' · 牌顶 '+(CARD_MAP[top.id]?.name||top.id):' · 牌堆已空'
  }else if(i===5)p.shield+=1
  else p.atlasCuts=(p.atlasCuts||0)+1
  const line=row[1]+' · '+row[2]+'　'+row[3]+hint
  G.selectedCardUid=G.pendingSkill=G.pendingTactic=null
  addLog(line,'text-amber-200');showToast(line);spawnFloat(p.idx,row[2],'text-amber-200')
  renderAllBattle();return true
 }
 open.onclick=()=>{
  const p=G?.players[0]
  if(!valid(p)||Action67.busy(p))return
  window.phoneBoard?.close()
  box.game=G
  box.innerHTML='<header>三馆调援 <button data-exit>返回 ×</button></header><p>本局限选一次，不消耗谋略。</p>'+routes.map(([i,name,skill,desc,,art])=>{
   const off=mask()&(1<<i)?reason(p,i):'在'+name+'获胜解锁'
   return '<button data-ally="'+i+'" style="background-image:linear-gradient(90deg,#071329f5,#09112499),url(ink/'+art+'.webp)" '+(off?'disabled':'')+'><b>'+name+' · '+skill+'</b><br>'+(off||desc)+'</button>'
  }).join('')
  box.showModal()
 }
 box.onclick=e=>{
  const b=e.target.closest('button');if(!b||b.disabled)return
  box.close()
  if(b.dataset.ally&&G===box.game)Action67.run(G.players[0],cast,+b.dataset.ally)
 }
 box.onclose=()=>{if(!box.open)box.game=null}
 return {sync,recruit,unlock,captain,explain,eligible}
})();
window.WarSeal96=(()=>{
 const triggers=['进入出牌阶段','出牌时体力不满','出牌时有护甲','出牌阶段开始时手牌≤3','打出红牌','打出黑牌','打出杀或元素杀','使用锦囊','使用装备','受到非致命伤害','发动谋略指令','进入第二轮或之后的出牌阶段']
 const effects=['摸一张牌','护甲 +1，满时改为摸牌','谋略 +2，满时改为摸牌','本局手牌上限 +1','本局下次受伤抵消 1 点','从牌堆取一张杀','从牌堆取一件装备','弃置一张判定区延时牌，无则摸牌','回复 1 点体力，满时改为摸牌']
 const pool=['chest','token','shard','key','talisman','voucher','relic','material']
 const rare=['藏锋 · 出牌阶段开始时，从牌堆取一张锦囊','谋定 · 发动谋略后，获得破阵','传艺 · 打出红牌时，本回合射程 +2','窥天 · 进入出牌阶段时，看牌顶三张并摸一张','御风 · 打出黑牌时，获得下一次杀必中','周转 · 出牌阶段开始时，手牌不超过 3 则摸两张','溯古 · 使用装备时，收回弃牌堆中最近的基本牌','淬火 · 主动重铸后，本回合可再重铸一次']
 const special=it=>108+Math.max(0,pool.indexOf(it.cat))
 const can=it=>!!it&&(!!it.ranges||pool.includes(it.cat))
 const state=()=>PROFILE.seals96||{}
 const read=id=>state().heroes?.[id]
 const valid=x=>Number.isInteger(x)&&x>=0&&x<108+rare.length
 const describe=x=>x>=108?rare[x-108]:triggers[Math.floor(x/9)]+' · '+effects[x%9]
 const tint=c=>c.color==='red'||['♥','♦'].includes(c.suit)
 const slash=d=>d?.eff==='slash'||d?.eff?.endsWith('_slash')
 function earn(i,target=PROFILE){
  if(window.__wssCanWrite81?.()===false||Credit89.stale)return ''
  const s=state(),day=getTodayKey(),bit=1<<i,used=s.day===day?s.used|0:0
  if(used&bit)return ''
  target.seals96={...s,used:used|bit,day,stock:(s.stock||0)+1}
  if(target===PROFILE)saveProfile();return '武将印材 +1'
 }
 function bind(g){
  if(!Cross96.eligible(g))return
  const p=g.players[0],id=p.hero.id,x=read(id)?.active
  if(!valid(x)||!p.isHuman)return
  g.seal96={id,x};addLog('武将战印 · '+describe(x),'text-amber-200')
 }
 const owner=p=>G?.seal96&&G.players[0]===p&&p.hero.id===G.seal96.id
 function fire(p,kind,card){
  if(!owner(p)||G.over||G.seal96.done||p.hp<=0||!p.alive)return
  const s=G.seal96,t=Math.floor(s.x/9),d=card&&CARD_MAP[card.id]
  const active=kind==='turn'?[true,p.hp<p.maxHp,p.shield>0,p.hand.length<=3][t]||t===11&&G.round>=2:
    kind==='card'?!![card.suit==='♥'||card.suit==='♦',card.suit==='♠'||card.suit==='♣',slash(d),['trick','tactic'].includes(d?.cat),d?.cat==='equip'][t-4]:
    kind==='hurt'?t===9:kind==='order'&&t===10
  if(s.x>=108){if(![kind==='turn',kind==='order',kind==='card'&&tint(card),kind==='turn',kind==='card'&&!tint(card),kind==='turn'&&p.hand.length<=3,kind==='card'&&d?.cat==='equip',kind==='recast'][s.x-108])return}else if(!active)return
  s.done=true
  const draw=()=>drawCards(p,1)
  switch(s.x>=108?s.x:s.x%9){
   case 108:case 114:{
    const src=s.x===108?G.deck:G.discard
    let j=src.length-1;while(j>=0&&CARD_MAP[src[j].id]?.cat!==(s.x===108?'trick':'basic'))j--
    if(j>=0)p.hand.push(src.splice(j,1)[0]);else draw()
    break
   }
   case 109:if(p.stratBoostNext)draw();else p.stratBoostNext=true;break
   case 110:p.tempRangeBonus=(p.tempRangeBonus||0)+2;break
   case 111:addLog('窥天 · '+G.deck.slice(-3).reverse().map(c=>CARD_MAP[c.id]?.name).join('、'));draw();break
   case 112:p.nextSlashUnblockable=true;break
   case 113:drawCards(p,2);break
   case 115:p.recastUsed=false;break
   case 0:draw();break
   case 1:if(p.shield<p.maxHp)p.shield++;else draw();break
   case 2:if(p.strat<p.maxStrat)addStrat(p,2);else draw();break
   case 3:s.cap=1;break
   case 4:s.guard=true;break
   case 5:case 6:{
    const n=p.hand.length;for(let j=G.deck.length-1;j>=0;j--){const def=CARD_MAP[G.deck[j].id];if(s.x%9===5?slash(def):def?.cat==='equip'){p.hand.push(G.deck.splice(j,1)[0]);break}}if(p.hand.length===n)draw()
    break
   }
   case 7:if(p.delayed.length)G.discard.push(p.delayed.shift());else draw();break
   case 8:if(p.hp<p.maxHp)healPlayerWithOverflow(p,1);else draw()
  }
  addLog('战印发动 · '+describe(s.x),'text-amber-200');spawnFloat(p.idx,'战印发动','text-amber-200')
 }
 function guard(p,n){
  if(!owner(p)||!G.seal96.guard||n<=0)return n
  G.seal96.guard=false;addLog('战印护身 · 抵消 1 点伤害');spawnFloat(p.idx,'护身 −1','text-amber-200');return n-1
 }
 const dlg=document.createElement('dialog');dlg.id='seal96';document.body.append(dlg)
 const el=q=>dlg.querySelector(q)
 function open(item=null,selected=null){
  const ownerProfile=PROFILE,heroes=ALL_HEROES.filter(h=>PROFILE.unlockedIds.includes(h.id))
  if(!heroes.length)return
  const allowed=()=>ownerProfile===PROFILE&&!Credit89.stale&&window.__wssCanWrite81?.()!==false
  let id=heroes.find(h=>h.id===(selected??PROFILE.showcaseHeroId))?.id??heroes[0].id
  dlg.innerHTML='<header>武将战印 <button id="end96">返回 ×</button></header><p>仅单机常规单挑、五人、八人局。每将可收藏多枚，装备一枚，每局触发一次。换装下局生效。</p><input placeholder="武将名或性别" aria-label="搜索武将"><select id="hero96" aria-label="选择武将"></select><article><img alt=""><div></div></article><select id="recipe96" aria-label="已收藏与专属配方"></select><label>触发时机<select id="if96"></select></label><label>战印效果<select id="then96"></select></label><p id="result96"></p><button id="forge96"></button><button id="off96">卸下</button><p id="msg96" role="status"></p><small>各模式每日首次达成联征条件、完成活动可得印材。行囊中礼盒、印信、材料等也可直接炼成一枚战印。已经学会的配方免费切换。</small>'
  const who=el('#hero96'),a=el('#if96'),b=el('#then96'),msg=el('#msg96')
  triggers.forEach((x,i)=>a.add(new Option(x,i)));effects.forEach((x,i)=>b.add(new Option(x,i)))
  const recipe=el('#recipe96'),code=()=>+recipe.value>=108?+recipe.value:+a.value*9+ +b.value
  const known=()=>read(id)?.list?.includes(code())
  function paint(reset=false){
   const h=heroes.find(h=>h.id===id),x=read(id)?.active,stock=state().stock||0
   if(reset){
    recipe.replaceChildren(new Option('自由组合 · 108 种配方',-1))
    const list=read(id)?.list||[]
    if(item&&!list.includes(special(item)))recipe.add(new Option('本件专属 · '+rare[special(item)-108],special(item)))
    for(const j of list)if(valid(j))recipe.add(new Option('已学 · '+describe(j),j))
    recipe.value=item?special(item):valid(x)?x:-1
    if(item&&!valid(+recipe.value))recipe.value=-1
    if(valid(x)&&x<108){a.value=Math.floor(x/9);b.value=x%9}
   }
   for(const opt of [a,b])opt.parentElement.hidden=+recipe.value>=108
   el('article img').src=getHeroPortrait(h)
   el('article div').textContent=h.n+'　'+(valid(x)?describe(x):'未装备')
   el('#result96').textContent='拟装备　'+describe(code())+'　｜　印材 '+stock
   const button=el('#forge96')
   button.textContent=known()?'免费装备':item?'消耗 '+item.name+' ×1 铸印并装备':'消耗 1 印材铸印并装备'
   button.disabled=!who.value||x===code()||(!known()&&!(item?PROFILE.bag?.items?.[item.id]>0:stock>0))
   el('#off96').disabled=!valid(x)
  }
  function filter(){
   const q=el('input').value.trim(),list=heroes.filter(h=>WssHeroQuery.match(h,q,q=>(h.n.includes(q)||String(h.id)===q)))
   who.replaceChildren(...list.map(h=>new Option(h.n,h.id)))
   if(!list.length){msg.textContent='没有匹配的已拥有武将';el('#forge96').disabled=el('#off96').disabled=true;return}
   if(!list.some(h=>h.id===id))id=list[0].id
   who.value=id;msg.textContent='';paint(true)
  }
  function equip(off){
   if(!allowed()||!who.value||!PROFILE.unlockedIds.includes(id))return
   const s=state(),next={...s,heroes:{...s.heroes}},v=next.heroes[id]={...read(id)},patch={seals96:next}
   if(!off&&!known()){
    if(item){
     if(window.Treasury113?.locked(item.id)){msg.textContent='这件道具已保护，请先在行囊解锁';return}
     if(!can(item)||code()>=108&&code()!==special(item)||!(PROFILE.bag?.items?.[item.id]>0)||!confirm('消耗「'+item.name+'」1 件铸成战印？不会同时获得原道具奖励。'))return
     patch.bag=Gifts813.bagWith({[item.id]:-1});if(!patch.bag.items[item.id])delete patch.bag.items[item.id]
    }else if(s.stock>0&&code()<108)next.stock--
    else return
    v.list=[...(v.list||[]),code()]
   }
   v.active=off?null:code()
   if(!W81.persist(patch)){msg.textContent='未保存，请重试';return}
   msg.textContent=off?'已卸下':'已装备，下局生效';if(!off)item=null;paint(true)
  }
  el('input').oninput=filter;who.onchange=()=>{id=Number(who.value);msg.textContent='';paint(true)}
  recipe.onchange=()=>{const n=+recipe.value;if(n>=0&&n<108){a.value=Math.floor(n/9);b.value=n%9}msg.textContent='';paint()};a.onchange=b.onchange=()=>{recipe.value=-1;msg.textContent='';paint()}
  el('#forge96').onclick=()=>equip(false);el('#off96').onclick=()=>equip(true);el('#end96').onclick=()=>dlg.close()
  filter();dlg.showModal()
 }
 return {earn,open,can,bind,fire,guard,recipes:()=>rare.map((text,i)=>({id:108+i,name:text.split(' · ')[0]})),cap:p=>owner(p)?G.seal96.cap||0:0}
})();
