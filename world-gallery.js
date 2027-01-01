/* 万境画集 • 分页、收藏、还原、预览与离线画册 */
const WorldGallery=(()=>{
 'use strict';
 const boxKey='wanshisha-realms-v1',fmt=n=>String(n).padStart(4,'0'),serial=n=>String(n).padStart(2,'0');
 const $=id=>document.getElementById(id);
 const seasons=['spring','summer','autumn','winter'];
 const covers=new Map(),catalog=new Map(),frames=new Map();
 let library=[],onlyNew=[],pref,pane,apply,restart,custom,api,opened,sel,renderClock=0;
 const safeList=a=>Array.isArray(a)?a.filter(x=>catalog.has(x)):[];
 const starList=()=>safeList(pref().galleryStars);
 const lastList=()=>safeList(pref().galleryRecent);
 const starSet=()=>new Set(starList());
 const remember=()=>{if(typeof saveProfile==='function')saveProfile()};
 // 万境画集 · 画卷独立计价。预览、收藏、信用卡皮肤和离线文件都不代表购买。
 const entrance134=Object.freeze({id:'foyer134',name:'初见大厅',base:'ink/worlds-sky.webp',season:'spring',variant:0,weather:'crane'});
 const steps134=[
   [18000,45,2],[45000,60,5],[98000,80,9],[168000,110,15],
   [288000,150,23],[468000,210,35],[788000,300,50],[1288000,420,72]
 ];
 const prices134=new Map();
 function assign134(b){
   // 每一卷都有低阶和高阶作品。依据固定编号分级，筛选、翻页、导入和换语言不影响价格。
   if(b.id==='stellar-morpho'){prices134.set(b.id,Object.freeze({gold:0,achievements:0,level:0}));return}
    const code=b.ordinal?b.ordinal-1:b.edition120?2:b.variant;
   const tier=b.ordinal?(b.pos+3*(b.vol-1))%8:code%8;
   const [gold,achievements,level]=steps134[tier];
   prices134.set(b.id,Object.freeze({gold,achievements,level}))
 }
 const quote134=id=>prices134.get(id);
 function owned134(id){
   if(!prices134.has(id)||typeof PROFILE==='undefined'||!PROFILE)return false;
   const paid=PROFILE.galleryPaid134?.[id];
   return Number.isSafeInteger(paid)&&paid>0
 }
 const canUse134=id=>owned134(id)||(id==='stellar-morpho'&&catalog.has(id));
 function valid134(id){return canUse134(id)?catalog.get(id):entrance134}
 function goals134(){
   buildAchievementsCatalog();
   let done=0;
   for(const a of eligible85())if(isAchievementDone(a))done++;
   const level=Number(PROFILE.level);
   return {gold:Number.isSafeInteger(PROFILE.yuanbao)?PROFILE.yuanbao:0,achievements:done,
     level:level>0?Math.min(Math.floor(level),Number.MAX_SAFE_INTEGER):1}
 }
 const enough134=(p,q)=>p.gold>=q.gold&&p.level>=q.level&&p.achievements>=q.achievements;
 const cash134=n=>n.toLocaleString('zh-CN');
 let shelf134,offer134=()=>false,reset134=()=>{};
 function walletCurrent134(){
   if(!Credit89.check())return false;
   try{
     const stored=JSON.parse(localStorage.getItem('wanshisha_profile_v3')||'null');
     return !!stored&&stored.yuanbao===PROFILE.yuanbao&&String(stored.level||1)===String(PROFILE.level||1)
       &&JSON.stringify(stored.galleryPaid134||{})===JSON.stringify(PROFILE.galleryPaid134||{})
   }catch{return false}
 }
 function pay134(b,holder,account){
   if(!b||catalog.get(b.id)!==b||holder!==PROFILE||account!==Credit89.who())return '账号已切换，请重新打开画集。';
   if(canUse134(b.id))return '已可使用，无需付费。';
   const price=quote134(b.id),now=goals134();
   if(!price||!enough134(now,price))return '条件已变化，请核对元宝、成就和等级。';
   if(!walletCurrent134())return '存档已变动，请刷新后再购买。';
   const bgPref={...pref(),activeId:b.id};
   note(b,bgPref);
   // 一次提交扣款、永久购买记录和当前背景，失败时三者均不改变。
   if(!W81.persist({yuanbao:now.gold-price.gold,bgPref,
     galleryPaid134:{...PROFILE.galleryPaid134,[b.id]:price.gold}}))return '保存失败，未扣元宝，请重试。';
   return ''
 }
 const codes='crane leaf lantern mist bloom snow aurora ember gear sand neon rain dawn tides storm stars'.split(' ');
 function extend(bgs){
   library=bgs;
   for(const [vol,pack,entries] of WssAlbums){
     const thumb='ink/realms/vol'+serial(vol)+'.webp',key='v'+vol;
     covers.set(key,pack);
     const list=entries.map(([name,tags,w,s,bytes],j)=>{
       const ordinal=(vol-1)*32+j+1,num=fmt(ordinal);
       const x={id:'realm-'+num,cat:'realm',vol,pack,ordinal,key,pos:j,name,bytes,tags,num,weather:codes[w],season:seasons[s],variant:ordinal+71,
         prompt:pack+' · '+name+' · '+tags,base:'ink/realms/'+num+'.webp',thumb,tint:'none',filter:'none'};
       bgs.push(x);onlyNew.push(x);return x
     });
     frames.set(key,list)
   }
   // 既有画卷沿用原 ID，导入图、收藏和设备间的选择都继续有效。
   const painted=[
     [0,"court",78,"crane","云海 楼阙 飞鹤 明月",605258],
     [609,"mill1",85,"dawn","禾田 风车 麦浪 夏日 山路",748780],
     [1089,"library",17,"stars","书院 蔷薇 夜枭 星盘",737520],
     [801,"coral",25,"tides","沉城 玫瑰窗 鲸鲨 珊瑚",890196],
     [617,"mill2",15,"mist","风车 暮色 木舟 鸢尾",515734],
     [833,"neon",86,"rain","电车 港湾 霓虹 小猫",817186],
     [257,"fjord",23,"snow","北海 霜舟 极光 维京",551326],
     [625,"mill3",74,"leaf","风车 磨坊 梯田 金秋",732952],
     [641,"whale",79,"bloom","天空 云鲸 天文台 飞行",688638],
     [1185,"forest",80,"rain","雨林 雨蛙 秘境 蘑菇",776530],
     [633,"mill4",76,"storm","风车 悬崖 海浪 帆船",733308],
     [769,"orbit",41,"gear","空间站 星环 温室 园丁",632430]
   ].map(([n,file,focus,weather,tags,bytes])=>{
     const dir='ink/editions120/'+file;
     const b=n?onlyNew[n-1]:{id:'court120',cat:'special',key:'premiere',pack:'本期新绘',name:'云阙鸣鹤',variant:1352,season:'spring',filter:'none',tint:'none'};
     if(!n)bgs.push(b);
     return Object.assign(b,{edition120:true,focus,weather,tags,bytes,base:dir+'.webp',thumb:dir+'-mini.webp',prompt:b.name+' · '+tags})
   });
   const restored=window.StellarPaint;
   if(restored?.wing){
     const {base,thumb,plate,bytes}=restored.wing;
     const wing={id:'stellar-morpho',cat:'special',key:'premiere',pack:'本期新绘',name:'星海蝶影',variant:1353,season:'winter',weather:'stars',
       focus:55,filter:'none',tint:'none',base,thumb,plate,bytes,edition120:true,
       tags:'星空 太空 星空蝶影 宇宙 宇航员 蝶翼 蝴蝶 动态 高清 漫画 星辰',prompt:'星海蝶影 · 蝶翼上的群星'};
     bgs.push(wing);painted.unshift(wing)
   }
   // 苏州各卷独立分组，按新增编号续排，旧存档与自定义图片继续按原 ID 读取。
   function cityScenes(key,pack,ids){
     const vol=Number(key.slice(1));
     const rows=(ids||[]).map((ordinal,pos)=>{
       const art=restored.entries[ordinal],num=fmt(ordinal),name=art.title;
       const b={id:'realm-'+num,cat:'realm',key,vol,pack,ordinal,num,pos,name,chapter:1+Math.floor(pos/10),
         section:art.section,weather:art.weather,season:art.season,variant:ordinal+73,tags:art.section,
         prompt:pack+' · '+name+' · '+art.tags,base:art.base,thumb:art.thumb,bytes:art.bytes,tint:'none',filter:'none'};
       bgs.push(b);onlyNew.push(b);return b
     });
     if(rows.length)covers.set(key,pack);
     return rows
   }
   frames.set('v41',cityScenes('v41','苏州 · 姑苏风物',restored?.suzhou));
   frames.set('v42',cityScenes('v42','现代苏州 · 城市脉动',restored?.metro));
   frames.set('v43',cityScenes('v43','苏州新区 · 狮山新境',restored?.district));
   frames.set('v44',cityScenes('v44','江苏大学 · 学府路301号',restored?.jiangda));
   const repainted=[];
   for(const [num,art] of Object.entries(restored?.entries||{})){
     const b=onlyNew[+num-1];if(!b||b.edition120)continue;
     const {base,thumb,bytes,focus,illumination,tags}=art;
     Object.assign(b,{base,thumb,bytes,focus,illumination,edition120:true,repaint:true,tags:b.tags+' '+tags});
     repainted.push(b)
   }
   const masterById=new Map(bgs.map(b=>[b.id,b]));
   for(const b of bgs){
     const old=restored?.classic?.[b.id];
     if(old){
       b.bytes=old.bytes;
       b.illumination={kind:b.weather,lights:old.lights,space:b.ordinal===769||b.ordinal>=289&&b.ordinal<=309};
     }
   }
   for(const [num,opt] of Object.entries(restored?.variations||{})){
     const b=onlyNew[+num-1],origin=masterById.get(opt.source);
     if(!b||!origin||b.edition120||origin.variantSource)continue;
     const illumination={...origin.illumination,...opt,space:!!opt.space};
     Object.assign(b,{base:origin.base,thumb:origin.thumb,bytes:origin.bytes,focus:origin.focus||50,illumination,
       variantSource:origin.id,climate:opt.label,edition120:true,repaint:true,
       tags:b.tags+' 高画质 高清 动态 '+origin.name+' '+opt.label,prompt:b.name+' · '+origin.name+' · '+opt.label});
     if(origin.vol&&!origin.edition120)b.atlasPos=origin.pos;
     repainted.push(b)
   }
   const family=new Map();
   for(const b of bgs){if(!family.has(b.base))family.set(b.base,[]);family.get(b.base).push(b)}
   for(const shared of family.values())if(shared.length>1)for(const b of shared)b.cuts=shared.length;
   const originalPaintings=repainted.filter(b=>!b.variantSource&&!restored?.entries?.[b.ordinal]?.archive);
   const firstLook=[1401,1402,1404,1410,1413,1414,1408,1411,1415,1417,1420,1331,1381,1341,1383,1355,1393,1367,1387,1371,1397,1334,1385,1359,1395,1380,1400,1281,1291,1301,1311,1321,1282,1294,1304,1316,1326,...(restored?.reverie||[]),...(restored?.wonders||[]),...(restored?.prism||[]),...(restored?.latest||[]),315,258,773,545,1001,417,310,777,353,1007,267,320,481,642,994,775,577,352,865,787,673,1003,385,1011,316,789,737,325,513,1002,311];
   const debuts=[...new Set([painted[0],...firstLook.map(n=>onlyNew[n-1]).filter(b=>originalPaintings.includes(b)),...originalPaintings,...painted])].filter(Boolean);
   frames.set('premiere',debuts);
   frames.set('reverie',(restored?.reverie||[]).map(n=>onlyNew[n-1]).filter(b=>b?.illumination?.cloudSong));
   frames.set('cloudsong',(restored?.cloudsong||[]).map(n=>onlyNew[n-1]).filter(b=>b?.illumination?.cloudSong));
   frames.set('wonders',(restored?.wonders||[]).map(n=>onlyNew[n-1]).filter(b=>b?.repaint&&!b.variantSource));
   frames.set('prism',(restored?.prism||[]).map(n=>onlyNew[n-1]).filter(b=>b?.repaint&&!b.variantSource));
   frames.set('starglow',(restored?.latest||[]).map(n=>onlyNew[n-1]).filter(b=>b?.repaint&&!b.variantSource));
   frames.set('cosmic',[...painted.filter(b=>b.id==='stellar-morpho'||b.ordinal===769),...repainted.filter(b=>b.illumination?.space&&!b.variantSource),...onlyNew.filter(b=>b.illumination?.space&&!b.repaint&&b.ordinal!==769),...repainted.filter(b=>b.illumination?.space&&b.variantSource)]);
   frames.set('repaint',repainted);
   // 轮播时交错排列不同题材。完整分册保留全部变体，已选范围不变。
   const groups=[...frames].filter(([k])=>/^v[1-8]$/.test(k)).map(([,items])=>items);
   groups.push(frames.get('v10').slice(0,24),bgs.filter(b=>!b.vol&&!b.edition120));
   const selection=[...new Set([...debuts.slice(0,32),...painted])];
   const highlights=[315,770,993,310,320,317,321,342,781,1009,333,787,773,1018,312,788,347,1024,352];
   const chosen=new Set(selection);
   for(const n of highlights){
     const b=onlyNew[n-1];if(!b?.repaint||chosen.has(b))continue;
     selection.push(b);chosen.add(b)
   }
   for(let row=0;row<Math.max(...groups.map(v=>v.length));row++)for(const group of groups)if(group[row]&&!chosen.has(group[row]))selection.push(group[row]);
   frames.set('selection',selection);
   for(const b of bgs){
     assign134(b);catalog.set(b.id,b);b.lookup=(b.num||'')+' '+b.pack+' '+b.name+' '+(b.tags||b.prompt||'');
     b.lookup=b.lookup.toLowerCase();
   }
   frames.set('all',onlyNew.concat(library.filter(x=>!x.vol)));
   frames.set('fullSet',frames.get('all'));
   frames.set('classic',library.filter(x=>!x.vol&&!x.edition120&&!/^credit/.test(x.id)));
   for(const tag of ['season','china','world','lol','special','credit'])frames.set(tag,library.filter(x=>x.cat===tag));
 }
 function filter(k){
   if(k==='paid134')return library.filter(b=>owned134(b.id));
   if(k==='ready134')return library.filter(b=>!canUse134(b.id)&&enough134(shelf134,quote134(b.id)));
   if(k==='stars')return starList().map(x=>catalog.get(x));
   if(k==='recent')return lastList().map(x=>catalog.get(x));
   if(k==='custom')return library.filter(x=>custom[x.id]);
   return frames.get(k)||frames.get('all')
 }
 function scope(all,p){
   const key=p.galleryRange||'selection';
   if(key==='paid134')return all.filter(b=>owned134(b.id));
   const owned=all.filter(b=>canUse134(b.id));
   if(!owned.length)return [];
   if(!key||key==='all'||key==='ready134')return owned;
   const picks=filter(key).filter(b=>canUse134(b.id));
   return picks.length?picks:owned
 }
 function note(b,p){
   p.galleryRecent=[b.id,...safeList(p.galleryRecent).filter(id=>id!==b.id)].slice(0,32)
 }
 function url(b){
   return custom[b.id]||b.base
 }
 function tile(el,b,low=false){
   const imported=custom[b.id];
   const album=b.vol&&(!b.edition120||b.atlasPos!=null)&&(low||!imported);
   if(!album){
     el.style.backgroundSize='cover';el.style.backgroundPosition='center';
     el.style.backgroundImage='url('+JSON.stringify(imported&&!low?imported:b.thumb||b.base)+')'
   }else{
     el.style.backgroundImage='url('+b.thumb+')';el.style.backgroundSize='800% 400%';
     el.style.backgroundPosition=(((b.atlasPos??b.pos)%8)*100/7)+'% '+(((b.atlasPos??b.pos)>>3)*100/3)+'%'
   }
 }
 function fill(el,b,low){
   el.replaceChildren();
   if(!low)return;
   const v=document.createElement('span');v.className='waFallback';tile(v,b,true);el.appendChild(v)
 }
 const local=location.protocol==='file:';
 let known=new Set(),saving=false,cancel=false,owner=null;
 const absolute=p=>new URL(p,document.baseURI).href;
 const labelBytes=n=>n<1024*1024?(n/1024).toFixed(0)+' KB':(n/1048576).toFixed(1)+' MB';
 const total=list=>list.reduce((s,b)=>s+(b.bytes||0),0);
 async function syncSaved(){
   if(local||!window.isSecureContext||!('caches' in window))return;
   try{
     const db=await caches.open(boxKey);
     const stored=new Set((await db.keys()).map(r=>r.url.split('/').pop().split('.')[0]));
     await Promise.all(filter('premiere').filter(b=>b.vol&&!b.repaint).map(async b=>{
       if(!stored.has(saveId(b))&&await caches.match(absolute(b.base)))stored.add(saveId(b))
     }));
     known=stored
   }catch{}
 }
 const distinctFiles=rows=>Array.from(new Map(rows.map(b=>[b.base,b])).values());
 const saveId=b=>b.base.split('/').pop().split('.')[0];
 const isSaved=b=>local||known.has(saveId(b));
 async function media(b){
   const direct=url(b);
   if(!b.vol||direct!==b.base||local||navigator.serviceWorker?.controller||!window.isSecureContext||!('caches' in window))return direct;
   try{
     const got=b.edition120?await caches.match(absolute(b.base)):await (await caches.open(boxKey)).match(absolute(b.base));
     if(got)return URL.createObjectURL(await got.blob())
   }catch{}
   return direct
 }
 const release=u=>{if(u&&u.startsWith('blob:'))URL.revokeObjectURL(u)};
 function mount(opts){
   pref=opts.getPref;custom=opts.custom;apply=opts.apply;restart=opts.restart;
   pane=$('wss-bg-gallery-modal');
   window.StellarMotion?.bind();
   const grid=$('bg-gallery-grid'),index=$('waIndex'),catalogBar=$('waCatalog'),search=$('bg-search-input'),range=$('waRange'),timer=$('waInterval'),star=$('waFavFilter'),prefs=$('waPrefs'),peek=$('waPeek'),hd=$('waHd');
   const cityKeys=['v44','v42','v43','v41'].filter(k=>covers.has(k));
   const cityAliases=new Map();
   for(const name of ['现代苏州','苏州现代','modernsuzhou'])cityAliases.set(name,['v42','v43']);
   for(const name of ['苏州新区','新区现代','现代新区','苏州高新区','现代苏州新区','苏州新区现代','狮山新境','snd'])cityAliases.set(name,['v43']);
   cityAliases.set('城市脉动',['v42']);
   for(const name of ['江苏大学','江大','江大校园','镇江江大','镇江江苏大学','江苏大学本部','学府路301号','ujs','jsu','jiangda','jiangsuuniversity'])cityAliases.set(name,['v44']);
   const misc=[['selection','精选画卷'],['premiere','本期新绘'],...cityKeys.map(k=>[k,covers.get(k)]),['reverie','山海拾梦'],['cloudsong','云海奇谭'],['wonders','浮世奇景'],['prism','万象巡游'],['starglow','星海拾光'],['cosmic','星际巡航'],['repaint','焕新画卷'],['all','全部画卷'],['fullSet','全部版本'],['stars','我的收藏'],['recent','最近使用'],['custom','我的导入'],['classic','旧藏 · 三十二景'],['credit','凌霄卡景'],['season','梦核四季'],['china','华夏历代'],['world','世界文明'],['lol','符文之地'],['special','文墨至臻']];
   const sections=new Map(cityKeys.map(k=>{
     const rows=frames.get(k);
     return [k,['全部 '+rows.length+' 景',...new Set(rows.map(b=>b.section))]]
   }));
   let suGroup=0;
   let cat='selection',prior='selection',page=0,list=[],start=0,size=32,preview=-1,serialHD=0,handle='',lastActive,origin=null;
   const act=(id,fn)=>$(id).addEventListener('click',fn);
   const elem=(tag,cls,text)=>{const n=document.createElement(tag);if(cls)n.className=cls;if(text)n.textContent=text;return n};
   const btn=(s,cls,tip)=>{const n=elem('button',cls,s);n.type='button';if(tip){n.title=tip;n.setAttribute('aria-label',tip)}return n};
   const pressed=(n,on)=>n.setAttribute('aria-pressed',String(!!on));
   function hint134({el}){
     const id=el.dataset.bgPick,b=catalog.get(id);
     if(!b)return;
     if(b.id==='stellar-morpho')return {title:b.name,seal:'自带',meta:'万境画集 · 本期新绘',portrait:el.querySelector('.waThumb'),image:b.thumb,
       lead:'蝶翼掠过头盔，星光落进眼底。',body:['直接使用，放大可预览动态。'],foot:'在预览中可以开关动态效果。'};
     const q=quote134(id),owned=owned134(id),p=shelf134;
     const gap=(n,d)=>n>=d?'已满足':'还差 '+cash134(d-n);
     return {title:b.name,seal:owned?'已购':'画卷',meta:'万境画集 · '+b.pack,portrait:el.querySelector('.waThumb'),image:'ink/worlds-sky.webp',
       lead:owned?'已永久购入，轻点可直接使用。':cash134(q.gold)+' 元宝 · '+gap(p.gold,q.gold),
       body:owned?['无需再次付款。']:['成就 '+q.achievements+' 项 · '+gap(p.achievements,q.achievements),'等级 '+q.level+' 级 · '+gap(p.level,q.level)],
       foot:owned?'收藏后可加入放映。':'轻点查看详情，确认购买时才会扣款。'}
   }
   const addHints=()=>window.WssInkTips?.register(pane,hint134);
   if(window.WssInkTips)addHints();else window.addEventListener('DOMContentLoaded',addHints,{once:true});
   const sale=elem('dialog','waTrade134');
   sale.id='waTrade134';sale.setAttribute('aria-labelledby','waTradeName134');
   sale.innerHTML='<section class="waBill134"><div class="waArt134"><div id="waTradeArt134"></div><div class="waCaption134"><small id="waBook134"></small><h3 id="waTradeName134"></h3></div></div>'+
    '<div class="waTerms134"><div class="waKicker134">购入画卷 <span>永久使用</span></div><div id="waGoals134"></div>'+
    '<p id="waTradeHint134" role="status"></p><div class="waActions134"><button type="button" id="waCancel134">取消</button><button type="button" id="waBuy134"></button></div></div></section>';
   document.body.append(sale);
   const buy=$('waBuy134'),hint=$('waTradeHint134');
   let order=null;
   function drawOrder(b,error=''){
     const q=quote134(b.id),w=goals134(),fit=enough134(w,q),lines=$('waGoals134');
     $('waTradeName134').textContent=b.name;
     $('waBook134').textContent=b.pack+(b.num?'  /  '+b.num:'')+(b.climate&&!custom[b.id]?'  ·  '+b.climate:'');
     tile($('waTradeArt134'),b);
     lines.replaceChildren();
     for(const [key,label,unit] of [['gold','元宝',''],['achievements','成就',' 项'],['level','等级',' 级']]){
       const have=w[key],need=q[key],ok=have>=need,line=elem('div','waGate134');
       line.dataset.satisfied=String(ok);line.dataset.requirement=key;
       const numbers=elem('div','waValues134');
       numbers.append(elem('span','',label),elem('b','',cash134(have)+' / '+cash134(need)+unit),
         elem('small','',ok?'已满足':'差 '+cash134(need-have)+unit));
       const bar=elem('div','waTrack134'),ink=elem('i');
       ink.style.width=Math.max(0,Math.min(100,100*have/need))+'%';bar.append(ink);line.append(numbers,bar);lines.append(line)
     }
     const variantInfo=b.cuts>1&&!custom[b.id]?'同一底图有 '+b.cuts+' 种动态，仅解锁当前版本。':'';
     hint.textContent=error||variantInfo+(fit?'付款后剩 '+cash134(w.gold-q.gold)+' 元宝，立即设为背景。':'三项需同时满足。成就按已达成数量计算，无需先领奖。');
     buy.textContent=fit?'支付 '+cash134(q.gold)+' 元宝':'暂不可购';
     buy.disabled=!!error||!fit;
     sale.dataset.ready=String(fit&&!error);
   }
   offer134=id=>{
     const b=catalog.get(id);
     if(!b||sale.open||canUse134(id))return false;
     order={b,holder:PROFILE,account:Credit89.who()};
     drawOrder(b);sale.showModal();$('waCancel134').focus({preventScroll:true});return true
   };
   reset134=()=>{order=null;if(sale.open)sale.close()};
   $('waCancel134').onclick=reset134;
   sale.addEventListener('cancel',()=>{order=null});
   buy.onclick=()=>{
     if(!order||!sale.open||buy.disabled)return;
     const {b,holder,account}=order;
     buy.disabled=true;
     const reason=pay134(b,holder,account);
     if(reason){drawOrder(b,reason);return}
     reset134();owner=pref();apply(b.id,false);restart();
     if(!peek.hidden)hidePeek();else if(!pane.classList.contains('hidden'))render(false);
     const creditButton=document.querySelector('#vault89[open] [data-v89="wall"]');
     if(creditButton)creditButton.textContent='已设为大厅背景';
     if(typeof showToast==='function')showToast('已购入「'+b.name+'」并设为大厅背景')
   };
   window.addEventListener('wss-profile-loaded',()=>{
     reset134();owner=null;
     if(!peek.hidden){window.StellarMotion?.preview(null);serialHD++;peek.hidden=true;hd.removeAttribute('src');release(handle);handle=''}
     if(!pane.classList.contains('hidden')){cat=prior='selection';page=0;search.value=''}
   });

   const byAlbum=()=>covers.has(cat)?cat:list.find(b=>b.vol)?.key||(covers.has(catalog.get(pref().activeId)?.key)?catalog.get(pref().activeId).key:covers.keys().next().value);
   const options=[...covers].filter(([k])=>!sections.has(k)).map(([k,title])=>[k,serial(+k.slice(1))+'  '+title]);
   for(const [k,s] of [...misc.slice(0,misc.findIndex(([id])=>id==='all')),['paid134','已购画卷'],['ready134','现在可购'],...misc.slice(misc.findIndex(([id])=>id==='all'),misc.findIndex(([id])=>id==='classic')),...options,...misc.slice(misc.findIndex(([id])=>id==='classic'))]){
     const item=new Option(k==='v44'?'江苏大学 20 景':k==='v42'?'现代苏州 50 景':k==='v43'?'苏州新区 20 景':s,k);
     item.title=s;index.add(item);
     if(!['recent','custom','ready134','fullSet'].includes(k))range.add(new Option(s,k));
     if(['season','china','world','lol','special'].includes(k))continue;
     const el=btn(s,'waVol');el.dataset.waVol=k;catalogBar.append(el)
   }
   const title=k=>({paid134:'已购画卷',ready134:'现在可购'}[k]||options.concat(misc).find(([id])=>id===k)?.[1]||'全部画卷');
   $('worldTotal').textContent=covers.size+' 卷 · '+library.length+' 景';
   function prefsInfo(){
     const p=pref(),auto=!!p.randomMode;
     timer.value=String(p.interval||'tab');range.value=starList().length||p.galleryRange!=='stars'?p.galleryRange||'selection':'selection';
     if(range.selectedIndex<0)range.value='selection';
     pressed($('btn-bg-random-toggle'),auto);
     $('btn-bg-random-toggle').textContent=auto?'随机放映已开启':'开启随机放映';
     const usable=owned134(p.activeId);
     $('waRestore').hidden=!usable||!custom[p.activeId];
     $('waImport').disabled=$('btn-bg-copy-gemini').disabled=!usable;
     $('waUse134').textContent=usable?'自带和已购画卷均可放映。导入图片只替换当前画卷。':'自带画卷可直接放映。导入图片前请先选择一幅已购画卷。';
     const album=distinctFiles(filter(byAlbum()).filter(b=>b.vol)),un=album.filter(b=>!isSaved(b)),files=distinctFiles(onlyNew),rest=files.filter(b=>!isSaved(b));
     $('waSaved').textContent=(files.length-rest.length)+' / '+files.length;
     $('waSize').textContent=(album[0]?.pack||'')+' · '+(un.length?'本卷剩余 '+labelBytes(total(un)):'本卷已保存')+' · '+(rest.length?'全部剩余 '+labelBytes(total(rest)):'全部已保存');
     $('waPack').textContent=saving?'暂停下载':'保存本卷';
     $('waAll').disabled=saving||!rest.length||local;
     $('waPack').disabled=!saving&&(!un.length||local);
     if(local)$('waStatus').textContent='本地画卷可直接预览。离线保存不会解锁大厅使用权。'
   }
   function selectNow(b){
     $('bg-gallery-current-name').textContent=b.name;
     if(pane.classList.contains('hidden'))return;
     for(const y of grid.querySelectorAll('[data-bg-pick]')){
       const yes=y.dataset.bgPick===b.id;
       y.classList.toggle('active',yes);pressed(y,yes);
       y.querySelector('.waOn').hidden=!yes
     }
     if(!prefs.hidden)prefsInfo()
   }
   function favorite(b){
     const s=starSet();
     if(s.has(b.id))s.delete(b.id);else s.add(b.id);
     const p=pref();
     p.galleryStars=Array.from(s);if(!s.size&&p.galleryRange==='stars')p.galleryRange='selection';
     remember();
     const target=grid.querySelector('[data-wa-star="'+b.id+'"]');
     if(target){target.textContent=s.has(b.id)?'★':'☆';pressed(target,s.has(b.id))}
     if(!peek.hidden){$('waStar').textContent=s.has(b.id)?'★ 已收藏':'☆ 收藏';pressed($('waStar'),s.has(b.id))}
     if(peek.hidden&&cat==='stars')render(false);
     if(!prefs.hidden)prefsInfo()
   }
   function makeTile(b,i,stars){
     const got=canUse134(b.id),q=quote134(b.id),ok=enough134(shelf134,q);
     const tip=got?'应用 '+b.name:b.name+' · '+cash134(q.gold)+' 元宝 · 成就 '+q.achievements+' 项 · 等级 '+q.level+' 级';
     const version=custom[b.id]?'':b.climate?' · '+b.climate+' · 同景独立版本':'';
     const card=elem('article','waCard'),main=btn('','waMain',tip+version);
     const pic=elem('span','waThumb'),mark=elem('span','waOn','使用中');
     main.dataset.bgPick=b.id;tile(pic,b);
     if(b.edition120&&!custom[b.id])card.dataset.edition120='1';
     main.append(pic);
     const row=elem('span','waName');
     row.append(elem('b','',b.name),elem('small','',custom[b.id]?'导入':b.climate?b.climate+' '+b.num:b.num||b.pack));
     const tag=elem('span','waTag134',b.id==='stellar-morpho'?'自带':got?'已购':cash134(q.gold)+' 元宝');
     tag.dataset.state=got?'owned':ok?'ready':'locked';
     pic.append(mark,tag);main.append(row);
     const mini=elem('span','waGoalsMini134');
     if(got)mini.append(elem('span','','永久使用'),elem('span','','切换背景'));
     else{
       for(const [key,value] of [['level',q.level+' 级'],['achievements','成就 '+q.achievements+' 项'],['gold',ok?'可购':shelf134.gold>=q.gold?'已备款':'差元宝']]){
         const t=elem('span','',value);t.dataset.ok=String(shelf134[key]>=q[key]);mini.append(t)
       }
     }
     main.append(mini);
     const view=btn('放大','waZoom','预览 '+b.name),fav=btn(stars.has(b.id)?'★':'☆','waMark','收藏 '+b.name);
     pressed(fav,stars.has(b.id));fav.dataset.waStar=b.id;view.dataset.waZoom=String(i);
     card.append(main,view,fav);return card
   }

 const fold121=s=>String(s||'').toLowerCase().normalize('NFKD').replace(/[\u0300-\u036f]/g,'').normalize('NFC');

   const lookup121=new WeakMap();
   function galleryText121(b){
    const lang=window.Locale97?.language||'zh-CN';
    if(lang==='zh-CN')return '';
    const old=lookup121.get(b);
    if(old?.lang===lang)return old.text;
    const dict=window.WssLex120?.dict||{},pos=['en','ja','ko','de','fr'].indexOf(lang);
    const text=fold121([b.name,b.pack,...(b.tags||'').split(' ')].map(key=>dict[key]?.[pos]||'').join(' '));
    lookup121.set(b,{lang,text});return text
   }
   window.addEventListener('wss-language',()=>{if(search.value.trim()&&grid.isConnected)render(false)});
   function render(scroll=true){
     shelf134=goals134();
     const paidCount=Object.keys(PROFILE.galleryPaid134||{}).filter(owned134).length;
     $('worldTotal').textContent='已购 '+paidCount+' / '+(library.length-Number(catalog.has('stellar-morpho')));
     $('worldTotal').title='成就 '+shelf134.achievements+' 项 · 等级 '+shelf134.level+' 级 · '+cash134(shelf134.gold)+' 元宝';
     const words=fold121(search.value.trim()).split(/\s+/).filter(Boolean);
     const cityMatch=cityAliases.get(words.join(''));
     const campusSection=words.length===1&&['学府四季','江大日常'].includes(words[0])?words[0]:'';
     list=campusSection?filter('v44').filter(b=>b.section===campusSection):cityMatch?filter('all').filter(b=>cityMatch.includes(b.key)):words.length?filter('all').filter(b=>words.every(t=>/^\d{1,4}$/.test(t)?b.num===fmt(+t):b.lookup.includes(t)||galleryText121(b).includes(t)||(/^[一-鿿]+$/.test(t)&&[...t].every(s=>b.lookup.includes(s))))):filter(cat);
     if(!words.length&&['all','selection','repaint','cosmic'].includes(cat)){
       const seen=new Map();
       for(const b of list){
         const file=url(b),prior=seen.get(file);
         if(!prior||prior.variantSource&&!b.variantSource)seen.set(file,b)
       }
       list=[...seen.values()]
     }
     const suSections=!words.length&&sections.get(cat);
     if(suSections&&suGroup)list=list.filter(b=>b.chapter===suGroup);
     const pages=Math.max(1,Math.ceil(list.length/size));
     page=Math.min(pages-1,Math.max(0,page));start=page*size;
     const frag=document.createDocumentFragment(),stars=starSet();
     if(suSections){
       const bar=elem('div','waSuzhou');
       bar.dataset.collection=cat;
       bar.setAttribute('role','group');bar.setAttribute('aria-label',covers.get(cat)+'分组');
       suSections.forEach((label,i)=>{
         const button=btn(label,'waSuTab');
         if(cat!=='v41'){
           const art=frames.get(cat)[i?(i-1)*10:cat==='v44'?9:cat==='v42'?49:2];
           if(art)button.style.setProperty('--city-cover','url("'+art.thumb+'")')
         }
         button.dataset.szGroup=String(i);pressed(button,i===suGroup);bar.append(button)
       });
       frag.append(bar)
     }
     list.slice(start,start+size).forEach((b,i)=>frag.append(makeTile(b,start+i,stars)));
     if(!list.length)frag.append(elem('p','waBlank',words.length?'没有搜到匹配的画卷，试试「雪山」或「灯火」。':cat==='paid134'?'还没有已购画卷。可先预览，再查看购买条件。':cat==='ready134'?'暂时没有满足全部购买条件的画卷。':cat==='stars'?'点画面右上角的星，收藏喜欢的风景。':cat==='custom'?'先选一幅背景，再从「放映与离线」中导入图片。':'这里还没有画卷。'));
     grid.replaceChildren(frag);if(scroll)grid.scrollTop=0;
     index.value=words.length?'all':cat;
     for(const y of catalogBar.querySelectorAll('button'))pressed(y,y.dataset.waVol===index.value);
     pressed(star,!words.length&&cat==='stars');star.textContent=(cat==='stars'?'★ ':'☆ ')+'收藏';
     $('waCount').textContent=(list.length?start+1+'–'+Math.min(start+size,list.length):'0')+' / '+list.length;
     $('waPrev').disabled=$('waNext').disabled=pages===1;
     const b=valid134(pref().activeId);selectNow(b);
     if(!prefs.hidden)prefsInfo()
   }
   function to(k,at=0){
     suGroup=0;prior=cat;cat=k;page=at;search.value='';render();
     const tag=catalogBar.querySelector('[data-wa-vol="'+cat+'"]');
     if(tag)catalogBar.scrollTop=Math.max(0,tag.offsetTop-catalogBar.clientHeight*.36)
   }
   function locate(){
     const b=valid134(pref().activeId);
     if(b===entrance134){to('selection');return}
     to(b.key||(b.cat==='credit'?'credit':'classic'));
     page=Math.max(0,Math.floor(list.indexOf(b)/size));render();
     grid.querySelector('.active')?.scrollIntoView({block:'nearest'})
   }
   function changePage(dir){const n=Math.max(1,Math.ceil(list.length/size));page=(page+dir+n)%n;render()}
   act('waPrev',()=>changePage(-1));act('waNext',()=>changePage(1));
   act('waCurrent',locate);
   index.onchange=()=>to(index.value);
   catalogBar.onclick=e=>{const tag=e.target.closest('[data-wa-vol]');if(tag)to(tag.dataset.waVol)};
   act('waFavFilter',()=>to(cat==='stars'&&prior!=='stars'?prior:cat==='stars'?'all':'stars'));
   search.oninput=()=>{page=0;if(renderClock)(globalThis.Motion136?.cancel||cancelAnimationFrame)(renderClock);renderClock=(globalThis.Motion136?.frame||requestAnimationFrame)(()=>{renderClock=0;render()})};
   function choose(b){
     if(!b)return;
     if(!canUse134(b.id)){offer134(b.id);return}
     if(!apply(b.id,true))return;
     restart();
     if(!peek.hidden)hidePeek();
     if(typeof showToast==='function')showToast('已换上「'+b.name+'」')
   }
   grid.onclick=e=>{
     const t=e.target.closest('button');if(!t)return;
     if(t.dataset.szGroup!=null){
       suGroup=Number(t.dataset.szGroup);page=0;render();
       grid.querySelector('.waSuTab[aria-pressed="true"]')?.focus({preventScroll:true});return
     }
     if(t.dataset.waStar)favorite(catalog.get(t.dataset.waStar));
     else if(t.dataset.waZoom!=null){origin=t;preview=Number(t.dataset.waZoom);view(0)}
     else if(t.dataset.bgPick)choose(catalog.get(t.dataset.bgPick))
   };

   let displayed=null;
   async function view(step,alternative=null){
     if(!list.length)return;
     preview=(preview+step+list.length)%list.length;
     const b=alternative||list[preview],token=++serialHD;
     displayed=b;
     const peers=b.cuts&&!custom[b.id]?library.filter(x=>x.base===b.base&&!custom[x.id]):[];
     const button=$('waAlt'),which=peers.indexOf(b);
     button.hidden=peers.length<2;
     button.textContent='同景 '+(which+1)+'/'+peers.length;
     button.onclick=button.hidden?null:()=>view(0,peers[(which+1)%peers.length]);
     window.StellarMotion?.preview(null);
     peek.hidden=false;peek.focus({preventScroll:true});
     $('waName').title=custom[b.id]?'':b.illumination?.caption||'';
     $('waName').textContent=(b.num?b.num+'  ':'')+b.name+' · '+(b.section||b.pack)+(!custom[b.id]&&b.climate?' · '+b.climate:'');
     $('waUse').textContent=canUse134(b.id)?'设为背景':'购买 · '+cash134(quote134(b.id).gold)+' 元宝';
     $('waStar').textContent=starSet().has(b.id)?'★ 已收藏':'☆ 收藏';
     pressed($('waStar'),starSet().has(b.id));
     $('waNote').textContent='载入中…';
     tile($('waUnder'),b);
     hd.style.opacity='0';hd.removeAttribute('src');hd.alt=b.name;hd.title=custom[b.id]?'':b.illumination?.caption||'';const control=$('sky-toggle');if(control)control.hidden=!!custom[b.id];
     release(handle);handle='';
     const direct=await media(b);
     if(token!==serialHD){release(direct);return}
     handle=direct;
     hd.onload=async()=>{
       try{await hd.decode()}catch{}
       if(token!==serialHD||!hd.naturalWidth)return;
       hd.style.opacity='1';
       window.StellarMotion?.preview(custom[b.id]?null:b);
       $('waNote').textContent=custom[b.id]?'本机导入':hd.naturalWidth+' × '+hd.naturalHeight;
     };
     hd.onerror=()=>{if(token===serialHD){
       $('waNote').textContent='原画未缓存 · 联网后可查看';
       $('waUnder').style.backgroundImage='none'
     }};
     hd.src=direct
   }
   function hidePeek(){
     if(peek.hidden)return;
     displayed=null;$('waAlt').onclick=null;
     window.StellarMotion?.preview(null);
     serialHD++;peek.hidden=true;hd.removeAttribute('src');release(handle);handle='';
     page=Math.floor(preview/size);
     render(page*size!==start);
     (grid.querySelector('[data-wa-zoom="'+preview+'"]')||origin)?.focus({preventScroll:true});
     origin=null
   }
   act('waBack',()=>view(-1));act('waForth',()=>view(1));
   act('waUse',()=>choose(displayed||list[preview]));act('waDismiss',hidePeek);
   act('waStar',()=>favorite(displayed||list[preview]));
   let swipe=null;
   peek.addEventListener('touchstart',e=>{swipe=e.touches.length===1?e.touches[0]:null},{passive:true});
   peek.addEventListener('touchend',e=>{
     const a=swipe,b=e.changedTouches[0];swipe=null;
     if(!a||!b||a.identifier!==b.identifier)return;
     const dx=b.clientX-a.clientX;
     if(Math.abs(dx)>Math.max(48,1.5*Math.abs(a.clientY-b.clientY)))view(dx<0?1:-1)
   },{passive:true});
   function toggle(show){
     prefs.hidden=!show;
     $('waOptions').setAttribute('aria-expanded',String(show));
     if(show){prefsInfo();syncSaved().then(prefsInfo);$('waDone').focus({preventScroll:true})}
   }
   act('waOptions',()=>toggle(prefs.hidden));act('waDone',()=>toggle(false));
   act('waImport',()=>{if(owned134(pref().activeId))$('bg-custom-file-input').click()});
   act('waRestore',async()=>{
     const id=pref().activeId;if(!owned134(id)||!custom[id])return;
     try{
       await opts.restore(id);delete custom[id];apply(id,false);render(false);
       $('waStatus').textContent='已还原内置画卷'
     }catch{$('waStatus').textContent='未能还原，请检查本机存储'}
   });
   timer.onchange=()=>{const p=pref();p.interval=timer.value;p.randomMode=scope(library,p).length>0;remember();restart();prefsInfo()};
   range.onchange=()=>{
     if(range.value==='stars'&&!starList().length){$('waStatus').textContent='先收藏一幅画再选择这个范围';prefsInfo();return}
     pref().galleryRange=range.value;remember();prefsInfo();restart()
   };
   act('btn-bg-random-toggle',()=>{
     const p=pref();
     if(!p.randomMode&&!scope(library,p).length){$('waStatus').textContent='请先购入一幅画卷。';return}
     p.randomMode=!p.randomMode;
     if(p.randomMode)opts.shuffle(true);else remember();
     restart();prefsInfo()
   });
   act('btn-bg-shuffle-now',()=>{opts.shuffle(true);restart()});
   async function saveHD(all){
     const status=$('waStatus'),prog=$('waProgress');
     if(saving){cancel=true;status.textContent='正在暂停…';return}
     if(local)return;
     if(!window.isSecureContext||!window.caches){status.textContent='本浏览器不支持离线图库，可用桌面离线版。';return}
     saving=true;cancel=false;
     const vol=byAlbum();
     const source=distinctFiles((all?onlyNew:filter(vol)).filter(b=>b.vol));
     const label=all?'全部':covers.get(vol);
     let i=0,done=0,failed=0,quota=false;
     try{
       const db=await caches.open(boxKey);
       await syncSaved();
       const pending=source.filter(b=>!isSaved(b));done=source.length-pending.length;
       const update=()=>{
         prog.max=source.length||1;prog.value=done;
         status.textContent=label+' · 已保存 '+done+' / '+source.length+(failed?' · 未取到 '+failed+' 幅':'')
       };
       prog.hidden=false;update();prefsInfo();
       const work=async()=>{
         while(!cancel&&i<pending.length){
           const b=pending[i++],key=absolute(b.base);
           const ctrl=new AbortController(),timerId=setTimeout(()=>ctrl.abort(),20000);
           try{
             const r=await fetch(key,{signal:ctrl.signal,credentials:'same-origin'});
             if(!r.ok||!r.headers.get('content-type')?.startsWith('image/'))throw Error('network');
             const blob=await r.blob();
             if(blob.size!==b.bytes)throw Error('incomplete');
             if(!(await db.match(key)))await db.put(key,new Response(blob,{headers:{'Content-Type':'image/webp','Content-Length':String(blob.size)}}));
             known.add(saveId(b));done++
           }catch(e){
             if(e.name==='QuotaExceededError'){quota=cancel=true}
             else{failed++;if(!navigator.onLine||failed>8)cancel=true}
           }finally{clearTimeout(timerId);update()}
         }
       };
       await Promise.all([work(),work(),work()]);
       status.textContent=quota?'空间不足，已保存的画卷会保留':cancel?'已暂停，重新点保存可续传':failed?'已保存 '+done+' 张，重新点保存可重试 '+failed+' 张':label+' · '+done+' 幅已可离线使用'
     }catch{status.textContent='本机存储暂不可用，请检查浏览器权限或可用空间'}
     finally{saving=false;prefsInfo()}
   }
   act('waPack',()=>saveHD(false));act('waAll',()=>saveHD(true));
   function close(){
     if(pane.classList.contains('hidden'))return;
     hidePeek();toggle(false);pane.classList.add('hidden');lastActive?.focus?.({preventScroll:true})
   }
   act('btn-close-bg-gallery',close);
   pane.addEventListener('click',e=>{if(e.target===pane)close();else if(!prefs.hidden&&!e.target.closest('#waPrefs,#waOptions'))toggle(false)});
   document.addEventListener('keydown',e=>{
     if(pane.classList.contains('hidden')||document.querySelector('dialog[open]')||e.ctrlKey||e.metaKey||e.altKey)return;
     if(e.key==='Escape'){
       e.preventDefault();e.stopImmediatePropagation();
       if(!peek.hidden)hidePeek();else if(!prefs.hidden)toggle(false);else close();return
     }
     if(e.key==='Tab'){
       const inside=peek.hidden?prefs.hidden?pane:prefs:peek;
       const interactive=[...inside.querySelectorAll('button:not(:disabled),input,select')].filter(el=>el.getClientRects().length);
       if(interactive.length&&(!interactive.includes(document.activeElement)||document.activeElement===(e.shiftKey?interactive[0]:interactive.at(-1)))){
         e.preventDefault();(e.shiftKey?interactive.at(-1):interactive[0]).focus()
       }
     }
     if(e.target.closest?.('input,select')||!prefs.hidden)return;
     if(['ArrowLeft','ArrowRight'].includes(e.key)){e.preventDefault();e.stopImmediatePropagation();(peek.hidden?changePage:view)(e.key==='ArrowLeft'?-1:1)}
   },true);
   window.openWssBgGallery=()=>{
     if(!pane.classList.contains('hidden'))return;
     lastActive=document.activeElement;
     if(owner!==pref()){owner=pref();cat=prior='selection';page=0;search.value=''}
     pane.classList.remove('hidden');render(false);
     pane.tabIndex=-1;pane.focus({preventScroll:true})
   };
   return {selectNow,refresh:()=>{if(!pane.classList.contains('hidden'))render(false)}}
 }
 return {mount,extend,fill,note,scope,media,release,quote134,owned134,valid134,offer134:id=>offer134(id),entrance134}
})();
