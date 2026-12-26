/* 双城灯会 | 选路与起跑配置。保留旧版按键定位及藏印组合。 */
window.LanternMenu=(()=>{
'use strict';
const K=window.LanternKit,R=window.LanternRules;
const {icon,token,button}=K;
const marks=['壹','贰','叁','肆'];
const groups=['花灯','潮汐','天轮','星河'];
const moods=['烟火映双城','碧涛藏暗涌','云中闻暮鼓','星海赴长夜'];
const fmt=n=>K.num(n,999999999).toLocaleString('zh-CN');
function render({ui,type,opts,onStart,onExit,onReplay,onGarden,onFilm}){
 const race=type==='chase',b=K.book(),today=K.daily();
 const presets=R.raceOptions(opts),records=K.records();
 const total=Object.keys(records).filter(k=>/^[0-3]-[01]-[0-2]-[0-5]$/.test(k)&&records[k]?.won).length;
 const legacy=K.read('wss-relay93');
 let daily=race&&presets.seed===today.seed;
 let free={...(daily?R.raceOptions(b.race):presets),seed:0};
 const menu=document.createElement('div');
 menu.className='lampMenu '+(race?'lmRace':'lmRelay');
 const set=(el,txt)=>el.textContent=txt;
 const btn=(id,label,ic,cl='')=>button(id,icon(ic)+'<span>'+label+'</span>',cl,'title="'+label+'" aria-label="'+label+'"');
 const choice=(label,list,key)=>'<label class="lmChoice"><span>'+label+'</span><select data-pick="'+label+'" data-lm="'+key+'" aria-label="'+label+'">'+list.map((v,i)=>'<option value="'+i+'">'+v+'</option>').join('')+'</select>'+icon('next')+'</label>';
 const leader=()=>b.guestView&&window.WSSMotion84?[K.name(1),K.name(0)]:['金克丝','凯特琳'];
 const items=race?R.routes:R.courses;
 const pathButtons=R.routes.map((r,i)=>button('path'+i,'<b>'+marks[i]+'</b><span>'+items[i].name+'</span>'+icon('check'),'lmCard','aria-label="'+items[i].name+'" style="--lm-thumb:url(festival/'+r.art+'.webp);--lm-tint:'+r.color+'"')).join('');
 const buffButtons=R.charms.map(([name,desc,j],i)=>button('charm'+i,token(j)+'<span>'+name+'</span>','lmCharm','aria-label="'+name+'，'+desc+'" title="'+desc+'"')).join('');
 const pointer=matchMedia('(pointer:fine)').matches;
 const help=pointer?'左键跳，右键滑。面具用 '+Keys90.name('chase','KeyE')+' 换位或二段跳，4 星可合击。':'地障跃起，悬锁下滑，面具换位或二段跳。4 枚星印可合击。';
 function trap(n){
  const x=n%4*100/3,y=Math.floor(n/4)*50;
  return '<i aria-hidden="true" class="lfToken" style="background-image:url(festival/traps.webp);background-position:'+x+'% '+y+'%;background-size:400% 300%"></i>'
 }
 const tabs=race?'<div class="lmTabs">'+button('free','自由挑战')+button('daily',icon('alarm')+'今日同图')+'</div>':'';
 const stats=race?'藏印 <b>'+total+'</b> / 144':'通关 <b>'+b.relayWins.filter(v=>v>0).length+'</b> / 4';
 menu.innerHTML='<div class="lmSky" aria-hidden="true"></div><div class="lmWrap">'+
  '<div class="lmNav">'+btn('leave','返回封面','back','lmBack')+
   '<div class="lmHeading">'+token(race?4:3)+(race?'双城追逐':'追鹤令')+'</div><div class="lmTotal">'+stats+'</div><div class="lmTools">'+
   (onReplay?btn('replay','上局回放','replay'):'')+(onFilm?btn('film','绘卷长篇','play'):'')+(onGarden?btn('garden','游园','gift'):'')+'</div></div>'+
  '<div class="lmMain"><div class="lmLeft"><div class="lmSpot"><div class="lmFloater" aria-hidden="true"></div>'+
   '<div class="lmIntro" aria-live="polite"><div class="lmKicker"></div><div class="lmTitle"></div><div class="lmPerk"></div><p class="lmDesc"></p></div></div>'+
   '<div class="lmPath">'+(race?'':button('prev',icon('back'),'lmFlip','id="rrPrev" aria-label="上一条路线"'))+pathButtons+(race?'':button('next',icon('next'),'lmFlip','id="rrNext" aria-label="下一条路线"'))+'</div></div>'+
  '<div class="lmSheet">'+tabs+
   '<div class="lmBody">'+
   (race?'<div class="lmSelects">'+choice('领跑',leader(),'hero')+choice('速度',R.heats,'heat')+choice('目标',R.goals,'goal')+'</div>'+
    '<div class="lmCharms">'+buffButtons+'</div><div class="lmBuff"></div>':
    '<div class="lmBeats"></div><div class="lmStep"></div>')+
   '<div class="lmFacts">'+button('qview','', 'lmToggle')+'<div class="lmBest" id="best89"></div></div>'+
   '<p class="lmHow">'+help+'</p>'+
   '<div class="lmRun">'+button('go','','lmGo')+'</div></div></div></div></div>';
 const find=q=>menu.querySelector(q),all=q=>Array.from(menu.querySelectorAll(q)),by=id=>find('[data-scene="'+id+'"]');
 function paint(){
  const o=daily?today:free,i=o.track,r=R.routes[i],course=items[i],prev=records[R.stamp(o)];
  const key=race?'段':'程';
  Object.assign(opts,o);
  menu.style.setProperty('--lm-tint',r.color);
  menu.style.setProperty('--lm-image','url(festival/'+r.art+'.webp)');
  menu.style.setProperty('--lm-focus',['66%','63%','70%','60%'][i]);
  menu.classList.toggle('lmLocked',daily);
  const f=find('.lmFloater');
  if(f.dataset.track!==String(i)){
   f.dataset.track=i;
   f.innerHTML='<i></i>'+token(race?i:8+i,'lmArt',race?'beasts':'gifts',race?2:4);
  }
  set(find('.lmKicker'),'第'+marks[i]+key+'　'+(race?moods[i]:groups[i]+'接力'));
  set(find('.lmTitle'),course.name);
  find('.lmPerk').innerHTML=(race?token(12+i)+'守关 · '+r.boss+'　'+r.perk:token(3)+'同行 · '+r.pet+'　'+(i===3?'无尽':'共 '+course.notes.length+' 拍'));
  set(find('.lmDesc'),r.desc&&race?r.desc:course.desc);
  all('.lmCard').forEach((el,j)=>{
   el.disabled=daily&&j!==i;
   el.setAttribute('aria-pressed',String(i===j));
  });
  by('qview').setAttribute('aria-pressed',String(b.guestView));
  by('qview').innerHTML='<i></i>Q 版跑姿';
  if(race){
   by('daily').setAttribute('aria-pressed',String(daily));
   by('free').setAttribute('aria-pressed',String(!daily));
   const names=leader();
   Array.from(find('[data-lm=hero]').options).forEach((el,j)=>set(el,names[j]));
   all('select').forEach(el=>{el.value=o[el.dataset.lm];el.disabled=daily});
   all('.lmCharm').forEach((el,j)=>{
    el.setAttribute('aria-pressed',String(o.charm===j));el.disabled=daily;
   });
   set(find('.lmBuff'),R.charms[o.charm][1]);
   find('.lmBest').innerHTML=(daily?'今日最高':prev?.won?'已获印 · 最高':'最高')+' <b>'+fmt(daily?(b.daily===K.date()?b.dailyBest:0):prev?.score)+'</b> 分';
   set(find('.lmHow'),daily?'今天的路线和配置已固定。通关计入今日最高分，每天零点换图。':o.goal===5?'跑满 90 秒获印，可继续挑战。每 60 秒转场，星印可用于合击。':help);
  }else{
   find('.lmBeats').innerHTML='<div>起手预览</div><div>'+course.notes.slice(0,6).split('').map(c=>'<span class="lmBeat'+c+'">'+({j:'鹤',h:'障',f:'射',b:'合',r:'双'})[c]+'</span>').join('')+'</div>';
   find('.lmStep').innerHTML='<div>'+token(3)+trap(i)+'<span>金鹤、地障</span><b>跃起</b></div><div>'+trap(8+i)+'<span class="lmDot lmRed"></span><span>赤印、双靶</span><b>射击 / 连射</b></div><div>'+trap(8+i)+'<span class="lmDot lmPurple"></span><span>紫阵</span><b>合击</b></div>';
   find('.lmBest').innerHTML='最高 <b>'+fmt(b.relay[i])+'</b> 分';
   set(find('.lmHow'),(pointer?'左键跃起、右键射击、'+Keys90.name('relay','Space')+' 合击。':'连续 4 次完美，得分翻倍 5 秒。')+(K.num(legacy[i])?' 本机旧纪录 '+fmt(legacy[i])+' 分。':''));
  }
  const sub=race?(o.goal===5?'无尽竞速':daily?'今日同图':'60 秒'):i===3?'无尽接力':course.notes.length+' 拍';
  by('go').innerHTML='<span>'+(race?'出发':'开始接力')+'</span><small>'+sub+'</small>'+icon('next')
 }
 function persist(){
  if(race)b.race={...free};else b.mode=free.track;
  K.commit()
 }
 menu.addEventListener('click',e=>{
  const target=e.target.closest('button[data-scene]');if(!target||target.disabled)return;
  e.preventDefault();e.stopPropagation();
  const c=target.dataset.scene;
  K.sfx('tap');
  if(c==='leave')return onExit();
  if(c==='film')return onFilm?.();
  if(c==='garden')return onGarden?.();
  if(c==='replay')return onReplay?.();
  if(c==='go'){persist();return onStart({...opts},daily)}
  if(c==='qview')b.guestView=!b.guestView;
  else if(c==='daily'||c==='free')daily=c==='daily';
  else if(!daily&&c.startsWith('path'))free.track=Number(c.slice(4));
  else if(!daily&&c.startsWith('charm'))free.charm=Number(c.slice(-1));
  else if(c==='prev'||c==='next')free.track=(free.track+(c==='prev'?3:1))%4;
  else return;
  persist();paint()
 });
 menu.addEventListener('change',e=>{
  const field=e.target.dataset.lm;
  if(!field||daily)return;
  e.stopPropagation();free[field]=Number(e.target.value);persist();paint()
 });
 ui.replaceChildren(menu);paint();
 return menu
}
return {render}
})();
