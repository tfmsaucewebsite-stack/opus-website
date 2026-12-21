/* Stat numbers count up once, when they come into view. Years and words stay as they are. */
(function(){
  var reduce = matchMedia('(prefers-reduced-motion: reduce)').matches || !('IntersectionObserver' in window);
  function run(el){
    var m = el.dataset.final.match(/^(\d+)(.*)$/), to = +m[1], t0 = 0;
    requestAnimationFrame(function step(t){
      t0 = t0 || t; var p = Math.min(1, (t - t0) / 1300), e = 1 - Math.pow(1 - p, 4);
      el.textContent = Math.round(to * e) + m[2];
      if(p < 1) requestAnimationFrame(step);
    });
  }
  function setup(){
    document.querySelectorAll('.stat .stat-num').forEach(function(el){
      if(el.dataset.final) return;
      var v = el.dataset.final = el.textContent.trim(), m = v.match(/^(\d+)(.*)$/);
      if(!m || reduce || /^(19|20)\d\d$/.test(v)) return;
      el.setAttribute('aria-label', v); el.textContent = '0' + m[2];
      var io = new IntersectionObserver(function(es){ if(es.some(function(e){ return e.isIntersecting; })){ io.disconnect(); run(el); } }, {threshold:.4});
      io.observe(el);
    });
  }
  setup();
  addEventListener('hashchange', function(){ requestAnimationFrame(function(){ requestAnimationFrame(setup); }); });
})();

/* hero headline: scale so the longest line spans the full screen width */
(function(){
  function fit(){
    var h=document.querySelector('#hero .hero-type'); if(!h) return;
    var lines=h.querySelectorAll('.hero-line'); if(!lines.length) return;
    var avail=h.clientWidth; if(!avail) return;
    h.style.fontSize='100px';
    var fs=1e9;
    lines.forEach(function(l){ var s=l.firstElementChild; var pad=parseFloat(getComputedStyle(l).paddingLeft)||0; var w=s.getBoundingClientRect().width; if(w>0) fs=Math.min(fs,100*(avail-pad)/w*0.985); });
    fs=Math.max(40,Math.min(fs, innerHeight*(innerHeight<500?0.21:0.3)));
    h.style.fontSize=fs.toFixed(1)+'px';
  }
  var t; function q(){ clearTimeout(t); t=setTimeout(fit,60); }
  addEventListener('resize',q); addEventListener('hashchange',function(){setTimeout(fit,350);});
  if(document.fonts&&document.fonts.ready) document.fonts.ready.then(fit);
  new MutationObserver(function(){ if(document.querySelector('#hero .hero-type:not([style])')) q(); }).observe(document.documentElement,{childList:true,subtree:true});
  fit();
})();
/* perf: pause autoplay videos while off screen, resume when visible */
(function(){
  if(!('IntersectionObserver' in window)) return;
  var io=new IntersectionObserver(function(es){es.forEach(function(e){var v=e.target;
    if(e.isIntersecting){ if(v.dataset.ioPaused){ delete v.dataset.ioPaused; var p=v.play(); if(p&&p.catch)p.catch(function(){}); } }
    else if(!v.paused){ v.dataset.ioPaused='1'; v.pause(); }});},{rootMargin:'200px'});
  function scan(){ document.querySelectorAll('video[autoplay],video.deck-video').forEach(function(v){ if(!v.dataset.io){ v.dataset.io='1'; io.observe(v);} }); }
  new MutationObserver(scan).observe(document.body,{childList:true,subtree:true}); scan();
  document.addEventListener('visibilitychange',function(){ if(document.hidden) document.querySelectorAll('video').forEach(function(v){ if(!v.paused){v.dataset.ioPaused='1';v.pause();} }); });
})();
