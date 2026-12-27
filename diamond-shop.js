/* 统一按凌霄金库常规档计价。赠钻不改变标价，1 钻是最小结算单位。 */
window.DiamondShop=(()=>{
 'use strict';
 const positive=n=>Number.isSafeInteger(n)&&n>0?n:0;
 const balance=()=>positive(PROFILE.diamonds);
 const wins=()=>positive(Number.isSafeInteger(PROFILE.gemWins81)?PROFILE.gemWins81:PROFILE.stats?.wins);
 const isPrestige=h=>(h?.q==='prestige'||h?.q==='universe')&&h.p>0&&!STARTER_IDS.includes(h.id);
 // 648 额度 = 10 钻或 1000 万元宝。按批量招募价每钻约 28 抽，128 抽约 4.61 钻。
 // 原身价只区分挑战档次。招募的上限定在一轮保底的预算以内（取整到 5 钻）。
// 寰宇绝品只允许双币直购，凭证、心愿折扣、借用和试用不计入收集。
 const cosmos=Object.freeze({exclusive:true,gems:50,yuanbao:500000000,level:200,pass:false});
 function originStatus(h,rule){
   const owned=new Set(PROFILE.unlockedIds),roster=ALL_HEROES.filter(x=>x.f==='lol'&&x.id!==h.id),missing=roster.filter(x=>!owned.has(x.id));
   const count=roster.length-missing.length,lv=Number(wssNatural(PROFILE.level)),gold=positive(PROFILE.yuanbao);
   const rows=[
     ['账号等级',lv+' / '+cosmos.level,lv>=cosmos.level],
     ['其他 LOL 角色',count+' / '+roster.length,roster.length>0&&!missing.length],
     ['钻石',balance().toLocaleString()+' / 50',balance()>=cosmos.gems],
     ['元宝',gold.toLocaleString()+' / 500,000,000',gold>=cosmos.yuanbao]
   ];
   const cur=rows.filter(x=>x[2]).length,met=cur===rows.length;
   const condText='账号达到 200 级并永久拥有其余全部 LOL 角色后，同时支付 50 钻石和 5 亿元宝。'+
      ' 当前 '+lv+' 级，已收集 '+count+' / '+roster.length+'。'+(missing.length?' 还缺 '+missing.length+' 位。':'')+
      (balance()<cosmos.gems?' 缺 '+(cosmos.gems-balance())+' 钻。':'')+(gold<cosmos.yuanbao?' 缺 '+(cosmos.yuanbao-gold).toLocaleString()+' 元宝。':'');
   return {unlocked:false,offer:cosmos,rule,rows,missing,met,cur,target:rows.length,pct:cur*25,canBuy:met&&!owned.has(h.id),canFreeClaim:false,condText}
 }
 function originPatch(h,expectedGems,expectedGold){
   if(!h||h.id!==2177||h.q!=='universe'||balance()!==expectedGems||PROFILE.yuanbao!==expectedGold||!getHeroUnlockStatus(h).canBuy||!current(['yuanbao','level']))return null;
   return {diamonds:expectedGems-cosmos.gems,yuanbao:expectedGold-cosmos.yuanbao,unlockedIds:[...PROFILE.unlockedIds,h.id],source81:'寰宇招募 · '+h.n}
 }
 function originBuy(h){
   const st=getHeroUnlockStatus(h),d=balance(),y=PROFILE.yuanbao,owner=PROFILE;
   if(!st.canBuy)return showToast(st.condText);
   if(!confirm('永久招募「'+h.n+'」\n钻石 −50　'+d+' → '+(d-cosmos.gems)+'\n元宝 −500,000,000（5 亿）　'+y.toLocaleString()+' → '+(y-cosmos.yuanbao).toLocaleString()+'\n确认同时支付两种货币？'))return;
   const patch=owner===PROFILE&&originPatch(h,d,y);
   if(!patch||!W81.persist(patch))return showToast('资格、余额或存档已变化，未扣款。请重新核对。');
   playSfx('win');showToast('已永久招募「'+h.n+'」，支付 50 钻石和 5 亿元宝。');
   renderLobbyDraft(document.getElementById('lobby-hero-search')?.value||'');renderCompendium();openHeroModal(h.id)
 }
 function hero(h){
  if(h?.q==='universe')return cosmos;
  if(!h||!h.p||STARTER_IDS.includes(h.id))return null;
  if(h.q==='legendary')return {gems:1,wins:60};
  if(h.q==='mythic')return {gems:2,wins:120};
  if(!isPrestige(h))return null;
  const i=h.p<=888800?0:h.p<=938800?1:h.p<=988800?2:3;
  return {gems:[3,4,4,5][i],wins:[200,300,400,500][i],pass:PROFILE.prestigePass?.includes(h.id)===true}
 }
 const back=s=>s.id===0?0:s.form===4?2:1;
 const foil=i=>({gems:[0,1,2,3][i],wins:[0,15,40,80][i]});
 // 月卡的招募补给为 60/150 张，扣除另付的模拟额度后约为 2/4 钻。
 function club(key,days){
  const row={vip:[10,1,2],svip:[30,0,4],pokerV:[5,1,1],pokerS:[15,1,2]}[key];
  return row&&{wins:row[0],gems:row[days===7?1:2]}
 }
 function skin(s,c){
  const gems=[0,1,1,1,1,2][s.tier],required=[0,5,12,25,50,100][s.tier];
  const ids=[];
  // 一次购买同主题同品质所有未拥有卡面。
  for(let id=s.theme*25;id<(s.theme+1)*25;id++){
   if(Skins89.skin(id).tier===s.tier&&!Skins89.owned(c,id))ids.push(id)
  }
  return {gems,wins:required,ids}
 }
 function current(keys=[]){
  if(!Credit89.check())return false;
  try{
   const disk=JSON.parse(localStorage.getItem('wanshisha_profile_v3'));
   // 打开万史历时会在内存中补齐空的旧档字段，按相同缺省值比较。
   const state=(p,k)=>k==='events'?{points:200,signedDays:{},milestoneClaimed:{},progress:{},claimed:{},...p.events}:p[k];
   return !!disk&&['diamonds','gemWins81','unlockedIds','prestigePass','foils81','pavilion67',...keys].every(k=>JSON.stringify(state(disk,k))===JSON.stringify(state(PROFILE,k)))
  }catch{return false}
 }
 function pay(price,source81,patch){
  if(!positive(price)||price>balance()||!current(Object.keys(patch)))return false;
  return W81.persist({...patch,source81,diamonds:balance()-price})
 }
 function ask(name,cost){
  const n=balance();
  return n>=cost&&confirm('购买「'+name+'」将扣除 '+cost+' 钻石。\n钻石余额 '+n+' → '+(n-cost)+'。确认支付？')
 }
 function remaining(cost){
  const n=balance();
  return '持有 '+n+' 钻，'+(n<cost?'还差 '+(cost-n)+' 钻':'付款后剩 '+(n-cost)+' 钻')
 }
 function directory(){
  const unclaimed=ALL_HEROES.filter(h=>isPrestige(h)&&!PROFILE.unlockedIds.includes(h.id)&&hero(h).pass).length;
  const bar=document.getElementById('diamondRoutes');
  bar.innerHTML=[
   ['heroes','高级招募','普通 1–5 钻 · 寰宇 50 钻＋5 亿元宝'],
   ['passesOwned','高阶招募凭证',unclaimed?'待招募 '+unclaimed+' 位':'查看至臻条件'],
   ['wardrobe','牌面与卡背','整套 · 1–2 钻'],
   ['skins','凌霄卡面','同主题同品质 · 1–2 钻'],
   ['supply','招募补给','1 钻换 28 张'],
   ['passes','天机会员','会籍 · 1–4 钻＋额度'],
   ['poker','牌馆会员','会籍 · 1–2 钻＋额度'],
   ['calendar','活动礼箱','1 钻＋积分'],
   ['bank','充值中心','每月各档首充双倍']
  ].map(([k,title,desc])=>'<button type="button" data-route="'+k+'"><b>'+title+'</b><small>'+desc+'</small></button>').join('');
  bar.onclick=e=>{
   const route=e.target.closest('[data-route]')?.dataset.route;
   if(!route)return;
   bar.closest('dialog').close();
   document.getElementById('hero-modal')?.classList.add('hidden');
   if(route==='heroes'||route==='passesOwned'){
    for(const id of ['faction','stype','quality','hp','arch','own']){
     const el=document.getElementById('hero-'+id+'-filter');if(el)el.value='all'
    }
    document.getElementById('hero-search').value='';
    document.getElementById('hero-own-filter').value=route==='heroes'?'diamond':unclaimed?'passesOwned':'all';
    document.getElementById('hero-quality-filter').value=route==='passesOwned'?'prestige':'all';
    compPage=1;switchTab('heroes');renderCompendium()
   }else if(route==='wardrobe'){
    document.getElementById('open-poker67').click();
    document.querySelector('#pavilion67 [data-act="wardrobe"]')?.click()
   }else if(route==='calendar')openWssCalendar('shop');
   else Club82.open(route)
  }
 }
 return {balance,wins,hero,originStatus,originBuy,originPatch,isPrestige,back,foil,club,skin,current,pay,ask,remaining,directory}
})();

// 寰宇绝品 · 2177
