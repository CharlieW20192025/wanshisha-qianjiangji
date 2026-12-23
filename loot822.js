// 万象随礼。保留原目录编号，互动道具追加在显卡之后。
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
    const key=keys[i],p=SOCIAL_PROPS[key],r=WSS_ITEMS.RARITIES[p.cost>=50?3:p.cost>=25?2:1];
    return {id:Club82.id+i+1,cat:'social',catName:'互动道具',name:names[i],era:'雅集',q:r.id,qName:r.name,qColor:r.color,
      icon:p.emoji,source:'天机阁 · 互动赠礼',verb:p.name,sell:0,desc:'对局中选择目标，打开互动面板使用「'+p.name+'」。每次优先消耗 1 件，库存用完后可花 '+p.cost+' 元宝使用。'};
  }
  function sprite(sheet,i){
    return '<span class="art822" aria-hidden="true" style="background-image:url(ink/atlas822-'+sheet+'.webp);background-position:'+i%4*100/3+'% '+Math.floor(i/4)*100/3+'%"></span>';
  }
  function art(it){
    if(it.cat==='gpu')return Club82.gpu;
    if(it.cat==='social')return sprite('B',it.id-Club82.id-1);
    const k=it.id-Gifts813.base-1;
    if(k>=0)return k<10?sprite('B',k+6):k<26?sprite('C',k-10):sprite('D',k-26);
    const c=cats.indexOf(it.cat),noun=it.name.split('·').pop();
    const v=/紫|玉玺|虎头|烈火|火焰|冰晶/.test(noun)?2:/蓝|冰|冬雪|瓷|龙纹|凤|金钥/.test(noun)?1:/赤金|红|玉钥|青铜|鼎|虎符/.test(noun)?0:
      ((it.id-1)%40+Math.floor((it.id-1)/320)+tiers.indexOf(it.q))%3;
    return v===2?sprite('D',8+c):sprite('A',2*c+v);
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
  function batch(count){
    const plan=count===10?shuffle([0,1,2,3,4,5,6,7,roll(8),-1]):[roll(10)?roll(8):-1];
    const slots=count===10?shuffle([0,1,2,3,4,5,6,7,8,9]).slice(0,2):roll(5)?[]:[0];
    const extras=shuffle(keys.map((_,i)=>Club82.id+1+i));
    const seen=new Set();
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
      if(slots.includes(index)){
        result.extra=extras.pop();
        loot[result.extra]=(loot[result.extra]||0)+1;
      }
      return result;
    };
  }
  function updateProps(){
    for(const el of document.querySelectorAll('#props-grid [data-prop]')){
      const key=el.dataset.prop,it=prop(keys.indexOf(key)),n=PROFILE.bag?.items?.[it.id]||0;
      el.firstElementChild.innerHTML=art(it);
      el.lastElementChild.textContent=n?'优先使用 · 库存 ×'+n:SOCIAL_PROPS[key].cost+' 元宝';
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
    }else if(PROFILE.yuanbao>=p.cost)patch.yuanbao=PROFILE.yuanbao-p.cost;
    else{showToast('元宝不足！'+p.name+'需要 '+p.cost+' 元宝');return false}
    if(!W81.persist(patch)){showToast('保存失败，未消耗道具或元宝');return false}
    return true;
  }
  return {keys,prop,art,sprite,batch,updateProps,spend};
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
    if(!q)ids.push(Club82.id,...Loot822.keys.map((_,i)=>Club82.id+i+1),...Gifts813.items.map(t=>t.id));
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
    $('admCount822').textContent='钻石 '+(PROFILE.diamonds||0).toLocaleString()+'　显卡 '+Club82.count().toLocaleString()+'　今日已抽 '+(PROFILE.gachaUsedToday||0);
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
          if(!Number.isSafeInteger(days)||days<1||end>100000000)throw Error('请输入有效天数，须在日历可表示的日期内');
          const {cards}=Club82.benefits(patch,{p,days});
          msg=p.name+' 已延长 '+days+' 天'+(cards?' · 显卡 +'+cards:'');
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
          for(let id=social?Club82.id+1:1;id<=(social?WSS_ITEMS.TOTAL:WSS_ITEMS.BASE);id++)give(id);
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
        <label><input type="checkbox" data-flag822="unlimited"> 解除每日购买与抽取上限</label>
        <label><input type="checkbox" data-flag822="free"> 抽奖不消耗显卡</label>
        <label><input type="checkbox" data-flag822="hero"> 每抽必出将</label>
        <button data-do822="reset">清零今日购买与抽取次数</button>
      </section>
      <section><h4>资源与行囊 · 共用数量</h4>
        <input type="number" inputmode="numeric" id="admQty822" aria-label="发放数量" value="100">
        <div><button data-do822="gemAdd">增加钻石</button><button data-do822="gemSet">设定钻石</button></div>
        <div><button data-do822="gpuAdd">增加显卡</button><button data-do822="gpuSet">设定显卡</button></div>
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
