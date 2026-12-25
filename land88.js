/* V88 · 战场底图与加载兜底。地面随世界坐标移动，色调只影响底图。 */
window.WSSLand88=(()=>{
 'use strict';
 const surfaces=[0,1,0,2,4,6,5,1,6,3,0,2,0,7,1,7,7,5,3,3,2,5,2,3,5,0,5,1,4,7];
 const tints=['#11213e','#172e25','#203352','#170f35','#271732','#06273b','#3e2230','#1a1944'];
 const styles=['none','sepia(.7) hue-rotate(312deg) saturate(1.6)','hue-rotate(40deg) saturate(1.7)','sepia(.8) brightness(.9)','grayscale(1) brightness(1.2)'];
 const imgs=[],cache=new Map(),S=512;
 const layer=i=>{
  const id=surfaces[i]===0?2:surfaces[i]>>2;
  if(!imgs[id]){const im=imgs[id]=new Image();im.src=id===2?'ink/floor94.webp':'ink/floor88-'+id+'.webp'}
  return imgs[id]
 };
 function ground(c,x,y,w,h,i,decor){
  const n=surfaces[i],im=layer(i);
  if(!im.naturalWidth)return;
  const key=n+decor*8;
  let tile=cache.get(key);
  if(!tile){
   tile=document.createElement('canvas');tile.width=tile.height=n===0?im.naturalWidth:Math.min(1024,Math.max(S,im.naturalWidth/2));
   const a=tile.getContext('2d'),sw=im.naturalWidth/2,sh=im.naturalHeight/2;
   a.filter=styles[decor]||'none';
   if(n===0)a.drawImage(im,0,0);else a.drawImage(im,n%2*sw+4,(n>>1)%2*sh+4,sw-8,sh-8,0,0,tile.width,tile.height);
   a.filter='none';a.fillStyle=tints[n]+(decor===4?'77':'59');a.fillRect(0,0,tile.width,tile.height);
   if(cache.size>=3)cache.delete(cache.keys().next().value);cache.set(key,tile)
  }
  c.save();c.globalAlpha=.91;
  for(let a=Math.floor(x/S);a<=(x+w)/S;a++)for(let b=Math.floor(y/S);b<=(y+h)/S;b++){
   c.save();c.translate((a+(a&1))*S,(b+(b&1))*S);c.scale(a&1?-1:1,b&1?-1:1);
   c.drawImage(tile,-.6,-.6,S+1.2,S+1.2);c.restore()
  }
  c.restore()
 }
 function ghost(c,x,y,r,color,good,t){
  c.save();c.translate(x,y+Math.sin(t*5)*2);c.scale(r/20,r/20);
  c.fillStyle='#0d1127';c.strokeStyle=good?'#7df1fe':'#411836';c.lineWidth=2;
  const p=new Path2D('M-18 12Q-22 0 -15 -8L-17 -21L-6 -14Q0 -17 7 -14L16 -21L15 -8Q22 0 18 14L9 11L0 18L-9 11Z');
  c.fillStyle=color;c.fill(p);c.stroke(p);
  c.fillStyle='#1c1933';c.beginPath();c.ellipse(0,0,14,10,0,0,7);c.fill();
  for(const s of [-1,1]){c.fillStyle=good?'#bdffff':'#ffb266';c.beginPath();c.ellipse(s*6,0,2.5,4,s*(good?0:.65),0,7);c.fill()}
  if(good){c.fillStyle='#ffda72';c.fill(new Path2D('M-10 -15L-13 -25L-5 -20L0 -29L5 -20L13 -25L10 -15Z'))}
  c.restore()
 }
 const icon=i=>'<i class="spell94" aria-hidden="true" style="--sig:'+i%5*25+'% '+Math.floor(i/5)*25+'%"></i>';
 return {layer,ground,ghost,icon}
})();
