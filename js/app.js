/* ---------- interactions (bound after each render) ---------- */
function bindFaqs(){
  $$('.faq-q').forEach(b => b.addEventListener('click', () => b.setAttribute('aria-expanded', b.getAttribute('aria-expanded')!=='true')));
}
function bindApproach(){
  const panel = $('#ap-panel'); if(!panel) return;
  const tabs = $$('.tab[role="tab"]');
  const show = (i, anim) => {
    const a = DATA.approach[i];
    tabs.forEach((t,k)=>{ t.setAttribute('aria-selected', k===i); t.tabIndex = k===i?0:-1; });
    panel.setAttribute('aria-labelledby', `ap-tab-${i}`);
    panel.innerHTML = `<div class="slide-media"><img src="${a.img}" alt="" loading="lazy"></div>
      <div class="slide-copy">
        <div class="slide-step"><span class="slide-num">0${i+1}</span><img src="${a.icon}" alt=""></div>
        <div><h3>${esc(a.name)}</h3><p class="measure">${esc(a.text)}</p></div>
        <div class="slide-nav"><button class="round" data-d="-1" aria-label="Previous step">${ARROW_L}</button><button class="round" data-d="1" aria-label="Next step">${ARROW}</button></div>
      </div>`;
    if(anim){ panel.classList.remove('swap'); void panel.offsetWidth; panel.classList.add('swap'); }
    panel.dataset.i = i;
  };
  tabs.forEach(t => {
    t.addEventListener('click', () => show(+t.dataset.i, true));
    t.addEventListener('keydown', e => {
      if(e.key!=='ArrowRight' && e.key!=='ArrowLeft') return;
      const n = (+t.dataset.i + (e.key==='ArrowRight'?1:-1) + tabs.length) % tabs.length;
      show(n, true); tabs[n].focus();
    });
  });
  panel.addEventListener('click', e => {
    const b = e.target.closest('[data-d]'); if(!b) return;
    show((+panel.dataset.i + +b.dataset.d + tabs.length) % tabs.length, true);
  });
  show(0, false);
}
function bindTestimonials(){
  const box = $('#testi'); if(!box) return;
  const cards = $$('.quote-card', box); let top = 0;
  const lay = () => cards.forEach((c,k) => {
    const d = (k - top + cards.length) % cards.length;
    c.style.zIndex = cards.length - d;
    c.style.transform = d===0 ? 'none' : `translateX(${-d*16}px) scale(${1 - d*.04})`;
    c.style.opacity = d > 3 ? 0 : 1;
    c.style.filter = d===0 ? 'none' : `brightness(${1 - d*.08})`;
    c.inert = d !== 0;
    c.setAttribute('aria-hidden', d!==0);
  });
  box.addEventListener('click', e => {
    if(!e.target.closest('[data-next]')) return;
    const cur = cards[top];
    cur.style.transform = 'translateX(60px) rotate(4deg)'; cur.style.opacity = 0;
    setTimeout(() => { top = (top+1) % cards.length; lay(); cards[top].querySelector('[data-next]').focus({preventScroll:true}); }, 260);
  });
  lay();
}
function bindGallery(){
  const groups = $('#galGroups'); if(!groups) return;
  // show all / show less per section
  $$('.gal-toggle', groups).forEach(t => t.addEventListener('click', () => {
    const sec = t.closest('.gal-sec'), open = t.getAttribute('aria-expanded') !== 'true';
    sec.classList.toggle('expanded', open); t.setAttribute('aria-expanded', open);
    t.textContent = open ? 'Show less' : `Show all ${$$('.gal-item', sec).length}`;
    if(open) $$('video', sec).forEach(v => { v.preload = 'metadata'; });
    else sec.scrollIntoView({behavior:'smooth', block:'start'});
  }));
  // jump bar: highlight the section in view
  const tabs = $$('.gal-jump .tab');
  tabs.forEach(a => a.addEventListener('click', e => { e.preventDefault(); const sec = document.getElementById('gal-'+a.dataset.f); if(!sec) return;
    const y = sec.getBoundingClientRect().top + scrollY - 140; history.replaceState(null,'',a.getAttribute('href'));
    if(window.lenis) lenis.scrollTo(y,{duration:1.1}); else scrollTo({top:y,behavior:'smooth'}); }));
  const mark = id => tabs.forEach(x => x.setAttribute('aria-current', x.dataset.f === id ? 'true' : 'false'));
  const io = new IntersectionObserver(es => es.forEach(e => { if(e.isIntersecting){ mark(e.target.dataset.g); const a = tabs.find(x => x.dataset.f === e.target.dataset.g); if(a) a.scrollIntoView({block:'nearest', inline:'center', behavior:'smooth'}); } }), {rootMargin:'-45% 0px -50% 0px'});
  $$('.gal-sec', groups).forEach(s => io.observe(s));
  // videos play only while on screen
  const vio = new IntersectionObserver(es => es.forEach(e => { const v = e.target; if(e.isIntersecting){ v.play().catch(()=>{}); } else v.pause(); }), {rootMargin:'100px'});
  $$('video', groups).forEach(v => vio.observe(v));
  const lb = $('#lightbox'), img = $('#lbImg'), cap = $('#lbCap');
  let list = [], idx = 0;
  const vid = $('#lbVid');
  const open = k => { idx = (k + list.length) % list.length; const it = list[idx], v = it.dataset.video;
    cap.textContent = it.dataset.cap;
    if(v){ img.hidden = true; img.removeAttribute('src'); vid.hidden = false; vid.poster = it.dataset.src; vid.src = v; vid.muted = false; vid.play().catch(()=>{ vid.muted = true; vid.play().catch(()=>{}); }); }
    else { vid.pause(); vid.removeAttribute('src'); vid.load(); vid.hidden = true; img.hidden = false; img.src = it.dataset.src; img.alt = it.dataset.cap; } };
  lb.addEventListener('close', () => { vid.pause(); vid.removeAttribute('src'); vid.load(); });
  groups.addEventListener('click', e => {
    const it = e.target.closest('.gal-item'); if(!it) return;
    list = $$('.gal-item', it.closest('.gal-grid')); open(list.indexOf(it));
    lb.showModal();
  });
  $('#lbPrev').onclick = () => open(idx-1);
  $('#lbNext').onclick = () => open(idx+1);
  $('#lbClose').onclick = () => lb.close();
  lb.onclick = e => { if(e.target===lb) lb.close(); };
  lb.onkeydown = e => { if(e.key==='ArrowRight') open(idx+1); if(e.key==='ArrowLeft') open(idx-1); };
}
function bindContact(){
  const f = $('#contactForm'); if(!f) return;
  f.addEventListener('submit', e => {
    e.preventDefault();
    const note = $('#cfNote');
    const req = ['name','email','message'].map(n=>f.elements[n]);
    const bad = req.find(el => !el.value.trim() || (el.type==='email' && !/^\S+@\S+\.\S+$/.test(el.value)));
    if(bad){ note.className='form-note'; note.textContent = bad.name==='email' ? 'Enter a valid email address so we can reply.' : `Add your ${bad.name==='message'?'project details':'name'} before sending.`; bad.focus(); return; }
    const svcs = $$('input[name="svc"]:checked', f).map(x=>x.value);
    const v = n => f.elements[n].value.trim();
    const head = [`Name: ${v('name')}`, v('company') && `Company: ${v('company')}`, `Email: ${v('email')}`, v('phone') && `Phone: ${v('phone')}`, svcs.length && `Interested in: ${svcs.join(', ')}`].filter(Boolean);
    const body = head.join('\n') + '\n\n' + v('message');
    location.href = `mailto:${DATA.email}?subject=${encodeURIComponent('New project enquiry from '+f.elements.name.value)}&body=${encodeURIComponent(body)}`;
    note.className = 'form-note ok'; note.textContent = 'Your email app should now be open with the message ready to send.';
  });
}

