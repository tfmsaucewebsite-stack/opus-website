/* Stat numbers count up as the boxes scroll into view (and back down if you scroll up) */
(function(){
  var reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var items = [];
  function setup(){
    items = [];
    document.querySelectorAll('.stat .stat-num').forEach(function(el){
      if(!el.dataset.final) el.dataset.final = el.textContent.trim();
      var m = el.dataset.final.match(/^(\d+)(.*)$/);   // "500+" -> 500 and "+"
      if(!m) return;                                    // words like "Multi" stay as they are
      el.setAttribute('aria-label', el.dataset.final);
      items.push({el: el, to: +m[1], tail: m[2]});
    });
    update();
  }
  function update(){
    var vh = innerHeight;
    items.forEach(function(it){
      var r = it.el.getBoundingClientRect();
      // 0 when the number enters the bottom of the screen, 1 by the time it reaches 45% from the top
      var p = reduce ? 1 : Math.min(1, Math.max(0, (vh - r.top) / (vh * 0.55)));
      var e = 1 - Math.pow(1 - p, 3);
      it.el.textContent = Math.round(it.to * e) + it.tail;
    });
  }
  var ticking = false;
  addEventListener('scroll', function(){ if(!ticking){ ticking = true; requestAnimationFrame(function(){ ticking = false; update(); }); } }, {passive:true});
  addEventListener('resize', update);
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
    var need=0;
    lines.forEach(function(l){ var s=l.firstElementChild; var pad=parseFloat(getComputedStyle(l).paddingLeft)||0; need=Math.max(need,(s.scrollWidth||s.getBoundingClientRect().width)+pad); });
    var fs=Math.max(40,Math.min(100*avail/need*0.985, innerHeight*0.33));
    h.style.fontSize=fs.toFixed(1)+'px';
  }
  var t; function q(){ clearTimeout(t); t=setTimeout(fit,60); }
  addEventListener('resize',q); addEventListener('hashchange',function(){setTimeout(fit,350);});
  if(document.fonts&&document.fonts.ready) document.fonts.ready.then(fit);
  new MutationObserver(function(){ if(document.querySelector('#hero .hero-type:not([style])')) q(); }).observe(document.documentElement,{childList:true,subtree:true});
  fit();
})();
