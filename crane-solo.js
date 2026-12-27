/* Standalone shell. The game itself has the same simulation, menus, profiles,
   controls and artwork as the embedded build. No service or login is required. */
window.WssLetter={face:'Chiling, KaiTi, "Microsoft YaHei", serif',shadow:''};
window.Keys90=(()=>{
  const fields=new WeakMap();
  /* INSERT_SHARED_MOUSE */
  const actions={KeyW:'上',KeyS:'下',KeyA:'左',KeyD:'右',KeyJ:'普攻',KeyK:'招架',Space:'闪身',KeyF:'系灯',
    KeyQ:'绝技',KeyE:'影子',KeyR:'换谱 / 重抽',KeyP:'暂停',Digit1:'选择一',Digit2:'选择二',Digit3:'选择三',Digit4:'选择四',Digit5:'选择五'};
  const key='hr_solo_keys_1',label=k=>k==='Space'?'空格':k.replace(/^(Key|Digit)/,'');
  const valid=v=>/^(Key[A-Z]|Digit[0-9]|Space|ShiftLeft|ShiftRight)$/.test(v);
  const dialog=document.querySelector('#keys90'),list=dialog.querySelector('.shortcuts'),msg=dialog.querySelector('output');
  let mapping={...Object.fromEntries(Object.keys(actions).map(k=>[k,k]))},pending='';
  try{
    const obj=JSON.parse(localStorage.getItem(key));
    if(obj&&Object.keys(actions).every(k=>valid(obj[k]))&&new Set(Object.keys(actions).map(k=>obj[k])).size===Object.keys(actions).length){
      for(const k of Object.keys(actions))mapping[k]=obj[k];
    }
  }catch{}
  const save=()=>{
    try{localStorage.setItem(key,JSON.stringify(mapping));msg.textContent='按键已保存'}
    catch{msg.textContent='存储不可用，改键仅本次生效。'}
  };
  function paint(){
    list.replaceChildren();
    for(const [k,name] of Object.entries(actions)){
      const a=document.createElement('button');a.type='button';
      a.textContent=name+'　'+(pending===k?'…':label(mapping[k]));
      a.className=pending===k?'waiting':'';
      a.onclick=()=>{pending=k;msg.textContent='请按下新键。遇到重复按键将互换。';paint()};
      list.append(a);
    }
  }
  document.querySelector('#defaultKeys').onclick=()=>{
    for(const k of Object.keys(actions))mapping[k]=k;
    pending='';save();paint();
  };
  document.querySelector('#dismissKeys').onclick=()=>dialog.close();
  window.addEventListener('keydown',e=>{
    if(!dialog.open||!pending||e.code==='Escape')return;
    e.preventDefault();e.stopImmediatePropagation();
    if(e.repeat||e.ctrlKey||e.altKey||e.metaKey||!valid(e.code)){
      msg.textContent='支持字母、数字、空格和 Shift。';return
    }
    const k=Object.keys(actions).find(v=>mapping[v]===e.code);
    if(k)mapping[k]=mapping[pending];
    mapping[pending]=e.code;pending='';save();paint();
  },true);
  function open(){
    pending='';paint();msg.textContent='先选择要修改的动作。方向键也可以移动。';
    dialog.showModal();
  }
  function translate(mode,code){
    return Object.keys(actions).find(k=>mapping[k]===code)||(Object.hasOwn(actions,code)?'':code);
  }
  return {open,field,mousePair,translate,name:(mode,k)=>mapping[k]?label(mapping[k]):''};
})();

/* Standalone progress transfer. Import only persistent, bounded records.
   Running fights, raw combat coordinates, accounts and settings stay local. */
