// node tools/check-wishes.cjs [path/to/index.html] · 独立、断网的 Chrome 临时档。
const {chromium}=require(require.resolve('playwright',{paths:[__dirname,require('path').dirname(require('path').dirname(process.execPath))]}));
const path=require('node:path'), {pathToFileURL}=require('node:url'), assert=require('node:assert/strict');
async function test(){
 const browser=await chromium.launch({channel:'chrome',headless:true});
 try{
  const page=await browser.newPage({offline:true,locale:'zh-CN',viewport:{width:1280,height:840},reducedMotion:'reduce'});
  const errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  const click=key=>page.locator('#wishbook [data-wish="'+key+'"]').first().click();
  const evaluate=(f,v)=>page.evaluate(f,v);
  const balances=()=>evaluate(()=>[PROFILE.wishes.long,PROFILE.wishes.kit]);
  const win=key=>evaluate(k=>SuperArc.report(k,{win:true,owner:String(window.__WSS_CURRENT_USER||'guest')}),key);
  await page.goto(pathToFileURL(path.resolve(process.argv[2]||path.join(__dirname,'..','index.html'))).href,{waitUntil:'domcontentloaded'});
  await page.click('#btn-start-game-hero');await page.click('#tab-acct-setup');
  await page.fill('#acct-username','WishCheck');await page.fill('#acct-password','offline-'+Date.now());
  await page.click('#btn-acct-submit');await page.locator('#title-splash-screen').waitFor({state:'hidden'});
  await page.click('#journey-open');await page.click('#journey-wishes');
  await click('catalog:hero');
  const hero=await evaluate(()=>ALL_HEROES.find(h=>h.q==='fine'&&!PROFILE.unlockedIds.includes(h.id)).id);
  await page.fill('#wishSearch','#'+hero);await click('choose:hero:'+hero);
  await click('catalog:badge');await click('catalog:art');await click('choose:art:0');
  await click('close');
  assert.deepEqual(await balances(),[0,0]);
  await win('arcade');await win('poker');
  assert.deepEqual(await balances(),[13,13]);
  await page.click('#journey-wishes');await click('sources');
  const forecast=await page.locator('[data-wish="play:main"]').innerText();
  assert(forecast.includes('+20')&&forecast.includes('再赢可领心愿'));
  await click('goals');await click('take:art:0');
  assert.deepEqual(await balances(),[13,3]);
  assert.equal(await evaluate(()=>Market99.peek('art').n),0);
  await click('close');await win('main');
  assert.deepEqual(await balances(),[33,23]);
  await page.click('#journey-wishes');
  // 主档拒绝写入时，进度与武将持有权必须保持不变。
  await evaluate(()=>{window.testSet=Storage.prototype.setItem;Storage.prototype.setItem=function(k,v){
   if(k==='wanshisha_profile_v3')throw new Error('quota');return window.testSet.call(this,k,v)
  }});
  await click('take:hero:'+hero);
  await evaluate(()=>{Storage.prototype.setItem=window.testSet;delete window.testSet});
  assert.equal(await evaluate(id=>PROFILE.unlockedIds.includes(id),hero),false);
  assert.deepEqual(await balances(),[33,23]);
  await click('take:hero:'+hero);
  assert.equal(await evaluate(id=>PROFILE.unlockedIds.filter(i=>i===id).length,hero),1);
  assert.deepEqual(await balances(),[9,23]);
  await page.selectOption('#wishBatch','2');await click('take:art:0');
  assert.deepEqual(await balances(),[9,3]);
  assert.equal(await evaluate(()=>PROFILE.market99.stock['art:0']),3);
  await click('catalog:badge');await click('catalog:port');
  await page.fill('#wishSearch','F00001');await page.locator('[data-wish="choose:port:10368"]').waitFor();
  await click('goals');await click('catalog:hero');await click('catalog:seal');
  const id=await evaluate(()=>PROFILE.unlockedIds[0]);
  await click('choose:seal:'+id);await click('close');
  await win('main');await win('main');
  assert.deepEqual(await balances(),[21,15]);
  await win('main');await page.click('#journey-wishes');await click('take:seal:'+id);
  assert.deepEqual(await balances(),[3,21]);
  assert.equal(await evaluate(id=>PROFILE.seals96.heroes[id].list.length,id),8);
  for(const [width,height] of [[320,568],[390,844],[844,390]]){
   await page.setViewportSize({width,height});
   for(const view of ['sources','goals','history']){
    await click(view);
    assert(await evaluate(()=>[...document.querySelectorAll('#wishbook,#wishbook main,#wishbook nav')].every(n=>n.scrollWidth<=n.clientWidth+1)));
   }
  }
  const free=await evaluate(()=>{
   const h=ALL_HEROES.find(h=>getHeroUnlockRule(h).mode==='rep_free'&&!PROFILE.unlockedIds.includes(h.id));
   if(!h)return;
   const r=getHeroUnlockRule(h);
   if(!W81.persist({reputation:Math.max(PROFILE.reputation,r.repReq)},true))throw Error('fixture');
   return getHeroUnlockStatus(h).canFreeClaim?h.id:null
  });
  assert(free);
  await click('goals');await click('catalog:hero');await page.fill('#wishSearch','#'+free);
  await click('choose:hero:'+free);
  assert.equal(await page.locator('#wishbook [data-wish="take:hero:'+free+'"]').innerText(),'免费领取');
  await click('take:hero:'+free);
  assert(await evaluate(i=>PROFILE.unlockedIds.includes(i),free));
  assert.deepEqual(await balances(),[3,21]);
  await page.reload({waitUntil:'domcontentloaded'});await page.waitForFunction(()=>window.Wishes&&PROFILE.wishes);
  assert.deepEqual(await balances(),[3,21]);assert.deepEqual(errors,[]);
  const race=await evaluate(()=>{
   if(!window.ShanTime113||!document.getElementById('gate-shan113'))return;
   const T=ShanTime113,R=ShanRule113,H=new Map(),id=T.week().id;
   const b={rev:0,last:3,slots:[null,null,null],medals:{},cards:[0,1],seals:0};
   const results=[];
   for(let i=0;i<2;i++){
    const v=R.fresh(6,0,0,426,H);v.turn=8;v.cities.forEach(c=>{c.owner=6});
    b.slots[3]=T.race(v,id);
    b.rev++;if(!W81.persist({shan113:structuredClone(b)},true))throw Error('week fixture');
    const before=PROFILE.wishes.long;
    T.bind(b,3,0,-1,H,getTodayKey());
    b.rev++;if(!W81.persist({shan113:structuredClone(b)},true))throw Error('week bind');
    results.push([PROFILE.wishes.long-before,PROFILE.wishes.history.filter(x=>x.label==='万史山河 · 八季定局').length])
   }
   return results
  });
  if(race){assert(race[0][0]>=20);assert.equal(race[0][1],1);assert.deepEqual(race[1],[0,1]);console.log('周挑战首次与重打通过',race)}
  console.log('心愿簿通过 · 预告、双进度、库存、写入失败、武将与战印、检索、手机布局、重载');
 }finally{await browser.close()}
}
test().catch(e=>{console.error(e);process.exitCode=1});
