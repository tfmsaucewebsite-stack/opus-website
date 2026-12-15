/* Home hero: client logos side by side in an endless sideways loop */
(function(){
  function build(){
    var hero = document.getElementById('hero');
    if(!hero || hero.querySelector('.logo-marquee') || !DATA.partners) return;
    var names = DATA.partnerNames || [];
    var set = DATA.partners.map(function(src, i){
      return '<li><img src="' + src + '" alt="' + (names[i] || 'Client logo') + '" loading="lazy" decoding="async"></li>';
    }).join('');
    var box = document.createElement('div');
    box.className = 'logo-marquee';
    box.setAttribute('aria-label', 'Our clients');
    // two identical rows back to back so the loop has no gap
    box.innerHTML = '<ul class="lm-track">' + set + '</ul><ul class="lm-track" aria-hidden="true">' + set + '</ul>';
    hero.insertBefore(box, hero.firstChild);
  }
  build();
  addEventListener('hashchange', function(){ requestAnimationFrame(function(){ requestAnimationFrame(build); }); });
})();
