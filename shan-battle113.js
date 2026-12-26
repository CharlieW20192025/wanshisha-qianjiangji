/* 万史山河 · 三军攻城。单局只含可序列化数据，排阵、预演和托管共用同一套判定。 */
globalThis.ShanBattle113 = (() => {
  'use strict';
  const wings = ['左翼','中军','右翼'];
  const arms = ['枪','骑','弓'];
  const terrainArm = {平原:1,草原:1,山地:2,水乡:2,关隘:0};
  const generalArm = {守将:0,猛将:1,军师:2};
  const cards = [
    {id:'ram', name:'冲车', art:1, text:'本战城防降一级，中军 +25%'},
    {id:'fire',name:'火攻',art:8, text:'敌军主攻一路战力 −45%'},
    {id:'ward',name:'八阵',art:14, text:'全军战力 +12%，战损减半'}
  ];
  const ints = (n,lo,hi) => Math.min(hi,Math.max(lo,Math.floor(Number(n)||0)));
  function start(spec) {
    const {troops, enemy, wall, bonus, seed} = spec;
    const battle = {...spec, troops:ints(troops,1,1e6), enemy:ints(enemy,1,1e6),
      wall:ints(wall,0,3), bonus:ints(bonus,0,30), seed:ints(seed,1,0xffffffff)};
    return {spec:battle,round:1,wins:0,troops:battle.troops,enemy:battle.enemy,wall:battle.wall,
      hand:cards.map(c=>c.id),log:[],result:null};
  }

  // 全程不依赖时间或全局随机数。重开存档时，同一阵的敌令和兵力分配不变。
  function enemyPlan(s) {
    let seed = (s.spec.seed + Math.imul(s.round,0x9e3779b9)) >>> 0;
    const draw = n => {
      seed = (Math.imul(seed,1664525)+1013904223)>>>0;
      return (seed>>>8)%n;
    };
    const lead = draw(3), other = (lead+1+draw(2))%3;
    const weights = [0,0,0];
    weights[lead] = 39+draw(10);
    weights[other] = 29+draw(7);
    weights[3-lead-other] = 100-weights[lead]-weights[other];
    return {lead, order:[draw(3),draw(3),draw(3)], sizes:split(s.enemy,weights)};
  }
  // 最大余数法。任意兵数下三路加总都等于当前参战兵力。
  function split(total, weights) {
    const sizes = weights.map(w=>Math.floor(total*w/100));
    const remainder = weights.map(w=>total*w%100);
    for (let i=sizes[0]+sizes[1]+sizes[2];i<total;i++) {
      const idx = remainder.indexOf(Math.max(...remainder));
      sizes[idx]++; remainder[idx]=-1;
    }
    return sizes;
  }
  const basic = () => ({order:[0,1,2],focus:-1,card:''});
  function preview(s, d, plan=enemyPlan(s)) {
    const {spec} = s;
    const wall = Math.max(0,s.wall-(d.card==='ram'?1:0));
    const counts = split(s.troops, d.focus<0 ? [33,34,33] : wings.map((_,i)=>i===d.focus?48:26));
    const bonus = arm => arm===terrainArm[spec.terrain]?15:0;
    const lanes = d.order.map((arm,i)=>{
      const vs = plan.order[i], us = counts[i], them = plan.sizes[i];
      // 齐装整备的一兵基准战力 10。兵种压制、阵地和锦囊均公开计算。
      const edge = ((vs-arm+3)%3);
      const command = spec.role==='都督'?8:generalArm[spec.role]===arm?22:0;
      const tactic = d.card==='ward'?12:d.card==='ram'&&i===1?25:0;
      const attack = Math.round(us*(100+bonus(arm)+spec.bonus+command+tactic+(edge===1?45:0))/10);
      const fort = 12*wall+(spec.support||0), main = i===plan.lead;
      const defense = Math.round(them*(120+bonus(vs)+fort+(main?20:0)+(edge===2?45:0))*
        (main&&d.card==='fire'?0.55:1)/10);
      const won = attack>defense;
      const casualties = (own,foe,loser,factor=1) =>
        Math.min(own,Math.max(loser&&foe>0?1:0,Math.round(foe*factor*(loser ? .33 : .13))));
      return {arm, vs, us, them, attack, defense, edge, won, main,
        loss:casualties(us,them,!won,d.card==='ward' ? .5 : 1),
        kills:casualties(them,us,won)};
    });
    const wins = lanes.filter(l=>l.won).length;
    const won = wins > lanes.filter(l=>!l.won && l.them>0).length;
    return {wall,lanes,wins,won,lead:plan.lead};
  }
  function play(s, choice={}) {
    if (s.result) return s;
    if (choice==='auto') return auto(s);
    if (choice==='exit') return s;
    const d = {...basic(),...choice};
    if (!Array.isArray(d.order) || d.order.length!==3 ||
        ![0,1,2].every(n=>d.order.includes(n)) || ![-1,0,1,2].includes(d.focus) ||
        (d.card!==''&&!s.hand.includes(d.card))) return s;
    const {won,lanes,wall} = preview(s,d);
    const wins = s.wins+Number(won);
    let troops = s.troops, enemy = s.enemy;
    for (const lane of lanes) {
      troops -= lane.loss;
      enemy -= lane.kills;
    }
    // 同归于尽时，本阵得势者留一兵。攻城三胜，残余守军归降，守城三胜，攻方撤军。
    if (troops===0&&enemy===0) {
      if (won) troops=1;
      else enemy=1;
    }
    const surrender = wins===3 && troops>0 ? enemy : 0;
    enemy -= surrender;
    const done = enemy===0 || troops===0 || s.round-wins>=3;
    const line = {won,order:[...d.order],focus:d.focus,card:d.card,
      loss:s.troops-troops,kills:s.enemy-enemy-surrender,surrender};
    return {...s,round:done?s.round:s.round+1,wins,troops,enemy,wall,
      hand:s.hand.filter(id=>id!==d.card),log:[...s.log,line],
      result:done?{win:enemy===0,left:troops,enemy}:null};
  }
  function auto(s) {
    // 托管沿用常规轮转和平分兵力，按城防、敌军主攻依次用计。可在任意一阵接手。
    while (!s.result) {
      const offset = s.round%3;
      const card = s.hand.find(id=>id!=='ram'||s.wall>0)||s.hand[0]||'';
      s = play(s,{card,order:[offset,(offset+1)%3,(offset+2)%3]});
    }
    return s;
  }
  const safe = value => String(value??'').replace(/[&<>"']/g,v=>({
    '&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'
  })[v]);
  const weapon = [
    '<path d="M12 53L47 18M51 13L37 19L45 27ZM29 22L42 35M20 43L16 39M37 30Q25 29 16 33L21 24L10 25Q20 17 33 25"/>',
    '<path d="M13 52Q25 44 33 31L42 38L52 29L44 14L44 5L35 11Q13 10 8 40L17 35L14 45ZM30 52L47 52Q32 44 33 31M25 13L16 9L21 17M42 20L38 19M37 27L48 24"/>',
    '<path d="M10 18Q37 10 46 12Q48 28 41 53M10 18L41 53M10 51L48 10M39 10L51 7L48 18ZM14 40L9 45L9 52L16 52L22 46M13 13Q16 17 9 23M36 49Q43 46 46 51"/>'
  ];
  const pennant = arm => `<svg class="sb-standard" viewBox="0 0 64 72" aria-hidden="true">
    <path fill="currentColor" d="M4 4h56v51L32 68 4 55Z"/>
    <path d="M1 3h62M5 6v49l27 13 27-13V6M9 8v44l23 11 23-11V8" stroke="#eac382" stroke-width="1.35" fill="none"/>
    <g stroke="#ffecb1" fill="none" stroke-width="3" stroke-linejoin="round" stroke-linecap="round" transform="translate(3 4) scale(.92)">${weapon[arm]}</g>
  </svg>`;
  const mainSeal = '<svg class="sb-seal" viewBox="0 0 64 64" aria-hidden="true"><path fill="none" stroke="currentColor" stroke-width="2.3" d="M8 54H56M10 54V30H54V54M13 30V23L32 14 51 23V30M5 23Q17 24 32 10Q47 24 59 23M17 40h5M42 40h5M26 54V45Q32 36 38 45V54M32 6V12M21 26H43"/></svg>';
  function company(n) {
    // 每面军旗旁的兵俑随该路人数增减，最多展示八队。
    return `<svg class="sb-army" viewBox="0 0 130 46" aria-hidden="true">${Array.from({length:Math.min(8,Math.ceil(n/3))},(_,i)=>
      `<g transform="translate(${i*15} ${1+(i%2)*3})"><path stroke="currentColor" stroke-width="1.8" d="M17 3V37"/><path fill="currentColor" d="M14 7L17 0 20 7ZM3 18C2 10 13 10 12 18L10 22 14 25 15 36H1L2 25 5 22Z"/><circle cx="6" cy="30" r="6" fill="var(--squad)" stroke="currentColor" stroke-width="1.7"/><path stroke="currentColor" stroke-width="2.8" d="M5 35L3 42M10 35L12 42"/></g>`).join('')}</svg>`;
  }
  function front(l, i, draft, held) {
    const placed = draft.focus===i, neutral = !l.us&&!l.them;
    const edge = !l.us||!l.them?'空阵':['同兵','克敌','受克'][l.edge];
    const outcome = neutral?'空路':l.won?'占优':'受阻';
    const battalion = (arm,n,power,ours) => `
      ${pennant(arm)}
      <span class="sb-force"><strong>${arms[arm]}兵 <em>${n}</em></strong><small>战力 <b>${power}</b></small></span>
      ${company(n)}
      ${ours?'<span class="sb-switch">⇄</span>':''}`;
    return `<article class="sb-wing${l.won?' sb-better':''}${held===i?' sb-held':''}">
      <div class="sb-wing-title"><strong>${wings[i]}</strong><span>${l.main?(draft.card==='fire'?'火攻 −45%':'敌主攻 +20%'):'敌军策应'}</span></div>
      <div class="sb-unit sb-red">${battalion(l.vs,l.them,l.defense,false)}</div>
      <div class="sb-duel"><span>${edge} · ${outcome}</span><small>敌 −${l.kills}　我 −${l.loss}</small></div>
      <button class="sb-unit sb-jade" type="button" data-bcmd="unit${i}" aria-pressed="${held===i}" aria-label="${wings[i]}${arms[l.arm]}兵${l.us}人，战力${l.attack}，点击换阵">
        ${battalion(l.arm,l.us,l.attack,true)}
      </button>
      <button type="button" class="sb-focus" data-bcmd="focus${i}" aria-pressed="${placed}">${placed?'已增兵 · 撤回':'向'+wings[i]+'增兵'}</button>
    </article>`;
  }

  const roleText = sp => sp.role==='都督'?'全军 +8%':arms[generalArm[sp.role]]+'兵 +22%';
  const meter = (value,max) => `<span class="sb-meter"><i style="width:${value/max*100}%"></i></span>`;
  function banner(s) {
    const sp = s.spec, terrain = `${safe(sp.terrain)} · ${arms[terrainArm[sp.terrain]]}兵 +15%`;
    const pips = won => [0,1,2].map(n=>`<i class="${n<won?'lit':''}"></i>`).join('');
    const last = s.log[s.log.length-1];
    return `<div class="sb-top">
        <div class="sb-heading"><small>攻城</small><strong>${safe(sp.city)}之战</strong></div>
        <div class="sb-tally" aria-label="我军胜${s.wins}阵，守军胜${s.log.length-s.wins}阵">
          <span>攻</span>${pips(s.wins)}<b>第${'一二三四五'[s.round-1]}阵</b>${pips(s.log.length-s.wins)}<span>守</span>
        </div>
        <div class="sb-tools"><button type="button" data-bcmd="help">军规</button><button type="button" data-bcmd="auto" title="立即托管至战斗结束">托管</button><button type="button" data-bcmd="exit">保存退出</button></div>
      </div>
      <div class="sb-banner">
        <div class="sb-side sb-jade">
          <div class="sb-portrait"><b>${safe((sp.general||'将')[0])}</b>${sp.portrait?`<img alt="" src="${safe(sp.portrait)}">`:''}</div>
          <div class="sb-strength"><strong>${safe(sp.attacker)} <em>${s.troops}</em></strong>${meter(s.troops,sp.troops)}
            <small>${safe(sp.general)} · ${roleText(sp)}<span>　全军 +${sp.bonus}%</span></small></div>
        </div>
        <div class="sb-center"><b>${terrain}</b><small>${last?(last.won?'上阵胜':'上阵败')+'<span>敌损 '+last.kills+'　我损 '+last.loss+'</span>':'五阵三胜 · 破城受降'}</small></div>
        <div class="sb-side sb-red">
          <div class="sb-portrait">${mainSeal}</div>
          <div class="sb-strength"><strong>${safe(sp.defender)} <em>${s.enemy}</em></strong>${meter(s.enemy,sp.enemy)}
            <small><b data-wall></b></small></div>
        </div>
      </div>`;
  }
  function rules(s) {
    const p=s.spec;
    return `<section class="sb-rules" role="region" aria-label="攻城军规" hidden>
      <div><button type="button" data-bcmd="back">返回排阵</button>
      <h2>攻城军规</h2>
      <p>自${safe(p.from)}进军${safe(p.city)}。每阵对比三路战力，胜路更多的一方得一阵。一路同力或胜路相同由守方得势，双方皆空的路忽略。<b>先取三阵或全歼敌军即胜。</b>攻方败退时，余部撤回。</p>
      <h3>战前预判</h3>
      <p>红旗为敌，青旗为我。点一支青旗部队，再点另一支可交换兵种。向一路增兵会调拨另外两路的兵力，再点可平分。预演显示预计战力与双方本阵损失，进军前可反复调整。</p>
      <h3>兵种与地势</h3>
      <p><b>枪克骑　骑克弓　弓克枪</b>，克敌的一方加 45%。每兵战力 10，${safe(p.terrain)}双方${arms[terrainArm[p.terrain]]}兵加 15%。${safe(p.role)}${safe(p.general)}指挥，${roleText(p)}，统帅与兵法合计加 ${p.bonus}%。守军据城 +20%，每级城防再加 12%，当地联防和势力特性合计 +${p.support||0}%，主攻另加 20%。</p>
      <h3>锦囊与托管</h3>
      <p>每阵可选一计，每张限用一次。先相加各项战力加成，再结算火攻。<b>托管</b>会放弃本阵未下达的军令，按常规轮转与平分兵力直接打完整场。保存退出只保留已打完的阵次。</p>
      ${s.log.length?`<h3>军报</h3>${s.log.map((line,i)=>`<p>第${i+1}阵 · ${line.won?'胜':'败'}　${line.order.map(k=>arms[k]).join('')}　${cards.find(c=>c.id===line.card)?.name||'无计'}　敌损 ${line.kills}　我损 ${line.loss}</p>`).join('')}`:''}
      </div>
    </section>`;
  }
  function view(host,s,onChoose) {
    if(s.result){host.replaceChildren();return}
    const root = document.createElement('div');
    root.id='sb113';
    root.innerHTML = `<div class="sb-wrap">${banner(s)}
      <div class="sb-front"></div>
      <div class="sb-actions"></div>
    </div>${rules(s)}`;
    if(s.round>1) root.classList.add('sb-next');
    const image = root.querySelector('.sb-portrait img');
    if(image) image.onerror=()=>image.hidden=true;
    host.replaceChildren(root);

    let held=-1, busy=false;
    const plan=enemyPlan(s), draft=basic();
    const board=root.querySelector('.sb-front'), bar=root.querySelector('.sb-actions');
    const help=root.querySelector('.sb-rules'), wrap=root.querySelector('.sb-wrap');
    function update() {
      const {lanes,wins,won,wall}=preview(s,draft,plan);
      root.querySelector('[data-wall]').textContent=`城防 ${wall} 级 · +${20+wall*12+(s.spec.support||0)}%`;
      const guide=held>=0?'已选'+wings[held]+' · 点另一面青旗互换':'点两面青旗换位 · 枪克骑，骑克弓，弓克枪';
      board.innerHTML = `<div class="sb-advice"><strong>${guide}</strong><span>每阵可用一计 · 每计限用一次</span></div>
        <div class="sb-board">${lanes.map((l,i)=>front(l,i,draft,held)).join('')}</div>`;
      bar.innerHTML = `<div class="sb-cards">${cards.map(c=>{
        const ready = s.hand.includes(c.id);
        return `<button type="button" data-bcmd="${c.id}" class="sb-card" aria-pressed="${c.id===draft.card}" ${ready?'':'disabled'}>
          <i style="background-position:${(c.art%4)*100/3}% ${Math.floor(c.art/4)*100/3}%"></i>
          <span><strong>${c.name}<small>${ready?(c.id===draft.card?'已选':'锦囊'):'已用'}</small></strong><small>${c.text}</small></span>
        </button>`;
      }).join('')}</div>
      <button type="button" data-bcmd="march" class="sb-go"><strong>鸣鼓进军</strong>
        <small aria-live="polite">${wins} 路占优 · 预判${won?'胜':'负'}</small>
      </button>`;
    }
    root.onclick = e=>{
      e.stopPropagation();
      const cmd=e.target.closest('[data-bcmd]')?.dataset.bcmd;
      if(!cmd||busy)return;
      if(cmd==='back'||cmd==='help'){
        wrap.inert=cmd==='help';
        help.hidden=!wrap.inert;
        root.querySelector(cmd==='help'?'[data-bcmd=back]':'[data-bcmd=help]').focus();
        return;
      }
      if(cmd==='march'||cmd==='auto'||cmd==='exit'){
        busy=true;
        try{onChoose(cmd==='march'?{...draft,order:[...draft.order]}:cmd)}
        finally{busy=false}
        return;
      }
      if(cmd.startsWith('unit')){
        const slot=Number(cmd.at(-1));
        if(held===-1)held=slot;
        else{
          [draft.order[held],draft.order[slot]]=[draft.order[slot],draft.order[held]];
          held=-1;
        }
      }else if(cmd.startsWith('focus')){
        const slot=Number(cmd.at(-1));
        draft.focus=draft.focus===slot?-1:slot;
      }else if(s.hand.includes(cmd)){
        draft.card=draft.card===cmd?'':cmd;
      }
      update();
      if(!e.detail)root.querySelector(`[data-bcmd="${cmd}"]`)?.focus();
    };
    update();
  }
  return {start,play,auto,view};
})();
