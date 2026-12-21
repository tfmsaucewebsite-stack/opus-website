/* Live 3D house + base/final compare, mounted under "Our work" on the home page.
   Ported from the Frenzy Design page and restyled for Opus. */
(function(){
"use strict";
const $=(s,r=document)=>r.querySelector(s), $$=(s,r=document)=>[...r.querySelectorAll(s)];
const reduceMotion=matchMedia("(prefers-reduced-motion: reduce)").matches;
const IMG={base:"assets/house/base.jpg?v=5",final:"assets/house/final.jpg?v=5"};

const HTML=`<div class="h3d">
  <div class="h3d-block">
    <div class="h3d-head">
      <div><p class="h3d-eyebrow">Live model · 3D visualization</p><h3>Walk around it before it's built.</h3></div>
      <p>A two-storey residence modelled in 3D. Drag to orbit, switch the light, or pull the floors apart.</p>
    </div>
    <div class="h3d-stage" id="h3dVp">
      <div class="h3d-sky day"></div><div class="h3d-sky golden on"></div><div class="h3d-sky night"></div>
      <canvas id="h3dCanvas" tabindex="0" aria-label="Live 3D model of a two-storey residence. Drag or use the arrow keys to orbit."></canvas>
      <div class="h3d-hud top"><span>Live model</span><span id="h3dTris">Tris —</span></div>
      <div class="h3d-hud bot"><span id="h3dView">Street view</span><span>Drag to orbit</span></div>
    </div>
    <div class="h3d-tools" id="h3dTools">
      <div class="h3d-g"><span>Shading</span><div class="h3d-seg">
        <button type="button" data-mode="render" aria-pressed="true">Render</button><button type="button" data-mode="clay" aria-pressed="false">Clay</button><button type="button" data-mode="wire" aria-pressed="false">Wire</button></div></div>
      <div class="h3d-g"><span>Lighting</span><div class="h3d-seg">
        <button type="button" data-light="day" aria-pressed="false"><i class="h3d-dot" style="background:#9cc3f5"></i>Day</button><button type="button" data-light="golden" aria-pressed="true"><i class="h3d-dot" style="background:#ffc24b"></i>Golden hour</button><button type="button" data-light="night" aria-pressed="false"><i class="h3d-dot" style="background:#5a4fd0"></i>Night</button></div></div>
      <div class="h3d-g"><span>Camera</span><div class="h3d-seg">
        <button type="button" data-view="street" aria-pressed="true">Street</button><button type="button" data-view="aerial" aria-pressed="false">Aerial</button><button type="button" data-view="side" aria-pressed="false">Side</button></div></div>
      <div class="h3d-g"><span>Floors</span><div class="h3d-seg"><button type="button" id="h3dExplode" aria-pressed="false">Explode</button></div></div>
    </div>
  </div>
  <div class="h3d-block" id="h3dCase">
    <div class="h3d-head">
      <div><p class="h3d-eyebrow">Featured project · Exterior visualization</p><h3>Base render to final.</h3></div>
      <p>The same residence taken from a flat base render to a golden-hour final with landscaping, sky and lit interiors. Drag across the image to compare.</p>
    </div>
    <div id="h3dCmp"></div>
    <div class="h3d-bar">
      <div class="h3d-seg" id="h3dCmpBtns">
        <button type="button" data-pos="100" aria-pressed="false">Base render</button><button type="button" data-pos="50" aria-pressed="true">Compare</button><button type="button" data-pos="0" aria-pressed="false">Final render</button></div>
      <button type="button" class="h3d-jump" id="h3dOrbit">Orbit this house in 3D ↑</button>
    </div>
    <dl class="h3d-facts">
      <div><dt>Project</dt><dd>Two-storey residence, street-facing exterior</dd></div>
      <div><dt>Base render</dt><dd>3D model with neutral grey light</dd></div>
      <div><dt>Final render</dt><dd>Golden hour, landscape, sky and interior glow</dd></div>
    </dl>
  </div>
</div>`;

/* ---------- three helpers ---------- */
const lin=hex=>new THREE.Color(hex).convertSRGBToLinear();
const std=(hex,rough,metal=0,extra={})=>new THREE.MeshStandardMaterial(Object.assign({color:lin(hex),roughness:rough,metalness:metal},extra));
const phys=(hex,rough,extra={})=>new THREE.MeshPhysicalMaterial(Object.assign({color:lin(hex),roughness:rough,metalness:0,clearcoat:1,clearcoatRoughness:0.08},extra));
function mkRenderer(canvas){const r=new THREE.WebGLRenderer({canvas,antialias:true,alpha:true});r.outputEncoding=THREE.sRGBEncoding;r.toneMapping=THREE.ACESFilmicToneMapping;r.toneMappingExposure=1.15;r.shadowMap.enabled=true;r.shadowMap.type=THREE.PCFSoftShadowMap;r.setClearColor(0x000000,0);return r;}
function makeEnv(renderer){
  const pm=new THREE.PMREMGenerator(renderer),s=new THREE.Scene();
  s.add(new THREE.Mesh(new THREE.BoxGeometry(20,20,20),new THREE.MeshBasicMaterial({color:0x2a2a33,side:THREE.BackSide})));
  const panel=(w,h,pos,rot,color)=>{const m=new THREE.Mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshBasicMaterial({color,side:THREE.DoubleSide}));m.position.set(...pos);m.rotation.set(...rot);s.add(m);};
  panel(9,5,[0,7,1],[Math.PI/2,0,0],0xffffff);panel(4,7,[-8,2,3],[0,Math.PI/2,0],0xeef0ff);panel(3,7,[8,1,-2],[0,-Math.PI/2,0],0xffd27d);panel(10,2,[0,1,-9],[0,0,0],0x6b6f99);
  const tex=pm.fromScene(s,0.035).texture;pm.dispose();return tex;
}
function canvasTex(w,h,paint,renderer){const c=document.createElement("canvas");c.width=w;c.height=h;paint(c.getContext("2d"),w,h);const t=new THREE.CanvasTexture(c);t.encoding=THREE.sRGBEncoding;t.anisotropy=renderer?renderer.capabilities.getMaxAnisotropy():4;return t;}
function paintWoodGrain(g,w,h){g.fillStyle="#a65e35";g.fillRect(0,0,w,h);let seed=11;const rnd=()=>(seed=(seed*16807)%2147483647)/2147483647;
  for(let i=0;i<70;i++){const x=rnd()*w,wd=1+rnd()*3,a=0.08+rnd()*0.18;g.fillStyle=rnd()>0.5?`rgba(70,32,14,${a})`:`rgba(230,160,110,${a*0.7})`;
    g.beginPath();g.moveTo(x,0);g.bezierCurveTo(x+6,h*0.3,x-6,h*0.7,x+2,h);g.lineTo(x+wd+2,h);g.bezierCurveTo(x-6+wd,h*0.7,x+6+wd,h*0.3,x+wd,0);g.fill();}}
function paintTile(g,w,h){g.fillStyle="#eadcc8";g.fillRect(0,0,w,h);g.fillStyle="#c9b79f";g.fillRect(0,h-3,w,3);g.fillRect(w-3,0,3,h);g.fillStyle="rgba(255,255,255,.35)";g.fillRect(0,0,w-3,2);}

function buildHouse(env,R){
  const s=new THREE.Scene();s.environment=env;
  const site=new THREE.Group(),GF=new THREE.Group(),UF=new THREE.Group(),RF=new THREE.Group();
  const model=new THREE.Group();model.add(site,GF,UF,RF);s.add(model);
  const wood=canvasTex(256,512,paintWoodGrain,R);wood.wrapS=wood.wrapT=THREE.RepeatWrapping;
  const tileTex=ry=>{const t=canvasTex(64,64,paintTile,R);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(3,ry);return t;};
  const M={
    plaster:std("#f1ebe5",0.86),plaster2:std("#e2dad3",0.9),trim:std("#25262c",0.45,0.25),
    wood:new THREE.MeshStandardMaterial({map:wood,roughness:0.6}),
    tileA:new THREE.MeshStandardMaterial({map:tileTex(15),roughness:0.55}),tileB:new THREE.MeshStandardMaterial({map:tileTex(13),roughness:0.55}),
    glass:phys("#26323b",0.04,{metalness:0.15,emissive:lin("#ffbe73"),emissiveIntensity:0.6}),
    rail:phys("#c9eef2",0.04,{transparent:true,opacity:0.25,depthWrite:false}),
    lamp:std("#fff2d6",0.4,0,{emissive:lin("#ffc979"),emissiveIntensity:0.8}),
    grass:std("#5b7d42",0.95),hedge:std("#3f6a37",0.9),leaf:std("#4d8a43",0.8,0,{flatShading:true}),leaf2:std("#6f9e48",0.8,0,{flatShading:true}),
    trunk:std("#5b3f2b",0.9),road:std("#2c2d33",0.92),walk:std("#d5cfc9",0.88),drive:std("#c6bfb8",0.8),line:std("#f3efe6",0.6),
    base:std("#1a1a1f",0.7),car:phys("#f4f4f4",0.22),carGlass:phys("#161b20",0.05),tyre:std("#151518",0.8),white:std("#f6f3f0",0.5)
  };
  const B=(x0,x1,y0,y1,z0,z1,mat,grp)=>{const m=new THREE.Mesh(new THREE.BoxGeometry(x1-x0,y1-y0,z1-z0),mat);m.position.set((x0+x1)/2,(y0+y1)/2,(z0+z1)/2);grp.add(m);return m;};
  const front=(x0,x1,y0,y1,z,grp)=>{B(x0,x1,y0,y1,z-0.06,z+0.01,M.glass,grp);const t=0.07,d0=z,d1=z+0.07;
    B(x0-t,x1+t,y1,y1+t,d0,d1,M.trim,grp);B(x0-t,x1+t,y0-t,y0,d0,d1,M.trim,grp);B(x0-t,x0,y0,y1,d0,d1,M.trim,grp);B(x1,x1+t,y0,y1,d0,d1,M.trim,grp);
    const xm=(x0+x1)/2,ym=(y0+y1)/2;B(xm-0.03,xm+0.03,y0,y1,d0,d1-0.01,M.trim,grp);B(x0,x1,ym-0.03,ym+0.03,d0,d1-0.01,M.trim,grp);};
  const side=(z0,z1,y0,y1,grp)=>{B(-5.02,-4.95,y0,y1,z0,z1,M.glass,grp);
    B(-5.07,-5.0,y0-0.06,y1+0.06,z0-0.06,z0,M.trim,grp);B(-5.07,-5.0,y0-0.06,y1+0.06,z1,z1+0.06,M.trim,grp);
    B(-5.07,-5.0,y1,y1+0.06,z0,z1,M.trim,grp);B(-5.07,-5.0,y0-0.06,y0,z0,z1,M.trim,grp);B(-5.45,-5.0,y1+0.12,y1+0.2,z0-0.12,z1+0.12,M.trim,grp);};
  B(-9,9,-0.6,0,-11,9,M.base,site);B(-9,9,0,0.02,-11,3.9,M.grass,site);B(-9,9,0,0.08,3.9,6.0,M.walk,site);B(-9,9,0,0.1,5.85,6.05,M.walk,site);B(-9,9,0,0.03,6.05,9,M.road,site);
  for(let x=-8.4;x<9;x+=2.4)B(x,x+1.2,0.03,0.04,7.45,7.6,M.line,site);
  B(2.0,4.9,0.02,0.06,-6,3.9,M.drive,site);B(-0.9,0.4,0.02,0.05,0,3.0,M.drive,site);
  B(-6.0,-1.3,0,1.5,3.0,3.2,M.plaster,site);B(-6.4,-6.2,0,1.5,-9.2,3.0,M.plaster,site);B(6.2,6.4,0,1.5,-9.2,3.0,M.plaster,site);B(-6.4,6.4,0,1.5,-9.4,-9.2,M.plaster,site);
  [-6.4,-1.3,1.6,4.9,6.2].forEach(px=>{B(px,px+0.4,0,1.9,2.9,3.3,M.plaster,site);B(px-0.05,px+0.45,1.9,2.04,2.85,3.35,M.lamp,site);B(px-0.06,px+0.46,2.04,2.1,2.84,3.36,M.white,site);});
  const gate=(x0,x1)=>{for(let j=0;j<10;j++){const y=0.22+j*0.135;B(x0+0.06,x1-0.06,y,y+0.09,3.06,3.14,M.wood,site);}
    B(x0,x1,1.6,1.66,3.04,3.16,M.trim,site);B(x0,x1,0.12,0.18,3.04,3.16,M.trim,site);B(x0,x0+0.06,0.12,1.66,3.04,3.16,M.trim,site);B(x1-0.06,x1,0.12,1.66,3.04,3.16,M.trim,site);};
  gate(-0.9,1.6);gate(5.3,6.2);
  [-5.3,-4.1,-2.9,-1.9].forEach(x=>B(x-0.06,x+0.06,0.85,1.0,3.2,3.26,M.lamp,site));
  [-6.5,-4.5,-2.5,-0.5,1.5].forEach(z=>B(-6.46,-6.4,0.85,1.0,z-0.06,z+0.06,M.lamp,site));
  const car=new THREE.Group();car.position.set(3.45,0.05,-2.7);site.add(car);
  B(-0.88,0.88,0.28,0.82,-2.05,2.05,M.car,car);B(-0.78,0.78,0.82,1.3,-1.15,0.85,M.carGlass,car);B(-0.76,0.76,1.28,1.34,-1.0,0.7,M.car,car);
  [[-0.86,1.3],[0.86,1.3],[-0.86,-1.3],[0.86,-1.3]].forEach(([x,z])=>{const w=new THREE.Mesh(new THREE.CylinderGeometry(0.33,0.33,0.22,24),M.tyre);w.rotation.z=Math.PI/2;w.position.set(x,0.33,z);car.add(w);});
  [-0.58,0.58].forEach(x=>B(x-0.2,x+0.2,0.62,0.72,2.03,2.07,M.lamp,car));
  let seed=7;const rnd=()=>(seed=(seed*16807)%2147483647)/2147483647;const ico=(r,d=0)=>new THREE.IcosahedronGeometry(r,d);
  const shrub=(x,y,z,sc,grp=site)=>{for(let i=0;i<5;i++){const m=new THREE.Mesh(ico(sc*(0.45+rnd()*0.35)),i%2?M.leaf:M.leaf2);m.position.set(x+(rnd()-0.5)*sc*1.3,y+rnd()*sc*0.6,z+(rnd()-0.5)*sc);m.scale.y=1.2+rnd()*0.5;m.rotation.set(rnd()*3,rnd()*3,0);grp.add(m);}};
  const tree=(x,z,h)=>{const t=new THREE.Mesh(new THREE.CylinderGeometry(0.12,0.2,h*0.55,10),M.trunk);t.position.set(x,h*0.275,z);site.add(t);for(let i=0;i<3;i++){const c=new THREE.Mesh(ico(h*(0.24+rnd()*0.08),1),i===1?M.leaf2:M.leaf);c.position.set(x+(rnd()-0.5)*1.2,h*(0.62+i*0.12),z+(rnd()-0.5)*1.2);site.add(c);}};
  for(let x=-5.5;x<=-1.8;x+=0.75)shrub(x,1.0,2.3,0.75);for(let x=-5.6;x<=-1.6;x+=1.0)shrub(x,0.15,3.6,0.45);
  shrub(4.4,0.5,-5.2,0.7);shrub(6.0,0.6,-1.5,0.5);B(7.0,8.8,0,1.25,-9,2.6,M.hedge,site);B(-8.8,-7.0,0,1.0,-9,-2,M.hedge,site);
  tree(-7.8,0.6,5.2);tree(7.9,3.3,4.6);tree(-7.6,-8.6,4.2);
  B(-5,0.6,0,3.4,-8,0,M.plaster,GF);B(0.6,4.55,0,3.4,-8,-6,M.plaster,GF);B(4.5,5.0,0,3.4,-0.3,0.2,M.plaster,GF);
  front(-4.7,-2.05,0.55,3.0,0,GF);B(-4.85,-1.9,3.02,3.1,0,0.55,M.trim,GF);B(-1.75,-1.0,0,3.8,0,0.1,M.tileA,GF);B(-1.22,-1.08,2.4,2.7,0.1,0.2,M.lamp,GF);
  B(-0.8,0.3,0,2.5,-0.02,0.03,M.wood,GF);B(-1.0,0.75,2.6,2.75,0,0.95,M.plaster,GF);B(1.4,2.4,0,2.3,-6.03,-5.98,M.wood,GF);
  [[-1.0,0.45],[-1.8,0.45],[-2.6,0.45]].forEach(([zc,w])=>side(zc-w/2,zc+w/2,0.9,2.9,GF));
  [1.6,2.8,4.0].forEach(x=>B(x-0.09,x+0.09,3.36,3.4,-2.2,-2.02,M.lamp,GF));
  B(-5.05,5.05,3.4,3.8,-8.05,0.25,M.plaster,UF);B(-5,0.6,3.8,7.0,-8,0,M.plaster,UF);B(0.6,4.55,3.8,7.0,-8,-2.2,M.plaster,UF);B(4.5,5.0,3.8,7.0,-0.3,0.2,M.plaster,UF);
  front(-4.7,-2.05,4.2,6.65,0,UF);B(-4.85,-1.9,6.72,6.8,0,0.55,M.trim,UF);B(-1.75,-1.0,3.8,7.0,0,0.1,M.tileB,UF);B(-1.22,-1.08,5.6,5.9,0.1,0.2,M.lamp,UF);
  B(-0.88,0.38,3.8,6.85,-0.03,0.01,M.trim,UF);for(let i=0;i<8;i++){const x0=-0.84+i*0.155;B(x0,x0+0.085,2.8,6.85,0,0.15,M.wood,UF);}
  B(0.95,3.95,3.8,6.5,-2.26,-2.19,M.glass,UF);[0.95,1.95,2.95,3.95].forEach(x=>B(x-0.035,x+0.035,3.8,6.5,-2.2,-2.15,M.trim,UF));
  B(0.95,3.95,6.5,6.57,-2.2,-2.15,M.trim,UF);B(0.72,4.5,3.8,4.82,0.13,0.17,M.rail,UF);B(0.72,4.5,4.82,4.88,0.1,0.2,M.trim,UF);
  [[1.7,-1.0],[3.4,-1.0]].forEach(([x,z])=>{B(x-0.28,x+0.28,3.8,4.22,z-0.26,z+0.26,M.trim,UF);B(x-0.32,x+0.32,4.22,4.32,z-0.3,z+0.3,M.white,UF);B(x-0.32,x+0.32,4.32,4.85,z-0.32,z-0.24,M.white,UF);});
  const tbl=new THREE.Mesh(new THREE.CylinderGeometry(0.28,0.28,0.05,24),M.trim);tbl.position.set(2.55,4.45,-1.0);UF.add(tbl);
  B(2.52,2.58,3.8,4.45,-1.03,-0.97,M.trim,UF);B(3.8,4.2,3.8,4.2,-1.9,-1.5,M.white,UF);shrub(4.0,4.45,-1.7,0.4,UF);
  [[-1.0,0.45],[-1.8,0.45],[-2.6,0.45]].forEach(([zc,w])=>side(zc-w/2,zc+w/2,4.3,6.3,UF));
  B(-5.15,5.15,7.0,7.55,-8.15,0.3,M.plaster,RF);B(-5.17,5.17,7.2,7.25,-8.17,0.32,M.plaster2,RF);B(0.55,5.16,6.72,7.0,0.04,0.32,M.trim,RF);
  B(0.6,4.5,6.96,7.0,-2.2,0.05,M.wood,RF);[1.5,2.6,3.7].forEach(x=>B(x-0.08,x+0.08,6.93,6.96,-0.7,-0.54,M.lamp,RF));B(-1.4,1.2,7.55,7.78,-5.0,-3.6,M.trim,RF);
  model.traverse(o=>{if(o.isMesh){o.castShadow=true;o.receiveShadow=true;}});
  [M.base,M.grass,M.walk,M.road,M.line,M.drive,M.rail].forEach(m=>model.traverse(o=>{if(o.isMesh&&o.material===m)o.castShadow=false;}));
  const sun=new THREE.DirectionalLight(0xffffff,2);sun.castShadow=true;sun.shadow.mapSize.set(matchMedia('(pointer:coarse)').matches?1024:2048, matchMedia('(pointer:coarse)').matches?1024:2048);
  Object.assign(sun.shadow.camera,{left:-13,right:13,top:13,bottom:-13,near:1,far:70});sun.shadow.bias=-0.0007;sun.shadow.normalBias=0.02;sun.shadow.camera.updateProjectionMatrix();
  sun.target.position.set(0,0,-1);s.add(sun,sun.target);
  const hemi=new THREE.HemisphereLight(0xffffff,0x333333,0.5);s.add(hemi);
  const pts=[[0xffc27a,1.4,7,[3.0,3.0,-1.8]],[0xffc27a,1.1,5,[-0.3,2.5,1.0]],[0xffc27a,1.0,6,[2.6,6.6,-0.5]],[0xffd6a0,0.8,6,[-3.4,1.4,2.6]]]
    .map(([c,i,d,p])=>{const l=new THREE.PointLight(c,0,d,2);l.position.set(...p);l.userData.base=i;s.add(l);return l;});
  const envMats=Object.values(M).filter(m=>m.isMeshStandardMaterial);envMats.forEach(m=>m.userData.envBase=m.envMapIntensity||1);
  return {scene:s,model,GF,UF,RF,M,sun,hemi,pts,envMats};
}

const VIEWS={street:{name:"Street view",az:-0.48,el:0.1,fitW:8.6,fitH:5.4,ty:3.4},aerial:{name:"Aerial view",az:-0.78,el:0.86,fitW:10.8,fitH:8.6,ty:0.6},side:{name:"Side view",az:-1.2,el:0.24,fitW:9.6,fitH:5.0,ty:2.5}};
const LIGHTS={
  day:{sun:[9,16,13],sunC:"#fff5e6",sunI:2.3,sky:"#d3e3ff",gnd:"#6d5f52",hemiI:0.75,exp:1.0,win:0.1,lamp:0.0,pt:0.0,envI:1.0},
  golden:{sun:[-16,5.5,8],sunC:"#ffaa5a",sunI:2.7,sky:"#a4b6e6",gnd:"#7a4a2c",hemiI:0.5,exp:1.1,win:0.9,lamp:0.9,pt:0.7,envI:0.8},
  night:{sun:[12,14,-5],sunC:"#8ea4ff",sunI:0.35,sky:"#2b2f66",gnd:"#120b1a",hemiI:0.32,exp:1.25,win:1.9,lamp:2.4,pt:2.2,envI:0.25}
};
let ctl=null, cleanup=[];

function initViewer(root){
  const vp=$("#h3dVp",root),canvas=$("#h3dCanvas",root),tools=$("#h3dTools",root);
  const setSky=k=>$$(".h3d-sky",vp).forEach(el=>el.classList.toggle("on",el.classList.contains(k)));
  let ok=false;try{const c=document.createElement("canvas");ok=!!(window.THREE&&(c.getContext("webgl")||c.getContext("experimental-webgl")));}catch(e){}
  if(!ok){canvas.remove();const img=document.createElement("img");img.src=IMG.final;img.alt="Final render of the residence";img.style.cssText="position:absolute;inset:0;width:100%;height:100%;object-fit:cover";vp.appendChild(img);tools.hidden=true;return;}
  const R=mkRenderer(canvas);R.setPixelRatio(Math.min(devicePixelRatio||1, matchMedia('(pointer:coarse)').matches?1.5:2));
  const env=makeEnv(R),Hs=buildHouse(env,R);
  const meshes=[];Hs.model.traverse(o=>{if(o.isMesh){o.userData.mat=o.material;meshes.push(o);}});
  let tris=0;meshes.forEach(o=>{const g=o.geometry;tris+=(g.index?g.index.count:g.attributes.position.count)/3;});
  $("#h3dTris",root).textContent="Tris "+Math.round(tris).toLocaleString("en-US");
  const clay=std("#ece9e4",0.85),wire=new THREE.MeshBasicMaterial({color:0xffffff,wireframe:true,transparent:true,opacity:0.42});
  const camera=new THREE.PerspectiveCamera(30,1,0.1,200),target=new THREE.Vector3(0.3,2.7,-1.2);
  const cur={az:VIEWS.street.az,el:VIEWS.street.el,r:30,ty:VIEWS.street.ty},goal={az:VIEWS.street.az,el:VIEWS.street.el,ty:VIEWS.street.ty,view:"street"};
  let aspect=1,scrollAz=0,explode=0,explodeGoal=0,dragging=false,lastTouch=0;
  const fitR=()=>{const v=VIEWS[goal.view],t=Math.tan(THREE.MathUtils.degToRad(15));return Math.max(v.fitH/t,v.fitW/(t*aspect));};
  const toT=p=>({sun:new THREE.Vector3(...p.sun).normalize(),sunC:new THREE.Color(p.sunC),sky:new THREE.Color(p.sky),gnd:new THREE.Color(p.gnd),sunI:p.sunI,hemiI:p.hemiI,exp:p.exp,win:p.win,lamp:p.lamp,pt:p.pt,envI:p.envI});
  let LT=toT(LIGHTS.golden);const L=toT(LIGHTS.golden),NUMS=["sunI","hemiI","exp","win","lamp","pt","envI"];
  function applyLight(k){L.sun.lerp(LT.sun,k).normalize();L.sunC.lerp(LT.sunC,k);L.sky.lerp(LT.sky,k);L.gnd.lerp(LT.gnd,k);NUMS.forEach(n=>L[n]+=(LT[n]-L[n])*k);
    Hs.sun.position.copy(Hs.sun.target.position).addScaledVector(L.sun,32);Hs.sun.color.copy(L.sunC);Hs.sun.intensity=L.sunI;
    Hs.hemi.color.copy(L.sky);Hs.hemi.groundColor.copy(L.gnd);Hs.hemi.intensity=L.hemiI;R.toneMappingExposure=L.exp;
    Hs.M.glass.emissiveIntensity=L.win;Hs.M.lamp.emissiveIntensity=L.lamp;Hs.pts.forEach(p=>p.intensity=p.userData.base*L.pt);Hs.envMats.forEach(m=>m.envMapIntensity=m.userData.envBase*L.envI);}
  const press=(attr,val)=>$$(`[data-${attr}]`,tools).forEach(b=>b.setAttribute("aria-pressed",String(b.dataset[attr]===val)));
  function setMode(m){meshes.forEach(o=>o.material=m==="render"?o.userData.mat:(m==="clay"?clay:wire));press("mode",m);kick();}
  function setLight(k){LT=toT(LIGHTS[k]);setSky(k);press("light",k);kick();}
  function setView(k){const v=VIEWS[k];goal.view=k;goal.az=v.az;goal.el=v.el;goal.ty=v.ty;$("#h3dView",root).textContent=v.name;press("view",k);kick();}
  $$("[data-mode]",tools).forEach(b=>b.addEventListener("click",()=>setMode(b.dataset.mode)));
  $$("[data-light]",tools).forEach(b=>b.addEventListener("click",()=>setLight(b.dataset.light)));
  $$("[data-view]",tools).forEach(b=>b.addEventListener("click",()=>setView(b.dataset.view)));
  const ex=$("#h3dExplode",root);ex.addEventListener("click",()=>{explodeGoal=explodeGoal?0:1;ex.setAttribute("aria-pressed",String(!!explodeGoal));ex.textContent=explodeGoal?"Assemble":"Explode";kick();});
  let down=false,lx=0,ly=0,ptype="mouse";
  canvas.addEventListener("pointerdown",e=>{down=true;dragging=true;lx=e.clientX;ly=e.clientY;ptype=e.pointerType;try{canvas.setPointerCapture(e.pointerId);}catch(_){}kick();});
  canvas.addEventListener("pointermove",e=>{if(!down)return;const dx=e.clientX-lx,dy=e.clientY-ly;lx=e.clientX;ly=e.clientY;goal.az-=dx*0.006;if(ptype==="mouse")goal.el=Math.min(1.15,Math.max(0.03,goal.el+dy*0.004));lastTouch=performance.now();});
  const up=()=>{down=false;dragging=false;lastTouch=performance.now();};["pointerup","pointercancel","lostpointercapture"].forEach(t=>canvas.addEventListener(t,up));
  canvas.addEventListener("keydown",e=>{const k=e.key;if(!["ArrowLeft","ArrowRight","ArrowUp","ArrowDown"].includes(k))return;e.preventDefault();
    if(k==="ArrowLeft")goal.az+=0.2;if(k==="ArrowRight")goal.az-=0.2;if(k==="ArrowUp")goal.el=Math.min(1.15,goal.el+0.1);if(k==="ArrowDown")goal.el=Math.max(0.03,goal.el-0.1);lastTouch=performance.now();kick();});
  const onScroll=()=>{const r=vp.getBoundingClientRect();const p=((r.top+r.height/2)-innerHeight/2)/innerHeight;scrollAz=reduceMotion?0:Math.max(-1,Math.min(1,p))*0.35;kick();};
  addEventListener("scroll",onScroll,{passive:true});
  function resize(){const r=vp.getBoundingClientRect();aspect=Math.max(0.2,r.width/Math.max(1,r.height));R.setSize(Math.max(1,r.width),Math.max(1,r.height),false);camera.aspect=aspect;camera.updateProjectionMatrix();}
  let raf=0,visible=true,t0=performance.now(),first=true,dead=false;
  function frame(now){raf=0;if(dead||!visible||document.hidden)return;
    const t=(now-t0)/1000,k=first?1:0.085,idle=!dragging&&now-lastTouch>2500&&!reduceMotion;
    const azT=goal.az+scrollAz+(idle?Math.sin(t*0.22)*0.07:0);explode+=(explodeGoal-explode)*(first?1:0.08);
    cur.az+=(azT-cur.az)*k;cur.el+=(goal.el-cur.el)*k;cur.ty+=(goal.ty-cur.ty)*k;cur.r+=(fitR()*(1+0.55*explode)-cur.r)*k;
    target.y=cur.ty+explode*3.2;
    camera.position.set(target.x+cur.r*Math.sin(cur.az)*Math.cos(cur.el),target.y+cur.r*Math.sin(cur.el),target.z+cur.r*Math.cos(cur.az)*Math.cos(cur.el));camera.lookAt(target);
    Hs.UF.position.y=explode*2.6;Hs.RF.position.y=explode*5.4;applyLight(first?1:0.06);first=false;
    R.render(Hs.scene,camera);raf=requestAnimationFrame(frame);}
  function kick(){if(!raf&&!dead&&visible&&!document.hidden)raf=requestAnimationFrame(frame);}
  const io=new IntersectionObserver(es=>{visible=es[0].isIntersecting;kick();});io.observe(vp);
  document.addEventListener("visibilitychange",kick);
  const ro=new ResizeObserver(()=>{resize();kick();});ro.observe(vp);
  resize();onScroll();kick();
  ctl={setMode,setLight,setView};
  cleanup.push(()=>{dead=true;if(raf)cancelAnimationFrame(raf);io.disconnect();ro.disconnect();removeEventListener("scroll",onScroll);document.removeEventListener("visibilitychange",kick);try{R.dispose();R.forceContextLoss();}catch(e){}});
}

const ARROWS=`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 6l-6 6 6 6M15 6l6 6-6 6"/></svg>`;
function initCompare(root){
  const host=$("#h3dCmp",root),btns=$$("#h3dCmpBtns button",root);
  host.innerHTML=`<div class="h3d-cmp"><img src="${IMG.final}" alt="Final render: the residence at golden hour with landscaping, sky and lit interiors" decoding="async">
    <img class="before" src="${IMG.base}" alt="Base render: the same residence as a plain 3D model on a grey background" decoding="async">
    <div class="h3d-line"><button type="button" class="h3d-handle" role="slider" aria-label="Compare base render and final render" aria-valuemin="0" aria-valuemax="100" aria-valuenow="50">${ARROWS}</button></div>
    <span class="h3d-tag l">Base render</span><span class="h3d-tag r">Final render</span></div>`;
  const el=host.firstElementChild,handle=$(".h3d-handle",el),tl=$(".h3d-tag.l",el),tr=$(".h3d-tag.r",el);
  let pos=50,anim=0,touched=false;
  function set(p){pos=Math.max(0,Math.min(100,p));el.style.setProperty("--pos",pos+"%");handle.setAttribute("aria-valuenow",String(Math.round(pos)));
    tl.style.opacity=pos<14?0:1;tr.style.opacity=pos>86?0:1;const k=pos>=99?"100":pos<=1?"0":"50";btns.forEach(b=>b.setAttribute("aria-pressed",String(b.dataset.pos===k)));}
  const user=()=>{touched=true;cancelAnimationFrame(anim);};
  const fromX=x=>{const r=el.getBoundingClientRect();set((x-r.left)/r.width*100);};
  let down=false,active=false,sx=0,sy=0,type="mouse";
  el.addEventListener("pointerdown",e=>{down=true;sx=e.clientX;sy=e.clientY;type=e.pointerType;active=type==="mouse";if(active){user();fromX(e.clientX);}try{el.setPointerCapture(e.pointerId);}catch(_){}});
  el.addEventListener("pointermove",e=>{if(!down)return;if(!active){const dx=Math.abs(e.clientX-sx),dy=Math.abs(e.clientY-sy);if(dx>6&&dx>dy){active=true;user();}else return;}fromX(e.clientX);});
  el.addEventListener("pointerup",e=>{if(down&&!active&&type!=="mouse"){user();fromX(e.clientX);}down=false;active=false;});
  ["pointercancel","lostpointercapture"].forEach(t=>el.addEventListener(t,()=>{down=false;active=false;}));
  handle.addEventListener("keydown",e=>{const k=e.key,step=e.shiftKey?20:5;if(k==="ArrowLeft"||k==="ArrowDown")set(pos-step);else if(k==="ArrowRight"||k==="ArrowUp")set(pos+step);else if(k==="Home")set(0);else if(k==="End")set(100);else return;user();e.preventDefault();});
  const animateTo=(to,dur=700)=>new Promise(res=>{cancelAnimationFrame(anim);if(reduceMotion){set(to);return res();}const from=pos,t0=performance.now();
    const step=now=>{const k=Math.min(1,(now-t0)/dur),e=k<.5?2*k*k:1-Math.pow(-2*k+2,2)/2;set(from+(to-from)*e);if(k<1)anim=requestAnimationFrame(step);else res();};anim=requestAnimationFrame(step);});
  btns.forEach(b=>b.addEventListener("click",()=>{touched=true;animateTo(+b.dataset.pos,650);}));
  set(50);
  if(!reduceMotion){const io=new IntersectionObserver(async es=>{if(!es[0].isIntersecting)return;io.disconnect();await new Promise(r=>setTimeout(r,300));
    for(const to of [74,26,50]){if(touched)return;await animateTo(to,750);}},{threshold:0.55});io.observe(host);cleanup.push(()=>io.disconnect());}
  $("#h3dOrbit",root).addEventListener("click",()=>{if(ctl)ctl.setView("street");$("#h3dVp",root).scrollIntoView({behavior:reduceMotion?"auto":"smooth",block:"center"});});
}

let threeP=null;
function loadThree(){ if(window.THREE) return Promise.resolve(); if(!threeP) threeP=new Promise((res,rej)=>{const sc=document.createElement("script");sc.src="https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js";sc.onload=res;sc.onerror=rej;document.head.appendChild(sc);}); return threeP; }
function mount(){
  cleanup.forEach(f=>{try{f();}catch(e){}});cleanup=[];ctl=null;
  const slot=document.getElementById("house3d");if(!slot||slot.dataset.ready)return;
  slot.dataset.ready="1";slot.innerHTML=HTML;
  initCompare(slot);
  const vp=$("#h3dVp",slot);
  const io=new IntersectionObserver(es=>{ if(!es.some(e=>e.isIntersecting)) return; io.disconnect();
    loadThree().then(()=>{ if(document.body.contains(vp)) try{initViewer(slot);}catch(e){console.error(e);} }).catch(()=>{}); },{rootMargin:"600px 0px"});
  io.observe(vp); cleanup.push(()=>io.disconnect());
}
function check(){const s=document.getElementById("house3d");if(s&&!s.dataset.ready)mount();else if(!s&&cleanup.length){cleanup.forEach(f=>{try{f();}catch(e){}});cleanup=[];}}
new MutationObserver(check).observe(document.documentElement,{childList:true,subtree:true});
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",check);else check();
})();
