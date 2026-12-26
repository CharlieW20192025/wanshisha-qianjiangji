/* 九州钱庄 · 商会经营。月内使用独立账本，一次落盘后才刷新余额。 */
window.Guild97=(()=>{
'use strict';
const cards=[["包下秋收", "-124", "r5"], ["收购染坊余料", "-68", "r3"], ["山道抢运", "-45", "r2", "h-1"], ["预订稀矿", "-80", "r4", "d-1"], ["以货换原料", "g-2", "r4"], ["拆解旧机", "c-1", "r4"], ["减价抽检", "r-1", "h2"], ["捐料修桥", "r-3", "h4"], ["转售稀缺物资", "r-4", "174"], ["开仓救荒", "r-2", "h2", "d1"], ["赈灾义卖", "g-1", "h2"], ["外商包销", "g-4", "310"], ["茶楼试卖", "g-1", "d3"], ["官府急单", "g-3", "230", "h1"], ["船队团购", "g-5", "352", "h2"], ["赠送样品", "g-2", "p9"], ["坏货返修", "g-2", "r2", "h2"], ["抵账出货", "g-2", "b-135"], ["赊销给邻县", "g-3", "a265"], ["限量拍卖", "g-1", "106", "d-1"], ["夜市灯会", "-42", "d3"], ["边关开市", "-62", "d4", "h1"], ["聘请说书人", "-19", "d2"], ["同行联展", "p-4", "d4"], ["商队独家代理", "d-2", "p13"], ["高端礼盒", "-35", "p9"], ["商标授权", "h-2", "94"], ["庙会摊位", "-24", "d2", "p2"], ["皇家认证", "-70", "h3", "p5"], ["远洋客商", "-60", "p12", "d-1"], ["接手工匠铺", "-148", "c1"], ["短期学徒", "-29", "u3"], ["雇佣夜班", "-45", "u5"], ["停工检修", "u-3", "h2"], ["拆卖生产线", "c-1", "145"], ["新式织机", "-202", "c2"], ["承包外地工坊", "-89", "g2"], ["以工代税", "u-2", "46"], ["回收边角料", "u-1", "r2"], ["为友商代工", "u-4", "86", "h1"], ["救助小商号", "-70", "h4"], ["举办学堂", "-42", "h2"], ["官道赞助", "-109", "h5", "d1"], ["联名担保", "b85", "h4"], ["低价抢客", "h-1", "d3"], ["出售店名", "h-3", "154"], ["推广新规", "p-7", "h3"], ["坚持公平定价", "p-3", "h2"], ["召回瑕疵品", "-28", "g-1", "h4"], ["平息劳资纠纷", "-36", "h2", "u1"], ["接手旧债", "b130", "108", "r1"], ["银号展期", "-88", "b-110"], ["出售抵押铺面", "c-1", "b-180"], ["提前赎回债券", "a-120", "115"], ["票号收账", "-60", "a79"], ["收购远期汇票", "-112", "a139"], ["承接官款", "a150", "b110"], ["代偿合伙人", "b65", "h3"], ["信用担保减债", "h-2", "b-115"], ["账款转让", "a-100", "b-108"], ["暴雨抢救货物", "-32", "g1"], ["大火后的重建", "-110", "c1", "h1"], ["修缮排水渠", "-52", "s1"], ["商团联保", "-18", "s1", "h1"], ["买断救援船", "-82", "s1", "r2"], ["互助仓储", "g-1", "s1", "h2"], ["紧急抛售", "r-2", "95", "h-1"], ["灾区补给", "g-2", "114", "h3"], ["承担船损", "-54", "h3", "d1"], ["收购受损存货", "-85", "r2", "g1"], ["临港减税", "44", "d1", "h-1"], ["收紧信贷", "b-60", "d-2"], ["公营采购", "g-2", "a190", "h1"], ["盐税改革", "p-5", "d3", "h1"], ["跨境结汇", "a-80", "92"], ["联合压价", "r3", "d-2"], ["军需征调", "g-4", "b-260", "h2"], ["承包驿站", "-120", "c1", "d3"], ["补领工钱", "62", "u-2"], ["商道通行费", "-30", "d3", "p-1"], ["密封竞标", "-140", "g3"], ["退还定金", "-61", "h2", "a42"], ["以票换货", "a-135", "g3"], ["旺季囤料", "-173", "r7"], ["节前清仓", "g-3", "203", "d2"], ["拆分批次", "u-2", "d2", "p4"], ["整仓转包", "r-3", "g-1", "201"], ["停产出租", "u-5", "117"], ["出让客源", "d-3", "81"], ["让利换口碑", "p-10", "h5", "d2"], ["跨行换股", "b100", "c1", "h-1"], ["外包大单", "-155", "a186", "h2"], ["失窃线索", "-38", "r2", "h1"], ["引进匠师", "-160", "c1", "u2"], ["出资建码头", "-94", "d5", "h2"], ["结算外币欠款", "-136", "b-160"], ["将库存质押", "r-3", "b-129"], ["高价求购图样", "-66", "p15"], ["提前支付货款", "-72", "g1", "r2"], ["巡回展销", "-84", "d4", "p6"]],names=['粮行','绸庄','铁坊','茶社','药铺','瓷窑','镖局','书局','船厂','票号'],
traits=['原料便宜 6，月末损耗剩余原料的一成','每点声望使售价再加 1','初始产能加 3，加工费加 3','旺季客流额外加 4','高风险月份售价加 18','售价加 10，未投保时灾损翻倍','无需保费，每月开支加 12','每次扩建便宜 55','远期交割价加 12','赊销当月底回款，贴现只扣 2%'],
goals=['年终净值','全年销量','累计赊销','远期交割','产能规模','品牌声望','全年零借款','累计赔款','连续盈利月数','偿还本金'],
targets=[1550,78,1400,24,10,12,0,120,5,800],
keys={m:'账面现金',r:'原料',g:'成品',h:'声望',b:'负债',c:'产能',u:'本月余量',d:'客流',p:'售价',s:'本月保险',a:'下月应收'},
phases=['复苏','繁荣','紧缩','衰退'],tabs=['经营大厅','商会账本','资产体检','经营档案','经营指南','财富管理'],
min=Math.min,max=Math.max,round=Math.round,ceil=Math.ceil,fmt=n=>n.toLocaleString(),sign=n=>(n>0?'+':'')+fmt(n),
blank=()=>({runs:[],log:[],seen:[],badges:[],profit:0,games:0,wins:0}),
book=()=>PROFILE.finance?.guild97||blank(),uniq=a=>[...new Set(a)],
merge=(a=blank(),b=blank())=>({runs:[...new Map([...a.runs,...b.runs].map(q=>[q.id,q])).values()],log:[...a.log,...b.log].sort((x,y)=>y.t-x.t).slice(0,60),seen:uniq([...a.seen,...b.seen]),badges:uniq([...a.badges,...b.badges]),games:a.games+b.games,wins:a.wins+b.wins,profit:a.profit+b.profit}),
invested=()=>book().runs.reduce((v,q)=>v+q.stake,0);
function rng(q,n){q.seed=(Math.imul(q.seed,1664525)+1013904223)>>>0;return Math.floor(q.seed*n/4294967296)}
function month(q){
 q.carry=q.b;q.month++;q.phase=(q.shift+Math.floor((q.month-1)/3))%4;
 const j=q.job,f=q.phase;
 q.cost=[32,39,36,28][f]+rng(q,9)-(j===0?6:0);
 q.p=[64,75,69,54][f]+rng(q,13)+(j===5?10:0)+Math.floor(q.h/2)+(j===1?q.h:0);
 q.d=[6,8,5,4][f]+rng(q,3)+Math.floor(q.h/4)+(j===3&&f===1?4:0);
 q.risk=[20,10,35,45][f];if(j===4&&q.risk>=35)q.p+=18;q.rate=[3,4,6,2][f];q.s=+(j===6);q.u=q.c;q.ad=0;q.hedge=0;q.decision=0;q.cashSales=0;
 window.Fin101?.guild(q);q.strike=63+rng(q,12)+(j===8?12:0);q.call=57+rng(q,20);q.lot=2+rng(q,4);q.tender=false;
 let k=rng(q,cards.length);while(q.used.includes(k))k=(k+1)%cards.length;q.event=k;q.used.push(k);
}
function start(job,goal,stake){
 const q={id:crypto.getRandomValues(new Uint32Array(3)).join('-'),seed:crypto.getRandomValues(new Uint32Array(1))[0],job,goal,stake,month:0,shift:isFinancialCrisisActive()?3:0,m:1000,r:0,g:0,b:0,c:job===2?9:6,h:1,a:0,later:0,used:[],hist:[],streak:0,peak:0,sold:0,credit:0,shipped:0,claims:0,paid:0,borrowed:0,due:0,chart:[1000],journal:[]};
 month(q);return q
}
const fee=q=>q.job===2?11:8,upgrade=q=>104+q.c*7-(q.job===7?55:0),
limit=q=>min(1500,300+q.c*30+q.h*25),
net=q=>q.m+q.a+q.later-q.b+q.r*22+q.g*40,
metric=q=>[net(q),q.sold,q.credit,q.shipped,q.c,q.h,q.borrowed,q.claims,q.peak,q.paid][q.goal],
meets=q=>q.goal===6?!q.borrowed:metric(q)>=targets[q.goal],
won=q=>!q.failed&&q.month===12&&net(q)>=1200&&meets(q),
payout=q=>!q.stake||q.failed?0:Math.floor(q.stake*min(won(q)?1.4:1.12,max(0,net(q)/1000))),
overhead=q=>36+q.c*3+(q.job===6?12:0)+ceil(q.b*q.rate/100),
factor=q=>Math.floor((q.a+q.later)*(q.job===9?.98:.91)),
lots=q=>min(q.u,q.d,Math.floor(q.m/(q.cost+fee(q)))),
effects=q=>cards[q.event].slice(1).map(t=>[isNaN(+t)?t[0]:'m',+(isNaN(+t)?t.slice(1):t)]),
canEvent=q=>effects(q).every(([k,v])=>q[k]+v>=(k==='c'||k==='p'?1:0)&&(k!=='b'||q.b+v<=limit(q))&&(k!=='s'||!q.s)&&(k!=='c'||q.c+v<=16));
function settle(q){
 const hit=rng(q,100)<q.risk,loss=hit?(90+q.g*5+q.r*3)*(q.job===5&&!q.s?2:1):0,claim=q.s?Math.floor(loss*.85):0;
 const shipped=min(q.g,q.due),penalty=(q.due-shipped)*42,delivery=shipped*q.lock||0;
 q.g-=shipped;q.shipped+=shipped;q.sold+=shipped;q.claims+=claim;
 let cost=overhead(q),received=q.a;
 q.m+=received+delivery+claim-loss-penalty-cost;
 q.a=q.later;q.later=0;q.due=q.hedge;q.lock=q.strike;
 if(q.job===0)q.r-=ceil(q.r/10);
 if(q.m<0){const need=-q.m+12;if(q.b+need<=limit(q)){q.b+=need;q.borrowed+=need;q.m=0}else q.failed=true}
 const n=net(q),delta=n-q.chart.at(-1);
 q.chart.push(n);q.streak=delta>0?q.streak+1:0;q.peak=max(q.peak,q.streak);
 q.hist.unshift({month:q.month,cost,claim,loss,penalty,received,delivery,delta,n,shipped});
 if(q.failed||q.month>=12)q.end=true;else month(q);
}
function choices(q,n){
 const price=q.p*n,loan=n*100,repay=min(q.b,loan),u=upgrade(q),bid=q.call+n-4,
 bulk=lots(q),ins=18+Math.floor(q.risk/2);
 return {
 quick:['一键进销',bulk+' × '+sign(q.p-q.cost-fee(q)),bulk>0,()=>{q.m+=bulk*(q.p-q.cost-fee(q));q.u-=bulk;q.d-=bulk;q.sold+=bulk}],
 buy:['采购原料',-q.cost*n,q.m>=q.cost*n,()=>{q.m-=q.cost*n;q.r+=n}],
 make:['加工成品',-fee(q)*n,q.u>=n&&q.r>=n&&q.m>=fee(q)*n,()=>{q.m-=fee(q)*n;q.u-=n;q.g+=n}],
 sell:['现货销售',sign(price),q.g>=n&&q.d>=n,()=>{q.m+=price;q.g-=n;q.d-=n;q.sold+=n}],
 invoice:['赊销',sign(round(price*1.16)),q.g>=n&&q.d>=n,()=>{const v=round(price*1.16);q[q.job===9?'a':'later']+=v;q.credit+=v;q.g-=n;q.d-=n;q.sold+=n}],
 factor:['应收贴现',sign(factor(q)),factor(q)>0,()=>{q.m+=factor(q);q.a=q.later=0}],
 advance:['借入',sign(loan),q.b+loan<=limit(q),()=>{q.m+=loan;q.b+=loan;q.borrowed+=loan}],
 repay:['还本',-repay,repay>0&&q.m>=repay,()=>{q.m-=repay;q.b-=repay;q.paid+=min(repay,q.carry||0);q.carry=max(0,(q.carry||0)-repay)}],
 insure:['投保',-ins,!q.s&&q.m>=ins,()=>{q.s=1;q.m-=ins}],
 expand:['扩建',-u,q.c<16&&q.m>=u,()=>{q.m-=u;q.c++;q.u++}],
 promote:['推广',-48,!q.ad&&q.m>=48,()=>{q.ad++;q.d+=3;q.h++;q.m-=48}],
 forward:['签远期',n+' × '+q.strike,q.month<12&&!q.hedge&&n<=q.c,()=>q.hedge=n],
 bid:['投标',q.lot+' × '+bid,!q.tender&&q.g>=q.lot&&q.m>=6,()=>{q.tender=true;q.m-=6;if(bid<=q.call+rng(q,18)-4){q.g-=q.lot;q.sold+=q.lot;q.m+=q.lot*bid;q.h++;q.bidResult=1}else q.bidResult=-1}],
 take:['接受','',!q.decision&&canEvent(q),()=>{q.decision=1;for(const [k,v] of effects(q)){q[k]+=v;if(k==='c'&&v<0)q.u=min(q.u,q.c);if(k==='b'&&v>0)q.borrowed+=v;if(k==='c'&&v>0)q.u+=v}}],
 pass:['放弃','',!q.decision,()=>q.decision=-1],
 next:['月末结算','',true,()=>{q.bidResult=0;settle(q)}]
 }
}
const el=document.createElement('dialog');el.id='guild97';el.setAttribute('aria-label','商会经营');document.body.append(el);
let owner,rev,id,page=0,job=0,goal=0,stake=0,qty=1,shock=20,reserve=300,note='',confirming='',archive=0;
const run=()=>book().runs.find(q=>q.id===id)||book().runs[0],button=(act,title,off=false,cls='')=>'<button type="button" data-action="'+act+'" class="'+cls+'" '+(off?'disabled':'')+'>'+title+'</button>',
cell=(title,val)=>'<div><small>'+title+'</small><b>'+val+'</b></div>',
stats=(...pairs)=>'<section class="gstats">'+pairs.map(a=>cell(...a)).join('')+'</section>',
select=(k,arr,i)=>'<select data-key="'+k+'">'+arr.map((s,j)=>'<option value="'+j+'" '+(i===j?'selected':'')+'>'+s+'</option>').join('')+'</select>',
box=(title,body,cls='')=>'<section class="gbox '+cls+'"><h3>'+title+'</h3>'+body+'</section>',
grid=(...html)=>'<div class="ggrid">'+html.join('')+'</div>',
goalText=(j,v='')=>goals[j]+' '+(v!==''?v+' / ':'')+targets[j],
line=(a,b)=>'<div class="gline"><span>'+a+'</span><b>'+b+'</b></div>',
bar=(n,total)=>'<div class="gbar"><i style="width:'+max(0,min(100,n*100/max(total,1)))+'%"></i></div>',
impact=(i)=>effects({event:i}).map(([k,v])=>keys[k]+' '+sign(v)).join(' · '),
hero=(title,subtitle,content)=>'<section class="ghero"><small>九州钱庄　/　商会经营</small><h2>'+title+'</h2><p>'+subtitle+'</p>'+content+'</section>';
function home(){
 const a=book();
 return hero('执掌一家商号','用十二个月把一千两本钱经营成一家盈利的商号。',a.runs.map((q,i)=>button('resume'+i,names[q.job]+' · '+q.month+' / 12　'+(q.end?'查看结算':'继续经营'),false,'primary')).join(''))+
 stats(['现银',fmt(PROFILE.yuanbao)],['累计损益',sign(a.profit)],['挑战成功',a.wins+' / '+a.games],['事件图鉴',a.seen.length+' / 100'])+
 (a.runs.length?box('正在经营','同一账号先完成当前财年，再创办新商号。'+button('page2','资产体检')+button('page5','财富管理')):grid(
 box('选择行业',select('job',names,job)+'<p>'+traits[job]+'</p><h3>年度委托</h3>'+select('goal',goals,goal)+'<p>年终净值 ≥ 1,200　·　'+goalText(goal)+'</p>'),
 box('出资方式','<div class="gbuttons">'+[0,100,500,2000].map(s=>button('stake'+s,s?fmt(s):'免费练习',s>PROFILE.yuanbao,stake===s?'on':'')).join('')+'</div><p>独立经营账本。练习不扣元宝。正式经营可能损失全部出资，最高返还出资的 140%。</p>'+button('start',stake?'确认投入 '+fmt(stake)+' 元宝':'开始练习',stake>PROFILE.yuanbao,'primary'))))+
 box('第一笔生意','先用一键进销完成采购、加工和现卖，再尝试赊销、竞标和远期。每月可多次操作，点月末结算才会推进时间。')
}
function graph(a){
 const lo=min(...a)-40,hi=max(...a)+40,points=a.map((n,i)=>[8+304*i/12,74-68*(n-lo)/(hi-lo)]).join(' ');
 return '<svg viewBox="0 0 320 84" width="100%" height="84" aria-hidden="true"><path stroke="#364d53" d="M8 10H312M8 42H312M8 74H312"/><polyline fill="none" stroke="#75e9ca" stroke-width="2.6" points="'+points+'"/>'+points.split(' ').map(p=>'<circle r="3" fill="#ffde9d" cx="'+p.split(',')[0]+'" cy="'+p.split(',')[1]+'"/>').join('')+'</svg>'
}
function ledger(q){
 return box('净值走势',graph(q.chart)+q.hist.map(t=>'<details><summary>'+t.month+' / 12　·　'+fmt(t.n)+'　('+sign(t.delta)+')</summary>'+line('固定开支与利息',-t.cost)+line('应收到账',t.received)+line('灾损与赔款',-t.loss+' / '+t.claim)+line('交割与违约金',t.delivery+' / '+(-t.penalty))+'</details>').join(''))+
 box('交易流水',q.journal.map(([m,k,n,v])=>line(m+' / 12　'+k+(n?' × '+n:''),sign(v))).join('')||'暂无记录')
}
function desk(q){
 if(!q)return home();
 const all=choices(q,qty),act=k=>{const [label,v,can]=all[k];return button(k,label+(v!==''?'<b>'+v+'</b>':''),!can,k==='quick'||k==='next'?'primary':'')},
 actions=(...ks)=>'<div class="gbuttons">'+ks.map(act).join('')+'</div>';
 const summary=stats(['账面现金',fmt(q.m)],['净值',fmt(net(q))],['负债',fmt(q.b)],['声望',q.h])+
 '<div class="gline"><b>'+names[q.job]+' · '+(q.stake?fmt(q.stake)+' 元宝':'练习')+'</b><span>年终净值 ≥ 1,200　·　'+goalText(q.goal,metric(q))+'</span></div>';
 if(q.end)return hero(q.failed?'资金链断裂':won(q)?'年度委托达成':'财年结束',q.stake?'返还元宝 '+fmt(payout(q))+'　·　损益 '+sign(payout(q)-q.stake):'练习结束，不影响元宝余额。',button('collect','结算并归档',false,'primary'))+summary+grid(ledger(q));
 return '<div class="gline"><strong>'+q.month+' / 12　'+phases[q.phase]+'</strong><span>'+traits[q.job]+(q.link101?' · '+q.link101:'')+'</span></div>'+bar(q.month,12)+summary+
 '<div class="gtools"><label>数量 '+select('qty',Array.from({length:16},(_,i)=>i+1),qty-1)+'</label><span>'+note+'</span>'+act('next')+'</div>'+
 grid(box('进销存',stats(['原料',q.r],['成品',q.g],['本月余量',q.u],['客流',q.d])+line('原料 · 加工 · 售价',[q.cost,fee(q),q.p].join(' / '))+actions('quick','buy','make','sell','invoice','promote')+'<p>一键进销按可用产能和客流自动取最大批量。赊销溢价 16%，次月底到账。</p>'),
 box('本月商机　·　'+cards[q.event][0],'<p>'+impact(q.event)+'</p>'+(q.decision?(q.decision>0?'已接受':'已放弃'):actions('take','pass'))+'<h3>竞标采购</h3><p>数量越大报价越高，中标越难。每月一次，投标费 6。</p>'+(q.tender?(q.bidResult>0?'中标':'落标'):act('bid'))+
 '<h3>月末预估</h3>'+line('应收到账 · 开支',sign(q.a)+' / −'+overhead(q))+line('灾害概率 · 赔付比例',q.risk+'% / '+(q.s?85:0)+'%')),
 box('周转融资',line('借款额度 · 月息',limit(q)+' / '+q.rate+'%')+line('本月应收 · 下月应收',q.a+' / '+q.later)+actions('advance','repay','factor','expand')+'<p>每份借还 100 两。偿还本金委托只计跨月贷款。贴现立即收回全部应收，扣除 '+(q.job===9?2:9)+'%。</p>'+line('产能',q.c+' / 16')),
 box('风险管理',line('本月交割',q.due+' × '+(q.lock||0))+line('下月交割',q.hedge+' × '+q.strike)+actions('insure','forward')+'<p>签约锁定下月售价。月末自动交货，每缺一件赔 42 两。投保仅当月有效。</p>'+line('累计交割 · 赔款',q.shipped+' / '+q.claims)))+
 grid(ledger(q))+button('quit',confirming==='quit'?'确认放弃全部出资':'结束经营并放弃出资',false,'warn')
}
function risk(){
 const v=getFinancePortfolioValues(),loan=ceil(PROFILE.finance?.loan?.principal||0),cash=PROFILE.yuanbao,dep=PROFILE.deposit||0,bonds=FINANCE_FUNDS.filter(f=>f.kind==='bond').reduce((s,f)=>s+round((PROFILE.finance?.funds?.[f.id]?.shares||0)*getFundNav(f.id)),0),
 equity=cash+dep+v.fixedVal+v.investTotal-loan;
 let shorts=0;for(const [k,t] of Object.entries(PROFILE.finance?.shorts||{}))if(t?.qty>0&&MARKET[k])shorts+=max(0,round(t.margin+(t.avgPrice-MARKET[k].price*(1-shock/100))*t.qty));
 const impact=round(-(v.stockVal+(v.fundVal-bonds)*.65)*shock/100)+shorts-v.shortEquity+(window.Fin101?.stress(shock)||0),
 available=max(0,cash-reserve),repay=min(available,loan),save=available-repay;
 return hero('资产体检','压力测试仅作模拟，行情变化不会直接扣款。','')+
 stats(['资产净值',fmt(equity)],['模拟损益',sign(impact)],['模拟净值',fmt(equity+impact)],['还清后可用现银',sign(cash+dep-loan)])+
 grid(box('行情冲击','<div class="gbuttons">'+[40,20,10,-10,-20,-40].map(v=>button('shock'+v,sign(-v)+'%',false,v===shock?'on':'')).join('')+'</div><p>商股同步涨跌，非国债基金按幅度的 65% 估算。空单按保证金和现价重估，最低为零。</p>'+
 [['现银',cash],['存款',dep+v.fixedVal],['商股',v.stockVal],['空单权益',v.shortEquity],['国债基金',v.fundVal],['商会出资',invested()],['票据、合约与应收',v.networkVal||0]].map(([s,n])=>line(s,fmt(n))+bar(n,equity+loan)).join('')),
 box('现银分配','<p>保留日常开支，剩余现银先还贷款，再存入活期。</p>'+line('贷款本金',fmt(loan))+'<label>保留现银 '+select('reserve',[100,300,500,1000,5000,10000], [100,300,500,1000,5000,10000].indexOf(reserve))+'</label>'+line('还款',fmt(repay))+line('存入活期',fmt(save))+line('执行后现银',fmt(cash-available))+button('plan',confirming==='plan'?'再次点击确认':'执行分配',!available,'primary')+'<p>'+note+'</p>'))
}
const amounts=[100,300,500,1000,2000,5000,10000,50000,100000],terms=[[1,2,3],[1,7,30],[30,90,365]],weights=[[70,20,10],[35,45,20],[10,40,50]];
let amount=1,duration=1,style=1,fund=0;
const group=()=>[FINANCE_FUNDS[1],FINANCE_FUNDS[2],FINANCE_FUNDS[3+fund]];
function basket(f){
 const rows=group().map((p,i)=>{
  const nav=getFundNav(p.id),pos=f.funds?.[p.id],value=(pos?.shares||0)*nav;
  return {p,nav,value,w:weights[style][i]}
 });
 const amt=amounts[amount],total=amt+rows.reduce((a,r)=>a+r.value,0);
 for(const r of rows)r.gap=max(0,total*r.w/100-r.value);
 const gaps=rows.reduce((a,r)=>a+r.gap,0);
 let rest=amt;
 for(const r of rows){r.add=min(rest,Math.floor(amt*r.gap/gaps));rest-=r.add}
 rows.reduce((a,r)=>r.gap>a.gap?r:a).add+=rest;
 return rows
}
const ladder=()=>terms[duration].map((d,i)=>{
 const part=Math.floor(amounts[amount]/3),principal=i===2?amounts[amount]-part*2:part,info=calcCustomFixedDeposit(d,'day');
 return {termMin:d*1440,termLabel:d+'天',principal,rate:info.totalRate}
}),mature=f=>(f.fixedDeposits||[]).filter(t=>t.matureAt<=Date.now()),sumFD=a=>a.reduce((s,t)=>s+t.principal+round(t.rate*t.principal),0);
function manage(){
 const amt=amounts[amount],f=PROFILE.finance||{},due=mature(f),funds=basket(f),fds=ladder(),low=PROFILE.yuanbao<amt;
 const btn=(k,s,off)=>button(k,confirming===k?'再次点击确认':s,off,'primary');
 return stats(['现银',fmt(PROFILE.yuanbao)],['存单',(f.fixedDeposits||[]).length],['已到期',due.length],['到期本息',fmt(sumFD(due))])+
 '<div class="gtools"><label>投入元宝 '+select('amount',amounts.map(fmt),amount)+'</label><span>'+note+'</span>'+btn('redeem','收取到期本息',!due.length)+'</div>'+
 grid(box('存单阶梯',select('duration',terms.map(t=>t.join(' / ')+' 天'),duration)+
 '<p>分成三笔定存，依次到期。每笔至少 100 元宝。</p>'+fds.map(r=>line(r.termLabel,fmt(r.principal)+'　'+sign(round(r.principal*r.rate)))).join('')+
 line('合计本息',fmt(sumFD(fds)))+btn('ladder','开立三笔存单',low||amt<300||(f.fixedDeposits||[]).length>497)),
 box('组合申购',select('style',['稳健','均衡','进取'],style)+' '+select('fund',FINANCE_FUNDS.slice(3,8).map(g=>g.name),fund)+'<p>按目标比例优先补足低配资产，只用新增资金，不卖出现有持仓。</p>'+
 funds.map(r=>line(r.p.name+' · '+r.w+'%',fmt(round(r.value))+'　'+sign(r.add))+bar(r.w,100)).join('')+line('投入元宝',fmt(amt))+btn('basket','确认申购',low)))+
 box('存单日历',(f.fixedDeposits||[]).slice().sort((a,b)=>a.matureAt-b.matureAt).slice(0,15).map(t=>line(new Date(t.matureAt).toLocaleString(document.documentElement.lang),fmt(t.principal)+'　'+sign(round(t.principal*t.rate)))).join('')||'暂无记录')
}
function executePlan(k,f,patch,prev){
 const amt=amounts[amount],due=mature(f);
 const signature=[k,PROFILE.yuanbao,amt,duration,style,fund,due.length,sumFD(due)].join('/');
 if(k==='redeem'?!due.length:amt>PROFILE.yuanbao)return false;
 if(prev!==k||quote!==signature){quote=signature;confirming=k;paint();return false}
 patch.yuanbao=PROFILE.yuanbao-amt;
 if(k==='ladder'){
   const old=f.fixedDeposits||[];if(amt<300||old.length>497)return false;
   const now=Date.now();
   f.fixedDeposits=old.concat(ladder().map(t=>({...t,createdAt:now,matureAt:now+t.termMin*60000})))
 }else if(k==='basket'){
   f.funds={...f.funds};
   for(const {p,nav,add} of basket(f)){
     if(!add)continue;
     const pos=f.funds[p.id]||{avgNav:nav,shares:0},shares=pos.shares+add/nav;
     if(!Number.isFinite(shares)||shares<=0)return false;
     f.funds[p.id]={...pos,shares,avgNav:(pos.shares*pos.avgNav+add)/shares}
   }
 }else{
   const sum=sumFD(due);
   patch.yuanbao=PROFILE.yuanbao+sum;
   f.fixedDeposits=f.fixedDeposits.filter(t=>!due.includes(t));
   f.totalRealizedPnl=(f.totalRealizedPnl||0)+due.reduce((s,t)=>s+round(t.principal*t.rate),0)
 }
 note='已完成分配';return true
}

function records(){
 const b=book();
 return stats(['累计损益',sign(b.profit)],['挑战成功',b.wins+' / '+b.games],['委托徽章',b.badges.length+' / 100'],['事件图鉴',b.seen.length+' / 100'])+
 grid(box('结算记录',b.log.map(l=>line(names[l.job]+' · '+goals[l.goal]+' '+(l.win?'✓':'')+' · '+(l.stake?fmt(l.stake):'练习'),sign(l.delta))).join('')||'暂无记录'),
 box('委托徽章',names.map((n,i)=>line(n,goals.map((g,j)=>b.badges.includes(i*10+j)?'◆':'·').join('　'))).join('')+'<p>'+goals.join(' · ')+'</p>'))+
 box('事件图鉴　'+(archive+1)+' / 10',cards.slice(archive*10,archive*10+10).map((c,i)=>line((b.seen.includes(i+archive*10)?'◆ ':'')+c[0],impact(i+archive*10))).join('')+button('prev','上一页',!archive)+button('more','下一页',archive===9))
}
function guide(){
 return grid(...[
 ['财年','一年十二个月，每三个月切换一次经济周期，金融危机时从衰退开局。关闭窗口会自动保留进度。'],
 ['进销存','每件成品消耗一份原料和一点产能。现卖与赊销消耗客流，竞标与交割不消耗客流。推广每月一次，增加三点客流和一点声望。'],
 ['月末结算','先交割，再结算应收、灾害、开支和利息。开支为 36 加产能的三倍。现金不足自动借款并收取 12 两费用，超过授信即破产。'],
 ['远期与保险','远期每月签一次，下月末必须留够成品。灾害损失为 90 加原料的三倍及成品的五倍，投保可赔付 85%。'],
 ['净值','账面现金加全部应收，加原料每份 22、成品每件 40，再减借款。扩建不计入净值。'],
 ['结算','初始资金为一千两。年终净值至少一千二百且完成委托即获徽章。按净值比例返还元宝，成功最高 140%，未达成最高 112%。破产或放弃不返还。'],
 ['本月商机','每月一张事件卡。条件不足时不能接受，未选择视为放弃。扩建提升每月产能和授信。声望提高售价、客流和授信。'],
 ['资产体检','商会出资按本金计入总资产。商会内借款仅在该财年有效。现银分配只使用钱庄现银，不会动用定存。']
 ].map(([a,b])=>box(a,'<p>'+b+'</p>')))
}
let quote='';
const holdings=()=>[PROFILE.yuanbao,PROFILE.deposit,PROFILE.finance?.loan?.principal||0,reserve].join('/');
function paint(reset=false){
 const y=reset?0:el.scrollTop;
 const b=book(),q=run();if(!q&&page===1)page=0;
 el.innerHTML='<div class="ghead"><strong>商会经营</strong>'+button('close','✕')+'</div><nav>'+tabs.map((t,i)=>button('page'+i,t,i===1&&!q,i===page?'on':'')).join('')+'</nav><main>'+[home,()=>desk(q),risk,records,guide,manage][page]()+'</main>';
 el.scrollTop=y;
}
function transact(b,finance,patch={}){
 if(!Credit89.check()||owner!==PROFILE||rev!==Credit89.read().revision)return false;
 const credit89={...Credit89.read(),revision:rev+1};
 if(![patch.yuanbao??PROFILE.yuanbao,patch.deposit??PROFILE.deposit].every(n=>Number.isSafeInteger(n)&&n>=0))return false;
 if(!W81.persist({...patch,finance:{...finance,guild97:b},credit89}))return false;
 rev++;window.__wssScheduleAccountSync?.();return true
}
function act(k){
 if(k==='close'){el.close();return}
 const b=structuredClone(book()),f=structuredClone(PROFILE.finance||{}),q=b.runs.find(v=>v.id===run()?.id),patch={};
 let prev=confirming;note='';confirming='';if(owner!==PROFILE){el.close();return}
 if(k.startsWith('page')){page=+k.slice(4);paint(true);return}
 if(k.startsWith('resume')){id=b.runs[+k.slice(6)].id;page=1;paint(true);return}
 if(k.startsWith('stake')){stake=+k.slice(5);paint();return}
 if(k.startsWith('shock')){shock=+k.slice(5);paint();return}
 if(k==='prev'||k==='more'){archive+=k==='prev'?-1:1;paint();return}
 if(k==='start'){
  if(q||![0,100,500,2000].includes(stake)||stake>PROFILE.yuanbao)return;
  const fresh=start(job,goal,stake);id=fresh.id;b.runs.push(fresh);b.seen=uniq([...b.seen,fresh.event]);patch.yuanbao=PROFILE.yuanbao-stake;
 }else if(['basket','ladder','redeem'].includes(k)){
  if(!executePlan(k,f,patch,prev))return
 }else if(k==='plan'){
  if(prev!==k||quote!==holdings()){quote=holdings();confirming=k;paint();return}
  const available=max(0,PROFILE.yuanbao-reserve),debt=ceil(f.loan?.principal||0),repay=min(debt,available);
  if(!available)return;
  if(repay)f.loan={...f.loan,principal:debt-repay};
  patch.yuanbao=PROFILE.yuanbao-available;patch.deposit=PROFILE.deposit+available-repay;note='已完成分配'
 }else if(!q)return;
 else if(k==='collect'||k==='quit'){
  if(!!q.end!==(k==='collect'))return;
  if(k==='quit'&&prev!==k){confirming=k;paint();return}
  const win=!!(q.end&&won(q)),income=q.end?payout(q):0,delta=income-q.stake;
  patch.yuanbao=PROFILE.yuanbao+income;Fin101.guildResult(f,q,delta);
  b.runs=b.runs.filter(t=>t.id!==q.id);
  b.profit+=delta;b.games++;b.wins+=+win;
  if(win)b.badges=uniq([...b.badges,q.job*10+q.goal]);
  if(win&&q.stake>0)note=window.Wishes?.fight(patch,'guild',{win:true,owner:String(window.__WSS_CURRENT_USER||'guest')})||'';
  b.log.unshift({job:q.job,goal:q.goal,stake:q.stake,win,delta,t:Date.now()});b.log.length=min(b.log.length,60);
  f.totalRealizedPnl=(f.totalRealizedPnl||0)+delta;
 }else{
  const choice=choices(q,qty)[k];if(!choice?.[2]||q.end)return;
  const before=q.m,m=q.month;choice[3]();
  q.journal.unshift([m,choice[0],['buy','sell','invoice','make','forward','repay','advance'].includes(k)?qty:0,q.m-before]);q.journal.length=min(q.journal.length,80);
  note=choice[0]+' '+sign(q.m-before);
  if(k==='next'){qty=1;const r=q.hist[0];note='净值 '+sign(r.delta)+' · 灾损 '+r.loss+' · 违约金 '+r.penalty;b.seen=uniq([...b.seen,q.event])}
 }
 if(['start','plan','basket','ladder','redeem'].includes(k)&&patch.yuanbao!==PROFILE.yuanbao)Fin101.record(({start:'商会出资',plan:'分配现银',basket:'组合申购',ladder:'阶梯存单',redeem:'到期兑付'})[k],patch.yuanbao-PROFILE.yuanbao,null,0,f);
 if(!transact(b,f,patch)){el.close();showToast('存档写入失败，请刷新后重试');return}
 if(k==='start')page=1;if(k==='collect'||k==='quit'){id=null;page=3;stake=0}
 paint(['next','start','collect','quit'].includes(k));
}
el.onclick=e=>{const target=e.target.closest('button');if(target&&!target.disabled&&el.contains(target))act(target.dataset.action)};
el.onchange=e=>{
 const t=e.target,i=t.selectedIndex;if(i<0)return;confirming='';note='';
 switch(t.dataset.key){case 'amount':amount=i;break;case 'duration':duration=i;break;case 'style':style=i;break;case 'fund':fund=i;break;case 'job':job=i;break;case 'goal':goal=i;break;case 'qty':qty=i+1;break;case 'reserve':reserve=[100,300,500,1000,5000,10000][i];break}
 paint()
};
el.onclose=()=>{if(el.open)return;el.textContent='';if(currentTab==='finance')renderFinanceView()};
function open(at=0){owner=PROFILE;rev=Credit89.read().revision;page=at;qty=1;id=null;stake=0;confirming=note='';paint(true);if(!el.open)el.showModal()}
function financePosted(p,prior){if(el.open&&owner===p&&rev===prior)rev=prior+1}
return {open,merge,invested,financePosted}
})();
