// V82.1 • 会员存档按账号、自然日及权益类型分开记账。普通玩法和扑克馆不互读等级。
const Court821=(()=>{
  'use strict';
  const poker=[
    {key:'pokerV',name:'牌馆 VIP',tone:'#83f5d2',gpu:0,hands:3,coin:12,renown:10,quality:'epic',box:'史诗',theme:'青玉'},
    {key:'pokerS',name:'牌馆 SVIP',tone:'#ffdf9e',gpu:0,hands:5,coin:24,renown:20,quality:'legendary',box:'传说',theme:'金鹤'}
  ];
  // 只统计桌规本身。每次结算另有武将和阵营两份副本，不能累加。
  function gate(key,days){
    if(!['vip','svip','pokerV','pokerS'].includes(key))return null;
    const plan=DiamondShop.club(key,days);
    if(!plan||!Number.isSafeInteger(plan.gems)||plan.gems<1||!Number.isSafeInteger(plan.wins)||plan.wins<1)return null;
    const cards=key.startsWith('poker');
    let won;
    if(cards){
      const t=PokerWardrobe.data(PROFILE.pavilion67?.stats,Poker67.list);
      won=t.sum(t.entries,'won')
    }else won=DiamondShop.wins();
    if(!Number.isSafeInteger(won)||won<0)won=0;
    const ok=won>=plan.wins;
    return {gems:plan.gems,ok,text:(cards?'扑克胜场':'有效胜场')+' '+won+' / '+plan.wins+(ok?' · 可订阅':' · 还差 '+(plan.wins-won)+' 胜')}
  }
  const day=()=>Math.floor(Date.parse(getTodayKey())/86400000);
  function live(k,d=day()){
    const a=PROFILE.club82?.[k];
    return !!(a&&a.start<=d&&a.end>=d);
  }
  function tier(){
    const d=day();
    return (live('vip',d)?1:0)+(live('svip',d)?2:0);
  }
  function tag(t){return ['','VIP','SVIP','VIP + SVIP'][t]}
  function plus(v,p=tier()*10){return Math.min(Number.MAX_VALUE,v+Math.round(v*p/100))}
  // 旧订阅按原有效期升级，补齐已结算天数的差额和每份仍在有效期内的月订阅礼。
  function upgrade(a,p,d){
    if(!p.extra||a.v821||!Number.isSafeInteger(a.end)||!Number.isSafeInteger(a.start)||a.end<d||a.start>d)return 0;
    const elapsed=Math.max(0,Math.min(a.paid,d)-a.start+1);
    a.v821=true;
    return elapsed*p.extra+(p.welcome||0)*Math.ceil((a.end-d+1)/30);
  }
  function chest(patch,q){
    if(!window.WSS_ITEMS)return false;
    const id=WSS_ITEMS.pickRandomId(q,'chest');
    if(!id)return false;
    const base=patch.bag||PROFILE.bag,items={...base?.items};
    items[id]=(items[id]||0)+1;patch.bag={...base,items};
    return true;
  }
  function battle(won){
    const n=G.isTutorial||G.journeySurrender?0:tier(),k=getTodayKey();
    const first={...PROFILE.victory821};
    let cards=0;
    if(n&&won&&G.mode!=='hotseat'&&!G.custom81&&!PROFILE.adminMode){
      for(const [key,qty] of [['vip',1],['svip',2]]){
        if(live(key)&&(!first[key]||first[key]<k)){first[key]=k;cards+=qty}
      }
      if(cards){
        PROFILE.victory821=first;
        PROFILE.bag=Club82.bag(cards);
        document.getElementById('stage-bag-dot')?.classList.remove('hidden');
      }
    }
    return {pct:n*20,line:n?'<div class="battle821">'+tag(n)+' · 元宝、声望、经验 +'+n*20+'%'+(cards?'　首胜 RTX 5090 +'+cards:'')+'</div>':''};
  }
  function pokerRank(){return live('pokerS')?'SVIP':live('pokerV')?'VIP':''}
  function table(){
    const rank=pokerRank(),choice=PROFILE.felt821;
    if(!rank||choice==='off')return '';
    return choice==='jade'||rank==='VIP'?'jade':'crane';
  }
  function tally(key){
    const a=PROFILE.pokerDay821?.[key];
    return a?.date===getTodayKey()?a:{date:getTodayKey(),n:0,win:false};
  }
  // 和战绩一起写入。关闭、认输或重复渲染不给奖励。
  function score(data,result,complete,round85){
    const patch={pavilion67:{...PROFILE.pavilion67,...data}};
    let gold=0,rep=0,boxes=[];
    if(complete)for(const p of poker){
      if(!live(p.key))continue;
      const a={...tally(p.key)};
      if(a.n<p.hands){a.n++;gold+=p.coin;rep+=p.renown}
      if(result>0&&!a.win&&chest(patch,p.quality)){a.win=true;boxes.push(p.box+'宝箱')}
      patch.pokerDay821={...(patch.pokerDay821||PROFILE.pokerDay821),[p.key]:a};
    }
    if(gold){
      patch.yuanbao=(PROFILE.yuanbao||0)+gold;
      patch.reputation=(PROFILE.reputation||0)+rep;
      patch.reputationTotalEarned=(PROFILE.reputationTotalEarned||0)+rep;
    }
    if(round85){patch.honor85=round85.db;patch.yuanbao=Math.max(0,(PROFILE.yuanbao||0)+gold+round85.amount)}
    const order86=complete&&result>0?[Seals86.roll(1,.25,patch),Draw89.roll(patch,1,.35)].filter(Boolean).join('、'):'';
    if(!W81.persist(patch))return '存储空间不足，本局战绩和奖励未保存';
    if(boxes.length)document.getElementById('stage-bag-dot')?.classList.remove('hidden');
    return [round85?.line,order86,gold?'会籍元宝 +'+gold+' · 声望 +'+rep:'',boxes.length?'首胜 '+boxes.join('、'):''].filter(Boolean).join('　');
  }
  function deckOptions(){
    if(!pokerRank())return '';
    return '<div class="felt821"><b>我的牌桌</b>'+[['off','原桌'],['jade','青玉'],['crane','金鹤']].map(([key,name])=>
      '<button data-felt="'+key+'" aria-pressed="'+((table()||'off')===key)+'" '+(key==='crane'&&!live('pokerS')?'disabled':'')+'>'+name+'</button>').join('')+'</div>';
  }
  function cover(tab){
    if(tab==='cards')return '';
    const club=tab==='poker',t=club?tag((live('pokerV')?1:0)+(live('pokerS')?2:0)):tag(tier());
    return '<div class="silk821 '+(club?'crane821':'')+'"><div><small>'+(club?'群英扑克馆':'万界狂想曲')+'</small><h3>'+(club?'牌馆会籍':'天机会员')+'</h3><b>'+(t?'已开通 '+t:club?'公平桌和将魂桌胜场均计入':'按钻石阁有效胜场开放订阅')+'</b></div></div>'+(club?deckOptions():'');
  }
  function perks(p){
    if(p.hands){
      const a=tally(p.key),on=live(p.key);
      return '<b>每日前 '+p.hands+' 局 · 每局 '+p.coin+' 元宝、'+p.renown+' 声望</b><p>每日首胜送'+p.box+'宝箱，享'+(p.key==='pokerS'?'青玉、金鹤':'青玉')+'桌布和专属席位光效。</p>'+
        (on?'<div class="progress821">今日 '+a.n+' / '+p.hands+' 局　首胜'+(a.win?'已领':'待达成')+'</div>':'');
    }
    if(!p.extra)return '';
    const t=p.extra,a=PROFILE.club82?.[p.key];
    const today=live(p.key)?'<div class="progress821">'+(a.paid>=day()?'赠卡已发':'赠卡待发')+'　'+(a.boxDay>=day()?'签到已领':'今日未签')+'　'+(PROFILE.victory821?.[p.key]===getTodayKey()?'首胜已领':'等待首胜')+'</div>':'';
    return '<b>'+(p.welcome?'30 天共 150 抽':'7 天 14 抽 · 30 天 60 抽')+'</b>'+
      '<div class="perks821">'+(p.welcome?'<span>每次订阅即领 30 张，另每日 4 张</span>':'<span>每日 2 张 RTX 5090，漏登可补发</span>')+
      '<span>每日签到另送'+p.box+'宝箱</span><span>标准首胜每日再领 RTX 5090 × '+t+'</span>'+
      '<span>对局元宝、声望、经验 +'+t*20+'%</span><span>功勋元宝和经验、兴建声望 +'+t*10+'%</span>'+
      '<span>活动闯关积分和元宝 +'+t*10+'%</span></div>'+today;
  }
  function terms(p){
    if(p.hands)return '每日前 '+p.hands+' 局完整牌局每局 '+p.coin+' 元宝、'+p.renown+' 声望，每日首胜另得'+p.box+'宝箱。独立牌馆会籍，离桌不计。';
    return (p.welcome?'即时赠送 30 张。':'')+'每日 '+p.gpu+' 张 RTX 5090，签到另得 '+Club82.describe(p)+(p.box?'与'+p.box+'宝箱':'')+'。';
  }
  function foot(tab){
    const intro=tab==='poker'?'牌馆 VIP 和 SVIP 各自结算，可叠加。公平、将魂、独玩正常完局都算，中途离桌不算。会籍不改变牌序、技能、战绩或藏品解锁条件。':
      tab==='passes'?'VIP 和 SVIP 可叠加，百分比相加后四舍五入。对局加成不含教学、投降。首胜限标准牌堆，排除同屏与管理模式。活动加成限有奖励的闯关。会员均有徽章和招募光效。':
      '两种卡可与会员叠加。';
    const payment=tab==='cards'?'':' 开通和续期均需达到胜场要求，并支付钻石及游戏内额度。钻石不能用元宝或额度抵扣。已有会籍按原有效期保留。';
    return '<p class="fine821">'+intro+payment+(tab==='poker'?'':' 订阅赠卡离线可补，签到奖励限当天。')+' 购买当日计入有效期，按本地自然日结算。续期延长时间，当日权益只发一次，到期不自动扣费。</p>';
  }
  return {poker,gate,upgrade,live,tag,plus,tier,battle,chest,pokerRank,table,score,cover,perks,terms,foot};
})();
