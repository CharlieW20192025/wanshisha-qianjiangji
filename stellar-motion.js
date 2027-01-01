/* 万境画集 · 星海蝶影
   同一时刻只运行一幅画。主画布使用画面的原始坐标，手持设备和桌面版沿用同一焦点。
   3D 蝶翼使用原画纹理、两侧独立的扇形网格和单独绘制的头盔底层。 */
(() => {
 'use strict';
 const W=1672,H=941,TAU=Math.PI*2,clamp=(x,a,b)=>Math.min(b,Math.max(a,x));
 const {sin,cos,pow,sqrt,exp,PI}=Math;
 const by=id=>document.getElementById(id);
 const seedFor=s=>{let a=1771;for(let i=0;i<s.length;i++)a=(a*31+s.charCodeAt(i))>>>0;return a};
 function rng(n){return ()=>((n=(Math.imul(n,1664525)+1013904223)>>>0)/4294967296)}
 const mobile=()=>matchMedia('(pointer: coarse)').matches||innerWidth<800;
 const $el=(tag,css,parent)=>{const el=document.createElement(tag);el.style.cssText=css;el.setAttribute('aria-hidden','true');parent.appendChild(el);return el};
 const layer='position:absolute;inset:0;width:100%;height:100%;pointer-events:none;overflow:hidden;';
 const tone={gold:'#ffce76',rose:'#ff8aaf',ice:'#93eeff',aqua:'#39f4e9',white:'#fff9e2',blue:'#6aacff',violet:'#b19bff',sun:'#ff8838'};
 const wingContours=[
 [[1135,366],[1050,312,900,285,767,343],[765,353,777,371,800,398],[837,439,873,508,906,544],[914,555,919,554,926,551],[927,564,951,599,980,619],[1022,650,1070,678,1116,692],[1144,699,1163,706,1170,675],[1184,634,1175,558,1171,529],[1164,476,1154,405,1135,366]],
 [[1162,367],[1192,288,1292,167,1408,154],[1420,154,1413,187,1408,208],[1396,253,1399,330,1386,383],[1384,403,1378,415,1371,416],[1391,440,1372,500,1352,549],[1335,600,1296,666,1277,662],[1255,656,1223,595,1204,557],[1190,518,1177,410,1162,367]],
 [[1130,354],[1147,344,1169,364,1173,403],[1177,442,1192,485,1199,522],[1213,575,1221,604,1208,606],[1194,610,1187,584,1175,549],[1166,505,1159,470,1148,457],[1134,428,1119,377,1130,354]]
 ];
 function outline(a){
   let xy=[a[0]],x=a[0][0],y=a[0][1];
   for(let i=1;i<a.length;i++){
     const [u,v,r,s,f,g]=a[i];
     for(let j=1;j<=12;j++){
       let k=j/12,h=1-k,m=h*h*h,n=3*k*h*h,o=3*k*k*h,p=k*k*k;
       xy.push([m*x+n*u+o*r+p*f,m*y+n*v+o*s+p*g])
     }
     x=f;y=g
   }
   return xy
 }
 const contours=wingContours.map(outline);
 // Shape at rest is represented in the same coordinates as the source illustration.
 function geometry(){
   const points=[],triangles=[];
   const roots=[[1140,398],[1169,395],[1167,469]];
   contours.forEach((edge,i)=>{
     const [ox,oy]=roots[i],side=i===0?-1:i===1?1:0;
     const steps=i===2?1:19,base=points.length/3;
     for(let j=0;j<edge.length;j++)for(let k=0;k<=steps;k++){
       const p=edge[j],r=k/steps;
       points.push(ox+(p[0]-ox)*r,oy+(p[1]-oy)*r,side);
       if(!j||!k)continue;
       const v=base+j*(steps+1)+k,prior=v-steps-1;
       if(k>1)triangles.push(prior-1,prior,v-1);
       triangles.push(v-1,prior,v)
     }
   });
   return {xyz:new Float32Array(points),idx:new Uint16Array(triangles)}
 }
 const vert='attribute vec3 P;uniform float t,shadow,turn;uniform vec2 drift;varying vec2 uv;varying float edge,light,flap;'+
 'void main(){vec2 f=P.xy;uv=f/vec2(1672.,941.);vec2 v=normalize(vec2(.225,1.)),u=vec2(v.y,-v.x);vec2 o=vec2(1149.,382.);vec2 rel=f-o;'+
 'float r=dot(rel,u),a=dot(rel,v),wing=abs(P.z),d=max(abs(r)-8.,0.)*wing;edge=d*.0028;'+
 'float pulse=pow(.5+.5*sin(t*1.79-.8),3.)*.30+pow(.5+.5*sin(t*1.053+.4),8.)*.85;'+
 'float beat=.065+.7*pulse+.065*sin(t*3.58-.2+.15*P.z)-.035*sin(t*2.04+edge*1.4)+.11*turn;'+
 'float bend=(.04+.14*pulse)*sin(t*3.58-a*.002)+.11*pulse*edge;float arc=beat-bend*edge;flap=beat;'+
 'float z=d*sin(arc)+d*edge*.085; r+=P.z*d*(cos(arc)-1.);a+=wing*edge*(3.6*sin(t*1.79+a*.003)+5.*pulse);'+
 'vec2 q=u*r+v*a;float roll=.010*sin(t*1.22)+.008*turn; q=mat2(cos(roll),sin(roll),-sin(roll),cos(roll))*q;'+
 'float scale=1.+z/3100.;vec2 pos=o+q*scale+drift;pos+=vec2(4.+.050*z,7.+.066*z)*shadow;'+
 'light=wing*(.5+.5*sin(4.5*arc+edge*2.6+a*.002+P.z*.65));'+
 'vec2 clip=(pos-vec2(686.,60.))/vec2(820.,740.)*2.-1.;gl_Position=vec4(clip.x,-clip.y,0.,1.);}';
 const frag='precision highp float;uniform sampler2D paint;uniform float t,shadow; varying vec2 uv; varying float edge,light,flap;'+
 'void main(){vec3 c=texture2D(paint,uv).rgb;float l=max(0.,c.g-c.r);'+
 'float shimmer=pow(max(0.,sin(edge*5.2+t*1.54-uv.y*2.3)),13.);float lightline=pow(clamp(c.r,0.,1.),3.);'+
 'c=c*(1.-flap*.16)+vec3(.055,.32,.40)*light*l+vec3(.36,.50,.68)*l*shimmer+'+
 'vec3(.0,.16,.25)*lightline*shimmer;float shade=.18+.12*(1.-clamp(edge,0.,1.));'+
 'gl_FragColor=shadow>.5?vec4(.01,.025,.085,shade):vec4(c,1.);}';
 function wingsGL(holder,img,px){
   const canvas=$el('canvas','position:absolute;pointer-events:none;left:'+(686/W*100)+'%;top:'+(60/H*100)+'%;width:'+(820/W*100)+'%;height:'+(740/H*100)+'%;',holder);
   let gl,program,vs,fs,vbo,ibo,tex;
   function dispose(){
     if(gl){
       if(tex)gl.deleteTexture(tex);if(ibo)gl.deleteBuffer(ibo);if(vbo)gl.deleteBuffer(vbo);
       if(vs)gl.deleteShader(vs);if(fs)gl.deleteShader(fs);if(program)gl.deleteProgram(program)
     }
     canvas.remove()
   }
   try{
     canvas.width=Math.round(820*px);canvas.height=Math.round(740*px);
     gl=canvas.getContext('webgl',{alpha:true,antialias:true,premultipliedAlpha:true,depth:false,powerPreference:'low-power'});
     if(!gl)throw Error('WebGL');
     const compile=(kind,source)=>{
       let s=gl.createShader(kind);gl.shaderSource(s,source);gl.compileShader(s);
       if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(s));
       return s
     };
     vs=compile(gl.VERTEX_SHADER,vert);fs=compile(gl.FRAGMENT_SHADER,frag);
     program=gl.createProgram();gl.attachShader(program,vs);gl.attachShader(program,fs);gl.linkProgram(program);
     if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(program));
     gl.useProgram(program);const {xyz,idx}=geometry();
     vbo=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,vbo);gl.bufferData(gl.ARRAY_BUFFER,xyz,gl.STATIC_DRAW);
     ibo=gl.createBuffer();gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,ibo);gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,idx,gl.STATIC_DRAW);
     const a=gl.getAttribLocation(program,'P');gl.enableVertexAttribArray(a);gl.vertexAttribPointer(a,3,gl.FLOAT,false,12,0);
     tex=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,tex);
     for(const k of [gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(gl.TEXTURE_2D,k,gl.CLAMP_TO_EDGE);
     for(const k of [gl.TEXTURE_MIN_FILTER,gl.TEXTURE_MAG_FILTER])gl.texParameteri(gl.TEXTURE_2D,k,gl.LINEAR);
     gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,img);
     const U=k=>gl.getUniformLocation(program,k),ut=U('t'),us=U('shadow'),ud=U('drift'),ur=U('turn');
     gl.viewport(0,0,canvas.width,canvas.height);gl.enable(gl.BLEND);gl.blendFuncSeparate(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA,gl.ONE,gl.ONE_MINUS_SRC_ALPHA);
     gl.clearColor(0,0,0,0);
     if(gl.getError()!==gl.NO_ERROR)throw Error('texture');
     return {type:'mesh',dispose,draw(t,x,y,k){
       if(gl.isContextLost())throw Error('lost');
       gl.clear(gl.COLOR_BUFFER_BIT);gl.uniform1f(ut,t);gl.uniform1f(ur,k);gl.uniform2f(ud,x,y);
       gl.uniform1f(us,1);gl.drawElements(gl.TRIANGLES,idx.length,gl.UNSIGNED_SHORT,0);
       gl.uniform1f(us,0);gl.drawElements(gl.TRIANGLES,idx.length,gl.UNSIGNED_SHORT,0)
     }}
   }catch(e){dispose();return null}
 }

 // 浏览器的本地文件页面可能拒绝 WebGL 纹理，这里使用同一翼形和支点的三维透视层。
 function wingsNative(holder,img){
   // Render at source resolution, transform individual wing surfaces in the helmet's local 3D space.
   const viewport=$el('div',layer+'overflow:visible;',holder);
   const parent=$el('div','position:absolute;inset:0 auto auto 0;transform-origin:0 0;width:'+W+'px;height:'+H+'px;pointer-events:none;',viewport);
   const move=$el('div',layer+'transform-origin:69% 44%;overflow:visible;perspective:2900px;',parent);
   const pieces=contours.map((path,i)=>{
     const c=img.cloneNode();c.alt='';
     c.style.cssText=layer+'width:'+W+'px;height:'+H+'px;max-width:none;object-fit:fill;will-change:transform;transform-origin:'+(i===0?'68.36% 43.15%':'69.48% 40.8%')+';';
     c.style.clipPath='polygon('+path.map(([x,y])=>(x/W*100)+'% '+(y/H*100)+'%').join(',')+')';
     if(i===2)c.style.transform='translateZ(.1px)';move.append(c);return c
   });
   const scale=()=>{parent.style.transform='scale('+(viewport.getBoundingClientRect().width/W)+')'};
   scale();
   const observer=typeof ResizeObserver!=='undefined'?new ResizeObserver(scale):null;observer?.observe(viewport);
   return {type:'perspective',dispose(){observer?.disconnect();viewport.remove()},draw(t,x,y,k){
     move.style.transform='translate('+x+'px,'+y+'px) rotate('+(sin(t*1.22)*.6+k*.42)+'deg)';
     for(let i=0;i<2;i++){
       let sign=i?1:-1;
       const pulse=pow(.5+.5*sin(t*1.79-.8),3)*.3+pow(.5+.5*sin(t*1.053+.4),8)*.85;
       const deg=5+39*pulse+4*sin(t*3.58-.2+.15*sign)+6*k;
       pieces[i].style.transform='rotate3d(.225,1,0,'+(-sign*deg)+'deg)'
     }
   }}
 }
 const loadImage=src=>new Promise((ok,no)=>{let img=new Image();img.decoding='async';img.onerror=no;img.onload=()=>ok(img);img.src=src});
 const lightCache=new Map();
 function makeLight(color){
   let canvas=lightCache.get(color);if(canvas)return canvas;
   canvas=document.createElement('canvas');canvas.width=128;canvas.height=128;
   const ctx=canvas.getContext('2d'),g=ctx.createRadialGradient(64,64,0,64,64,64);
   for(const [p,a] of [[0,'ff'],[.09,'d8'],[.22,'83'],[.46,'30'],[.72,'0d'],[1,'00']])g.addColorStop(p,color+a);
   ctx.fillStyle=g;ctx.fillRect(0,0,128,128);lightCache.set(color,canvas);return canvas
 }
 const horizonDetail={"realm-0071":{"maple":[[84,0,195,149,"#ff864d",17]],"shimmer":[[238,117,42,15,"#baf3ff"]],"glow":[[30,34,7,"#baf3ff"],[370,60,6,"#fffdf0"]],"cross":[["bird",157,52,127,-31,9,4,0.6,"#172e44"]]},"realm-0181":{"cross":[["bird",124,58,189,-37,8,5,0.84,"#172e44"]],"fall":[[343,147,60,25,-11,0.89,"#baf3ff"],[168,183,23,11,6,0.83,"#fffdf0"]],"track":[[198,28,225,70,236,89,219,136,"#ffe499",6,0.96]],"cloud":[[241,204,113,23]]}};
 function create(parent,b,opts={}){
  const host=$el('div',layer+'z-index:3;isolation:isolate;',parent);host.className='sky-motion';
  host.dataset.land=b.id;const wing=b.id==='stellar-morpho',neo=b.illumination;
  const board=$el('div','position:absolute;pointer-events:none;overflow:hidden;',host);
  const under=$el('div',layer,board);
  const bgLayer=$el('div',layer,board);
  const paint=$el('canvas',layer,board);
  const c=paint.getContext('2d',{alpha:true});
  const m=mobile();
  let live=true,playing=opts.playing!==false,t=0,raf=0,last=0,lastPaint=-1000,px=1,pX=0,pY=0,targetX=0,targetY=0;
  let butterfly,tex,signal=0,curX=0,curY=0,frames=0;
  const localDetail=horizonDetail[b.id];
  const seed=seedFor(b.id),r=rng(seed);
  const specks=Array.from({length:m?106:168},()=>({x:W*r(),y:H*r(),a:r()*TAU,v:.3+r()*.88,z:r()**2,size:.55+r()*1.66,h:r()}));
  const glints=Array.from({length:48},()=>({x:W*r(),y:H*r(),a:r()*TAU,z:r(),s:3+r()*6}));
  const lines=neo?.lines||[],glows=neo?.lights||[];
  const dpi=()=>Math.min(devicePixelRatio||1,m?1.35:1.65);
  let box=null,clip={l:0,r:W,t:0,b:H};
  function resize(){
    const bounds=host.getBoundingClientRect();if(bounds.width<=0||bounds.height<=0)return;
    const k=Math.max(bounds.width/W,bounds.height/H),w=k*W,h=k*H;
    const focus=opts.preview?.5:(matchMedia('(orientation:portrait)').matches?(b.focus||50)*.01:.5);
    // Keep artwork, flock and pointer in the same original coordinates. Only allocate
    // pixels within the viewport, especially when landscape art covers a portrait phone.
    const left=(bounds.width-w)*focus,top=(bounds.height-h)/2;
    box={width:w,height:h,left:bounds.left+left,top:bounds.top+top};
    clip={l:-left/k,r:(bounds.width-left)/k,t:-top/k,b:(bounds.height-top)/k};
    board.style.width=w+'px';board.style.height=h+'px';board.style.top=top+'px';board.style.left=left+'px';
    px=clamp(w*dpi()/W,.46,m?.93:1.22);
    const ratio=Math.min(px/k,dpi());
    const cw=Math.max(1,Math.round(bounds.width*ratio)),ch=Math.max(1,Math.round(bounds.height*ratio));
    paint.style.left=-left+'px';paint.style.top=-top+'px';paint.style.right=paint.style.bottom='auto';
    paint.style.width=bounds.width+'px';paint.style.height=bounds.height+'px';
    if(paint.width!==cw)paint.width=cw;
    if(paint.height!==ch)paint.height=ch;
    const sx=cw/bounds.width,sy=ch/bounds.height;
    c.setTransform(k*sx,0,0,k*sy,left*sx,top*sy);
    if(!playing)draw(t)
  }
  const ro=typeof ResizeObserver!=='undefined'?new ResizeObserver(resize):null;
  ro?.observe(host);
  function halo(x,y,rx,ry,col,v){
    if(v<.002||rx<=0||ry<=0)return;
    c.globalAlpha=Math.min(1,v);c.drawImage(makeLight(col),x-rx,y-ry,2*rx,2*ry)
  }
  function star(x,y,size,col,v,rot=0,ratio=1.25){
    if(v<.015)return;
    halo(x,y,size*2.9,size*2.9,col,v*.48);
    c.save();c.translate(x,y);if(rot)c.rotate(rot);c.scale(size,size*ratio);
    c.fillStyle=col;c.globalAlpha=clamp(v,0,1);c.beginPath();c.moveTo(0,-1);
    c.bezierCurveTo(.075,-.09,.10,-.08,1,0);c.bezierCurveTo(.12,.08,.07,.11,0,1);c.bezierCurveTo(-.07,.11,-.09,.08,-1,0);
    c.bezierCurveTo(-.10,-.07,-.08,-.1,0,-1);c.fill();c.restore()
  }
  function line(x,y,x1,y1,col,w,v){if(v<.001)return;c.beginPath();c.globalAlpha=Math.min(1,v);c.strokeStyle=col;c.lineWidth=w;c.moveTo(x,y);c.lineTo(x1,y1);c.stroke()}
  function streak(x,y,a,len,col,v,w=1){
    let x1=x-cos(a)*len,y1=y-sin(a)*len;
    const g=c.createLinearGradient(x1,y1,x,y);g.addColorStop(0,col+'00');g.addColorStop(.72,col+'80');g.addColorStop(1,'#ffffff');
    line(x1,y1,x,y,g,w,v);halo(x,y,w*9,w*9,col,v*.85);star(x,y,2.8*w,tone.white,v*.9)
  }
  function constellation(time,pale=false){
    const n=pale?32:specks.length;
    for(let i=0;i<n;i++){
      const s=specks[i],x=(s.x+sin(time*.1+s.a)*s.z*8+pX*s.z*13+W)%W,y=s.y+cos(time*.17+s.a)*s.z*6+pY*s.z*11;
      if(x<clip.l-26||x>clip.r+26||y<clip.t-26||y>clip.b+26)continue;
      if(wing&&((x-811)**2/462**2+(y-462)**2/403**2<1.1||x>1020&&x<1390&&y>145&&y<650||y>760&&x>250&&x<1350||x>268&&x<490&&y<475))continue;
      let a=(.46+.42*sin(time*(1.12+s.v)+s.a))*(.3+.65*s.z)*(pale?.36:1);
      const color=i%6?tone.ice:tone.gold;
      if(i%8===1)star(x,y,s.size*3.1,color,a,0,1.25);
      else{c.fillStyle=color;c.globalAlpha=a;c.beginPath();c.arc(x,y,s.size*.71,0,TAU);c.fill()}
    }
  }
  const wave=(t,cycle=1)=>.5+.5*cos(t*TAU/cycle);
  const life=x=>sin(clamp(x,0,1)*PI);
  function paintWing(t){
    const k=signal,y=sin(t*1.55)*2.1+pY*3+4.7*k,x=cos(t*1.08)*1.55+pX*4+sin(t*7)*2*k;
    if(butterfly){
      try{butterfly.draw(t,x,y,k)}
      catch(e){butterfly.dispose();butterfly=wingsNative(bgLayer,tex);butterfly.draw(t,x,y,k);host.dataset.engine=butterfly.type}
      const hx=1142+x,hy=357+y;
      c.save();c.globalCompositeOperation='source-over';c.lineCap='round';
      for(let i=0;i<2;i++){
        c.beginPath();c.moveTo(hx+(i?8:-7),hy+8);
        c.quadraticCurveTo(hx+(i?12:-29)+2*sin(t*3),hy-27,hx+(i?10:-48)+sin(t*2+i)*6,hy-(i?52:39));
        c.lineWidth=2.35;c.strokeStyle='#042032';c.globalAlpha=.96;c.stroke();c.lineWidth=.72;c.strokeStyle='#8ffaff';c.globalAlpha=.86;c.stroke()
      }c.restore()
    }
    constellation(t);
    for(const [x,y,rad,phi] of [[117,317,49,0],[226,628,36,1.8],[1536,418,38,3],[1410,697,32,4.3]]){
      let a=pow(.50+.50*sin(1.6*t+phi),2.7);
      const color=phi===0||phi>4?tone.gold:tone.aqua;
      halo(x,y,rad*1.9,rad*2.1,color,a*.4);star(x,y,rad*(.18+.6*a),color,.05+.63*a,0,1.37)
    }
    if(!butterfly)return;
    const p=pow(.5+.5*sin(t*2.12-.84),5);
    halo(731,456,37,39,tone.ice,.20+.50*p+.23*k);star(732,455,9+14*p+4*k,'#ffffff',.68+p,.07*sin(t),1.19);
    let pulse=pow(.5+.5*cos(t*2.1),3);
    halo(349,229,56,50,tone.aqua,.09+pulse*.49);halo(346,312,42,39,tone.ice,.14+.27*(1-pulse));
    // A narrow glint follows the curved upper rim. A meteor stays inside the visor.
    const angle=PI+((t*.115+.12)%1)*PI*.89;
    const sx=829+411*cos(angle),sy=463+349*sin(angle);
    c.save();c.translate(sx,sy);c.rotate(Math.atan2(349*cos(angle),-411*sin(angle)));
    halo(0,0,119,10,tone.aqua,.45);star(0,0,12,tone.white,.74);c.restore();
    c.save();c.beginPath();c.ellipse(802,457,371,303,-.04,0,TAU);c.clip();
    for(let j=0;j<2;j++){
      let q=((t+j*3.62+1.6)%(7.6+j*1.2))/1.96;
      if(q<1){let xx=913-q*495,yy=117+q*(184+j*87)+q*q*137;streak(xx,yy,PI-Math.atan((184+j*87+274*q)/495),114,tone.ice,.92*life(q),1.75)}
    }
    for(let i=0;i<35;i++){
      const a=specks[i],xx=448+a.x*.34,yy=138+a.y*.43;
      if((xx-780)**2/285**2+(yy-463)**2/244**2>1.09)star(xx,yy,1.9+a.z*4,tone.ice,.21+.51*wave(t+a.a,3.1+a.z))
    }
    c.restore();
    // Short-lived scales sparkle only near the insect.
    for(let i=0;i<23;i++){
      let a=specks[i],u=(t*(.115+.05*a.z)+a.a)%1;
      star(1172+u*295*a.v+31*sin(a.a+u*TAU),417+256*a.h-260*u,1.6+3.1*a.z,tone.aqua,life(u)*.84,u*.7)
    }
  }

  // 每一幅新作拥有独立的光点与运动路径。坐标以千分比记录，焦距改变时仍锁定物体。
  function orbit(t,values){
    let [cx,cy,ax,ay,angle,speed,color='ice',amount=1]=values;
    const hx=W*.001*cx,hy=H*.001*cy,cr=angle*PI/180;
    c.save();c.translate(hx,hy);c.rotate(cr);
    const ink=tone[color]||color;
    for(let i=0;i<amount;i++){
      let a=t*speed+TAU*i/amount+.6;
      const rx=.001*W*ax,ry=.001*H*ay;
      const n=Math.ceil(Math.max(12,Math.abs(rx/12)));
      let xx=rx*cos(a),yy=ry*sin(a);
      const strength=.42+.47*sin(a)**2;
      for(let j=1;j<=n;j++){
        const v=a-.57*j/n*Math.sign(speed),x1=rx*cos(v),y1=ry*sin(v);
        line(xx,yy,x1,y1,ink,1.03+.85*(1-j/n),strength*(1-j/n)**1.65);
        xx=x1;yy=y1
      }
      star(rx*cos(a),ry*sin(a),5+strength*3,ink,.99);halo(rx*cos(a),ry*sin(a),22,14,ink,.54)
    }
    c.restore()
  }
  function flow(t,v){
    const [x,y,u,z,a,q,f,h,period,col='ice',dir=1]=v,color=tone[col]||col;
    const X=(s,x0,x1,x2,x3)=>x0*(1-s)**3+3*x1*s*(1-s)**2+3*x2*(1-s)*s*s+x3*s**3;
    const track=s=>[X(s,x,u,a,f)*W*.001,X(s,y,z,q,h)*H*.001];
    let head=(t/period+(x%132)/137)%1,lastX,lastY,n=22;
    for(let i=0;i<=n;i++){
      let k=clamp(head-i*.30/n,0,1),pos=track(dir>0?k:1-k),alpha=life(head);
      if(i===0){
        star(pos[0],pos[1],6*alpha+3,color,alpha*.89);
        halo(pos[0],pos[1],41,23,color,.55*alpha)
      }else{
        line(pos[0],pos[1],lastX,lastY,color,(1-i/n)*2.8+.45,alpha*.9*(1-i/n)**1.55)
      }
      lastX=pos[0];lastY=pos[1]
    }
  }
  function dust(t,variant,color){
    let n=m?52:96;
    const warm=variant==='ember',flakes=variant==='snow',pollen=variant==='lamp';
    for(let i=0;i<n;i++){
      const k=specks[i],z=k.z;
      const x=(k.x+(flakes?17:warm?29:10)*t*k.v+sin(t*.61+k.a)*(32+41*z)+W*6)%W;
      const y=(k.y+(flakes?1:-1)*(pollen?9:37)*t*(.25+.9*k.v)+12*sin(k.a+t*.74)+H*255)%H;
      if(x<clip.l-20||x>clip.r+20||y<clip.t-20||y>clip.b+20)continue;
      const a=clamp(Math.min(y,H-y)*.012,0,1)*(.28+.63*wave(t+k.a*3,2.8+k.v*2))*(.45+.52*k.z);
      if(warm){line(x,y,x+1+3*z,y-2-9*z,color,1.2+1.5*z,a);if(z>.43)halo(x,y,8+6*z,8+6*z,color,a*.55)}
      else{
        if(z>.35||pollen)halo(x,y,5+z*(pollen?12:4),5+z*(pollen?12:4),color,a*.92);
        c.globalAlpha=a;c.fillStyle=flakes?'#f4fcff':'#fff1bd';c.beginPath();c.arc(x,y,.7+z*(flakes?2.5:1.2),0,TAU);c.fill()
      }
    }
  }
  function ripples(t,y0,col){
    for(let i=0;i<specks.length;i++){
      const k=specks[i],z=k.z,phase=wave(t+k.a*3,1.92+k.v*1.91);
      const x=k.x+sin(.45*t+k.a)*22,y=y0+(H-y0)*z+4*sin(k.a+t);
      if(x<clip.l-68||x>clip.r+68||y<clip.t-24||y>clip.b+24)continue;
      const w=(4+phase*(7+38*z))*k.v;
      line(x-w,y,x+w,y+.8*cos(t+k.a),col,.45+z*1.9,.04+.29*phase**4);
      if(i%11===0)star(x,y,2+5*phase,col,.55*phase**4)
    }
  }
  function caustic(t,col,mode){
    const slow=mode==='mist',sea=mode==='reef';
    for(let i=0;i<5;i++){
      const k=glints[i],len=slow?W*.335:W*.133;
      c.save();c.translate(k.x+sin(.13*t+k.a)*119,slow?k.y*.41+301:k.y*.29);
      c.rotate(slow?.075*cos(t*.085+k.a):-.33+.09*sin(t*.27+k.a));
      halo(0,0,len,slow?59+27*sin(t*.23+k.a):H*1.18,col,.062+.087*wave(t+k.a,5+i));
      c.restore()
    }
    if(sea)for(let i=0;i<20;i++){
      let k=specks[i],x=k.x+14*sin(t*.7+k.a),y=H*(1-(k.h+t*.05*k.v)%1);
      c.globalAlpha=life(y/H)*.31;c.beginPath();c.arc(x,y,1+k.z*5,.57,TAU-.6);c.strokeStyle=col;c.lineWidth=1.1;c.stroke()
    }
  }
  function lights(t){
    for(let i=0;i<glows.length;i++){
      let [x,y,r=8,col='gold',s=2]=glows[i],color=tone[col]||col,x1=.001*W*x,y1=.001*H*y;
      const a=.04+.86*pow(wave(t+i*3.2746,s),4);
      halo(x1,y1,r*4,r*2.22,color,a*.72);star(x1,y1,r,color,a,i*.29+sin(t*.15)*.51)
    }
  }
  function weather(t,mode,color){
    if(['rain','neon','storm'].includes(mode)){
      for(let i=0;i<specks.length;i++){
        const s=specks[i],x=(W+s.x-(t*113*s.v)%W)%W,y=(s.y+t*735*s.v)%H;
        line(x,y,x-4*s.v,y+24*s.v,color,.43+s.z*.93,.12+.29*s.z);
        if(i%11===1){
          let v=(s.h+t*s.v)%1;c.globalAlpha=.55*life(v);c.strokeStyle=color;c.lineWidth=.82;c.beginPath();c.ellipse(s.x,H*(.69+s.y*.31/H),4+v*19,1+v*3,0,0,TAU);c.stroke()
        }
      }
      if(mode==='storm'){let h=t%9.8;halo(1400,150,850,560,tone.ice,h<.72?.23*pow(sin(h*PI/.72),6):0)}
      return
    }
    if(mode==='bloom'||mode==='leaf'){
      for(let i=0;i<(m?21:38);i++){
        let k=specks[i],u=(k.y+t*50*k.v)%H,x=(k.x+t*39*k.v+sin(t*.65+k.a)*74)%W;
        c.save();c.translate(x,u);c.rotate(k.a+sin(.9*t+k.a)+t*.36);c.scale(.53+.91*k.z,.72*sin(1.39*t+k.a));c.globalAlpha=(.35+.53*k.h)*life(u/H)**.6;
        c.fillStyle=mode==='leaf'?(i%2?'#ff8f35':'#ef5730'):(i%2?'#ffd3ee':'#ff90bf');
        c.beginPath();c.moveTo(-7,0);c.quadraticCurveTo(-1,-7,7,-1);c.bezierCurveTo(6,3,1,5,-7,0);c.fill();c.restore()
      }
      return
    }
    if(['tides','ocean','reef','river'].includes(mode))ripples(t,neo?.waterline?H*neo.waterline/1000:mode==='reef'?74:653,color);
    if(['dawn','mist','reef','crane'].includes(mode))caustic(t,color,mode);
    if(mode==='aurora'){
      for(let i=0;i<5;i++){
        c.save();
        const a=107+i*27,u=117;
        const g=c.createLinearGradient(0,0,0,390);g.addColorStop(0,'#8bdaff00');g.addColorStop(.52,i%2?'#65ffdc85':'#77c6ff67');g.addColorStop(1,'#53afff00');
        c.fillStyle=g;c.globalAlpha=.33+.19*sin(t*.83+i);
        c.beginPath();for(let x=-25;x<W+40;x+=17){let y=a+u*(sin(x*.0037+t*.33+i*.22)*.7+.24*sin(x*.008-t*.47));c.lineTo(x,y)}
        c.lineTo(W+40,0);c.lineTo(-25,0);c.fill();c.restore()
      }
    }
    if(['mist','dawn','lamps','lantern','forest','crane','gear','sand','ember','snow'].includes(mode))dust(t,mode==='snow'?'snow':mode==='ember'?'ember':'lamp',color)
  }
  // 画卷的第二层动效。坐标和原画一致，取景前便已确定物体的运动范围。
  const flowDir=seed%2===0?1:-1;
  const anchor=glows.find(a=>a[1]<540&&a[0]>110&&a[0]<890)||glows[0];
  const focusX=W*(anchor?anchor[0]/1000:.27+(seed%51)*.0087);
  const focusY=H*(anchor?anchor[1]/1000:.24);
  const waterY=(neo?.waterline||700)*H/1000;
  function bezier(a,b,d,e,f,g,h,k,col,width,alpha){
    if(alpha<=0)return;
    c.globalAlpha=Math.min(1,alpha);c.strokeStyle=col;c.lineWidth=width;
    c.beginPath();c.moveTo(a,b);c.bezierCurveTo(d,e,f,g,h,k);c.stroke()
  }
  function oval(x,y,a,b,tilt,t0,t1,col,w,v){
    if(v<=.002||a<=0||b<=0)return;
    c.strokeStyle=col;c.lineWidth=w;c.globalAlpha=Math.min(v,1);c.beginPath();c.ellipse(x,y,a,b,tilt,t0,t1);c.stroke()
  }
  function wash(x,y,rx,ry,a,col,v){
    c.save();c.translate(x,y);c.rotate(a);halo(0,0,rx,ry,col,v);c.restore()
  }
  function flock(t,key){
    let white=key==='crane',glide=key==='glider',n=white?4:glide?3:8;
    let dir=flowDir,phase=(t*(glide?.031:.041)+.41+(seed%17)/60)%1;
    let y0=H*(.10+(seed%13)*.012)+54*sin(phase*PI);
    const head=phase*(W+630)-260;
    c.save();c.globalCompositeOperation='source-over';
    for(let i=0;i<n;i++){
      const k=specks[i],depth=i?(.53+.41*k.h):1,z=depth*(white?1.33:glide?1.5:.94);
      let dx=i*(white?66:39)+k.z*40,y=y0+(i%2?-1:1)*dx*.24+21*sin(k.a+t*.65);
      let x=dir<0?W-head+dx:head-dx;
      if(x<-90||x>W+90)continue;
      let a=(glide?.09:.66)*sin(t*(white?4.55:6.03)+i*1.24)+.27*sin(t*1.17+k.a);
      c.save();c.translate(x+pX*2,y);c.rotate(.06*sin(t*.42+k.a));c.scale(z*dir,z);
      let ink=white?'#fff2d1':'#15273c',edge=white?'#694d3b':'#fff8dd',alpha=(.46+.40*depth)*life(phase)**.5;
      for(let sign of [-1,1]){
        let wingY=-6-16*a+sign*2*sin(t*.81+i),s=glide?32:21;
        c.beginPath();c.moveTo(0,1);
        c.bezierCurveTo(3,wingY*.63,sign*10-6,wingY-6,sign*s,wingY-1);
        c.quadraticCurveTo(sign*s*.52,wingY-2,-2,3);
        c.fillStyle=ink;c.globalAlpha=alpha;c.fill();
        bezier(.5,0,2,wingY*.43,sign*10-5,wingY-7,sign*s,wingY-.7,edge,.75,alpha*.68)
      }
      line(-7,3,4,1,ink,2.4,alpha);
      if(white){
        bezier(1,1,5,-1,12,-5,17,-3,ink,1.85,alpha);
        line(17,-3,22,-3,'#492c2d',.83,alpha);line(-5,3,-20,6,'#40232f',.84,alpha)
      }
      c.restore()
    }
    c.restore()
  }
  function lanterns(t,paper){
    for(let i=0;i<(paper?26:9);i++){
      const k=specks[i],z=.43+k.z*1.35,f=(k.h+t*.033*(.4+k.v))%1;
      let x=k.x+47*sin(k.a+t*.54)+pX*z*11,y=(1-f)*H;
      const v=life(f)**.67,flame=.62+.36*wave(t+k.h*4,1.6+k.v);
      if(paper){
        c.save();c.translate(x+84*sin(t*.67+k.a),H-y);c.rotate(k.a+t*.94);c.scale(z,z*(.12+.91*sin(t*2.25+k.a)));
        c.globalAlpha=v*.75;c.fillStyle=i%3?tone.gold:tone.white;
        c.fillRect(-4,-7,8,14);c.restore();
        if(k.z>.41)star(x+84*sin(t*.67+k.a),H-y,6,tone.gold,flame**6*v);
        continue
      }
      halo(x,y,52*z,67*z,tone.sun,v*flame);
      c.save();c.translate(x,y);c.rotate(.18*sin(t*1.3+k.a));c.scale(z,z);
      c.globalCompositeOperation='source-over';c.globalAlpha=v*.93;
      const gradient=c.createLinearGradient(0,-12,0,9);
      gradient.addColorStop(0,'#e8501d');gradient.addColorStop(.68,'#ffa139');gradient.addColorStop(1,'#fff2a3');
      c.fillStyle=gradient;
      c.beginPath();c.moveTo(-8,-7);c.quadraticCurveTo(-8,-13,0,-13);c.quadraticCurveTo(9,-13,8,-7);c.lineTo(5,9);c.quadraticCurveTo(0,12,-5,9);c.closePath();c.fill();
      line(-4,-10,-3,9,'#ab4020',.76,v*.53);line(4,-10,3,9,'#ab4020',.76,v*.53);
      line(-5,8,5,8,'#973416',1.26,v);halo(0,5,8,12,tone.white,v*flame);
      c.restore()
    }
  }
  function showers(t,key,col){
    const fire=key==='firesky',snow=key==='flurry',wind=key==='gale';
    const n=snow?67:47;
    for(let i=0;i<n;i++){
      let k=specks[i],dir=flowDir,z=.31+k.z,cycle=(t*(.049+.066*k.v)+k.h)%1;
      const y=fire?H*(1-cycle*.75):snow?H*cycle:k.y*.47+H*.45+35*sin(k.a+cycle*TAU);
      let x=(W*3+k.x+(wind?1.6:.76)*cycle*W*dir+sin(t*.66+k.a)*35)%W;
      let v=life(cycle)*(.15+.65*k.z);
      if(snow){
        line(x,y,x-11*dir*z,y-8*z,tone.white,.56+z*1.53,v);
        if(k.z>.55)halo(x,y,12*z,10*z,tone.ice,v*.84)
      }else if(fire){
        line(x,y,x-9*dir*z,y+13*z,i%2?tone.sun:tone.gold,1+z*1.4,v);
        if(k.z>.53)halo(x,y,18*z,21*z,tone.sun,v)
      }else{
        line(x,y,x-102*dir*z,y+sin(t+k.a)*7,col,.61+z,v*.55);
        if(k.z>.37)halo(x,y,162*z,19*z,col,.24*v)
      }
    }
  }
  function kites(t,key){
    let night=key==='kite',dir=flowDir;
    for(let i=0;i<2;i++){
      let k=specks[19+i],x=W*(i?.31:.72)+95*sin(t*.32+k.a),y=H*(i?.24:.16)+31*cos(t*.65+k.a);
      let scale=i?.52:.88;
      c.save();c.globalCompositeOperation='source-over';c.translate(x,y);c.scale(dir*scale,scale);c.rotate(.36+.18*sin(t*.92+k.a));
      const fill=night?'#e2723e':'#ce433e',edge=night?tone.gold:'#ffdfac';
      bezier(0,11,-8,76,-86,84+24*sin(t*.3),-95,314,edge,1.2,.55);
      for(let wing of [-1,1]){
        c.fillStyle=wing===-1?fill:edge;c.globalAlpha=.88;
        c.beginPath();c.moveTo(0,-30);c.lineTo(wing*23,-7);c.lineTo(0,32);c.closePath();c.fill();
        line(0,-30,wing*23,-7,'#641717',1,.75);
        bezier(wing*9,15,wing*15-24,47,22*sin(t*2.1)+wing*23,48,-48+21*sin(t*1.6),93+wing*6,wing===-1?fill:edge,3,.83)
      }
      line(-23,-7,23,-7,'#551b2d',1,.57);line(0,-30,0,32,'#7b3420',1,.82);
      c.restore();if(night)halo(x,y,41,49,tone.gold,.27+.4*wave(t+k.a,3.1))
    }
  }
  function fish(t){
    const head=((t*.038+.71)%1)*(W+650)-240;
    for(let i=0;i<13;i++){
      const k=specks[i],z=.35+k.z*.78,x0=head-(i%5)*56-93*k.h;
      let x=flowDir===1?x0:W-x0,y=H*(.40+Math.floor(i/5)*.067)+47*sin(t*.47+k.a/6+i*.21)+k.z*31;
      c.save();c.translate(x,y);c.scale(z*flowDir,z);c.rotate(-.09+.13*sin(t*.8+k.a));
      c.globalCompositeOperation='source-over';c.globalAlpha=.55+.3*k.z;c.fillStyle='#194263';
      c.beginPath();c.moveTo(22,0);c.quadraticCurveTo(7,-15,-16,0);c.lineTo(-27,-8);
      c.lineTo(-25+6*sin(t*5.5+k.a),8);c.lineTo(-15,1);c.quadraticCurveTo(9,13,22,0);c.fill();
      bezier(-15,0,-6,-6,12,-11,22,0,tone.aqua,1.34,.9);
      line(9,-1,11,-1,tone.white,1.9,.92);c.restore()
    }
  }
  function airborne(t,key,col){
    const lunar=key==='butterfly',count=lunar?6:25;
    for(let i=0;i<count;i++){
      const k=specks[i],v=k.v,z=.52+.83*k.z;
      const x=k.x+65*sin(k.a+t*v*.6)+35*sin(t*.67+v)+pX*17*z;
      const y=H*.37+k.y*.54+51*cos(t*.69+k.a)+13*sin(t*1.01+k.a)+pY*13*z;
      let a=.22+.74*wave(t+k.a,2.2+v*2.3);
      if(lunar){
        c.save();c.translate(x,y);c.rotate(.8*sin(t*.51+k.a)-.16);c.scale(z,z);
        const flap=.12+.87*Math.abs(sin(t*8.4+k.a));
        halo(0,-2,39,48,i%2?tone.rose:tone.blue,a*.51);
        for(const d of [-1,1]){
          c.save();c.scale(d*flap,1);c.fillStyle=i%2?tone.rose:tone.aqua;c.globalAlpha=.65+.25*flap;
          c.beginPath();c.moveTo(0,-2);c.quadraticCurveTo(16,-18,14,-4);c.quadraticCurveTo(14,1,8,2);c.bezierCurveTo(12,10,4,10,0,2);c.fill();
          bezier(1,-1,6,-7,14,-10,14,-7,tone.white,1,.75);c.restore()
        }
        c.restore()
      }else{
        halo(x,y,22*z,23*z,col,a*.86);star(x,y,4*z,tone.white,a,.42);
        line(x,y,x-3*cos(k.a+t*v*.6),y+3*sin(k.a+t*.69),tone.gold,2.44,a*.77)
      }
    }
  }
  function pyrotechnics(t){
    for(let k=0;k<3;k++){
      const p=specks[k*12+6],u=(t*(.18+.02*k)+k*.346+p.v*.04)%1;
      if(u>.81)continue;
      const x=W*(.16+.33*k)+125*sin(p.a),y=H*(.14+.17*p.z),rise=u/.253;
      const gold=[tone.gold,tone.rose,tone.ice][k],v=(u-.253)/.557;
      if(rise<1){
        let xx=x-34*(1-rise),yy=y+H*.56*(1-rise)**2;
        streak(xx,yy,-1.47,41,tone.gold,life(rise)**.46,1.52);continue
      }
      const radius=(84+107*p.v)*(1-(1-v)**3),alpha=Math.min(1,(1-v)**1.5*1.66);
      halo(x,y,100+radius,100+radius,gold,.41*(1-v)**3);
      for(let i=0;i<(m?28:42);i++){
        const l=specks[i],a=i*2.3999+p.a,r=radius*(.35+.70*l.h);
        const dy=82*v*v,xx=x+r*cos(a),yy=y+r*sin(a)+dy;
        line(xx,yy,xx-14*cos(a)*(1-v),yy-14*sin(a)*(1-v)-6*v,gold,1.22+l.z,alpha*(.68+.28*cos(t*15+i)));
        if(i%3===k)halo(xx,yy,12,12,gold,alpha)
      }
    }
  }
  function winds(t,key,col){
    const petals=key==='petals',n=petals?31:20;
    const sign=flowDir;
    for(let i=0;i<n;i++){
      const k=specks[i],u=(k.h+t*(petals?.062:.112)*(.5+.58*k.v))%1;
      const a=k.a+TAU*u*1.6,sp=.56+.77*k.z;
      const x=(sign===1?u:1-u)*W,y=k.y*.83+H*.07+61*sin(a)+26*sin(2.7*a);
      const alpha=life(u)**.52;
      if(!petals&&i%3===0){
        bezier(x,y,x-49*sign,y-35*cos(a),x-120*sign,y-53*cos(a-.1),x-170*sign,y-77*cos(a-.2),col,.85,alpha*.42)
      }
      c.save();c.translate(x,y);c.rotate(a+.41*sin(t*1.49+k.a));c.scale(sp,sp*(.13+.87*sin(a*1.78)));
      c.globalCompositeOperation='source-over';c.fillStyle=petals?(i%3===1?'#ffc8d5':'#fff0db'):(i%2?'#ffd774':'#c87826');c.globalAlpha=alpha*.85;
      c.beginPath();c.moveTo(-10,0);c.quadraticCurveTo(-1,-10,9,-3);c.lineTo(petals?6:11,0);c.quadraticCurveTo(11,7,-10,0);c.fill();
      line(-8,0,7,-1,tone.white,1,.64*alpha);c.restore()
    }
  }
  function rainlight(t,key){
    if(key==='storm'){
      const cycle=(t+seed%6)%8.64;
      if(cycle>.66)return;
      let x=W*(.18+specks[2].h*.67),y=0,alpha=.4*life(cycle/.66)**3;
      for(let i=0;i<12;i++){
        let k=specks[i],xx=x+(k.z-.36)*93,yy=y+18+k.h*28;
        line(x,y,xx,yy,tone.ice,1.18+2*(1-i/12),alpha);
        halo(x,y,99,111,tone.blue,alpha*.29);
        if(i===5||i===8)line(x,y,x-78,y+42,tone.ice,1,alpha*.76);
        x=xx;y=yy
      }
      return
    }
    const city=key==='neon';
    for(let i=0;i<13;i++){
      const k=specks[i],x=k.x,y=H*(.68+.28*k.z);
      const v=wave(t+k.a,2.7+k.v*2.36);
      if(city){
        let col=i%3?tone.aqua:tone.rose;
        wash(x,y,10+8*v,81+k.z*207,.17,col,.12+.34*v);
        for(let j=0;j<5;j++){
          let q=(t*.29+k.z+.22*j)%1;
          line(x-4-14*k.z,y+61*q,x+6+12*k.z,y+61*q,col,.66,.47*life(q)*v)
        }
      }else{
        let u=(k.h+t*.67)%1,rad=(.3+.93*u)*(9+17*k.z);
        oval(x,y,rad,rad*.27,0,0,TAU,tone.ice,1,.56*life(u));
        if(u<.31)line(x,y,x+2,y-8*life(u/.31),tone.white,1,.5)
      }
    }
  }
  function transit(t,key,col){
    const rail=key==='silverrail',city=key==='citytrail',fly=key==='flyby';
    const x=W*(.32+.33*specks[4].h),y=H*(.47+.17*specks[0].z);
    if(fly){
      for(let j=0;j<3;j++){
        let k=specks[18+j],u=(t*.14+k.z*.15+.48+j*.034)%1;
        const xx=(flowDir>0?u:1-u)*(W+560)-280,yy=H*(.31-u*.24)+180*(u-.43)**2+39*j;
        let ang=Math.atan2(-.24*H+360*(u-.43),flowDir*(W+560)),v=life(u)**.47;
        streak(xx,yy,ang,105+77*k.v,j?col:tone.gold,v,1.78);
        c.save();c.translate(xx,yy);c.rotate(ang);c.fillStyle=tone.white;c.globalAlpha=v;
        c.beginPath();c.moveTo(12,0);c.lineTo(-4,-4);c.lineTo(0,0);c.lineTo(-4,4);c.fill();c.restore()
      }
      return
    }
    if(rail||city)for(let i=0;i<12;i++){
      let k=specks[i],u=(t*.26+k.h)%1;
      let xx=x+(i%2?1:-1)*(W*.76*u*u+34),yy=y+H*(.04+.32*u*u)+44*k.h;
      if(rail){
        xx=(i%2?1-u:u)*W;yy=H*(.75+.12*k.h)+78*cos(xx/W*PI+.12*k.h)
      }
      streak(xx,yy,rail?Math.atan2(-78*PI/W*sin(xx/W*PI+.12*k.h)*(i%2?-1:1),i%2?-1:1):Math.atan2(H*.32,(i%2?1:-1)*W*.76),rail?168:56+132*u,i%2?tone.rose:col,life(u)*.61,rail?1.24:1.76)
    }
  }
  function astral(t,key,col){
    const many=key==='astral',long=key==='comets';
    let count=many?11:long?3:5;
    for(let i=0;i<count;i++){
      const k=specks[i],u=(k.h+t*(long?.093:many?.21:.131)*(.75+.42*k.v))%1;
      let x=k.x+(u-.5)*(long?1327:634)*flowDir,y=24+H*k.z*.36+u*(long?228:314);
      let alpha=life(u)**1.25;
      if(long)wash(x-114*flowDir,y-18,275,14,.17*flowDir,col,alpha*.34);
      streak(x,y,Math.atan2(long?228:314,flowDir*(long?1327:634)),long?265:106,i%2?col:tone.white,alpha*.84,(long?2.01:1.17)+.4*k.z)
    }
  }
  function gears(t,col,pulse){
    let x=focusX,y=focusY;
    if(pulse){
      for(let i=0;i<3;i++){
        const u=(t*.26+i/3)%1,r=19+161*u;
        oval(x,y,r,r,0,0,TAU,col,2.8-2*u,.41*life(u));halo(x,y,r*.92,r*.92,col,.13*life(u))
      }
      return
    }
    for(let j=0;j<2;j++){
      const d=j===0?1:-1,r=65+25*j,a=t*.12*d;
      oval(x,y,r,r,0,0,TAU,col,.86,.26);
      for(let i=0;i<32;i++){
        const m=TAU*i/32+a,k=m+.038+(j?.051:.022),l=r+(i%4?3:9);
        line(x+r*cos(m),y+r*sin(m),x+l*cos(m),y+l*sin(m),col,.8,i%4?.34:.72);
        if(i%4===0)oval(x,y,r+4,r+4,0,m,k+.34,col,1.6,.52)
      }
      star(x+cos(a)*r,y+sin(a)*r,7.5,tone.gold,.83);star(x-cos(a)*r,y-sin(a)*r,5.7,col,.73)
    }
  }
  function tide(t,col,key){
    if(key==='shore'){
      for(let i=0;i<3;i++){
        let u=(t*.135+i/3)%1,base=waterY+u*(H-waterY);
        for(let j=0;j<3;j++){
          c.strokeStyle=j===0?tone.white:col;c.globalAlpha=.30*life(u)**.8/(1+j);c.lineWidth=j===0?2.35:1.5;c.beginPath();
          for(let x=0;x<=W+18;x+=18){
            let yy=base+28*sin(x*.006+t*.67+i)+11*sin(x*.0127+t*.51)+j*(6+6*cos(x*.018+t*.78))+2*sin(x*.078+t*1.74);
            c.lineTo(x,yy)
          }
          c.stroke()
        }
      }
      return
    }
    if(key==='bubble'||key==='azure'||key==='reef'){
      for(let j=0;j<3;j++){
        let s=specks[j+3];
        wash(s.x,126,93+57*s.h,H*.8,.41+.05*sin(j+t*.29),key==='azure'?tone.blue:tone.ice,.16+.16*wave(t+s.a,5.6))
      }
      if(key==='bubble'||key==='reef')for(let j=0;j<23;j++){
        let s=specks[j],u=(t*.091*s.v+s.h)%1,x=s.x+31*cos(s.a+t*.61),y=H*(1-u),v=life(u);
        const rad=(2+13*s.z)*(.43+.71*u);
        oval(x,y,rad,rad*1.08,0,-.63,TAU-1.31,col,1.11,v*.43);oval(x,y,rad*.75,rad*.77,0,3.68,4.57,tone.white,1.57,v*.81)
      }
      return
    }
    const len=H-waterY;
    for(let j=0;j<43;j++){
      const k=specks[j],u=(t*.069+k.h)%1,v=wave(t+k.a,2.1+k.v*2.9);
      let x=focusX+(k.x-W/2)*(.068+.37*u)+14*sin(t*.79+j),y=waterY+u*len,r=4+v*27;
      line(x-r,y,x+r,y,col,.71+2*k.z,.55*life(u)*v);
      if(!(j%4))halo(x,y,r*2,6+4*k.z,col,.58*v**3)
    }
  }
  function objects(t,style){
    // 火焰、烟气、射灯、水面和钟盘各自以画中实物为锚点。
    if(!neo)return;
    if(neo.flock&&!['birds','crane','glider'].includes(style))flock(t,neo.flock);
    for(const a of neo.steam||[]){
      let [sx,sy,width,height,key]=a,x0=W*sx*.001,y0=H*sy*.001;
      let fire=key==='sun'||key==='gold',col=tone[key]||tone.white;
      let drift=flowDir*(fire?.27:.48);
      if(fire){
        const v=.27+.47*wave(t*1.1+sx*.03,.82)+.21*wave(t*1.4,.53);
        halo(x0,y0,width*2,width*2.4,col,v);
        halo(x0,y0-5,width*.65,width,tone.gold,Math.min(1,v*1.25))
      }
      for(let i=0;i<(fire?13:10);i++){
        let k=specks[(i+sx)%specks.length];
        const u=(t*(fire?.45:.21)*(.56+k.v)+k.h)%1,s=life(u);
        let x=x0+width*(.5+k.h)*(.33*sin(k.a+u*6)+k.z-.37)*(.38+u)+drift*height*u*u;
        let y=y0-u*height*(.45+.67*k.v);
        if(fire){
          let rad=(1-u)*(.34+k.z);
          halo(x,y,7*rad,14*rad,col,s*.91);
          line(x,y,x-1.1,y+2.4+5*rad,i%2?tone.sun:tone.gold,.85+1.5*rad,s*.83)
        }else{
          let rad=width*(.43+u)*(.71+.55*k.z);
          halo(x,y,rad,rad*1.24,col,s*(.12+.075*k.v))
        }
      }
    }
    if(neo.beam){
      const [sx,sy,len,tilt,span,k,period=7]=neo.beam,x=W*sx*.001,y=H*sy*.001;
      const angle=tilt+span*sin(t*TAU/period),col=tone[k]||tone.gold;
      let alpha=.47+.37*wave(t,period*.5);
      c.save();c.translate(x,y);c.rotate(angle);
      const g=c.createLinearGradient(0,0,len,0);g.addColorStop(0,col+'df');g.addColorStop(.29,col+'5e');g.addColorStop(1,col+'00');
      c.beginPath();c.moveTo(0,-3);c.lineTo(len,-len*.105);c.lineTo(len,len*.105);c.lineTo(0,3);c.closePath();
      c.globalAlpha=alpha*.54;c.fillStyle=g;c.fill();
      line(0,0,len,0,g,2.6,alpha*.56);halo(0,0,37,28,col,.83);star(0,0,16,col,alpha);c.restore()
    }
    if(neo.shore){
      const [x,y,amount,cut=206,key='ice']=neo.shore;
      const n=m?25:47;
      for(let i=0;i<n;i++){
        let k=specks[i],phase=(t*.095*k.v+k.h)%1,shine=wave(t+k.a*2,1.57+k.z*1.7);
        let a=x*.001*W+amount*(k.x/W-.5)*W*.001+8*sin(t*.85+k.a),b=y*.001*H+phase*cut*H*.001;
        let rad=1.2+16*shine*k.v+8*phase;
        let col=i%3?tone[key]:tone.gold;
        line(a-rad,b,a+rad,b+sin(t*.61+k.a),col,.92+1.16*phase,.52*life(phase)*shine**2);
        if(!((i+1)%7))star(a,b,7*shine,col,life(phase)*shine**3,.13,.66)
      }
    }
    if(neo.dial){
      const [x,y,r,offset=.46,speed=.12]=neo.dial;
      c.save();c.translate(x*W*.001,y*H*.001);
      for(let i=0;i<2;i++){
        let a=offset+i*1.57+t*speed*(i?1:.08333),r1=i?r:r*.66;
        let sx=cos(a)*r1,sy=sin(a)*r1;
        line(-sx*.15,-sy*.15,sx,sy,tone.gold,3.2,.73);
        line(-sx*.15,-sy*.15,sx,sy,tone.white,1.1,.72);star(sx,sy,7,tone.white,.83,a);
      }
      halo(0,0,15,15,tone.gold,.89);c.restore()
    }
  }
  function shine(t,key,col){
    let x=focusX,y=focusY;
    const v=wave(t+specks[2].h,6.4),angle=.5*sin(t*.45);
    switch(key){
      case 'dusk':
      case 'sunspire':
      case 'dawn':{
        const bright=key==='sunspire',dusk=key==='dusk',sun=dusk?tone.sun:tone.gold;
        wash(x,y,bright?633:456,bright?120:147,angle*.19,sun,.19+.16*v);
        for(let i=0;i<(bright?7:3);i++){
          let q=specks[5+i],a=-.69+q.h*.94+.130*sin(q.a+t*.27);
          let mag=bright?429:248;
          wash(x-sin(a)*mag,y+cos(a)*mag,bright?21+48*q.z:49+34*q.z,mag*1.37,a,sun,.08+.1*wave(t+q.a,5.8+i/3))
        }
        if(dusk){
          const g=c.createLinearGradient(0,0,0,H);
          g.addColorStop(0,'#322357');g.addColorStop(.57,'#e3633f');g.addColorStop(1,'#242344');
          c.save();c.globalCompositeOperation='soft-light';c.globalAlpha=.21+.06*v;c.fillStyle=g;c.fillRect(0,0,W,H);c.restore();
          for(let j=0;j<11;j++){let p=specks[j],u=(t*.072+p.h)%1;halo(p.x+59*cos(t*.5+p.a),H*(1-.36*u),21,20,tone.gold,.47*life(u))}
        }
        break
      }
      case 'nightmoon':{
        const existing=glows.find(z=>z[1]>40&&z[1]<390&&z[0]>110&&z[0]<900);
        const mx=existing?existing[0]*.001*W:(.18+specks[4].h*.62)*W,my=existing?existing[1]*.001*H:(.13+specks[1].h*.13)*H+5*sin(t*.24);
        c.save();c.globalCompositeOperation='source-over';c.globalAlpha=.15+.045*v;c.fillStyle='#122453';c.fillRect(0,0,W,H);c.restore();
        halo(mx,my,220,180,tone.blue,.38+.22*v);
        if(!existing){c.save();c.translate(mx,my);c.rotate(-.51);c.beginPath();
        c.arc(0,0,33,.89,2*PI-.89);c.bezierCurveTo(-24,-10,-24,10,33*cos(.89),33*sin(.89));c.closePath();
        c.fillStyle=tone.white;c.globalAlpha=.59+.14*v;c.fill();c.restore()}else{halo(mx,my,99,86,tone.ice,.21+.29*v);star(mx,my,14+23*v,tone.white,v*.77,.09)}
        wash(mx+94*sin(t*.17),my+19,247,29,.04,tone.ice,.28+.1*v);break
      }
      case 'beacon':{
        const a=-1.70+.99*sin(t*.66);
        const n=710;
        wash(x+cos(a)*n*.43,y+sin(a)*n*.43,n*.6,39,a,col,.64);
        line(x,y,x+cos(a)*n*.71,y+sin(a)*n*.71,col,1,.23);
        star(x,y,13+16*v,col,.93,a);break
      }
      case 'ion':{
        for(let j=1;j<4;j++){
          let next=glows[j]||[100+j*220,210+47*j];
          let u=(t*.57+j*.3)%1;
          let a=next[0]*.001*W,b=next[1]*.001*H;
          let px=x,py=y;
          for(let h=1;h<=19;h++){
            const w=h/19,xx=x*(1-w)+a*w+23*sin(12*t+h*3.32)*life(w),yy=y*(1-w)+b*w+26*cos(8*t+h*1.73)*life(w);
            const alpha=exp(-41*(w-u)**2)*.73*life(u);
            line(px,py,xx,yy,tone.aqua,2.3,alpha);line(px,py,xx,yy,tone.white,.87,alpha);
            halo(xx,yy,28,29,tone.blue,alpha*.56);px=xx;py=yy
          }
        }
        break
      }
      case 'mist':
      case 'drift':
      case 'waterfall':{
        const silver=key==='drift',fall=key==='waterfall';
        for(let i=0;i<7;i++){
          let p=specks[i],u=(p.h+t*.036)%1;
          let xx=fall?x+135*(p.h-.5):p.x+244*sin(t*.17+p.a),yy=fall?H*(.39+.39*u):H*(.51+.26*p.z)+33*cos(t*.45+p.a);
          wash(xx,yy,fall?25:silver?500:297,fall?156:54+i*2,fall?.07:.06*sin(t*.13+p.a),silver?tone.white:col,fall?.33*life(u):(.08+.14*wave(t+i,9)))
        }
        if(fall)for(let i=0;i<16;i++){
          let p=specks[i],u=(p.h+t*.35)%1;halo(x+(2*u+1)*(p.h-.5)*178,H*.79-86*life(u),25,16,tone.white,life(u)*.41)
        }
        break
      }
      case 'dustlights':{
        for(let i=0;i<19;i++){
          let p=specks[i],a=(t*.05*p.v+p.h)%1;
          const radius=6+32*p.z;
          halo(p.x+47*sin(t*.67+p.a)+pX*21,H*(1-a),radius,radius,col,life(a)*.61);
          oval(p.x+47*sin(t*.67+p.a)+pX*21,H*(1-a),radius*.41,radius*.41,0,0,TAU,col,.95,life(a)*.22)
        }
        break
      }
      case 'sand':
      case 'ember':{
        for(let j=0;j<16;j++){
          let p=specks[j],u=(p.h+.14*t*p.v)%1,dir=flowDir;
          let xx=x+dir*u*326*p.v,yy=y+p.y*.08-194*u*p.v;
          if(key==='sand'){xx=W*(dir===1?u:1-u);yy=H*.67+p.y*.26+15*cos(t*.72+p.a)}
          let rad=key==='sand'?155:14+p.z*18;
          halo(xx,yy,rad,14+16*p.z,col,life(u)*(key==='sand'?.16:.58));
          if(key==='ember')line(xx,yy,xx-3*dir,yy+5,tone.gold,1.7,.94*life(u))
        }
        break
      }
      case 'stars':
      case 'aurora':{
        if(!neo?.space){
          for(let j=0;j<12;j++){
            let p=glints[17+j],a=wave(t+p.a,3.6+2.83*p.z),xx=p.x+pX*13*p.z,yy=p.y*.53+14*sin(t*.29+p.a)+pY*7;
            if(j%3===0)wash(xx,yy,12,55,.51*sin(t*.42),col,.38*a**3);
            star(xx,yy,p.s*.85+9*a**3,col,.82*a,.11*sin(t*.72+p.a))
          }
        }
        if(key==='aurora')for(let i=0;i<11;i++){
          let p=specks[i],a=wave(t+p.a,6.7);
          wash(p.x+79*sin(t*.31+p.a),H*.11+51*p.z,74,341,.3+.22*sin(t*.21+p.a),i%2?tone.aqua:tone.blue,.17*a)
        }
        break
      }
    }
  }
  // 千分比定位画面中的物体。只在各自的局部区域绘制反光、水花与微粒。
  function sceneDetail(t,items){
    for(let index=0;index<items.length;index++){
      const [action,x,y,ww,hh,key='ice',period=5.2,strength=.6,ang=0]=items[index];
      const X=x*.001*W,Y=y*.001*H,rx=ww*.001*W,ry=hh*.001*H;
      const color=tone[key]||key,u=t/period+index*.333,osc=.5+.5*cos(u*TAU);
      c.save();c.translate(X,Y);if(ang)c.rotate(ang*PI/180);
      if(action==='gleam'){
        const v=strength*(.07+.90*osc**2);
        halo(0,0,rx,ry,color,v);halo(0,0,rx*.31,ry*.32,tone.white,v*.54);
        if(osc>.74)star(0,0,Math.min(11,rx*.13),color,v*(osc-.74)*3,0,.81)
      }else if(action==='ripple'){
        for(let i=0;i<3;i++){
          const a=(u+i/3)%1,g=.08+.92*a**.73,b=life(a)**.85*strength;
          oval(0,0,rx*g,ry*g,0,-.85+.38*sin(t),1.57+.42*sin(t*.72),color,1.36+a,b);
          oval(0,0,rx*g,ry*g,0,2.1,5.1+.34*cos(t*.64+i),color,1.03,b*.69);
          halo(0,0,rx*.6,ry*.74,color,b*.16)
        }
      }else if(action==='discharge'){
        const v=strength*(.53+.26*cos(t*5.9)+.15*cos(t*13));
        halo(0,0,rx,ry,color,v);
        for(let i=0;i<8;i++){
          const q=specks[9+i],a=(q.h+t*(1.1+q.v)/period)%1;
          let xx=rx*a,yy=ry*(q.z-.4)*(.21+a*.62);
          line(xx,yy,xx-31,yy,color,.9+q.z*2.1,strength*life(a));
          halo(xx,yy,27,4,color,life(a)*.53)
        }
      }else if(action==='curtain'){
        for(let i=0;i<19;i++){
          let f=i/18,phase=f*5.1+u*TAU,dx=(f-.5)*2*rx,dy=ry*(.39*sin(phase)+.16*cos(1.9*phase));
          wash(dx,dy,rx*.16,ry*(.76+.34*sin(phase+1)),.26+.12*cos(phase),i%4===0?tone.violet:color,life(f)*strength*(.43+.28*cos(phase)))
        }
      }else if(action==='spume'||action==='drop'||action==='lift'||action==='bubble'){
        const waterfall=action==='spume',up=action==='lift'||action==='bubble';
        const count=waterfall?(m?15:27):(m?9:17);
        for(let i=0;i<count;i++){
          let p=specks[(i+index*17)%specks.length],a=(u*(.82+p.v*.61)+p.h)%1;
          let xx=(p.x/W-.5)*rx*2+(waterfall?3:14)*sin(p.a+t*.86+a*3.8);
          const yy=ry*(up?-a:waterfall?a*a:a),alpha=life(a)**.8*(.28+.64*p.z)*strength;
          if(waterfall){
            line(xx,yy,xx-1.9,yy-(11+46*a*p.z),color,1.3+2.1*p.z,alpha);
            halo(xx,yy,4.8+7*p.z,19+39*a,color,.41*alpha)
          }else if(action==='bubble'){
            const s=(1.7+6.6*p.z)*(.65+.54*a);
            oval(xx,yy,s,s,0,0,TAU,color,.88,alpha);oval(xx,yy,s*.71,s*.7,0,3.4,4.75,tone.white,1.41,alpha);
            halo(xx,yy,s*2.3,s*2.34,color,.24*alpha)
          }else{
            halo(xx,yy,11+6*p.z,12+11*p.z,color,alpha*.68);
            star(xx,yy,2.2+p.z*4.3,color,alpha,.16*sin(t*.5+p.h));
            if(!up)line(xx,yy,xx+1,yy-(5+11*p.z),color,.78,.53*alpha)
          }
        }
        if(waterfall)halo(0,ry,rx*2,32,color,strength*(.39+.22*osc))
      }else if(action==='shinewater'){
        for(let i=0;i<(m?16:27);i++){
          let p=specks[i+9],f=(p.h+u*(.18+.18*p.z))%1,a=wave(t+p.a*3,1.8+p.v*1.98);
          let xx=(p.x/W-.5)*rx*(.68+1.3*f)+8*sin(t+p.a),yy=f*ry,alpha=strength*life(f)*a*a;
          let len=(2+p.z*14)*(1+f);
          line(xx-len,yy,xx+len,yy+.85*sin(t*1.32+p.a),color,1.16+f*1.96,alpha);
          halo(xx,yy,len*2.6,5.1+4*f,color,.44*alpha)
        }
      }
      c.restore()
    }
  }
  // 万象巡游：每个局部动画按原画坐标定位，移动端与原画一起取景。
  // 雨滴先下落后扩散，浪花按抛物线运动，远景生物自行振翅、摆尾。
  function journey(t,areas){
    for(let j=0;j<areas.length;j++){
      const [what,x,y,w,h,hue,period,power,deg]=areas[j];
      const col=tone[hue]||hue,rx=w*W*.001,ry=h*H*.001;
      const time=t/period,phase=time+j*.327+(seed%101)/101,angle=deg*PI/180;
      const sample=i=>specks[(i+17*j+7)%specks.length];
      c.save();c.translate(x*W*.001,y*H*.001);if(deg)c.rotate(angle);
      switch(what){
        case 'swifts':
        case 'fish':{
          c.globalCompositeOperation='source-over';
          const fish=what==='fish',dir=(seed+j)%2?1:-1,n=fish?8:5;
          for(let i=0;i<n;i++){
            const p=sample(i),u=(phase-i*.043+2)%1,flap=t*(fish?5.4:7.3)+p.a;
            const spread=i%2?-1:1,dx=(u*2-1)*rx*dir;
            const curve=(.27*sin(TAU*u+p.h*.7)+spread*i*(fish?.084:.126)+.07*sin(t*1.41+i));
            const alpha=power*life(u)**.55*(.83+.17*p.v);
            const size=(fish?1.23:1.05)*(.43+.47*p.z)*Math.min(1.1,rx/172);
            c.save();c.translate(dx,curve*ry);c.scale(size*dir,size);
            c.rotate(.16*cos(TAU*u)+.06*sin(t+i));
            c.fillStyle=col;c.globalAlpha=alpha;
            if(fish){
              const a=sin(flap)*6,b=cos(flap)*5;
              c.beginPath();c.moveTo(17,0);c.bezierCurveTo(9,-8,1,-9,-11,a*.5-2);
              c.lineTo(-23,b-8);c.quadraticCurveTo(-18,b,-23,b+8);
              c.lineTo(-11,a*.5+2);c.bezierCurveTo(1,9,9,8,17,0);c.fill();
              bezier(14,-1,5,-6,-2,-5,-14,a*.55,tone.white,1.6,alpha*.66);
              line(10,-1,10.8,-1,'#30232c',2.4,alpha);
            }else{
              const a=-3-13*sin(flap)*(.62+.38*cos(.77*t+p.a));
              for(const sign of [-1,1]){
                c.beginPath();c.moveTo(2,1);c.quadraticCurveTo(sign*8,a-5,sign*22,a);
                c.quadraticCurveTo(sign*9,a-1,-2,4);c.fill();
              }
              line(-3,2,5,0,col,2.7,alpha)
            }
            c.restore();
          }
          break
        }
        case 'drip':{
          const count=rx>30?6:1;
          for(let i=0;i<count;i++){
            const p=sample(i),u=(phase+p.h+i/count)%1;
            const dx=rx*(p.x/W*2-1),a=Math.min(1,u/.51),dy=ry*a*a;
            if(u<.51){
              line(dx,dy,dx,dy-3-18*a,col,1.2+1.3*p.z,power*(.35+.63*a));
              halo(dx,dy,5,9,col,power*.72)
            }else{
              const b=(u-.51)/.49,r=(7+Math.min(48,ry*.27))*b;
              oval(dx,ry,r,r*.19,-angle,0,TAU,col,1.7-b,power*life(b));
              halo(dx,ry,17+13*b,6,col,power*(1-b));
              for(let s=-1;s<=1;s+=2){
                let q=Math.min(1,2*b);
                line(dx+s*14*q,ry-11*life(q),dx+s*15*q,ry-10*life(q)+1,col,1.7,life(q)*power)
              }
            }
          }
          break
        }
        case 'surf':
        case 'echoes':{
          const surf=what==='surf';
          for(let k=0;k<3;k++){
            const u=(phase+k/3)%1,alpha=life(u)*power;
            if(!surf){
              oval(0,0,rx*u,ry*u,0,-.15+sin(t)*.22,2.41,col,1.8-u*.85,alpha);
              oval(0,0,rx*u,ry*u,0,2.8,5.7+.3*sin(t*.86),col,1.1,alpha*.83);continue
            }
            let px=-rx,py=0;
            const steps=m?22:38;
            for(let i=0;i<=steps;i++){
              const a=i/steps,X=rx*(a*2-1);
              const Y=ry*(u*1.37-.67+.146*sin(a*9.6+u*5+k)+.045*cos(27*a-t*1.7)+.032*sin(49*a-t*2.6));
              let v=alpha*life(a)**.59*(.5+.42*sin(i*1.4-t*2.6)**2);
              if(i){
                line(px,py,X,Y,col,1.1+1.85*life(u),v);
                line(px,py+5+3*cos(i),X,Y+4+sin(i+1)*3,col,1,v*.59);
                if(i%3===0)halo(X,Y,rx*.145,6+ry*.05,col,v*.48)
              }
              px=X;py=Y
            }
          }
          break
        }
        case 'stream':{
          const n=m?10:17;
          for(let i=0;i<n;i++){
            const p=sample(i),u=(p.h+time*(.88+p.v*.66))%1;
            const dx=rx*(p.x/W*2-1),dy=(u*u-.5)*ry,g=life(u)*power;
            const L=(.06+.23*u)*ry,A=dx+4*sin(p.a+t*2);
            bezier(dx,dy,dx,dy-L*.54,A,dy-L*.85,A,dy-L,col,1+3*p.z,g*(.5+p.z*.31));
            halo(dx,dy,5+rx*.09,6+L*.82,col,.31*g);
          }
          halo(0,ry*.48,rx*2.1,18+ry*.053,col,power*(.37+.13*sin(t*4)));break
        }
        case 'spray':
        case 'cinders':{
          const fire=what==='cinders',count=m?22:39;
          for(let i=0;i<count;i++){
            const p=sample(i),u=(p.h+time*(.78+p.v*.73))%1,s=p.x/W*2-1;
            const a=power*life(u)**.75*(.47+.53*p.z);
            const dx=rx*s*(fire?.48+.39*u:.26+.72*u)+sin(t*1.4+p.a)*12*u;
            const dy=-ry*(fire?u:4*u*(1-u)*(.14+.86*p.z));
            const w=1.09+2.2*p.z;
            line(dx,dy,dx-3*s,dy+(fire?7:6*(1-2*u)),col,w,a);
            halo(dx,dy,w*(fire?5:2.6),w*(fire?7:3),col,a*(fire?.65:.47))
          }
          break
        }
        case 'wisp':{
          for(let i=0;i<8;i++){
            const p=sample(i),u=(phase+p.h)%1,dx=rx*(u*2-1);
            const dy=ry*(.47*sin(u*5+p.a)+.22*sin(t*.44+i));
            halo(dx,dy,rx*(.32+.58*p.v),ry*(.53+.47*p.z),col,life(u)*power*(.23+.13*p.v))
          }
          break
        }
        case 'wind':{
          for(let i=0;i<5;i++){
            const p=sample(i),u=(phase+p.h)%1,a=rx*(u*2-1),b=ry*(p.y/H*1.6-.8)+sin(t*1.43+p.a)*8;
            const l=rx*(.31+p.z*.47),v=life(u)**2*power;
            bezier(a-l,b+8,a-l*.75,b-8,a-l*.35,b-5,a,b,col,.89+p.z*.56,v*.72);
            halo(a,b,12,2.5,col,v*.59)
          }
          break
        }
        case 'fireflies':{
          for(let i=0;i<(m?11:19);i++){
            const p=sample(i),q=phase*TAU*(.4+p.v*.7)+p.a;
            const dx=rx*(.55*sin(q)+.31*sin(q*1.68+p.a))+pX*12;
            const dy=ry*(.57*cos(q*.76+p.h*3)+.23*cos(q*1.71))+pY*8;
            const a=power*(.19+.81*(.5+.5*cos(q*3.3+p.a))**2);
            const r=4+6*p.z;
            halo(dx,dy,r*2.6,r*2.6,col,a*.8);
            halo(dx,dy,r*.75,r*.75,tone.white,a);
            line(dx,dy,dx+.7,dy-.3,col,1.9+p.z*1.5,a);
          }
          break
        }
        case 'race':{
          // 按桥面中心线走完整一圈，下层赛道穿桥时遮住车身和尾灯。
          const route=[[445,175],[544,232],[643,267],[722,271],[768,241],[763,172],[718,123],[644,98],[566,114],[505,159],[443,201],[342,271],[260,312],[175,324],[103,299],[63,252],[57,192],[80,141],[136,96],[219,70],[290,85],[365,124]];
          const point=u=>{
            const count=route.length,f=(u+2)%1*count,i=Math.floor(f),a=f-i;
            const A=route[(i+count-1)%count],B=route[i],C=route[(i+1)%count],D=route[(i+2)%count];
            const at=k=>B[k]+a*.5*((C[k]-A[k])+a*((2*A[k]-5*B[k]+4*C[k]-D[k])+a*(3*B[k]-3*C[k]+D[k]-A[k])));
            return [at(0)-410,at(1)-230.5,Math.min(1,Math.max(0,(Math.abs(f-9.88)-.38)*4))];
          };
          c.scale(W/820,H/461);
          for(let k=0;k<3;k++){
            const head=time*(1+k*.071)+k*.34,light=[col,tone.ice,tone.rose][k];
            const [X,Y,vis]=point(head),[nx,ny]=point(head+.001);
            let x0=X,y0=Y,v=vis;
            for(let i=1;i<=16;i++){
              const [x1,y1,a]=point(head-i*.0026);
              line(x0,y0,x1,y1,light,2.8-.119*i,Math.min(v,a)*power*(1-i/17)**1.3);
              x0=x1;y0=y1;v=a
            }
            c.save();c.translate(X,Y);c.rotate(Math.atan2(ny-Y,nx-X));
            halo(3,0,26,9,light,vis*power);
            c.globalCompositeOperation='source-over';c.fillStyle=['#f98417','#1675bc','#dc284e'][k];c.globalAlpha=vis;
            c.beginPath();c.moveTo(-8,-3.6);c.lineTo(5,-3.6);c.quadraticCurveTo(11,0,5,3.6);c.lineTo(-8,3.6);c.closePath();c.fill();
            c.fillStyle='#172237';c.fillRect(-3,-2.7,6,5.4);c.globalCompositeOperation='lighter';
            for(const side of [-1,1]){
              line(5,side*2.5,7,side*2.5,tone.white,1.7,vis);
              halo(11,side*2.5,15,4,light,vis*.85);
              line(-8,side*2,-11,side*2,tone.sun,1.8,vis)
            }
            c.restore()
          }
          break
        }
        case 'seeds':
        case 'ice':
        case 'petals':{
          const flake=what==='ice',seedling=what==='seeds',maple=hue==='sun'||hue==='gold';
          const n=m?10:18;
          c.globalCompositeOperation='source-over';
          for(let i=0;i<n;i++){
            const p=sample(i),u=(p.h+time*(.6+p.v*.54))%1;
            const swing=sin(t*(.64+p.v*.59)+p.a);
            let dx=(p.x/W*2-1)*rx+Math.min(rx*.34,63)*swing+pX*9;
            let dy=(u*2-1)*ry*(seedling?-1:1)+16*cos(t*.89+p.a);
            const z=.31+.9*p.z,a=power*life(u)**.65*(.71+p.v*.24);
            c.save();c.translate(dx,dy);c.rotate(t*.48+p.a+swing);
            c.scale(z,z);
            if(flake){
              for(let k=0;k<3;k++){
                c.rotate(PI/3);line(-6,0,6,0,col,.9,a);line(3,0,5,-2,col,.9,a);line(-3,0,-5,2,col,.9,a);
              }
              halo(0,0,7,7,col,a)
            }else if(seedling){
              line(0,0,0,12,col,1.3,a);
              for(let k=-3;k<=3;k++)line(0,0,10*sin(k*.47),-10*cos(k*.47),col,.92,a);
              halo(0,-4,10,7,col,a*.48)
            }else{
              c.scale(.26+.76*Math.abs(sin(t*2+p.a)),1);
              c.globalAlpha=a;c.fillStyle=maple?(hue==='sun'?(i%3?'#f84c20':'#ff9a28'):(i%3?'#e9ad19':'#ffe895')):(i%3?col:'#ffe7f0');
              c.beginPath();
              if(maple){
                c.moveTo(0,7);c.lineTo(-9,5);c.lineTo(-5,2);c.lineTo(-11,-6);c.lineTo(-3,-3);c.lineTo(0,-14);c.lineTo(3,-3);c.lineTo(11,-6);c.lineTo(5,2);c.lineTo(9,5);c.closePath();
              }else{
                c.moveTo(0,8);c.bezierCurveTo(-11,3,-6,-12,0,-7);c.bezierCurveTo(5,-13,11,2,0,8)
              }
              c.fill();line(0,maple?12:8,0,-5,'#fff3be',.75,a*.84)
            }
            c.restore()
          }
          break
        }
        case 'lanterns':{
          for(let i=0;i<(m?4:7);i++){
            const p=sample(i),u=(p.h+time*(.84+p.v*.32))%1;
            const dx=(p.x/W*2-1)*rx+17*sin(t*.65+p.a),dy=(1-2*u)*ry;
            const z=(.51+.61*p.z)*(1.2-u*.6),v=power*life(u)**.69;
            c.save();c.translate(dx,dy);c.scale(z,z);c.rotate(.14*sin(t*.76+p.a));
            halo(0,0,35,41,col,v*.82);
            c.globalCompositeOperation='source-over';c.globalAlpha=v;
            c.beginPath();c.moveTo(-8,-11);c.quadraticCurveTo(0,-16,8,-11);c.lineTo(6,9);c.lineTo(-6,9);c.closePath();
            c.fillStyle='#ef6823';c.fill();
            line(-6,8,6,8,'#ffae44',2.6,v);
            c.globalCompositeOperation='lighter';halo(0,3,12,19,'#ffe69d',v);
            line(0,5,1,1,'#ffffcc',3,v);
            c.restore()
          }
          break
        }
        case 'flame':{
          const wobble=.22*sin(5.12*t+j)+.17*sin(t*8.83);
          const a=power*(.84+.14*sin(t*7.8+j)),s=ry*(.8+.12*sin(6.1*t));
          halo(0,0,rx*2.3,ry*1.85,col,a*.64);
          c.globalAlpha=a;c.fillStyle=col;c.beginPath();c.moveTo(0,1);
          c.bezierCurveTo(-rx,0,rx*.15,-s*.56,wobble*rx,-s*.94);
          c.bezierCurveTo(rx*.2,-s*.53,rx,0,0,1);c.fill();
          halo(0,-s*.32,rx*.5,s*.63,tone.white,a);break
        }
        case 'pulse':{
          const a=(.5+.5*cos(phase*TAU)),v=power*a**2;
          halo(0,0,rx*(.81+.23*a),ry*(.81+.23*a),col,v);
          if(rx<95)star(0,0,Math.min(rx*.56,ry*.64),tone.white,v,.36*sin(phase*TAU));
          else for(let i=0;i<3;i++){
            const u=(phase+i/3)%1;
            oval(0,0,rx*(.41+.54*u),ry*(.41+.54*u),0,3.13+.32*i,5.69+.31*i,col,1.15,life(u)*power*.58)
          }
          break
        }
        case 'clock':{
          for(let i=0;i<24;i++){
            const a=i*TAU/24+time*TAU,px=cos(a)*rx,py=sin(a)*ry;
            const v=power*(.17+.73*(.5+.5*cos(a*3+t))**3);
            line(px,py,px*(i%3?.978:.94),py*(i%3?.978:.94),col,i%3?1.3:2.3,v);
            if(i%6===0)star(px,py,7,col,v,a);
          }
          oval(0,0,rx,ry,0,phase*TAU,phase*TAU+1.12,col,1.5,power*.8);break
        }
        case 'trail':
        case 'meteor':{
          const comet=what==='meteor',u=(phase%1)*(comet?3.5:1.27);
          if(u>=1)break;
          const dir=comet?-1:1,a=u*TAU;
          const dx=(2*u-1)*dir*rx,dy=comet?(2*u-1)*ry*.58:ry*.18*sin(a);
          const theta=comet?Math.atan2(ry*.58,-rx):0;
          const v=life(u)*power;
          streak(dx,dy,theta,Math.min(224,rx*.81),col,v,comet?2.24:1.9);
          if(!comet)halo(dx,dy,rx*.74,ry,col,v*.6);
          else for(let i=0;i<12;i++){
            let p=sample(i),s=p.h;
            halo(dx+rx*s*.34,dy-ry*s*.18+sin(t*7+p.a)*s*10,2+p.z*2,2+p.z*2,col,v*(1-s))
          }
          break
        }
        case 'firework':{
          const u=phase%1;
          if(u<.24){
            const k=u/.24;streak(0,ry*2.13*(1-k)**1.4,-PI/2,ry*.49,col,power*life(k)**.35,2.4);break
          }
          const a=(u-.24)/.76,R=1-(1-a)**3,n=m?27:43;
          halo(0,0,rx*(.25+R),ry*(.25+R),col,power*exp(-a*7));
          for(let i=0;i<n;i++){
            const p=sample(i),ang=i*TAU/n+p.h*.074,k=.5+p.v*.4;
            const vx=rx*cos(ang)*k,vy=ry*sin(ang)*k;
            let dx=vx*R,dy=vy*R+ry*.49*a*a;
            let v=power*(1-a**1.29)*(.65+.32*sin(t*9+p.a));
            let b=Math.max(0,a-.065),bR=1-(1-b)**3;
            line(vx*bR,vy*bR+ry*.49*b*b,dx,dy,col,1.2+1.7*p.z,v);
            halo(dx,dy,10,10,col,v*.88);if(i%3===0)star(dx,dy,4,tone.white,v);
          }
          break
        }
      }
      c.restore()
    }
  }

  // 浮世奇景。双向车道、远近比例和遮挡区间均以各幅原画标定。
  function passages(t, routes){
    for (const [shape,track,seconds,s0,s1,hue,count=1,opacity=.92,delay=0,hidden=[]] of routes){
      const [x0,y0,x1,y1,x2,y2,x3,y3]=track;
      const color=tone[hue]||hue;
      const at=u=>{
        const a=1-u,b=3*u*a,d=u*u*u,e=a*a*a;
        return [(e*x0+b*(a*x1+u*x2)+d*x3)*W*.001,(e*y0+b*(a*y1+u*y2)+d*y3)*H*.001];
      };
      const visibility=u=>{
        let v=clamp(Math.min(u,1-u)*9,0,1);
        for(const [a,b] of hidden)v*=clamp(Math.max(a-u,u-b)*100,0,1);
        return v*opacity;
      };
      for(let k=0;k<count;k++){
        const phase=t/seconds+delay+k/count;
        const q=phase-Math.floor(phase);
        const u=q*s0/(s1*(1-q)+q*s0),v=visibility(u);
        const scale=s0+(s1-s0)*u;
        const [x,y]=at(u),[nx,ny]=at(u+.002);
        const ang=Math.atan2(ny-y,nx-x),dir=nx>=x?1:-1;
        const winged=shape==='moth'||shape==='ray'||shape==='glider';
        const rhythm=t*(shape==='moth'?8.7:2.1)+k*2.57;
        if(shape==='motor'||shape==='skiff'||shape==='racer'){
          let lastX=x,lastY=y,prev=v;
          const N=m?8:15;
          for(let i=1;i<=N;i++){
            const p=q-i*.085/N;if(p<=0)break;
            const w=p*s0/(s1*(1-p)+p*s0),[hx,hy]=at(w);
            const strength=visibility(w),power=Math.min(strength,prev)*(1-i/N);
            if(shape==='skiff'){
              const delta=i*scale*1.2;
              for(const side of [-1,1]){
                const shift=side*delta;
                line(lastX,lastY+shift*.92,hx,hy+shift,color,1.3*scale,power*.76)
              }
            }else line(lastX,lastY,hx,hy,color,(.81+2.4*scale)*(1-i/N*.7),power*.84);
            lastX=hx;lastY=hy;prev=strength;
          }
        }
        if(v<.006)continue;
        c.save();c.translate(x,y);
        if(shape==='motor'||shape==='racer')c.rotate(ang);
        else{
          c.scale(dir,1);
          c.rotate(clamp(Math.atan2(ny-y,Math.abs(nx-x)),-.28,.28)*(winged?.82:.19));
        }
        c.scale(scale,scale);
        c.globalCompositeOperation='source-over';
        const body=(fill,path,a=1)=>{
          c.fillStyle=fill;c.globalAlpha=v*a;c.beginPath();path();c.closePath();c.fill()
        };
        const poly=(fill,xy,a=1)=>body(fill,()=>{
          c.moveTo(xy[0],xy[1]);
          for(let i=2;i<xy.length;i+=2)c.lineTo(xy[i],xy[i+1])
        },a);
        const ovalFill=(fill,xx,yy,rx,ry,a=1)=>body(fill,()=>c.ellipse(xx,yy,rx,ry,0,0,TAU),a);
        if(shape==='motor'||shape==='racer'){
          const wide=shape==='racer';
          ovalFill('#142236',-1,2,16,6,.64);
          for(const side of [-1,1]){
            const dy=side*5;
            line(-10,dy,-6,dy,'#102337',3,v);
            line(5,dy,9,dy,'#102337',3,v);
          }
          poly(color,[-14,-4,-9,-5.4,8,-4.8,15,-2.4,15,2.4,8,4.8,-9,5.4,-14,4]);
          poly('#132c42',[-8,-3.4,2,-3.9,6,-2,6,2,2,3.9,-8,3.4]);
          line(-2,-2.7,2,-2.8,'#dbffff',1.7,v*.79);
          if(wide){line(-12,-7,-12,7,'#293046',2.8,v);line(-11,-6,-11,6,color,1,v)}
          c.globalCompositeOperation='lighter';
          for(const side of [-1,1]){
            line(12,side*3,15,side*2,'#fffbea',1.75,v);
            line(-14,side*4,-11,side*4,'#fc4939',2,v);
          }
          halo(16,0,18,9,tone.white,v*.78);halo(-14,0,16,7,'#ff5a35',v*.84)
        }else if(shape==='skiff'){
          c.rotate(.036*sin(rhythm));
          poly('#17394f',[-23,-4,8,-4,25,-9,18,1,9,5,-17,4]);
          poly(color,[-22,-5,6,-6,26,-10,21,-6,-17,-1]);
          poly('#34617a',[-10,-6,-7,-14,4,-14,12,-6]);
          line(-9,-13,5,-13,'#fff6df',1.9,v);
          c.globalCompositeOperation='lighter';halo(-6,-9,8,6,tone.gold,v);
          line(-23,5,15,5,tone.white,2,v*.73)
        }else if(shape==='moth'){
          c.translate(0,5*sin(rhythm*.54));
          c.rotate(-.19+.14*cos(rhythm*.51));
          for(const side of [-1,1]){
            c.save();c.scale(1,side*(.15+.85*Math.abs(cos(rhythm))));
            body(color,()=>{c.moveTo(0,0);c.bezierCurveTo(15,-3,18,-23,8,-22);c.bezierCurveTo(-3,-22,-7,-13,-7,-5);c.quadraticCurveTo(-22,-16,-17,-3);c.quadraticCurveTo(-11,2,0,0)},.92);
            line(0,-1,9,-19,'#fff7e7',1.1,v*.93);
            ovalFill('#1d4060',6,-13,2.9,2.5,.67);
            ovalFill('#f6fcff',6,-13,1,1);
            c.restore()
          }
          line(-8,0,6,0,'#153b52',2.5,v);
          for(const side of [-1,1])line(5,0,11,side*3,tone.gold,1,v);
          c.globalCompositeOperation='lighter';halo(0,0,29,22,color,v*.47)
        }else if(shape==='medusa'){
          const pulse=.82+.16*cos(rhythm*1.36);
          c.translate(0,5*sin(rhythm*1.36));c.rotate(.12*sin(rhythm*.54));
          for(let i=-3;i<=3;i++){
            const sx=i*4,offset=rhythm-i*.57;
            bezier(sx,-1,sx+sin(offset)*13,13,sx-5,24+5*cos(offset),sx+sin(offset*.8)*12,38+7*sin(i*2+rhythm),color,.95,v*.63)
          }
          c.scale(pulse,1.76-pulse);
          body(color,()=>{c.moveTo(-20,1);c.bezierCurveTo(-19,-28,17,-28,20,1);c.bezierCurveTo(10,7,-8,6,-20,1)},.54);
          c.globalCompositeOperation='lighter';
          oval(0,0,19,4,0,0,TAU,tone.white,1.4,v*.74);
          oval(0,0,18,18,0,3.35,5.98,color,2.1,v*.8);
          halo(0,-7,23,14,color,v*.64)
        }else if(shape==='ray'){
          const f=sin(rhythm)*16;
          body(color,()=>{c.moveTo(15,0);c.quadraticCurveTo(12,-13,3,-12);c.lineTo(-24,-27+f);c.quadraticCurveTo(-11,-5,-15,0);c.quadraticCurveTo(-12,7,-24,20+f);c.quadraticCurveTo(10,10,15,0)},.87);
          bezier(-11,0,-28,6,-46,9*sin(rhythm),-55,6*cos(rhythm),color,1.7,v*.78);
          line(7,-5,10,-4,tone.white,1.6,v);line(7,4,10,3,tone.white,1.6,v)
        }else if(shape==='glider'){
          c.translate(0,4*sin(rhythm*.64));c.rotate(.12*sin(rhythm*.7));
          poly(color,[-25,-3,30,0,-20,6,-8,0]);
          poly('#ffe1a7',[8,-1,-16,-19,-8,-18,18,0]);
          poly('#603d52',[6,0,-19,13,-12,14,17,1]);
          poly(color,[-23,-1,-30,-9,-23,-8,-12,1]);
          line(-22,-2,22,0,tone.white,1.3,v);
          c.globalCompositeOperation='lighter';halo(-21,0,12,4,color,v*.63)
        }else if(shape==='airship'){
          c.translate(0,2.8*sin(rhythm*.51));
          poly('#654536',[-18,1,-30,-10,-28,0,-31,6]);
          ovalFill('#493947',0,0,25,9);
          ovalFill(color,0,-1.8,24,6.5,.92);
          line(-13,-6,11,-6,tone.white,1.6,v*.74);
          poly('#392e36',[-8,7,-7,14,6,14,10,7]);
          c.globalCompositeOperation='lighter';
          for(let i=-5;i<=5;i+=4)line(i,10,i+2,10,tone.gold,2.1,v);
          halo(0,10,14,5,tone.gold,v*.62)
        }else if(shape==='kite'){
          c.translate(0,8*sin(rhythm));c.rotate(.35*sin(rhythm*.87));
          const f=sin(rhythm)*10;
          bezier(0,17,-11,36,-33,26+f,-51,39+f,color,1.95,v);
          bezier(0,17,-15,34,-37,23-f,-61,48-f,tone.gold,1.25,v);
          poly(color,[-14,-3,0,-17,14,-3,0,21]);
          poly('#fbd49a',[0,-17,0,21,14,-3],.64);
          line(0,-17,0,21,'#763740',1,v)
        }
        c.restore();
      }
    }
  }

  // 在原画指定的水层中投射折射光，岩浆沿各个河道连贯流动。
  function seaFire(t,fx){
    for(const [x,y,dx,dy,width,hue,amount] of fx.shafts||[]){
      const X=x*W*.001,Y=y*H*.001,L=dx*W*.001,D=dy*H*.001,r=width*W*.001;
      const color=tone[hue]||hue;
      c.save();c.translate(X,Y);
      const grad=c.createLinearGradient(0,0,L,D);
      grad.addColorStop(0,color+'00');grad.addColorStop(.14,color+'bc');
      grad.addColorStop(.37,color+'99');grad.addColorStop(1,color+'00');
      c.fillStyle=grad;
      const n=m?6:9;
      for(let i=0;i<n;i++){
        const s=(i+.5)/n-.5;
        const a=.55*t+i*7.17,b=.82*t+i*2.53;
        const x0=r*(s+.051*sin(a)),x1=L+r*(s*2.1+.114*sin(b));
        const w=r*(.009+.071*(.5+.5*sin(a*.9+b))**2);
        c.globalAlpha=amount*(.21+.78*(.5+.5*cos(a))**2);
        c.beginPath();c.moveTo(x0-w,0);c.lineTo(x0+w,0);
        c.lineTo(x1+w*2.38,D);c.lineTo(x1-w*2.38,D);c.closePath();c.fill()
      }
      c.restore()
    }
    for(const [points,seconds,hue,size,alpha] of fx.currents||[]){
      const color=tone[hue]||hue;
      const count=points.length/2-1,phase=t/seconds;
      const get=(k,d)=>points[2*clamp(k,0,count)+d]*(d?H:W)*.001;
      const at=(i,u,d)=>{
        const a=get(i-1,d),b=get(i,d),c=get(i+1,d),e=get(i+2,d);
        return b+.5*u*(c-a+u*(2*a-5*b+4*c-e+u*(3*(b-c)+e-a)))
      };
      let prevX=get(0,0),prevY=get(0,1);
      const steps=m?5:9;
      for(let i=0;i<count;i++)for(let j=1;j<=steps;j++){
        const d=j/steps,p=(i+d)/count,X=at(i,d,0),Y=at(i,d,1);
        const v=life(p)**.45*alpha*(.16+.78*(.5+.5*cos((p-phase)*TAU*2))**3);
        const w=size*(.56+.44*sin(p*PI));
        line(prevX,prevY,X,Y,color,w,v*.58);
        line(prevX,prevY,X,Y,tone.white,w*.32,v*.87);
        if(j%3===0)halo(X,Y,w*3.2,w*1.7,color,v*.79);
        prevX=X;prevY=Y
      }
    }
    for(const [x0,y0,x1,y1,hue,period,strength] of fx.charge||[]){
      const time=t/period+seed%19*.057,phase=time%1;
      if(phase>.18)continue;
      const key=Math.floor(time),col=tone[hue]||hue;
      const power=strength*sin(phase*PI/.18)**2;
      const count=m?18:29;
      let px=x0*W*.001,py=y0*H*.001;
      for(let i=1;i<=count;i++){
        const p=i/count,s=sin(p*PI),seeded=sin(i*91.917+key*48.33);
        const X=(x0+(x1-x0)*p)*W*.001+s*(5*seeded+9*cos(key+p*19));
        const Y=(y0+(y1-y0)*p)*H*.001+s*(13*seeded+22*sin(key+p*13));
        line(px,py,X,Y,col,4.2,power*.42);line(px,py,X,Y,tone.white,1.51,power);
        if(i%4===1)halo(X,Y,43,22,col,power*.56);
        if(i%7===3)bezier(X,Y,X+26,Y+9,X+8,Y+29,X+42,Y+35,col,.97,power*.68);
        px=X;py=Y;
      }
    }
  }


  function air(t,style,col){
    if(neo?.waterFire)seaFire(t,neo.waterFire);
    if(neo?.passages)passages(t,neo.passages);
    if(neo?.journey)journey(t,neo.journey);
    if(neo?.detail)sceneDetail(t,neo.detail);
    objects(t,style);
    if(style==='quiet')return;
    switch(style){
      case 'birds':case 'glider':case 'crane':flock(t,style);break;
      case 'flurry':case 'gale':case 'firesky':showers(t,style,col);break;
      case 'lantern':case 'goldpaper':lanterns(t,style==='goldpaper');break;
      case 'kite':case 'daykite':kites(t,style);break;
      case 'fireworks':pyrotechnics(t);break;
      case 'gust':case 'petals':winds(t,style,col);break;
      case 'glowfly':case 'forest':case 'butterfly':airborne(t,style,col);break;
      case 'shoal':fish(t);break;
      case 'reef':case 'bubble':case 'azure':case 'tides':case 'river':case 'shore':tide(t,col,style);break;
      case 'citytrail':case 'flyby':case 'silverrail':transit(t,style,col);break;
      case 'comets':case 'astral':case 'starlight':astral(t,style,col);break;
      case 'gear':if(!neo?.dial&&!neo?.orbits?.length)gears(t,col,false);break;
      case 'echo':gears(t,col,true);break;
      case 'rain':case 'neon':case 'storm':rainlight(t,style);break;
      default:shine(t,style,col)
    }
  }

  // 初见大厅 · 星轨、天灯和水面共用画卷坐标，海面反射随灯移动。
  // 粒子轨迹由时间解析求值，停在后台时不补帧、不生成临时节点。
  function moonTide(t,quality){
    const rich=quality>=2;
    const cx=351,cy=128,tilt=-.36,ct=cos(tilt),st=sin(tilt);
    if(clip.l<cx+190&&clip.t<cy+92){
      const breath=wave(t,5.6);
      halo(cx,cy,183,177,tone.gold,.12+.14*breath);
      for(let j=0;j<2;j++){
        const a=t*(j?-.42:.56)+(j?1.27:3.67);
        const rx=j?123:152,ry=j?15:22,col=j?tone.rose:tone.aqua;
        const x=cx+ct*rx*cos(a)-st*ry*sin(a),y=cy+st*rx*cos(a)+ct*ry*sin(a);
        // Rings wrap behind the moon on their far side.
        const light=clamp((Math.abs(cos(a))-.39)*4+Math.max(0,sin(a))*1.5,0,1);
        if(!light)continue;
        const u=j?a:a-.54,v=j?a+.54:a;
        oval(cx,cy,rx,ry,tilt,u,v,col,4,.29*light);
        oval(cx,cy,rx,ry,tilt,u,v,tone.white,1.15,.92*light);
        halo(x,y,27,27,col,.78*light);
        star(x,y,6+3*breath,tone.white,light,t*.2)
      }
    }
    const span=clip.r-clip.l;
    // One intermittent shower above the rooftops. Place it inside the visible sky in portrait too.
    const u=(t+1.05)%8.9;
    if(u<2.22)for(let j=0;j<(rich?3:1);j++){
      const f=(u-j*.31)/1.6;
      if(f<0||f>1)continue;
      const x=clip.r-span*(.21+.55*f+.055*j),y=clip.t+39+f*span*.128+j*21;
      streak(x,y,PI-.229,Math.min(184,span*.17),j===1?tone.gold:tone.ice,life(f)*.91,j?.98:1.9)
    }
    if(quality<1)return;
    const count=rich?(m?4:7):3;
    for(let i=0;i<count;i++){
      const a=specks[i],f=(i/count+t/(17+6*a.v)+.32)%1;
      const x=clip.l+span*(.055+.89*((i*.618+.17)%1))+17*sin(t*.54+a.a)+pX*12;
      const y=638-500*f+6*sin(t*.92+i),z=(1.05+a.z*.72)*(1-.52*f);
      const k=life(f)*(.86+.13*sin(5*t+i));
      halo(x,y,z*29,z*37,tone.sun,.8*k);
      c.save();c.translate(x,y);c.rotate(.14*sin(.8*t+a.a));c.scale(z,z);
      c.globalAlpha=k;c.fillStyle='#ff9748';c.beginPath();
      c.moveTo(-3.1,4);c.lineTo(-5.4,-4);c.quadraticCurveTo(-5,-9,0,-8);
      c.quadraticCurveTo(5,-9,5.4,-4);c.lineTo(3.1,4);c.closePath();c.fill();
      halo(0,2,7,10,'#fffba2',k);line(-2.8,4,2.8,4,tone.white,1.7,k);
      line(0,5,0,8,tone.sun,1,.78*k);c.restore();
      // Short broken reflections, with less light from lanterns high in the sky.
      if(x>348&&x<1442&&clip.b>688){
        const bottom=688+64*a.v;
        halo(x,bottom,13,89,tone.sun,.36*k);
        for(let j=0;j<6;j++){
          const w=t*(1.2+a.v)+i+j*5.3;
          const xx=x+sin(w)*6,yy=bottom+8*j+cos(w)*2,dx=4+6*wave(w,6);
          line(xx-dx,yy,xx+dx,yy,tone.gold,1.4,k*.6*(1-j*.105))
        }
      }
    }
    if(clip.b>680){
      for(let i=0;i<(rich?5:2);i++){
        const a=specks[i+9],p=(t*.32+a.v)%1;
        const x=clip.l+span*(.12+.76*a.h),y=698+121*a.z,col=i%2?tone.gold:tone.ice;
        halo(x,y,23+39*p,4,col,.41*life(p));
        oval(x,y,8+49*p,1+5*p,0,.27,PI-.27,col,1.1,.58*life(p));
        if(p<.34)star(x,y,6,col,1-p/.34)
      }
    }
    // Petals catch light as they turn in the wind. Two depths respond differently to the pointer.
    for(let i=0;i<(rich?m?7:13:4);i++){
      const s=specks[22+i],z=1+s.z*1.45,f=(t*(.054+.027*s.z)+s.h)%1;
      const x=clip.l-36+(span+72)*((s.v+f*.42)%1)+sin(t*.94+s.a)*23+pX*z*17;
      const y=clip.t-26+(clip.b-clip.t+52)*f+sin(t*.7+s.a)*14+pY*z*8;
      if(x<clip.l-12||x>clip.r+12)continue;
      const a=life(f)*(.49+.38*s.z);
      c.save();c.translate(x,y);c.rotate(t*.72+s.a+sin(t*1.34+s.a)*.88);
      c.scale(z,z*(.18+.82*Math.abs(cos(t*1.65+s.a))));
      c.fillStyle=i%4?'#ff94bc':'#ffdc91';c.globalAlpha=a;
      c.beginPath();c.moveTo(-5,0);c.quadraticCurveTo(0,-5,4.5,-1.2);c.lineTo(3.2,0);
      c.lineTo(4.7,.4);c.quadraticCurveTo(0,4.8,-5,0);c.fill();
      line(-3,0,2,-.9,tone.white,.68,.81*a);c.restore()
    }
  }

  // 云海奇谭。用同一帧时钟，坐标按 418 × 235 的画稿记录，所有光源都固定在原画上。
  function cloudSong(t,plan){
    c.save();c.scale(W/418,H/235);
    const dim=m||window.Motion136?.tier?.()===0;
    const white='#fff8df',sea='#99faff',gold='#ffb14c',mist='#dcefff';
    const fract=n=>n-Math.floor(n),pulse=(v,period)=>.5+.5*sin(v*TAU/period);
    const add=()=>c.globalCompositeOperation='lighter',over=()=>c.globalCompositeOperation='source-over';
    function ellipse(x,y,rx,ry,a,color,alpha){
      if(rx<=0||ry<=0||alpha<.005)return;
      c.beginPath();c.ellipse(x,y,rx,ry,a,0,TAU);c.fillStyle=color;c.globalAlpha=alpha;c.fill()
    }
    // Local falling water: curved lip, gravity, spray and horizontal mist at the lower ledge.
    for(const [x,y,h,w,dx=0,r=1,color=sea] of plan.fall||[]){
      if((x+w+Math.abs(dx)+16)*4<clip.l||(x-w-Math.abs(dx)-16)*4>clip.r)continue;
      const count=Math.min(dim?23:40,Math.ceil(w*1.45)+6);
      for(let i=0;i<count;i++){
        const a=specks[i],u=fract(a.h+t*(.62+a.v*.29)*Math.sqrt(70/h)),v=.28*u+.72*u*u;
        const band=(a.x/W-.5)*w,cur=x+band*(.83+.26*v)+dx*(1-(1-v)**3)+.68*sin(7*u+a.a),z=y+h*v;
        const len=Math.min(h*(1-v),h*(.025+.12*u)*a.v);
        line(cur,z,cur+dx*3*(1-v)**2*len/h,z+len,color,.28+.56*a.z,r*(.34+.36*a.z)*life(u));
        if(i%4===0)ellipse(cur,z,.42,.81,0,white,.72*r*life(u))
      }
      for(let j=0;j<4;j++){
        const a=glints[j],q=fract(t*.44+j*.29);
        halo(x+dx+w*(a.z-.5)+q*4,y+h-3*q,w*(.5+q)+3,2+7*q,color,r*.19*life(q))
      }
    }
    // Expanding wave fronts and a changing highlight on the waterline.
    for(const [x,y,rx,ry,color=mist] of plan.pool||[]){
      for(let i=0;i<(dim?13:24);i++){
        const d=specks[i+9],k=pulse(t+d.a,1.6+2*d.z),v=(d.h-.5)*1.8;
        const u=x+rx*(d.x/W-.5)*1.75+sin(t*1.1+d.a)*1.9,Y=y+v*ry,w=rx*(.04+.13*d.z)*(.5+k*.5);
        line(u-w,Y,u+w,Y+.36*cos(d.a+t),color,.27+d.z*.32,.78*k*k)
      }
      for(let j=0;j<3;j++){
        const f=fract(t*.52+j/3);
        c.strokeStyle=color;c.lineWidth=.51-.24*f;c.globalAlpha=.74*life(f);
        c.beginPath();c.ellipse(x,y,.2+rx*.7*f,.18+ry*.92*f,0,.23+j*2.1,5.8+j*2.1);c.stroke()
      }
    }
    for(const [x,y,h,lean,color=mist] of plan.smoke||[]){
      for(let j=0;j<14;j++){
        const v=fract(j/14+t*.25),r=1.2+v*7.2;
        halo(x+lean*v+sin(8*v-t*2.1)*r*.72,y-v*h,r,1.3*r,color,.19*life(v**.55))
      }
    }
    for(const [x,y,w,h,col=mist] of plan.cloud||[]){
      for(let i=0;i<5;i++){
        const v=fract(t*(.042+.004*i)+i*.2);
        halo(x+w*(v-.5),y+h*.36*sin(i*10+t*.64),w*.48,h*(.53+v),col,.14*life(v))
      }
    }
    // Each stream of highlights follows a cubic path on the ship, whale, bridge, or river.
    for(const [x0,y0,x1,y1,x2,y2,x3,y3,color=sea,cycle=4,size=1] of plan.track||[]){
      let X,Y;
      for(let j=0;j<16;j++){
        const v=fract(t/cycle+.31+x0*.01-j*.008),s=1-v;
        const x=s*s*s*x0+3*s*s*v*x1+3*s*v*v*x2+v*v*v*x3,y=s*s*s*y0+3*s*s*v*y1+3*s*v*v*y2+v*v*v*y3;
        if(j&&v<.991)line(x,y,X,Y,color,size*(.79-j*.036),(.82-j*.05)*life(v));
        if(!j){halo(x,y,5*size,5*size,color,.75*life(v));star(x,y,size*1.9,color,.94*life(v),t*.2)}
        X=x;Y=y
      }
    }
    for(const [x,y,r,col=gold,period=3,ratio=1] of plan.glow||[]){
      const v=pulse(t+x*.105,period);
      halo(x,y,r*(.8+.3*v),r*ratio,col,.15+.44*v);
      star(x,y,Math.min(r*.32,5),col,.95*v**4,.25*t)
    }
    for(const [x,y,rx,ry,angle,period,col=gold] of plan.arc||[]){
      for(let j=0;j<2;j++){
        const a=TAU*t/period+j*PI,s=cos(a)*rx,d=sin(a)*ry;
        c.beginPath();c.ellipse(x,y,rx,ry,angle,a-.78,a);c.globalAlpha=.55;c.lineWidth=.59;c.strokeStyle=col;c.stroke();
        star(x+s*cos(angle)-d*sin(angle),y+d*cos(angle)+s*sin(angle),2.3,col,.97,a)
      }
    }
    // Vertical light curtains, masked to the patch of open sky indicated for this painting.
    for(const [x,y,w,h,col=sea] of plan.aurora||[]){
      const k=dim?36:59;
      for(let i=0;i<k;i++){
        const v=i/k,offset=sin(t*.7+v*7)*.11+sin(t*.96+v*15)*.04;
        const low=y+h*(.2+.53*cos(v*3.18+.4)+offset);
        halo(x+v*w,low-h*.21,w/k*2,h*(.58+.16*sin(20*v+t)),col,.24*life(v)*(.7+.3*cos(25*v-t*1.4)))
      }
    }
    for(const [x,y,dx,h,w,col=white] of plan.beam||[]){
      for(let i=0;i<3;i++){
        const a=dx+(i-1)*w*.55+sin(t*.58+i)*w*.32;
        c.save();c.translate(x+a*.52,y+h*.52);c.rotate(-Math.atan2(a,h));
        halo(0,0,w*(i===1?.74:.29),Math.hypot(a,h)*.69,col,.085+.11*pulse(t+i,5.4));c.restore()
      }
    }
    // Refraction, rising bubbles, eddies and tiny sparks in the foreground.
    for(const [kind,x,y,w,h,col=white,n=22] of plan.air||[]){
      const petals=kind==='petal'||kind==='leaf',rain=kind==='rain',snow=kind==='snow',bubbles=kind==='bubble';
      const down=petals||rain||snow,wind=rain?-25:petals?19:snow?8:0;
      if(petals||snow)over();
      for(let i=0;i<(dim?n*.7:n);i++){
        const q=specks[i],f=fract(t*(rain?1.14:petals?.14:snow?.21:.18)*(.65+.55*q.v)+q.h);
        const u=x+w*q.x/W+wind*(f-.5)+(rain?0:(2+q.z*5)*sin(6*f+q.a+t*.65)),v=y+h*(down?f:1-f);
        if(u<clip.l/4-8||u>clip.r/4+8)continue;
        const alpha=life(f),s=.52+q.z*1.46;
        if(rain)line(u,v,u+wind*.044,v+h*.044,col,.14+q.z*.29,.55*alpha);
        else if(petals){
          c.save();c.translate(u,v);c.rotate(t*(1.3+q.z)+q.a);
          const z=1.42*s,p=.3+Math.abs(sin(t*2.6+q.a));c.scale(z,z*p);c.fillStyle=col;c.globalAlpha=.92*alpha;
          c.beginPath();c.moveTo(-1,0);c.quadraticCurveTo(-.2,-1.05,1,-.24);c.quadraticCurveTo(.51,.86,-1,0);c.fill();
          line(-.92,0,.72,-.11,white,.092,.7*alpha);c.restore()
        }else if(bubbles){
          c.beginPath();c.ellipse(u,v,s,s*1.06,0,.64,5.7);c.strokeStyle=col;c.lineWidth=.23;c.globalAlpha=.57*alpha;c.stroke();
          ellipse(u-s*.46,v-s*.54,.23,.34,.5,white,alpha)
        }else if(snow)ellipse(u,v,s*.5,s*.56,0,col,.82*alpha);
        else{const k=alpha*pulse(t+q.a,1.4+q.v*1.7);halo(u,v,s*3,s*3,col,k*.62);ellipse(u,v,s*.42,s*.51,0,col,k)}
      }
      add()
    }
    for(const [kind,x0,y0,dx,dy,cycle,count,scale,col] of plan.cross||[]){
      // Independently articulated wingbeats or tails, with slight offsets in a flock.
      over();
      for(let j=0;j<count;j++){
        const a=glints[j],v=fract(t/cycle+.31-j*.052),x=x0+v*dx,y=y0+dy*v+sin(v*6.28)*5+(j?8*sin(j*8.9):0);
        const z=scale*(.61+.44*a.z),u=sin(t*(kind==='fish'?6.7:4.7)+j*1.36);
        c.save();c.translate(x,y);c.rotate(Math.atan2(dy+cos(v*6.28)*31,dx));c.scale(z,dx<0?-z:z);
        c.fillStyle=col;c.globalAlpha=.94*Math.min(1,life(v)*3);
        if(kind==='fish'){
          c.beginPath();c.moveTo(2,0);c.quadraticCurveTo(.75,-1.25,-1.95,u*.38);c.quadraticCurveTo(.5,1.09,2,0);c.fill();
          c.beginPath();c.moveTo(-1.67,.33*u);c.lineTo(-3.1,u*.7-1);c.lineTo(-3.1,u*.7+1);c.fill()
        }else{
          for(let side=-1;side<=1;side+=2){
            const rise=u*3.6+side*.67;
            c.beginPath();c.moveTo(.9,0);c.quadraticCurveTo(-.47,rise*.75-1.68,-3.3+side*1.7,rise);c.quadraticCurveTo(-.7,rise*.72,-.58,.51);c.fill()
          }
          c.beginPath();c.ellipse(.09,0,1.6,.38,0,0,TAU);c.fill()
        }
        c.restore()
      }
      add()
    }
    // 局部波光与倒影。光斑跟随船尾、窗灯和月光所在的水面。
    for(const [x,y,w,h,col=mist,intensity=1] of plan.shimmer||[]){
      if((x+w)*4<clip.l||(x-w)*4>clip.r)continue;
      const n=dim?22:38;
      for(let i=0;i<n;i++){
        const a=specks[i+12],v=fract(a.z+t*(.083+.05*a.v)),q=(v-.5)*2;
        const u=(a.h-.5)*1.8,xx=x+u*w*(.58+.46*v)+sin(t*1.36+a.a+q*4)*2.1;
        const yy=y+q*h+.7*cos(t*2.4+u*6+a.a),r=(.11+.89*life(v))*pulse(t+a.a,1.3+a.v*.75);
        const len=(.44+v)*Math.min(w*(.026+.065*a.z),7.4);
        if(i%3===0)halo(xx,yy,len*2.8,1.6,col,r*.41*intensity);
        line(xx-len,yy,xx+len,yy+cos(t+a.a)*.23,col,.28+.71*v,r*.91*intensity)
      }
    }
    // 风推浪线沿斜向岸滩推进，泡沫在浪头过后渐散。
    for(const [x,y,dx,dy,drift,col=mist] of plan.surf||[]){
      const angle=Math.atan2(dy,dx),len=Math.hypot(dx,dy);
      c.save();c.translate(x,y);c.rotate(angle);
      for(let j=0;j<3;j++){
        const v=fract(t*.239+j/3),phase=v*TAU;
        for(let i=0;i<(dim?18:31);i++){
          const a=specks[i],u=fract(a.h+.031*sin(t*.75+a.a)),p=u*len;
          const q=(v-.5)*drift+sin(phase-u*7)*1.45+cos(phase*2+u*13)*.81;
          const s=life(u)*life(v),r=.8+a.v*2;
          line(p-r,q,p+r,q-.54*cos(u*7-phase),col,.32+.38*a.z,s*.85);
          if(i%2===1)ellipse(p,q-a.z*2+.6,r*.44,.5,0,col,s*.81)
        }
      }
      c.restore()
    }
    for(const [x,y,w,h,col=white,velocity=1] of plan.drift||[]){
      for(let i=0;i<(dim?18:30);i++){
        const a=specks[i+21],u=fract(a.h+t*velocity*(.22+a.v*.14));
        const yy=y+(a.y/H-.5)*h+2.4*sin(7*u+a.a+t*.72),xx=x+w*u;
        const strength=life(u)*(.3+.52*a.z);
        line(xx,yy,xx-w*.048,yy-.73*cos(7*u+a.a+t*.72),col,.17+.4*a.z,strength);
        if(i%3===1)halo(xx,yy,3,.8,col,strength*.68)
      }
    }
    // 远空星痕与不同时刻的微光。
    for(const [x,y,dx,dy,col=mist,period=5.6] of plan.meteor||[]){
      const u=fract((t+1.8)/period)*period/1.43;
      if(u<1){
        const r=u*(.73+.27*u),a=Math.atan2(dy,dx),k=life(u);
        streak(x+r*dx,y+r*dy,a,Math.hypot(dx,dy)*.22,col,k,.63);
        halo(x+r*dx,y+r*dy,6,6,col,k*.73)
      }
    }
    for(const [x,y,w,h,col=mist] of plan.glint||[]){
      for(let i=0;i<(dim?18:30);i++){
        const g=glints[i],u=x+g.x/W*w,v=y+g.y/H*h;
        const k=pulse(t+g.a,1.82+g.z*3.8);
        if(k>.5)star(u,v,.35+g.z*1.13,col,.87*k**5,.18*t+.25*g.z,1.55)
      }
    }
    // 旋转菲涅耳灯，近处透镜和远端光带随扫角一同变亮。
    for(const [x,y,len,dy=0,period=7,col=white] of plan.beacon||[]){
      const a=t*TAU/period,face=.5+.5*sin(a),endX=len*cos(a),endY=dy+(face-.5)*10;
      const tilt=Math.atan2(endY,endX),distance=Math.max(2,Math.hypot(endX,endY));
      c.save();c.translate(x,y);c.rotate(tilt);
      const grad=c.createLinearGradient(0,0,distance,0);
      grad.addColorStop(0,col+'f0');grad.addColorStop(.56,col+'5a');grad.addColorStop(1,col+'00');
      c.fillStyle=grad;c.globalAlpha=.09+.40*face;
      c.beginPath();c.moveTo(0,-1);c.lineTo(distance,-distance*.073);c.lineTo(distance,distance*.073);c.lineTo(0,1);c.fill();
      line(0,0,distance*.67,0,col,.38,.22*face);c.restore();
      halo(x,y,11+19*face**8,9+9*face**8,col,.47+.5*face);
      star(x,y,1.8+3.1*face**9,col,.85,t*.3,1.25)
    }
    // 火花从篝火向上升腾。
    for(const [x,y,h,w,col=gold] of plan.fire||[]){
      const flicker=.64+.13*sin(t*11.4)+.18*sin(t*8.3+x);
      halo(x,y,w*2.4,h*.46,col,flicker*.85);
      for(let i=0;i<(dim?9:16);i++){
        const p=specks[i+6],u=fract(t*(.47+p.v*.38)+p.h);
        const xx=x+w*((p.x/W-.5)*1.4+.46*u*sin(10*u+p.a)),yy=y-u*h;
        line(xx,yy,xx+.24,yy+1.8*(1-u),col,.28+p.z*.56,life(u)**.74)
      }
    }
    for(const [x,y,w,h,col='#ffdd77',speed=1] of plan.fly||[]){
      over();
      for(let i=0;i<(dim?5:8);i++){
        const a=specks[i+17],f=fract(a.h+t*.064*speed);
        const xx=x+f*w,yy=y+(a.y/H-.5)*h+sin(9*f+t*1.8+a.a)*3.5;
        const r=.65+1.3*a.z,flap=.16+.84*Math.abs(sin(11*t+a.a));
        c.save();c.translate(xx,yy);c.rotate(.40*sin(t*3+a.a));c.scale(r,r);
        for(let z of [-1,1]){
          ellipse(z*flap,-.33,flap,.75,z*-.55,col,life(f)*.91);
          ellipse(z*flap*.6,.57,.59*flap,.48,z*.58,col,life(f)*.93)
        }
        line(0,-.74,0,1,'#493238',.22,.8*life(f));c.restore()
      }
      add()
    }
    for(const [x,y,w,h,col='#ffb164'] of plan.lantern||[]){
      for(let i=0;i<9;i++){
        const a=glints[i+6],u=fract(t*(.061+a.z*.048)+a.x/W);
        const xx=x+(a.y/H-.5)*w+4*sin(t+u*5+a.a),yy=y-u*h;
        const r=.77+a.z*1.66,k=life(u)**.65;
        halo(xx,yy,r*4,r*5,col,.69*k);over();
        c.save();c.translate(xx,yy);c.rotate(.17*sin(t*2+a.a));
        c.globalAlpha=.88*k;c.fillStyle=col;c.beginPath();c.moveTo(-r,-r*1.3);
        c.quadraticCurveTo(0,-r*1.7,r,-r*1.3);c.lineTo(.78*r,r*1.22);
        c.lineTo(-.78*r,r*1.22);c.fill();c.restore();add();
        ellipse(xx,yy+.54*r,.63*r,.58*r,0,'#fff4a1',k)
      }
    }
    // 烟花散开后受重力回落，亮度只影响局部天空。
    for(const [x,y,r,col=gold,delay=0] of plan.bloom||[]){
      const f=fract((t+delay+.85)/4.5);
      if(f<.17){
        const q=(1-f/.17)**1.5;
        line(x,y+r*1.85*q,x,y+r*1.85*q+4,col,.68,.84);
        halo(x,y+r*1.85*q,3,5,col,.74)
      }else if(f<.75){
        const q=(f-.17)/.58,d=1-(1-q)**2.9,k=(1-q)**1.25,n=dim?22:39;
        halo(x,y,r*.91,r*.91,col,k*.2);
        for(let i=0;i<n;i++){
          const a=i*2.399+delay,R=r*(.47+.56*glints[i].z);
          const xx=x+cos(a)*R*d,yy=y+sin(a)*R*d+r*.51*q*q;
          line(xx,yy,xx-cos(a)*r*.081*k,yy-sin(a)*r*.081*k-q*1.62,col,.63,k);
          halo(xx,yy,2.1,2.1,col,k*(.68+.27*sin(t*12+i)))
        }
      }
    }
    for(const [x,y,w,h,col='#a4cdff'] of plan.storm||[]){
      const a=fract((t+1.2)/7),k=Math.exp(-(((a-.42)*37)**2));
      if(k>.012){
        halo(x,y,w,h,col,.37*k);
        let X=x,Y=y;
        for(let j=0;j<7;j++){
          const u=x+w*.17*(specks[j].h-.5),v=y+h*(j+1)/8;
          line(X,Y,u,v,col,.37,k*.68);X=u;Y=v
        }
      }
    }

    // 车灯和成排窗格按同一条轨道先后掠过，入弯时每节车厢都有各自的切线。
    for(const [x0,y0,x1,y1,x2,y2,x3,y3,col=mist,period=8,length=1] of plan.rail||[]){
      const phase=fract(t/period)*1.46;
      for(let i=0;i<17;i++){
        const u=phase-(i+.52*Math.floor(i/4))*.0157*length;
        if(u<=0||u>=1)continue;
        const v=1-u,p=v*v*v,q=3*u*v*v,r=3*u*u*v,s=u*u*u;
        const X=x0*p+x1*q+x2*r+x3*s,Y=y0*p+y1*q+y2*r+y3*s;
        const ax=(x1-x0)*v*v+(x2-x1)*2*u*v+(x3-x2)*u*u;
        const ay=(y1-y0)*v*v+(y2-y1)*2*u*v+(y3-y2)*u*u;
        const k=Math.min(1,9*u,9*v),lum=i===0?1:i===16?.86:.57+.2*sin(i*7);
        const lamp=i===0?'#fff9df':i===16?'#ff493a':col;
        const reach=(i ? .022 : .048)*length;
        line(X-ax*reach,Y-ay*reach,X+ax*reach,Y+ay*reach,lamp,i?1.03:1.5,k*lum);
        if(i%4===0||!dim)halo(X,Y,i===0?9:4,i===0?5:2,lamp,k*lum*.7)
      }
    }
    // 钟面上逐秒前进的细金针，逆向延伸到配重，再点亮经过的刻度。
    for(const [x,y,rx,ry,tilt,period,col=gold] of plan.dial||[]){
      const s=t*60/period,step=Math.floor(s),a=Math.min(1,fract(s)*2.8);
      const angle=(step+a*a*(3-2*a))*TAU/60-TAU*.25;
      c.save();c.translate(x,y);c.rotate(tilt);
      const X=cos(angle)*rx,Y=sin(angle)*ry;
      line(-.22*X,-.22*Y,.9*X,.9*Y,col,.58,.84);
      ellipse(0,0,1.38,1.38,0,col,.88);halo(.9*X,.9*Y,5,5,col,.76);
      for(let i=0;i<9;i++){
        const at=angle-i*TAU/60,xx=cos(at)*rx,yy=sin(at)*ry;
        line(xx*.93,yy*.93,xx,yy,col,.78,(1-i/9)**1.45)
      }
      star(X*.87,Y*.87,1.7,col,.83,t*.37,1.2);
      c.restore()
    }
    // 环形灯带分成两列柔和追光，远近透视由每个场景的椭圆长短轴指定。
    for(const [x,y,rx,ry,tilt,period,col=gold,count=24] of plan.chase||[]){
      c.save();c.translate(x,y);c.rotate(tilt);
      for(let i=0;i<count;i++){
        const angle=TAU*i/count,X=cos(angle)*rx,Y=sin(angle)*ry;
        const k=.1+.86*(.5+.5*cos(angle*2-TAU*t/period))**4;
        ellipse(X,Y,.55+k*.61,.55+k*.61,0,col,k);
        if(k>.29)halo(X,Y,6.4*k+1,6.4*k+1,col,k*.86)
      }
      c.restore()
    }
    // 水面上的雨点一圈圈扩散，与近景的雨线分开绘制。
    for(const [x,y,w,h,col=mist,n=16] of plan.drops||[]){
      for(let i=0;i<(dim?Math.ceil(n*.66):n);i++){
        const a=specks[i+14],u=fract(t*(.69+a.z*.74)+a.h),lifeNo=Math.floor(t*(.69+a.z*.74)+a.h);
        const X=x+fract(a.x/W+lifeNo*.385)*w,Y=y+fract(a.y/H+lifeNo*.627)*h;
        const z=.53+.7*a.v,R=.33+u*7*z;
        c.globalAlpha=.58*(1-u)**1.5;c.strokeStyle=col;c.lineWidth=.48;
        c.beginPath();c.ellipse(X,Y,R,R*.27,0,0,TAU);c.stroke();
        if(u<.25)line(X,Y,X+.3,Y-1.7*sin(u*4*3.14159),col,.5,.75-u*2)
      }
    }
    // 枫叶绕枝下落。叶片翻转时露出较浅的背面，叶柄随姿态转向。
    for(const [x,y,w,h,col='#ed4f23',n=14] of plan.maple||[]){
      over();
      for(let i=0;i<(dim?Math.ceil(n*.69):n);i++){
        const a=specks[i+7],u=fract(a.z+t*(.069+.049*a.v));
        const scale=.91+a.h*2.09,tilt=a.a+t*1.5,turn=cos(tilt);
        const xx=x+w*fract(a.x/W+.18*u)+sin(u*9+a.a)*15,yy=y+h*u+sin(tilt*1.17)*3;
        c.save();c.translate(xx,yy);c.rotate(tilt*.57+.57*sin(tilt*1.4));
        c.scale(scale*(.16+.84*Math.abs(turn)),scale);
        c.globalAlpha=life(u)**.57*.94;c.fillStyle=turn>0?col:'#fb963c';
        c.beginPath();c.moveTo(0,.46);c.lineTo(-.8,.67);c.lineTo(-.66,.33);c.lineTo(-1.26,-.09);
        c.lineTo(-.67,-.14);c.lineTo(-.9,-.85);c.lineTo(-.36,-.52);c.lineTo(0,-1.38);
        c.lineTo(.34,-.45);c.lineTo(.87,-.94);c.lineTo(.68,-.23);c.lineTo(1.21,-.07);
        c.lineTo(.63,.3);c.lineTo(.81,.65);c.closePath();c.fill();
        line(0,-.48,.12,1.17,'#733624',.125,life(u)*.77);c.restore()
      }
      add()
    }
    // 喷泉的水珠先向外抛射，再落回水面。不同喷头错开起落。
    for(const [x,y,height,spread,col=mist,period=5.6] of plan.jet||[]){
      const r=.82+.18*sin((t/period+x*.015)*TAU),n=dim?30:52;
      for(let i=0;i<n;i++){
        const a=specks[i],arm=((i%7)-3)/3;
        const h=height*r*(.94-.36*Math.abs(arm)+.12*a.z);
        const s=spread*(arm+(a.z-.5)*.12),u=fract(a.h+t*(.79+.07*a.v)*Math.sqrt(36/h));
        const X=x+u*s,Y=y-4*h*u*(1-u),opacity=(.44+.5*a.h)*(.69+.31*life(u));
        const dt=.029-.021*u,v=Math.max(0,u-dt);
        line(X,Y,x+s*v,y-4*h*v*(1-v),col,.31+.48*a.z,opacity);
        if(i%4===0)halo(X,Y,1.43,2.5,col,.77*opacity)
      }
      halo(x,y-1,spread*.34,3,col,r*.65)
    }

    // 单只凤蝶会朝着路径转向。前后翅错拍并带有透光的翅脉。
    for(const [x0,y0,x1,y1,x2,y2,x3,y3,col,period,span] of plan.swallowtail||[]){
      const f=fract(t/period+.14+fract(x0*.019)),u=f*.88+.12*(.5-.5*cos(f*Math.PI)),v=1-u;
      const x=v*v*v*x0+3*v*v*u*x1+3*v*u*u*x2+u*u*u*x3;
      const y=v*v*v*y0+3*v*v*u*y1+3*v*u*u*y2+u*u*u*y3;
      const dx=v*v*(x1-x0)+2*v*u*(x2-x1)+u*u*(x3-x2);
      const dy=v*v*(y1-y0)+2*v*u*(y2-y1)+u*u*(y3-y2);
      const phase=t*17.2+1.2*sin(t*3.7)+x0,flap=.16+.84*(.5+.5*sin(phase));
      const fade=Math.min(1,8*life(f)),r=span*(.78+.22*sin(u*3.14));
      if((x+span+7)*4<clip.l||(x-span-7)*4>clip.r||fade<.01)continue;
      c.save();c.translate(x+sin(t*2.2)*2.6,y+sin(t*4.1+u*6)*2.8);
      c.rotate(Math.atan2(dy,dx)+TAU*.25+.16*sin(t*3.2));
      halo(0,0,r*2.6,r*1.45,col,.31*fade);over();
      c.scale(r,r);
      const dark='#162442',light='#ffffd5';
      for(let side=-1;side<=1;side+=2){
        c.save();c.scale(side*(flap+.06*side*cos(t*2)),1);
        c.globalAlpha=.96*fade;c.fillStyle=dark;
        c.beginPath();c.moveTo(0,0);c.bezierCurveTo(.17,-.55,.77,-.94,1,-.82);
        c.quadraticCurveTo(1.07,-.18,.63,.07);
        c.bezierCurveTo(.84,.29,.65,.58,.47,.51);c.lineTo(.41,.76);
        c.lineTo(.33,.53);c.quadraticCurveTo(.12,.53,0,0);c.fill();
        c.fillStyle=col;c.globalAlpha=fade*(.72+.26*flap);
        c.beginPath();c.moveTo(.05,0);c.quadraticCurveTo(.32,-.59,.87,-.72);
        c.quadraticCurveTo(.83,-.16,.53,.015);c.closePath();c.fill();
        ellipse(.345,.22,.29,.18,.62,col,fade*.9);
        line(.06,-.03,.78,-.51,dark,.036,.66*fade);
        line(.06,0,.74,-.28,dark,.029,.71*fade);
        ellipse(.55,.32,.072,.081,0,light,.99*fade);
        ellipse(.83,-.29,.048,.064,0,light,.94*fade);
        line(0,-.27,.14,-.5,dark,.04,.92*fade);
        c.restore()
      }
      ellipse(0,.037,.062,.38,0,dark,fade);c.restore();add()
    }
    // 叶尖凝露积聚、坠落，触水后溅起两圈渐弱的细纹。
    for(const [x,y,drop,rx,col=mist,period=3.8] of plan.dew||[]){
      const v=fract((t+x*.033)/period),f=.46,impact=f+Math.min(.29,Math.sqrt(drop)/period*.061);
      if(v<impact){
        const a=Math.min(1,v/f),u=Math.max(0,(v-f)/(impact-f)),r=.43+a*1.4,yy=y+a*1.7+(drop-1.7)*u*u;
        const ry=r*(1.22+u*.8);
        ellipse(x,yy,r,ry,0,col,.49*a);
        halo(x,yy,r*2.5,r*3.7,col,.37*a);
        ellipse(x-.31*r,yy-.3*ry,.35*r,.34*ry,.17,white,.95*a);
        if(v>=f)line(x,yy-ry,x,yy-ry-u*6,col,.45,.56)
      }else{
        const p=(v-impact)/(1-impact);
        for(let j=0;j<2;j++){
          const u=p-j*.14;if(u<0)continue;
          const radius=rx*(.07+.93*u**.72);
          c.beginPath();c.ellipse(x,y+drop,radius,radius*.215,0,0,TAU);
          c.strokeStyle=col;c.globalAlpha=.83*(1-u)**1.9;c.lineWidth=.55-.28*u;c.stroke()
        }
        if(p<.29){
          const s=p/.29;for(let j=0;j<5;j++){
            const a=j*.4-1,r=rx*.37*a*s,h=4.5*(.36+glints[j].z);
            ellipse(x+r,y+drop-4*h*s*(1-s),.37,.8,a*.73,col,1-s);
          }
          halo(x,y+drop,6,2.3,col,1-s)
        }
      }
    }
    // 从菌褶撒落的发光孢子。飘落速度和横向风随纵深错开。
    for(const [x,y,w,h,col=white,n=25] of plan.spore||[]){
      for(let i=0;i<(dim?n*.63:n);i++){
        const p=specks[i+4],f=fract(p.h+t*(.102+.096*p.z));
        const X=x+(p.x/W-.5)*w*(1+.7*f)+sin(p.a+t*1.51+f*3)*f*10;
        const Y=y+f*h+cos(t+p.a)*1.6,alpha=life(f)**.61*(.62+.34*sin(p.a+t*2.3)),r=.27+p.z*.56;
        if(i%3!==1)halo(X,Y,4*r,4*r,col,.78*alpha);
        ellipse(X,Y,r,r,0,col,alpha)
      }
    }
    // 姑苏风物。坐标跟随画面的实际裁切，手机上只绘制能看见的景物。
    for(const [x,y,dx,dy,period,scale,lantern=gold] of plan.scull||[]){
      const f=fract(t/period+.33),alpha=Math.min(1,life(f)*4);
      const u=f+.0048*sin(t*3.2),cx=x+dx*u,cy=y+dy*u,dir=dx<0?-1:1;
      const size=scale*(1+Math.min(.34,Math.max(-.34,dy*.014))*(u-.5));
      if((cx+33*size)*4<clip.l||(cx-33*size)*4>clip.r||alpha<.003)continue;
      c.save();c.translate(cx,cy);c.scale(dir*size,size);
      const a=t*3.2+x*.07,bob=.38*sin(a+.45);
      for(let j=0;j<2;j++)for(let k=0;k<9;k++){
        const v=fract(k/9+t*.46),q=(j?1:-1)*v*(3+.52*sin(v*7+a))+1.5;
        line(9-38*v,q,5-38*v,q+.17*sin(v*25+t),mist,.38,life(v)*.68*alpha);
      }
      over();
      for(let i=0;i<9;i++){
        const u=i/9,shift=.96*sin(t*3+u*8);
        line(-12+u*11+shift,u*7+1,11-u*9+shift,u*7+1,'#0d3140',.64,alpha*.53*(1-u));
        line(6+shift-u*2,u*6+1,8+shift+u*1.6,u*6+1,lantern,.67,alpha*.7*(1-u))
      }
      c.save();c.translate(0,bob);c.rotate(.018*sin(a));
      c.globalAlpha=alpha;c.fillStyle='#261b1a';c.beginPath();
      c.moveTo(-15,-3.4);c.quadraticCurveTo(-2,-1.6,15,-4.8);c.lineTo(11,-.35);c.quadraticCurveTo(1,1.16,-11,0);c.closePath();c.fill();
      line(-14,-2.68,13,-3.48,'#bc7a3a',.62,alpha);
      c.fillStyle='#182734';c.beginPath();c.moveTo(-8.8,-3);c.quadraticCurveTo(-9,-9.1,-5.5,-9.3);
      c.lineTo(4.5,-9.3);c.quadraticCurveTo(8.2,-8.6,8.3,-3);c.closePath();c.fill();
      for(let k=0;k<4;k++){
        const X=-8+4.12*k;c.beginPath();c.moveTo(X,-3.2);c.quadraticCurveTo(X-.1,-7.8,X+2,-9.2);
        c.lineWidth=.4;c.strokeStyle='#beab80';c.globalAlpha=alpha*.91;c.stroke()
      }
      line(-6.6,-9.46,5,-9.46,'#d9bc8b',.46,alpha);
      line(6.7,-7.92,6.7,-3.25,'#db9951',.68,.88*alpha);
      // 艄公摇橹，橹叶入水的时刻才出现桨花。
      const lean=.52*sin(a),tip=-18-4*cos(a),depth=1.8+1.4*sin(a);
      ellipse(-11+lean,-8.4,.94,1.05,0,'#292626',alpha);
      c.fillStyle='#463939';c.globalAlpha=alpha;c.beginPath();c.moveTo(-13,-3);c.lineTo(-11.9+lean,-7.7);
      c.lineTo(-10.2+lean,-7.7);c.lineTo(-9,-3);c.fill();
      line(-12.54+lean,-8.68,-9.66+lean,-8.95,'#e2bc72',.9,.96*alpha);
      line(-10+lean,-6.25,tip,depth,'#997449',.66,alpha);
      line(-11+lean,-6.85,-13.1+lean,-4.24,'#38312e',.86,alpha);c.restore();add();
      if(depth>1){
        const q=Math.min(1,(depth-1)*.6);
        line(tip-2.56,depth,tip+1.8,depth-.29,white,.53,alpha*q);
        ellipse(tip-1,depth-.7,1.5,.31,0,sea,.67*alpha*q)
      }
      halo(6.5,-5.45+bob,4.7,4.1,lantern,alpha*.94);
      ellipse(6.5,-5.45+bob,.87,1.28,.08*sin(a),lantern,alpha*.95);c.restore()
    }
    // 蜻蜓疾飞与悬停交替，前后两对翅膀相位错开。
    for(const [x,y,w,h,col,period,scale] of plan.skimmer||[]){
      const phase=t/period*TAU+x*.02;
      const u=phase+.71*sin(phase*2)*.48;
      const cx=x+w*sin(u)*.5,cy=y+h*sin(u*2+.4)*.41+sin(t*4.5)*.6;
      if((cx+10)*4<clip.l||(cx-10)*4>clip.r)continue;
      c.save();c.translate(cx,cy);c.scale(scale,scale);
      c.rotate(Math.atan2(.9*h*cos(2*u+.4),w*.5*cos(u)));
      over();
      line(-5.6,0,1,0,'#253b46',.86,.93);line(-5.45,-.18,.55,-.18,col,.44,1);
      ellipse(.67,0,.93,.69,0,col,.98);ellipse(1.66,0,.57,.62,0,'#283a40',1);
      for(let j=0;j<2;j++){
        const flap=.34+.66*Math.abs(sin(t*15+1.2*j));
        for(let side=-1;side<=1;side+=2){
          c.save();c.scale(1,side*flap);c.rotate(j?.48:-.06);
          ellipse(j?-.35:.25,2.24,.57,2.25,.12,mist,.66);
          line(.08,.1,j?-.74:.18,4.14,white,.2,.84);c.restore()
        }
      }
      add();halo(.4,0,3,1.8,col,.54);c.restore()
    }
    // 银杏扇叶从树冠飘落，每片叶子在翻面时改变明暗。
    for(const [x,y,w,h,col,n] of plan.ginkgo||[]){
      over();
      for(let i=0;i<(dim?Math.ceil(n*.7):n);i++){
        const p=specks[i+16],f=fract(t*(.083+.054*p.z)+p.h),s=f*TAU+p.a;
        const cx=x+w*p.x/W+14*sin(s)+18*f,cy=y+h*f+2.3*sin(s*2);
        if((cx+6)*4<clip.l||(cx-6)*4>clip.r)continue;
        const size=.97+2.01*p.z,l=.18+.82*Math.abs(sin(s*2.1));
        c.save();c.translate(cx,cy);c.rotate(s+.36*sin(s*2));c.scale(size*l,size);
        const a=life(f)**.66;
        c.globalAlpha=a;c.fillStyle=sin(s*2.1)<0?'#e3a232':col;
        c.beginPath();c.moveTo(0,.49);c.bezierCurveTo(-.49,.28,-1.22,-.17,-1,-.68);
        c.quadraticCurveTo(-.55,-1.28,-.11,-1.16);c.lineTo(0,-.82);c.lineTo(.12,-1.16);
        c.quadraticCurveTo(.84,-1.13,1,-.61);c.quadraticCurveTo(1,-.03,0,.49);c.fill();
        line(0,.48,.1,1.23,'#ab6826',.1,a);
        if(!dim){line(0,.43,-.5,-.83,'#ffea77',.066,a);line(0,.43,.47,-.84,'#ffea77',.066,a)}
        c.restore()
      }
      add()
    }
    // 柳条顶端固定，末端摆幅随风增加。
    for(const [x,y,spread,h,col,n] of plan.willow||[]){
      over();
      for(let i=0;i<n;i++){
        const p=specks[i+8],sx=x+p.x/W*spread,ht=h*(.5+.5*p.z),a=t*1.26+sx*.037;
        if((sx+28)*4<clip.l||(sx-28)*4>clip.r)continue;
        let xx=sx,yy=y;const N=dim?9:14;
        for(let j=1;j<=N;j++){
          const u=j/N,v=u*u,dx=ht*(.06*u+.12*v*sin(a-u*.8)+.047*u*cos(t*2.72+p.a-3*u));
          const ex=sx+dx,ey=y+ht*u-.65*Math.abs(dx)*u*.4;
          line(xx,yy,ex,ey,'#425932',.36,.67);
          const sign=j%2===0?1:-1,lean=sign*.68+.29*cos(a+u);
          ellipse(ex+sign*1.05,ey+1.3,.66+.24*p.z,2.68,-lean,j%3?col:'#95af59',.85);
          xx=ex;yy=ey
        }
      }
      add()
    }
    // 锦鲤转向时由脊线带动尾鳍，水底投影始终比鱼身更低。
    for(const [x,y,dx,dy,col,period,scale] of plan.brocade||[]){
      const u=fract(t/period+.21+x*.007),wave=t*4.35+y;
      const xx=x+u*dx,yy=y+u*dy+sin(TAU*u)*Math.min(6,Math.abs(dx)*.045);
      const a=Math.min(.82,3.7*life(u));
      if((xx+20*scale)*4<clip.l||(xx-20*scale)*4>clip.r||a<.01)continue;
      over();c.save();c.translate(xx,yy);
      ellipse(-.8,2.3,8*scale,1.7*scale,Math.atan2(dy,dx),'#203738',.25*a);
      c.rotate(Math.atan2(dy+24*cos(TAU*u),dx));c.scale(scale,scale*.76);
      const flick=.31*sin(wave),tail=2.92*sin(wave-.76);
      for(let side of [-1,1]){
        ellipse(-6.45,tail*.7+side*1.27,2.34,.69,-side*.65+.23*cos(wave),col,a*.79);
        ellipse(1.9,side*2.35,1.86,.75,side*(.57+flick),col,.81*a)
      }
      c.beginPath();c.moveTo(7.4,.1);c.bezierCurveTo(7.1,-3.78,.41,-3.25,-5.5,tail*.54-.67);
      c.lineTo(-5.5,tail*.54+.67);c.bezierCurveTo(-.1,2.7,6.34,3.9,7.4,.1);
      c.fillStyle='#ffefcb';c.globalAlpha=a;c.fill();
      ellipse(4.4,-.58,1.91,1.35,.16,col,a);
      ellipse(.2,.6,1.92,1.21,-.31,col,a);ellipse(-3,tail*.38,1.08,.83,0,col,a);
      ellipse(6.2,-.81,.29,.31,0,'#132321',a);ellipse(6.2,.91,.29,.31,0,'#132321',a);
      line(2,-.82,5,-.32,white,.36,.72*a);c.restore();
      add();if(!dim)line(xx-4,yy+1,xx+1,yy+.68,mist,.31,a*(.44+.22*sin(wave)))
    }
    // 城市脉动。所有坐标跟随当前原图和手机取景，画廊关闭时与主画布一起停止。
    if(plan.express||plan.traffic||plan.facade||plan.copter||plan.sail||plan.glassRain||plan.torch||plan.formation||plan.scanArc||plan.spot){
      const left=clip.l/4,right=clip.r/4,above=clip.t/4,below=clip.b/4;
      const seen=(x,y,w,h=w)=>x+w>=left&&x-w<=right&&y+h>=above&&y-h<=below;
      // 高铁车头与每节车厢沿桥面等速通过，同一列车保持窗距及接缝。
      for(const [x,y,dx,dy,size,period,col] of plan.express||[]){
        const length=Math.hypot(dx,dy),s=size,phase=fract(t/period+.284);
        const cars=7,step=30*s,span=cars*step,dist=phase*(length+span+64*s)-16*s;
        if(dist<0||dist>length+span)continue;
        c.save();c.translate(x,y);c.rotate(Math.atan2(dy,dx));c.scale(s,dx<0?-s:s);
        c.beginPath();c.rect(0,-10,length/s,13);c.clip();over();
        for(let j=0;j<cars;j++){
          const X=dist/s-j*30,lead=j===0,end=j===cars-1;
          if(X<0||X>length/s+31)continue;
          c.save();c.translate(X,0);
          if(end){c.translate(-30,0);c.scale(-1,1)}
          const tip=lead||end;
          c.fillStyle='#152b48';c.globalAlpha=.8;c.fillRect(-29.7,-1.47,tip?25:29,1.58);
          c.fillStyle='#e7f5ff';c.globalAlpha=1;c.beginPath();c.moveTo(-29.85,-.78);c.lineTo(-29.85,-5);
          c.lineTo(tip?-9:0,-5);
          if(tip)c.bezierCurveTo(-4,-5,-.16,-2.4,0,-1.51);
          c.lineTo(-.32,-.78);c.closePath();c.fill();
          line(-29.65,-1.57,-1.14,-1.57,col,.7,1);
          line(-29,-4.82,tip?-8:-.33,-4.82,white,.45,1);
          for(let k=0;k<(tip?5:7);k++){
            c.fillStyle=(j*7+k)%4?'#243854':'#e2ab54';c.fillRect(-27.5+k*3.97,-4.03,2.78,1.63)
          }
          if(tip){
            line(-7.76,-4.04,-3.71,-2.83,'#123459',1.32,1);
            add();halo(-1,-1.4,5,2.36,lead?white:'#ff3f31',.94);
            ellipse(-1,-1.49,.73,.4,0,lead?white:'#ff5147',1)
          }
          c.restore()
        }
        c.restore()
      }
      // 远近车道均按三次曲线绘制。近车体积变大，灯光跟随车头的切线转弯。
      for(const [x0,y0,x1,y1,x2,y2,x3,y3,col,period,scale,n,far=1] of plan.traffic||[]){
        const red=col==='#ff713b'||col==='#ff502d'||col==='#fa648d';
        for(let i=0;i<n;i++){
          const height=specks[i+27].h;
          const u=fract(t/period+(i+.32*height)/n+x0*.007),v=1-u,amp=Math.min(1,14*u,14*v);
          const p=v*v*v,q=3*u*v*v,r=3*u*u*v,s=u*u*u;
          const x=x0*p+x1*q+x2*r+x3*s,y=y0*p+y1*q+y2*r+y3*s;
          const m=scale*(v+far*u)*(.82+.34*height);
          if(!seen(x,y,10*m))continue;
          const angle=Math.atan2((y1-y0)*v*v+(y2-y1)*2*u*v+(y3-y2)*u*u,(x1-x0)*v*v+(x2-x1)*2*u*v+(x3-x2)*u*u);
          c.save();c.translate(x,y);c.rotate(angle);c.scale(m,m);over();
          c.globalAlpha=amp*.7;c.fillStyle='#071725';c.fillRect(-3.08,-1.12,6.16,2.48);
          c.fillStyle=height>.68?'#d4e7f5':height<.25?'#2d566f':'#8394a5';c.fillRect(-2.94,-1.2,5.87,2.11);
          c.fillStyle='#112a42';c.fillRect(.64,-1.14,1.25,1.95);c.fillRect(-1.78,-1.14,.65,1.95);
          add();
          const cx=red?-2.74:2.74;
          for(let k=-1;k<=1;k+=2){
            line(cx,k*.8-.85*.21,cx,k*.8+.17,col,.74,amp);
            line(cx-.25,k*.8,cx-(red?4:2),k*.75,col,.6,amp*.49)
          }
          halo(cx,0,red?4.3:5.7,2.5,col,amp*.92);c.restore()
        }
      }
      // 楼面灯窗按行错开，亮暗变化平缓，不使整栋建筑一起闪烁。
      for(const [x,y,w,h,cols,rows,col,period] of plan.facade||[]){
        if(!seen(x+w*.5,y+h*.5,w*.5+5,h*.5+5))continue;
        add();
        for(let n=0;n<cols*rows;n++){
          const a=specks[(n*19+8)%specks.length],z=n%cols,b=Math.floor(n/cols);
          if(a.z<.054)continue;
          const X=x+(z+.45)*w/cols,Y=y+(b+.47)*h/rows;
          if(!seen(X,Y,6))continue;
          const r=pulse(t+period*a.h+b*.05,period*(.83+.55*a.v));
          const k=Math.min(1,Math.max(0,(r-.32)*2.86))*(.29+.48*a.v);
          if(k<.008)continue;
          const len=Math.min(3.2,w/cols*.63);
          line(X-len*.5,Y,X+len*.5,Y,col,Math.min(1.2,h/rows*.52),k);
          if(!dim&&r>.85&&a.v>.83)halo(X,Y,len*1.83,2.71,col,.31*k)
        }
      }
      // 近窗的水珠停留、汇集、下滑。沿途留下短暂的水迹和亮边。
      for(const [x,y,w,h,col,n] of plan.glassRain||[]){
        for(let j=0;j<(dim?Math.ceil(n*.75):n);j++){
          const a=specks[j+11],time=t/(2.8+4.3*a.v)+a.h,u=fract(time),cycle=Math.floor(time);
          const z=.45+a.z*.82,v=u<.25?0:Math.pow((u-.25)/.75,1.75),fall=(.35+.64*a.v)*h*.76;
          const X=x+fract(a.x/W+.38*cycle)*w+.6*sin(27*v+j*2),Y=y+v*fall+a.h*(h-fall);
          if(!seen(X,Y,4,24))continue;
          const alpha=Math.min(1,u*6,(1-u)*9);
          over();ellipse(X,Y,z,z*(1.2+v*.67),0,'#133146',alpha*.4);
          add();
          if(v>.005)line(X-.47*sin(27*v+j*2),Y-Math.min(24,fall*v),X,Y,col,z*.8,alpha*.29);
          ellipse(X-.23*z,Y-.23*z,z*.37,z*.55,-.49,col,alpha*.86);
          ellipse(X+.12*z,Y+.77*z,z*.72,z*.26,-.15,col,alpha*.75)
        }
      }
      // 机臂不转，四只桨盘独立旋转。水平位移时机体微倾，悬停时缓慢升降。
      for(const [x,y,w,h,size,period,col] of plan.copter||[]){
        const phase=t*TAU/period,th=phase+.28*sin(phase*2);
        const travel=right-left<200?Math.min(w*.48,Math.max(0,Math.min(x-left,right-x)-22*size),25):w*.48;
        const X=x+travel*sin(th),Y=y+h*.43*cos(2*th+.7)+sin(4*t)*.72;
        if(!seen(X,Y,19*size,10*size))continue;
        c.save();c.translate(X,Y);c.rotate(.068*cos(th)+.01*sin(5*t));c.scale(size,size);
        over();
        for(let q=-1;q<=1;q+=2){
          for(let j=-1;j<=1;j+=2){
            const k=7.9+q*1.65,l=2.3*q-1.8,xx=j*k;
            const wind=t*(24+q*2.3)*j+q;
            line(j*1.1,.37,xx,l,'#192c3e',1.13,1);
            line(xx,l,xx,l-1.65,'#2c404b',1.55,1);
            ellipse(xx,l-1.75,4.78,.78,0,'#182434',.28);
            line(xx-4.4*cos(wind),l-1.8-.7*sin(wind),xx+4.4*cos(wind),l-1.8+.7*sin(wind),'#e3effa',.44,.94);
            const lamp=j<0?'#ff5538':col,light=.57+.42*sin(5.38*t+j);
            ellipse(xx,l+.18,.55,.54,0,lamp,1);
            add();halo(xx,l+.18,3.2,2,lamp,light);over()
          }
          line(q*1.84,.45,q*2.77,3.15,'#151f30',.47,.94)
        }
        ellipse(0,0,3.6,1.73,0,'#172235',1);ellipse(0,-.6,3.27,1.28,0,'#eff4f3',1);
        ellipse(.25,1.73,1.15,1.06,0,'#0e2032',1);ellipse(.38,1.57,.48,.48,0,'#77cfff',.9);
        c.restore()
      }
      // 同步编队依次组成东方之门、桂花和双环。转场时每个光点都有连续轨迹。
      for(const [x,y,w,h,col,period] of plan.formation||[]){
        const f=fract(t/period+.031)*3,i0=Math.floor(f),u=Math.max(0,(fract(f)-.58)/.42);
        const mix=u*u*(3-2*u),n=dim?102:150;
        function shape(stage,q){
          if(stage===0){
            // 左右外轮廓、门楣与弧形开口。
            if(q<.2)return [-.4+q*.12,.43-q*4.3];
            if(q<.4)return [-.376+(q-.2)*3.76,-.43-.035*sin((q-.2)*Math.PI*5)];
            if(q<.6)return [.376+(q-.4)*.12,-.43+(q-.4)*4.3];
            if(q<.64)return [.4-(q-.6)*5,.43];
            if(q<.96){const a=(q-.64)*Math.PI/.32;return [.2*cos(a),.43-.62*sin(a)]}
            return [-.2-(q-.96)*5,.43]
          }
          const a=TAU*q;
          if(stage===1){
            const r=.316+.141*cos(4*a+.72);
            return [r*cos(a),r*sin(a)]
          }
          return [.484*sin(a),.367*sin(2*a)]
        }
        add();
        for(let i=0;i<n;i++){
          const q=i/n,[x0,y0]=shape(i0,q),[x1,y1]=shape((i0+1)%3,q),a=specks[i%specks.length];
          const X=x+w*(x0+mix*(x1-x0))+.35*sin(t*1.6+a.a),Y=y+h*(y0+mix*(y1-y0))+.34*cos(t*1.55+a.a);
          if(!seen(X,Y,5))continue;
          const k=.67+.31*sin(q*31-t*1.86)+.02*sin(a.a+t*3);
          const tone=i0===1?(i%4?'#ffac5f':'#ffe495'):i0===0?(i%5?col:'#ffd679'):(i%3?'#fe70ad':mist);
          ellipse(X,Y,.63,.65,0,tone,Math.min(1,k+.27));
          if(!dim||i%2)halo(X,Y,3.1,3.1,tone,k*.8)
        }
      }
      // 光束围绕固定灯架转动，照亮球场或舞台，光源始终在灯具位置。
      for(const [x,y,dx,dy,width,col,period] of plan.spot||[]){
        const X=x+dx+width*.96*sin(t*TAU/period+x),Y=y+dy;
        const k=.28+.14*sin(t*2.42+x*.23);
        add();c.save();
        const g=c.createLinearGradient(x,y,X,Y);g.addColorStop(0,col);g.addColorStop(1,col+'00');
        c.fillStyle=g;c.globalAlpha=k;c.beginPath();c.moveTo(x,y);c.lineTo(X-width,Y);c.lineTo(X+width,Y);
        c.closePath();c.fill();halo(x,y,10,8,col,.55+k);c.restore()
      }
      // 环形扫描光留在原有的椭圆形轮廓内，适配镜片、圆盘与光学元件。
      for(const [x,y,rx,ry,angle,period,col] of plan.scanArc||[]){
        if(!seen(x,y,rx+ry))continue;
        add();c.save();c.translate(x,y);c.rotate(angle);
        c.beginPath();c.ellipse(0,0,rx,ry,0,0,TAU);c.clip();
        const f=fract(t/period+x*.013),X=rx*(f*2.45-1.26);
        for(let i=-6;i<=6;i++){
          const a=X+i*.033*rx;
          line(a-ry*.44,-ry,a+ry*.44,ry,col,.4+rx*.036,(i===0?.61:.19)*(1-Math.abs(i)/7))
        }
        c.restore()
      }
      // 点焊的火花从焊点抛出，降温后由金黄转为红色。
      for(const [x,y,w,h,col,period] of plan.torch||[]){
        if(!seen(x,y,w,h))continue;
        const s=fract(t/period),val=.31+.69*Math.max(0,sin(s*TAU))**2;
        add();halo(x,y,14,11,col,.66*val);halo(x,y,6.3,6.3,white,.91*val);
        star(x,y,2.3+3*val,col,.71*val,t*.7,1.9);
        for(let i=0;i<(dim?31:54);i++){
          const p=specks[i+17],f=fract(t*(1.13+p.z)+p.h),a=TAU*p.h+t*.12;
          const px=w*(.22+.78*p.v)*cos(a),py=h*(.36+.63*p.z)*sin(a);
          const X=x+px*f,Y=y+py*f+h*f*f*.7,b=Math.max(0,f-.053);
          line(X,Y,x+px*b,y+py*b+h*b*b*.7,f<.33?'#fff6b1':f<.65?'#ffad52':'#fe6536',.45+.41*p.z,(1-f)*val)
        }
      }
      // 三角帆随风微调，船体和映在水面的帆影同步移动。
      for(const [x,y,dx,dy,size,period,col] of plan.sail||[]){
        const f=fract(t/period+x*.011),amp=Math.min(1,life(f)*5),X=x+dx*f,Y=y+dy*f;
        if(!seen(X,Y,29*size))continue;
        c.save();c.translate(X,Y);c.scale(dx<0?-size:size,size);
        add();
        for(let j=0;j<10;j++){
          const a=fract(t*.68+j*.1),u=j*.1;
          line(-6-20*a,a*2,-9-20*a,a*2.3,mist,.48,.8*(1-a)*amp);
          line(-4.5+5*u+sin(3*t+j),u*10+1,3-u*4+sin(3*t+j),u*10+1,col,.67,(1-u)*amp*.72)
        }
        over();c.translate(0,.31*sin(2.37*t+x));c.rotate(.038*sin(1.79*t));
        line(-6,-.48,6,-.57,'#152c45',2,amp);line(-7,-1.19,7,-1.65,white,.78,amp);
        const tip=1+1.06*sin(t*1.9);
        line(.3,-1,tip,-19,'#3a566a',.51,amp);
        c.globalAlpha=amp;c.fillStyle=col;c.beginPath();c.moveTo(tip,-19);c.lineTo(tip-.36,-3.2);
        c.lineTo(-6.66,-3.4);c.quadraticCurveTo(-3.8,-8.25,tip,-19);c.fill();
        c.fillStyle='#fffaf0';c.beginPath();c.moveTo(tip+.72,-16.77);c.lineTo(6.04,-3.43);c.lineTo(1.7,-3.51);c.fill();
        line(-5.36,-5.93,.6,-5.9,'#f88757',1.04,.72*amp);
        c.restore()
      }
    }
    // 江苏大学。所有坐标沿用原图投影，和已有动效共用暂停、帧率与裁切。
    if(plan.graduate||plan.runnerWheel||plan.vision||plan.paperWing||plan.vapour){
      const inFrame=(x,y,r)=>x+r>=clip.l/4&&x-r<=clip.r/4&&y+r>=clip.t/4&&y-r<=clip.b/4;
      // 学士帽各有出手时间、初速度和转轴。帽板四角做三维投影，流苏跟随帽扣。
      for(const [x,y,range,height,size,delay,period,col] of plan.graduate||[]){
        const age=(t+period*2-delay+.48)%period,flight=2*Math.sqrt(2*height/109);
        if(age<0||age>=flight)continue;
        const u=age/flight,X=x+u*range,Y=y-height*4*u*(1-u),op=Math.min(1,10*u,9*(1-u));
        if(!inFrame(X,Y,21*size))continue;
        const a=.3+x*.13+(range>=0?1:-1)*u*4.59;
        const roll=.17*sin(4.35*u+x)+.32*(u-.5);
        const pitch=.64+.61*sin(5.3*u+x*.31);
        const tilt=sin(pitch),spin=cos(pitch);
        c.save();over();c.translate(X,Y);c.rotate(roll);c.scale(size,size);
        ellipse(0,2.55*spin,4.84,3.62,0,'#16182a',op);
        ellipse(0,4.15*spin,4.17,2.05,0,'#323651',op*.98);
        const sq=[[0,1],[1,0],[0,-1],[-1,0]].map(([h,k])=>{
          const xx=8.36*(h*cos(a)-k*sin(a)),zz=8.36*(k*cos(a)+h*sin(a));
          const q=1/(1+zz*spin*.011);
          return [xx*q,zz*tilt*q]
        });
        c.globalAlpha=op;c.fillStyle='#141c30';c.strokeStyle='#0b1221';c.lineWidth=.8;
        c.beginPath();for(const [px,py] of sq)c.lineTo(px,py);c.closePath();c.fill();c.stroke();
        line(...sq[1],...sq[2],'#98afd2',.49,.96*op);
        const sx=5.45*cos(a+.81),sy=5.45*sin(a+.81)*tilt;
        const pend=.46*sin(u*10.5+x*.63)-range*.014+.24*cos(a),tx=sx+4.4*sin(pend),ty=sy+4.4*cos(pend);
        line(0,0,sx,sy,col,.52,.98*op);line(sx,sy,tx,ty,col,.45,op);
        line(tx,ty,tx+1.72*sin(pend),ty+1.72*cos(pend),col,.98,op);
        ellipse(0,0,.66,.56,0,'#cda664',op);
        c.restore()
      }
      // 泵壳和法兰保持固定。叶片和水中的细小气泡限制在圆形观察窗内。
      for(const [x,y,r,period,col] of plan.runnerWheel||[]){
        if(!inFrame(x,y,r))continue;
        c.save();c.translate(x,y);c.beginPath();c.arc(0,0,r,0,TAU);c.clip();
        const angle=t*TAU/period;
        over();ellipse(0,0,r,r,0,'#063449',.43);
        for(let j=0;j<6;j++){
          c.save();c.rotate(angle+TAU*j/6);over();
          c.beginPath();c.moveTo(.16*r,-.028*r);c.bezierCurveTo(.43*r,-.21*r,.82*r,.06*r,.84*r,.41*r);
          c.quadraticCurveTo(.59*r,.03*r,.17*r,.055*r);c.closePath();
          c.fillStyle='#7ac9bd';c.globalAlpha=.42;c.fill();
          add();c.beginPath();c.moveTo(.16*r,-.018*r);c.bezierCurveTo(.43*r,-.21*r,.82*r,.06*r,.84*r,.41*r);
          c.strokeStyle=col;c.globalAlpha=.46;c.lineWidth=.91;c.stroke();c.restore()
        }
        add();
        for(let j=0;j<(dim?36:63);j++){
          const p=specks[j+3],s=fract(t*(.33+.38*p.z)+p.h);
          const radius=r*(.19+.81*s),v=angle*.86+p.a+s*3.2;
          const X=radius*cos(v),Y=radius*sin(v);
          line(X,Y,(radius-.54)*cos(v-.052),(radius-.54)*sin(v-.052),col,.42+p.z*.63,.68*life(s));
          ellipse(X,Y,.34+.71*p.z,.34+.71*p.z,0,white,.5*life(s))
        }
        over();ellipse(0,0,.187*r,.187*r,0,'#19465a',.96);
        ellipse(0,0,.123*r,.123*r,0,'#4d9298',.89);
        add();ellipse(-1.4,-2,2.15,1.46,-.41,white,.48);
        halo(-9,-.71*r,.77*r,.23*r,mist,.31);
        c.restore()
      }
      // 镜头对焦后光线逐个扫过果实，受光面限于果实轮廓。
      for(const [x,y,cx,cy,rx,ry,offset,period,col] of plan.vision||[]){
        const phase=fract((t+period-offset)/period),u=phase*2.85;
        if(u>=1||(!inFrame(cx,cy,rx+4)&&!inFrame(x,y,9)))continue;
        const a=life(u)**.46,sy=cy+ry*(2*u-1),dx=rx*Math.sqrt(1-(2*u-1)**2);
        add();halo(x,y,6.2,6.2,col,.76*a);
        ellipse(x,y,1.7,1.4,0,mist,.8*a);
        if(dx<=0)continue;
        c.save();c.globalAlpha=.081*a;c.fillStyle=col;c.beginPath();c.moveTo(x,y);c.lineTo(cx-dx,sy);c.lineTo(cx+dx,sy);c.closePath();c.fill();
        c.beginPath();c.ellipse(cx,cy,rx,ry,0,0,TAU);c.clip();
        halo(cx,sy,rx*1.46,4.9,col,.72*a);
        line(cx-dx,sy,cx+dx,sy,col,1.0,.89*a);
        line(cx-dx,sy-1.2,cx+dx,sy-1.2,mist,.42,.58*a);
        c.restore();
        if(u>.74){const k=life((u-.74)/.26);star(cx-rx*.4,cy-ry*.4,2.09,'#ffe3a9',.93*k,t)}
      }
      // 一张折纸沿给定的三次曲线滑翔。沿路径切线调整俯仰和翼面。
      for(const [x0,y0,x1,y1,x2,y2,x3,y3,period,size] of plan.paperWing||[]){
        const s=fract(t/period+.14),a=1-s;
        const bez=(p,q,r,l)=>a*a*a*p+3*a*a*s*q+3*a*s*s*r+s*s*s*l;
        const slope=(p,q,r,l)=>a*a*(q-p)+2*a*s*(r-q)+s*s*(l-r);
        const X=bez(x0,x1,x2,x3),Y=bez(y0,y1,y2,y3)+sin(2*s*TAU)*1.74;
        if(!inFrame(X,Y,14))continue;
        const alpha=Math.min(1,life(s)*4.6);
        c.save();c.translate(X,Y);c.rotate(Math.atan2(slope(y0,y1,y2,y3),slope(x0,x1,x2,x3)));
        c.scale(size*(.89+.27*sin(s*Math.PI)),size);over();
        const roll=.77+.45*sin(s*TAU+.7),wing=(x,y,Y,col)=>{
          c.fillStyle=col;c.globalAlpha=alpha;c.beginPath();c.moveTo(9,0);c.lineTo(x,y);c.lineTo(-4,Y);c.closePath();c.fill()
        };
        wing(-6,4.69*roll,.12,'#dae1ed');wing(-7,-4.9*roll,0,'#fffdeb');wing(-6,1.3,3.14,'#889eb9');
        line(-6,-.12,9,0,'#fff9d6',.52,alpha);
        c.restore()
      }
      // 锅盖面和茶杯上方的几缕蒸汽从固定的热源升起，越高越分散。
      for(const [x,y,w,h,period,col] of plan.vapour||[]){
        if(!inFrame(x,y-h/2,h))continue;
        c.save();add();c.lineCap='round';
        for(let j=0;j<4;j++){
          const o=(j-1.5)/3,phase=t*(.91+j*.054)+j*1.43;
          const head=fract(t/period+j*.225),height=h*(.74+.22*cos(phase*.43));
          let lastX=x+o*w,lastY=y;
          for(let i=1;i<=22;i++){
            const u=i/22,px=x+o*w*(1-.24*u)+(3.46*u+1.2)*sin(7.2*u-phase)+u*6.16*cos(phase*.7+u*3),py=y-u*height;
            const air=life(u)**.62*(.3+.7*Math.max(0,1-2.8*Math.abs(head-u)));
            line(lastX,lastY,px,py,col,.88+2.68*u,air*.21);
            if(!dim&&i%3===0)halo(px,py,2.12+4*u,4.2+3*u,col,air*.16);
            lastX=px;lastY=py
          }
        }
        c.restore()
      }
    }
    // 山海拾梦动效结束
    c.restore()
  }


  function draw(t){
    if(!live)return;
    c.clearRect(0,0,W,H);c.save();c.globalCompositeOperation='lighter';c.lineCap='round';
    if(wing)paintWing(t);
    else if(neo?.cloudSong)cloudSong(t,neo.cloudSong);
    else{
      const key=neo?.kind||b.weather||'stars';
      const color=tone[neo?.color]||(['sand','ember','gear','dawn','lantern','leaf','lamp','forest'].includes(key)?tone.gold:key==='bloom'?tone.rose:tone.ice);
      const cosmos=!!neo?.space;
      if(!neo?.journey&&(cosmos||['aurora','stars','gear','portal'].includes(key))){
        constellation(t,!cosmos||key==='rays');
        const period=6.5+seed%4.1;
        const u=((t+2.6+(seed%8))%period)/1.73;
        if(u<1){const flip=seed%2?1:-1,ox=flip===1?120:W-90;
          streak(ox+flip*635*u,24+(107+seed%188)*u,Math.atan2(107+seed%188,flip*635),161,color,.86*life(u),1.54)}
      }
      weather(t,key,color);air(t,neo?.style||key,color);lights(t);
      if(localDetail)cloudSong(t,localDetail);
      if(b.id==='foyer134'&&!window.Motion136?.small()&&!window.__WSS_PERF_ECO&&window.__WSS_PARTICLES!==false)moonTide(t,window.Motion136?.tier()??2);
      for(const l of lines)flow(t,l);
      for(const o of neo?.orbits||[])orbit(t,o);
      if(neo?.burst){
        const [x,y,r,col,cycle=5.2,ellipse=1]=neo.burst;
        for(let j=0;j<2;j++){
          let a=(t/cycle+j*.5)%1;
          c.beginPath();c.ellipse(x*W/1000,y*H/1000,r*(.76+.4*a)*ellipse,r*(.76+.4*a),0,0,TAU);
          c.lineWidth=2.1-a;c.globalAlpha=.42*life(a);c.strokeStyle=tone[col]||color;c.stroke();
          halo(x*W/1000,y*H/1000,r*1.5,r*1.5,tone[col]||color,.12+.11*life(a))
        }
      }
      if(!glows.length)for(let i=0;i<17;i++){let v=glints[i],a=pow(wave(t+v.a,3.3+v.z*2.77),5);star(v.x,v.y,v.s,color,a*.69)}
    }
    if(!opts.preview)drawDial(c,box,t);
    if(signal>.01){
      let rr=23+104*(1-signal);c.lineWidth=1.4;c.strokeStyle=tone.ice;c.globalAlpha=signal*.58;
      c.beginPath();c.ellipse(curX,curY,rr,rr,0,0,TAU);c.stroke();
      for(let j=0;j<9;j++){let a=TAU*j/9+t*.21;star(curX+rr*cos(a),curY+rr*sin(a),signal*8,tone.white,signal)}
    }
    c.restore();frames++
  }
  function point(e){
    if(!playing)return;
    if(!box||!box.width||!box.height)return;
    if(opts.preview&&e.type==='pointerdown'){
      box=board.getBoundingClientRect();
      if(!box.width||!box.height)return
    }
    const x=(e.clientX-box.left)*W/box.width,y=(e.clientY-box.top)*H/box.height;
    targetX=clamp((x/W-.5)*2,-1,1);targetY=clamp((y/H-.5)*2,-1,1);
    if(e.type==='pointerdown'&&x>=0&&x<=W&&y>=0&&y<=H&&!e.target.closest?.('input,select,button,[role=button]')){
      signal=1;curX=x;curY=y
    }
  }
  function tick(now){
    raf=0;
    if(!live||!playing||document.hidden)return;
    if(!parent.isConnected){stop();return}
    // Reserve two frames for the panel and ease the canvas load during navigation.
    if(!opts.preview&&!opts.fps&&now<(window.Folio89?.settleUntil||0)){
      if(now-lastPaint<96){raf=requestAnimationFrame(tick);return}
    }
    const nativeRate=wing?m?25:40:m?24:30;
    const tier=window.Motion136?.tier()??2;
    const gap=1000/(opts.fps||(tier<2?Math.min(nativeRate,tier?22:16):nativeRate));
    if(now-lastPaint>=gap-1){
      const dt=last?Math.max(0,Math.min(.125,(now-last)*.001)):0;
      last=now;lastPaint=now-Math.max(0,Math.min(gap*.75,now-lastPaint<gap*2?now-lastPaint-gap:0));t+=dt;
      const s=1-exp(-4.25*dt);
      pX+=(targetX-pX)*s;pY+=(targetY-pY)*s;signal*=exp(-dt*2.4);
      draw(t)
    }
    raf=requestAnimationFrame(tick)
  }
  const visible=()=>{if(!live)return;last=0;if(document.hidden||!playing){if(raf)cancelAnimationFrame(raf);raf=0}else if(!raf)raf=requestAnimationFrame(tick)};
  function stop(){
    if(!live)return;live=false;
    if(raf)cancelAnimationFrame(raf);ro?.disconnect();
    document.removeEventListener('visibilitychange',visible);
    document.removeEventListener('pointermove',point);document.removeEventListener('pointerdown',point);
    window.removeEventListener('resize',resize);butterfly?.dispose();host.remove()
  }
  window.addEventListener('resize',resize,{passive:true});document.addEventListener('visibilitychange',visible);
  document.addEventListener('pointermove',point,{passive:true});document.addEventListener('pointerdown',point,{passive:true});
  host.dataset.engine=wing?'loading':neo?.cloudSong?'cloudsong':'atmosphere';
  if(wing){
    Promise.all([loadImage(b.base),loadImage(b.plate)]).then(([img,plate])=>{
      if(!live)return;tex=img;
      butterfly=wingsGL(bgLayer,img,Math.max(.72,px))||wingsNative(bgLayer,img);
      host.dataset.engine=butterfly.type;
      plate.style.cssText=layer+'object-fit:fill;';plate.alt='';under.append(plate);
      draw(t)
    }).catch(()=>{host.dataset.engine='lights'})
  }
  resize();draw(0);visible();
  return {stop,get frames(){return frames},get time(){return t},get type(){return host.dataset.engine},
    get playing(){return playing},setPlaying(on){if(playing===on)return;playing=on;lastPaint=-1000;visible();if(!on&&!document.hidden&&!opts.preview)draw(t)},seek(sec){t=sec;draw(t)},resize}
 }
 // 主将星盘。两枚弧光只烘焙一次，复用画卷时钟和画布，不另启逐帧样式动画。
 let dial=null;
 function litArc(color){
   const tile=document.createElement('canvas'),k=1.65;
   tile.width=Math.ceil(300*k);tile.height=Math.ceil(204*k);
   const g=tile.getContext('2d');
   g.scale(k,k);g.translate(250,310);
   const trail=g.createLinearGradient(-241,-120,0,-269);
   trail.addColorStop(0,color+'00');trail.addColorStop(.66,color+'af');trail.addColorStop(1,'#fffbe2');
   g.strokeStyle=trail;g.lineCap='round';
   for(const [radius,angle,width] of [[269,-2.68,2.2],[264,-2.33,1.05]]){
     g.lineWidth=width;g.beginPath();g.arc(0,0,radius,angle,-Math.PI/2);g.stroke()
   }
   g.translate(0,-269);
   const glow=g.createRadialGradient(0,0,0,0,0,37);
   glow.addColorStop(0,'#fffbea');glow.addColorStop(.22,color+'bd');glow.addColorStop(1,color+'00');
   g.fillStyle=glow;g.fillRect(-37,-37,74,74);
   g.fillStyle=color;
   g.fill(new Path2D('M-33 0L-6 -2 0 -18 6 -2 33 0 6 2 0 18 -6 2Z M-40 3l-4 -2 -4 3 4 2z M40 3l4 -2 4 3 -4 2z'));
   g.fillStyle='#fffbed';
   g.fill(new Path2D('M-13 0L-2 -2 0 -11 2 -2 13 0 2 2 0 11 -2 2Z'));
   return tile
 }
 // The existing gold dial is centered at 50% 44% of the showcase. Read its
 // coordinates after layout only when the layout changes, never during a drag.
 function measureDial(){
   if(!dial?.active)return;
   const v=dial.wrap.getBoundingClientRect();
   if(!v.width||!v.height)return;
   dial.x=v.left+.5*v.width;dial.y=v.top+.44*v.height;
   dial.radius=Math.min(v.width*.92,innerHeight*.69)/2
 }
 function astrolabe(active,allowed){
   if(!allowed){
     if(dial){
       dial.observer?.disconnect();clearEdge();
       window.removeEventListener('resize',measureDial);dial=null
     }
     return
   }
   if(!dial&&active){
     const wrap=by('wss-bamboo-stage')?.parentElement;
     if(!wrap||!window.Path2D)return;
     const observer=window.ResizeObserver?new ResizeObserver(measureDial):null;
     dial={wrap,observer,active:false,radius:0,edges:[],pulse:-10,dir:1,arcs:[litArc('#ffdb85'),litArc('#91edff')]};
     window.addEventListener('resize',measureDial,{passive:true})
   }
   if(!dial||dial.active===active)return;
   dial.active=active;
   if(!active){clearEdge();dial.observer?.disconnect();dial.pulse=-10}
   else if(dial.observer)dial.observer.observe(dial.wrap);
   else requestAnimationFrame(measureDial)
 }
 function drawDial(g,box,t){
   if(!dial?.active||!dial.radius||!box)return;
   const k=W/box.width,p=clamp((t-dial.pulse)/.58,0,1),flash=sin(p*PI);
   const r=dial.radius*k/269*(1+.019*flash);
   g.save();g.translate((dial.x-box.left)*k,(dial.y-box.top)*k);
   g.globalAlpha=.92+.08*flash;
   for(let j=0;j<2;j++){
     g.save();
     g.rotate((j?-42:19)*PI/180+TAU*t/(j?-47:33.5)-.086*dial.dir*(1-p)**2);
     g.scale(j?-r*.922:r,j?r*.922:r);
     g.drawImage(dial.arcs[j],-250,-310,300,204);g.rotate(PI);
     g.drawImage(dial.arcs[j],-250,-310,300,204);g.restore()
   }
   g.restore()
 }
 function clearEdge(){
   for(const [node,effect] of dial.edges){effect.cancel();node.remove()}
   dial.edges.length=0
 }
 function turnDial(delta){
   if(!dial?.active||!front||document.hidden)return;
   clearEdge();
   const angle=delta>0?1:-1;
   dial.pulse=current?.time??-10;dial.dir=angle;
   // Two narrow glints run in the direction of the turn. Keep the illustration,
   // text and favorite control untouched. There is no idle sweep over the portrait.
   const card=by('wss-bamboo-stage')?.querySelector('.wss-bamboo-slip.is-active');
   if(!card)return;
   for(let j=0;j<2;j++){
     const side=j?'bottom':'top',col=j?'#94edff':'#ffda7a',d=angle*(j?-1:1);
     const node=$el('span','position:absolute;z-index:8;pointer-events:none;left:22%;width:56%;height:12px;'+side+':-5px;'+
      'background:radial-gradient(ellipse closest-side,#ffffee 3%,'+col+'ad 29%,transparent),linear-gradient(90deg,transparent,'+col+',#ffffea,'+col+',transparent) center/100% 2px no-repeat;',card);
     node.className='hall-turn-glint';
     const effect=node.animate([{transform:'translateX('+(-d*140)+'%)',opacity:0},
       {opacity:1,offset:.28},{opacity:.96,offset:.66},{transform:'translateX('+(d*140)+'%)',opacity:0}],
       {duration:880,delay:85*j,fill:'backwards',easing:'cubic-bezier(.23,.48,.37,.98)'});
     const pair=[node,effect];dial.edges.push(pair);
     effect.onfinish=()=>{node.remove();if(dial)dial.edges=dial.edges.filter(q=>q!==pair)}
   }
 }
 let current=null,lastParent=null,lastKey='',peek=null,selected=null,open=false,queued=false;
 const reduce=matchMedia('(prefers-reduced-motion: reduce)');
 let override=null;
 try{const v=localStorage.getItem('wss.art.motion');if(v==='0'||v==='1')override=v==='1'}catch{}
 const enabled=()=>override??(!reduce.matches&&window.__WSS_PARTICLES!==false);
 let covered=false,front=false,ambient=false;
 const refresh=()=>{
   queued=false;const button=by('sky-toggle'),yes=enabled();
   if(button){
     const label=yes?'动态已开':'动态已关';
     if(button.textContent!==label)button.textContent=label;
     if(button.getAttribute('aria-pressed')!==String(yes))button.setAttribute('aria-pressed',String(yes));
     const title=yes?'关闭画卷动态效果':'开启画卷动态效果';
     if(button.title!==title)button.title=title
   }
   const gallery=by('wss-bg-gallery-modal'),stage=by('wss-season-stage');
   const showing=gallery&&!gallery.classList.contains('hidden');
   const preview=showing&&peek&&by('waPeek')&&!by('waPeek').hidden;
   const body=document.body,zen=body.classList.contains('wss-zen-bg');
   const inGame=body.matches('.wss-in-battle,.in-battle-mode,[data-scene135~="battle"]');
   const lobby=body.matches('[data-scene135~="lobby"]');
   const masked=covered||body.classList.contains('wss-modal-open')||document.documentElement.matches('[data-scene135~="modal"],[data-screening]');
   const loading=by('wss-boot');
   const clear=!document.hidden&&!window.__WSS_TITLE_ACTIVE&&!inGame&&(!loading||loading.classList.contains('leaving'));
   const previousFront=front;
   front=clear&&!masked&&!showing&&(lobby||zen);
   const allowed=yes&&!window.Motion136?.small()&&!window.__WSS_PERF_ECO&&window.__WSS_PARTICLES!==false;
   astrolabe(front&&lobby&&!zen,allowed);
   let b,parent;
   if(yes&&preview&&!inGame){b=peek;parent=by('waPicture')}
   else if(yes&&!preview&&selected&&!window.__WSS_TITLE_ACTIVE&&!inGame&&selected.id===stage?.dataset.scene92&&stage?.dataset.quality==='hd'&&stage?.dataset.imported92!=='1'){
     b=selected;parent=stage.querySelector('.wss-custom-bg-layer.active')
   }
   // Custom stills may still use the ambient fallback. A live painting already has motes.
   const fallback=front&&!parent&&(!selected||yes);
   if(previousFront!==front||ambient!==fallback){ambient=fallback;window.dispatchEvent(new Event('wss-hall-visibility'))}
   const play=preview?!document.hidden:front;
   if(!parent||!b){
     current?.stop();current=null;lastParent=null;lastKey='';return
   }
   if(parent===lastParent&&lastKey===b.id&&current&&parent.querySelector('.sky-motion')){
     current.setPlaying(play);return
   }
   if(!play){current?.stop();current=null;lastParent=null;lastKey='';return}
   current?.stop();lastKey=b.id;lastParent=parent;
   current=create(parent,b,{preview:!!preview})
 };
 const update=()=>{if(queued)return;queued=true;queueMicrotask(refresh)};
 const gallery={create,get current(){return current},
   get managed(){return !!selected},
   get ambient(){return ambient},
   get front(){return front},
   get dialActive(){return !!(dial?.active&&dial.radius&&current?.playing)},
   turnDial,
   cover(value){if(covered!==value){covered=value;update()}},

   preview(b){peek=b;update();by('wss-season-stage')?.dispatchEvent(new Event('wssweather'))},
   select(b){selected=b;update()},
   refresh:update,
   bind(){
     if(open)return;open=true;
     const obs=new MutationObserver(update);
     for(let [el,key] of [[document.body,'class'],[by('wss-bg-gallery-modal'),'class'],[by('waPeek'),'hidden'],[by('title-splash-screen'),'class']]){
       if(el)obs.observe(el,{attributes:true,attributeFilter:[key]})
     }
     obs.observe(document.body,{attributes:true,attributeFilter:['class','data-scene135']});
     obs.observe(document.documentElement,{attributes:true,attributeFilter:['class','data-scene135','data-screening']});
     window.addEventListener('w66prefs',update);
     document.addEventListener('visibilitychange',update);reduce.addEventListener?.('change',update);
     window.addEventListener('wss-hall-ready',update);window.addEventListener('wss-entered',update);window.addEventListener('pagehide',()=>{current?.stop();current=null;astrolabe(false,false)});window.addEventListener('pageshow',update);
     by('sky-toggle')?.addEventListener('click',()=>{
       override=!enabled();try{localStorage.setItem('wss.art.motion',override?'1':'0')}catch{}update()
     });
     update()
   }
 };
 window.StellarMotion=gallery
})();