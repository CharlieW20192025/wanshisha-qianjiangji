// 万象随礼。保留原目录编号，互动道具追加在 RTX 5090 之后。
const Loot822=(()=>{
  'use strict';
  const keys=['egg','flower','cappuccino','tomato','wine','firework'];
  const names=['黄金蛋','玫瑰花束','卡布奇诺','西红柿','琼浆玉液','庆典烟花'];
  const cats=['chest','token','shard','key','talisman','voucher','relic','material'];
  const tiers=['fine','rare','epic','legendary','mythic','prestige'];
  const roll=n=>Math.floor(Math.random()*n);
  function shuffle(a){
    for(let i=a.length-1;i>0;--i){
      const j=roll(i+1);
      [a[i],a[j]]=[a[j],a[i]];
    }
    return a;
  }
  function prop(i){
    const key=keys[i],p=SOCIAL_PROPS[key],r=WSS_ITEMS.RARITIES[p.cost>=3800?3:p.cost>=2000?2:1];
    return {id:Club82.id+i+1,cat:'social',catName:'互动道具',name:names[i],era:'雅集',q:r.id,qName:r.name,qColor:r.color,
      icon:p.emoji,source:'天机阁 · 互动赠礼',verb:p.name,sell:0,desc:'对局中选择目标，打开互动面板使用「'+p.name+'」。每次优先消耗 1 件，库存用完后直购原价 '+p.cost+' 元宝，周四共享额度内随机减 10% 至 66%。'};
  }
  function sprite(sheet,i){
    return '<span class="art822" aria-hidden="true" style="background-image:url(ink/atlas822-'+sheet+'.webp);background-position:'+i%4*100/3+'% '+Math.floor(i/4)*100/3+'%"></span>';
  }
  function art(it){
    if(it.cat==='wonder')return Relics891.icon(it.relic891);
    if(it.cat==='revive')return '<span class="life89">復</span>';
    if(it.cat==='order')return '<span class="art822 badge86 '+(it.id===Seals86.id(0)?'pick':'swap')+'" role="img" aria-label="'+it.name+'"></span>';
    if(it.cat==='gpu')return Draw89.art(it.lite89??Draw89.premium);
    if(it.cat==='social')return sprite('B',it.id-Club82.id-1);
    const k=it.id-Gifts813.base-1;
    if(k>=0)return k<10?sprite('B',k+6):k<26?sprite('C',k-10):sprite('D',k-26);
    return AtlasBag113.art(it);
  }
  // 只存编号。第一次抽取时按原目录的品质规则分桶，避免创建上万件完整道具。
  let pools;
  function catalog(){
    if(!pools){
      pools=cats.map(()=>tiers.map(()=>[]));
      for(let id=1;id<=WSS_ITEMS.BASE;id++){
        const c=Math.floor((id-1)/40)%cats.length;
        pools[c][tiers.indexOf(WSS_ITEMS.quality822(id))].push(id);
      }
    }
    return pools;
  }
  // 百工行囊沿用原编号。十连打乱整套配额，单抽/尾抽独立抽取同一套配额的一格。
  const classes=[0,1,2,3,4,5,6,7];
  const group=()=>[...classes,roll(8),roll(8)];
  const drawOne=a=>a[roll(a.length)];
  const lineup=(a,whole)=>whole?shuffle(a.slice()):[drawOne(a)];
  const lives=()=>Relics891.base()-1;
  const focus=s=>classes.includes(s?.focus132)?s.focus132:7;
  const targetCount=c=>c===7?3:c===2?2:1;
  const configs=[
    {first:[0,0,0,0,0,0,0,1,1,1]},
    {first:[0,0,1,1,1,1,1,2,2,3],other:[0,0,0,0,0,1,1,1,1,2],
     support:['seal','life','order','social','social','gift','gift','gift','gift','gift']},
    {first:[2,2,2,2,2,2,2,3,3,4],other:[1,1,1,1,1,1,2,2,2,3],
     support:['road','wonder','pick','swap','life','social','gift','gift','gift','gift']},
    {support:['pick','swap','social','social','wonder','life','ticket','','','']}
  ];
  function bonuses(i,whole){
    const social=shuffle(keys.map((_,k)=>Club82.id+1+k)),r=Relics891.base();
    return lineup(configs[i].support,whole).map(k=>{
      switch(k){
        case 'social':return social.pop();
        case 'order':return Seals86.id(roll(2));
        case 'pick':return Seals86.id(0);
        case 'swap':return Seals86.id(1);
        case 'seal':return r+8+roll(4);
        case 'road':return r+roll(8);
        case 'wonder':return r+12+roll(3);
        case 'life':return lives();
        case 'ticket':{const v=roll(100);return Draw89.item(v<59?0:v<88?1:2).id}
        default:return 0
      }
    });
  }
  // 预先分配每个完整十连，尾数单抽各自独立，既不改变保底，也不改背包。
  function provisions132(i,count,state){
    const cfg=configs[i],f=focus(state),rows=[];
    const regular=Gifts813.items.filter(h=>h.ranges&&tiers.indexOf(h.q)>=0&&tiers.indexOf(h.q)<=i).map(h=>h.id);
    const gift=()=>drawOne(regular);
    const item=(c,q)=>drawOne(catalog()[c][q]);
    for(let start=0;start<count;){
      const ten=count-start>=10,n=ten?10:1;
      const main=lineup(cfg.first,ten);
      const c1=i===1?null:lineup(group(),ten);
      const c2=i?lineup(group(),ten):null,q2=i?lineup(cfg.other,ten):null;
      const c3=i===2?lineup(group(),ten):null,q3=i===2?lineup(cfg.other,ten):null;
      const bonus=i?bonuses(i,ten):null;
      for(let j=0;j<n;j++){
        const row=[[item(i===1?f:c1[j],main[j]),i===1?targetCount(f):1]];
        if(!i){
          if(roll(2))row.push([gift(),1]);
          const seal=Relics891.draw(0);if(seal)row.push([seal,1])
        }else{
          row.push([item(c2[j],q2[j]),1]);
          if(i===2)row.push([item(c3[j],q3[j]),1]);
          row.push([bonus[j]||gift(),1])
        }
        rows.push(row)
      }
      start+=n;
    }
    return (j,completed,add)=>{
      for(const [id,n] of rows[j])add(id,n);
      if(completed)for(let k=0;k<3;k++)add(gift(),1)
    };
  }
  // 5090 保留原主奖档和八类随礼，四种旧加赠均进入新的十连配额。
  function batch(count){
    if(count===128||count===100||count===640){
      const tens=Math.floor(count/10),split=tens*10;
      const groups=Array.from({length:tens+count%10},(_,i)=>batch(i<tens?10:1));
      return (i,p,loot)=>i<split?groups[Math.floor(i/10)](i%10,p,loot):groups[tens+i-split](0,p,loot)
    }
    const plan=count===10?shuffle([...classes,roll(8),-1]):[roll(10)?roll(8):-1];
    const extra=bonuses(3,count===10),seen=new Set();
    return (index,p,loot)=>{
      const c=plan[index],rank=Gifts813.rank(p);
      let result;
      if(c<0)result=Gifts813.roll(p,loot);
      else{
        const pool=catalog()[c][rank],pos=roll(pool.length);
        const id=seen.has(pool[pos])?pool[(pos+1+roll(pool.length-1))%pool.length]:pool[pos];
        seen.add(id);
        const [lo,hi]=Gifts813.quantities[rank],n=lo+roll(hi-lo+1);
        loot[id]=(loot[id]||0)+n;
        result={item:WSS_ITEMS.get(id),n};
      }
      if(extra[index]){
        result.extra=extra[index];
        loot[result.extra]=(loot[result.extra]||0)+1
      }
      return result;
    };
  }
  function updateProps(){
    for(const el of document.querySelectorAll('#props-grid [data-prop]')){
      const key=el.dataset.prop,it=prop(keys.indexOf(key)),n=PROFILE.bag?.items?.[it.id]||0;
      el.firstElementChild.innerHTML=art(it);
      el.lastElementChild.innerHTML=n?'优先使用 · 库存 ×'+n:Thursday86.show(SOCIAL_PROPS[key].cost,'元宝');
      el.lastElementChild.style.color=n?'#81f4de':'#ffda80';
    }
  }
  function spend(key){
    const i=keys.indexOf(key);
    if(i<0)return false;
    const id=Club82.id+1+i,p=SOCIAL_PROPS[key],patch={};
    if(PROFILE.bag?.items?.[id]>0){
      patch.bag=Gifts813.bagWith({[id]:-1});
      if(!patch.bag.items[id])delete patch.bag.items[id];
    }else{
      const fee=Thursday86.price(p.cost);
      if(PROFILE.yuanbao<fee){showToast('元宝不足！'+p.name+'需要 '+fee+' 元宝');return false}
      if(!confirm(p.name+'库存不足，直购使用需 '+fee+' 元宝，剩余 '+(PROFILE.yuanbao-fee)+' 元宝。确认使用？'))return false;
      if(fee!==Thursday86.price(p.cost)){updateProps();return false}
      Object.assign(patch,Thursday86.charge());patch.yuanbao=PROFILE.yuanbao-fee
    }
    if(!W81.persist(patch)){showToast('保存失败，未消耗道具或元宝');return false}
    return true;
  }
  return {keys,prop,art,sprite,batch,updateProps,spend,focus,targetCount,provisions132};
})();


