'use strict';
// node tools/check-school119.cjs [game root] -- evaluate production rules without opening an account
const path=require('node:path'),fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const root=process.argv[2]||path.join(__dirname,'..');
const env={window:{}};
const raw=fs.readFileSync(path.join(root,'arcade91.js'),'utf8');
vm.runInNewContext(raw.replace('return {mount,stageName,openStage,practice119}', 'return {mount,stageName,openStage,practice119,game,replay,advance}'),env);
const A=env.window.Arcade91;
function valid(B,id){assert.equal(B.length,16,'length '+id); assert.equal(Object.keys(B).length,16,'keys '+id);assert.ok(B.every(n=>Number.isInteger(n)&&n>=0&&n<4),'digit '+id)}
let equivalent=0,branches=0,steps=0,failed=[];
for(let i=0;i<1000;i++){
 try{
  const k=Math.floor(i/20),m=i%20,o=A.practice119(k,m);
  assert.ok(o?.fits.length>0&&o.fits.length<16&&o.rule&&o.aim&&o.variants.length===20);
  assert.equal(A.stageName(i+1),o.title+' · '+o.variants[m]);
  valid(o.board,i);valid(o.goal,i);
  if(o.fits.length>1)equivalent++;
  for(let j=0;j<16;j++){
    const b=A.advance(o.board,k,m,j,-1);
    if(b){valid(b,i);branches++}
    assert.equal(o.fits.includes(j),!!(b&&b.every((v,l)=>v===o.goal[l])));
  }
  const g=A.game(i);
  for(let p=0;p<=g.path.length;p++){
    const r=A.replay(g,g.path.slice(0,p));valid(r.B,i);steps++;
    assert.equal(r.won,p===g.path.length);
    assert.equal(r.lost,false);
    for(let j=0;j<16;j++){
      const b=A.advance(r.B,k,m,j,g.path[p-1]);if(b){valid(b,i);branches++}
    }
  }
 }catch(e){failed.push([i+1,e.message.slice(0,60)])}
}
assert.equal(A.practice119(-1),null);assert.equal(A.practice119(50),null);assert.equal(A.practice119(2,20),null);
console.log({checked:1000,steps,branches,equivalent,failed:failed.length,examples:failed.slice(0,8)});
assert.equal(failed.length,0);
