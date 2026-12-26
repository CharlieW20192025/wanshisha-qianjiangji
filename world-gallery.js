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
   frames.set('premiere',painted);
   // 轮播时交错排列不同题材。完整分册保留全部变体，已选范围不变。
   const groups=[...frames].filter(([k])=>/^v[1-8]$/.test(k)).map(([,items])=>items);
   groups.push(frames.get('v10').slice(0,24),bgs.filter(b=>!b.vol&&!b.edition120));
   const selection=[...painted];
   for(let row=0;row<Math.max(...groups.map(v=>v.length));row++)for(const group of groups)if(group[row])selection.push(group[row]);
   frames.set('selection',selection);
   for(const b of bgs){
     catalog.set(b.id,b);b.lookup=(b.num||'')+' '+b.pack+' '+b.name+' '+(b.tags||b.prompt||'');
     b.lookup=b.lookup.toLowerCase();
   }
   frames.set('all',onlyNew.concat(library.filter(x=>!x.vol)));
   frames.set('classic',library.filter(x=>!x.vol&&!x.edition120&&!/^credit/.test(x.id)));
   for(const tag of ['season','china','world','lol','special','credit'])frames.set(tag,library.filter(x=>x.cat===tag));
 }
 function filter(k){
   if(k==='stars')return starList().map(x=>catalog.get(x));
   if(k==='recent')return lastList().map(x=>catalog.get(x));
   if(k==='custom')return library.filter(x=>custom[x.id]);
   return frames.get(k)||frames.get('all')
 }
 function scope(all,p){
   const key=p.galleryRange||'selection';
   if(key&&key!=='all'){
     const list=filter(key);if(list.length)return list
   }
   return all
 }
 function note(b,p){
   p.galleryRecent=[b.id,...safeList(p.galleryRecent).filter(id=>id!==b.id)].slice(0,32)
 }
 function url(b){
   return custom[b.id]||b.base
 }
 function tile(el,b,low=false){
   const imported=custom[b.id];
   const album=b.vol&&!b.edition120&&(low||!imported);
   if(!album){
     el.style.backgroundSize='cover';el.style.backgroundPosition='center';
     el.style.backgroundImage='url('+JSON.stringify(imported&&!low?imported:b.thumb||b.base)+')'
   }else{
     el.style.backgroundImage='url('+b.thumb+')';el.style.backgroundSize='800% 400%';
     el.style.backgroundPosition=((b.pos%8)*100/7)+'% '+((b.pos>>3)*100/3)+'%'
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
     await Promise.all(filter('premiere').filter(b=>b.vol).map(async b=>{
       if(!stored.has(saveId(b))&&await caches.match(absolute(b.base)))stored.add(saveId(b))
     }));
     known=stored
   }catch{}
 }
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
   const grid=$('bg-gallery-grid'),index=$('waIndex'),catalogBar=$('waCatalog'),search=$('bg-search-input'),range=$('waRange'),timer=$('waInterval'),star=$('waFavFilter'),prefs=$('waPrefs'),peek=$('waPeek'),hd=$('waHd');
   const misc=[['selection','精选画卷'],['premiere','本期新绘'],['all','全部画卷'],['stars','我的收藏'],['recent','最近使用'],['custom','我的导入'],['classic','旧藏 · 三十二景'],['credit','凌霄卡景'],['season','梦核四季'],['china','华夏历代'],['world','世界文明'],['lol','符文之地'],['special','文墨至臻']];
   let cat='selection',prior='selection',page=0,list=[],start=0,size=32,preview=-1,serialHD=0,handle='',lastActive,origin=null;
   const act=(id,fn)=>$(id).addEventListener('click',fn);
   const elem=(tag,cls,text)=>{const n=document.createElement(tag);if(cls)n.className=cls;if(text)n.textContent=text;return n};
   const btn=(s,cls,tip)=>{const n=elem('button',cls,s);n.type='button';if(tip){n.title=tip;n.setAttribute('aria-label',tip)}return n};
   const pressed=(n,on)=>n.setAttribute('aria-pressed',String(!!on));
   const byAlbum=()=>covers.has(cat)?cat:list.find(b=>b.vol)?.key||(covers.has(catalog.get(pref().activeId)?.key)?catalog.get(pref().activeId).key:covers.keys().next().value);
   const options=[...covers].map(([k,title])=>[k,serial(+k.slice(1))+'  '+title]);
   for(const [k,s] of [...misc.slice(0,6),...options,...misc.slice(6)]){
     index.add(new Option(s,k));
     if(!['recent','custom'].includes(k))range.add(new Option(s,k));
     if(misc.slice(8).some(([id])=>id===k))continue;
     const el=btn(s,'waVol');el.dataset.waVol=k;catalogBar.append(el)
   }
   const title=k=>options.concat(misc).find(([id])=>id===k)?.[1]||'全部画卷';
   $('worldTotal').textContent=covers.size+' 卷 · '+library.length+' 景';
   function prefsInfo(){
     const p=pref(),auto=!!p.randomMode;
     timer.value=String(p.interval||'tab');range.value=starList().length||p.galleryRange!=='stars'?p.galleryRange||'selection':'selection';
     if(range.selectedIndex<0)range.value='selection';
     pressed($('btn-bg-random-toggle'),auto);
     $('btn-bg-random-toggle').textContent=auto?'随机放映已开启':'开启随机放映';
     $('waRestore').hidden=!custom[p.activeId];
     const album=filter(byAlbum()).filter(b=>b.vol),un=album.filter(b=>!isSaved(b)),rest=onlyNew.filter(b=>!isSaved(b));
     $('waSaved').textContent=(onlyNew.length-rest.length)+' / '+onlyNew.length;
     $('waSize').textContent=(album[0]?.pack||'')+' · '+(un.length?'本卷剩余 '+labelBytes(total(un)):'本卷已保存')+' · '+(rest.length?'全部剩余 '+labelBytes(total(rest)):'全部已保存');
     $('waPack').textContent=saving?'暂停下载':'保存本卷';
     $('waAll').disabled=saving||!rest.length||local;
     $('waPack').disabled=!saving&&(!un.length||local);
     if(local)$('waStatus').textContent='本地版所有原画均可直接离线使用。'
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
     const card=elem('article','waCard'),main=btn('','waMain','应用 '+b.name);
     const pic=elem('span','waThumb'),mark=elem('span','waOn','使用中');
     main.dataset.bgPick=b.id;tile(pic,b);
     if(b.edition120&&!custom[b.id])card.dataset.edition120='1';
     main.append(pic);
     const row=elem('span','waName');
     row.append(elem('b','',b.name),elem('small','',custom[b.id]?'导入':b.num||b.pack));
     pic.append(mark);main.append(row);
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
     const words=fold121(search.value.trim()).split(/\s+/).filter(Boolean);
     list=words.length?filter('all').filter(b=>words.every(t=>/^\d{1,4}$/.test(t)?b.num===fmt(+t):b.lookup.includes(t)||galleryText121(b).includes(t)||(/^[一-鿿]+$/.test(t)&&[...t].every(s=>b.lookup.includes(s))))):filter(cat);
     const pages=Math.max(1,Math.ceil(list.length/size));
     page=Math.min(pages-1,Math.max(0,page));start=page*size;
     const frag=document.createDocumentFragment(),stars=starSet();
     list.slice(start,start+size).forEach((b,i)=>frag.append(makeTile(b,start+i,stars)));
     if(!list.length)frag.append(elem('p','waBlank',words.length?'没有搜到匹配的画卷，试试「雪山」或「灯火」。':cat==='stars'?'点画面右上角的星，收藏喜欢的风景。':cat==='custom'?'先选一幅背景，再从「放映与离线」中导入图片。':'这里还没有画卷。'));
     grid.replaceChildren(frag);if(scroll)grid.scrollTop=0;
     index.value=words.length?'all':cat;
     for(const y of catalogBar.querySelectorAll('button'))pressed(y,y.dataset.waVol===index.value);
     pressed(star,!words.length&&cat==='stars');star.textContent=(cat==='stars'?'★ ':'☆ ')+'收藏';
     $('waCount').textContent=(list.length?start+1+'–'+Math.min(start+size,list.length):'0')+' / '+list.length;
     $('waPrev').disabled=$('waNext').disabled=pages===1;
     const b=catalog.get(pref().activeId)||library[0];selectNow(b);
     if(!prefs.hidden)prefsInfo()
   }
   function to(k,at=0){
     prior=cat;cat=k;page=at;search.value='';render();
     const tag=catalogBar.querySelector('[data-wa-vol="'+cat+'"]');
     if(tag)catalogBar.scrollTop=Math.max(0,tag.offsetTop-catalogBar.clientHeight*.36)
   }
   function locate(){
     const b=catalog.get(pref().activeId)||library[0];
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
   search.oninput=()=>{page=0;if(renderClock)cancelAnimationFrame(renderClock);renderClock=requestAnimationFrame(()=>{renderClock=0;render()})};
   function choose(b){
     if(!b)return;apply(b.id,true);restart();
     if(!peek.hidden)hidePeek();
     if(typeof showToast==='function')showToast('已换上「'+b.name+'」')
   }
   grid.onclick=e=>{
     const t=e.target.closest('button');if(!t)return;
     if(t.dataset.waStar)favorite(catalog.get(t.dataset.waStar));
     else if(t.dataset.waZoom!=null){origin=t;preview=Number(t.dataset.waZoom);view(0)}
     else if(t.dataset.bgPick)choose(catalog.get(t.dataset.bgPick))
   };

   async function view(step){
     if(!list.length)return;
     preview=(preview+step+list.length)%list.length;
     const b=list[preview],token=++serialHD;
     peek.hidden=false;peek.focus({preventScroll:true});
     $('waName').textContent=(b.num?b.num+'  ':'')+b.name+' · '+b.pack;
     $('waStar').textContent=starSet().has(b.id)?'★ 已收藏':'☆ 收藏';
     pressed($('waStar'),starSet().has(b.id));
     $('waNote').textContent='载入中…';
     tile($('waUnder'),b);
     hd.style.opacity='0';hd.removeAttribute('src');hd.alt=b.name;
     release(handle);handle='';
     const direct=await media(b);
     if(token!==serialHD){release(direct);return}
     handle=direct;
     hd.onload=async()=>{
       try{await hd.decode()}catch{}
       if(token!==serialHD||!hd.naturalWidth)return;
       hd.style.opacity='1';
       $('waNote').textContent=custom[b.id]?'本机导入':hd.naturalWidth+' × '+hd.naturalHeight;
     };
     hd.onerror=()=>{if(token===serialHD)$('waNote').textContent='预览图 · 联网可看原画'};
     hd.src=direct
   }
   function hidePeek(){
     if(peek.hidden)return;
     serialHD++;peek.hidden=true;hd.removeAttribute('src');release(handle);handle='';
     page=Math.floor(preview/size);
     render(page*size!==start);
     (grid.querySelector('[data-wa-zoom="'+preview+'"]')||origin)?.focus({preventScroll:true});
     origin=null
   }
   act('waBack',()=>view(-1));act('waForth',()=>view(1));
   act('waUse',()=>choose(list[preview]));act('waDismiss',hidePeek);
   act('waStar',()=>favorite(list[preview]));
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
   act('waImport',()=>$('bg-custom-file-input').click());
   act('waRestore',async()=>{
     const id=pref().activeId;if(!custom[id])return;
     try{
       await opts.restore(id);delete custom[id];apply(id,false);render(false);
       $('waStatus').textContent='已还原内置画卷'
     }catch{$('waStatus').textContent='未能还原，请检查本机存储'}
   });
   timer.onchange=()=>{const p=pref();p.interval=timer.value;p.randomMode=true;remember();restart();prefsInfo()};
   range.onchange=()=>{
     if(range.value==='stars'&&!starList().length){$('waStatus').textContent='先收藏一幅画再选择这个范围';prefsInfo();return}
     pref().galleryRange=range.value;remember();prefsInfo();restart()
   };
   act('btn-bg-random-toggle',()=>{
     const p=pref();p.randomMode=!p.randomMode;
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
     const source=(all?onlyNew:filter(vol)).filter(b=>b.vol);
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
     if(e.target.closest('input,select')||!prefs.hidden)return;
     if(['ArrowLeft','ArrowRight'].includes(e.key)){e.preventDefault();e.stopImmediatePropagation();(peek.hidden?changePage:view)(e.key==='ArrowLeft'?-1:1)}
   },true);
   window.openWssBgGallery=()=>{
     if(!pane.classList.contains('hidden'))return;
     lastActive=document.activeElement;
     if(owner!==pref()){owner=pref();cat=prior='selection';page=0;search.value=''}
     pane.classList.remove('hidden');render(false);
     $('btn-close-bg-gallery').focus({preventScroll:true})
   };
   return {selectNow,refresh:()=>{if(!pane.classList.contains('hidden'))render(false)}}
 }
 return {mount,extend,fill,note,scope,media,release}
})();
