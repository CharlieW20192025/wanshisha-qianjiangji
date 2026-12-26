window.Draw89=(()=>{
'use strict';
const cards=[
 {name:'RTX 5070',cost:3800,rate:0,pity:0,range:[1,2],desc:'凡品随礼，含元宝、经验与声望礼物。无武将。'},
 {name:'RTX 5070 Ti',cost:12000,rate:.0035,pity:288,range:[2,3],desc:'凡品、精良随礼和互动道具。武将限凡品、精良。'},
 {name:'RTX 5080',cost:24000,rate:.009,pity:168,range:[3,5],desc:'增加史诗随礼、点将卡和换将卡。武将限凡品、精良、史诗。'}
];
// 显卡本体使用物品栏的品质，独立于招募奖励池的品质上限。
const rewardTiers=['fine','rare','epic'];
const grade=i=>WSS_ITEMS.RARITIES.find(r=>r.id===['epic','legendary','mythic','prestige'][i]);
function item(i){
 const c=cards[i],r=grade(i);
 return {...Club82.item,id:Seals86.id(1)+1+i,name:c.name,desc:c.desc,lite89:i,q:r.id,qName:r.name,qColor:r.color,source:'天机阁 · 切换显卡'}
}
const premium=cards.length;
const model=i=>i===premium?Club82.item:cards[i];
const art=i=>'<span class="gpu89" role="img" aria-label="'+model(i).name+'" style="background-position:'+(i%2*100)+'% '+(i<2?0:100)+'%"></span>';
const count=i=>i===premium?Club82.count():Math.max(0,PROFILE.bag?.items?.[item(i).id]||0);
const button=(k,t,s='')=>'<button type="button" data-d89="'+k+'" class="'+s+'">'+t+'</button>';
const fmt=n=>n.toLocaleString('zh-CN');
const slots=[0,1,2,premium], pulls=[1,10,128],drawCounts=[...pulls,100];
const selected=()=>slots.includes(PROFILE.gpuSlot90)?PROFILE.gpuSlot90:premium;
let root,holder,index,confirm;
function dialog(){
 if(!root){
  root=document.createElement('dialog');root.id='draw89';root.setAttribute('aria-labelledby','drawTitle90');
  document.body.append(root);root.addEventListener('click',action)
 }
 holder=PROFILE;confirm=null;
}
function reveal(title,body){
 root.innerHTML='<header><h2 id="drawTitle90">'+title+'</h2>'+button('x','关闭')+'</header><div class="body89">'+body+'</div>';
 if(!root.open)root.showModal();
 root.scrollTop=0;root.querySelector('.body89').scrollTop=0;
}
function choose(){
 if(gachaBusy||Scroll821.busy())return;
 dialog();index=null;
 reveal('切换显卡','<div class="picker90">'+slots.map(j=>{
  const active=j===selected();
  const note=['仅道具','武将最高精良','武将最高史诗','全品质武将'][j];
  return '<button type="button" data-d89="tab:'+j+'" aria-pressed="'+active+'">'+art(j)+
   '<strong>'+model(j).name+'</strong><span>'+grade(j).name+'卡 · '+fmt(count(j))+' 张</span><span>'+note+'</span><b>'+(active?'✓ 使用中':'选用')+'</b></button>'
 }).join('')+'</div><p>各档库存与保底独立，点选后返回天机阁。</p>'+button('preview','预览当前演出 · '+Ritual90.titles[selected()]));
}
function select(i){
 if(!slots.includes(i)||gachaBusy||Scroll821.busy())return false;
 if(i!==selected()&&(!Credit89.check()||!W81.persist({gpuSlot90:i},true))){
  const warn='未能保存选择，请刷新后重试。当前仍为 '+model(selected()).name;
  if(root?.open)root.querySelector('.body89 p').textContent=warn;
  else showToast(warn);
  return false;
 }
 root?.close();document.getElementById('shop82')?.close();
 if(currentTab==='gacha')renderGachaView();else switchTab('gacha');
 return true;
}
function syncView(){
 const i=selected(),c=model(i),$=id=>document.getElementById(id),rack=$('gpuRack90'),lite=i!==premium;
 if(!rack.childElementCount){
  rack.innerHTML=slots.map(j=>'<button type="button" data-gpu90="'+j+'" aria-label="'+model(j).name+'">'+art(j)+'<span>'+model(j).name.slice(4)+'</span></button>').join('');
  rack.addEventListener('click',e=>{const b=e.target.closest('[data-gpu90]');if(b&&!b.disabled)select(+b.dataset.gpu90)})
 }
 for(const b of rack.children){
  const j=+b.dataset.gpu90;
  b.setAttribute('aria-pressed',String(j===i));b.disabled=gachaBusy;
  b.title=model(j).name+' · '+grade(j).name+' · '+fmt(count(j))+' 张';
  b.setAttribute('aria-label',b.title)
 }
 $('lite89').disabled=$('rates813').disabled=gachaBusy;
 if(rack.dataset.slot!==String(i)){
  if(currentTab==='gacha')Ritual90.warm(i);
  rack.dataset.slot=i;
  $('balance82').innerHTML=art(i)+'<span>'+c.name+' × <b id="tickets813"></b> ＋</span>';
  $('balance82').setAttribute('aria-label',c.name+' 库存与购买');
  $('store82').textContent='购入 '+c.name;
  $('boardSlot82').innerHTML=lite?art(i):Club82.gpu;
  $('hint813').textContent=lite?'每抽 '+c.range.join('–')+' 件道具 · '+['仅道具','武将最高精良','武将最高史诗'][i]:'每日赠 1 张 RTX 5090 · 点击库存补给';
 }
 $('tickets813').textContent=fmt(count(i));
 $('log813').textContent=lite?'上次招募':'抽奖记录';
 const bar=$('gacha-pity-bar'),meter=bar.parentElement;
 meter.setAttribute('aria-valuemax',lite?(c.pity||1):GACHA_HARD_PITY);
 meter.hidden=lite&&!c.pity;
 $('pityLabel90').innerHTML='<b style="color:'+grade(i).color+'">'+grade(i).name+'</b> · '+(lite&&!c.pity?'随礼招募':'出将保底');
 if(!lite)return;
 const s=PROFILE.draw89?.[i]||{},progress=s.progress||0;
 $('gacha-used-text').textContent=(s.day===getTodayKey()?s.today||0:0)+' / ∞';
 $('gacha-pity-text').textContent=c.pity?progress+' / '+c.pity+'　差 '+(c.pity-progress)+' 抽':'仅道具 · 无武将';
 bar.style.width=(c.pity?progress/c.pity*100:0)+'%';
 meter.setAttribute('aria-valuenow',progress);
 $('gacha-total-stats').textContent='本档累计 '+fmt(s.draws||0)+' 抽';
 $('gacha-remaining-heroes').textContent=c.pity?'出将率 '+(c.rate*100).toFixed(2)+'%':'每抽 1–2 件';
}
function render(msg='',result=false){
 const i=index,c=cards[i],s=PROFILE.draw89?.[i]||{};
 const banner='<div class="banner89">'+art(i)+'<div><h3>'+c.name+'</h3><b>'+grade(i).name+' · 库存 '+fmt(count(i))+' 张</b><p>每抽 '+c.range.join('–')+' 件小道具 · '+[1.2,2.5,4][i]+'% 含奇物</p></div></div>';
 const history=s.last?'<details '+(result?'open':'')+'><summary>上次招募 · '+s.last.n+' 抽</summary><p>'+s.last.names.join('、')+'</p><div class="loot89">'+Object.entries(s.last.loot).map(([id,n])=>{
  const it=WSS_ITEMS.get(id);return '<span style="color:'+it.qColor+'">'+it.name+' × '+n+'</span>'
 }).join('')+'</div></details>':'<p>本档暂无招募记录。</p>';
 const info='<p>'+c.desc+(i?' 出将率 '+(c.rate*100).toFixed(2)+'%，'+c.pity+' 抽保底。已集齐时额外赠送三份随礼。':'')+'</p>'+
  (i?'<p>独立保底 '+(s.progress||0)+' / '+c.pity+'　累计 '+(s.draws||0)+' 抽</p>':'<p>累计 '+(s.draws||0)+' 抽</p>');
 const buy='<p>'+Thursday86.tag()+'</p><div class="buttons89">'+pulls.map(n=>button('buy:'+n,n+' 张<br><small>'+fmt(Thursday86.price(n*c.cost,n))+' 元宝</small>')).join('')+'</div>';
 const note='<div id="result89" aria-live="polite">'+msg+'</div>';
 reveal(result?'招募记录':'显卡补给与概率',banner+note+(result?history:info+buy+history))
}
function open(i,result=false,msg=''){
 if(i==null)return choose();
 if(gachaBusy||!cards[i]||i!==selected())return;
 dialog();index=i;render(msg,result)
}
function supply(){
 const i=selected();if(i===premium)Club82.open();else open(i)
}
function odds(){
 const i=selected();if(i===premium)document.getElementById('odds813').showModal();else open(i)
}
function history(){
 const i=selected();if(i===premium)Scroll821.history();else open(i,true)
}
function batch(i,n){
 if(!cards[i]||!drawCounts.includes(n))return null;
 const c=cards[i],id=item(i).id,bag=Gifts813.bagWith({}),ids=PROFILE.unlockedIds.slice(),set=new Set(ids),draw89={...PROFILE.draw89},s={...draw89[i]},loot={},names=[];
 const pick=a=>a[Math.floor(Math.random()*a.length)];
 const pool=ALL_HEROES.filter(h=>i&&rewardTiers.slice(0,i+1).includes(h.q)&&!set.has(h.id)&&!isHeroUnlocked(h.id));
 const table=Gifts813.items.filter(h=>rewardTiers.slice(0,i+1).includes(h.q)).map(h=>h.id);
 if(i)table.push(...Loot822.keys.map((_,k)=>Club82.id+k+1));
 if(i===2)table.push(Seals86.id(0),Seals86.id(1));
 if(!PROFILE.cheat822?.free){if(count(i)<n)return null;bag.items[id]-=n;if(!bag.items[id])delete bag.items[id]}
 for(let j=0;j<n;j++){
  let qty=c.range[0]+Math.floor(Math.random()*(c.range[1]-c.range[0]+1));
  if(i){
   s.progress=(s.progress||0)+1;
   if(s.progress>=c.pity||Math.random()<c.rate||PROFILE.cheat822?.hero){
    s.progress=0;
    if(pool.length){const h=pool.splice(Math.floor(Math.random()*pool.length),1)[0];ids.push(h.id);names.push(h.n)}
    else qty+=3
   }
  }
  for(let k=0;k<qty;k++){const x=(k===0?Relics891.draw(i):0)||pick(table);loot[x]=(loot[x]||0)+1;bag.items[x]=(bag.items[x]||0)+1}
 }
 const day=getTodayKey();s.today=(s.day===day?s.today||0:0)+n;s.day=day;
 s.draws=(s.draws||0)+n;s.last={loot,names,n};draw89[i]=s;
 return {bag,unlockedIds:ids,draw89}
}
async function pull(i,n){
 if(!cards[i]||!drawCounts.includes(n)||gachaBusy||Scroll821.busy()||selected()!==i)return;
 if(!Credit89.check())return showToast('存档已变更，请刷新后重试');
 const hall=document.querySelector('.hall813'),owner=PROFILE,token=hall.dataset.run813;
 const patch=batch(i,n);
 if(!patch)return open(i,false,'库存不足，请先购入本档道具。');
 window.Treasury113?.event('draw',{count:n},patch);
 if(!W81.persist(patch))return showToast('存储失败，本次抽取已取消');
 gachaBusy=true;
 try{
  renderGachaView();
  document.getElementById('stage-bag-dot')?.classList.remove('hidden');
  await Ritual90.play(i,n);
 }finally{
  hall.classList.remove('charging813');gachaBusy=false;renderGachaView()
 }
 if(owner!==PROFILE||token!==hall.dataset.run813||currentTab!=='gacha'||i!==selected())return;
 const last=patch.draw89[i].last;
 open(i,true,'获得 '+Object.values(last.loot).reduce((a,b)=>a+b,0)+' 件道具 · 出将 '+last.names.length+' 位');
}
function action(e){
 const el=e.target.closest('[data-d89]');if(!el||!el.isConnected)return;
 const [k,v]=el.dataset.d89.split(':'),n=+v,i=index,c=cards[i];
 if(k==='x'||holder!==PROFILE)return root.close();
 if(k==='tab')return select(n);
 if(k==='preview')return Ritual90.play(selected());
 if(!c||i!==selected()||gachaBusy)return root.close();
 if(k==='cancel'){confirm=null;return render()}
 if(k==='buy'&&pulls.includes(n)){
  confirm={n,cost:Thursday86.price(c.cost*n,n),day:getTodayKey()};
  return render('<p>购入 '+c.name+' × '+n+'，共 '+fmt(confirm.cost)+' 元宝</p>'+button('cancel','取消')+button('pay','确认购入','primary89'))
 }
 if(k==='pay'&&confirm){
  const o=confirm;confirm=null;
  if(!Credit89.check())return render('存档已变更，请刷新后重试。');
  if(getTodayKey()!==o.day||o.cost!==Thursday86.price(c.cost*o.n,o.n))return render('报价已更新，请重新确认。');
  if(PROFILE.yuanbao<o.cost)return render('元宝不足。');
  const ok=W81.persist({yuanbao:PROFILE.yuanbao-o.cost,bag:Gifts813.bagWith({[item(i).id]:o.n}),...Thursday86.charge(o.n)});
  renderGachaView();return render(ok?'已存入行囊':'存储失败，未扣款')
 }
}
function pack(...n){return Object.fromEntries(n.flatMap((qty,i)=>qty>0?[[item(i).id,qty]]:[]))}
function give(patch,...n){
 const base=patch.bag||PROFILE.bag,items={...base?.items};
 for(const [id,count] of Object.entries(pack(...n)))items[id]=(items[id]||0)+count;
 patch.bag={...base,items};
 return n.map((v,i)=>v?cards[i].name+' ×'+v:'').filter(Boolean).join('、')
}
function roll(patch,count=1,chance=1){
 const a=[0,0,0];for(let j=0;j<count;j++)if(Math.random()<chance){const r=Math.random();a[r<.59?0:r<.88?1:2]++}
 return a.some(Boolean)?give(patch,...a):''
}
return {open,item,art,cards,batch,pack,give,roll,select,selected,model,count,syncView,supply,odds,history,pull,premium}
})();
