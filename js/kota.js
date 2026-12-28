/* Kota-style motion: split-letter headings, masked lines, hero word fade,
   magnetic buttons, pill hover, staggered menu. Runs after every page render. */
(function(){
  var reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* wrap every letter of the text nodes inside el, word by word */
  function splitChars(el, step, start){
    if(el.dataset.kx) return 0;
    el.dataset.kx = '1';
    var label = el.textContent.replace(/\s+/g,' ').trim();
    if(!el.closest('[aria-hidden="true"]')) el.setAttribute('aria-label', label);
    var i = 0;
    (function walk(node){
      Array.prototype.slice.call(node.childNodes).forEach(function(n){
        if(n.nodeType === 3){
          var frag = document.createDocumentFragment();
          n.textContent.split(/(\s+)/).forEach(function(part){
            if(!part) return;
            if(/^\s+$/.test(part)){ frag.appendChild(document.createTextNode(' ')); return; }
            var w = document.createElement('span'); w.className = 'kx-word'; w.setAttribute('aria-hidden','true');
            part.split('').forEach(function(ch){
              var c = document.createElement('span'); c.className = 'kx-char'; c.textContent = ch;
              c.style.setProperty('--d', (start + i*step).toFixed(3) + 's'); i++;
              w.appendChild(c);
            });
            frag.appendChild(w);
          });
          n.parentNode.replaceChild(frag, n);
        } else if(n.nodeType === 1 && !n.matches('video,svg,img,.hero-o')) walk(n);
      });
    })(el);
    return i;
  }

  function mask(el){
    if(el.dataset.km) return;
    el.dataset.km = '1';
    var inner = document.createElement('span'); inner.className = 'km-in';
    while(el.firstChild) inner.appendChild(el.firstChild);
    el.appendChild(inner); el.classList.add('km');
  }

  var io = new IntersectionObserver(function(es){
    es.forEach(function(e){ if(e.isIntersecting){ e.target.classList.add('kx-in'); io.unobserve(e.target); } });
  }, { rootMargin: '0px 0px -8% 0px' });

  function claim(el){ el.classList.add('rv','rv-in'); } // keep smooth.js's fade off these

  function heroIn(){
    var hero = document.getElementById('hero'); if(!hero) return;
    hero.classList.remove('in');
    var lines = hero.querySelectorAll('.hero-line>span');
    lines.forEach(function(l, li){
      splitChars(l, .03, .1 + li*.14); // each line starts a beat after the one above
    });
    var intro = hero.querySelector('.hero-intro');
    if(intro && !intro.dataset.kw){
      intro.dataset.kw = '1';
      var n = 0;
      (function walk(node){
        Array.prototype.slice.call(node.childNodes).forEach(function(c){
          if(c.nodeType === 3){
            var f = document.createDocumentFragment();
            c.textContent.split(/(\s+)/).forEach(function(p){
              if(!p) return;
              if(/^\s+$/.test(p)){ f.appendChild(document.createTextNode(' ')); return; }
              var s = document.createElement('span'); s.className = 'kw'; s.textContent = p;
              s.style.setProperty('--d', (.6 + n++*.035).toFixed(3) + 's'); f.appendChild(s);
            });
            c.parentNode.replaceChild(f, c);
          } else if(c.nodeType === 1) walk(c);
        });
      })(intro);
    }
    requestAnimationFrame(function(){ requestAnimationFrame(function(){ hero.classList.add('in'); }); });
  }

  /* pill buttons: text, arrow and a separate border that shrinks to a circle */
  function pills(root){
    root.querySelectorAll('.pill:not(.kb)').forEach(function(p){
      var svg = p.querySelector('svg');
      var txt = document.createElement('span'); txt.className = 'kb-txt';
      Array.prototype.slice.call(p.childNodes).forEach(function(n){ if(n !== svg) txt.appendChild(n); });
      txt.textContent = txt.textContent.trim();
      var inn = document.createElement('span'); inn.className = 'kb-in';
      inn.appendChild(txt); if(svg) inn.appendChild(svg);
      var bd = document.createElement('span'); bd.className = 'kb-bd'; bd.setAttribute('aria-hidden','true');
      p.appendChild(inn); p.appendChild(bd); p.classList.add('kb');
    });
  }

  function run(){
    var main = document.getElementById('main');
    pills(document);
    if(reduce) return;
    main.querySelectorAll('.giant, .page-title').forEach(function(h){
      if(h.closest('.hero')) return;
      claim(h);
      var spans = h.querySelectorAll(':scope > span');
      if(spans.length) spans.forEach(function(s){ splitChars(s, .025, 0); });
      else splitChars(h, .025, 0);
      if(spans.length) h.setAttribute('aria-label', h.textContent.replace(/\s+/g,' ').trim());
      // one continuous stagger across the whole heading
      h.querySelectorAll('.kx-char').forEach(function(c, i){ c.style.setProperty('--d', (i*.025).toFixed(3)+'s'); });
      h.classList.add('kx'); io.observe(h);
    });
    main.querySelectorAll('.section .h2, .svc-card h3, .cta h2, .h3').forEach(function(h){
      if(h.dataset.km) return;
      claim(h); mask(h); io.observe(h);
    });
    heroIn();
  }

  /* magnetic pull on buttons */
  var mag = null;
  document.addEventListener('pointermove', function(e){
    if(e.pointerType !== 'mouse' || reduce) return;
    var b = e.target.closest('.pill, .menu-btn, .round');
    if(mag && mag !== b){ mag.style.removeProperty('--mx'); mag.style.removeProperty('--my'); mag.style.removeProperty('--sp'); }
    mag = b;
    if(!b) return;
    var r = b.getBoundingClientRect();
    b.style.setProperty('--mx', ((e.clientX - r.left)/r.width*2 - 1).toFixed(3));
    b.style.setProperty('--my', ((e.clientY - r.top)/r.height*2 - 1).toFixed(3));
    b.style.setProperty('--sp', '.1s');
    if(b.classList.contains('kb')) b.style.setProperty('--kb-h', r.height + 'px');
  }, {passive:true});

  /* menu links flip in one after another */
  document.querySelectorAll('#menuNav a').forEach(function(a, i){ a.style.setProperty('--d', (.2 + i*.05).toFixed(2) + 's'); });

  run(); document.documentElement.classList.add('ready');
  addEventListener('opus:page', function(){ requestAnimationFrame(run); });
  document.fonts && document.fonts.ready.then(function(){ window.lenis && lenis.resize(); });
})();