// 掌印控制台 · 只修改当前本地存档，独立于全将体验开关。
const Admin822=(()=>{
  const $=id=>document.getElementById(id);
  let owner,bound=false,lookup;
  const stock=id=>PROFILE.bag?.items?.[id]||0;
  const note=text=>$('admMessage822').textContent=text;
  function search(){
    const q=$('admQuery822').value.trim().toLowerCase(),list=$('admItem822');
    const ids=[];
    if(!q)ids.push(Seals86.id(1)+4,...[0,1,2].map(i=>Draw89.item(i).id),Seals86.id(0),Seals86.id(1),Club82.id,...Loot822.keys.map((_,i)=>Club82.id+i+1),...Gifts813.items.map(t=>t.id));
    else if(/^\d+$/.test(q)){if(WSS_ITEMS.get(q))ids.push(Number(q))}
    else{
      if(!lookup){
        lookup=[''];
        for(let id=1;id<=WSS_ITEMS.TOTAL;id++){
          const t=WSS_ITEMS.get(id);
          lookup.push([t.name,t.catName,t.qName].join(' ').toLowerCase());
        }
      }
      for(let i=1;i<lookup.length;i++)if(lookup[i].includes(q))ids.push(i);
    }
    list.replaceChildren(...ids.map(i=>new Option('#'+i+' '+WSS_ITEMS.get(i).name,i)));
    if(!ids.length)list.add(new Option('未找到道具',''));
    preview();
  }
  function preview(){
    const it=WSS_ITEMS.get($('admItem822').value);
    $('admPreview822').innerHTML=it?Loot822.art(it)+'<div>'+it.qName+' · '+it.name+'<br>库存 '+stock(it.id).toLocaleString()+'</div>':'输入道具名称或编号';
  }
  function refresh(){
    preview();
    const flags=PROFILE.cheat822||{};
    for(const el of document.querySelectorAll('[data-flag822]'))el.checked=!!flags[el.dataset.flag822];
    $('admCount822').textContent='钻石 '+(PROFILE.diamonds||0).toLocaleString()+'　RTX 5090 '+Club82.count().toLocaleString()+'　今日已抽 '+(PROFILE.gachaUsedToday||0);
    const key=$('admPlan822').value,a=PROFILE.club82?.[key];
    $('admEnd822').textContent=Court821.live(key)?'有效至 '+Club82.date(a.end):'未开通';
  }
  function act(action){
    if(owner!==PROFILE||gachaBusy||Scroll821.busy()){note('请重开掌印面板后操作');return}
    const patch={};
    let msg='已保存',n=Number($('admQty822').value);
    function give(id){
      const qty=action.endsWith('Set')?n:stock(id)+n;
      if(!Number.isSafeInteger(qty))throw Error('数值超出存档可精确表示的范围');
      const bag=patch.bag||=Gifts813.bagWith({});
      if(qty)bag.items[id]=qty;else delete bag.items[id];
    }
    try{
      if(action==='flags'){
        patch.cheat822=Object.fromEntries([...document.querySelectorAll('[data-flag822]')].map(e=>[e.dataset.flag822,e.checked]));
      }else if(action==='reset'){
        patch.buy82={day:getTodayKey(),qty:0};patch.gachaUsedToday=0;
        msg='今日购买与抽取计数已清零';
      }else if(action==='join'||action==='end'){
        const p=Club82.plans.find(p=>p.key===$('admPlan822').value);
        if(action==='join'){
          const days=Number($('admDays822').value);
          const end=Math.max(Club82.today()-1,PROFILE.club82?.[p.key]?.end||0)+days;
          if(!Number.isSafeInteger(days)||days<1||end>=Club82.today()+360)throw Error('每份会籍最多保留 360 天');
          const {cards}=Club82.benefits(patch,{p,days});
          msg=p.name+' 已延长 '+days+' 天'+(cards?' · RTX 5090 +'+cards:'');
        }else{
          patch.club82={...PROFILE.club82};delete patch.club82[p.key];msg=p.name+' 已关闭';
        }
      }else{
        if(!$('admQty822').value.trim()||!Number.isSafeInteger(n)||n<0)throw Error('请输入可精确保存的非负整数');
        if(action.startsWith('gem')){
          patch.diamonds=action==='gemSet'?n:(PROFILE.diamonds||0)+n;
          if(!Number.isSafeInteger(patch.diamonds))throw Error('余额超出存档可精确表示的范围');
          patch.source81='掌印调整';
        }else if(action==='social'||action==='all'){
          const social=action==='social';
          for(let id=social?Club82.id+1:1;id<=(social?Club82.id+Loot822.keys.length:WSS_ITEMS.BASE);id++)give(id);
          msg=(social?'六种互动道具':'全部活动道具')+' 各增加 '+n;
        }else{
          const id=action.startsWith('gpu')?Club82.id:Number($('admItem822').value);
          if(!WSS_ITEMS.get(id))throw Error('请先选择道具');
          give(id);msg=WSS_ITEMS.get(id).name+' 库存 '+(patch.bag.items[id]||0);
        }
      }
      if(!W81.persist(patch))throw Error('存档未写入，修改已取消');
      renderGachaView();note(msg);
    }catch(e){note(e.message)}
    refresh();
  }
  function open(){
    owner=PROFILE;
    if(!bound){
      const panel=$('admpanel-loot');
      panel.innerHTML=`<div id="admCount822"></div><output id="admMessage822" aria-live="polite"></output>
      <section><h4>天机阁 · 独立开关</h4>
        <label><input type="checkbox" data-flag822="unlimited"> 解除每日元宝购买上限</label>
        <label><input type="checkbox" data-flag822="free"> 抽奖不消耗 RTX 5090</label>
        <label><input type="checkbox" data-flag822="hero"> 每抽必出将</label>
        <button data-do822="reset">清零今日购买与抽取次数</button>
      </section>
      <section><h4>资源与行囊 · 共用数量</h4>
        <input type="number" inputmode="numeric" id="admQty822" aria-label="发放数量" value="100">
        <div><button data-do822="gemAdd">增加钻石</button><button data-do822="gemSet">设定钻石</button></div>
        <div><button data-do822="gpuAdd">增加 RTX 5090</button><button data-do822="gpuSet">设定 RTX 5090</button></div>
        <input id="admQuery822" type="search" aria-label="查找道具" placeholder="输入编号、名称、类型或品质">
        <select id="admItem822" aria-label="道具"></select><aside id="admPreview822"></aside>
        <div><button data-do822="itemAdd">增加所选</button><button data-do822="itemSet">设定所选</button></div>
        <div><button data-do822="social">发全套互动</button><button data-do822="all">发全部活动道具</button></div>
      </section>
      <section><h4>会员与周月卡 · 免费开通</h4><select id="admPlan822" aria-label="权益类型"></select>
        <small id="admEnd822"></small><label>天数 <input id="admDays822" type="number" inputmode="numeric" value="30"></label>
        <div><button data-do822="join">开通或续期</button><button data-do822="end">关闭所选</button></div>
      </section>`;
      for(const p of Club82.plans)$('admPlan822').add(new Option(p.name,p.key));
      $('admPlan822').onchange=refresh;
      $('admQuery822').oninput=search;
      $('admItem822').onchange=preview;
      panel.onclick=e=>{if(e.target.dataset.do822)act(e.target.dataset.do822)};
      panel.onchange=e=>{if(e.target.dataset.flag822)act('flags')};
      bound=true;
    }
    $('admQuery822').value='';search();refresh();note('独立开关仅对当前存档生效');
  }
  return {open};
})();

