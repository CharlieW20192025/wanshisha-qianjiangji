// 百埠共用原有撮合引擎。0 为旧市，旧代码和存档键保持不变。
window.Exchange91=(()=>{
const ports=('京师 长安 洛阳 汴梁 临安 建康 襄阳 江陵 长沙 成都 '+
 '泉州 明州 福州 广州 漳州 温州 澄海 雷州 合浦 琼州 '+
 '扬州 苏州 杭州 湖州 绍兴 松江 嘉兴 婺州 衢州 徽州 '+
 '太原 大同 幽州 蓟州 登州 青州 济南 曲阜 保定 平阳 '+
 '兰州 西宁 敦煌 酒泉 张掖 武威 天水 银川 延安 榆林 '+
 '昆明 大理 腾越 贵阳 遵义 桂林 柳州 南宁 梧州 邕宁 '+
 '荆州 宜昌 武昌 衡阳 岳阳 汉阳 黄州 常德 郴州 永州 '+
 '巴州 阆中 广元 锦官 眉山 乐山 夔州 渝州 泸州 汉中 '+
 '开封 许昌 南阳 郑州 汝州 商丘 陈留 安阳 邺城 洛川 '+
 '南昌 景德镇 九江 吉安 赣州 安庆 庐州 寿春 徐州 海州').split(' ');
const lookup=new Map(),basket=new Map();
function expand(stocks,funds,estates){
 const core=stocks.slice(),plans=funds.slice(),shops=estates.slice();
 for(let port=0;port<ports.length;port++){
  const prefix=ports[port]+' · ',code='p'+port+'_';
  const segment=core.map((s,i)=>{
   if(!port)return s;
   const style=['bluechip','cyclical','demon','haven'][(port+i+Math.floor(port/4))%4];
   const base=Math.round(s.base*(.67+(port*43+i*11)%151/100));
   const vol=+Math.min(.17,s.vol*(.74+(port*19+i*3)%60/100)).toFixed(4);
   const stock={...s,id:code+s.id,name:prefix+s.name,origin:ports[port]+'商会 · '+s.origin,base,vol,style,port};
   stocks.push(stock);return stock
  });
  for(const g of segment)lookup.set(g.id,g);
  for(const f of plans){
   const bond=f.kind==='bond',apr=+(f.bondApr*(.8+port*.004)).toFixed(5);
   const fund=port?{...f,id:code+f.id,name:prefix+f.name,port,
    desc:bond?ports[port]+'地方债，年化 '+(apr*100).toFixed(3)+'% · 按小时结息':ports[port]+'本埠组合 · '+f.desc.replace('全市场','本地市场'),
    ...(bond?{bondApr:apr}:{})}:f;
   if(port)funds.push(fund);
   if(!bond)basket.set(fund.id,segment.filter(g=>f.sectors.includes(g.sector)))
  }
  if(port)shops.forEach((e,i)=>{
   const cost=Math.round(e.cost*(.7+(port*27+i*17)%120/100));
   const income=Math.max(1,Math.round(e.income*(cost/e.cost)*(.78+((port*13+i)%49)/100)));
   estates.push({...e,id:code+e.id,name:prefix+e.name,port,cost,income,desc:ports[port]+'分号 · 每小时产出 '+income.toLocaleString()+' 元宝'})
  })
 }
 for(const f of plans)if(f.kind!=='bond')basket.set(f.id,stocks.filter(g=>f.sectors.includes(g.sector)))
}
function deposits(p){
 const positive=n=>Number.isSafeInteger(n)&&n>0?n:0;
 return (p.finance?.fixedDeposits||[]).reduce((n,d)=>n+positive(d?.principal),positive(p.deposit))
}
// 借款时只保留原先可授信的本金。活期和全部定存共用一个基数，避免拆单、续存或再次借款重复增信。
function depositCredit(p){
 const gross=deposits(p),loan=p.finance?.loan;
 const debt=Math.max(0,Math.ceil(Number(loan?.principal)||0));
 // 旧贷款没有借款前快照，保守按存款减未还本金计算，不改存款、利息或负债。
 const base=debt&&Number.isSafeInteger(loan?.depositBase)?Math.max(0,loan.depositBase):0;
 const excluded=Math.min(debt,Math.max(0,gross-base)),eligible=gross-excluded;
 return {gross,base,debt,excluded,eligible,legacy:debt>0&&!Number.isSafeInteger(loan.depositBase),limit:Math.floor(eligible*3/5)}
}
const limit=p=>depositCredit(p).limit;
function borrow(p,amount,now=Date.now()){
 const {eligible,debt}=depositCredit(p);
 p.finance.loan={...p.finance.loan,principal:debt+amount,borrowedAt:now,depositBase:eligible}
}
// 补存先填满不计授信的部分，再凑足缺口。若原有存款曾被取出，恢复到借前基数即按原比例计算。
function topUp(p,gap){
 if(gap<=0)return 0;
 const {gross,base,debt,limit}=depositCredit(p);
 const target=Math.ceil((limit+gap)*5/3);
 return target+(target>base?debt:0)-gross
}
const ui=new Map();
function reset(){
 for(const kind of ui.keys()){
  const el=document.getElementById('bank91-'+kind);
  if(el){el.innerHTML='';el.onclick=el.oninput=el.onchange=null}
 }
 ui.clear()
}
function page(kind,items,p,market,sectors,styles,render,sector='all'){
 const stock=kind==='stock',fund=kind==='fund',size=stock?Desk92.count('stock'):fund?8:12;
 const host=document.getElementById('bank91-'+kind);
 if(!host)return items.slice(0,size);
 let f=ui.get(kind);
 if(!f){
  f={q:'',style:'',port:'',held:false,page:0,side:'',order:''};
  ui.set(kind,f);
  const opt=(key,label)=>'<option value="'+key+'">'+label+'</option>';
  host.innerHTML='<div class="filters91"><button type="button" data-own>'+ (stock?'我的持仓':fund?'已购基金与债券':'我的产业')+'</button>'+
   '<input type="search" aria-label="搜索名称或代码" placeholder="名称或代码" maxlength="40" data-field="q">'+
   '<select aria-label="选择商埠" data-field="port">'+opt('','全部商埠')+ports.map((x,i)=>opt(i,x)).join('')+'</select>'+
   (stock?'<select data-field="style" aria-label="股票类型">'+opt('','全部类型')+Object.entries(styles).map(([id,x])=>opt(id,x.label)).join('')+'</select>'+
   '<select data-field="side" aria-label="仓位方向">'+opt('','全部方向')+opt('long','持股')+opt('short','做空')+'</select>'+
   '<select data-field="order" aria-label="行情排序">'+opt('','默认排序')+opt('up','领涨')+opt('down','领跌')+opt('value','仓位价值')+opt('gain','持仓浮盈')+'</select>':'')+
   '<button type="button" data-clear>重置</button></div><div data-totals></div>'+
   '<div class="pager91"><button type="button" data-prev>上一页</button><span data-note></span><button type="button" data-next>下一页</button></div>';
  const set=e=>{
   if(!e.target.dataset.field)return;
   f[e.target.dataset.field]=e.target.value.trim().toLowerCase();f.page=0;render()
  };
  host.oninput=e=>{if(e.target.type==='search'&&!e.isComposing)set(e)};
  host.onchange=e=>{if(e.target.type!=='search')set(e)};
  host.onclick=e=>{
   const el=e.target.closest('button');if(!el||el.disabled)return;
   const d=el.dataset;
   if('prev'in d)f.page--;
   if('next'in d)f.page++;
   if('clear'in d||'own'in d){
    const own='own'in d&&!f.held;
    Object.assign(f,{q:'',port:'',held:own,style:'',page:0,order:'',side:''});
    host.querySelectorAll('[data-field]').forEach(x=>x.value='');
    if(stock&&f.sector!=='all')document.querySelector('[data-fsec="all"]').click()
   }
   render()
  }
 }
 const number=x=>Math.round(x).toLocaleString(),sign=x=>(x>=0?'+':'')+number(x);
 const book=new Map();
 if(stock){
  const keys=new Set([...Object.keys(p.holdings||{}),...Object.keys(p.finance?.shorts||{})]);
  for(const id of keys){
   const g=lookup.get(id),m=market[id];if(!g||!m)continue;
   const h=p.holdings?.[id],s=p.finance?.shorts?.[id],long=h?.qty||0,short=s?.qty||0;
   if(!long&&!short)continue;
   const gain=long*(m.price-(h?.avgCost||0))+short*((s?.avgPrice||0)-m.price);
   const value=long*m.price+Math.max(0,(s?.margin||0)+short*((s?.avgPrice||0)-m.price));
   book.set(id,{long,short,gain,value,g})
  }
 }
 const summary=host.querySelector('[data-totals]');
 if(stock){
  const rows=[...book.values()];
  const totals=(key,labels)=>Object.entries(labels).flatMap(([k,v])=>{
   const matches=rows.filter(x=>x.g[key]===k);
   return matches.length?['<span>'+ (v.label||v.name)+' '+matches.length+' 只 · '+number(matches.reduce((n,x)=>n+x.value,0))+'</span>']:[]
  }).join('');
  summary.innerHTML=rows.length?'<b>持有 '+rows.length+' 只　持股 '+rows.filter(x=>x.long).length+' 只 · 做空 '+rows.filter(x=>x.short).length+' 只　浮动盈亏 '+sign(rows.reduce((n,x)=>n+x.gain,0))+'</b><div>'+totals('style',styles)+'</div><div>'+totals('sector',sectors)+'</div>':'暂无股票持仓 · 买入或融券后，按类型与板块自动归类。'
 }
 f.sector=sector;
 const arr=items.filter(g=>{
  if(f.port&&Number(f.port)!==(g.port||0)||f.q&&!(g.name+g.id+(g.origin||'')).toLowerCase().includes(f.q))return false;
  if(!stock)return !f.held||(fund?p.finance?.funds?.[g.id]?.shares:p.estates?.[g.id])>0;
  const pos=book.get(g.id);
  return (sector==='all'||g.sector===sector)&&(!f.style||g.style===f.style)&&(!f.held||pos)&&(!f.side||pos?.[f.side])
 });
 if(f.order){
  const weight=g=>f.order==='up'?-market[g.id].pct:f.order==='down'?market[g.id].pct:-(book.get(g.id)?.[f.order]||0);
  arr.sort((a,b)=>weight(a)-weight(b))
 }
 const pages=Math.max(1,Math.ceil(arr.length/size));f.page=Math.min(pages-1,Math.max(f.page,0));
 host.querySelector('[data-own]').setAttribute('aria-pressed',String(f.held));
 host.querySelector('[data-note]').textContent=arr.length?arr.length+' 项　'+(f.page+1)+' / '+pages:'暂无匹配，请重置筛选';
 window.Layout121?.market(host,f.page+1,pages,page=>{f.page=page-1;render()});
 host.querySelector('[data-prev]').disabled=!f.page;
 host.querySelector('[data-next]').disabled=f.page===pages-1;
 return arr.slice(f.page*size,(f.page+1)*size)
}
return {expand,page,limit,deposits,depositCredit,borrow,topUp,basket,reset,ports}
})();
