/* 八境共仓。胜局入账跟随原结算保存，工坊交易在同一存档内一次提交。 */
window.Market99=(()=>{
'use strict';
const modes=['简化身份','鹤影潮生','扑克馆','十境战局','鹤引三境','星际塔防','常规对局','万史历'],
 mats=['墨契','潮晶','牌筹','战旗','鹤羽','星核','兵符','花笺'],
 goals=['赢一局简化身份','获胜或无尽击破首领','正常完赛获胜','完成挑战','赢得一境','战役获胜或无尽守过第 5 波','常规对局获胜','通关活动小游戏'],
 types=['chest','token','shard','key','talisman','voucher','relic','material'],
 cats=['宝箱','信物','碎片','钥匙','符箓','契券','典藏','材料'],
 quality=['fine','rare','epic','legendary','mythic','prestige'],grades=['凡品','精良','史诗','传说','神话','至臻'],
 yields=[1,2,4,8,16,32],costs=[3,7,18,46,120,320],
 pictures=['bg_ev_war','bg_prestige_neon','poker821','bg_lol_demacia','pavilion85','orbit95','gold821','bg_ev_market'],
 slots={hand:'常规起手',lens:'将魂侦察',art:'潮生秘术',port:'星港蓝图'},
 books={...slots,bag:'行囊物资',badge:'战印与奇物'},
 ranks=['2','3','4','5','6','7','8','9','10','J','Q','K','A','小王','大王'];
const item=id=>WSS_ITEMS.get(id),qty=id=>PROFILE.bag?.items?.[id]||0,
 valid=n=>Number.isSafeInteger(n)&&n>=0,base=id=>Number.isInteger(id)&&id>=1&&id<=WSS_ITEMS.BASE,
 grade=it=>quality.indexOf(it.q),kind=it=>types.indexOf(it.cat),
 safe=()=>!Credit89.stale&&window.__wssCanWrite81?.()!==false;
function read(){
 const a=PROFILE.market99||{},day=getTodayKey();
 return {day,earned:day===a.day?{...a.earned}:{},bin:{...a.bin},stock:{...a.stock},active:{...a.active},orders:[...(a.orders||[])],log:[...(a.log||[])]}
}
const record=(m,str)=>{m.log.unshift(m.day+'　'+str);m.log.length=Math.min(40,m.log.length)};
function earn(i,target=PROFILE){
 if(!safe()||!modes[i])return '';
 const message=window.Treasury113?.event('venue',{i})||'';
 const m=read(),n=Math.max(0,Math.min(30-(m.earned[i]||0),m.earned[i]?3:6)),out=[];
 if(n){m.bin[i]=(m.bin[i]||0)+n;m.earned[i]=(m.earned[i]||0)+n;out.push(mats[i]+' +'+n)}
 const j=m.orders.findIndex(o=>o.mode===i);
 if(j>=0){
  const o=m.orders[j];
  if(base(o.id)&&valid(o.n)&&valid(qty(o.id)+o.n)){
   target.bag=Gifts813.bagWith({[o.id]:o.n},target.bag);m.orders.splice(j,1);out.push('交货 '+item(o.id).name+' ×'+o.n)
  }
 }
 if(out.length){record(m,modes[i]+' · '+out.join('，'));target.market99=m}
 return [message,...out].filter(Boolean).join(' · ')
}
let hand,raw;
// 拆礼物之外，按礼物种类定向折算工费。抵扣不找零，不能折回共仓。
function gift(id){
 if(!Number.isInteger(id)||id<=WSS_ITEMS.BASE||id>=Club82.id)return;
 const it=item(id),holiday=it.cat==='relic',pos=id-Club82.id+24;
 const routes=[['port','bag'],['hand','badge'],['art','hand'],['lens','bag']];
 const keys=holiday?Object.keys(books):routes[pos%4];
 return {it,keys,value:holiday?12:[1,2,3,5,7,10][grade(it)]}
}
function recipe(g,p){return Math.ceil(p.price/g.value)}

function supply(){
 return [[Seals86.id(0),10],[Seals86.id(1),5],[Relics891.base()-1,12],...[0,1,2].map((n)=>[Draw89.item(n).id,[5,9,15][n]]),[Club82.id,30],...Array.from({length:16},(_,i)=>[Relics891.base()+i,i===15?60:i>=8?16:10])]
}
function cards(){
 return hand??=Object.values(CARD_MAP).filter(c=>['basic','trick','equip','delayed'].includes(c.cat)&&!['sun_blessing','nine_yin','dragon_descent'].includes(c.id)&&!c.name.includes('祥学'))
}
let sizeMemo;
const sizes=()=>sizeMemo??=({hand:cards().length,lens:15,art:5000,port:20736,bag:WSS_ITEMS.BASE,badge:supply().length+1});
function product(k,n){
 if(!Number.isInteger(n)||n<0||n>=sizes()[k]||!Object.hasOwn(books,k))return;
 const key=k+':'+n;
 if(k==='hand'){
  const c=cards()[n];return {key,name:c.name,card:c.id,price:c.cat==='basic'?5:8,detail:'单机常规局发牌后，用末张起手牌换牌堆中的指定牌。已有或牌堆缺牌时保留。'}
 }
 if(k==='lens')return {key,name:'探牌 · '+ranks[n],price:n<13?3:5,rank:n<13?n+2:n+3,detail:'斗地主将魂桌开局，查明各对手持有该点数的张数。公平桌不生效。'}
 if(k==='art'){
  const a=Arts91.spec(n);return {key,name:a.name,price:10,detail:a.detail+'，冷却 '+a.cd+' 秒。新局直接习得，占一个技能位。'}
 }
 if(k==='port'){
  const t=window.port99(+(n>=10368),n%10368);
  return {key,name:t.ref+' '+t.name,price:6+Math.floor(t.cost/40),detail:t.text.join(' · ')+'。战役或无尽首建 '+t.cost+' → '+Math.ceil(t.cost*.6)+' 晶矿。'}
 }
 if(k==='badge'&&!n)return {key,name:'武将印材',price:4,detail:'进入武将战印库存，可为已有武将炼印。'}
 const [id,price]=k==='badge'?supply()[n-1]:[n+1,null],it=item(id);
 return {key,id,name:it.name,price:price??costs[grade(it)],detail:it.desc,icon:it.iconImg,color:it.qColor}
}
// 库存用不可变的目录键，实体牌用牌堆 ID，避免增补卡牌造成错位。
function code(k,p){return k==='hand'?'card:'+p.card:p.key}
function peek(k){
 const m=read(),id=m.active[k];if(!id||!m.stock[id]||!safe())return;
 const n=k==='hand'?cards().findIndex(c=>'card:'+c.id===id):Number(id.split(':')[1]),p=product(k,n);
 if(p&&code(k,p)===id)return {...p,id,n}
}
function spend(k,p){
 if(!p||peek(k)?.id!==p.id)return false;
 const m=read();if(!--m.stock[p.id])delete m.stock[p.id];delete m.active[k];record(m,'出库 · '+p.name);
 return save({market99:m},true)
}
function deal(g){
 if(!window.Cross96?.eligible(g)||g.order99||!g.players[0].isHuman)return;
 const p=peek('hand'),h=g.players[0].hand;
 if(!p||!h.length||h.some(c=>c.id===p.card))return;
 const j=g.deck.findIndex(c=>c.id===p.card);
 if(j<0||!spend('hand',p))return;
 [h[h.length-1],g.deck[j]]=[g.deck[j],h[h.length-1]];g.order99=true;addLog('工坊换牌 · '+p.name+' 入手，末张归入牌堆')
}
function scout(s,P){
 if(s.id!=='land'||s.h.length!==3||s.scout99)return '';
 const p=peek('lens');if(!p)return '';
 const note=p.name+'　'+s.h.slice(1).map((a,i)=>(i+2)+'席 '+a.filter(c=>P.rank(c)===p.rank).length+' 张').join(' · ');
 if(!spend('lens',p))return '';
 s.note?.(note);return s.scout99=note
}
function study(r){
 // art99 是天威的数字下标，工坊秘术必须独立记录。
 if(r.lab89||r.marketArt99||r.learn91.length)return;
 const p=peek('art');if(!p||!spend('art',p))return;
 r.points91++;Arts91.train(r,p.n);r.marketArt99=p.name
}
function loadPort(g){
 if(g.mode===2||g.wave||g.units.length||g.phase!=='plan'||g.paid99)return;
 const p=peek('port');if(!p)return;
 const i=p.n>=10368?4:0;g.deck[i]=p.n%10368;g.chosen=i
}
function ship(g,k,id){
 if(g.mode===2||g.paid99||PROFILE.market99?.active?.port!=='port:'+(k*10368+id))return;
 const p=peek('port');if(p?.n===10368*k+id)return p
}
function discount(g,k,id,cost,pay=false){
 const p=ship(g,k,id);if(!p)return cost;
 if(pay){if(!spend('port',p))return Infinity;g.paid99=true}
 return Math.ceil(cost*.6)
}
function catalog(){return raw??=Array.from({length:WSS_ITEMS.BASE},(_,i)=>item(i+1))}
const pair=(a,b)=>a.cat!==b.cat&&grade(a)>=grade(b);
function audit(){
 const pool=quality.map(()=>types.map(()=>0));for(const it of catalog())pool[grade(it)][kind(it)]++;
 let pairs=0,refine=0;
 for(const a of catalog())for(let i=0;i<6;i++)for(let j=0;j<8;j++){
  if(i<=grade(a)&&kind(a)!==j)pairs+=pool[i][j];
  if(i===grade(a)+1&&kind(a)===j)refine+=pool[i][j]
 }
 return {...sizes(),pairs,refine}
}

// 报价和提交共用一套规则。所有变更写入副本，直至最终一次落盘。
function quote(o){
 const {action:a,mode:i,n,k,src,target:t}=o,m=read(),bag={},patch={market99:m},line=[],missing=[];
 if(!valid(n)||n<1||n>99||!valid(i)||i>=8)return;
 function delta(map,key,x,caption){
  const before=map[key]??0,after=before+x;
  if(!valid(before)||!Number.isSafeInteger(after))throw Error('库存异常');
  if(after<0)missing.push(caption+' 缺 '+(-after));
  line.push(caption+'　'+before+' → '+after);
  if(after)map[key]=after;else delete map[key]
 }
 function mat(j,x){delta(m.bin,j,x,mats[j])}
 function change(id,x){
  if(x<0&&window.Treasury113?.locked(+id))missing.push(item(id).name+' 已保护，请先在行囊解锁');
  const d={[id]:qty(id)};delta(d,id,x,item(id).name);bag[id]=x
 }
 let title;
 if(a==='trade'){
  if(!valid(t)||t>=8||t===i)return;
  title=mats[i]+' 易 '+mats[t];mat(i,-2*n);mat(t,n)
 }else if(a==='melt'){
  if(!base(src))return;
  const it=item(src);title='拆解 '+it.name;change(src,-n);mat(kind(it),yields[grade(it)]*n)
 }else if(a==='swap'||a==='refine'){
  if(!base(src)||!base(t))return;
  const x=item(src),y=item(t),upgrade=a==='refine';
  if(upgrade?x.cat!==y.cat||grade(x)+1!==grade(y):!pair(x,y))return;
  title=(upgrade?'进阶 ':'易物 ')+y.name;
  change(src,-(upgrade?4:2)*n);mat(i,-n*(1+grade(y)));change(t,n)
 }else if(a==='cancel'){
  const r=m.orders.findIndex(x=>x.mode===i);if(r<0)return;
  const v=m.orders.splice(r,1)[0];mat(v.from,v.fee);title='撤单 · '+item(v.id).name
 }else {
  const p=product(k,t);if(!p)return;
  const id=code(k,p);
  if(a==='arm'){
   if(!slots[k]||!m.stock[id])return;
   if(m.active[k]===id){delete m.active[k];title='收回 '+p.name}
   else {m.active[k]=id;title='携带 '+p.name}
   line.push('每次携带只用一份，启用后自动收回。')
  }else if(a==='order'){
   if(k!=='bag'||!valid(src)||src>=8||src===i||m.orders.some(x=>x.mode===i))return;
   const fee=Math.round(p.price*.7)*n;mat(src,-fee);
   m.orders.push({id:p.id,mode:i,n,from:src,fee});title=modes[i]+' · 订制 '+p.name+' ×'+n;
   line.push(goals[i]+'后自动交货，未交货可撤单。')
  }else if(a==='make'){
   title='制备 '+p.name+' ×'+n;
   if(o.giftId){
    const g=gift(o.giftId);if(!g?.keys.includes(k))return;
    change(o.giftId,-n*recipe(g,p))
   }else mat(i,-n*p.price);
   if(p.id)change(p.id,n);
   else if(k==='badge'){
    const s=patch.seals96={...PROFILE.seals96};delta(s,'stock',n,'印材')
   }else {
    delta(m.stock,id,n,p.name);
    if(!m.active[k]){m.active[k]=id;line.push('已预定下一局携带一份')}
    else if(m.active[k]!==id)line.push('已有携带方案，本批仅入库')
   }
  }else return
 }
 if(!missing.length&&Object.keys(bag).length){
  patch.bag=Gifts813.bagWith(bag);
  for(const id in bag)if(!patch.bag.items[id])delete patch.bag.items[id]
 }
 record(m,title+' · '+line.join('，'));
 return {patch,title,line,missing}
}
function save(patch,quiet=false){
 if(!W81.persist(patch,quiet))return false;
 window.__wssScheduleAccountSync?.();return true
}
function commit(o,owner){
 if(owner!==PROFILE||!safe())return false;
 const q=quote(o);return !!q&&!q.missing.length&&save(q.patch)
}

const esc=x=>String(x??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const dlg=document.createElement('dialog');dlg.id='foundry99';dlg.setAttribute('aria-label','万象工坊');document.body.append(dlg);
const $=s=>dlg.querySelector(s),button=(action,label,on=false)=>'<button type="button" data-job="'+action+'" class="'+(on?'lit':'')+'">'+label+'</button>',
 options=(values,value)=>Object.entries(values).map(([k,v])=>'<option value="'+k+'" '+(String(value)===k?'selected':'')+'>'+esc(v)+'</option>').join(''),
 select=(id,values,value,title)=>'<select aria-label="'+title+'" id="'+id+'">'+options(values,value)+'</select>';
let giftId,owner,tab,k,mode,src,dest,page,term,cat,q,own,n,pending,rows,action,notice;
const titles=['制备','易物','调拨','运单','仓库'],actions={swap:'异类易物',refine:'同类进阶',melt:'拆解回收'};
const rich=m=>mats.reduce((best,_,i)=>(m.bin[i]||0)>(m.bin[best]||0)?i:best,6);
function open(id=0,book='badge',find=0){
 if(dlg.open)return;
 owner=PROFILE;mode=rich(read());dest=mode===6?2:6;giftId=gift(id)?id:0;k=gift(giftId)?.keys[0]||book;tab=base(id)?1:0;src=base(id)?id:0;action='swap';notice='';reset();if(find&&base(find))term=String(find);render();dlg.showModal()
}
function reset(){term='';cat=q=-1;page=0;n=1;pending=null;own=false;rows=null}
function render(){
 const m=read(),funds=mats.map((s,i)=>s+' '+(m.bin[i]||0));
 dlg.innerHTML='<header><b>万象工坊</b><span>八境共仓</span>'+button('close','关闭 ×')+'</header><nav>'+titles.map((s,i)=>button('tab:'+i,s+(i===3&&m.orders.length?' '+m.orders.length:''),i===tab)).join('')+'</nav><section></section><footer role="status">'+esc(notice)+'</footer>';
 notice='';
 const body=$('section');
 if(tab===4){
  const worn=Object.keys(slots).map(key=>{
   const p=peek(key),sum=Object.entries(m.stock).reduce((a,[id,v])=>a+(id.startsWith(key==='hand'?'card:':key+':')?v:0),0);
   return button('locker:'+key,'<b>'+slots[key]+'　库存 '+sum+'</b><small>'+esc(p?.name||'未携带')+'　›</small>')
  });
  body.innerHTML='<div class="stock">'+worn.join('')+'</div><h3>八境来货 · 各境每日首胜 6，后续 3，日限 30</h3><div class="stock">'+mats.map((s,i)=>'<div><b>'+s+' ×'+(m.bin[i]||0)+'　'+modes[i]+'</b><small>'+goals[i]+'　今日 '+(m.earned[i]||0)+'/30</small></div>').join('')+'</div><h3>最近收支</h3>'+m.log.map(x=>'<p>'+esc(x)+'</p>').join('');
  return
 }
 if(tab===0){
  Gifts813.items.forEach(x=>{if(qty(x.id)&&gift(x.id)?.keys.includes(k))funds['g'+x.id]=x.name+' ×'+qty(x.id)})
 }
 if(!funds['g'+giftId])giftId=0;
 const from=select('fund',funds,giftId?'g'+giftId:mode,'支付材料'),to=select('dest',Object.fromEntries(modes.flatMap((s,i)=>i===mode?[]:[[i,s]])),dest,'交货地');
 const batch=select('batch',{1:'× 1',2:'× 2',5:'× 5',10:'× 10',20:'× 20',50:'× 50',99:'× 99'},n,'批量份数');
 if(tab===2){
  body.innerHTML='<p>用任意两份同种材料，换一份其他馆材料。胜局、拆解和调拨共用库存。</p><div class="tools">'+from+batch+'</div><div class="grid">'+modes.map((s,i)=>i===mode?'':button('trade:'+i,'<b>'+mats[i]+' ×'+n+'</b><small>'+s+' · 库存 '+(m.bin[i]||0)+'</small>')).join('')+'</div>';return
 }
 const exchange=tab===1,bag=exchange||tab===3||k==='bag',choosing=exchange&&!src;
 let info=tab===0?'<p class="intro">'+(giftId?esc(item(giftId).name)+' 可制备 '+gift(giftId).keys.map(x=>books[x]).join('、')+'。按整件抵扣。':'材料来自'+modes[mode]+' · '+goals[mode]+'。可切换材料或使用适配的随礼。')+'</p>':'';
 if(exchange){
  if(src){
   const x=item(src);
   info='<div class="tools">'+button('source',esc(x.name)+' ×'+qty(src)+' ⇄')+select('method',actions,action,'方式')+'</div><p>'+['两件换一件同阶或低阶异类物品，另付工料。','四件升一件同类高一阶物品，另付工料。','每件返还 '+mats[kind(x)]+' ×'+yields[grade(x)]+'，拆解后原道具消失。'][Object.keys(actions).indexOf(action)]+'</p>'
  }else info='<p>先从行囊选原料。支持异类易物、同类进阶、拆解回收。</p>'
 }else if(tab===3){
  info=m.orders.map(x=>'<div class="tools">'+button('cancel:'+x.mode,esc(modes[x.mode]+' · '+item(x.id).name+' ×'+x.n+'　撤单'))+'</div>').join('')+'<p>异地订制约七折，指定馆下次获胜直接送入行囊。每馆同时一单。</p>'
 }
 body.innerHTML=info+'<div class="tools">'+(tab===0?select('book',books,k,'用途'):'')+(choosing||exchange&&action==='melt'?'':from)+(tab===3?to:'')+(choosing?'':batch)+'</div>';
 if(exchange&&src&&action==='melt'){body.insertAdjacentHTML('beforeend',button('melt','拆解 ×'+n,true));return}
 body.insertAdjacentHTML('beforeend','<div class="tools"><input type="search" aria-label="搜索" placeholder="名称、编号或关键词" value="'+esc(term)+'">'+(bag?select('category',{'-1':'类别',...cats},cat,'类别')+select('grade',{'-1':'品阶',...grades},q,'品阶'):slots[k]?button('own',own?'仅库存':'全部',own):'')+'</div><div class="grid"></div><div class="pages"></div>');
 list()
}
function list(){
 const m=read(),query=term.trim().toLowerCase(),choose=tab===1&&!src,isBag=tab===1||tab===3||k==='bag';
 if(!rows){
  rows=[];
  const a=src?item(src):null,count=isBag?WSS_ITEMS.BASE:sizes()[k];
  for(let j=0;j<count;j++){
   if(isBag){
    const x=catalog()[j];
    if(choose&&!qty(x.id)||cat>=0&&kind(x)!==cat||q>=0&&grade(x)!==q)continue;
    if(tab===1&&src&&!(action==='swap'?pair(a,x):a.cat===x.cat&&grade(a)+1===grade(x)))continue;
    if(query&&!(String(j+1)===query||x.name.toLowerCase().includes(query)))continue
   }else if(query||own){
    const p=product(k,j);if(own&&!m.stock[code(k,p)]||query&&!(String(j+1)===query||p.name.toLowerCase().includes(query)))continue
   }
   rows.push(j)
  }
  if(choose)rows.sort((a,b)=>qty(b+1)-qty(a+1))
 }
 const pages=Math.max(1,Math.ceil(rows.length/8));page=Math.min(page,pages-1);
 $('.grid').innerHTML=rows.slice(page*8,page*8+8).map(j=>{
  const p=product(isBag?'bag':k,j),id=code(k,p),carried=!isBag&&m.active[k]===id;
  const price=tab===1?1+grade(item(j+1)):tab===3?Math.round(p.price*.7):p.price;
  const stock=p.id?qty(p.id):k==='badge'?PROFILE.seals96?.stock||0:m.stock[id]||0;
  const image=p.icon||'ink/'+pictures[({port:5,art:1,lens:2,hand:6})[k]??7]+'.webp';
  const art=p.id?'<i class="m99icon">'+Loot822.art(item(p.id))+'</i>':'<img alt="" src="'+esc(image)+'">';
  return button('pick:'+j,art+'<span><b style="color:'+esc(p.color||'#ffe6ae')+'">'+esc(p.name)+'</b><small>#'+(j+1)+' · '+(carried?'携带 ':'存 ')+stock+(choose?' · '+item(j+1).qName:' · '+(giftId?'随礼 '+recipe(gift(giftId),p)*n:mats[mode]+' '+price*n))+'</small></span>',carried)
 }).join('')||'<p>'+(choose?'行囊中没有匹配的基础道具，可到制备里选择行囊物资。':'没有匹配结果，请更换条件。')+'</p>';
 $('.pages').innerHTML=button('prev','上一页')+'<span>'+ (page+1)+' / '+pages+'　共 '+rows.length+'</span>'+button('next','下一页')
}

function preview(job,t){
 const o={giftId,action:job,mode:tab===3&&job==='order'?dest:job==='cancel'?t:mode,k:tab===3?'bag':k,src:job==='order'?mode:src,n,target:t},v=quote(o);
 if(!v){$('footer').textContent='无法提交，请先撤销同馆运单或更换材料。';return}
 pending=o;
 const p=job==='make'||job==='order'||job==='arm'?product(o.k,t):['refine','swap'].includes(job)?product('bag',t-1):null;
 const alt=job==='make'&&slots[k]&&read().stock[code(k,p)]?button('arm:'+t,read().active[k]===code(k,p)?'取消携带':'携带一份'):'';
 $('section').innerHTML='<article><h3>'+esc(v.title)+'</h3><p>'+esc(p?.detail)+'</p>'+v.line.map(s=>'<div>'+esc(s)+'</div>').join('')+'<p class="missing">'+esc(v.missing.join('，'))+'</p><div class="tools">'+button('back','返回')+alt+(v.missing.length?'':button('ok','确认'+({arm:'调整',order:'下单',cancel:'撤单',melt:'拆解',make:'制备'}[job]||'兑换'),true))+'</div></article>';
 $('section').scrollTop=0;$('footer').textContent=v.missing.length?'胜局获得材料，也可在调拨中换取。':'确认后立即更新共仓。'
}
dlg.onclick=e=>{
 const control=e.target.closest('button[data-job]');if(!control)return;
 const [job,value]=control.dataset.job.split(':'),t=Number(value);
 if(job==='close'||owner!==PROFILE){dlg.close();return}
 if(job==='back'){pending=null;render();return}
 if(job==='ok'){
  const o=pending;pending=null;if(!o)return;
  const title=quote(o)?.title;
  if(commit(o,owner)){
   notice=title+' · 已完成';
   if(tab===1&&!qty(src))src=0;
   rows=null
  }else notice='未成交，请检查材料、账号或存档空间。';
  render();return
 }
 if(job==='tab'){giftId=0;tab=t;src=0;action='swap';reset()}
 if(job==='locker'){giftId=0;tab=0;k=value;reset();own=true}
 if(job==='source'){src=0;reset()}
 if(job==='own'){own=!own;page=0;rows=null}
 if(job==='prev'||job==='next'){page=Math.max(0,page+(job==='prev'?-1:1));list();$('section').scrollTop=0;return}
 if(job==='pick'){
  if(tab===1&&!src){src=t+1;reset()}
  else return preview(tab===1?action:tab===3?'order':'make',tab===1?t+1:t)
 }
 if(['trade','cancel','arm','melt'].includes(job))return preview(job,t);
 render()
};
dlg.onchange=e=>{
 const v=e.target.value;
 switch(e.target.id){
 case 'fund':giftId=v.startsWith('g')?Number(v.slice(1)):0;if(!giftId){mode=+v;if(dest===mode)dest=(mode+1)%8}break;
 case 'dest':dest=+v;break;
 case 'batch':n=+v;break;
 case 'book':k=v;reset();break;
 case 'category':cat=+v;page=0;rows=null;break;
 case 'grade':q=+v;page=0;rows=null;break;
 case 'method':action=v;reset();break;
 default:return
 }
 render()
};
dlg.oninput=e=>{if(e.target.type==='search'){term=e.target.value;rows=null;page=0;list()}};
dlg.onkeydown=e=>e.stopPropagation();
dlg.onclose=()=>{pending=null;owner=null;dlg.innerHTML=''};
// 心愿沿用工坊商品目录和实际携带栏。
function wishDelivery(k,n,units=1){
 if(!Object.hasOwn(books,k)||!Number.isInteger(units)||units<1||units>10)return;
 const p=product(k,n);if(!p)return;
 const m=read(),patch={market99:m};let message='已收入行囊。';
 if(p.id){
  if(!valid(qty(p.id)+units))return;
  patch.bag=Gifts813.bagWith({[p.id]:units})
 }else if(k==='badge'){
  const stock=PROFILE.seals96?.stock||0;if(!valid(stock+units))return;
  patch.seals96={...PROFILE.seals96,stock:stock+units};message='可去武将战印铸印。'
 }else{
  const key=code(k,p),count=(m.stock[key]||0)+units;if(!valid(count))return;
  m.stock[key]=count;
  if(!m.active[k])m.active[k]=key;
  message=m.active[k]===key?'已携带，下局满足条件时生效。':'已入库，保留原携带。可在万象工坊切换。'
 }
 record(m,'心愿备战 · '+p.name+' ×'+units);return {patch,message}
}
return {open,deal,scout,study,loadPort,discount,earn,audit,peek,wishProduct:product,wishCount:k=>sizes()[k],wishDelivery}
})();
