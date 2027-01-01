/* 万史山河 · 史线与资源同档 */
(()=>{
'use strict';
const D=document,gate=D.getElementById('gate-shan113'),root=D.createElement('dialog');
root.id='shan113';root.setAttribute('aria-label','万史山河');D.body.append(root);
const M=ShanMap113,W=ShanWorld113,R=ShanRule113,T=ShanTime113,B=ShanBattle113;
const {sites,nations}=M;
const $=sel=>root.querySelector(sel);
const esc=v=>String(v??'').replace(/[&<>"']/g,k=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[k]));
const btn=(id,name,cl='',off=false)=>`<button type="button" class="sm-btn ${cl}" data-sm="${id}" ${off?'disabled':''}>${name}</button>`;
const join=(list,fn)=>list.map(fn).join('');
const amount=n=>n>0?'+'+n:String(n);
const money=n=>Number(n||0).toLocaleString('zh-CN');
const img=(src,alt='')=>`<img alt="${esc(alt)}" draggable="false" src="${esc(src)}">`;
const qArt=i=>img('ink/puppet84-'+i+'.webp',i?'女警':'金克丝');
const picture=h=>{
 if(!h)return '';
 const path=getHeroPortrait(h);
 return /^portraits\/[-_a-zA-Z0-9.]+\.webp(\?[\w=-]+)?$/.test(path)?path:'';
};
function face(h){
 const src=picture(h);
 return `<span class="sm-face">${src?img(src):''}<b>${esc(h?.n?.[0]||'将')}</b></span>`;
}
const flag=i=>`<span class="sm-flag" style="--dye:${nations[i]?.color||'#c9c2a4'}">${nations[i]?.short||'义'}</span>`;
let owner,user,heroes,slot,selected,mode='',layer='',map=null,timer=0,locker=false,accountChanged=false;
let config={},target=-1,amountSent=1,picked=0,echo=-1,field='home',tab=0,search='',page=0;
const newBook=()=>({rev:0,slots:[null,null,null],last:0,cards:[0,1],medals:{},seals:0});
const book=()=>PROFILE.shan113||newBook(),camp=()=>book().slots[slot],state=()=>camp().lines[camp().active];
window.Credit89?.watch?.('shan',()=>{
 if(!root.open||!['game','battle'].includes(field))return null;
 if(accountChanged||owner!==PROFILE||user!==window.__WSS_CURRENT_USER||!camp()||state().ended)return '';
 return ['summary','overwrite','rules'].includes(layer)?'':'shan'
});
function notice(text){
 const tip=$('.sm-toast');if(!tip)return;
 tip.textContent=text;tip.hidden=false;clearTimeout(timer);timer=setTimeout(()=>{tip.hidden=true},3400);
}
function denied(){throw Error('存档已在别处变化，请刷新后再继续。此次操作未写入')}
window.addEventListener('storage',e=>{
 if(!root.open||e.key!=='wanshisha_profile_v3')return;
 accountChanged=true;notice('另一页面更改了存档，请刷新后继续');
});
// 主模式扣费、功业入账、剧情线及战斗进度始终在同一次持久化中提交。
function commit(action){
 if(locker)return;
 locker=true;
 try{
  if(accountChanged||owner!==PROFILE||user!==window.__WSS_CURRENT_USER||!Credit89.check())denied();
  const disk=JSON.parse(localStorage.getItem('wanshisha_profile_v3')||'{}');
  if((disk.shan113?.rev||0)!==book().rev)denied();
  const draft=structuredClone(book()),c=draft.slots[slot],patch={shan113:draft};
  const output=action(c?.lines[c.active],c,draft,patch);
  draft.rev++;draft.last=slot;
  for(const k of ['yuanbao','reputation','reputationTotalEarned','bag']){
   if(k in patch&&JSON.stringify(PROFILE[k]??0)!==JSON.stringify(disk[k]??0))denied();
  }
  if(!W81.persist(patch,true))throw Error('保存失败，请检查空间与账号。此次操作未生效');
  if(Object.keys(patch).length>1){
   updateTopHud();window.Orders86?.paint();window.refreshBag891?.();
  }
  return output;
 }finally{locker=false}
}
function award(patch,a){
 if(!a.gold)return;
 patch.yuanbao=PROFILE.yuanbao+a.gold;
 patch.reputation=(PROFILE.reputation||0)+a.rep;
 patch.reputationTotalEarned=(PROFILE.reputationTotalEarned||0)+a.rep;
 Seals86.give(a.pick,a.swap,patch);
}
function rewardText(g,r,p,w){return `${g} 元宝 · ${r} 声望${p?' · 点将卡 '+p+' 张':''}${w?' · 换将卡 '+w+' 张':''}`}
function wallet(){return `<span class="sm-wallet">主档　<b>${money(PROFILE.yuanbao)}</b> 元宝　<b>${Seals86.qty(0)}</b> 点将卡</span>`}
function pageBase(html,name){
 map?.destroy();map=null;layer='';field=name;
 root.innerHTML=`<div class="sm-page sm-${name}">${html}</div><div class="sm-shade" hidden></div><div class="sm-toast" role="status" hidden></div>`;
}
function panel(key,title,content,footer='',wide=false,lock=false){
 $('.sm-toast').hidden=true;
 const el=$('.sm-shade'),scroll=layer===key?$('.sm-content')?.scrollTop||0:0;
 layer=key;el.hidden=false;
 el.innerHTML=`<section class="sm-pane ${wide?'sm-wide':''}" role="dialog" aria-label="${title}"><div class="sm-cap"><strong>${title}</strong>${lock?'':btn('dismiss','关闭 ×','sm-plain')}</div><div class="sm-content">${content}</div>${footer?`<div class="sm-foot">${footer}</div>`:''}</section>`;
 const confirm=el.querySelector('[data-sm^="pay:"],[data-sm="overwrite"],[data-sm="resetRace"]');
 if(key==='summary'){const b=el.querySelector('[data-sm="continue"]');b.disabled=true;setTimeout(()=>{b.disabled=false},360)}
 if(confirm)setTimeout(()=>{if(root.contains(confirm))confirm.disabled=false},420);
 $('.sm-page').inert=true;$('.sm-content').scrollTop=scroll;
}
function dismiss(){
 if(layer==='event')return;
 layer='';$('.sm-page').inert=false;$('.sm-shade').hidden=true;$('.sm-shade').replaceChildren();
}
function leave(){map?.destroy();map=null;root.close();root.replaceChildren();clearTimeout(timer);owner=heroes=null;gate.focus({preventScroll:true})}
function home(){
 const rows=book().slots.slice(0,3),has=rows.some(Boolean);
 slot=book().last;
 pageBase(`<div class="sm-head">${btn('leave','‹ 大厅','sm-plain')}${wallet()}${btn('help','玩法','sm-plain')}</div>
 <div class="sm-land">
 <div class="sm-print"><small>万 史 杀　·　千 将 纪</small><h1>万史山河</h1><em>双线改史　◆　九州逐鹿</em></div>
 <figure class="sm-left">${qArt(0)}<figcaption><b>金克丝</b>　要是同时打两场仗呢？</figcaption></figure>
 <figure class="sm-right">${qArt(1)}<figcaption><b>女警</b>　留下一段历史，另一段归我。</figcaption></figure>
 </div>
 <div class="sm-books"><div class="sm-kicker"><b>山河战册</b>${btn('race','八季定局 · 周挑战','sm-week')}<span>将牌 ${book().cards.length} / ${T.tactics.length}</span></div>
 <div class="sm-three">${join(rows,(c,i)=>{
  const s=c?.lines[c.active],title=c?R.scenarios[s.scenario][0]:'新启战役';
  const sub=c?`${nations[s.player].name} · ${R.date(s)} · ${R.ours(s).length} 城`:['三城起家 · 推荐初游','孤城精兵 · 逆境突围','九国满图 · 强邻环伺'][i];
  const action=c?(s.ended?'回顾':s.battle?'续战':'续写'):'开卷';
  return `<div class="sm-book ${has?book().last===i?'sm-mark':'':i===0?'sm-mark':''}" style="background-image:linear-gradient(90deg,#061926ef,#0e1d2ca0 70%,#0c1c2b50),url(ink/${R.scenarios[s?.scenario??i][2]}.webp)">${btn((c?'load:':'setup:')+i,`<span><small>卷${'壹贰叁'[i]}　${c?R.ranks[s.difficulty]:R.scenarios[i][0]}</small><strong>${title}</strong><i>${sub}</i></span><b>${action} 〉</b>`,'sm-open')}${c?btn('setup:'+i,'重开','sm-reset'):''}</div>`;
 })}</div></div>`,'home');
 document.querySelectorAll('#shan113 .sm-book .sm-open').forEach(el=>{
  el.style.setProperty('background-image',el.parentElement.style.backgroundImage,'important');
  el.style.setProperty('background-size','cover','important');
  el.style.setProperty('background-position','center','important');
  el.style.setProperty('color','#fff6d4','important');
  el.style.setProperty('box-shadow','none','important');
 });
}

function raceInfo(){
 const b=book(),c=b.slots[3],s=c?.lines[c.active],w=T.week();
 const best=b.records?.[w.id],current=s&&!s.ended;
 panel('race','八季定局 · '+w.label,`<div class="sm-art sm-war"><strong>${nations[w.player].name} · ${R.scenarios[w.scenario][0]} · 逐鹿难度</strong></div>
 ${row('另一段历史会反攻','两卷中仅在放弃的一卷被你攻下、且最终未能带走的城，合卷时增加 8 兵、1 级城防。是守住这一线，还是借城留下裂隙？')}
 ${row('八季后以版图计分','每城 100 分，州都另加 100。每化解一处裂隙加 80，每级国策加 15，每份生效和约加 50。覆灭为零分。')}
 ${row('本周个人最佳 · '+(best?.score??'尚无')+' 分',best?best.track.map(t=>t.score).join(' → '):'每周一按本地日期轮换。同周开局一致，挑战禁用军需。')}
 ${row(b.medals['race-'+w.id]?'本周已达成':'首次达到 1400 分','300 元宝 · 60 声望 · 点将卡 1 张。旧战局跨周仍能完成，重开会覆盖原挑战。')}
 ${s?row((s.race.id!==w.id?'往期':'本周')+' · '+nations[s.player].name+' · '+s.race.track.length+'/8 季',s.ended?'已结束 · '+T.points(s)+' 分':'挑战进行中，战况已保存'):''}`,btn('raceStart',current?'重开本周':'挑战本周',current?'':'sm-gold')+(s?btn('load:3',current?'继续挑战':'回顾','sm-gold'):''),true);
}
function raceStart(){
 const w=T.week();slot=3;
 commit((_,c,b)=>{b.slots[slot]=T.race(R.fresh(w.player,w.scenario,1,w.seed,heroes),w.id)});
 enter();
}
function raceStatus(s){
 if(!s.race)return '';
 const k=s.race.track.length,best=book().records?.[s.race.id]?.track[k-1];
 return `八季定局 · ${k}/8 季　${T.points(s)} 分${best?'　同期最佳 '+best.score:''}`;
}
function comboText(c){
 const link=T.pairBonus(c);
 return link?link.join(' · '):'两卷打出不同将牌，合卷触发合技';
}
function linkHelp(){
 const c=camp(),v=c.lines.map((s,i)=>T.lines[i][0]+' · '+(T.tactics[s.card]?.[0]||'未出牌'));
 return `<div class="sm-link"><b>${v.join('　×　')}</b><span>${comboText(c)}</span></div>`;
}

function setup(){
 const {player,scenario,difficulty}=config,n=nations[player];
 panel('setup','开卷 · 选择你要改写的天下',`<div class="sm-three">${join(R.scenarios,([name,_,src],i)=>btn('scenario:'+i,`<span style="background-image:linear-gradient(0deg,#05151fed,transparent),url(ink/${src}.webp)">${name}</span>`,'sm-scene '+(i===scenario?'picked':'')))}</div>
 <p class="sm-desc">${R.scenarios[scenario][1]}</p>
 <div class="sm-three">${join(nations,(a,i)=>btn('country:'+i,`${flag(i)}<span>${a.name}<small>${a.ruler} · ${sites[i*7].name}</small></span>`,'sm-nation '+(player===i?'picked':'')))}</div>
 <div class="sm-trait"><b>${n.name} · ${W.traits[player][0]}</b>　${W.traits[player][1]}</div>
 <div class="sm-filters">${join(R.ranks,(name,i)=>btn('rank:'+i,name,difficulty===i?'picked':''))}</div>
 <p class="sm-desc">${['敌军进兵较缓，适合熟悉双线。','势力竞逐，各自扩张，留意边境。','敌军更善于征募与攻伐，需协调多条战线。'][difficulty]} 胜利需六座州都和三十二城。</p>`,
 btn('create',`执掌${n.name} · 从${n.land}起兵`,'sm-gold'),true);
}
function help(){
 panel('help','两卷同源 · 只留一史',`<div class="sm-intro">${qArt(0)}<p><b>第一季试一试</b><br>在绯火卷点「攻城」，挑兵少的邻城。切青策卷从同一起点出发，建市集或研究兵法。点「合卷」比较两条历史，决定留下哪一卷。</p>${qArt(1)}</div>
 <div class="sm-list">${join([
 ['转动舆图','拖动平移，捏合或滚轮缩放。旗号是国家，数字为驻军，城楼较大者是州都。每 1 兵代表百人。点选敌城可从相邻己城进攻。'],
 ['军令与粮草','攻城、调兵、建设、招募、研究或签约各费一令。当季新占或劝降的城池要到下季才可攻城，仍可建设和调兵。每五兵每季耗一粮。缺粮停补、损兵，留十二粮救急。'],
 ['先围后攻','相邻友城每有一座驻军达 10 兵，守军获得 6% 联防，最高 18%。先断外围据点再攻州都。九国特性可在户部查看。'],
 ['两线互不覆盖','可自由来回、分别出牌。无需打满两卷，可直接合卷。敌军只在合卷时行动。攻城中途可退出续战。'],
 ['借城有价','可以截取另一线新占且守住的一城，或一项新科技。借城只留至多 12 兵。两季后敌军行动后检查裂隙，守军达标会损失所需兵力的三分之一，获 90 银、60 粮。否则城归中立。'],
 ['将府与将牌','主模式武将可免费任职。统帅决定攻城专精，军师节省研究费用，太守补充税银。每卷每季可打一张战略将牌，收集进度三本战册共用。'],
 ['三路攻城','枪克骑、骑克弓、弓克枪。每阵争取赢下两路，五阵三胜。可以挑选锦囊、按地形调队，也可托管。守城由驻军自动迎战。'],
 ['胜负与存档','合卷后同时握有六座州都和三十二城即定鼎，仍可统一六十三城。最后一城失守则终局。每次下令即保存，主档奖励只按保留的历史结算。']
 ],([a,b])=>`<section><b>${a}</b><p>${b}</p></section>`)}</div>`,btn('dismiss','明白了','sm-gold'),true);
}


function enter(){
 const s=state();selected=s.focus>=0?s.focus:s.player*7;target=-1;mode='';
 if(s.battle){battleView();return}
 // 两卷切换、战后返回及合卷时保留地形层，避免反复生成整张舆图。
 if(map){
  $('.sm-battle')?.remove();$('.sm-game').hidden=false;field='game';
  layer='';dismiss();$('.sm-side').scrollTop=0;
 }else{
 pageBase(`<div class="sm-top"></div><div class="sm-mid"><div class="sm-glass"><div class="sm-atlas"></div><div class="sm-tools">${btn('plus','＋')}${btn('minus','−')}${btn('fit','全图')}${btn('locate','定位')}</div><div class="sm-prompt"></div></div><div class="sm-side"></div></div><div class="sm-nav"></div>`,'game');
 try{map=M.mount($('.sm-atlas'),mapOpts())}catch(e){
  console.error('[舆图]',e);home();notice('地图未能打开，进度已保留。请重新进入战册。');return
 }
 }
 paint();map.focus(selected);
 if(s.ended)endPanel();
 else if(s.edict!==null)eventPanel();
}
function mapOpts(){
 const s=state(),eligible=mode?R.targets(s,selected,mode==='attack'):[];
 return {cities:s.cities,player:s.player,selected,target,eligible,onPick:pickCity};
}
function pickCity(id){
 if(layer||field!=='game')return;
 if(mode&&mapOpts().eligible.includes(id)){selectTarget(id);return}
 if(mode&&id!==selected){notice('请选择高亮城池，或取消行军');return}
 selected=id;paint(true);
}
function prompt(s){
 const r=s.rifts?.[0];
 if(s.race&&!r&&!mode)return raceStatus(s);
 if(s.ended)return R.ours(s).length?'天下一统 · 六十三城':'国祚已尽';
 if(mode)return mode==='attack'?'攻打高亮邻城 · 可切换目标':'沿己方驿道调动 · 点高亮城池';
 if(r)return `裂隙 · ${sites[r.id].name}　${r.due-s.turn} 季后需 ${r.need} 兵`;
 if(s.turn===1){
  if(s.wins)return camp().active?'可合卷确定史线，结算战果':'切换青策卷，试另一种开局';
  return camp().active?'青策首建免令 · 试试城建或国策':'选攻城 → 选兵少的邻城 → 出征';
 }
 return s.orders?'目标 · 六座州都与三十二城':'军令已尽 · 换卷布局或合卷推进';
}
function paint(cityOnly=false){
 const s=state(),c=camp(),i=c.active,n=nations[s.player],own=R.ours(s);
 map.update(mapOpts());
 for(const node of root.querySelectorAll('[data-crack]'))delete node.dataset.crack;
 for(const r of s.rifts||[]){const city=$('[data-city="'+r.id+'"]');if(city)city.querySelector('.sm113-face').dataset.crack='裂隙 · '+(r.due-s.turn)+' 季'}
 if(!cityOnly)$('.sm-top').innerHTML=btn('home','‹ 战册','sm-plain')+`<strong>${flag(s.player)}${n.name}<span> · ${R.date(s)}</span></strong>
 <div class="sm-sums">${btn('ledger',`军银 <b>${s.silver}</b>`)}${btn('ledger',`军粮 <b>${s.food}</b>`,s.food<30?'bad':'')}${btn('ledger',`军令 <b>${s.orders}</b>`)}</div>`+btn('help','规则','sm-plain');
 $('.sm-prompt').innerHTML=btn(s.rifts?.length?'rifts':'help',prompt(s));
 if(!cityOnly)$('.sm-nav').innerHTML=join([['cities','城池'],['offices','将府'],['tech','国策'],['diplomacy','外交'],['cards','将牌'],['supply','军需'],['awards','功业'],['log','战报']],([key,label])=>btn(key,label,((key==='cards'&&s.card===-1)||(key==='diplomacy'&&s.offers?.length))&&!s.ended?'sm-dot':''))+btn(s.ended?'final':'merge',s.ended?'终章':'合卷 ›','sm-gold');
 const city=sites[selected],v=s.cities[selected],self=R.held(s,selected),foe=nations[v.owner];
 const sources=city.links.filter(j=>R.held(s,j)&&R.targets(s,j,true).includes(selected));
 $('.sm-side').innerHTML=`
 <div class="sm-lines">${join(T.lines,([name],k)=>btn('line:'+k,`${qArt(k)}<span>${name}卷<small>${c.lines[k].orders} 令 · ${R.ours(c.lines[k]).length} 城</small></span>`,i===k?'picked':''))}</div>
 <div class="sm-status"><span>${s.gift?'本卷特权已用':T.lines[i][1]}</span><b>${R.caps(s)} 都 · ${own.length} 城</b></div>
 <div class="sm-detail">
 <div class="sm-site">${flag(v.owner)}<strong>${city.name}</strong><span>${selected%7===0?'州都 · ':''}${city.terrain}</span><b>${v.troops} 兵</b></div>
 ${mode?marchPane(s):`<div class="sm-attrs">${join(Object.entries(R.buildings),([k,a])=>`<span>${a[0]} <b>${v[k]}</b></span>`)}</div>
 ${self?`<div class="sm-actions">${btn('attack','攻城','sm-ruby',s.ended||!R.targets(s,selected,true).length)}${btn('send','调兵','',s.ended||!R.targets(s,selected,false).length)}${btn('build','城建','',s.ended)}${btn('recruit','募兵','',s.ended||v.troops>=99)}</div>
 <div class="sm-minor">守城 +${Math.round((W.defense(s,selected)-1)*100)}%　·　${v.joined===s.turn?'整备中 · 下季可攻城':R.front(s,selected)?'前线要地':'内陆腹地'}</div>`:
 `<div class="sm-minor">${foe?.name||'中立义军'}　·　${s.pacts[v.owner]?'通商中，余 '+s.pacts[v.owner]+' 季':sources.length?'可从邻城出击':city.links.some(j=>R.held(s,j))?'邻城整备中':'与我方尚未接壤'}</div>
 ${btn('invade','选择出兵城池','sm-ruby',s.ended||!!s.pacts[v.owner]||!sources.length)}`}`}
 </div>${btn('cards',linkHelp(),'sm-res')}${btn('log',esc(s.log[0]||'点选城池查看详情 · 本季无战报'),'sm-news')}`;
}
function beginMove(attack,id){
 const list=R.targets(state(),selected,attack);
 if(!list.length)return notice(attack?'没有相邻可攻城池':'没有可达的己城');
 if(state().cities[selected].troops<2)return notice('驻军仅剩一兵，请先募兵或调援');
 mode=attack?'attack':'send';
 const best=list.sort((a,b)=>state().cities[a].troops-state().cities[b].troops)[0];selectTarget(id??best);
}
function selectTarget(id){
 target=id;
 const s=state(),m=R.march(s,selected,id,1),available=Math.floor(s.food/m.rate);
 amountSent=Math.max(1,Math.min(m.max,available,Math.ceil(m.attack?Math.max(6,s.cities[id].troops*1.7):m.max/2)));
 paint();
}
function marchPane(s){
 const a=mode==='attack',list=R.targets(s,selected,a),m=R.march(s,selected,target,amountSent);
 const free=a&&T.free(camp(),0);
 return `<select aria-label="目标城池" class="sm-dest">${join(list,j=>`<option value="${j}" ${j===target?'selected':''}>${a?'攻':'援'} · ${sites[j].name}　${s.cities[j].troops} 兵 · 防 ${s.cities[j].wall} · 援 +${W.support(s,j)}%</option>`)}</select>
 <div class="sm-slide"><b>派 ${amountSent} 兵</b><span>耗 ${m.food} 粮 · ${free?0:1} 令</span></div>
 <input aria-label="派遣兵力" type="range" min="1" max="${m.max}" value="${amountSent}">
 <div class="sm-pair">${btn('cancelMove','取消')}${btn('march',a?'出征':'调动','sm-gold',m.food>s.food||(!s.orders&&!free))}</div>`;
}
function battleView(){
 const data=state().battle.data;
 if(map){
  $('.sm-game').hidden=true;field='battle';layer='';
  $('.sm-toast').hidden=true;
  if(!$('.sm-battle'))$('.sm-game').insertAdjacentHTML('afterend','<div class="sm-page sm-battle"><div class="sm-field"></div></div>');
  else $('.sm-battle').innerHTML='<div class="sm-field"></div>';
 }else pageBase('<div class="sm-field"></div>','battle');
 B.view($('.sm-field'),data,choice=>safe(()=>{
  if(choice==='exit')return home();
  if(field!=='battle'||state().battle?.data!==data)return;
  const result=commit(s=>R.fight(s,choice));
  if(!result)return battleView();
  enter();playSfx(result.win?'heal':'hit');
  panel('battleResult',result.win?'城头易帜':'鸣金收兵',`<div class="sm-art sm-war"><strong>${esc(result.text)}</strong></div><p class="sm-desc">战况已记入${T.lines[camp().active][0]}卷。合卷保留这条历史后才结算主档战果。</p>`,btn('dismiss','收兵回营','sm-gold'));
 }));
}
const row=(title,desc='',right='')=>`<div class="sm-row"><div><b>${title}</b><p>${desc}</p></div>${right}</div>`;
const cityRows=(s,ids,command)=>join(ids,id=>{
 const t=sites[id],c=s.cities[id];
 return btn(command+':'+id,`${flag(c.owner)} <span>${t.name} · ${c.troops} 兵<small>${t.terrain} · 城防 ${c.wall} · ${id%7?'郡城':'州都'}</small></span>`,'sm-nation');
});
function development(research){
 const s=state(),city=s.cities[selected],free=T.free(camp(),1);
 const pairs=research?R.tech.map((a,i)=>[i,a]):Object.entries(R.buildings);
 panel(research?'tech':'build',research?'国策 · 六部研习':sites[selected].name+' · 营建',`<p class="sm-desc">${s.silver} 银 · ${s.orders} 令　${free?'本次免令':'每项消耗 1 令'}${research?'　军师减费 '+R.bonuses(s,heroes).discount+'%':''}</p>`+
 join(pairs,([k,[title,desc]])=>{
  const level=research?s.tech[k]:city[k],v=R.cost(s,k,heroes,selected).silver;
  return row(title+'　'+level+' / 3',desc,btn('upgrade:'+k,level>=3?'已满级':v+' 银',level>=3?'':'sm-gold',s.ended||level>=3||s.silver<v||(!s.orders&&!free)));
 }));
}
function officers(){
 const s=state();
 panel('offices','将府 · 主档点将',`<p class="sm-desc">可用武将 ${heroes.size} 位。当前史线可随时换将，任命在职武将将对调两人的职位。</p>`+join(R.posts,(p,i)=>{
  const h=R.officer(s,i,heroes),v=R.power(h,i);
  return row(`${p}　${esc(h?.n||'空缺')} · ${R.role(h)}`,['出征战力 +'+v+'%','研究花费 −'+v*2+'%','每季军银 +'+v*2][i],face(h)+btn('post:'+i,'换将','',s.ended));
 })+`<p class="sm-desc">统帅专精　猛将领骑、军师领弓、守将领枪，专精一路战力 +22%。都督全路 +8%。</p>`);
}
function roster(){
 const s=state(),pool=[...heroes.values()].filter(h=>(h.n+h.t+R.role(h)+h.id).includes(search)).sort((a,b)=>R.power(b,tab)-R.power(a,tab));
 const bonus=h=>['战力 +','减费 ','季银 +'][tab]+R.power(h,tab)*(tab?2:1)+(tab===2?'':'%');
 const list=join(pool.slice(page*12,page*12+12),h=>btn('appoint:'+h.id,`${face(h)}<span>${esc(h.n)}<small>${R.role(h)} · ${bonus(h)}</small></span>`,'sm-nation',s.officers[tab]===h.id));
 $('.sm-roster').innerHTML=`<div class="sm-three">${list||'没有匹配的武将'}</div><div class="sm-filters">${btn('prev','上一页','',!page)}<span>${page+1} / ${Math.max(1,Math.ceil(pool.length/12))}</span>${btn('more','下一页','',(page+1)*12>=pool.length)}</div>`;
}
function diplomacy(){
 const s=state();
 panel('diplomacy','外交 · 九州盟约',`<p class="sm-desc">缔约耗一令与所列军银，四季互不攻伐，每季增收 10 银。边境、强弱与对方求和会影响报价。</p>`+
 join(nations,(n,i)=>{
  const a=W.relations(s,i);
  return row(`${flag(i)} ${n.name}　${a.attitude}`,`${a.cities} 城 · ${a.troops} 兵　${a.offer?'使节来访，愿折价议和':a.turns?'通商剩 '+a.turns+' 季':n.ruler}`,a.price?btn('pact:'+i,'缔约 '+a.price+' 银','',s.ended||a.price>s.silver||!s.orders):'');
 }));
}
function cards(){
 const s=state(),unlocked=book().cards;
 panel('cards','将牌 · 跨卷传承',linkHelp()+'<details><summary>合技规则 · 查看配对</summary><p>杀、南蛮入侵、万箭齐发、借刀杀人为攻牌，其他为辅牌。两卷各出一张不同的牌，合卷后自动生效。攻辅搭配下季多 1 令，双攻削减所有接壤敌城 3 兵，双辅降低新旧裂隙下次镇守门槛 6 兵，最低 10。</p></details>'+ `<p class="sm-desc">当前选择 ${sites[selected].name}　·　每卷每季限一张　·　已收集 ${unlocked.length} / ${T.tactics.length}　·　已镇守裂隙 ${book().seals} 次</p><div class="sm-pair sm-cards">`+join(T.tactics,([name,type,desc,condition],i)=>{
  const known=unlocked.includes(i),why=T.aim(s,selected,i);
  return btn('card:'+i,`<strong>${name}</strong><b>${type}</b><p>${desc}</p><small>${!known?'未解锁 · '+condition:s.card===i?'本季已打出':s.card!==-1?'本季已用牌':why||'点击打出'}</small>`,known?'known':'',s.ended||!known||s.card!==-1||!!why);
 })+'</div>','',true);
}


function supply(){
 const s=state();if(s.race)return panel('racePay','八季定局',row('周挑战不开放军需调援','本周各次挑战采用相同开局。'+raceStatus(s)));
 panel('supply','军需 · 两卷同时生效',`${wallet()}<p class="sm-desc">每季只可调援一次，绯火、青策同时到账。点将驰援送到两卷各自的驻地，驻军上限 99。免费玩法不需要调援。</p>`+
 join(R.supplies,([name,desc],i)=>row(name,desc,btn('buy:'+i,s.supplied===s.turn?'已调援':i?'点将卡 1 张':'50 元宝','',s.ended||s.supplied===s.turn||(i?!Seals86.qty(0):PROFILE.yuanbao<50)))));
}
function buy(i){
 const p=R.supplies[i];
 panel('buy','确认使用主档资源',`<p class="sm-desc">${i?'消耗主档点将卡 1 张':'扣除主档 50 元宝'}，两卷各得${p[1]}。合卷和重开战役不会退还。</p>`+join(camp().lines,(s,k)=>row(T.lines[k][0]+'卷 · '+sites[s.focus].name,i?'驻军 '+s.cities[s.focus].troops+' → '+Math.min(99,s.cities[s.focus].troops+18):'军银 '+s.silver+' → '+Math.min(99999,s.silver+80)+'，军粮 '+s.food+' → '+Math.min(99999,s.food+80))),btn('pay:'+i,'确认调援','sm-gold',true)+btn('supply','取消'));
}
function pay(i){
 commit((s,c,b,patch)=>{
  if(s.race)throw Error('周挑战不开放调援');
  if(i===1){
   if(Seals86.qty(0)<1)throw Error('点将卡不足');
   const items={...PROFILE.bag.items};items[Seals86.id(0)]--;patch.bag={...PROFILE.bag,items};
  }else{
   if(PROFILE.yuanbao<50)throw Error('元宝不足');patch.yuanbao=PROFILE.yuanbao-50;
  }
  for(const v of c.lines)R.support(v,v.focus,i);
 });after('两卷军需均已送达');
}
function awards(){
 const s=state(),b=book(),daily=b.daily?.day===getTodayKey()?b.daily.count:0;
 panel('awards','功业 · '+R.scenarios[s.scenario][0],`${wallet()}<p class="sm-desc">每个剧本的每项功业仅发一次。合卷后自动到账，重开战役不重置。今日攻城奖三个剧本共用。</p>`+
 row('每日攻城　'+daily+'/3','每个有攻城胜利的保留卷发放 40 元宝、8 声望。')+
 join(R.milestones,([title,cond,check,...p],i)=>row(title+' · '+cond,rewardText(...p),`<strong>${b.medals[s.scenario+'-'+i]?'已到账':check(s)?'待合卷':'未完成'}</strong>`)));
}
function ledger(){
 const s=state(),v=R.income(s,heroes);
 panel('ledger','户部 · 下季收支预估',row(nations[s.player].name+' · '+W.traits[s.player][0],W.traits[s.player][1])+row('军银 '+amount(v.silver),`税银 ${v.tax}　通商 ${v.trade}　太守 ${v.stipend}`)+
 row('军粮 '+amount(v.food),`收成 ${v.harvest}　驻军消耗 ${v.upkeep}　${v.shortage?'将缺粮 '+v.shortage+'，请扩建农田':'库存充足'}`)+
 row('全军 '+v.troops+' · 预计补 '+v.growth+' 兵','各城基础补 1 兵，加兵营等级。有营城池再加军屯等级。缺粮会限制补员或损兵。')+
 row('军令 '+v.orders+' 道','基础三令，每三城加一令，最多加四令。军府每级再加一令。下季重置。')+'<p class="sm-desc">最终结果还受友军协定、敌军行动及裂隙影响，合卷时可预览。</p>');
}
function eventPanel(){
 const s=state(),i=s.edict;
 panel('event','时局 · '+R.events[i][0],`<div class="sm-art"><strong>${R.events[i][1]}</strong></div><p class="sm-desc">两卷可作不同决断，补兵送往${sites[s.focus].name}。库存 ${s.silver} 银、${s.food} 粮。</p>`+
 join(R.options(i),(o,j)=>row(o.label,join([['军银',o.silver],['军粮',o.food],['守兵',o.troops],['军令',o.orders]],([a,n])=>n?a+amount(n)+'　':''),btn('edict:'+j,'采纳','sm-gold',s.food+o.food<0||s.silver+o.silver<0))),btn('home','返回战册'),false,true);
}
function rifts(){
 const s=state();
 panel('rifts','裂隙 · 镇守倒计时',join(s.rifts,r=>row(sites[r.id].name+' · '+(r.due-s.turn)+' 季后',`需 ${r.need} 兵　现驻 ${s.cities[r.id].troops} 兵`,btn('focus:'+r.id,'定位')))+'<p class="sm-desc">到期时敌军会先行动。若仍有足够驻军，耗费需求的三分之一镇压裂隙，获 90 银与 60 粮。否则将失去此城。</p>');
}
// 只缓存同一份只读战册的预演，正式合卷仍按当前存档重算。
const previews=new WeakMap();
function merge(){
 const c=camp();
 if(!previews.has(c))previews.set(c,T.forecast(c,heroes));
 const pair=previews.get(c),opts=T.echoes(c,pair,picked),v=opts[echo];
 const s=pair[picked].s;
 panel('merge','合卷 · 选择写入正史的一卷',`<p class="sm-desc">下季预演已含敌军行动。两卷只能留一卷，军需与主档消费不退。${c.lines.some(x=>x.edict!==null)?'另一卷沿用本卷时局决断，亦可返回切换后另选。':''}</p>
 ${linkHelp(c)}<div class="sm-pair sm-compare">${join(pair,({s,news,won},j)=>btn('keep:'+j,`${qArt(j)}<strong>${T.lines[j][0]}卷</strong><b>${R.ours(s).length} 城　${R.caps(s)} 都</b><p>银 ${s.silver} · 粮 ${s.food} · 兵 ${W.income(s).troops}</p><p>本季夺城　${won.map(i=>sites[i].name).join('、')||'无'}</p><small>${s.race?'合卷前试算 '+T.points(s)+' 分 · ':''}国策 ${s.tech.reduce((a,b)=>a+b,0)} 级 · 和约 ${s.pacts.filter(x=>x>0).length} 份<br>${esc(news.filter(t=>t.includes('裂隙')||t.includes('·'+nations[s.player].short+'·')).slice(0,2).join('　')||'')}</small>`,picked===j?'picked':''))}</div>
 <div class="sm-filters sm-take">${btn('take:-1','不借史',echo<0?'picked':'')}${join(opts,(o,i)=>btn('take:'+i,o.label,echo===i?'picked':''))}</div>
 <p class="sm-desc">${v?`带回${v.city?'新城（至多留 12 兵）':'科技'}。${sites[v.id].name}会产生裂隙，两季后需 ${v.need} 兵，否则失城。`:opts.length?'选一项从另一卷带走，代价是两季后必须守住裂隙。':'另一卷独有的新城或科技可带回。不能借已失守的城或盟城。'}</p>
 ${s.race?`<p class="sm-desc">回潮预警 · ${pair[1-picked].won.filter(j=>!R.held(s,j)&&j!==v?.id).map(j=>sites[j].name).join("、")||"无"}</p>`:""}<details><summary>查看${T.lines[picked][0]}卷完整军报</summary>${report(pair[picked].news)}</details>`,
 btn('dismiss','再想想')+btn('bind',`${R.ours(s).length?'保留':'覆灭 · 保留'}${T.lines[picked][0]}卷 · 入${R.date(s)}`,'sm-gold'),true);
}
function report(news){return `<ol class="sm-log">${join(news,t=>`<li>${esc(t)}</li>`)||'<li>战幕初开，尚无军情。</li>'}</ol>`}
function finishSeason(){
 const {news,newCards,award:a,crowned}=commit((s,c,b,patch)=>{
  const result=T.bind(b,slot,picked,echo,heroes,getTodayKey());
  award(patch,result.award);return result;
 });
 const s=state();
 WssRoom.hit('shan');
 if(s.ended){enter();return endPanel(a)}
 enter();playSfx(a.gold?'heal':'era');
 panel('summary',crowned?'定鼎九州 · 可继续一统天下':R.date(s)+' · 季报',`${a.gold?row('主档已到账 · '+a.titles.join('、'),rewardText(a.gold,a.rep,a.pick,a.swap)):''}${newCards.length?row('新将牌 · '+newCards.join('、'),'战册共用，每季两卷各可出一张'):''}${s.race?row(raceStatus(s)):''}${report(news)}`,btn('continue',s.edict!==null?'决断时局':'返回舆图','sm-gold'),false,true);
}
function endPanel(a){
 const s=state(),victory=R.ours(s).length===63;
 panel('final',s.race?'八季定局 · '+T.points(s)+' 分':victory?'山河一统':'国祚已尽',`<div class="sm-art"><strong>${nations[s.player].name} · ${R.date(s)} · 攻城胜利 ${s.wins} 次</strong></div>${a?.gold?row('主档已到账',rewardText(a.gold,a.rep,a.pick,a.swap)):''}${s.race?row('逐季战果',s.race.track.map(t=>t.score).join(' → ')):''}<p class="sm-desc">战册已经封存。可回看舆图和战报，或另开新局。已收集的 ${book().cards.length} 张将牌保留。</p>`,btn('dismiss','回看舆图')+btn('home','战册','sm-gold'));
}
function resetMove(){mode='';target=-1}
function after(msg){
 resetMove();dismiss();paint();if(msg)notice(msg);
}
function safe(fn){try{fn()}catch(e){console.error('[万史山河]',e);notice(e.message||'未能执行，请重新打开战册')}}
function dispatch(key,arg){
 const i=Number(arg),s=field==='game'?state():null;
 switch(key){
 case 'leave':return leave();
 case 'home':return home();
 case 'dismiss':if(layer==='summary')return dispatch('continue');return dismiss();
 case 'help':return help();
 case 'race':return raceInfo();
 case 'raceStart':
  if(book().slots[3]&&!book().slots[3].base.ended)return panel('resetRace','确认重开周挑战',row('未完成的周局将被覆盖','三本普通战册均不受影响。'),btn('resetRace','确认重开','sm-ruby',true)+btn('race','取消'));
  return raceStart();
 case 'resetRace':return raceStart();
 case 'setup':slot=i;config={scenario:i,player:6,difficulty:0};return setup();
 case 'country':config.player=i;return setup();
 case 'scenario':config.scenario=i;return setup();
 case 'rank':config.difficulty=i;return setup();
 case 'create':
  if(camp())return panel('overwrite','重开战役',`<p class="sm-desc">将覆盖卷${'壹贰叁'[slot]}的两条史线。已入账的奖励和将牌保留，无法还原原战役。</p>`,btn('overwrite','确认重开','sm-ruby',true)+btn('dismiss','取消'));
  return dispatch('overwrite');
 case 'overwrite':
  commit((_,c,b)=>{b.slots[slot]=T.split(R.fresh(config.player,config.scenario,config.difficulty,Date.now()>>>0,heroes))});enter();playSfx('era');return;
 case 'load':slot=i;return enter();
 case 'line':
  if(camp().active===i||s.ended)return;
  commit((_,c)=>{c.active=i});enter();return;
 case 'plus':return map.zoom(1.27);
 case 'minus':return map.zoom(1/1.27);
 case 'fit':return map.fit();
 case 'locate':return map.focus(selected);
 case 'focus':selected=i;after();return map.focus(i);
 case 'cities':return panel('cities','城池 · '+R.ours(s).length+' / 63',`<div class="sm-three">${cityRows(s,R.ours(s).map(t=>t.id),'focus')}</div>`,'',true);
 case 'log':return panel('log','战报 · '+T.lines[camp().active][0]+'卷',report(s.log));
 case 'ledger':return ledger();
 case 'rifts':return rifts();
 case 'cards':return cards();
 case 'card':commit(v=>T.use(v,selected,i,book().cards));return after('打出「'+T.tactics[i][0]+'」');
 case 'offices':return officers();
 case 'post':tab=i;search='';page=0;panel('post','任命'+R.posts[i],'<input class="sm-search" type="search" placeholder="搜索姓名、称号、编号或专精"><div class="sm-roster"></div>',btn('offices','返回将府'),true);return roster();
 case 'prev':case 'more':page+=key==='prev'?-1:1;roster();$('.sm-content').scrollTop=0;return;
 case 'appoint':commit(v=>R.assign(v,tab,i,heroes));paint();return officers();
 case 'build':case 'tech':return development(key==='tech');
 case 'upgrade':{
  const research=layer==='tech',id=research&&!R.held(s,selected)?s.focus:selected;
  const msg=commit((v,c)=>T.withGift(c,1,()=>R.develop(v,id,research?i:arg,heroes)));
  WssRoom.hit('shan');resetMove();paint();development(research);return notice(msg);
 }
 case 'diplomacy':return diplomacy();
 case 'pact':commit(v=>R.exchange(v,i));resetMove();paint();return diplomacy();
 case 'recruit':return panel('recruit',sites[selected].name+' · 募兵',row('增募 '+Math.min(s.player===7?15:12,99-s.cities[selected].troops)+' 兵','耗 35 银、22 粮、1 令。城内最多驻军 99。'),btn('levy','确认招募','sm-gold'));
 case 'levy':return after(commit(v=>R.develop(v,selected,'levy',heroes)));
 case 'attack':case 'send':return beginMove(key==='attack');
 case 'invade':return panel('invade','从哪座城出兵？',`<div class="sm-pair">${cityRows(s,sites[selected].links.filter(j=>R.targets(s,j,true).includes(selected)),'source')}</div>`);
 case 'source':{const dest=selected;selected=i;after();map.focus(i);return beginMove(true,dest)}
 case 'cancelMove':return after();
 case 'march':
  commit((v,c)=>T.withGift(c,mode==='attack'?0:-1,()=>R.move(v,selected,target,amountSent,heroes,picture)));
  WssRoom.hit('shan');
  if(state().battle)return battleView();
  selected=target;after('援军已抵达');return map.focus(selected);
 case 'supply':return supply();
 case 'buy':return buy(i);
 case 'pay':return pay(i);
 case 'awards':return awards();
 case 'merge':
  if(camp().answer==null&&camp().lines.some(v=>v.edict!==null)){
   const j=camp().lines.findIndex(v=>v.edict!==null);
   return panel('pending','尚有一卷待决',row('请先决定'+T.lines[j][0]+'卷时局','两条史线可采取不同决策。'),btn('line:'+j,'去决断','sm-gold'));
  }
  picked=camp().active;echo=-1;return merge();
 case 'keep':picked=i;echo=-1;return merge();
 case 'take':echo=i;return merge();
 case 'bind':return finishSeason();
 case 'continue':dismiss();if(s.edict!==null)eventPanel();return;
 case 'edict':commit((v,c)=>{R.resolve(v,i);c.answer=i});layer='';return after('政令已施行');
 case 'final':return endPanel();
 }
}
gate.addEventListener('click',e=>{
 e.stopPropagation();if(root.open)return;
 owner=PROFILE;user=window.__WSS_CURRENT_USER;accountChanged=false;
 const unlocked=new Set(PROFILE.unlockedIds);
 heroes=new Map(ALL_HEROES.filter(h=>unlocked.has(h.id)&&!HeroPrison.banned(h.id)).map(h=>[h.id,h]));
 home();root.showModal();
});
// 界面切换后，重复触摸不能落到同一位置的下一道军令或结算按钮上。
let recent;
root.addEventListener('click',e=>{
 const button=e.target.closest('button');
 if(!e.detail||!button||button.closest('.sm-tools,.sm-atlas'))return;
 const again=recent&&(e.detail>1||e.timeStamp-recent.t<310)&&Math.hypot(e.clientX-recent.x,e.clientY-recent.y)<16;
 recent={x:e.clientX,y:e.clientY,t:e.timeStamp};
 if(again){e.preventDefault();e.stopImmediatePropagation()}
},true);
root.addEventListener('click',e=>{
 const b=e.target.closest('[data-sm]');if(!b||b.disabled||!root.contains(b))return;
 e.stopPropagation();safe(()=>dispatch(...b.dataset.sm.split(':')));
});
root.addEventListener('input',e=>{
 if(e.target.matches('.sm-search')){search=e.target.value.trim();page=0;roster()}
 if(!e.target.matches('.sm-side input[type=range]'))return;
 const s=state();amountSent=+e.target.value;
 const m=R.march(s,selected,target,amountSent),orders=m.attack&&T.free(camp(),0)?0:1;
 $('.sm-slide').innerHTML=`<b>派 ${amountSent} 兵</b><span>耗 ${m.food} 粮 · ${orders} 令</span>`;
 $('[data-sm=march]').disabled=s.food<m.food||s.orders<orders;
});
root.addEventListener('change',e=>{if(e.target.matches('.sm-dest'))selectTarget(+e.target.value)});
root.addEventListener('cancel',e=>{
 e.preventDefault();if(layer==='event')return home();
 if(layer)return dispatch('dismiss');
 if(field==='home')return leave();
 if(field==='game'&&mode)return after();
 home();
});
root.addEventListener('error',e=>{if(e.target.closest?.('.sm-face'))e.target.remove()},true);

})();
