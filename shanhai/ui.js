/* 山海劫 · Shadow DOM 隔离主界面。宿主版用当前 PROFILE，独立版使用独立存档。 */
'use strict';
(function(S){
const A=new URL('.',document.currentScript.src).href,standalone=document.body.hasAttribute('data-solo');
const {heroes,cards,items,relics,seas,foes,events,trials,chants,duo,talents,modes,winds}=S;
const dlg=document.createElement('dialog');dlg.id='seaGate';dlg.setAttribute('aria-label','山海劫 · 万界狂想曲');document.body.append(dlg);
const host=document.createElement('div');dlg.append(host);
const root=host.attachShadow({mode:'open'});root.innerHTML=(window.WssLetter?.shadow||'')+'<link rel="stylesheet" href="' +A+'sea.css?v=125"><main></main><div id="toast" role="status"></div>';
const main=root.querySelector('main'),$=q=>root.querySelector(q),$$=q=>Array.from(root.querySelectorAll(q));
const esc=x=>String(x??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const btn=(action,body,cl='',disabled=false,title='')=>'<button type="button" class="'+cl+'" data-a="'+action+'" '+(disabled?'disabled ':'')+(title?'title="'+esc(title)+'" aria-label="'+esc(title)+'"':'')+'>'+body+'</button>';
const tag=(s,cl='')=>'<span class="tag '+cl+'">'+s+'</span>';
const row=(...s)=>'<div class="row">'+s.join('')+'</div>';
const head=(small,title,sub='')=>'<div class="heading"><small>'+small+'</small><h2>'+title+'</h2>'+(sub?'<p>'+sub+'</p>':'')+'</div>';
const image=id=>'url("'+A+'art/'+id+'.webp")';
const art=(id,n,k,cl='')=>'<i aria-hidden="true" class="art '+cl+'" style="background-image:url(&quot;'+A+'art/'+id+'.webp&quot;);background-size:'+(100*k)+'% '+(100*k)+'%;background-position:'+(n%k/(k-1)*100)+'% '+(Math.floor(n/k)/(k-1)*100)+'%"></i>';
const obj=(id,cl='')=>art('treasure'+Math.floor(id/16),id%16,4,'obj '+cl);
const pic=id=>id>=192?obj(92+id-192,'pic'):art('card'+Math.floor(id/16),id%16,4,'pic');
const crew=id=>art('crew'+(1+Math.floor(id/4)),id%4,2,'sprite');
const monster=id=>art('foe'+Math.floor(id/4),id%4,2,'sprite');
const customs=[null,null];
const companion=(i,attack=false)=>customs[i]?'<i class="mate custom" style="background-image:url('+customs[i]+')"></i>':'<i class="mate m'+i+(attack?' shot':'')+'" aria-hidden="true"></i>';
const pair=(i,active=false)=>'<span class="mateBox">'+companion(i,active)+'</span>';
let owner,bk,r,view='home',modal='',tab='cards',query='',page=0,filter=-1,focused=null,selected=-1,craft='',ix=-1,iy=-1,chartPage=0,toastTimer,lock=false,voice,booted=false;
const cfg={mode:0,diff:1,hero:0,sail:0,trial:0,memoryMode:0,memoryId:0,seed:0};
const seed=()=>Math.floor(Math.random()*899999)+100000;
const key='shanhai_standalone_v1';
if(!standalone)window.Credit89?.watch?.('sea',()=>{
 if(!dlg.open||view!=='run'||!r)return null;
 return owner===PROFILE&&r.screen!=='result'&&!['settings','help','guide','history','confirm','abandon','partners','charts','rules','log'].includes(modal)?'sea':''
});
function tell(msg){const el=$('#toast');el.textContent=msg;el.classList.add('shown');clearTimeout(toastTimer);toastTimer=setTimeout(()=>el.classList.remove('shown'),2600)}
function writable(){
 return standalone||owner===PROFILE&&window.__wssCanWrite81?.()!==false&&!(typeof Credit89!=='undefined'&&Credit89.stale)
}
function save(){
 if(!writable()){tell('账号已切换，已停止写入，请重新进入。');return false}
 try{
  if(standalone)localStorage.setItem(key,JSON.stringify(bk));
  else{PROFILE.shanhai=bk;saveProfile()}
  return true
 }catch(err){tell('存档未能写入，请检查可用空间。');return false}
}
function open(){
 if(dlg.open)return;
 owner=standalone?null:PROFILE;let stored;
 try{stored=standalone?JSON.parse(localStorage.getItem(key)):owner.shanhai}catch{}
 bk=Object.assign(S.book(),stored||{});r=bk.run;
 cfg.seed=seed();cfg.hero=r?.hero||0;view='home';modal='';selected=-1;
 if(!standalone&&typeof ALL_HEROES!=='undefined'){
  const h=ALL_HEROES.find(x=>x.id===owner.showcaseHeroId&&owner.unlockedIds.includes(x.id));
  if(h){cfg.sail=Math.abs(+h.id||0)%6;cfg.flagName=h.n}
 }
 dlg.showModal();render();booted=true
}
function launch(){
 const receipt=bk.memories[cfg.memoryId];
 r=bk.run=S.newRun({...cfg,memory:cfg.memoryMode?receipt?.list:null});
 view='run';selected=-1;modal='';S.record(bk,r);save();render()
}
function tone(kind){
 if(!bk.options.sound||window.__WSS_MUTE===true)return;
 try{
  voice=voice||new AudioContext();if(voice.state==='suspended')voice.resume();
  const t=voice.currentTime,o=voice.createOscillator(),g=voice.createGain(),h=kind==='attack',big=kind==='win';
  o.type=h?'triangle':'sine';o.frequency.setValueAtTime(h?350:big?390:490,t);o.frequency.exponentialRampToValueAtTime(h?55:big?840:350,t+(big?.26:.08));
  g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(h?.08:.035,t+.008);g.gain.exponentialRampToValueAtTime(.0001,t+(big?.45:.14));o.connect(g).connect(voice.destination);o.start(t);o.stop(t+.5)
 }catch{}
}
function command(a,i,j){
 if(!writable()){tell('账号状态有变化，请退出并重进。');return}
 const old=r.b,screen=r.screen;
 if(!S.act(r,a,i,j)){tell('当前条件不满足');return}
 if(a==='target'){save();render();return}
 if(a!=='discard')modal='';
 const paid=S.record(bk,r);
 if(!standalone&&paid)owner.yuanbao+=paid;
 save();selected=-1;render();
 if(r.screen==='fight'&&old&&bk.options.fx)animate(old.fx,a);
 if(screen==='fight'&&r.screen==='loot')tone('win');else tone(a==='play'||a==='assist'?'attack':'tap')
}
function card(c,action='',cl='',price=null){
 const d=cards[c.id],body='<span class="artwork">'+pic(c.id)+(c.link?pic(c.link.id):'')+'</span><em>'+ (d.type==='劫'?'×':price??S.cost(c))+'</em><small>'+d.type+'</small><strong>'+esc(S.label(c))+'</strong><span class="desc">'+S.desc(c)+'</span>';
 const cls='card sea-drag-card t'+d.type+' '+cl+(c.up?' plus':'')+(c.link?' merged':'')+(d.rarity==='传说'?' rare':'');
 return action?btn(action,body,cls,false,S.label(c)+'　'+S.desc(c)):'<div class="'+cls+'">'+body+'</div>'
}
function relicBox(id,action='',suffix=''){
 const d=relics[id];return btn(action,obj(id)+'<b>'+d.name+'</b><span>'+d.desc+'</span>'+suffix,'treasure',!action)
}
function nav(){
 return '<header><div class="row">'+btn('home','‹ 山海劫','brand')+(view==='run'?'<span class="metrics"><b class="hp">♥ '+r.hp+'/'+r.max+'</b><b class="gold">钱 '+r.gold+'</b><b class="aqua">罗盘 '+r.compass+'</b></span>':'')+'</div><div class="row">'+(view==='run'?btn('deck','牌组 '+r.deck.length)+btn('bag','行囊')+btn('log','战报'):'')+btn('help','玩法')+btn('settings','设置')+btn('exit',standalone?'主页':'大厅','exit')+'</div></header>'
}
function home(){
 const resume=r&&r.screen!=='result';
 return '<section class="home"><div class="masthead"><span class="insignia">万界狂想曲</span><h1>山海劫<i>行<br>舟</i></h1><div class="line"><i></i> 以牌为舟　以身改命 <i></i></div><div class="homebuttons">'+(resume?btn('resume','继续航行　›<small>'+heroes[r.hero].name+' · '+modes[r.mode][0]+' · 第 '+(r.act+1)+' 章</small>','prime resume'):'')+btn('new',resume?'另启新航':'启程　›',resume?'':'prime')+row(btn('daily','今日同航'),btn('trials','百劫令 '+bk.seen.trials.length+'/100'))+row(btn('archive','万象图鉴'),btn('history','航海志'))+'</div></div><div class="topright">'+btn('help','玩法')+btn('settings','设置')+(standalone?'':btn('exit','返回大厅'))+'</div><div class="homefoot">已渡 '+bk.seen.seas.length+' / 12 境　 ·　 结局 '+bk.seen.ends.length+' / 6　 ·　 最佳 '+bk.best+'</div></section>'
}
function setup(){
 const daily=cfg.mode===3,trial=cfg.mode===4?trials[cfg.trial]:null;
 const hero=daily?S.today()%8:cfg.hero,h=heroes[hero],diff=daily?1:trial?.diff??cfg.diff;
 return '<section class="setup scroll"><div class="leader"><div class="heroart">'+crew(hero)+'</div><div>'+head(h.title+'　·　生命 '+h.hp,h.name,'「'+h.line+'」')+'<p><b>'+h.skill+'　</b>'+h.passive+'</p><small>'+h.tip+'</small></div></div><div class="panel helm">'+
 '<div class="choices">'+heroes.map((v,i)=>btn('hero:'+i,crew(i)+'<span>'+v.name+'</span>',hero===i?'on':'',daily)).join('')+'</div>'+
 '<div class="tabs">'+modes.map((v,i)=>btn('mode:'+i,v[0],cfg.mode===i?'on':'')).join('')+'</div><p>'+modes[cfg.mode][2]+'</p>'+
 (trial?btn('trials','第 '+(trial.id+1)+' 令 · '+trial.name+'　更换 ›')+'<p>'+trial.goal+'并击败首领。'+trial.rules.map(k=>S.rules[k][1]).join('')+'</p>':'')+
 (daily?'<p>'+S.today()+'　海况 · '+S.rules[S.today()%16][1]+'</p>':'')+
 '<div class="tabs">'+winds.map((w,i)=>btn('wind:'+i,w[0],i===diff?'on':'',!!trial||daily)).join('')+'</div><small>'+winds[diff][1]+'</small>'+
 (cfg.mode<3?'<div class="field"><label>航海图号 <input id="seed" type="number" min="1" max="4294967295" value="'+cfg.seed+'"></label>'+btn('reroll','换图')+btn('sail','船旗 · '+S.flags[cfg.sail][0]+' ›')+'</div><small>'+(cfg.flagName?'展将「'+esc(cfg.flagName)+'」推荐旗可改选。':'')+S.flags[cfg.sail][1]+'</small>'+
 (bk.memories.length?btn('memory','前尘 · '+['不携带','继承连招','挑战旧我'][cfg.memoryMode]+' ›','wide'):''):'')+
 '<div class="duet">'+pair(0)+pair(1)+'<div><b>岚雀 × 白鹭</b><small>出牌积累默契，3 点支援，6 点合击。</small></div>'+btn('partners','同行谱')+'</div>'+
 row(btn('startDeck','初始牌组'),btn('begin','解缆出海　›','prime'))+'</div></section>'
}
function center(title,sub,content,over='第 '+(r.act+1)+' 章　·　'+seas[r.sea].name,cls=''){
 return '<section class="scroll center '+cls+'"><div class="window">'+head(over,title,sub)+content+'</div></section>'
}
function areas(){
 return center('择海而行','海况和首领会改变这一章的打法。','<div class="areas">'+r.areas.map(k=>{
  const v=seas[k];return btn('do:area:'+k,'<div style="background-image:url(&quot;'+A+'art/sea'+k+'.webp&quot;)"></div><strong>'+v.name+'</strong><p>'+v.climate+' · '+v.rule+'</p><small>镇海　'+v.boss+'</small>','area')
 }).join('')+'</div>','第 '+(r.act+1)+' 章　/　'+modes[r.mode][1])
}
const nodeIdx=kind=>Object.keys(S.nodes).indexOf(kind);
function challenge(){
 if(r.mode!==4)return '';
 const t=trials[r.trial];return '<p class="trial">'+t.name+' · '+t.goal+'　'+Math.min(t.n,t.stat==='variety'?r.seen.chants.length:r.stat[t.stat])+'/'+t.n+'</p>'
}
function map(){
 const sea=seas[r.sea],y=r.row;
 const grid=r.map.map((line,j)=>{
  const off=j<y,present=j===y;
  return '<div class="stop '+(present?'current':'')+(off?' past':'')+'"><b>'+(j+1)+'</b>'+line.map((v,i)=>{
   const reach=present&&S.reachable(r,i);
   return btn('port:'+j+':'+i,obj(80+nodeIdx(v.kind))+'<span>'+S.nodes[v.kind][0]+'</span>','port '+(reach?'reach':'')+(off&&r.route[j]===i?' passed':'')+(v.kind==='boss'?' boss':''),false, (j+1)+' · '+S.nodes[v.kind][0]+' '+S.nodes[v.kind][1])
  }).join('')+(line.length>1?btn('do:rotate:'+j,'↻','rotate',off||r.compass===0,'消耗 1 罗盘，轮转第 '+(j+1)+' 站'):'<i></i>')+'</div>'
 }).join('');
 let lines='';
 for(let j=0;j<6;j++)for(let k=0;k<3;k++)for(let l=0;l<3;l++){
  if(Math.abs(l-k)>1||j===5&&l!==1)continue;
  const pass=j<y-1&&r.route[j]===k&&(j===5||r.route[j+1]===l),now=j===y-1&&r.route[j]===k;
  lines+='<path d="M'+(50+100*k)+' '+(50+j*100)+'L'+(50+100*l)+' '+(150+j*100)+'" class="'+(pass?'done':now?'next':'')+'"/>'
 }
 return '<section class="chart scroll"><div class="journal panel">'+head(modes[r.mode][0]+'　·　第 '+(r.act+1)+' 章 / '+modes[r.mode][1],sea.name)+
 '<p>'+sea.climate+' · '+sea.rule+'</p>'+challenge()+'<div class="bossLine">'+monster(48+r.sea)+'<div><strong>'+sea.boss+'</strong><small>'+sea.phase+'</small></div></div>'+
 '<p class="story">'+esc(r.banner||r.log.at(-1))+'</p><small>点亮起的站点查看敌情。每次仅沿线前进一站。点 ↻ 花 1 罗盘将该行向右轮转。精英与首领补充罗盘。</small>'+row(btn('partners','双星'),btn('rules','海况与目标'),btn('archive','图鉴'))+'</div>'+
 '<div class="chartBody"><svg preserveAspectRatio="none" viewBox="0 0 300 700">'+lines+'</svg>'+grid+'</div></section>'
}
function plainCardSet(cs,prefix,extra=''){return '<div class="cards">'+cs.map((c,i)=>card(c,prefix?prefix+':'+i:'')).join('')+'</div>'+extra}
function rewards(){
 const l=r.loot,full=l.item!=null&&r.bag.length>=S.capacity(r);
 return center(r.place==='fleet'?'萍水相逢':l.loss===0?'无伤破阵':'战利品',l.turns?l.turns+' 回合　·　失血 '+l.loss+'　·　获得 '+l.gold+' 钱'+(l.healed?'　·　回复 '+l.healed:''):'选一张外派牌带上船。',plainCardSet(l.choices,'reward')+
 (l.item!=null?row(obj(64+l.item),'<span>'+items[l.item].name+' · '+(full?'药袋已满': '离开时自动收入')+'</span>',full?btn('bag','整理药袋'):btn('do:bottle','先收药')):'')+
 row(btn('do:pick:-1','跳过选牌'+(S.owns(r,47)?' · +22钱':'')),tag('选 1 张加入牌组','gold')))
}
function market(){
 return center('云帆行商','货物仅在本站出售。离开后不会回头。','<div class="store">'+r.stock.map((s,i)=>{
  const d=s.c?cards[s.c.id]:s.item!=null?items[s.item]:relics[s.relic];
  return btn('goods:'+i,(s.c?pic(s.c.id):obj(s.item!=null?64+s.item:s.relic))+'<div><b>'+esc(s.c?S.label(s.c):d.name)+'</b><small>'+(s.c?S.desc(s.c):d.desc)+'</small></div><em>'+(s.sold?'售罄':s.price+' 钱')+'</em>',s.c?'offer sea-drag-card':'offer',s.sold)
 }).join('')+'</div>'+row(btn('craft:remove','删牌'),btn('craft:up','精炼'),btn('craft:fuse','合契'),tag(r.usedService?'已用服务':'任选一次 · '+S.tradeCost(r,45)+' 钱'),btn('do:leave','离开　›','prime')))
}
function camp(){
 const rest=r.screen==='rest';
 return center(rest?'围炉夜话':'千锤百炼','只能选择一项。合契保留两张牌的效果与刻印，先选的牌决定牌色。','<div class="widechoices">'+
 (rest?btn('do:heal',obj(83)+'<b>休整</b><span>'+(S.hazard(r,5)?'海况禁止疗伤':'回复 '+(Math.ceil(r.max*.35)+10*S.owns(r,33))+' 生命')+'</span>','treasure',S.hazard(r,5)||r.hp===r.max):'')+
 ['fuse','up','gem','remove','copy'].map((k,i)=>btn('craft:'+k,obj([12,38,8,56,62][i])+'<b>'+S.services[k]+'</b><span>'+['两牌合一，费用之和减一，上限 3 气。','提升一张牌的效果或降低费用。','自选一道刻印，永久附在本局的一张牌上。','从本局牌组移除一张牌，可删劫厄。','复制一张牌，保留精炼与刻印。'][i]+'</span>','treasure')).join('')+'</div>'+btn('do:leave','探路 · 罗盘 +1'))
}
function other(){
 const p=r.screen;
 if(p==='area')return areas();
 if(p==='map')return map();
 if(p==='loot')return rewards();
 if(p==='shop')return market();
 if(p==='rest'||p==='forge')return camp();
 if(p==='gift'||p==='treasure')return center(p==='gift'?'开航赠礼':'海中藏珍','任选一件奇珍，本局全程生效。','<div class="widechoices">'+r.offers.map((id,j)=>relicBox(id,'do:take:'+j)).join('')+'</div>'+btn('do:take:-1','折成 35 钱'),p==='gift'?heroes[r.hero].name+' · '+modes[r.mode][0]+' · '+winds[r.diff][0]:'第 '+(r.act+1)+' 章 · '+seas[r.sea].name);
 if(p==='shrine')return center('以血为契','选择一张传说牌，失去 7 生命。也可放弃赐牌祈福。',plainCardSet(r.sacred,'blood')+btn('do:bless','祈福 · 回复 12 生命','prime'));
 if(p==='event'){
  const e=events[r.event];return center(e.name,e.body,'<div class="widechoices">'+e.options.map(([a,b,c],i)=>btn('do:option:'+i,'<b>'+a+'</b><span>'+S.explain(b)+'</span>'+(c?'<small>会收到回信</small>':''),'treasure',!S.canApply(r,b))).join('')+'</div>')
 }
 if(p==='chapter')return center('潮平之后',seas[r.sea].outro+' 已回复 '+(r.diff>=2?14:25)+'% 最大生命。','<div class="widechoices">'+r.training.map(i=>btn('do:train:'+i,'<b>'+talents[i][0]+'</b><span>'+talents[i][1]+'</span>','treasure')).join('')+'</div>'+btn('do:train:-1','加固船体 · 上限与生命 +9'));
 if(p==='ending')return center('最后一笔','在航海志里写下属于你的结尾。','<div class="widechoices">'+r.ends.map(i=>btn('do:ending:'+i,'<b>'+S.endings[i][0]+'</b><span>'+S.endings[i][1]+'</span>','treasure')).join('')+'</div>');
 if(p==='result')return center(r.won?S.endings[r.end][0]:r.reason==='主动返航'?'收帆返港':'航迹未尽',r.won?S.endings[r.end][1]:(r.reason==='主动返航'?'旅程止步于此。':'止于 '+esc(r.reason)+'。这次打出的连招可以带进下一次旅程。'),
 row(tag('得分 '+r.score,'gold'),tag('战胜 '+r.stat.battles+' 队'),tag('船令 '+r.stat.chants),tag('合契 '+r.stat.fused),tag('合击 '+r.stat.joint),r.won&&!standalone?tag('元宝 +'+r.payout,'gold'):'')+
 (r.memories.length?'<p>已自动记录一段连招。也可另选一段，在下一航继承或迎战。</p>'+btn('seal','选择传承连招'):'')+
 row(btn('history','航海志'),btn('retry','原图重航'),btn('new','新航程　›','prime')),'航海图号　'+r.seed);
 return ''
}
const statusWords={str:'力',dex:'坚守',weak:'虚弱',open:'破绽',poison:'毒',mark:'星痕',forge:'机巧',thorns:'反刺',regen:'回春',ward:'净障',parry:'反击',echo:'复刻',storm:'风暴',barrier:'壁垒',blood:'血誓',charge:'蓄气',reserve:'蓄牌',focus:'蓄锋',flow:'流转',discount:'减费'};
function statuses(x){
 return Object.entries(statusWords).filter(([k])=>x[k]>0).map(([k,name])=>tag(name+x[k],['weak','open','poison'].includes(k)?'bad':'')).join('')
}
function meter(hp,max,shield){
 return '<span class="meter"><i style="width:'+Math.max(0,100*hp/max)+'%"></i><b>'+hp+' / '+max+'</b>'+(shield?'<em>甲 '+shield+'</em>':'')+'</span>'
}
function tips(b){
 if(selected>=0&&b.hand[selected]){
  const c=b.hand[selected],k=S.chant(b.combo.concat(cards[c.id].type));
  const p=S.blocked(r,selected)?null:S.preview(r,'play',selected);
  return '<span><b>'+esc(S.label(c))+'　</b>'+S.desc(c)+'</span><span class="pred">'+(p?(p.won?'此牌可结束战斗':p.hp===0?'警告 · 打出后阵亡':[...p.damage.map((d,i)=>d>0?foes[b.enemies[i].id].name+' −'+d:''),p.shield?'护甲 '+(p.shield>=0?'+':'')+p.shield:'',p.loss?'生命 '+(p.loss>0?'−':'+')+Math.abs(p.loss):''].filter(Boolean).join('　')):S.blocked(r,selected))+(chants[k]?'　触发 '+chants[k][0]:'')+'</span>'
 }
 const q=S.preview(r,'end');
 const loss=q?.loss||0;
 const basic=loss>0?'结束预计失去 '+loss+' 生命':'结束预计不失血';
 const msg=q?.won?'回合末可取胜':q?.hp<=0?'结束将阵亡，先防御或用药':basic;
 return '<span class="'+(loss>0?'warn':'pred')+'">'+msg+'</span><span>'+(bk.options.guide?(b.qi===0?'可打零费牌，或把牌寄给未来回合。':b.enemies.length>1?'点敌人锁定目标，也可拖牌到敌人或寄潮位。':b.turn===1?'先看敌人头顶的招式。点牌预演，再点一次出牌。':b.link>=3?'默契可用，点搭档支援。':b.combo.length===2?'再出一张就能触发船令。':'气力每轮补满，未打出的牌通常会弃掉。'):esc(r.log.at(-1)))+'</span>'
}
function fight(){
 const b=r.b,p=b.p,t=S.target(r),foe=S.alive(r),hero=heroes[r.hero],selectedCard=b.hand[selected],shade=S.ghost(r);
 const enemies=foe.map(e=>{
  const a=S.intent(r,e),data=foes[e.id];
  return btn('do:target:'+e.i,'<span class="intention '+(a.dmg?'danger':'')+'">'+a.text+'</span>'+monster(e.id)+'<span class="unitName">'+(t===e?'◆ ':'')+data.name+'</span>'+meter(e.hp,e.max,e.armor)+'<span class="statuses">'+statuses(e)+'</span>','unit enemy u'+e.i+(t===e?' target':'')+(e.id>=48?' giant':''),false,data.name+' · '+a.text+' · 下招 '+S.intent(r,e,1).text)
 }).join('');
 const slots=[1,2].map(wait=>{
  const pending=b.pending.find(x=>x.turn===b.turn+wait);
  return btn('do:delay:'+selected+':'+wait,(pending?'↠ '+esc(S.label(pending.c)):'寄潮 +'+wait)+'<small>'+(pending?'第 '+pending.turn+' 回合':selectedCard?S.playCost(r,selectedCard,wait)+' 气':'减 '+wait+' 气')+'</small>','delay',!!pending||!!S.blocked(r,selected,wait))
 }).join('');
 const ready=selectedCard&&!S.blocked(r,selected);
 return '<section class="fight"><div class="battleTop">'+btn('rules',seas[r.sea].name+' · 第 '+b.turn+' 回合')+
 btn('inspect','敌情　›')+btn('do:clock','拨针 → '+S.intent(r,t,1).text,'',!r.compass||b.shift||!!t.skip||t.summoned,'花 1 罗盘让目标跳到下一招')+
 (r.memoryMode===1?btn('do:echo','继承连招','',b.inherited||b.hand.length>7):shade?tag('旧我 · '+(shade.broken?'已化解':'打'+shade.type+'挡 '+shade.n+' 伤'),'warn'):'')+
 (S.tideHit(r)?tag('雷击 '+S.tideHit(r),'warn'):'')+
 '<span class="spacer"></span>'+r.bag.map((id,i)=>btn('medicine:'+i,obj(64+id),'potion',false,items[id].name+' · '+items[id].desc)).join('')+
 '</div><div class="stage"><div class="allies">'+btn('partners',pair(0)+pair(1),'partners')+
 btn('status',crew(r.hero)+'<span class="unitName">'+hero.name+'</span>'+meter(r.hp,r.max,p.armor)+'<span class="statuses">'+statuses(p)+'</span>','unit player u-1')+
 '</div><div class="foes count'+foe.length+'">'+enemies+'</div></div>'+
 '<div class="tools">'+btn('chants','船令　'+[0,1,2].map(j=>'<i class="dot t'+(b.combo[j]||'')+'">'+(b.combo[j]||'◇')+'</i>').join(''),'seal')+
 '<div class="support"><b>默契 '+b.link+'/6</b>'+duo.map(([n,s,d],i)=>btn('do:assist:'+i,s+' '+(i===2?6:3),'aid',b.help||b.link<(i===2?6:3),n+' · '+d)).join('')+'</div>'+
 slots+'</div><div class="advice"><div>'+tips(b)+'</div>'+(selectedCard?btn('cancel','收起')+btn('do:play:'+selected,'打出　'+S.playCost(r,selectedCard)+' 气','prime play',!ready):'')+'</div>'+
 '<div class="deckline"><div class="gauge"><div class="energy">'+b.qi+'<small>气 / '+b.cap+'</small></div>'+btn('pile:draw','抽 '+b.draw.length)+'</div>'+
 '<div class="hand" style="--n:'+Math.max(b.hand.length,5)+'">'+b.hand.map((c,i)=>card(c,'hand:'+i,(selected===i?'active ':'')+(S.blocked(r,i)?'tired':''),S.playCost(r,c))).join('')+'</div>'+
 '<div class="turn">'+btn('pile:dis','弃 '+b.dis.length)+btn('pile:ashes','焚 '+b.ashes.length)+btn('do:end','结束回合','prime end')+'</div></div></section>'
}
function animate(events,a){
 const list=new Map();
 for(const e of events){
  if(e.type==='duo'){
   const el=$('.partners');if(el){el.innerHTML=pair(0,e.index!==1)+pair(1,e.index!==0);setTimeout(()=>{if(el.isConnected)el.innerHTML=pair(0)+pair(1)},650)}
  }
  if(e.type==='hit'||e.type==='heal'||e.type==='block'||e.type==='shield'){
   const k=e.index+e.type,old=list.get(k);
   list.set(k,{...e,n:e.n+(old?.n||0)})
  }
  if(['duo','word','chant'].includes(e.type))tell(e.n)
 }
 if(a==='play')$('.player .sprite')?.animate([{translate:'0'},{translate:'14% -3%'},{translate:'0'}],{duration:270,easing:'ease-out'});
 let offset={};
 for(const e of list.values()){
  const el=$('.u'+e.index);if(!el)continue;
  const hit=e.type==='hit',v=document.createElement('strong');v.className='floater '+e.type;v.textContent=(hit?'−':e.type==='block'?'挡':'+')+e.n;
  v.style.top=(31+13*(offset[e.index]||0))+'%';offset[e.index]=(offset[e.index]||0)+1;
  el.append(v);setTimeout(()=>v.remove(),840);
  if(hit){
   el.querySelector('.sprite')?.animate([{filter:'brightness(2.1)',translate:'5% 0'},{translate:'-3% 0'},{translate:'0'}],260);
   const slash=document.createElement('i');slash.className='slash';el.append(slash);setTimeout(()=>slash.remove(),360)
  }
 }
}
function box(title,content,cl=''){
 return '<div class="veil"><article class="modal '+cl+'"><div class="bar"><h2>'+title+'</h2>'+btn('close','×','x',false,'关闭')+'</div><div class="inside scroll">'+content+'</div></article></div>'
}
function question(title,txt,action,ok='确定'){
 return box(title,'<p>'+txt+'</p>'+row(btn('close','取消'),btn(action,ok,'prime')),'smallbox')
}
function craftPage(){
 const c=r.deck[ix],d=r.deck[iy],price=r.screen==='shop'?S.tradeCost(r,45):0;
 const ok=S.canCraft(r,craft,ix,iy)&&(!price||!r.usedService&&r.gold>=price);
 const out=c&&ok?craft==='fuse'?{...c,link:d}:craft==='up'?{...c,up:true}:craft==='gem'?{...c,g:iy}:c:null;
 return box(S.services[craft]+'牌组'+(price?' · '+price+' 钱':''),
 '<p>'+(craft==='fuse'?'先选主牌，再选副牌。费用相加减一，最多 3 气。两牌依序结算，任一有焚去则整张焚去。':craft==='gem'?'选择卡牌与刻印，每张牌只能镶嵌一次。':'选择要'+S.services[craft]+'的牌。')+'</p>'+
 (craft==='gem'?row(...r.runes.map(i=>btn('gem:'+i,S.glyphs[i].join(' · '),iy===i?'on':''))):'')+
 '<div class="craftList">'+r.deck.map((v,k)=>{
  const invalid=craft==='gem'?v.g!=null||v.id>=192:craft==='fuse'?!!v.link||v.id>=192:!S.canCraft(r,craft,k);
  return btn('choose:'+k,pic(v.id)+'<span>'+(ix===k?'① ':iy===k&&craft==='fuse'?'② ':'')+S.label(v)+'<small>'+S.cost(v)+' 气 · '+S.desc(v)+'</small></span>','sea-drag-card '+(ix===k||iy===k&&craft==='fuse'?'on':''),invalid)
 }).join('')+'</div><div class="sticky">'+(out?'<span><b>'+esc(S.label(out))+'</b>　'+S.cost(out)+' 气 · '+S.desc(out)+'</span>':'<small>选择可用的卡牌'+(price&&r.gold<price?' · 钱不足':'')+'</small>')+btn('confirmCraft','确认'+S.services[craft],'prime',!ok)+'</div>')
}
function archive(){
 const sections={cards:'卡牌',foes:'敌谱',relics:'奇珍',seas:'海图',pairs:'合契',ends:'结局'};
 let list=tab==='cards'?cards.slice(0,192):tab==='foes'?foes:tab==='relics'?relics:tab==='seas'?seas:tab==='pairs'?bk.seen.pairs.map(id=>({id,name:cards[Math.floor(id/200)]?.name+'·'+cards[id%200]?.name})):S.endings.map(([name,story],id)=>({id,name,story}));
 const seen=bk.seen[tab],total=list.length;
 list=list.filter(v=>(filter<0||tab!=='cards'||v.pool===filter)&&(!query||(v.name+' '+(tab==='cards'?S.desc(v):tab==='relics'?v.desc:'')).includes(query)));
 const pages=Math.max(1,Math.ceil(list.length/12));page=Math.max(0,Math.min(pages-1,page));
 return box('万象图鉴　'+seen.length+' / '+total,
 '<div class="tabs">'+Object.keys(sections).map(k=>btn('arch:'+k,sections[k],k===tab?'on':'')).join('')+'</div>'+
 row('<input type="search" id="query" placeholder="搜索名称或效果" value="'+esc(query)+'">',btn('search','查找'),tab==='cards'?'<select id="pool"><option value="-1">所有流派</option>'+S.pools.map((p,i)=>'<option value="'+i+'" '+(filter===i?'selected':'')+'>'+p+'</option>').join('')+'</select>':'',btn('pg:-1','‹','',page===0),tag((page+1)+' / '+pages),btn('pg:1','›','',page===pages-1))+
 '<div class="'+(tab==='cards'?'cards':'collection')+'">'+list.slice(page*12,page*12+12).map(d=>{
  const k=d.id,has=seen.includes(k);
  if(tab==='cards')return card(d,'study:'+k,has?'known':'');
  if(tab==='pairs')return card({id:Math.floor(k/200),link:{id:k%200}});
  return '<div class="entry">'+(tab==='relics'?obj(k):tab==='foes'?monster(k):tab==='seas'?monster(k+48):'')+'<div><b>'+(has?'◆ ':'')+(tab==='ends'&&!has?'待解锁':d.name)+'</b><small>'+
   (tab==='foes'?seas[d.area].name+' · '+d.rank+' · '+d.moves.length+' 式'+(k>=48?' · '+seas[d.area].phase:''):tab==='relics'?d.desc:tab==='seas'?d.rule:has?d.story:['通关一局','通关一局','通关一局','四章以上遇见三则异闻','累计合击五次','累计破影六次'][k])+'</small></div></div>'
 }).join('')+(list.length?'':'<p>暂无记录。合契后会留下配方。</p>')+'</div>')
}
function partners(){
 return box('双星同行','<p>每出一张牌积 1 默契，上限 6。每回合只能支援一次。通过章节可学新搭档技。</p><div class="companions">'+[0,1].map(i=>'<div>'+pair(i,true)+'<h3>'+duo[i][0]+' · '+duo[i][1]+'</h3><p>'+duo[i][2]+'</p><label class="file">导入个人立绘<input data-import="'+i+'" type="file" accept="image/png,image/webp,image/jpeg"></label>'+btn('resetPic:'+i,'还原')+'</div>').join('')+'</div><p>合击 · '+duo[2][2]+'</p><small>自选立绘仅存于此设备，建议使用透明背景的 PNG 或 WebP。</small>'+row(...(r?.talents||[]).map(i=>tag(talents[i].join(' · ')))))
}
function pop(){
 if(!modal)return '';
 const b=r?.b;
 if(modal==='archive')return archive();
 if(modal==='partners')return partners();
 if(modal==='craft')return craftPage();
 if(modal==='confirm')return question('另启新航','现有航程将结束，已收集的图鉴和历次航海志保留。','launch','开始新航程');
 if(modal==='abandon')return question('结束本局','将记为一次主动返航，无法继续本局。','do:quit','结束本局');
 if(modal==='trials')return box('百劫令 · '+bk.seen.trials.length+' / 100',
 row(btn('chart:-1','上卷','',chartPage===0),tag('第 '+(chartPage+1)+' / 10 卷'),btn('chart:1','下卷','',chartPage===9))+'<div class="collection">'+trials.slice(chartPage*10,chartPage*10+10).map(t=>btn('trial:'+t.id,'<b>'+(bk.seen.trials.includes(t.id)?'◆ ':'')+(t.id+1)+' · '+t.name+'</b><small>'+t.goal+'并击破首领。</small><small>'+t.rules.map(i=>S.rules[i][0]).join(' / ')+' · '+winds[t.diff][0]+'</small>','trialCard')).join('')+'</div>');
 if(modal==='port'){
  const [j,i]=focused,v=r.map[j][i],active=r.row===j&&S.reachable(r,i);
  return box('第 '+(j+1)+' 站 · '+S.nodes[v.kind][0],
  '<p>'+S.nodes[v.kind][1]+'</p>'+ (v.kind==='event'?'<b>'+events[v.event].name+'</b>':'')+
  '<div class="team">'+v.team.map(id=>'<div>'+monster(id)+'<b>'+foes[id].name+'</b><small>'+foes[id].rank+'</small></div>').join('')+'</div>'+
  (v.kind==='boss'?'<p>'+seas[r.sea].phase+'</p>':'')+
  row(btn('close','返回海图'),btn('do:go:'+i,active?'前往　›':'沿亮线逐站前进','prime',!active)),'smallbox')
 }
 if(modal==='deck'||modal==='pile'||modal==='startDeck'){
  const pile=modal==='deck'?r.deck:modal==='startDeck'?S.newRun(cfg).deck:b[focused],cs=focused==='draw'&&modal==='pile'?pile.slice().sort((a,b)=>a.id-b.id):pile;
  return box((modal==='deck'?'航行牌组':modal==='startDeck'?'初始牌组':({draw:'抽牌堆 · 顺序隐藏',dis:'弃牌堆',ashes:'焚牌堆'})[focused])+'　'+cs.length,cs.length?plainCardSet(cs):'<p>暂无卡牌</p>')
 }
 if(modal==='bag')return box('随船行囊','<p>药品　'+r.bag.length+' / '+S.capacity(r)+'</p>'+row(...r.bag.map((id,i)=>btn('medicine:'+i,obj(64+id)+items[id].name)))+'<p>奇珍　'+r.relics.length+'</p><div class="collection">'+r.relics.map(id=>'<div class="entry">'+obj(id)+'<div><b>'+relics[id].name+'</b><small>'+relics[id].desc+'</small></div></div>').join('')+'</div>');
 if(modal==='medicine'){
  const d=items[r.bag[focused]];return box(d.name,row(obj(64+d.id),d.desc)+row(b?btn('do:potion:'+focused,'使用','prime'):'',btn('drop:'+focused,'丢弃'),btn('bag','返回行囊')),'smallbox')
 }
 if(modal==='drop')return question('丢弃药品',items[r.bag[focused]].name+' 将从行囊中移除。','do:discard:'+focused,'丢弃');
 if(modal==='goods'){
  const s=r.stock[focused],d=s.item!=null?items[s.item]:relics[s.relic],full=s.item!=null&&r.bag.length>=S.capacity(r);
  return box('确认购买',(s.c?plainCardSet([s.c]):row(obj(s.item!=null?s.item+64:s.relic),d.name+' · '+d.desc))+row(btn('close','返回'),btn('do:buy:'+focused,full?'药袋已满':s.price+' 钱 · 购买','prime',full||s.price>r.gold)),'smallbox')
 }
 if(modal==='reward'||modal==='blood'||modal==='study'){
  const c=modal==='study'?{id:focused}:modal==='reward'?r.loot.choices[focused]:r.sacred[focused];
  return box(S.label(c)+' · '+cards[c.id].rarity,'<p>'+S.pools[cards[c.id].pool]+' · '+(c.up?'已精炼':'原牌与精炼效果')+'</p>'+plainCardSet(c.up?[c]:[c,{...c,up:true}])+row(btn('close','返回'),modal==='study'?'':btn('do:'+(modal==='blood'?'blood':'pick')+':'+focused,modal==='blood'?'失去 7 生命换取':'加入牌组','prime',modal==='blood'&&r.hp<=7)),'smallbox')
 }
if(modal==='history')return box('航海志 · 最近 24 局',bk.history.map((v,i)=>'<div class="record"><strong>'+heroes[v.hero].name+' · '+modes[v.mode][0]+' · '+(v.won?'通关':'返航')+'　'+v.score+' 分</strong><small>图号 '+v.seed+'　战胜 '+v.stat.battles+' 队　'+winds[v.diff][0]+'</small><details><summary>牌组</summary>'+esc(v.cards.join('、'))+'</details>'+btn('replay:'+i,'沿用配置')+'</div>').join('')||'<p>完成第一局后会在这里记录。</p>');
 if(modal==='seal'||modal==='memory'){
  const list=modal==='seal'?r.memories:bk.memories;
  return box('前尘回响','<p>从实战中连续打出的三张牌。继承可以每战将它们加入手中一次，用后焚去。迎战时，前三轮依次打出对应牌色可以化解旧我攻击。</p>'+(modal==='memory'?btn('mem:0:0','不携带'):'')+list.map((m,i)=>'<div class="record">'+esc(m.signature)+row(modal==='seal'?btn('inscribe:'+i,'记录此招'):btn('mem:1:'+i,'继承')+btn('mem:2:'+i,'迎战旧我'))+'</div>').join(''))
 }
 if(modal==='log')return box('航海战报',r.log.slice().reverse().map(s=>'<p>'+esc(s)+'</p>').join(''));
 if(modal==='rules')return box('本航海况',challenge()+'<p>'+seas[r.sea].rule+'</p><p>'+winds[r.diff][1]+'</p><p>'+S.flags[r.sail].join(' · ')+'</p>'+r.rules.map(k=>'<p>'+S.rules[k].join(' · ')+'</p>').join('')+'<p>图号 '+r.seed+'　'+r.stat.battles+' 胜　'+r.stat.joint+' 次合击</p>');
 if(modal==='status')return box(heroes[r.hero].name,'<p>'+heroes[r.hero].passive+'</p>'+statuses(b.p)+row(btn('bag','奇珍'),btn('help','状态说明')));
 if(modal==='inspect')return box('敌情 · 拨针可改招',S.alive(r).map(e=>'<div class="entry">'+monster(e.id)+'<div><b>'+foes[e.id].name+'</b><p>'+[0,1,2].map(i=>S.intent(r,e,i).text).join(' → ')+'</p>'+statuses(e)+(e.id>=48?'<p>'+seas[r.sea].phase+'</p>':'')+'</div></div>').join('')+'<small>后两招按当前状态估算。第十回合起敌人每轮获得 1 力量。</small>');
 if(modal==='chants')return box('十式船令','<p>每三张牌发动一次，顺序不限，跨回合积累。</p>'+Object.entries(chants).map(([k,[n,d]])=>'<p><b>'+k+' · '+n+'</b>　'+d+'</p>').join(''));
 if(modal==='settings')return box('设置',row(...Object.entries({sound:'音效',fx:'特效',guide:'提示'}).map(([k,n])=>btn('toggle:'+k,n+(bk.options[k]?' 开':' 关'),bk.options[k]?'on':'')))+'<p>出牌和选路后自动保存。'+(standalone?'独立试玩档。':'随当前游戏账号保存。')+'</p>'+row(btn('partners','搭档立绘'),r&&r.screen!=='result'?btn('abandon','放弃本局'):'',btn('exit','保存并返回')),'smallbox');
 return box('行舟指南','<h3>从第一战开始</h3><p>初玩建议一叶舟 · 平潮。点亮起的航路，点敌人锁定目标，点手牌看结算，再点一次出牌。也可拖到敌人身上。每回合通常 3 气，抽 5 张，手牌上限 10。结束后丢弃非留手牌，抽空时重洗弃牌。焚牌本战不再洗回。</p><p>敌人头顶显示本轮行动。甲挡伤，通常下轮清空。力量提高每段攻击，坚守提高牌给的甲。虚弱降低攻击 25%，破绽使受击提高 50%。星痕每层每击多 1 伤。毒在轮末穿甲扣血，回春回复生命，二者与星痕每轮减一。机巧每点在轮末贡献 2 伤，打向一个随机敌人。反刺按攻击段反击。</p><h3>改写下一轮</h3><p>选牌后点寄潮，提前支付减免后的费用。延后一或两轮会减少一或两气，开局自动打出，原目标死亡会改打存活敌人。每轮限寄一张。拨针花一个罗盘迫使敌人换下一招，与海图转向共用。每轮最多出 24 张。</p><p>每三张触发船令。每张牌积一点默契，点花火打群体、掩护挡伤，或攒满六点合击。通过营火、铸坊、行商合并两张牌，按先后顺序生效。</p><p>首领之后可选传承，失败重组牌组。通关可收集六种结局。数字键选牌，回车打出，空格结束，Esc 返回。</p>'+row(btn('chants','船令列表'),btn('partners','双星同行')))
}
function render(){
 const combat=view==='run'&&r.screen==='fight';
 const bg=view==='home'||view==='setup'?'voyage':'sea'+r.sea;
 main.className=view+(combat?' combat':'')+(!bk.options.fx?' still':'');
 main.style.setProperty('--bg',image(bg));
 const content=view==='home'?home():nav()+(view==='setup'?setup():combat?fight():other());
 main.innerHTML=content+pop()
}
function close(){if(modal)modal='';else if(selected>=0)selected=-1;else if(view!=='home')view='home';else if(!standalone){dlg.close();return}render()}
function handle(s){
 const [a,k,v]=s.split(':'),i=Number(k),j=Number(v);
 if(a==='do'){
  if(k==='discard')modal='bag';
  return command(k,j,Number(s.split(':')[3]))
 }
 switch(a){
 case 'close':return close();
 case 'exit':if(!standalone){dlg.close();return}modal='';view='home';break;
 case 'home':modal='';view='home';break;
 case 'resume':view='run';selected=-1;break;
 case 'new':view='setup';cfg.seed=seed();if(cfg.mode>=3)cfg.mode=0;break;
 case 'daily':view='setup';cfg.mode=3;break;
 case 'hero':case 'mode':case 'sail':case 'wind':
  if(a==='sail')cfg.sail=(cfg.sail+1)%6;else cfg[a==='wind'?'diff':a]=i;
  if(a==='mode'&&i===4)modal='trials';break;
 case 'trial':cfg.trial=i;cfg.mode=4;view='setup';modal='';break;
 case 'chart':chartPage+=i;break;
 case 'reroll':cfg.seed=seed();break;
 case 'begin':if(r&&r.screen!=='result')modal='confirm';else return launch();break;
 case 'launch':return launch();
 case 'retry':case 'replay':{
  const {seed,hero,diff,mode,trial,sail}=a==='retry'?r:bk.history[i];
  Object.assign(cfg,{seed,hero,diff,mode,trial,sail,memoryMode:0});modal='';view='setup';break
 }
 case 'port':focused=[i,j];modal='port';break;
 case 'hand':if(selected===i&&!S.blocked(r,i))return command('play',i);selected=i;break;
 case 'cancel':selected=-1;break;
 case 'toggle':bk.options[k]=!bk.options[k];save();break;
 case 'craft':if(r.screen==='shop'&&(r.usedService||r.gold<S.tradeCost(r,45)))return tell('本次服务已使用或钱不足');craft=k;ix=iy=-1;modal='craft';break;
 case 'choose':if(craft==='fuse'&&ix>=0&&i!==ix&&iy<0)iy=i;else{ix=i;if(craft==='fuse')iy=-1}break;
 case 'gem':iy=i;break;
 case 'confirmCraft':return command('craft',craft,[ix,iy]);
 case 'arch':tab=k;query='';filter=-1;page=0;break;
 case 'pg':page+=i;break;
 case 'search':query=$('#query').value.trim();page=0;break;
 case 'mem':cfg.memoryMode=i;cfg.memoryId=j;modal='';break;
 case 'inscribe':S.remember(bk,r.memories[i]);save();modal='';tell('连招已记入前尘');break;
 case 'resetPic':customs[i]=null;try{localStorage.removeItem(key+'pic'+i)}catch{}break;
 default:modal=a;focused=a==='pile'?k:i
 }
 render()
}
let drag=null,ignore=0;
root.addEventListener('click',e=>{
 const button=e.target.closest('button[data-a]');
 if(button&&!button.disabled&&Date.now()>ignore)handle(button.dataset.a);
 else if(e.target.classList.contains('veil'))close()
});
if(!standalone&&typeof CardDrag!=='undefined'){
 const {bind,zone}=CardDrag;
 bind('.sea-drag-card',source=>{
   const a=source.dataset.a||'',i=+a.split(':')[1],zones=[];
   const skin=bk?.options.fx===false?null:undefined;
   if(!a.startsWith('hand:')){
     const preview=!source.disabled&&/^(study|blood|reward|choose|goods):/.test(a);
     const note=a.startsWith('choose:')?'选牌':'查看';
     if(preview){
       const y=source.getBoundingClientRect().top>innerHeight/2?10:innerHeight-63;
       const sticky=a.startsWith('choose:')&&$('.sticky');
       zones.push(sticky?zone(sticky,'松手'+note,()=>handle(a),note):
         zone(main,'松手'+note,()=>handle(a),note,new DOMRect(innerWidth*.22,y,innerWidth*.56,52)))
     }
     return {zones,skin,hint:preview?'拖到提示区'+note:'查看牌面 · 松手归位'}
   }
   const game=r,b=r?.b,card=b?.hand[i];
   if(!card||modal||view!=='run'||r.screen!=='fight')return;
   const valid=()=>!modal&&view==='run'&&game===r&&r.screen==='fight'&&r.b===b&&b.hand[i]===card&&writable();
   const reason=S.blocked(r,i),label=S.label(card);
   function play(j){
     if(!valid()||S.blocked(r,i))return false;
     if(j!=null){if(!(b.enemies[j]?.hp>0))return false;b.target=j}
     command('play',i)
   }
   for(const enemy of $$('.fight .enemy')){
     const j=+enemy.dataset.a.split(':')[2];
     zones.push(zone(enemy,reason||'松手对'+foes[b.enemies[j].id].name+'出牌',reason?null:()=>play(j)))
   }
   for(const slot of $$('.fight .delay')){
     const wait=+slot.dataset.a.split(':')[3],why=S.blocked(r,i,wait);
     zones.push({...zone(slot,why||'寄潮 · '+wait+' 回合后打出',why?null:()=>{
       if(!valid()||S.blocked(r,i,wait))return false;
       command('delay',i,wait)
     }),geometric:true})
   }
   for(const el of [$('.fight .stage'),$('.fight .play')])
     zones.push({...zone(el,reason||'松手打出 · '+label,reason?null:()=>play()),quiet:true});
   return {zones,skin,hint:reason||'拖向敌人或寄潮位',valid}
 });
}else{
root.addEventListener('pointerdown',e=>{
 const el=e.target.closest('[data-a^="hand:"]');if(el)drag={i:+el.dataset.a.split(':')[1],x:e.clientX,y:e.clientY}
});
root.addEventListener('pointercancel',()=>drag=null);
root.addEventListener('pointerup',e=>{
 if(!drag)return;const d=drag;drag=null;
 if(d.y-e.clientY<28||r.screen!=='fight')return;
 const enemy=root.elementFromPoint(e.clientX,e.clientY)?.closest('.enemy');
 if(enemy){r.b.target=+enemy.dataset.a.split(':')[2];ignore=Date.now()+140;command('play',d.i)}
});
}
root.addEventListener('input',e=>{if(e.target.id==='seed')cfg.seed=+e.target.value||1});
root.addEventListener('change',e=>{
 if(e.target.id==='pool'){filter=+e.target.value;page=0;render()}
 if(e.target.dataset.import!=null){
  const f=e.target.files?.[0],i=+e.target.dataset.import;if(!f)return;
  if(!/^image\/(png|webp|jpeg)$/.test(f.type)||f.size>1400000)return tell('请选择 1.4 MB 以内的 PNG、JPG 或 WebP。');
  const rd=new FileReader();rd.onload=()=>{const img=new Image();img.onload=()=>{customs[i]=rd.result;try{localStorage.setItem(key+'pic'+i,rd.result)}catch{tell('空间不足，本次临时使用')}render()};img.onerror=()=>tell('图片无法读取');img.src=rd.result};rd.readAsDataURL(f)
 }
});
for(let i=0;i<2;i++)try{const t=localStorage.getItem(key+'pic'+i);if(/^data:image\/(png|webp|jpeg);base64,[A-Za-z0-9+/=]+$/.test(t))customs[i]=t}catch{}
dlg.addEventListener('cancel',e=>{e.preventDefault();close()});
dlg.addEventListener('keydown',e=>{
 e.stopPropagation();
 if(e.repeat||e.isComposing)return;
 if(root.activeElement?.tagName==='INPUT'){if(e.key==='Enter'&&root.activeElement.id==='query')handle('search');return}
 if(view!=='run'||modal||r.screen!=='fight')return;
 const n=+e.key-1;
 if(Number.isInteger(n)&&n>=0&&r.b.hand[n])handle('hand:'+n);
 else if(e.key===' '){e.preventDefault();command('end')}
 else if(e.key==='Enter'&&selected>=0){e.preventDefault();command('play',selected)}
});
const gate=document.getElementById('gate-shanhai');
gate?.addEventListener('click',e=>{e.preventDefault();e.stopPropagation();open()});
window.Shanhai={open};
if(standalone)open()
})(globalThis.ShanhaiLib);
