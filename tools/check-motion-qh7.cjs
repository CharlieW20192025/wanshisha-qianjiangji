'use strict';
// Exercise the actual animation planner with a deterministic clock. This smoke
// test checks geometry and missing actions. Browser runs verify pixels and timing.
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
for(const file of ['cards','atlas','world','realms','lore','chart','omens','omen-roll','sorcery','battle','marshal','oracle','council','run','trade','harbor','fleet','pursuit','chronicle','retake','cases','riddles','garrison','outpost','watch','trade-ui','pursuit-ui','ink-tips','ink-guides','ink-voyage'])require('../shanhai/'+file+'.js');
const S=globalThis.ShanhaiLib;
let ms=0,total=0,rendered=0,drawCalls=0,frames=[];
const valid=(...a)=>a.forEach(k=>{if(typeof k==='number'&&!Number.isFinite(k))throw Error('NaN geometry')});
const g=new Proxy({createRadialGradient(...n){valid(...n);return {addColorStop(){}}},createLinearGradient(...n){valid(...n);return {addColorStop(){}}}}, {get(t,k){return t[k]||((...args)=>{valid(...args);drawCalls++})}});
class Part {
 constructor(){this.dataset={};this.style={removeProperty(){}};this.isConnected=true;this.children=[]}
 getContext(){rendered++;return g}
 animate(seq,opts){assert(seq.every(v=>!v.transform.includes('NaN')&&!v.transform.includes('Infinity')));return {get currentTime(){return ms}}}
 appendChild(el){this.children.push(el);this.firstElementChild=this.children[0];return el}
 querySelector(sel){return ['.runeBody','.runeWheel','.runeBase'].includes(sel)?null:this}
 append(el){this.appendChild(el)}
 after(arm){}
 getBoundingClientRect(){return this===root?rect:box2}
 setAttribute(){}
 cloneNode(){return new Part()}
 getRootNode(){return panel}
 remove(){this.isConnected=false}
}
const rect={width:800,height:210,top:0,left:0},box1={width:110,height:110,left:120,top:40},box2={width:136,height:136,left:607,top:35};
let root=new Part(),panel=new Part();
class Path {constructor(s){assert(s&&s[0]==='M')}}
const scene={ShanhaiLib:S,document:{createElement:()=>new Part()},innerWidth:800,devicePixelRatio:2,Path2D:Path,performance:{now:()=>ms},addEventListener(){},setTimeout(){},clearTimeout(){},CSS:{supports:()=>true},requestAnimationFrame(cb){frames.push(cb);return 1},cancelAnimationFrame(){frames=[]}};
scene.window=scene;
let text=fs.readFileSync(require('node:path').join(__dirname,'../shanhai/motion.js'),'utf8').replace('S.motion={warm','S.motion={rig,mounts,hands,strokes,arcane,glyph,warm');
vm.runInNewContext(text,scene);
const {rig,mounts,hands,strokes,arcane,glyph,run,stop}=S.motion;
assert.equal(mounts.length,241);assert.equal(new Set(hands).size,12);
const keys=new Set();
for(const f of S.foes){
 const model=rig(f.id);
 assert(strokes[model.key]);assert.notDeepEqual(model.joint,model.tip);
 assert(model.ink);keys.add(model.key)
}
const ops=new Set(S.sorcery.arts.flatMap(a=>[...a.code]));
const missing=[...ops].filter(k=>!glyph(arcane,k));
function act(hero,i,card,ev,action='end'){
 ms=0;
 const actor={[-1]:{el:new Part(),id:hero,box:box1},0:{el:new Part(),id:i,box:box2}};
 const main=new Part();main.querySelector=sel=>sel==='.stage'?root:new Part();
 root.querySelector=sel=>({getBoundingClientRect:()=>sel.includes('.u-1')?box1:box2,style:{removeProperty(){}}});
 const z={a:action,actor,card,hero,aim:0,rect,mates:[box1,box1]};
 run(main,'',z,ev,false);
 for(const n of [65,149,230,319,410,545,621]){
  ms=n;const q=frames;frames=[];for(const fn of q)fn(ms);
 }
 stop();panel.children=[];total++
}
for(const f of S.foes){
 const a=S.sorcery.arts[f.artId];
 for(const m of f.moves)act(f.id%12,f.id,null,[{type:'swing',index:0,n:m.hits,guard:m.guard,effect:m.effect,spell:a?.id},{type:f.id%3===0?'block':'hit',index:-1,n:12},{type:'word',index:0,n:a?.name}]);
}
for(const hero of S.heroes)for(const c of S.cards.filter(c=>c.owner===hero.id||c.owner===-1))act(hero.id,240,c,c.type==='锋'?[{type:'hit',index:0,n:2}]:[{type:'shield',index:-1,n:4}],'play');
for(const action of ['assist','interrupt','delay','clock','steal','potion','reserve'])act(0,14,S.cards[4],[{type:'hit',index:0,n:3}],action)
console.log({enemies:S.foes.length,skills:S.sorcery.arts.length,poses:mounts.length,families:keys.size,heroes:hands.length,drawCalls,total,rendered});
assert.equal(rendered,total);
assert.deepEqual(missing,[]);
