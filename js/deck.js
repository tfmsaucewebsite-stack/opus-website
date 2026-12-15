/* Service cards: a stack of project cards that keeps shuffling, like Kota's service panels */
(function(){
  var P = 'assets/portfolio/';
  var DECKS = [
    ['deck/brand-01','deck/brand-02','deck/brand-03','deck/brand-04','deck/brand-05','deck/brand-06','deck/brand-07','deck/brand-08'],
    ['graphic/graphic-02','graphic/graphic-05','graphic/graphic-14','graphic/graphic-16','graphic/graphic-22','graphic/graphic-56','graphic/graphic-61','graphic/graphic-77'],
    ['deck/3d-01','deck/3d-02','deck/3d-03','deck/3d-04','deck/3d-05','deck/3d-06','deck/3d-07','deck/3d-08'],
    ['deck/events-01','deck/events-02','deck/events-03','deck/events-04','deck/events-05','deck/events-06','deck/events-07','deck/events-08','deck/events-09'],
    // website screenshots, captured live by WordPress's mshots service
    [
      'https://s0.wp.com/mshots/v1/'+encodeURIComponent('https://www.tfmsauce.com/')+'?w=900&h=900',
      'https://s0.wp.com/mshots/v1/'+encodeURIComponent('https://www.thegreensbd.com/')+'?w=900&h=900',
      'https://s0.wp.com/mshots/v1/'+encodeURIComponent('https://lusion.co/')+'?w=900&h=900',
      'https://s0.wp.com/mshots/v1/'+encodeURIComponent('https://www.rno1.com/')+'?w=900&h=900',
      'https://s0.wp.com/mshots/v1/'+encodeURIComponent('https://www.atlassian.com/')+'?w=900&h=900',
      'https://s0.wp.com/mshots/v1/'+encodeURIComponent('https://coffee-nine-brown.vercel.app/')+'?w=900&h=900',
      'https://s0.wp.com/mshots/v1/'+encodeURIComponent('https://kinetik-next.vercel.app/')+'?w=900&h=900',
      'https://s0.wp.com/mshots/v1/'+encodeURIComponent('https://zentry.com/')+'?w=900&h=900'
    ]
  ];
  // resting spots: [x%, y%, rotate deg, scale]; spot 0 is the front card
  var SLOTS = [[-6,10,-2,1],[-40,-26,-3,.9],[30,-36,2,.88],[44,2,3,.86],[-46,22,-4,.84],[6,-50,-1,.8],[-12,44,2,.82],[38,42,-2,.8]];
  var reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var timers = [];

  function place(c, k, n){
    var s = SLOTS[k % SLOTS.length];
    c.style.transform = 'translate(-50%,-50%) translate(' + s[0] + '%,' + s[1] + '%) rotate(' + s[2] + 'deg) scale(' + s[3] + ')';
    c.style.zIndex = n - k;
  }

  function build(){
    timers.forEach(clearInterval); timers = [];
    document.querySelectorAll('#stack .svc-media').forEach(function(m, i){
      var deck = DECKS[i]; if(!deck || m.dataset.deck) return;
      m.dataset.deck = '1'; m.classList.add('deck');
      var name = (m.querySelector('img') || {}).alt || '';
      m.innerHTML = '';
      m.setAttribute('role','img'); m.setAttribute('aria-label', name + ' — selected work');
      if(typeof deck === 'string'){ // video panel: plays on a loop, black background blends into the panel
        m.innerHTML = '<video class="deck-video" src="' + deck + '" muted loop playsinline preload="metadata"' + (reduce ? '' : ' autoplay') + '></video>';
        return;
      }
      var cards = deck.map(function(src, k){
        var c = document.createElement('span'); c.className = 'deck-card';
        c.innerHTML = '<img src="' + (/^https?:/.test(src) ? src : P + src + '.webp') + '" alt="" loading="lazy" decoding="async">';
        m.appendChild(c); place(c, k, deck.length); return c;
      });
      // ambient background: a blurred copy of the front card fills the panel
      var bg = document.createElement('span'); bg.className = 'deck-bg'; bg.setAttribute('aria-hidden','true');
      function paint(c){ var u = c.querySelector('img').src; bg.style.backgroundImage = 'url("' + u + '")'; }
      m.insertBefore(bg, m.firstChild); paint(cards[0]);
      if(reduce) return;
      var order = cards.map(function(_, k){ return k; }), on = false;
      new IntersectionObserver(function(es){ on = es[0].isIntersecting; }).observe(m);
      timers.push(setInterval(function(){
        if(!on || document.hidden) return;
        var front = cards[order.indexOf(0)];
        front.classList.add('deck-out');                  // lift off the top…
        order = order.map(function(k){ return (k - 1 + cards.length) % cards.length; });
        cards.forEach(function(c, j){ if(c !== front) place(c, order[j], cards.length); });
        paint(cards[order.indexOf(0)]);
        setTimeout(function(){                              // …and slide in at the back
          front.classList.remove('deck-out');
          place(front, cards.length - 1, cards.length);
        }, 450);
      }, 1900 + i * 120));
    });
  }
  build();
  addEventListener('hashchange', function(){ requestAnimationFrame(function(){ requestAnimationFrame(build); }); });
})();