window.CraneTravel=(()=>{
  const faster=(a,b)=>!a?b:!b?a:Math.min(a,b);
  const best=(a,b)=>Math.max(a||0,b||0);
  const list=(a,b,fn)=>a.map((v,i)=>fn(v,b[i]));
  const union=(a,b)=>Array.from(new Set(a.concat(b)));
  const flags=(x,y)=>x|y;
  function portable(d){
    const {journal,growth,visits,tower,endless,peak,conquests,tally,pages,setList,wins,wonHard,best,library}=d;
    const record={...journal};delete record.run;
    return {format:'HELU1',version:1,journal:record,smith:d.smith,growth,visits,tower,endless,peak,conquests,tally,pages,setList,wins,wonHard,best,library};
  }
  function merge(d,x){
    if(!x||x.format!=='HELU1'||x.version!==1||x.journal?.v!==1||
        !Array.isArray(x.journal.stars)||x.journal.stars.length!==36||
        !x.journal.stars.every(n=>[0,1,3,5,7].includes(n))||x.run||x.journal.run||x.journeys)
      throw Error('请选用《鹤刃行》导出的旅历文件。');
    const S=window.CraneVault,R=window.CraneCombat.Road;
    const b=S.normalize(x),src=b.journal;
    const out={...d},j=out.journal={...d.journal};
    out.smith=S.Smith.merge(d.smith,b.smith);
    for(const key of ['stars','oaths'])j[key]=list(j[key],src[key],flags);
    for(const key of ['scores','ascents'])j[key]=list(j[key],src[key],best);
    for(const key of ['best','times'])j[key]=list(j[key],src[key],faster);
    for(const key of ['wins','lineHits','returnShots','lines','rescues'])j[key]=best(j[key],src[key]);
    for(const key of ['seen','pages','ending'])j[key]|=src[key];
    for(let a=0;a<6;a++)if(R.chapterStars(j,a)>=12)j.pages|=1<<a;
    if(R.beaten(j,35))j.ending|=R.count(j)===36?3:1;
    if(src.week>j.week&&src.week<=R.week()){j.week=src.week;j.night=src.night;j.nightTime=src.nightTime}
    else if(src.week===j.week){j.night=best(j.night,src.night);j.nightTime=faster(j.nightTime,src.nightTime)}
    for(const key of ['visits','tower','endless','peak','conquests'])out[key]=best(d[key],b[key]);
    out.wonHard=d.wonHard||b.wonHard;
    out.wins=list(d.wins,b.wins,best);
    out.tally={...d.tally};for(const [k,n] of Object.entries(b.tally))out.tally[k]=best(d.tally[k],n);
    out.best={...d.best};for(const [k,r] of Object.entries(b.best)){
      const before=d.best[k];
      if(!before||before.stage<r.stage||before.stage===r.stage&&before.score<r.score)out.best[k]=r;
    }
    for(const k of ['pages','setList'])out[k]=union(d[k],b[k]);
    const g=out.growth={...d.growth,rank:{...d.growth.rank}},v=b.growth;
    if(!g.xp&&v.xp){g.pts=v.pts;g.wear=v.wear;g.job=v.job}
    g.xp=best(g.xp,v.xp);g.progress=list(g.progress,v.progress,best);
    for(const k of Object.keys(v.rank))g.rank[k]=best(g.rank[k],v.rank[k]);
    out.library=d.library.slice();out.deck=d.deck.slice();
    let skipped=0;
    for(const c of b.library){try{S.add(out,c.clip,true)}catch{skipped++}}
    S.touchJournal(out);
    return {out,skipped};
  }
  function download(d){
    const url=URL.createObjectURL(new Blob([JSON.stringify(portable(d))],{type:'application/json'}));
    const a=document.createElement('a');
    a.href=url;a.download='鹤刃行-旅历-'+window.CraneVault.day()+'.json';a.click();
    setTimeout(()=>URL.revokeObjectURL(url),30000);
  }
  function receive(d,confirmBox,persist,done,toast,active){
    const picker=document.createElement('input');picker.type='file';picker.accept='application/json,.json';
    picker.addEventListener('change',async()=>{
      const file=picker.files[0];if(!file||!active())return;
      if(file.size>2097152)return toast('旅历文件超过 2 MB，请重新选择。');
      try{
        const x=JSON.parse(await file.text());
        if(!active())return;
        const {out,skipped}=merge(d,x),R=window.CraneCombat.Road;
        const before=R.lights(d.journal),after=R.lights(out.journal);
        const notice='合并后共 '+R.count(out.journal)+' 关，'+after+' 盏灯（新增 '+(after-before)+' 盏）。保留较高成绩、最快用时、装备品阶及修行。万锻阁的背包、穿戴、材料与方案取最后一次改动的整套记录，器铭、图鉴和最高劫数分别合并。续战和本机设置不变。'+(skipped?'影谱阁已满，跳过 '+skipped+' 份影谱。':'');
        confirmBox('合并旅历？',notice,()=>{
          const old={...d};Object.assign(d,out);
          if(!persist()){Object.assign(d,old);done();toast('合并未写入，请检查本机存储。');return}
          done();toast('已合并旅历');
        },done,'合并');
      }catch{if(active())toast('无法读入。请选择由《鹤刃行》导出的旅历 JSON 文件。')}
    },{once:true});
    picker.click();
  }
  return {portable,merge,download,receive};
})();
