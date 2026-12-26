/* Run with Node.js. The MP4 schedule below is locked to the media time scale. */
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path')
const root=path.resolve(__dirname,'..'),read=f=>fs.readFileSync(path.join(root,f));
global.window={};require(path.join(root,'pvCut90.js'))
const {short,feature,reels,fps}=window.FilmCut90
function timing(file,width=1920,rate=fps){
 const data=read(file),mvhd=data.indexOf('mvhd'),mdhd=data.indexOf('mdhd'),tk=data.indexOf('tkhd'),stts=data.indexOf('stts')
 assert(mvhd>0&&mvhd<data.indexOf('mdat')&&mdhd>0&&tk>0&&stts>0,file)
 assert.equal(data.readUInt8(mdhd+4),0)
 assert.equal(data.readUInt32BE(tk+80),width*65536,file)
 assert.equal(data.readUInt32BE(tk+84),width*9/16*65536,file)
 const hz=data.readUInt32BE(mdhd+16),duration=data.readUInt32BE(mdhd+20)
 let count=0
 for(let j=0;j<data.readUInt32BE(stts+8);j++){
  count+=data.readUInt32BE(stts+12+8*j)
  assert.equal(data.readUInt32BE(stts+16+8*j)*rate,hz,file)
 }
 assert.equal(count*hz,duration*rate,file);return count
}
for(const [edition,n] of [[short,9],[feature,7]]){
 assert.equal(edition.scenes.length,n)
 let count=0;
 for(const s of edition.scenes){
  assert.equal(s.first,count)
  for(const [key,frames] of s.shots){
   const cut=edition.shotAt(count)
   assert.equal(cut.key,key)
   assert.equal(edition.shotAt(count+frames-1),cut)
   assert.equal(edition.at(count),s)
   count+=frames
  }
  assert.equal(s.end,count)
  for(const l of s.lines){
   assert.equal(edition.cue(l.frame),l)
   assert.equal(edition.cue(l.until-1),l)
   assert.notEqual(edition.cue(l.until),l)
   assert(l.until-l.frame>=Math.max(54,[...l.text].filter(c=>/[\p{Letter}\p{Number}]/u.test(c)).length*7),l.shot)
  }
 }
 assert.equal(count,edition.frames)
}
assert.equal(timing('heyin-duet.mp4'),short.frames);
assert.equal(timing('heyin-duet-lite.mp4',1280,30)*2,short.frames);
assert.equal(short.frames,4880);
assert.equal(short.cuts.length,41);
assert.equal(feature.cuts.length,36);
const opening=new Map(short.cuts.map(c=>[c.key,c]));
assert(!feature.cuts.some(c=>opening.has(c.key)),'repeated cut in the two films');
const events=[
 ['smirk','tell','偷笑'],['watch','guess','杀'],['handoff','red','右手蓄力'],['pitch','red','抛出'],
 ['redWing','seen',true],['counter','blue','抛出'],['parry','clash',true],['reveal','understood',true],
 ['sealTake','seal','抽走'],['flight_race','seal','手中'],['flight_toss','seal','空中'],['flight_fall','seal','书脊'],
 ['flight_book','seal','入画'],['flight_cross','pair','坠落'],['flight_catch','pair','鹤背'],
 ['flight_jump','pair','空中'],['flight_land','pair','桥上'],['flight_find','seal','落桥'],
 ['flight_join','seal','合印'],['flight_shoot','dragon','龙头过桥'],['flight_ready','lure',false],
 ['flight_hit','splash',true],['flight_rest','drenched',true],['flight_give','seal','归还']
];
let previous=0;
for(const [name,prop,value] of events){
 const shot=opening.get(name);assert(shot&&shot.first>=previous,name);previous=shot.end;
 assert.equal(shot.after[prop],value,name+' '+prop)
}
assert.equal(opening.get('parry').first+72,870);
assert.equal(opening.get('watch').after.seen,false);
const theatre=read('cinema109.js').toString();
assert(!theatre.includes('twelfth109.mp4'),'the retired crosscut must stay out of the menu');
assert(theatre.includes('踏墨合拍'));
const fsw=read('sw.js').toString();
assert(!fsw.includes('twelfth109.mp4'),'old recap in the offline download');
assert(fsw.includes('onlineLite'));
assert.equal(timing('crossing90.mp4'),feature.frames);
let total=0
for(const reel of reels){
 assert.equal(total,Math.round(reel.start*fps))
 total+=timing(reel.src.split('?')[0])
 assert.equal(total,Math.round(reel.stop*fps))
}
assert.equal(total,feature.frames)
assert.equal(timing('heyin-duet-cn.mp4'),short.frames);assert.equal(timing('crossing-film.mp4'),feature.frames);
let draws=0;
for(const scene of ['crane','pursuit','tempest','phoenix'])draws+=timing(scene+'90.mp4');
const shots=new Map(feature.cuts.map(x=>[x.key,x]));
const handDrawn=["prologue","release","snare","tiles","hear","turn","give","pry","grasp","origin","coinflip","chime","strike","reunion"];
assert.deepEqual(feature.cuts.map(c=>c.key),[
 'prologue','release','snare','tiles','shard','hear','turn','give','cuffs','terms','smile',
 'pry','pryEnding','room','wager','slam','ripple','peek','realize','grasp','which','other',
 'scoop','origin','sisters','punch','snag','tether','tower','coinflip','chime','impact','strike',
 'reunion','coinEnd','receiptEnd'
]);
assert.equal(shots.get('pryEnding').before.lock,'挑开')
assert.equal(shots.get('pryEnding').after.place,'扑克馆')
assert.equal(shots.get('receiptEnd').after.dawn,'团圆')
assert.equal(shots.get('grasp').after.grip,true)
assert.equal(shots.get('turn').before.heard,true)
assert.equal(shots.get('give').before.pact,'追捕')
assert.equal(shots.get('give').after.pact,'救人优先')
assert.equal(shots.get('strike').after.clock,12)
assert.equal(shots.get('reunion').after.boat,'靠岸')
const index=read('director90.js').toString().match(/const drawings=(\[.*\]);/);
const sha=require('node:crypto'),pictures=new Set(),sources=new Set();
function inspect(asset){
 assert(/^(?:stills90|cels90)\/[a-zA-Z0-9_-]+$/.test(asset),asset)
 if(asset.startsWith('cels90/')&&!process.env.WSS_CEL_SOURCE&&!fs.existsSync(path.join(root,'ink',asset+'.webp')))return; // Optional legacy high-resolution art archive lives outside the player.
 const b=asset.startsWith('cels90/')&&process.env.WSS_CEL_SOURCE
  ?fs.readFileSync(path.join(process.env.WSS_CEL_SOURCE,asset+'.webp'))
  :read('ink/'+asset+'.webp')
 assert(b.length>4000,asset)
 assert.equal(b.toString('ascii',8,12),'WEBP',asset)
 const type=b.toString('ascii',12,16)
 let w,h
 if(type==='VP8 '){
  w=b.readUInt16LE(26)&16383;h=b.readUInt16LE(28)&16383
 }else if(type==='VP8X'){
  w=1+b.readUIntLE(24,3);h=1+b.readUIntLE(27,3)
 }else if(type==='VP8L'){
  const packed=b.readUInt32LE(21)
  w=1+(packed&16383);h=1+((packed>>>14)&16383)
 }else throw new Error('unknown image type '+type+' '+asset)
 assert(w>=1600&&h>=900&&Math.abs(w/h-16/9)<.08,asset+' '+w+'x'+h)
 const signature=sha.createHash('sha256').update(b).digest('hex')
 assert(!pictures.has(signature),'duplicate image '+asset)
 pictures.add(signature)
}
const book=JSON.parse(index[1])
for(const [id,label,collection,asset,count] of book){
 assert(!sources.has(id)&&label&&collection,id)
 sources.add(id)
 inspect(asset)
 assert(count===0||(Number.isInteger(count)&&count>=30&&count<=60),'incomplete action '+id)
 for(let i=1;i<=count;i++)inspect('cels90/'+id+'-'+String(i).padStart(2,'0'))
}
// V111 延展版有分层、静帧及过渡镜头。十四个逐张绘制的镜头仍须逐一通过原检查。
for(const {key,id} of feature.cuts){
 if(key==='pryEnding'){
  // 这段开门过渡沿用播放器的相邻画稿回退。
  const chapter=feature.cuts.filter(t=>t.id===id)
  assert(chapter.some(t=>t.key==='pry'&&sources.has(t.key)))
  assert(sources.has('tavern'))
 }else assert(sources.has(key),key)
}
for(const key of ['shard','cuffs','ripple','peek','realize','which','other','impact']){
 const row=book.find(x=>x[0]===key)
 assert(row[4]>=30&&row[4]<=60&&row[5]==='分层绘制',key)
}
for(const key of handDrawn){assert(sources.has(key),key);const row=book.find(x=>x[0]===key);assert(row[4]>=30&&row[4]<=60&&row[5]==='逐张绘制',key)}
console.log('PASS',sources.size,'shots',pictures.size,'verified drawings')
console.log('PASS',short.frames,total,draws,short.frames+total+draws,'frames at',fps,'fps')

for(let name of ['index.html','prologue89.js']){let f=require('fs').readFileSync(require('path').resolve(__dirname,'..',name),'utf8');assert.equal(f.split('class="pvSave8"').length,2,name);assert.ok(f.includes(name==='index.html'?'heyin-duet-cn.mp4':'crossing-film.mp4'))}

