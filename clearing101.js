/* V101 · 钱庄跨板块结算。所有可执行委托均在玩家档的副本试算，再一次性落盘。 */
window.Fin101=(()=>{
'use strict';
const {max,min,abs,round,floor,ceil}=Math,clip=(v,a,b)=>min(b,max(a,v)),pct=n=>(100*n).toFixed(2)+'%',
 fmt=n=>typeof n==='number'?n.toLocaleString('zh-CN',{maximumFractionDigits:3}):String(n),
 sign=n=>n===0?'0':(n>0?'+':'')+fmt(n),esc=v=>String(v??'').replace(/[&<>"']/g,a=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[a])),
 box=(title,html)=>'<section class="xbox"><h3>'+title+'</h3>'+html+'</section>',
 line=(title,n)=>'<div class="xline"><span>'+title+'</span><b>'+n+'</b></div>',
 btn=(key,label,off=false,hot=false)=>'<button type="button" data-do="'+esc(key)+'" '+(off?'disabled':'')+' class="'+(hot?'xgold':'')+'">'+label+'</button>',
 select=(k,arr,v)=>'<select aria-label="'+esc(k)+'" data-choice="'+esc(k)+'">'+arr.map(([a,b])=>'<option value="'+esc(a)+'" '+(String(a)===String(v)?'selected':'')+'>'+esc(b)+'</option>').join('')+'</select>',
 stats=(...pairs)=>'<div class="xstats">'+pairs.map(([t,v])=>'<div><small>'+t+'</small><strong>'+v+'</strong></div>').join('')+'</div>',
 bar=(n,t)=>'<div class="xbar"><i style="width:'+clip(n*100/(t||1),0,100)+'%"></i></div>',
 helpers={box,stats,line,btn,select,fmt,sign,esc,bar};
const mods={banking:(({box,stats,line,btn,select,fmt,sign,esc,bar})=>{
const day=86400000, year=365*day, {max,min,floor,ceil,round}=Math;
const pct=x=>(x*100).toFixed(2)+'%', clamp=(x,l,h)=>min(h,max(l,x)), num=x=>Number.isFinite(x)&&x>0?x:0;
const init=()=>({bills:[],caps:[],paid:0});
const merge=(a,b)=>({bills:[...a.bills,...b.bills],caps:[...a.caps,...b.caps],paid:a.paid+b.paid});
const kinds=['定息票','浮息票','商股挂钩票'],routes=['现银','转入活期','优先还贷','滚入定存','申购基金'],sources=['现银','活期','赎回所选基金'];
const terms=[1,7,30,90,365], amountList=[50,100,300,500,1000,5000,10000,50000,100000,500000,1000000,5000000];
const radio=(key,ls,i)=>select(key,ls.map((name,id)=>[String(id),name]),String(i));
const opt=(ui,k,ls,d=0)=>ls[Number(ui[k])]===undefined?d:Number(ui[k]);
const list=arr=>'<div class="xbuttons">'+arr.join('')+'</div>';
const current=(id,ref)=>num(MARKET[id]?.price)||ref;
const quote=(c,k,n)=>clamp(c.macro.rates,.02,.09)+(k===0?.009:k===1?.003:-.015)+(n>=90?.012:n>=30?.006:0);
function valueOf(c,t,exit=false,shock=0){
 const life=t.end-t.at, remaining=clamp(t.end-c.now,0,life), elapsed=life-remaining;
 if(exit&&!elapsed)return t.cost-max(1,ceil(.01*t.cost));
 const ytm=quote(c,t.k,life/day);
 const interest=t.cost*(t.k===1?ytm:t.rate)*life/year;
 const index=t.k===2?clamp((current(t.gid,t.ref)*(1-shock/100)/t.ref-1)*.35,-.14,.14):0;
 // 兑付日按最终行情结算。提前转让按剩余年限、利率折价，挂钩损益随持有时间计入。
 // 利率大幅变化时，未到期票据可变现的溢价随持有时间释放，抑制跨周期瞬间倒卖。
 const value=min((t.cost+interest)/(1+ytm*remaining/year),t.cost*(1+.2*elapsed/year))+t.cost*index*elapsed/life;
 return max(0,floor(value+1e-7)-(exit?max(1,ceil(.01*t.cost)):0));
}
function stress(c,shock){
 return c.s.bills.reduce((d,t)=>d+valueOf(c,t,false,shock)-valueOf(c,t),0)
}
let fundMap, estateMap;
function lookup(){
 fundMap??=new Map(FINANCE_FUNDS.map(f=>[f.id,f]));
 estateMap??=new Map(ANCIENT_ESTATES.map(e=>[e.id,e]));
}
function metrics(c){
 lookup();
 const {f,p,s,macro:m}=c, savingsBase=Exchange91.depositCredit(p),debt=savingsBase.debt;
 let bonds=0,funds=0,shares=0,property=0,value=0,notes=0,shorts=0;
 for(const [id,pos] of Object.entries(f.funds||{})){
  const fund=fundMap.get(id),units=num(pos?.shares);
  if(!fund||!units)continue;
  if(fund.kind==='bond')bonds+=units;
  else funds+=units*min(2.5,getFundNav(id));
 }
 for(const [id,pos] of Object.entries(p.holdings||{})){
  const stock=MARKET[id];
  if(stock)shares+=num(pos?.qty)*num(stock.price);
 }
 for(const pos of Object.values(f.shorts||{}))shorts+=num(pos?.margin);
 for(const [id,lv] of Object.entries(p.estates||{})){
  const e=estateMap.get(id);if(e)property+=num(lv)*min(e.cost*.18,e.income*72);
 }
 for(const t of s.bills){
  const v=valueOf(c,t);
  value+=v;notes+=min(v,t.cost)*(t.k===2?.3:.55)
 }
 const guild=f.guild97||{},gain=min(3000,num(guild.profit)*.3,num(guild.wins)*100);
 const bear=m.crisis||['crash','bear'].includes(m.regime);
 const parts={deposit:savingsBase.limit,bond:floor(bonds*.55),fund:floor(funds*(bear?.15:.25)),stock:floor(shares*(bear?.08:.16)),estate:floor(property),guild:floor(gain),notes:floor(notes)};
 const credit=Object.values(parts).reduce((v,n)=>v+n,0);
 const diversity=Object.values(parts).filter(v=>v>=50).length;
 const risk=min(1.5,debt/max(1,credit));
 const penalty=min(115,(f.network101?.cycle?.bourse?.deficit?60:0)+(f.network101?.cycle?.housing?.claim?55:0));
 const score=clamp(round(635-penalty+diversity*21+min(50,num(guild.profit)/100)+min(40,s.paid/150)-risk*130-(m.crisis?55:0)-min(55,shorts*60/max(1,credit))),300,850);
 const grade=score>=760?'AAA':score>=690?'AA':score>=600?'A':score>=520?'B':'C';
 const floatApr=clamp(m.rates+.025+(650-score)*.0001+(m.crisis?.015:0),.042,.18);
 let protectedDebt=0,delta=0;
 for(const cap of s.caps.slice().sort((a,b)=>a.rate-b.rate)){
  if(cap.end<=c.now||protectedDebt>=debt)continue;
  const part=min(cap.amount,debt-protectedDebt);protectedDebt+=part;
  delta+=part*max(0,floatApr-cap.rate)
 }
 const apr=debt?floatApr-delta/debt:floatApr;
 const savings=clamp(m.rates*.2+(score>=690?.002:0),.004,.018)*(m.crisis?.5:1);
 return {value,credit,apr,savings,score,grade,limitParts:parts,savingsBase,floatApr,protectedDebt};
}
function choice(c){
 const {ui}=c,k=opt(ui,'paper',kinds),days=terms[opt(ui,'term',terms,2)],cost=amountList[opt(ui,'billSize',amountList,1)];
 const route=opt(ui,'route',routes);
 const source=opt(ui,'source',sources);
 return {k,days,cost,route,source,rate:quote(c,k,days),gid:c.goods?.id,ref:current(c.goods?.id,0),fund:c.fund?.id};
}
function funding(c,t){
 const pos=c.f.funds?.[t.fund];
 const nav=pos&&fundMap.has(t.fund)?num(getFundNav(t.fund)):0;
 const value=floor(num(pos?.shares)*nav+1e-8);
 return {pos,nav,available:num([c.p.yuanbao,c.p.deposit,value][t.source])};
}
function pay(c,t,total){
 const {p,f}=c,profit=total-t.cost;
 f.totalRealizedPnl=round((f.totalRealizedPnl||0)+profit);
 if(t.route===1){p.deposit=(p.deposit||0)+total;return '转入活期 '+fmt(total)}
 if(t.route===2){
  const repay=min(total,ceil(num(f.loan?.principal)));
  if(repay)f.loan.principal-=repay;
  p.yuanbao+=total-repay;return '还贷 '+fmt(repay)+'，余款 '+fmt(total-repay)
 }
 if(t.route===3&&total>=100&&(f.fixedDeposits||[]).length<500){
  const info=calcCustomFixedDeposit(30,'day');
  (f.fixedDeposits??=[]).push({principal:total,createdAt:c.now,termMin:43200,termLabel:'30天',matureAt:c.now+info.durationMs,rate:info.totalRate});
  return '转为定存 '+fmt(total)
 }
 if(t.route===4){
  lookup();
  const nav=fundMap.has(t.fund)?getFundNav(t.fund):0;
  if(nav>0&&Number.isFinite(nav)){
   const pos=(f.funds??={})[t.fund]??={shares:0,avgNav:nav};
   const shares=pos.shares+total/nav;
   pos.avgNav=(pos.avgNav*pos.shares+total)/shares;pos.shares=shares;
   return '申购基金 '+fmt(total)
  }
 }
 p.yuanbao+=total;return '收现 '+fmt(total)
}
function settle(c){
 const {s}=c,ex=s.caps.filter(x=>x.end<=c.now),due=s.bills.filter(t=>t.end<=c.now);
 if(!due.length&&!ex.length)return '';
 s.caps=s.caps.filter(x=>x.end>c.now);
 s.bills=s.bills.filter(t=>t.end>c.now);
 const notes=[];
 if(ex.length)notes.push('利率保护到期 '+ex.length+' 笔');
 let sum=0;
 for(const t of due){
  const amount=valueOf(c,t);
  const detail=pay(c,t,amount);
  sum+=amount;
  if(notes.length<3)notes.push(detail)
 }
 s.paid+=due.reduce((a,t)=>a+t.cost,0);
 return (due.length?'到期 '+due.length+' 笔，共 '+fmt(sum)+'，':'')+notes.join(' · ')
}
function termsFor(c,r){
 const debt=ceil(num(c.f.loan?.principal)),left=max(0,debt-r.protectedDebt);
 const cut=left?min(left,amountList[opt(c.ui,'capSize',amountList,2)]):0;
 const limit=r.credit+floor(num(c.other?.industry?.credit))+floor(num(c.other?.cycle?.credit)),capRate=min(.18,r.floatApr+.003);
 const fee=ceil(cut*.0007);
 const due=ceil(debt*[.25,.5,1][opt(c.ui,'repayPct',[25,50,100],2)]);
 return {debt,limit,cut,capRate,fee,due};
}
function act(c,key){
 const {s,p,f,now}=c,r=metrics(c),{debt,limit,cut,capRate,fee,due}=termsFor(c,r);
 const t=choice(c);
 if(key==='buy'){
  if(s.bills.length>=24)throw Error('先兑付或转让一张票据');
  const {pos,nav,available}=funding(c,t);
  if(t.cost>available)throw Error('所选资金不足');
  if(t.route===4&&!fundMap.has(t.fund))throw Error('请先选择基金');
  if(t.k===2&&!(t.ref>0))throw Error('请选择可交易的商股');
  if(t.source===2){
   const redeemed=min(pos.shares,t.cost/nav);
   if(!Number.isFinite(pos.avgNav)||!nav)throw Error('基金价格异常');
   pos.shares-=redeemed;
   if(pos.shares<1e-9)delete f.funds[t.fund];
   f.totalRealizedPnl=round((f.totalRealizedPnl||0)+t.cost-redeemed*pos.avgNav);
  }else p[t.source===1?'deposit':'yuanbao']-=t.cost;
 const id=now+'-'+Math.random().toString(36).slice(2,10);
  s.bills.push({...t,at:now,end:now+t.days*day,id});
  c.impact(t.k===2?c.goods.sector:'finance',.007);
  return sources[t.source]+' → '+kinds[t.k]+' '+fmt(t.cost)+' · '+t.days+' 天 · 到期'+routes[t.route];
 }
 if(key.startsWith('sell-')){
  const i=s.bills.findIndex(b=>b.id===key.slice(5));
  if(i<0)throw Error('票据已处理');
  const b=s.bills[i],paid=valueOf(c,b,true);
  if(now>=b.end)throw Error('票据已到期');
  s.bills.splice(i,1);pay(c,{...b,route:0},paid);
  c.impact('finance',-.005);
  return '转让'+kinds[b.k]+' 回款 '+fmt(paid)+' · 盈亏 '+sign(paid-b.cost);
 }
 if(key==='hedge'){
  if(!cut||p.yuanbao<fee||s.caps.length>=8)throw Error('需要有效贷款及足够保费，最多八笔保护');
  p.yuanbao-=fee;
  s.caps.push({amount:cut,end:now+90*day,rate:capRate});
  f.totalRealizedPnl=round(f.totalRealizedPnl||0)-fee;
  return '锁定 '+fmt(cut)+' 贷款的利率上限 '+pct(capRate)+'，保费 '+fmt(fee);
 }
 if(key==='draw'){
  const loan=amountList[opt(c.ui,'size',amountList,1)];
  if(loan<100||debt+loan>limit)throw Error('最低 100，不能超出当前授信');
  Exchange91.borrow(p,loan,now);p.yuanbao+=loan;
  c.impact('finance',.006);return '借入 '+fmt(loan)+' · 新贷款余额 '+fmt(debt+loan);
 }
 if(key==='repay'||key==='redeposit'){
  const dep=key==='redeposit';
  if(due<=0||due>(dep?p.deposit:p.yuanbao))throw Error('偿还所需余额不足');
  p[dep?'deposit':'yuanbao']-=due;f.loan.principal=debt-due;
  c.impact('finance',-.004);return (dep?'活期冲贷 ':'现金还贷 ')+fmt(due)+' · 剩余 '+fmt(debt-due);
 }
 if(key==='stabilize'){
  const amt=Exchange91.topUp(p,debt-limit);
  if(!amt||p.yuanbao<amt)throw Error('现银不足或没有缺口');
  p.yuanbao-=amt;p.deposit=(p.deposit||0)+amt;
  return '追加活期 '+fmt(amt)+' 补足当前授信缺口';
 }
 throw Error('未知票据操作')
}
function render(c){
 const {s,p,f,ui,now}=c,r=metrics(c),{debt,limit,cut,capRate,fee,due}=termsFor(c,r);
 const t=choice(c),part=r.limitParts,margin=limit-debt,loan=amountList[opt(ui,'size',amountList,1)];
 const score=stats(['信用等级',r.grade+' · '+r.score],['可用额度',fmt(max(0,margin))],['贷款年化',pct(r.apr)],['活期年化',pct(r.savings)]);
 const topUp=Exchange91.topUp(p,-margin),base=r.savingsBase;
 const warning=margin<0?'<p>授信缺口 '+fmt(-margin)+'，暂停新增借款。可先还贷，或补存足够的自有资金。</p>'+btn('stabilize','补存 '+fmt(topUp),p.yuanbao<topUp):'';
 const profile=box('授信构成',line('负债 / 授信上限',fmt(debt)+' / '+fmt(limit))+bar(debt,max(1,limit))+warning+
 line('活期与定存本金',fmt(base.gross))+(base.excluded?line('其中不计授信',fmt(base.excluded)):'')+
 (base.legacy?'<p>旧贷款缺少借款前记录，按存款减去未还本金计算授信，最低为零。</p>':'')+
 line('计入授信的本金 '+fmt(base.eligible)+' × 60%',fmt(part.deposit))+line('国债 · 55%',fmt(part.bond))+line('基金 · 弱市 15%，平时 25%',fmt(part.fund))+line('商股 · 弱市 8%，平时 16%',fmt(part.stock))+
 line('经济账户增信',fmt(num(c.other?.cycle?.credit)))+line('持有产业与产业增信',fmt(part.estate+floor(num(c.other?.industry?.credit))))+line('商会盈利与业绩',fmt(part.guild))+line('票据折算',fmt(part.notes))+
 '<p>持仓分散、商会盈利和按期兑付可加分。高负债、空单和危机会扣分。评级决定贷款加点，AA 以上活期加息。</p>');
 const loans=box('借款与冲抵',
 line('本次借款',select('size',amountList.map((v,i)=>[String(i),fmt(v)]),String(opt(ui,'size',amountList,1))))+
 line('借后贷款余额',fmt(debt+loan))+btn('draw','借入 '+fmt(loan),loan<100||loan>margin)+
 line('还款比例',radio('repayPct',['25%','50%','100%'],opt(ui,'repayPct',[25,50,100],2)))+
 line('活期余额',fmt(p.deposit||0))+line('计划还款',fmt(due))+line('冲抵后活期',fmt(max(0,p.deposit-due)))+
 list([btn('repay','现银还贷',!due||p.yuanbao<due),btn('redeposit','活期冲贷',!due||p.deposit<due)])+
 '<p>借款后新增的活期和定存，先扣除未还本金再计算授信。存款照常计息。活期冲贷同时减少存款和负债。</p>');
 const hedging=box('贷款利率保护 · 90 天',
 line('浮动年化 / 已保护本金',pct(r.floatApr)+' / '+fmt(r.protectedDebt))+
 line('新增保护上限',select('capSize',amountList.map((v,i)=>[String(i),fmt(v)]),String(opt(ui,'capSize',amountList,2))))+
 line('本次覆盖 / 保费',fmt(cut)+' / '+fmt(fee))+line('偿息上限',pct(capRate))+
 btn('hedge','支付保费 '+fmt(fee),!cut||fee>p.yuanbao||s.caps.length>=8)+
 '<p>保护期内，覆盖部分按浮动利率和约定上限中较低者付息。还款后剩余期限可覆盖新借款，保费不退。</p>'+
 s.caps.map(cap=>line(fmt(cap.amount)+' · '+pct(cap.rate),ceil((cap.end-now)/day)+' 天')).join(''));
 const preview=floor(t.cost*(1+t.rate*t.days/365)+1e-7),money=funding(c,t);
 const tickets=box('票据发行台',line('申购品种',radio('paper',kinds,t.k))+line('期限',radio('term',terms.map(v=>v+' 天'),terms.indexOf(t.days)))+
 line('资金来源',radio('source',sources,t.source))+line(t.source===2?esc(c.fund?.name||'—'):'可用本金',fmt(money.available))+
 line('申购本金',select('billSize',amountList.map((v,i)=>[String(i),fmt(v)]),String(opt(ui,'billSize',amountList,1))))+
 line('当前年化',pct(t.rate))+line(t.k===0?'到期本息':'行情不变时本息',fmt(preview))+
 (t.k===2?line('挂钩商股',esc(c.goods?.name||'—'))+line('本息区间',fmt(floor(t.cost*(.86+t.rate*t.days/365)))+' ~ '+fmt(floor(t.cost*(1.14+t.rate*t.days/365)))):'')+
 line('兑付去向',radio('route',routes,t.route))+(t.route===4?line('兑付时按净值买入',esc(c.fund?.name||'—')):'')+
 btn('buy','申购 '+fmt(t.cost)+' 元宝',money.available<t.cost||s.bills.length>=24||(t.k===2&&!t.ref),true)+
 '<p>'+['锁定本息，利率上行时提前转让价格会下降。','按到期结算时基准利率重新定息。','到期取商股涨跌的 35%，最多增减本金的 14%，可能亏损。'][t.k]+' 离线到期按回来后的首个结算行情。还贷余款、低于 100 或超量无法滚存的款项回现银。</p>');
 const positions=box('持有票据 · '+s.bills.length+' / 24',line('票据估值',fmt(r.value))+
 (s.bills.length?'<p>提前转让收取本金的 1%，按剩余期限折价，回款进入现银。</p>':'<p>申购后可在这里查看兑付去向、转让价与净损益。票据本金与估值取低，普通票折 55% 授信，挂钩票折 30%。</p>')+
 s.bills.map(b=>{
  const net=valueOf(c,b,true),title=kinds[b.k]+' · '+fmt(b.cost),route=routes[b.route]+(b.route===4?' '+esc(fundMap.get(b.fund)?.name||''):'');
  return '<details><summary>'+title+' · '+max(0,ceil((b.end-now)/day))+' 天</summary>'+
   line('兑付日',new Date(b.end).toLocaleString())+line('去向',route)+line('票面年化',pct(b.k===1?quote(c,1,b.days):b.rate))+
   (b.k===2?line('挂钩股起价 / 现价',fmt(b.ref)+' / '+fmt(current(b.gid,b.ref))):'')+
   line('转让净损益',sign(net-b.cost))+btn('sell-'+b.id,'立即转让 '+fmt(net),now>=b.end)+'</details>'
 }).join(''));
 return score+'<div class="xgrid">'+profile+loans+tickets+hedging+'</div>'+positions
}
return {init,merge,render,act,settle,metrics,stress}
})(helpers),markets:(({box,stats,line,btn,select,fmt,sign,esc,bar})=>{
const min=Math.min,max=Math.max,round=Math.round,floor=Math.floor,ceil=Math.ceil;
const products={
 put:['保护性看跌','仅为已有商股买入保险。价格低于开仓价时按跌幅获赔，开仓后可出售商股。'],
 call:['看涨期权','上涨时按价差结算。可为已开空仓对冲上涨风险。'],
 bull:['牛市价差','涨幅超过约 5% 开始结算。上限较低，权利金较便宜。'],
 bear:['熊市价差','跌幅超过约 5% 开始结算。适合为已有仓位分担下行风险。'],
 straddle:['双向跨式','无论涨跌都按偏离幅度结算，横盘会损失权利金。'],
 fly:['蝶式组合','接近开仓价时获赔最多，每偏离一元，赔付减少一元。']
};
const strategies={
 oco:['止盈止损','上行止盈，下行止损。任一成交即撤掉另一边。'],
 sweep:['落袋转投','达止盈或止损线时卖出，净所得悉数申购选中基金或国债。'],
 grid:['等距网格','跌破下线买入，涨破上线卖出。每次成交后以成交价重设价格区间。'],
 dip:['分批吸纳','每下跌一档，按固定批量买入并重设下一档。'],
 rally:['阶梯止盈','每上涨一档，按固定批量卖出并重设下一档。']
};
const amounts=[1,2,3,5,10,20,50,100],minutes=[1,3,10],parts=[0,20,40,50,60,80,100],bands=[3,5,8,12,20,30],steps=[2,4,6,10],limits=[100,300,500,1000,3000,10000,30000,100000];
const stocks=new Map(),funds=new Map();
function stock(id){
 if(!stocks.size)for(const g of ANCIENT_GOODS)stocks.set(g.id,g);
 return stocks.get(id)
}
function fund(id){
 if(!funds.size)for(const f of FINANCE_FUNDS)funds.set(f.id,f);
 return funds.get(id)
}
const init=()=>({options:[],orders:[],serial:0,history:[],trades:0,pnl:0});
function merge(a=init(),b=init()){
 const s=init();
 for(const k of ['options','orders'])s[k]=[...a[k],...b[k]].map(t=>({...t,id:++s.serial}));
 s.history=[...a.history,...b.history].sort((x,y)=>y.t-x.t).slice(0,30);
 s.trades=a.trades+b.trades;s.pnl=a.pnl+b.pnl;
 return s
}
const qty=(c,k)=>c.p.holdings?.[k]?.qty||0;
const price=k=>MARKET[k]?.price;
const fee=v=>max(1,round(v*TRADE_FEE_RATE));
const pay=(n,p)=>n*p+fee(n*p);
const receive=(n,p)=>max(0,n*p-fee(n*p));
function tickValue(t,p){
 const d=p-t.strike;
 return min(t.cap,max(0,round(
  t.type==='fly'?t.cap-Math.abs(d):
  t.type==='straddle'?Math.abs(d):
  (t.type==='put'||t.type==='bear'?-d:d)
 )))*t.qty
}
function metrics(c){
 let value=0,cover=0;
 const pool=new Map();
 for(const t of c.s.options){
  value+=t.cost;
  if(t.type==='put'||t.type==='bear'){
   const old=pool.get(t.gid)||0,n=min(t.qty,max(0,qty(c,t.gid)-old));
   pool.set(t.gid,old+n);cover+=n*(price(t.gid)||0)
  }
 }
 return {value,risk:value,cover}
}
function stress(c,shock){
 return c.s.options.reduce((a,t)=>a+tickValue(t,max(1,round((price(t.gid)||t.spot)*(1-shock/100))))-t.cost,0)
}
function params(c){
 const u=c.ui||{},pick=(arr,k,v)=>arr.includes(+u[k])?+u[k]:v;
 return {
  type:Object.hasOwn(products,u.option)?u.option:'put',
  kind:Object.hasOwn(strategies,u.strategy)?u.strategy:'sweep',
  n:pick(amounts,'lots',1),term:pick(minutes,'expiry',1),
  share:pick(parts,'share',50),band:pick(bands,'band',8),
  count:pick(steps,'cycles',4),budget:pick(limits,'budget',300)
 }
}
function quote(c,a){
 const g=c.goods,spot=price(g.id),spread=['bull','bear'].includes(a.type),fly=a.type==='fly';
 const strike=spot+(spread?(a.type==='bull'?1:-1)*max(1,round(spot*.05)):0);
 const cap=max(2,round(spot*(spread?.16:fly?.23:.45)));
 const t={gid:g.id,spot,type:a.type,strike,cap,qty:a.n,term:a.term,end:c.now+a.term*60000};
 // 估价使用过往波动、板块热度、利率和宏观状态，所有赔款均已封顶。
 const history=MARKET[g.id].history||[],recent=history.slice(-12);
 let sq=0;for(let i=1;i<recent.length;i++)sq+=(recent[i]/max(1,recent[i-1])-1)**2;
 const heat=c.macro.heat?.[g.sector]||0;
 const regime=MACRO_REGIMES.find(r=>r.id===c.macro.regime)||MACRO_REGIMES[2];
 const sigma=min(.66,max(.08,(g.vol*.6*regime.volMult+Math.sqrt(sq/max(1,recent.length-1))*.4)*Math.sqrt(15*a.term)));
 const drift=min(.18,max(-.18,heat*.14+regime.drift*4+(MARKET[g.id].mom||0)*1.8));
 let mass=0,expect=0;
 for(let i=-16;i<=16;i++){
  const z=i/5,w=Math.exp(-z*z*.5);
  mass+=w;expect+=tickValue(t,max(1,spot*Math.exp(drift+sigma*z)))*w
 }
 t.cost=ceil(min(cap*t.qty,max(1,cap*t.qty*.24,expect/mass*(1.07+c.macro.rates*.4))));
 return t
}
function booked(c,title,delta,pnl=0){
 const s=c.s;
 c.f.totalRealizedPnl=round((c.f.totalRealizedPnl||0)+pnl);
 s.pnl+=pnl;s.trades++;s.history.unshift({t:c.now,title,delta,pnl});s.history.length=min(30,s.history.length)
}
function subscribe(c,id,amount){
 if(!Number.isSafeInteger(amount)||amount<=0||amount>c.p.yuanbao)throw Error('申购金额超出可用现银');
 const nav=getFundNav(id);if(!fund(id)||!(nav>0&&Number.isFinite(nav)))throw Error('基金净值不可用');
 const positions=c.f.funds||={},old=positions[id]||{shares:0,avgNav:nav},shares=old.shares+amount/nav;
 positions[id]={...old,shares,avgNav:(old.shares*old.avgNav+amount)/shares};
 c.p.yuanbao-=amount
}
function order(c,a){
 const spot=price(c.goods.id),repeated=['grid','dip','rally'].includes(a.kind);
 return {kind:a.kind,gid:c.goods.id,fid:c.fund.id,ref:spot,band:a.band,qty:a.n,
  left:repeated?a.count:1,budget:a.budget,end:c.now+30*60000}
}
function levels(o){return [floor(o.ref*(100-o.band)/100),ceil(o.ref*(100+o.band)/100)]}
function stopText(o){
 const [down,up]=levels(o);
 if(o.kind==='dip')return '≤ '+fmt(down);
 if(o.kind==='rally')return '≥ '+fmt(up);
 return '≤ '+fmt(down)+' / ≥ '+fmt(up)
}
function buy(c,g,n,p){
 const total=pay(n,p),holdings=c.p.holdings||={},h=holdings[g.id]||{qty:0,avgCost:0};
 if(!Number.isSafeInteger(total)||total>c.p.yuanbao||n<1)throw Error('买入资金不足');
 holdings[g.id]={...h,qty:h.qty+n,avgCost:(h.avgCost*h.qty+total)/(h.qty+n)};
 c.p.yuanbao-=total;c.impact(g.sector,.005)
}
function sell(c,g,n,p){
 const h=c.p.holdings?.[g.id];if(!h||h.qty<n||n<1)throw Error('商股持仓不足');
 const value=receive(n,p);
 c.p.yuanbao+=value;c.impact(g.sector,-.005);
 h.qty-=n;if(!h.qty)delete c.p.holdings[g.id];
 return {value,pnl:round(value-h.avgCost*n)}
}
function trigger(c,o){
 const p=price(o.gid),g=stock(o.gid);
 if(c.now>=o.end||!g||!Number.isSafeInteger(p)||p<=0)return '委托到期或行情失效';
 const [lo,hi]=levels(o);
 if((o.kind==='dip'||o.kind==='grid')&&p<=lo){
  const total=pay(o.qty,p);
  if(total>min(c.p.yuanbao,o.budget))return '预算或现银不足，委托终止';
  buy(c,g,o.qty,p);o.budget-=total;o.left--;o.ref=p;
  return '买入 '+o.qty+' 批 × '+p
 }
 if(o.kind!=='dip'&&(p>=hi||p<=lo&&o.kind!=='rally')){
  const n=min(o.qty,qty(c,o.gid));
  if(!n)return '持股不足，委托终止';
  if(o.kind==='sweep'&&!fund(o.fid))return '转投标的失效，委托终止';
  const {value,pnl}=sell(c,g,n,p);o.left--;o.ref=p;
  if(o.kind==='sweep')subscribe(c,o.fid,value);
  return ['卖出 '+n+' 批 × '+p+(o.kind==='sweep'?' · 转投 '+fund(o.fid).name+' '+value:''),pnl]
 }
 return ''
}
function settle(c){
 const s=c.s;
 if(!s.options.length&&!s.orders.length)return '';
 let count=0;
 s.options=s.options.filter(t=>{
  const p=price(t.gid);if(t.end>c.now||!Number.isSafeInteger(p)||p<=0)return true;
  const amount=tickValue(t,p),pnl=amount-t.cost;
  c.p.yuanbao+=amount;
  const title=(stock(t.gid)?.name||'商股')+' · '+products[t.type][0]+'到期 '+t.strike+' → '+p;
  booked(c,title,amount,pnl);c.log(title,amount);count++;return false
 });
 if(c.tick||s.orders.some(o=>o.end<=c.now))s.orders=s.orders.filter(o=>{
  if(!c.tick&&o.end>c.now)return true;
  const cash=c.p.yuanbao,left=o.left,result=trigger(c,o);if(!result)return true;
  const [message,pnl]=Array.isArray(result)?result:[result,0];
  const title=(stock(o.gid)?.name||'商股')+' · '+strategies[o.kind][0]+' · '+message,delta=c.p.yuanbao-cash;
  booked(c,title,delta,pnl);c.log(title,delta);count++;
  return left!==o.left&&o.left>0
 });
 return count?'衍生品与策略结算 '+count+' 笔':''
}
function switchPlan(c,a){
 const g=c.goods,id=c.fund.id,p=price(g.id),held=qty(c,g.id),nav=getFundNav(id),
  shares=c.f.funds?.[id]?.shares||0,mv=held*p,fv=shares*nav,total=mv+fv,
  gap=total*a.share/100-mv;
 if(![p,nav,total,gap].every(Number.isFinite)||p<=0||nav<=0)throw Error('行情暂不可用');
 // 大额调仓的手续费可能超过一整批。反推可买批数，再按实际取整的手续费校准。
 const cap=floor(fv),n=gap>=0?floor(min(fv,gap)/p):min(held,floor(-gap/p+1e-7));
 let count=n;
 if(gap>0&&pay(n,p)>cap){
  count=max(0,min(n,floor(cap/(p*(1+TRADE_FEE_RATE)))));
  if(count&&pay(count,p)>cap)count--;
  if(count<n&&pay(count+1,p)<=cap)count++;
 }
 return {p,id,nav,mv,fv,held,n:count,toStock:gap>0,amount:count?(gap>0?pay(count,p):receive(count,p)):0}
}
function planLabel(c,z){
 return z.n?(z.toStock?'赎回 '+fmt(z.amount)+' · 买入 '+fmt(z.n)+' 批':'卖出 '+fmt(z.n)+' 批 · 转投 '+fmt(z.amount)):'可调整差额不足一批'
}
function switchPair(c,a){
 const z=switchPlan(c,a),g=c.goods;
 if(!z.n||!Number.isSafeInteger(z.amount)||z.amount<=0)throw Error('没有可调整的持仓');
 let pnl;
 if(z.toStock){
  const pos=c.f.funds[z.id],removed=z.amount/z.nav;
  if(removed>pos.shares+1e-8)throw Error('份额不足');
  pos.shares-=removed;
  if(pos.shares<=1e-8)delete c.f.funds[z.id];
  pnl=round(z.amount-removed*pos.avgNav);c.p.yuanbao+=z.amount;buy(c,g,z.n,z.p)
 }else{
  pnl=sell(c,g,z.n,z.p).pnl;subscribe(c,z.id,z.amount)
 }
 const label=g.name+' × '+c.fund.name+' · '+planLabel(c,z);booked(c,label,0,pnl);return label
}
function quoteError(c,t){
 const held=qty(c,t.gid),used=c.s.options.reduce((v,o)=>v+(o.type==='put'&&o.gid===t.gid?o.qty:0),0);
 if(t.type==='put'&&held-used<t.qty)return '未投保的持股数量不足，可选熊市价差';
 if(c.s.options.length>=12)return '最多同时持有 12 份合约';
 if(t.cap*t.qty<=t.cost)return '权利金过高，当前不可交易';
 if(t.cost>c.p.yuanbao)return '现银不足';
 return ''
}
function orderError(c,o){
 if(c.s.orders.length>=12)return '最多同时运行 12 条策略';
 if(c.s.orders.some(q=>q.gid===o.gid))return '该商股已有策略，请先撤销';
 const [low]=levels(o);
 if(['grid','dip'].includes(o.kind)){
  if(pay(o.qty,low)>o.budget)return '买入预算不足一档';
  if(low<1)return '下档价格过低'
 }else if(qty(c,o.gid)<o.qty)return '卖出批量超过持仓';
 return ''
}
function act(c,k){
 const a=params(c),s=c.s;
 if(k.startsWith('cancel-')){
  const order=s.orders.find(o=>String(o.id)===k.slice(7));if(!order)throw Error('策略已结束');
  s.orders=s.orders.filter(x=>x!==order);
  return '撤销 '+(stock(order.gid)?.name||'商股')+' · '+strategies[order.kind][0]
 }
 if(k==='pair')return switchPair(c,a);
 if(!(Number.isSafeInteger(price(c.goods.id))&&price(c.goods.id)>0))throw Error('行情不可用');
 if(k==='open'){
  const t=quote(c,a),err=quoteError(c,t);
  if(err)throw Error(err);
  t.id=++s.serial;s.options.push(t);c.p.yuanbao-=t.cost;
  return c.goods.name+' · '+products[t.type][0]+' × '+t.qty+'，执行价 '+t.strike+'，权利金 '+fmt(t.cost)+'，'+t.term+' 分钟后结算'
 }
 if(k==='run'){
  const o=order(c,a),err=orderError(c,o);if(err)throw Error(err);
  o.id=++s.serial;s.orders.push(o);
  return c.goods.name+' · '+strategies[o.kind][0]+' · '+stopText(o)+' · 每笔 '+o.qty+' 批，最多 '+o.left+' 笔'+(['dip','grid'].includes(o.kind)?'，买入预算 '+o.budget:'')+(o.kind==='sweep'?'，卖出转投 '+c.fund.name:'')
 }
 throw Error('无效市场操作')
}
const inline=(key,dict,sel)=>select(key,Object.entries(dict).map(([v,a])=>[v,a[0]]),sel);
const picker=(key,arr,n,suffix='')=>select(key,arr.map(v=>[String(v),fmt(v)+suffix]),String(n));
const left=(c,t)=>max(0,ceil((t.end-c.now)/60000))+' 分钟';
function render(c){
 const s=c.s,g=c.goods,a=params(c),z=switchPlan(c,a),o=order(c,a),t=quote(c,a),why=quoteError(c,t),orderWhy=orderError(c,o);
 const nowShare=z.mv+z.fv?round(z.mv*100/(z.mv+z.fv)):0,
  both=['grid','dip'].includes(a.kind),
  projection=[-40,-20,0,20,40].map(d=>{
   const p=max(1,round(t.spot*(1+d/100))),opt=tickValue(t,p)-t.cost;
   return line(sign(d)+'% · '+fmt(p),sign(opt)+' / '+sign(opt+(p-t.spot)*z.held))
  }).join('');
 return stats(['商股现价',fmt(t.spot)],['持仓批数',fmt(z.held)],['期权成本',fmt(metrics(c).value)],['策略已实现',sign(s.pnl)])+
  line('期权与策略每笔批量',picker('lots',amounts,a.n,' 批'))+
  '<div class="xgrid">'+
  box('期权与价差',line('合约',inline('option',products,a.type))+line('期限',picker('expiry',minutes,a.term,' 分钟'))+
   '<p>'+products[a.type][1]+'</p>'+
   line('执行价 · 每批赔付上限',fmt(t.strike)+' / '+fmt(t.cap))+
   line('最高净收益 · 最大损失',sign(t.cap*t.qty-t.cost)+' / '+sign(-t.cost))+
   btn('open','买入合约 · '+fmt(t.cost),!!why,true)+(why?'<p>'+why+'</p>':'')+
   '<details><summary>到期推演 · 期权净损益 / 含持股</summary>'+projection+
   '<p>股价取整，以现价为比较起点。仅含本次新合约和当前多头，不含卖出费用。</p></details>'+
   '<p>权利金全额预付，参考波动、利率、行业热度和市场周期。不能提前赎回。到期后按首次可用行情自动兑付。</p>')+
  box('策略委托',line('策略',inline('strategy',strategies,a.kind))+line('触发距离',picker('band',bands,a.band,'%'))+
   (a.kind==='sweep'?line('卖出后申购',esc(c.fund.name)):'')+
   (o.left>1?line('最多成交',picker('cycles',steps,a.count,' 笔')):'')+
   (both?line('买入总预算',picker('budget',limits,a.budget)):'')+
   '<p>'+strategies[a.kind][1]+'</p>'+line('触发价',stopText(o))+
   btn('run','启用策略 · 30 分钟',!!orderWhy,true)+(orderWhy?'<p>'+orderWhy+'</p>':'')+
   '<p>不冻结资金或商股。每跳最多成交一笔，按实际行情收手续费。可用现银或持股不足时停止或减量。离线不补成交。</p>')+
  box('股债与基金调仓',line(esc(g.name),fmt(z.mv))+line(esc(c.fund.name),fmt(round(z.fv)))+
   line('当前商股占比',nowShare+'%')+bar(nowShare,100)+line('目标商股占比',picker('share',parts,a.share,'%'))+
   '<p>'+planLabel(c,z)+'</p>'+btn('pair','执行调仓',!z.n,true)+
   '<p>仅在选中商股与基金之间转换，计入商股手续费。以整批为单位，余量仍保留在原持仓。</p>')+
  box('合约与委托 · '+(s.options.length+s.orders.length),
   s.options.map(t=>line(esc(stock(t.gid)?.name||'商股')+' · '+products[t.type][0]+' × '+t.qty,left(c,t))+
   line('执行价 · 权利金 · 按现价到期净损益',fmt(t.strike)+' / '+fmt(t.cost)+' / '+sign(tickValue(t,price(t.gid)||t.spot)-t.cost))).join('')+
   s.orders.map(o=>line(esc(stock(o.gid)?.name||'商股')+' · '+strategies[o.kind][0],left(c,o))+
    line(stopText(o)+' · '+o.qty+' 批 × '+o.left,btn('cancel-'+o.id,'撤销'))).join('')+
    (!s.options.length&&!s.orders.length?'<p>暂无待结算合约或运行中的策略。</p>':''))+'</div>'+
  '<details><summary>策略成交与合约到期 · 最近 30 笔</summary>'+s.history.map(h=>line(esc(h.title),'现银 '+sign(h.delta)+' · 盈亏 '+sign(h.pnl))).join('')+'</details>'
}
return {init,merge,render,act,settle,metrics,stress}
})(helpers),industry:(({box,stats,line,btn,select,fmt,sign,esc,bar})=>{
// 产业、供货股、成品参考股、同埠配套产业、商会行业、业务。
const recipes={
 teahouse:['tea','porcelain','kiln',3,'茶席包办'],
 silkmill:['silk','brocade','caravan',1,'织造贡锦'],
 saltfield:['canal','salt','fleet',0,'河运官盐'],
 inkworks:['ink','academy','silkmill',7,'书坊刻印'],
 fleet:['ship','spice','shipyard',6,'南洋香货'],
 kiln:['copper','porcelain','inkworks',5,'窑变彩瓷'],
 bank:['silver','guild','royalbank',9,'异地兑银'],
 mint:['copper','jiaozi','bank',2,'钱钞铸印'],
 shipyard:['iron','ship','mint',8,'船舶建造'],
 caravan:['horse','jade','teahouse',6,'西域护运'],
 royalbank:['goldleaf','silver','mint',9,'官银清算'],
 treasury:['herb','medicine','bank',4,'药材集采']
};
const terms=[
 // 工期、账期（分钟），基础毛利、最大波动、保费（基点）。
 ['急单',2,5,65,210,68],['常单',30,60,180,680,190],['长单',360,720,410,1350,365]
];
const paths=['工艺','仓储','票据'],policies=['保价','随行就市','浮动投保'],minute=60000;
const {min,max,ceil,floor,round}=Math,clamp=(x,a,b)=>min(b,max(a,x)),n=x=>Number.isSafeInteger(x)&&x>0?x:0;
const goods=new Map(ANCIENT_GOODS.map(g=>[g.id,g])),sites=new Map(ANCIENT_ESTATES.map(e=>[e.id,e]));
const init=()=>({plants:{},orders:[],seq:0});
const basePlant=()=>({tech:0,store:0,note:0,count:0,paid:0,claims:0});
function merge(a,b){
 const z=init();
 for(const part of [a,b]){
  for(const [id,h] of Object.entries(part?.plants||{})){
   if(!sites.has(id))continue;
   const u=z.plants[id]||=basePlant();
   for(const k of ['tech','store','note','count','paid','claims'])u[k]+=n(h[k])
  }
  for(const o of part?.orders||[])z.orders.push({...o,id:++z.seq})
 }
 return z
}
function info(c,e){
 const code=e.id.replace(/^p\d+_/,''),prefix=e.id.slice(0,-code.length),[src,out,partner,job,name]=recipes[code];
 const u=c.s.plants[e.id]||basePlant(),lv=n(c.p.estates?.[e.id]),up=min(lv,u.tech),store=min(lv,u.store),note=min(lv,u.note);
 const chain=!!n(c.p.estates?.[prefix+partner]),guild=c.f.guild97;
 const joint=!!guild?.runs?.some(r=>r.job===job&&r.stake>0&&!r.end)||!!guild?.log?.some(r=>r.job===job&&r.stake>0&&r.win);
 const hourly=lv?ceil(e.income*(up*.2+(chain&&u.count?min(3,lv)*.08:0))):0;
 const credit=lv?min(floor(e.cost*lv*.15),floor(u.paid*.06)+floor(e.cost*note*.05)):0;
 const cap=min(100,lv+store*3+Number(chain&&lv>0));
 return {u,lv,up,store,note,chain,joint,hourly,credit,cap,name,partner:sites.get(prefix+partner),src:goods.get(prefix+src),out:goods.get(prefix+out)}
}
function metrics(c){
 let value=0,hourly=0,credit=0,done=0;
 for(const id of Object.keys(c.s.plants)){
  const e=sites.get(id);if(!e)continue;
  const m=info(c,e);hourly+=m.hourly;credit+=m.credit;done+=m.u.count
 }
 for(const o of c.s.orders)value+=o.bill??o.cost;
 return {value,hourly,credit,synergy:done?min(5,1+floor(done/4)):0}
}
function facility(c){
 const e=sites.get(c.estate?.id)||ANCIENT_ESTATES[0];
 const d=info(c,e);
 const price=round(e.cost*Math.pow(1.42,d.lv));
 const upgrades=['tech','store','note'].map((k,i)=>({k,label:paths[i],lv:d.u[k],price:ceil(e.cost*[.09,.06,.08][i]*(1+d.u[k]*.2))}));
 return {...d,e,price,upgrades}
}
function quote(c,h){
 const {lv,cap,src,out,up,store,chain,joint}=h;
 const client=c.ui.supply==='client';
 const pos=c.p.holdings?.[src.id],ti=clamp(n(+c.ui.term),client?1:0,2),policy=client?0:clamp(n(+c.ui.policy),0,2),lots=client?1:clamp(n(+c.ui.lots),1,max(1,cap)),stock=c.ui.supply==='stock';
 const [label,duration,delay,base,vol,fee]=terms[ti],raw=n(MARKET[src.id]?.price),spot=n(MARKET[out.id]?.price),cost=raw*lots;
 const heat=clamp((c.macro.heat[out.sector]||0)-(c.macro.heat[src.sector]||0),-1,1);
 const points=base+min(100,up*16)+(chain?35:0)+(joint?45:0)+round(heat*85)-(c.macro.crisis?65:0);
 const margin=floor(cost*(policy?points:points-40)/10000);
 const premium=policy===2?ceil(cost*fee/10000):0;
 const charges=max(1,round(cost*TRADE_FEE_RATE))+premium;
 const pay=charges+(stock?0:cost),work=max(1,ceil(duration*(1-min(35,store*7)/100)));
 const capMove=policy?ceil(cost*vol/10000):0;
 const order={estate:h.e.id,raw:src.id,out:out.id,lots,spot,cost,charges,policy,capMove,margin,started:c.now,due:c.now+work*minute,final:c.now+(work+delay)*minute};
 // 委托人自带原料。库存始终属于委托人，不把原料价值计入玩家资产。
 if(client){
  const labor=max(1,floor(h.e.income*work/60*(.35+(joint?.05:0)+(chain?.05:0)+min(.12,.03*up))));
  Object.assign(order,{client:true,cost:0,charges:0,margin:labor})
 }
 let error='';
 if(!lv)error='需先置办这间产业';
 else if(!raw||!spot)error='等待行情更新';
 else if(c.s.orders.filter(o=>o.estate===h.e.id&&o.bill==null).length>=min(3,lv))error='生产线已满，交货后可接新单';
 else if(client&&c.s.orders.some(o=>o.estate===h.e.id&&o.client))error='上一笔来料加工回款后可再次承接';
 else if(c.s.orders.length>=24)error='全行在途及应收已满 24 笔';
 else if(stock&&n(pos?.qty)<lots)error='原料股持仓不足';
 else if(!client&&c.p.yuanbao<pay)error='现银不足，可选来料加工';
 return {order,label,work,delay,premium,stock,client,pay:client?0:pay,ti,error}
}
function invoice(o,price){
 const move=clamp(round(o.cost*(price/o.spot-1)*.35),-o.capMove,o.capMove);
 const claim=o.policy===2&&move<0?floor(-move*.8):0;
 return {bill:o.cost+o.margin+move+claim,claim}
}
function stress(c,shock){
 return c.s.orders.reduce((v,o)=>{
  if(o.bill!=null)return v;
  const ref=n(MARKET[o.out]?.price)||o.spot;
  return v+invoice(o,max(1,round(ref*(1-shock/100)))).bill-o.cost
 },0)
}
function discount(c,o){
 const {note}=info(c,sites.get(o.estate));
 const covered=Object.entries(c.f.funds||{}).reduce((v,[id,t])=>v+(/^(?:p\d+_)?bond_(?:ming|yongle)$/.test(id)?t.shares||0:0),0)>=o.bill;
 const rate=max(.0015, .006+(c.macro.crisis?.008:0)-min(.003,note*.0015)-(covered?.002:0));
 return {covered,fee:ceil(o.bill*rate)}
}
function receive(c,o,fee){
 const amount=o.bill-fee,profit=amount-o.cost-o.charges;
 const u=c.s.plants[o.estate]||=basePlant();
 u.paid+=amount;u.count++;
 c.p.yuanbao+=amount;
 c.f.totalRealizedPnl=round((c.f.totalRealizedPnl||0)+profit);
 return amount
}
function settle(c){
 const keep=[];let sent=0,money=0,paid=0,insured=0;
 for(const o of c.s.orders){
  if(o.bill==null&&c.now>=o.due){
   const price=n(MARKET[o.out]?.price)||o.spot;
   Object.assign(o,invoice(o,price),{close:price});
   const u=c.s.plants[o.estate]||=basePlant();u.claims+=o.claim;insured+=o.claim;sent++;
   c.impact(goods.get(o.out).sector,-min(.025,.003*o.lots))
  }
  if(o.bill!=null&&c.now>=o.final){money+=receive(c,o,0);paid++}
  else keep.push(o)
 }
 if(!sent&&!paid)return '';
 c.s.orders=keep;
 return '产业交货 '+sent+' 笔'+(insured?'，含保险赔款 '+fmt(insured):'')+'，到期 '+paid+' 笔，回款 '+fmt(money)
}
function act(c,key){
 const h=facility(c),{e,lv,price}=h;
 const check=(ok,msg)=>{if(!ok)throw Error(msg)};
 const spend=v=>{check(Number.isSafeInteger(v)&&v>0&&c.p.yuanbao>=v,'现银不足');c.p.yuanbao-=v};
 if(key==='acquire'){
  spend(price);(c.p.estates||={})[e.id]=lv+1;
  return (lv?'扩建':'置办')+e.name+'，基础时薪 +'+fmt(e.income)
 }
 if(key.startsWith('fit-')){
  const d=h.upgrades.find(x=>x.k===key.slice(4));
  check(d&&d.lv<lv,'请先扩建产业');spend(d.price);
  const u=c.s.plants[e.id]||=basePlant();u[d.k]++;
  return e.name+' · '+d.label+'改造至 '+u[d.k]+' 级'
 }
 if(key==='produce'){
  const q=quote(c,h),o=q.order;check(!q.error,q.error);if(!q.client)spend(q.pay);
  if(q.stock){
   const pos=c.p.holdings[o.raw];
   const gain=round(o.cost-pos.avgCost*o.lots);
   c.f.totalRealizedPnl=round((c.f.totalRealizedPnl||0)+gain);
   pos.qty-=o.lots;if(!pos.qty)delete c.p.holdings[o.raw]
  }
  o.id=++c.s.seq;c.s.orders.push(o);
  c.impact(h.src.sector,min(.025,o.lots*.003));
  return h.name+' × '+o.lots+'，'+(q.client?'来料加工，工钱 '+o.margin:q.stock?'已交原料股':'现金采购')+'，'+q.work+' 分钟后交货'
 }
 if(key.startsWith('discount-')){
  const idx=c.s.orders.findIndex(o=>String(o.id)===key.slice(9)),o=c.s.orders[idx];
  check(o?.bill>0&&c.now<o.final,'应收票据已结清或未交货');
  const {fee}=discount(c,o);check(o.bill>fee,'票面不足以支付贴现费');
  const amount=receive(c,o,fee);c.s.orders.splice(idx,1);
  return '产业票据贴现，实收 '+fmt(amount)+'，手续费 '+fee
 }
 throw Error('未知产业指令')
}
const buttons=(...items)=>'<div class="xbuttons">'+items.join('')+'</div>';
const clock=(end,now)=>ceil(max(0,end-now)/minute)+' 分钟';
const jobs=['粮行','绸庄','铁坊','茶社','药铺','瓷窑','镖局','书局','船厂','票号'];
function render(c){
 const h=facility(c),{e,lv,u,src,out,partner}=h,m=metrics(c),q=quote(c,h),o=q.order;
 const site=box(e.icon+' '+e.name+' · Lv.'+lv,
  line('基础时薪 + 改造',fmt(lv*e.income)+' + '+fmt(h.hourly))+
  line('本处履约 · 追加授信',u.count+' 笔 · '+sign(h.credit))+
  buttons(btn('acquire',(lv?'扩建':'置办')+' · '+fmt(h.price),!Number.isSafeInteger(h.price)||h.price>c.p.yuanbao,!lv))+
  '<p>每扩建一级，三种改造上限各升一级。工艺提高时薪和订单毛利，仓储增加批量并缩短工期，票据改造提高授信并降低贴现费。</p>'+
  buttons(...h.upgrades.map(d=>btn('fit-'+d.k,d.label+' '+d.lv+'/'+lv+(d.lv<lv?' · '+fmt(d.price):''),d.lv>=lv||d.price>c.p.yuanbao)))+
  line(partner.name,h.chain?'已配套':'待置办')+
  line('商会 · '+jobs[recipes[e.id.replace(/^p\d+_/,'')][3]],h.joint?'已协作':'待经营')+
  '<p>同埠配套使每单多 1 批，首笔回款后提升时薪。配套及同业正式经营或胜绩分别增加 0.35%、0.45% 毛利。</p>');
 const low=invoice(o,0).bill-o.cost-o.charges,high=o.margin+o.capMove-o.charges;
 const lotOptions=Array.from(new Set([1,2,3,5,10,20,50,h.cap,o.lots])).filter(v=>v>0&&v<=max(1,h.cap)).sort((a,b)=>a-b).map(v=>[v,v+' 批']);
 const plan=box(h.name+' · 生产委托',
  line('原料 · '+src.name,fmt(MARKET[src.id]?.price||0)+' × '+o.lots)+
  line('成品锚定 · '+out.name,fmt(o.spot))+
  buttons(select('supply',[['cash','现金采购'],['stock','持仓交割 · '+fmt(c.p.holdings?.[src.id]?.qty||0)+' 批'],['client','来料加工 · 无需垫资']],q.client?'client':q.stock?'stock':'cash'),q.client?'':select('lots',lotOptions,o.lots),
  select('term',terms.map((t,i)=>[i,t[0]+' · '+t[1]+' 分钟']).slice(q.client?1:0),q.ti),q.client?'':select('policy',policies.map((p,i)=>[i,p]),o.policy))+
  line('生产 · 交货后账期',q.work+' / '+q.delay+' 分钟')+
  line('手续费 · 保费',fmt(o.charges-q.premium)+' / '+fmt(q.premium))+
  line(q.client?'到期工钱':'到期损益区间',low===high?sign(low):sign(low)+' ～ '+sign(high))+
  buttons(btn('produce','签约 · 扣 '+fmt(q.pay)+' 现银'+(q.stock?' 和 '+o.lots+' 批股':''),!!q.error,true))+
  '<p>'+(q.error?q.error+'。':'')+(q.client?'委托方自备原料，每处可接一笔。工钱随产业时薪、工期、工艺与配套变化，按约定金额回款。':'保价锁定回款。浮动按成品股涨跌的 35% 调整，设涨跌上限。投保赔偿下跌差额的 80%。持仓交割按原料股现价入账。')+'</p>');
 const invoices=c.s.orders.filter(x=>x.bill!=null),pending=c.s.orders.filter(x=>x.bill==null);
 const schedule=[...c.s.orders].sort((a,b)=>a.final-b.final).map(x=>{
  const stage=x.bill==null,d=stage?null:discount(c,x),end=stage?x.due:x.final;
  return box(sites.get(x.estate).name+' · '+(stage?'生产中':'待回款'),
   line('编号 '+x.id+' · '+(x.client?'来料加工':policies[x.policy]),x.lots+' 批')+
   line(stage?'距交货':'距到账',clock(end,c.now))+
   bar(clamp(c.now-(stage?x.started:x.due),0,end-(stage?x.started:x.due)),end-(stage?x.started:x.due))+
   line('成本含费用',fmt(x.cost+x.charges))+
   (stage?line('按现价估算回款',fmt(invoice(x,MARKET[x.out]?.price||x.spot).bill)):
    line('到期回款 · 含保险赔款',fmt(x.bill)+' / '+fmt(x.claim))+
    line('贴现费'+(d.covered?' · 国债优惠':''),fmt(d.fee))+
    buttons(btn('discount-'+x.id,'立即贴现 · 收 '+fmt(x.bill-d.fee),x.bill<=d.fee))))
 }).join('');
 return stats(['在产',pending.length+' 笔'],['应收',fmt(invoices.reduce((a,x)=>a+x.bill,0))],['全行时薪增量',sign(m.hourly)],['商会协同',m.synergy+' / 5'])+
  '<div class="xgrid">'+site+plan+'</div>'+
  box('在途与应收 · '+c.s.orders.length+' / 24',
   line('全行生产原值及应收',fmt(m.value))+
   line('产业追加授信',sign(m.credit))+
   '<p>采购拉动原料板块，交货增加成品供给。生产结束后首次结算时定价，离线期间到期的票据自动收款。国债持仓不低于票面时，贴现费率减 0.2 个百分点。首笔回款开启商会协同，之后每 4 笔升一级。</p>')+
  (schedule?'<div class="xgrid">'+schedule+'</div>':'')
}
return {init,merge,metrics,render,act,settle,stress}
})(helpers),rules:(({box,stats,line,btn,select,fmt,sign,esc,bar})=>{
 const signals=['每次计划到点','危机爆发','进入牛市或狂热','转入熊市或股灾','贷款占授信 ≥ 70%','现银低于保留额','持有到期存单','所选股单跳跌 ≥ 3%','所选股单跳涨 ≥ 3%','行业景气超过 35%','贷款年息 ≥ 8%','现银超过保留额两倍'];
 const ops=['存入活期','提前还贷','申购国债','定投全指基金','申购所选基金','买入所选股','卖出所选股','活期提取','开立七天存单','赎回所选基金','空单减仓','扩建所选产业','收取到期存单','续存到期存单'];
 const intervals=[1,5,15,60,360,1440],amounts=[100,200,500,1000,2000,5000,10000,50000,200000,1000000],amountOpts=amounts.map(n=>[n,fmt(n)]),index=a=>a.map((n,i)=>[i,n]);
 const stockMap=new Map(ANCIENT_GOODS.map(g=>[g.id,g])),estateMap=new Map(ANCIENT_ESTATES.map(e=>[e.id,e])),fundMap=new Map(FINANCE_FUNDS.map(f=>[f.id,f]));
 const init=()=>({plans:[],done:0});
 const merge=(a,b)=>({plans:[...new Map([...a.plans,...b.plans].map(o=>[o.id,{...o,paused:true}])).values()],done:a.done+b.done});
 const debt=c=>c.f.loan?.principal||0;
 function fired(c,o){
  const g=stockMap.get(o.gid),m=MARKET[o.gid],r=m?.prev?m.price/m.prev-1:0;
  return [true,c.macro.crisis,['bull','mania'].includes(c.macro.regime),['bear','crash'].includes(c.macro.regime),debt(c)>0&&debt(c)>=.7*c.other.limit,c.p.yuanbao<o.reserve,c.f.fixedDeposits.some(d=>d.matureAt<=c.now),r<=-.03,r>=.03,c.macro.heat[g?.sector]>.35,c.other.banking.apr>=.08,c.p.yuanbao>o.reserve*2][o.when]
 }
 function fire(c,o){
  const p=c.p,f=c.f,cap=o.amount,n=Math.min(cap,Math.max(0,p.yuanbao-o.reserve)),g=stockMap.get(o.gid),m=MARKET[o.gid],id=o.op===2?'bond_yongle':o.op===3?'fund_all':o.fid;
  const pnl=v=>f.totalRealizedPnl=(f.totalRealizedPnl||0)+Math.round(v);
  if(o.op===0){if(!n)return;p.yuanbao-=n;p.deposit+=n}
  else if(o.op===1){const a=Math.min(n,debt(c));if(!a)return;p.yuanbao-=a;f.loan.principal-=a}
  else if([2,3,4].includes(o.op)){
   if(!n||!fundMap.has(id))return;
   const nav=getFundNav(id),pos=f.funds[id]||{shares:0,avgNav:nav},shares=pos.shares+n/nav;
   f.funds[id]={shares,avgNav:(pos.shares*pos.avgNav+n)/shares};p.yuanbao-=n
  }else if(o.op===5||o.op===6||o.op===10){
   if(!g||!m)return;
   const a=m.price,pos=p.holdings[g.id]||{qty:0,avgCost:0},sp=f.shorts[g.id];
   const fee=x=>Math.max(1,Math.round(x*TRADE_FEE_RATE));
   if(o.op===5){
    let count=Math.floor(n/(a*(1+TRADE_FEE_RATE)));if(count*a+fee(count*a)>n)count--;if(count<=0)return;
    const cost=count*a+fee(count*a);p.yuanbao-=cost;
    p.holdings[g.id]={qty:pos.qty+count,avgCost:Math.round((pos.qty*pos.avgCost+cost)/(pos.qty+count))}
   }else if(o.op===6){
    const count=Math.min(pos.qty,Math.floor(cap/a));if(!count)return;
    const sum=count*a-fee(count*a);p.yuanbao+=sum;pnl(sum-count*pos.avgCost);pos.qty-=count;if(!pos.qty)delete p.holdings[g.id]
   }else{
    if(!sp?.qty)return;
    const count=Math.min(sp.qty,Math.floor(cap/a));if(!count)return;
    const margin=Math.round(sp.margin*count/sp.qty),net=Math.max(0,margin+Math.round((sp.avgPrice-a)*count)-fee(a*count));
    p.yuanbao+=net;pnl(net-margin);sp.qty-=count;sp.margin-=margin;if(!sp.qty)delete f.shorts[g.id]
   }
   c.impact(g.sector,o.op===6?-.012:.012)
  }else if(o.op===7){
   const a=Math.min(cap,p.deposit);if(!a)return;p.deposit-=a;p.yuanbao+=a
  }else if(o.op===8){
   if(n<100||f.fixedDeposits.length>=500)return;
   const info=calcCustomFixedDeposit(7,'day');p.yuanbao-=n;f.fixedDeposits.push({principal:n,rate:info.totalRate,termMin:10080,termLabel:'7天',createdAt:c.now,matureAt:c.now+info.durationMs})
  }else if(o.op===9){
   const pos=f.funds[id];if(!pos?.shares)return;
   const nav=getFundNav(id),qty=Math.min(pos.shares,cap/nav),v=Math.round(qty*nav);if(!v)return;
   pos.shares-=qty;if(pos.shares<1e-8)delete f.funds[id];p.yuanbao+=v;pnl(v-qty*pos.avgNav)
  }else if(o.op===11){
   const e=estateMap.get(o.eid);if(!e)return;
   const lv=p.estates[e.id]||0,cost=Math.round(e.cost*1.42**lv);if(n<cost)return;
   p.estates[e.id]=lv+1;p.yuanbao-=cost
  }else if(o.op===12||o.op===13){
   const i=f.fixedDeposits.findIndex(d=>d.matureAt<=c.now&&d.principal<=cap);if(i<0)return;
   const old=f.fixedDeposits.splice(i,1)[0],interest=Math.round(old.principal*old.rate);pnl(interest);
   if(o.op===12)p.yuanbao+=old.principal+interest;
   else{
    const info=calcCustomFixedDeposit(30,'day');
    f.fixedDeposits.push({principal:old.principal+interest,termMin:43200,termLabel:'30天',rate:info.totalRate,createdAt:c.now,matureAt:c.now+info.durationMs})
   }
  }else return;
  return true
 }
 function settle(c){
  const msg=[];
  for(const o of c.s.plans){
   if(o.paused||!o.left||c.now<o.next||!fired(c,o))continue;
   const start=c.p.yuanbao;const ok=fire(c,o);
   o.next=c.now+o.mins*60000;
   if(ok){o.left--;c.s.done++;msg.push(ops[o.op]+' '+sign(c.p.yuanbao-start))}
   else msg.push(ops[o.op]+' · 金额或持仓不足，跳过本期')
  }
  c.s.plans=c.s.plans.filter(o=>o.left);return msg.join('，')
 }
 function describe(o){
  const g=stockMap.get(o.gid),fund=fundMap.get(o.fid),e=estateMap.get(o.eid);
  const products=[...new Set([([7,8,9].includes(o.when)||[5,6,10].includes(o.op))?g?.name:'',[4,9].includes(o.op)?fund?.name:'',o.op===11?e?.name:''].filter(Boolean))];
  return signals[o.when]+' → '+ops[o.op]+' '+esc(products.join(' · '))+' · 每次上限 '+fmt(o.amount)+' · 保留 '+fmt(o.reserve)+' · 间隔 '+o.mins+' 分钟 · 剩 '+o.left+' 次'
 }
 function plan(c){
  const u=c.ui;
  return {when:+(u.signal||0),op:+(u.op||0),amount:+(u.amount||100),reserve:+(u.reserve||100),left:+(u.left||3),mins:+(u.mins||5),gid:c.goods.id,fid:c.fund.id,eid:c.estate.id}
 }
 function act(c,k){
  const s=c.s;
  if(k==='add'){
   const o=plan(c);if(s.plans.length>=8)throw Error('请先撤销一条计划');
   if(!signals[o.when]||!ops[o.op]||!amounts.includes(o.amount)||![0,...amounts].includes(o.reserve)||!intervals.includes(o.mins)||![1,3,5,10,20].includes(o.left))throw Error('参数无效');
   if(o.when===5&&[0,1,2,3,4,5,8,11].includes(o.op))throw Error('低于保留额时不能继续支出，请改为提取活期、卖出或赎回。');
   o.id=crypto.getRandomValues(new Uint32Array(2)).join('-');o.next=c.now+o.mins*60000;
   s.plans.push(o);return '新委托 · '+describe(o)
  }
  if(k==='halt'){s.plans.forEach(o=>o.paused=true);return '全部资金调度已暂停'}
  const [verb,id]=k.split(':'),o=s.plans.find(t=>t.id===id);if(!o)throw Error('计划已结束');
  if(verb==='cancel'){s.plans=s.plans.filter(t=>t!==o);return '撤销 · '+describe(o)}
  if(verb==='pause'){o.paused=!o.paused;o.next=c.now+o.mins*60000;return o.paused?'已暂停该计划':'已恢复该计划'}
  throw Error('未知委托')
 }
 function render(c){
  const o=plan(c),s=c.s;
  return '<div class="xgrid">'+box('条件调度',line('触发条件',select('signal',index(signals),o.when))+line('执行动作',select('op',index(ops),o.op))+line('单次上限',select('amount',amountOpts,o.amount))+line('现银底线',select('reserve',[[0,'0'],...amountOpts],o.reserve))+line('间隔',select('mins',intervals.map(n=>[n,n+' 分钟']),o.mins))+line('次数',select('left',[1,3,5,10,20].map(n=>[n,n]),o.left))+'<p>'+describe(o)+'</p>'+btn('add','创建委托',s.plans.length>=8,true))+
  box('调度队列',stats(['执行次数',s.done],['当前计划',s.plans.length])+'<p>下单时锁定标的。支出保留现银，卖出和空单平仓按市值设上限。到点后等条件触发，余额或持仓不足跳过一期。离线回来每条最多执行一次。按建立顺序运行。到期存单每次处理一笔本金不超过上限的存单，续存按本息再存 30 天。</p>'+btn('halt','暂停全部调度',!s.plans.some(o=>!o.paused))+s.plans.map(t=>'<p>'+describe(t)+'</p>'+line(t.paused?'已暂停':t.next<=c.now?'等待触发':'下次检查',t.paused?'—':new Date(t.next).toLocaleTimeString())+'<div class="xbuttons">'+btn('pause:'+t.id,t.paused?'恢复':'暂停')+btn('cancel:'+t.id,'撤销')+'</div>').join(''))+'</div>'
 }
 return {init,merge,act,render,settle,metrics:()=>({value:0})}
})(helpers)};
mods.cycle=Economy104(helpers);
const keys=Object.keys(mods),sectors=Object.keys(MARKET_SECTORS),tabs={cycle:'经济全景',home:'金融总览',banking:'存贷与债券',markets:'交易与对冲',industry:'产业链',rules:'资金调度',stress:'风险推演',ledger:'资金流水'};
const mapOf=a=>new Map(a.map(o=>[o.id,o])),stocks=mapOf(ANCIENT_GOODS),funds=mapOf(FINANCE_FUNDS),shops=mapOf(ANCIENT_ESTATES);
const el=document.createElement('dialog');el.id='clearing101';el.setAttribute('aria-label','九州金融总览');document.body.append(el);
let owner=null,tab='home',ui={},pending=null,note='',choices={},lastPulse=0,active=false,serial=0;
const get=(p=PROFILE)=>p.finance?.network101;
const fresh=()=>({logs:[],heat:{},...Object.fromEntries(keys.map(k=>[k,mods[k].init()]))});
function merge(a,b){
 if(!a||!b)return structuredClone(a||b||fresh());
 const r=fresh();for(const k of keys)r[k]=mods[k].merge(a[k]||mods[k].init(),b[k]||mods[k].init());
 r.logs=[...new Map([...a.logs,...b.logs].map(l=>[l.id,l])).values()].sort((l,m)=>m.t-l.t).slice(0,120);
 r.heat={...b.heat,...a.heat};return r
}
// Each row is the buyer of inputs from the six sectors: cheaper inputs benefit margins, stronger customers lift demand.
const links=[[0,-3,-2,4,2,4],[2,0,-1,0,1,4],[1,1,0,-1,3,5],[4,-2,-2,0,3,3],[3,2,2,2,0,3],[5,5,-4,2,2,0]];
function macro(p=PROFILE,crisis=isFinancialCrisisActive(),now=Date.now()){
 const regime=crisis?'crisis':(MACRO_REGIMES[MARKET_META.regimeIdx]?.id||'sideways'),heat={},flow={},s=get(p);
 const raw=({bull:.042,mania:.058,sideways:.035,bear:.029,crash:.022,crisis:.085})[regime]||.035;
 const weight=s?.cycle?.seq&&s.cycle.auto?1:0;
 const rates=weight?clip(raw*.60+(s.cycle.e.rate-.025)*.40,.02,.09):raw;
 for(const k of sectors){const pulse=s?.heat?.[k];flow[k]=pulse?pulse.v*Math.exp(-max(0,now-pulse.t)/75000):0;
  heat[k]=clip((MARKET_META.sectorHeat?.[k]||0)/.035+flow[k]+weight*(s?.cycle?.heat?.[k]||0),-1,1)}
 const drift={};for(const [i,k] of sectors.entries()){
   drift[k]=clip(flow[k]*.009+weight*(s?.cycle?.heat?.[k]||0)*.006+links[i].reduce((sum,v,j)=>sum+v*heat[sectors[j]],0)*.00036+(.035-rates)*(k==='finance'?.042:.018),-.011,.011)
 }
 return {regime,crisis,rates,heat,flow,drift}
}
function impulse(f,k,v,now=Date.now()){
 if(!sectors.includes(k)||!Number.isFinite(v))return;
 const s=f.network101??=fresh(),t=s.heat[k];
 s.heat[k]={v:clip((t?t.v*Math.exp(-max(0,now-t.t)/75000):0)+v,-.32,.32),t:now}
}
function entry(s,type,label,delta,now){
 s.logs.unshift({type,label:String(label).slice(0,260),delta:round(delta),t:now,id:now+'-'+(++serial)+'-'+Math.random().toString(36).slice(-6)});s.logs.length=min(s.logs.length,120)
}
function record(label,delta=0,k=null,v=0,f=PROFILE.finance){
 if(!f)return;
 const now=Date.now(),s=f.network101??=fresh();
 entry(s,'legacy',label,delta,now);if(k)impulse(f,k,v,now)
}
function selection(){
 return {goods:stocks.get(choices.goods||selectedGoodId)||ANCIENT_GOODS[0],fund:funds.get(choices.fund||selectedFundId)||FINANCE_FUNDS[0],estate:shops.get(choices.estate)||ANCIENT_ESTATES[0]}
}
function measures(p=PROFILE,eco=macro(p),now=Date.now()){
 const f=p.finance||{},n=get(p),out={};
 for(const k of keys)out[k]=mods[k].metrics({p,f,s:n?.[k]||mods[k].init(),macro:eco,now,...selection()});
 out.value=keys.reduce((a,k)=>a+round(out[k].value||0),0);
 out.limit=max(0,floor(out.banking.credit+out.industry.credit+out.cycle.credit));return out
}
function ctx(p,k,now,tick=false){
 const f=p.finance,n=f.network101||fresh(),eco=macro(p,undefined,now);
 return {p,f,s:n[k]||mods[k].init(),now,tick,macro:eco,ui:(ui[k]??={}),other:measures(p,eco,now),...selection(),
 log:(label,delta=0)=>entry(n,k,label,delta,now),impact:(sec,val)=>impulse(f,sec,val,now)}
}
function draft(p){
 const f={fixedDeposits:[],funds:{},shorts:{},totalRealizedPnl:0,...structuredClone(p.finance||{})};
 f.network101??=fresh();f.network101.cycle??=mods.cycle.init();f.loan??={principal:0,borrowedAt:0};
 return {...p,finance:f,estates:structuredClone(p.estates||{}),holdings:structuredClone(p.holdings||{})}
}
function write(p,ref){
 const fail=()=>{throw Error('存档未写入。请检查剩余空间或刷新过期页面。')};
 if(ref!==PROFILE||!Credit89.check())fail();
 const {finance,yuanbao,estates,holdings,deposit}=p;
 if(![yuanbao,deposit,finance.loan.principal].every(n=>Number.isSafeInteger(n)&&n>=0)||
  !Number.isFinite(finance.totalRealizedPnl)||Object.values(holdings).some(t=>t&&(!Number.isSafeInteger(t.qty)||t.qty<0))||
  Object.values(finance.funds).some(t=>t&&(!Number.isFinite(t.shares)||t.shares<0)))throw Error('资产校验未通过，交易取消');
 const card=Credit89.read();
 if(!W81.persist({finance,yuanbao,deposit,estates,holdings,credit89:{...card,revision:card.revision+1}}))fail();
 window.Guild97?.financePosted?.(p===PROFILE?p:ref,card.revision);window.__wssScheduleAccountSync?.()
}
function settle(tick=false){
 if(active||!get()||Credit89.stale||window.__wssCanWrite81?.()===false)return false;
 const n=get(),clock=Date.now();
 if(!mods.cycle.due(n.cycle,clock)&&!n.markets.orders.length&&!n.markets.options.some(t=>t.end<=clock)&&!n.industry.orders.some(o=>(o.bill==null?o.due:o.final)<=clock)&&!n.banking.bills.some(t=>t.end<=clock)&&!n.banking.caps.some(t=>t.end<=clock)&&!n.rules.plans.some(t=>!t.paused&&t.next<=clock))return false;
 active=true;
 try{
  const ref=PROFILE,now=Date.now(),p=draft(ref);let changes=0;
  for(const k of keys){
   const last=p.finance.network101.logs[0],old=p.yuanbao,res=mods[k].settle(ctx(p,k,now,tick));
   if(res){if(last===p.finance.network101.logs[0])entry(p.finance.network101,k,res,p.yuanbao-old,now);changes++}
  }
  if(changes){write(p,ref);if(el.open){pending=null;note='自动结算完成，已更新账本';paint()}return true}
 }catch(e){if(el.open){note=e.message;flash(note)}else console.warn('钱庄结算',e.message)}
 finally{active=false}
 return false
}
function simulate(k,commit=false){
 if(owner!==PROFILE||!Credit89.check())throw Error('存档已切换，请重新打开钱庄');
 const p=draft(PROFILE),now=Date.now(),c=ctx(p,tab,now),from=c.other;
 c.commit=commit;
 const label=mods[tab].act(c,k);
 if(!label)throw Error('无可执行的交易');
 const delta=p.yuanbao-PROFILE.yuanbao;
 if(!Number.isSafeInteger(delta)||p.yuanbao<0)throw Error('现银不足');
 const after=measures(p,c.macro,now);
 entry(p.finance.network101,tab,label,delta,now);
 return {k,label,delta,p,from,after,time:now}
}
function preview(k){
 try{
  const prior=pending;pending=null;
  if(prior&&settle())return;
  const deal=simulate(k,!!prior);
  if(prior&&(tab!=='cycle'||ui.cycle.view!=='bourse'||abs(MARKET[selection().goods.id]?.price/prior.spot-1)<=.05)&&prior.k===k&&prior.label===deal.label&&(!['markets','industry','banking'].includes(tab)||Math.abs(MARKET[selection().goods.id]?.price/prior.spot-1)<=.05&&Math.abs(getFundNav(selection().fund.id)/prior.nav-1)<=.05)&&deal.time-prior.time<=30000&&abs(deal.delta-prior.delta)<=abs(prior.delta)*.05&&prior.cash===PROFILE.yuanbao&&prior.rev===Credit89.read().revision){
   write(deal.p,owner);note=tab==='cycle'&&k==='advance'?'第 '+deal.p.finance.network101.cycle.e.month+' 期已结算 · 查看「月报与对账」':deal.label;paint();refresh();return
  }
  pending={k,nav:getFundNav(selection().fund.id),label:deal.label,spot:MARKET[selection().goods.id]?.price,delta:deal.delta,cash:PROFILE.yuanbao,time:deal.time,rev:Credit89.read().revision};
  const {label,delta,from,after,p}=deal;
  el.querySelector('.xconfirm').innerHTML='<div><h3>'+(prior?'报价变化，请重新核对':'核对交易')+'</h3><p>'+esc(label)+'</p>'+
   (tab==='cycle'?(k==='advance'?stats(['备付金',fmt(p.finance.network101.cycle.pools.cash)],['经济账户净值',fmt(from.cycle.value)]):stats(['现银变动',sign(delta)],['成交后备付金',fmt(p.finance.network101.cycle.pools.cash)],['授信变化',sign(after.limit-from.limit)],['成交后现银',fmt(p.yuanbao)])):stats(['现银变动',sign(delta)],['成交后余额',fmt(p.yuanbao)],['授信变化',sign(after.limit-from.limit)],['贷款余额',fmt(p.finance.loan.principal)]))+
   '<p>按确认时行情成交。现银变化与预览相差超过 5% 或超过 30 秒会重新报价。</p><div class="xbuttons">'+
   cmd('cancel','返回修改')+cmd('accept','确认执行','xgold')+'</div></div>';
  el.querySelector('.xconfirm').hidden=false;el.querySelector('main').inert=true;el.querySelector('.xconfirm [data-go="accept"]').focus({preventScroll:true})
 }catch(e){pending=null;note=e.message;paint();flash(note)}
}
const cmd=(k,t,cls='')=>'<button class="'+cls+'" type="button" data-go="'+esc(k)+'">'+t+'</button>';
function flash(s){const t=el.querySelector('.xnote');if(t){t.textContent=s;t.hidden=false}}
function refresh(){if(currentTab==='finance')renderFinanceView()}
const money=p=>p.finance?.loan?.principal||0;
function values(){
 const v=getFinancePortfolioValues();return {...v,net:PROFILE.yuanbao+PROFILE.deposit+v.fixedVal+v.investTotal-money(PROFILE)}
}
function guild(q){
 if(!q.stake)return;
 const m=macro(),v=measures(PROFILE,m),sec=['grain_salt','textile','military','textile','grain_salt','luxury','maritime','textile','maritime','finance'][q.job];
 const n=v.industry.synergy;q.cost=max(1,q.cost-n);q.d=max(1,q.d+floor(n/2)+round(m.heat[sec]*2));
 q.rate=clip(q.rate+round((v.banking.apr-.065)*60),1,10);
 q.link101='产业降本 '+n+' · 市场客流 '+sign(round(m.heat[sec]*2))+' · 联动月息 '+q.rate+'%'
}
function guildResult(f,q,delta){
 if(!q.stake)return;
 const k=['grain_salt','textile','military','textile','grain_salt','luxury','maritime','textile','maritime','finance'][q.job];
 record('商会结账 · '+MARKET_SECTORS[k].name+' · 净损益 '+sign(delta),q.stake+delta,k,clip(delta/max(q.stake,1)*.2,-.12,.08),f)
}
function stress(shock){
 if(!get())return 0;
 return ['markets','industry','banking','cycle'].reduce((a,k)=>a+(mods[k].stress?.(ctx(PROFILE,k,Date.now()),shock)||0),0)
}
function pulse(){
 if(document.hidden||window.__WSS_TITLE_ACTIVE||currentTab==='play'&&typeof G!=='undefined'&&G&&!G.over)return;
 const now=Date.now();
 if(el.open&&tab==='cycle'&&!pending){
  const s=get()?.cycle,t=el.querySelector('[data-countdown]'),b=el.querySelector('[data-do=advance]');
  if(b)b.disabled=!!s&&now<s.quick;
  if(t&&s?.auto&&s.next)t.textContent=ceil(max(0,s.next-now)/1000)+' s'
 }
 if(now-lastPulse>=15000){lastPulse=now;if(settle())refresh()}
}

const opt=a=>a.map((n,i)=>[i,n]);
function targets(k){
 const {goods:g,fund:f,estate:e}=selection(),pick=(category,src,item)=>{
  const port=item.port||0,arr=src.filter(o=>(o.port||0)===port);
  return '<label><small>'+({goods:'关联商股',fund:'关联基金',estate:'经营产业'})[category]+'</small><div>'+select('@'+category,opt(Exchange91.ports),port)+select('#'+category,arr.map(o=>[o.id,o.name.split(' · ').at(-1)]),item.id)+'</div></label>'
 };
 return '<div class="xtargets">'+(k==='industry'?'':pick('goods',ANCIENT_GOODS,g)+(k==='broker'?'':pick('fund',FINANCE_FUNDS,f)))+(['industry','rules'].includes(k)?pick('estate',ANCIENT_ESTATES,e):'')+'</div>'
}
const time=t=>new Date(t).toLocaleString(document.documentElement.lang,{month:'numeric',day:'numeric',hour:'2-digit',minute:'2-digit'});
function journal(p,all=false){
 const logs=get(p)?.logs||[],filter=ui.ledger?.kind||'all',rows=logs.filter(l=>!all||filter==='all'||l.type===filter);
 return box(all?'资金流水':'最近结算',(all?select('kind',[['all','全部来源'],['legacy','原钱庄与商会'],...keys.map(k=>[k,tabs[k]])],filter):'')+
 (rows.length?rows.slice(0,all?120:4).map(l=>'<article class="xlog"><small>'+time(l.t)+' · '+(tabs[l.type]||'钱庄')+'</small><span>'+esc(l.label)+'</span><b class="'+(l.delta<0?'xdown':'xup')+'">'+sign(l.delta)+'</b></article>').join(''):'<p>成交和到期后，这里会显示现银变化。</p>')+
 (all?'<p>保留最近 120 条，金额是本笔现银变动。换仓、收到票据和保单不一定产生现银。显示钱庄业务，不含商城和对局。</p>':cmd('ledger','查阅流水')))
}
function distribution(v,m){
 const rows=[['现银',PROFILE.yuanbao,'#ffda92'],['存款',v.fixedVal+PROFILE.deposit,'#5ed6cd'],['商股与空单',v.stockVal+v.shortEquity,'#fb8b70'],['国债基金',v.fundVal,'#889feb'],['票据与期权',m.banking.value+m.markets.value,'#c29df2'],['库存与应收',m.industry.value,'#92c897'],['经济账户',m.cycle.value,'#6ebcb4'],['商会出资',v.guildVal,'#cb8f62']];
 const total=rows.reduce((a,r)=>a+r[1],0);
 return '<div class="xalloc">'+rows.map(([t,n,col])=>'<i style="flex:'+max(0,n)+';background:'+col+'"></i>').join('')+'</div>'+rows.map(([t,n,col])=>line('<i style="background:'+col+'"></i>'+t,fmt(n))).join('')+line('减去贷款本金',sign(-money(PROFILE)))
}
function home(){
 const v=values(),m=measures(),b=m.banking,h=getHourlyFinanceRate(),p=PROFILE,d=money(p),n=get()||fresh(),cap=max(0,m.limit-d);
 const points=sectors.map((k,i)=>line(MARKET_SECTORS[k].name,'<span class="'+(macro().heat[k]>=0?'xup':'xdown')+'">'+sign(round(macro().heat[k]*100))+'</span>'));
 return '<div class="xhero"><small>九州钱庄　/　资产净值</small><h2>'+fmt(v.net)+' <small>元宝</small></h2>'+
 '<p>基准年息 '+pct(macro().rates)+'　·　'+(MACRO_REGIMES[MARKET_META.regimeIdx]||MACRO_REGIMES[2]).name+'</p>'+
 '<div class="xbuttons">'+cmd('banking','管理信用','xgold')+cmd('rules','设置资金调度')+cmd('guild','商会经营')+'</div></div>'+
 stats(['信用评级',b.grade+' · '+b.score],['剩余授信',fmt(cap)],['时薪净额',sign(h.totalExact)],['履约协同',m.industry.synergy+' / 5'])+
 '<div class="xgrid">'+box('资产分布',distribution(v,m))+
 box('贷款与流动性',line('授信使用',fmt(d)+' / '+fmt(m.limit))+bar(d,m.limit)+line('贷款年利率',pct(b.apr))+line('活期年利率',pct(b.savings))+line('随时可用',fmt(PROFILE.yuanbao+p.deposit))+line('持股保护规模',fmt(m.markets.cover))+line('在途与应收',fmt(m.industry.value))+
 '<p>'+(d>m.limit?'负债超过当前授信，新借款暂停。可归还贷款或提升抵押价值。':d?'借款利息优先从时薪扣除，息差不足会增加贷款本金。':'存款、持仓、产业、商会盈利和票据共同决定授信。')+'</p>'+cmd('stress','推演风险'))+
 box('每小时现金流',line('产业经营',sign(h.estateIncome))+line('其中改造增收',sign(m.industry.hourly))+line('活期利息',sign(h.bankInterestExact))+line('国债利息',sign(h.bondInterestExact))+line('贷款成本',sign(-h.loanCostExact))+
 '<p>按小时结算并保留小数。债券与产业到期款到账后，资金调度按顺序执行。</p>'+cmd('industry','经营产业链'))+
 box('行业景气',points.join('')+'<p>景气影响关联商股、基金净值、生产毛利与商会客流。行业间会传导需求和成本变化。</p>'+cmd('markets','交易与对冲'))+
 box('资金如何流转','<p>可从存入活期开始。用授信采购原料，或交付已有原料股。生产交货后可贴现，也可等到期收款，再通过资金调度归还贷款。</p>'+
 '<p>行业景气改变交货利润，改造产业提高小时收益，履约为正式商会降低成本。商会结账又会影响行业热度和授信。</p>'+
 '<div class="xbuttons">'+cmd('saving','存款与基金')+cmd('trade','商股行情')+cmd('estate','九州产业')+'</div>')+journal(p)+'</div>'
}
function stressPage(){
 const u=ui.stress??={},v=values(),p=PROFILE,m=measures(),f=p.finance,b=m.banking;
 const shock=+(u.shock??20),bp=+(u.bp??200),loss=+(u.loss??30);
 let shortDiff=0,stockDiff=0,fundDiff=0;
 for(const [id,a] of Object.entries(p.holdings||{}))if(a?.qty&&MARKET[id])stockDiff+=a.qty*(max(1,round(MARKET[id].price*(1-shock/100)))-MARKET[id].price);
 for(const [id,a] of Object.entries(f.shorts||{}))if(a?.qty&&MARKET[id])shortDiff+=max(0,round(a.margin+(a.avgPrice-max(1,round(MARKET[id].price*(1-shock/100))))*a.qty));
 shortDiff-=v.shortEquity;
 for(const [id,a] of Object.entries(f.funds||{}))if(a?.shares&&funds.get(id)?.kind!=='bond'){
  const nav=getFundNav(id);fundDiff+=round(a.shares*max(.2,nav*(1-shock/100)))-round(a.shares*nav)
 }
 const hedge=stress(shock),total=stockDiff+shortDiff+fundDiff+hedge;
 const r=getHourlyFinanceRate(),d=money(p),cost=max(0,bp)*max(0,d-b.protectedDebt)/10000/8760+min(0,bp)*d/10000/8760;
 const forecast=r.totalExact-r.estateIncome*loss/100-clip(cost,-r.loanCostExact,Infinity);
 const credit=max(0,round(m.limit-(b.limitParts.stock+b.limitParts.fund)*shock/100));
 return '<div class="xgrid">'+box('模拟冲击',line('商股和非国债基金',select('shock',[-40,-20,-10,0,10,20,30,50].map(n=>[n,sign(-n)+'%']),shock))+line('贷款利率变化',select('bp',[-200,0,100,200,400,600].map(n=>[n,sign(n/100)+'%']),bp))+line('产业减产',select('loss',[0,10,30,50,80,100].map(n=>[n,n+'%']),loss))+
 '<p>按同幅度行情估算，期权和生产订单假设立即交割。授信按当前抵押折扣近似，不包含二次评级变化。受保护本金免计模拟加息。不会操作真实持仓。</p>'+cmd('markets','管理对冲'))+
 box('推演结果',stats(['模拟净值',fmt(v.net+total)],['估计损益',sign(total)],['新时薪',sign(forecast)],['估计授信缺口',fmt(max(0,d-credit))])+line('商股',sign(stockDiff))+line('基金',sign(fundDiff))+line('空单',sign(shortDiff))+line('合约、票据和订单',sign(hedge))+line('未来三十日经营净额',sign(round(forecast*720)))+cmd('banking','查看借款与保单'))+'</div>'+
 box('情景对照',[-40,-20,0,20,40].map(n=>line('行情 '+sign(-n)+'%　·　合约、票据和订单估值变动',sign(stress(n)))).join(''))+
 box('行业联动',sectors.map((k,i)=>line(MARKET_SECTORS[k].name+'　'+links[i].map((v,j)=>v?((v>0?'＋':'−')+MARKET_SECTORS[sectors[j]].name):'').join(' '),sign(round(macro().drift[k]*10000))+' bp')).join('')+'<p>加号表示需求带动，减号表示原料挤压。右侧为下一轮额外价格倾向，100 bp 等于 1%。市场仍有随机波动。</p>')
}
function paint(reset=false){
 const scroll=reset?0:el.scrollTop,x=el.querySelector('nav')?.scrollLeft||0;
 const content=tab==='cycle'?mods.cycle.render(ctx(PROFILE,'cycle',Date.now()),targets):tab==='home'?home():tab==='ledger'?journal(PROFILE,true):tab==='stress'?stressPage():targets(tab)+mods[tab].render(ctx(PROFILE,tab,Date.now()));
 el.innerHTML='<header><b>九州钱庄</b><span data-cash>现银 '+fmt(PROFILE.yuanbao)+'</span>'+cmd('reload','刷新行情')+cmd('close','✕')+'</header><nav>'+Object.entries(tabs).map(([k,t])=>cmd(k,t,k===tab?'xon':'')).join('')+'</nav><div role="status" class="xnote" '+(!note?'hidden':'')+'>'+esc(note)+'</div><main>'+content+'</main><div class="xconfirm" hidden></div>';
 el.scrollTop=scroll;
 const nav=el.querySelector('nav'),item=nav.querySelector('.xon');nav.scrollLeft=reset?item.offsetLeft-nav.offsetLeft-14:x
}
function open(k='home',estate){
 owner=PROFILE;choices={goods:selectedGoodId,fund:selectedFundId,estate:estate||Object.keys(PROFILE.estates||{}).find(id=>PROFILE.estates[id]>0&&shops.has(id))||ANCIENT_ESTATES[0].id};
 tab=Object.hasOwn(tabs,k)?k:'home';note='';ui={};pending=null;
 settle();paint(true);if(!el.open)el.showModal()
}
el.addEventListener('cancel',e=>{if(pending){e.preventDefault();pending=null;paint()}});
el.onclose=()=>{if(el.open)return;el.textContent='';pending=null;owner=null;refresh()};
el.addEventListener('change',e=>{
 if(!el.contains(e.target)||owner!==PROFILE||pending)return;
 const k=e.target.dataset.choice,v=e.target.value;if(!k)return;
 if(k.startsWith('@')){
  const key=k.slice(1),src={goods:ANCIENT_GOODS,fund:FINANCE_FUNDS,estate:ANCIENT_ESTATES}[key];
  const old=src.find(a=>a.id===choices[key])?.id.replace(/^p\d+_/,'');
  choices[key]=src.find(a=>(a.port||0)===+v&&a.id.replace(/^p\d+_/,'')===old)?.id||src.find(a=>(a.port||0)===+v).id
 }else if(k.startsWith('#'))choices[k.slice(1)]=v;
 else if(tab==='cycle')(ui.cycle[ui.cycle.view||'cycle']??={})[k]=v;
 else (ui[tab]??={})[k]=v;
 note='';paint()
});
el.onclick=e=>{
 const b=e.target.closest('button');if(!b||!el.contains(b)||b.disabled)return;
 if(owner!==PROFILE){el.close();return}
 const k=b.dataset.go;
 if(pending){if(k==='cancel'){pending=null;paint()}else if(k==='accept')preview(pending.k);return}
 if(b.dataset.econ&&tab==='cycle'){ui.cycle.view=b.dataset.econ;note='';paint(true);return}
 if(k==='close'){el.close();return}
 if(k==='guild'){el.close();Guild97.open();return}
 const jump={saving:[2,3],trade:[1,1],estate:[4,5]}[k];
 if(jump){el.close();document.querySelector('#desk-bank92')?.children[jump[0]]?.click();document.querySelector('#phone-finance')?.children[jump[1]]?.click();return}
 note='';if(settle()){note='结算后请重新核对余额';paint();return}
 if(b.dataset.do){preview(b.dataset.do);return}
 if(k==='reload'){paint();return}
 if(Object.hasOwn(tabs,k)){tab=k;paint(true)}
};
function ribbon(){
 const v=measures(),r=v.banking,sec=selection().goods.sector;
 const data={credit101:r.grade+' '+r.score+' · 可借 '+fmt(max(0,v.limit-money(PROFILE))),rate101:pct(r.apr),saving101:pct(r.savings),link101:'行业景气 '+sign(round(macro().heat[sec]*100)),rev101:'产业增收 '+sign(v.industry.hourly)+'/时'};
 for(const [id,val] of Object.entries(data)){const z=document.getElementById(id);if(z)z.textContent=val}
 if(el.open&&owner!==PROFILE)el.close()
}
return {open,merge,measures,macro,settle,pulse,guild,guildResult,stress,record,ribbon}
})();
