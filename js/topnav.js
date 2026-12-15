/* Header links: the main pages side by side as raised 3D buttons */
(function(){
  var hdr = document.getElementById('hdr'); if(!hdr || typeof NAV === 'undefined') return;
  var nav = document.createElement('nav');
  nav.className = 'topnav'; nav.setAttribute('aria-label','Main');
  nav.innerHTML = NAV.map(function(n){ return '<a class="btn3d" href="' + n[0] + '">' + n[1] + '</a>'; }).join('');
  hdr.insertBefore(nav, hdr.querySelector('.hdr-actions'));
  function mark(){
    var h = location.hash || '#/';
    nav.querySelectorAll('a').forEach(function(a){
      var on = h.indexOf(a.getAttribute('href')) === 0;
      a.classList.toggle('is-on', on);
      if(on) a.setAttribute('aria-current','page'); else a.removeAttribute('aria-current');
    });
  }
  mark(); addEventListener('hashchange', mark);
})();
