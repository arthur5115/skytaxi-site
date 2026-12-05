(() => {
  'use strict';
  const R=window.HutoupiRaster;
  const el=id=>document.getElementById(id), canvas=el('surface'), note=el('notice'), view=el('stage'), select=el('scene');
  const ctx=canvas.getContext('2d',{alpha:false});
  let model,groups,cam,texture,frame,buffer,depth,queued=false,selected=0,redrawQuality=0,highTimer=0;
  const pins={},touches=new Map();
  const captured=(p)=>({x:p.clientX,y:p.clientY});
  const scopeButtons=[...el('stations').querySelectorAll('button')];
  function schedule(moving=false){
    if(moving){redrawQuality=1;clearTimeout(highTimer);highTimer=setTimeout(()=>{redrawQuality=0;schedule();},150);}
    if(!cam||queued)return;queued=true;
    requestAnimationFrame(()=>{
      queued=false;
      const cw=canvas.clientWidth,ch=canvas.clientHeight;if(cw<2||ch<2)return;
      const k=Math.min(window.devicePixelRatio||1,1.25,(redrawQuality?720:1280)/Math.max(cw,ch));
      const w=Math.max(1,Math.round(cw*k)),h=Math.max(1,Math.round(ch*k));
      if(!frame||w!==canvas.width||h!==canvas.height){canvas.width=w;canvas.height=h;frame=ctx.createImageData(w,h);buffer=new Uint32Array(frame.data.buffer);depth=new Float32Array(w*h);}
      const basis=R.draw(groups,cam,w,h,buffer,depth,texture);ctx.putImageData(frame,0,0);
      for(const [scope,pin] of Object.entries(pins)){
        const [x,y,d]=R.project(model.pins[scope],basis);
        pin.hidden=cam.scope!=='全區'||d<=0||x<0||y<0||x>w||y>h;
        if(!pin.hidden){pin.style.left=(x/w*100)+'%';pin.style.top=(y/h*100)+'%';}
      }
      canvas.dataset.ready='true';
    });
  }
  function setScene(index){
    selected=index;const scene=model.cameras[index];cam=R.cameraFor(scene);
    scopeButtons.forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.scope===scene.scope)));
    select.replaceChildren();
    model.cameras.forEach((c,i)=>{if(c.scope===scene.scope)select.add(new Option(c.name,String(i),false,i===index));});
    el('current').textContent=model.stations[scene.scope];schedule();
  }
  function zoom(ratio){
    if(!cam||!Number.isFinite(ratio)||ratio<=0)return;
    if(cam.height)cam.height=Math.min(16000,Math.max(4,cam.height*ratio));
    else cam.distance=Math.max(.7,Math.min(14000,cam.distance*ratio));schedule(true);
  }
  function orbit(dx,dy){
    if(!cam)return;cam.azimuth-=dx*.009;cam.elevation=Math.max(-1.553,Math.min(1.569,cam.elevation+dy*.007));schedule(true);
  }
  function pan(dx,dy){
    if(!cam)return;
    const b=R.axes(cam,canvas.clientWidth,canvas.clientHeight);
    const k=(b.perspective?cam.distance:1)/b.scale;
    cam.target[0]+=(-dx*b.rx+dy*b.ux)*k;cam.target[1]+=dy*b.uy*k;
    cam.target[2]+=(-dx*b.rz+dy*b.uz)*k;schedule(true);
  }
  function pinchPair(){
    const [a,b]=[...touches.values()];return [Math.hypot(a.x-b.x,a.y-b.y),(a.x+b.x)/2,(a.y+b.y)/2];
  }
  canvas.addEventListener('pointerdown',e=>{if(!cam)return;canvas.setPointerCapture(e.pointerId);touches.set(e.pointerId,captured(e));canvas.focus({preventScroll:true});});
  canvas.addEventListener('pointermove',e=>{
    if(!touches.has(e.pointerId)||!cam)return;
    const before=touches.size===2?pinchPair():null, prev=touches.get(e.pointerId);touches.set(e.pointerId,captured(e));
    if(before){const after=pinchPair();if(after[0]>0)zoom(before[0]/after[0]);pan(after[1]-before[1],after[2]-before[2]);}
    else if(touches.size===1){const dx=e.clientX-prev.x,dy=e.clientY-prev.y;if(e.shiftKey||e.buttons===2||e.buttons===4)pan(dx,dy);else orbit(dx,dy);}
  });
  ['pointerup','pointercancel','lostpointercapture'].forEach(event=>canvas.addEventListener(event,e=>touches.delete(e.pointerId)));
  canvas.addEventListener('wheel',e=>{e.preventDefault();zoom(Math.exp(Math.max(-1,Math.min(1,e.deltaY*(e.deltaMode?0.05:0.0015)))));},{passive:false});
  canvas.addEventListener('contextmenu',e=>e.preventDefault());
  canvas.addEventListener('keydown',e=>{
    const action={ArrowLeft:()=>orbit(-10,0),ArrowRight:()=>orbit(10,0),ArrowUp:()=>orbit(0,10),ArrowDown:()=>orbit(0,-10),
      '+':()=>zoom(.8),'=':()=>zoom(.8),'-':()=>zoom(1.25),Home:()=>setScene(selected)}[e.key];
    if(action&&cam){e.preventDefault();action();}
  });
  el('in').onclick=()=>zoom(.76);el('out').onclick=()=>zoom(1.32);el('reset').onclick=()=>cam&&setScene(selected);
  select.onchange=()=>model&&setScene(Number(select.value));
  scopeButtons.forEach(b=>b.addEventListener('click',()=>{if(model)setScene(model.cameras.findIndex(c=>c.scope===b.dataset.scope));}));
  new ResizeObserver(()=>schedule()).observe(view);
  async function textureFrom(url){
    const image=new Image();image.src=url;await image.decode();
    const tmp=document.createElement('canvas');tmp.width=image.naturalWidth;tmp.height=image.naturalHeight;
    const t=tmp.getContext('2d',{willReadFrequently:true});t.drawImage(image,0,0);
    return {w:tmp.width,h:tmp.height,colors:new Uint32Array(t.getImageData(0,0,tmp.width,tmp.height).data.buffer)};
  }
  async function readFile(path,kind){const res=await fetch(path);if(!res.ok)throw Error(path);return res[kind]();}
  async function load(){
    const [meta,bin]=await Promise.all([readFile('model.json','json'),readFile('model.bin','arrayBuffer')]);
    model=meta;groups=R.readGroups(meta,bin);
    for(const key of Object.keys(model.pins)){const pin=document.createElement('span');pin.className='pin';pin.textContent=key;el('pins').append(pin);pins[key]=pin;}
    const start=new URLSearchParams(location.search).get('station');const ix=model.cameras.findIndex(c=>c.scope===start);
    setScene(Math.max(0,ix));note.hidden=true;
    try{texture=await textureFrom('terrain.jpg');schedule();const grid=await textureFrom('gridshell.png');grid.alpha=groups.find(g=>g.texture==='grid')?.alpha||.85;grid.repeat=true;texture.grid=grid;schedule();}catch{/* The terrain geometry stays available if the orthophoto fails. */}
  }
  (ctx?load():Promise.reject(Error('Canvas 2D'))).catch(()=>{
    note.hidden=false;note.replaceChildren(document.createTextNode('此裝置未能載入模型。'));
    const link=document.createElement('a');link.href='../Viewer.html?mode=still';link.textContent='開啟五張模型視圖';note.append(link);
  });
})();
