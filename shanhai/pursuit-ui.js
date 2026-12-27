/* 猎航军情。同一份锁定部署供路标、军情与站点详情使用。探旗之前只显示整条航道的布防率。 */
'use strict';
(function(S){
 S.pursuitView=function({btn,box,row,tag,esc,monster}){
  const P=S.pursuit;
  const B=(name,t,cl='',disabled=false,label='')=>btn(name,t,'huntBtn '+cl,disabled,label);
  const score=h=>'我方 '+h.own+' 比 '+h.enemy+' 宿敌';
  function report(z,i){
   const k=z.choices.indexOf(i);
   if(k<0)return null;
   if(z.revealed)return z.chosen===i?{title:'有伏兵',brief:'伏',cls:'red'}:{title:'可避开',brief:'安',cls:'jade'};
   const text=z.risk[k]+'%';
   return {title:'布防率 '+text,brief:text,cls:z.reverse?'gold':z.risk[k]===Math.max(...z.risk)?'red':'plain'}
  }
  function badge(r,y,i,aria=false){
   const z=r.hunt&&y===r.row&&P.active(r),p=z&&report(z,i);
   if(!p)return '';
   return aria?' · '+p.title:'<b aria-hidden="true" class="riskLabel '+p.cls+'">'+p.brief+'</b>'
  }
  function situation(h,z){
   if(h.final)return h.final.side===1?'我方调令 · 可选首领起手':h.final.side<0?'宿敌调令 · 首轮有伏':'平旗 · 首领照常出招';
   if(!z)return h.results.length===3?'本海争旗已毕':'此站无人设伏';
   if(z.revealed)return '已探明 · 避开第 '+(z.chosen+1)+' 道';
   if(z.reverse)return '反伏中 · 找出伏兵得 18 钱';
   return '绕开伏兵得 10 钱'
  }
  function strip(r){
   const h=r.hunt;if(!h)return '';
   const z=P.active(r),d=h.final;
   const call=d?'军令':z?.revealed?'已探旗':z?.reverse?'撤反伏':z?'探旗 / 反伏':'军情';
   return B('pursuit','<span>猎航　<b>'+h.own+' 比 '+h.enemy+'</b></span><span>'+situation(h,z)+'</span><em>'+call+' ›</em>','huntStrip'+(z?.reverse||d?.side<0?' hot':''))
  }
  function hint(r,y,i){
   if(!r.hunt||y!==r.row)return '';
   const z=P.active(r),p=z&&report(z,i),d=r.hunt.final;
   if(!d&&!p)return '';
   return '<div class="huntHint"><div><b>猎航 · '+(d?'争旗结果':p.title)+'</b><small>'+situation(r.hunt,z)+'</small></div>'+B('pursuit',d?'查看军令':'查看军情')+'</div>'
  }
  function opening(r,d){
   let controls;
   if(d.side===1){
    controls='<p>你赢得本海调令。选择首领第一招，进战前可以调整。选定后仍需在海图点击首领。</p><div class="openOrders">'+d.moves.map((m,i)=>B('do:hunt:'+(i+2),'<small>第 '+(i+1)+' 招'+(i===d.step?' · 已定':'')+'</small>'+esc(m),i===d.step?'on':'',i===d.step)).join('')+'</div>'
   }else if(d.side===-1){
    const [name,trigger,impact]=S.commander.traps[d.trap];
    controls='<p>宿敌赢得调令。首领将使用「'+esc(d.moves[d.step])+'」。</p>'+
     '<div class="huntWarning"><b>首轮设伏 · '+name+'</b><small>触发条件　'+trigger+'</small><small>代价　'+impact+'</small></div>'+
     '<p>避开条件，或在收势前击破、封招、眩晕施策者，可以化解。</p>'
   }else controls='<p>本海平旗，双方都不能干预。首领按原定招式「'+esc(d.moves[d.step])+'」起手。</p>';
   return '<h3>'+S.foes[d.id].name+' · '+(d.side===1?'我方调令':d.side<0?'敌方调令':'平旗')+'</h3>'+controls+
    row(B('port:'+r.row+':0','查看首领 ›','prime'))
  }
  function scout(r,h,z){
   const list=z.choices.map((i,k)=>{
    const p=report(z,i),v=r.map[r.row][i],label=v.hunter!=null?'宿敌':S.nodes[v.kind][0];
    return B('port:'+r.row+':'+i,'<span><strong>第 '+(i+1)+' 道 · '+label+'</strong><small>'+z.clues[k]+'</small></span>'+
     '<span class="riskGauge '+p.cls+'"><i style="width:'+(z.revealed?(p.cls==='red'?100:0):z.risk[k])+'%"></i></span><b>'+p.title+' ›</b>','huntChoice')
   }).join('');
   const scout=h.scouted?'探旗已用':r.compass<1?'罗盘不足':'探旗 · 1 罗盘';
   return '<div class="huntActions">'+B('do:hunt:0',scout,'',z.reverse||z.revealed||h.scouted||r.compass<1)+
     B('do:hunt:1',z.reverse?'撤销反伏':h.reversed?'反伏已用':'反伏 · 猜中得 18 钱',z.reverse?'on':'',z.revealed||h.reversed)+'</div>'+
     '<div class="huntLanes">'+list+'</div>'+
     '<p>宿敌更看重「'+P.policies[z.leader]+'」这类选择。每站只伏击一条路，换位只移动站点，伏兵留在原道。</p>'
  }
  function panel(r){
   const h=r.hunt,z=P.active(r),d=h.final,foe=S.foes[r.charter.rival];
   const history=h.results.map(x=>'<div>'+tag('第 '+(x.row+1)+' 站')+
    '<span>'+['绕行','探旗','反伏'][x.method]+' · 走第 '+(x.route+1)+' 道，伏兵在第 '+(x.chosen+1)+' 道</span>'+
    tag(x.win?'夺旗 +'+x.money+' 钱':'失旗',x.win?'aqua':'warn')+'</div>').join('');
   const banner='<div class="huntHeader">'+monster(foe.id)+'<div><small>第 '+(r.act+1)+' 海 · 对阵 '+foe.name+'</small><strong>'+score(h)+'</strong><span>'+situation(h,z)+'</span></div></div>';
   const empty='<p>每海最多争三次旗。'+(h.results.length===3?'本海争夺已结束，等抵达首领站时结算调令。':'在至少有两条可行航道的岔口，宿敌才会设伏。')+'</p>';
   return box('猎航 · '+(d?'首领调令':'争旗军情'),banner+(d?opening(r,d):z?scout(r,h,z):empty)+
    '<details class="huntRules"'+(!d&&!h.turns?' open':'')+'><summary>如何争旗 · 本海 '+h.results.length+' / 3</summary>'+
    '<p>每海前三个可选岔口，宿敌先埋伏，再由你选路。绕开得一旗与 10 钱。失手时对方得旗。每海各有一次探旗和反伏，同一站不能兼用。</p>'+
    '<p>探旗花 1 罗盘，立即揭开伏兵。反伏则要主动撞上伏兵，成功得一旗与 18 钱，靠岸前可撤销。首领站按本海旗数决定谁能选首领第一招。失去调令还会招来首轮设伏。</p>'+
    '<p>宿敌从本航走过的路学习，不读你的标记、投票或手牌。已观察 '+h.turns+' 次选路。</p></details>'+
    (history?'<div class="huntHistory">'+history+'</div>':'')+row(B('close','回到海图')),'huntWindow')
  }
  function result(h){
   if(!h)return '';
   return row(tag('猎航夺旗 '+h.wins+' / '+h.turns,'gold'),tag('反伏得手 '+h.tricks),tag('掌握调令 '+h.orders+' / '+h.seas,'aqua'))
  }
  return {badge,strip,hint,panel,result}
 }
})(globalThis.ShanhaiLib);
