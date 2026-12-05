/* Software depth-buffer renderer for the actual project display meshes.
   This module also runs in plain Node for pixel and camera verification. */
(function (host) {
  'use strict';
  const NEAR = 0.25;
  const pack = (r, g, b) => (255 << 24 | b << 16 | g << 8 | r) >>> 0;
  function cameraFor(scene) {
    const [dx,dy,dz] = scene.eye.map((v,i) => v-scene.target[i]);
    const dist=Math.hypot(dx,dy,dz);
    return {target:scene.target.slice(), distance:dist, azimuth:Math.atan2(dx,dz),
      elevation:Math.asin(Math.max(-1,Math.min(1,dy/dist))),height:scene.height,fov:scene.fov,
      scope:scene.scope,hidden:new Set(scene.hidden)};
  }
  function axes(cam,w,h) {
    const a=cam.azimuth, e=cam.elevation, sinA=Math.sin(a), cosA=Math.cos(a),
      sinE=Math.sin(e), cosE=Math.cos(e);
    const scale=cam.height ? h/(cam.height * (cam.scope==='全區' ? Math.max(1,1.38*h/w) : 1)) : h/(2*Math.tan(cam.fov*Math.PI/360));
    return {rx:cosA,rz:-sinA, ux:-sinA*sinE,uy:cosE,uz:-cosA*sinE,
      bx:sinA*cosE,by:sinE,bz:cosA*cosE,scale,perspective:!cam.height,
      tx:cam.target[0],ty:cam.target[1],tz:cam.target[2],distance:cam.distance,hw:w/2,hh:h/2};
  }
  function project(position,c) {
    const x=position[0]-c.tx,y=position[1]-c.ty,z=position[2]-c.tz;
    const d=c.distance-x*c.bx-y*c.by-z*c.bz;
    const k=c.scale/(c.perspective ? d : 1);
    return [c.hw+(x*c.rx+z*c.rz)*k,c.hh-(x*c.ux+y*c.uy+z*c.uz)*k,d];
  }
  function readGroups(meta,blob) {
    return meta.groups.map(g => {
      const v16=new Int16Array(blob,g.v,g.n*3),pos=new Float32Array(g.n*3);
      for(let k=0;k<pos.length;k++) pos[k]=v16[k]*g.s+g.h[k%3];
      const ids=new Uint16Array(blob,g.f,g.t*g.dim);
      const uv=g.u!=null?new Uint16Array(blob,g.u,g.n*2):null;
      const colors=new Uint32Array(g.t);
      const [r,green,b]=g.color;
      let radius=0;
      for(let k=0;k<pos.length;k+=3)radius=Math.max(radius,Math.hypot(pos[k]-g.h[0],pos[k+1]-g.h[1],pos[k+2]-g.h[2]));
      for(let i=0;i<g.t;i++) {
        let shade=1;
        if(g.dim===3 && !uv){
          const k0=ids[3*i]*3,k1=ids[3*i+1]*3,k2=ids[3*i+2]*3;
          const ax=pos[k1]-pos[k0],ay=pos[k1+1]-pos[k0+1],az=pos[k1+2]-pos[k0+2];
          const bx=pos[k2]-pos[k0],by=pos[k2+1]-pos[k0+1],bz=pos[k2+2]-pos[k0+2];
          const nx=ay*bz-az*by,ny=az*bx-ax*bz,nz=ax*by-ay*bx,len=Math.hypot(nx,ny,nz)||1;
          // Symmetric fill supports the original double-sided materials.
          shade = .69+.29*Math.abs((-.42*nx+.83*ny+.36*nz)/len);
        }
        colors[i]=pack(Math.round(r*shade),Math.round(green*shade),Math.round(b*shade));
      }
      const uvDecoded=uv?new Float32Array(g.n*2):null;
      if(uv){const a=g.uvMap||[0,1,0,1];for(let i=0;i<g.n;i++){uvDecoded[2*i]=a[0]+a[1]*uv[2*i]/65535;uvDecoded[2*i+1]=a[2]+a[3]*uv[2*i+1]/65535;}}
      return {...g,pos,ids,uv:uvDecoded,colors,radius,screen:new Float32Array(g.n*5)};
    }).sort((a,b)=>Number(!!a.alpha)-Number(!!b.alpha));
  }
  function draw(groups,cam,w,h,pixels,depth,texture) {
    const c=axes(cam,w,h), bg=pack(235,239,233);
    pixels.fill(bg);depth.fill(-Infinity);
    function tri(ax,ay,ad,au,av,bx,by,bd,bu,bv,cx,cy,cd,cu,cv,color,tex) {
      const minX=Math.max(0,Math.floor(Math.min(ax,bx,cx))), maxX=Math.min(w-1,Math.ceil(Math.max(ax,bx,cx)));
      const minY=Math.max(0,Math.floor(Math.min(ay,by,cy))), maxY=Math.min(h-1,Math.ceil(Math.max(ay,by,cy)));
      if(maxX<minX||maxY<minY)return;
      const x1=bx-ax,x2=cx-ax,y1=by-ay,y2=cy-ay,det=x1*y2-x2*y1;
      if(Math.abs(det)<.022)return;
      const ibx=y2/det,iby=-x2/det,icx=-y1/det,icy=x1/det;
      let bRow=(minX+.5-ax)*ibx+(minY+.5-ay)*iby;
      let cRow=(minX+.5-ax)*icx+(minY+.5-ay)*icy;
      const db=bd-ad,dc=cd-ad, px=ibx*db+icx*dc;
      let u1,u2,v1,v2;
      if(tex){u1=bu-au;u2=cu-au;v1=bv-av;v2=cv-av;}
      for(let y=minY;y<=maxY;y++,bRow+=iby,cRow+=icy){
        let b=bRow,k=cRow,off=y*w+minX,d=ad+bRow*db+cRow*dc;
        for(let x=minX;x<=maxX;x++,off++,b+=ibx,k+=icx,d+=px){
          if(b<-.000001||k<-.000001||b+k>1.000001||d<=depth[off])continue;
          depth[off]=d;
          if(tex){
            const m=c.perspective ? 1/d : 1;
            let fu=(au+b*u1+k*u2)*m,fv=(av+b*v1+k*v2)*m;
            if(tex.repeat){fu-=Math.floor(fu);fv-=Math.floor(fv);}
            const u=Math.max(0,Math.min(tex.w-1,fu*tex.w|0));
            const v=Math.max(0,Math.min(tex.h-1,fv*tex.h|0));
            const sample=tex.colors[v*tex.w+u];
            if(tex.alpha){
              const alpha=(sample>>>24)/255*tex.alpha,other=1-alpha,under=pixels[off];
              pixels[off]=pack((sample&255)*alpha+(under&255)*other,((sample>>>8)&255)*alpha+((under>>>8)&255)*other,((sample>>>16)&255)*alpha+((under>>>16)&255)*other);
            }else pixels[off]=sample;
          }else pixels[off]=color;
        }
      }
    }
    function clippedTriangle(vertices,color,tex) {
      const clipped=[];
      for(let i=0;i<3;i++){
        const a=vertices[i],b=vertices[(i+1)%3];
        if(a[2]>=NEAR)clipped.push(a);
        if((a[2]>=NEAR)!==(b[2]>=NEAR)){
          const f=(NEAR-a[2])/(b[2]-a[2]);clipped.push(a.map((q,k)=>q+(b[k]-q)*f));
        }
      }
      if(clipped.length<3)return;
      const projected=clipped.map(v=>{
        const z=Math.max(NEAR,v[2]), q=c.perspective ? 1/z : 1;
        return [c.hw+v[0]*q*c.scale,c.hh-v[1]*q*c.scale,c.perspective?q:-z,v[3]*q,v[4]*q];
      });
      for(let k=1;k<projected.length-1;k++)tri(...projected[0],...projected[k],...projected[k+1],color,tex);
    }
    function drawLine(ax,ay,ad,bx,by,bd,color){
      const dx=bx-ax,dy=by-ay;
      // Intersect the visible screen before stepping for near-plane perspective views.
      let lo=0,hi=1;
      for(const [a,b,max] of [[ax,dx,w-1],[ay,dy,h-1]]){
        if(!b){if(a<0||a>max)return;continue;}
        const u=-a/b,v=(max-a)/b; lo=Math.max(lo,Math.min(u,v));hi=Math.min(hi,Math.max(u,v));
      }
      if(hi<lo)return;
      const n=Math.max(1,Math.ceil(Math.max(Math.abs(dx),Math.abs(dy))*(hi-lo)));
      for(let k=0;k<=n;k++){
        const f=lo+(hi-lo)*k/n, x=Math.round(ax+f*dx),y=Math.round(ay+f*dy);
        if(x<0||y<0||x>=w||y>=h)continue;
        const at=y*w+x,d=ad+f*(bd-ad),tol=c.perspective?Math.abs(d*d)*.08:.08;
        if(d+tol>=depth[at]){pixels[at]=color;depth[at]=Math.max(d,depth[at]);}
      }
    }
    for(const g of groups){
      if(cam.hidden.has(g.layer))continue;
      const cc=project(g.h,c),rad=g.radius;
      if(cc[2]+rad<NEAR)continue;
      if(!c.perspective || cc[2]-rad>NEAR){
        const rp=rad*c.scale/(c.perspective?cc[2]-rad:1);
        if(cc[0]+rp<0||cc[0]-rp>w||cc[1]+rp<0||cc[1]-rp>h)continue;
      }
      const S=g.screen,src=g.pos,F=g.ids,U=g.uv,tex=U&&(g.texture==='grid'?texture?.grid:texture);
      for(let ix=0,at=0,sp=0;ix<g.n;ix++,at+=3,sp+=5){
        const x=src[at]-c.tx,y=src[at+1]-c.ty,z=src[at+2]-c.tz;
        const vx=x*c.rx+z*c.rz, vy=x*c.ux+y*c.uy+z*c.uz;
        const d=c.distance-x*c.bx-y*c.by-z*c.bz;
        const q=c.perspective?1/d:1;S[sp]=c.hw+vx*q*c.scale;S[sp+1]=c.hh-vy*q*c.scale;S[sp+2]=c.perspective?q:-d;S[sp+3]=vx;S[sp+4]=vy;
      }
      for(let face=0,off=0;face<g.t;face++,off+=g.dim){
        const ai=F[off],bi=F[off+1],A=ai*5,B=bi*5,az=S[A+2],bz=S[B+2];
        if(g.dim===2){
          if(c.perspective&&(az<=0||bz<=0||az>1/NEAR||bz>1/NEAR))continue;
          drawLine(S[A],S[A+1],az,S[B],S[B+1],bz,g.colors[face]);continue;
        }
        const ci=F[off+2],C=ci*5,cz=S[C+2];
        if(c.perspective && (az<=0||bz<=0||cz<=0||az>1/NEAR||bz>1/NEAR||cz>1/NEAR)){
          if((az<=0||az>1/NEAR)&&(bz<=0||bz>1/NEAR)&&(cz<=0||cz>1/NEAR))continue;
          const verts=[ai,bi,ci].map(i=>[S[i*5+3],S[i*5+4],1/S[i*5+2],U?U[2*i]:0,U?U[2*i+1]:0]);clippedTriangle(verts,g.colors[face],tex);continue;
        }
        if(!tex){tri(S[A],S[A+1],az,0,0,S[B],S[B+1],bz,0,0,S[C],S[C+1],cz,0,0,g.colors[face],null);}
        else{
          const aq=c.perspective?az:1,bq=c.perspective?bz:1,cq=c.perspective?cz:1;
          tri(S[A],S[A+1],az,U[ai*2]*aq,U[ai*2+1]*aq,S[B],S[B+1],bz,U[bi*2]*bq,U[bi*2+1]*bq,S[C],S[C+1],cz,U[ci*2]*cq,U[ci*2+1]*cq,g.colors[face],tex);
        }
      }
    }
    return c;
  }
  const api={cameraFor,axes,project,readGroups,draw};
  if(typeof module==='object' && module.exports)module.exports=api;else host.HutoupiRaster=api;
})(typeof window!=='undefined'?window:this);
