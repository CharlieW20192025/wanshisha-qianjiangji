/* Run with Node.js. The MP4 schedule below is locked to the media time scale. */
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path')
const root=path.resolve(__dirname,'..'),read=f=>fs.readFileSync(path.join(root,f));
global.window={};require(path.join(root,'pvCut90.js'))
const {short,feature,reels,fps}=window.FilmCut90
function timing(file){
 const data=read(file),mvhd=data.indexOf('mvhd'),mdhd=data.indexOf('mdhd'),tk=data.indexOf('tkhd'),stts=data.indexOf('stts')
 assert(mvhd>0&&mvhd<data.indexOf('mdat')&&mdhd>0&&tk>0&&stts>0,file)
 assert.equal(data.readUInt8(mdhd+4),0)
 assert.equal(data.readUInt32BE(tk+80),1920*65536,file)
 assert.equal(data.readUInt32BE(tk+84),1080*65536,file)
 const hz=data.readUInt32BE(mdhd+16),duration=data.readUInt32BE(mdhd+20)
 let count=0
 for(let j=0;j<data.readUInt32BE(stts+8);j++){
  count+=data.readUInt32BE(stts+12+8*j)
  assert.equal(data.readUInt32BE(stts+16+8*j)*fps,hz,file)
 }
 assert.equal(count*hz,duration*fps,file);return count
}
for(const [edition,n] of [[short,5],[feature,24]]){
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
   assert(l.until-l.frame>=Math.max(64,l.text.length*7),l.shot)
  }
 }
 assert.equal(count,edition.frames)
}
assert.equal(timing('heyin-ink.mp4'),short.frames);
let total=0
for(const reel of reels){
 assert.equal(total,Math.round(reel.start*fps))
 total+=timing(reel.src.split('?')[0])
 assert.equal(total,Math.round(reel.stop*fps))
}
assert.equal(total,feature.frames)
let draws=0;
for(const scene of ['crane','pursuit','tempest','phoenix'])draws+=timing(scene+'90.mp4');
const shots=new Map(feature.cuts.map(x=>[x.key,x]));
assert.equal(shots.get('grasp').after.grip,true)
assert.equal(shots.get('hands').after.grip,false)
assert.equal(shots.get('scoop').after.purse,2)
assert.equal(shots.get('clapper').after.time,12)
assert.equal(shots.get('receiptEnd').after.purse,1)
const index=read('director90.js').toString().match(/const drawings=(\[.*\]);/);
for(const [id] of JSON.parse(index[1]))assert(read('ink/stills90/'+id+'.webp').length>4000)
console.log('PASS',short.frames,total,draws,short.frames+total+draws,'frames at',fps,'fps')
