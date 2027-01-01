window.Vault89=(()=>{
'use strict';
const C=Credit89,S=Skins89,{num,fmt}=C,$=id=>document.getElementById(id);
const btn=(key,label,cls='',disabled=false)=>'<button type="button" data-v89="'+key+'" class="'+cls+'" '+(disabled?'disabled':'')+'>'+label+'</button>';
let type='gems',theme=0,preview=0,back=false,tab='',holder,order,busy=false,token=0,root,page;
const tag=()=>getTodayKey().slice(0,7);
const numberInput=(id,hint,pass=true)=>'<label>'+hint+'<input id="'+id+'" type="'+(pass?'password':'text')+'" autocomplete="off" inputmode="numeric" data-lpignore="true" maxlength="'+(pass?6:16)+'" pattern="[0-9]*"></label>';
function hud(){
 const c=C.read(),t=$('topCredit89');if(!t)return;
 t.innerHTML=btn('zoom',S.card(c)+'<span>'+(c.issued?fmt(c.balance):'开卡')+'</span>','tiny89');
 t.title='凌霄信用卡 · '+(c.issued?fmt(c.balance)+' CNY':'免费申领');
 document.querySelectorAll('[data-balance89]').forEach(e=>e.textContent=fmt(c.balance));
 if($('bagCredit89'))$('bagCredit89').innerHTML=c.issued?btn('zoom',S.card(c)+'<span>凌霄信用卡　<b>'+fmt(c.balance)+'</b> 额度<br>点击放大 · 仅游戏内有效</span>','bag89'):btn('apply','免费申领凌霄信用卡'+(c.pending?' · 待入账 '+fmt(c.pending):''));
}
function popup(title,body){
 token++;holder=PROFILE;root.innerHTML='<header><h2>'+title+'</h2>'+btn('close','✕')+'</header><div class="body89">'+body+'<p id="error89" role="alert"></p></div>';
 if(!root.open)root.showModal();root.scrollTop=0
}
function note(msg){if($('error89'))$('error89').textContent=msg}
function close(){token++;if(root.open)root.close();root.replaceChildren();order=null}
function saved(patch){
 if(!C.check()||!W81.persist(patch)){note('其他窗口已更新存档或本地空间不足，请刷新后重试。未扣费。');return false}
 hud();Club82.refresh();return true
}
function open(k){close();if($('shop82').open){$('shop82').querySelector('[data-tab82="'+k+'"]').click()}else Club82.open(k)}
function zoom(id=C.read().skin){
 const c=C.read();preview=id;
 const s=S.skin(id),own=S.owned(c,id),price=DiamondShop.skin(s,c),gap=price.wins-DiamondShop.wins();
 const terms=own?'':'<p>'+s.quality+' · 同主题同品质 '+price.ids.length+' 张一起解锁<br>有效胜场 '+DiamondShop.wins()+' / '+price.wins+' · '+price.gems+' 钻<br>'+DiamondShop.remaining(price.gems)+'</p>';
 const buy=btn('buyGem',gap>0?'还差 '+gap+' 胜':price.gems+' 钻购买并装备','primary89',gap>0||DiamondShop.balance()<price.gems);
 popup(s.name,'<div class="zoom89">'+btn('flip',S.card(c,id,true,back),'large89')+'<small>轻触卡面翻转　·　游戏专用虚拟卡</small><p>可用额度 <b data-balance89>'+fmt(c.balance)+'</b> CNY</p>'+terms+'</div><div class="buttons89">'+(!c.issued?btn('apply','免费申领','primary89'):!own?buy:id!==c.skin?btn('equip','装备卡面','primary89'):btn('go:bank','充值中心','primary89'))+btn('wall',WorldGallery.owned134('credit-'+s.theme)?'设为大厅背景':'选购大厅背景')+btn('go:skins','卡面典藏')+btn('go:book','查看账单')+'</div>')
}
function apply(){
 if(C.read().issued)return zoom();
 popup('申领凌霄信用卡','<p>免费开卡，每份存档一张。请勿输入真实银行卡号或现实密码。游戏内模拟 CNY 无法提现。</p>'+numberInput('number89','自选 16 位虚拟卡号',false)+btn('random','随机选号')+numberInput('pin89','设置 6 位数字游戏支付密码')+numberInput('again89','再输入一次密码')+btn('issue','免费开卡','primary89'));
 $('number89').value=C.random()
}
function success(text,prize='✦'){
 popup('金库回执','<div class="victory89">'+Array.from({length:24},(_,i)=>'<i style="--a:'+i*15+'deg;--delay:'+(i%6)*.07+'s">✦</i>').join('')+'<strong>'+prize+'</strong><h3>'+text+'</h3><p>可用额度 '+fmt(C.read().balance)+' CNY</p></div>'+btn('close','收下 · 完成','primary89'));
 if(WssMotion.reduced()||WssMotion.eco())root.querySelector('.victory89').classList.add('quiet89')
}
async function issue(){
 const number=$('number89').value,pin=$('pin89').value,t=token;
 if(!/^\d{16}$/.test(number))return note('卡号须为 16 位数字。');
 if(!/^\d{6}$/.test(pin)||pin!==$('again89').value)return note('请输入两次一致的 6 位数字。');
 const salt=C.salt(),hash=await C.digest(pin,salt);
 if(t!==token||holder!==PROFILE||C.read().issued||!root.open)return;
 const c=C.copy();Object.assign(c,{number,salt,hash,issued:true,balance:c.pending,pending:0});
 if(saved({credit89:C.trace(c,'免费开卡 · 待领额度到账',c.balance)})){C.reset();success('开卡成功','印')}
}
const timeText=ms=>{
 const n=Math.floor(ms/1000),h=Math.floor(n/3600),m=Math.floor(n/60)%60;
 return (h?h+' 时 ':'')+m+' 分 '+String(n%60).padStart(2,'0')+' 秒'
};
function clockHTML(){
 const view=C.clock();
 return '<section class="clock89"><div class="clock89-top"><div><small>游玩时长　/　实玩累计</small><h3 data-clock-sum></h3></div><span data-clock-now></span></div>'+
 '<p>下列费率按分钟显示，实玩累计不含牌局折算及前台在线。每秒只计一档，跨玩法保留零头，约每 10 秒或切换玩法时入账。</p>'+
 '<div class="clock89-grid">'+view.rows.map(r=>'<div class="clock89-row" data-clock="'+r.key+'"><div><b>'+r.name+'</b><small data-clock-total>'+timeText(r.ms)+'</small></div><strong>+'+fmt(r.rate)+'<small>每分钟</small></strong></div>').join('')+'</div>'+
 '<details><summary>计时规则与例子</summary><p>塔防打 30 秒，切到千戏馆解题 30 秒，共得 0.050 额度。游戏速度不影响计时。活动中进入其他玩法，按实际进入的玩法计算。</p>'+
 '<p>常规牌局、十境战局、鹤引三境及活动对战沿用按轮折算。每完成一轮，轮初每名存活玩家计 1 分钟，巨龙及额外回合不另计。这里的牌局时长是折算值。</p>'+
 '<p>浏览大厅和图鉴按前台在线计。暂停、后台、未开卡、教学及测试不计。旧版不足一分钟的余时按原费率补算一次。</p></details></section>'
}
function tick(opening=false){
 if(tab!=='time'||!page?.isConnected||!opening&&!$('shop82')?.open)return;
 const box=page.querySelector('.clock89');if(!box)return;
 const {rows,key,issued}=C.clock();
 const now=box.querySelector('[data-clock-now]'),label=!issued?'未开卡':rows.find(r=>r.key===key)?.name||'计时暂停';
 if(now.textContent!==label)now.textContent=label;
 const total=box.querySelector('[data-clock-sum]'),time=timeText(rows.reduce((n,r)=>n+(['round','idle'].includes(r.key)?0:r.ms),0));
 if(total.textContent!==time)total.textContent=time;
 for(const el of box.querySelectorAll('[data-clock]')){
  const k=el.dataset.clock,r=rows.find(v=>v.key===k);if(!r)continue;
  const small=el.querySelector('[data-clock-total]'),value=timeText(r.ms);
  if(small.textContent!==value)small.textContent=value;
  el.classList.toggle('on89',k===key)
 }
}

function render(k,p){
 page=p;tab=k;
 if(!['bank','skins','book','time'].includes(k))return false;
 if(k==='time')C.sample(true);
 const c=C.read(),balance='<span>额度 <b data-balance89>'+fmt(c.balance)+'</b> CNY</span>';
 const head='<div class="head89">'+btn('zoom',S.card(c,c.skin,true),'teaser89')+'<div><small>凌霄信用卡　/　仅游戏内有效</small><h3>'+(c.issued?balance:'开卡后开始积累额度')+'</h3>'+(c.issued?btn('zoom','管理卡片'):btn('apply','免费开卡'+(c.pending?' · 待领 '+fmt(c.pending):''),'primary89'))+'</div></div>';
 let html='';
 if(k==='bank'){
 html=head+'<div class="buttons89">'+['gems','gold'].map((x,i)=>btn('type:'+x,i?'元宝':'钻石',x===type?'primary89':'')).join('')+'</div><div class="packs89">'+C.config[type].map((pair,i)=>{
 const o=C.charge(type,i,c);
 return btn('recharge:'+i,'<i class="'+type+'89"></i>'+(o.bonus?'<em>月首充 · 买 '+o.qty+' 送 '+o.bonus+'</em>':'')+'<strong>'+(o.bonus?'到账 ':'')+num(o.qty+o.bonus)+(type==='gems'?' 钻石':' 元宝')+'</strong><span>'+pair[0]+' CNY</span>')
 }).join('')+'</div><p>纯游戏模拟，消耗虚拟额度。钻石每档每月首充双倍，买多少送多少。每月一日重置，元宝不参与。</p>'
 }else if(k==='skins'){
 html='<div class="buttons89">'+btn('prev','‹')+'<select id="themes89" aria-label="卡面主题">'+S.themes.map((n,i)=>'<option '+(theme===i?'selected':'')+' value="'+i+'">'+(i+1)+' / 40 · '+n+'</option>').join('')+'</select>'+btn('next','›')+'<small>已解锁 '+(100+c.skins.length)+' / 1000 · '+DiamondShop.balance()+' 钻</small></div><p>基础卡面免费。达到有效胜场后，按同主题、同品质整组购买。点卡面查看条件与张数。</p><div class="gallery89">'+Array.from({length:25},(_,i)=>{
 const id=theme*25+i,s=S.skin(id);return btn('view:'+id,S.card(c,id)+'<span>'+(c.issued&&id===c.skin?'装备中':S.owned(c,id)?'已解锁':DiamondShop.skin(s,c).gems+' 钻 / 组')+'</span>')
 }).join('')+'</div>'
 }else if(k==='book'){
 html=head+'<h3>近期账单 · 最多 80 项</h3>'+(c.ledger.map(receipt).join('')||'<p>暂无交易</p>')
 }else{
 html=head+clockHTML()
 }
 page.innerHTML='<div class="vault89">'+html+'</div>';if(k==='time')tick(true);return true
}
function receipt(x,i){
 const price=Math.abs(x.amount),d=new Date(x.time);
 const stamp=d.toLocaleDateString('zh-CN')+' '+d.toTimeString().slice(0,8);
 const escaped=String(x.label).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;');
 const g=C.config.gems.find(([cost])=>cost*1000===price);
 const bonus=g&&/^钻石 × \d+$/.test(escaped)?Number(escaped.slice(5))-g[1]:0;
 const label=bonus>0?'钻石 × '+g[1]+' ＋ 月首充赠 '+bonus+' 钻':escaped;
 return '<div class="log89 entry90"><span>'+label+'<small>'+stamp+'</small></span><b>'+(price?(x.amount>0?'+':'')+fmt(x.amount)+' CNY':'未扣额度')+(Number.isFinite(x.after)?'<small>余额 '+fmt(x.after)+'</small>':'')+'</b></div>'
}
function subscribe(code){
 order=null;
 C.sample(true);
 const q=C.quote(Club82.offer(code));
 if(q.error)return popup('无法订阅','<p>'+q.error+'</p>');
 if(!C.read().issued)return apply();
 order={q,code,day:getTodayKey()};
 if(!q.gap)return cashier();
 popup('元宝不足 · 第一次确认','<p>'+q.label+'</p><p>会籍全价 '+num(q.cost)+' 元宝 ＋ '+fmt(q.base)+' 额度<br>现有 '+num(q.gold)+' 元宝，缺少 <b>'+num(q.gap)+'</b> 元宝。</p><p>按 '+q.price+' 额度兑换 '+num(q.count)+' 元宝的比例补足差额，额外消耗 <b>'+fmt(q.top)+' CNY</b>。精确至 0.001，尾数向上取整。此步不扣款。</p><div class="buttons89">'+btn('close','取消购买')+btn('accept','同意等比兑换','primary89')+'</div>')
}
function cashier(){
 const {q}=order,c=C.read();
 const amount=q.gems?q.gems+' 钻石 · 支付后剩 '+num(q.after)+' 钻':num(q.gold)+' 元宝';
 popup(q.gap?'信用卡收银台 · 第二次确认':'信用卡收银台','<div class="pay89">'+S.card(c,c.skin,true)+'<div><h3>'+q.label+'</h3><p>可用额度 '+fmt(c.balance)+' CNY<br>'+(q.key?'扣除 '+amount+'<br>会籍 '+fmt(q.base)+(q.gap?' ＋ 补差 '+fmt(q.top):'')+'<br>有效至 '+Club82.date(q.end)+'<br>':q.bonus?'含本月首充赠送 '+q.bonus+' 钻<br>':'')+'<b>'+(q.gems?'另扣额度 ':'合计扣除 ')+fmt(q.total)+' CNY</b></p></div></div>'+numberInput('pin89','游戏支付密码 · 纯模拟，无真实扣款')+'<div class="buttons89">'+btn('close','取消')+btn('pay','确认支付','primary89',c.balance<q.total)+'</div>');
 if(c.balance<q.total)note('额度不足，还差 '+fmt(q.total-c.balance)+' CNY。')
}
async function pay(){
 const pin=$('pin89').value,t=token,old=C.read(),a=order;
 if(!a||!old.issued||!/^\d{6}$/.test(pin))return note('请输入 6 位游戏支付密码。');
 const submit=root.querySelector('[data-v89="pay"]');
 if(!submit||submit.disabled)return;
 submit.disabled=true;
 let h;
 try{h=await C.digest(pin,old.salt)}catch{return note('验证失败，请重试。本次未扣款。')}finally{submit.disabled=false}
 if(!root.open||holder!==PROFILE||token!==t||order!==a)return;
 if(!C.check()||gachaBusy||!$('shop82').open)return note('存档已变化或正在抽奖，请刷新后重试。');
 const c=C.copy();if(h!==c.hash){$('pin89').value='';return note('支付密码错误。未扣款。')}
 const q=a.q,offer=q.key?Club82.offer(a.code):null,re=q.key?C.quote(offer):C.charge(q.type,q.i,c);
 if(a.day!==getTodayKey()||JSON.stringify(re)!==JSON.stringify(q))return note('价格、余额或日期已变化，请重新下单。');
 if((q.gems||q.type==='gems')&&!DiamondShop.current(['club82']))return note('存档已变更，请刷新后重新下单。未扣款。');
 if(c.balance<q.total)return note('额度不足。');
 const patch={credit89:c};
 if(q.key){
  if(q.gap){c.balance-=q.top;C.trace(c,'等比补差 '+num(q.gap)+' 元宝',-q.top)}
  c.balance-=q.base;C.trace(c,q.label+' · '+(q.gems?q.gems+' 钻':num(q.gold)+' 元宝')+' · 至 '+Club82.date(q.end),-q.base);
  if(q.gems){patch.diamonds=q.after;patch.source81=q.label}
  else patch.yuanbao=PROFILE.yuanbao-q.gold;
  Club82.benefits(patch,offer)
 }else{
  c.balance-=q.total;C.trace(c,q.label,-q.total,q);
  if(q.type==='gems'){
   patch.diamonds=DiamondShop.balance()+q.qty+q.bonus;if(!Number.isSafeInteger(patch.diamonds))return note('钻石余额已达上限，未扣额度。');patch.source81='金库充值';c.first={...c.first,[q.i]:q.month}
  }else patch.yuanbao=PROFILE.yuanbao+q.qty
 }
 if(!saved(patch))return;
 window.__wssCreditSync139?.();
 order=null;success(q.label+' · '+(q.key?'订阅成功':'已到账'),q.type==='gems'?'◈':q.key?'冠':'金');renderGachaView();window.WSS_EVENTS?.refreshBenefits?.()
}
function wear(key){
 const c=C.copy(),s=S.skin(preview),p={credit89:c},owned=S.owned(c,s.id);
 if(!c.issued)return apply();
 if(!owned){
  const {gems,wins,ids}=DiamondShop.skin(s,c);
  if(key!=='buyGem'||!ids.includes(s.id)||DiamondShop.wins()<wins)return note('请先完成有效胜场要求。');
  if(DiamondShop.balance()<gems)return note(DiamondShop.remaining(gems));
  const group=S.themes[s.theme]+' · '+s.quality+' × '+ids.length;
  if(!DiamondShop.ask(group,gems))return;
  c.skins.push(...ids);c.skin=s.id;
  C.trace(c,group+' · '+gems+' 钻');
  if(holder!==PROFILE||!DiamondShop.pay(gems,'凌霄卡面 · '+group,p))return note('未能保存，未扣钻，请刷新重试。');
  hud();Club82.refresh();return success('已收藏 '+group+'，已装备 '+s.name,'锦')
 }
 c.skin=s.id;c.revision++;if(saved(p))success('已装备 '+s.name,'锦')
}
async function act(e){
 const b=e.target.closest('[data-v89]');if(!b||busy||b.disabled)return;
 const [key,v]=b.dataset.v89.split(':');
 if(root.open&&holder!==PROFILE)return close();
 if(key==='close')return close();
 busy=true;
 try{
  switch(key){
   case 'zoom':back=false;zoom();break;
   case 'view':back=false;zoom(+v);break;
   case 'flip':{
   back=!back;zoom(preview);
   const card=root.querySelector('.large89');
   if(card?.animate&&!WssMotion.eco()&&!WssMotion.reduced())card.animate([{transform:'perspective(900px) rotateY('+(back?-78:78)+'deg)'},{transform:'perspective(900px) rotateY(0deg)'}],{duration:310,easing:'cubic-bezier(.19,.76,.24,1)'});
   break
  }
  case 'wall':{
   const scene=S.skin(preview);
   if(!window.applyWssThemeBackground('credit-'+scene.theme,true))break;
   note('已设为大厅背景 · '+S.themes[scene.theme]+'（无纹原景）');
   break
  }
   case 'apply':apply();break;
   case 'random':$('number89').value=C.random();break;
   case 'issue':await issue();break;
   case 'equip':case 'buyGem':wear(key);break;
   case 'go':open(v);break;
   case 'next':case 'prev':theme=(theme+(key==='next'?1:39))%40;render(tab,page);page.scrollTop=0;break;
   case 'type':type=v;render(tab,page);break;
   case 'recharge':if(!C.read().issued){apply();break}C.sample(true);order={q:C.charge(type,+v),day:getTodayKey()};cashier();break;
   case 'accept':if(order)cashier();break;
   case 'pay':await pay();break
  }
 }catch(err){console.error(err);note('操作未完成，请核对存档与浏览器环境。')}finally{busy=false}
}
function init(){
 root=document.createElement('dialog');root.id='vault89';document.body.append(root);root.addEventListener('cancel',e=>{e.preventDefault();close()});
 document.addEventListener('click',act);document.addEventListener('change',e=>{if(e.target.id==='themes89'){theme=+e.target.value;render('skins',page)}});
 window.addEventListener('wss-entered',()=>{close();C.reset();C.migrate();hud()});
 C.migrate();hud();C.start()
}
document.addEventListener('DOMContentLoaded',init);
return {subscribe,render,hud,open,zoom,tick}
})();