// 军令沿用行囊编号。批量结算可传入待写入的 patch，发奖与领取标记一起保存。
const Seals86=(()=>{
 const id=i=>Club82.id+Loot822.keys.length+1+i;
 const pack=(pick=1,swap=1)=>({[id(0)]:pick,[id(1)]:swap});
 const qty=i=>Math.max(0,Math.trunc(PROFILE.bag?.items?.[id(i)])||0);
 function item(i){
  const r=WSS_ITEMS.RARITIES[i?1:2];
  return {id:id(i),cat:'order',catName:'通用军令',name:i?'换将卡':'点将卡',era:'点将台',q:r.id,qName:r.name,qColor:r.color,sell:0,icon:i?'↻':'令',source:'邮箱、抽奖、签到、任务、活动、功勋、胜局和开箱',verb:'前往点将台',desc:i?'保留身份，刷新战前候选或更换国战副将。换将成功消耗 1 张。':'在常规战局指定一名已拥有且未封禁的主将。确认出战消耗 1 张。'}
 }
 function give(pick,swap,patch=PROFILE){
  const base=patch.bag||PROFILE.bag,items={...base?.items};
  const labels=[];
  for(const [i,n] of [pick,swap].entries())if(n){
   items[id(i)]=(items[id(i)]||0)+n;
   labels.push((i?'换将卡':'点将卡')+' ×'+n)
  }
  if(labels.length)patch.bag={...base,items};
  return labels.join('、')
 }
 function roll(count=1,chance=1,patch=PROFILE){
  let pick=0,swap=0;
  for(let j=0;j<count;j++)if(Math.random()<chance){if(Math.random()<.35)pick++;else swap++}
  return give(pick,swap,patch)
 }
 function starter(){
  if(PROFILE.started86)return;
  give(3,6);PROFILE.started86=true
 }
 return {id,pack,qty,item,give,roll,starter}
})();