/* stacked service cards: earlier cards recede as the next one slides over */
let stackCards = [];
function updateStack(){
  if(!stackCards.length) return;
  // read every position first, then write, so the browser lays the page out once
  const tops = stackCards.map(c => c.getBoundingClientRect());
  if(tops[tops.length-1].bottom < -200 || tops[0].top > innerHeight + 200) return;
  stackCards.forEach((card,k) => {
    const last = k === stackCards.length-1;
    const p = last ? 0 : Math.min(1, Math.max(0, 1 - (tops[k+1].top - tops[k].top) / tops[k].height));
    const v = p.toFixed(4); if(card._p === v) return; card._p = v;
    card.style.transform = p ? `scale(${1 - p*.06})` : '';
    const veil = card._veil || (card._veil = card.querySelector('.veil')); if(veil) veil.style.opacity = p*.55;
  });
}

/* header / floating CTA colour on dark sections */
let auraHidden = false;
function updateChrome(){
  const darks = $$('[data-theme="dark"]');
  const isDarkAt = y => darks.some(s => { const r = s.getBoundingClientRect(); return r.top <= y && r.bottom >= y; });
  $('#hdr').classList.toggle('on-dark', isDarkAt(44));
  auraHidden = darks.some(s => { const r = s.getBoundingClientRect(); return r.top <= 0 && r.bottom >= innerHeight; }); // nothing to draw behind solid black
  const fc = $('#floatCta');
  fc.classList.toggle('on-dark', isDarkAt(innerHeight - 50));
  const route = location.pathname;
  fc.classList.toggle('show', route!=='/contact' && scrollY > innerHeight*.6);
}
let ticking = false;
addEventListener('scroll', () => { if(ticking) return; ticking = true; requestAnimationFrame(() => { updateChrome(); updateStack(); ticking = false; }); }, {passive:true});
addEventListener('resize', () => { updateChrome(); updateStack(); });

