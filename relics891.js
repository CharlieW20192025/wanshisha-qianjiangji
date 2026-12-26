/* 万象奇物 · item IDs follow the fixed revival card. Uses the same bag and commit
   path as the store. No reward here creates currency, credit or a new contract. */
window.Relics891=(()=>{
'use strict';
const base=()=>Seals86.id(1)+5;
const names='鸣阵鼓 玄甲镜 聚潮珠 流光漏 破阵檄 飞羽书 风云帖 山海图 朱雀印 白虎印 青龙印 玄武印 星罗仪 玲珑匣 紫微骰 金翎扇'.split(' ');
const modes=['常规','一纸风云','扑克馆','鹤影潮生'];
const routes=[[0,1],[1,3],[2,0],[0,1,2,3]];
const desc=[
 '标准单人对局，开局全场各摸一张。手牌更多，敌手同样会提速。',
 '标准单人对局，开局少摸一张，换取两点护盾。以手牌换生存。',
 '鹤影潮生新局，拾取半径扩大 35%，最大生命降低 8%。',
 '鹤影潮生新局，额外两次刷新机会，初始攻击力降低 6%。',
 ...routes.map((r,i)=>'依次取胜　'+r.map(x=>modes[x]).join(' → ')+'。完成得玲珑匣 × '+(i===3?2:1)+(i===3?' 和金翎扇 × 1。':'')),
 ...modes.map((m,i)=>m+' 胜局可得。四象各一枚可合成金翎扇。两枚同印可换一枚相邻印。'),
 '化为任意一枚四象印，补上缺少的一象。',
 '任选一份补给，立即送入行囊。',
 '改变当前接力中下一站的模式，三选一。已达成的站点保留。',
 '以四象合成，换取点将、续战或招募套装。'
];
const pack=(...ids)=>ids.reduce((a,i)=>{const k=base()+i;a[k]=(a[k]||0)+1;return a},{});
const has=i=>Number.isInteger(i)&&i>=0&&i<16;
const item=i=>({id:base()+i,relic891:i,cat:'wonder',catName:'万象奇物',name:names[i],source:'战利、征程、随礼与熔铸',era:'天工',q:i===15?'mythic':i>=12?'legendary':'epic',qName:i===15?'神话':i>=12?'传说':'史诗',qColor:i===15?'#ff97c6':i>=12?'#ffcd73':'#b6a1ff',sell:0,verb:'奇物阁',icon:'✦',desc:desc[i]});
const icon=i=>'<i aria-hidden="true" class="gem891" style="background-position:'+(i%4*100/3)+'% '+(Math.floor(i/4)*100/3)+'%"></i>';
const count=i=>Number(PROFILE.bag?.items?.[base()+i])||0;
const fresh=()=>{
 const v=PROFILE.odd891||{},k=getTodayKey();
 const s={...v,task:v.task?{...v.task,path:v.task.path.slice()}:null,history:(v.history||[]).slice()};
 if(s.day!==k)Object.assign(s,{day:k,drops:{},salvage:0});
 else s.drops={...s.drops};
 return s
};
function note(s,line){s.history=[line,...s.history].slice(0,8)}
function give(s,ids,target=PROFILE){
 if(!ids.length)return '';
 const loot=pack(...ids);
 target.bag=Gifts813.bagWith(loot,target.bag);
 const line=Object.entries(loot).map(([k,n])=>names[k-base()]+(n>1?' ×'+n:'')).join('、');
 note(s,line);target.odd891=s;return line
}
// Only first three victories of each type per day drop seals. Contracts
// continue after the daily limit. Losses and exits never advance a contract.
function victory(m){
 if(!Number.isInteger(m)||!modes[m])return '';
 const s=fresh(),ids=[],t=s.task;
 if(!(s.drops[m]>=3)){s.drops[m]=(s.drops[m]||0)+1;ids.push(m+8);if(s.drops[m]===1)ids.push(m+4)}
 let line='';
 if(t&&t.path[t.step]===m){
  if(++t.step===t.path.length){
   ids.push(13);if(t.id===7)ids.push(13,15);
   line=names[t.id]+' 达成';s.task=null
  }else line=names[t.id]+' · 下一站 '+modes[t.path[t.step]];
  note(s,line);PROFILE.odd891=s
 }
 return [line,give(s,ids)].filter(Boolean).join(' · ')
}
const pools={day:[0,1,2,3,4,5,6,7,14],feat:[8,9,10,11,14,12],event:[4,5,6,7,12,13,14],box:[0,1,2,3,8,9,10,11]};
const pick=a=>a[Math.floor(Math.random()*a.length)];
function drop(source,n=1,target=PROFILE){
 const s=fresh(),ids=[],limit={day:12,feat:8,event:6,box:5}[source];
 const left=limit-(s.drops[source]||0);
 for(let j=0;j<Math.min(left,n);j++)if(source!=='box'||Math.random()<.15)ids.push(pick(pools[source]));
 if(!ids.length)return '';
 s.drops[source]=(s.drops[source]||0)+ids.length;return give(s,ids,target)
}
function draw(i){return Math.random()<[.012,.025,.04][i]?base()+pick(i===0?[8,9,10,11]:i===1?pools.box:pools.day):0}
function useSlot(m){
 const s=fresh(),i=s.slot;
 if(!has(i)||i>=4||Math.floor(i/2)!==m||!count(i))return -1;
 delete s.slot;note(s,'出征 · '+names[i]);
 const bag=Gifts813.bagWith({[base()+i]:-1});
 if(!bag.items[base()+i])delete bag.items[base()+i];
 return W81.persist({bag,odd891:s},true)?i:-1
}
function gear(r){
 const i=useSlot(1);
 if(i===2){r.range*=1.35;r.max*=.92}
 if(i===3){r.rolls+=2;r.power*=.94}
 if(i>=0)r.relic891=names[i]
}
const bundles=i=>i===13?[
 ['换将卡 × 2',Seals86.pack(0,2)],['复活卡 × 1',{[base()-1]:1}],['RTX 5080 × 1',Draw89.pack(0,0,1)]
]:[
 ['点将卡 × 2 · 换将卡 × 3',Seals86.pack(2,3)],['复活卡 × 3',{[base()-1]:3}],['RTX 5090 × 2',{[Club82.id]:2}]
];
function recipes(i,s){
 const take={[base()+i]:1};
 if(i<4)return [[s.slot===i?'取消携带':'携带至下一局',{}, {},v=>{if(v.slot===i)delete v.slot;else v.slot=i}]];
 if(i<8)return s.task?[]:[['接下委托',take,{},v=>{v.task={id:i,path:routes[i-4].slice(),step:0}}]];
 if(i<12)return [['四象合璧 · 合成金翎扇',pack(8,9,10,11),pack(15)],...[1,3].map(k=>{const j=8+(i+k)%4;return ['两枚换一枚'+names[j],pack(i,i),pack(j)]})];
 if(i===12)return modes.map((_,j)=>['凝结'+names[8+j],take,pack(8+j)]);
 if(i===14){
  if(!s.task)return [];
  const t=s.task;
  return modes.flatMap((m,j)=>t.path[t.step]===j?[]:[['下一站改为'+m,take,{},v=>{v.task.path[v.task.step]=j}]])
 }
 return bundles(i).map(([label,gift])=>[label,take,gift])
}
function distill(id,s){
 if(window.Treasury113?.locked(+id))return [];
 const it=WSS_ITEMS.get(id);
 if(!it||id>=Club82.id||s.salvage>=5||!(PROFILE.bag?.items?.[id]>0))return [];
 const core={chest:13,token:4,shard:12,key:14,talisman:2,voucher:0,relic:7,material:8};
 const j=core[it.cat]??(id%4),rare=['legendary','mythic','prestige'].includes(it.q);
 const amt=rare?1:it.q==='epic'?2:4;
 return [[it.name+' × '+amt+' → '+names[j],{[id]:amt},pack(j),v=>v.salvage++]]
}
function afford(cost){return Object.entries(cost).every(([k,n])=>(PROFILE.bag?.items?.[k]||0)>=n)}
let root,owner,selected=0,source=0,tab=0;
function transact(j){
 if(owner!==PROFILE||!root.open)return;
 const s=fresh(),row=(source?distill(source,s):recipes(selected,s))[j];
 if(!row)return;
 const [line,cost,gift,mutate]=row;
 if(!afford(cost)||!source&&!count(selected))return render('库存不足');
 const diff={...gift};for(const [k,n] of Object.entries(cost))diff[k]=(diff[k]||0)-n;
 mutate?.(s);note(s,line);
 const bag=Gifts813.bagWith(diff);
 for(const k of Object.keys(diff))if(!bag.items[k])delete bag.items[k];
 if(!W81.persist({bag,odd891:s}))return render('存档写入失败，未消耗道具');
 if(source){selected=Number(Object.keys(gift)[0])-base();source=0;tab=Math.floor(selected/4)}
 render('已完成 · '+line)
}
function render(msg=''){
 const s=fresh(),t=s.task,i=selected;
 const b=(cmd,label,off=false,cls='')=>'<button type="button" data-odd="'+cmd+'" class="'+cls+'" '+(off?'disabled':'')+'>'+label+'</button>';
 const rows=source?distill(source,s):recipes(i,s),progress=t?names[t.id]+'　'+t.path.map((x,j)=>j<t.step?'✓'+modes[x]:j===t.step?'【'+modes[x]+'】':modes[x]).join(' → '):'尚未接取';
 const tips=['单槽携带，可随时改选。只在匹配模式的新局扣除。常规仅限标准单人身份或单挑，联机、教学、定制和试炼均无效。','同时接一份，失败不倒退。按顺序在各模式取胜，无尽需击败首领再结算。','各模式每日前三胜各掉一印，首胜另得一封委托。','战书结算、活动、成就或四象合璧可得。'];
 root.innerHTML='<header><h2>万象奇物阁</h2>'+b('x','返回行囊')+'</header><div class="oddroll"><div class="oddlead">战备　'+(names[s.slot]||'未携带')+'<br>接力　'+progress+'</div>'+
 '<nav>'+['战备','接力','四象','珍玩'].map((v,k)=>b('t'+k,v,false,tab===k?'lit':'')).join('')+'</nav>'+
 '<div class="oddrack">'+Array.from({length:4},(_,j)=>{const k=j+4*tab;return b('i'+k,icon(k)+names[k]+'<small>×'+count(k)+'</small>',false,k===i?'lit':'')}).join('')+'</div>'+
 '<section><b>'+(source?'旧物再造 · 今日 '+s.salvage+' / 5':names[i])+'</b><p>'+(source?'熔铸后原道具会消耗，保留其他同名道具。':desc[i])+'</p>'+
 rows.map(([title,cost],j)=>b('a'+j,title,!afford(cost)||!source&&!count(i))).join('')+
 (!rows.length?'<p>'+(source?'今日熔铸次数已用尽':s.task?'请先完成当前接力':'请先接一份委托')+'</p>':'')+'</section>'+
 '<output aria-live="polite">'+msg+'</output><p>'+tips[tab]+'</p><details><summary>获取途径与最近记录</summary><p>每日最多从征程获得 12 件，成就 8 件，活动 6 件，开箱与随礼共 5 件。另可选中行囊旧物熔铸，每日 5 次。四档招募也有机会获得奇物。</p>'+
 s.history.map(line=>'<p>✦ '+String(line).replaceAll('&','&amp;').replaceAll('<','&lt;')+'</p>').join('')+'</details></div>'
}
function open(i=0,id=0){
 if(!root){
  root=document.createElement('dialog');root.id='odd891';root.setAttribute('aria-label','万象奇物阁');document.body.append(root);
  root.onclick=e=>{
   const cmd=e.target.closest('[data-odd]')?.dataset.odd;if(!cmd)return;
   if(owner!==PROFILE||cmd==='x')return root.close();
   const j=+cmd.slice(1);
   if(cmd[0]==='a')return transact(j);
   source=0;selected=cmd[0]==='t'?4*j:j;tab=Math.floor(selected/4);render()
  };
  root.onclose=()=>{owner=null;window.refreshBag891?.()}
 }
 owner=PROFILE;source=id;selected=has(i)?i:0;tab=Math.floor(selected/4);render();if(!root.open)root.showModal()
}
return {base,item,icon,pack,drop,draw,victory,useSlot,gear,open,names}
})();