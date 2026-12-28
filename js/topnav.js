/* Header links: the main pages side by side as raised 3D buttons */
(function(){
  var hdr = document.getElementById('hdr'); if(!hdr || typeof NAV === 'undefined') return;
  var nav = hdr.querySelector('.topnav') || document.createElement('nav');
  nav.className = 'topnav'; nav.setAttribute('aria-label','Main');
  nav.innerHTML = NAV.map(function(n){ return '<a class="btn3d" href="' + n[0] + '">' + n[1] + '</a>'; }).join('');
  if(!nav.parentNode) hdr.insertBefore(nav, hdr.querySelector('.hdr-actions'));
  function mark(){
    var h = location.pathname;
    nav.querySelectorAll('a').forEach(function(a){
      var on = h.indexOf(a.getAttribute('href')) === 0;
      a.classList.toggle('is-on', on);
      if(on) a.setAttribute('aria-current','page'); else a.removeAttribute('aria-current');
    });
  }
  mark(); addEventListener('opus:page', mark);
})();

/* Hide the header while scrolling down; bring it back on scroll up or near the top */
(function(){
  var hdr = document.getElementById('hdr'); if(!hdr) return;
  var last = window.scrollY, ticking = false;
  function update(){
    ticking = false;
    var y = window.scrollY, d = y - last;
    if(document.documentElement.classList.contains('menu-open') || hdr.classList.contains('menu-open') || y < 80) hdr.classList.remove('hdr-hidden');
    else if(d > 6) hdr.classList.add('hdr-hidden');
    else if(d < -6 && !(innerWidth >= 700 && innerWidth < 1100)) hdr.classList.remove('hdr-hidden'); // tablets: stay hidden until back at the top
    if(Math.abs(d) > 6 || y < 80) last = y;
  }
  addEventListener('scroll', function(){ if(!ticking){ ticking = true; requestAnimationFrame(update); } }, {passive:true});
  hdr.addEventListener('focusin', function(){ hdr.classList.remove('hdr-hidden'); });
})();
/* glass strip behind the header once the page scrolls */
(function(){var h=document.getElementById('hdr');if(!h)return;var f=function(){h.classList.toggle('lg-on',scrollY>40);};addEventListener('scroll',f,{passive:true});f();})();
