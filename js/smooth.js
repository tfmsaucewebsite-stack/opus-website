/* Smooth scrolling + gentle reveals (kota.co.uk feel) */
(function(){
  if(matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  var lenis = null;
  if(window.Lenis){
    lenis = new Lenis({ lerp: 0.09, smoothWheel: true, wheelMultiplier: 1 });
    window.lenis = lenis;
    (function raf(t){ lenis.raf(t); requestAnimationFrame(raf); })(0);
    var lb = document.getElementById('lightbox');
    new MutationObserver(function(){ lb.open ? lenis.stop() : lenis.start(); }).observe(lb, {attributes:true, attributeFilter:['open']});
    new MutationObserver(function(){ document.body.classList.contains('menu-open') ? lenis.stop() : lenis.start(); }).observe(document.body, {attributes:true, attributeFilter:['class']});
  }
  var SEL = '.section .h2, .section .giant, .section .lead, .stat, .case, .gp-card, .faq-item, .team, .step, .svc-row, .wide-img, .mission, .slide, .logos img, .cta, .page-title, .page-hero .lead, .gal-item, .quote-card, .site-footer .ft-top, .site-footer .ft-grid';
  var io = new IntersectionObserver(function(es){
    es.forEach(function(e){ if(e.isIntersecting){ var t = e.target; t.classList.add('rv-in'); io.unobserve(t); setTimeout(function(){ t.style.transitionDelay = ''; }, 1200); } });
  }, { rootMargin: '0px 0px -6% 0px' });
  function scan(){
    document.querySelectorAll(SEL).forEach(function(el){
      if(el.classList.contains('rv') || el.closest('.hero') || el.closest('.svc-card') || el.closest('.testi-stack') && !el.classList.contains('quote-card')) return;
      if(el.classList.contains('quote-card')) return;
      var sib = el.parentElement ? Array.prototype.indexOf.call(el.parentElement.children, el) : 0;
      el.style.transitionDelay = Math.min(sib % 6, 5) * 45 + 'ms';
      el.classList.add('rv'); io.observe(el);
    });
  }
  scan();
  addEventListener('hashchange', function(){
    if(lenis) lenis.scrollTo(0, { immediate: true });
    requestAnimationFrame(scan);
  });
  document.addEventListener('click', function(e){
    if(e.target.closest('.filters .tab')) requestAnimationFrame(function(){ if(lenis) lenis.resize(); });
    var a = e.target.closest('.faq-q'); if(a && lenis) setTimeout(function(){ lenis.resize(); }, 500);
  });
})();

/* the colour-shifting email only animates while the footer is on screen */
(function(){
  if(!('IntersectionObserver' in window)) return;
  var f = document.querySelector('.site-footer'); if(!f) return;
  new IntersectionObserver(function(e){ f.classList.toggle('fx-on', e[0].isIntersecting); }).observe(f);
})();
