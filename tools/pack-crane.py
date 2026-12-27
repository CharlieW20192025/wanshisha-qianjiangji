"""Build one offline file from exactly the same sources loaded by the game."""
import base64,json,re,sys
from pathlib import Path
base=Path(__file__).resolve().parents[1]
def read(name):
    return (base/name).read_text(encoding='utf-8-sig')
def b64(p):
    return base64.b64encode(p.read_bytes()).decode('ascii')
def inline(m):
    key=m.group(1)
    assert key in assets,key
    return 'var(--art-'+key+')'
assets={p.stem:b64(p) for p in sorted((base/'ink/crane-edge').glob('*.webp'))}
assert len(assets)==37 and 'dusk' in assets,len(assets)
css=read('crane-edge.css')+'\n'+read('crane-road.css')+'\n'+read('crane-armory.css')+'\n'+read('crane-selection.css')
css=re.sub(r'url\(["\x27]?ink/crane-edge/([a-z0-9_-]+)\.webp["\x27]?\)',inline,css)
css_keys=sorted(set(re.findall(r'var\(--art-([a-z0-9_-]+)\)',css)))
keys=read('keys90.js')
mouse=keys[keys.index('function field('):keys.index('function consume(',keys.index('function field('))]
assert 'function mousePair' in mouse
solo=read('crane-solo.js').replace('/* INSERT_SHARED_MOUSE */',mouse)
package=["crane-smith.js","crane-arms.js","crane-road.js","crane-tactics.js","crane-core.js","crane-view.js","crane-vault.js","crane-armory.js","crane-horizon.js","crane-edge.js"]
code=solo+'\n'+'\n'.join(read(name) for name in package)
code=code.replace("img.src=art+key+'.webp';","img.src=window.CraneAssets[key];")
code=re.sub(r'<link rel="stylesheet" href="crane-(?:edge|road|armory|selection)\.css[^"]*">','',code)
code=code.replace("canvas=$('#battle');","root.prepend(document.querySelector('#moduleStyle').content.cloneNode(true));canvas=$('#battle');")
assert 'img.src=window.CraneAssets' in code and '<link rel="stylesheet"' not in code
assert '</script' not in code
assert 'url(ink/' not in css and 'url("ink/' not in css
font=b64(base/'ink/ma89.woff2')
bounds=read('crane-entry.css').split('#title-splash-screen')[0]
html="""<!doctype html>
<html lang="zh-CN"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover,user-scalable=no"><title>鹤刃行 · 笔走轻锋</title>
<style>"""+bounds+"""
@font-face{font-family:Chiling;src:url(data:font/woff2;base64,"""+font+""") format('woff2');font-display:swap}
body{margin:0;min-height:100dvh;display:grid;align-items:center;background:#11212b var(--art-cover) 70% center/cover;color:#ffe6ab;font:16px "Microsoft YaHei",sans-serif}
main{margin:8vw 7vw;max-width:620px}
main h1{font:clamp(52px,9vw,138px)/1 Chiling,KaiTi,serif;margin:0;text-shadow:0 6px 18px #001a21}
main p{letter-spacing:.14em;text-shadow:0 2px 6px black}
#edge-cover{display:block;margin-top:2em;padding:14px 33px;font:clamp(24px,3vw,38px) Chiling,KaiTi,serif;background:linear-gradient(105deg,#d9a660,#ffdd98);color:#371907;border:2px solid #ffefbc;border-radius:5px 18px;cursor:pointer;box-shadow:0 6px 18px #1d0e0b80}
#keys90{max-width:min(86vw,790px);max-height:82vh;color:#ffe7bd;background:linear-gradient(128deg,#0c2931,#0b1d28);border:1px solid #b28c4f;border-radius:5px 22px;padding:2vw}
#keys90::backdrop{background:#06111dd7}
#keys90 button{background:#163343;border:1px solid #9c8159;color:inherit;border-radius:3px 9px;padding:.55em .65em;font:inherit;cursor:pointer}
#keys90 output{display:block;color:#95ebd2;margin:.8em 0}
#keys90 .waiting,#keys90 #dismissKeys{background:#ffdf94;color:#211a11}
#keys90 .shortcuts{display:grid;grid-template-columns:repeat(auto-fill,minmax(127px,1fr));gap:.45em}
@media(max-width:570px){#keys90{font-size:13px}}
</style></head><body><main><h1>鹤刃行</h1><p>逐关闯关　·　连战六将　·　无尽模式</p><button id="edge-cover">重入江湖 ›</button></main>
<dialog id="keys90" aria-label="修改按键"><h2>按键设置</h2><div class="shortcuts"></div><output></output><button id="defaultKeys">恢复默认</button> <button id="dismissKeys">完成</button></dialog>
<template id="moduleStyle"><style>"""+css+"""</style></template>
<script>
(()=>{
const encoded="""+json.dumps(assets,separators=(',',':'))+""";
const bank=Object.create(null);
window.CraneAssets=new Proxy(bank,{get(map,k){
  if(map[k])return map[k];
  if(!encoded[k])return '';
  let a;
  if(typeof Uint8Array.fromBase64==='function')a=Uint8Array.fromBase64(encoded[k]);
  else{
    const bytes=atob(encoded[k]);a=new Uint8Array(bytes.length);
    for(let i=0;i<a.length;i++)a[i]=bytes.charCodeAt(i);
  }
  delete encoded[k];
  const url=URL.createObjectURL(new Blob([a],{type:'image/webp'}));
  document.documentElement.style.setProperty('--art-'+k,'url("'+url+'")');
  return map[k]=url;
}});
for(const k of """+json.dumps(css_keys)+""")void CraneAssets[k];
})();
</script>
<script>"""+code+"""
</script><script>document.querySelector('#edge-cover').click()</script>
<!-- Ma Shan Zheng. """+read('ink/MaShanZheng-OFL.txt').replace('--','- -')+""" --></body></html>"""
target=Path(sys.argv[1]) if len(sys.argv)>1 else base.parent/'鹤刃行.html'
target.parent.mkdir(exist_ok=True,parents=True)
target.write_bytes(html.encode('utf8'))
print(target, target.stat().st_size, len(assets), 'images')
