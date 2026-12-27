/* 万锻阁. Standalone and embedded game share this view and the exact same save.
 * All dynamic text in item descriptions comes from numeric IDs in the catalog. */
(function(){
'use strict';
const M=window.CraneSmith,S=window.CraneVault,C=window.CraneCombat;
const {slots,types,colors,A,schools,ev,hint,aspects,treasure,effects,conditions,sets,materials,grades,jade,methods}=M;
const arr=(n,fn)=>Array.from({length:n},(_,i)=>fn(i));
const total=x=>x.reduce((a,v)=>a+v,0);
const notes=['器库','锻炉','藏谱','玉契','配装','百劫'];
const cells=(k,gems=false,cl='')=>{
 const row=Math.floor(k/4),y=gems?[0,31.1,62.7,100][row]:row*100/3;
 return '<i aria-hidden="true" class="sm-icon '+(gems?'sm-jade ':'')+cl+'" style="--ix:'+k%4*100/3+'%;--iy:'+y+'%;--sy:'+(gems?row===3?340:425:400)+'%"></i>';
};
const icon=(k,cl='')=>cells(k,false,cl),jewel=k=>cells(k,true);
const color=o=>o?'style="--q:'+colors[o.q]+'"':'';
const rarity=q=>'<b style="color:'+colors[q]+'">'+types[q]+'</b>';
const title=(t,x='')=>'<div class="sm-title"><h3>'+t+'</h3><span>'+x+'</span></div>';
const line=(a,v='',cls='')=>'<div class="sm-row '+cls+'"><span>'+a+'</span><b>'+v+'</b></div>';
const label=t=>'<small class="sm-label">'+t+'</small>';
const costText=c=>c.map((n,i)=>n?materials[i]+' '+n:'').filter(Boolean).join(' · ');
const gemName=k=>grades[Math.floor(k/12)]+jade[k%12];
const part=(k,v)=>A[k][1]+' +'+v+A[k][3];
const setText=(f,i)=>{
 const a=schools[i],n=f.counts[i],v=sets[i];
 return '<div class="sm-set">'+title(a.name+'门',n+' / 6 件')+
  [part(v.two,A[v.two][2]),ev[a.event]+' · '+effects[v.four][1],ev[a.event]+' · '+effects[v.six][1]]
   .map((t,k)=>'<div class="'+(n>=(k+1)*2?'sm-green':'sm-muted')+'">'+(n>=(k+1)*2?'◆ ':'◇ ')+(k+1)*2+' 件　'+t+'</div>').join('')+'</div>'
};
function runeText(pair){
 return pair[0]>=0&&pair[1]>=0?ev[pair[0]]+' → '+effects[pair[1]][0]:'未成契'
}
function stance(d,active=d.growth.enabled){
 const f=d.smith,b=M.build(f),v=S.Forge.build(d.growth),env=M.pressure(f,b,v);
 return {f,b,v,env,t:active?env.t:0,active}
}
function brief(d,fixed=false){
 const {b,env,active}=stance(d,d.growth.enabled&&!fixed);
 return fixed?'统一属性 · 不带装备':!active?'原始属性 · 百劫关闭':M.label(env.t)+'　'+b.count+'/12 件'
}
function spoils(f,s,btn){
 const z=s.found;if(!z)return '';
 const items=z.ids.map(i=>M.find(f,i)).filter(Boolean);
 const rows=items.map(o=>'<span '+color(o)+'>'+icon(o.slot)+'<b>'+M.name(o)+'</b><small>'+types[o.q]+' '+o.lv+(M.stars(o)?' ★'+M.stars(o):'')+'</small></span>').join('');
 const txt=(z.band>=0?'首破 '+(z.band+1)*10+' 劫　':'')+(z.peak?'新纪录　':'')+costText(z.mats)+(z.auto?'　分解 '+z.auto+' 件':'');
 return '<div class="sm-loot"><div>'+btn('sm-loot',icon(15)+'查看战利品 ›','secondary')+'<strong>'+M.label(z.at)+'</strong></div><div class="sm-prizes">'+rows+'</div><small>'+txt+'</small>'+
  (z.glyph>=0?'<small>新契文 · '+(z.glyph<12?'因 · '+ev[z.glyph]:'果 · '+effects[z.glyph-12][0])+'</small>':'')+
  (z.stones.length?'<small>玉石 · '+z.stones.map(gemName).join('、')+'</small>':'')+
  (f.bag.length>=M.CAP?'<p>库满，低阶新掉落自动分解。请整理贵重物品暂存位。</p>':'')+'</div>'
}
function runText(s){
 const b=s?.smith;if(!b)return '';
 return '<p class="sm-combat">'+M.label(b.env.t)+' · '+b.count+' 件　护盾 '+b.shield+'　会心 '+b.crits+'　器技 '+b.procs+' 次　吸收 '+b.absorbed+
  (b.env.mods.length?'<br>'+b.env.mods.map(i=>M.curses[i][0]).join(' / ')+'　百劫招式 '+b.assaults+' 次':'')+
  (b.pairs.length?'<br>契谱　'+b.pairs.map((p,i)=>runeText(p)+' '+b.charge[i]+'/2').join('　'):'')+'</p>'
}
window.CraneArmory=function(H){
 const {d,page,btn,toast,persist,confirmBox,root}=H;
 const q=s=>root().querySelector(s),a=(k,t,cl='',off=false)=>btn('sm-'+k,t,cl,off?'disabled':''),
  toggle=(k,t,on,off=false)=>btn('sm-'+k,t,on?'on':'','aria-pressed="'+!!on+'" '+(off?'disabled':'')),
  tabrow=(key,labels,pick)=>'<div class="sm-rowbtn">'+labels.map((v,i)=>toggle(key+':'+i,v,i===pick)).join('')+'</div>';
 const sel=(key,data,val,aria)=>'<select data-sm="'+key+'" aria-label="'+aria+'">'+data.map(([v,t])=>'<option value="'+v+'" '+(val===v?'selected':'')+'>'+t+'</option>').join('')+'</select>';
 const options=(v,label='')=>[...(label?[[-1,label]]:[]),...v.map((t,i)=>[i,t])];
 const buttons=t=>'<div class="sm-line">'+t+'</div>';
 const box=(head,body,side='',cls='')=>'<section class="sm-box '+cls+'">'+(head?title(head,side):'')+body+'</section>';
 const cols=(x,y,cl='')=>'<div class="sm-cols '+cl+'"><div class="sm-scroll sm-left">'+x+'</div><div class="sm-scroll sm-right">'+y+'</div></div>';
 const kitSummary=(b)=>'<div class="sm-overview">'+[[b.level,'器力'],[b.count+'/12','穿戴'],[Object.keys(b.marks).length+b.relics.length,'器铭与珍器'],[b.counts.filter(n=>n>=2).length,'成套']].map(([v,k])=>'<span><strong>'+v+'</strong><small>'+k+'</small></span>').join('')+'</div>';
 let state=null;
 function open(where=0,back=H.home,loot=null,options={}){
  const f=d().smith;
  state={tab:where,back,id:loot?.ids?.find(id=>M.find(f,id))||f.bag[0]?.id||0,loot,mode:loot?4:0,slot:-1,quality:-1,school:-1,sort:0,
   p:0,panel:0,slotForge:0,family:0,method:0,edge:0,aff:0,hole:0,book:0,archive:0,region:MRegion(),gem:0,rune:0,focus:false,compare:false,extra:0,
   group:Math.max(0,Math.ceil((f.layer||stance(d()).t)/10)-1),hover:f.layer,raw:false,seen:false,detail:false,bulk:1,tag:-1,query:'',...options};
  view()
 }
 function MRegion(){return Math.max(0,Math.min(5,Math.floor(Math.max(0,d().journal.stars.findIndex(x=>!x))/6)))}
 function heading(f,b,env){
  const mats=f.mats.map((v,i)=>'<span title="'+materials[i]+'">'+icon(12+i)+'<em>'+materials[i]+'</em>'+v+'</span>').join('');
  return '<div class="sm-head">'+btn('back','‹ 返回','quiet')+'<h2>万锻阁</h2><div class="sm-mats">'+mats+'</div>'+
   a('tab:5',d().growth.enabled?M.label(env.t):'原始属性','sm-mark')+'</div>'+
   '<nav class="sm-tabs">'+notes.map((v,i)=>toggle('tab:'+i,v,i===state.tab)).join('')+'</nav>'
 }
 function view(keep=false){
  const st=state,{f,b,env}=stance(d()),o=M.find(f,st.id);
  const sc=keep?[q('.sm-left')?.scrollTop||0,q('.sm-right')?.scrollTop||0,q('.sm-cols')?.scrollTop||0]:[0,0,0];
  const content=[stock,smith,catalog,stones,kits,depth][st.tab](f,b,env,o);
  page('armory','<div class="sm-page '+(st.detail?'sm-detail ':'')+'sm-tab'+st.tab+'">'+heading(f,b,env)+content+'</div>',back);
  ['.sm-left','.sm-right','.sm-cols'].forEach((where,i)=>{const el=q(where);if(el)el.scrollTop=sc[i]});
  for(const el of root().querySelectorAll('[data-sm]'))el.addEventListener('change',e=>change(e.target));
  const range=q('#sm-depth');
  if(range)range.addEventListener('input',()=>{
   q('#sm-pending').textContent=M.label(Math.max(env.floor,+range.value));
   q('#sm-wanted').textContent=range.value
  });
  const search=q('#sm-search');if(search)search.value=st.query;
  if(search)search.addEventListener('keydown',e=>{if(e.key==='Enter'){e.preventDefault();dispatch('sm-search')}});
 }
 function back(){
  if(state.detail&&state.tab===0){state.detail=false;return view(true)}
  state.back()
 }
 function chips(o){
  return (o.locked?'锁 ':'')+(M.stars(o)?'★'+M.stars(o)+' ':'')+(o.rank?'+'+o.rank+' ':'')+(o.stones.filter(i=>i>=0).length?'镶 ':'')
 }
 function loadGrid(f,b){
  return '<div class="sm-slots">'+slots.map((n,k)=>{
   const o=M.find(f,f.wear[k]);
   return btn('sm-slot:'+k,icon(k)+'<b>'+n+'</b><small>'+(o?o.lv+' 级':'—')+'</small>','sm-slot'+(state.slot===k?' on':'')+(o?'':' vacant'),color(o)+' title="'+(o?M.name(o):n)+'"')
  }).join('')+'</div>'
 }
 function cards(f){
  const st=state,rows=f.bag.filter(o=>
   (st.slot<0||o.slot===st.slot)&&(st.school<0||o.family===st.school)&&(st.quality<0||o.q===st.quality)&&
   (!st.mode||st.mode===1&&f.wear.includes(o.id)||st.mode===2&&o.locked||st.mode===3&&M.stars(o)||st.mode===4&&(st.loot?.ids||f.history).includes(o.id)||st.mode===5&&o.mark>=0&&o.power>f.book[o.mark])&&
   (st.tag<0||M.vals(o).some(v=>v.i===st.tag))&&(!st.query||(M.name(o)+slots[o.slot]+(aspects[o.mark]?.name||'')+M.desc(o)+M.vals(o).map(v=>A[v.i][1]).join('')).includes(st.query)));
  if(st.sort)rows.sort((l,r)=>st.sort===1?M.rating(r)-M.rating(l):st.sort===2?r.q-l.q:st.sort===3?r.lv-l.lv:l.slot-r.slot);
  const count=Math.max(1,Math.ceil(rows.length/18));st.p=Math.min(count-1,Math.max(0,st.p));
  const cards=rows.slice(st.p*18,st.p*18+18).map(o=>{
   const old=M.find(f,f.wear[o.slot]),owned=old===o;
   return btn('sm-item:'+o.id,icon(o.slot)+'<span><b>'+M.name(o)+'</b><small>'+types[o.q]+' '+o.lv+'级　'+chips(o)+'</small></span>'+
    '<em>'+(owned?'穿戴':M.rating(o)>M.rating(old)?'↑':'')+'</em>','sm-cell'+(o.id===st.id?' on':''),color(o))
  }).join('');
  const row=buttons(sel('slot',options(slots,'全身部位'),st.slot,'部位')+sel('school',options(schools.map(v=>v.name),'全部门派'),st.school,'门派')+
   sel('quality',options(types,'全部品质'),st.quality,'品质')+sel('mode',options(['全部器物','穿戴中','已上锁','有极词','新入库','新器铭']),st.mode,'状态')+
   sel('sort',options(['最新','器力','品质','等级','部位']),st.sort,'排序')+a('more',st.seen?'收起':'筛选')+a('reset','清除'));
  const search=st.seen?buttons('<input type="search" id="sm-search" aria-label="搜名称、器铭、属性" maxlength="20" placeholder="搜名称、器铭或属性">'+a('search','查找')+sel('tag',options(A.map(v=>v[1]),'全部词缀'),st.tag,'词缀')):'';
  return box('藏兵库',row+search+
   (cards?'<div class="sm-cards">'+cards+'</div>':'<p>没有符合条件的器物。可切换筛选，或前往锻炉定制。</p>')+
   buttons(a('prev','‹ 上页','',!st.p)+'<span>'+rows.length+' 件　'+(st.p+1)+' / '+count+'</span>'+a('next','下页 ›','',st.p===count-1)+a('castTab','定向铸造','secondary'))+
   '<details class="sm-more" '+(st.extra?'open':'')+'><summary>整理库房与自动分解</summary><p>自动分解只处理新掉落的已发现基础器型，保留极词和器铭。满 '+M.CAP+' 件后低阶新装备转材料，另留 '+M.RESERVE+' 个贵重暂存位。暂存也满时所有新掉落转材料。</p>'+
   buttons(sel('auto',[[-1,'自动分解关闭'],[0,'分解素铁'],[1,'青锋及以下'],[2,'灵品及以下']],f.auto,'自动分解'))+
   '<p>批量分解会跳过已穿、上锁、方案引用、极词、镶玉和改造过的器物。拆出的器铭自动收录，同名保留最高级。</p>'+
   buttons(sel('bulk',options(types.slice(0,4).map(t=>t+'及以下')),st.bulk,'批量品质')+a('bulk','批量分解 '+M.scrapList(f,st.bulk).length+' 件','sm-red',!M.scrapList(f,st.bulk).length))+'</details>',
   f.bag.length+' / '+M.CAP)
 }
 function introduction(f){
  return '<div class="sm-welcome"><small>铸器卷　·　其一</small><h3>择一套出山礼</h3><p>任选一套，共四件。先填空位，原有装备会保留。其余流派可从掉落或锻炉获得。</p>'+
   '<div class="sm-starters">'+M.starter.map(([name,t,g,m,k],i)=>a('gift:'+i,icon(k)+'<span><b>'+name+'</b><small>'+t+'</small></span><em>领取 ›</em>')).join('')+'</div></div>'
 }
 function stock(f,b,env,o){
  const first=f.gift<0;
  const loot=state.loot&&state.mode===4;
  const left=(loot?cards(f):'')+(first?introduction(f):'')+box('身上器物',loadGrid(f,b)+buttons(a('reset','看全部')+a('tab:4','属性与方案')+a('tab:5','百劫难度 ›','secondary')),
    '器力 '+b.level+'　·　'+b.count+' / 12')+(loot?'':cards(f));
  const right=(state.detail?a('list','‹ 回到器库','sm-mobile'):'')+(!d().growth.enabled?box('原始属性已开启','<p>装备与百劫暂停。重新开启加成后在新局生效。</p>'+a('enable','启用成长','go')):'')+
   (o?detail(f,b,env,o):box('由器入道','<p>器力决定百劫的保底层数，越级挑战可获取高等级器物。先选择出山礼，或在锻炉指定部位与门派。</p>'+
    buttons(a('castTab','开炉铸器','go')+a('tab:5','查看百劫'))+kitSummary(b),'','sm-land'))+
   (f.bag.length>=M.CAP?'<p class="sm-warning">库房已满，请分解闲置器物。</p>':'');
  return cols(left,right)
 }
 function itemHeader(f,o){
  return '<div class="sm-itemhead" '+color(o)+'>'+icon(o.slot)+'<div><small>'+rarity(o.q)+'　·　'+slots[o.slot]+'　·　'+o.lv+' 级</small><h3>'+M.name(o)+'</h3><small>器力 '+M.rating(o)+'　精锻 '+o.rank+' / 12　'+(f.wear[o.slot]===o.id?'已穿戴':'')+(o.locked?' 已锁':'')+'</small></div></div>'
 }
 function lines(o){
  return '<div class="sm-values">'+M.vals(o).map(v=>'<div class="sm-row '+(v.kind==='极词'?'sm-star':v.kind==='淬火'||v.kind==='镶玉'?'sm-green':'')+'" title="'+M.statText(v.i)+'"><small>'+v.kind+'</small><span>'+A[v.i][1]+' '+v.meta+'</span><b>+'+v.n+A[v.i][3]+'</b></div>').join('')+
   (o.stones.length?'<div class="sm-gems">'+o.stones.map(k=>k<0?'<span>◇ 空孔</span>':jewel(k%12)+'<span>'+gemName(k)+'</span>').join('')+'</div>':'')+'</div>'
 }
 function explain(o){
  const m=aspects[o.mark],v=treasure[o.relic];
  return v||m?'<div class="sm-power"><b>'+(m?'器铭 · '+m.name+' '+o.power+' 阶':'珍器 · '+v.name)+'</b><p>'+M.desc(o)+'</p>'+
    '<small>间隔 '+((m?m.cool:v.myth?115:159)/60).toFixed(2)+' 秒'+(m?'　效力 '+(78+o.power*12)+'%':'　'+effects[v.first][1]+'，'+effects[v.second][1])+'</small></div>':''
 }
 function detail(f,b,env,o){
  const old=M.find(f,f.wear[o.slot]),wear=old===o,test=f.wear.slice();
  test[o.slot]=wear?0:o.id;
  const next=M.build(f,test),floor=M.pressure(f,next,S.Forge.build(d().growth)).floor;
  const changes=A.flatMap(([k,t,max,u])=>{const v=(next.x[k]||0)-(b.x[k]||0);return v?[line(t,(v>0?'+':'')+v+u,v>0?'sm-green':'sm-neg')]:[]});
  const swap=buttons(a(wear?'off':'wear',wear?'卸下':'穿戴','go')+a('forge','锻造')+a('lock',o.locked?'解锁':'上锁')+a('compare',state.compare?'属性明细':'对比'));
  const compare='<div class="sm-diff">'+title(wear?'卸下后变化':'穿戴后变化','器力 '+b.level+' → '+next.level)+
    line('最低劫数',env.floor+' → '+floor)+changes.join('')+
    schools.map((fam,i)=>Math.floor(next.counts[i]/2)!==Math.floor(b.counts[i]/2)?line(fam.name+'套',b.counts[i]+' → '+next.counts[i]+' 件'):'' ).join('')+
    (old&&!wear?'<hr><small>当前穿戴</small>'+itemHeader(f,old)+explain(old)+lines(old):'')+'</div>';
  const why=wear?'已穿戴':o.locked?'已上锁':!M.isFree(f,o)?'方案引用中':'分解';
  return box('',itemHeader(f,o)+swap+(state.compare?compare:explain(o)+lines(o)+setText(b,o.family))+
    buttons(a('destroy',why,'sm-red',!M.isFree(f,o))+'<small>'+costText(M.rawValue(o))+(o.mark>=0&&f.book[o.mark]<o.power?'　可拓器铭':'')+'</small>')+
    '<small>只在新局生效。器力衡量锻造进度，同名器铭只生效最高阶。</small>','','sm-inspect')
 }

 function buy(f,o,action,t,k=0,j=0,blocked=false){
  const c=M.cost(action,o,f,k),ok=M.afford(f,c);
  return a('do:'+action+':'+k+':'+j,'<span>'+t+'<small>'+costText(c)+'</small></span>',ok?'go sm-cost':'sm-cost',blocked||!ok)
 }
 function smith(f,b,env,o){
  const st=state;
  const stock=sel('id',f.bag.map(v=>[v.id,(f.wear.includes(v.id)?'◆ ':'')+M.name(v)+' '+types[v.q]+v.lv+'级 '+chips(v)]),st.id,'选择要打造的器物');
  const tools=tabrow('panel',['定制','精锻','重铸','淬火','器铭','镶玉'],st.panel);
  let main='';
  if(!st.panel){
   const g=schools[st.family];
   main='<div class="sm-founder">'+icon(st.slotForge)+'<small>定向铸造　·　'+M.craftLv(f)+' 级</small><h3>'+g.name+'·'+g.base[st.slotForge]+'</h3><p>本命 '+A[M.implicit[st.slotForge]][1]+'　门派 '+A[g.stat][1]+'</p></div>'+
   buttons(sel('slotForge',options(slots),st.slotForge,'铸造部位')+sel('family',options(schools.map(v=>v.name)),st.family,'铸造门派'))+
   '<p>必出玄品或天工，附随机器铭。突破更高劫数可提高锻造等级。</p>'+
   buttons(buy(f,null,'cast','开炉',st.slotForge,st.family,f.bag.length>=M.CAP)+a('archive:1','定制珍器 ›'))+setText(b,st.family)
  }else if(!o)main='<p>选择一件器物再动工。</p>'+a('castTab','前往定制','go');
  else if(o.locked)main='<p>已上锁，解锁后可动工。</p>'+a('lock','解锁','go');
  else{
   st.aff=Math.min(o.aff.length-1,st.aff);st.hole=Math.max(0,Math.min(st.hole,o.stones.length-1));st.edge=Math.min(st.edge,M.temperMax(o)-1,o.extra.length);
   const opts=options(o.aff.map(([i,v,n])=>A[i][1]+'　'+v+'% '+('◆'.repeat(n))));
   if(st.panel===1){
    main=title('精锻','第 '+o.rank+' / 12 阶')+'<div class="sm-ranks">'+arr(12,i=>'<i class="'+(i<o.rank?'done ':'')+(i%4===3?'gold':'')+'"></i>').join('')+'</div>'+
    '<p>每阶增加基础和词缀效力。第 4、8、12 阶会强化指定词缀，每枚印追加 22% 基础效力。</p>'+
    buttons(sel('aff',opts,st.aff,'强化的词缀')+buy(f,o,'hammer',o.rank===12?'已满阶':'精锻一阶',st.aff,0,o.rank===12))+
    (o.rank>=4?buttons(buy(f,o,'unbind','将所有强化印移到此词缀',st.aff)):'')+
    title('保留词缀与门派')+buttons(buy(f,o,'polish','提升器等至 '+Math.max(o.lv,Math.min(M.craftLv(f),o.lv+10)),0,0,o.lv>=M.craftLv(f))+
    (o.q<4?buy(f,o,'raise','升品至'+types[o.q+1]):''))+'<small>器等上限取决于已突破的最高劫数。升品最多至天工。</small>'
   }
   if(st.panel===2){
    const i=o.reroll<0?st.aff:o.reroll;
    main=title('重铸一条词缀','重铸过 '+o.rolls+' 次')+(o.reroll<0?
      buttons(sel('aff',opts,st.aff,'重铸的词缀')):'<p>已锁定「'+A[o.aff[i][0]][1]+'」，以后只会重铸该条。</p>')+
     '<p>选择预览结果后才会扣费。保留强化印，当前的极词会变为普通词缀。若想保留原词缀，直接离开即可。</p>'+
     '<div class="sm-preview">'+M.options(o,i).map(([k,v],j)=>{
      const test={...o,aff:o.aff.slice()};test.aff[i]=[k,v,o.aff[i][2]];
      return buy(f,o,'reroll',part(k,M.vals(test)[2+i].n)+'　'+v+'%',i,j)
     }).join('')+'</div>'
   }
   if(st.panel===3){
    main=title('淬火册','额外词缀 '+o.extra.length+' / '+M.temperMax(o))+
      '<p>选一本淬火册，随机获得下列尚未拥有的一条属性。重复淬火会替换选中槽，天工以上可开两槽。</p>'+
      buttons(sel('edge',arr(Math.min(M.temperMax(o),o.extra.length+1),i=>[i,'第 '+(i+1)+' 槽 · '+(o.extra[i]?A[o.extra[i][0]][1]:'空')]),st.edge,'淬火槽'))+
      '<div class="sm-books">'+methods.map(([n,idx],j)=>toggle('method:'+j,'<b>'+n+'</b><small>'+idx.map(k=>A[k][1]).join('、')+'</small>',j===st.method)).join('')+'</div>'+
      buttons(buy(f,o,'temper',o.extra[st.edge]?'覆盖淬火':'增加淬火词缀',st.edge,st.method))
   }
   if(st.panel===4){
    const known=aspects.flatMap((m,i)=>f.book[i]?[[i,m.name+' '+f.book[i]+'阶 · '+ev[m.event]]]:[]);
    if(!f.book[st.book])st.book=known[0]?.[0]??0;
    const m=aspects[st.book];
    main=title('器铭拓印',known.length+' / 48')+'<p>分解带器铭的器物，自动收录最高阶，可反复刻在灵品至天工上。同名只有最高阶生效。</p>'+
     (known.length?buttons(sel('book',known,st.book,'已学器铭'))+
       '<div class="sm-power"><b>'+m.name+' · '+ev[m.event]+'</b><p>'+effects[m.act][1]+'。</p><small>效力 '+(78+12*f.book[st.book])+'%　间隔 '+(m.cool/60).toFixed(2)+' 秒</small></div>'+
       buttons(buy(f,o,'etch',o.mark>=0?'替换器铭':'刻上器铭',st.book,0,o.relic>=0||o.q<2||o.mark===st.book&&o.power>=f.book[st.book])):'')+
       buttons(a('archive:0','查阅全部器铭 ›'))
   }
   if(st.panel===5){
    main=title('镶嵌玉石',o.stones.length+' / 2 孔')+buttons(o.stones.map((n,i)=>toggle('hole:'+i,n<0?'◇ 空孔':jewel(n%12)+gemName(n),st.hole===i)).join('')+
      (o.stones.length<2?buy(f,o,'socket','开孔'):'')+(o.stones[st.hole]>=0?a('do:takeGem:'+st.hole,'取回此玉'):'') )+
     '<p>取下和替换不消耗材料，原玉自动回库。三枚同阶玉可合成高一阶。</p>'+
     '<div class="sm-books sm-stones">'+f.stones.map((v,k)=>v?a('do:setGem:'+st.hole+':'+k,jewel(k%12)+'<span>'+gemName(k)+' ×'+v+'<small>'+part(M.jadeStats[k%12],Math.max(1,Math.round(A[M.jadeStats[k%12]][2]*(.22+Math.floor(k/12)*.14))))+'</small></span>','',!o.stones.length||o.stones[st.hole]===k):'').join('')+'</div>'+buttons(a('tab:3','合成与磨玉 ›'))
   }
  }
  return cols(box('炉前',tools+(o&&st.panel?buttons(stock):'')+main,'铁火相济'),o?box('',itemHeader(f,o)+buttons(a('inspect','回器库查看')+a(f.wear[o.slot]===o.id?'off':'wear',f.wear[o.slot]===o.id?'卸下':'穿戴','go'))+explain(o)+lines(o)):box('铸造须知','<p>消耗玄铁与丹火定向打造。星髓可以从正式通关、珍器分解和百劫首破获取。尚未领过出山礼，可以回器库选一套。</p>'+a('tab:0','前往器库'),'','sm-land'))
 }
 function catalog(f,b,env,o){
  const st=state;
  let left=tabrow('archive',['器铭','珍器','门派','词缀'],st.archive),right='';
  if(st.archive===0){
   left+=title('器铭录',f.book.filter(Boolean).length+' / 48')+'<p>分解时自动收录。选择器铭可看触发方式和适用器物。</p>'+
    '<div class="sm-grid4">'+aspects.map(({name,event},i)=>toggle('book:'+i,'<b>'+name+'</b><small>'+ev[event]+(f.book[i]?' · '+f.book[i]+' 阶':' · 未得')+'</small>',st.book===i)).join('')+'</div>';
   const m=aspects[st.book],owned=f.bag.filter(v=>v.mark===st.book);
   right=box('',jewel(12)+label('器铭　'+(f.book[st.book]?f.book[st.book]+' 阶':'未拓印'))+'<h3>'+m.name+'</h3>'+
    '<p>'+hint[m.event]+'时'+effects[m.act][1]+'。间隔 '+(m.cool/60).toFixed(2)+' 秒。</p>'+
    buttons(a('etch','前往铭刻','go',!o||!f.book[st.book]))+title('库中携带此铭',owned.length+' 件')+
    buttons(owned.map(v=>a('item:'+v.id,icon(v.slot)+M.name(v)+' '+v.power+' 阶')).join(''))+
    '<small>每次正式通关至少可得一件玄品以上器物。也可在锻炉定制。</small>','','sm-archive')
  }else if(st.archive===1){
   const k=st.region;
   left+=title('六境珍器',total(f.seen)+' / 36')+buttons(C.Road.REGIONS.map((v,i)=>toggle('region:'+i,v.name,i===k)).join(''))+
    '<div class="sm-books sm-relics">'+treasure.slice(k*6,k*6+6).map(t=>toggle('relic:'+t.id,icon(t.slot)+'<span><b>'+t.name+'</b><small>'+(t.myth?'神铸':'绝世')+' · '+slots[t.slot]+' · '+(f.seen[t.id]?'已得':'未得')+'</small></span>',st.relic===t.id)).join('')+'</div>'+
    '<p>正式战役本地掉落，每六场有效通关保底一件珍器。神铸从第 51 劫起有机会掉落。定向寻访只在相应区域与品质生效。</p>'+
    line('保底进度',Math.min(5,f.fortune)+' / 6')+line('寻访目标',treasure[f.quest]?.name||'未设置');
   if(treasure[st.relic]?.region!==k)st.relic=k*6;
   const t=treasure[st.relic],at=t.myth?60:10;
   right=box('',icon(t.slot)+label(C.Road.REGIONS[k].name+' · '+slots[t.slot])+'<h3>'+t.name+'</h3>'+
    '<p>'+M.desc({relic:t.id})+'</p>'+[t.first,t.second].map(i=>line(effects[i][0],effects[i][1])).join('')+
    '<p>当掉落当地同品质珍器时，寻访有 65% 概率指定为此件。突破 '+at+' 劫后可定制。</p>'+
    buttons(a('quest:'+(f.quest===t.id?-1:t.id),f.quest===t.id?'取消寻访':'设为寻访目标','secondary')+buy(f,null,'relic','铸出此器',t.id,0,f.floor<at||f.bag.length>=M.CAP)),'','sm-archive')
  }else if(st.archive===2){
   left+=title('门派器型',total(f.pages)+' / 96')+
    '<div class="sm-grid4">'+schools.map((g,i)=>toggle('family:'+i,'<b>'+g.name+'</b><small>'+total(f.pages.slice(i*12,i*12+12))+' / 12</small>',i===st.family)).join('')+'</div>'+
    '<div class="sm-grid4 sm-found">'+schools[st.family].base.map((n,i)=>a('design:'+i,icon(i)+'<small>'+(f.pages[st.family*12+i]?'◆ ':'◇ ')+n+'</small>')).join('')+'</div>';
   right=box('同门相承',setText(b,st.family)+'<p>同一门派的器物可凑成套装。选取左侧器型能直接前往锻炉，三档效果可以同时触发。</p>','','sm-land')
  }else{
   left+=title('词缀谱',A.length+' 项')+'<div class="sm-grid4">'+A.map(([k,n],i)=>toggle('word:'+i,n,st.word===i)).join('')+'</div>';
   const i=st.word||0,[key,t,top,u]=A[i];
   right=box(t,'<p>'+M.statText(i)+'</p>'+line('当前总计',(b.x[key]||0)+u)+line('百级满值',top+u)+'<p>普通词缀数值在 55% 至 100% 之间，极词为 150%。精锻和强化印可以继续提升。总加成受词缀上限约束。</p>'+a('filter:'+i,'检索此属性 ›','secondary'))
  }
  return cols(box('',left),right)
 }
 function stones(f,b){
  const st=state;
  const left=box('玉石坊','<div class="sm-grid4 sm-found">'+jade.map((n,k)=>toggle('gem:'+k,jewel(k)+'<b>'+n+'</b><small>'+A[M.jadeStats[k]][1]+'</small>',st.gem===k)).join('')+'</div>'+
   title('合成 · '+jade[st.gem],'同阶三枚合一')+arr(5,i=>{
    const k=st.gem+i*12;return line(gemName(k)+' × '+f.stones[k],i===4?'最高阶':a('do:combine:'+k,'合成'+grades[i+1]+'阶','',f.stones[k]<3))
   }).join('')+buttons(buy(f,null,'draw','磨制碎玉',st.gem)+a('setting','前往镶玉 ›')));
  const key=st.rune,even=key%2===0,unlock=b.count>=6;
  const right=box('双契谱','<p>选一个触发条件，再选一个效果。每触发两次放出契技，间隔 1.5 秒。穿戴六件开启第二契，完全相同的两契只触发一次。</p>'+
    arr(2,i=>buttons('<small>第 '+(i+1)+' 契</small>'+toggle('rune:'+i*2,ev[f.runes[i*2]]||'选择因',key===i*2)+' → '+
     toggle('rune:'+(i*2+1),effects[f.runes[i*2+1]]?.[0]||'选择果',key===i*2+1)+(i&&!unlock?'<small>待穿六件</small>':''))).join('')+
    title(even?'因 · 触发条件':'果 · 释放效果','已拓 '+total(f.glyph)+' / 24')+
    '<div class="sm-grid4">'+arr(12,i=>{const z=i+(even?0:12);return toggle(f.glyph[z]?'link:'+i:'charm:'+z,(f.glyph[z]?'':'◇ ')+(even?ev[i]:effects[i][0]),i===f.runes[key])}).join('')+'</div>'+
    '<p>'+(f.runes[key]>=0?(even?hint[f.runes[key]]:effects[f.runes[key]][1]):'选中契文来编排你的招式。')+'</p>'+
    buttons(a('link:-1','摘下此文','',f.runes[key]<0))+'<small>正式通关拓印一条未知契文，点带「◇」的契文可消耗材料提前拓印。</small>');
  return cols(left,right)
 }

 function kits(f,b,env){
  const left=box('换装方案','<p>保存身上十二个部位和两组契谱。方案引用的器物受分解保护，强化后所有方案同步更新。更换只在新局生效。</p>'+
    f.kits.map((k,i)=>{
     const z=k?M.build(f,k.wear):null;
     return '<div class="sm-kit">'+line('方案 '+(i+1),k?z.count+' 件 · 器力 '+z.level:'空位')+
      (k?'<small>'+z.counts.flatMap((n,j)=>n?schools[j].name+' '+n:[]).join('　')+'　'+runeText(k.runes)+'</small>':'')+
      buttons(a('save:'+i,k?'覆盖':'保存当前')+(k?a('load:'+i,'换上','secondary')+a('forget:'+i,'移除','sm-red'):''))+'</div>'
    }).join(''));
  const right=box('实战属性',kitSummary(b)+line('实际劫数',M.label(env.t))+
   buttons(a('enable',d().growth.enabled?'关闭成长':'启用成长','secondary')+a('old','原装备与配点'))+
   '<small>仅列万锻阁加成，旧装备和职业继续生效。把鼠标停在词缀上，或到藏谱查看上限与触发要求。</small>'+
   title('器物词缀')+'<div class="sm-statgrid">'+A.flatMap(([k,n,m,u],i)=>b.x[k]?['<div title="'+M.statText(i)+'">'+line(n,'+'+b.x[k]+u,b.x[k]===A[i][4]?'sm-green':'')+'</div>']:[]).join('')+'</div>'+
   title('战斗触发')+b.triggers.map((items,i)=>items.map(([k,cd,p,t])=>line(ev[i]+' · '+t,effects[k][0]+'　'+p+'%')).join('')).join('')+
   b.pairs.map(v=>line('契谱',runeText(v))).join('')+
   b.counts.map((n,i)=>n>=2?setText(b,i):'').join(''));
  return cols(left,right)
 }
 function depth(f,b,env){
  const st=state,g=Math.max(0,Math.min(9,st.group)),active=d().growth.enabled;
  const forecast=M.forecast(d().diff,env.t,0);
  const h='<div class="sm-pressure"><small>当前出战　·　'+C.DIFFICULTY[d().diff].name+'</small><h3>'+M.label(env.t)+'</h3><div class="sm-metrics">'+[['气血',env.hp],['伤害',env.dmg],['架势',env.guard],['移速',env.speed]].map(([n,x])=>'<span>'+n+'<b>×'+x.toFixed(2)+'</b></span>').join('')+'</div></div>';
  const left=box('',h+(active?'':buttons(a('enable','当前为原始属性，点此启用','go')))+
   title('百劫选层','历史最高 '+f.floor+' 劫')+
   '<p>新局取所选层和装备保底的较高值。保底随身上器物与修行提升。每日同图、每周守夜、练习与秘籍不启用。</p>'+
   line('装备保底',env.floor+' 劫')+line('所选层数','<span id="sm-wanted">'+f.layer+'</span> 劫')+
   '<input id="sm-depth" type="range" min="0" max="100" value="'+f.layer+'" aria-label="选择额外难度" data-sm="layer">'+
   buttons(a('layer:0','跟随装备')+a('layer:'+Math.max(0,env.t-1),'−1','',env.t<=env.floor)+'<b id="sm-pending">'+M.label(env.t)+'</b>'+a('layer:'+Math.min(100,env.t+1),'＋1','',env.t>=100))+
   '<div class="sm-grid5">'+M.bands.map((v,i)=>toggle('group:'+i,v+' '+(i*10+1),i===g)).join('')+'</div>'+
   '<div class="sm-grid5 sm-numbers">'+arr(10,i=>{const n=g*10+i+1;return toggle('layer:'+n,n+' 劫',env.t===n,n<env.floor)}).join('')+'</div>'+
   '<p>四档基础难度照常生效。下次新开战役、经典或试炼时自动采用选择。未开始的续战沿用原配置。</p>'+
   buttons(a('rush','挑战三将 ›','go',!active||H.cheat())+a('tab:0','整备器物','secondary')));
  const right=box('本层变招',(env.mods.length?env.mods.map(i=>'<div class="sm-omen">'+jewel(i)+'<div><b>'+M.curses[i][0]+'</b><p>'+M.curses[i][1]+'</p></div></div>').join(''):'<p>穿戴器物或选择更高劫数，敌人会组织联攻。</p>')+
    '<p>阵主发令时，架住、破势或绕背踩「破」可打断百劫连招。</p>'+
    (env.t>=31?'<div class="sm-power"><b>封印 · 移步破阵</b><p>守将会设阵减伤。走进青色「解」印，或让影子、灯心占印，即可拆阵并打出反击。逾时敌人会强化追击。</p></div>':'')+
    title('寻宝', '第一章预估')+
    line('器物等级',forecast.low+' 至 '+forecast.high)+line('每条极词概率',(forecast.bright/10).toFixed(1)+'%')+
    line('通关珍器概率',(forecast.chance/10).toFixed(1)+'%')+line('珍器中神铸概率',forecast.myth?(forecast.myth/10).toFixed(1)+'%':'51 劫开启')+
    '<p>每十层设一个首破宝匣，首次通关该段可得指定区域珍器和额外星髓。冲至 100 劫首破可得神铸珍器。自制战帖和未通关的短局仅发基础战利品。</p>'+
    buttons(sel('focus',options(slots,'不指定部位'),f.focus,'定向掉落部位')+a('archive:1','珍器寻访'))+
    '<small>指定部位后，至少两件的结算中第二件必为该部位。其余非珍器有额外 30% 机会命中。</small>'+
    title('首破宝匣',total(f.bands)+' / 10')+'<div class="sm-grid5">'+f.bands.map((v,i)=>toggle('layer:'+((i+1)*10),(v?'◆ ':'◇ ')+(i+1)*10,!!v)).join('')+'</div>'+
    title('各兵器纪录')+'<div class="sm-statgrid">'+C.WEAPONS.map((w,i)=>line(w.name,f.peaks[i]+' 劫')).join('')+'</div>');
  return cols(left,right)
 }
 function commit(action,k=0,j=0){
  const st=state,old=d().smith;
  try{
   const next=M.adjust(old,action,st.id,k,j);
   d().smith=next.f;
   if(!persist()){d().smith=old;return false}
   st.id=next.id||0;
   if(next.msg)toast(next.msg);
   return true
  }catch(e){toast(e.message||'这次操作没有完成。');return false}
 }
 function change(el){
  const key=el.dataset.sm,n=Number(el.value),st=state;
  if(key==='auto'||key==='focus'||key==='layer'){
   if(key==='auto'&&n>=0){
    st.extra=1;return confirmBox('启用自动分解？','此后的新掉落中，已收录、没有极词和器铭的'+types[n]+'及以下器物将直接转成材料。现有器物不受影响。',()=>{commit(key,n);view()},()=>view(),'启用')
   }
   if(!commit(key,n)){view(true);return}
   if(key==='layer')st.group=Math.max(0,Math.ceil(n/10)-1)
  }else{
   st[key]=n;if(key==='bulk')st.extra=1;
   if(key==='id'){st.aff=0;st.edge=0;st.hole=0}
   if(['mode','slot','quality','school','sort','tag'].includes(key))st.p=0
  }
  view(true)
 }
 function dispatch(action){
  const [op,t,u,v]=action.slice(3).split(':'),k=Number(t),st=state;
  const f=d().smith,o=M.find(f,st.id);
  const yes=(title,body,fn)=>confirmBox(title,body,()=>{fn();view()},()=>view(),'确定');
  const pick=id=>{st.id=id;st.aff=0;st.edge=0;st.hole=0;st.compare=false};
  switch(op){
   case 'tab':st.tab=k;st.detail=false;return view();
   case 'panel':st.panel=k;return view();
   case 'more':st.seen=!st.seen;break;
   case 'search':st.query=q('#sm-search').value.trim();st.p=0;break;
   case 'reset':Object.assign(st,{query:'',tag:-1,slot:-1,school:-1,quality:-1,sort:0,mode:0,p:0,seen:false});break;
   case 'slot':{
    st.slot=st.slot===k?-1:k;st.p=0;st.mode=0;st.school=-1;st.quality=-1;st.tag=-1;st.query='';
    const id=f.wear[k]||f.bag.find(v=>v.slot===k)?.id;
    if(id){pick(id);if(f.wear[k]&&window.matchMedia('(max-width:680px)').matches){st.detail=true;return view()}}else {st.slotForge=k;toast('此部位暂缺，可在锻炉定制')}
    break
   }
   case 'list':st.detail=false;break;
   case 'item':pick(k);st.tab=0;st.detail=true;view(true);if(q('.sm-right'))q('.sm-right').scrollTop=0;return;
   case 'inspect':st.detail=true;st.tab=0;return view();
   case 'gift':if(commit('gift',k)){st.detail=true;st.mode=0;st.slot=-1;pick(st.id)}return view();
   case 'prev':st.p--;break;
   case 'next':st.p++;break;
   case 'compare':st.compare=!st.compare;break;
   case 'forge':st.tab=1;st.panel=1;return view();
   case 'castTab':st.tab=1;st.panel=0;st.slotForge=st.slot>=0?st.slot:st.slotForge;return view();
   case 'design':st.slotForge=k;st.tab=1;st.panel=0;return view();
   case 'archive':st.tab=2;st.archive=k;return view();
   case 'etch':st.tab=1;st.panel=4;return view();
   case 'setting':st.tab=1;st.panel=5;return view();
   case 'filter':st.tab=0;st.detail=false;st.query='';st.school=st.slot=st.quality=-1;st.tag=k;st.mode=st.p=0;st.seen=true;return view();
   case 'book':case 'word':case 'method':case 'hole':case 'gem':case 'rune':case 'group':case 'region':case 'relic':case 'family':
    st[op]=k;
    if(st.tab===2&&['book','word','relic','family'].includes(op)){view(true);q('.sm-right')?.scrollIntoView({block:'start'});return}
    break;
   case 'wear':case 'off':case 'lock':case 'load':commit(op,k||0);break;
   case 'layer':if(commit(op,k))st.group=Math.max(0,Math.ceil(k/10)-1);break;
   case 'link':commit('rune',st.rune,k);break;
   case 'quest':commit(op,k);break;
   case 'charm':return yes('拓印契文','耗费 '+costText(M.cost('charm'))+'，拓印'+(k>=12?effects[k-12][0]:ev[k])+'。',()=>commit('charm',k));
   case 'do':{
    const arg=Number(u)||0,arg2=Number(v)||0;
    if(t==='reroll'&&o.aff[arg][1]>100)return yes('要替换极词吗？','重铸会失去这条极词的 150% 效力，强化印保留。',()=>commit(t,arg,arg2));
    if(t==='etch'&&o.mark>=0||t==='temper'&&o.extra[arg])return yes('替换原有效果？','将覆盖这一槽的效果，花费 '+costText(M.cost(t,o,f,arg))+'。',()=>commit(t,arg,arg2));
    if(commit(t,arg,arg2)&&['cast','relic'].includes(t)){pick(st.id);st.tab=0;st.mode=0;st.slot=st.school=st.quality=st.tag=-1;st.p=0;st.query='';st.detail=true;return view()}
    break
   }
   case 'enable':{
    const g=d().growth;g.enabled=!g.enabled;
    if(!persist())g.enabled=!g.enabled;else H.clear();break
   }
   case 'rush':return H.rush(()=>view());
   case 'old':return H.old();
   case 'save':if(!f.kits[k]){commit('save',k);break}
    return yes('覆盖方案 '+(k+1)+'？','原有器物仍会保留，方案改为当前穿戴和契谱。',()=>commit('save',k));
   case 'forget':return yes('移除方案 '+(k+1)+'？','只移除搭配记录，保留器物。',()=>commit('forget',k));
   case 'destroy':if(!o)return;
    return yes('分解「'+M.name(o)+'」？','分解后器物消失，镶玉退回，最高阶器铭自动收录。可得 '+costText(M.rawValue(o))+'。',()=>{commit('destroy');st.detail=false});
   case 'bulk':{
    const rows=M.scrapList(f,st.bulk),v=[0,0,0];
    for(const o of rows)M.rawValue(o).forEach((n,i)=>v[i]+=n);
    return yes('分解 '+rows.length+' 件？','将分解整个库房中符合条件的'+types[st.bulk]+'及以下器物，不受当前筛选影响。可得 '+costText(v)+'。',()=>commit('bulk',st.bulk))
   }
  }
  view(true)
 }
 return {open,dispatch,brief,spoils:(s)=>spoils(d().smith,s,btn),runText}
};
})();
