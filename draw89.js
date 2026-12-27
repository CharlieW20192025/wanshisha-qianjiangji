window.Draw89=(()=>{
'use strict';
const cards=[
 {name:'RTX 5070',cost:3800,rate:0,pity:0,range:[1,3],desc:'每抽必得一件百工道具，可额外获得随礼、四象印。无武将。'},
 {name:'RTX 5070 Ti',cost:12000,rate:.0035,pity:288,range:[3,5],desc:'每抽必得定向道具、随机百工和随行补给。武将限凡品、精良。'},
 {name:'RTX 5080',cost:24000,rate:.009,pity:168,range:[4,4],desc:'每抽三件百工道具和一份补给，其中一件百工道具至少史诗。武将最高史诗。'}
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
const slots=[0,1,2,premium], pulls=[1,10,128],drawCounts=Object.freeze([1,10,100,128,640]);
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
  const note=['百工补给 · 无武将','百工定向 · 武将最高精良','十连含神话道具 · 武将最高史诗','全品质 · 高阶凭证'][j];
  return '<button type="button" data-d89="tab:'+j+'" aria-pressed="'+active+'">'+art(j)+
   '<strong>'+model(j).name+'</strong><span>'+grade(j).name+'卡 · '+fmt(count(j))+' 张</span><span>'+note+'</span><b>'+(active?'✓ 使用中':'选用')+'</b></button>'
 }).join('')+'</div><p>各档库存与保底独立。抽到至臻仅得凭证，须在图鉴达标后付钻招募。</p>'+button('preview','预览当前演出 · '+Ritual90.titles[selected()]));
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

 }
 const target=focusOf(PROFILE.draw89?.[1]);
 $('rates813').textContent=i===1?'定向与概率 ›':'奖池概率 ›';
 $('hint813').textContent=['每抽百工 1 件 · 十连集齐八类','每抽定向 '+classText(target)+' · 十连含传说','每抽史诗起 · 十连含神话道具','每日赠 1 张 · 至臻仅得凭证，图鉴达标后付钻招募'][i];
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
 $('gacha-remaining-heroes').textContent=c.pity?'出将率 '+(c.rate*100).toFixed(2)+'%':'日常补给';
}
const focusOf=s=>Loot822.focus(s);
const classText=c=>BG113.cat[c]+' ×'+Loot822.targetCount(c);
const purpose132=['日常补给','百工定向','高阶百工','全阶招募'];
const round132='每满十抽按一组结算，128 连为 12 组加 8 次单抽，640 连为 64 组。尾抽按单抽概率独立计算。';
const odds132=()=>'每组内各栏单独打乱。百工按类别和品质等概率选一款。随礼只含常规天机随礼，适用品质内各款等概率。'+round132;
function focusBox(s){
 const f=focusOf(s);
 return '<section class="target132"><div><b>百工定向</b><small>免费切换 · 保留保底</small></div><div class="targets132" role="group" aria-label="选择每抽必得的道具">'+BG113.cat.map((name,j)=>
   '<button type="button" data-d89="target:'+j+'" data-no-art aria-pressed="'+(f===j)+'"><strong>'+name+' ×'+Loot822.targetCount(j)+'</strong><small>'+BG113.jobs[j]+'</small></button>'
 ).join('')+'</div><p>每抽必得 '+classText(f)+'　·　'+['可择宝开箱','交付八馆委托','同朝或同名 10 枚可聚魂','解机关获得宝藏','用于对局增益','可登记钱庄契约','可在展馆入藏','同款 3 件，可直接合造'][f]+'</p></section>'
}
function selectTarget(n){
 if(index!==1||selected()!==1||!Number.isInteger(n)||!BG113.cat[n]||gachaBusy||Scroll821.busy()||Ritual90.busy())return;
 confirm=null;
 const all=PROFILE.draw89||{},s=all[1]||{};
 if(n!==focusOf(s)&&(!Credit89.check()||!W81.persist({draw89:{...all,1:{...s,focus132:n}}},true)))return render('定向未保存，请检查存档后重试。');
 const top=root.querySelector('.body89').scrollTop;
 renderGachaView();render();
 root.querySelector('[data-d89="target:'+n+'"]')?.focus({preventScroll:true});
 root.querySelector('.body89').scrollTop=top;
}
function info132(i){
 const common='八类轮换指每个十连覆盖百工八类，再随机两类。单抽八类等概率。';
 const specs=[
   [['百工道具','每抽 1 件，凡品 70%、精良 30%。每十连固定 7 凡品、3 精良，八类轮换。'],
    ['额外加赠','每抽独立判定 50% 获得凡品随礼、1.2% 获得四象印之一。两者可同时获得。']],
   [['定向道具','每抽 1 份，凡品 20%、精良 50%、史诗 20%、传说 10%。每十连固定 2、5、2、1 份。多件时为同款。'],
    ['百工道具','另得 1 件，八类轮换。凡品 50%、精良 40%、史诗 10%。每十连固定 5、4、1 件。'],
    ['随行补给','再得 1 件。每十连固定 5 份凡品或精良随礼、2 件不同互动道具、1 张军令、1 张复活卡、1 枚四象印。单抽依次为 50%、20%、10%、10%、10%。军令与四象印各自等概率。']],
   [['高阶百工','每抽 1 件，史诗 70%、传说 20%、神话 10%。每十连固定 7、2、1 件。'],
    ['百工道具','另得 2 件，每件精良 60%、史诗 30%、传说 10%。每十连共 12、6、2 件。三栏分别八类轮换。'],
    ['随行补给','再得 1 件。每十连固定 4 份凡品至史诗随礼、点将卡与换将卡各 1 张、史诗和传说奇物各 1 件、复活卡与互动道具各 1 件。单抽随礼 40%，其余 6 项各 10%。史诗奇物从鸣阵鼓至山海图八选一，传说奇物从星罗仪、玲珑匣和紫微骰中等概率选一。']]
 ][i];
 return '<details class="rates132" open><summary>道具概率与十连配额</summary>'+specs.map(([a,b])=>'<div><b>'+a+'</b><p>'+b+'</p></div>').join('')+'<small>'+common+odds132()+'</small></details>'
}
// 640 抽可能命中上千种物品。只绘制当前页，历史记录保留每种物品的实际数量。
function last132(section,s){
 const last=s.last;if(!last||!section)return;
 const rows=Object.entries(last.loot||{}).map(([id,n])=>[WSS_ITEMS.get(+id),n]).filter(a=>a[0]&&Number.isSafeInteger(a[1])&&a[1]>0);
 const esc=BG113.esc;
 const byClass=it=>BG113.kind(it.id)?BG113.cat[BG113.parts(it.id).c]:it.ranges?'天机随礼':it.catName;
 const totals=new Map();
 for(const [it,n] of rows){const c=byClass(it);totals.set(c,(totals.get(c)||0)+n)}
 rows.sort(([a,n],[b,m])=>BG113.rank(b)-BG113.rank(a)||m-n||a.id-b.id);
 const size=18;
 const choose=section.querySelector('select'),search=section.querySelector('input'),page=section.querySelector('footer select'),res=section.querySelector('.items132'),[prev,next]=section.querySelectorAll('footer button');
 let from=0;
 for(const [key,n] of totals)choose.add(new Option(key+' · '+fmt(n),key));
 const draw=(reset=false)=>{
   const q=search.value.trim().toLowerCase(),filter=choose.value;
   const arr=rows.filter(([it])=>(!filter||byClass(it)===filter)&&(!q||[it.name,it.qName,it.catName,it.era,it.id,byClass(it)].join(' ').toLowerCase().includes(q)));
   const pages=Math.max(1,Math.ceil(arr.length/size));
   from=reset?0:Math.min(pages-1,Math.max(0,from));
   if(page.options.length!==pages){
    page.replaceChildren();for(let i=0;i<pages;i++)page.add(new Option((i+1)+' / '+pages,String(i)))
   }
   page.value=String(from);prev.disabled=!from;next.disabled=from+1>=pages;
   section.querySelector('output').textContent=fmt(arr.length)+' 种 · '+fmt(arr.reduce((z,a)=>z+a[1],0))+' 件';
   res.innerHTML=arr.slice(from*size,from*size+size).map(([item,n])=>'<details style="--reward132:'+item.qColor+'"><summary><i>'+Loot822.art(item)+'</i><span><small>'+esc(item.qName)+' · '+esc(byClass(item))+'</small><b>'+esc(item.name)+' ×'+fmt(n)+'</b></span></summary><p>'+esc(item.desc||item.verb)+'</p></details>').join('')||'<p>没有符合条件的奖励。</p>';
 };
 search.oninput=choose.onchange=()=>draw(true);
 function turn(k){from=k;draw();section.scrollIntoView({block:'start'})}
 prev.onclick=()=>turn(from-1);next.onclick=()=>turn(from+1);page.onchange=()=>turn(+page.value);
 draw()
}
function render(msg='',result=false){
 const i=index,c=cards[i],s=PROFILE.draw89?.[i]||{};
 const title=['每抽百工 1 件 · 八类轮换','每抽定向 '+classText(focusOf(s))+' · 十连含传说','每抽史诗起 · 十连含神话'][i];
 const banner='<div class="banner89" data-film="'+i+'">'+art(i)+'<div><h3>'+c.name+'</h3><b>'+purpose132[i]+' · 库存 '+fmt(count(i))+' 张</b><p>'+title+'</p></div></div>';
 const last=s.last;
 const tag=last&&i===1&&BG113.cat[last.focus132]?' · 定向'+BG113.cat[last.focus132]:'';
 const label=msg&&result?'本次招募':'上次招募';
 const total=last?Object.values(last.loot||{}).reduce((a,b)=>a+b,0):0;
 const history=last?'<details class="last132" '+(result?'open':'')+'><summary>'+label+' · '+last.n+' 抽'+tag+(result?'':' · '+fmt(total)+' 件')+'</summary>'+
  (last.names?.length?'<p class="names132">武将　'+last.names.map(BG113.esc).join('、')+'</p>':'')+
  '<section class="receipt132"><div><select aria-label="筛选道具类别"><option value="">全部道具</option></select><input type="search" aria-label="搜索道具" placeholder="物名、品质或编号"><output aria-live="polite"></output></div><div class="items132"></div><footer><button type="button">上一页</button><select aria-label="切换道具页"></select><button type="button">下一页</button></footer></section></details>':'<p>本档暂无招募记录。</p>';
 const info=(i===1?focusBox(s):'')+'<p>'+c.desc+(i?' 基础出将率 '+(c.rate*100).toFixed(2)+'%，第 '+c.pity+' 抽保底。已集齐时出将改送三份常规随礼。':'')+'</p>'+
  (i?'<p>独立保底 '+(s.progress||0)+' / '+c.pity+'　累计 '+fmt(s.draws||0)+' 抽</p>':'<p>累计 '+fmt(s.draws||0)+' 抽</p>');
 const buy='<p>'+Thursday86.tag()+'</p><div class="buttons89">'+pulls.map(n=>button('buy:'+n,n+' 张<br><small>'+fmt(Thursday86.price(n*c.cost,n))+' 元宝</small>')).join('')+'</div>';
 const note='<div id="result89" aria-live="polite">'+(result?'':msg)+'</div>';
 const receiptBanner='<div class="banner89 result132" data-film="'+i+'">'+art(i)+'<div><h3>'+c.name+'</h3><b>'+purpose132[i]+' · 库存 '+fmt(count(i))+' 张</b></div><strong>'+fmt(total)+' 件道具 · '+(last?.names?.length||0)+' 位武将</strong></div>';
 reveal(result?'招募记录':'显卡补给与概率',(result&&last?receiptBanner:banner)+note+(result?history:info+buy+info132(i)+history));
 const lastBox=root.querySelector('.last132'),mount=()=>{
   const section=lastBox?.querySelector('.receipt132');
   if(section&&lastBox.open&&!section.dataset.ready){last132(section,s);section.dataset.ready='yes'}
 };
 if(lastBox){lastBox.ontoggle=mount;mount()}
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
 const pool=ALL_HEROES.filter(h=>i&&rewardTiers.slice(0,i+1).includes(h.q)&&!set.has(h.id)&&!isHeroUnlocked(h.id));
 function add(x,amount){
  loot[x]=(loot[x]||0)+amount;
  bag.items[x]=(bag.items[x]||0)+amount
 }
 if(!PROFILE.cheat822?.free){if(count(i)<n)return null;bag.items[id]-=n;if(!bag.items[id])delete bag.items[id]}
 const plan=Loot822.provisions132(i,n,s);
 for(let j=0;j<n;j++){
  let completed=false;
  if(i){
   s.progress=(s.progress||0)+1;
   if(s.progress>=c.pity||Math.random()<c.rate||PROFILE.cheat822?.hero){
    s.progress=0;
    if(pool.length){const h=pool.splice(Math.floor(Math.random()*pool.length),1)[0];ids.push(h.id);names.push(h.n)}
    else completed=true
   }
  }
  plan(j,completed,add)
 }
 if(Object.keys(loot).some(id=>!Number.isSafeInteger(bag.items[id])||bag.items[id]<1))return null;
 const day=getTodayKey();s.today=(s.day===day?s.today||0:0)+n;s.day=day;
 s.draws=(s.draws||0)+n;s.last={loot,names,n};if(i===1)s.last.focus132=focusOf(s);draw89[i]=s;
 return {bag,unlockedIds:ids,draw89}
}
async function pull(i,n){
 if(!cards[i]||!drawCounts.includes(n)||gachaBusy||Ritual90.busy()||Scroll821.busy()||selected()!==i)return;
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
 if(k==='target')return selectTarget(n);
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
return {open,item,art,cards,drawCounts,batch,pack,give,roll,select,selected,model,count,syncView,supply,odds,history,pull,premium}
})();

// 寰宇绝品 · 2177