// 基础消耗品按本地自然日计价。订阅、招募武将和外观不经过此处。
const Thursday86=(()=>{
 const cap=100,active=()=>new Date().getDay()===4;
 // 按本地日期生成同一周四的抽签结果。10 至 66 每档权重依次为 57 至 1。
 function draw(day){
  let x=Number(day.replaceAll('-',''));
  x=Math.imul(x^(x>>>16),0x7feb352d);
  x=Math.imul(x^(x>>>15),0x846ca68b);
  let ticket=((x^(x>>>16))>>>0)%1653;
  for(let off=10;off<=66;off++){
   ticket-=67-off;if(ticket<0)return off
  }
 }
 const rate=()=>active()?draw(getTodayKey()):0;
 const used=p=>p?.day===getTodayKey()?Math.min(cap,Math.max(0,Math.trunc(+p.used)||0)):0;
 const left=()=>active()?cap-used(PROFILE.thurs86):0;
 function units(n=1,whole=false,raw=0){
  const room=left(),take=whole&&room<n?0:Math.min(room,n);
  if(!take||raw&&Math.max(1,Math.round(raw*(100*n-rate()*take)/(100*n)))===raw)return 0;
  return take
 }
 const price=(raw,n=1,whole=false)=>Math.max(1,Math.round(raw*(100*n-rate()*units(n,whole))/(100*n)));
 const fmt=n=>n.toLocaleString('zh-CN');
 const show=(base,unit,n=1,whole=false)=>price(base,n,whole)<base?'<del>'+fmt(base)+'</del> '+fmt(price(base,n,whole))+' '+unit:fmt(base)+' '+unit;
 const tag=()=>!active()?'疯狂星期四 · 随机减 10%–66% · 限 '+cap+' 件':left()?'疯狂星期四 · 减 '+rate()+'% · 余 '+left()+'/'+cap+' 件':'周四优惠已用完 · 恢复原价';
 function charge(n=1,whole=false,raw=0){
  const take=units(n,whole,raw);
  return take?{thurs86:{day:getTodayKey(),used:cap-left()+take}}:{}
 }
 function valid(patch){
  if(!patch.thurs86)return true;
  try{
   const db=JSON.parse(localStorage.getItem('wanshisha_profile_v3')||'{}');
   return active()&&used(db.thurs86)===used(PROFILE.thurs86)&&patch.thurs86.day===getTodayKey()&&patch.thurs86.used<=cap&&patch.thurs86.used>used(PROFILE.thurs86)
  }catch{return false}
 }
 return {active,rate,price,show,tag,units,charge,valid}
})();
