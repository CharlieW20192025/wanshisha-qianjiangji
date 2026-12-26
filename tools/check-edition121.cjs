'use strict';
// Run with node tools/check-edition121.cjs. Uses no network, player accounts or browser storage.
const fs=require('fs'),assert=require('assert/strict'),vm=require('vm');
const path=require('node:path'),base=process.argv[2]||path.join(__dirname,'..'),load=f=>fs.readFileSync(path.join(base,f),'utf8');
const window={};
vm.runInNewContext(load('arcade91.js').replace('return {mount,stageName,openStage,practice119}','return {game,replay,advance,objective,matches,stageName,practice119}'),{window});
const {game,replay,advance,matches,objective,stageName,practice119}=window.Arcade91;
vm.runInNewContext(load('locale120.js'),{window});
const {dict,format}=window.WssLex120;
let translated=0;
let n=0,max=0,c=0,invalid=0,tries=0;
for(let i=0;i<1000;i++){
 const g=game(i),q=practice119(g.k,g.m);
 const mark=g.m%5===3||g.m>=15,odd=g.k===13&&g.m%5===3;
 const pre=mark?odd?'先加一，清列后落点保留 1。':'落点先加一。':'',post=mark?odd?'先在所选处加一，清列后保留一个 1。':'先给落点加一。':'';
 for(let lang=0;lang<5;lang++){
  const tr=k=>dict[k]?.[lang]||'';
  for(const k of [stageName(i+1),q.family,q.aim+'。',q.rule+'。数字按 0 到 3 循环。'+post,pre+q.rule+'。数字在 0 到 3 之间循环。']){
   const x=tr(k)||format(k,lang,tr);
   assert(x&&(lang===1||!/[一-鿿]/.test(x)),k+' → '+x+' @'+lang);translated++;
  }
 }
 assert.equal(stageName(i+1),q.title+' · '+q.variants[g.m]);assert(!matches(g.start,g.goals[0],g.m));assert(replay(g,g.path).won);assert(g.path.length<=g.limit);
 assert(q.fits.length&&q.fits.length<16);for(let j=0;j<16;j++){
  let b=advance(q.board,g.k,g.m,j,-1);tries++;assert.equal(JSON.stringify(q.outcomes[j]),JSON.stringify(b));assert.equal(q.fits.includes(j),JSON.stringify(b)===JSON.stringify(q.goal));if(!b){invalid++;continue}assert(b.every(x=>Number.isInteger(x)&&x>=0&&x<=3));c++;
  if(g.m%5===1)assert.equal(advance(b,g.k,g.m,j,j),null)
 }
 max=Math.max(max,g.path.length);n++;
}
console.log('PASS',translated,'translations',n,'playable stages and practices, maximum solution',max,'moves, tested inputs',tries,'legal',c,'no change',invalid);

const page=load('index.html');
let scripts=0;
for(const m of page.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/ig)){
 if(/type\s*=\s*["'](?!text\/javascript|application\/javascript)[^"']+["']/i.test(m[1])||!m[2].trim())continue;
 new vm.Script(m[2],{filename:'index.html',lineOffset:page.slice(0,m.index).split('\n').length-1});
 scripts++;
}
const current=page.match(/id="settings-version"[^>]*>(V[\d.]+)</)?.[1];
const sw=load('sw.js');
assert(current);
assert.equal(sw.match(/const CACHE_NAME\s*=\s*['"]wanshisha-v([\d.]+)/)?.[1],current.slice(1),'cache and game must agree');
assert(page.includes('data-release="'+current+'"'),'active release missing');
for(const name of ['world-gallery.js','twins83.js','union119.js','locale97.js','locale120.js','school-data119.js','school119.js','arcade91.js','celadon120.css']){
 assert(sw.includes(name)&&page.includes(name),'dependency missing '+name);
 if(name.endsWith('.js'))new vm.Script(load(name),{filename:name});
}
const extra=page.slice(page.indexOf('function enrich1125('),page.indexOf('const pending=l=>hasGift(l)'));
assert(extra.includes('const extra={'),'ordinary gift hook');
assert(!/\bgems\s*:/.test(extra.slice(extra.indexOf('const extra={'))),'No automatic diamonds for update mails');
for(let lang=0;lang<5;lang++){
 for(const label of ['免费随机选将','检查更新','游戏版本','爆头狙击','约德尔诱捕器','十字瞄准','风车','本期新绘','精选画卷']){
  assert(dict[label]?.[lang]?.length,'label missing '+label+' '+lang);
 }
 for(const t of ['5将','进入新版 V121.1'])assert(format(t,lang,k=>dict[k]?.[lang]||''),'pattern missing '+t);
}
for(const [k,r] of Object.entries(dict))assert(r.length===5&&r.every(x=>typeof x==='string'&&x.trim()),'incomplete row '+k);
const album=new Set();
for(const id of ['court','mill1','mill2','mill3','mill4','whale','coral','fjord','orbit','neon','forest','library']){
 for(const suf of ['', '-mini']){
   const rel='ink/editions120/'+id+suf+'.webp';
   const data=fs.readFileSync(path.join(base,rel));
   assert.equal(data.toString('ascii',8,12),'WEBP');assert(sw.includes(rel),'missing from cache '+rel);
   album.add(require('node:crypto').createHash('sha256').update(data).digest('hex'));
 }
}
assert.equal(album.size,24);
console.log('PASS',current,scripts,'inline scripts',Object.keys(dict).length,'language rows, update mail and 12 image pairs');
