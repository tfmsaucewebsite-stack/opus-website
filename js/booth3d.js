/* Live 3D exhibition stand (Watix Energy) + clay/final compare, mounted under the house showcase. */
(function(){
"use strict";
const $=(s,r=document)=>r.querySelector(s), $$=(s,r=document)=>[...r.querySelectorAll(s)];
const reduceMotion=matchMedia("(prefers-reduced-motion: reduce)").matches, coarse=matchMedia("(pointer:coarse)").matches;
const V="?v=1", DIR="/assets/booth/";
const SHOTS={front:{r:"1600 / 729",n:"front corner"},side:{r:"1600 / 843",n:"entrance side"},aerial:{r:"1600 / 1056",n:"aerial view"}};
const src=(s,k)=>DIR+s+"-"+k+".webp"+V;
const seg=(attr,items,on)=>items.map(([k,t,c])=>`<button type="button" data-${attr}="${k}" aria-pressed="${k===on}">${c?`<i class="h3d-dot" style="background:${c}"></i>`:""}${t}</button>`).join("");

const HTML=`<div class="h3d b3d">
  <div class="h3d-block">
    <div class="h3d-head">
      <div><p class="h3d-eyebrow">Live model · Exhibition stand</p><h3>Step inside the stand.</h3></div>
      <p>Watix Energy's exhibition stand as a live 3D model. Drag to orbit, jump to an area, change the light, or lift the canopy off.</p>
    </div>
    <div class="h3d-stage b3d-stage" data-stage>
      <div class="h3d-sky show on"></div><div class="h3d-sky hallday"></div><div class="h3d-sky hallnight"></div>
      <canvas tabindex="0" aria-label="Live 3D model of the Watix Energy exhibition stand. Drag or use the arrow keys to orbit, plus and minus to zoom."></canvas>
      <div class="b3d-load" role="status"><span>Loading 3D model</span><i><b></b></i></div>
      <div class="h3d-hud top"><span>Live model</span><span data-tris>Tris —</span></div>
      <div class="h3d-hud bot"><span data-name>Corner view</span><span>Drag to orbit</span></div>
    </div>
    <div class="h3d-tools" data-tools>
      <div class="h3d-g"><span>Shading</span><div class="h3d-seg">${seg("mode",[["render","Render"],["clay","Clay"],["wire","Wire"]],"render")}</div></div>
      <div class="h3d-g"><span>Lighting</span><div class="h3d-seg">${seg("light",[["show","Show lights","#ffc24b"],["hallday","Daylight","#9cc3f5"],["hallnight","Night","#5a4fd0"]],"show")}</div></div>
      <div class="h3d-g"><span>Camera</span><div class="h3d-seg">${seg("view",[["corner","Corner"],["aerial","Aerial"],["lounge","Lounge"],["desk","Reception"]],"corner")}</div></div>
      <div class="h3d-g"><span>Structure</span><div class="h3d-seg"><button type="button" data-explode aria-pressed="false">Explode</button></div></div>
      <div class="h3d-g"><span>Zoom</span><div class="h3d-seg"><button type="button" data-zoom="-1" aria-label="Zoom out">−</button><button type="button" data-zoom="1" aria-label="Zoom in">+</button></div></div>
    </div>
  </div>
  <div class="h3d-block b3d-case">
    <div class="h3d-head">
      <div><p class="h3d-eyebrow">Watix Energy · Stand visualization</p><h3>Clay model to final stand.</h3></div>
      <p>The same stand from an unpainted 3D model to the finished design with brand colours, wall graphics and show lighting. Drag across the image to compare.</p>
    </div>
    <div class="h3d-cmp b3d-cmp"><img class="after" src="${src("front","final")}" alt="Final render of the Watix Energy stand" loading="lazy" decoding="async"><img class="before" src="${src("front","base")}" alt="Clay render of the same stand" loading="lazy" decoding="async">
      <div class="h3d-line"><button type="button" class="h3d-handle" role="slider" aria-label="Compare clay render and final render" aria-valuemin="0" aria-valuemax="100" aria-valuenow="50"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 6l-6 6 6 6M15 6l6 6-6 6"/></svg></button></div>
      <span class="h3d-tag l">Clay render</span><span class="h3d-tag r">Final render</span></div>
    <div class="h3d-bar">
      <div class="h3d-seg" data-pos-btns>${seg("pos",[["100","Clay render"],["50","Compare"],["0","Final render"]],"50")}</div>
      <div class="h3d-seg" data-shots>${seg("shot",[["front","Front"],["side","Side"],["aerial","Aerial"]],"front")}</div>
      <button type="button" class="h3d-jump" data-orbit>Orbit this stand in 3D ↑</button>
    </div>
    <dl class="h3d-facts">
      <div><dt>Project</dt><dd>Watix Energy exhibition stand, two open sides</dd></div>
      <div><dt>Clay render</dt><dd>3D model in one neutral material</dd></div>
      <div><dt>Final render</dt><dd>Brand colours, graphics, furniture and lighting</dd></div>
    </dl>
  </div>
</div>`;

/* target x,y,z then azimuth, elevation, fitted width and height */
const VIEWS={
  corner:{name:"Corner view",t:[2.2,3,.7],az:-.86,el:.17,w:21,h:11.4},
  aerial:{name:"Aerial view",t:[2.2,1.6,.2],az:-.8,el:.88,w:20,h:19},
  lounge:{name:"Lounge",t:[4.9,1.9,-1.9],az:-1.2,el:.2,w:8.4,h:5.8},
  desk:{name:"Reception",t:[-.6,1.7,5],az:-.62,el:.2,w:7.6,h:5.8}
};
const LIGHTS={
  show:{sun:[-7,16,13],sunC:"#fff3e4",sunI:.55,sky:"#dfe3ee",gnd:"#5a5048",hemiI:.3,exp:.98,led:3.4,screen:.95,gfx:.2,pt:.6,spot:2.1,envI:.42,floor:"#3a3a3f",line:"#ffffff",lineO:.6},
  hallday:{sun:[-7,17,12],sunC:"#ffffff",sunI:1.35,sky:"#f2f6ff",gnd:"#9a948c",hemiI:.42,exp:.86,led:1.2,screen:.5,gfx:.04,pt:0,spot:.2,envI:.62,floor:"#77777c",line:"#1d2430",lineO:.75},
  hallnight:{sun:[-10,14,8],sunC:"#8ea4ff",sunI:.3,sky:"#3a4080",gnd:"#1a1424",hemiI:.38,exp:1.15,led:5.5,screen:1.4,gfx:.3,pt:1.2,spot:2.2,envI:.28,floor:"#17182a",line:"#b9c4ff",lineO:.6}
};
let ctl=null,cleanup=[];

function loadScript(u){return new Promise((res,rej)=>{const s=document.createElement("script");s.src=u;s.onload=res;s.onerror=rej;document.head.appendChild(s);});}
let libP=null;
function loadLib(){
  if(!libP)libP=(async()=>{
    if(!window.THREE)await loadScript("/js/vendor/three.min.js");
    if(!THREE.GLTFLoader)await loadScript("/js/vendor/GLTFLoader.js");
    if(!THREE.DRACOLoader)await loadScript("/js/vendor/DRACOLoader.js");
  })().catch(e=>{libP=null;throw e;});
  return libP;
}
function loadModel(onP){return new Promise((res,rej)=>{const d=new THREE.DRACOLoader();d.setDecoderPath("/js/vendor/draco/");const l=new THREE.GLTFLoader();l.setDRACOLoader(d);
  l.load(DIR+"booth.glb"+V,g=>{d.dispose();res(g.scene);},e=>onP(e.loaded/(e.total||1012000)),rej);});}

function makeEnv(R){
  const pm=new THREE.PMREMGenerator(R),s=new THREE.Scene();
  s.add(new THREE.Mesh(new THREE.BoxGeometry(20,20,20),new THREE.MeshBasicMaterial({color:0x3a3a42,side:THREE.BackSide})));
  const p=(w,h,pos,rot,c)=>{const m=new THREE.Mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshBasicMaterial({color:c,side:THREE.DoubleSide}));m.position.set(...pos);m.rotation.set(...rot);s.add(m);};
  p(10,6,[0,8,1],[Math.PI/2,0,0],0xffffff);p(5,7,[-9,2,3],[0,Math.PI/2,0],0xf3f3ff);p(4,7,[9,1,-2],[0,-Math.PI/2,0],0xffe2b0);
  const t=pm.fromScene(s,.035).texture;pm.dispose();return t;
}

function fallback(root){
  const vp=$("[data-stage]",root),c=$("canvas",vp),l=$(".b3d-load",vp);if(c)c.remove();if(l)l.remove();
  const i=document.createElement("img");i.src=src("front","final");i.alt="Final render of the Watix Energy stand";i.className="b3d-still";vp.insertBefore(i,$(".h3d-hud",vp));$("[data-tools]",root).hidden=true;
}

function initViewer(root,model){
  const vp=$("[data-stage]",root),canvas=$("canvas",vp),tools=$("[data-tools]",root);
  const R=new THREE.WebGLRenderer({canvas,antialias:true,alpha:true});
  R.outputEncoding=THREE.sRGBEncoding;R.toneMapping=THREE.ACESFilmicToneMapping;R.shadowMap.enabled=true;R.shadowMap.type=THREE.PCFSoftShadowMap;R.shadowMap.autoUpdate=false;R.setClearColor(0,0);
  R.setPixelRatio(Math.min(devicePixelRatio||1,coarse?1.75:2));
  const S=new THREE.Scene();S.environment=makeEnv(R);S.add(model);
  const parts={},meshes=[],mats={};let tris=0;
  model.traverse(o=>{
    if(/^(floor|wall_left|wall_right|roof|column|furniture)$/.test(o.name)&&!parts[o.name])parts[o.name]=o;
    if(!o.isMesh)return;
    const m=o.material,n=m.name.replace("W_","");m.side=THREE.DoubleSide;mats[n]=m;o.userData.mat=m;meshes.push(o);
    if(m.map){m.map.anisotropy=R.capabilities.getMaxAnisotropy();}
    o.castShadow=n!=="led"&&n!=="floor"&&n!=="plinth";o.receiveShadow=n!=="led";
    tris+=(o.geometry.index?o.geometry.index.count:o.geometry.attributes.position.count)/3;
  });
  const gfx=["kids","truck","polo","sat"].map(k=>mats[k]).filter(Boolean);
  gfx.concat(mats.screen||[]).forEach(m=>{m.emissive=new THREE.Color(0xffffff);m.emissiveMap=m.map;m.needsUpdate=true;});
  if(mats.led)mats.led.emissive=new THREE.Color("#ffb45e").convertSRGBToLinear();
  const home={};Object.keys(parts).forEach(k=>home[k]=parts[k].position.clone());
  $("[data-tris]",root).textContent="Tris "+Math.round(tris).toLocaleString("en-US");
  /* hall floor that fades out at the edges */
  const fc=document.createElement("canvas");fc.width=fc.height=256;const g=fc.getContext("2d"),gr=g.createRadialGradient(128,128,30,128,128,128);gr.addColorStop(0,"#fff");gr.addColorStop(.45,"#bbb");gr.addColorStop(1,"#000");g.fillStyle=gr;g.fillRect(0,0,256,256);
  const ground=new THREE.Mesh(new THREE.CircleGeometry(24,64),new THREE.MeshStandardMaterial({color:0x3a3a3f,roughness:.42,metalness:.1,transparent:true,alphaMap:new THREE.CanvasTexture(fc),depthWrite:false}));
  ground.rotation.x=-Math.PI/2;ground.position.set(2,.1,0);ground.receiveShadow=true;ground.renderOrder=-1;S.add(ground);
  const sun=new THREE.DirectionalLight(0xffffff,1);sun.castShadow=true;sun.shadow.mapSize.set(coarse?1024:2048,coarse?1024:2048);
  Object.assign(sun.shadow.camera,{left:-14,right:14,top:14,bottom:-14,near:1,far:70});sun.shadow.bias=-.0006;sun.shadow.normalBias=.05;sun.shadow.radius=3;sun.target.position.set(2,1,0);S.add(sun,sun.target);
  const hemi=new THREE.HemisphereLight(0xffffff,0x333333,.5);S.add(hemi);
  const pts=[[1.1,10,[3.4,4.6,-1.2]],[1,9,[1.4,4.4,4.6]]].map(([i,d,p])=>{const l=new THREE.PointLight(0xffd9b0,0,d,2);l.position.set(...p);l.userData.b=i;S.add(l);return l;});
  /* downlights washing the two walls, like the real stand */
  const spots=[[-1.5,-5.3,-1.9,-6.2],[1.6,-4.6,1.6,-5.7],[4.6,-4.6,4.6,-5.7],[5.9,-1.8,7,-1.8],[5.9,2,7,2],[5.9,5.4,7,5.4]].map(([x,z,tx,tz])=>{const l=new THREE.SpotLight(0xffe2bd,0,9,.62,.9,1.2);l.position.set(x,6.1,z);l.target.position.set(tx,2.4,tz);S.add(l,l.target);return l;});
  const clay=new THREE.MeshStandardMaterial({color:new THREE.Color("#b4b1ac").convertSRGBToLinear(),roughness:.85,side:THREE.DoubleSide}),wire=new THREE.LineBasicMaterial({transparent:true,toneMapped:false});

  const cam=new THREE.PerspectiveCamera(30,1,.1,220),T=Math.tan(THREE.MathUtils.degToRad(15)),v3=a=>new THREE.Vector3(...a);
  const goal={view:"corner",az:VIEWS.corner.az,el:VIEWS.corner.el,t:v3(VIEWS.corner.t),zoom:1},cur={az:goal.az-.5,el:goal.el+.16,t:goal.t.clone(),r:0};
  let aspect=1,ex=0,exG=0,drag=false,last=0,shadowFrames=3,mode="render";
  const fitR=()=>{const v=VIEWS[goal.view];return Math.max(v.h/2/T,v.w/2/(T*aspect))*1.04/goal.zoom;};
  const mk=p=>Object.assign({},p,{sun:v3(p.sun).normalize(),sunC:new THREE.Color(p.sunC),sky:new THREE.Color(p.sky),gnd:new THREE.Color(p.gnd),floor:new THREE.Color(p.floor).convertSRGBToLinear(),line:new THREE.Color(p.line).convertSRGBToLinear()});
  let LT=mk(LIGHTS.show);const L=mk(LIGHTS.show),NUM=["sunI","hemiI","exp","led","screen","gfx","pt","spot","envI","lineO"];
  function light(k){
    if(L.sun.distanceToSquared(LT.sun)>1e-5)shadowFrames=2;
    L.sun.lerp(LT.sun,k).normalize();["sunC","sky","gnd","floor","line"].forEach(c=>L[c].lerp(LT[c],k));NUM.forEach(n=>L[n]+=(LT[n]-L[n])*k);
    sun.position.copy(sun.target.position).addScaledVector(L.sun,34);sun.color.copy(L.sunC);sun.intensity=L.sunI;hemi.color.copy(L.sky);hemi.groundColor.copy(L.gnd);hemi.intensity=L.hemiI;R.toneMappingExposure=L.exp;
    if(mats.led)mats.led.emissiveIntensity=L.led;if(mats.screen)mats.screen.emissiveIntensity=L.screen;gfx.forEach(m=>m.emissiveIntensity=L.gfx);
    pts.forEach(p=>p.intensity=p.userData.b*L.pt);spots.forEach(p=>p.intensity=L.spot);wire.color.copy(L.line);wire.opacity=L.lineO;Object.values(mats).concat(clay).forEach(m=>m.envMapIntensity=L.envI);ground.material.color.copy(L.floor);ground.material.envMapIntensity=L.envI*.6;
  }
  const press=(a,val)=>$$(`[data-${a}]`,tools).forEach(b=>b.setAttribute("aria-pressed",String(b.dataset[a]===val)));
  /* clean outline drawing, built the first time Wire is used */
  let lines=null;
  function setMode(m){mode=m;
    if(m==="wire"&&!lines)lines=meshes.filter(o=>o.userData.mat.name!=="W_led").map(o=>{const l=new THREE.LineSegments(new THREE.EdgesGeometry(o.geometry,28),wire);o.parent.add(l);l.position.copy(o.position);l.quaternion.copy(o.quaternion);l.scale.copy(o.scale);return l;});
    if(lines)lines.forEach(l=>l.visible=m==="wire");
    meshes.forEach(o=>{o.visible=m!=="wire";if(m!=="wire")o.material=m==="clay"?clay:o.userData.mat;});ground.visible=m!=="wire";press("mode",m);shadowFrames=2;kick();}
  function setLight(k){LT=mk(LIGHTS[k]);$$(".h3d-sky",vp).forEach(e=>e.classList.toggle("on",e.classList.contains(k)));press("light",k);kick();}
  function setView(k){const v=VIEWS[k];goal.view=k;goal.az=v.az+Math.round((cur.az-v.az)/(2*Math.PI))*2*Math.PI;goal.el=v.el;goal.t.set(...v.t);goal.zoom=1;last=performance.now();$("[data-name]",root).textContent=v.name;press("view",k);kick();}
  const zoom=d=>{goal.zoom=Math.min(2.6,Math.max(.7,goal.zoom*(d>0?1.25:.8)));last=performance.now();kick();};
  $$("[data-mode]",tools).forEach(b=>b.addEventListener("click",()=>setMode(b.dataset.mode)));
  $$("[data-light]",tools).forEach(b=>b.addEventListener("click",()=>setLight(b.dataset.light)));
  $$("[data-view]",tools).forEach(b=>b.addEventListener("click",()=>setView(b.dataset.view)));
  $$("[data-zoom]",tools).forEach(b=>b.addEventListener("click",()=>zoom(+b.dataset.zoom)));
  const xb=$("[data-explode]",tools);xb.addEventListener("click",()=>{exG=exG?0:1;xb.setAttribute("aria-pressed",String(!!exG));xb.textContent=exG?"Assemble":"Explode";kick();});
  /* one finger or mouse orbits, two fingers pinch to zoom */
  const P=new Map();let pinch=0;
  const spread=()=>{const [a,b]=[...P.values()];return Math.hypot(a.x-b.x,a.y-b.y);};
  canvas.addEventListener("pointerdown",e=>{P.set(e.pointerId,{x:e.clientX,y:e.clientY});drag=true;if(P.size===2)pinch=spread();try{canvas.setPointerCapture(e.pointerId);}catch(_){}kick();});
  canvas.addEventListener("pointermove",e=>{const p=P.get(e.pointerId);if(!p)return;const dx=e.clientX-p.x,dy=e.clientY-p.y;p.x=e.clientX;p.y=e.clientY;last=performance.now();
    if(P.size===2){const s=spread();if(pinch)goal.zoom=Math.min(2.6,Math.max(.7,goal.zoom*s/pinch));pinch=s;return;}
    goal.az-=dx*.006;if(e.pointerType==="mouse")goal.el=Math.min(1.35,Math.max(.03,goal.el+dy*.004));});
  const up=e=>{P.delete(e.pointerId);pinch=0;drag=P.size>0;last=performance.now();};["pointerup","pointercancel","lostpointercapture"].forEach(t=>canvas.addEventListener(t,up));
  canvas.addEventListener("touchmove",e=>{if(e.touches.length>1&&e.cancelable)e.preventDefault();},{passive:false});
  canvas.addEventListener("keydown",e=>{const k=e.key;if(k==="ArrowLeft")goal.az+=.2;else if(k==="ArrowRight")goal.az-=.2;else if(k==="ArrowUp")goal.el=Math.min(1.35,goal.el+.1);else if(k==="ArrowDown")goal.el=Math.max(.03,goal.el-.1);else if(k==="+"||k==="=")zoom(1);else if(k==="-")zoom(-1);else return;e.preventDefault();last=performance.now();kick();});
  function resize(){const r=vp.getBoundingClientRect();aspect=Math.max(.2,r.width/Math.max(1,r.height));R.setSize(Math.max(1,r.width),Math.max(1,r.height),false);cam.aspect=aspect;cam.updateProjectionMatrix();}
  /* hold the last picture while the page is being scrolled, unless the model itself is in use */
  let scrollAt=-1e4;const onScroll=()=>{scrollAt=performance.now();};addEventListener("scroll",onScroll,{passive:true});
  let raf=0,vis=true,dead=false,first=true;const t0=performance.now();
  /* adapt: soften resolution if the device can't keep up, and idle at 30fps on touch screens */
  let dpr=R.getPixelRatio(),prev=0,slow=0,seen=0;
  const OFF={roof:[0,4.2,0],wall_left:[0,0,-3],wall_right:[3,0,0],column:[0,1.4,0],furniture:[0,.9,0]};
  function frame(now){
    raf=0;if(dead||!vis||document.hidden)return;
    const busy=drag||now-last<1500||Math.abs(exG-ex)>.001||now-t0<4000;
    if(!first&&!drag&&now-scrollAt<160&&now-last>1500){prev=now;raf=requestAnimationFrame(frame);return;}
    if(!busy&&now-prev<30){raf=requestAnimationFrame(frame);return;}
    const dt=now-prev;prev=now;
    if(busy&&dt<250&&++seen>20){slow=slow*.92+dt*.08;if(seen>50&&slow>30&&dpr>1){dpr=Math.max(1,dpr*.75);R.setPixelRatio(dpr);resize();seen=0;slow=0;}}
    const k=first&&reduceMotion?1:1-Math.pow(.92,Math.min(dt,50)/16.7),idle=!drag&&now-last>2500&&!reduceMotion;
    if(Math.abs(exG-ex)>.0008){ex+=(exG-ex)*(reduceMotion?1:.08);shadowFrames=2;}else ex=exG;
    for(const n in OFF)if(parts[n])parts[n].position.set(home[n].x+OFF[n][0]*ex,home[n].y+OFF[n][1]*ex,home[n].z+OFF[n][2]*ex);
    const az=goal.az+(idle?Math.sin((now-t0)/1000*.22)*.12:0);
    cur.az+=(az-cur.az)*k;cur.el+=(goal.el-cur.el)*k;cur.t.lerp(goal.t,k);const rG=fitR()*(1+.55*ex);cur.r=cur.r?cur.r+(rG-cur.r)*k:rG*1.12;
    const ty=cur.t.y+ex*2.1;
    cam.position.set(cur.t.x+cur.r*Math.sin(cur.az)*Math.cos(cur.el),ty+cur.r*Math.sin(cur.el),cur.t.z+cur.r*Math.cos(cur.az)*Math.cos(cur.el));cam.lookAt(cur.t.x,ty,cur.t.z);
    light(first?1:.07);first=false;if(shadowFrames>0){R.shadowMap.needsUpdate=true;shadowFrames--;}
    R.render(S,cam);raf=requestAnimationFrame(frame);
  }
  function kick(){if(!raf&&!dead&&vis&&!document.hidden)raf=requestAnimationFrame(frame);}
  const io=new IntersectionObserver(es=>{vis=es[es.length-1].isIntersecting;kick();});io.observe(vp);
  document.addEventListener("visibilitychange",kick);
  const ro=new ResizeObserver(()=>{resize();kick();});ro.observe(vp);
  resize();kick();vp.classList.add("ready");
  ctl={setView,setMode,setLight};
  cleanup.push(()=>{dead=true;ctl=null;if(raf)cancelAnimationFrame(raf);io.disconnect();ro.disconnect();document.removeEventListener("visibilitychange",kick);removeEventListener("scroll",onScroll);
    try{meshes.forEach(o=>o.geometry.dispose());if(lines)lines.forEach(l=>l.geometry.dispose());Object.values(mats).forEach(m=>{if(m.map)m.map.dispose();m.dispose();});R.dispose();R.forceContextLoss();}catch(e){}});
}

function initCompare(root){
  const el=$(".b3d-cmp",root),handle=$(".h3d-handle",el),tl=$(".h3d-tag.l",el),tr=$(".h3d-tag.r",el),btns=$$("[data-pos]",root),shots=$$("[data-shot]",root);
  let pos=50,anim=0;
  const set=p=>{pos=Math.max(0,Math.min(100,p));el.style.setProperty("--pos",pos+"%");handle.setAttribute("aria-valuenow",String(Math.round(pos)));tl.style.opacity=pos<14?0:1;tr.style.opacity=pos>86?0:1;
    const k=pos>=99?"100":pos<=1?"0":"50";btns.forEach(b=>b.setAttribute("aria-pressed",String(b.dataset.pos===k)));};
  const fromX=x=>{cancelAnimationFrame(anim);const r=el.getBoundingClientRect();set((x-r.left)/r.width*100);};
  let down=false,act=false,sx=0,sy=0,type="mouse";
  el.addEventListener("pointerdown",e=>{down=true;sx=e.clientX;sy=e.clientY;type=e.pointerType;act=type==="mouse";if(act)fromX(e.clientX);try{el.setPointerCapture(e.pointerId);}catch(_){}});
  el.addEventListener("pointermove",e=>{if(!down)return;if(!act){const dx=Math.abs(e.clientX-sx),dy=Math.abs(e.clientY-sy);if(dx>6&&dx>dy)act=true;else return;}fromX(e.clientX);});
  el.addEventListener("pointerup",e=>{if(down&&!act&&type!=="mouse")fromX(e.clientX);down=act=false;});
  ["pointercancel","lostpointercapture"].forEach(t=>el.addEventListener(t,()=>{down=act=false;}));
  handle.addEventListener("keydown",e=>{const k=e.key,s=e.shiftKey?20:5;if(k==="ArrowLeft"||k==="ArrowDown")set(pos-s);else if(k==="ArrowRight"||k==="ArrowUp")set(pos+s);else if(k==="Home")set(0);else if(k==="End")set(100);else return;e.preventDefault();});
  const to=t=>{cancelAnimationFrame(anim);if(reduceMotion)return set(t);const f=pos,a=performance.now();const st=n=>{const k=Math.min(1,(n-a)/650),q=k<.5?2*k*k:1-Math.pow(-2*k+2,2)/2;set(f+(t-f)*q);if(k<1)anim=requestAnimationFrame(st);};anim=requestAnimationFrame(st);};
  btns.forEach(b=>b.addEventListener("click",()=>to(+b.dataset.pos)));
  let want="front";
  const ratio=s=>{const [a,b]=SHOTS[s].r.split("/");el.style.setProperty("--ar",a/b);};
  shots.forEach(b=>b.addEventListener("click",()=>{const s=want=b.dataset.shot;shots.forEach(x=>x.setAttribute("aria-pressed",String(x===b)));el.classList.add("swap");
    const load=u=>new Promise(r=>{const i=new Image();i.onload=i.onerror=r;i.src=u;});
    Promise.all([load(src(s,"final")),load(src(s,"base"))]).then(()=>{if(want!==s)return;const a=$(".after",el),c=$(".before",el);a.src=src(s,"final");c.src=src(s,"base");a.alt="Final render of the Watix Energy stand, "+SHOTS[s].n;c.alt="Clay render of the same stand, "+SHOTS[s].n;ratio(s);el.classList.remove("swap");});}));
  ratio("front");set(50);
  $("[data-orbit]",root).addEventListener("click",()=>{if(ctl)ctl.setView("corner");$("[data-stage]",root).scrollIntoView({behavior:reduceMotion?"auto":"smooth",block:"center"});});
}

/* set the scene up in a quiet moment, not in the middle of a scroll */
function calm(el){return new Promise(res=>{let at=0;const f=()=>{at=performance.now();};addEventListener("scroll",f,{passive:true});
  const t=setInterval(()=>{const r=el.getBoundingClientRect(),seen=r.top<innerHeight*.6&&r.bottom>0;if(performance.now()-at>220||seen||!el.isConnected){clearInterval(t);removeEventListener("scroll",f);res();}},80);});}
function clear(){cleanup.forEach(f=>{try{f();}catch(e){}});cleanup=[];}
function mount(slot){
  clear();slot.dataset.ready="1";slot.innerHTML=HTML;initCompare(slot);
  const vp=$("[data-stage]",slot),bar=$(".b3d-load b",vp);
  const io=new IntersectionObserver(es=>{if(!es.some(e=>e.isIntersecting))return;io.disconnect();
    let ok=false;try{const c=document.createElement("canvas");ok=!!(c.getContext("webgl2")||c.getContext("webgl"));}catch(e){}
    if(!ok)return fallback(slot);
    loadLib().then(()=>loadModel(p=>{bar.style.transform="scaleX("+Math.min(1,p)+")";})).then(m=>calm(vp).then(()=>{if(document.body.contains(vp))initViewer(slot,m);})).catch(e=>{console.error(e);if(document.body.contains(vp))fallback(slot);});
  },{rootMargin:"1600px 0px"});
  io.observe(vp);cleanup.push(()=>io.disconnect());
}
function check(){const s=document.getElementById("booth3d");if(s&&!s.dataset.ready)mount(s);else if(!s&&cleanup.length)clear();}
new MutationObserver(check).observe(document.documentElement,{childList:true,subtree:true});
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",check);else check();
})();
