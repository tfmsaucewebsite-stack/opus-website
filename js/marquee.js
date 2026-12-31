/* Home: client logos side by side in an endless sideways loop, above "Building brand stories" */
(function(){
  function build(){
    var h = document.getElementById('who-h'); var sec = h && h.closest('section');
    if(!sec || sec.querySelector('.logo-marquee') || !DATA.partners) return;
    var names = DATA.partnerNames || [];
    var set = DATA.partners.map(function(src, i){
      return '<li><img src="' + src + '" alt="' + (names[i] || 'Client logo') + '" decoding="async"' + (i > 7 ? ' loading="lazy"' : '') + ' fetchpriority="low"></li>';
    }).join('');
    var box = document.createElement('div');
    box.className = 'logo-marquee';
    box.setAttribute('aria-label', 'Our clients');
    // two identical rows back to back so the loop has no gap
    box.innerHTML = '<ul class="lm-track">' + set + '</ul><ul class="lm-track" aria-hidden="true">' + set + '</ul>';
    sec.insertBefore(box, sec.firstChild);
  }
  build();
  addEventListener('opus:page', function(){ requestAnimationFrame(function(){ requestAnimationFrame(build); }); });
})();