/* ---------- menu ---------- */
const hdr = $('#hdr'), menuBtn = $('#menuBtn');
function setMenu(open){
  hdr.classList.toggle('menu-open', open); document.body.classList.toggle('menu-open', open);
  menuBtn.setAttribute('aria-expanded', open); menuBtn.setAttribute('aria-label', open?'Close menu':'Open menu');
  $('#menu').inert = !open;
  if(open) $('#menu nav a').focus();
}
menuBtn.addEventListener('click', () => setMenu(menuBtn.getAttribute('aria-expanded')!=='true'));
$('#scrim').addEventListener('click', () => setMenu(false));
addEventListener('keydown', e => { if(e.key==='Escape' && menuBtn.getAttribute('aria-expanded')==='true'){ setMenu(false); menuBtn.focus(); } });
$('#menu').inert = true;

/* ---------- router ---------- */
let firstLoad = true;
/* old addresses looked like /#/about: send them to the real page */
const legacy = () => { const m = location.hash.match(/^#(\/.*)$/); if(m) history.replaceState(null, '', m[1].replace(/^\/gallery\/(.+)$/, '/gallery#$1')); return !!m; };
legacy();
const cleanPath = () => decodeURI(location.pathname).replace(/\.html$/,'').replace(/\/index$/,'/').replace(/(.)\/+$/,'$1');
if('scrollRestoration' in history) history.scrollRestoration = 'manual';
function jump(y){ if(window.lenis){ lenis.resize(); lenis.scrollTo(y, {immediate:true, force:true}); } scrollTo({top:y, behavior:'instant'}); }
function toSection(smooth){
  const sec = location.hash.length > 1 && document.getElementById('gal-' + location.hash.slice(1)); if(!sec) return false;
  const y = sec.getBoundingClientRect().top + scrollY - (hdr.offsetHeight || 80) - 70;
  if(smooth && window.lenis) lenis.scrollTo(y, {duration:1.1}); else jump(y); return true;
}
function setMeta(path){
  const m = SEO.get(path); document.title = m.title;
  const put = (sel, attr, v) => { const e = $(sel); if(e && v) e.setAttribute(attr, v); };
  put('meta[name="description"]','content',m.desc); put('link[rel="canonical"]','href',m.url);
  put('meta[property="og:title"]','content',m.title); put('meta[property="og:description"]','content',m.desc); put('meta[property="og:url"]','content',m.url); put('meta[property="og:image"]','content',m.image);
}
function route(y=0){
  const path = cleanPath(), parts = path.split('/').filter(Boolean), main = $('#main');
  // pages arrive with their content already in place; only draw when moving to another one
  if(!(firstLoad && main.dataset.path === path)){
    let page;
    if(!parts.length) page = PAGES.home();
    else if(parts[0]==='work' && parts[1]) page = PAGES.case(parts[1]);
    else if(parts[0]==='services' && parts[1]) page = PAGES.service(parts[1]);
    else if(parts.length===1 && ['about','services','work','gallery','faqs','contact'].includes(parts[0])) page = PAGES[parts[0]]();
    else page = PAGES.notfound();
    main.innerHTML = page.html; setMeta(path);
  }
  main.dataset.path = path;
  setMenu(false);
  $$('#menuNav a').forEach(a => { if(a.getAttribute('href')==='/'+(parts[0]||'')) a.setAttribute('aria-current','page'); else a.removeAttribute('aria-current'); });
  if(!firstLoad) main.focus({preventScroll:true});
  bindFaqs(); bindApproach(); bindTestimonials(); bindGallery(); bindContact();
  stackCards = $$('#stack .svc-card');
  const hero = $('#hero'); if(hero) requestAnimationFrame(() => requestAnimationFrame(() => hero.classList.add('in')));
  lateVideo();
  if(y || !firstLoad) jump(y);
  if(location.hash) setTimeout(() => toSection(false), firstLoad ? 300 : 60);
  updateChrome(); updateStack();
  if(!firstLoad) dispatchEvent(new Event('opus:page'));
  firstLoad = false;
}
/* the small looping clip in the headline starts only after everything important has loaded */
function lateVideo(){
  const v = $('video[data-late]'); if(!v || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const go = () => { v.src = v.dataset.late; v.autoplay = true; const p = v.play(); if(p) p.catch(()=>{}); };
  if(document.readyState === 'complete') go(); else addEventListener('load', () => setTimeout(go, 200), {once:true});
}
/* warm the first photo of a page as soon as someone points at or touches its link */
const warmed = {};
function warm(e){
  const a = e.target.closest && e.target.closest('a[href^="/"]'); if(!a) return;
  const p = a.pathname; if(warmed[p] || p === location.pathname || p.startsWith('/assets')) return; warmed[p] = 1;
  const [x, y] = p.split('/').filter(Boolean), f = !x ? null : y ? {work:PAGES.case, services:PAGES.service}[x] : PAGES[x]; if(!f) return;
  const m = /<img src="([^"]+)" alt="[^"]*" srcset="([^"]+)" sizes="([^"]+)" fetchpriority/.exec(f(y).html); if(!m) return;
  const i = new Image(); i.sizes = m[3]; i.srcset = m[2]; i.src = m[1];
}
document.addEventListener('pointerover', warm, {passive:true}); document.addEventListener('touchstart', warm, {passive:true});
/* smooth page change: fade/lift out, swap, fade/lift in */
let pgBusy = null;
function change(y){
  const main = $('#main');
  if(matchMedia('(prefers-reduced-motion: reduce)').matches){ route(y); return; }
  clearTimeout(pgBusy);
  main.classList.remove('pg-in'); main.classList.add('pg-out');
  pgBusy = setTimeout(() => {
    route(y);
    main.classList.remove('pg-out'); void main.offsetWidth; main.classList.add('pg-in');
    setTimeout(() => main.classList.remove('pg-in'), 900);
  }, 150);
}
document.addEventListener('click', e => {
  if(e.defaultPrevented || e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
  const a = e.target.closest('a[href^="/"]'); if(!a || a.target || a.getAttribute('href').startsWith('/assets/')) return;
  e.preventDefault();
  const to = new URL(a.href), same = to.pathname === location.pathname;
  history.replaceState({y:scrollY}, '');
  if(same){ setMenu(false); if(to.hash !== location.hash) history.pushState(null, '', to.pathname + to.hash); if(!toSection(true)){ if(window.lenis) lenis.scrollTo(0); else scrollTo({top:0, behavior:'smooth'}); } return; }
  history.pushState(null, '', to.pathname + to.search + to.hash); change(0);
});
addEventListener('popstate', () => { const moved = legacy() || $('#main').dataset.path !== cleanPath(); if(moved) change((history.state && history.state.y) || 0); else toSection(true); });
addEventListener('pagehide', () => history.replaceState({y:scrollY}, ''));
renderChrome();
route((history.state && history.state.y) || 0);

/* =========================================================
   Background ribbon — a slow, flowing colour band in the
   Opus logo colours (blue, indigo, red) over light grey.
   ========================================================= */
(function aura(){
  const c = $('#aura');
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const gl = c.getContext('webgl', {antialias:false, premultipliedAlpha:false, powerPreference:'low-power'});
  if(!gl){ c.classList.add('fallback'); return; }
  const vs = `attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}`;
  const fs = `precision mediump float;
  uniform vec2 r;uniform float t;uniform float s;
  float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
  float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
    return mix(mix(h(i),h(i+vec2(1.,0.)),f.x),mix(h(i+vec2(0.,1.)),h(i+vec2(1.,1.)),f.x),f.y);}
  float fb(vec2 p){float v=0.,a=.5;for(int i=0;i<4;i++){v+=a*n(p);p=p*2.03+vec2(1.7,9.2);a*=.5;}return v;}
  void main(){
    vec2 uv=gl_FragCoord.xy/r; vec2 p=uv*vec2(r.x/r.y,1.);
    float T=t*.04;
    vec2 q=vec2(fb(p*.65+vec2(T,-T*.6)),fb(p*.65+vec2(-T*.8,T)+4.3));
    float f=fb(p*.5+q*1.1+vec2(s*.3,-s*.2));
    float cx=.70+.16*sin(s*2.6+.2);
    float b=(uv.x-cx)+(uv.y-.5)*.30+(f-.5)*.5+.06*sin(uv.y*3.+T*2.);
    float w=.19+.05*sin(T*3.+uv.y*2.);
    float core=1.-smoothstep(w*.12,w*1.05,abs(b));
    float halo=(1.-smoothstep(w*.7,w*2.8,abs(b)))*.45;
    float k=clamp((b+w)/(2.*w)+(q.x-.5)*.5,0.,1.);
    vec3 peach=vec3(.97,.88,.82), cyan=vec3(.55,.85,1.), blue=vec3(.05,.42,.82),
         indigo=vec3(.38,.30,.84), mag=vec3(.86,.30,.74), red=vec3(.96,.30,.40);
    vec3 col=mix(peach,cyan,smoothstep(.05,.28,k));
    col=mix(col,blue,smoothstep(.25,.45,k));
    col=mix(col,indigo,smoothstep(.42,.6,k));
    col=mix(col,mag,smoothstep(.58,.78,k));
    col=mix(col,red,smoothstep(.8,1.,k)*.7);
    vec3 haze=mix(peach,vec3(.80,.90,1.),smoothstep(-.1,.1,b));
    vec3 bg=vec3(.937);
    vec3 o=mix(bg,haze,halo);
    o=mix(o,col,core);
    gl_FragColor=vec4(o,1.);
  }`;
  const sh = (type, src) => { const o = gl.createShader(type); gl.shaderSource(o, src); gl.compileShader(o); return o; };
  const pr = gl.createProgram();
  gl.attachShader(pr, sh(gl.VERTEX_SHADER, vs)); gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, fs)); gl.linkProgram(pr);
  if(!gl.getProgramParameter(pr, gl.LINK_STATUS)){ c.classList.add('fallback'); return; }
  gl.useProgram(pr);
  const buf = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, buf);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1,-1,1,-1,-1,1,1,1]), gl.STATIC_DRAW);
  const loc = gl.getAttribLocation(pr, 'p'); gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
  const uR = gl.getUniformLocation(pr,'r'), uT = gl.getUniformLocation(pr,'t'), uS = gl.getUniformLocation(pr,'s');
  const SCALE = (matchMedia('(pointer:coarse)').matches || innerWidth < 900) ? .28 : .4; // render small, let CSS stretch it — the colour field is soft anyway
  const size = () => { c.width = Math.max(2, innerWidth*SCALE|0); c.height = Math.max(2, innerHeight*SCALE|0); gl.viewport(0,0,c.width,c.height); };
  size(); let lw = innerWidth; addEventListener('resize', () => { if(Math.abs(innerWidth-lw) > 40 || !c.width){ lw = innerWidth; size(); } });
  let sm = 0;
  let last = 0; const STEP = 1000/30;
  const frame = ts => {
    if(!reduce && (document.hidden || auraHidden || ts - last < STEP)){ requestAnimationFrame(frame); return; }
    last = ts;
    const target = Math.min(1.5, scrollY / Math.max(1, innerHeight*4));
    sm += (target - sm) * .05;
    gl.uniform2f(uR, c.width, c.height); gl.uniform1f(uT, reduce ? 40 : ts/1000 + 40); gl.uniform1f(uS, sm);
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    if(!reduce) requestAnimationFrame(frame);
  };
  requestAnimationFrame(frame);
  if(reduce) addEventListener('scroll', () => requestAnimationFrame(frame), {passive:true});
})();
