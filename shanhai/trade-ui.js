/* 账号资产只在主游戏内部显示。独立版的航迹可以复现携带方案，不含交易记录。 */
'use strict';
(function(S){
 S.tradeView=function(ui){
  const E=S.trade,{btn,box,row,tag,esc,crew,card,obj}=ui;
  const B=(a,t,cl='',disabled=false)=>btn('trade:'+a,t,'tradeBtn '+cl,disabled);
  const fmt=n=>Number(n||0).toLocaleString('zh-CN'),unit=k=>E.units[k];
  const acct=()=>ui.account,book=()=>ui.book,market=()=>E.state(book());
  const tabs={plan:'船坞补给',goods:'航印兑换',orders:'今日商单',log:'来往账簿'};
  let tab='plan',pending=null,donor=null,notice='',bad=false;
  function reset(){tab='plan';pending=donor=null;notice='';bad=false}
  function start(q=ui.cfg){
   const n=q.supply;
   return acct()&&E.allowed(q.mode)&&E.planId(n)&&market().unlocked.includes(E.planId(n))?n:0
  }
  function launcher(){
   const n=start();
   return acct()&&E.allowed(ui.cfg.mode)?'<div class="supplyLaunch">'+obj(E.plans[E.planId(n)]?.icon??6)+'<span><b>'+E.name(n)+'</b><small>'+(n?E.plans[E.planId(n)].text:'通商行可用主账号资源解锁，空手启程也有通关奖励。')+'</small></span>'+B('plan',n?'调换':'通商行')+'</div>':''
  }
  function units(pay){
   return Object.entries(pay||{}).filter(([k,n])=>unit(k)&&Number.isFinite(n)&&n).map(([k,n])=>tag(unit(k)+' '+(n>0?'+':'')+fmt(n),n>0?(k==='gold'||k==='marks'?'gold':'aqua'):'warn')).join('')
  }
  function receipt(data,detail=true){
   if(!data)return '';
   const intro=(data.first?'每日首胜 · ':'')+(data.level?'升至 '+esc(data.level)+' 级，含升级赠礼 · ':'')+'已入账';
   const orders=data.met?.map(i=>E.orders[i]?.[0]).filter(Boolean).join('、');
   return '<div class="delivery">'+(detail?'<strong>'+intro+'</strong>':'')+row(units(data.pay))+(orders?'<small>交单 · '+orders+'　每张 2 枚航印</small>':'')+'</div>'
  }
  function result(r){
   if(!acct()||!r.won||r.testBranch||r.practice||r.charter||ui.spectator())return '';
   const entry=book().history[0];
   if(!entry?.delivery||entry.seed!==r.seed||entry.score!==r.score)return '';
   return '<div class="tradeResult">'+receipt(entry.delivery)+B('goods','去通商行兑换 ›')+'</div>'
  }
  function list(m,w,buy){
   const type=buy?'plan':'goods';
   const grid=(buy?E.plans:E.goods).map((z,i)=>{
    if(!z)return '';
    const owned=buy&&m.unlocked.includes(i),active=owned&&E.planId(ui.cfg.supply)===i;
    const d=E.offer(m,w,type,i),label=buy?z.name:unit(z.unit)+' × '+fmt(z.qty);
    const msg=buy?z.text:['存入主模式钱包。','增加可用声望与累计声望。','在主模式刷新候选武将。','在主模式指定已拥有的武将。'][i];
    const title=active?E.name(ui.cfg.supply):label;
    const controls=owned?(active?B('load:0','卸下'):'')+(!active||i===4?B(i===4?'donor':'load:'+i,active?'换客将':i===4?'选客将':'携带','on'):''):
     B('offer:'+type+':'+i,(d.error?(d.error.startsWith('已锁定')?'军令已锁定':d.error):fmt(z.cost)+' '+unit(d.key)+(buy?' 解锁':' 兑换')),d.error?'':'on',!!d.error);
    return '<article class="tradeLot '+(active?'loaded':'')+'">'+obj(z.icon)+'<div><strong>'+title+'</strong><small>'+msg+'</small></div><footer>'+(active?tag('下航携带','gold'):owned?tag('已解锁','aqua'):d.error?'<small>需 '+z.cost+' '+unit(d.key)+'</small>':'')+controls+'</footer></article>'
   }).join('');
   return '<div class="tradeLots">'+grid+'</div><p class="tradeNote">'+(buy?'永久解锁，每次至多选一项，携带与卸下免费。仅影响下一次普通新航，携带期间不进同图榜。当前航程不变。':'航印来自正规通关和商单，兑换所得直接存入主账号。船上使用的「钱」仅在本航有效。')+'</p>'
  }
  function partner(){
   const chosen=S.heroes[donor],selection={id:S.starterID(donor)};
   return '<div class="tradeDonor"><div class="tradeCaptains">'+S.heroes.map((h,i)=>B('show:'+i,crew(i)+'<span>'+h.name+'</span>',i===donor?'on':'')).join('')+'</div>'+card(selection)+'</div>'+
    '<p>本局以「'+S.label(selection)+'」替换一张基础攻击，开局 50 钱。</p>'+row(B('plan','返回'),B('load:'+(4+donor),'携带 · '+chosen.name,'prime'))
  }
  function orders(m){
   const day=S.today(),done=m.day===day?m.complete:[],r=ui.run;
   const progress=ui.view==='run'&&r&&!r.charter&&!r.testBranch&&!r.practice&&r.screen!=='result'&&!ui.spectator();
   return '<div class="tradeOrders">'+boardRows().join('')+'</div><p class="tradeNote">北京时间零点轮换。通关时自动交单，每张每日限一次，可一起完成。今日同航、百劫令也能交单。试招、推演、复盘、自定和同舟不计入。</p>';
   function boardRows(){return E.board(day).map((id,j)=>{
    const [title,hint,check]=E.orders[id],claimed=done.includes(id)||m.day>day;
    return '<article>'+obj(10+j*9)+'<div><b>'+title+'</b><small>'+hint+'并通关</small></div>'+tag(claimed?'今日已交':progress&&check(r)?'已满足 · 待通关':'航印 +2',claimed?'aqua':'gold')+'</article>'
   })}
  }
  function report(m){
   return '<p class="tradeNote">累计获得 '+fmt(m.earned)+' 枚航印。保留最近 24 笔。</p>'+(!m.log.length?'<p>尚无交易，通关后在这里核对入账。</p>':m.log.map(v=>{
    const when=new Date(v.at).toLocaleString('zh-CN',{hour12:false});
    return '<article class="tradeEntry"><div><b>'+esc(v.title)+'</b><small>'+esc(when)+(v.first?' · 首胜':'')+'</small></div>'+receipt(v,false)+'</article>'
   }).join(''))
  }
  function panel(){
   const m=market(),w=acct()?.balance();
   if(!w)return box('通商行','<p>当前账号或存档已变更。请刷新后再进入，未扣除资源。</p>','smallbox');
   if(pending){
    const d=pending,buy=d.type==='plan',text=buy?E.plans[d.n].text+' 解锁后手动携带，当前航程不变。':'兑换所得直接存入当前主账号。';
    return box('确认'+(buy?'解锁':'兑换'),'<div class="tradeConfirm"><b>'+d.title+'</b><p>'+text+'</p>'+row(units(d.pay))+'<p>本次扣除'+unit(d.key)+'，余额 '+fmt(d.have)+' → '+fmt(d.have-d.cost)+'</p>'+row(B(tab,'取消'),B('confirm','确认扣除 '+fmt(d.cost)+' '+unit(d.key),'prime'))+'</div>','smallbox')
   }
   if(donor!=null)return box('客将传艺',partner(),'tradeWindow');
   const top='<div class="tradeVault"><div><small>万史杀 · 当前主账号</small><b>航印 '+fmt(m.marks)+'</b></div>'+['gold','rep','pick','swap'].map(k=>'<div><small>'+unit(k)+(w.locked[k]?' · 锁':'')+'</small><strong>'+fmt(w[k])+'</strong></div>').join('')+'</div>';
   const first=m.day>=S.today()?'今日首胜军令已领':'今日首胜再得 1 张点将卡、2 张换将卡';
   return box('通商行','<div class="tradeBank">'+top+'<p class="tradeNote">正规航程通关获得元宝、声望、经验和航印。'+first+'。</p></div>'+
    '<div class="tradeTabs">'+Object.entries(tabs).map(([a,label])=>B(a,label,a===tab?'on':'')).join('')+'</div>'+
    (notice?'<p role="status" class="tradeMsg '+(bad?'warn':'aqua')+'">'+esc(notice)+'</p>':'')+
    (tab==='log'?report(m):tab==='orders'?orders(m):list(m,w,tab==='plan')),'tradeWindow')
  }
  function close(){
   if(pending||donor!=null){pending=donor=null;ui.render();return true}
   return false
  }
  function handle(value){
   if(!value.startsWith('trade:'))return false;
   if(!acct()||ui.spectator()||ui.view==='fort')return true;
   const [,a,k,v]=value.split(':'),n=+k;
   const w=acct().balance(),m=market();
   if(!w){ui.panel('trade');return true}
   notice='';bad=false;
   if(Object.hasOwn(tabs,a)){
    pending=donor=null;tab=a;ui.panel('trade');return true
   }
   if(ui.modal!=='trade')return true;
   if(a==='offer'&&!pending){
    const d=E.offer(m,w,k,+v);if(!d||d.error)return true;pending=d
   }else if(a==='confirm'&&pending){
    const request=pending;pending=null;
    const tx=ui.save(request);
    if(!tx){bad=true;notice='交易未完成，没有扣款。'+ui.reason}
    else notice=request.type==='plan'?'已'+request.title+'。选择携带后，下次普通启程生效。':request.title+'，已存入主账号。'
   }else if(a==='donor'&&m.unlocked.includes(4)){
    donor=ui.cfg.supply>=4?ui.cfg.supply-4:(ui.cfg.hero+1)%S.heroes.length
   }else if(a==='show'&&donor!=null&&Number.isInteger(n)&&S.heroes[n])donor=n;
   else if(a==='load'&&(n===0||m.unlocked.includes(E.planId(n)))){
    ui.cfg.supply=n;donor=null;notice=n?'已选择「'+E.name(n)+'」，下次普通启程生效。':'已恢复常规补给。';
    if(ui.view==='setup'){ui.panel('');ui.tell(notice);return true}
   }else return true;
   ui.render();return true
  }
  return {reset,start,panel,launcher,receipt,result,close,handle,get page(){return pending?'offer':donor!=null?'donor':tab}}
 }
})(globalThis.ShanhaiLib);
