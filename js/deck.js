/* Service cards: a stack of project cards that keeps shuffling, like Kota's service panels */
(function(){
  var P = '/assets/portfolio/';
  var DECKS = [
    ['deck/brand-01','deck/brand-02','deck/brand-03','deck/brand-04','deck/brand-05','deck/brand-06','deck/brand-07','deck/brand-08'],
    ['deck/ad-01','deck/ad-02','deck/ad-03','deck/ad-04','deck/ad-05','deck/ad-06'],
    ['deck/3d-01','deck/3d-02','deck/3d-03','deck/3d-04','deck/3d-05','deck/3d-06','deck/3d-07','deck/3d-08'],
    ['deck/events-01','deck/events-02','deck/events-03','deck/events-04','deck/events-05','deck/events-06','deck/events-07','deck/events-08','deck/events-09'],
    // websites, apps & software: video loop
    '/assets/portfolio/motion/website-loop.mp4?v=7'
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

  var scrolledAt = 0; addEventListener('scroll', function(){ scrolledAt = performance.now(); }, {passive:true});

  function build(){
    timers.forEach(clearInterval); timers = [];
    document.querySelectorAll('#stack .svc-media').forEach(function(m, i){
      var deck = DECKS[i]; if(!deck || m.dataset.deck) return;
      m.dataset.deck = '1'; m.classList.add('deck');
      var name = (m.querySelector('img') || {}).alt || '';
      m.innerHTML = '';
      m.setAttribute('role','img'); m.setAttribute('aria-label', name + ' — selected work');
      if(typeof deck === 'string'){ // video panel: plays on a loop, black background blends into the panel
        m.innerHTML = '<video class="deck-video" poster="' + deck.replace('.mp4?v=7','.webp?v=7') + '" muted loop playsinline preload="none"></video>';
        // only fetch the clip once the card is close to the screen
        var vid = m.firstChild, io = new IntersectionObserver(function(es){
          if(!es.some(function(e){ return e.isIntersecting; })) return; io.disconnect();
          vid.src = deck; if(!reduce){ vid.autoplay = true; var p = vid.play(); if(p && p.catch) p.catch(function(){}); }
        }, {rootMargin:'500px 0px'}); io.observe(m);
        return;
      }
      var cards = deck.map(function(src, k){
        var c = document.createElement('span'); c.className = 'deck-card';
        c.innerHTML =  '<img src="' + P + src + '.webp?v=5" srcset="/assets/t/480/portfolio/' + src + '.webp?v=1 480w, /assets/t/960/portfolio/' + src + '.webp?v=1 960w" sizes="(max-width:1099px) 44vw, 23vw" alt="" loading="lazy" decoding="async">';
        m.appendChild(c); place(c, k, deck.length); return c;
      });
      // ambient background: a blurred copy of the front card fills the panel
      // (drawn once at thumbnail size and stretched, so there is no live blur to pay for)
      var layers = [0,1].map(function(){ var v = document.createElement('canvas'); v.width = v.height = 48; v.className = 'deck-bg'; v.setAttribute('aria-hidden','true'); m.insertBefore(v, m.firstChild); return v; }), top = 0;
      var tiny = document.createElement('canvas'); tiny.width = tiny.height = 7;
      function paint(c){
        var im = c.querySelector('img');
        if(!im.complete || !im.naturalWidth){ im.addEventListener('load', function(){ paint(c); }, {once:true}); return; }
        if(im.decode && !im._ok){ im.decode().catch(function(){}).then(function(){ im._ok = 1; paint(c); }); return; }
        var v = layers[top = 1 - top], x = v.getContext('2d'), t = tiny.getContext('2d');
        t.imageSmoothingQuality = x.imageSmoothingQuality = 'high';
        t.drawImage(im, 0, 0, 7, 7); x.drawImage(tiny, .5, .5, 6, 6, 0, 0, 48, 48);
        layers[top].classList.add('on'); layers[1 - top].classList.remove('on');
      }
      // fetch and decode the photos well before the panel is reached
      var near = new IntersectionObserver(function(es){
        if(!es.some(function(e){ return e.isIntersecting; })) return; near.disconnect();
        cards.forEach(function(c){ var im = c.querySelector('img'); im.loading = 'eager';
          (im.decode ? im.decode().catch(function(){}) : Promise.resolve()).then(function(){ im._ok = 1; c.classList.add('ready'); }); });
        paint(cards[0]);
      }, {rootMargin:'1000px 0px'}); near.observe(m);
      if(reduce) return;
      var order = cards.map(function(_, k){ return k; }), on = false;
      new IntersectionObserver(function(es){ on = es[0].isIntersecting; }).observe(m);
      timers.push(setInterval(function(){
        if(!on || document.hidden || performance.now() - scrolledAt < 180) return; // never shuffle mid-scroll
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
  addEventListener('opus:page', function(){ requestAnimationFrame(function(){ requestAnimationFrame(build); }); });
})();
