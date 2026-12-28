// node tools/check-wishes.cjs [index.html] · Chrome 独立临时账号，断网。
const path=require('node:path'),{pathToFileURL}=require('node:url'),assert=require('node:assert/strict')
const {chromium}=require(require.resolve('playwright',{paths:[__dirname,path.dirname(path.dirname(process.execPath))]}))
;(async()=>{
 const b=await chromium.launch({channel:'chrome',headless:true})
 const p=await b.newPage({offline:true,viewport:{width:1280,height:840},locale:'zh-CN',reducedMotion:'reduce'})
 const ev=(f,a)=>p.evaluate(f,a),btn=k=>p.locator('#wishbook [data-wish="'+k+'"]').first(),click=k=>btn(k).click(),locked=k=>btn('take:hero:'+k).isDisabled()
 const errors=[]
 p.on('pageerror',e=>{console.log(e.message);errors.push(e.message)})
 p.setDefaultTimeout(22000)
 const snap=async name=>{if(process.env.WISH_SHOTS){await p.waitForTimeout(260);await p.screenshot({path:name+'.jpg',quality:91})}}
 try{
  await p.goto(pathToFileURL(path.resolve(process.argv[2]||path.join(__dirname,'..','index.html'))).href,{waitUntil:'domcontentloaded',timeout:90000})
  await p.click('#btn-start-game-hero');await p.click('#tab-acct-setup');await p.fill('#acct-username','HireCheck');await p.fill('#acct-password','offline-'+Date.now());await p.click('#btn-acct-submit')
  await p.locator('#title-splash-screen').waitFor({state:'hidden'})
  await p.click('#journey-open');await p.click('#journey-wishes')
  const choose=async id=>{await click('catalog:hero');await p.fill('#wishSearch','#'+id);await click('choose:hero:'+id)}
  const set=async opts=>{
   assert(await ev(x=>W81.persist({yuanbao:x.gold??PROFILE.yuanbao,wishes:{...PROFILE.wishes,...x.w}},true),opts))
   await click('goals')
  }
  const read=()=>ev(()=>{const d=JSON.parse(localStorage.getItem('wanshisha_profile_v3'));return [d.yuanbao,d.wishes.long,d.wishes.kit,d.unlockedIds.length,d.wishes.trail?.days]})
  await click('catalog:hero');await click('rates')
  assert.equal(await p.locator('button.wishRateRow').count(),11)
  await snap('prices11')
  await click('tier:1088800')
  // 第十一档现在还列出 2177，核对实际 ID 和专属消耗，防止混入心愿折价。
  const tier11=await p.locator('[data-wish^="choose:hero:"]').evaluateAll(bs=>bs.map(b=>Number(b.dataset.wish.split(':').pop())).sort((a,b)=>a-b))
  assert.deepEqual(tier11,[1,1055,2177])
  assert.match(await btn('choose:hero:2177').innerText(),/50\s*钻.*5\s*亿/)
  await click('choose:hero:1')
  assert(await locked(1))
  await click('close')
  const played=await ev(()=>{
   const r={owner:String(window.__WSS_CURRENT_USER||'guest'),win:true}
   for(let i=0;i<5;i++)SuperArc.report('main',r)
   for(let i=0;i<18;i++)SuperArc.report('arcade',r)
   return PROFILE.wishes.trail
  })
  assert.deepEqual(played.wins,{main:3,arcade:3});assert.equal(played.days,1)
  await p.click('#journey-wishes')
  await click('catalog:badge');await click('catalog:art');await click('choose:art:0')
  await snap('hire-goal')
  const sized=()=>ev(()=>[...document.querySelectorAll('#wishbook,#wishbook main,#wishbook nav,.wishRateRow,.wishQuote,.wishCheckout')].filter(e=>e.clientWidth&&e.scrollWidth>e.clientWidth+1).map(e=>[e.className,e.scrollWidth,e.clientWidth]))
  for(const [width,height] of [[390,844],[320,568],[844,390]]){
   await p.setViewportSize({width,height});assert.deepEqual(await sized(),[]);if(width===390)await snap('hire-mobile')
   await click('catalog:hero');await click('rates');assert.deepEqual(await sized(),[]);await click('goals')
  }
  await p.setViewportSize({width:1280,height:840})
  const rich={days:90,wins:{main:65,arcade:65,tide:65,trial:65,crane:65,star:65,poker:65,festival:65}}
  await set({gold:2000000000,w:{long:99000,trail:rich}})
  assert(await locked(1),'top hero still requires the original conditions')
  await choose(21);assert(await locked(21),'廉颇 requires the original achievements')
  console.log('PASS catalog, ineligible subjects, daily cap, mobile')
  await choose(27)
  await set({gold:10879999,w:{long:180,trail:{days:3,wins:{main:6}}}});assert(await locked(27),'one yuanbao short')
  await set({gold:10880000,w:{long:179}});assert(await locked(27),'one wish short')
  await set({w:{long:180,trail:{days:2,wins:{main:6}}}});assert(await locked(27),'one day short')
  await set({w:{trail:{days:3,wins:{main:5}}}});assert(await locked(27),'one win short')
  await set({w:{trail:{days:3,wins:{main:6}}}});assert(!await locked(27))
  const before=await read()
  await click('take:hero:27');await snap('hire-confirm');assert.deepEqual(await read(),before)
  await click('goals');assert.deepEqual(await read(),before)
  await click('take:hero:27')
  await ev(()=>{window.origs=Storage.prototype.setItem;Storage.prototype.setItem=function(k,v){if(k==='wanshisha_profile_v3')throw Error('quota');return window.origs.call(this,k,v)}})
  await click('hire:27')
  await ev(()=>{Storage.prototype.setItem=window.origs;delete window.origs})
  assert.deepEqual(await read(),before);assert(!await ev(()=>PROFILE.unlockedIds.includes(27)))
  await click('hire:27')
  assert.deepEqual(await read(),[0,0,before[2],before[3]+1,0])
  assert(await ev(()=>PROFILE.unlockedIds.includes(27)&&PROFILE.wishes.days===1))
  await click('take:art:0');assert(await ev(()=>Market99.peek('art').n===0))
  await click('catalog:badge');assert.equal(await btn('choose:badge:7').count(),0)
  await click('catalog:bag');await p.fill('#wishSearch','#81');await p.waitForTimeout(180);assert.equal(await btn('choose:bag:80').count(),0);await click('goals')
  console.log('PASS fee boundaries, cancellation, quota, 10880000 debit and separate supplies')
  const free=await ev(()=>{
   const h=ALL_HEROES.find(h=>getHeroUnlockRule(h).mode==='rep_free'&&!PROFILE.unlockedIds.includes(h.id))
   const r=getHeroUnlockRule(h);W81.persist({reputation:Math.max(PROFILE.reputation,r.repReq)},true);return h.id
  })
  await choose(free);const a=await read();await click('take:hero:'+free);const c=await read()
  assert.equal(c[3],a[3]+1);assert.deepEqual(c.slice(0,3),a.slice(0,3))
  await p.reload({waitUntil:'domcontentloaded',timeout:90000});await p.waitForFunction(()=>window.Wishes&&PROFILE.wishes)
  assert.deepEqual(await read(),c);assert.deepEqual(errors,[])
  console.log('PASS free unlock, reload, saved balances')
 }catch(e){console.log(await p.locator('#wishbook').innerText({timeout:1500}).catch(()=>'no UI'));await snap('price-error');throw e}finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
