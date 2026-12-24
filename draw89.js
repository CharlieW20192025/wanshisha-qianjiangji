window.Draw89=(()=>{
'use strict';
const cards=[
 {name:'RTX 5070',cost:3800,rate:0,pity:0,range:[1,2],desc:'凡品随礼，含元宝、经验与声望礼物。无武将。'},
 {name:'RTX 5070 Ti',cost:12000,rate:.0035,pity:288,range:[2,3],desc:'凡品、精良随礼和互动道具。武将限凡品、精良。'},
 {name:'RTX 5080',cost:24000,rate:.009,pity:168,range:[3,5],desc:'增加史诗随礼、点将卡和换将卡。武将限凡品、精良、史诗。'}
];
const title=['凡品','精良','史诗'],q=['fine','rare','epic'],color=['#82ebc6','#72cbff','#dfa2ff'];
function item(i){const c=cards[i];return {...Club82.item,id:Seals86.id(1)+1+i,name:c.name,desc:c.desc,lite89:i,q:q[i],qName:title[i],qColor:color[i],source:'天机阁 · 切换显卡'}}
const art=i=>'<span class="gpu89" style="background-position:'+(i%2*100)+'% '+(i<2?0:100)+'%"><small>'+cards[i].name+'</small></span>';
let root,holder,index=0,confirm=null;
const count=i=>Math.max(0,PROFILE.bag?.items?.[item(i).id]||0);
const button=(k,t,s='')=>'<button data-d89="'+k+'" class="'+s+'">'+t+'</button>';
const fmt=n=>n.toLocaleString('zh-CN');
function render(msg=''){
 const i=index,c=cards[i],s=PROFILE.draw89?.[i]||{};
 root.innerHTML='<header><h2>天机阁 · 分档招募</h2>'+button('x','✕')+'</header><div class="body89"><div class="buttons89">'+[0,1,2,3].map(j=>button('tab:'+j,['5070','5070 Ti','5080','5090'][j],i===j?'primary89':'')).join('')+'</div><div class="banner89">'+art(i)+'<div><h3>'+c.name+'</h3><b>库存 '+fmt(count(i))+' 张</b><p>每抽 '+c.range.join('–')+' 件小道具 · '+[1.2,2.5,4][i]+'% 含奇物</p></div></div><p>'+c.desc+(i?' 出将率 '+(c.rate*100).toFixed(2)+'%，'+c.pity+' 抽保底。已集齐时额外赠送三份随礼。':'')+'</p>'+
 (i?'<p>独立保底 '+(s.progress||0)+' / '+c.pity+'　累计 '+(s.draws||0)+' 抽</p>':'<p>累计 '+(s.draws||0)+' 抽</p>')+
 '<div class="buttons89">'+[1,10,128].map(n=>button('pull:'+n,n+' 抽','primary89')).join('')+'</div><p>'+Thursday86.tag()+'</p><div class="buttons89">'+[1,10,128].map(n=>button('buy:'+n,n+' 张<br><small>'+fmt(Thursday86.price(n*c.cost,n))+' 元宝</small>')).join('')+'</div><div id="result89" aria-live="polite">'+msg+'</div>'+
 (s.last?'<details '+(msg?'open':'')+'><summary>上次招募 · '+s.last.n+' 抽</summary><p>'+s.last.names.join('、')+'</p><div class="loot89">'+Object.entries(s.last.loot).map(([id,n])=>{const it=WSS_ITEMS.get(id);return '<span style="color:'+it.qColor+'">'+it.name+' × '+n+'</span>'}).join('')+'</div></details>':'')+'</div>'
}
function open(i=0){
 if(gachaBusy||!cards[i])return;
 if(!root){
  root=document.createElement('dialog');root.id='draw89';document.body.append(root);root.addEventListener('click',action)
 }
 holder=PROFILE;index=i;confirm=null;render();if(!root.open)root.showModal()
}
function batch(i,n){
 const c=cards[i],id=item(i).id,bag=Gifts813.bagWith({}),ids=PROFILE.unlockedIds.slice(),set=new Set(ids),draw89={...PROFILE.draw89},s={...draw89[i]},loot={},names=[];
 const pick=a=>a[Math.floor(Math.random()*a.length)];
 const pool=ALL_HEROES.filter(h=>i&&q.slice(0,i+1).includes(h.q)&&!set.has(h.id)&&!isHeroUnlocked(h.id));
 const table=Gifts813.items.filter(h=>q.slice(0,i+1).includes(h.q)).map(h=>h.id);
 if(i)table.push(...Loot822.keys.map((_,k)=>Club82.id+k+1));
 if(i===2)table.push(Seals86.id(0),Seals86.id(1));
 if(!PROFILE.cheat822?.free){if(count(i)<n)return null;bag.items[id]-=n;if(!bag.items[id])delete bag.items[id]}
 for(let j=0;j<n;j++){
  let qty=c.range[0]+Math.floor(Math.random()*(c.range[1]-c.range[0]+1));
  if(i){
   s.progress=(s.progress||0)+1;
   if(s.progress>=c.pity||Math.random()<c.rate||PROFILE.cheat822?.hero){
    s.progress=0;
    if(pool.length){const h=pool.splice(Math.floor(Math.random()*pool.length),1)[0];ids.push(h.id);names.push(h.n)}
    else qty+=3
   }
  }
  for(let k=0;k<qty;k++){const x=(k===0?Relics891.draw(i):0)||pick(table);loot[x]=(loot[x]||0)+1;bag.items[x]=(bag.items[x]||0)+1}
 }
 s.draws=(s.draws||0)+n;s.last={loot,names,n};draw89[i]=s;
 return {bag,unlockedIds:ids,draw89}
}
function action(e){
 const el=e.target.closest('[data-d89]');if(!el||!el.isConnected)return;
 if(holder!==PROFILE||gachaBusy||!Credit89.check())return root.close();
 const [k,v]=el.dataset.d89.split(':'),n=+v,i=index,c=cards[i];
 if(k==='x'||k==='tab'&&n===3){root.close();if(k==='tab'&&document.getElementById('shop82').open)document.getElementById('shop82').close();if(k==='tab')switchTab('gacha');return}
 if(k==='tab')return open(n);
 if(k==='cancel'){confirm=null;return render()}
 if(k==='buy'&&[1,10,128].includes(n)){
  confirm={n,cost:Thursday86.price(c.cost*n,n),day:getTodayKey()};
  return render('<p>购入 '+c.name+' × '+n+'，共 '+fmt(confirm.cost)+' 元宝</p>'+button('cancel','取消')+button('pay','确认购入','primary89'))
 }
 if(k==='pay'&&confirm){
  const o=confirm;confirm=null;
  if(getTodayKey()!==o.day||o.cost!==Thursday86.price(c.cost*o.n,o.n))return render('报价已更新，请重新确认。');
  if(PROFILE.yuanbao<o.cost)return render('元宝不足。');
  return render(W81.persist({yuanbao:PROFILE.yuanbao-o.cost,bag:Gifts813.bagWith({[item(i).id]:o.n}),...Thursday86.charge(o.n)})?'已存入行囊':'存储失败，未扣款')
 }
 if(k==='pull'&&[1,10,128].includes(n)){
  confirm=null;const patch=batch(i,n);if(!patch)return render('库存不足，请先购入本档道具。');
  if(!W81.persist(patch))return render('存储失败，本次抽取已取消');
  const last=patch.draw89[i].last;render('获得 '+Object.values(last.loot).reduce((a,b)=>a+b,0)+' 件道具 · 出将 '+last.names.length+' 位');
  renderGachaView();root.querySelector('#result89').scrollIntoView({block:'nearest'})
 }
}
function pack(...n){return Object.fromEntries(n.flatMap((qty,i)=>qty>0?[[item(i).id,qty]]:[]))}
function give(patch,...n){
 const base=patch.bag||PROFILE.bag,items={...base?.items};
 for(const [id,count] of Object.entries(pack(...n)))items[id]=(items[id]||0)+count;
 patch.bag={...base,items};
 return n.map((v,i)=>v?cards[i].name+' ×'+v:'').filter(Boolean).join('、')
}
function roll(patch,count=1,chance=1){
 const a=[0,0,0];for(let j=0;j<count;j++)if(Math.random()<chance){const r=Math.random();a[r<.59?0:r<.88?1:2]++}
 return a.some(Boolean)?give(patch,...a):''
}
return {open,item,art,cards,batch,pack,give,roll}
})();
