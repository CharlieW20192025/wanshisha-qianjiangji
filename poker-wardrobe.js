/* Poker cosmetics are kept in the account profile and have no effect on play. */
const PokerWardrobe = (() => {
  const families = [
    ['鹤引炫墨','✦','鹤羽金笺 丹砂破墨 月照飞羽 柳影藏锋 鹤鸣三境','#e45273','#ffd99c','#142536'],
    ['大唐流金','❖','凤凰鸣殿 金乌天光 龙门灯市 琉璃禁苑 紫宸万灯','#e2a63c','#eaffe0','#143938'],
    ['青花窑变','✿','海棠白瓷 碧海青釉 红釉流霞 雪线冰裂 千年窑火','#739df7','#e8feff','#132653'],
    ['竹海诗笺','✧','新篁雨声 墨竹晴窗 琥珀秋林 竹影九叠 碧篁长风','#8be1ac','#fff0b0','#1a392e'],
    ['矿彩锦绣','◆','金杏朱壁 瑰火云纹 孔雀云肩 孤星宝玉 九色织锦','#f79760','#ffedb3','#49202a'],
    ['霜月星图','✶','极夜弦月 幻蓝彗尾 白昼群星 冰湖星轨 霜环天穹','#6bd4fb','#e2ecff','#18254e'],
    ['秘仪机巧','✷','蒸汽余光 铜轮炼金 夜市机械 紫焰引擎 时轮圣座','#ffb068','#ebccff','#362452'],
    ['玄龙异象','✸','墨鳞夜巡 龙牙绯光 万壑玄影 星渊龙息 九印归一','#dd7adb','#ffcea1','#2d163d'],
    ['潮汐浮世','≈','青波出海 银鱼朔月 岛雨朝霞 赤潮长歌 万浪归墟','#61dddc','#e4ffdd','#133846'],
    ['斗魂竞技场','✹','霓虹赛场 磁暴连击 星炼机甲 红莲乱舞 群星斗冠','#ff609f','#70f9ee','#21123f']
  ];
  const variants = [
    ['漆印','round',0],['折光','facet',35],['浮雕','arch',80],
    ['织金','banner',-26],['星芒','radiant',155]
  ];
  const objectives = [
    [['welcome'],['wins',5],['games',20],['wins',24],['tables',10]],
    [['group','争先',3],['game','land',4],['game','guan',5],['groupTables','争先',6],['group','争先',35]],
    [['group','吃墩',3],['game','whist',4],['game','hearts',5],['groupTables','吃墩',6],['group','吃墩',32]],
    [['group','比牌',3],['game','bj',6],['game','texas',5],['groupTables','比牌',8],['group','比牌',40]],
    [['group','休闲',3],['game','eight',5],['game','gin',6],['groupTables','休闲',5],['group','休闲',32]],
    [['group','独玩',3],['game','math',5],['game','memory',7],['groupTables','独玩',7],['group','独玩',40]],
    [['spirit',3],['fair',10],['spirit',12],['fair',35],['spirit',30]],
    [['game','hunt',3],['stamps',2],['stamps',4],['stamps',7],['stamps',10]],
    [['clean',2],['streak',3],['clean',12],['streak',6],['streak',10]],
    [['wins',20],['tables',20],['groups',5],['tables',27],['wins',150]]
  ];
  const collection = families.flatMap(([series,seal,names,ink,foil,ground], family) =>
    names.split(' ').map((name, form) => {
      const [finish,shape,hue] = variants[form];
      return {id:family*5+form,family,form,series,seal,name,ink,foil,ground,
        finish,shape,hue,objective:objectives[family][form]};
    })
  );
  function wardrobe(profile) {
    const saved = profile?.wardrobe;
    const owned = new Set([0]);
    if(Array.isArray(saved?.owned)) {
      for(const id of saved.owned) if(Number.isInteger(id)&&collection[id])owned.add(id);
    }
    return {owned,face:owned.has(saved?.face)?saved.face:0,back:owned.has(saved?.back)?saved.back:0,crossMode:saved?.crossMode!==false};
  }
  function data(stats, list) {
    const entries=list.map(game=>{
      const fair=stats?.[game.id]||{}, spirit=stats?.[game.id+'_s']||{};
      return {...game,played:(+fair.n||0)+(+spirit.n||0),
        fair:+fair.w||0,spirit:+spirit.w||0,won:(+fair.w||0)+(+spirit.w||0)};
    });
    const sum=(rows,key)=>rows.reduce((total,entry)=>total+entry[key],0);
    // Only real table IDs count. Hero and faction summaries repeat the same victories.
    return {entries,sum,wins:sum(entries,'won')};
  }
  function progress(skin, profile, list, totals=data(profile.stats,list)) {
    const [kind,param,threshold]=skin.objective;
    const {entries,sum,wins}=totals;
    let amount=0,target=threshold??param??1,text='';
    if(kind==='welcome')return {text:'入馆礼 · 鹤羽金笺',amount:1,target:1,price:0,ready:true};
    if(kind==='games'){amount=+profile.wardrobeRecord?.completed||0;text='完整打完 '+target+' 局扑克对局';}
    if(kind==='wins'){amount=wins;text='扑克馆累计赢下 '+target+' 局';}
    if(kind==='tables'){amount=entries.filter(game=>game.won>0).length;text='在 '+target+' 种不同的桌规获胜';}
    if(kind==='group'){amount=sum(entries.filter(game=>game.group===param),'won');text='在「'+param+'」玩法累计赢下 '+target+' 局';}
    if(kind==='groupTables'){amount=entries.filter(game=>game.group===param&&game.won>0).length;text='在「'+param+'」中赢过 '+target+' 种不同桌规';}
    if(kind==='game'){const game=entries.find(game=>game.id===param);amount=game?.won||0;text='「'+game?.name+'」累计获胜 '+target+' 局';}
    if(kind==='groups'){amount=new Set(entries.filter(game=>game.won>0).map(game=>game.group)).size;text='五大类别各至少取得一胜';}
    if(kind==='fair'){amount=sum(entries,'fair');text='公平桌累计获胜 '+target+' 局';}
    if(kind==='spirit'){amount=sum(entries,'spirit');text='将魂桌累计获胜 '+target+' 局';}
    if(kind==='stamps'){amount=new Set(profile.stamps||[]).size;text='在屠龙牌阵集齐 '+target+' 枚不同龙印';}
    if(kind==='clean'){amount=+profile.wardrobeRecord?.cleanWins||0;text='公平桌不用提示赢下 '+target+' 局';}
    if(kind==='streak'){amount=+profile.wardrobeRecord?.bestStreak||0;text='达成 '+target+' 连胜（和局或认负会中断）';}
    // Keep finite goals such as collecting all ten dragon stamps attainable.
    const minWins=kind==='wins'?target:[6,12,16,40,60][skin.form];
    const price=DiamondShop.back(skin);
    return {text,amount,target,wins,minWins,price,ready:amount>=target&&wins>=minWins};
  }
  function result(record, outcome, noAid, completed) {
    const old=record||{};
    const streak=outcome>0?(+old.streak||0)+1:0;
    return {streak,bestStreak:Math.max(+old.bestStreak||0,streak),
      completed:(+old.completed||0)+(completed?1:0),
      cleanWins:(+old.cleanWins||0)+(outcome>0&&noAid?1:0)};
  }
  function css(skin) {
    const x=(skin.family%5)*25,y=skin.family<5?0:100;
    return '--p-ink:'+skin.ink+';--p-foil:'+skin.foil+';--p-ground:'+skin.ground+';--p-hue:'+skin.hue+'deg;--p-x:'+x+'%;--p-y:'+y+'%;--back110:url(ink/back110-'+Math.floor(skin.id/10)+'.webp);--bx110:'+skin.form*25+'%;--by110:'+skin.family%2*100+'%';
  }
  function mark(skin) {
    return '<span class="p78-medal" aria-hidden="true"></span><span class="p78-seal" aria-hidden="true">'+skin.seal+'</span>';
  }
  function backHtml(skin) {
    return skin?'<span class="p79-other-back '+skin.shape+'" style="'+css(skin)+'" aria-hidden="true">'+mark(skin)+'</span>':'';
  }
  return {families,collection,wardrobe,progress,result,data,css,mark,backHtml};
})();
