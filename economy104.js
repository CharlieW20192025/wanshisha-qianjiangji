/* 九州经济月 · 所有变更都在 Fin101 草稿中完成。清算池净转账合计恒等于零。 */
window.Economy104=helpers=>{
'use strict';
const {box,stats,line,btn,select,fmt,sign,esc,bar}=helpers;
const {floor,round,ceil,min,max,abs}=Math,clamp=(n,l,h)=>min(h,max(n,l)),pct=n=>(n*100).toFixed(2)+'%',monthMs=180000,stepsMax=12;
const names={cycle:'资产与时钟',bank:'银行经营',bourse:'证券市场',cover:'保险与再保',deriv:'期货与外汇',housing:'房地产',company:'企业经营',civic:'财政与民生',lab:'压力测试',report:'月报与对账'};
const pools={cash:'清算备付金',wallet:'钱庄现银',bank:'银行间市场',local:'自营银行',insurance:'保险资金',reinsure:'再保险',market:'证券与经纪',folk:'居民',house:'房地产',foreign:'外贸结算',supply:'供应商',company:'企业',public:'财政',issuer:'上市公司'};
const events={calm:'平稳运行',boom:'需求扩张',fire:'园区火灾',storm:'风暴登陆',crash:'资产抛售',recession:'订单衰退',export:'出口放量',squeeze:'资金紧缩'};
const initial=()=>({month:1,shock:'calm',rate:.065,credit:1,demand:100,wage:100,home:100,jobs:100,rent:100,fx:735,cost:100,inflation:.024,defaultRate:.025});
const parts={civic:(({box,stats,line,btn,select,fmt,sign,esc,bar})=>{
 const {floor,min,max,ceil,round}=Math,pct=n=>(n*100).toFixed(2)+'%';
 const types=['港埠扩建','河堤加固','驿路改造'],sectors=['maritime','military','textile'];
 const init=()=>({opening:460,debt:[],works:[0,0,0],serial:0,arrears:0,loss:0,income:0,spend:0,tax:0,rescue:0,order:0,won:0,confidence:100,breach:0});
 function merge(a,b){
  const s=init();s.opening=a.opening+b.opening;s.confidence=min(a.confidence,b.confidence);
  s.works=a.works.map((v,i)=>min(100,v+b.works[i]));
  s.debt=[...a.debt,...b.debt].map(t=>({...t,id:++s.serial}));
  for(const k of ['arrears','loss','breach','won'])s[k]=a[k]+b[k];return s
 }
 const face=s=>s.debt.reduce((a,t)=>a+t.n,0),escrow=s=>s.debt.reduce((a,t)=>a+t.remain,0);
 const treasury=c=>c.s.opening+c.net('public')-escrow(c.s)-c.s.order;
 function terms(c,term){
  const s=c.s,spread=max(0,face(s)-treasury(c))*.000019+min(.06,s.breach*.01);
  return min(.28,c.e.rate*.85+spread+term*.002)
 }
 function bid(c,t){
  const y=terms(c,t.term);
  return max(0,floor((t.n+t.carry+t.n*t.rate*t.left/12)/(1+y*t.left/12)*.982))
 }
 function metrics(c){
  const s=c.s,v=s.debt.filter(t=>t.own).reduce((a,t)=>a+bid(c,t),0);
  return {value:v,debt:face(s),budget:treasury(c),confidence:s.confidence,works:s.works,short:s.arrears}
 }
 function offer(c){
  const u=c.ui,s=c.s,project=[0,1,2].includes(+u.project)?+u.project:0,n=[200,500,1000].includes(+u.face)?+u.face:200,term=[6,12,18].includes(+u.term)?+u.term:12;
  const limit=max(0,floor(min(3000,(1450+treasury(c)*1.4)*c.e.credit)-face(s)));
  return {project,n,term,rate:terms(c,term),limit,ok:n<=limit&&s.debt.length<10&&s.arrears<=0}
 }
 function act(c,k){
  const s=c.s,o=offer(c);
  if(k==='tender'){
   if(!o.ok)throw Error('债务限额不足或正在偿付旧债');
   const {project,n,term,rate}=o;
   c.pay(n,'public','认购专项债 · '+types[project]);
   s.debt.push({project,n,term,rate,id:++s.serial,remain:n,carry:0,left:term,own:true,late:0});
   return types[project]+' · 专项债 '+fmt(n)+' · '+term+' 期 · 年息 '+pct(rate)
  }
  const t=s.debt.find(x=>k==='trade:'+x.id&&x.own);
  if(!t||t.left===t.term||t.late)throw Error('首期和逾期不可转让');
  const n=bid(c,t);c.receive(n,'market','专项债转让');t.own=false;
  return '转让专项债 '+fmt(n)
 }
 function step(c){
  const {s,e}=c;
  // 工资发放和基础消费以城市整体为口径，玩家经营的增量另在企业账中列支。
  s.income=round(1530*e.wage*e.jobs/10000);c.transfer('supply','folk',s.income,'全市工薪');
  const savings=max(-5000,min(5000,c.net('folk')-s.income));
  s.spend=max(100,round(s.income*.77+savings*.035+(e.demand-100)*3));
  c.transfer('folk','supply',s.spend,'居民日常消费');
  const levy=round(.082*s.income),vat=round(.076*s.spend);
  c.transfer('folk','public',levy,'工薪税');c.transfer('supply','public',vat,'消费税');
  s.tax=levy+vat;s.rescue=round(max(0,(100-e.jobs)*2.4))+(e.shock==='storm'?148:e.shock==='fire'?92:0);
  c.transfer('public','folk',s.rescue,'失业补助与赈灾');c.transfer('public','supply',142,'公共服务采购');
  s.confidence=round(min(130,max(68,100+savings/310+(e.jobs-100)*.5-(e.cost-100)*.4-e.defaultRate*65+s.rescue*.05)));
  s.works=s.works.map(x=>floor(.9*x));let construction=0,paid=0,loss=0;
  for(const t of s.debt){
   if(t.remain){
    const spend=min(t.remain,ceil(t.n/3)),order=floor(spend*.55);
    t.remain-=spend;construction+=spend;s.order+=order;
    c.transfer('public','folk',spend-order,types[t.project]+' · 工钱');
    s.works[t.project]=min(100,s.works[t.project]+spend*.12);
    c.flow('build',spend);c.impact(sectors[t.project],.012)
   }
  }
  // 偿债依到期顺序，建设资金专款专用，不支付国债本息。
  s.arrears=0;
  for(const t of [...s.debt].sort((a,b)=>a.left-b.left||b.late-a.late)){
   if(t.left>0){t.left--;t.carry+=t.n*t.rate/12}
   const due=floor(t.carry)+(t.left?0:t.n),amt=min(max(0,treasury(c)),due);
   if(t.own)c.receive(amt,'public','专项债本息');else c.transfer('public','market',amt,'偿付机构专项债');
   paid+=amt;const interest=min(floor(t.carry),amt);t.carry-=interest;t.n-=amt-interest;
   if(due===amt){t.late=0;continue}
   t.late++;
   if(t.late>=3){
    loss+=t.n+floor(t.carry);s.breach++;t.n=0;t.carry=0
   }else s.arrears+=due-amt
  }
  s.debt=s.debt.filter(t=>t.n>0);
  s.loss+=loss;if(loss){c.flow('defaults',loss);c.flow('stress',loss)}
  if(s.arrears)c.flow('stress',s.arrears);
  return '居民消费 '+fmt(s.spend)+' · 两税 '+s.tax+' · 救济 '+s.rescue+(construction?' · 施工 '+construction:'')+(paid?' · 偿债 '+paid:'')+(loss?' · 违约 '+loss:'')
 }
 function render(c){
  const s=c.s,o=offer(c),opts=a=>a.map(n=>[n,n]);
  return stats(['可用财政余额',fmt(treasury(c))],['专项债余额',fmt(face(s))],['居民信心',s.confidence],['逾期本息',fmt(s.arrears)])+
   '<div class="xgrid">'+box('市政专项债',line('投资项目',select('project',types.map((n,i)=>[i,n]),o.project))+line('认购面值',select('face',opts([200,500,1000]),o.n))+line('偿债期数',select('term',opts([6,12,18]),o.term))+line('可发行额度',fmt(o.limit))+line('票面年息',pct(o.rate))+btn('tender','认购并开工',!o.ok||c.cash()<o.n,true)+
   '<p>分三期施工，45% 左右发给工人，余款优先向你的企业收购滞销品。每期付息，到期还本。财政不足会延期，连续三期欠付则剩余本息违约。已售债券由机构持有，工程继续。</p>')+
   box('建设进度',types.map((k,i)=>line(k,round(s.works[i])+'%')+bar(s.works[i],100)).join('')+'<p>港埠增加出口订单，河堤减轻房产风灾，驿路压低原料成本。进度每月衰减，次月影响经营。</p>'+line('工程专款',fmt(escrow(s)))+line('企业累计中标',fmt(s.won)))+
   box('居民收支',line('工资收入',fmt(s.income))+line('日常消费',fmt(s.spend))+line('工薪税与消费税',fmt(s.tax))+line('补助与赈灾',fmt(s.rescue))+'<p>就业影响工薪与税收。居民收支改变下期消费，税收、救济、企业所得税和房产税共同决定偿债能力。</p>')+
   box('债券存续表',line('累计违约',fmt(s.loss))+s.debt.map(t=>line(types[t.project]+' · '+(t.own?'本人':'机构')+' · 剩 '+t.left+' 期',fmt(t.n)+' · '+pct(t.rate))+(t.own?btn('trade:'+t.id,'转让 '+fmt(bid(c,t)),t.left===t.term||!!t.late):'')).join(''))+'</div>'
 }
 return {init,merge,metrics,act,step,render}
})(helpers),bank:(({box,stats,line,btn,select,fmt,sign,esc,bar})=>{
 const {min,max,round,floor,ceil}=Math;
 const classes=['住宅按揭','外贸周转','工厂技改','信用消费'],clients=['房产商','进出口商','工坊主','居民'],dest=['house','foreign','supply','folk'];
 const pct=n=>(n*100).toFixed(2)+'%',opts=a=>a.map((v,i)=>[i,v]);
 const init=()=>({cash:0,dep:0,repo:0,capital:0,book:[],policy:1,retain:0,carry:0,last:0,bad:0,calls:0,period:0,open:false,serial:0});
 const merge=(a,b)=>{
  const s={...a,book:[...a.book,...b.book].map((l,i)=>({...l,id:i+1}))};s.serial=s.book.length;s.open=a.open||b.open;
  for(const k of ['cash','dep','repo','capital','carry','bad','last'])s[k]=a[k]+b[k];return s
 };
 function metrics(c){
  const {s,e}=c,loans=s.book.reduce((a,l)=>a+l.left,0),risk=s.book.reduce((a,l)=>a+l.left*[.55,1.15,.92,1.45][l.kind],0);
  const reserve=ceil(s.dep*(.12+max(0,1-e.credit)*.25)),value=s.cash+loans-s.dep-s.repo,car=value/max(1,risk);
  const available=max(0,floor(min(s.cash-reserve,value*7.5-risk)));
  const lending=s.open?max(-1,min(1,(loans/600)*.28+available/600-s.repo/250-s.bad/800)):0;
  return {value,loans,risk,reserve,car,available,lending}
 }
 function depositRate(c){return max(.005,c.e.rate*.37+[0,.012,.027][c.s.policy])}
 function terms(c){
  const i=+(c.ui.sector||0),a=[50,100,250,500,1000,5000,10000,50000][+(c.ui.scale||0)],n=[3,6,12,24][+(c.ui.term||0)],m=metrics(c);
  const risk=max(.001,min(.35,c.e.defaultRate*[.48,1.15,.92,1.9][i]+[max(0,100-c.e.home)*.0007,max(0,c.e.fx-735)*.00016,max(0,c.e.cost-100)*.0009,max(0,100-c.e.jobs)*.002][i]));
  const rate=c.e.rate+[.015,.059,.042,.105][i]+(n>=12?.011:0);
  const maxLoan=floor(min((m.value*7.5-m.risk)/[.55,1.15,.92,1.45][i],c.s.cash-m.reserve,m.value*2.5));
  return {i,a,n,rate,risk,can:!c.s.repo&&c.s.book.length<18&&a<=maxLoan&&a>0,maxLoan:max(0,maxLoan)}
 }
 function act(c,k){
  const s=c.s,{i,a,n,rate,risk,can}=terms(c),m=metrics(c);
  if(k==='start'||k==='capital'){
   const amount=s.open?a:150;
   c.pay(amount,'local','银行实缴股本');s.cash+=amount;s.capital+=amount;
   if(!s.open){s.open=true;s.dep=300;s.cash+=300;c.transfer('folk','local',300,'开户吸储')}
   return '银行注资 '+fmt(amount)
  }
  if(!s.open)throw Error('请先开设银行');
  if(k==='deposits'){s.policy=+(c.ui.policy??s.policy);return '揽储年息 '+pct(depositRate(c))}
  if(k==='lend'){
   if(!can)throw Error('准备金、资本或单户额度不足');
   s.cash-=a;c.transfer('local',dest[i],a,classes[i]+'放款');
   s.book.push({id:++s.serial,kind:i,left:a,rate,risk,n,late:0,carry:0,grace:false});
   c.flow('loans',a);c.impact(['finance','maritime','military','luxury'][i],.012);
   return '发放'+classes[i]+' '+fmt(a)+' · '+n+' 期 · 年息 '+pct(rate)
  }
  if(k==='repo'){
   const due=min(s.repo,max(0,s.cash-m.reserve));if(!due)throw Error('没有可偿还的同业款');
   s.repo-=due;s.cash-=due;c.transfer('local','bank',due,'归还同业拆借');return '归还拆借 '+fmt(due)
  }
  if(k==='div'){
   const due=floor(min(m.value-max(s.capital,m.risk*.14),s.cash-m.reserve));
   if(due<=0||s.repo)throw Error('无可分红利润');
   s.cash-=due;c.receive(due,'local','银行利润分配');return '提取留存利润 '+fmt(due)
  }
  if(k==='close'){
   if(s.book.length||m.value<0)throw Error('需先结清贷款');
   c.transfer('local','folk',s.dep,'存款兑付');c.transfer('local','bank',s.repo,'同业清偿');c.receive(m.value,'local','银行清盘');
   Object.assign(s,init());return '清盘返还 '+fmt(m.value)
  }
  const l=s.book.find(t=>t.id===+k.split(':')[1]);if(!l)throw Error('未找到该笔贷款');
  if(k.startsWith('extend:')&&l.late&&!l.grace){l.grace=true;l.watch=true;l.late=0;l.n+=3;l.rate*=.9;return '贷款展期三个月，利率下调一成'}
  if(!k.startsWith('sell:'))throw Error('不可变更');
  const price=floor(l.left*((l.late||l.watch)?.59:.98));s.cash+=price;c.transfer('bank','local',price,'转让贷款');
  s.book=s.book.filter(x=>x!==l);s.bad+=l.left-price;c.flow('loans',-l.left);return '转让贷款回款 '+fmt(price)
 }
 function step(c){
  const s=c.s;if(!s.open)return '';
  const before=metrics(c).value;let loss=0,take=0;
  for(const l of s.book){
   const fail=c.rng()<min(.42,l.risk*.52+c.e.defaultRate*.43+[max(0,100-c.e.home)*.001,max(0,c.e.fx-735)*.00028,max(0,c.e.cost-100)*.001,max(0,100-c.e.jobs)*.002][l.kind]+(l.late?.18:0));
   if(fail){
    l.late++;
    if(l.late<2)continue;
    const recovery=floor(l.left*[min(.92,c.e.home/124),.39,.54,.16][l.kind]);
    s.cash+=recovery;c.transfer(dest[l.kind],'local',recovery,'抵押物清收');loss+=l.left-recovery;l.left=0;continue
   }
   l.carry+=l.left*l.rate/12;const interest=floor(l.carry);l.carry-=interest;
   const due=ceil(l.left/l.n);l.left-=due;l.n--;l.late=0;l.watch=false;take+=due;
   s.cash+=interest+due;c.transfer(dest[l.kind],'local',interest+due,'贷款还本付息')
  }
  s.book=s.book.filter(l=>l.left>0);s.bad+=loss;s.period++;
  const covered=loss?c.loss('credit',loss,'银行信用损失'):0;
  if(covered){c.pay(covered,'local','保证险补充银行资本');s.cash+=covered}
  s.carry+=s.dep*depositRate(c)/12+s.repo*(c.e.rate+.09)/12;
  const charge=floor(s.carry);s.carry-=charge;
  const cost=charge+ceil(s.dep/2500);
  const drain=round(s.dep*((c.e.shock==='squeeze'?.3:0)+(c.e.shock==='crash'?.18:0)+max(0,1-c.e.credit)*.16));
  const target=min(1500000,round(max(0,before-loss)*[1.3,2.4,4.3][s.policy]*c.e.credit));
  const change=max(-s.dep,round((target-s.dep)*.32)-drain);
  if(change>0)c.transfer('folk','local',change,'居民存入');
  else c.transfer('local','folk',-change,'居民提款');
  s.dep+=change;s.cash+=change-cost;c.transfer('local','folk',cost,'存款付息及运营费');
  const reserve=metrics(c).reserve;if(s.cash<reserve){
   const n=reserve-s.cash;s.repo+=n;s.cash+=n;s.calls++;c.transfer('bank','local',n,'紧急同业拆借');c.flow('stress',n)
  }
  const after=metrics(c);s.last=after.value-before;
  c.flow('defaults',loss);c.flow('loans',-take);
  if(after.value<=0){
   const gap=-after.value; c.flow('defaults',gap);c.flow('stress',s.dep);
   c.transfer('public','local',gap,'存款保障救助');c.transfer('bank','local',after.loans,'接管剩余贷款');
   c.transfer('local','folk',s.dep,'受保存款兑付');c.transfer('local','bank',s.repo,'同业偿还');
   Object.assign(s,init());return '资本耗尽，银行被接管。存款优先清偿，股本归零。'
  }
  return '银行净利 '+sign(s.last)+' · 存款 '+sign(change)+' · 坏账 '+loss+(covered?' · 保证险 '+covered:'')+' · 同业负债 '+s.repo
 }
 function render(c){
  const s=c.s,m=metrics(c),t=terms(c),sel=(k,v,d=0)=>select(k,opts(v),c.ui[k]??d);
  const expl='<p>实缴 150 元宝，首批吸储 300。居民存款属于负债，放款须留足准备金。逾期可重组，连续两次违约清收抵押物。提款潮会迫使银行高息拆借。资本耗尽即接管，银行股本归零。</p>';
  if(!s.open)return box('开设民营银行',expl+btn('start','实缴 150 开业',c.cash()<150,true));
  return stats(['银行净资产',fmt(m.value)],['本期净利润',sign(s.last)],['资本充足率',m.risk?pct(m.car):'—'],['累计坏账',fmt(s.bad)])+
  '<div class="xgrid">'+box('资产负债表',line('库存现金',fmt(s.cash))+line('贷款资产',fmt(m.loans))+line('居民存款',fmt(s.dep))+line('同业拆借',fmt(s.repo))+line('法定准备金',fmt(m.reserve))+bar(s.cash,m.reserve)+line('揽储年息',pct(depositRate(c)))+line('吸储策略',sel('policy',['低息','均衡','高息'],s.policy))+'<div class="xbuttons">'+btn('deposits','变更策略')+btn('repo','归还拆借',!s.repo)+btn('div','利润分配',m.value<=s.capital)+btn('close','清盘',!!s.book.length)+'</div>'+expl)+
  box('信贷审批',line('客户行业',sel('sector',classes))+line('金额',sel('scale',[50,100,250,500,1000,5000,10000,50000]))+line('期数',sel('term',[3,6,12,24]))+line('合同年息',pct(t.rate))+line('估计月违约风险',pct(t.risk))+line('单户最高',fmt(t.maxLoan))+'<div class="xbuttons">'+btn('lend','发放贷款',!t.can,true)+btn('capital','增资 '+fmt(t.a),c.cash()<t.a)+'</div><p>等额本金，每月回收。行业风险受就业、房价、汇率与成本影响。拆借未清时暂停放款。</p>')+'</div>'+
  box('贷款明细',s.book.map(l=>line(classes[l.kind]+' · '+l.id+'　'+l.n+' 期'+(l.late?' · 逾期':l.watch?' · 重组观察':''),fmt(l.left)+' · '+pct(l.rate))+'<div class="xbuttons">'+btn('sell:'+l.id,'折价转让 '+fmt(floor(l.left*((l.late||l.watch)?.59:.98))))+btn('extend:'+l.id,'重组展期',!l.late||l.grace)+'</div>').join('')||'<p>暂无放款。</p>')
 }
 return {init,metrics,act,step,merge,render}
})(helpers),cover:(({box,stats,line,btn,select,fmt,sign,esc,bar})=>{
 const {min,max,round,ceil,floor}=Math,types=['home','factory','trade','credit'],labels=['房屋灾损险','企业财产险','出口信用险','银行贷款保证险'];
 const init=()=>({policies:[],notes:[],layers:[],revenue:0,charge:0,paid:0,premiums:0,payout:0,loss:0,ceded:0,history:[],capital:4000,period:0,seq:0});
 function merge(a,b){
  const s=init();s.capital=max(500,a.capital+b.capital-4000);s.period=max(a.period,b.period);
  for(const k of ['paid','premiums','payout','loss','ceded','revenue','charge'])s[k]=a[k]+b[k];
  for(const k of ['policies','notes','layers'])s[k]=[...a[k],...b[k]].map(q=>({...q,id:++s.seq}));
  s.history=[...a.history,...b.history].slice(0,24);return s
 }
 function metrics(c){const s=c.s;return {value:s.layers.reduce((v,t)=>v+t.left,0)+s.notes.reduce((n,o)=>n+o.principal,0),claims:s.paid,capital:s.capital,cover:s.policies.reduce((a,o)=>a+o.left,0)}}
 function quote(c){
  const i=+(c.ui.type||0),s=c.s,o=c.other,amount=+c.ui.amount||100,term=+c.ui.duration||6,franchise=+(c.ui.retention??10),deduct=floor(amount*franchise/100);
  const exposure=[o.housing.gross,o.company.assets,o.company.count?max(o.company.exports*3,100):0,o.bank.loans][i];
  const risk=1+min(1.2,s.paid/max(100,s.premiums)*.12)+max(0,1-s.capital/4000)*.65;
  const rate=[.004,.008,.006+c.e.defaultRate*.24,.005+c.e.defaultRate*.48][i]*risk*(franchise===0?1.6:franchise>=20?.75:1);
  const premium=max(1,ceil(rate*amount*term));
  return {i,type:types[i],amount,term,deduct,premium,exposure}
 }
 function claim(c,type,damage,label){
  const s=c.s;let remain=floor(damage),total=0;
  if(!types.includes(type)||remain<=0)return 0;
  const available=p=>min(p.left,max(0,floor((remain-p.deduct)*.9)));
  for(const p of [...s.policies].sort((a,b)=>available(b)-available(a))){
   if(p.type!==type||!p.left||!p.term)continue;
   const payout=min(p.left,max(0,floor((remain-p.deduct)*.9)));
   if(payout){p.left-=payout;total+=payout;remain-=payout}
   break
  }
  if(total){
   const share=floor(max(0,total-35)*.72);
   if(share)c.transfer('reinsure','insurance',share,'再保摊赔');
   c.receive(total,'insurance',label+' · 保险赔付');s.paid+=total;s.capital-=total-share;s.ceded+=share
  }
  s.loss+=floor(damage);s.history.unshift({label,damage,paid:total,month:c.e.month});s.history.length=min(s.history.length,24);
  return total
 }
 function act(c,k){
  const q=quote(c),s=c.s;
  if(k==='underwrite'){
   const kind=+c.ui.layer||0,amount=+c.ui.capacity||100;
   if(![0,1].includes(kind)||![50,100,300,1000,3000].includes(amount)||s.layers.some(l=>l.kind===kind))throw Error('该层已有在保合约');
   const rate=kind?.012+c.e.defaultRate*.24:.029+max(0,1-s.capital/4000)*.012;
   c.pay(amount,'reinsure','再保分层保证金');
   s.layers.push({kind,amount,left:amount,carry:0,id:++s.seq,rate,n:6});
   return '承接六期再保险 · 月费率 '+pct(rate)+' · 最大损失 '+fmt(amount)
  }
  if(k==='bind'){
   if(s.policies.some(o=>o.type===q.type)||q.amount>q.exposure||!q.type||q.premium<=0||q.deduct<0)throw Error('请先持有对应资产，并将保额限制在可保价值内');
   c.pay(q.premium,'insurance','签单 · '+labels[q.i]);s.capital+=q.premium;s.premiums+=q.premium;
   const ceded=ceil(q.premium*.24);c.transfer('insurance','reinsure',ceded,'分出保费');s.capital-=ceded;
   s.policies.push({...q,id:++s.seq,left:q.amount});
   return labels[q.i]+' · '+q.term+' 期，总限额 '+fmt(q.amount)+'，每次免赔 '+fmt(q.deduct)
  }
  if(k==='note'){
   const cost=+c.ui.size||100;if(s.notes.length>=6||![50,100,300,1000,3000].includes(cost))throw Error('承保额度已满');
   c.pay(cost,'reinsure','认购巨灾债');s.notes.push({id:++s.seq,principal:cost,n:6,initial:cost,rate:.18+c.e.rate,carry:0});
   return '承担再保险风险 · 六期巨灾债，灾害可能损失本金'
  }
  if(k.startsWith('cancel:')){
   const p=s.policies.find(t=>t.id===+k.slice(7));if(!p)throw Error('保单已失效');
   s.policies=s.policies.filter(t=>t!==p);
   const refund=floor(p.premium*.5*p.term/(p.termInitial||p.term)*p.left/p.amount);
   s.capital-=refund;c.receive(refund,'insurance','退保现金价值');return '退保，退还 '+refund
  }
  throw Error('未知业务')
 }
 function step(c){
  const s=c.s,e=c.e;let coupons=0,cut=0;
  s.period++;
  for(const p of s.policies){p.termInitial??=p.term;p.term--}
  s.policies=s.policies.filter(p=>p.left&&p.term);
  const stress=e.shock==='storm'?.16:e.shock==='fire'?.09:0;
  s.notes=s.notes.filter(t=>{
   const loss=ceil(stress*t.principal);cut+=loss;t.principal-=loss;
   t.carry+=t.principal*t.rate/12;
   const interest=floor(t.carry);t.carry-=interest;coupons+=interest;
   t.n--;c.receive(interest+(t.n?0:t.principal),'reinsure',t.n?'巨灾债息':'巨灾债本息兑付');return !!(t.n&&t.principal)
  });
  if(cut)c.transfer('reinsure','insurance',cut,'巨灾债减记补充准备金');
  const n=round(90+e.jobs*.4),pay=ceil(74+e.defaultRate*520+stress*3600);
  c.transfer('folk','insurance',n,'全市保费');c.transfer('insurance','folk',pay,'社会灾损与理赔');s.capital+=n-pay+cut;
  const bad=max(0,c.current('defaults'));let earned=0,loss=0;
  s.layers=s.layers.filter(t=>{
   t.carry+=t.rate*t.left;
   const due=floor(t.carry);t.carry-=due;t.n--;earned+=due;
   const ratio=t.kind?min(.65,max(0,bad-30)/1600+max(0,e.defaultRate-.038)*2):max(0,pay-200)/2000;
   const draw=min(t.left,ceil(t.amount*ratio));t.left-=draw;loss+=draw;
   c.receive(due+(t.n?0:t.left),'reinsure',t.n?'承保保费':'再保到期归还保证金');
   if(draw){c.transfer('reinsure','insurance',draw,'再保分层吸收损失');s.capital+=draw}
   return t.left>0&&t.n>0
  });
  s.revenue+=earned;s.charge+=loss;
  if(s.capital<800){c.transfer('reinsure','insurance',800-s.capital,'偿付能力救助');s.capital=800;c.flow('stress',600)}
  return cut||coupons||s.policies.length||earned||loss?'巨灾债息 '+coupons+' · 减记 '+cut+' · 在保 '+s.policies.length+' 份'+(earned||loss?' · 承保净额 '+sign(earned-loss):''):''
 }
 function render(c){
  const q=quote(c),s=c.s,opts=a=>a.map(n=>[n,n]),size=+c.ui.size||100,capacity=+c.ui.capacity||100;
  return stats(['有效限额',fmt(metrics(c).cover)],['累计保费',fmt(s.premiums)],['累计获赔',fmt(s.paid)],['再保摊赔',fmt(s.ceded)])+
  '<div class="xgrid">'+box('投保台',line('标的',select('type',labels.map((n,i)=>[i,n]),q.i))+line('可保价值',fmt(q.exposure))+line('保险金额',select('amount',opts([25,50,100,200,500,1000,3000,10000,50000]),q.amount))+line('保障期数',select('duration',opts([3,6,12]),q.term))+line('单次免赔',select('retention',[[0,'0%'],[10,'10%'],[20,'20%']],c.ui.retention??10))+line('合计保费',fmt(q.premium))+btn('bind','签发保单',s.policies.some(o=>o.type===q.type)||q.amount>q.exposure||c.cash()<q.premium,true)+'<p>每类限一份。按实际损失减去固定免赔额后赔付 90%，共用剩余保额。房屋险赔风暴或火灾折损，企业险赔货损，出口险赔坏账。贷款保证险在银行清收后补偿坏账，赔款直接补充银行资本。实际出险记录与全市赔款影响下一次报价。</p>')+
  box('再保险市场',line('保险池资本',fmt(s.capital))+line('认购金额',select('size',opts([50,100,300,1000,3000]),size))+line('票面年息',((.18+c.e.rate)*100).toFixed(2)+'%')+btn('note','认购巨灾债',size>c.cash()||s.notes.length>=6)+'<p>承担全市巨灾风险。每期按剩余本金计息，六期到期。风暴减记剩余本金的 16%，火灾减记 9%，向上取整。减记额用于弥补赔款。</p>'+s.notes.map(o=>line('巨灾债 '+o.id+' · 剩 '+o.n+' 期',fmt(o.principal)+' / '+fmt(o.initial))).join(''))+
  box('承接再保险',line('风险层',select('layer',[[0,'城市灾损超赔'],[1,'信贷损失超赔']],c.ui.layer||0))+line('承保上限',select('capacity',opts([50,100,300,1000,3000]),capacity))+line('已收保费 / 已赔损失',fmt(s.revenue)+' / '+fmt(s.charge))+btn('underwrite','缴付保证金承保',capacity>c.cash()||s.layers.some(t=>t.kind===(+c.ui.layer||0)))+'<p>六期锁定，按剩余保证金收取保费。灾损层按全市赔款超出 200 的部分除以 2000 计提。信贷层按坏账超出 30 的部分除以 1600 加违约率超过 3.8% 部分的两倍计提，单期最多 65%。两层累计损失均不超过保证金。</p>'+s.layers.map(t=>line((t.kind?'信贷':'灾损')+' · 剩 '+t.n+' 期',fmt(t.left)+' / '+fmt(t.amount)+' · '+pct(t.rate))).join(''))+
  box('保单管理',s.policies.map(o=>line(labels[o.i]+' · 剩 '+o.term+' 期',fmt(o.left)+' / '+fmt(o.amount))+btn('cancel:'+o.id,'退保')).join('')||'暂无保单')+
  box('理赔记录',s.history.slice(0,10).map(o=>line('第 '+o.month+' 期 · '+esc(o.label),'赔付 '+fmt(o.paid)+' / 损失 '+fmt(o.damage))).join('')||'暂无记录')+'</div>'
 }
 return {init,merge,metrics,act,claim,step,render}
})(helpers),bourse:(({box,stats,line,btn,select,fmt,sign,esc,bar})=>{
 const {min,max,ceil,floor,round}=Math;
 const init=()=>({hold:[],notes:[],deficit:0,yields:0,defaults:0,called:0,seq:0,pnl:0});
 function merge(a,b){
  const s=init();
  for(const k of ['hold','notes'])s[k]=[...a[k],...b[k]].map(o=>({...o,id:++s.seq}));
  for(const k of ['deficit','yields','defaults','called','pnl'])s[k]=a[k]+b[k];
  return s
 }
 const stocks=new Map(ANCIENT_GOODS.map(o=>[o.id,o]));
 const spot=t=>MARKET[t.gid]?.price||t.ref;
 const worth=t=>t.n*spot(t);
 const collateral=t=>worth(t)-t.debt;
 const convert=t=>floor(t.face/t.strike);
 function metrics(c){
  let debt=c.s.deficit,value=-debt,stock=0;
  for(const t of c.s.hold){value+=collateral(t);debt+=t.debt;stock+=worth(t)}
  for(const t of c.s.notes)value+=max(t.face,convert(t)*spot(t)+t.face%t.strike);
  return {debt,value,stock}
 }
 function ability(c,g){
  const e=c.e,co=c.other.company||{},region={textile:e.demand-e.cost,luxury:e.demand-100,finance:(e.credit-1)*95,maritime:(e.fx-735)*.13,military:e.home-100,grain_salt:e.cost-100}[g.sector]||0;
  return min(1.65,max(0,1+region/70+(c.macro.heat[g.sector]||0)*.32+(co.sector===g.sector?Math.tanh(co.profit/300)*.17:0)-e.defaultRate*3))
 }
 function send(c,id,n,cost){
  const p=c.p.holdings[id]||{qty:0,avgCost:0};
  c.p.holdings[id]={qty:p.qty+n,avgCost:round((p.qty*p.avgCost+cost)/(p.qty+n))}
 }
 function sell(c,t,forced){
  const v=worth(t),fee=ceil(v*(forced?.025:.003)),net=max(0,v-fee-t.debt),bad=max(0,t.debt+fee-v);
  c.receive(net,'market',forced?'担保品强平余款':'托管股票出售');
  c.transfer('market','bank',min(t.debt,v-fee),'质押解押');
  if(bad){
   if(forced){c.s.deficit+=bad;c.flow('defaults',bad)}
   else c.pay(bad,'bank','补足质押余债')
  }
  c.flow('loans',-t.debt);
  c.s.pnl+=net-bad+t.advance-t.repaid-t.cost;c.s.hold=c.s.hold.filter(o=>o.id!==t.id);
  c.f.totalRealizedPnl=(c.f.totalRealizedPnl||0)+net-bad+t.advance-t.repaid-t.cost;
  c.impact(stocks.get(t.gid).sector,forced?-.045:-.014);
  if(forced){c.s.called++;c.flow('stress',v)}
  return net
 }
 function act(c,k){
  const g=c.goods,id=g.id,p=MARKET[id].price,s=c.s,n=Number(c.ui.units||1),pos=c.p.holdings[id],rate=c.e.rate+.025;
  if(![1,2,5,10,25,50,100].includes(n))throw Error('无效交易数量');
  if(k==='cure'){
   const amount=min(s.deficit,c.cash());if(!amount)throw Error('请转入备付金');
   c.pay(amount,'bank','归还穿仓欠款');s.deficit-=amount;return '清偿质押欠款 '+fmt(amount)
  }
  if(s.deficit&&k==='pledge')throw Error('请先结清质押欠款');
  if(['register','pledge','subscribe'].includes(k)){
   const loan=k==='pledge'?floor(n*p*.42):0;
   if(s.hold.length>=20)throw Error('托管仓位已满');
   let cost=n*p;
   if(k==='subscribe'){
    cost=ceil(n*p*1.01);c.pay(cost,'issuer','增发认购');c.flow('build',cost);c.impact(g.sector,.016)
   }else{
    if(!pos||pos.qty<n)throw Error('可用持股不足');
    cost=round(n*pos.avgCost);pos.qty-=n;if(!pos.qty)delete c.p.holdings[id]
   }
   if(loan){c.receive(loan,'bank','质押融资');c.flow('loans',loan)}
   s.hold.push({id:++s.seq,gid:id,n,ref:p,cost,advance:loan,debt:loan,repaid:0,age:0,carry:0,lock:k==='subscribe'?2:0,call:false});
   return g.name+' · 托管 '+n+' 批 · 质押借款 '+loan
  }
  if(k==='convertible'){
   if(s.notes.length>=12)throw Error('可转债持仓已满');
   const strike=ceil(p*1.12),face=strike*n;
   c.pay(face,'issuer','发行可转债');s.notes.push({id:++s.seq,gid:id,ref:p,strike,face,months:6,rate,carry:0});c.impact(g.sector,.01);c.flow('loans',face);
   return g.name+' · 六期可转债，转股价 '+strike
  }
  const [verb,key]=k.split(':');
  if(verb==='swap'){
   const t=s.notes.find(x=>x.id===+key);if(!t)throw Error('债券已结算');
   send(c,t.gid,convert(t),t.face);s.notes=s.notes.filter(x=>x!==t);c.flow('loans',-t.face);return '转入原商股账户 '+convert(t)+' 批'
  }
  const t=s.hold.find(o=>o.id===+key);if(!t)throw Error('没有该持仓');
  if(verb==='repay'){
   c.pay(t.debt,'bank','赎回质押股');c.flow('loans',-t.debt);t.repaid+=t.debt;t.debt=0;t.call=false;return '偿还质押本息'
  }
  if(t.lock)throw Error('尚在锁定期');
  if(verb==='release'&&!t.debt){
   send(c,t.gid,t.n,t.cost);s.hold=s.hold.filter(x=>x!==t);return '转回原商股账户'
  }
  if(verb==='sell'){const cash=c.cash();sell(c,t,false);return '出售托管股票 · 净收付 '+sign(c.cash()-cash)}
  throw Error('请先解押')
 }
 function step(c){
  const s=c.s;let income=0,called=0,defaulted=0;
  for(const t of [...s.hold]){
   t.age++;if(t.lock)t.lock--;
   const g=stocks.get(t.gid),eps=ability(c,g);
   if(t.age%3===0){
    const div=floor(min(t.n*g.base,worth(t))*.012*eps);
    if(div){c.receive(div,'issuer','季度分红 · '+g.name);income+=div}
   }
   if(!t.debt)continue;
   t.carry+=t.debt*(c.e.rate+.035)/12;
   const d=floor(t.carry);t.carry-=d;t.debt+=d;
   const risk=t.debt/max(1,worth(t));
   if(risk>=.95||t.call&&risk>.68){sell(c,t,true);called++}else t.call=risk>.68
  }
  for(const t of [...s.notes]){
   const strength=ability(c,stocks.get(t.gid));
   const def=c.rng()<c.e.defaultRate*(1.2-strength)*.32;
   t.months--;t.carry+=t.rate*t.face/12;
   const coupon=def?0:floor(t.carry);t.carry-=coupon;income+=coupon;
   if(coupon)c.receive(coupon,'issuer','可转债付息');
   if(def||!t.months){
    const value=def?floor(t.face*.46):t.face;
    c.receive(value,'issuer',def?'违约清偿':'可转债到期');c.flow('loans',-t.face);
    if(def){s.defaults++;defaulted++;c.flow('defaults',t.face-value);s.pnl+=value-t.face}
    s.notes=s.notes.filter(x=>x!==t)
   }
  }
  s.yields+=income;s.pnl+=income;
  return income||called||defaulted?'证券分配 '+income+' · 强平 '+called+' · 违约 '+defaulted:''
 }
 function render(c){
  const g=c.goods,id=g.id,p=MARKET[id].price,s=c.s,n=+c.ui.units||1,held=c.p.holdings[id]?.qty||0,m=metrics(c),strength=ability(c,g),strike=ceil(p*1.12);
  return stats(['证券权益',fmt(m.value)],['质押负债',fmt(m.debt)],['累计股息与票息',fmt(s.yields)],['强平次数',s.called])+'<div class="xgrid">'+
  box('股东登记与质押',line(esc(g.name),fmt(p))+line('原账户可用',held+' 批')+line('交易批数',select('units',[1,2,5,10,25,50,100].map(a=>[a,a]),n))+line('盈利景气指数',round(strength*100))+'<div class="xbuttons">'+btn('register','持股登记',n>held)+btn('pledge','质押借入 '+fmt(floor(n*p*.42)),n>held||s.deficit>0)+btn('subscribe','增发认购 '+fmt(ceil(n*p*1.01)),c.cash()<ceil(n*p*1.01),true)+'</div><p>登记会移出原有持仓，每持满三期按行业景气分红。增发按市价加 1% 认购并锁两期。质押按市值 42% 融资，月息按年化基准加 3.5 个百分点折算。</p>')+
  box('可转换公司债',line('面值',fmt(strike*n))+line('转股价',fmt(strike))+line('票面年息',((c.e.rate+.025)*100).toFixed(2)+'%')+btn('convertible','认购六期可转债',c.cash()<strike*n,true)+'<p>每期付息，持有人可主动转为原商股。到期按面值赎回，若发行人违约，仅清偿面值的 46%。行业景气影响违约概率。</p>'+s.notes.map(t=>line(esc(stocks.get(t.gid).name)+' · 剩 '+t.months+' 期',fmt(t.face))+btn('swap:'+t.id,'转股 '+convert(t)+' 批 · 市值 '+fmt(convert(t)*spot(t)))).join(''))+'</div>'+
  box('托管账户',(s.deficit?line('强平欠款',fmt(s.deficit))+btn('cure','偿还欠款',!c.cash(),true):'')+'<p>质押负债超过市值 68% 会收到追缴提示，下月仍超限则强平。超过或达到 95% 立即强平。强平收取 2.5% 费用。卖出须补足差额，强平不足部分计入欠款，清偿前暂停质押融资。</p>'+s.hold.map(t=>line(esc(stocks.get(t.gid).name)+' × '+t.n+' · '+(t.call?'待追缴':t.lock?'锁定 '+t.lock+' 期':'已登记'),'市值 '+fmt(worth(t))+' · 负债 '+fmt(t.debt))+'<div class="xbuttons">'+(t.debt?btn('repay:'+t.id,'还款解押',c.cash()<t.debt):btn('release:'+t.id,'转回持仓',!!t.lock))+btn('sell:'+t.id,'出售',!!t.lock)+'</div>').join(''))
 }
 return {init,merge,metrics,act,step,render}
})(helpers),deriv:(({box,stats,line,btn,select,fmt,sign,esc,bar})=>{
// 所有交易通过共同的清算账户入账。保证金是交易所对玩家的负债，盯市只调负债，不重复发现金。
const {min,max,ceil,floor,round}=Math,clamp=(x,a,b)=>min(b,max(a,x));
const currencies=[
 ['sea','海贸银','maritime',1,'fx',.036],['silk','丝路铢','textile',.64,'jobs',.028],
 ['metal','铁岭盾','military',1.32,'cost',.051],['grain','河谷钱','grain_salt',.47,'wage',.018],
 ['jade','宝玉金','luxury',2.45,'home',.025],['note','汇通券','finance',.83,'demand',.046]
];
const contracts=[
 ['cost','原料期货','military',.044],['home','房价期货','luxury',-.022],
 ['rent','租金期货','finance',.012],['wage','工资期货','textile',.015],
 ['demand','消费期货','grain_salt',-.012],['stock','商股期货','',-.025]
];
const lots=[1,2,3,5,10,20,50,100,200,500,1000],terms=[1,2,3,6,12];
const init=()=>({wallet:Object.fromEntries(currencies.map(([k])=>[k,0])),futures:[],fwds:[],seq:0,done:0,cleared:0,called:0,history:[]});
function merge(a=init(),b=init()){
 const z=init();
 for(const s of [a,b]){
  for(const [k] of currencies)z.wallet[k]+=s.wallet[k]||0;
  for(const list of ['fwds','futures'])for(const v of s[list])z[list].push({...v,id:++z.seq});
  z.done+=s.done;z.cleared+=s.cleared;z.called+=s.called
 }
 z.history=[...a.history,...b.history].sort((l,r)=>r.month-l.month).slice(0,32);return z
}
function rates(c){
 const {e,macro,s}=c,spread=macro.crisis||e.shock==='squeeze'?.022:.008;
 return currencies.map(([code,name,sector,mult,index,ir])=>{
  const factor=code==='sea'?1:clamp(1+.34*((e[index]||100)/100-1)+.045*(macro.heat[sector]||0)+.5*(e.inflation-.03),.65,1.6);
  const rate=max(.1,round(e.fx*mult*factor)/100);
  return {code,name,sector,ir,rate,bid:floor(rate*(1-spread)*1000)/1000,ask:ceil(rate*(1+spread)*1000)/1000,qty:s.wallet[code]}
 })
}
const buy=(fx,n)=>ceil(fx.ask*n-1e-8),sell=(fx,n)=>floor(fx.bid*n+1e-8);
const getSpec=k=>contracts.find(a=>a[0]===k);
const spot=(c,t)=>max(1,t.type==='stock'?MARKET[t.gid]?.price||t.ref:c.e[t.type]);
const mark=(c,t)=>max(1,round(spot(c,t)*(1+(c.e.rate+getSpec(t.type)[3])*t.left/12)*100)/100);
const fwRef=(fx,t)=>round(fx.rate*t.n);
const fwDiff=(fx,t)=>clamp(t.side*(fwRef(fx,t)-t.face),-t.margin,t.margin);
// 先按单边合约总值取整再相减，使多空盈亏严格互抵，避免逐期舍入产生收益。
const variation=(c,t)=>clamp((round(mark(c,t)*t.n)-round(t.last*t.n))*t.side,-t.limit,t.limit);
const equity=(c,t)=>t.margin+(t.call?0:variation(c,t));
const fee=v=>max(1,ceil(v*.004));
function metrics(c){
 const fx=rates(c),s=c.s;
 let value=0,exposure=0,margin=0,maintenance=0,hedged=0;
 for(const m of fx)value+=round(m.qty*m.rate);
 exposure=value;
 for(const t of s.fwds){
  const m=fx.find(x=>x.code===t.code);
  margin+=t.margin;value+=t.margin+fwDiff(m,t);exposure+=t.side*fwRef(m,t)
 }
 for(const t of s.futures){
  margin+=t.margin;value+=equity(c,t);if(t.call)maintenance+=t.base-t.margin;
  if(t.side<0)hedged+=round(spot(c,t)*t.n)
 }
 return {value,fx,fxHeld:s.wallet.sea,margin,maintenance,hedged,contracts:s.fwds.length+s.futures.length,exposure}
}
function stress(c,shock){
 return c.s.futures.reduce((v,t)=>{
  if(t.call||t.type!=='stock')return v;
  const alt=max(1,mark(c,t)*(1-shock/100));
  return v+clamp((round(alt*t.n)-round(t.last*t.n))*t.side,-t.limit,t.limit)-variation(c,t)
 },0)
}
function inputs(c){
 const u=c.ui||{},num=(arr,k,n)=>arr.includes(+u[k])?+u[k]:n;
 const fx=rates(c),m=fx.find(x=>x.code===u.coin)||fx[0],type=getSpec(u.under)||contracts[0];
 return {m,type,n:num(lots,'units',10),lots:num(lots,'lots',1),term:num(terms,'term',3),physical:u.delivery!=='cash'}
}
function quoteFx(c,a,side){
 const {m,n,term,physical}=a;
 const lock=m.rate*clamp(1+(c.e.rate-m.ir)*term/12,.945,1.055);
 const face=side===1?ceil(lock*n):floor(lock*n);
 const margin=max(1,ceil(face*.5)),charge=max(1,ceil(face*(c.macro.crisis?.018:.009)));
 return {side,code:m.code,n,face,margin,charge,left:term,physical}
}
function quoteFut(c,a,side){
 const spec=a.type,g=c.goods,under=spec[0],single=under==='stock';
 const t={type:under,name:single?g.name:spec[1],sector:single?g.sector:spec[2],gid:single?g.id:null,ref:single?MARKET[g.id]?.price:c.e[under],left:a.term,n:a.lots,side,call:false,pnl:0};
 t.last=mark(c,t);t.entry=t.last;
 const face=round(t.last*t.n);t.base=ceil(face*.5);t.margin=t.base;t.limit=ceil(t.base*.5);t.charge=fee(face);
 return t
}
const buttons=(...a)=>'<div class="xbuttons">'+a.join('')+'</div>';
const title=t=>t.name+' · '+(t.side>0?'多头':'空头')+' × '+t.n;
const fxLabel=(m,t)=>m.name+' · '+(t.side>0?'远期购汇':'远期结汇')+' × '+t.n;
function note(c,label,cash,pnl){
 const s=c.s;
 s.history.unshift({label,cash,pnl,month:c.e.month});s.history.length=min(s.history.length,32);
 s.done++;s.cleared+=pnl
}
function gain(c,x){c.f.totalRealizedPnl=round((c.f.totalRealizedPnl||0)+x)}
function settleFx(c,m,t){
 const pnl=fwDiff(m,t),owed=t.margin+pnl,px=fwRef(m,t);
 const physical=t.physical&&(t.side>0?c.cash()+owed>=px:c.s.wallet[t.code]>=t.n);
 const label=fxLabel(m,t)+(physical?' · 本金交割':t.physical?' · 缺款转差额':' · 差额交割');
 c.receive(owed,'market',label);
 if(physical){
  if(t.side>0)c.pay(px,'market','交割购汇');else c.receive(px,'market','交割结汇');
  c.s.wallet[t.code]+=t.side*t.n
 }
 gain(c,pnl);note(c,label,owed-(physical?px*t.side:0),pnl-t.charge);
 c.impact(m.sector,t.side*.004)
}
function daily(c,t){
 const diff=variation(c,t);t.margin+=diff;t.last=mark(c,t);t.pnl+=diff;gain(c,diff)
}
function finish(c,t,label,forced=false){
 const charge=min(t.margin,forced?max(1,ceil(t.base*.04)):fee(t.last*t.n)),amount=t.margin-charge;
 c.receive(amount,'market',label);gain(c,-charge);
 note(c,title(t)+' · '+label,amount,t.pnl-charge-t.charge);
 if(forced){c.s.called++;c.flow('stress',max(0,-t.pnl)+charge)}
 c.impact(t.sector,-t.side*.006);
 return amount
}
function step(c){
 const s=c.s;
 if(!s.futures.length&&!s.fwds.length)return '';
 const before=c.cash(),fx=rates(c);
 let closed=0,calls=0,forced=0,move=0;
 s.fwds=s.fwds.filter(t=>{
  if(--t.left>0)return true;
  settleFx(c,fx.find(m=>m.code===t.code),t);closed++;return false
 });
 s.futures=s.futures.filter(t=>{
  if(t.call){finish(c,t,'强制平仓',true);forced++;return false}
  t.left--;const prev=t.margin;daily(c,t);move+=t.margin-prev;
  if(t.margin<=0){finish(c,t,'强制平仓',true);forced++;return false}
  if(t.left<=0){finish(c,t,'期货到期');closed++;return false}
  t.call=t.margin<=t.limit;if(t.call)calls++;return true
 });
 return '盯市 '+sign(move)+' · 到期 '+closed+' · 追保 '+calls+' · 强平 '+forced+' · 备付金 '+sign(c.cash()-before)
}
function check(ok,msg){if(!ok)throw Error(msg)}
function act(c,key){
 const a=inputs(c),{m,n}=a,s=c.s;
 if(key==='buy'){
  const amount=buy(m,n);c.pay(amount,'market','即期购汇');s.wallet[m.code]+=n;
  return m.name+' · 购汇 '+n+' · 支出 '+amount
 }
 if(key==='sell'||key==='all'){
  const q=key==='all'?m.qty:n;
  check(q>0&&m.qty>=q,'外币余额不足');
  const amount=sell(m,q);check(amount>0,'结汇金额不足一元');
  c.receive(amount,'market','即期结汇');s.wallet[m.code]-=q;
  return m.name+' · 结汇 '+q+' · 收入 '+amount
 }
 if(key==='lockBuy'||key==='lockSell'){
  const t=quoteFx(c,a,key==='lockBuy'?1:-1);
  check(s.fwds.length<12,'最多十二份远期合约');
  check(t.face>=5,'请增加外币数量');
  c.pay(t.margin+t.charge,'market','远期锁汇');gain(c,-t.charge);
  t.id=++s.seq;s.fwds.push(t);
  return fxLabel(m,t)+' · '+t.left+' 期 · 锁定 '+fmt(t.face)+' · '+(t.physical?'本金交割':'差额交割')
 }
 if(key==='long'||key==='short'){
  check(s.futures.length<12,'最多十二笔期货持仓');
  const t=quoteFut(c,a,key==='long'?1:-1);
  check(Number.isSafeInteger(t.base)&&t.base>=5,'请增加合约批量');
  c.pay(t.margin+t.charge,'market','期货开仓');gain(c,-t.charge);
  t.id=++s.seq;s.futures.push(t);
  return title(t)+' · '+t.left+' 期 · 成交价 '+fmt(t.last)+' · 保证金 '+fmt(t.margin)
 }
 const [k,id]=key.split('-'),i=s.futures.findIndex(x=>x.id===+id),t=s.futures[i];
 check(t,'持仓已结清');
 if(k==='add'){
  const top=max(1,t.base-t.margin);
  check(t.margin<t.base,'保证金已足额');
  c.pay(top,'market','追加保证金');t.margin=t.base;t.call=false;
  return title(t)+' · 追加保证金 '+top
 }
 if(k==='close'){
  if(!t.call)daily(c,t);
  const amount=finish(c,t,'提前平仓');s.futures.splice(i,1);
  return title(t)+' · 提前平仓 · 退回 '+amount
 }
 if(k==='roll'){
  check(!t.call,'请先补足保证金');
  daily(c,t);
  check(t.margin>t.limit,'保证金不足，请先平仓');
  const old=t.margin,closeFee=fee(t.last*t.n);t.left=a.term;
  const next=mark(c,t),face=round(next*t.n),charge=closeFee+fee(face);
  const base=ceil(face*.5),delta=base+charge-old;
  check(base>=5,'合约价值过低');
  if(delta>=0)c.pay(delta,'market','期货展期');else c.receive(-delta,'market','展期退还保证金');
  gain(c,-charge);t.charge+=charge;
  t.last=next;t.base=base;t.limit=ceil(base*.5);t.margin=base;
  return title(t)+' · 展期至 '+t.left+' 期 · 新结算价 '+fmt(next)+' · 费用 '+charge
 }
 throw Error('未知交易')
}
function render(c){
 const a=inputs(c),{m,n}=a,s=c.s,d=metrics(c),t=quoteFut(c,a,1),fwd=quoteFx(c,a,1),sale=quoteFx(c,a,-1);
 const q=c.cash(),lockFull=s.fwds.length>=12,full=s.futures.length>=12,first=buy(m,n),exit=sell(m,n);
 const exp=c.other.company?.exports||0,home=c.other.housing?.gross||0,staff=c.other.company?.payroll||0;
 const selector=(k,arr,v)=>select(k,arr.map(x=>[x,fmt(x)]),v);
 const scene=d.fx.map(r=>line(r.name+' · '+fmt(r.qty),fmt(r.bid)+' / '+fmt(r.ask))).join('');
 const book=s.fwds.map(x=>{
  const fx=d.fx.find(f=>f.code===x.code);
  return line(fxLabel(fx,x),x.left+' 期')+line((x.physical?'本金交割':'差额交割')+' · 锁定总额',fmt(x.face))+line('保证金 · 浮动损益',fmt(x.margin)+' / '+sign(fwDiff(fx,x)))
 }).join('');
 const open=s.futures.map(x=>{
  const top=max(0,x.base-x.margin);
  return line(esc(title(x)),'剩余 '+x.left+' 期')+
   line('上次结算 · 现价',fmt(x.last)+' / '+fmt(mark(c,x)))+
   line('保证金 · 维持线',fmt(x.margin)+' / '+fmt(x.limit))+bar(x.margin,x.base)+
   line('累计盯市 · 未结变动',sign(x.pnl)+' / '+sign(x.call?0:variation(c,x)))+
   (x.call?'<p>追保通知 · 下期前未补足将强平。</p>':'')+
   buttons(btn('add-'+x.id,'补足 '+fmt(top),!top||q<top,x.call),btn('roll-'+x.id,'展期 '+a.term+' 期',x.call),btn('close-'+x.id,'平仓'))
 }).join('');
 return stats(['外汇敞口',sign(d.exposure)],['保证金',fmt(d.margin)],['待追保',fmt(d.maintenance)],['衍生品已结',sign(s.cleared)])+
  (d.maintenance?'<p>追保通知 · 下期前未补足将强平。</p>':'')+
  '<p>请先从首页转入备付金。企业进口可直接动用外币。锁汇、期货、展期共用下方期限。</p>'+
  line('合约期限',selector('term',terms,a.term))+
  '<div class="xgrid">'+box('外汇现货',line('币种',select('coin',d.fx.map(x=>[x.code,x.name]),m.code))+
   line('外币数量',selector('units',lots,n))+scene+
   '<p>余额后依次为结汇价、购汇价。危机或信贷收紧时价差扩大。</p>'+
   buttons(btn('buy','购汇 −'+fmt(first),q<first,true),btn('sell','结汇 +'+fmt(exit),m.qty<n||!exit),btn('all','全部结汇',!sell(m,m.qty))))+
  box('远期锁汇',line(m.name+' · 外币数量',fmt(n))+line('上期出口额 · 折算外币',fmt(exp)+' / '+fmt(floor(exp/m.rate)))+
   line('交割方式',select('delivery',[['cash','差额交割'],['physical','本金交割']],a.physical?'physical':'cash'))+
   line('锁定购汇 · 锁定结汇',fmt(fwd.face)+' / '+fmt(sale.face))+
   line('购汇保证金 · 费用',fmt(fwd.margin)+' / '+fmt(fwd.charge))+
   line('结汇保证金 · 费用',fmt(sale.margin)+' / '+fmt(sale.charge))+
   buttons(btn('lockBuy','远期购汇',lockFull||q<fwd.margin+fwd.charge||fwd.face<5),btn('lockSell','远期结汇',lockFull||q<sale.margin+sale.charge||sale.face<5))+
   '<p>到期退还保证金并按中间价结算差额，盈亏均以保证金为限。本金交割还按中间价兑换外币，余额不足时仅结差额。不可提前退出。</p>')+
  box('期货与套保',line('标的',select('under',contracts.map(([id,title])=>[id,title]),t.type))+
   (t.type==='stock'?line('商股',esc(t.name)):'')+
   line('合约批量',selector('lots',lots,t.n))+line('现货 · 期货',fmt(t.ref)+' / '+fmt(t.last))+
   line('基差 · 名义本金',sign(round((t.ref-t.last)*100)/100)+' / '+fmt(round(t.last*t.n)))+
   line('初始保证金 · 手续费',fmt(t.base)+' / '+fmt(t.charge))+
   line('维持保证金',fmt(t.limit))+
   buttons(btn('long','买入开多',full||q<t.base+t.charge||t.base<5,true),btn('short','卖出开空',full||q<t.base+t.charge||t.base<5))+
   line('物业市值 · 工资支出',fmt(home)+' / '+fmt(staff))+
   '<p>采购方可做多原料，业主可做空房价。期货随利率与期限变化，到期按现货现金交割。</p>'+
   '<p>逐期盯市，每期盈亏上限为维持保证金。触线后冻结至补足或强平。展期按选定期限重开，收取平仓与开仓费。</p>')+
  box('合约清单',open+book||'<p>暂无未结合约</p>')+'</div>'+
  box('交割记录',line('已交割 · 强制平仓',fmt(s.done)+' / '+fmt(s.called))+
   s.history.map(r=>line('第 '+r.month+' 期 · '+esc(r.label),'备付金 '+sign(r.cash)+' · 净损益 '+sign(r.pnl))).join(''))
}
return {init,merge,metrics,render,act,step,stress}
})(helpers),housing:(({box,stats,line,btn,select,fmt,sign,esc,bar})=>{
const {max,min,round,ceil,floor}=Math,clamp=(x,a,b)=>min(b,max(a,x)),pct=n=>(n*100).toFixed(2)+'%';
// 地段价格、产业相关性、空置率、风灾系数。物业决定租金收益、折旧和经营用途。
const zones=[
 ['南郊田园',420,'grain_salt',.14,1.10],
 ['西市坊巷',680,'textile',.07,.80],
 ['北城工坊',970,'military',.12,.95],
 ['东津码头',1360,'maritime',.10,1.60],
 ['书院新区',1790,'luxury',.06,.90],
 ['中城金街',2840,'finance',.04,.70]
];
const types=[
 ['里巷小宅',1,.013,1,0],
 ['庭院客舍',1.7,.022,2,0],
 ['临街商铺',2.1,.018,1,1],
 ['物流仓库',2.4,.016,1,1],
 ['写字楼',3.2,.019,1,1],
 ['制造厂房',4,.023,2,1]
];
const policies=['长租','短租','自用','空置待售'],rates=['固定利率','浮动利率'],plans=['等额本息','等额本金'],terms=[12,24,48,72,120],down=[20,35,50,70,100],slices=[10,25,50,100];
const init=()=>({homes:[],seq:0,claim:0,rent:0,foreclosed:0,losses:0,interest:0});
function merge(a,b){
 const t=init();
 for(const s of [a,b]){
  for(const k of ['claim','rent','foreclosed','losses','interest'])t[k]+=s[k]||0;
  for(const h of s.homes)t.homes.push({...h,id:++t.seq})
 }
 return t
}
const pick=(u,k,ls,d=0)=>clamp(Number.isInteger(+u[k])?+u[k]:d,0,ls.length-1);
const menu=(k,ls,id)=>select(k,ls.map((s,i)=>[i,s]),id);
const buttons=(...args)=>'<div class="xbuttons">'+args.join('')+'</div>';
const title=h=>zones[h.zone][0]+' · '+types[h.type][0]+' #'+h.id;
const owed=h=>h.principal+h.interest,late=h=>h.late+h.interest;
function spot(c,h){
 const [_,price,sector]=zones[h.zone],e=c.e;
 const indicator=[e.jobs,e.demand,e.demand,e.cost,e.wage,e.jobs][h.type];
 const basis=price*types[h.type][1];
 const locality=clamp(1+(indicator-100)/600+(c.macro?.heat?.[sector]||0)*.025,.85,1.15);
 return max(10,round(basis*clamp(e.home/100,.25,4)*locality))
}
function mark(c,h){
 return max(1,round(spot(c,h)*(.55+.0045*h.condition+.06*h.level)))
}
const inUse=h=>h.mode===2&&types[h.type][4]&&h.condition>=40&&!h.auction;
const effectiveRate=(c,h)=>h.floating?clamp(c.e.rate+h.spread,.018,.25):h.rate;
function coupon(balance,months,apr,method){
 if(!balance)return {part:0,interest:0,due:0};
 const n=max(1,months),r=apr/12,interest=max(1,round(balance*r));
 const amount=n===1?balance:method?ceil(balance/n):max(1,round(balance*r/(1-(1+r)**(-n)))-interest);
 const part=min(balance,amount);
 return {part,interest,due:part+interest}
}
function next(c,h){
 const apr=effectiveRate(c,h),scheduled=coupon(h.principal-h.late,h.left,apr,h.method).part;
 const interest=h.principal?max(1,round(h.principal*apr/12)):0;
 return {part:scheduled,interest,due:scheduled+interest+late(h)}
}
function marketRent(c,h){
 const [_,cost,sector,vac]=zones[h.zone],t=types[h.type],short=h.mode===1,e=c.e;
 const demand=(e.jobs+e.demand)/200,heat=c.macro?.heat?.[sector]||0;
 const employer=c.other?.company;
 const workDemand=min(.055,(employer?.staff||0)*.002)+(employer?.count&&employer.sector===sector?.035:0);
 const vacancy=clamp(vac+(short?.19:0)+(1-demand)*.7-heat*.07+(100-h.condition)*.002-h.level*.018+e.defaultRate-workDemand,.015,.92);
 const multiplier=clamp(e.rent/100,.4,3)*(short?1.48:1)*(.6+h.condition*.004)*(1+.16*h.level);
 const gross=max(1,round(cost*t[1]*t[2]*multiplier)),tax=ceil(gross*.06);
 const active=h.mode<2&&!h.auction&&h.condition>=40;
 return {vacancy:active?vacancy:1,gross:active?gross:0,tax:active?tax:0,net:active?gross-tax:0,workDemand}
}
function metrics(c){
 const s=c.s,m={gross:0,debt:s.claim,arrears:s.claim,count:s.homes.length,rent:s.rent,offices:0,storage:0,losses:s.losses,nextDue:0,credit:0};
 for(const h of s.homes){
  const v=mark(c,h);m.gross+=v;m.debt+=owed(h);m.arrears+=late(h);m.nextDue+=next(c,h).due;
  if(!late(h))m.credit+=floor(max(0,.48*v-owed(h))*.5);
  if(inUse(h)){m.offices++;m.storage+=+(h.type===3)}
 }
 if(m.arrears)m.credit=0;
 return {...m,value:m.gross-m.debt,commercial:m.offices}
}
function quote(c){
 const u=c.ui,s=c.s,zone=pick(u,'zone',zones),type=pick(u,'type',types);
 const months=terms[pick(u,'term',terms,3)],method=pick(u,'method',plans),floating=pick(u,'rate',rates);
 const price=spot(c,{zone,type}),frac=down[pick(u,'down',down,1)]/100,deposit=ceil(price*frac),stamp=ceil(.02*price);
 const principal=price-deposit;
 const maxLtv=clamp(.75*c.e.credit,.45,.8);
 const rating=clamp((650-(c.other?.banking?.score||650))*.00006,-.008,.018);
 const spread=.009+(floating?0:.013)+(1.25-c.e.credit)*.014+min(.035,c.s.foreclosed*.007)+rating;
 const rate=clamp(c.e.rate+spread,.018,.25);
 const reserve=deposit+stamp;
 let error='';
 if(s.homes.length>=16)error='持有物业已达上限';
 else if(s.claim||s.homes.some(h=>late(h)))error='需先补缴拖欠款项';
 else if(principal>floor(price*maxLtv))error='当前信贷收紧，请提高首付';
 else if(c.cash()<reserve)error='请先转入清算备付金';
 return {zone,type,months,method,floating,price,deposit,stamp,principal,spread,rate,reserve,error,maxLtv,rating}
}
function refinancing(c,h){
 const a=quote(c),valuation=mark(c,h),cashOut=max(0,floor(valuation*min(a.maxLtv,.52))-h.principal);
 const fee=max(1,ceil(.01*h.principal)),payoutFee=ceil(.02*cashOut);
 const share=slices[pick(c.ui,'slice',slices,1)];
 const upgrade=ceil(spot(c,h)*(.1+.03*h.level)),repair=ceil(spot(c,h)*(100-h.condition)*.006);
 const early=ceil(h.principal*share/100);
 const blocked=!!(c.s.claim||c.s.homes.some(t=>late(t)));
 return {a,valuation,cashOut,fee,payoutFee,share,upgrade,repair,early,blocked}
}
function resale(c,h,auction){
 const valuation=mark(c,h),sale=floor(valuation*(auction?.72:1));
 const duty=ceil(sale*((auction||h.age>=6)?.03:.085));
 const net=sale-duty-owed(h);
 return {sale,duty,net}
}
function collect(c,h,n){
 if(!n)return;
 const interest=min(n,h.interest),part=n-interest;
 c.pay(n,'bank','按揭还本付息');c.flow('loans',-part);
 h.interest-=interest;h.principal-=part;h.late-=min(h.late,part);
 if(!late(h)){h.missed=0;h.auction=0}
 if(!h.principal)h.left=0
}
function sell(c,h,auction){
 const s=c.s,{sale,duty,net}=resale(c,h,auction);
 if(!auction&&c.cash()+net<0)throw Error('售款不足偿债，需补足备付金');
 c.transfer('house','public',duty,'房产交易税');
 c.transfer('house','bank',min(owed(h),sale-duty),'售房还贷');
 if(net>=0)c.receive(net,'house',auction?'法拍余款':'卖房净回款');
 else if(auction){s.claim-=net;c.flow('defaults',-net)}
 else c.pay(-net,'bank','售房补缴贷款');
 if(auction){s.foreclosed++;c.flow('stress',mark(c,h)-sale)}
 c.flow('loans',-h.principal);
 s.homes.splice(s.homes.indexOf(h),1);c.impact(zones[h.zone][2],-.009);
 return net
}
function writeTerms(h,t){
 h.left=t.months;h.method=t.method;h.floating=t.floating;h.rate=t.rate;h.spread=t.spread
}
function chosen(c){return c.s.homes.find(h=>String(h.id)===String(c.ui.unit))||c.s.homes[0]}
function act(c,key){
 const {s}=c,m=quote(c);
 if(key==='purchase'){
  if(m.error)throw Error(m.error);
  c.pay(m.deposit,'house','购房首付');c.pay(m.stamp,'public','契税');
  if(m.principal)c.transfer('bank','house',m.principal,'按揭放款');
  c.flow('loans',m.principal);c.flow('build',m.price);c.impact(zones[m.zone][2],.012);
  const h={zone:m.zone,type:m.type,id:++s.seq,basis:m.price,principal:m.principal,interest:0,late:0,missed:0,age:0,level:0,condition:100,mode:0,auction:0,status:'待出租'};
  writeTerms(h,m);if(!h.principal)h.left=0;
  s.homes.push(h);return '购入 '+title(h)+' · 首付 '+fmt(m.deposit)+' · 按揭 '+fmt(h.principal)+' · 契税 '+fmt(m.stamp)
 }
 if(key==='claim'&&s.claim){
  const n=min(s.claim,c.cash());if(!n)throw Error('备付金不足');
  c.pay(n,'bank','法拍追偿');s.claim-=n;return '清偿法拍欠款 '+fmt(n)
 }
 const h=chosen(c);
 if(!h)throw Error('请先购入物业');
 const q=refinancing(c,h),cash=c.cash(),b=title(h)+' · ';
 if(key==='sale'){
  const net=sell(c,h,false);return b+'出售净回款 '+sign(net)
 }
 if(key==='cure'&&late(h)){
  const due=late(h);if(due>cash)throw Error('需补足全部逾期款');
  collect(c,h,due);h.status='已补缴';return b+'补缴 '+fmt(due)
 }
 if(h.auction)throw Error('法拍前请先补缴');
 if(key==='early'&&h.principal&&!late(h)){
  collect(c,h,q.early);return b+'提前还本 '+fmt(q.early)
 }
 if(key==='refi'&&h.principal&&!q.blocked&&h.principal<=floor(q.valuation*m.maxLtv)){
  c.pay(q.fee,'bank','转按揭手续费');writeTerms(h,m);return b+'转按揭 '+pct(m.rate)+' · '+m.months+' 期'
 }
 if(key==='release'&&!q.blocked&&q.cashOut>q.payoutFee){
  c.receive(q.cashOut,'bank','房产抵押放款');c.pay(q.payoutFee,'bank','抵押手续费');c.flow('loans',q.cashOut);
  h.principal+=q.cashOut;writeTerms(h,m);return b+'抵押增贷 '+fmt(q.cashOut)+' · 费用 '+fmt(q.payoutFee)
 }
 if(key==='upgrade'&&h.level<3&&h.condition>=40){
  c.pay(q.upgrade,'supply','物业翻新');c.flow('build',q.upgrade);c.impact('textile',.007);
  h.level++;return b+'翻新至 '+h.level+' 级'
 }
 if(key==='repair'&&q.repair){
  c.pay(q.repair,'supply','房屋修缮');c.flow('build',q.repair);
  h.condition=100;return b+'房况恢复至 100%'
 }
 if(key==='mode'){
  const v=pick(c.ui,'lease',policies);
  if(v===2&&!types[h.type][4])throw Error('仅商用物业可供企业自用');
  if(h.mode===v)throw Error('已经采用此用途');
  h.mode=v;return b+policies[v]
 }
 throw Error('当前无法执行该操作')
}
// 用经济期与物业编号生成可重放的出租及灾害事件，预览或刷新不会重新抽取。
function roll(h,period,salt){
 let x=(Math.imul(period,2654435761)^Math.imul(h.id,2246822519)^Math.imul(h.zone*6+h.type+salt,3266489917))>>>0;
 x=Math.imul(x^(x>>>16),0x7feb352d);x=Math.imul(x^(x>>>15),0x846ca68b);
 return ((x^(x>>>16))>>>0)/4294967296
}
function step(c){
 const {s,e}=c;
 if(s.lastMonth===e.month)return '';
 s.lastMonth=e.month;s.rent=0;
 let paid=0,loss=0,covered=0,auctions=0,warnings=0,arrears=0;
 for(const h of [...s.homes]){
  if(h.auction){
   if(c.now>=h.auction){sell(c,h,true);auctions++}
   else warnings++;
   continue
  }
  h.age++;
  const rent=marketRent(c,h),kind=types[h.type];
  if(!rent.gross)h.status=h.condition<40?'停用待修':policies[h.mode];
  else if(roll(h,e.month,7)>=rent.vacancy){
   c.receive(rent.gross,'folk','租客支付租金');c.pay(rent.tax,'public','租赁税');
   c.flow('sales',rent.gross);s.rent+=rent.net;h.status='实收 '+fmt(rent.net)
  }else h.status='本期空置';
  h.condition=max(0,h.condition-(h.mode===3?+(h.age%2===0):kind[3]+(h.mode===1?1:0)));
  const storm=e.shock==='storm',fire=e.shock==='fire';
  if(h.condition>0&&(storm||fire)&&roll(h,e.month,13)<(storm?.6*zones[h.zone][4]:h.type>=3?.52:.27)){
   const before=mark(c,h);
   h.condition=max(0,h.condition-(storm?max(4,14-round((e.dike||0)*.10)):24));
   const damage=before-mark(c,h);
   if(damage>0){
    loss+=damage;s.losses+=damage;
    covered+=c.loss('home',damage,storm?'风灾损毁':'火灾损毁')||0;
    c.flow('stress',damage)
   }
  }
 }
 // 先归集全部物业租金、理赔和法拍余款，再优先偿还拖欠期数最长的贷款。
 for(const h of [...s.homes].sort((a,b)=>b.missed-a.missed||a.id-b.id)){
  if(!h.auction&&(h.principal||h.interest)){
   const due=next(c,h);
   h.left=max(0,h.left-1);
   h.late+=due.part;h.interest+=due.interest;s.interest+=due.interest;
   const n=min(due.due,c.cash());collect(c,h,n);paid+=n;
   if(late(h)){
    arrears+=late(h);h.missed++;
    if(h.missed>=3){h.auction=c.now+90000;warnings++}
   }
  }
 }
 if(!s.homes.length&&!auctions)return '';
 return ['物业 '+s.homes.length+' 套','净租 '+fmt(s.rent),paid&&'还贷 '+fmt(paid),loss&&'灾损 '+fmt(loss)+' / 赔付 '+fmt(covered),arrears&&'欠缴 '+fmt(arrears),warnings&&'待法拍 '+warnings,auctions&&'已法拍 '+auctions].filter(Boolean).join(' · ')
}
function schedule(principal,left,rate,method){
 if(!principal||!left)return '';
 let total=0,rows='';
 for(let i=0;i<left&&principal>0;i++){
  const x=coupon(principal,left-i,rate,method);total+=x.interest;principal-=x.part;
  if(i<3||i===left-1||!principal)rows+=line((i+1)+' · '+fmt(x.due),fmt(x.part)+' / '+fmt(x.interest)+' / '+fmt(principal))
 }
 return '<details><summary>还款试算 · 总利息 '+fmt(total)+'</summary>'+line('期数 · 月供','本金 / 利息 / 余额')+rows+'<p>展示前三期与末期，按当前利率估算。</p></details>'
}
function render(c){
 const {ui,s}=c,m=metrics(c),a=quote(c),cash=c.cash(),h=chosen(c);
 const sample={...a,level:0,condition:100,mode:0},rent=marketRent(c,sample);
 const guide='<p>月供自动扣备付金。逾期三期后停租，宽限九十秒后在下次结算按市价七二折法拍。拍卖不足仍须偿还。</p>';
 const deal=box('土地与楼市',
 line('地段',menu('zone',zones.map(t=>t[0]),a.zone))+line('物业类型',menu('type',types.map(t=>t[0]),a.type))+
 line('房价指数 / 租金指数',fmt(c.e.home)+' / '+fmt(c.e.rent))+
 line('成交价',fmt(a.price))+line('长租净租 / 空置概率',fmt(rent.net)+' / '+pct(rent.vacancy))+
 line('企业用工降低空置率',pct(rent.workDemand))+
 line('自筹比例',menu('down',down.map(x=>x+'%'),pick(ui,'down',down,1)))+
 line('首付 / 契税',fmt(a.deposit)+' / '+fmt(a.stamp))+line('需要备付金',fmt(a.reserve))+
 btn('purchase','签约购入',!!a.error,true)+(a.error?'<p>'+a.error+'</p>':'')+
 '<p>首付可选全款。购入收取 2% 契税，六期内出售收取 8.5%，之后收取 3%。</p>');
 const loan=box('按揭方案',
 line('利率类型',menu('rate',rates,a.floating))+line('还款方式',menu('method',plans,a.method))+
 line('贷款期数',menu('term',terms.map(t=>t+' 期'),terms.indexOf(a.months)))+
 line('贷款成数上限',pct(a.maxLtv))+line('信用评级调息',sign(round(a.rating*10000))+' bp')+line('贷款额 / 年化',fmt(a.principal)+' / '+pct(a.rate))+
 line('首期月供',fmt(coupon(a.principal,a.months,a.rate,a.method).due))+
 schedule(a.principal,a.months,a.rate,a.method)+
 '<p>此处期限、利率类型和还款方式也用于转按揭与抵押增贷。浮息每月随基准利率调整。</p>'+guide);
 const banner=stats(['房产市值',fmt(m.gross)],['贷款与欠款',fmt(m.debt)],['房产权益',sign(m.value)],['本月净租',fmt(m.rent)]);
 const claim=s.claim?box('法拍待追偿',line('剩余欠款',fmt(s.claim))+btn('claim','偿还 '+fmt(min(cash,s.claim)),!cash)):'';
 const picker=box('我的物业',line('切换物业',select('unit',s.homes.map(v=>[v.id,title(v)+(v.auction?' ⚠':late(v)?' !':'')]),h?.id))+
 line('物业数 / 自用数',s.homes.length+' / '+m.offices)+line('逾期余额',fmt(m.arrears))+line('全部下期月供',fmt(m.nextDue))+
 line('累计利息 / 灾损',fmt(s.interest)+' / '+fmt(s.losses)));
 const offer='<div class="xgrid">'+deal+loan+'</div>';
 if(!h)return banner+claim+offer;
 const q=refinancing(c,h),income=marketRent(c,h),due=next(c,h),sold=resale(c,h,false);
 const warn=h.auction?'<p>法拍倒计时 '+max(0,ceil((h.auction-c.now)/1000))+' 秒 · 法拍预计余款 '+sign(resale(c,h,true).net)+'</p>':'';
 const curr=box(title(h),line('购入价 / 当前市值',fmt(h.basis)+' / '+fmt(q.valuation))+
 line('本期状态',esc(h.status))+line('当前用途',policies[h.mode])+line('净租 / 空置概率',fmt(income.net)+' / '+pct(income.vacancy))+
 line('租赁策略',menu('lease',policies,pick(ui,'lease',policies)))+
 btn('mode','切换用途',!!h.auction||h.mode===pick(ui,'lease',policies)||(!types[h.type][4]&&pick(ui,'lease',policies)===2))+
 '<p>短租提高收入，也增加空置和磨损。商用物业自用可供企业办公或仓储，不再收租。</p>'+
 line('房况 / 装修等级',h.condition+'% / '+h.level)+bar(h.condition,100)+
 buttons(btn('repair','修缮 '+fmt(q.repair),!!h.auction||!q.repair||cash<q.repair),btn('upgrade','翻新 '+fmt(q.upgrade),!!h.auction||h.condition<40||h.level>=3||cash<q.upgrade))+
 '<p>房况低于 40 时停用。修缮恢复房况，翻新提升租金与估值。风灾和火灾会损毁物业。</p>');
 const liability=box('存量房贷',
 line('贷款余额 / 剩余期数',fmt(h.principal)+' / '+h.left)+
 (h.principal?line(plans[h.method]+' · '+rates[h.floating],pct(effectiveRate(c,h)))+
 line('含逾期的下期应还',fmt(due.due))+schedule(h.principal-h.late,h.left,effectiveRate(c,h),h.method):'')+
 (late(h)?line('逾期金额 / 期数',fmt(late(h))+' / '+h.missed)+warn+btn('cure','补缴 '+fmt(late(h)),cash<late(h),true):'')+
 line('提前还款',menu('slice',slices.map(v=>v+'%'),pick(ui,'slice',slices,1)))+
 btn('early','提前偿还 '+fmt(q.early),!!late(h)||!h.principal||cash<q.early)+
 line('新利率 / 期数',pct(a.rate)+' / '+a.months)+
 buttons(btn('refi','转按揭 · 费用 '+fmt(q.fee),q.blocked||!h.principal||cash<q.fee||h.principal>floor(q.valuation*a.maxLtv)),
 btn('release','抵押增贷 '+fmt(q.cashOut),q.blocked||q.cashOut<=q.payoutFee))+
 '<p>转按揭手续费为原本金的 1%。抵押增贷按市值最高五成二重设贷款，增额收取 2% 手续费。</p>'+
 line('售房税费',fmt(sold.duty))+line('出售净回款',sign(sold.net))+btn('sale','出售并结清',cash+sold.net<0));
 return banner+claim+picker+'<div class="xgrid">'+curr+liability+'</div>'+offer
}
return {init,merge,metrics,render,act,step}
})(helpers),company:(({box,stats,line,btn,select,fmt,sign,esc,bar})=>{
const {min,max,round,ceil,floor}=Math,clamp=(n,l,h)=>min(h,max(l,n)),pct=n=>(n*100).toFixed(1)+'%';
const sites=new Map(ANCIENT_ESTATES.map(v=>[v.id,v])),goods=new Map(ANCIENT_GOODS.map(v=>[v.id,v]));
// 每种产业的进货与销售分别跟随当地两只商股。
const pair={
 teahouse:['tea','porcelain'],silkmill:['silk','brocade'],saltfield:['canal','salt'],inkworks:['ink','academy'],
 fleet:['ship','spice'],kiln:['copper','porcelain'],bank:['silver','guild'],mint:['copper','jiaozi'],
 shipyard:['iron','ship'],caravan:['horse','jade'],royalbank:['goldleaf','silver'],treasury:['herb','medicine']
};
const budgets=[100,300,500,1000,3000,10000],quantities=[1,2,3,5,10,20,30,50],staff=[0,1,2,3,4,5,6,8,10,12,16,20],
 staffing=[85,100,125],tags=[85,100,120,145],shares=[0,25,50,75,100],ownerUnits=10000;
const init=()=>({next:0,firms:[],closed:0,failures:0,distributions:0});
function merge(a=init(),b=init()){
 const s=init();
 for(const x of [a,b]){
  s.closed+=x.closed;s.failures+=x.failures;s.distributions+=x.distributions;
  for(const f of x.firms)s.firms.push({...structuredClone(f),id:++s.next})
 }
 return s
}
function profile(q){
 const site=sites.get(q.site),name=q.site.replace(/^p\d+_/,''),pref=q.site.slice(0,-name.length);
 const [raw,out]=pair[name].map(k=>goods.get(pref+k));
 return {site,raw,out}
}
const item=(v,a,d)=>a.includes(Number(v))?Number(v):d,
 value=q=>q.cash+q.materialCost+q.productCost+(q.receivable?.book||0),
 owed=q=>q.loan+(q.bond?.amount||0)+q.pending.reduce((v,t)=>v+t.n,0),
 net=q=>value(q)-owed(q),stake=q=>ownerUnits/q.shares,
 rate=(c,q)=>clamp((c.other.banking?.apr||c.e.rate)*.35+c.e.rate*.65+.018+max(0,.6-net(q)/max(1,value(q)))*.08,.02,.36),
 wage=(c,q)=>max(1,round(12*c.e.wage/100*q.wage/100)),offices=q=>ceil(q.staff/5);
function metrics(c){
 const r={value:0,payroll:0,staff:0,space:0,debt:0,exports:0,profit:0,sector:'',assets:0,count:c.s.firms.length,turnover:0,tax:0,inventory:0};
 let largest=-1;
 for(const q of c.s.firms){
  const v=value(q);
  if(v>largest){largest=v;r.sector=profile(q).out.sector}
  r.assets+=v;r.value+=floor(max(0,net(q))*stake(q));r.debt+=owed(q);r.inventory+=q.materials+q.products;
  r.staff+=q.staff;r.payroll+=q.staff*wage(c,q);r.space+=offices(q);
  r.exports+=q.last.exp;r.turnover+=q.last.sales;r.tax+=q.last.tax;r.profit+=q.last.profit
 }
 r.workers=r.staff;
 return r
}
function firm(site,id,cash){
 return {site,id,cash,invested:cash,shares:ownerUnits,materials:0,materialCost:0,products:0,productCost:0,receivable:null,
  wage:100,staff:2,price:100,export:0,code:'sea',lock:false,auto:true,rd:0,rdCost:0,loan:0,bond:null,
  pending:[],late:0,month:0,retained:0,loss:0,dividend:0,paidTax:0,report:[],last:{profit:0,sales:0,tax:0,exp:0}}
}
function fx(c,code){
 const arr=c.other.deriv?.fx||[];
 return arr.find(v=>v.code===code)||arr[0]||{name:'广海',code:'sea',rate:c.e.fx/100,bid:c.e.fx/100*.99,qty:0}
}
function settings(c,q){
 const k=c.ui;
 return {staff:item(k.staff,staff,q.staff),wage:item(k.wage,staffing,q.wage),price:item(k.price,tags,q.price),
  export:item(k.export,shares,q.export),code:fx(c,k.code||q.code).code,lock:k.lock==null?q.lock:k.lock==='1',auto:k.auto==null?q.auto:k.auto==='1'}
}
function forecast(c,q,offset){
 const {site,raw,out}=profile(q),{e,other,macro}=c,owned=min(5,c.p.estates?.[site.id]||0);
 const a=other.housing||{},rooms=min(offices(q),max(0,(a.offices||0)-offset)),storage=min(3,max(0,(a.storage||0)-offset));
 const rent=ceil(((owned?1:4)+4*(offices(q)-rooms))*e.rent/100);
 const cap=40+owned*15+q.rd*5+storage*35,limit=min(cap,max(q.materials+q.products,0));
 const rel=g=>clamp((MARKET[g.id]?.price||g.base)/g.base-1,-.7,1.5);
 const unit=max(3,round(20*e.cost/100*(1+.18*rel(raw)-.01*min(5,other.industry?.synergy||0))));
 const labor=q.staff*wage(c,q),capacity=floor(q.staff*(2+.16*q.rd+.1*owned)*(q.wage===85?.81:q.wage===125?1.19:1));
 const retail=max(7,round(33*(1+e.inflation*.45+.12*rel(out)+.01*q.rd)*q.price/100));
 const demand=clamp(e.demand/100*(1+.16*(macro.heat[out.sector]||0)+.025*q.rd+.035*owned),.2,2);
 const potential=max(0,round((5+owned+q.rd)*demand*Math.pow(100/q.price,2.55)));
 const domestic=round(potential*(1-q.export/100)),abroad=round(potential*q.export/100*(1+(e.port||0)*.004)*(e.shock==='export'?1.55:e.shock==='squeeze'?.72:1.1));
 const cur=fx(c,q.code),expo=33*1.13*(q.price/100)*(1+q.rd*.01+.12*rel(out));
 const expUnit=expo/cur.rate*clamp(e.fx/735,.75,1.35);
 return {site,raw,out,owned,rent,rooms,storage,cap,space:max(0,cap-limit),unit,labor,capacity,retail,domestic,abroad,cur,expUnit}
}
function roomOffset(c,q){
 let n=0;for(const f of c.s.firms){if(f.id===q.id)break;n+=max(1,offices(f))}
 return n
}
function check(ok,msg){if(!ok)throw Error(msg)}
function move(c,q,k,delta,title){
 if(!delta)return;
 check(Number.isSafeInteger(delta)&&q.cash+delta>=0,'企业现金不足');
 c.transfer(delta>0?k:'company',delta>0?'company':k,Math.abs(delta),title);q.cash+=delta
}
function pay(c,q,k,n,title){
 const avail=min(q.cash,n);
 move(c,q,k,-avail,title);
 if(avail<n)q.pending.push({k,n:n-avail,title})
}
function take(q,k,book,qty){
 const cost=qty?round(q[book]*qty/q[k]):0;
 q[k]-=qty;q[book]-=cost;return cost
}
function purchase(c,q,t,qty,foreign=false){
 check(qty>0&&qty<=t.space,'仓储容量不足');
 let cost=qty*t.unit;
 if(foreign){
  const amount=ceil(qty*18*clamp(c.e.fx/735,.7,1.4)/t.cur.rate);
  check(amount<=t.cur.qty,'股东外汇不足');
  c.takeFX(amount,t.cur.code);cost=round(amount*t.cur.rate);
  c.transfer('market','foreign',cost,'股东进口付汇');c.flow('exports',-cost);
  q.invested+=cost
 }else{
  move(c,q,'supply',-cost,'企业采购原料');c.impact(t.raw.sector,min(.025,qty*.002))
 }
 q.materials+=qty;q.materialCost+=cost;return cost
}
function protection(c,q,type,amount,title){
 if(!amount)return 0;
 const claim=c.loss(type,amount,title)||0;
 if(claim){c.pay(claim,'company','企业保险赔款');q.cash+=claim}
 return claim
}
function collect(c,q){
 const b=q.receivable;if(!b)return {paid:0,diff:0,claim:0};
 const cur=fx(c,b.code),gross=round(b.amount*(b.lock||cur.bid));
 const haircut=clamp(c.e.defaultRate*(c.e.shock==='squeeze'?2:1),0,.5),bad=floor(gross*haircut),paid=gross-bad;
 move(c,q,'foreign',paid,'出口货款结汇');
 if(bad)c.flow('defaults',bad);
 const claim=protection(c,q,'trade',bad,'出口买方违约');
 q.receivable=null;
 return {paid,diff:paid+claim-b.book,claim}
}
function month(c,q,offset){
 const t=forecast(c,q,offset),ar=collect(c,q),prev=q.pending;q.pending=[];
 for(const a of prev)pay(c,q,a.k,a.n,a.title);
 const interest=ceil(q.loan*rate(c,q)/12)+ceil((q.bond?.amount||0)*(q.bond?.apr||0)/12);
 const due=q.bond&&--q.bond.left===0?q.bond.amount:0;
 if(due)q.bond=null;
 const fixed=t.labor+t.rent+interest+due;
 if(q.auto&&!q.pending.length){
  const qty=min(max(0,t.capacity-q.materials),t.space,max(0,floor((q.cash-fixed)/t.unit)));
  if(qty)purchase(c,q,t,qty)
 }
 const made=min(t.capacity,q.materials),input=take(q,'materials','materialCost',made);
 q.products+=made;q.productCost+=input;
 const hit=['storm','fire'].includes(c.e.shock);
 let damage=0,claim=0;
 if(hit){
  const ratio=c.e.shock==='fire'?.3:.14;
  damage=take(q,'products','productCost',ceil(q.products*ratio))+take(q,'materials','materialCost',floor(q.materials*ratio));
  claim=protection(c,q,'factory',damage,'厂房灾损');
  if(damage)c.flow('stress',damage)
 }
 const international=min(t.abroad,round(q.products*q.export/100)),local=min(t.domestic,q.products-international),sold=international+local;
 const price=max(12,round(28*c.e.cost/100)),won=c.tender?.(q.products-sold,price)||0;
 const cost=take(q,'products','productCost',sold+won),retail=local*t.retail;
 if(won)move(c,q,'public',won*price,'市政中标 · 交付 '+won+' 件');
 move(c,q,'folk',retail,'企业内销');
 if(retail)c.flow('sales',retail);
 let exp=0;
 if(international){
  const lock=q.lock?t.cur.bid*.985:0,amount=international*t.expUnit;
  exp=round(amount*(lock||t.cur.bid));q.receivable={amount,code:t.cur.code,lock,book:exp};
  c.flow('exports',exp)
 }
 if(sold)c.impact(t.out.sector,-min(.025,sold*.002));
 pay(c,q,'folk',t.labor,'企业工资');pay(c,q,'house',t.rent,'经营租金');
 pay(c,q,'bank',interest,'企业本期利息');
 if(due){pay(c,q,'market',due,'公司债到期');c.flow('loans',-due)}
 const pre=retail+exp+won*price-cost-t.labor-t.rent-interest-damage+claim+ar.diff-q.rdCost;
 const tax=floor(max(0,pre-q.loss)*.15);
 q.loss=max(0,q.loss-pre);q.paidTax+=tax;
 pay(c,q,'public',tax,'企业所得税');
 const profit=pre-tax;
 q.retained+=profit;q.rdCost=0;q.month++;q.late=q.pending.length?q.late+1:0;
 q.last={profit,sales:retail+exp+won*price,tax,exp,sold:sold+won,won,cost,interest,wage:t.labor,rent:t.rent,damage,claim:claim+ar.claim,received:ar.paid};
 q.report.unshift({month:c.e.month,profit,sales:retail+exp+won*price,cash:q.cash});q.report.length=min(12,q.report.length)
}
function closing(c,q,forced=false){
 const sale=floor(.6*q.materialCost+.5*q.productCost),bill=floor((q.receivable?.book||0)*.85);
 move(c,q,'supply',sale,'库存清仓');move(c,q,'foreign',bill,'出口票据转让');
 const debt=owed(q),short=max(0,debt-q.cash);
 check(forced||!short,'清算不足以偿债，请先补充资本');
 for(const a of [...q.pending,{k:'bank',n:q.loan},{k:'market',n:q.bond?.amount||0}])move(c,q,a.k,-min(q.cash,a.n),'清算偿债');
 const returned=floor(q.cash*stake(q));
 if(returned){q.cash-=returned;c.receive(returned,'company','股东清算所得')}
 move(c,q,'market',-q.cash,'外部股东清算');
 if(short)c.flow('defaults',short);
 c.flow('jobs',-q.staff);c.flow('loans',-q.loan-(q.bond?.amount||0));
 c.s.closed++;if(forced)c.s.failures++;
 return returned
}
function step(c){
 if(!c.s.firms.length)return '';
 let labor=0,profit=0,tax=0,failed=0,offset=0;
 const keep=[];
 for(const q of c.s.firms){
  month(c,q,offset);offset+=max(1,offices(q));labor+=q.last.wage;profit+=q.last.profit;tax+=q.last.tax;
  if(q.late>=2){closing(c,q,true);failed++}else keep.push(q)
 }
 c.s.firms=keep;
 return '企业薪酬 '+fmt(labor)+' · 税 '+fmt(tax)+' · 净利 '+sign(profit)+(failed?' · 破产清算 '+failed:'')
}
function financing(c,q){
 const eq=max(0,net(q)),outside=q.shares-ownerUnits,block=min(2500,30000-q.shares);
 const line=max(0,floor((eq*.5+min(100,20*(c.other.housing?.offices||0)))*clamp(c.e.credit,.6,1.3))-owed(q));
 const draw=min(5000,line),bond=min(8000,floor(line*.9));
 const subscription=block?floor(eq*.9*block/q.shares):0;
 const redeem=min(outside,2500),buy=ceil(eq*1.08*redeem/q.shares);
 const distributable=max(0,min(q.retained-q.rdCost,q.cash-owed(q)-q.staff*wage(c,q))),payable=floor(distributable*stake(q));
 const coupon=round((rate(c,q)+.0175)*10000)/10000;
 return {draw,bond,subscription,redeem,buy,distributable,payable,coupon,block}
}
function current(c){return c.s.firms.find(f=>String(f.id)===c.ui.firm)||c.s.firms.at(-1)}
const siteName=q=>sites.get(q.site).name+' #'+q.id;
function act(c,k){
 const amount=item(c.ui.capital,budgets,300);
 if(k==='found'){
  check(c.s.firms.length<4,'最多同时经营四家公司');
  check(!c.s.firms.some(x=>x.site===c.estate.id),'这处产业已设公司，请更换产业');
  c.pay(amount,'company','股东出资');
  const q=firm(c.estate.id,++c.s.next,amount);
  c.s.firms.push(q);c.flow('jobs',q.staff);
  return '成立 '+siteName(q)+' · 资本 '+fmt(amount)
 }
 const q=current(c);check(q,'请先成立公司');
 const t=forecast(c,q,roomOffset(c,q)),d=financing(c,q),qty=item(c.ui.qty,quantities,3),name=siteName(q)+' · ';
 if(k==='inject'){
  c.pay(amount,'company','股东追加出资');q.cash+=amount;q.invested+=amount;
  return name+'追加资本 '+fmt(amount)
 }
 if(k==='close'){
  const v=closing(c,q);c.s.firms=c.s.firms.filter(f=>f.id!==q.id);
  return name+'解散清算 · 返还 '+fmt(v)
 }
 if(k==='plan'){
  const next=settings(c,q),delta=next.staff-q.staff;
  c.flow('jobs',delta);Object.assign(q,next);
  return name+'调整经营计划 · 雇员 '+q.staff+' · 定价 '+q.price+'% · 出口 '+q.export+'%'
 }
 check(!q.late,'拖欠期间仅可调整经营、注资或清算');
 if(k==='raw'||k==='import'){
  const cost=purchase(c,q,t,qty,k==='import');
  return name+(k==='raw'?'采购原料':'股东外币注资进口')+' × '+qty+' · '+fmt(cost)+' 元宝'
 }
 if(k==='research'){
  check(q.rd<6,'研发已满级');
  const cost=80*(q.rd+1);
  move(c,q,'supply',-cost,'研发费用');q.rdCost+=cost;q.rd++;
  return name+'研发至 '+q.rd+' 级 · 支出 '+cost
 }
 if(k==='draw'){
  check(d.draw>0,'授信额度不足');
  move(c,q,'bank',d.draw,'企业借款');q.loan+=d.draw;c.flow('loans',d.draw);
  return name+'新增浮息贷款 '+fmt(d.draw)
 }
 if(k==='repay'){
  const v=min(q.loan,q.cash);check(v>0,'暂无可还本金');
  move(c,q,'bank',-v,'偿还企业贷款');q.loan-=v;c.flow('loans',-v);
  return name+'偿还本金 '+fmt(v)
 }
 if(k==='bond'){
  check(!q.bond&&d.bond>=50,'已有存续债券或授信不足');
  move(c,q,'market',d.bond,'发行公司债');q.bond={amount:d.bond,apr:d.coupon,left:6};c.flow('loans',d.bond);
  return name+'发行六期债 '+fmt(d.bond)+' · 票息 '+pct(d.coupon)
 }
 if(k==='issue'){
  check(d.subscription>0,'无法增发');
  move(c,q,'market',d.subscription,'发行新股');q.shares+=d.block;
  return name+'增发融资 '+fmt(d.subscription)+' · 持股降至 '+pct(stake(q))
 }
 if(k==='buyback'){
  check(d.redeem&&d.buy>0&&q.cash>=d.buy+owed(q),'无法回购');
  move(c,q,'market',-d.buy,'回购外部股份');q.shares-=d.redeem;
  return name+'回购 '+fmt(d.buy)+' · 持股升至 '+pct(stake(q))
 }
 if(k==='dividend'){
  check(d.payable>0,'暂无可分配利润');
  move(c,q,'market',d.payable-d.distributable,'外部股东分红');
  q.retained-=d.distributable;q.cash-=d.payable;q.dividend+=d.payable;c.s.distributions+=d.payable;
  c.receive(d.payable,'company','股东分红');
  return name+'分红 '+fmt(d.distributable)+' · 个人到账 '+fmt(d.payable)
 }
 throw Error('未知公司指令')
}
const buttons=(...x)=>'<div class="xbuttons">'+x.join('')+'</div>',options=(a,s='')=>a.map(n=>[n,fmt(n)+s]);
function render(c){
 const q=current(c),budget=item(c.ui.capital,budgets,300),same=c.s.firms.some(v=>v.site===c.estate.id),count=c.s.firms.length;
 const intro=box('企业出资',line('拟经营产业',c.estate.name)+(c.p.estates?.[c.estate.id]?'<p>已置办产业，享受生产与租金优惠。</p>':'<p>可租赁场地创业，先从钱庄转入清算备付金。</p>')+
  buttons(select('capital',options(budgets,' 元宝'),budget),btn('found','成立公司',same||count>=4||c.cash()<budget,true),q?btn('inject','追加资本',c.cash()<budget):'')+
  line('持股企业 · 累计分红',count+' / 4 · '+fmt(c.s.distributions))+
  '<p>企业和个人分账。每期自动采购、生产、发薪和销售。个人只按持股分红及参与清算。注资不改变持股比例。</p>');
 if(!q)return intro;
 const t=forecast(c,q,roomOffset(c,q)),d=financing(c,q),plan=settings(c,q),qty=item(c.ui.qty,quantities,3),foreign=ceil(qty*18*clamp(c.e.fx/735,.7,1.4)/t.cur.rate);
 const rd=80*(q.rd+1),currencies=(c.other.deriv?.fx||[t.cur]).map(x=>[x.code,x.name]);
 const head=box('企业账本',buttons(select('firm',c.s.firms.map(x=>[x.id,siteName(x)]),q.id))+
  stats(['企业现金',fmt(q.cash)],['负债',fmt(owed(q))],['净资产',fmt(net(q))],['个人持股',pct(stake(q))])+
  line('上期营收 · 净利',fmt(q.last.sales)+' / '+sign(q.last.profit))+
  (q.late?'<p>本期存在欠款。若下期仍有拖欠，将自动破产清算。可立即注资。</p>':'')+
  line('个人权益估值',fmt(floor(max(0,net(q))*stake(q))))+
  line('上期薪酬 · 租金',fmt(q.last.wage||0)+' / '+fmt(q.last.rent||0))+
  line('上期利息 · 税',fmt(q.last.interest||0)+' / '+fmt(q.last.tax))+
  line('上期厂损 · 理赔',fmt(q.last.damage||0)+' / '+fmt(q.last.claim||0))+
  line('出口应收',q.receivable?fmt(q.receivable.book)+' · '+q.receivable.code.toUpperCase():'0'));
 const ops=box('经营计划',line('雇员',select('staff',options(staff,' 人'),plan.staff))+line('工资水平',select('wage',options(staffing,'%'),plan.wage))+
  line('售价水平',select('price',options(tags,'%'),plan.price))+line('出口比例',select('export',options(shares,'%'),plan.export))+
  line('外贸币种',select('code',currencies,plan.code))+line('出口账期',select('lock',[[0,'下期结汇'],[1,'锁汇 · 费率 1.5%']],+plan.lock))+
  line('补料方式',select('auto',[[1,'自动补足产能'],[0,'手动采购']],+plan.auto))+
  buttons(btn('plan','应用计划',false,true))+
  '<p>下单前先应用计划。工资影响产能，售价影响销量。出口下期收款，未锁汇须承受汇率波动，锁汇仍有违约风险。</p>');
 const warehouse=box('生产与仓储',line('原料 · '+t.raw.name,fmt(q.materials)+' × '+fmt(t.unit))+
  line('成品 · '+t.out.name,fmt(q.products)+' × '+fmt(t.retail))+
  line('库存占用',fmt(q.products+q.materials)+' / '+t.cap)+bar(q.products+q.materials,t.cap)+
  line('月产能 · 内需 · 外需',[t.capacity,t.domestic,t.abroad].join(' / '))+
  line('下期工资 · 租金',fmt(t.labor)+' / '+fmt(t.rent))+
  line('自用办公 · 仓库',t.rooms+' / '+t.storage)+
  buttons(select('qty',options(quantities,' 件'),qty),btn('raw','国内采购 '+fmt(qty*t.unit),q.late||q.cash<qty*t.unit||t.space<qty),btn('import','外汇出资 '+fmt(foreign)+' '+t.cur.name,q.late||foreign>t.cur.qty||t.space<qty))+
  line('研发等级',q.rd+' / 6')+buttons(btn('research','研发 · '+fmt(rd),q.late||q.rd>=6||q.cash<rd))+
  '<p>国内采购用企业现金。进口从股东外汇账户扣款，计作追加注资。研发提高产能、仓储和需求。</p>');
 const capital=box('证券融资',line('持股比例',pct(stake(q)))+bar(ownerUnits,q.shares)+
  line('外部股份',fmt(q.shares-ownerUnits)+' / '+fmt(q.shares))+
  buttons(btn('issue','增发融资 '+fmt(d.subscription),q.late||!d.subscription),btn('buyback','股份回购 '+fmt(d.buy),q.late||!d.buy||d.buy+owed(q)>q.cash))+
  line('浮息借款 · 年利率',fmt(q.loan)+' / '+pct(rate(c,q)))+
  buttons(btn('draw','借款 '+fmt(d.draw),q.late||!d.draw),btn('repay','还本 '+fmt(min(q.loan,q.cash)),q.late||!q.loan||!q.cash))+
  (q.bond?line('公司债 · 剩余期数',fmt(q.bond.amount)+' · '+pct(q.bond.apr)+' / '+q.bond.left):
  buttons(btn('bond','六期公司债 '+fmt(d.bond)+' · '+pct(d.coupon),q.late||d.bond<50)))+
  '<p>增发按净资产折价 10%，每次发行 2500 股。回购溢价 8%。债务按年利率分月付息，公司债第六期归还本金。</p>');
 const payout=box('利润分配',line('留存利润',sign(q.retained-q.rdCost))+line('累计企业税',fmt(q.paidTax))+line('个人累计分红',fmt(q.dividend))+
  buttons(btn('dividend','领取分红 '+fmt(d.payable),q.late||!d.payable,true),btn('close','解散清算',q.cash+floor(.6*q.materialCost+.5*q.productCost)+floor((q.receivable?.book||0)*.85)<owed(q)))+
  '<p>亏损结转，盈利部分按 15% 纳税。分红预留负债与工资。清算时原料六折、成品五折、应收款八五折，先还债，再按股比分配。</p>'+
  q.report.slice(0,4).map(r=>line('第 '+r.month+' 期 · 营收 / 净利',fmt(r.sales)+' / '+sign(r.profit))).join(''));
 return '<div class="xgrid">'+head+intro+ops+warehouse+capital+payout+'</div>'
}
return {init,merge,metrics,render,act,step}
})(helpers)};
const modules=Object.keys(parts),zeros=()=>Object.fromEntries(Object.keys(pools).map(k=>[k,0]));
function init(){
 return {e:initial(),pools:zeros(),journal:[],stats:[],flow:{},next:0,auto:true,quick:0,seq:0,heat:{},seed:0,...Object.fromEntries(modules.map(k=>[k,parts[k].init()]))}
}
function merge(a,b){
 if(!a?.next&&!a?.seq)return structuredClone(b||init());
 if(!b?.next&&!b?.seq)return structuredClone(a);
 const s=structuredClone(a);s.auto=false;s.next=0;s.quick=max(a.quick,b.quick);
 for(const k in pools)s.pools[k]+=b.pools[k];
 for(const k of modules)s[k]=parts[k].merge(a[k],b[k]);
 for(const k in b.flow)s.flow[k]=(s.flow[k]||0)+b.flow[k];
 s.journal=[...a.journal,...b.journal].sort((x,y)=>y.at-x.at).slice(0,100);s.seq+=b.seq;return s
}
function random(s){
 if(!s.seed)s.seed=crypto.getRandomValues(new Uint32Array(1))[0]||17325;
 s.seed=(Math.imul(1664525,s.seed)+1013904223)>>>0;return s.seed/4294967296
}
function measure(c){
 const s=c.s,out={};for(const k of modules)out[k]=parts[k].metrics({...c,e:s.e,s:s[k],net:pool=>s.pools[pool],cash:()=>s.pools.cash});
 return out
}
function metrics(c){
 const s=c.s;
 if(!s.next&&!s.seq)return {value:0,credit:0};
 const data=measure(c),h=data.housing,b=data.bank;
 const value=s.pools.cash+modules.reduce((sum,k)=>sum+round(data[k].value||0),0);
 return {value,credit:s.bourse.deficit||h.arrears?0:floor((max(0,h.credit)*.33+max(0,b.value)*.04)*s.e.credit),arrears:h.arrears||0}
}
const money=v=>{if(!Number.isSafeInteger(v)||v<0)throw Error('无效的结算金额');return v};
function context(base,k,mode,known){
 const s=base.s,e=s.e;
 function transfer(a,b,n,label){
  money(n);if(!n||a===b)return;
  if(!Object.hasOwn(pools,a)||!Object.hasOwn(pools,b))throw Error('找不到资金账户 '+a+' / '+b);
  if(a==='cash'&&n>s.pools.cash)throw Error('备付金不足，请在经济全景从钱庄转入');
  s.pools[a]-=n;s.pools[b]+=n;s.seq++;
  s.journal.unshift({a,b,n,label:String(label||'结算').slice(0,94),m:e.month,at:base.now});s.journal.length=min(100,s.journal.length)
 }
 const c={...base,e,s:s[k],mode,other:{...base.other,...(known||measure(base))},ui:base.ui[k]??={},cash:()=>s.pools.cash,transfer,net:pool=>s.pools[pool],current:key=>s.flow[key]||0,
  tender:(qty,price)=>{
   const n=min(qty,floor(s.civic.order/price));s.civic.order-=n*price;s.civic.won+=n*price;return n
  },
  pay:(n,a,label)=>transfer('cash',a,n,label),receive:(n,a,label)=>transfer(a,'cash',n,label),
  flow:(key,d)=>{if(!Number.isFinite(d))throw Error('流量无法计量');s.flow[key]=(s.flow[key]||0)+d},
  rng:()=>random(s),
  takeFX(n,code='sea'){money(n);const w=s.deriv.wallet;if(!Object.hasOwn(w,code)||w[code]<n)throw Error('外币不足');w[code]-=n;return true},
  giveFX(n,code='sea'){money(n);const w=s.deriv.wallet;if(!Object.hasOwn(w,code))throw Error('币种无效');w[code]+=n},
  loss(type,n,label){return parts.cover.claim({...c,s:s.cover},type,n,label)}
 };
 return c
}
function audit(s){
 if(s.bank.cash!==s.pools.local||s.company.firms.reduce((n,q)=>n+q.cash,0)!==s.pools.company)throw Error('银行或企业账实不符');
 const change=Object.values(s.pools);
 if(change.some(n=>!Number.isSafeInteger(n))||change.reduce((a,b)=>a+b,0)!==0||s.pools.cash<0||Object.values(s.e).some(n=>typeof n==='number'&&!Number.isFinite(n)))throw Error('清算未平，请重新核对')
}
function transition(c,scenario){
 const s=c.s,e=s.e,prev={...e},v=measure(c),flow=s.flow;s.flow={};
 const shock=scenario||['storm','fire','boom','crash','squeeze','export','recession','calm','calm','calm','calm','calm'][floor(random(s)*12)];
 const hot=+(shock==='boom'),cold=+(shock==='recession'),tight=+(shock==='squeeze'),crash=+(shock==='crash'),storm=+(shock==='storm'),fire=+(shock==='fire'),exp=+(shock==='export');
 const noise=()=>random(s)*2-1,def=clamp((flow.defaults||0)/max(1000,v.housing.debt+v.company.debt+1000),0,1);
 const stress=clamp((flow.stress||0)/3000,0,1),sales=Math.tanh((flow.sales||0)/5000),exports=Math.tanh((flow.exports||0)/3000),build=Math.tanh((flow.build||0)/4000);
 const funding=clamp(v.bank.lending||0,-1,1),leverage=Math.tanh((flow.loans||0)/5000);
 const oldCredit=c.other?.banking?.credit||0,drain=clamp((c.f.loan?.principal||0)/max(500,oldCredit)-.7,0,1);
 const pull=Math.tanh((v.company.payroll||0)/900),jobs=Math.tanh((flow.jobs||0)/5);
 const market=c.macro.crisis?1:['crash','bear'].includes(c.macro.regime)?.5:0;
 e.month++;e.shock=shock;
 const city=v.civic,civicRisk=clamp((city.short+max(0,-city.budget))/1500,0,1);
 [e.port,e.dike,e.roads]=city.works;
 e.credit=clamp(.65*prev.credit+.35+.13*funding-.13*market-.22*tight-.18*crash-.20*def-.08*stress-.04*drain+.05*hot-.06*civicRisk,.55,1.32);
 e.rate=clamp(prev.rate*.50+.50*(c.macro.rates+.025)+.18*(prev.inflation-.025)+.014*tight+.009*def+.008*civicRisk-.011*(e.credit-1),.028,.175);
 const rate=(e.rate-.065)*100;
 e.defaultRate=clamp(.015+.35*prev.defaultRate+.038*cold+.033*crash+.03*def+.014*stress+.007*rate-.007*hot,.005,.23);
 e.fx=round(clamp(.93*prev.fx+735*.07+10*noise()+24*tight+13*crash+8*storm-18*exp-15*exports-3*rate,435,1250));
 e.cost=round(clamp(.73*prev.cost+27+(e.fx-735)/44+12*storm+6*fire+5*hot-4*cold-e.roads*.044+noise()*3,63,170));
 e.jobs=round(clamp(.72*prev.jobs+28+jobs*4+pull*2+build*1.5+5*hot-6*cold-3*fire-3*tight+3*exp+noise()*2,65,135));
 e.wage=round(clamp(.85*prev.wage+15+.16*(e.jobs-100)+prev.inflation*12+noise(),65,155));
 e.demand=round(clamp(.60*prev.demand+40+.36*(e.jobs-100)+9*(e.credit-1)+4*sales+3*leverage+.12*(city.confidence-100)-1.2*rate+8*hot-12*cold-6*crash+3*exp+3*noise(),52,166));
 e.home=round(clamp(.922*prev.home+7.8+.10*(e.demand-100)+6*(e.credit-1)-rate+3*build-10*crash-5*storm-3*def+2*noise(),46,225));
 e.rent=round(clamp(.57*prev.rent+43+.13*(e.home-100)+.24*(e.jobs-100)+.12*(e.demand-100)+noise(),49,206));
 e.inflation=clamp(.69*prev.inflation+.007+.0008*(e.cost-100)+.0005*(e.wage-100)+.00035*(e.demand-100),-.04,.16);
 const heat={textile:(e.demand-e.cost)/135,grain_salt:(e.cost-100)/110,military:(e.home-100)/170+build*.08,luxury:(e.demand-100)/95,finance:(e.credit-1)*.68-e.defaultRate,maritime:exp*.2+exports*.10-storm*.2+(e.fx-735)/1700};
 if(v.company.sector in heat)heat[v.company.sector]+=Math.tanh(v.company.profit/500)*.12;
 for(const k in heat)s.heat[k]=clamp(heat[k],-.35,.35);
 return {prev,shock,def}
}
function advance(base,scenario){
 const {s}=base,open=s.pools.cash,notes=[];
 const drivers={loans:s.flow.loans||0,jobs:s.flow.jobs||0,defaults:s.flow.defaults||0,exports:s.flow.exports||0,sales:s.flow.sales||0,stress:s.flow.stress||0,build:s.flow.build||0};
 const {prev,shock}=transition(base,scenario);
 for(const k of ['deriv','civic','company','housing','bank','bourse','cover']){
  const msg=parts[k].step(context(base,k,'step'));if(msg)notes.push(String(msg).slice(0,216));
  if(k==='company'&&s.civic.order){context(base,'civic','step').transfer('public','supply',s.civic.order,'市政外部采购');s.civic.order=0}
 }
 const e=s.e;
 const summary={drivers,m:e.month,shock,cash:s.pools.cash,delta:s.pools.cash-open,home:e.home,fx:e.fx,demand:e.demand,cost:e.cost,rate:e.rate,credit:e.credit,jobs:e.jobs,notes,
  changes:[e.demand-prev.demand,e.jobs-prev.jobs,e.home-prev.home,e.fx-prev.fx,round((e.rate-prev.rate)*10000)]};
 s.stats.unshift(summary);s.stats.length=min(24,s.stats.length);audit(s);return summary
}
function due(s,t){return s?.auto&&s.next&&s.next<=t}
function settle(c){
 const s=c.s;if(!due(s,c.now))return '';
 const count=min(stepsMax,1+floor((c.now-s.next)/monthMs));let net=0;
 for(let i=0;i<count;i++)net+=advance(c).delta;
 s.next=c.now+monthMs-((c.now-s.next)%monthMs);
 return '经济月结 '+count+' 期 · 备付金 '+sign(net)
}
function act(c,key){
 const s=c.s,k=c.ui.view||'cycle',cash=s.pools.cash;
 if(!s.next)s.next=c.now+monthMs;
 if(!s.seed)s.seed=crypto.getRandomValues(new Uint32Array(1))[0]||1273;
 let result;
 if(key.startsWith('vault:')){
  const v=+key.split(':')[1],n=money(Math.abs(v)),a=context(c,'bank','trade');
  if(!n||v>c.p.yuanbao)throw Error('钱庄现银不足');
  if(v>0)a.receive(n,'wallet','钱庄转入');else a.pay(n,'wallet','转回钱庄');
  c.p.yuanbao-=v;result=v>0?'现银转入备付金 '+fmt(n):'备付金转回现银 '+fmt(n)
 }else if(key==='auto'){
  s.auto=!s.auto;s.next=c.now+monthMs;result=s.auto?'开启自动月结，离线最多补结 12 期':'暂停经济时钟，原钱庄的实时行情照常运行'
 }else if(key==='advance'){
  if(c.now<s.quick)throw Error('请稍候再加速');
  if(c.commit){advance(c);s.quick=c.now+45000;s.next=c.now+monthMs}
  result='结算下一经济月。将按当期行情收付按揭、贷款、经营费用、保费及期货盈亏，可能触发追缴和强平。'
 }else{
  if(!parts[k])throw Error('请选择业务');
  result=parts[k].act(context(c,k,'trade'),key)
 }
 if(!result)throw Error('业务未执行');
 audit(s);return result+(key==='advance'||key==='auto'?'':' · 备付金 '+sign(s.pools.cash-cash))
}

function goto(k,label=names[k]){return '<button type="button" data-econ="'+k+'">'+esc(label)+'</button>'}
const signals={calm:'供求与存量订单继续传导，观察企业利润和信贷变化。',boom:'订单增加，劳动力收紧，涨薪与成本压力随后传导。',fire:'企业货物和房屋受损，理赔与巨灾债减记吸收部分冲击。',storm:'运输与原料成本上升，房屋和企业受灾，检查保单及保证金。',crash:'抛售压低房价和抵押品价值，银行面临提款和不良贷款压力。',recession:'内需减弱，企业可能积压库存、缩减雇佣，租金承压。',export:'出口景气抬升用工需求，结汇推动本币走强。',squeeze:'资金趋紧，贷款加息，浮动按揭上升，银行需留足现金。'};
function trend(s){
 const a=s.stats.slice(0,12).reverse();if(!a.length)return '<p>完成月结后显示最近十二期走势。</p>';
 const lines=[['demand','#f3c47e','市场需求'],['home','#72e3c4','房价指数'],['jobs','#90afff','就业指数'],['cost','#fb8b78','原料指数']];
 const x=i=>12+i*496/11,y=n=>Math.min(138,Math.max(5,72-(n-100)*1.2));
 return '<svg viewBox="0 0 520 152" style="width:100%;max-height:160px" aria-label="经济指数"><path d="M12 12H508M12 72H508M12 132H508" fill="none" stroke="#385263" stroke-dasharray="3 5"/>'+lines.map(([key,col])=>'<polyline fill="none" stroke-width="2.7" stroke="'+col+'" points="'+a.map((r,i)=>x(i)+','+y(r[key])).join(' ')+'"/><circle fill="'+col+'" r="3.4" cx="'+x(a.length-1)+'" cy="'+y(a.at(-1)[key])+'"/>').join('')+'</svg><div class="ecoLegend">'+lines.map(([key,col,l])=>'<span style="color:'+col+'">'+l+' '+s.e[key]+'</span>').join('')+'</div>'
}
function report(c){
 const s=c.s,filter=c.ui.report?.filter||'all',sum=Object.values(s.pools).reduce((a,b)=>a+b,0);
 return '<div class="xgrid">'+box('月结复盘',s.stats.map((r,i)=>'<details '+(!i?'open':'')+'><summary>第 '+r.m+' 期 · '+events[r.shock]+' · '+sign(r.delta)+'</summary><p>'+signals[r.shock]+'</p>'+line('需求 / 就业 / 房价',r.changes.slice(0,3).map(sign).join(' / '))+line('外汇 / 基准利率',sign(r.changes[3])+' / '+sign(r.changes[4])+' bp')+line('上期信贷净增 / 坏账',sign(r.drivers.loans)+' / '+fmt(r.drivers.defaults))+line('新增用工 / 内销 / 净出口',[r.drivers.jobs,r.drivers.sales,r.drivers.exports].map(sign).join(' / '))+line('投资 / 去杠杆压力',fmt(r.drivers.build)+' / '+fmt(r.drivers.stress))+r.notes.map(n=>'<p>'+esc(n)+'</p>').join('')+'</details>').join('')||'暂无记录')+
 box('资金池核对',line('收付差额',fmt(sum))+Object.entries(pools).map(([k,title])=>line(title,sign(s.pools[k]))).join('')+'<p>每笔结算同时登记付款方和收款方。这里展示各方累计净流量，负数表示净付出。账面估值变化不等同现金收付。原钱庄在「资金流水」另记。</p>')+'</div>'+
 box('最近一百笔',select('filter',[['all','所有资金池'],...Object.entries(pools)],filter)+s.journal.filter(t=>filter==='all'||[t.a,t.b].includes(filter)).map(t=>'<article class="xlog"><small>第 '+t.m+' 期　'+pools[t.a]+' → '+pools[t.b]+'</small><span>'+esc(t.label)+'</span><b>'+fmt(t.n)+'</b></article>').join(''))
}
function overview(c){
 const {s}=c,e=s.e,all=measure(c),n=metrics(c),last=s.stats[0],alerts=[];
 if(s.civic.arrears)alerts.push(goto('civic','专项债逾期 '+fmt(s.civic.arrears)));
 if(all.housing.arrears)alerts.push(goto('housing','房贷逾期 '+fmt(all.housing.arrears)));
 if(all.deriv.maintenance)alerts.push(goto('deriv','追缴保证金 '+fmt(all.deriv.maintenance)));
 if(s.bank.repo)alerts.push(goto('bank','同业拆借 '+fmt(s.bank.repo)));
 if(s.bourse.deficit)alerts.push(goto('bourse','强平欠款 '+fmt(s.bourse.deficit)));
 if(s.bourse.hold.some(t=>t.call))alerts.push(goto('bourse','质押待解押'));
 if(all.company.profit<0)alerts.push(goto('company','企业亏损 '+fmt(all.company.profit)));
 const pool=s.pools.cash,defaultVal=pool?min(100,pool):min(500,c.p.yuanbao)||100,amount=+c.ui.cycle?.amount||defaultVal;
 const options=[...new Set([25,50,100,150,200,300,500,1000,2000,5000,10000,50000,100000,1000000,c.p.yuanbao,pool,amount])].filter(n=>n>0).sort((a,b)=>a-b);
 return '<section class="econHero"><div><small>经济账户净值　/　第 '+e.month+' 期</small><h2>'+fmt(n.value)+' <small>元宝</small></h2><b>'+events[e.shock]+'</b><p>'+signals[e.shock]+'</p></div></section>'+
 stats(['基准贷息',pct(e.rate)],['信贷供给',pct(e.credit)],['百元外汇',e.fx],['通胀年率',pct(e.inflation)])+
 (alerts.length?'<div class="xbuttons ecoAlerts">'+alerts.join('')+'</div>':'')+
 '<div class="xgrid">'+box('清算备付金',line('钱庄可转入',fmt(c.p.yuanbao))+line('备付金余额',fmt(pool))+line('划转金额',select('amount',options.map(v=>[v,fmt(v)]),amount))+'<div class="xbuttons">'+btn('vault:'+amount,'转入备付金',c.p.yuanbao<amount,true)+btn('vault:-'+amount,'转回钱庄',pool<amount)+'</div><p>新业务从备付金扣款。资金不足可能产生逾期、强平或清算，不会自动从钱庄扣款。转入后经济时钟开始运行。</p>')+
 box('经济时钟',line('下一期',!s.auto?'已暂停':!s.next?'尚未启动':'<span data-countdown>'+ceil(max(0,s.next-c.now)/1000)+' s</span>')+line('上期备付金变化',last?sign(last.delta):'—')+
 '<div class="xbuttons">'+btn('advance','结算下一期',s.quick>c.now,true)+btn('auto',s.auto?'暂停自动月结':'启用自动月结')+'</div><p>每 3 分钟为一个经济月，离线最多补结 12 期。手动结算间隔 45 秒。暂停不影响原钱庄行情和实时时钟。</p>')+
 box('经营权益',modules.map(k=>line(goto(k),fmt(all[k].value))).join('')+line('另加备付金',fmt(pool)))+
 box('十二期走势',trend(s)+line('工资 / 租金',e.wage+' / '+e.rent)+line('违约风险',pct(e.defaultRate))+goto('report','查看月报与对账'))+'</div>'+
 box('从一笔生意开始','<p>转入 500，可先开民营银行或创办企业。用工增加会带动需求与租赁，出口影响汇率。银行放贷支撑消费，逾期和强平会收紧下期信用。企业可自用商业物业、用持有外币进口，也可用原料期货对冲成本。</p><p>本期先结算期货与外汇、财政与建设，再经营企业、收租还贷，最后结算银行、证券和保险。每期产生的信贷、用工、违约和净出口进入下一期。检查「月报与对账」追踪每笔收付。</p>')
}
function simulation(c){
 const choice=c.ui.lab?.shock||'storm',epochs=+(c.ui.lab?.n||3);
 const run=(type)=>{
  const s=structuredClone(c.s),f={...c.f},p={...c.p,finance:f};
  const t={...c,p,f,s,ui:{},impact:()=>{},log:()=>{}};
  // 固定样本路径，同一组存量业务分别跑基线和压力路径；不读取实盘的未来随机数。
  const start=metrics(t).value,raw=s.pools.cash,paid=s.cover.paid,initial=s.housing.foreclosed,called=s.bourse.called+s.deriv.called;
  const rows=[];
  for(let i=0;i<epochs;i++){
   s.seed=125253+i*32113;
   const r=advance(t,i===0?type:'calm');
   rows.push(r)
  }
  const v=measure(t);
  return {delta:metrics(t).value-start,net:s.pools.cash-raw,low:min(...rows.map(r=>r.cash)),h:v.housing.value,profit:v.company.profit,paid:s.cover.paid-paid,
   bank:v.bank.value,margin:v.deriv.maintenance,foreclosed:s.housing.foreclosed-initial,called:s.bourse.called+s.deriv.called-called,cost:s.e.cost,
   credit:s.e.credit,home:s.e.home,fx:s.e.fx,arrears:v.housing.arrears+s.bourse.deficit,rows}
 };
 const a=run('calm'),b=run(choice);
 const compare=(key,t)=>line(t,sign(a[key])+'　→　'+sign(b[key]));
 return box('资产负债压力测试',line('首期冲击',select('shock',Object.entries(events).filter(([k])=>k!=='calm'),choice))+line('观察期数',select('n',[[1,1],[3,3],[6,6],[12,12]],epochs))+
  '<p>左侧平稳，右侧首期施加冲击，之后均恢复平稳事件。两边使用相同的初始持仓与固定随机样本，逐期执行真实结算规则。数值只涵盖经济账户，原商股报价和原钱庄基准保持不变。没有实际扣款，也不预测下一期。</p>')+
  stats(['冲击净值差',sign(b.delta-a.delta)],['资金最低点',fmt(b.low)],['强平次数',b.called],['法拍套数',b.foreclosed])+
  '<div class="xgrid">'+box('平稳 → 冲击',compare('delta','净值变化')+compare('net','备付金变化')+compare('bank','银行净资产')+compare('profit','期末企业净利')+compare('h','房产权益')+compare('paid','保险赔款')+compare('arrears','房贷与质押逾期')+compare('margin','待追保证金'))+
  box('逐期检查',b.rows.map((r,i)=>'<details '+(i?'':'open')+'><summary>第 '+r.m+' 期 · '+events[r.shock]+' · '+sign(r.delta)+'</summary>'+line('房价 / 原料 / 汇率',r.home+' / '+r.cost+' / '+r.fx)+r.notes.map(n=>'<p>'+esc(n)+'</p>').join('')+'</details>').join(''))+'</div>'+
  box('调整持仓再比较','<div class="xbuttons">'+['deriv','cover','company','housing','bank','civic'].map(k=>goto(k)).join('')+'</div>')
}
function render(c,targets){
 const s=c.s,k=c.ui.view||'cycle';
 const nav='<nav class="econNav">'+Object.entries(names).map(([key,v])=>'<button type="button" data-econ="'+key+'" class="'+(k===key?'xon':'')+'">'+v+'</button>').join('')+'</nav>';
 const head='<div class="econBand"><b>第 '+s.e.month+' 期 · '+events[s.e.shock]+'</b><span>备付金 '+fmt(s.pools.cash)+'</span>'+(k==='cycle'?'':goto('cycle','划转与月结'))+'</div>';
 return nav+head+(k==='cycle'?overview(c):k==='report'?report(c):k==='lab'?simulation(c):(['deriv','bourse','company'].includes(k)?targets(k==='company'?'industry':'broker'):'')+parts[k].render(context(c,k,'view')))
}
function stress(c,shock){
  const d=parts.deriv.stress(context(c,'deriv','stress'),shock);
  return d+c.s.bourse.hold.reduce((v,t)=>{
   const quote=MARKET[t.gid]?.price||t.ref;return v+t.n*(max(1,round(quote*(1-shock/100)))-quote)
  },0)
 }
 return {init,merge,metrics,act,settle,due,render,stress}
};
